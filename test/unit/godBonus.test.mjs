import test from 'node:test';
import assert from 'node:assert/strict';
import { liveGodBonus } from '../../src/shared/godBonus.js';

const pb = (god, seenAt) => ({ wood: { god }, tradegood: { god: 0 }, seenAt });
const shrine = { rows: [{ city: 'A', god: 'Pan' }, { city: 'B', god: 'Pan' }, { city: 'C', god: 'Tyche' }] };
test('own header value is used when no other town on the god is newer', () => {
    const c = { 1: { name: 'A', productionBonus: pb(23, 200) }, 2: { name: 'B', productionBonus: pb(21, 100) } };
    assert.deepEqual(liveGodBonus(c, shrine, 2, 'wood'), { pct: 23, seenAt: 200, own: false });
    assert.deepEqual(liveGodBonus(c, shrine, 1, 'wood'), { pct: 23, seenAt: 200, own: true });
});
test('a town on another god does not borrow', () => {
    const c = { 1: { name: 'A', productionBonus: pb(23, 200) }, 3: { name: 'C', productionBonus: pb(0, 100) } };
    assert.equal(liveGodBonus(c, shrine, 3, 'wood').pct, 0);
});
test('no shrine list: own value only; nothing known: null', () => {
    const c = { 1: { name: 'A', productionBonus: pb(23, 200) }, 2: { name: 'B' } };
    assert.equal(liveGodBonus(c, null, 2, 'wood'), null);
    assert.equal(liveGodBonus(c, null, 1, 'wood').pct, 23);
});
