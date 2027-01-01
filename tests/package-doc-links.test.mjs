// Isolated fixtures: never create a tag, change a document or stage files in the checkout.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';

const tool = fileURLToPath(new URL('package-doc-links.mjs', import.meta.url));
const pkgJSON = JSON.stringify({ name: 'ctxfolio', version: '9.0.0' });
function write(root, file, body) {
  const p = path.join(root, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, body);
}
function fixture(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-docs-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const root = path.join(tmp, 'checkout'), pkg = path.join(tmp, 'package');
  const files = { 'README.md': '| 8.0.0 | 9.0.0 | v8.0.0 |\n[setup](INSTALL.md) [guide](docs/README.md#start)\n<img src="web/src/art/folio.webp">\n`[example](no.md)`\n~~~\n[example](no.md)\n~~~\n',
    'INSTALL.md': '[guide](docs/README.md#start)\n', 'package.json': pkgJSON };
  for (const [file, body] of Object.entries(files)) { write(root, file, body); write(pkg, file, body); }
  write(root, 'docs/README.md', '# Start\n'); write(root, 'web/src/art/folio.webp', 'synthetic image fixture');
  write(root, 'tests/package-doc-links.mjs', fs.readFileSync(tool));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', '-c', 'core.hooksPath=' + path.join(tmp, 'no-hooks'), '-C', root, ...args], { encoding: 'utf8' }).trim();
  git('init', '-q'); git('add', '.'); git('commit', '-qm', 'Synthetic package'); git('tag', 'v8.0.0');
  const run = (...args) => spawnSync(process.execPath, [path.join(root, 'tests', 'package-doc-links.mjs'), pkg, ...args], { encoding: 'utf8' });
  return { tmp, root, pkg, git, run, stage: path.join(tmp, 'new-docs') };
}

test('reports actual missing files and stages only two pinned documents without changing inputs', t => {
  const { pkg, git, run, stage } = fixture(t);
  const original = fs.readFileSync(path.join(pkg, 'README.md'));
  let result = run();
  assert.equal(result.status, 1); assert.match(result.stderr, /3 missing package references \(2 distinct files\)/);
  const args = ['--public-source-tag', 'v8.0.0', '--stage-docs', stage];
  result = run(...args); assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readdirSync(stage).sort(), ['INSTALL.md', 'README.md']);
  assert.deepEqual(fs.readFileSync(path.join(pkg, 'README.md')), original);
  const readme = fs.readFileSync(path.join(stage, 'README.md'), 'utf8');
  const sha = git('rev-parse', 'HEAD');
  assert.ok(readme.includes(`https://github.com/AnshRoshan/ctxfolio/blob/${sha}/docs/README.md#start`));
  assert.ok(readme.includes(`https://raw.githubusercontent.com/AnshRoshan/ctxfolio/${sha}/web/src/art/folio.webp`));
  assert.ok(readme.includes('[setup](INSTALL.md)'));
  assert.notEqual(run(...args).status, 0, 'never replace an existing output directory');
  for (const file of fs.readdirSync(stage)) fs.copyFileSync(path.join(stage, file), path.join(pkg, file));
  result = run(); assert.equal(result.status, 0, result.stderr);
});

test('rejects invented tag, package mismatch, unreviewed documents and unapproved/missing source targets', t => {
  const { root, pkg, git, run, stage } = fixture(t);
  const stageWith = tag => run('--public-source-tag', tag, '--stage-docs', stage);
  assert.notEqual(stageWith('v9.0.0').status, 0);
  write(pkg, 'package.json', '{"name":"ctxfolio","version":"0.0.1"}');
  assert.match(stageWith('v8.0.0').stderr, /name\/version differs/);
  write(pkg, 'package.json', pkgJSON); write(pkg, 'INSTALL.md', '[guide](docs/README.md) changed');
  assert.match(stageWith('v8.0.0').stderr, /document differs/);
  const readme = '| 8.0.1 | 9.0.0 | v8.0.1 |\n[private](docs/private.md)\n';
  for (const [f, content] of [['README.md', readme], ['INSTALL.md', 'guide'], ['docs/private.md', 'omit me']]) write(root, f, content);
  git('add', '.'); git('commit', '-qm', 'Other synthetic release'); git('tag', 'v8.0.1');
  assert.match(stageWith('v8.0.0').stderr, /must identify this checkout/);
  for (const f of ['INSTALL.md', 'README.md']) fs.copyFileSync(path.join(root, f), path.join(pkg, f));
  assert.match(stageWith('v8.0.1').stderr, /not an approved source file/);
  const missing = '| 8.0.2 | 9.0.0 | v8.0.2 |\n[missing](docs/packet-host-adoption.md)\n';
  write(pkg, 'README.md', missing); write(root, 'README.md', missing);
  git('add', '.'); git('commit', '-qm', 'Missing synthetic target'); git('tag', 'v8.0.2');
  assert.match(stageWith('v8.0.2').stderr, /not an approved source file/);
  assert.equal(fs.existsSync(stage), false);
});
