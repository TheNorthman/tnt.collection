import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePremiumCitizens, parsePremiumWine } from '../../src/ikariam/premiumView.js';
const cit = `<div id="populationOverview" class="contentBox01h"><table class="overview table01"><tr><th>Town</th></tr>
<tr class="normal"><td class="city"><a href="?view=city&cityId=13196">København</a></td><td class="citizens text">4800 / 4800</td><td class="citizens text">0</td><td class="citizens text">0.00/h</td><td class="green bold satisfaction_good">29</td><td class="citizens text">2764</td><td class="worker1 text">893 / 893</td><td class="worker2 text">902 / 902</td><td class="scientists text">240 / 241</td><td class="priests text">0 / 0</td></tr>
<tr class="alt"><td class="city"><a href="?view=city&cityId=13201">Svendborg</a></td><td class="citizens text">4370 / 4370</td><td class="citizens text">0</td><td class="citizens text">0.00/h</td><td class="green bold satisfaction_good">79</td><td class="citizens text">1591</td><td class="worker1 text">790 / 790</td><td class="worker2 text">859 / 859</td><td class="scientists text">256 / 256</td><td class="priests text">874 / 943</td></tr>
<tr class="total"><td>Total</td><td>1</td></tr></table></div>`;
test('citizens tab: one record per town, total row skipped', () => {
  const r = parsePremiumCitizens(cit);
  assert.deepEqual(Object.keys(r), ['13196', '13201']);
  assert.equal(r['13201'].satisfaction, 79);
  assert.deepEqual(r['13201'].priests, { n: 874, max: 943 });
  assert.equal(r['13196'].maxPopulation, 4800);
  assert.equal(r['13196'].citizens, 2764);
});
test('other markup gives null', () => assert.equal(parsePremiumCitizens('<div>x</div>'), null));
test('resources tab: wine consumption per town, only for the Wine type', () => {
  const mk = (v) => `<div id="resourceOverview"><select><option value="resource">B</option><option value="${v}" selected="selected">W</option></select><td id="js_city13196_consumption">236/h</td><td id="js_city13197_consumption">1,254/h</td><td id="js_city13198_consumption">-</td></div>`;
  assert.deepEqual(parsePremiumWine(mk('1')), { type: 'wine', towns: { 13196: { consumption: 236 }, 13197: { consumption: 1254 } } });
  assert.equal(parsePremiumWine(mk('2')), null);
});
