import test from 'node:test';
import assert from 'node:assert/strict';
import { createAcademyWatch } from '../../src/ikariam/academyWatch.js';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';
import { withFacts } from '../../src/shared/withFacts.js';

const drawn = [['changeView', ['academy', '<div>', []]], ['updateTemplateData', { js_AcademySlider: {} }]];
const saved = (type) => [['updateTemplateData', { js_AcademySlider: {} }], ['provideFeedback', [{ location: 5, text: '', type }]]];   // recorded reply of Confirm: no changeView
const confirm = { closest: () => ({ id: 'inputWorkersSubmit', value: 'Bestätigen' }) };
const rig = (known = 0) => {
  const r = { els: {}, city: 1, stored: [], time: 1000, slider: null };
  r.show = (n, max = 60) => { r.els = { academy: {}, inputScientists: { value: String(n) }, valueWorkers: { textContent: String(n) } }; r.slider = { actualValue: n, maxValue: max }; };
  r.move = (n) => { r.els.inputScientists.value = String(n); r.els.valueWorkers.textContent = String(n); };
  r.watch = createAcademyWatch({ doc: { getElementById: (id) => r.els[id] || null }, currentCity: () => r.city, known: () => known, slider: () => r.slider, store: (id, v, o) => r.stored.push([id, v.count, v.max ?? null, o.source]), now: () => r.time, later() {} });
  return r;
};

test('an Academy of the page load is read at its change, once, and never while the player moves the slider', () => {
  const r = rig(40);
  r.show(0); r.slider = null; r.watch.check(); assert.deepEqual(r.stored, []);      // before the game's script ran
  r.move(41); r.slider = { actualValue: 41, maxValue: 60 }; r.watch.check(); r.watch.check();
  assert.deepEqual(r.stored, [[1, 41, 60, 'academy']]);
  r.watch.input(); r.move(55); r.watch.check(); assert.equal(r.stored.length, 1);
  const z = rig(40); z.show(0); z.watch.check(); assert.deepEqual(z.stored, [[1, 0, 60, 'academy']]);   // a real 0
});

test('the Town Hall has a field of the same name: it is not the Academy', () => {
  const r = rig(); r.show(30); delete r.els.academy; r.watch.check(); assert.deepEqual(r.stored, []);
});

test('an Academy opened by a reply is not read from the window (the slider came with the reply), before or after it is on the page', () => {
  for (const first of [true, false]) {
    const r = rig();
    if (first) r.show(30);
    r.watch.reply(drawn); if (!first) r.show(30);
    r.watch.check(); r.move(50); r.watch.check();
    assert.deepEqual(r.stored, []);
  }
});

test('Confirm is stored when the game confirms it; a refused order, another town or a late answer stores nothing', () => {
  const go = (between, type = 10) => { const r = rig(); r.watch.reply(drawn); r.show(30); r.watch.check(); r.move(52); r.watch.click(confirm); r.move(12); between?.(r); r.watch.reply([['updateGlobalData', {}]]); r.watch.reply(saved(type)); return r.stored; };
  assert.deepEqual(go(), [[1, 52, null, 'order']]);                                  // not the 12 the slider was moved to since
  assert.deepEqual(go(null, 11), []); assert.deepEqual(go(r => { r.city = 2; }), []); assert.deepEqual(go(r => { r.time += 30000; }), []);
});

test('store: Town Hall, premium list and orders all count, the newest wins; places seen at another Academy level are not shown', () => {
  let level = 10; const box = {};
  const facts = createFacts({ ns: { get: (k, d) => box[k] ?? d, set: (k, v) => { box[k] = v; } } }), w = createTownFacts({ facts, academyLevel: () => level });
  const get = () => { const n = facts.get(1, 'scientists.count'), m = facts.get(1, 'scientists.max'); return { count: n.value, max: m.value, maxLevel: m.meta?.level ?? null, observedAt: n.at }; };
  w.seed({ 1: { townHall: { scientists: 5, seenAt: 10 }, academy: { scientists: 4, maxScientists: 50, seenAt: 5 } } });
  assert.deepEqual(get(), { count: 5, max: 50, maxLevel: null, observedAt: 10 });
  w.premiumCitizens({ 1: { scientists: { n: 7, max: 60 } }, 2: { scientists: null } }, () => true, 20);
  w.scientists(1, { count: 60 }, { source: 'order', at: 30 }); w.townHall(1, { scientists: 1 }, 25);
  assert.deepEqual(get(), { count: 60, max: 60, maxLevel: 10, observedAt: 30 });
  const town = (lv) => withFacts({ buildings: { academy: [{ level: lv }] }, townHall: { research: 3 } }, null, null, null, get());
  assert.deepEqual(town(10), { buildings: { academy: [{ level: 10 }] }, townHall: { research: 3, scientists: 60 }, academy: { scientists: 60, maxScientists: 60, seenAt: 30 } });
  assert.equal(town(11).academy.maxScientists, 79);   // seen at another level: the level's own figure
});

test('places never seen come from the Academy level; a figure of the game wins', () => {
  const town = (level, sci) => withFacts({ buildings: { academy: level ? [{ level }] : [] } }, null, null, null, sci).academy?.maxScientists;
  assert.equal(town(24, null), 241);
  assert.equal(town(30, { count: 334, max: null, maxLevel: null, observedAt: 1 }), 335);
  assert.equal(town(30, { count: 334, max: 334, maxLevel: 30, observedAt: 1 }), 334);
  assert.equal(town(0, null), undefined);
});
