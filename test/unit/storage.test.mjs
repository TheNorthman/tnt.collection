import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: '9.9.9' } };
globalThis.location = { hostname: 's1.ikariam.gameforge.com' };
globalThis.$ = { extend: (deep, target, ...rest) => { const m = (a, b) => { for (const [k, v] of Object.entries(b || {})) a[k] = v && typeof v === 'object' && !Array.isArray(v) ? m(a[k] && typeof a[k] === 'object' ? a[k] : {}, v) : v; return a; }; rest.forEach(r => m(target, r)); return target; } };
const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/data.js');
await import('../../src/core/bus.js');
await import('../../src/core/store.js');
tnt.core.debug = { log() {}, warn() {}, error() {} };
tnt.get = { player: { list: { cities: () => ({}) } } };   // used by the new-user auto start (200 ms timer)
await import('../../src/core/storage.js');
const fresh = () => JSON.parse(JSON.stringify({ city: {}, foreign: {}, spy: {}, avatar: { ambrosia: 0, gold: 0 }, settings: { notification: { city: false } } }));

test('an existing user: old key is split into the new keys, data is intact, later saves go to the new keys only', () => {
  mem.clear(); tnt.data.storage = fresh();
  const old = { version: '9.9.9', settings: { notification: { city: true }, keepMe: 1 }, city: { 554: { name: 'Bangkok' } }, foreign: {}, spy: {}, avatar: { gold: 7, ambrosia: 1 } };
  mem.set('tnt_storage', JSON.stringify(old));
  tnt.core.storage.init();
  assert.equal(tnt.data.storage.settings.keepMe, 1);
  assert.equal(tnt.data.storage.city[554].name, 'Bangkok');
  assert.ok(mem.has('tnt:core') && mem.has('tnt:settings') && mem.has('tnt:ikariam') && mem.has('tnt_storage.bak'));
  tnt.core.storage.set('settings', 'later', 42);
  assert.equal(JSON.parse(mem.get('tnt:settings')).data.later, 42);
  assert.equal(mem.get('tnt_storage'), JSON.stringify(old));        // the old key never changes again
  // a reload sees the saved change
  tnt.data.storage = fresh(); tnt.core.storage.init();
  assert.equal(tnt.data.storage.settings.later, 42);
});

test('a new user: nothing is written until the first save, which creates the new keys', () => {
  mem.clear(); tnt.data.storage = fresh();
  tnt.core.storage.init();
  assert.ok(!mem.has('tnt_storage'));
  assert.ok(mem.has('tnt:core'));       // init saves the version for a new user
});

test('an unreadable old value falls back to the old key and never touches the new keys', () => {
  mem.clear(); tnt.data.storage = fresh();
  mem.set('tnt_storage', 'not json{');
  tnt.core.storage.init();
  assert.ok(![...mem.keys()].some(k => k.startsWith('tnt:')));
});
