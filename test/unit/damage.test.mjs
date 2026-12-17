import test from 'node:test';
import assert from 'node:assert/strict';
import { unitMaxDamage, groupMaxDamage } from '../../src/shared/damage.js';
import { TNT_UNIT_STATS } from '../../src/ikariam/static/unitStats.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../src/ikariam/static/units.js';

test('max damage of one unit is its strongest weapon', () => {
    assert.equal(unitMaxDamage('s211'), 1640);   // Fire Ship, proven by the game help page screenshot
    assert.equal(unitMaxDamage('s301'), 60);     // Slinger: Dagger 40, Sling 60
    assert.equal(unitMaxDamage('s999'), 0);
});

test('group max damage is the sum of count x damage, biggest first', () => {
    const g = groupMaxDamage({ s315: 27, s302: 18, s301: 30, s303: 0 });
    assert.equal(g.total, 27 * 80 + 18 * 200 + 30 * 60);
    assert.deepEqual(g.rows.map(r => r.code), ['s302', 's315', 's301']);
    assert.equal(groupMaxDamage(null).total, 0);
});

test('every unit and ship of the tables has stats', () => {
    for (const u of [...TNT_ARMY_UNITS, ...TNT_FLEET_UNITS]) {
        assert.ok(TNT_UNIT_STATS[u.code], u.code);
        assert.ok(unitMaxDamage(u.code) > 0, u.code);
    }
});
