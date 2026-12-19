import test from 'node:test';
import assert from 'node:assert/strict';
import { planShipment, reserveOf, roundShips, leavesTooLittle } from '../../src/shared/shipMath.js';

const src = { stock: 41200, capacity: 58000, use: 640, safe: 1800, queue: 12400 };
const dst = { stock: 8400, capacity: 42000 };
const base = { shipCap: 500, freeShips: 18, src, dst, reserves: {}, rounding: 'nearest' };

test('rounding: nearest, up, down, zero', () => {
  assert.equal(roundShips(2.4, 'nearest'), 2); assert.equal(roundShips(2.5, 'nearest'), 3);
  assert.equal(roundShips(2.01, 'up'), 3); assert.equal(roundShips(2, 'up'), 2);
  assert.equal(roundShips(2.99, 'down'), 2); assert.equal(roundShips(-1, 'up'), 0);
});
test('the biggest ticked reserve counts, and a reserve never exceeds the stock', () => {
  const r = reserveOf(src, { fixed: { on: true, value: 2000 }, hours: { on: true, value: 6 }, queue: { on: true }, safe: { on: false } });
  assert.equal(r.reserve, 12400); assert.equal(r.bindKey, 'queue');
  assert.equal(reserveOf({ stock: 100, capacity: 1 }, { fixed: { on: true, value: 9999 } }).reserve, 100);
  assert.equal(reserveOf(src, {}).reserve, 0);
});
test('ships mode sends exactly that many ships, capped by free ships and the spare goods', () => {
  assert.equal(planShipment({ ...base, mode: 'ships', p: { ships: 5 } }).goods, 2500);
  assert.equal(planShipment({ ...base, mode: 'ships', p: { ships: 99 } }).n, 18);
  const p = planShipment({ ...base, mode: 'ships', p: { ships: 99 }, reserves: { fixed: { on: true, value: 40000 } } });
  assert.equal(p.n, 2); assert.equal(p.cappedBy, 'reserve / stock');
});
test('all, quick and last', () => {
  assert.equal(planShipment({ ...base, mode: 'all' }).n, 18);
  assert.equal(planShipment({ ...base, mode: 'quick', p: { quickPct: 50 } }).n, 9);
  assert.equal(planShipment({ ...base, mode: 'quick', p: { quickPct: 'last', lastShips: 7 } }).n, 7);
});
test('fill the target rounds to whole ships', () => {
  const p = planShipment({ ...base, mode: 'fill', freeShips: 99, rounding: 'up' });   // space 33,600 = 67.2 ships
  assert.equal(p.space, 33600); assert.equal(p.n, 68); assert.equal(p.wasted, 400);
  assert.equal(planShipment({ ...base, mode: 'fill', freeShips: 99, rounding: 'down' }).n, 67);
});
test('keep in source sends the rest', () => {
  const p = planShipment({ ...base, mode: 'keep', p: { keep: 5000 }, freeShips: 99 });
  assert.equal(p.want, 36200); assert.equal(p.n, 72); assert.equal(p.srcAfter, 5200);
});
test('no free ships or nothing to spare gives zero', () => {
  assert.equal(planShipment({ ...base, mode: 'all', freeShips: 0 }).n, 0);
  assert.equal(planShipment({ ...base, mode: 'all', src: { ...src, stock: 300 } }).n, 0);
});
test('wine rule', () => {
  assert.equal(leavesTooLittle(500, 640, 1), true); assert.equal(leavesTooLittle(700, 640, 1), false); assert.equal(leavesTooLittle(0, 0, 1), false);
});

test('ships mode: the extras are added on top, the leftover room is reported', () => {
  const wine = { stock: 9000, capacity: 58000, use: 310, safe: 1800, queue: 0 };
  const p = planShipment({ ...base, mode: 'ships', p: { ships: 10 }, extras: [{ key: 'wine', amount: 1700, src: wine }] });
  assert.equal(p.n, 14); assert.equal(p.mainGoods, 5000); assert.equal(p.extraGoods.wine, 1700); assert.equal(p.goods, 6700); assert.equal(p.room, 300);
});
test('extras can add ships and are cut to what the town can spare', () => {
  const wine = { stock: 5000, capacity: 58000, use: 310, safe: 0, queue: 0 };
  const p = planShipment({ ...base, mode: 'fill', freeShips: 99, rounding: 'nearest', extras: [{ key: 'wine', amount: 99999, src: wine }], reserves: { fixed: { on: true, value: 2000 } } });
  assert.equal(p.extraGoods.wine, 3000);                         // 5000 minus the 2000 reserve
  assert.equal(p.n, Math.round((33600 + 3000) / 500));            // want 33,600 + extras 3,000
  assert.equal(p.goods, p.mainGoods + 3000);
});
test('extras that do not fit in the free ships are reported', () => {
  const wine = { stock: 90000, capacity: 99999, use: 0, safe: 0, queue: 0 };
  const p = planShipment({ ...base, freeShips: 2, mode: 'ships', p: { ships: 1 }, extras: [{ key: 'wine', amount: 5000, src: wine }] });
  assert.equal(p.n, 2); assert.equal(p.fits, false);
});

test('quick and all: the extras ride inside the fleet', () => {
  const wine = { stock: 9000, capacity: 58000, use: 0, safe: 0, queue: 0 };
  const p = planShipment({ ...base, mode: 'all', extras: [{ key: 'wine', amount: 1700, src: wine }] });
  assert.equal(p.n, 18); assert.equal(p.mainGoods, 9000 - 1700); assert.equal(p.goods, 9000);
});

import { fitShips, checkCargo } from '../../src/shared/shipMath.js';
test('fitShips: merchant ships for what the freighters do not carry', () => {
  assert.equal(fitShips({ total: 53620, freighters: 1, shipCap: 620, freighterCap: 53000 }), 1);
  assert.equal(fitShips({ total: 1000, shipCap: 500, rounding: 'up' }), 2);
  assert.equal(fitShips({ total: 1100, shipCap: 500, rounding: 'down' }), 2);
  assert.equal(fitShips({ total: 100, freighters: 1, freighterCap: 50000 }), 0);
});
test('checkCargo cuts each good to what its town can spare and compares with the capacity', () => {
  const facts = { wood: { src: { stock: 5000, capacity: 9e4, use: 0, safe: 0, queue: 0 }, dst: { stock: 100, capacity: 1000 } }, wine: { src: { stock: 900, capacity: 9e4, use: 0, safe: 0, queue: 0 }, dst: { stock: 0, capacity: 9e4 } } };
  const c = checkCargo({ cargo: { wood: 4000, wine: 5000 }, facts, reserves: { fixed: { on: true, value: 500 } }, ships: 3, shipCap: 500, freeShips: 18 });
  assert.deepEqual(c.items.map(i => [i.key, i.amount]), [['wood', 4000], ['wine', 400]]);
  assert.equal(c.total, 4400); assert.equal(c.capacity, 1500); assert.equal(c.over, 2900); assert.equal(c.items[0].wasted, 3100);
  assert.equal(checkCargo({ cargo: {}, facts, ships: 20, freeShips: 18 }).tooManyShips, true);
});

test('planFleet uses freighters first, ships for the rest', async () => {
    const { planFleet } = await import('../../src/shared/shipMath.js');
    const a = { freeShips: 232, freeFreighters: 7, shipCap: 620, freighterCap: 53000 };
    assert.deepEqual(planFleet({ ...a, total: 120000, rounding: 'down' }), { S: 22, F: 2 });
    assert.deepEqual(planFleet({ ...a, total: 620, rounding: 'nearest' }), { S: 1, F: 0 });
    assert.deepEqual(planFleet({ ...a, total: 9e6, rounding: 'down' }).F, 7);
});

test('planFleet onlyFull sends whole freighters alone', async () => {
    const { planFleet } = await import('../../src/shared/shipMath.js');
    const a = { freeShips: 232, freeFreighters: 7, shipCap: 620, freighterCap: 53000, onlyFull: true, rounding: 'down' };
    assert.deepEqual(planFleet({ ...a, total: 64359 }), { S: 0, F: 1 });
    assert.deepEqual(planFleet({ ...a, total: 49806 }), { S: 0, F: 1 });
    assert.deepEqual(planFleet({ ...a, total: 5000, freeFreighters: 0 }), { S: 8, F: 0 });
});

import { loadingSeconds, trimMainToFleet } from '../../src/shared/shipMath.js';
test('lowering ships trims the main good to the fleet', () => {
    assert.equal(trimMainToFleet({ main: 6500, others: 0, capacity: 1000 }), 1000);
    assert.equal(trimMainToFleet({ main: 600, others: 0, capacity: 1000 }), 600);
    assert.equal(trimMainToFleet({ main: 900, others: 300, capacity: 1000 }), 700);
    assert.equal(trimMainToFleet({ main: 900, others: 1500, capacity: 1000 }), 0);
});
test('loading seconds = goods / speed', () => {
    assert.equal(loadingSeconds(2800, 2.8), 1000);
    assert.equal(loadingSeconds(100, 0), 0);
});
