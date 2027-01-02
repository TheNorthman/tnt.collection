import test from 'node:test';
import assert from 'node:assert/strict';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';
import { createMuseumWatch } from '../../src/ikariam/museumWatch.js';
import { happinessOf } from '../../src/shared/happiness.js';

const setup = () => {
  const saved = {};
  const facts = createFacts({ ns: { get: (k, d) => saved[k] ?? d, set: (k, v) => { saved[k] = v; } } });
  const townFacts = createTownFacts({ facts });
  const happy = (id) => happinessOf({ satisfaction: facts.get(id, 'happiness.satisfaction'), mood: facts.get(id, 'happiness.mood'), bonus: facts.get(id, 'wine.bonus'), culture: facts.get(id, 'culture.bonus') });
  return { facts, townFacts, happy };
};

test('goods moved in the Museum move the happiness at once (Ronny, 2027-01-02: 20 with 13 treaties, then less wine and 15 treaties)', () => {
  const { townFacts, happy } = setup();
  townFacts.townHall('1', { satisfaction: 20, mood: 'neutral', bonus: { wine: 2419, treaties: 650 } }, 1000);
  townFacts.wine('1', { bonus: 2328 }, { source: 'tavern', at: 2000 });
  assert.equal(happy('1').satisfaction, -71);
  townFacts.moods([{ id: '1', treaties: 15 }], () => null, 3000);
  assert.equal(happy('1').satisfaction, 29);
  assert.equal(happy('1').estimated, true);
  townFacts.townHall('1', { satisfaction: 29, mood: 'neutral', bonus: { wine: 2328, treaties: 750 } }, 4000);
  assert.deepEqual([happy('1').satisfaction, happy('1').estimated], [29, false]);
});

test('a distribution saved before this version is taken from the town record', () => {
  const { facts, townFacts, happy } = setup();
  facts.put('1', { 'happiness.satisfaction': 20 }, { source: 'townHall', at: 1000, meta: { wineBonus: 2419, treatyBonus: 650 } });
  townFacts.seed({ 1: { culturalTreaties: { given: 15, seenAt: 3000 }, townHall: {} } });
  assert.equal(happy('1').satisfaction, 120);
});

test('a saved distribution counts only once the game confirms it', () => {
  const got = [];
  const w = createMuseumWatch({ doc: { addEventListener() {} }, isOwn: () => true, seen: (t) => got.push(t), now: () => 0 });
  const form = { elements: [{ name: 'goodscity_7', value: '15' }, { name: 'action', value: 'culturalPossessions' }] };
  w.submit(form);
  w.reply([['provideFeedback', [{ type: 11, text: 'no' }]]]);
  w.submit(form);
  w.reply([['provideFeedback', [{ type: 10, text: 'Your order was carried out.' }]]]);
  assert.deepEqual(got, [[{ id: '7', treaties: 15 }]]);
});
