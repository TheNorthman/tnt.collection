import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planBuild, townsInScope, unitCost } from '../../src/shared/buildPlan.js';
import { TNT_UNIT_STATS } from '../../src/ikariam/static/unitStats.js';

const town = (over = {}) => ({ isOwn: true, islandId: '7', wood: 100000, sulfur: 100000, crystal: 100000, citizens: 1000, buildings: { barracks: [{ level: 20 }] }, ...over });
const cities = {
    1: town(),
    2: town({ buildings: { barracks: [{ level: 14 }], fireworker: [{ level: 20 }] } }),
    3: town({ islandId: '9', buildings: { barracks: [{ level: 30 }] } }),
    4: town({ isOwn: false }),
};
const research = { 4030: true, 4120: true };
const plan = (wanted, scope, by) => planBuild({ wanted, towns: townsInScope(cities, '1', scope), stats: TNT_UNIT_STATS, by, research });

test('scope: town, island, empire; foreign towns never', () => {
    assert.deepEqual(townsInScope(cities, '1', 'town').map(t => t.id), ['1']);
    assert.deepEqual(townsInScope(cities, '1', 'island').map(t => t.id), ['1', '2']);
    assert.deepEqual(townsInScope(cities, '1', 'empire').map(t => t.id), ['1', '2', '3']);
});
test('reducer lowers the sulphur cost', () => {
    assert.equal(unitCost(TNT_UNIT_STATS.s305, cities[1]).sulfur, 1250);
    assert.equal(unitCost(TNT_UNIT_STATS.s305, cities[2]).sulfur, 1000);
});
test('by sulphur cost: the town with the Firework Test Area gets the order', () => {
    const p = plan({ s305: 10 }, 'island', 'sulfur');
    assert.deepEqual(p.orders.map(o => [o.id, o.units.s305]), [['2', 10]]);
    assert.equal(p.total.sulfur, 10000);
});
test('by time: the work is spread over the towns', () => {
    const p = plan({ s302: 100 }, 'empire', 'time');
    assert.equal(p.orders.length, 3);
    assert.equal(p.orders.reduce((a, o) => a + o.units.s302, 0), 100);
    const n = Object.fromEntries(p.orders.map(o => [o.id, o.units.s302]));
    assert.ok(n['3'] > n['1'] && n['1'] > n['2']);   // higher Barracks, more units
});
test('resources run out: the rest moves on, then is reported as short', () => {
    const c = { 1: town({ sulfur: 2500 }) };
    const p = planBuild({ wanted: { s305: 5 }, towns: townsInScope(c, '1', 'town'), stats: TNT_UNIT_STATS, research });
    assert.equal(p.orders[0].units.s305, 2);
    assert.equal(p.short.s305.n, 3);
});
test('a town without the Barracks level cannot train the unit', () => {
    const c = { 1: town({ buildings: { barracks: [{ level: 5 }] } }) };
    const p = planBuild({ wanted: { s305: 1 }, towns: townsInScope(c, '1', 'town'), stats: TNT_UNIT_STATS, research });
    assert.match(p.short.s305.why, /Barracks level 14/);
    assert.equal(p.orders.length, 0);
});
