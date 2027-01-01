// Local-only Chrome CDP orchestration for the built website.
// The standard PR run never disables Chrome's sandbox or opts into unsafe
// SwiftShader. No browser download, provider calls or deployment credentials.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web');
const artifact = path.join(web, 'dist/index.html');
const info = fs.lstatSync(artifact);
assert(info.isFile() && !info.isSymbolicLink() && info.size > 0 && info.size <= 2 * 1024 * 1024, 'Expected bounded normal built index.html');
const html = fs.readFileSync(artifact);
const args = process.argv.slice(2);
assert(args.length === 0 || (args.length === 1 && args[0] === '--native-only'), 'Usage: node tests/ci-browser.mjs [--native-only]');
const nativeOnly = args.includes('--native-only');
const unsafeSoftware = process.env.CTX_ALLOW_SWIFTSHADER === '1';
const requireNative = process.env.CTX_REQUIRE_WEBGL === '1';
const noSandbox = process.env.CTX_CHROME_NO_SANDBOX === '1';
const prRun = process.env.GITHUB_EVENT_NAME === 'pull_request' || process.env.GITHUB_EVENT_NAME === 'pull_request_target';
assert(!(prRun && (unsafeSoftware || noSandbox || nativeOnly)), 'PR browser verification must retain sandbox, safe graphics and full fallback checks');
assert(!unsafeSoftware || requireNative, 'Opted-in trusted SwiftShader must be an explicitly required native proof');
const scratch = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-browser-ci-')));
const home = path.join(scratch, 'home');
fs.mkdirSync(home);
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(PATH|PATHEXT|LANG|LC_[A-Z_]+|LD_LIBRARY_PATH|SYSTEMROOT|WINDIR)$/i.test(k)));
Object.assign(env, { HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: home, XDG_CACHE_HOME: home, TMPDIR: scratch });
const children = new Set();
let interrupted = false;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function commandPath() {
  const candidates = process.env.CTX_CHROME_BIN ? [path.resolve(process.env.CTX_CHROME_BIN)]
    : (process.env.PATH || '').split(path.delimiter).filter(Boolean).flatMap(dir => ['google-chrome','google-chrome-stable','chromium','chromium-browser'].map(name => path.join(dir,name)));
  for (const candidate of candidates) {
    try { fs.accessSync(candidate, fs.constants.X_OK); if (fs.statSync(candidate).isFile()) return candidate; } catch {}
  }
  throw new Error('No installed Chrome binary found. Set CTX_CHROME_BIN to a trusted local browser.');
}
const browser = commandPath();
const version = spawnSync(browser, ['--version'], { env, encoding: 'utf8', timeout: 10000 });
assert(version.status === 0, 'Could not read installed Chrome version: ' + (version.error?.message || version.stderr));
console.log(version.stdout.trim() || version.stderr.trim());

let origin = '';
// The only origin serves exactly the built HTML and denies proxy requests.
// Chrome uses this loopback server as its explicit proxy for non-loopback
// HTTP/HTTPS attempts; no external origin is forwarded. The page's CDP
// request monitor verifies that it did not even attempt an external fetch.
const server = createServer((req, res) => {
  const url = req.url || '';
  if (!origin || req.headers.host !== new URL(origin).host || !url.startsWith('/') || url.startsWith('//')) {
    res.writeHead(403); return res.end();
  }
  const pathname = new URL(url, origin).pathname;
  if (!['GET','HEAD'].includes(req.method || '') || !['/','/index.html'].includes(pathname)) {
    res.writeHead(404); return res.end();
  }
  res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Content-Length': html.length, 'Cache-Control': 'no-store'});
  res.end(req.method === 'HEAD' ? undefined : html);
});
server.on('connect', (_req, socket) => socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'));
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const port = server.address().port;
origin = `http://127.0.0.1:${port}`;

function child(command, argv, options = {}) {
  const proc = spawn(command, argv, { cwd: web, env, detached: true, ...options });
  const record = {proc, error: null, done: false, code: null, signal: null};
  children.add(record);
  proc.once('error', e => {record.error=e;record.done=true;});
  proc.once('exit', (code,signal) => {record.done=true;record.code=code;record.signal=signal;});
  return record;
}
function signalOwned(record, signal) {
  const pid=record.proc.pid;
  if(typeof pid !== 'number' || pid < 2) return;
  // detached creates this child's own process group on Linux.
  try { if(process.platform==='win32') record.proc.kill(signal); else process.kill(-pid,signal); }
  catch(e) { if(e.code!=='ESRCH') throw e; }
}
async function stop(record) {
  signalOwned(record, 'SIGTERM');
  const until = Date.now()+1200;
  while(!record.done && Date.now()<until) await sleep(50);
  if(!record.done) signalOwned(record, 'SIGKILL');
  children.delete(record);
}
const interrupt=()=>{interrupted=true;for(const record of children) signalOwned(record,'SIGTERM');};
process.once('SIGINT',interrupt);
process.once('SIGTERM',interrupt);

async function waitForPort(record, profile, log) {
  const deadline=Date.now()+30000;
  const file=path.join(profile,'DevToolsActivePort');
  while(Date.now()<deadline&&!interrupted) {
    if(record.error||record.done) throw new Error('Chrome exited before opening CDP: '+(record.error?.message || record.code || record.signal) + '\n' + fs.readFileSync(log,'utf8').slice(-4000));
    if(fs.existsSync(file)) {
      const number=Number(fs.readFileSync(file,'utf8').split(/\r?\n/)[0]);
      if(Number.isInteger(number)&&number>0&&number<=65535) {
        try {
          const response=await fetch(`http://127.0.0.1:${number}/json/version`,{signal:AbortSignal.timeout(1000)});
          if(response.ok) return number;
        } catch {}
      }
    }
    await sleep(200);
  }
  throw new Error('Chrome CDP readiness timed out\n'+fs.readFileSync(log,'utf8').slice(-4000));
}
async function runNode(script, cdpPort, timeoutMs, extraEnv={}) {
  const record=child(process.execPath,[path.join(web,'tests',script),origin,String(cdpPort)],{stdio:'inherit',env:{...env,...extraEnv}});
  const deadline=Date.now()+timeoutMs;
  try {
    while(!record.done&&Date.now()<deadline&&!interrupted) await sleep(100);
    if(!record.done) throw new Error(`${script} exceeded its bounded timeout`);
    assert(!record.error, record.error?.message);
    assert.equal(record.code,0,`${script} failed (${record.signal || record.code})`);
  } finally { await stop(record); }
}
async function runBrowser(name, graphics, script, timeoutMs, testEnv={}) {
  assert(!interrupted,'Interrupted before browser verification');
  const profile=path.join(scratch,name);
  fs.mkdirSync(profile);
  const log=path.join(scratch,name+'.log');
  const fd=fs.openSync(log,'w');
  const flags=[
    '--headless','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check',
    '--disable-background-networking','--disable-component-update','--disable-sync',
    '--disable-features=MediaRouter,OptimizationHints,Translate',
    '--remote-debugging-address=127.0.0.1','--remote-debugging-port=0',
    '--user-data-dir='+profile,
    // All non-local HTTP destinations go to a local server that refuses
    // proxy-style requests; the test monitor still fails on external attempts.
    '--proxy-server='+origin,'--proxy-bypass-list=127.0.0.1;localhost',
    ...graphics,
  ];
  if(noSandbox) flags.push('--no-sandbox','--no-zygote');
  const record=child(browser,[...flags,'about:blank'],{stdio:['ignore',fd,fd]});
  fs.closeSync(fd);
  try {
    const cdpPort=await waitForPort(record,profile,log);
    console.log('Running '+name+' browser check in a disposable profile');
    await runNode(script,cdpPort,timeoutMs,testEnv);
  } catch(e) {
    console.error('Chrome diagnostics:\n'+fs.readFileSync(log,'utf8').slice(-4000));
    throw e;
  } finally { await stop(record); }
}
try {
  if(!nativeOnly) {
    await runBrowser('mandatory-no-webgl',
      ['--disable-gpu','--disable-webgl','--disable-software-rasterizer','--disable-gpu-compositing','--use-gl=disabled'],
      'browser-check.mjs',180000);
  }
  // Normal sandboxed WebGL availability is intentionally not guaranteed on
  // GPU-less runners. studio-check reports native availability or the verified
  // fallback explicitly. Trusted local verification can require native pixels
  // and opt into software rendering; PR jobs deliberately cannot.
  const graphics=unsafeSoftware?['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing']:[];
  console.log(unsafeSoftware?'Trusted local software WebGL explicitly enabled.':'Safe default graphics policy; actual native availability reported, not assumed.');
  await runBrowser('studio',graphics,'studio-check.mjs',90000,{CTX_REQUIRE_WEBGL:requireNative?'1':'0'});
  console.log('Website browser verification complete.');
} finally {
  for(const record of [...children]) await stop(record);
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
  process.removeListener('SIGINT',interrupt);
  process.removeListener('SIGTERM',interrupt);
  assert(path.basename(scratch).startsWith('ctx-browser-ci-')&&path.dirname(scratch)===fs.realpathSync(os.tmpdir()),'unsafe browser cleanup path');
  fs.rmSync(scratch,{recursive:true,force:true});
}
