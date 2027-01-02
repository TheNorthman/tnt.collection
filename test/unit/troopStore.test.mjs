import test from 'node:test';
import assert from 'node:assert/strict';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTroopStore } from '../../src/ikariam/troopStore.js';
import { bookDepartures } from '../../src/shared/troopLedger.js';

const rig = () => {
  const box = {};
  const ns = { get: (k, d) => (k in box ? JSON.parse(JSON.stringify(box[k])) : d), set: (k, v) => { box[k] = JSON.parse(JSON.stringify(v)); return true; } };
  const facts = createFacts({ ns, emit: () => {} }); facts.load();
  return { facts, store: createTroopStore({ facts }) };
};

test('the counts of old records move into the store, and bookings change them there', () => {
  const { store } = rig();
  const records = { 5: { name: 'A', army: { s303: 4 }, militaryUnits: 4, militaryAt: 10, fleet: null, lastUpdate: 20 }, 6: { name: 'B' } };
  assert.equal(store.seed(records), true);
  assert.deepEqual(records, { 5: { name: 'A', lastUpdate: 20 }, 6: { name: 'B' } });
  assert.deepEqual(store.of(5), { army: { s303: 4 }, fleet: null, militaryUnits: 4, militaryAt: 10 });
  assert.equal(store.seed(records), false);
  assert.equal(store.of(6), null);
  const ev = { id: 1, own: true, from: { id: 5 }, to: { id: 6 }, firstSeen: 30, units: [{ css: 'phalanx', n: 3 }] };
  assert.equal(store.edit(['5', '6'], (towns) => bookDepartures([ev], {}, towns, 40)), true);
  assert.deepEqual([store.of(5).army.s303, store.of(5).militaryUnits, store.of(6)], [1, 1, null]);
});
