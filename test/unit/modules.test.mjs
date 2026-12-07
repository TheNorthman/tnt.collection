import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { createModuleManager } = await import('../../src/core/modules.js');
const { createBus } = await import('../../src/core/bus.js');
const { createStore } = await import('../../src/core/store.js');

const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m }; };
const setup = () => {
  const backend = mem(), bus = createBus(), events = [];
  bus.on('core:*', e => events.push([e.name, e.payload.id]));
  const mgr = createModuleManager({ bus, store: createStore(backend), debug: { error() {}, log() {} } });
  return { backend, bus, events, mgr };
};

test('startAll starts enabled modules in registration order and emits events', () => {
  const { mgr, events } = setup(); const order = [];
  mgr.register({ id: 'a', init: () => order.push('a') });
  mgr.register({ id: 'b', init: () => order.push('b') });
  mgr.register({ id: 'off', defaultEnabled: false, init: () => order.push('off') });
  mgr.startAll();
  assert.deepEqual(order, ['a', 'b']);
  assert.deepEqual(events, [['core:module.started', 'a'], ['core:module.started', 'b']]);
  assert.equal(mgr.isRunning('off'), false);
});

test('a module that throws in init is reported and does not stop the others', () => {
  const { mgr, events } = setup(); const seen = [];
  mgr.register({ id: 'bad', init() { throw new Error('nope'); } });
  mgr.register({ id: 'good', init: () => seen.push('good') });
  mgr.startAll();
  assert.deepEqual(seen, ['good']);
  assert.deepEqual(events.map(e => e[0]), ['core:module.failed', 'core:module.started']);
  assert.equal(mgr.isRunning('bad'), false);
});

test('stopping removes the module bus subscriptions and calls destroy once', () => {
  const { mgr, bus } = setup(); let hits = 0, destroyed = 0;
  mgr.register({ id: 'a', init: ctx => ctx.bus.on('x:y', () => hits++), destroy: () => destroyed++ });
  mgr.startAll();
  bus.emit('x:y'); mgr.setEnabled('a', false); bus.emit('x:y');
  assert.equal(hits, 1); assert.equal(destroyed, 1);
  assert.equal(mgr.setEnabled('a', true), true);
  bus.emit('x:y'); assert.equal(hits, 2);
});

test('enabled flags and options persist; unknown options are rejected', () => {
  const { mgr, backend } = setup();
  mgr.register({ id: 'a', options: { keepSlot: { default: true }, css: { default: '' } }, init: ctx => { ctx.settings.set('css', 'x'); } });
  mgr.startAll();
  assert.deepEqual(mgr.options('a'), { keepSlot: true, css: 'x' });
  mgr.setEnabled('a', false);
  const again = createModuleManager({ bus: createBus(), store: createStore(backend), debug: {} });
  again.register({ id: 'a', options: { keepSlot: { default: true }, css: { default: '' } }, init() {} });
  assert.equal(again.isEnabled('a'), false);
  assert.equal(again.options('a').css, 'x');
  let ctx2; const m = setup().mgr; m.register({ id: 'z', init: c => { ctx2 = c; } }); m.startAll();
  assert.throws(() => ctx2.settings.set('nope', 1), /no option/);
});

test('modules get a private storage namespace and emit with their own source', () => {
  const { mgr, bus, backend } = setup(); let src;
  bus.on('m:hello', e => { src = e.source; });
  mgr.register({ id: 'a', init: ctx => { ctx.storage.set('k', 1); ctx.bus.emit('m:hello'); } });
  mgr.startAll();
  assert.equal(src, 'a');
  assert.ok(backend._m.has('tnt:mod:a'));
});

test('register rejects bad and duplicate modules', () => {
  const { mgr } = setup();
  assert.throws(() => mgr.register({ id: 'a' }), TypeError);
  mgr.register({ id: 'a', init() {} });
  assert.throws(() => mgr.register({ id: 'a', init() {} }), /already registered/);
});
