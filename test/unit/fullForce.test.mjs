import test from 'node:test';
import assert from 'node:assert/strict';
import { BIG_FULL_ARMY, forceBoxes, boxColor } from '../../src/shared/fullForce.js';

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
