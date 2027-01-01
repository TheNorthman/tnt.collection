import test from 'node:test';
import assert from 'node:assert/strict';
import { settleArrivals, unbookEarly, bookDepartures, reapply, transferOf } from '../../src/shared/troopLedger.js';
import { fillFrom } from '../../src/shared/fullForce.js';
import { lootFrom } from '../../src/shared/battles.js';
import { townsTouched } from '../../src/shared/abroad.js';
import { parseTroopMovements } from '../../src/ikariam/troopView.js';

const ev = { id: 1, own: true, hostile: false, arriveAt: 1000, firstSeen: 500, from: { id: 1 }, to: { id: 2 }, units: [{ css: 'phalanx', n: 5 }], ships: [{ css: 'ship_ram', n: 2 }, { css: 'ship_freighter', n: 3 }] };

test('transferOf maps classes to codes and skips transports', () => {
    const t = transferOf(ev);
    assert.deepEqual(t.army, { s303: 5 });
    assert.deepEqual(t.fleet, { s210: 2 });
});

test('an arrived move leaves the origin and fills the target, once', () => {
    const cities = { 1: { army: { s303: 8 }, fleet: { s210: 2 }, militaryUnits: 8, navy: 2, militaryAt: 100 }, 2: { army: { s303: 1 }, fleet: {}, militaryUnits: 1, navy: 0, militaryAt: 100 } };
    const ledger = {};
    assert.equal(settleArrivals({ events: [ev] }, ledger, cities, 900), false);
    assert.equal(settleArrivals({ events: [ev] }, ledger, cities, 1200), true);
    assert.equal(cities[1].army.s303, 3); assert.equal(cities[2].army.s303, 6); assert.equal(cities[1].militaryUnits, 3); assert.equal(cities[2].navy, 2);
    assert.equal(settleArrivals({ events: [ev] }, ledger, cities, 1300), false);
    assert.equal(cities[2].army.s303, 6);
});

test('a town read after the move is left alone', () => {
    const cities = { 1: { army: { s303: 3 }, militaryAt: 700, militaryUnits: 3 }, 2: { army: { s303: 6 }, militaryAt: 1100, militaryUnits: 6 } };
    settleArrivals({ events: [ev] }, {}, cities, 1200);
    assert.equal(cities[1].army.s303, 3); assert.equal(cities[2].army.s303, 6);
});

test('reapply adds booked moves to an older read', () => {
    const ledger = { entries: [{ at: 1200, cityId: '2', sign: 1, tr: { army: { s303: 5 }, fleet: {} } }] };
    const r = reapply({ army: { s303: 1 }, fleet: {}, units: 1, ships: 0 }, '2', 1000, ledger);
    assert.equal(r.army.s303, 6); assert.equal(r.units, 6);
    assert.equal(reapply({ army: { s303: 1 }, fleet: {}, units: 1, ships: 0 }, '2', 1300, ledger).army.s303, 1);
});

import { parseUnitProduction, serverOffsetMs } from '../../src/shared/townNews.js';
import { bookNews } from '../../src/shared/troopLedger.js';

const row = (city, date, units) => `<tr class="highlight"> <td class="city"></td> <td><a href="?view=city&amp;cityId=${city}"> X</a></td> <td class="date"> ${date} </td> <td class="subject"> Unit production has been completed in the following building: <a href="?view=city&amp;dialog=barracks&amp;cityId=${city}&amp;position=4"> Barracks </a> <div class="clearfloat"> ${units.map(([c, n]) => `<div class="armyListItem army_small normal ${c}" title="x"> <div class="amount">${n}</div> </div>`).join('')} </div> </td> </tr>`;

test('Town News: unit production rows are read', () => {
    const items = parseUnitProduction(row(13200, '25.12.2026 15:34', [['s308', '20'], ['s303', '5']]) + '<tr><td>Your trade fleet</td></tr>');
    assert.equal(items.length, 1);
    assert.deepEqual(items[0].army, { s308: 20, s303: 5 });
    assert.equal(items[0].cityId, '13200');
    assert.equal(serverOffsetMs('x 25.12.2026 15:34:22 CET', Date.UTC(2026, 11, 25, 14, 34, 30)), 3600000);
});

test('Town News: booked once, only when the troops were read before', () => {
    const items = parseUnitProduction(row(1, '25.12.2026 15:34', [['s308', '20']]) + row(2, '25.12.2026 15:34', [['s308', '20']]));
    const now = Date.UTC(2026, 11, 25, 14, 40), done = Date.UTC(2026, 11, 25, 14, 34);
    const cities = { 1: { army: { s308: 1 }, militaryUnits: 1, militaryAt: done - 1000 }, 2: { army: { s308: 1 }, militaryUnits: 1, militaryAt: done + 1000 } };
    const ledger = {};
    assert.equal(bookNews(items, ledger, cities, 3600000, now), true);
    assert.equal(cities[1].army.s308, 21); assert.equal(cities[2].army.s308, 1);
    assert.equal(bookNews(items, ledger, cities, 3600000, now), false);
    assert.equal(cities[1].army.s308, 21);
});

import { bookDepartures as _bd } from '../../src/shared/troopLedger.js';
test('departure books the origin once and arrival does not subtract it again', () => {
    const cities = { 1: { army: { s304: 20 }, militaryUnits: 20, militaryAt: 100 }, 2: { army: { s304: 0 }, militaryUnits: 0, militaryAt: 100 } };
    const ev = { id: 7, own: true, hostile: false, from: { id: 1 }, to: { id: 2 }, units: [{ css: 'marksman', n: 20 }], ships: [], arriveAt: 5000, firstSeen: 1000 };
    const ledger = { done: {}, entries: [] };
    assert.equal(_bd([ev], ledger, cities, 1000), true);
    assert.equal(cities[1].army.s304, 0);
    assert.equal(_bd([ev], ledger, cities, 1100), false);
    settleArrivals({ events: [ev] }, ledger, cities, 6000);
    assert.equal(cities[1].army.s304, 0);
    assert.equal(cities[2].army.s304, 20);
});

import { settleTraining } from '../../src/shared/trainingQueue.js';
test('a batch is counted once, whether the training queue or the Town News books it first (Ronny 2026-12-26: 90 counted as 180)', () => {
    const done = Date.UTC(2026, 11, 26, 11, 2, 20), now = Date.UTC(2026, 11, 26, 11, 30);
    const items = parseUnitProduction(row(1, '26.12.2026 12:02', [['s312', '90']]));
    // queue first, then news
    let c = { 1: { army: { s312: 0 }, militaryUnits: 0, militaryAt: done - 600000 } };
    const st = { city: c, training: { 1: { army: { batches: [{ units: { s312: 90 }, endAt: done }] } } } };
    assert.equal(settleTraining(st, now), true);
    assert.equal(bookNews(items, {}, c, 3600000, now), false);
    assert.equal(c[1].army.s312, 90);
    // news first, then queue
    c = { 1: { army: { s312: 0 }, militaryUnits: 0, militaryAt: done - 600000 } };
    const st2 = { city: c, training: { 1: { army: { batches: [{ units: { s312: 90 }, endAt: done }] } } } };
    assert.equal(bookNews(items, {}, c, 3600000, now), true);
    assert.equal(settleTraining(st2, now), false);
    assert.equal(c[1].army.s312, 90);
});

test('a deployment that is still loading is never booked as arrived', () => {
    const cities = { 1: { army: { s312: 90 }, militaryUnits: 90, militaryAt: 100 }, 2: { army: { s312: 30 }, militaryUnits: 30, militaryAt: 100 } };
    const e = { id: 9, own: true, hostile: false, loading: true, from: { id: 1 }, to: { id: 2 }, units: [{ css: 'gyrocopter', n: 90 }], ships: [], arriveAt: 1000, firstSeen: 500 };
    assert.equal(settleArrivals({ events: [e] }, { done: {}, entries: [] }, cities, 5000), false);
    assert.equal(cities[2].army.s312, 30);
});

test('an arrival booked too early is taken back while the list still shows the move', () => {
    const cities = { 2: { army: { s303: 0 }, militaryUnits: 0, militaryAt: 100 } }, ledger = { done: {}, entries: [] };
    const ev = { id: 7, own: true, arriveAt: 1000, from: { id: 99 }, to: { id: 2 }, units: [{ css: 'phalanx', n: 1 }] };
    settleArrivals({ events: [ev] }, ledger, cities, 2000);
    assert.equal(cities[2].militaryUnits, 1);
    assert.equal(unbookEarly({ events: [{ ...ev, arriveAt: 500000 }] }, ledger, cities, 3000), true);
    assert.equal(cities[2].militaryUnits, 0);
    assert.deepEqual([ledger.entries.length, ledger.done[7]], [0, undefined]);
});

test('a move turned back heads for its origin and books no departure', () => {
    const list = { militaryAndFleetMovements: [{ event: { id: 9, type: 'fleet', isReturning: true }, eventTime: 100, army: { units: [{ cssClass: 'phalanx', amount: '1' }] }, isOwnArmyOrFleet: true, origin: { cityId: 99 }, target: { cityId: 2 } }], currentTime: 0 };
    const [ev] = parseTroopMovements([['changeView', ['militaryAdvisor', '', { viewScriptParams: list }]]]).events;
    assert.deepEqual([ev.from.id, ev.to.id], [2, 99]);
    const cities = { 2: { army: { s303: 0 }, militaryUnits: 0 } };
    assert.equal(bookDepartures([{ ...ev, arriveAt: 100000 }], { done: {}, entries: [] }, cities, 1), false);
});

test('an early booking is taken back when the move shows up under a new id', () => {
    const cities = { 2: { army: { s303: 0 }, militaryUnits: 0 } }, ledger = { done: {}, entries: [] };
    const ev = { id: 7, own: true, arriveAt: 1000, from: { id: 99 }, to: { id: 2 }, units: [{ css: 'phalanx', n: 1 }] };
    settleArrivals({ events: [ev] }, ledger, cities, 2000);
    assert.equal(unbookEarly({ events: [{ ...ev, id: 8, arriveAt: 900000, firstSeen: 30000 }] }, ledger, cities, 31000), true);
    assert.equal(cities[2].militaryUnits, 0);
});

test('a move that appears, turns back or arrives marks its towns for a new reading', () => {
    const ev = { id: 1, own: true, soldiers: 1, from: { id: 99 }, to: { id: 2 } };
    assert.deepEqual([...townsTouched([], [ev])], [99, 2]);
    assert.deepEqual([...townsTouched([ev], [ev])], []);
    assert.deepEqual([...townsTouched([ev], [{ ...ev, returning: true, from: { id: 2 }, to: { id: 99 } }])], [2, 99]);
    assert.deepEqual([...townsTouched([ev], [])], [99, 2]);
});

test('loot from a town is added up; a defence there does not count', () => {
    const b = (at, x) => ({ town: 'Vulcan', at, x, y: 5, date: `d${at}`, attacker: { town: 'Odense' }, loot: [{ res: 'wood', amount: 100 }] });
    const got = lootFrom([b(2, 32), b(1, 32), b(3, 40)], { name: 'vulcan', x: 32, y: 5 }, ['Odense']);
    assert.deepEqual(got.wood, { total: 200, times: 2, at: 2, last: 'd2' });
    assert.deepEqual(lootFrom([b(1, 32)], { name: 'Vulcan' }, ['Vulcan', 'x']).wood?.total, 100);
});

test('missing units are found in own towns, one town or several', () => {
    const plan = fillFrom({ s308: 10, s304: 4 }, [{ id: 'a', counts: { s308: 8 } }, { id: 'b', counts: { s308: 5, s304: 4 } }, { id: 'c', counts: {} }]);
    assert.equal(plan.need, 14);
    assert.deepEqual(plan.each.map(t => [t.id, t.n]), [['b', 9], ['a', 8]]);
    assert.deepEqual(plan.several, { bySrc: { b: { s308: 5, s304: 4 }, a: { s308: 5 } }, n: 14 });
});
