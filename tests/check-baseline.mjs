#!/usr/bin/env node
// Gate regressions run in a disposable full-history clone, never the source tree.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-baseline-')));
const fixture = path.join(temp, 'repo');
const run = (cmd, args, cwd = fixture) => spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 60000, env: { ...process.env, NODE_OPTIONS: '' } });
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const node = (...args) => run(process.execPath, args);
const cli = (...args) => node('context/ctx.mjs', ...args);
const clean = (result) => assert(result.status === 0, `${result.stdout || ''}${result.stderr || ''}`);
const write = (file, value) => fs.writeFileSync(path.join(fixture, file), value);
const read = (file) => fs.readFileSync(path.join(fixture, file), 'utf8');
// A local clone copies advertised local branches, not the checkout's remote-tracking
// refs. CI checks out a detached PR merge with the real main only at origin/main.
// Carry that exact source ref into the disposable clone; never use candidate HEAD
// as main or turn an unknown/unreachable provenance warning into a pass.
function preserveMainProvenance() {
  for (const ref of ['refs/remotes/origin/main', 'refs/heads/main']) {
    const sourceRef = run('git', ['rev-parse', '--verify', `${ref}^{commit}`], source);
    if (sourceRef.status !== 0) continue;
    const expected = sourceRef.stdout.trim();
    assert(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(expected), 'invalid source main commit');
    // This is a local-path fetch from our verified source checkout, never a network fetch.
    clean(run('git', ['fetch', '--quiet', '--no-tags', source, `+${ref}:refs/remotes/origin/main`]));
    const fixtureRef = run('git', ['rev-parse', '--verify', 'refs/remotes/origin/main^{commit}']);
    clean(fixtureRef);
    assert(fixtureRef.stdout.trim() === expected, 'fixture main provenance differs from source');
    return expected;
  }
  throw new Error('Source main provenance unavailable: use a full checkout with origin/main or local main.');
}
try {
  clean(run('git', ['clone', '--quiet', '--no-hardlinks', '-c', 'core.symlinks=true', source, fixture], temp));
  const mainCommit = preserveMainProvenance();
  // The clone is a history substrate; current candidate bytes include uncommitted work.
  for (const entry of ['AGENTS.md', 'memory.md', 'context', '.agents', '.claude', '.cursor', '.github', '.claude-plugin', 'assets', 'scripts', 'tests', 'SKILL.md', 'README.md', 'CHANGELOG.md', 'package.json', '.gitignore']) {
    const target = path.resolve(fixture, entry);
    assert(path.dirname(target) === fixture, 'unsafe fixture overlay path');
    fs.rmSync(target, { recursive: true, force: true });
    fs.cpSync(path.join(source, entry), target, { recursive: true, verbatimSymlinks: true });
  }
  const localIssues = path.resolve(fixture, 'context/current-issues.md');
  assert(path.dirname(localIssues) === path.join(fixture, 'context'), 'unsafe local fixture path');
  fs.rmSync(localIssues, { force: true }); // ignored local pages must not hide clean-checkout routing defects
  clean(run('git', ['config', 'user.name', 'Baseline Test']));
  clean(run('git', ['config', 'user.email', 'baseline@example.invalid']));
  clean(run('git', ['add', '-A']));
  clean(run('git', ['commit', '--quiet', '--allow-empty', '-m', 'baseline fixture']));
  clean(cli('lint', '--strict'));
  clean(cli('stale', '--strict'));
  clean(cli('doctor'));

  // The fixture commit must never become main. Verify the actual strict lint gate
  // rejects an otherwise valid provenance record that points only to this candidate.
  const candidate = run('git', ['rev-parse', 'HEAD']); clean(candidate);
  const candidateCommit = candidate.stdout.trim();
  assert(candidateCommit !== mainCommit, 'fixture commit accidentally became source main');
  const provenancePage = 'context/codebase/modules/website.md';
  const provenance = read(provenancePage);
  // The production page may intentionally have no declared verification.
  // Construct a known synthetic record inside this disposable fixture only;
  // never require or reinstate a real page's historical verification claim.
  const frontmatter = provenance.match(/^---(\r?\n)([\s\S]*?)\r?\n---(?=\r?\n|$)/);
  assert(frontmatter, 'fixture provenance owner needs frontmatter');
  const nl = frontmatter[1];
  const stripped = frontmatter[2].replace(/^(?:verified_at|verified_by|verified_by_type|unverified_snapshot):[^\r\n]*(?:\r?\n[ \t]+[^\r\n]*)*\r?\n?/gm, '').trimEnd();
  const fixtureHeader = ['---', stripped, `verified_at: ${mainCommit}`, 'verified_by: "Baseline synthetic fixture verifier"', 'verified_by_type: agent', '---'].join(nl);
  const validProvenance = fixtureHeader + provenance.slice(frontmatter[0].length);
  try {
    write(provenancePage, validProvenance);
    const valid = cli('lint', '--strict', '--json');
    const validReport = JSON.parse(valid.stdout);
    assert(valid.status === 0 && validReport.ok === true && !validReport.warns.some((warning) => warning.includes(`${provenancePage}: verified_at`)), 'self-context gate rejected the explicit main-reachable synthetic checkpoint: ' + valid.stdout);
    const onlyCandidate = run('git', ['merge-base', '--is-ancestor', candidateCommit, 'refs/remotes/origin/main']);
    assert(onlyCandidate.status === 1, 'fixture candidate checkpoint must be unreachable from real main');
    const changedProvenance = validProvenance.replace(/^verified_at: .+$/m, `verified_at: ${candidateCommit}`);
    assert(changedProvenance !== validProvenance, 'fixture provenance mutation did not change the synthetic checkpoint');
    write(provenancePage, changedProvenance);
    const invalidProvenance = cli('lint', '--strict', '--json');
    const provenanceReport = JSON.parse(invalidProvenance.stdout);
    assert(invalidProvenance.status !== 0 && provenanceReport.warns.some((warning) => warning.includes(`${provenancePage}: verified_at is invalid or unreachable from main`)), 'self-context gate accepted a candidate-only checkpoint as main provenance');
  } finally {
    write(provenancePage, provenance);
  }
  assert(read(provenancePage) === provenance, 'synthetic provenance fixture did not restore original page');

  const testing = read('context/testing.md');
  write('context/testing.md', testing + '\n{{CI_UNFILLED}}\n');
  const placeholder = cli('lint', '--strict', '--json');
  const lint = JSON.parse(placeholder.stdout);
  assert(placeholder.status !== 0 && lint.errors.some((error) => error.includes('context/testing.md: unfilled')), 'self-context gate did not detect the injected placeholder');
  write('context/testing.md', testing);

  const suite = read('tests/run.mjs');
  write('tests/run.mjs', suite + '\n// baseline stale source probe\n');
  clean(run('git', ['add', 'tests/run.mjs']));
  clean(run('git', ['commit', '--quiet', '-m', 'source-only drift']));
  const stale = cli('stale', '--strict', '--json');
  const report = JSON.parse(stale.stdout);
  assert(stale.status !== 0 && report.git === true && report.items.some((item) => item.page === 'context/testing.md' && item.hits.includes('tests/run.mjs')), 'self-context gate did not detect committed source drift');

  clean(node('tests/check-versions.mjs'));
  const currentVersion = read('scripts/ctx.mjs').match(/^const VERSION = '([^']+)';/m)[1];
  const packageVersion = JSON.parse(read('package.json')).version;
  const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const file of ['SKILL.md', 'scripts/ctx.mjs', 'CHANGELOG.md', 'package.json', '.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', 'README.md']) {
    const original = read(file);
    let changed;
    if (file === 'SKILL.md') changed = original.replace(/^(# Ctxfolio \(v)[^)]+\)/m, '$199.99.99)');
    else if (file === 'scripts/ctx.mjs') changed = original.replace(/^const VERSION = '[^']+';/m, "const VERSION = '99.99.99';");
    else if (file === 'CHANGELOG.md') changed = original.replace(/^## v\d+\.\d+(?:\.\d+)?/m, '## v99.99.99');
    else if (file === 'README.md') changed = original.replace(new RegExp(`^\\|\\s*${escape(currentVersion)}\\s*\\|\\s*${escape(packageVersion)}\\s*\\|.*\\r?\\n`, 'm'), '');
    else changed = original.replace(/("version"\s*:\s*")[^"]+"/, '$199.99.99"');
    assert(changed !== original, `version mutation did not change ${file}`);
    write(file, changed);
    const mismatch = node('tests/check-versions.mjs');
    assert(mismatch.status !== 0, `release check missed mismatch in ${file}`);
    write(file, original);
  }
  const tags = run('git', ['tag', '--list', `v${currentVersion}`]);
  clean(tags);
  if (tags.stdout.trim()) clean(run('git', ['tag', '-d', `v${currentVersion}`]));
  clean(run('git', ['tag', `v${currentVersion}`, 'HEAD^']));
  const wrongCommit = node('tests/check-versions.mjs', '--require-tag', `--tag=v${currentVersion}`);
  assert(wrongCommit.status !== 0 && wrongCommit.stderr.includes('does not identify HEAD'), 'release check missed a correct tag attached to the wrong commit');
  clean(run('git', ['tag', '-f', `v${currentVersion}`]));
  clean(node('tests/check-versions.mjs', '--require-tag', `--tag=v${currentVersion}`));
  assert(node('tests/check-versions.mjs', '--require-tag', '--tag=v0.0.0').status !== 0, 'release check missed the wrong triggering tag');
  const mappingReadme = read('README.md');
  write('README.md', mappingReadme.replace(new RegExp(`^(\\|\\s*${escape(currentVersion)}\\s*\\|\\s*${escape(packageVersion)}\\s*\\|)\\s*v[^|]+\\|`, 'm'), '$1 v0.0.0 |'));
  assert(node('tests/check-versions.mjs').status !== 0, 'release check missed the wrong mapping tag column');
  write('README.md', mappingReadme);
  for (const [file, value] of [['package.json', 'null'], ['.claude-plugin/plugin.json', '[]'], ['.claude-plugin/marketplace.json', '{"plugins":{}}']]) {
    const original = read(file);
    write(file, value);
    const invalid = node('tests/check-versions.mjs');
    assert(invalid.status !== 0 && !invalid.stderr.includes('TypeError'), `release check crashed instead of diagnosing invalid ${file}`);
    write(file, original);
  }
  clean(run('git', ['tag', 'v99.99.99']));
  assert(node('tests/check-versions.mjs', '--require-tag').status !== 0, 'release check missed a mismatched newest tag');
  console.log('Baseline guards: main-reachable and candidate-only synthetic provenance, placeholder drift, committed source drift, seven version/mapping mutations and release-tag mismatch detected.');
} finally {
  // Verify the absolute disposable target before deleting only our own fixture.
  assert(path.dirname(temp) === fs.realpathSync(os.tmpdir()) && path.basename(temp).startsWith('ctx-baseline-'), 'unsafe fixture cleanup path');
  fs.rmSync(temp, { recursive: true, force: true });
}
