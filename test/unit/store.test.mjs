import test from 'node:test';
import assert from 'node:assert/strict';
// store.js attaches itself to the global tnt at import time, so give it a GM_info and a localStorage to attach to
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = new Map([]);
globalThis.localStorage.getItem = function (k) { return this.has(k) ? this.get(k) : null; };
globalThis.localStorage.setItem = function (k, v) { this.set(k, String(v)); };
const { createStore } = await import('../../src/core/store.js');

const mem = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m };
};
const OLD = { version: '2.1.2', settings: { notification: { city: true }, citySwitcherActive: false }, city: { 554: { name: 'Bangkok' } }, foreign: { 9: {} }, spy: {}, avatar: { gold: 5 }, odd: 1 };

test('namespaces are independent and survive a fresh store on the same backend', () => {
  const b = mem();
  const s = createStore(b);
  s.ns('settings').set('a', 1);
  s.ns('mod:x').set('a', 2);
  assert.equal(createStore(b).ns('settings').get('a'), 1);
  assert.equal(createStore(b).ns('mod:x').get('a'), 2);
  assert.equal(s.ns('settings').get('missing', 'dflt'), 'dflt');
  assert.deepEqual(Object.keys(Object.fromEntries(b._m)).sort(), ['tnt:mod:x', 'tnt:settings']);
});

test('a damaged entry reads as empty and is preserved before being overwritten', () => {
  const warns = [];
  const b = mem({ 'tnt:settings': '{not json' });
  const st = createStore(b, { onWarn: m => warns.push(m) }).ns('settings');
  assert.deepEqual(st.all(), {});
  assert.ok(warns.length);
  assert.equal(b._m.get('tnt:settings'), '{not json');           // reading changed nothing
  st.set('a', 1);
  assert.equal(b._m.get('tnt:settings.corrupt'), '{not json');   // original kept
  assert.equal(st.get('a'), 1);
});

test('a failing backend never throws', () => {
  const bad = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); } };
  const s = createStore(bad);
  assert.equal(s.ns('x').get('a', 7), 7);
  assert.equal(s.ns('x').set('a', 1), false);
});

test('migration splits the old key, keeps it, makes a backup, and is idempotent', () => {
  const raw = JSON.stringify(OLD);
  const b = mem({ tnt_storage: raw });
  const s = createStore(b);
  assert.equal(s.migrate({ scriptVersion: '3.0.0' }).status, 'migrated');
  assert.equal(b._m.get('tnt_storage'), raw);
  assert.equal(b._m.get('tnt_storage.bak'), raw);
  assert.deepEqual(s.ns('settings').all(), OLD.settings);
  assert.deepEqual(s.ns('ikariam').all(), { city: OLD.city, foreign: OLD.foreign, spy: OLD.spy, avatar: OLD.avatar });
  assert.deepEqual(s.ns('core').all(), { schema: 1, migratedFromVersion: '2.1.2', migratedByVersion: '3.0.0', legacyExtra: { odd: 1 } });
  s.ns('settings').set('changed', true);
  assert.equal(s.migrate().status, 'already-migrated');
  assert.equal(s.ns('settings').get('changed'), true);          // second run did not overwrite anything
});

test('migration: fresh install and unreadable legacy data write nothing', () => {
  const fresh = mem();
  assert.equal(createStore(fresh).migrate().status, 'fresh');
  assert.equal(fresh._m.size, 0);
  const broken = mem({ tnt_storage: 'oops{' });
  assert.equal(createStore(broken).migrate().status, 'legacy-unreadable');
  assert.deepEqual([...broken._m.keys()], ['tnt_storage']);
});

test('migration reports failure instead of throwing when the backend rejects writes', () => {
  const b = mem({ tnt_storage: JSON.stringify(OLD) });
  b.setItem = () => { throw new Error('quota'); };
  const r = createStore(b).migrate();
  assert.equal(r.status, 'failed');
});

test('legacy shape: migrate then load gives back the old object; save changes land in the new keys only', () => {
  const b = mem({ tnt_storage: JSON.stringify(OLD) });
  const s = createStore(b);
  assert.equal(s.loadLegacyShape(), null);                     // nothing migrated yet
  s.migrate({ scriptVersion: '3.0.0' });
  const shape = s.loadLegacyShape();
  assert.deepEqual({ ...shape, version: undefined }, { ...OLD, version: undefined });
  shape.settings.newOption = 5; shape.city[554].name = 'Renamed'; shape.odd = 2; shape.version = '3.0.1';
  assert.equal(s.saveLegacyShape(shape), true);
  const again = createStore(b).loadLegacyShape();
  assert.equal(again.settings.newOption, 5); assert.equal(again.city[554].name, 'Renamed'); assert.equal(again.odd, 2); assert.equal(again.version, '3.0.1');
  assert.equal(b._m.get('tnt_storage'), JSON.stringify(OLD));  // the old key is never touched
  assert.equal(b._m.get('tnt_storage.bak'), JSON.stringify(OLD));
});

test('legacy shape: a failing write reports false', () => {
  const b = mem({ tnt_storage: JSON.stringify(OLD) });
  const s = createStore(b); s.migrate();
  b.setItem = () => { throw new Error('quota'); };
  assert.equal(s.saveLegacyShape(s.loadLegacyShape()), false);
});
