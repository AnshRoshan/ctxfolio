#!/usr/bin/env node
/** Reproducible developer-only brownfield tour; no real project, model or network. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writeEfficiencySource, writeEfficiencyOwners, efficiencyFixture } from '../tests/context-efficiency.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.some((arg) => !['--json', '--keep'].includes(arg)) || new Set(args).size !== args.length) {
  console.error('Usage: node examples/first-run.mjs [--json] [--keep]');
  process.exit(1);
}
const keep = args.includes('--keep');
const cli = path.join(repo, 'scripts/ctx.mjs');
const scratch = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ctxfolio-first-run-')));
const project = path.join(scratch, 'project');
const home = path.join(scratch, 'isolated-home');
const skills = path.join(home, 'skills');
const installed = path.join(skills, 'ctxfolio');
const installedCli = path.join(installed, 'scripts/ctx.mjs');
const copiedCli = path.join(project, 'context/ctx.mjs');
const emptyHooks = path.join(home, 'empty-hooks');
const localTmp = path.join(scratch, 'tmp');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const posix = (value) => value.split(path.sep).join('/');
const read = (file) => fs.readFileSync(path.join(project, file));
function put(root, file, data) {
  const p = path.join(root, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
}

// The toy process receives only runtime/path/locale information, not the
// reader's credentials, Git overrides, Node preload options or model settings.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) =>
  ['PATH', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT', 'LANG', 'LC_ALL', 'LC_CTYPE'].includes(name.toUpperCase())
));
Object.assign(env, {
  HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: home, XDG_CACHE_HOME: home,
  TMPDIR: localTmp, TMP: localTmp, TEMP: localTmp,
  GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(home, 'gitconfig'),
  GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0',
  GIT_AUTHOR_NAME: 'Fictional tutorial', GIT_AUTHOR_EMAIL: 'tutorial@example.invalid',
  GIT_COMMITTER_NAME: 'Fictional tutorial', GIT_COMMITTER_EMAIL: 'tutorial@example.invalid',
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
});
function run(cwd, command, parts, expected = 0) {
  const r = spawnSync(command, parts, { cwd, env, shell: false, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024 });
  if (r.error || (expected === 'nonzero' ? !Number.isInteger(r.status) || r.status === 0 : r.status !== expected)) {
    throw new Error(`${command} ${parts[0]} failed its expected exit (${expected}): ${r.error?.message || r.stderr?.trim() || r.stdout?.trim() || r.status}`);
  }
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}
const git = (...parts) => run(project, 'git', parts).stdout.trim();
const call = (parts, expected = 0, entry = copiedCli) => run(project, process.execPath, [entry, ...parts, '--root', project], expected);
const json = (parts, expected = 0, entry = copiedCli) => JSON.parse(call([...parts, '--json'], expected, entry).stdout);
const commit = (message) => {
  git('add', '--all');
  git('commit', '-qm', message);
  return git('rev-parse', 'HEAD');
};
function snapshot(root, includeGitAndDirectories = false) {
  const rows = {};
  const scan = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!includeGitAndDirectories && entry.name === '.git') continue;
      const abs = path.join(dir, entry.name), rel = posix(path.relative(root, abs));
      if (entry.isDirectory()) {
        if (includeGitAndDirectories) rows[rel] = {kind: 'directory', mtimeMs: fs.lstatSync(abs).mtimeMs};
        scan(abs);
      }
      else if (entry.isSymbolicLink()) {
        const link = fs.readlinkSync(abs);
        rows[rel] = { kind: 'link', sha: sha(link), bytes: Buffer.byteLength(link), mtimeMs: fs.lstatSync(abs).mtimeMs };
      } else if (entry.isFile()) {
        const bytes = fs.readFileSync(abs);
        rows[rel] = { kind: 'file', sha: sha(bytes), bytes: bytes.length, mtimeMs: fs.statSync(abs).mtimeMs };
      } else throw new Error('Unexpected nonregular fixture entry');
    }
  };
  scan(root);
  return rows;
}
function docsOnlyPreflight(setupArgs) {
  // The parent is a separate synthetic Git project with source and a manifest.
  // The chosen child is an unscaffolded export containing authored docs/rules
  // only. The parent must not establish Git/source evidence for this child.
  const parent = path.join(scratch, 'docs-export-parent'), root = path.join(parent, 'chosen-docs');
  put(parent, 'package.json', '{"name":"fictional-parent"}');
  put(parent, 'src/index.js', '// FICTIONAL_PARENT_BODY_MARKER\n');
  put(root, 'AGENTS.md', '# Fictional authored rules\nAUTHORED_BODY_MARKER\n');
  put(root, 'CLAUDE.md', '# Separate fictional host rules\nAUTHORED_BODY_MARKER\n');
  put(root, 'README.md', '# Fictional overview\nAUTHORED_BODY_MARKER\n');
  put(root, 'docs/architecture.md', '# Fictional architecture\nAUTHORED_BODY_MARKER\n');
  put(root, 'docs/decisions.md', '# Fictional decision\nAUTHORED_BODY_MARKER\n');
  put(root, 'docs/adr/0001.md', '# Separate fictional decision\nAUTHORED_BODY_MARKER\n');
  run(parent, 'git', ['init', '-q', '-b', 'main']);
  // The child process must not open authored bodies, enumerate the selected
  // root, probe absent sources or invoke Git/tools. This is a synchronous
  // Node-API regression guard, not an OS sandbox or a proof of all I/O.
  const guard = path.join(home, 'no-preview-discovery.cjs');
  put(home, path.basename(guard), `const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const root=${JSON.stringify(root)};
const inside=(base,file)=>{const rel=path.relative(base,path.resolve(file));return !path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep);};
for(const key of ['readFileSync','openSync','readdirSync','opendirSync']){
  const prior=fs[key];fs[key]=function(file,...args){if(typeof file==='string'&&inside(root,file))process.exit(96);return prior.call(this,file,...args);};
}
for(const key of ['statSync','lstatSync','existsSync','accessSync']){
  const prior=fs[key];fs[key]=function(file,...args){if(typeof file==='string'&&inside(path.join(root,'src'),file))process.exit(96);return prior.call(this,file,...args);};
}
for(const key of ['exec','execFile','execFileSync','execSync','spawn','spawnSync','fork'])cp[key]=()=>process.exit(97);
require('node:module').syncBuiltinESMExports();`);
  const before = snapshot(parent,true);
  const parts = ['--require',guard,installedCli,...setupArgs,'--dry-run','--root',root];
  const text = run(root,process.execPath,parts).stdout;
  const output = run(root,process.execPath,[...parts,'--json']).stdout;
  const p = JSON.parse(output), role = name => p.roles.find(r => r.role === name);
  assert.ok(p.ok && p.inventoryComplete && p.reviewRequired && !p.applyReady && p.writesPerformed === 0);
  assert.equal(p.git,'unknown');
  assert.equal(p.scaffold.detection,'deferred');
  assert.deepEqual(p.scaffold.manifestCandidates,[]);
  assert.equal(p.scaffold.resourceMode,'pointer');
  assert.equal(p.scaffold.tier,'lite');
  assert.equal(role('existing-context').suggestion,'none-observed');
  for(const name of ['shared-instructions','architecture','decisions']) assert.equal(role(name).suggestion,'review-candidates');
  assert.ok(p.destinations.some(d=>d.path==='AGENTS.md'&&d.intent==='preserve-existing'));
  assert.ok(p.destinations.some(d=>d.path==='context/architecture.md'&&d.intent==='candidate-create'));
  assert.match(text,/shared-instructions: review-candidates/);
  assert.match(text,/Fixed path metadata only/);
  assert.match(text,/Review existing owners/);
  for (const out of [text,output]) assert.ok(!out.includes('BODY_MARKER')&&!out.includes(root));
  assert.ok(!fs.existsSync(path.join(root,'context'))&&!fs.existsSync(path.join(root,'.git')));
  assert.deepEqual(snapshot(parent,true),before,'Docs-only preview wrote in the fictional parent or child');
  return { git:p.git, detection:p.scaffold.detection, inventoryComplete:p.inventoryComplete, reviewRequired:p.reviewRequired,
    applyReady:p.applyReady, writesPerformed:p.writesPerformed, instructions:role('shared-instructions').suggestion, noContextCreated:true };
}
function interruptedSetup(setupArgs) {
  // Ordinary explicit pointer setup is not an all-or-nothing transaction.
  // Interrupt one fictional apply immediately after its config file is published.
  const root = path.join(scratch, 'interrupted-project');
  fs.mkdirSync(root);
  writeEfficiencySource(root, 'tiny');
  put(root, '.gitignore', '# Fictional existing ignore rule\nfixture-local/\n');
  const settings = JSON.parse(fs.readFileSync(path.join(installed, 'assets/settings.json.template'), 'utf8'));
  settings.permissions.deny.push('Read(fixture-local/**)');
  put(root, '.claude/settings.json', JSON.stringify(settings, null, 2) + '\n');
  run(root, 'git', ['init', '-q', '-b', 'main']);
  run(root, 'git', ['config', 'core.hooksPath', emptyHooks]);
  const authored = snapshot(root);
  const args = [...setupArgs, '--root', root];
  const observe = () => JSON.parse(run(root, process.execPath, [installedCli, ...args, '--dry-run', '--json']).stdout);
  const before = snapshot(root, true);
  const preview = observe();
  assert.ok(preview.ok && preview.reviewRequired && !preview.applyReady && preview.writesPerformed === 0);
  assert.deepEqual(snapshot(root, true), before);
  const guard = path.join(home, 'interrupt-after-config.cjs');
  put(home, path.basename(guard), `const fs=require('node:fs'),path=require('node:path');
const target=path.resolve(${JSON.stringify(path.join(root, 'context/.ctx.json'))});
const prior=fs.renameSync;
fs.renameSync=function(source,dest){const result=prior.call(this,source,dest);if(path.resolve(dest)===target)process.exit(73);return result;};
require('node:module').syncBuiltinESMExports();`);
  const stopped = run(root, process.execPath, ['--require', guard, installedCli, ...args], 73);
  assert.ok(fs.existsSync(path.join(root, 'context/.ctx.json')), 'Expected a published config at the interruption point');
  assert.ok(!fs.existsSync(path.join(root, 'context/ctx.mjs')), 'Unexpected complete runtime after simulated interruption');
  assert.ok(fs.existsSync(path.join(root, 'context/index.md')), 'Expected partial scaffold');
  preserve(authored, snapshot(root));
  // The human can edit a newly created owner during review. Retrying the same
  // reviewed tier/layout must not replace this authored change.
  const decision = 'context/decisions.md';
  assert.ok(fs.existsSync(path.join(root, decision)));
  fs.appendFileSync(path.join(root, decision), '\nFictional owner note added after interruption.\n');
  const partial = snapshot(root, true);
  const review = observe();
  assert.ok(review.ok && review.reviewRequired && !review.applyReady && review.writesPerformed === 0);
  assert.equal(review.scaffold.resourceMode, 'pointer');
  assert.equal(review.scaffold.tier, 'lite');
  assert.equal(review.roles.find(r => r.role === 'existing-context').suggestion, 'preserve-existing-review');
  assert.equal(review.destinations.find(d => d.path === 'context/ctx.mjs').state, 'missing');
  assert.deepEqual(snapshot(root, true), partial, 'Recovery preview wrote to partial project');
  // Simulated explicit retry, not an action triggered by either inventory.
  const resumed = run(root, process.execPath, [installedCli, ...args]);
  const localCli = path.join(root, 'context/ctx.mjs');
  assert.equal(sha(fs.readFileSync(localCli)), sha(fs.readFileSync(installedCli)));
  assert.equal(sha(fs.readFileSync(path.join(root, '.claude/settings.json'))), authored['.claude/settings.json'].sha);
  assert.equal(sha(fs.readFileSync(path.join(root, decision))), partial[decision].sha);
  assert.equal(sha(fs.readFileSync(path.join(root, 'context/.ctx.json'))), partial['context/.ctx.json'].sha);
  assert.ok(fs.readFileSync(path.join(root, '.gitignore'), 'utf8').startsWith('# Fictional existing ignore rule\nfixture-local/\n'));
  preserve(authored, snapshot(root), new Set(['.gitignore']));
  const doctor = run(root, process.execPath, [localCli, 'doctor']);
  assert.match(doctor.stdout, /ctx doctor: 13\/13/);
  const completed = snapshot(root);
  const repeated = run(root, process.execPath, [installedCli, ...args]);
  assert.match(repeated.stdout, /created \(0\)/);
  const afterRepeat = snapshot(root);
  assert.deepEqual(Object.keys(afterRepeat).sort(), Object.keys(completed).sort(), 'Retry added or removed file paths');
  preserve(completed, afterRepeat);
  assert.ok(!Object.keys(afterRepeat).some(f => /\.tmp-|\.bak-/.test(f)), 'Unexpected temporary/backup file after retry');
  return { interruptedExit: stopped.status, configPublished: true, runtimeInitiallyMissing: true,
    previewWrites: review.writesPerformed, reviewRequired: review.reviewRequired, applyReady: review.applyReady,
    retryExit: resumed.status, repeatedExit: repeated.status, doctor: '13/13',
    authoredBytesPreserved: true, nativeSettingsPreserved: true, noAdditionalFilePathsOnRepeat: true,
    limits: 'One injected process exit after completed config rename; not arbitrary termination, power loss, a setup transaction, concurrent writes or native symlink recovery.' };
}
function preserve(before, after, ignore = new Set()) {
  for (const [file, value] of Object.entries(before)) {
    if (ignore.has(file)) continue;
    assert.equal(after[file]?.kind, value.kind, 'Changed kind of authored file: ' + file);
    assert.equal(after[file]?.sha, value.sha, 'Changed bytes of authored file: ' + file);
  }
}
function storageSummary(report) {
  return {
    complete: report.complete, lowerBound: report.lowerBound, measurement: report.measurement,
    scope: report.scope, categories: report.categories, total: report.total,
    derived: report.derived, issues: report.issues,
  };
}
const owner = (id) => `context/codebase/modules/${id}.md`;
const crossTask = efficiencyFixture.tasks.find((t) => t.id === 'cross-boundary');
const pressureTask = efficiencyFixture.tasks.find((t) => t.id === 'coverage-pressure');
assert.ok(crossTask && pressureTask);
const requiredOwners = crossTask.owners.map(owner);
const pressureOwners = pressureTask.owners.map(owner);
function coverage(result, expected) {
  const selected = result.pages.map((p) => p.page);
  return {
    selected, matchedRequiredOwners: expected.filter((p) => selected.includes(p)),
    missingRequiredOwners: expected.filter((p) => !selected.includes(p)),
    omitted: result.skipped.map((p) => ({ page: p.page, reason: p.reason })),
  };
}
function briefMode(task, name, limit) {
  const parts = ['brief', ...task.inputs, '--profile', name, '--budget', '6000', ...(limit === undefined ? [] : ['--limit', String(limit)])];
  const data = json(parts);
  assert.equal(data.profile?.name, name, 'This checkout must support the declared profiles');
  const text = call(parts).stdout;
  const bytes = Buffer.byteLength(text, 'utf8');
  if (name === 'standard') assert.equal(data.handoff, undefined, 'Standard retains the traditional text format');
  else {
    assert.equal(text, data.handoff.text, 'Plain and JSON handoff text diverged');
    assert.equal(bytes, data.handoff.bytes, 'Handoff UTF-8 byte count diverged');
  }
  return {
    ...coverage(data, task.owners.map(owner)), limit: data.profile.limit,
    estimatedFullPageTokens: data.estimatedTokens, budget: data.budget,
    verificationRequired: data.pages.filter((p) => p.verificationRequired).map((p) => ({ page: p.page, warnings: p.warnings })),
    routeReady: data.ok, serializedStdoutUtf8Bytes: bytes, text,
    resumeCursor: data.resumeCursor,
  };
}

try {
  for (const dir of [project, home, emptyHooks, localTmp]) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(env.GIT_CONFIG_GLOBAL, '');
  assert.ok(fs.lstatSync(cli).isFile(), 'Trusted local checkout CLI expected');

  // Start with real synthetic authored source/docs, not an empty scaffold.
  writeEfficiencySource(project, 'tiny');
  const originalIgnore = '# Existing project rule\nfixture-local/\n';
  put(project, '.gitignore', originalIgnore);
  put(project, 'fixture-local/local-note.txt', 'fictional ignored note');
  git('init', '-q', '-b', 'main');
  git('config', 'core.hooksPath', emptyHooks);
  git('config', 'core.autocrlf', 'false');
  const original = snapshot(project);
  const sourceRevision = commit('Fictional brownfield project before context tooling');
  const initialCheck = run(project, process.execPath, ['tests/dispatch-check.mjs']).status;

  // Real skill installer to an explicit isolated target, then the installed CLI.
  const dry = run(project, process.execPath, [cli, 'install', '--dest', skills, '--dry-run', '--root', project]);
  assert.equal(dry.status, 0);
  assert.ok(!fs.existsSync(installed), 'Dry run installed files');
  run(project, process.execPath, [cli, 'install', '--dest', skills, '--root', project]);
  const manifest = JSON.parse(fs.readFileSync(path.join(installed, '.ctx-install.json'), 'utf8'));
  assert.equal(manifest.name, 'ctxfolio');
  assert.ok(manifest.files.includes('scripts/ctx.mjs'));
  assert.ok(manifest.files.every((f) => f === 'SKILL.md' || /^(references|assets|scripts)\//.test(f)), 'Developer history leaked into the installed skill');
  assert.equal(sha(fs.readFileSync(cli)), sha(fs.readFileSync(installedCli)), 'Installed CLI bytes differ');
  const uninitialized = json(['storage'], 1, installedCli);
  assert.equal(uninitialized.complete, false);
  assert.ok(uninitialized.issues.missingContext > 0, 'Uninitialized inventory must not claim completeness');
  const setupArgs = ['setup', '--lite', '--portable-pointers'];
  const docsOnlySetupPreflight = docsOnlyPreflight(setupArgs);
  const interruptedSetupRecovery = interruptedSetup(setupArgs);
  const beforePreflight = snapshot(project);
  const plan = json([...setupArgs, '--dry-run'], 0, installedCli);
  const setupPreflight = {
    mode: plan.mode, inventoryComplete: plan.inventoryComplete, writesPerformed: plan.writesPerformed,
    reviewRequired: plan.reviewRequired, applyReady: plan.applyReady,
    tier: plan.scaffold.tier, resourceMode: plan.scaffold.resourceMode,
    instructions: plan.roles.find((r) => r.role === 'shared-instructions')?.suggestion,
  };
  assert.deepEqual(setupPreflight, {
    mode: 'dry-run', inventoryComplete: true, writesPerformed: 0,
    reviewRequired: true, applyReady: false, tier: 'lite', resourceMode: 'pointer',
    instructions: 'preserve-owner',
  });
  assert.deepEqual(snapshot(project), beforePreflight, 'Preflight changed fictional non-Git file/link state');
  assert.equal(fs.existsSync(path.join(project, 'context')), false, 'Preflight created context before explicit fixture setup');
  // The fiction is scripted to apply separately; the inventory does not authorize it.
  call(setupArgs, 0, installedCli);
  assert.equal(sha(fs.readFileSync(installedCli)), sha(fs.readFileSync(copiedCli)), 'Project CLI bytes differ');
  preserve(original, snapshot(project), new Set(['.gitignore']));
  assert.ok(read('.gitignore').toString().startsWith(originalIgnore), 'Pre-existing ignore rule was lost');

  // All these are toy files. Verify actual Git ignore behavior, not a claimed policy.
  put(project, '.env', 'TUTORIAL_ONLY=fictional-value\n');
  put(project, 'context/issues.local.md', '# Fictional ignored local note\n');
  put(project, 'build/fixture.txt', 'fictional ignored build output\n');
  // This particular tiny wiki uses the flat canonical index. Its optional views
  // stay local by explicit choice, not a claimed default for all projects.
  fs.appendFileSync(path.join(project, '.gitignore'), '\n# Tutorial only: locally rebuildable optional views\ncontext/.search-index.json\ncontext/.indexes/\ncontext/.symbols.json\n');
  const ignored = ['fixture-local/local-note.txt', '.env', 'context/issues.local.md', 'build/fixture.txt'];
  for (const file of ignored) {
    assert.equal(git('check-ignore', '--', file), file, 'Expected local file to be ignored');
    assert.equal(git('ls-files', '--', file), '', 'Unexpected tracked ignored file');
  }

  // Human-authored sample pages are inferred, not promoted to verified because
  // a single real boundary check passed.
  writeEfficiencyOwners(project, 'tiny');
  const config = JSON.parse(read('context/.ctx.json'));
  assert.equal(config.scaffoldTier, "lite");
  assert.equal(config.resourceMode, "pointer");
  config.maxDerivedBytes = 64 * 1024;
  put(project, 'context/.ctx.json', JSON.stringify(config, null, 2) + '\n');
  const passingCheck = run(project, process.execPath, ['tests/dispatch-check.mjs']).status;
  const nextStep = 'Read the ledger and dispatch owner pages, check the cited source and rerun the fictional boundary test before changing behavior.';
  put(project, 'memory.md', '# Memory\n\n## Current state\n\nFictional session one created inferred owner pages. The local boundary check exited 0; the pages remain inferred, not semantically verified.\n\n## Exact next step\n\n' + nextStep + '\n');
  call(['index']);
  assert.ok(!read('context/index.md').toString().includes('Derived hierarchical catalog'), 'Fixture must retain its flat index before choosing local-only views');
  const contextRevision = commit('Fictional session one: inferred context and explicit next step');
  assert.equal(git('status', '--porcelain'), '', 'Unexpected working-tree changes after first session');
  // Re-run setup on already-authored context. The source and filled pages remain intact.
  const ownedBefore = snapshot(project);
  call(setupArgs, 0, installedCli);
  preserve(ownedBefore, snapshot(project), new Set(['context/index.md']));
  preserve(original, snapshot(project), new Set(['.gitignore']));
  assert.equal(git('status', '--porcelain'), '', 'Re-running setup changed committed fixture files');

  const beforeRead = snapshot(project);
  const storageBefore = json(['storage']);
  assert.equal(storageBefore.complete, true);
  assert.equal(storageBefore.categories.derived.bytes, 0);
  assert.equal(storageBefore.derived.maxDerivedBytes, 65536);
  assert.deepEqual(snapshot(project), beforeRead, 'Storage inventory wrote files');
  const rebuild = json(['search', 'rebuild']);
  assert.equal(rebuild.ok, true);
  const storageAfter = json(['storage']);
  assert.equal(storageAfter.complete, true);
  assert.equal(storageAfter.derived.status, 'within');
  assert.equal(storageAfter.categories.derived.bytes, rebuild.storage.projectedBytes);
  assert.ok(storageAfter.categories.derived.bytes > 0 && storageAfter.categories.derived.bytes <= 65536);
  const cache = JSON.parse(read('context/.search-index.json'));
  assert.equal(cache.schema, 2);
  assert.ok(cache.records.every((row) => Object.keys(row).sort().join(',') === 'fingerprint,page'), 'Derived cache stores more than paths/fingerprints');
  assert.equal(git('check-ignore', '--', 'context/.search-index.json'), 'context/.search-index.json');
  assert.equal(git('status', '--porcelain'), '', 'Local optional artifacts became tracked/pending');
  const cachedSearch = json(['search', 'reconciliation']);
  assert.equal(cachedSearch.scoringSource, 'canonical');
  assert.ok(cachedSearch.results.some((r) => r.page === owner('ledger')));

  // Fresh CLI processes, same on-disk evidence. Compare equal limits first.
  const handoffState = snapshot(project);
  const modes = Object.fromEntries(['standard', 'compact', 'guided'].map((name) => [name, briefMode(crossTask, name, 4)]));
  for (const mode of Object.values(modes)) {
    assert.deepEqual(mode.matchedRequiredOwners, requiredOwners);
    assert.deepEqual(mode.missingRequiredOwners, []);
    assert.deepEqual(mode.selected, modes.standard.selected);
    assert.equal(mode.estimatedFullPageTokens, modes.standard.estimatedFullPageTokens);
    assert.ok(requiredOwners.every((file) => mode.verificationRequired.some((r) => r.page === file)), 'Inferred source warnings missing');
  }
  assert.notEqual(modes.compact.text, modes.guided.text, 'Adaptive formats have no difference');
  const pressure = {
    standardDefault: briefMode(pressureTask, 'standard'),
    compactDefault: briefMode(pressureTask, 'compact'),
    compactRaised: briefMode(pressureTask, 'compact', 8),
  };
  assert.equal(pressure.standardDefault.limit, 8);
  assert.equal(pressure.compactDefault.limit, 4);
  assert.equal(pressure.standardDefault.matchedRequiredOwners.length, pressureOwners.length);
  assert.equal(pressure.compactDefault.matchedRequiredOwners.length, 4);
  assert.equal(pressure.compactDefault.missingRequiredOwners.length, pressureOwners.length - 4);
  assert.deepEqual(pressure.compactRaised.missingRequiredOwners, []);
  assert.deepEqual(snapshot(project), handoffState, 'Read-only routing changed the fixture');

  // A separate process recovers the cursor; no simulated model or invented memory.
  const second = json(['brief', ...crossTask.inputs, '--profile', 'guided', '--budget', '6000', '--limit', '4']);
  assert.equal(second.resumeCursor.path, 'memory.md');
  assert.equal(second.resumeCursor.memoryState, 'available');
  assert.equal(second.resumeCursor.headLag, false);
  assert.equal(second.resumeCursor.cursorDirty, false);
  assert.deepEqual(second.resumeCursor.pendingPaths, []);
  assert.ok(read('memory.md').toString().includes(nextStep));
  assert.deepEqual(second.pages.map((p) => p.page), modes.guided.selected);
  assert.deepEqual(snapshot(project), handoffState, 'Fresh cursor read changed the project');

  // Deliberately break a fictional unit boundary, prove the actual review signal
  // and test failure, then restore the original bytes. Never stamp inferred pages.
  const changedFile = 'src/dispatch.js';
  const originalDispatch = read(changedFile).toString();
  const correct = 'return ledger_1(value);';
  assert.equal(originalDispatch.split(correct).length, 2);
  put(project, changedFile, originalDispatch.replace(correct, 'return ledger_1(value * 100);'));
  const changedState = snapshot(project);
  const stale = json(['stale']);
  assert.equal(stale.ok, false);
  assert.ok(stale.items.some((row) => row.page === owner('dispatch') && row.hits.includes(changedFile)));
  const impact = json(['impact', '--check'], 2);
  assert.ok(impact.pages.some((row) => row.page === owner('dispatch') && !row.updated));
  const review = json(['brief', ...crossTask.inputs, '--profile', 'guided', '--budget', '6000', '--limit', '4']);
  assert.ok(review.pages.some((row) => row.page === owner('dispatch') && row.verificationRequired && row.warnings.some((warning) => /STALE|changed/i.test(warning))));
  assert.equal(review.ok, false);
  // Two sequential, read-only receipts are review pointers, not evidence of verification.
  const reviewer = path.join(repo, 'examples', 'after-task-review.mjs');
  const afterTaskArgs = [reviewer, '--root', project, '--since', contextRevision];
  const afterTask = JSON.parse(run(project, process.execPath, afterTaskArgs).stdout);
  const plainDigest = json(['capture', 'digest', '--since', contextRevision]);
  assert.equal(afterTask.digestHash, plainDigest.record.hash);
  assert.equal(afterTask.base, contextRevision);
  assert.deepEqual(afterTask.paths.map(f => f.path), [changedFile]);
  assert.equal(afterTask.paths[0].sha256, sha(read(changedFile)));
  assert.deepEqual(afterTask.paths[0].candidateOwners, [{ page: owner('dispatch'), pageChanged: false }]);
  assert.equal(afterTask.omittedPaths, 0);
  assert.ok(!JSON.stringify(afterTask).includes('return ledger_1'));
  assert.equal(fs.existsSync(path.join(project, 'context', 'inbox')), false);
  run(project, process.execPath, [...afterTaskArgs, '--write'], 'nonzero');
  run(project, process.execPath, [reviewer, '--root', project, '--since', 'f'.repeat(40)], 'nonzero');
  const brokenCheck = run(project, process.execPath, ['tests/dispatch-check.mjs'], 'nonzero').status;
  assert.deepEqual(snapshot(project), changedState, 'Stale detection or failing check wrote files');
  put(project, changedFile, originalDispatch);
  const restoredCheck = run(project, process.execPath, ['tests/dispatch-check.mjs']).status;
  assert.equal(git('status', '--porcelain'), '', 'Restoring fixture source left tracked changes');
  preserve(handoffState, snapshot(project));
  assert.ok(!json(['stale']).items.some((row) => row.page === owner('dispatch')), 'Restored fixture still reports the deliberate stale boundary');

  // Exercise bounded output and excluded names on additional fictional input only.
  const extraReviewFiles = [...Array.from({ length: 15 }, (_, i) => 'a' + i + '.js'), 'context/agents/private-note.txt'];
  const extraOwners = Array.from({ length: 5 }, (_, i) => 'context/review-owner-' + i + '.md');
  for (const f of extraReviewFiles) put(project, f, 'Fictional review input only.');
  for (const f of extraOwners) put(project, f, '---\ntitle: Review owner\ntype: guide\nstatus: active\nsummary: Toy ownership.\nupdated: 2026-10-21\ncovers: [a0.js]\n---\n\n## TL;DR\nFake page body.\n');
  const extraState = snapshot(project);
  const bounded = JSON.parse(run(project, process.execPath, afterTaskArgs).stdout);
  assert.equal(bounded.paths.length, 12);
  assert.equal(bounded.omittedPaths, extraReviewFiles.length - 1 + extraOwners.length - 12);
  assert.equal(bounded.excludedPaths, 1);
  const manyOwners = bounded.paths.find(f => f.path === 'a0.js');
  assert.equal(manyOwners.candidateOwners.length, 4);
  assert.equal(manyOwners.omittedOwners, 1);
  assert.ok(!JSON.stringify(bounded).includes('private-note'));
  assert.deepEqual(snapshot(project), extraState, 'Bounded after-task review wrote fixture files');
  for (const f of [...extraReviewFiles, ...extraOwners]) fs.unlinkSync(path.join(project, f));
  assert.equal(git('status', '--porcelain'), '');
  const result = {
    demo: 'offline fictional brownfield ledger and dispatch',
    cliSha256: sha(fs.readFileSync(copiedCli)),
    install: { shippedLocalFiles: manifest.files.length, installedCliMatchesProject: true, dryRunWroteNothing: true, noGlobalInstall: true },
    setupPreflight, docsOnlySetupPreflight, interruptedSetupRecovery,
    scaffold: { originalFilesPreserved: Object.keys(original).length - 1, originalIgnorePrefixPreserved: true, sourceRevision, contextRevision, tier: config.scaffoldTier, resourceMode: config.resourceMode, portablePointersRequested: true, idempotentOnCommittedFiles: true, ignoredPaths: ignored, optionalGeneratedViewsIgnoredInFixture: true },
    storage: { beforeScaffold: storageSummary(uninitialized), beforeDerived: storageSummary(storageBefore), afterDerived: storageSummary(storageAfter), searchScoring: cachedSearch.scoringSource },
    equalLimitHandoffs: modes,
    coveragePressure: { expectedOwners: pressureOwners, ...pressure },
    secondSession: { cursorPath: second.resumeCursor.path, lastCommittedMemory: second.resumeCursor.lastCommittedMemory, headLag: second.resumeCursor.headLag, pendingPaths: second.resumeCursor.pendingPaths, nextStep, noConversationReused: true },
    staleBoundary: { changedFile, staleOwners: stale.items, outstandingReview: impact.pages.filter((row) => !row.updated), changedRouteReady: review.ok, originalCheckExit: initialCheck, firstSessionCheckExit: passingCheck, deliberatelyBrokenCheckExit: brokenCheck, restoredCheckExit: restoredCheck, originalSourceRestored: true, noAutoStamp: true },
    afterTaskReview: afterTask,
    readOnlyChecksPassed: true, modelsInvoked: 0,
    limitations: 'Synthetic local fixture, not an agent/model benchmark. Matched owner coverage is routing evidence, not answer correctness. Page estimates use characters/4, not model tokenization or full prompt usage. UTF-8 stdout bytes are measured text size, not token or cost savings. Storage covers only declared managed logical files, not entire repo/disk allocation or global installation. Inferred pages remain unverified.',
  };
  if (keep) result.keptFixture = { project, installedSkill: installed };
  if (args.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else {
    console.log('Ctxfolio: fictional brownfield first run (local CLI, no model/network)');
    console.log(`Install/scaffold: ${manifest.files.length} shipped files; identical installed/project CLI; ${result.scaffold.originalFilesPreserved} authored files preserved and existing ignore rule retained.`);
    console.log(`Setup preflight: ${setupPreflight.instructions}; ${setupPreflight.writesPerformed} writes; review required=${setupPreflight.reviewRequired}; apply ready=${setupPreflight.applyReady}. Fictional apply scripted separately.`);
    console.log(`Docs-only preflight: local Git ${docsOnlySetupPreflight.git}; detection ${docsOnlySetupPreflight.detection}; ${docsOnlySetupPreflight.instructions}; ${docsOnlySetupPreflight.writesPerformed} writes; apply ready=${docsOnlySetupPreflight.applyReady}.`);
    console.log(`Interrupted pointer setup: exit ${interruptedSetupRecovery.interruptedExit}, partial config retained, reviewed explicit retry exit ${interruptedSetupRecovery.retryExit}; doctor ${interruptedSetupRecovery.doctor}.`);
    console.log('Actual Git-ignored toy paths: ' + ignored.join(', '));
    console.log(`Storage: pre-setup incomplete; managed before derived ${storageBefore.total.bytes} B; after ${storageAfter.total.bytes} B; derived ${storageAfter.categories.derived.bytes} / ${storageAfter.derived.maxDerivedBytes} B. Installed project runtime ${storageAfter.categories.runtime.bytes} B.`);
    for (const [name, mode] of Object.entries(modes)) console.log(`${name}: ${mode.matchedRequiredOwners.length}/${requiredOwners.length} required owners, ${mode.serializedStdoutUtf8Bytes} UTF-8 output bytes, ${mode.verificationRequired.length} selected page(s) need verification.`);
    for (const [name, mode] of Object.entries(pressure)) console.log(`Pressure ${name}: limit ${mode.limit}, ${mode.matchedRequiredOwners.length}/${pressureOwners.length} required owners; missing ${mode.missingRequiredOwners.join(', ') || 'none'}.`);
    console.log(`Fresh session: ${second.resumeCursor.path}, headLag=${second.resumeCursor.headLag}; read the recorded next step.`);
    console.log(`Stale boundary: ${changedFile} needs review; actual check exits ${initialCheck} → ${brokenCheck} → ${restoredCheck} after restoration; no automatic stamp.`);
    console.log('All read-only and preservation assertions passed. Use --json for actual full handoff texts, counts and diagnostics.');
    if (keep) console.log('Fictional project kept at ' + project);
  }
} catch (e) {
  console.error('First-run walkthrough failed: ' + e.message);
  process.exitCode = 1;
} finally {
  if (!keep) {
    assert.ok(path.basename(scratch).startsWith('ctxfolio-first-run-'));
    fs.rmSync(scratch, { recursive: true, force: true });
  } else console.error('Fictional scratch retained at ' + scratch);
}
