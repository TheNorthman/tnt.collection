import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTroopMovements, troopsTo, unitIconUrl } from '../../src/ikariam/troopView.js';

// condensed from the real reply of 2026-12-22 (one cook deployed Korsør -> København, one wine freighter)
const params = { currentTime: 1797926185, militaryAndFleetMovements: [
    { event: { id: 15273235, type: 'army', mission: 11, missionText: 'Deploy troops (underway)', missionIconClass: 'deployarmy', isReturning: 0 }, eventTime: 1797926677, army: { amount: 1, units: [{ cssClass: 'cook', amount: '1' }] }, fleet: { amount: 0, ships: [] }, resources: [], isOwnArmyOrFleet: true, isHostile: false,
      origin: { name: 'Korsør', avatarId: 101448, avatarName: 'TheNorthman', cityId: 13199, islandId: 4144 }, target: { name: 'København', avatarId: 101448, avatarName: 'TheNorthman', islandId: 4144, cityId: 13196 } },
    { event: { id: 15270408, type: 'fleet', mission: 1, missionText: 'Transport (underway)', missionIconClass: 'transport', isReturning: 0 }, eventTime: 1797940750, army: { amount: 0, units: [] }, fleet: { amount: 1, ships: [{ cssClass: 'ship_freighter', amount: '1' }] }, resources: [{ cssClass: 'resource_icon wine', amount: '53,000' }], isOwnArmyOrFleet: true, isHostile: false,
      origin: { name: 'Svendborg', avatarId: 101448, cityId: 13201, islandId: 4144 }, target: { name: 'Århus', avatarId: 101448, islandId: 4144, cityId: 13200 } } ] };
const reply = [['updateGlobalData', {}], ['changeView', ['militaryAdvisor', '<div/>', { viewScriptUrl: 'x.js', viewScriptParams: params }]]];

test('reads the events of the General\'s list', () => {
    const r = parseTroopMovements(reply);
    assert.equal(r.events.length, 2);
    const d = r.events[0];
    assert.equal(d.mission, 'deployarmy'); assert.equal(d.soldiers, 1); assert.equal(d.inSec, 492);
    assert.deepEqual([d.from.id, d.to.id, d.to.name], [13199, 13196, 'København']);
    assert.equal(r.events[1].warShips, 0); assert.equal(r.events[1].resources[0].n, 53000);
});
test('other replies give nothing', () => {
    assert.equal(parseTroopMovements([['changeView', ['city', '<div/>']]]), null);
    assert.equal(parseTroopMovements(null), null);
});
test('troopsTo lists own soldiers on their way to a town, not goods', () => {
    const now = 1000, store = { events: parseTroopMovements(reply).events.map(e => ({ ...e, arriveAt: now + e.inSec * 1000 })) };
    const t = troopsTo(store, 13196, now);
    assert.equal(t.length, 1); assert.equal(t[0].units.count, 1); assert.equal(t[0].other.name, 'Korsør');
    assert.equal(troopsTo(store, 13200, now).length, 0);
    assert.equal(troopsTo(store, 13196, now + 600000).length, 0);
});
test('unit pictures from the game class names', () => {
    assert.match(unitIconUrl('cook'), /y60_cook_faceright\.png$/);
    assert.match(unitIconUrl('phalanx'), /phalanx/);
    assert.match(unitIconUrl('ship_ram'), /ship_ram_faceright/);
    assert.equal(unitIconUrl('nothing'), null);
});

test('a loading deployment is marked: its eventTime is the end of loading, not the arrival', () => {
    const r = parseTroopMovements([['changeView', ['militaryAdvisor', '<div/>', { viewScriptParams: { currentTime: 100, militaryAndFleetMovements: [
        { event: { id: 1, type: 'army', missionText: 'Deploy troops (loading)', missionState: 1, missionIconClass: 'deployarmy' }, eventTime: 160, army: { units: [{ cssClass: 'gyrocopter', amount: '90' }] }, fleet: { ships: [] }, isOwnArmyOrFleet: true, origin: { cityId: 1 }, target: { cityId: 2 } }] } }]]]);
    assert.equal(r.events[0].loading, true);
    assert.equal(parseTroopMovements(reply).events[0].loading, false);
});
