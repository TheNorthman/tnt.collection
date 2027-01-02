import test from 'node:test';
import assert from 'node:assert/strict';
import { observeCityView, newRecord, observeIsland, observeMine, donationPerDay, totalDonated, townList, describe, LOG_MAX } from '../../src/shared/playerTrack.js';
const T = Date.UTC(2026, 11, 20, 12), D = 86400000;
const isl = (cities, id = 7) => ({ id, name: 'Alpha', x: 3, y: 4, cities });
const c = (id, level, extra = {}) => ({ id, name: 'T' + id, ownerId: 99, ownerName: 'Leech', level, state: '', ...extra });
test('first island sighting is a baseline, finds ownerId by name', () => {
  const r = newRecord('leech', T);
  assert.equal(observeIsland(r, isl([c(1, 10), c(2, 5, { ownerId: 5, ownerName: 'Other' })]), T), 1);
  assert.equal(r.ownerId, 99); assert.equal(r.log[0].baseline, true); assert.equal(townList(r).length, 1);
});
test('only changes are logged', () => {
  const r = newRecord('Leech', T);
  observeIsland(r, isl([c(1, 10)]), T);
  assert.equal(observeIsland(r, isl([c(1, 10)]), T + D), 0);
  assert.equal(observeIsland(r, isl([c(1, 11), c(3, 4)]), T + 2 * D), 2);
  assert.deepEqual(r.log.slice(1).map(e => e.type), ['town-level', 'town-new']);
  assert.equal(r.log[2].baseline, undefined);
});
test('state change and lost town', () => {
  const r = newRecord('Leech', T);
  observeIsland(r, isl([c(1, 10), c(2, 3)]), T);
  observeIsland(r, isl([c(1, 10, { state: 'vacation' })]), T + D);
  assert.deepEqual(r.log.slice(2).map(e => e.type), ['town-state', 'town-lost']);
  assert.equal(townList(r).length, 1);
});
test('a town on another island is not lost when a different island is seen', () => {
  const r = newRecord('Leech', T);
  observeIsland(r, isl([c(1, 10)], 7), T);
  observeIsland(r, isl([c(9, 4)], 8), T + D);
  assert.equal(townList(r).length, 2);
});
test('mine donations: baseline, then deltas, per day', () => {
  const r = newRecord('Leech', T);
  const mine = (d) => ({ kind: 'wood', level: 20, players: [{ name: 'Me', donated: 5 }, { name: 'Leech', donated: d, workers: 30 }, { name: 'Leech', donated: NaN }] });
  assert.equal(observeMine(r, mine(1000), { id: 7, name: 'Alpha' }, T), 1);
  assert.equal(observeMine(r, mine(1000), { id: 7, name: 'Alpha' }, T + 1000), 0);
  observeMine(r, mine(1500), { id: 7, name: 'Alpha' }, T + D);
  observeMine(r, mine(1800), { id: 7, name: 'Alpha' }, T + D + 1000);
  assert.deepEqual(donationPerDay(r), [{ day: '2026-12-21', delta: 800 }]);
  assert.equal(totalDonated(r), 1800);
  assert.match(describe(r.log[1]), /\+500/);
});
test('log is capped', () => {
  const r = newRecord('Leech', T);
  for (let i = 0; i < LOG_MAX + 20; i++) observeMine(r, { kind: 'wood', players: [{ name: 'Leech', donated: i }] }, { id: 1 }, T + i);
  assert.equal(r.log.length, LOG_MAX);
});
import { donationList, mineName } from '../../src/shared/playerTrack.js';
test('donations per mine kept with island and good', () => {
  const r = newRecord('Leech', T);
  observeMine(r, { kind: 'wood', level: 7, players: [{ name: 'Leech', donated: 10 }] }, { id: 1, name: 'A', x: 1, y: 2 }, T);
  observeMine(r, { kind: 'tradegood', level: 3, players: [{ name: 'Leech', donated: 99 }] }, { id: 1, name: 'A', x: 1, y: 2, tradegoodType: 3 }, T);
  assert.deepEqual(donationList(r).map(mineName), ['Crystal mine', 'Saw Mill']);
});
test('own donation and island total are kept for comparison', () => {
  const r = newRecord('Leech', T);
  observeMine(r, { kind: 'wood', players: [{ name: 'Me', donated: 30, own: true }, { name: 'Leech', donated: 10 }, { name: 'X', donated: 60 }] }, { id: 1 }, T);
  const d = Object.values(r.donations)[0];
  assert.equal(d.own, 30); assert.equal(d.total, 100);
});
import { islandPlayers } from '../../src/shared/playerTrack.js';
test('islandPlayers lists the other players, not the viewer', () => {
  const names = islandPlayers({ cities: [{ id: 1, ownerName: 'Me' }, { id: 2, ownerName: 'Bob' }], mine: { players: [{ name: 'Me', own: true }, { name: 'Bob' }, { name: 'Cy' }] } }, [1]);
  assert.deepEqual(names.sort(), ['Bob', 'Cy']);
});
test('alliance and plague changes are logged, avatar id kept', () => {
  const r = newRecord('Leech', T);
  observeIsland(r, isl([c(1, 10, { ownerAllyTag: 'VIP', ownerAllyId: 2 })]), T);
  observeIsland(r, isl([c(1, 10, { ownerAllyTag: 'XYZ', ownerAllyId: 3, plague: true })]), T + D);
  assert.deepEqual(r.log.filter(e => e.type === 'ally' || e.type === 'town-plague').map(e => e.type + (e.to === true ? ':on' : ':' + e.to)), ['ally:VIP', 'ally:XYZ', 'town-plague:on']);
  observeMine(r, { kind: 'wood', players: [{ name: 'Leech', donated: 1, avatarId: 99 }] }, { id: 1 }, T + D);
  assert.equal(r.avatarId, 99);
});
import { observeScores } from '../../src/shared/playerTrack.js';
test('score snapshots are kept only when a figure changes', () => {
  const r = newRecord('Leech', T);
  assert.equal(observeScores(r, { score: 100, builders: 60, research: 20, army: 10, gold: 5 }, T), 1);
  assert.equal(observeScores(r, { score: 100, builders: 60, research: 20, army: 10, gold: 5 }, T + 1000), 0);
  assert.equal(observeScores(r, { score: 130, builders: 60, research: 40, army: 10, gold: 5 }, T + D), 1);
  assert.equal(r.scores.length, 2);
  assert.match(describe(r.log[r.log.length - 1]), /\+30/);
});
import { observeHighscore } from '../../src/shared/playerTrack.js';
test('highscore snapshots per category, only on change', () => {
  const r = newRecord('Star Fleet', T);
  const d = (pos, points) => ({ category: 'donate', label: 'Donate', rows: [{ pos: 1, name: 'X', points: 9 }, { pos, name: 'star fleet', ally: 'AuLux', points }] });
  assert.equal(observeHighscore(r, d(1232, 217306), T), 1);
  assert.equal(observeHighscore(r, d(1232, 217306), T + 1000), 0);
  assert.equal(observeHighscore(r, d(1200, 230000), T + D), 1);
  assert.equal(r.highscore.donate.length, 2); assert.equal(r.hsLabels.donate, 'Donate');
  assert.equal(observeHighscore(r, { category: 'x', label: 'x', rows: [{ pos: 1, name: 'Other', points: 1 }] }, T), 0);
});

test('city view of a foreign town: buildings stored, later changes logged', () => {
  const r = newRecord('Leech', T);
  const view = (lv) => ({ city: { id: 13201, name: 'Pacifica', ownerName: 'leech', islandId: 7 }, buildings: [{ type: 'townHall', name: 'Town Hall', level: lv }, { type: 'warehouse', name: 'Warehouse', level: 30 }, { type: 'warehouse', name: 'Warehouse', level: 34 }] });
  assert.equal(observeCityView(r, view(26), T), 1);
  assert.equal(r.towns[13201].buildings.warehouse.level, 34);
  assert.equal(r.log.length, 0);
  assert.equal(observeCityView(r, view(26), T + 1), 0);
  assert.equal(observeCityView(r, view(27), T + 2), 1);
  assert.equal(describe(r.log[0]), 'Pacifica: Town Hall level 26 to 27');
  assert.equal(observeCityView(r, { ...view(1), city: { id: 5, name: 'X', ownerName: 'other' } }, T), 0);
});
test('a renamed player keeps one record: the same id under a new name merges the records', async () => {
    const { reconcileRenames, newRecord, recKey } = await import('../../src/shared/playerTrack.js');
    const old = Object.assign(newRecord('NordicRuler', 1000, 77), { state: 'friend', log: [{ t: 1, type: 'x' }], towns: { 5: { name: 'A', seen: 1 } } });
    const neu = Object.assign(newRecord('TheNorthman', 5000, 77), { self: true, auto: true, log: [{ t: 2, type: 'y' }], towns: { 5: { name: 'A', seen: 9 }, 6: { name: 'B', seen: 9 } } });
    const players = { 'name:nordicruler': old, 'name:thenorthman': neu };
    const done = reconcileRenames(players, [[77, 'TheNorthman', 'owner']], 9000);
    assert.ok(done.length >= 1);
    assert.deepEqual(Object.keys(players), ['id:77']);
    const r = players['id:77'];
    assert.equal(recKey(r), 'id:77');
    assert.equal(r.name, 'TheNorthman'); assert.equal(r.since, 1000); assert.equal(r.self, true);
    assert.deepEqual(Object.keys(r.towns).sort(), ['5', '6']); assert.equal(r.towns[5].seen, 9);
    assert.deepEqual(r.aliases, ['NordicRuler']);
    assert.equal(r.log.filter(e => e.type === 'rename').length, 1);
    assert.equal(reconcileRenames(players, [[77, 'TheNorthman', 'owner']]).length, 0);
});
test('a rename without a second record just renames and keeps the key', async () => {
    const { reconcileRenames, newRecord } = await import('../../src/shared/playerTrack.js');
    const players = { 'id:5': newRecord('Old', 1, 5) };
    reconcileRenames(players, [[5, 'New', 'owner']]);
    assert.deepEqual(Object.keys(players), ['id:5']); assert.equal(players['id:5'].name, 'New'); assert.deepEqual(players['id:5'].aliases, ['Old']);
});
test('rekey: old name-keyed records move to their id and same-id records merge', async () => {
    const { rekey, newRecord, findRecord } = await import('../../src/shared/playerTrack.js');
    const players = { nordicruler: newRecord('NordicRuler', 1000, 77), thenorthman: newRecord('TheNorthman', 5000, 77), other: newRecord('Other', 2000, 9), noid: newRecord('NoId', 3000) };
    rekey(players);
    assert.deepEqual(Object.keys(players).sort(), ['id:77', 'id:9', 'name:noid']);
    assert.equal(players['id:77'].name, 'TheNorthman');
    assert.equal(findRecord(players, { name: 'nordicruler' }), players['id:77']);   // an old name finds him as a label
    assert.equal(findRecord(players, { id: '77', name: 'whatever' }), players['id:77']);
    assert.equal(findRecord(players, { id: 12345, name: 'NoId' }), players['name:noid']);
});
test('a name-only record learns its id and moves; one with an old name joins the id record', async () => {
    const { reconcileRenames, rekey, newRecord } = await import('../../src/shared/playerTrack.js');
    const players = { 'name:bob': newRecord('Bob', 10) };
    reconcileRenames(players, [[42, 'Bob', 'owner']]);
    assert.deepEqual(Object.keys(players), ['id:42']); assert.equal(players['id:42'].ownerId, 42);
    Object.assign(players, { 'name:bobby': newRecord('Bobby', 20) });
    players['id:42'].aliases = ['Bobby'];
    rekey(players);
    assert.deepEqual(Object.keys(players), ['id:42']);
});
test('islandPlayerRefs: ids from the town list and the mine table, no duplicates', async () => {
    const { islandPlayerRefs } = await import('../../src/shared/playerTrack.js');
    const refs = islandPlayerRefs({ cities: [{ id: 1, ownerId: 9, ownerName: 'Me' }, { id: 2, ownerId: 7, ownerName: 'Bob' }], mine: { players: [{ name: 'Bob', avatarId: '7' }, { name: 'Zed', avatarId: '8' }, { name: 'Anon' }, { name: 'Bob' }] } }, [1]);
    assert.deepEqual(refs.map(r => [r.id, r.name]), [['7', 'Bob'], ['8', 'Zed'], [null, 'Anon']]);
});
test('observeMine finds the donor by avatar id even after a rename', () => {
    const r = Object.assign(newRecord('Old', T, 77), { avatarId: '77' });
    const mine = { kind: 'wood', level: 5, players: [{ name: 'NewName', avatarId: '77', donated: 500, workers: 4 }, { name: '', donated: null, workers: 2 }, { name: 'Other', avatarId: '5', donated: 9, workers: 1 }] };
    assert.equal(observeMine(r, mine, { id: 3 }, T), 1);
    assert.equal(r.donations['3:wood'].amount, 500); assert.equal(r.donations['3:wood'].workers, 6);
});
test('an island visit keeps what the city view saw inside the town', () => {
  const r = newRecord('Leech', T);
  observeIsland(r, isl([c(1, 10)]), T);
  observeCityView(r, { city: { id: 1, name: 'T1', ownerName: 'Leech', ownerId: 99, islandId: 7 }, buildings: [{ type: 'townHall', name: 'Town Hall', level: 10 }] }, T + 1);
  observeIsland(r, isl([c(1, 11)]), T + D);
  assert.equal(r.towns[1].level, 11);
  assert.equal(r.towns[1].buildings.townHall.level, 10);
  assert.equal(r.towns[1].bseen, T + 1);
});
test('merging records keeps the newer island sighting and the newer inside', async () => {
  const { mergeRecords } = await import('../../src/shared/playerTrack.js');
  const inside = { townHall: { name: 'Town Hall', level: 10 } };
  const a = Object.assign(newRecord('A', T, 99), { towns: { 1: { level: 10, seen: 1, bseen: 5, buildings: inside }, 2: { level: 3, seen: 9 } } });
  const b = Object.assign(newRecord('A', T, 99), { towns: { 1: { level: 11, seen: 9 }, 2: { level: 2, seen: 1, bseen: 4, buildings: inside } } });
  mergeRecords(a, b);
  assert.deepEqual([a.towns[1].level, a.towns[1].bseen, a.towns[1].buildings], [11, 5, inside]);
  assert.deepEqual([a.towns[2].level, a.towns[2].bseen, a.towns[2].buildings], [3, 4, inside]);
});
