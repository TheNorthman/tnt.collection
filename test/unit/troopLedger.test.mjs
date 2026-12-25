import test from 'node:test';
import assert from 'node:assert/strict';
import { settleArrivals, reapply, transferOf } from '../../src/shared/troopLedger.js';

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
