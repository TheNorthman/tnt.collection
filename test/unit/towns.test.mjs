import test from 'node:test';
import assert from 'node:assert/strict';
import { withOwnTowns } from './ownTowns.mjs';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { tnt } = await import('../../src/core/tnt.js');
const { town, towns } = await import('../../src/modules/resourceOverview/towns.js');

test('a town is its record with the API figures over it, the record answering only for what the API has not seen', async () => {
  let res = { wood: 7, wine: null, max: { wood: 90, wine: null } };
  tnt.data = { storage: {} };
  tnt.data.storage.city = { 5: { name: 'A', wood: 1, wine: 2, max: 50, capacity: { wood: 50, wine: 40 }, resourceProduction: 3 } };
  (tnt.ikariam ||= {}).get = { city: { resources: () => res, production: () => ({ wood: 4, tradegood: null }) } };
  withOwnTowns(tnt);
  const t = town(5);
  assert.deepEqual([t.name, t.wood, t.wine, t.max, t.capacity, t.resourceProduction], ['A', 7, 2, 90, { wood: 90, wine: 40 }, 4]);
  withOwnTowns(tnt);
  assert.equal(towns()[5], t);                       // unchanged: the same object
  assert.equal(tnt.data.storage.city[5].wood, 1);    // the record itself is left alone
  res = { ...res, wood: 8 };
  withOwnTowns(tnt);
  assert.equal(town(5).wood, 7);                     // the API is asked once per run
  tnt.data.storage.city[5].name = 'B';
  withOwnTowns(tnt);
  assert.equal(town(5).name, 'B');                   // the record is read every time
  await null;
  withOwnTowns(tnt);
  assert.equal(town(5).wood, 8);
  withOwnTowns(tnt);
  assert.equal(town(6), undefined);

  tnt.ikariam.get.city.wine = () => ({ perHour: 9, bonus: 4 });
  tnt.ikariam.get.city.happiness = () => ({ satisfaction: 12, estimated: false, mood: 'happy', growth: 2 });
  await null;
  withOwnTowns(tnt);
  const h = town(5);
  assert.deepEqual([h.wineSpending, h.townHall.satisfaction, h.townHall.mood, h.growthNow], [9, 12, 'happy', 2]);
  withOwnTowns(tnt);
  assert.equal(towns()[5], h);                       // still the same object: the figures did not change
  assert.equal(tnt.data.storage.city[5].townHall, undefined);
});

test('buildings and Town Hall figures come from the API; a mark taken off after a send stays off', async () => {
  const hall = { housing: 900, netGold: 40, bonus: { wine: 5 }, observedAt: 200, stale: false };
  const byType = { tavern: [{ position: 3, level: 11, underConstruction: false, upgradable: true }], temple: [{ position: 4, level: 2, underConstruction: true, upgradable: false }] };
  tnt.data = { storage: { city: {
    8: { townHall: { housing: 800, corruption: 3, bonus: { museum: 2 }, seenAt: 100 }, buildings: { tavern: [{ position: '3', level: 10, upgradable: false, clearedAt: 500 }] } },
    9: { townHall: { housing: 800, seenAt: 300 }, buildings: {} } } } };
  (tnt.ikariam ||= {}).get = { city: { buildings: () => ({ byType, hasConstruction: true, observedAt: 400 }), townHall: () => hall } };
  await null;
  withOwnTowns(tnt);
  const t = town(8);
  assert.deepEqual([t.townHall.housing, t.townHall.netGold, t.townHall.corruption, t.townHall.bonus, t.townHall.seenAt], [900, 40, 3, { museum: 2, wine: 5 }, 200]);
  assert.deepEqual([t.buildings.tavern[0].level, t.buildings.tavern[0].position, t.buildings.tavern[0].upgradable, t.buildings.temple[0].underConstruction, t.buildings.warehouse, t.hasConstruction], [11, '3', false, true, [], true]);
  withOwnTowns(tnt);
  assert.equal(town(9).townHall.housing, 800);   // the record's sighting is newer
});

test('upgrade costs and building view figures come from the API, pruned against the buildings', async () => {
  const costs = { 3: { type: 'tavern', level: 12, items: [], seenAt: 300 }, 4: { type: 'temple', level: 2, items: [], seenAt: 300 } };
  const byType = { tavern: [{ position: 3, level: 10 }], temple: [{ position: 4, level: 2 }] };
  tnt.data = { storage: { city: { 8: { buildingCosts: { 3: { type: 'tavern', level: 11, items: [], seenAt: 100 } }, viewFacts: { temple: { conversion: 50, priests: 3, seenAt: 100 } } } } } };
  (tnt.ikariam ||= {}).get = { city: { buildings: () => ({ byType, hasConstruction: false, observedAt: 400 }), upgradeCosts: () => ({ costs }), viewFigures: () => ({ temple: { conversion: 80, observedAt: 200 } }) } };
  await null;
  withOwnTowns(tnt);
  const t = town(8);
  assert.deepEqual([Object.keys(t.buildingCosts), t.buildingCosts[3].level, t.viewFacts.temple], [['3'], 12, { conversion: 80, priests: 3, seenAt: 200 }]);
});

test('units and ships come from the API, not from the record', async () => {
  tnt.data = { storage: { city: { 8: { army: { s302: 99 }, navy: 7 } } } };
  (tnt.ikariam ||= {}).get = { city: {}, military: { counts: () => ({ army: { s302: 2 }, militaryUnits: 2, observedAt: 5 }) } };
  await null;
  withOwnTowns(tnt);
  const t = town(8);
  assert.deepEqual([t.army, t.militaryUnits, t.navy], [{ s302: 2 }, 2, undefined]);
});

test('name, place, construction, god bonus and treaties come from the API', async () => {
  tnt.data = { storage: { city: { 8: { name: 'Old', producedTradegood: 1, isCapital: true, culturalTreaties: { given: 1 } } } } };
  (tnt.ikariam ||= {}).get = { city: {
    list: () => [{ id: 8, name: 'New', coords: '[3:4] ', tradegood: 2 }],
    core: () => ({ name: 'Older', isCapital: false, islandId: 7, underConstruction: 2, upgradeEnd: 50, upgradeStart: 40 }),
    production: () => ({ wood: 1, bonus: { wood: { god: 5 } }, observedAt: 900 }),
    culture: () => ({ given: 3, max: 9, observedAt: 800 }) } };
  await null;
  withOwnTowns(tnt);
  const t = town(8);
  assert.deepEqual([t.name, t.cityIslandCoords, t.producedTradegood, t.isCapital, t.islandId, t.constructionEnd, t.constructionStart],
    ['New', '[3:4]', 2, false, 7, 50000, 40000]);
  assert.deepEqual([t.productionBonus, t.culturalTreaties], [{ wood: { god: 5 }, seenAt: 900 }, { given: 3, max: 9, seenAt: 800 }]);
});
