import test from 'node:test';
import assert from 'node:assert/strict';
import { createTownNewsWatch } from '../../src/ikariam/townNewsWatch.js';

const row = '<table><tr><td class="city"></td><td><a href="?view=city&cityId=7">A</a></td><td class="date"> 25.12.2026 15:34 </td><td class="subject">Unit production has been completed in the following building: <div class="armyListItem army_small normal s308"><div class="amount">20</div></div></td></tr></table>';

test('the news is read once per change, and only the kinds with rows are saved', () => {
  let root = null; const stored = []; let seen = 0, clock = '';
  const doc = { body: { textContent: "" }, getElementById: (id) => (id === 'tradeAdvisor' ? root : { textContent: clock }) };
  const watch = createTownNewsWatch({ doc, store: (l) => stored.push(l), seen: () => seen++, now: () => Date.UTC(2026, 11, 25, 15, 0, 0) });
  watch.check(); root = { innerHTML: '<table></table>' }; watch.check(); assert.equal(seen, 0);
  root = { innerHTML: row }; watch.check(); watch.check(); assert.equal(seen, 1);
  assert.deepEqual(Object.keys(stored[0]), ['production', 'serverOffsetMs']);
  clock = '25.12.2026 16:00:00'; watch.check(); assert.equal(stored[1].serverOffsetMs, 3600000);
  root = { innerHTML: row }; watch.check(); assert.equal(seen, 3);   // opened again
});
