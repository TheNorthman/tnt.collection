import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { createViewFactsWatch } = await import('../../src/ikariam/viewFactsWatch.js');
const { createFacts } = await import('../../src/ikariam/facts.js');
const { createTownFacts } = await import('../../src/ikariam/townFacts.js');
const { createGetters } = await import('../../src/ikariam/get.js');

const rig = () => {
  const saved = {}, facts = createFacts({ ns: { get: (k, d) => saved[k] ?? d, set: (k, v) => { saved[k] = v; } } }), w = createTownFacts({ facts });
  const input = { value: '40' };
  const doc = { body: { innerText: '' }, getElementById: () => null, querySelector: (s) => (s.startsWith('input') ? input : null), querySelectorAll: () => [] };
  const seen = [];
  const watch = createViewFactsWatch({ doc, currentCity: () => 7, later: () => 0, cancel: () => {}, seen: (what) => seen.push(what),
    store: { building: w.building, priests: (id, n, o) => w.workers(id, { priests: n }, o), upkeep: w.upkeep, research: w.researchFlags } });
  return { facts, w, doc, input, watch, seen, api: createGetters({ snapshot: () => ({ cityId: 7 }) }, {}, facts).get };
};

test('temple: figures follow the page, priests only as the view opened', () => {
  const r = rig(); r.watch.open('temple');
  r.doc.body.innerText = 'Conversion rate of your population: 80 %'; r.watch.check();
  r.input.value = '99'; r.doc.body.innerText = 'Conversion rate of your population: 81 %'; r.watch.check();
  assert.equal(r.facts.get(7, 'workers.priests').value, 40);
  assert.equal(r.api.city.viewFigures(7).temple.conversion, 81);
});

test('finances page and research reply reach the getters', () => {
  const r = rig(); r.watch.open('finances');
  r.doc.getElementById = () => ({ textContent: '- Research (28%) - Research (26%)' }); r.watch.check();
  r.w.research({ list: [{ id: 2010, state: 'done' }], points: 5, perHour: 2, scientists: 3, areas: [{ type: 'economy', next: 'x', cost: 9, end: 10 }] }, { source: 'advisor', at: 4 });
  assert.equal(r.api.player.upkeepDiscount().fleet, 26);
  const res = r.api.player.research();
  assert.deepEqual([res.done['2010'], res.points, res.areas.economy.endsAt], [true, 5, 10000]);
});

test('temple: Confirm stores the typed priests when the game accepts, not when it refuses', () => {
  const r = rig(); r.watch.open('temple'); r.watch.check();
  const button = { type: 'submit', closest: () => button };
  const answer = (type) => [['provideFeedback', [{ type, text: 'x' }]]];
  r.input.value = '650'; r.watch.click(button); r.watch.reply(answer(11));
  assert.equal(r.facts.get(7, 'workers.priests').value, 40);
  r.watch.click(button); r.watch.reply([['updateGlobalData', {}]]); r.watch.reply(answer(10));
  assert.equal(r.facts.get(7, 'workers.priests').value, 650);
});
