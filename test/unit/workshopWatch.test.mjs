import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkshopWatch } from '../../src/ikariam/workshopWatch.js';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { createGetters } = await import('../../src/ikariam/get.js');

const box = (unit, lvl) => ({ outerHTML: `<div class="highlightbox"><a href="?action=StartWorkshopUpgrade&unitId=${unit}&upgradeType=offensive">x</a><p>Damage +${lvl}</p></div>` });

test('levels are read per change, and a tab keeps what the other tab showed', () => {
  const saved = {}, facts = createFacts({ ns: { get: (k, d) => saved[k] ?? d, set: (k, v) => { saved[k] = v; } } }), w = createTownFacts({ facts });
  let boxes = [], seen = 0, time = 5;
  const links = () => boxes.map(b => ({ closest: () => b }));
  const doc = { querySelector: () => links()[0] || null, querySelectorAll: links };
  const watch = createWorkshopWatch({ doc, store: w.workshop, seen: () => seen++, now: () => time });
  w.seedWorkshop({ damage: { s315: 2 }, armor: {}, seenAt: 1 });
  boxes = [box(303, 5)]; watch.check(); watch.check(); assert.equal(seen, 1);
  time = 9; boxes = [box(210, 10)]; watch.check();
  const got = createGetters({ snapshot: () => ({}) }, {}, facts).get.player.workshop();
  assert.deepEqual([got.damage, got.observedAt, facts.get('player', 'workshop.damage.s303').at], [{ s315: 2, s303: 5, s210: 10 }, 9, 5]);
});
