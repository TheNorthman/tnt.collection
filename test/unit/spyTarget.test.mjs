import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSpyTarget } from '../../src/shared/spyTarget.js';
import { mergeSpies } from '../../src/ikariam/spyView.js';

const me = { name: 'TheNorthman', ownerId: 201, self: true, allyTag: 'Amb', towns: {} };
test('occupied own town: owner is me, coordinates from the header list', () => {
    const r = resolveSpyTarget({ targetId: 5, town: 'Vulcan', owner: '' }, { cities: [{ id: 5, name: 'Vulcan', coords: '[32:5]', relationship: 'occupiedCities' }], records: [me] });
    assert.equal(r.owner, 'TheNorthman'); assert.equal(r.ownerId, 201); assert.equal(r.x, 32); assert.equal(r.y, 5); assert.ok(r.mine && r.occupied);
});
test('foreign town: owner from the island on screen, then from records', () => {
    const isl = { cities: [{ id: 9, name: 'X', ownerId: 7, ownerName: 'Foe', ownerAllyTag: 'AuLux' }] };
    assert.equal(resolveSpyTarget({ targetId: 9, town: 'X' }, { island: isl, records: [me] }).owner, 'Foe');
    const rec = { name: 'Rec', ownerId: 3, towns: { 11: { name: 'Y', x: 1, y: 2 } } };
    const r = resolveSpyTarget({ targetId: 11, town: '' }, { records: [me, rec] });
    assert.equal(r.owner, 'Rec'); assert.equal(r.town, 'Y'); assert.equal(r.x, 1);
});
test('reading wins over lookups; unknown stays empty', () => {
    assert.equal(resolveSpyTarget({ targetId: 5, town: 'T', owner: 'Star Fleet', ownerId: 1 }, { cities: [{ id: 5, coords: '1:1', relationship: 'ownCity' }], records: [me] }).owner, 'Star Fleet');
    assert.equal(resolveSpyTarget({ targetId: 99, town: 'Z' }, { records: [me] }).owner, '');
});
test('mission window keeps what the Hideout told about the town', () => {
    const st = { homes: { 1: { missions: [{ targetId: 5, town: 'T', x: 3, y: 4, owner: 'O', ownerId: 8, ally: 'A', count: 1 }] } } };
    mergeSpies(st, { kind: 'mission', targetId: 5, town: 'T', homes: [{ cityId: 1, name: 'H', count: 2 }] }, 10);
    assert.deepEqual([st.homes[1].missions[0].owner, st.homes[1].missions[0].x, st.homes[1].missions[0].count], ['O', 3, 2]);
});
