import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { createFacts } = await import('../../src/ikariam/facts.js');
const { createTownFacts } = await import('../../src/ikariam/townFacts.js');
const { createGetters } = await import('../../src/ikariam/get.js');

test('player figures answer from the store when the page has not seen them', () => {
  const saved = {}, facts = createFacts({ ns: { get: (k, d) => saved[k] ?? d, set: (k, v) => { saved[k] = v; } } }), w = createTownFacts({ facts });
  const api = createGetters({ snapshot: () => ({ player: null, transporters: null, observedAt: {} }) }, {}, facts).get;
  assert.equal(api.player.finances(), null);
  w.headerPlayer({ gold: 100, income: 5 }, { free: 2, max: 3 }, 10);
  w.headerPlayer({ gold: null, income: 6 }, null, 20);
  w.fleets([{ to: { id: 1 } }], 30);
  w.troops([{ id: 4, inSec: 60 }], 1000);
  assert.deepEqual([api.player.finances().gold, api.player.finances().income, api.player.finances().stale, api.military.transporters().free], [100, 6, true, 2]);
  assert.deepEqual([api.military.fleets().observedAt, api.military.troops().events[0].arriveAt], [30, 61000]);
});
