import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSpyTarget, occupationKinds } from '../../src/shared/spyTarget.js';
import { mergeSpies } from '../../src/ikariam/spyView.js';

const me = { name: 'TheNorthman', ownerId: 201, self: true, allyTag: 'Amb', towns: {} };
test('town we occupy: still the foreign owner, coordinates from the header list', () => {
    const star = { name: 'Star Fleet', ownerId: 102807, allyTag: 'AuLux', towns: { 5: { name: 'Vulcan', x: 32, y: 5 } } };
    const r = resolveSpyTarget({ targetId: 5, town: 'Vulcan', owner: '' }, { cities: [{ id: 5, name: 'Vulcan', coords: '[32:5]', relationship: 'occupiedCities' }], records: [me, star] });
    assert.equal(r.owner, 'Star Fleet'); assert.equal(r.ownerId, 102807); assert.equal(r.x, 32); assert.ok(r.occupied && !r.mine);
    assert.equal(resolveSpyTarget({ targetId: 5, town: 'Vulcan' }, { cities: [{ id: 5, coords: '32:5', relationship: 'occupiedCities' }], records: [me] }).owner, '');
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
test('occupation kind from won battles: pillage does not count', () => {
    assert.deepEqual(occupationKinds([{ kind: 'land', won: true, loot: 0 }]), ['land']);
    assert.deepEqual(occupationKinds([{ kind: 'land', won: true, loot: 144458 }, { kind: 'sea', won: true, loot: 0 }]), ['sea']);
    assert.deepEqual(occupationKinds([{ kind: 'sea', won: true }, { kind: 'land', won: true }, { kind: 'sea', won: false }]), ['land', 'sea']);
    assert.deepEqual(occupationKinds([{ kind: 'sea', won: false }]), []);
});
