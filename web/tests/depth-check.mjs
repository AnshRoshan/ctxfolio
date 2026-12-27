// Node 24 probe of the real depth module; no browser, external data or extra dependencies.
import assert from 'node:assert/strict';
import { startDepthScenes } from '../src/lib/depth.ts';

const listeners = new Map(), styles = new Map(), classes = new Set(), changes = new Set();
const element = {
  dataset: { depth: '3' },
  style: { setProperty: (key,value) => styles.set(key,value) },
  classList: { add: value => classes.add(value), remove: value => classes.delete(value) },
  getBoundingClientRect: () => ({left:0,top:0,width:200,height:100}),
  addEventListener: (type, listener) => {
    assert(!listeners.has(type), 'duplicate pointer listener');
    listeners.set(type, listener);
  },
  removeEventListener: (type, listener) => { if(listeners.get(type) === listener) listeners.delete(type); },
};
const media = {
  matches:true,
  addEventListener: (type, fn) => { assert.equal(type,'change');changes.add(fn); },
  removeEventListener: (type, fn) => { assert.equal(type,'change');changes.delete(fn); },
};
globalThis.window = { matchMedia: () => media };
globalThis.document = { querySelectorAll: selector => {assert.equal(selector,'[data-depth]');return [element];} };
function toggle(matches) { media.matches = matches; for(const change of changes) change(); }
const stop = startDepthScenes();
listeners.get('pointermove')({clientX:180,clientY:30});
assert.notEqual(styles.get('--depth-ry'),'0deg');
assert(classes.has('is-depth-active'));
toggle(false);
assert.equal(listeners.size,0);
assert.equal(styles.get('--depth-rx'),'0deg');
assert.equal(styles.get('--depth-ry'),'0deg');
assert(!classes.has('is-depth-active'));
toggle(true);
assert.equal(listeners.size,2);
toggle(true); // no duplicate registrations
assert.equal(listeners.size,2);
listeners.get('pointermove')({clientX:150,clientY:70});
stop();
assert.equal(listeners.size,0);
assert.equal(styles.get('--depth-rx'),'0deg');
assert.equal(styles.get('--depth-ry'),'0deg');
assert.equal(changes.size,0);
toggle(false);
const alreadyReduced = startDepthScenes();
assert.equal(listeners.size,0);
alreadyReduced();
console.log('Depth lifecycle: live media change resets angle, removes/rebinds listeners, and cleans up without duplicates.');
