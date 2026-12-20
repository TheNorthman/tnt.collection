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
