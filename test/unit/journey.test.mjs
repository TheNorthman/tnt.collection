import test from 'node:test';
import assert from 'node:assert/strict';
import { routeKey, learnRoutes, journeyProgress } from '../../src/shared/incoming.js';

const fleet = (o = {}) => ({ eventId: 1, from: { id: 5 }, to: { id: 9 }, other: { id: 5 }, returning: false, loading: false, endsIn: 600, ...o });

test('route key is the same in both directions', () => {
    assert.equal(routeKey(fleet()), '5-9');
    assert.equal(routeKey(fleet({ returning: true, from: { id: 5 }, other: { id: 9 }, to: { id: 5 } })), '5-9');
});

test('a fleet first seen right after a send teaches the journey time of its route', () => {
    const st = learnRoutes(null, [fleet()], true);
    assert.equal(st.routes['5-9'], 601);
    assert.deepEqual(st.known, [1]);
});

test('a fleet that was loading and now travels teaches the whole trip (time left + time since loading ended)', () => {
    const now = 1_000_000;
    const prev = [{ ...fleet(), loading: true, arriveAt: now - 5000 }];
    const st = learnRoutes(null, [fleet({ endsIn: 1200 })], false, prev, now);
    assert.equal(st.routes['5-9'], 1205);
    // read long after loading ended: unknown how long the trip has been going
    assert.deepEqual(learnRoutes(null, [fleet({ endsIn: 1200 })], false, [{ ...fleet(), loading: true, arriveAt: now - 300000 }], now).routes, {});
});

test('a fleet seen without a send, still loading, or already known teaches nothing', () => {
    assert.deepEqual(learnRoutes(null, [fleet()], false).routes, {});
    assert.deepEqual(learnRoutes(null, [fleet({ loading: true })], true).routes, {});
    const st = learnRoutes({ routes: {}, known: [1] }, [fleet()], true);
    assert.deepEqual(st.routes, {});
});

test('progress is the part of the journey time that has passed, null when unknown', () => {
    const now = 1_000_000, routes = { '5-9': 600 };
    assert.equal(journeyProgress({ ...fleet(), arriveAt: now + 150_000 }, routes, now), 0.75);
    assert.equal(journeyProgress({ ...fleet(), arriveAt: now + 150_000 }, {}, now), null);
    assert.equal(journeyProgress({ ...fleet({ loading: true }), arriveAt: now + 150_000 }, routes, now), null);
    assert.equal(journeyProgress({ ...fleet(), arriveAt: now + 900_000 }, routes, now), 0);
});

import { routesWithEstimates } from '../../src/shared/incoming.js';
test('routes not timed yet are estimated from the distance of the islands and the known routes', () => {
    const cities = { 1: { cityIslandCoords: '[31:5]' }, 2: { cityIslandCoords: '[31:5]' }, 3: { cityIslandCoords: '[33:5]' }, 4: { cityIslandCoords: '[32:6]' }, 5: {} };
    const known = { '1-3': 2000, '1-2': 300 };   // 2 islands apart = 2000 s -> 1000 s per unit; same island 300 s
    const f = (from, to) => ({ from: { id: from }, to: { id: to }, returning: false });
    const r = routesWithEstimates(known, [f(1, 4), f(2, 1), f(3, 4), f(1, 5)], cities);
    assert.equal(r.routes['1-4'], Math.round(1000 * Math.hypot(1, 1)));
    assert.equal(r.routes['3-4'], Math.round(1000 * Math.hypot(1, 1)));
    assert.equal(r.routes['1-2'], 300);          // known stays
    assert.equal(r.routes['1-5'], undefined);    // no coordinates: no guess
    assert.deepEqual(r.estimated.sort(), ['1-4', '3-4']);
});
