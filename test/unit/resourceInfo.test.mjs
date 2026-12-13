import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDuration, productionPerSecond, resourceFacts } from '../../src/shared/resourceInfo.js';

const city = { wood: 1000, wine: 50, resourceProduction: 0.1, tradegoodProduction: 0.02, producedTradegood: 1, capacity: { wood: 2000, wine: 500 }, lastUpdate: 0, wineSpending: 12 };

test('production is per second in the game, tradegood only for the produced type', () => {
    assert.equal(productionPerSecond(city, 'wood'), 0.1);
    assert.equal(productionPerSecond(city, 'wine'), 0.02);
    assert.equal(productionPerSecond(city, 'marble'), 0);
    assert.equal(productionPerSecond({}, 'wood'), null);
});

test('resourceFacts: per hour, per 24h, estimate and time to full', () => {
    const f = resourceFacts(city, 'wood', 3600 * 1000);   // seen one hour ago
    assert.equal(f.perHour, 360);
    assert.equal(f.per24h, 8640);
    assert.equal(f.estimate, 1360);
    assert.equal(f.secondsToFull, (2000 - 1360) / 0.1);
    assert.equal(resourceFacts(city, 'wine', 0).wineSpending, 12);
    assert.equal(resourceFacts(city, 'marble', 0).produced, false);
});

test('estimate is capped at the capacity', () => {
    const f = resourceFacts(city, 'wood', 1e9 * 1000);
    assert.equal(f.estimate, 2000);
    assert.equal(f.secondsToFull, 0);
});

test('formatDuration', () => {
    assert.equal(formatDuration(30), '<1m');
    assert.equal(formatDuration(3 * 3600 + 120), '3h 2m');
    assert.equal(formatDuration(2 * 86400 + 5 * 3600), '2d 5h');
    assert.equal(formatDuration(NaN), '-');
});
