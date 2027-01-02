import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrainingWatch } from '../../src/ikariam/trainingWatch.js';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';

const batch = (left) => `<div class="unitConstructionBlock"><div class="running"></div><div id="unitBuildCountDown">${left}</div><div class="army_wrapper"><div class="army army_small normal s302"></div><div class="unitcounttextlabel">45</div></div></div>`;
const box = (html) => ({ outerHTML: `<div id="unitConstructionList">${html}</div>` });
const rig = () => {
  const r = { els: {}, figures: [], city: 1, time: 1000, stored: [], seen: 0 };
  r.open = (list, count) => { r.els = { barracks: {}, ...(list === null ? {} : { unitConstructionList: box(list) }) }; r.figures = count === null ? [] : [{ id: 'js_barracksUnitUnitsAvailable1', textContent: String(count) }]; };
  const doc = { getElementById: (id) => (id === 'js_barracksBuyTextfield1' ? { getAttribute: () => '302' } : r.els[id] || null), querySelector: () => r.figures[0] || null, querySelectorAll: () => r.figures };
  r.watch = createTrainingWatch({ doc, currentCity: () => r.city, now: () => r.time, seen: () => r.seen++, store: { training: (id, kind, b) => r.stored.push(['queue', id, kind, b.map(x => x.units.s302)]), units: (id, kind, c) => r.stored.push(['units', id, kind, c.s302]) } });
  return r;
};

test('the window is read at its change, once, and the ticking countdown changes nothing', () => {
  const r = rig(); r.open(batch('29m 46s'), 12); r.watch.check();
  assert.deepEqual(r.stored, [['queue', 1, 'army', [45]], ['units', 1, 'army', 12]]);
  r.time += 1000; r.els.unitConstructionList = box(batch('29m 45s')); r.watch.check();
  assert.deepEqual([r.stored.length, r.seen], [2, 1]);
});

test('the progress bar filled a moment later is read again', () => {
  const r = rig(), withBar = (pct) => batch('10m').replace('<div class="army_wrapper">', `<div class="bar" id="unitBuildProgress" style="width: ${pct}%;"></div><div class="army_wrapper">`);
  r.open(withBar(0), 1); r.watch.check(); r.els.unitConstructionList = box(withBar(50)); r.watch.check();
  assert.equal(r.stored.filter(x => x[0] === 'queue').length, 2);
});

test('a half drawn window never empties the queue; an empty one does once its figures are there', () => {
  const r = rig();
  r.open(batch(''), null); r.watch.check(); r.open(null, null); r.watch.check(); assert.deepEqual(r.stored, []);
  r.open(null, 3); r.watch.check(); assert.deepEqual(r.stored, [['queue', 1, 'army', []], ['units', 1, 'army', 3]]);
});

test('a window left from another town is ignored', () => {
  const r = rig(); r.open(batch('5m'), 1); r.watch.check(); r.city = 2; r.els.unitConstructionList = box(''); r.watch.check();
  assert.equal(r.stored.length, 2);
});

test('store: queues and counts per town and kind, old queues taken over once', () => {
  const saved = {}, facts = createFacts({ ns: { get: (k, d) => saved[k] ?? d, set: (k, v) => { saved[k] = v; } } }), w = createTownFacts({ facts });
  w.units(1, 'fleet', { s211: 4 }, { source: 'window', at: 9 });
  w.training(1, 'army', [], { source: 'window', at: 9 });
  w.seedTraining({ 1: { army: { batches: [{ units: {}, endAt: 5 }], seenAt: 3 }, fleet: { batches: [], seenAt: 3 } } });
  assert.deepEqual([facts.get(1, 'units.fleet').value, facts.get(1, 'training.army').value, facts.get(1, 'training.fleet').at], [{ s211: 4 }, [], 3]);
});
