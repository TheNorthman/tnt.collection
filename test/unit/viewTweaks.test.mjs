import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const calls = [];
// Record every jQuery-style call as text, and every tnt.* hook the module uses
const chain = (sel) => new Proxy(function () {}, { get: (_, m) => (m === 'length' ? 2 : (...a) => { calls.push(`${sel}.${String(m)}(${a.length ? '..' : ''})`); return chain(sel); }) });
globalThis.$ = (sel) => (sel === 'body' ? { attr: () => globalThis.__body } : chain(sel));
globalThis.ikariam = {};
globalThis.pulldownAll = () => calls.push('pulldownAll');
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/bus.js'); await import('../../src/core/store.js');
tnt.core.debug = { log() {}, warn() {}, error() {} };
await import('../../src/core/modules.js');
await import('../../src/ikariam/hook-observe.js');
await import('../../src/ikariam/get.js');
tnt.core.notification = { check: () => calls.push('notify') };
tnt.all = () => calls.push('tnt.all');
tnt.utils = { applyLayoutDirectly: () => calls.push('layout') };
tnt.ui = { applyUIModifications: () => calls.push('ui') };
tnt.dataCollector = { update: () => calls.push('collect'), show: () => calls.push('show') };
await import('../../src/modules/viewTweaks/viewTweaks.js');
tnt.core.modules.startAll();
const bus = tnt.core.bus;
const take = () => calls.splice(0);

test('view.changed runs layout (city only), notification, the per-view tweak and tnt.all, in the old order', () => {
  bus.emit('ikariam:view.changed', { view: 'city', previous: null }, 'ikariam');
  assert.deepEqual(take(), ['layout', 'notify', 'tnt.all']);
  const seen = []; bus.on('viewTweaks:applied', e => seen.push(e.payload.view)); bus.emit('ikariam:view.refreshed', { view: 'city' }, 'ikariam'); take();
  assert.deepEqual(seen, ['city']);
  bus.emit('ikariam:view.refreshed', { view: 'transport' }, 'ikariam');
  const c = take();
  assert.deepEqual(c.slice(0, 1), ['notify']);
  assert.ok(c.includes('#setPremiumJetPropulsion.hide(..)'.replace('(..)', '()')) || c.some(x => x.startsWith('#setPremiumJetPropulsion')));
  assert.equal(c.at(-1), 'tnt.all');
});

test('the first-load read (initial) triggers nothing', () => {
  bus.emit('ikariam:view.changed', { view: 'city', initial: true }, 'ikariam');
  bus.emit('ikariam:city.refreshed', { cityId: 1, parts: ['header'], initial: true }, 'ikariam');
  assert.deepEqual(take(), []);
});

test('city.refreshed with a header collects data and runs tnt.all; background part runs the city UI tweaks', () => {
  globalThis.__body = 'city';
  bus.emit('ikariam:city.refreshed', { cityId: 1, parts: ['header', 'background'] }, 'ikariam');
  assert.deepEqual(take(), ['notify', 'collect', 'show', 'tnt.all', 'notify', 'ui']);
  bus.emit('ikariam:city.refreshed', { cityId: 1, parts: ['background'] }, 'ikariam');
  assert.deepEqual(take(), ['collect', 'show', 'notify', 'ui']);     // a header-less reply still updates the stored city
});

test('a failing handler is contained and the rest still runs', () => {
  const was = tnt.dataCollector.update;
  tnt.dataCollector.update = () => { throw new Error('boom'); };
  globalThis.__body = 'island';
  bus.emit('ikariam:city.refreshed', { cityId: 1, parts: ['header'] }, 'ikariam');
  assert.ok(take().includes('tnt.all'));
  tnt.dataCollector.update = was;
});

test('the module can be switched off and on like any other', () => {
  tnt.core.modules.setEnabled('viewTweaks', false);
  bus.emit('ikariam:view.changed', { view: 'city' }, 'ikariam');
  assert.deepEqual(take(), []);
  tnt.core.modules.setEnabled('viewTweaks', true);
  bus.emit('ikariam:view.changed', { view: 'city' }, 'ikariam');
  assert.ok(take().includes('tnt.all'));
});
