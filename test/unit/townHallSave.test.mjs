import test from 'node:test';
import assert from 'node:assert/strict';
import { createTownHallWatch } from '../../src/ikariam/townHallWatch.js';
import { partialTownHall } from '../../src/ikariam/observer.js';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';
import { withFacts } from '../../src/shared/withFacts.js';

const form = (f) => ({ elements: { namedItem: (k) => (k in f ? { value: String(f[k]) } : null) } });
const reply = (type = 10) => [['updateTemplateData', { js_TownHallMaxInhabitants: '4,800' }], ['provideFeedback', [{ location: 5, text: '', type }]]];   // recorded: no changeView
const sent = { wood: 893, luxury: 1034, scientists: 255, priests: 0 };
const rig = () => {
  const r = { city: 1, time: 1000, stored: [], els: { townHall: {} } };
  r.watch = createTownHallWatch({ doc: { getElementById: (id) => r.els[id] || null }, currentCity: () => r.city, store: (id, v, o) => r.stored.push([id, v, o.source]), now: () => r.time });
  r.save = () => r.watch.click({ closest: () => ({ type: 'submit', form: form(sent) }) });
  return r;
};

test('Save is stored when the game confirms it; other replies wait, a refused or late one stores nothing', () => {
  const r = rig(); r.save(); r.watch.reply([['updateGlobalData', {}]]); r.watch.reply(reply());
  assert.deepEqual(r.stored, [[1, sent, 'order']]);
  for (const change of [null, (x) => { x.city = 2; }, (x) => { x.time += 30000; }]) { const x = rig(); x.save(); change?.(x); x.watch.reply(reply(change ? 10 : 11)); assert.deepEqual(x.stored, []); }
  const o = rig(); o.els = {}; o.save(); o.watch.reply(reply()); assert.deepEqual(o.stored, []);   // not the Town Hall
});

test('the reply of Save gives only what it holds, and the saved workers reach the town record', () => {
  assert.deepEqual(partialTownHall({ js_TownHallMaxInhabitants: '4,800', js_TownHallIncomeGoldValue: '7,086' }), { housing: 4800, netGold: 7086, bonus: {}, partial: true });
  const box = {}, facts = createFacts({ ns: { get: (k, d) => box[k] ?? d, set: (k, v) => { box[k] = v; } } }), w = createTownFacts({ facts });
  w.townHall(1, { scientists: 256, woodWorkers: 893, specialWorkers: 1034, priests: 0 }, 1);
  w.workers(1, sent, { source: 'order', at: 2 });
  assert.equal(facts.get(1, 'scientists.count').value, 255);
  const c = withFacts({ townHall: { research: 3 } }, null, null, null, null, { wood: 893, luxury: 1000, priests: 0 });
  assert.deepEqual(c.townHall, { research: 3, woodWorkers: 893, specialWorkers: 1000, priests: 0 });
});
