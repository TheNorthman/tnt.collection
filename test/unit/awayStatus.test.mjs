import test from 'node:test';
import assert from 'node:assert/strict';
import { newRecord, observeIsland, awayStatus, awayKind } from '../../src/shared/playerTrack.js';

const isl = (state1, state2 = '') => ({ id: 7, name: 'Isle', x: 1, y: 2, cities: [
    { id: 1, name: 'A', ownerId: 9, ownerName: 'Bob', level: 10, state: state1 },
    { id: 2, name: 'B', ownerId: 9, ownerName: 'Bob', level: 8, state: state2 }] });

test('awayKind matches the game words loosely', () => {
    assert.equal(awayKind('vacation'), 'vacation');
    assert.equal(awayKind('Inactive'), 'inactive');
    assert.equal(awayKind(''), null);
});
test('awayStatus is null for an active player', () => {
    const r = newRecord('Bob', 1000, 9); observeIsland(r, isl('', ''), 1000);
    assert.equal(awayStatus(r), null);
});
test('awayStatus reports vacation first and when it changed', () => {
    const r = newRecord('Bob', 1000, 9); observeIsland(r, isl('', ''), 1000);
    observeIsland(r, isl('inactive', 'vacation'), 5000);
    const a = awayStatus(r);
    assert.equal(a.kind, 'vacation'); assert.equal(a.since, 5000); assert.equal(a.seen, 5000);
});
test('one town in the state is enough, and the newest sighting decides', () => {
    const r = newRecord('Bob', 1000, 9); observeIsland(r, isl('', 'inactive'), 1000);
    assert.equal(awayStatus(r).kind, 'inactive');
    observeIsland(r, isl('', ''), 9000);
    assert.equal(awayStatus(r), null);
});
test('already away at the first look has no since', () => {
    const r = newRecord('Bob', 1000, 9); observeIsland(r, isl('inactive', 'inactive'), 1000);
    assert.equal(awayStatus(r).since, null);
});
