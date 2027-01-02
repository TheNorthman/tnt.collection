import test from 'node:test';
import assert from 'node:assert/strict';
import { createShrineWatch } from '../../src/ikariam/shrineWatch.js';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';

const select = (value, text) => ({ value, selectedOptions: [{ textContent: text }] });
const li = (cityId, city, god) => ({ textContent: '', querySelector: (sel) => (sel.includes('citySelect') ? select(cityId, city) : select('2', god)) });

test('the worship list is saved when it differs; an empty tab never clears it', () => {
  let rows = [], stored = null, writes = 0;
  const doc = { querySelector: () => true, querySelectorAll: () => rows };
  const watch = createShrineWatch({ doc, stored: () => stored, store: (r) => { stored = r; writes++; } });
  watch.check(); assert.equal(writes, 0);
  rows = [li('7', 'A', 'Pan')]; watch.check(); watch.check(); assert.equal(writes, 1);
  rows = [li('7', 'A', 'Tyche')]; watch.check(); assert.deepEqual(stored, [{ cityId: 7, city: 'A', god: 'Tyche', since: '' }]);
});

test('store: a player figure is kept and announced without a town', () => {
  const saved = {}, events = [];
  const facts = createFacts({ ns: { get: (k, d) => saved[k] ?? d, set: (k, v) => { saved[k] = JSON.parse(JSON.stringify(v)); } }, emit: (n, p) => events.push(p) });
  const w = createTownFacts({ facts });
  w.seedShrine({ rows: [{ city: 'A', god: 'Pan' }], seenAt: 4 });
  facts.load();
  assert.equal(facts.get('player', 'shrine.worship').at, 4);
  assert.deepEqual([events[0].cityId, events[0].fields], [null, ['shrine.worship']]);
});
