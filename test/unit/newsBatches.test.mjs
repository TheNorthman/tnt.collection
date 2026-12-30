import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookNews } from '../../src/shared/troopLedger.js';
import { settleTraining } from '../../src/shared/trainingQueue.js';

const min = 60000, at = Date.UTC(2026, 11, 30, 13, 44), now = at + 3 * min;
const item = { cityId: '1', date: '30.12.2026 13:44', y: 2026, mo: 12, d: 30, h: 13, mi: 44, army: {}, fleet: { s210: 5 } };
const world = (batch) => ({ city: { 1: { fleet: { s210: 0 }, army: {} } }, training: { 1: { fleet: { seenAt: at - 10 * min, batches: [batch] } } } });

test('a batch the news reports done goes away even when its estimate still runs, and is not counted twice', () => {
    const w = world({ units: { s210: 5 }, startAt: at - 8 * min, endAt: at + 6 * min }), ledger = {};
    bookNews([item], ledger, w.city, 0, now, null, w.training);
    assert.equal(w.city[1].fleet.s210, 5);
    assert.deepEqual(w.training[1].fleet.batches, []);
    settleTraining(w, at + 10 * min);
    assert.equal(w.city[1].fleet.s210, 5);
});
test('a batch already counted from the queue is not added again by the news', () => {
    const w = world({ units: { s210: 5 }, startAt: at - 8 * min, endAt: at - 2 * min });
    settleTraining(w, at - min);
    bookNews([item], {}, w.city, 0, now, null, w.training);
    assert.equal(w.city[1].fleet.s210, 5);
});
test('a row handled before still takes its batch out, once; a batch begun after it stays', () => {
    const w = world({ units: { s210: 5 }, startAt: at - 8 * min, endAt: at + 6 * min }), ledger = {};
    w.training[1].fleet.batches.push({ units: { s210: 5 }, startAt: at + 6 * min, endAt: at + 20 * min });
    ledger.news = { [`1|${item.date}|{}|{"s210":5}`]: at };
    bookNews([item], ledger, w.city, 0, now, null, w.training);
    bookNews([item], ledger, w.city, 0, now, null, w.training);
    assert.equal(w.training[1].fleet.batches.length, 1);
    assert.equal(w.city[1].fleet.s210, 0);
});
