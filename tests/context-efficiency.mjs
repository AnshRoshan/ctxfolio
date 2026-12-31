#!/usr/bin/env node
/** Matched, offline synthetic routing/footprint probe. Developer tool, not shipped CLI. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtureText = fs.readFileSync(path.join(here, '../context/evals/efficiency-fixture.json'), 'utf8');
const fixture = JSON.parse(fixtureText);
const defaultCli = path.resolve(here, '../scripts/ctx.mjs');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const posix = (s) => s.split(path.sep).join('/');
const estimate = (text) => Math.ceil(text.length / 4);
const rounded = (n) => Math.round(n * 1000) / 1000;
const sum = (items) => items.reduce((n, value) => n + value, 0);
const average = (items) => items.length ? rounded(sum(items) / items.length) : null;
const ownerPath = (id) => `context/codebase/modules/${id}.md`;
const sourcePath = (id) => `src/${id}.js`;
const marker = (id) => `ctxbench-synthetic-body-${sha(id).slice(0, 16)}`;
const branchMarker = 'ctxbenchrevisionbeacon';
const CPU_MARKER = '__ctxbench_cpu__';
// Node's actual CLI process emits self CPU usage on exit. External git child CPU
// is excluded; wall clock includes startup and synchronous child invocations.
const cpuPrelude = `data:text/javascript,${encodeURIComponent(`import {writeSync} from 'node:fs';process.on('exit',()=>writeSync(2,'\\n${CPU_MARKER}'+JSON.stringify(process.resourceUsage())+'\\n'));`)}`;

function options(argv) {
  const result = { baseline: defaultCli, candidate: null, scaffold: 'standard' };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === '--json') continue;
    if (!['--baseline', '--candidate', '--scaffold'].includes(flag) || !argv[i + 1] || argv[i + 1].startsWith('--')) {
      throw new Error('usage: node tests/context-efficiency.mjs [--baseline /local/scripts/ctx.mjs] [--candidate /local/scripts/ctx.mjs] [--scaffold standard|lite] [--json]');
    }
    result[flag.slice(2)] = argv[++i];
  }
  assert.ok(['standard', 'lite'].includes(result.scaffold), 'scaffold must be standard or lite');
  for (const key of ['baseline', 'candidate']) {
    if (!result[key]) continue;
    // Only explicitly chosen local, trusted CLI entrypoints are executable.
    const file = path.resolve(result[key]);
    assert.equal(path.basename(file), 'ctx.mjs', 'choose a local ctx.mjs entrypoint');
    assert.ok(fs.statSync(file).isFile(), 'CLI must be a regular file');
    result[key] = fs.realpathSync(file);
  }
  return result;
}

function validateFixture() {
  assert.equal(fixture.schemaVersion, 1);
  const ids = fixture.modules.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]+$/);
  assert.equal(new Set(fixture.shapes.map((s) => s.id)).size, fixture.shapes.length);
  assert.equal(new Set(fixture.tasks.map((t) => t.id)).size, fixture.tasks.length);
  for (const t of fixture.tasks) {
    assert.ok(t.inputs.length && t.inputs.every((s) => typeof s === 'string' && s && !s.startsWith('--')));
    assert.ok(t.owners.every((id) => ids.includes(id)) && new Set(t.owners).size === t.owners.length);
    assert.ok(t.owners.length || t.blindSpot);
  }
  for (const s of fixture.shapes) {
    assert.ok(Number.isInteger(s.extraModules) && s.extraModules >= 0 && s.extraModules <= 100);
    assert.ok(Number.isInteger(s.functionsPerModule) && s.functionsPerModule > 0 && s.functionsPerModule <= 100);
  }
}

function write(root, file, text) {
  const abs = path.join(root, file);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, text);
}
function generatedModules(shape) {
  return [...fixture.modules, ...Array.from({ length: shape.extraModules }, (_, i) => {
    const id = `station-${String(i + 1).padStart(2, '0')}`;
    return { id, title: `Station ${i + 1} allocation`, term: `allocation${i + 1}`, tag: 'dispatch' };
  })];
}
function sourceBody(module, count) {
  // Varied deterministic source functions, not source-size padding or real data.
  const boundary = module.id === 'dispatch' ? `import { ledger_1 } from './ledger.js';\n\n// Keep the ledger's integer minor-unit amount unchanged at dispatch.\nexport function dispatchLedger(value) { return ledger_1(value); }\n` : module.id === 'ledger' ? '// Amounts are integer minor units, not whole currency units.\n' : '';
  return `// ${marker(module.id)}\n// Fictional ${module.title} functions for the fixture only.\n${boundary}` +
    Array.from({ length: count }, (_, i) => {
      const base = module.id.replace(/-/g, '_');
      return `\nexport function ${base}_${i + 1}(value, ceiling = ${20 + i}) {\n  const number = Number(value);\n  if (!Number.isFinite(number) || number < 0) return { accepted: false, amount: 0 };\n  return { accepted: true, amount: Math.min(Math.floor(number), ceiling) };\n}\n`;
    }).join('');
}
function ownerBody(module, count) {
  const boundary = module.id === 'ledger' ? 'Amounts are integer minor units; consumers must preserve that contract.' : module.id === 'dispatch' ? 'The dispatchLedger function delegates to ledger_1 and passes through its amount and accepted state.' : 'No cross-module contract is assumed.';
  return `---\ntitle: ${module.title}\ntype: module\nstatus: active\nsummary: Fictional ${module.term} input boundary and returned amount contract\nupdated: 2026-01-01\nconfidence: inferred\ntags: [${module.tag}]\ncovers: [${sourcePath(module.id)}]\n---\n\n# ${module.title}\n\n## TL;DR\n\n- ${module.term} accepts finite nonnegative numbers; rejection returns zero.\n- The source owns the exact ceiling and implementation.\n\n## Source boundary\n\nThe synthetic module has ${count} named functions under \`${sourcePath(module.id)}\`. Positive amounts are floored and capped. ${boundary} No external service, real identity, or record is involved.\n`;
}
function makeSource(root, shape) {
  const modules = generatedModules(shape);
  write(root, 'package.json', JSON.stringify({ name: 'ctxbench-fixture', private: true, type: 'module' }) + '\n');
  write(root, 'README.md', '# Fictional inventory fixture\n\nGenerated for local context-efficiency measurements. Run `node tests/dispatch-check.mjs` for the synthetic boundary check.\n');
  write(root, 'AGENTS.md', '# Fixture agent guidance\n\nThis is a fictional local project. Preserve the ledger integer minor-unit contract when editing dispatch. Run `node tests/dispatch-check.mjs`. When project context is installed, read `context/index.md`, `memory.md` and use `node context/ctx.mjs brief` for the relevant files. Never use external services or real records.\n');
  write(root, 'docs/dispatch-contract.md', '# Dispatch amount contract\n\nThe fictional dispatch consumer preserves the ledger integer minor-unit amount and accepted state. For implementation see `src/ledger.js` and `src/dispatch.js`; the local check is `node tests/dispatch-check.mjs`.\n');
  write(root, 'tests/dispatch-check.mjs', "import assert from 'node:assert/strict';\nimport { dispatchLedger } from '../src/dispatch.js';\nassert.deepEqual(dispatchLedger(7.9), { accepted: true, amount: 7 });\nassert.deepEqual(dispatchLedger(-1), { accepted: false, amount: 0 });\nassert.deepEqual(dispatchLedger(100), { accepted: true, amount: 20 });\n");
  for (const m of modules) write(root, sourcePath(m.id), sourceBody(m, shape.functionsPerModule));
  write(root, 'src/unmapped.js', `// ${marker('unmapped')}\nexport function orphan(value) { return Boolean(value); }\n`);
  return modules;
}

// The tutorial and benchmark consume the same generator and fixed source/task fixture.
function findShape(shapeId) { const shape = fixture.shapes.find((s) => s.id === shapeId); assert.ok(shape, 'unknown efficiency fixture shape'); return shape; }
export function writeEfficiencySource(root, shapeId = 'tiny') { return makeSource(root, findShape(shapeId)); }
export function writeEfficiencyOwners(root, shapeId = 'tiny') { const shape = findShape(shapeId); const modules = generatedModules(shape); for (const m of modules) write(root, ownerPath(m.id), ownerBody(m, shape.functionsPerModule)); return modules; }
export { fixture as efficiencyFixture };

function snapshot(root) {
  const records = new Map();
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const abs = path.join(dir, entry.name);
      const relative = posix(path.relative(root, abs));
      const stat = fs.lstatSync(abs);
      if (entry.isSymbolicLink()) {
        const bytes = Buffer.from(fs.readlinkSync(abs));
        records.set(relative, { bytes: bytes.length, sha256: sha(bytes), mtimeMs: stat.mtimeMs, kind: 'symlink' });
      } else if (entry.isDirectory()) visit(abs);
      else if (entry.isFile()) {
        const bytes = fs.readFileSync(abs);
        records.set(relative, { bytes: bytes.length, sha256: sha(bytes), mtimeMs: stat.mtimeMs, kind: 'file' });
      }
    }
  }
  visit(root);
  return records;
}
function hashSnapshot(records) {
  return sha([...records].map(([p, r]) => `${p}\0${r.kind}\0${r.bytes}\0${r.sha256}\n`).join(''));
}
function diffSnapshots(a, b) {
  const changed = [];
  for (const p of new Set([...a.keys(), ...b.keys()])) {
    const old = a.get(p), next = b.get(p);
    if (!old || !next || old.sha256 !== next.sha256 || old.kind !== next.kind || old.mtimeMs !== next.mtimeMs) changed.push(p);
  }
  return changed.sort();
}
// Ratios on the fixed-source measurements require the original denominator,
// not the current sizes of whatever files still happen to occupy its paths.
// Reuse the existing snapshots; a new generated file is allowed, but an
// original file cannot be removed, replaced by a link or changed in content.
function assertOriginalPreserved(original, records, phase) {
  for (const [file, expected] of original) {
    const actual = records.get(file);
    assert.ok(actual && actual.kind === expected.kind && actual.bytes === expected.bytes && actual.sha256 === expected.sha256,
      `${phase} changed or removed original fixture file: ${file}`);
  }
}
function testOriginalPreservation() {
  const rec = (text, kind = 'file') => ({ bytes: Buffer.byteLength(text), sha256: sha(text), kind });
  const original = new Map([['AGENTS.md', rec('guide')], ['src/example.js', rec('source')]]);
  const after = new Map([...original, ['context/ctx.mjs', rec('generated')]]);
  assert.doesNotThrow(() => assertOriginalPreserved(original, after, 'setup'));
  const changed = new Map(after).set('AGENTS.md', rec('longer guide'));
  const rewritten = new Map(after).set('src/example.js', rec('edited'));
  const missing = new Map(after); missing.delete('AGENTS.md');
  const link = new Map(after).set('AGENTS.md', rec('guide', 'symlink'));
  for (const [sample, file] of [[changed, 'AGENTS.md'], [rewritten, 'src/example.js'], [missing, 'AGENTS.md'], [link, 'AGENTS.md']]) {
    assert.throws(() => assertOriginalPreserved(original, sample, 'setup'), { message: 'setup changed or removed original fixture file: ' + file });
  }
}
function category(file, original, owners) {
  if (original.has(file)) return 'originalRepository';
  if (file === 'context/ctx.mjs') return 'copiedRuntime';
  if (owners.has(file)) return 'authoredOwnerPages';
  if (/^context\/(?:raw|sources)\//.test(file)) return 'rawAndSourceEvidence';
  if (file.startsWith('context/archive/')) return 'archive';
  if (/^context\/(?:\.indexes\/|\.search-index\.json$|\.symbols\.json$|facts\.md$)/.test(file)) return 'derived';
  if (file === 'context/index.md') return 'orientationCatalog';
  if (file === 'memory.md' || /^context\/(?:agents\/|log\.md$|issues(?:\.local)?\.md$|current-issues\.md$)/.test(file)) return 'sessionAndQueues';
  if (file.endsWith('.md') && file.startsWith('context/')) return 'scaffoldPages';
  if (/^\.(?:agents|claude|cursor|github|qoder)\//.test(file) || /^(?:AGENTS|CLAUDE|GEMINI)(?:\.local)?\.md$/.test(file)) return 'agentResources';
  return 'otherGenerated';
}
function footprint(records, original, owners) {
  const categories = {};
  for (const [file, record] of records) {
    const name = category(file, original, owners);
    const group = categories[name] ||= { bytes: 0, files: 0, symlinks: 0 };
    group.bytes += record.bytes; group.files++; group.symlinks += record.kind === 'symlink' ? 1 : 0;
  }
  const sourceBytes = categories.originalRepository?.bytes || 0;
  const sourceFiles = categories.originalRepository?.files || 0;
  const generatedBytes = sum(Object.entries(categories).filter(([k]) => k !== 'originalRepository').map(([, v]) => v.bytes));
  const knowledgeCategories = ['authoredOwnerPages', 'rawAndSourceEvidence', 'archive', 'derived', 'orientationCatalog', 'sessionAndQueues', 'scaffoldPages'];
  const knowledgeBytes = sum(knowledgeCategories.map((c) => categories[c]?.bytes || 0));
  return { sourceBytes, sourceFiles, generatedBytes, knowledgeBytes, generatedToRepoRatio: sourceBytes ? rounded(generatedBytes / sourceBytes) : null, knowledgeToRepoRatio: sourceBytes ? rounded(knowledgeBytes / sourceBytes) : null, categories };
}
function duplication(root, original, records, modules) {
  const sources = [...original.keys()].filter((p) => p.startsWith('src/'));
  const checks = [...modules.map((m) => marker(m.id)), marker('unmapped')];
  const bodies = sources.map((f) => fs.readFileSync(path.join(root, f)));
  const hits = [];
  for (const [file, metadata] of records) {
    if (original.has(file) || metadata.kind !== 'file') continue;
    const bytes = fs.readFileSync(path.join(root, file));
    const canaries = checks.filter((m) => bytes.includes(m)).length;
    const fullBodies = bodies.filter((body) => bytes.includes(body)).length;
    if (canaries || fullBodies) hits.push({ file, canaries, fullBodies });
  }
  return { markerMatches: sum(hits.map((h) => h.canaries)), exactSourceFileMatches: sum(hits.map((h) => h.fullBodies)), hits };
}

function makeRunner(env) {
  function run(cli, root, args, json = true) {
    const started = performance.now();
    const r = spawnSync(process.execPath, ['--import', cpuPrelude, cli, ...args, '--root', root, ...(json ? ['--json'] : [])], {
      cwd: root, env, encoding: 'utf8', timeout: 120000, maxBuffer: 8 * 1024 * 1024,
    });
    const wallMs = rounded(performance.now() - started);
    if (r.error || r.signal) throw new Error(`${args[0]} did not finish: ${r.error?.code || r.signal}`);
    const cpuLine = (r.stderr || '').split('\n').find((s) => s.startsWith(CPU_MARKER));
    assert.ok(cpuLine, `${args[0]} missing CPU observation`);
    const resources = JSON.parse(cpuLine.slice(CPU_MARKER.length));
    const timing = { wallMs, cliUserCpuMs: rounded(resources.userCPUTime / 1000), cliSystemCpuMs: rounded(resources.systemCPUTime / 1000) };
    assert.equal(r.status, 0, `${args[0]} exited ${r.status}: ${String(r.stderr).split(CPU_MARKER)[0].slice(0, 300)}`);
    const data = json ? JSON.parse(r.stdout) : null;
    return { data, timing, stdoutUtf8Bytes: Buffer.byteLength(r.stdout), stdoutEstimatedTokens: estimate(r.stdout) };
  }
  function git(root, ...args) {
    const r = spawnSync('git', ['-c', `core.hooksPath=${env.CTXBENCH_EMPTY_HOOKS}`, ...args], { cwd: root, env, encoding: 'utf8', timeout: 30000 });
    if (r.error || r.signal || r.status !== 0) throw new Error(`git ${args[0]} failed in the disposable fixture: ${r.error?.code || r.signal || r.status}`);
    return r.stdout.trim();
  }
  return { run, git };
}
// Attribution isolates mandatory orientation from optional page selection.
// The fixed fixture labels expected owners only, not semantic irrelevance.
function selectionAttribution(task, orientationPaths, taskPaths, pageBytes) {
  if (!task.owners.length) return null;
  const requiredOwnerPaths = task.owners.map(ownerPath), required = new Set(requiredOwnerPaths);
  const orientation = [...new Set(orientationPaths)], mandatory = new Set(orientation);
  const optional = [...new Set(taskPaths)].filter((p) => !mandatory.has(p));
  const bucket = (paths) => ({ paths, utf8Bytes: sum(paths.map((p) => {
    const bytes = pageBytes.get(p);
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'missing observed page bytes');
    return bytes;
  })) });
  const expectedTaskPages = bucket(optional.filter((p) => required.has(p)));
  const otherTaskPages = bucket(optional.filter((p) => !required.has(p)));
  const orientationBucket = { ...bucket(orientation), expectedOwnerPaths: orientation.filter((p) => required.has(p)) };
  assert.equal(orientation.length + optional.length, pageBytes.size, 'page attribution did not partition selected pages');
  assert.equal(orientationBucket.utf8Bytes + expectedTaskPages.utf8Bytes + otherTaskPages.utf8Bytes, sum([...pageBytes.values()]), 'page attribution did not partition observed UTF-8 bytes');
  return { requiredOwnerPaths, orientation: orientationBucket, expectedTaskPages, otherTaskPages,
    taskSelectionPrecision: optional.length ? rounded(expectedTaskPages.paths.length / optional.length) : null };
}
function summarizeAttribution(rows) {
  // Sum per-task observations, not globally distinct paths or storage bytes.
  const withTaskPages = rows.filter((r) => r.taskSelectionPrecision !== null);
  const total = (key) => ({ pages: sum(rows.map((r) => r[key].paths.length)), utf8Bytes: sum(rows.map((r) => r[key].utf8Bytes)) });
  return { orientation: { ...total('orientation'), expectedOwners: sum(rows.map((r) => r.orientation.expectedOwnerPaths.length)) },
    expectedTaskPages: total('expectedTaskPages'), otherTaskPages: total('otherTaskPages'),
    tasksWithTaskPages: withTaskPages.length, taskSelectionPrecision: average(withTaskPages.map((r) => r.taskSelectionPrecision)) };
}
function testSelectionAttribution() {
  const task = { owners: ['ledger', 'dispatch'] };
  const ledger = ownerPath('ledger'), dispatch = ownerPath('dispatch'), other = ownerPath('receipt'), orientation = 'context/index.md';
  const rows = new Map([[orientation, 10], [ledger, 20], [dispatch, 30], [other, 40]]);
  const result = selectionAttribution(task, [orientation, ledger, ledger], [ledger, dispatch, other, other], rows);
  assert.deepEqual(result, { requiredOwnerPaths: [ledger, dispatch], orientation: { paths: [orientation, ledger], utf8Bytes: 30, expectedOwnerPaths: [ledger] },
    expectedTaskPages: { paths: [dispatch], utf8Bytes: 30 }, otherTaskPages: { paths: [other], utf8Bytes: 40 }, taskSelectionPrecision: 0.5 });
  const onlyOrientation = selectionAttribution(task, [ledger], [], new Map([[ledger, 20]]));
  assert.equal(onlyOrientation.taskSelectionPrecision, null);
  const onlyOther = selectionAttribution(task, [], [other], new Map([[other, 40]]));
  assert.equal(onlyOther.taskSelectionPrecision, 0);
  assert.equal(selectionAttribution({ owners: [] }, [], [], new Map()), null);
  assert.deepEqual(summarizeAttribution([result, onlyOrientation, onlyOther]), {
    orientation: { pages: 3, utf8Bytes: 50, expectedOwners: 2 }, expectedTaskPages: { pages: 1, utf8Bytes: 30 }, otherTaskPages: { pages: 2, utf8Bytes: 80 },
    tasksWithTaskPages: 2, taskSelectionPrecision: 0.25 });
}

function coverage(task, paths) {
  if (!task.owners.length) return null;
  const expected = task.owners.map(ownerPath);
  const actual = new Set(paths);
  const hits = expected.filter((p) => actual.has(p)).length;
  return { requiredOwners: expected.length, matchedOwners: hits, allRequiredOwnerHit: Number(hits === expected.length), anyHit: Number(hits > 0), requiredOwnerCoverage: rounded(hits / expected.length), precision: actual.size ? rounded(hits / actual.size) : 0, missingOwners: expected.filter((p) => !actual.has(p)) };
}
function summarize(route) {
  const scored = route.filter((p) => p.coverage !== null);
  return { scoredTasks: scored.length, selectionAttribution: summarizeAttribution(scored.map((p) => p.selectionAttribution)), allRequiredOwnerHitRate: average(scored.map((p) => p.coverage.allRequiredOwnerHit)), anyHitRate: average(scored.map((p) => p.coverage.anyHit)), requiredOwnerCoverage: average(scored.map((p) => p.coverage.requiredOwnerCoverage)), precision: average(scored.map((p) => p.coverage.precision)), selectedPageUtf8Bytes: sum(scored.map((p) => p.selectedPageUtf8Bytes)), estimatedFullPageTokens: sum(scored.map((p) => p.estimatedFullPageTokens)), serializedStdoutUtf8Bytes: sum(scored.map((p) => p.stdoutUtf8Bytes)), handoffUtf8Bytes: scored.every((p) => p.handoff !== null) ? sum(scored.map((p) => p.handoff.bytes)) : null, wallMs: rounded(sum(scored.map((p) => p.timing.wallMs))), cliUserCpuMs: rounded(sum(scored.map((p) => p.timing.cliUserCpuMs))), cliSystemCpuMs: rounded(sum(scored.map((p) => p.timing.cliSystemCpuMs))) };
}
// Compare the same named profile across two CLI revisions. Cross-profile
// deltas against the baseline default remain useful, but answer a different question.
function pairMode(baseline, candidate, metrics) {
  if (baseline.availability !== 'measured' || candidate.availability !== 'measured') {
    return { availability: 'unavailable', baselineAvailability: baseline.availability, candidateAvailability: candidate.availability };
  }
  assert.deepEqual(candidate.tasks.map((t) => t.id), baseline.tasks.map((t) => t.id), 'paired fixture task IDs differ');
  const ownerChanges = [];
  let capsKnown = true, capsDiffer = false;
  for (const [i, after] of candidate.tasks.entries()) {
    const before = baseline.tasks[i];
    const oldLimit = before.handoff?.profile?.limit, newLimit = after.handoff?.profile?.limit;
    if (!Number.isSafeInteger(oldLimit) || oldLimit < 1 || !Number.isSafeInteger(newLimit) || newLimit < 1) capsKnown = false;
    else if (oldLimit !== newLimit) capsDiffer = true;
    // null means explicitly unbounded; an omitted/invalid budget is unknown.
    const knownBudget = (value) => value === null || (Number.isSafeInteger(value) && value >= 0);
    if (!knownBudget(before.budget) || !knownBudget(after.budget)) capsKnown = false;
    else if (before.budget !== after.budget) capsDiffer = true;
    assert.equal(before.coverage === null, after.coverage === null, 'paired task scoring differs');
    if (!before.coverage) continue; // Deliberately uncovered tasks are not owner-scored.
    const oldMissing = before.coverage.missingOwners, newMissing = after.coverage.missingOwners;
    const gained = oldMissing.filter((p) => !newMissing.includes(p));
    const lost = newMissing.filter((p) => !oldMissing.includes(p));
    if (gained.length || lost.length) ownerChanges.push({ task: after.id, gained, lost });
  }
  return { availability: 'measured', reportedCaps: capsDiffer ? 'different' : capsKnown ? 'same' : 'unknown',
    delta: Object.fromEntries(metrics.map((k) => [k, baseline.summary[k] === null || candidate.summary[k] === null ? null : rounded(candidate.summary[k] - baseline.summary[k])])),
    ownerChanges };
}

function testPairMode() {
  const row = (id, missing, limit = 4) => ({ id, coverage: missing === null ? null : { missingOwners: missing }, budget: 6000, handoff: { profile: { limit } } });
  const mode = (...tasks) => ({ availability: 'measured', summary: { anyHitRate: 1, handoffUtf8Bytes: null }, tasks });
  const base = mode(row('boundary', ['dispatch']), row('uncovered', null));
  const swap = mode(row('boundary', ['ledger']), row('uncovered', null));
  assert.deepEqual(pairMode(base, swap, ['anyHitRate', 'handoffUtf8Bytes']), { availability: 'measured', reportedCaps: 'same', delta: { anyHitRate: 0, handoffUtf8Bytes: null },
    ownerChanges: [{ task: 'boundary', gained: ['dispatch'], lost: ['ledger'] }] });
  assert.deepEqual(pairMode(base, base, []).ownerChanges, []);
  swap.tasks[0].handoff.profile.limit = 5;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'different');
  swap.tasks[0].handoff = null;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'unknown');
  swap.tasks[0].budget = 5000;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'different');
  swap.tasks[0].handoff = {};
  assert.equal(pairMode(base, swap, []).reportedCaps, 'different'); // a known budget difference still dominates
  swap.tasks[0].handoff = { profile: { limit: 4 } };
  delete swap.tasks[0].budget;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'unknown');
  delete base.tasks[0].budget;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'unknown');
  base.tasks[0].budget = null;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'unknown');
  swap.tasks[0].budget = null;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'same');
  swap.tasks[0].budget = 0;
  assert.equal(pairMode(base, swap, []).reportedCaps, 'different');
  assert.equal(pairMode({ availability: 'unavailable' }, base, []).availability, 'unavailable');
  assert.equal(pairMode(base, { availability: 'unavailable' }, []).availability, 'unavailable');
  assert.throws(() => pairMode(base, mode(row('other', [])), []), /paired fixture task IDs differ/);
}

function evaluateRoute(root, task, info, fixtureFiles, expectedProfile) {
  const d = info.data;
  assert.equal(d.command, 'brief');
  assert.ok(Array.isArray(d.alwaysRead) && Array.isArray(d.pages), 'brief returned route arrays');
  const paths = [...new Set([...d.alwaysRead, ...d.pages].map((p) => p.page))];
  assert.ok(paths.every((p) => fixtureFiles.has(p)), 'route paths must be generated fixture files');
  const pageContents = paths.map((p) => fs.readFileSync(path.join(root, p), 'utf8'));
  const estimatedFullPageTokens = sum(pageContents.map(estimate));
  assert.equal(d.estimatedTokens, estimatedFullPageTokens, 'declared full-page estimate matches fixture chars/4');
  assert.ok(d.budgetExceeded || d.budget === null || d.estimatedTokens <= d.budget, 'estimate exceeds declared budget');
  if (task.blindSpot) assert.ok(d.blindSpots.includes(task.blindSpot), `missing blind spot: ${task.id}`);
  const matched = coverage(task, paths);
  const attribution = selectionAttribution(task, d.alwaysRead.map((p) => p.page), d.pages.map((p) => p.page), new Map(paths.map((p, i) => [p, Buffer.byteLength(pageContents[i])])));
  if (task.mustRoute) assert.equal(matched.allRequiredOwnerHit, 1, `required exact owner missed: ${task.id}`);
  let handoff = null;
  if (expectedProfile) {
    assert.equal(d.profile?.name, expectedProfile);
    assert.ok(typeof d.handoff?.text === 'string');
    assert.equal(d.handoff.bytes, Buffer.byteLength(d.handoff.text));
    assert.equal(d.handoff.estimatedTokens, estimate(d.handoff.text));
    handoff = { bytes: d.handoff.bytes, estimatedTokens: d.handoff.estimatedTokens, profile: d.profile };
  }
  return { id: task.id, retrievedPaths: paths, selectedTaskPaths: d.pages.map((p) => p.page), coverage: matched, selectionAttribution: attribution, selectedPageUtf8Bytes: sum(pageContents.map((s) => Buffer.byteLength(s))), estimatedFullPageTokens, stdoutUtf8Bytes: info.stdoutUtf8Bytes, stdoutEstimatedTokens: info.stdoutEstimatedTokens, handoff, timing: info.timing, budget: d.budget, budgetExceeded: d.budgetExceeded, blindSpots: d.blindSpots, verificationRequired: [...d.alwaysRead, ...d.pages].filter((p) => p.verificationRequired).map((p) => p.page), routingErrors: d.routingErrors.length };
}
function runProfile(root, cli, profile, runner, fixtureFiles) {
  const flags = profile === 'default' ? [] : ['--profile', profile];
  const route = [];
  for (const task of fixture.tasks) {
    const info = runner.run(cli, root, ['brief', ...task.inputs, ...flags]);
    // Older CLI versions accept unknown boolean flags; never interpret an
    // unacknowledged profile as a real mode or report a fake comparison.
    if (profile !== 'default' && info.data.profile?.name !== profile) return { availability: 'unavailable', reason: 'CLI did not acknowledge requested profile metadata' };
    route.push(evaluateRoute(root, task, info, fixtureFiles, profile === 'default' ? null : profile));
  }
  return { availability: 'measured', tasks: route, summary: summarize(route) };
}
function bareReference(root, original) {
  // Read all original application files, not a simulated agent or semantic score.
  const start = performance.now();
  const cpu = process.cpuUsage();
  const body = [...original.keys()].map((p) => fs.readFileSync(path.join(root, p), 'utf8'));
  const usage = process.cpuUsage(cpu);
  return { kind: 'read-all-original-files-reference', sourceFileCoverage: 1, ownerCoverage: null, precision: null, utf8BytesPerTask: sum(body.map((s) => Buffer.byteLength(s))), estimatedTokensPerTask: sum(body.map(estimate)), wallMs: rounded(performance.now() - start), harnessUserCpuMs: rounded(usage.user / 1000), harnessSystemCpuMs: rounded(usage.system / 1000) };
}

function measureShape(root, cli, shape, scaffold, runner) {
  fs.mkdirSync(root, { recursive: true });
  const modules = makeSource(root, shape);
  const original = snapshot(root);
  const owners = new Set(modules.map((m) => ownerPath(m.id)));
  const bare = bareReference(root, original);
  runner.git(root, 'init', '-q', '-b', 'bench-base');
  fs.appendFileSync(path.join(root, '.git/info/exclude'), '\ncontext/.search-index.json\ncontext/.indexes/\n');
  const setup = runner.run(cli, root, ['setup', `--${scaffold}`, '--portable-pointers'], false);
  const setupState = snapshot(root);
  assertOriginalPreserved(original, setupState, 'setup');
  writeEfficiencyOwners(root, shape.id);
  // Deliberately separate raw evidence and archival note; neither contains a source body.
  write(root, 'context/raw/fixture-note.txt', 'Synthetic observation: no external services are used.\n');
  write(root, 'context/archive/fixture-note.md', '# Retired invented reminder\n\nThis archived note is not current guidance.\n');
  const indexed = runner.run(path.join(root, 'context/ctx.mjs'), root, ['index'], false);
  runner.git(root, 'add', '--all');
  runner.git(root, 'commit', '-qm', 'Synthetic benchmark base');
  const authored = snapshot(root);
  assertOriginalPreserved(original, authored, 'index');
  const fixtureFiles = new Set(authored.keys());
  const copied = path.join(root, 'context/ctx.mjs');
  assert.equal(sha(fs.readFileSync(copied)), sha(fs.readFileSync(cli)), 'setup copied an unexpected CLI');
  const profiles = {};
  for (const p of ['default', 'compact', 'guided']) profiles[p] = runProfile(root, copied, p, runner, fixtureFiles);
  if (profiles.compact.availability === 'measured' && profiles.guided.availability === 'measured') {
    // Profiles are intended to vary handoff detail, not rank or evidence budget.
    for (let i = 0; i < fixture.tasks.length; i++) {
      assert.deepEqual(profiles.compact.tasks[i].retrievedPaths, profiles.guided.tasks[i].retrievedPaths, 'matched compact/guided routing differs');
      assert.equal(profiles.compact.tasks[i].budget, profiles.guided.tasks[i].budget, 'matched profile budget differs');
    }
  }
  const repeat = runner.run(copied, root, ['brief', ...fixture.tasks[0].inputs]);
  assert.deepEqual(evaluateRoute(root, fixture.tasks[0], repeat, fixtureFiles, null).retrievedPaths, profiles.default.tasks[0].retrievedPaths, 'no-op route changed');
  const overflow = runner.run(copied, root, ['brief', ...fixture.tasks[0].inputs, '--budget', '0']);
  assert.equal(overflow.data.budgetExceeded, true, 'orientation overflow not reported');
  assert.equal(overflow.data.pages.length, 0, 'orientation overflow returned task pages');
  assert.equal(overflow.data.ok, false);
  const afterReads = snapshot(root);
  const noOpWrites = diffSnapshots(authored, afterReads);
  assert.deepEqual(noOpWrites, [], 'brief/profile/overflow modified fixture bytes or mtimes');

  const build = runner.run(copied, root, ['search', 'rebuild']);
  const rebuilt = snapshot(root);
  assertOriginalPreserved(original, rebuilt, 'derived rebuild');
  const secondBuild = runner.run(copied, root, ['search', 'rebuild']);
  const afterSecondBuild = snapshot(root);
  const repeatedRebuildWrites = diffSnapshots(rebuilt, afterSecondBuild);
  assert.deepEqual(repeatedRebuildWrites, [], 'unchanged explicit rebuild rewrites the fixture');
  const search = runner.run(copied, root, ['search', 'orchardbeacon']);
  assert.ok(search.data.results.some((p) => p.page === ownerPath('receipt')));
  assert.deepEqual(diffSnapshots(rebuilt, snapshot(root)), [], 'search silently rewrote the fixture');
  const dup = duplication(root, original, rebuilt, modules);
  assert.equal(dup.markerMatches + dup.exactSourceFileMatches, 0, 'raw synthetic source payload copied to context artifacts');

  // One real local branch revision; derived cache must not hide current owners.
  runner.git(root, 'switch', '-q', '-c', 'bench-change');
  fs.appendFileSync(path.join(root, sourcePath('ledger')), '\nexport const revised = true;\n');
  fs.appendFileSync(path.join(root, ownerPath('ledger')), `\n## Revision marker\n\nSynthetic ${branchMarker} added in this branch.\n`);
  runner.git(root, 'add', sourcePath('ledger'), ownerPath('ledger'));
  runner.git(root, 'commit', '-qm', 'Synthetic benchmark revision');
  const branchBefore = snapshot(root);
  const changedSearch = runner.run(copied, root, ['search', branchMarker]);
  assert.ok(changedSearch.data.results.some((p) => p.page === ownerPath('ledger')), 'stale cache hid branch owner');
  const branchAfter = snapshot(root);
  assert.deepEqual(diffSnapshots(branchBefore, branchAfter), [], 'stale branch search wrote data');
  // This branch explicitly changes original source; compare only generated
  // bytes, not a fixed-source ratio, until the original revision is restored.
  const revisionDelta = footprint(branchBefore, original, owners).generatedBytes - footprint(rebuilt, original, owners).generatedBytes;
  runner.git(root, 'switch', '-q', 'bench-base');
  const backBefore = snapshot(root);
  const backSearch = runner.run(copied, root, ['search', branchMarker]);
  assert.ok(!backSearch.data.results.some((p) => p.page === ownerPath('ledger')), 'old branch returned future owner content');
  assert.deepEqual(diffSnapshots(backBefore, snapshot(root)), [], 'branch-return search wrote data');
  assert.equal(hashSnapshot(backBefore), hashSnapshot(rebuilt), 'branch return changed original fixture bytes');

  return { shape: shape.id, scaffold, moduleCount: modules.length, sourceFixtureSha256: hashSnapshot(original), authoredOwnerSha256: hashSnapshot(new Map([...authored].filter(([p]) => owners.has(p)))),
    bareReference: bare, setup: { timing: setup.timing, footprint: footprint(setupState, original, owners) }, authored: { indexTiming: indexed.timing, footprint: footprint(authored, original, owners) }, profiles,
    readOnlyAndGrowth: { noOpWrites, repeatedBriefTiming: repeat.timing, overflow: { budget: overflow.data.budget, budgetExceeded: overflow.data.budgetExceeded, selectedTaskPages: overflow.data.pages.length, estimatedOrientationTokens: overflow.data.estimatedTokens },
      explicitRebuild: { timing: build.timing, pages: build.data.pages, footprint: footprint(rebuilt, original, owners), addedGeneratedBytes: footprint(rebuilt, original, owners).generatedBytes - footprint(authored, original, owners).generatedBytes }, repeatedRebuildWrites, repeatedRebuildTiming: secondBuild.timing, searchSource: search.data.source, duplication: dup, branchRevision: { addedGeneratedBytes: revisionDelta, searchSource: changedSearch.data.source, expectedOwnerFound: true, cacheReadOnly: true, returnSearchSource: backSearch.data.source, returnedFixtureHash: hashSnapshot(backBefore) } } };
}

function benchmark(opts) {
  validateFixture();
  testOriginalPreservation();
  testPairMode();
  const exemplar = coverage({ owners: ['ledger', 'dispatch'] }, ['context/index.md', ownerPath('ledger'), ownerPath('ledger')]);
  assert.deepEqual(exemplar, { requiredOwners: 2, matchedOwners: 1, allRequiredOwnerHit: 0, anyHit: 1, requiredOwnerCoverage: 0.5, precision: 0.5, missingOwners: [ownerPath('dispatch')] });
  testSelectionAttribution();
  const scratch = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-efficiency-')));
  try {
    // Explicitly isolate the git configuration and keep every write inside scratch.
    const home = path.join(scratch, 'home'); fs.mkdirSync(home);
    const hooks = path.join(scratch, 'empty-hooks'); fs.mkdirSync(hooks);
    const gitconfig = path.join(home, 'gitconfig'); fs.writeFileSync(gitconfig, '');
    const env = { PATH: process.env.PATH || process.env.Path || '', ...(process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}), HOME: home, USERPROFILE: home, TMPDIR: scratch, TEMP: scratch, TMP: scratch, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: gitconfig, GIT_TERMINAL_PROMPT: '0', GIT_AUTHOR_NAME: 'Synthetic Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid', GIT_COMMITTER_NAME: 'Synthetic Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid', GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z', CTXBENCH_EMPTY_HOOKS: hooks };
    const runner = makeRunner(env);
    const roles = [{ label: 'baseline', cli: opts.baseline }, ...(opts.candidate ? [{ label: 'candidate', cli: opts.candidate }] : [])];
    const runs = roles.map(({ label, cli }) => ({ label, cliSha256: sha(fs.readFileSync(cli)), shapes: fixture.shapes.map((shape) => {
      console.error(`Measuring ${label} ${shape.id} (${opts.scaffold})`);
      return measureShape(path.join(scratch, label, shape.id), cli, shape, opts.scaffold, runner);
    }) }));
    if (runs.length === 2) for (let i = 0; i < fixture.shapes.length; i++) {
      assert.equal(runs[0].shapes[i].sourceFixtureSha256, runs[1].shapes[i].sourceFixtureSha256, 'paired source fixture bytes differ');
      assert.equal(runs[0].shapes[i].authoredOwnerSha256, runs[1].shapes[i].authoredOwnerSha256, 'paired authored owner bytes differ');
    }
    const comparison = fixture.shapes.map((shape, i) => {
      const baseline = runs[0].shapes[i].profiles.default;
      const compared = runs.length === 2 ? runs[1].shapes[i] : runs[0].shapes[i];
      const metrics = ['allRequiredOwnerHitRate', 'anyHitRate', 'requiredOwnerCoverage', 'precision', 'selectedPageUtf8Bytes', 'estimatedFullPageTokens', 'serializedStdoutUtf8Bytes', 'wallMs', 'cliUserCpuMs', 'cliSystemCpuMs'];
      const modes = Object.fromEntries(Object.entries(compared.profiles).map(([mode, measured]) => [mode, measured.availability === 'measured' ? { availability: 'measured', deltaVsBaselineDefault: Object.fromEntries(metrics.map((k) => [k, rounded(measured.summary[k] - baseline.summary[k])])) } : { availability: measured.availability, reason: measured.reason }]));
      const paired = runs.length === 2 ? { pairedSameMode: Object.fromEntries(Object.entries(compared.profiles)
        .map(([mode, candidate]) => [mode, pairMode(runs[0].shapes[i].profiles[mode], candidate, [...metrics, 'handoffUtf8Bytes'])])) } : {};
      return { ...paired, shape: shape.id, comparedRole: runs.length === 2 ? 'candidate' : 'baseline', modes, generatedBytesDeltaAfterRebuild: compared.readOnlyAndGrowth.explicitRebuild.footprint.generatedBytes - runs[0].shapes[i].readOnlyAndGrowth.explicitRebuild.footprint.generatedBytes };
    });
    return { schemaVersion: 1, benchmark: 'ctxfolio-context-efficiency-synthetic', ok: true, fixtureSha256: sha(fixtureText), runtime: { node: process.version, platform: process.platform, arch: process.arch }, metricDefinitions: { requiredOwnerCoverage: 'matched required owner pages / all required owner pages; orientation included', allRequiredOwnerHit: '1 only if every required owner is routed', anyHit: '1 if any required owner is routed', precision: 'matched required owner pages / unique orientation and selected task pages', taskSelectionPrecision: 'fixture-expected optional task pages / unique task pages not already in orientation; macro mean over scored tasks with task pages', selectionAttribution: 'observed UTF-8 page bytes assigned once per task to orientation, fixture-expected optional pages or optional pages not labeled expected; summaries sum per-task observations, not distinct paths/storage across tasks; not semantic irrelevance or model usage', tokenEstimate: 'ceil JavaScript string length / 4, summed by file; not model tokenization', bytes: 'UTF-8 logical bytes; excludes .git, node_modules, filesystem block allocation; symlinks count link-target bytes without following', timing: 'measured process wall clock and actual Node CLI self CPU user/system; excludes spawned git CPU; bare read-all measures harness self CPU', scope: 'No model/provider/answer-quality or total prompt measurement. AGENTS/tool/chat/source opens not included in routing estimate. Bare is a read-all source reference, not an agent baseline; missing owners are intentionally not scored as correct on uncovered task.' }, runs, comparison, candidateAvailability: opts.candidate ? 'measured' : 'unavailable: no candidate CLI supplied' };
  } finally {
    assert.ok(path.basename(scratch).startsWith('ctx-efficiency-'));
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(JSON.stringify(benchmark(options(process.argv.slice(2))), null, 2)); }
  catch (e) { console.error(`context-efficiency benchmark failed: ${e.message}`); console.log(JSON.stringify({ schemaVersion: 1, benchmark: 'ctxfolio-context-efficiency-synthetic', ok: false, error: e.message })); process.exitCode = 1; }
}
