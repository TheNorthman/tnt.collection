import test from 'node:test';
import assert from 'node:assert/strict';
import { readyIn } from '../../src/shared/incoming.js';
const now = 1_000_000_000_000, fl = (secs, n) => ({ arriveAt: now + secs * 1000, cargo: { marble: n } });
test('everything missing arrives by ship: wait = arrival of the fleet that completes it', () => {
    assert.deepEqual(readyIn(2301, 0, [fl(2220, 2500)], 'marble', now), { sec: 2220, byTransport: true });
});
test('two fleets: the second completes it', () => {
    assert.deepEqual(readyIn(2000, 0, [fl(600, 1000), fl(1800, 1500)], 'marble', now), { sec: 1800, byTransport: true });
});
test('not enough on the way and no production: never', () => {
    assert.equal(readyIn(5000, 0, [fl(600, 1000)], 'marble', now), null);
});
test('production alone, and production plus a fleet', () => {
    assert.deepEqual(readyIn(3600, 1, [], 'marble', now), { sec: 3600, byTransport: false });
    // 1/s production, a fleet of 1000 after 1000 s: need 1500 -> at 1000 s have 1000 produced + 1000 = enough, but production alone gets 1500 at 1500 s
    assert.deepEqual(readyIn(1500, 1, [fl(1000, 1000)], 'marble', now), { sec: 1000, byTransport: true });
    assert.deepEqual(readyIn(1500, 1, [fl(2000, 1000)], 'marble', now), { sec: 1500, byTransport: false });
});
test('nothing missing is ready at once', () => { assert.deepEqual(readyIn(0, 0, [], 'marble', now), { sec: 0, byTransport: false }); });
