import test from 'node:test';
import assert from 'node:assert/strict';
import { parseQueueBox, stillWaiting } from '../../src/ikariam/queueView.js';
import { createQueueWatch } from '../../src/ikariam/queueWatch.js';
import { createFacts } from '../../src/ikariam/facts.js';
import { createTownFacts } from '../../src/ikariam/townFacts.js';

// the proven markup (game-mechanics.md), with other words where the game shows text in the player's language
const entry = (n, type, pos, level, city) => `<li><a class="buildingImg ${type}" href="?view=${type}&amp;cityId=${city}&amp;position=${pos}"></a><div class="amount bold">${n}. Stufe&nbsp;${level}</div><div class="time">9h 56m</div><a href="?action=CancelWaitingBuildingUpgrade&amp;cityId=${city}&amp;entry=${n - 1}&amp;position=${pos}">x</a><div class="tooltip"><ul><li class="wood">1,234</li></ul><a href="?position=99">y</a></div></li>`;
const box = (entries, city = 5) => `<ul id="constructionList"><h4>Im Bau:</h4><div class="currentUnit"><a class="buildingImg academy" href="?view=academy&amp;cityId=${city}&amp;position=5"></a><div class="amount"><span class="textLabel">Akademie (Stufe&nbsp;26)</span></div></div>${entries.length ? `<h4>Wartend:</h4>${entries.map(([type, pos, level], i) => entry(i + 2, type, pos, level, city)).join('')}` : ''}</ul>`;

test('the list names its town and the waiting upgrades, in any language, without the running one', () => {
  assert.deepEqual(parseQueueBox(box([['temple', 10, 30], ['tavern', 4, 39]])), { cityId: 5, count: 2, items: [{ position: 10, level: 30 }, { position: 4, level: 39 }] });
  assert.deepEqual(parseQueueBox(box([])), { cityId: 5, count: 0, items: [] });
  assert.equal(parseQueueBox('<ul id="constructionList"></ul>'), null);
});

test('an entry goes when its level is reached or being built, when the building asks for a lower level, or when nothing is built', () => {
  const items = [{ position: 3, level: 35 }, { position: 3, level: 36 }, { position: 8, level: 12 }], at = (level, uc) => [{ slot: 3, level, underConstruction: uc }, { slot: 1, level: 2, underConstruction: !uc }];
  assert.equal(stillWaiting(items, at(34, false)), items);
  assert.deepEqual(stillWaiting(items, at(34, true)).map(i => i.level), [36, 12]);
  assert.deepEqual(stillWaiting(items, at(36, false)).map(i => i.level), [12]);
  assert.equal(stillWaiting(items, null, { 3: 37 }), items);                              // "Needed for level 37": 36 still waits
  assert.deepEqual(stillWaiting(items, null, { 3: 35, 8: 13 }).map(i => i.level), [12]);
  assert.deepEqual(stillWaiting(items, [{ slot: 3, level: 1, underConstruction: false }]), []);
});

const rig = () => {
  const r = { html: null, own: [5, 6], time: 1000, saves: 0 }, store = {};
  const facts = createFacts({ ns: { get: (k, d) => store[k] ?? d, set: (k, v) => { store[k] = v; r.saves++; } }, now: () => r.time });
  const w = createTownFacts({ facts });
  r.watch = createQueueWatch({ doc: { getElementById: () => (r.html ? { outerHTML: r.html } : null) }, isOwn: (id) => r.own.includes(id), stored: (id) => facts.get(id, 'build.queue'), store: w.queue, town: () => r.town ?? null, now: () => r.time });
  r.levels = (id) => facts.get(id, 'build.queue')?.value.items.map(i => i.level) ?? null;
  return Object.assign(r, { facts, w });
};

test('the list is stored when it changes, for the town it names, once the towns are known', () => {
  const r = rig(); r.own = []; r.html = box([['temple', 10, 30]], 6);
  r.watch.check(); assert.equal(r.levels(6), null);
  r.own = [5, 6]; r.town = { cityId: 5, buildings: [], buildingsAt: 0 };
  r.watch.seen(); assert.deepEqual([r.levels(6), r.levels(5)], [[30], null]);
  r.watch.check(); r.watch.check(); assert.equal(r.saves, 1);
  r.html = box([], 6); r.watch.check(); assert.deepEqual(r.levels(6), []);
});

test('Svendborg (seen 2026-12-30): "Needed for level 33" ends the arrow to 32; the open list decides over everything else', () => {
  const r = rig(); r.html = box([['shipyard', 2, 33]]); r.watch.check();
  r.town = { cityId: 5, buildings: [{ slot: 2, level: 32, underConstruction: false }, { slot: 1, level: 9, underConstruction: true }], buildingsAt: 900, costs: { 2: { level: 33, seenAt: 900 } } };
  r.time = 2000; r.watch.seen(); assert.deepEqual(r.levels(5), [33]);        // list open
  r.html = null; r.watch.seen(); assert.deepEqual(r.levels(5), [33]);        // seen before the queue was: says nothing
  r.town.costs[2].seenAt = 2000; r.watch.seen(); assert.deepEqual(r.levels(5), []);
});

test('a queue kept by an earlier version is taken over once, also for a town already in the store', () => {
  const r = rig(); r.w.wine(5, { perHour: 100 }, { source: 'order', at: 1 });
  r.w.seed({ 5: { wineSpending: 7, buildQueue: { count: 1, items: [{ position: 1, level: 8 }], seenAt: 50 } }, 6: { wineSpending: 9 } });
  assert.deepEqual([r.levels(5), r.facts.get(5, 'wine.perHour').value, r.facts.get(6, 'wine.perHour').value], [[8], 100, 9]);
});
