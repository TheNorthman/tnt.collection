import test from 'node:test';
import assert from 'node:assert/strict';
import { createFacts } from '../../src/ikariam/facts.js';
import { createCityStore, stripFigures } from '../../src/ikariam/cityStore.js';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { createGetters } = await import('../../src/ikariam/get.js');

const box = {}, ns = { get: (k, d) => (k in box ? JSON.parse(JSON.stringify(box[k])) : d), set: (k, v) => { box[k] = JSON.parse(JSON.stringify(v)); } };
const slot = { resources: { wood: 5, wine: null }, capacity: { wood: 90 }, production: { wood: 1, tradegood: 2, tradegoodType: 2, wineSpendings: 0 }, cityInfo: { id: 7, underConstruction: -1 }, buildings: [{ slot: 1, type: 'port', level: 3, underConstruction: false, canUpgrade: true, completedAt: null }], observedAt: { resources: 100, capacity: 100, production: 100, cityInfo: 100, buildings: 100 } };
const observer = (seen, cityId) => ({ snapshot: () => ({ cityId }), cityData: (id) => (id === 7 ? seen : null), isReady: () => true });

test('the API answers for a town after a reload, and says the figure is not of this page', () => {
  const facts = createFacts({ ns }); createCityStore({ facts }).record(7, slot);
  const later = createFacts({ ns }); later.load();
  const get = createGetters(observer(null, 7), {}, later).get.city;
  assert.deepEqual(get.resources(7), { wood: 5, wine: null, max: { wood: 90 }, observedAt: 100, stale: true, saved: true });
  assert.equal(get.production(7).tradegoodType, 'marble');
  assert.deepEqual(get.buildings(7).byType.port, [{ position: 1, level: 3, underConstruction: false, upgradable: true, completedAt: null }]);
  assert.equal(get.core(7).id, 7); assert.equal(get.resources(8), null);
});

test('what this page saw wins unless the store has a newer sighting', () => {
  const facts = createFacts({ ns }); facts.load();
  const get = createGetters(observer(slot, 7), {}, facts).get.city;
  assert.deepEqual([get.resources(7).stale, get.resources(7).saved], [false, undefined]);
  createCityStore({ facts }).record(7, { resources: { wood: 9 }, observedAt: { resources: 200 } });   // another tab
  assert.deepEqual([get.resources(7).wood, get.resources(7).stale], [9, true]);
});

test('first start: the record of an earlier version is taken over, once, and never over a sighting', () => {
  for (const k of Object.keys(box)) delete box[k];
  const facts = createFacts({ ns }); const s = createCityStore({ facts });
  const rec = { lastUpdate: 50, wood: 3, population: 10, capacity: { wood: 100 }, resourceProduction: 2, producedTradegood: 1, buildings: { port: [{ position: '4', level: 2, underConstruction: false, upgradable: true }], academy: [] } };
  s.record(7, { capacity: { wood: 200 }, observedAt: { capacity: 40 } });
  s.seed({ 7: rec, 8: {} });
  assert.equal(facts.get(7, 'city.resources').value.wood, 3);
  assert.equal(facts.get(7, 'city.capacity').value.wood, 200);
  assert.deepEqual(facts.get(7, 'city.buildings').value.map(b => [b.slot, b.type, b.level]), [[4, 'port', 2]]);
  assert.equal(facts.has(8), false);
});

test('figures earlier versions kept in the town records are removed, who the town is and its buildings stay', () => {
  const cities = { 1: { name: 'One', cityIslandCoords: '[1:1]', buildings: {}, wood: 5, townHall: { netGold: 1 }, buildingCosts: {} } };
  assert.equal(stripFigures(cities), true);
  assert.deepEqual(cities[1], { name: 'One', cityIslandCoords: '[1:1]', buildings: {} });
  assert.equal(stripFigures(cities), false);
});
