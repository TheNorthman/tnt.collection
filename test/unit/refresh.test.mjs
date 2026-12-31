import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/bus.js');
tnt.data = { storage: { city: { 1: {} } } };
tnt.ikariam = { get: { city: { wine: () => ({ perHour: 7 }), happiness: () => null } } };
tnt.dataCollector = { drawn: 0, show() { this.drawn++; } };
await import('../../src/modules/resourceOverview/refresh.js');
const change = (more = {}) => tnt.core.bus.emit('ikariam:data.changed', { cityId: 1, fields: ['x'], ...more }, 'ikariam');
const wait = () => new Promise(r => setTimeout(r, 5));

test('a change after a drawing in the same reply is drawn too (Ronny, dev.47: the Happiness column stayed away after Cheers!)', async () => {
  change(); tnt.dataCollector.show(); change();
  await wait(); assert.equal(tnt.dataCollector.drawn, 2);
  assert.equal(tnt.data.storage.city[1].wineSpending, 7);
});

test('no extra drawing when the tables were drawn after the last change, or the caller draws itself', async () => {
  const n = tnt.dataCollector.drawn;
  change(); change(); tnt.dataCollector.show(); await wait(); assert.equal(tnt.dataCollector.drawn, n + 1);
  change({ batch: true }); await wait(); assert.equal(tnt.dataCollector.drawn, n + 1);
});
