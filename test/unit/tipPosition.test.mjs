import test from 'node:test';
import assert from 'node:assert/strict';
import { placeTip } from '../../src/shared/tipPosition.js';
const base = { w: 200, h: 100, vw: 1000, vh: 800 };
test('prefers above when there is room', () => {
    const r = placeTip({ ...base, x: 300, y: 700 });
    assert.equal(r.side, 'above'); assert.equal(r.top, 585);
});
test('below only when no room above', () => {
    const r = placeTip({ ...base, x: 300, y: 50 });
    assert.equal(r.side, 'below'); assert.equal(r.top, 65);
});
test('stays below while it still fits (no jumping)', () => {
    assert.equal(placeTip({ ...base, x: 300, y: 300, prev: 'below' }).side, 'below');
    assert.equal(placeTip({ ...base, x: 300, y: 300, prev: null }).side, 'above');
});
test('clamped inside viewport', () => {
    const r = placeTip({ ...base, x: 990, y: 5, h: 900 });
    assert.ok(r.top >= 10); assert.ok(r.left + base.w <= 1000 + 20);
});
