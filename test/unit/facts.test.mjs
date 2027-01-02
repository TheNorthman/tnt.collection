import test from 'node:test';
import assert from 'node:assert/strict';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';
import { happinessOf } from '../../src/shared/happiness.js';
import { withFacts } from '../../src/shared/withFacts.js';

const rig = (saved = {}) => {
  const box = { town: saved }, events = [];
  const ns = { get: (k, d) => (k in box ? JSON.parse(JSON.stringify(box[k])) : d), set: (k, v) => { box[k] = JSON.parse(JSON.stringify(v)); return true; } };
  const facts = createFacts({ ns, emit: (n, p) => events.push(p) });
  facts.load();
  const happy = (id) => happinessOf({ satisfaction: facts.get(id, 'happiness.satisfaction'), mood: facts.get(id, 'happiness.mood'), bonus: facts.get(id, 'wine.bonus'), growth: facts.get(id, 'growth.perHour') });
  return { box, ns, events, facts, w: createTownFacts({ facts }), happy };
};

test('the newest sighting wins, unknown values are skipped, only real changes are announced', () => {
  const { facts, events } = rig();
  facts.put(5, { a: 1, b: null, c: NaN }, { source: 'x', at: 100 });
  assert.deepEqual(facts.get(5, 'a'), { value: 1, at: 100, source: 'x' });
  assert.equal(facts.get(5, 'b'), null); assert.equal(facts.get(5, 'c'), null);
  facts.put(5, { a: 9 }, { source: 'old', at: 50 });
  assert.equal(facts.get(5, 'a').value, 1);
  facts.put(5, { a: 1 }, { source: 'y', at: 200 });
  assert.equal(facts.get(5, 'a').at, 200);
  assert.deepEqual(events, [{ cityId: 5, fields: ['a'] }]);
  assert.deepEqual(facts.put('undefined', { a: 1 }), []);
});

test('values survive a reload, and a newer sighting saved by another tab is not overwritten', () => {
  const r = rig();
  r.facts.put(1, { a: 1 }, { at: 100 });
  const other = createFacts({ ns: r.ns }); other.load();
  assert.equal(other.get(1, 'a').value, 1);
  other.put(1, { a: 2 }, { at: 300 });
  r.facts.put(1, { b: 7 }, { at: 200 });
  assert.equal(r.box.town[1].a.value, 2);
  assert.equal(r.box.town[1].b.value, 7);
});

test('wine: an unchanged header does not overrule the Tavern, a changed one does', () => {
  const { facts, w } = rig(), now = () => facts.get(1, 'wine.perHour').value;
  w.header(1, 220, 1); assert.equal(now(), 220);
  w.wine(1, { perHour: 100, bonus: 900 }, { source: 'order', at: 2 });
  w.header(1, 220, 3); assert.equal(now(), 100);          // the header lags
  w.header(1, 100, 4); assert.equal(facts.get(1, 'wine.perHour').at, 4);
  w.header(1, 50, 5); assert.equal(now(), 50);
});

test('happiness: exact when read, moves with the wine bonus afterwards, exact again at the next visit (739 - 660 = 79 seen in the game)', () => {
  const { w, happy } = rig(), min = 60000;
  w.townHall(1, { satisfaction: 739, mood: 'euphoric', growth: 14.7, bonus: { wine: 2898 } }, min);
  assert.deepEqual([happy(1).satisfaction, happy(1).mood, happy(1).estimated, happy(1).growth], [739, 'euphoric', false, 14.7]);
  w.wine(1, { perHour: 200, bonus: 2238 }, { source: 'order', at: 2 * min });
  assert.deepEqual([happy(1).satisfaction, happy(1).mood, happy(1).estimated, happy(1).observedAt], [79, 'happy', true, 2 * min]);
  w.townHall(1, { satisfaction: 80, mood: 'happy', bonus: { wine: 2238 } }, 3 * min);
  assert.deepEqual([happy(1).satisfaction, happy(1).estimated], [80, false]);
});

test('happiness: a newer smiley of the game wins over the word worked out; the premium tab counts as an exact figure', () => {
  const { w, happy } = rig(), min = 60000;
  w.townHall(1, { satisfaction: 40, mood: 'neutral', bonus: { wine: 100 } }, min);
  w.moods([{ town: 'A', mood: 'happy' }], () => 1, 2 * min);
  assert.equal(happy(1).mood, 'happy');
  w.wine(1, { bonus: 200 }, { source: 'order', at: 3 * min });
  w.premiumCitizens({ 1: { satisfaction: 150, growth: 3 }, 9: { satisfaction: 1 } }, (id) => id === '1', 4 * min);
  assert.deepEqual([happy(1).satisfaction, happy(1).estimated, happy(1).growth, happy(9)], [150, false, 3, null]);
});

test('first start: the figures earlier versions kept in the record are taken over once', () => {
  const { facts, w, happy } = rig();
  const c = { wineSpending: 100, wineHeaderAtTavern: 220, lastUpdate: 50000, wineBonusNow: 900, wineBonusAt: 40000, moodSeen: { mood: 'happy', seenAt: 41000 }, townHall: { satisfaction: 60, mood: 'neutral', seenAt: 30000, estimated: true, bonus: { wine: 900 } } };
  w.seed({ 1: c, 2: {} });
  assert.deepEqual([happy(1).satisfaction, happy(1).mood, happy(1).estimated], [60, 'happy', true]);
  w.header(1, 220, 60000); assert.equal(facts.get(1, 'wine.perHour').value, 100);
  w.seed({ 1: { ...c, wineSpending: 1 } }); assert.equal(facts.get(1, 'wine.perHour').value, 100);
  assert.equal(happy(2), null);
});

test('the town record gets the figures; what is unknown stays as it was', () => {
  const city = { wineSpending: 5, townHall: { housing: 10, satisfaction: 1, bonus: { wine: 1, base: 196 } } };
  withFacts(city, { perHour: 100, bonus: 900 }, { satisfaction: 79, mood: 'happy', estimated: true, growth: 1.5 });
  assert.deepEqual(city, { wineSpending: 100, growthNow: 1.5, townHall: { housing: 10, satisfaction: 79, mood: 'happy', estimated: true, bonus: { wine: 900, base: 196 } } });
  assert.deepEqual(withFacts({ wineSpending: 5 }, null, null), { wineSpending: 5 });
});

test('the Town Hall figures are kept as one group: a later sighting with less keeps the rest, and old records are taken over', () => {
  const { facts, w } = rig();
  w.townHall(5, { housing: 900, netGold: 40, corruption: null, bonus: { wine: 5, museum: 2 } }, 100);
  w.townHall(5, { netGold: 41, bonus: { wine: 6 }, partial: true }, 200);
  assert.deepEqual(facts.get(5, 'townHall.figures').value, { housing: 900, netGold: 41, bonus: { wine: 6, museum: 2 } });
  w.seed({ 6: { townHall: { housing: 700, bonus: {}, seenAt: 50, estimated: false } }, 7: { townHall: { satisfaction: 10, seenAt: 50 } } });
  assert.deepEqual([facts.get(6, 'townHall.figures').value, facts.get(6, 'townHall.figures').at], [{ housing: 700, bonus: {} }, 50]);
  assert.equal(facts.get(7, 'townHall.figures'), null);
});

test('upgrade costs are kept per building slot and taken over from old records', () => {
  const { facts, w } = rig();
  w.upgradeCost(5, 3, { level: 4 }, 100);
  w.upgradeCost(5, 7, { level: 9 }, 200);
  assert.deepEqual(facts.get(5, 'build.costs').value, { 3: { level: 4 }, 7: { level: 9 } });
  w.seed({ 6: { buildingCosts: { 1: { level: 2, seenAt: 50 } } } });
  assert.deepEqual([facts.get(6, 'build.costs').value, facts.get(6, 'build.costs').at], [{ 1: { level: 2, seenAt: 50 } }, 50]);
});

test('museum treaties are kept per town with the museum places, and the empire total', () => {
  const { facts, w } = rig();
  w.moods([{ id: 5, treaties: 3, max: 9 }], () => null, 100, 40);
  w.moods([{ id: 5, treaties: 4 }], () => null, 200);
  assert.deepEqual([facts.get(5, 'culture.treaties').value, facts.get('player', 'culture.total').value], [{ given: 4, max: 9 }, 40]);
  w.seed({ 6: { culturalTreaties: { given: 2, max: 8, seenAt: 50 } } });
  w.seedCulture({ totalTreaties: 1, seenAt: 10 });
  assert.deepEqual([facts.get(6, 'culture.treaties').value, facts.get('player', 'culture.total').value], [{ given: 2, max: 8 }, 40]);
});
