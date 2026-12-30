// Run against a built site and a locally launched Chrome CDP endpoint.
// node tests/browser-check.mjs [site-url] [browser-port]
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const site = process.argv[2] ?? 'http://127.0.0.1:4173';
const port = process.argv[3] ?? '9228';
const out = new URL('../.impeccable/review/', import.meta.url);
await fs.mkdir(out, { recursive: true });
const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const target = pages.find(p => p.type === 'page');
assert(target, 'Launch Chrome with a remote-debugging port first');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
let id = 0;
const pending = new Map();
const errors = [], externalRequests = [];
const localOrigin = new URL(site).origin;
ws.addEventListener('message', ({ data }) => {
  const msg = JSON.parse(data);
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.text);
  if (msg.method === 'Network.requestWillBeSent') {
    const url = msg.params.request.url;
    if (/^https?:/.test(url) && new URL(url).origin !== localOrigin) externalRequests.push(url);
  }
  if (msg.id) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(Error(msg.error.message)) : p.resolve(msg.result); }
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => { const next = ++id; pending.set(next, { resolve, reject }); ws.send(JSON.stringify({ id: next, method, params })); });
}
async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw Error((r.exceptionDetails.exception?.description ?? r.exceptionDetails.text) + ' ' + expression.slice(0,100));
  if (expression.includes('.click()')) await send('Runtime.evaluate', { expression: 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))', awaitPromise: true });
  return r.result.value;
}
async function waitReady(js = true) {
  const start = Date.now();
  while (Date.now() - start < 15000) {
    try {
      const ready = await evaluate(`document.readyState === "complete" && Boolean(document.querySelector(".hero-actions .button")) && [...document.querySelectorAll(".studio-poster")].every(img=>img.complete && img.naturalWidth===900) && ${js ? 'Boolean(document.querySelector(".theme-control button"))' : 'true'}`);
      if (ready) {
        if (js) await evaluate('document.fonts.ready.then(() => true)');
        return;
      }
    } catch { /* A CDP navigation can replace the execution context. */ }
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error('Built page did not reach navigation/font/image readiness');
}
async function load(width, js = true, dark = false) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 768 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
  await send('Emulation.setScriptExecutionDisabled', { value: !js });
  await send('Page.navigate', { url: `${site}/?check=${width}-${js}-${dark}` });
  await waitReady(js);
}
async function capture(name, clip) {
  const dimensions = await send('Page.getLayoutMetrics');
  const area = clip ?? { x: 0, y: 0, width: dimensions.cssContentSize.width, height: dimensions.cssContentSize.height, scale: 1 };
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: area });
  await fs.writeFile(new URL(name, out), Buffer.from(shot.data, 'base64'));
}
async function inspect(width) {
  const values = await evaluate(`(() => {
    const cta = document.querySelector('.hero-actions .button');
    const art = document.querySelector('.folio-hero-art');
    return { artReady: art?.complete && art?.naturalWidth === 900, background: getComputedStyle(document.body).backgroundColor, width: innerWidth, scrollWidth: document.documentElement.scrollWidth, ctaBottom: cta.getBoundingClientRect().bottom,
      font: getComputedStyle(document.body).fontFamily, theme: document.documentElement.dataset.theme,
      consoleBg: getComputedStyle(document.querySelector('[data-island="cost"] > div')).backgroundColor,
      headingColor: getComputedStyle(document.querySelector('#thesis h2')).color,
      stages: [...document.querySelectorAll('[data-studio]')].map(el => ({
        background: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopWidth,
        shadow: getComputedStyle(el).boxShadow, caption: getComputedStyle(el.querySelector('figcaption')).backgroundColor,
        poster: el.querySelector('img').complete && el.querySelector('img').naturalWidth === 900,
      })),
      framedElements: document.querySelectorAll('.studio-top,.studio-grid,.stage-coord').length,
      chapters: [...document.querySelectorAll('.reference-chapter')].map(el => el.open),
      deadAnchors: [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash) };
  })()`);
  assert(values.artReady, 'Local brand sculpture did not decode');
  assert.equal(values.stages.length, 3, 'Expected three native-render stills');
  assert.equal(values.framedElements, 0, 'Decorative stage frame reintroduced');
  assert(values.stages.every(s=>s.poster && s.background==='rgba(0, 0, 0, 0)' && s.border==='0px' && s.shadow==='none' && s.caption==='rgba(0, 0, 0, 0)'), 'Unboxed sculpture contract failed');
  assert(values.scrollWidth <= width, `Page overflow at ${width}: ${JSON.stringify(values)}`);
  assert(values.ctaBottom < 850, `Hero CTA not immediately visible at ${width}`);
  assert.equal(values.deadAnchors.length, 0, 'Broken fragment navigation');
  assert.match(values.font, /Geist/, 'Own-world font not applied');
  return values;
}
async function settled() {
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
}
async function pointerClick(selector, animate = true) {
  const point = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    return { x, y, hit: el.contains(document.elementFromPoint(x, y)) };
  })()`);
  assert(point.hit, `Pointer cannot reach ${selector}`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 });
  if (animate) await settled();
}
async function pressKey(key, windowsVirtualKeyCode) {
  // Enter activation includes the native carriage-return character in CDP.
  // Tab and Escape have no character to insert or dispatch.
  const text = key === 'Enter' ? '\r' : '';
  await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code: key, windowsVirtualKeyCode, text, unmodifiedText: text });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode });
  await settled();
}
const compactSummary = '.mobile-menu summary';
const compactLinks = '.mobile-menu nav a';
async function openCompactMenuByKeyboard() {
  await evaluate('document.querySelector(".mobile-menu summary").focus({preventScroll:true})');
  assert.equal(await evaluate('document.activeElement === document.querySelector(".mobile-menu summary")'), true, 'Menu summary did not receive focus');
  assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), false, 'Expected the compact menu to start closed');
  await pressKey('Enter', 13);
  assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), true, 'Enter did not open the native disclosure');
  assert.equal(await evaluate('document.activeElement === document.querySelector(".mobile-menu summary")'), true, 'Opening the disclosure moved focus unexpectedly');
}
async function tabToCompactLink(fragment) {
  await pressKey('Tab', 9);
  const actual = await evaluate(`(() => ({
    hash: document.activeElement.hash ?? null,
    compactLink: document.activeElement.matches(${JSON.stringify(compactLinks)})
  }))()`);
  assert.deepEqual(actual, { hash: fragment, compactLink: true }, 'Tab did not reach the expected compact-menu link');
}
async function assertCompactDestination(id, width) {
  const actual = await evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    return { hash: location.hash, open: document.querySelector('.mobile-menu').open,
      focused: document.activeElement === el, top: el.getBoundingClientRect().top,
      headerBottom: document.querySelector('.site-header').getBoundingClientRect().bottom,
      height: innerHeight, scrollWidth: document.documentElement.scrollWidth };
  })()`);
  assert.equal(actual.hash, '#' + id, 'Native fragment URL did not update');
  assert.equal(actual.open, false, 'Compact navigation still obscures the selected section');
  assert(actual.focused, 'Focus did not move to the selected section');
  assert(actual.top >= actual.headerBottom - 1 && actual.top < actual.height, 'Selected section is not visible below the sticky header');
  assert(actual.scrollWidth <= width, `Compact selection caused overflow at ${width}`);
}
async function checkCompactNavigation(width) {
  await pointerClick(compactSummary);
  assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), true);
  await pointerClick(compactLinks + '[href="#features"]');
  await assertCompactDestination('features', width);
  // Re-select the current hash from elsewhere on the page using actual keyboard navigation.
  await evaluate('window.scrollTo({top:0,behavior:"instant"})');
  await openCompactMenuByKeyboard();
  await tabToCompactLink('#features');
  await pressKey('Enter', 13);
  await assertCompactDestination('features', width);
  // Select a different destination by keyboard, then dismiss an open menu with Escape.
  await openCompactMenuByKeyboard();
  await tabToCompactLink('#features');
  await tabToCompactLink('#compile-example');
  await pressKey('Enter', 13);
  await assertCompactDestination('compile-example', width);
  await openCompactMenuByKeyboard();
  await tabToCompactLink('#features');
  await pressKey('Escape', 27);
  assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), false);
  assert.equal(await evaluate('document.activeElement === document.querySelector(".mobile-menu summary")'), true);
  assert.equal(await evaluate('location.hash'), '#compile-example');
  assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
}
await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
const checks = {};
await load(1440);
await evaluate('localStorage.removeItem("pcs-theme"); document.querySelectorAll(".theme-control button")[0].click(); window.scrollTo(0,0)');
checks.desktop = await inspect(1440);
assert(checks.desktop.chapters.every(open => !open), 'Reference chapters were not initially collapsed');
await capture('desktop.png');
await capture('desktop-hero.png', { x: 0, y: 0, width: 1440, height: 1000, scale: 1 });
await evaluate('document.querySelector(".exhibit-route a").click()');
assert.equal(await evaluate('document.getElementById("layers").closest("details").open'), true, 'Nested fragment failed to open its chapter');
await evaluate('document.getElementById("cost").scrollIntoView({block:"start",behavior:"instant"}); true');
const costY = await evaluate('document.getElementById("cost").getBoundingClientRect().top + scrollY');
await capture('desktop-cost.png', { x: 0, y: costY, width: 1440, height: 850, scale: 1 });
// Drive actual keyboard controls and state cycles.
await evaluate('document.getElementById("cost-session").focus()');
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35 });
assert.equal(await evaluate('document.getElementById("cost-session").value'), '40');
await evaluate('document.getElementById("cost-session").scrollIntoView({block:"center",behavior:"instant"}); true');
const chart = await evaluate('(() => { const r = document.querySelector("[data-island=cost] svg").getBoundingClientRect(); const px = 56 + (19 / 39) * (720 - 56 - 96); return { x: r.left + (px / 720) * r.width, y: r.top + r.height / 2 }; })()');
await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...chart, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...chart, button: 'left', buttons: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...chart, button: 'left', clickCount: 1 });
assert.equal(await evaluate('document.getElementById("cost-session").value'), '20');
await evaluate('document.querySelectorAll("[data-island=page] .phase-rail button")[1].click()');
assert.equal(await evaluate('document.querySelector("[data-island=page] [aria-current=step]").textContent'), 'commit');
await evaluate('document.querySelectorAll("[data-island=cli] button")[1].click()');
assert.equal(await evaluate('document.querySelectorAll("[data-island=cli] button")[1].getAttribute("aria-pressed")'), 'true');
await evaluate('document.querySelector(".exhibit-team a").click()');
assert.equal(await evaluate('document.getElementById("teams").closest("details").open'), true);
await evaluate('document.querySelector("[data-island=ledger] button").click()');
assert.match(await evaluate('document.querySelector("[data-island=ledger] [role=status]").textContent'), /2 errors/);
await evaluate('document.querySelectorAll("[data-island=ledger] button")[1].click()');
assert.match(await evaluate('document.querySelector("[data-island=ledger] [role=status]").textContent'), /clean/);
await evaluate('document.querySelectorAll("[data-island=ledger] button")[2].click()');
await evaluate('location.hash = "#enforcement"; true');
assert.equal(await evaluate('new Promise(resolve=>setTimeout(()=>resolve(document.getElementById("enforcement").closest("details").open),200))'), true);
await evaluate('document.querySelector("[data-island=hook] [tabindex]").focus()');
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: '3', code: 'Digit3', windowsVirtualKeyCode: 51 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: '3', code: 'Digit3', windowsVirtualKeyCode: 51 });
await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
assert.match(await evaluate('document.querySelector("[data-island=hook] [role=status]").textContent'), /BLOCK/);
// Clipboard: exercise success through the real user-facing button.
await send('Browser.grantPermissions', { origin: site, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
await evaluate('document.querySelector("[data-island=copybtn] button").click()');
await new Promise(resolve => setTimeout(resolve, 150));
assert.match(await evaluate('document.querySelector("[data-island=copybtn] button").textContent'), /copied/);
assert.equal(await evaluate('navigator.clipboard.readText()'), 'npx ctxfolio@3.8.0 setup');
checks.interactions = ['chart keyboard and direct pointer drag', 'compiled phase rail', 'CLI switch', 'ledger collision/repair/reset', 'Stop keyboard block', 'clipboard copy'];
await evaluate('document.querySelectorAll(".theme-control button")[2].click(); history.replaceState(null,"",location.pathname+location.search); window.scrollTo({top:0,behavior:"instant"})');
await send('Page.reload');
await waitReady();
checks.dark = await inspect(1440);
assert.equal(checks.dark.theme, 'dark', 'Theme choice did not survive reload');
assert.equal(checks.dark.background, 'rgb(0, 0, 0)', 'Dark website canvas is not pure black');
assert.notEqual(checks.dark.headingColor, checks.desktop.headingColor, 'Dark-mode utility colors did not update');
await capture('desktop-dark.png', { x: 0, y: 0, width: 1440, height: 1000, scale: 1 });
await evaluate('document.querySelectorAll(".theme-control button")[0].click()');
await load(390);
checks.mobile = await inspect(390);
await capture('mobile.png');
await capture('mobile-hero.png', { x: 0, y: 0, width: 390, height: 1000, scale: 1 });
await evaluate('document.querySelector(".mobile-menu summary").click()');
assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), true);
await evaluate('document.querySelector(".mobile-menu summary").click()');
await checkCompactNavigation(390);
for (const width of [320, 768, 1024]) {
  await load(width);
  checks[width] = await inspect(width);
  if (width === 320) await checkCompactNavigation(width);
}
checks.compactNavigation = '320/390: direct pointer and keyboard selection, repeated fragment, destination focus/scroll, Escape, no overflow';
await load(390, false);
// CDP Runtime.evaluate is a debugger probe even with page scripts disabled.
checks.noJs = await evaluate(`({jsClass: document.documentElement.classList.contains('js'), heading:document.querySelector('h1').textContent, islands: [...document.querySelectorAll('[data-island]')].filter(el => el.dataset.island !== 'theme').every(el => el.textContent.trim()), scrollWidth: document.documentElement.scrollWidth, width: innerWidth})`);
assert.equal(checks.noJs.jsClass, false, 'Scripts still ran in the no-JS test');
assert(checks.noJs.islands, 'A no-JS island fallback is empty');
assert.equal(checks.noJs.scrollWidth, 390, 'No-JS mobile overflow');
await capture('mobile-nojs.png', { x: 0, y: 0, width: 390, height: 1000, scale: 1 });
// No scripts: the original native disclosure and fragment links still work.
await pointerClick(compactSummary, false);
assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), true);
await pointerClick(compactLinks + '[href="#features"]', false);
assert.equal(await evaluate('location.hash'), '#features');
assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), true);
await pointerClick(compactSummary, false);
assert.equal(await evaluate('document.querySelector(".mobile-menu").open'), false);
assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
await load(1440);
await send('Emulation.setTouchEmulationEnabled', { enabled: false });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'prefers-color-scheme', value: 'light' }] });
await send('Page.reload');
await waitReady();
await evaluate('document.querySelector(".workbench").scrollIntoView({block:"center",behavior:"instant"}); new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
const bench = await evaluate('(() => { const r = document.querySelector(".workbench").getBoundingClientRect(); const x = r.left + r.width * .82, y = Math.min(innerHeight - 30, Math.max(90,r.top + r.height / 2)); return { x, y, fine: matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches, target: !!document.elementFromPoint(x,y)?.closest(".workbench") }; })()');
if (bench.fine) {
  assert(bench.target, 'The pointer test did not hit the visible workbench');
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: bench.x, y: bench.y, pointerType: 'mouse' });
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  const depth = await evaluate('getComputedStyle(document.querySelector(".workbench")).getPropertyValue("--depth-ry")');
  assert.notEqual(depth, '0deg', 'Fine-pointer depth did not respond');
  checks.depth = 'pointer tilt with CSS 3D perspective';
} else {
  checks.depth = 'Direct pointer tilt not exercised: local browser does not advertise fine-pointer media; unit lifecycle check is separate';
}
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: 'light' }] });
await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
assert.equal(await evaluate('getComputedStyle(document.querySelector(".workbench")).getPropertyValue("--depth-ry").trim()'), '0deg', 'Live reduced-motion did not reset pointer angle');
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x:bench.x - 40, y:bench.y });
assert.equal(await evaluate('getComputedStyle(document.querySelector(".workbench")).getPropertyValue("--depth-ry").trim()'), '0deg', 'Pointer motion remained active after live reduce');
assert.equal(await evaluate('getComputedStyle(document.querySelector(".workbench")).transform'), 'none', 'Reduced-motion resting perspective remained active');
checks.liveReducedMotion = 'listener removed, variable reset, static perspective';
await capture('desktop-motion.png', { x: 0, y: 0, width: 1440, height: 1000, scale: 1 });
await evaluate('window.scrollTo(0,0)');
assert.equal(errors.length, 0, `Uncaught browser errors: ${errors.join('; ')}`);
assert.equal(externalRequests.length, 0, 'Unexpected external browser requests: '+externalRequests.join(', '));
await fs.writeFile(new URL('checks.json', out), JSON.stringify({ checks, errors, externalRequests }, null, 2));
console.log(JSON.stringify({ ok: true, checks, errors, externalRequests }, null, 2));
ws.close();
