import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { tnt } = await import('../../src/core/tnt.js');
const { town, towns } = await import('../../src/modules/resourceOverview/towns.js');

test('a town is its record with the API figures over it, the record answering only for what the API has not seen', async () => {
  let res = { wood: 7, wine: null, max: { wood: 90, wine: null } };
  tnt.data = { storage: {} };
  tnt.data.storage.city = { 5: { name: 'A', wood: 1, wine: 2, max: 50, capacity: { wood: 50, wine: 40 }, resourceProduction: 3 } };
  (tnt.ikariam ||= {}).get = { city: { resources: () => res, production: () => ({ wood: 4, tradegood: null }) } };
  const t = town(5);
  assert.deepEqual([t.name, t.wood, t.wine, t.max, t.capacity, t.resourceProduction], ['A', 7, 2, 90, { wood: 90, wine: 40 }, 4]);
  assert.equal(towns()[5], t);                       // unchanged: the same object
  assert.equal(tnt.data.storage.city[5].wood, 1);    // the record itself is left alone
  res = { ...res, wood: 8 };
  assert.equal(town(5).wood, 7);                     // the API is asked once per run
  tnt.data.storage.city[5].name = 'B';
  assert.equal(town(5).name, 'B');                   // the record is read every time
  await null;
  assert.equal(town(5).wood, 8);
  assert.equal(town(6), undefined);

  tnt.ikariam.get.city.wine = () => ({ perHour: 9, bonus: 4 });
  tnt.ikariam.get.city.happiness = () => ({ satisfaction: 12, estimated: false, mood: 'happy', growth: 2 });
  await null;
  const h = town(5);
  assert.deepEqual([h.wineSpending, h.townHall.satisfaction, h.townHall.mood, h.growthNow], [9, 12, 'happy', 2]);
  assert.equal(towns()[5], h);                       // still the same object: the figures did not change
  assert.equal(tnt.data.storage.city[5].townHall, undefined);
});
