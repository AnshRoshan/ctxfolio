#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const sourceRoot = fs.realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const relativeCompiler = 'dev/portable-compiler/compile.mjs';
const relativeManifest = 'dev/portable-compiler/manifest.json';
const canonical = 'scripts/ctx.mjs';
const mirror = 'context/ctx.mjs';
const fixtureBase = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-compiler-pilot-')));
const fixture = path.join(fixtureBase, 'checkout');
const alternate = path.join(fixtureBase, 'different cwd é');
const portableEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => /^(PATH|PATHEXT|COMSPEC|SYSTEMROOT|WINDIR|TMP|TEMP|TMPDIR|LANG|LC_ALL)$/i.test(key)));
const hash = (b) => createHash('sha256').update(b).digest('hex');
const read = (root, p) => fs.readFileSync(path.join(root, p));
let passed = 0, skipped = 0, failed = 0;
function node(args, cwd, env = {}, input) {
  const r = spawnSync(process.execPath, args, { cwd, env:{...portableEnv,...env}, input, encoding:null, maxBuffer:2*1024*1024, timeout:30000, windowsHide:true });
  assert.ifError(r.error);
  return r;
}
function compiler(root, option, cwd = root, env = {}) {
  return node([path.join(root, relativeCompiler), option], cwd, env);
}
function snapshot(root) {
  return fs.readdirSync(root).sort().map(name => {
    const file = path.join(root,name), st = fs.lstatSync(file);
    if (st.isSymbolicLink()) return [name,'link',fs.readlinkSync(file)];
    if (st.isDirectory()) return [name,'dir',snapshot(file)];
    return [name,'file',hash(fs.readFileSync(file)),st.mtimeMs];
  });
}
function test(name, fn) {
  try { fn(); passed++; console.log('ok ' + name); }
  catch(e) { failed++; console.error('FAIL ' + name + '\n' + e.stack); }
}
function unchangedRun(root, option, cwd = root, env = {}) {
  const before = snapshot(fixtureBase);
  const result = compiler(root,option,cwd,env);
  assert.deepEqual(snapshot(fixtureBase),before,'compiler modified disposable inputs');
  return result;
}
function failedCheck(message) {
  for (const mode of ['--check','--emit']) {
    const r = unchangedRun(fixture,mode);
    assert.equal(r.status,1,'invalid input did not fail closed');
    assert.equal(r.stdout.length,0,'invalid input emitted output');
    assert.match(r.stderr.toString('utf8'),message);
    assert(!r.stderr.toString('utf8').includes(fixtureBase),'diagnostic contains an absolute path');
  }
}
function replaceFor(relative, bytes, verify) {
  const file = path.join(fixture,relative), prior = fs.readFileSync(file);
  try { fs.writeFileSync(file,bytes); verify(); } finally { fs.writeFileSync(file,prior); }
}
function removeFor(relative, verify) {
  const file = path.join(fixture,relative), moved = path.join(fixtureBase,'temporarily-removed');
  fs.renameSync(file,moved);
  try { verify(); } finally { fs.renameSync(moved,file); }
}
function mutateManifest(edit, verify) {
  const m = JSON.parse(read(fixture,relativeManifest));
  edit(m);
  replaceFor(relativeManifest,JSON.stringify(m,null,2)+'\n',verify);
}
try {
  fs.mkdirSync(fixture); fs.mkdirSync(alternate);
  const manifest = JSON.parse(read(sourceRoot,relativeManifest));
  for (const file of [...new Set([canonical,mirror,...manifest.segments.flatMap(s=>s.ownerPages)])]) {
    const dst = path.join(fixture,file); fs.mkdirSync(path.dirname(dst),{recursive:true}); fs.copyFileSync(path.join(sourceRoot,file),dst);
  }
  fs.cpSync(path.join(sourceRoot,'dev/portable-compiler'),path.join(fixture,'dev/portable-compiler'),{recursive:true});
  const fragments = manifest.segments.filter(s=>s.kind==='fragment');
  const canonicalBytes = read(sourceRoot,canonical);
  test('actual checkout and isolated clean builds are byte-identical across cwd and environment', () => {
    const actual = compiler(sourceRoot,'--check');
    assert.equal(actual.status,0,actual.stderr.toString());
    const check1 = unchangedRun(fixture,'--check');
    const check2 = unchangedRun(fixture,'--check',alternate,{TZ:'Pacific/Auckland',LANG:'C',LC_ALL:'C'});
    assert.equal(check1.status,0,check1.stderr.toString());
    assert.equal(check2.status,0,check2.stderr.toString());
    assert(check1.stdout.equals(check2.stdout) && check1.stdout.equals(actual.stdout),'source map changed with cwd/environment');
    const emit1 = unchangedRun(fixture,'--emit');
    const emit2 = unchangedRun(fixture,'--emit',alternate,{TZ:'UTC',LANG:'C',LC_ALL:'C'});
    assert.equal(emit1.status,0,emit1.stderr.toString());
    assert.equal(emit2.status,0,emit2.stderr.toString());
    assert(emit1.stdout.equals(emit2.stdout) && emit1.stdout.equals(canonicalBytes) && emit1.stdout.equals(read(sourceRoot,mirror)),'compiled bytes differ from canonical/mirror');
    const report = JSON.parse(check1.stdout);
    assert.equal(report.legacySubstrateRequired,true);
    assert.equal(report.artifactSha256,hash(canonicalBytes));
    assert.equal(report.artifactBytes,canonicalBytes.length);
    let nextByte=0,nextLine=1;
    for (const row of report.sourceMap) {
      assert.equal(row.offset,nextByte); assert.equal(row.firstLine,nextLine);
      assert.equal(hash(canonicalBytes.subarray(row.offset,row.offset+row.bytes)),row.sha256);
      assert(row.ownerPages.length>0); nextByte+=row.bytes; nextLine=row.lastLine+1;
    }
    assert.equal(nextByte,canonicalBytes.length); assert.equal(nextLine,canonicalBytes.toString('utf8').split('\n').length);
    const syntax = node(['--input-type=module','--check'],alternate,{},emit1.stdout);
    assert.equal(syntax.status,0,syntax.stderr.toString());
    const srcVersion = node([path.join(fixture,canonical),'--version'],alternate);
    const mirrorVersion = node([path.join(fixture,mirror),'--version'],alternate);
    assert.equal(srcVersion.status,0); assert.equal(mirrorVersion.status,0); assert(srcVersion.stdout.equals(mirrorVersion.stdout));
  });
  test('canonical drift is rejected even when mirror carries the same drift', () => {
    const changed = Buffer.from(canonicalBytes); changed[0]=33;
    replaceFor(canonical,changed,()=>replaceFor(mirror,changed,()=>failedCheck(/canonical legacy substrate differs/)));
  });
  test('portable mirror drift is rejected', () => replaceFor(mirror,Buffer.concat([canonicalBytes,Buffer.from('\n')]),()=>failedCheck(/portable mirror differs/)));
  test('extracted fragment drift and CRLF are rejected', () => {
    const bytes = read(fixture,fragments[0].source);
    replaceFor(fragments[0].source,Buffer.concat([bytes,Buffer.from('\n')]),()=>failedCheck(/segment bytes differ/));
    replaceFor(fragments[0].source,bytes.toString('utf8').replace(/\n/g,'\r\n'),()=>failedCheck(/UTF-8 with LF/));
    // A new self-declared fragment digest is still not permission to alter either artifact.
    const altered=Buffer.from(bytes); altered[0]=33;
    replaceFor(fragments[0].source,altered,()=>mutateManifest(m=>{m.segments[1].sha256=hash(altered);},()=>failedCheck(/assembled output does not match/)));
  });
  test('extra undeclared fragment and missing fragment fail closed', () => {
    const extra = path.join(fixture,'dev/portable-compiler/fragments/unlisted.inc');
    fs.writeFileSync(extra,'// synthetic unlisted fragment\n');
    try { failedCheck(/unexpected or missing fragment/); } finally { fs.unlinkSync(extra); }
    removeFor(fragments[0].source,()=>failedCheck(/required input missing/));
  });
  test('duplicate segment, duplicate fragment source and unordered segment fail closed', () => {
    mutateManifest(m=>{m.segments[2].id=m.segments[1].id;},()=>failedCheck(/duplicate manifest segment/));
    mutateManifest(m=>{m.segments[2].source=m.segments[1].source;},()=>failedCheck(/duplicate ordered fragment source/));
    mutateManifest(m=>{[m.segments[1],m.segments[2]]=[m.segments[2],m.segments[1]];},()=>failedCheck(/unordered/));
  });
  test('unknown owner, missing owner, duplicate owner and malformed manifest fail closed', () => {
    mutateManifest(m=>{m.segments[1].ownerPages=['context/raw/private.md'];},()=>failedCheck(/invalid owner page reference/));
    mutateManifest(m=>{m.segments[1].ownerPages=['context/feature-specs/99-missing.md'];},()=>failedCheck(/required input missing/));
    mutateManifest(m=>{m.segments[1].ownerPages.push(m.segments[1].ownerPages[0]);},()=>failedCheck(/duplicate manifest segment/));
    const text=read(fixture,relativeManifest).toString('utf8');
    replaceFor(relativeManifest,text.replace('  "schema": 1,','  "schema": 1,\n  "schema": 1,'),()=>failedCheck(/canonical JSON formatting/));
  });
  test('missing legacy substrate or portable mirror is an explicit blocker', () => {
    removeFor(canonical,()=>failedCheck(/required input missing/));
    removeFor(mirror,()=>failedCheck(/required input missing/));
  });
  const link = path.join(fixtureBase,'alias.inc');
  const segmentFile=path.join(fixture,fragments[0].source);
  try { fs.symlinkSync(segmentFile,link,'file'); }
  catch(e) {
    if (process.platform !== 'win32' || !['EPERM','EACCES','ENOSYS'].includes(e.code)) throw e;
    skipped++; console.log('skip native file link privilege unavailable');
  }
  if (fs.existsSync(link)) {
    fs.unlinkSync(link);
    test('fragment path symlink is refused without following it', () => {
      const outside=path.join(fixtureBase,'outside.inc'); fs.copyFileSync(segmentFile,outside);
      fs.renameSync(segmentFile,link);
      try {
        fs.symlinkSync(outside,segmentFile,'file');
        try { failedCheck(/input path may not contain links/); } finally { fs.unlinkSync(segmentFile); }
      } finally { fs.renameSync(link,segmentFile); }
    });
  }
} finally {
  assert(path.basename(fixtureBase).startsWith('ctx-compiler-pilot-'));
  fs.rmSync(fixtureBase,{recursive:true,force:true});
}
console.log(`Portable compiler pilot: ${passed} passed, ${failed} failed, ${skipped} skipped`);
if (failed) process.exitCode=1;
