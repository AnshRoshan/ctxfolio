#!/usr/bin/env node
// Source-checkout utility. Run our own CLI, never a program from the project under review.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const cli = fileURLToPath(new URL('../scripts/ctx.mjs', import.meta.url));
const [rootFlag, suppliedRoot, sinceFlag, since, ...extra] = process.argv.slice(2);
const usage = 'Usage: node examples/after-task-review.mjs --root DIR --since HEAD|FULL_START_COMMIT';
if (rootFlag !== '--root' || !suppliedRoot || sinceFlag !== '--since' || !/^(?:HEAD|[a-f0-9]{40}|[a-f0-9]{64})$/.test(since || '') || extra.length) {
  console.error(usage); process.exit(1);
}
const root = path.resolve(suppliedRoot);
const pathLimit = 12, ownerLimit = 4, byteLimit = 256 * 1024;
// No inherited Git worktree/index overrides, Node preloads or lazy remote fetches.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) =>
  ['PATH','SYSTEMROOT','WINDIR','COMSPEC','PATHEXT','LANG','LC_ALL','LC_CTYPE','HOME','USERPROFILE','TMP','TEMP','TMPDIR'].includes(name.toUpperCase())));
Object.assign(env, { GIT_OPTIONAL_LOCKS: '0', GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' });
function stop(message) { console.error(message); process.exit(1); }
function readReceipt(args) {
  const result = spawnSync(process.execPath, [cli, ...args, '--root', root, '--json'], {
    cwd: root, env, shell: false, encoding: 'utf8', timeout: 15000, maxBuffer: byteLimit, stdio: ['ignore', 'pipe', 'pipe']
  });
  // Raw diagnostics/partial output can contain paths or project text. Never relay them.
  if (result.error || result.status !== 0) stop('No review: ' + args[0] + ' did not complete within the local receipt limits. Check the root, Git base and change scope.');
  try { return JSON.parse(result.stdout); } catch { stop('No review: unreadable CLI receipt.'); }
}
function displayable(name) {
  // Deliberately narrow display set. Filtering this projection does not sanitize the underlying project or inbox.
  return typeof name === 'string' && name.length <= 240 && name.split('/').every(part =>
    /^[A-Za-z0-9_-][A-Za-z0-9_. -]*$/.test(part) && !/^(?:secrets?|credentials?)$|\.(?:pem|key|p12)$/i.test(part)
  ) && !/^context\/(?:raw|inbox|quarantine|agents|archive|designs|screenshots)(?:\/|$)|^context\/(?:issues\.local|current-issues|log)\.md$/i.test(name);
}
const capture = readReceipt(['capture', 'digest', '--since', since]);
const record = capture.record;
if (capture.command !== 'capture' || capture.operation !== 'digest' || !capture.ok || capture.written !== false ||
    record?.schemaVersion !== 1 || !Array.isArray(record.files) || !/^[a-f0-9]{64}$/.test(record.hash) ||
    ![record.head, record.base].every(ref => typeof ref === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(ref))) stop('No review: unexpected capture receipt.');
const impact = readReceipt(['impact', '--since', record.base]);
if (impact.command !== 'impact' || !Array.isArray(impact.pages)) stop('No review: unexpected impact receipt.');
const visible = record.files.filter(file => displayable(file.path));
const paths = visible.slice(0, pathLimit).map(file => {
  const owners = impact.pages.filter(row => displayable(row.page) && row.page.startsWith('context/') &&
    row.page.endsWith('.md') && Array.isArray(row.hits) && row.hits.includes(file.path));
  return { path: file.path, state: file.state, sha256: file.sha256,
    candidateOwners: owners.slice(0, ownerLimit).map(row => ({ page: row.page, pageChanged: row.updated === true })),
    omittedOwners: Math.max(0, owners.length - ownerLimit) };
});
console.log(JSON.stringify({
  format: 'ctxfolio-after-task-review-v1', head: record.head, base: record.base, digestHash: record.hash,
  paths, omittedPaths: visible.length - paths.length, excludedPaths: record.files.length - visible.length,
  review: 'Local observations, not an atomic snapshot. Page changes and matching covers do not establish verification. No inbox write, owner edit or approval.'
}, null, 2));
