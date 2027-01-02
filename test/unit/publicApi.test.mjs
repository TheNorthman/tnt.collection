import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicApi, publish } from '../../src/core/publicApi.js';
globalThis.GM_info = { script: { version: 'TEST' } };
const { createBus } = await import('../../src/core/bus.js');

test('outside scripts get copies, read-only getters, ready and events, and no actions', () => {
  const bus = createBus(), town = { buildings: { port: [1] } };
  let isReady = false;
  const api = createPublicApi({ get: { city: { own: () => town, list: () => null } }, is: { ready: () => isReady }, bus, version: 'x' });
  const got = api.get.city.own();
  got.buildings.port.push(2);
  assert.deepEqual(town.buildings.port, [1]);
  assert.equal(api.get.city.list(), null);
  assert.equal(api.do, undefined);
  const seen = [];
  api.onReady(() => seen.push('ready'));
  api.onReady(() => { throw new Error('theirs'); });
  assert.deepEqual(seen, []);
  isReady = true;
  bus.emit('ikariam:ready');
  api.onReady(() => seen.push('late'));
  assert.deepEqual(seen, ['ready', 'late']);
  const payloads = [];
  const un = api.on('data.changed', (p) => payloads.push(p));
  bus.emit('ikariam:data.changed', { cityId: 1, fields: ['a'] });
  un();
  bus.emit('ikariam:data.changed', { cityId: 2, fields: [] });
  assert.deepEqual(payloads, [{ cityId: 1, fields: ['a'] }]);
  assert.throws(() => api.on('command.failed', () => {}));
});

test('publish puts the API on the page and announces it', () => {
  const events = [], page = { CustomEvent: class { constructor(type) { this.type = type; } } }, api = {};
  publish(page, { dispatchEvent: (e) => events.push(e.type) }, api);
  assert.equal(page.tntCollection, api);
  assert.deepEqual(events, ['tntCollection:api']);
});
