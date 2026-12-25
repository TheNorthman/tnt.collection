import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFleetView } from '../../src/ikariam/fleetView.js';
import { incomingTo, shipsTotals, cargoTotals, toMovements } from '../../src/shared/incoming.js';

const pay = (...goods) => `<div class="payload"><span class="textLabel">Cargo :</span> ${goods.flatMap(([title, n]) => Array.from({ length: n }, () => `<img src="x.png" title="${title}" alt="" />`)).join('')}</div>`;
const ships = (t, f) => `<td class="transports headline">${t + f} <div class="tooltip"><table class="breakdown_table"><tr><td><span class="ship_transport icon40"></span></td> <td>${t}</td> </tr><tr><td><span class="ship_premium_transport icon40"></span></td> <td>0</td> </tr><tr><td><span class="ship_freighter icon40"></span></td> <td>${f}</td> </tr></table></div></td>`;
const html = `<script>getCountdown({ enddate: '1797700215', currentdate: '1797699983', el: "eta1" }); getCountdown({ enddate: '1797700357', currentdate: '1797699983', el: "eta2" });</script><div id="mainview"><table class="table01 center"><tr><th></th></tr>
<tr class="eventRow">${ships(98, 0)}<td><div class="mission_icon trade" title="Trade(Buy) (Return)"></div></td><td class="source"><a href="?view=island&cityId=11849">Chonburi</a> </td><td class="returning"> </td><td class="target"> <a href="?view=island&cityId=32133">Stinky Fam</a> <a href="?view=sendIKMessage&receiverId=1">(4x21FamilyFarm )</a> </td><td class="eta"><span id="eta1">3m 52s</span></td></tr>
<tr class="alt"><td colspan="9"><div class="pulldown"><div class="content"><table><tr><td>${pay(['62720 Sulfur', 3])}</td></tr></table></div></div></td></tr>
<tr class="eventRow">${ships(0, 2)}<td><div class="mission_icon transport" title="Transport (loading)"></div></td><td class="source"><a href="?view=island&amp;cityId=11849">Chonburi</a> </td><td class="gotoforeign"> </td><td class="target"> <a href="?view=island&amp;cityId=11852">Hua Hin</a> <a href="?view=sendIKMessage&amp;receiverId=2">(Me )</a> </td><td class="eta"><span id="eta2">6m 14s</span> <span class="nowrap">(loading)</span></td><td class="right"><a class="abort" href="?action=transportOperations&amp;function=abortFleetOperation&amp;eventId=4505279&amp;oldView=merchantNavy"></a></td></tr>
<tr class="alt"><td colspan="9"><div class="pulldown"><div class="content"><table><tr><td>${pay(['1,994 Crystal Glass', 1], ['105006 Sulfur', 4])}</td></tr></table></div></div></td></tr>
</table></div>`;

test('parses a returning purchase and a loading transport', () => {
    const { fleets } = parseFleetView(html);
    assert.equal(fleets.length, 2);
    const [a, b] = fleets;
    assert.deepEqual([a.returning, a.to.id, a.other.id, a.endsIn, a.cargo, a.ships.transport], [true, 11849, 32133, 232, { sulfur: 62720 }, 98]);
    assert.deepEqual([b.returning, b.loading, b.to.id, b.to.name, b.owner, b.endsIn, b.eventId, b.ships.freighter], [false, true, 11852, 'Hua Hin', 'Me', 374, 4505279, 2]);
    assert.deepEqual(b.cargo, { crystal: 1994, sulfur: 105006 });
});

test('incoming list is per destination, soonest first, only unarrived', () => {
    const m = toMovements(parseFleetView(html), 1000000);
    assert.equal(incomingTo(m, 11849, 1000000).length, 1);
    assert.equal(incomingTo(m, 11852, 1000000, 'wood').length, 0);
    assert.equal(incomingTo(m, 11852, 1000000, 'crystal')[0].arriveAt, 1000000 + 374000);
    assert.equal(incomingTo(m, 11852, 1000000 + 400000).length, 0);
    assert.deepEqual(cargoTotals(incomingTo(m, 11852, 1000000)), { crystal: 1994, sulfur: 105006 });
});

test('no table gives null, an empty fleet gives an empty list', () => {
    assert.equal(parseFleetView('<div>nothing</div>'), null);
    assert.deepEqual(parseFleetView('<div id="mainview"><h1>Trade Fleet</h1></div>'), { fleets: [] });
});

import { textSeconds } from '../../src/ikariam/fleetView.js';
test('arrival text is the fallback when the page script has no countdown', () => {
    assert.equal(textSeconds('2h 11m'), 7860);
    assert.equal(textSeconds('6m 14s'), 374);
    assert.equal(textSeconds('1d 3h'), 97200);
    assert.equal(textSeconds(''), null);
    const h = html.replace(/getCountdown[^;]*;/g, '');
    assert.equal(parseFleetView(h).fleets[1].endsIn, 374);
});
test('countdown call is read whatever the spacing', () => {
    const h = html.replace(/getCountdown\(\{ enddate: '1797700215', currentdate: '1797699983', el: "eta1" \}\)/, 'getCountdown(\n{ el:"eta1",\n currentdate:"1797699983", enddate:"1797700215"})');
    assert.equal(parseFleetView(h).fleets[0].endsIn, 232);
});

test('arrival span is found whatever the markup spacing', () => {
    const h = html.replace('<span id="eta1">3m 52s</span>', '<span\n\tclass="x"  id = "eta1" >3m 52s</span>').replace(/getCountdown[^;]*;/g, '');
    assert.equal(parseFleetView(h).fleets[0].endsIn, 232);
});

test('troop transports (section "Troop transports") are read as soldiers, not goods', () => {
    const h = `<script>getCountdown({ enddate: '1000814', currentdate: '1000000', el: "eta9" });</script><div id="mainview"><h3>Troop transports</h3><table class="table01"><tr class="eventRow"><td>16</td><td><div class="mission_icon deployarmy" title="Deploy troops"></div></td><td class="source"><a href="?view=island&cityId=5">Herning</a></td><td class="gotoforeign"> </td><td class="target"><a href="?view=island&cityId=7">København</a> <a href="?view=sendIKMessage&receiverId=1">(TheNorthman )</a></td><td class="eta"><span id="eta9">13m 34s</span></td></tr><tr class="alt"><td><div class="payload">Cargo : 9385 / 9920</div></td></tr></table><h3>Goods transports</h3><table class="table01"></table></div>`;
    const r = parseFleetView(h), f = r.fleets[0];
    assert.equal(f.troops, true);
    assert.equal(f.units.count, 9385);
    assert.equal(f.units.capacity, 9920);
    assert.equal(f.endsIn, 814);
    assert.equal(f.to.id, 7);
    const mv = toMovements(r, 0);
    assert.equal(incomingTo(mv, 7, 1000).length, 1);
    assert.equal(incomingTo(mv, 7, 1000, 'wood').length, 0);
});

test('shipsTotals sums merchant ships (premium included) and freighters of goods fleets, not troop transports', () => {
  const t = shipsTotals([
    { ships: { transport: 3, premium: 1, freighter: 0 } },
    { ships: { transport: 0, premium: 0, freighter: 2 } },
    { troops: true, ships: { transport: 9, premium: 0, freighter: 0 } }
  ]);
  assert.deepEqual(t, { transporter: 4, freighter: 2 });
  assert.deepEqual(shipsTotals(null), { transporter: 0, freighter: 0 });
});

import { transportProgress } from '../../src/shared/incoming.js';
test('transportProgress: unknown route gives null, travelling gives the way done, loading counts the loading time', () => {
  const now = 1_000_000;
  const f = { eventId: 'e', from: { id: 1 }, to: { id: 2 }, arriveAt: now + 30000, loading: false };
  assert.equal(transportProgress(f, {}, {}, now), null);
  assert.equal(transportProgress(f, { '1-2': 100 }, {}, now), 0.7);
  const l = { ...f, loading: true, arriveAt: now + 10000 };
  assert.equal(transportProgress(l, { '1-2': 100 }, { e: 20 }, now), 10 / 120);
});

import { transportPlan } from '../../src/shared/incoming.js';
test('transportPlan splits the whole way into loading and journey', () => {
  const now = 1_000_000;
  const l = { eventId: 'e', from: { id: 1 }, to: { id: 2 }, arriveAt: now + 10000, loading: true };
  assert.equal(transportPlan(l, {}, { e: 20 }, now), null);
  const p = transportPlan(l, { '1-2': 100 }, { e: 20 }, now);
  assert.equal(p.L, 20 / 120);
  assert.equal(p.P, 10 / 120);
});
