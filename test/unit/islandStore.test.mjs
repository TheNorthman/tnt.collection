import test from 'node:test';
import assert from 'node:assert/strict';
import { createFacts } from '../../src/ikariam/facts.js';
import { createIslandStore } from '../../src/ikariam/islandStore.js';

const isl = (id, cities) => ({ id, name: 'I' + id, x: id, y: 1, cities });
const town = (id, ownerId, ownerName) => ({ id, name: 'T' + id, ownerId, ownerName, level: 3, state: '' });

test('islands are kept (own ones always), players come from them by id with the newest name', () => {
  const saved = {}, ns = { get: (k, d) => (saved[k] ? JSON.parse(saved[k]) : d), set: (k, v) => { saved[k] = JSON.stringify(v); } };
  const facts = createFacts({ ns }), store = createIslandStore({ facts, isOwnCity: (id) => id === 1, keep: 2 });
  store.record(isl(10, [town(1, 5, 'me')]), 1);
  store.record(isl(11, [town(2, 7, 'Old')]), 2);
  store.record(isl(12, [town(3, 7, 'New')]), 3);
  store.record(isl(13, [town(2, 7, 'New')]), 4);
  facts.load();
  assert.deepEqual(store.list().map(i => i.id).sort(), [10, 12, 13]);
  const p = store.players()[7];
  assert.deepEqual([p.name, p.towns.map(t => [t.cityId, t.islandId])], ['New', [[2, 13], [3, 12]]]);
});
