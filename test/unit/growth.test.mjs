import { test } from 'node:test';
import assert from 'node:assert/strict';
import { growthOf } from '../../src/shared/growth.js';

test('the growth figure read last wins', () => {
    const city = (thAt, tvAt) => ({ townHall: { growth: 2.41, seenAt: thAt }, tavern: { growth: 0, growthAt: tvAt, seenAt: 999 } });
    assert.equal(growthOf(city(200, 100)), 2.41);
    assert.equal(growthOf(city(100, 200)), 0);
});

test('one source only, or none', () => {
    assert.equal(growthOf({ townHall: { growth: 2.41 } }), 2.41);
    assert.equal(growthOf({ tavern: { growth: 17.27 } }), 17.27);
    assert.equal(growthOf({}), null);
});
