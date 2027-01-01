#!/usr/bin/env node
// Developer-only assembly proof. No independent source bootstrap or runtime loading.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { TextDecoder } from 'node:util';

const root = fs.realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const manifestFile = 'dev/portable-compiler/manifest.json';
const fragmentDir = 'dev/portable-compiler/fragments';
const canonical = 'scripts/ctx.mjs';
const mirror = 'context/ctx.mjs';
const maxArtifact = 1024 * 1024;
const maxManifest = 32 * 1024;
const maxSegments = 16;
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const validHash = (s) => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s);
const fail = (message) => { throw new Error(message); };
const plainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const exactKeys = (v, keys) => plainObject(v) && JSON.stringify(Object.keys(v).sort()) === JSON.stringify([...keys].sort());

// All input paths are local, explicit and bounded. Never follow a repository
// symlink/junction or multiply linked file into an undeclared source. This is
// a trusted checkout tool, not a sandbox against a concurrent same-user writer.
function localStat(relative, directory = false) {
  if (typeof relative !== 'string' || !/^[a-zA-Z0-9._/-]{1,240}$/.test(relative) || path.isAbsolute(relative) || relative.split('/').some((p) => !p || p === '.' || p === '..' || /^\.env/i.test(p))) fail('invalid input path');
  let abs = root;
  const parts = relative.split('/');
  let stat;
  for (const [i, part] of parts.entries()) {
    abs = path.join(abs, part);
    try { stat = fs.lstatSync(abs); } catch { fail('required input missing or inaccessible: ' + relative); }
    if (stat.isSymbolicLink()) fail('input path may not contain links: ' + relative);
    if (i < parts.length - 1 && !stat.isDirectory()) fail('invalid input path component: ' + relative);
  }
  if (path.relative(abs, fs.realpathSync(abs)) !== '') fail('unsafe resolved input: ' + relative);
  if (directory ? !stat.isDirectory() : (!stat.isFile() || stat.nlink !== 1)) fail('input must be an ordinary ' + (directory ? 'directory' : 'single-link file') + ': ' + relative);
  return { abs, stat };
}
function readInput(relative, maximum) {
  const { abs, stat } = localStat(relative);
  if (stat.size < 1 || stat.size > maximum) fail('input size outside bound: ' + relative);
  const fd = fs.openSync(abs, fs.constants.O_RDONLY | (process.platform === 'win32' ? 0 : fs.constants.O_NOFOLLOW || 0));
  try {
    const opened = fs.fstatSync(fd);
    if (!opened.isFile() || opened.nlink !== 1 || opened.ino !== stat.ino || opened.dev !== stat.dev || opened.size !== stat.size) fail('input changed while opening: ' + relative);
    const bytes = Buffer.alloc(stat.size + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const n = fs.readSync(fd, bytes, offset, bytes.length - offset, null);
      if (!n) break;
      offset += n;
    }
    const after = fs.fstatSync(fd);
    const current = localStat(relative).stat;
    if (offset !== stat.size || after.size !== stat.size || after.mtimeMs !== stat.mtimeMs || current.ino !== stat.ino || current.dev !== stat.dev || current.mtimeMs !== stat.mtimeMs || current.size !== stat.size) fail('input changed during read: ' + relative);
    return bytes.subarray(0, offset);
  } finally { fs.closeSync(fd); }
}
function lfText(bytes, label) {
  if (bytes.includes(13) || bytes[bytes.length - 1] !== 10 || bytes.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))) fail('input must be UTF-8 with LF and a final newline: ' + label);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { fail('input is not valid UTF-8: ' + label); }
}
function readManifest() {
  const text = lfText(readInput(manifestFile, maxManifest), manifestFile);
  let data;
  try { data = JSON.parse(text); } catch { fail('invalid compiler manifest JSON'); }
  // Canonical indentation/order from the committed document is deliberate. It
  // also rejects duplicate JSON keys that JSON.parse would silently collapse.
  if (text !== JSON.stringify(data, null, 2) + '\n') fail('manifest must use canonical JSON formatting with unique keys');
  if (!exactKeys(data, ['schema','kind','canonical','mirror','artifactBytes','artifactSha256','segments']) || data.schema !== 1 || data.kind !== 'ctxfolio-portable-compiler-pilot' || data.canonical !== canonical || data.mirror !== mirror || !Number.isSafeInteger(data.artifactBytes) || data.artifactBytes < 1 || data.artifactBytes > maxArtifact || !validHash(data.artifactSha256) || !Array.isArray(data.segments) || data.segments.length < 3 || data.segments.length > maxSegments) fail('invalid compiler manifest contract');
  return data;
}
function verifyOwner(owner) {
  // This proves an explicit existing page pointer, not semantic ownership.
  if (typeof owner !== 'string' || !/^context\/(?:feature-specs\/[0-9]{2}-[a-z0-9-]+|codebase\/(?:[a-z0-9-]+\/)*[a-z0-9-]+|architecture|testing)\.md$/.test(owner)) fail('invalid owner page reference');
  localStat(owner);
}
function assemble() {
  const manifest = readManifest();
  const source = readInput(canonical, maxArtifact);
  const copied = readInput(mirror, maxArtifact);
  lfText(source, canonical); lfText(copied, mirror);
  if (source.length !== manifest.artifactBytes || hash(source) !== manifest.artifactSha256) fail('canonical legacy substrate differs from the reviewed manifest; review source and mapping');
  if (!source.equals(copied)) fail('portable mirror differs from canonical source');
  const seenIds = new Set(), fragmentPaths = new Set(), verifiedOwners = new Set();
  const chunks = [], sourceMap = [];
  let offset = 0, line = 1;
  for (const [i, segment] of manifest.segments.entries()) {
    if (!exactKeys(segment,['id','kind','source','offset','bytes','sha256','ownerPages']) || typeof segment.id !== 'string' || !/^[a-z][a-z0-9-]{0,47}$/.test(segment.id) || seenIds.has(segment.id) || !Number.isSafeInteger(segment.offset) || segment.offset !== offset || !Number.isSafeInteger(segment.bytes) || segment.bytes < 1 || offset + segment.bytes > source.length || !validHash(segment.sha256) || !Array.isArray(segment.ownerPages) || !segment.ownerPages.length || segment.ownerPages.length > 16 || new Set(segment.ownerPages).size !== segment.ownerPages.length) fail('invalid, overlapping, unordered or duplicate manifest segment');
    seenIds.add(segment.id);
    const firstOrLast = i === 0 || i === manifest.segments.length - 1;
    // Only the unextracted prefix and suffix may read the legacy substrate;
    // the middle must be explicit separate pilot fragments. No dynamic imports.
    if (firstOrLast ? segment.kind !== 'substrate' || segment.source !== canonical : segment.kind !== 'fragment' || typeof segment.source !== 'string' || !new RegExp('^' + fragmentDir + '/[a-z0-9-]+\\.inc$').test(segment.source) || fragmentPaths.has(segment.source)) fail('invalid or duplicate ordered fragment source');
    for (const owner of segment.ownerPages) if (!verifiedOwners.has(owner)) { verifyOwner(owner); verifiedOwners.add(owner); }
    let bytes;
    if (segment.kind === 'substrate') bytes = source.subarray(offset, offset + segment.bytes);
    else { fragmentPaths.add(segment.source); bytes = readInput(segment.source, maxArtifact); }
    const text = lfText(bytes, segment.id);
    if (bytes.length !== segment.bytes || hash(bytes) !== segment.sha256) fail('reviewed segment bytes differ: ' + segment.id);
    const lines = text.split('\n').length - 1;
    sourceMap.push({ id:segment.id, kind:segment.kind, source:segment.source, offset, bytes:bytes.length, firstLine:line, lastLine:line+lines-1, sha256:segment.sha256, ownerPages:segment.ownerPages });
    chunks.push(bytes); offset += bytes.length; line += lines;
  }
  // Inventory has a tiny fixed bound; extra, missing or unrecognized inputs are
  // errors, not files to discover/execute or an implicit ordering.
  const directory = localStat(fragmentDir, true);
  const dir = fs.opendirSync(directory.abs);
  const discovered = new Set();
  try {
    for (;;) {
      const entry = dir.readSync();
      if (!entry) break;
      if (discovered.size >= maxSegments || !entry.isFile() || !/^[a-z0-9-]+\.inc$/.test(entry.name)) fail('invalid or excess fragment directory entry');
      discovered.add(fragmentDir + '/' + entry.name);
    }
  } finally { dir.closeSync(); }
  if (discovered.size !== fragmentPaths.size || [...discovered].some((p) => !fragmentPaths.has(p))) fail('unexpected or missing fragment input');
  const output = Buffer.concat(chunks);
  if (offset !== manifest.artifactBytes || hash(output) !== manifest.artifactSha256 || !output.equals(source) || !output.equals(copied)) fail('assembled output does not match both portable runtime artifacts');
  return { output, report:{schema:1,kind:manifest.kind,ok:true,legacySubstrateRequired:true,artifactBytes:output.length,artifactSha256:hash(output),sourceMap} };
}
try {
  const args = process.argv.slice(2);
  if (args.length !== 1 || !['--check','--emit'].includes(args[0])) fail('usage: node dev/portable-compiler/compile.mjs --check|--emit');
  const { output, report } = assemble();
  process.stdout.write(args[0] === '--emit' ? output : JSON.stringify(report, null, 2) + '\n');
} catch (e) {
  // Known diagnostics are relative; do not print filesystem paths or stack traces.
  const known = typeof e?.message === 'string' && !e.code ? e.message : 'compiler input unavailable';
  process.stderr.write('portable compiler pilot: ' + known.slice(0, 240) + '\n');
  process.exitCode = 1;
}
