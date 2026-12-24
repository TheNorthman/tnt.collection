import test from 'node:test';
import assert from 'node:assert/strict';
import { warehouseSafe, wineOutlook } from '../../src/shared/cityFacts.js';
test('safe amount: Town 100 + 480 per warehouse level (test account 3 x level 2 = 2,980; Ronny 35/34/34 = 49,540)', () => {
    assert.equal(warehouseSafe({ buildings: { warehouse: [{ level: 2 }, { level: 2 }, { level: 2 }] } }), 100 + 480 * 6);
    assert.equal(warehouseSafe({ buildings: { warehouse: [{ level: 35 }, { level: 34 }, { level: 34 }] } }), 49540);
});
test('safe amount unknown without warehouses', () => {
    assert.equal(warehouseSafe({ buildings: {} }), null);
    assert.equal(warehouseSafe(null), null);
});
test('wine outlook: net, hours left, nothing without a use figure', () => {
    const now = 1e12, city = { wine: 3120, wineSpending: 142, lastUpdate: now, producedTradegood: 2, tradegoodProduction: 0.05, capacity: { wine: 50000 } };
    const w = wineOutlook(city, now);
    assert.equal(w.net, -142);
    assert.ok(Math.abs(w.hoursLeft - 3120 / 142) < 0.01);
    assert.equal(wineOutlook({ wine: 10, lastUpdate: now }, now), null);
});
test('wine producer with surplus has no hours left', () => {
    const now = 1e12, w = wineOutlook({ wine: 100, wineSpending: 50, lastUpdate: now, producedTradegood: 1, tradegoodProduction: 0.1 }, now);
    assert.equal(w.net, 360 - 50);
    assert.equal(w.hoursLeft, null);
});
test('wine outlook counts wine on its way as stock', () => {
    const now = 1e12, city = { wine: 244, wineSpending: 51, lastUpdate: now, capacity: { wine: 50000 } };
    const a = wineOutlook(city, now), b = wineOutlook(city, now, 2000);
    assert.equal(b.stock - a.stock, 2000);
    assert.ok(b.coverHours > a.coverHours + 30);
});
