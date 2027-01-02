import test from 'node:test';
import assert from 'node:assert/strict';
import { mineRating, donorRating, ratingLabel, nextState, islandSummary, mineShares } from '../../src/shared/intel.js';
import { newRecord, observeMine } from '../../src/shared/playerTrack.js';
test('rating compares donated share with worker share', () => {
  const r = mineRating({ amount: 100, total: 1000, workers: 200, totalWorkers: 1000 });   // fair share = 200
  assert.equal(r.expected, 200); assert.equal(r.ratio, 0.5);
  assert.equal(mineRating({ amount: 0, total: 0, workers: 5, totalWorkers: 10 }), null);
  assert.equal(mineRating({ amount: 5, total: 10, workers: null, totalWorkers: 10 }), null);
});
test('labels', () => {
  assert.equal(ratingLabel(0, 0).label, 'Freeloader'); assert.equal(ratingLabel(0.2, 5).label, 'Poor'); assert.equal(ratingLabel(0.6, 5).label, 'Low');
  assert.equal(ratingLabel(1, 5).label, 'Fair'); assert.equal(ratingLabel(2, 5).label, 'Generous'); assert.equal(ratingLabel(null).kind, 'none');
});
test('observeMine adds the workers of the unnamed follow-up rows and the island worker total', () => {
  const rec = newRecord('Leech');
  observeMine(rec, { kind: 'wood', players: [
    { name: 'Me', own: true, donated: 600, workers: 400 }, { name: '', own: true, donated: NaN, workers: 100 },
    { name: 'Leech', donated: 10, workers: 300 }, { name: '', donated: NaN, workers: 200 }] }, { id: 1, name: 'I' });
  const d = rec.donations['1:wood'];
  assert.equal(d.workers, 500); assert.equal(d.totalWorkers, 1000); assert.equal(d.total, 610);
  const rt = donorRating(rec);
  assert.ok(Math.abs(rt.expected - 305) < 1e-9); assert.equal(rt.label, 'Poor');
});
test('state cycles and island summary lists donors', () => {
  assert.equal(nextState('?'), 'friend'); assert.equal(nextState('enemy'), '?');
  const a = newRecord('A'), b = newRecord('B');
  const mine = { kind: 'wood', players: [{ name: 'A', donated: 30, workers: 10 }, { name: 'B', donated: 70, workers: 10 }] };
  observeMine(a, mine, { id: 3, name: 'X' }); observeMine(b, mine, { id: 3, name: 'X' });
  const s = islandSummary([a, b], 3);
  assert.deepEqual(s.mines.wood.donors.map(d => d.name), ['B', 'A']); assert.equal(s.mines.tradegood, null);
});
test('donation bar: the viewer is drawn once and the parts add up to the total', () => {
  const me = Object.assign(newRecord('Me'), { self: true }), b = newRecord('B'), gone = newRecord('Gone');
  observeMine(gone, { kind: 'wood', players: [{ name: 'Gone', donated: 500, workers: 10 }] }, { id: 3, name: 'X' }, 1000);
  const mine = { kind: 'wood', players: [{ name: 'Me', own: true, donated: 34, workers: 10 }, { name: 'B', donated: 50, workers: 10 }, { name: 'C', donated: 16, workers: 10 }] };
  observeMine(me, mine, { id: 3, name: 'X' }, 900000); observeMine(b, mine, { id: 3, name: 'X' }, 900000);
  const s = mineShares(islandSummary([me, b, gone], 3).mines.wood);
  assert.equal(s.own, 34); assert.deepEqual(s.others.map(x => x.name), ['B']); assert.equal(s.rest, 16);
});
