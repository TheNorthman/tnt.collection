import test from 'node:test';
import assert from 'node:assert/strict';
import { tip, chip, bar, storageKind, fmt } from '../../src/shared/tipFormat.js';

test('tip builds header, bar, chips and footer in this order', () => {
    const h = tip({ title: 'Marble · Chonburi', tag: '4,692 / 51,703', bar: { pct: 9, kind: 'ok', thin: true }, chipLines: [[chip({ label: 'prod', value: '+194/h' }), null, chip({ label: 'full', value: '~2d 1h', kind: 'est' })]], footer: 'seen 3m ago' });
    const order = ['Marble · Chonburi', 'width:9%', '+194/h', '~2d 1h', 'seen 3m ago'].map(s => h.indexOf(s));
    assert.ok(order.every(i => i >= 0));
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
    assert.ok(h.includes('tnt_tip_wide'));
});
test('an empty chip line is dropped, a bar is clamped', () => {
    assert.ok(!tip({ title: 'x', chipLines: [[null, undefined]] }).includes('font-size:12px;"><'));
    assert.ok(bar({ pct: 250 }).includes('width:100%'));
    assert.ok(bar({ pct: -3 }).includes('width:0%'));
});
test('colour kinds', () => {
    assert.ok(chip({ value: '1', kind: 'bad' }).includes('#b3261e'));
    assert.ok(chip({ value: '1', kind: 'est' }).includes('dashed'));
    assert.equal(storageKind(95), 'bad'); assert.equal(storageKind(75), 'warn'); assert.equal(storageKind(10), 'ok');
    assert.equal(fmt(4646), '4,646');
});

test('topLines come before the bar', () => {
    const h = tip({ title: 'x', topLines: [[chip({ value: 'PROD' })]], bar: { pct: 5, label: 'BAR' }, chipLines: [[chip({ value: 'LOW' })]] });
    assert.ok(h.indexOf('PROD') < h.indexOf('BAR') && h.indexOf('BAR') < h.indexOf('LOW'));
});
