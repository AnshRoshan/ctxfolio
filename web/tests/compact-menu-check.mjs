// Dependency-free lifecycle/activation guard probe of the production module.
// Browser-check covers actual DOM disclosure, focus, pointer and keyboard behavior.
import assert from 'node:assert/strict';
import { startCompactMenu } from '../src/lib/compact-menu.ts';

class FakeElement {
  attrs = new Map();
  listeners = new Map();
  target = '';
  link = null;
  constructor(parent = null) { this.parent = parent; }
  closest(selector) { assert.equal(selector, 'nav a[href]'); return this.link; }
  contains(element) { return element === this || element.parent === this; }
  hasAttribute(name) { return this.attrs.has(name); }
  getAttribute(name) { return this.attrs.get(name) ?? null; }
  setAttribute(name, value) { this.attrs.set(name, value); }
  removeAttribute(name) { this.attrs.delete(name); }
  addEventListener(type, fn) {
    assert(!this.listeners.has(type), `duplicate ${type} listener`);
    this.listeners.set(type, fn);
  }
  removeEventListener(type, fn) { if (this.listeners.get(type) === fn) this.listeners.delete(type); }
  focus(options) {
    assert.deepEqual(options, { preventScroll: true });
    if (document.activeElement !== this) document.activeElement?.listeners.get('blur')?.();
    document.activeElement = this;
  }
}
globalThis.Element = FakeElement;
const menu = new FakeElement(), summary = new FakeElement(menu);
const link = new FakeElement(menu), child = new FakeElement(link);
const destination = new FakeElement();
link.link = child.link = link;
menu.querySelector = selector => { assert.equal(selector, 'summary'); return summary; };
globalThis.document = {
  activeElement: summary,
  querySelector(selector) { assert.equal(selector, 'details.mobile-menu'); return menu; },
  getElementById(id) { return id === 'features' ? destination : null; },
};

function trigger(overrides = {}) {
  const event = { target: child, button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...overrides };
  menu.listeners.get('click')(event);
  return event;
}
function escape(overrides = {}) {
  const event = { key: 'Escape', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...overrides };
  menu.listeners.get('keydown')(event);
  return event;
}

const stop = startCompactMenu();
link.setAttribute('href', '#features');
menu.open = false;
trigger();
assert.equal(document.activeElement, summary, 'Closed menu must be inert');
menu.open = true;
for (const attributes of [{ button: 1 }, { ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { defaultPrevented: true }]) {
  trigger(attributes);
  assert(menu.open, 'Modified/consumed activation must remain native');
}
for (const href of ['https://example.invalid/#features', '/#features', '#', '#missing']) {
  link.setAttribute('href', href);
  trigger();
  assert(menu.open, 'External, nonfragment, or missing target must remain native');
}
link.setAttribute('href', '#features');
link.target = '_blank';
trigger();
assert(menu.open);
link.target = '';
link.setAttribute('download', '');
trigger();
assert(menu.open);
link.removeAttribute('download');

const first = trigger();
assert(!first.defaultPrevented, 'Local anchor default navigation must not be cancelled');
assert.equal(menu.open, false);
assert.equal(document.activeElement, destination);
assert.equal(destination.getAttribute('tabindex'), '-1');
summary.focus({ preventScroll: true });
assert(!destination.hasAttribute('tabindex'), 'Temporary focusability must expire on blur');
menu.open = true;
assert(!trigger().defaultPrevented, 'Repeated fragment activation must retain native navigation');
assert.equal(document.activeElement, destination);
summary.focus({ preventScroll: true });
destination.setAttribute('tabindex', '0');
menu.open = true;
trigger();
summary.focus({ preventScroll: true });
assert.equal(destination.getAttribute('tabindex'), '0', 'Existing focusability must be preserved');

menu.open = true;
link.focus({ preventScroll: true });
assert(!escape({key: 'Tab'}).defaultPrevented);
assert(menu.open);
assert(escape().defaultPrevented);
assert.equal(menu.open, false);
assert.equal(document.activeElement, summary);
destination.removeAttribute('tabindex');
menu.open = true;
trigger();
stop();
assert.equal(menu.listeners.size, 0);
assert.equal(destination.listeners.size, 0);
assert(!destination.hasAttribute('tabindex'));
console.log('Compact menu: native navigation, modified/external/missing target guards, temporary focus, Escape and cleanup.');
