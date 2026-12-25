import test from 'node:test';
import assert from 'node:assert/strict';
import { routeKey, learnRoutes, journeyProgress } from '../../src/shared/incoming.js';

const fleet = (o = {}) => ({ eventId: 1, from: { id: 5 }, to: { id: 9 }, other: { id: 5 }, returning: false, loading: false, endsIn: 600, ...o });

test('route key is the same in both directions', () => {
    assert.equal(routeKey(fleet()), '5-9:m');
    assert.equal(routeKey(fleet({ returning: true, from: { id: 5 }, other: { id: 9 }, to: { id: 5 } })), '5-9:m');
});

test('freighters and merchant ships have their own journey time on the same pair of towns', () => {
    assert.equal(routeKey(fleet({ ships: { freighter: 2 } })), '5-9:f');
    assert.equal(routeKey(fleet({ ships: { transport: 3, freighter: 1 } })), '5-9:f');
    assert.equal(routeKey(fleet({ ships: { transport: 0, premium: 2, freighter: 0 } })), '5-9:m');
});

test('a fleet first seen right after a send teaches the journey time of its route', () => {
    const st = learnRoutes(null, [fleet()], true);
    assert.equal(st.routes['5-9:m'], 601);
    assert.deepEqual(st.known, [1]);
});

test('a fleet that was loading and now travels teaches the whole trip (time left + time since loading ended)', () => {
    const now = 1_000_000;
    const prev = [{ ...fleet(), loading: true, arriveAt: now - 5000 }];
    const st = learnRoutes(null, [fleet({ endsIn: 1200 })], false, prev, now);
    assert.equal(st.routes['5-9:m'], 1205);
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
    const now = 1_000_000, routes = { '5-9:m': 600 };
    assert.equal(journeyProgress({ ...fleet(), arriveAt: now + 150_000 }, routes, now), 0.75);
    assert.equal(journeyProgress({ ...fleet(), arriveAt: now + 150_000 }, {}, now), null);
    assert.equal(journeyProgress({ ...fleet({ loading: true }), arriveAt: now + 150_000 }, routes, now), null);
    assert.equal(journeyProgress({ ...fleet(), arriveAt: now + 900_000 }, routes, now), 0);
});
