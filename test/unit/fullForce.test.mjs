import test from 'node:test';
import assert from 'node:assert/strict';
import { BIG_FULL_ARMY, BIG_FULL_NAVY, forceBoxes, boxColor, fullSet } from '../../src/shared/fullForce.js';

// Kværndrup as seen in Ronny's screenshot of 2026-12-30
const kvaerndrup = { s303: 18, s308: 447, s302: 570, s304: 252, s305: 90, s312: 180, s309: 90, s310: 120, s311: 15 };

test('two full armies, the third lacks 150 Swordsmen', () => {
    const boxes = forceBoxes(kvaerndrup);
    assert.deepEqual(boxes.map(b => b.full), [true, true, false]);
    assert.deepEqual(boxes[0].units, BIG_FULL_ARMY);
    assert.deepEqual(boxes[2].missing, { s302: 150 });
    assert.equal(boxes[2].units.s302, 90);
});
test('exactly one set gives one green box and nothing else', () => {
    assert.deepEqual(forceBoxes(BIG_FULL_ARMY).map(b => b.full), [true]);
});
test('no unit of the set gives no box', () => {
    assert.deepEqual(forceBoxes({ s303: 500 }), []);
    assert.deepEqual(forceBoxes(null), []);
});
test('colour: green when full, yellow towards red with more missing', () => {
    const hue = (n) => Number(/hsl\((\d+)/.exec(boxColor(forceBoxes(n)[0]))[1]);
    assert.equal(boxColor(forceBoxes(BIG_FULL_ARMY)[0]), '#3fae3f');
    assert.ok(hue({ ...BIG_FULL_ARMY, s311: 0 }) > hue({ s308: 10 }));
});
test('own numbers on top of the defaults; 0 takes a unit out of the set', () => {
    assert.deepEqual(fullSet(), BIG_FULL_ARMY);
    const set = fullSet({ s310: 30, s311: 0, s303: 20 });
    assert.equal(set.s310, 30);
    assert.equal(set.s303, 20);
    assert.ok(!('s311' in set));
    assert.deepEqual(forceBoxes({ s308: 5 }, fullSet({ s308: 0, s304: 0, s302: 0, s305: 0, s312: 0, s309: 0, s310: 0, s311: 0 })), []);
    assert.equal(forceBoxes({ s302: 10 }, { s302: 5, s311: 0 }).length, 2);
});
test('the navy set counts the same way', () => {
    const owned = { s216: 100, s213: 84, s210: 72, s212: 85, s219: 6, s218: 30, s220: 3, s211: 300 };
    const boxes = forceBoxes(owned, BIG_FULL_NAVY);
    assert.deepEqual(boxes.map(b => b.full), [true, false]);
    assert.ok(!('s211' in boxes[0].units));   // ships outside the set stay at home
});
