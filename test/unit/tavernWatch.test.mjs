import test from 'node:test';
import assert from 'node:assert/strict';
import { createTavernWatch } from '../../src/ikariam/tavernWatch.js';

const LEVELS = [0, 50, 100, 220], SAT = [0, 500, 900, 2000];
const html = `<select id="wineAmount">${LEVELS.map((n, i) => `<option value="${i}">${n ? `${n} Wine per hour` : 'No wine'}</option>`).join('')}</select>`;
const drawn = [['changeView', ['tavern', html, []]], ['updateTemplateData', { citySatisfaction: { class: 'happy' }, load_js: { params: { satPerWine: SAT } } }]];
const feedback = (type) => ['provideFeedback', [{ type, text: 'x' }]];
const cheers = { closest: () => ({ value: 'Cheers!', textContent: '' }) };
const rig = (serving = 0) => {
  const r = { els: {}, city: 1, stored: [], time: 1000 };
  r.show = (level, bonus = SAT[level]) => { r.els = { wineAmount: { selectedOptions: [{ value: String(level), textContent: LEVELS[level] ? `${LEVELS[level]} Wine per hour` : 'No wine' }] }, bonus: { textContent: String(bonus), className: '', querySelectorAll: () => [], parentElement: null } }; };
  r.pick = (level) => { r.els.wineAmount.selectedOptions = [{ value: String(level), textContent: LEVELS[level] ? `${LEVELS[level]} Wine per hour` : 'No wine' }]; };
  r.watch = createTavernWatch({ doc: { getElementById: (id) => r.els[id] || null }, currentCity: () => r.city, known: () => serving, store: (id, v, o) => { r.stored.push([id, v.perHour, v.bonus, o.source]); }, now: () => r.time, later: (fn, ms) => { if (ms === 0) r.next = fn; } });
  return r;
};

test('an opened window is read at its change, once, and never while the player moves the slider', () => {
  const r = rig(100);
  r.watch.reply(drawn); r.show(0); r.watch.check();
  assert.deepEqual(r.stored, []);                               // "No wine" before the game's script ran
  r.pick(2); r.watch.check(); r.watch.check();
  assert.deepEqual(r.stored, [[1, 100, 900, 'tavern']]);
  r.watch.input(); r.pick(3); r.watch.check();
  assert.equal(r.stored.length, 1);                             // a preview
});

test('Cheers! is stored when the game confirms it, also "No wine"', () => {
  for (const level of [3, 0]) {
    const r = rig(100);
    r.watch.reply(drawn); r.show(2); r.watch.check(); r.watch.input(); r.pick(level);
    r.watch.click(cheers);
    r.watch.reply([['updateGlobalData', {}]]);                   // some other reply in between
    assert.equal(r.stored.length, 1);
    r.watch.reply([...drawn, feedback(10)]);
    assert.deepEqual(r.stored.at(-1), [1, LEVELS[level], SAT[level], 'order']);
  }
});

test('a refused order, another town or a late answer stores nothing', () => {
  for (const change of [(r) => r.watch.reply([...drawn, feedback(11)]), (r) => { r.city = 2; r.watch.reply([...drawn, feedback(10)]); }, (r) => { r.time += 30000; r.watch.reply([...drawn, feedback(10)]); }]) {
    const r = rig(100);
    r.watch.reply(drawn); r.show(2); r.watch.check(); r.watch.input(); r.pick(3); r.watch.click(cheers);
    change(r);
    assert.equal(r.stored.length, 1);
  }
});

test('after a town switch the old window is not stored for the new town', () => {
  const r = rig(100);
  r.watch.reply(drawn); r.show(2); r.watch.check();
  r.city = 2; r.pick(3); r.watch.check();
  assert.equal(r.stored.length, 1);
});

test('a Cheers! reply that only brings the smiley: the order counts and the window is read again', () => {
  const r = rig(100), small = [['updateTemplateData', { citySatisfaction: { class: 'happy' } }], feedback(10)];
  r.watch.reply(drawn); r.show(2); r.watch.check(); r.watch.input(); r.pick(3); r.watch.click(cheers);
  r.watch.reply(small);
  assert.deepEqual(r.stored.at(-1).slice(0, 3), [1, 220, 2000]);
  r.watch.input(); r.watch.click(cheers); r.watch.reply(small);      // the list showed the new choice only after the reply
  r.pick(1); r.els.bonus.textContent = '500'; r.watch.check();
  assert.deepEqual(r.stored.at(-1), [1, 50, 500, 'tavern']);
});

test('a Tavern opened by a page load has no level table: the wine bonus comes from the window, also after Cheers!', () => {
  const r = rig(100);
  r.show(2); r.watch.check(); r.watch.input(); r.show(3); r.watch.input(); r.watch.click(cheers);
  r.watch.reply([['updateTemplateData', { citySatisfaction: { class: 'happy' } }], feedback(10)]);
  r.next();
  assert.deepEqual(r.stored.at(-1).slice(0, 3), [1, 220, 2000]);
});
