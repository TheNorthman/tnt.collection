import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
const { createBus } = await import('../../src/core/bus.js');
const { createPluginHost } = await import('../../src/core/plugins.js');
const rig = () => {
  const bus = createBus(); const failed = [];
  bus.on('core:plugin.failed', e => failed.push(e.payload));
  const host = createPluginHost({ bus, getApi: () => ({ get: { x: 1 }, is: { ready: () => true } }) });
  return { bus, host, failed };
};

test('plugin gets only getters and ikariam events', () => {
  const { bus, host } = rig(); const seen = [];
  host.register({ id: 'p', init(api) { assert.equal(api.get.x, 1); api.on('ikariam:ready', e => seen.push(e.name)); assert.throws(() => api.on('core:module.started', () => {})); assert.equal(api.bus, undefined); } });
  host.startAll();
  bus.emit('ikariam:ready', {}, 'ikariam');
  assert.deepEqual(seen, ['ikariam:ready']);
});

test('a failing plugin is isolated and reported', () => {
  const { bus, host, failed } = rig(); const seen = [];
  host.register({ id: 'bad', init() { throw new Error('boom'); } });
  host.register({ id: 'bad2', init(api) { api.on('ikariam:ready', () => { throw new Error('x'); }); } });
  host.register({ id: 'good', init(api) { api.on('ikariam:ready', () => seen.push(1)); } });
  host.startAll();
  bus.emit('ikariam:ready', {}, 'ikariam');
  assert.deepEqual(seen, [1]);
  assert.deepEqual(failed.map(f => [f.id, f.phase]).sort(), [['bad', 'init'], ['bad2', 'event']]);
  assert.equal(host.isRunning('bad'), false);
});

test('stop unsubscribes; late registration starts at once', () => {
  const { bus, host } = rig(); const seen = [];
  host.startAll();
  host.register({ name: 'late', init(api) { api.on('ikariam:ready', () => seen.push(1)); } });
  bus.emit('ikariam:ready', {}, 'ikariam');
  host.stopAll();
  bus.emit('ikariam:ready', {}, 'ikariam');
  assert.deepEqual(seen, [1]);
  assert.equal(host.register({ name: 'late', init() {} }), false);
  assert.equal(host.register({ id: '' }), false);
});
