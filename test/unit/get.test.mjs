import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { createBus } = await import('../../src/core/bus.js');
const { createObserver } = await import('../../src/ikariam/observer.js');
const { createGetters } = await import('../../src/ikariam/get.js');

const header = (id, wood) => ({
  gold: '100', ambrosia: 2, income: 5, upkeep: 1, scientistsUpkeep: -3, godGoldResult: 0,
  freeTransporters: 1, maxTransporters: 2, relatedCity: { owncity: 1 },
  currentResources: { resource: wood, 1: 10, 2: 20, 3: 30, 4: 40, population: 50, citizens: 5 }, maxResources: { resource: 1000, 1: 1000, 2: 1000, 3: 1000, 4: 1000 },
  resourceProduction: 0.5, tradegoodProduction: 0.1, producedTradegood: 3, wineSpendings: 7,
  cityDropdownMenu: { city_1: { id: 1, name: 'One', coords: '[1:1] ', tradegood: 3, relationship: 'ownCity' }, city_2: { id: 2, name: 'Two', coords: '[2:2] ', tradegood: 1, relationship: 'ownCity' }, selectedCity: `city_${id}` }
});
const bg = (id, name) => ({ id, name, ownerId: 9, position: [{ building: 'townHall', name: 'Town Hall', level: 2, isBusy: false, canUpgrade: false, isMaxLevel: false }, { building: 'buildingGround land' }] });
const reply = (id, wood, name) => [['updateGlobalData', { headerData: header(id, wood), backgroundData: bg(id, name) }], ['changeView', ['city', '', []]]];

const rig = () => { const obs = createObserver({ bus: createBus(), now: (() => { let t = 0; return () => ++t; })() }); return { obs, api: createGetters(obs) }; };

test('before anything is observed everything reads null and is.ready is false', () => {
  const { api } = rig();
  assert.equal(api.is.ready(), false);
  assert.equal(api.get.city.current(), null);
  assert.equal(api.get.city.resources(), null);
  assert.equal(api.get.player.finances(), null);
});

test('current city getters: canonical names, stale false, frozen, numbers as numbers', () => {
  const { obs, api } = rig(); obs.observe(reply(1, 300, 'One'));
  const r = api.get.city.resources();
  assert.deepEqual({ ...r, max: undefined }, { wood: 300, wine: 10, marble: 20, crystal: 30, sulfur: 40, population: 50, citizens: 5, max: undefined, observedAt: r.observedAt, stale: false });
  assert.equal(r.max.wood, 1000);
  assert.ok(Object.isFrozen(r) && Object.isFrozen(r.max));
  assert.throws(() => { 'use strict'; r.wood = 1; }, TypeError);
  assert.equal(api.get.player.finances().gold, 100);
  assert.deepEqual(api.get.city.production(), { wood: 0.5, tradegood: 0.1, tradegoodType: 'crystal', wineSpending: 7, bonus: { wood: { god: null, adVideo: null, premium: null }, tradegood: { god: null, adVideo: null, premium: null } }, observedAt: api.get.city.production().observedAt, stale: false });
  assert.deepEqual(api.get.city.current(), { id: 1, own: true });
  assert.deepEqual(api.get.city.list().map(c => [c.id, c.name, c.coords, c.own]), [[1, 'One', '[1:1] ', true], [2, 'Two', '[2:2] ', true]]);
  assert.deepEqual(api.get.military.transporters().free, 1);
});

test('buildings group by type and report construction', () => {
  const { obs, api } = rig(); obs.observe(reply(1, 300, 'One'));
  const b = api.get.city.buildings();
  assert.deepEqual(b.byType.townHall, [{ position: 0, level: 2, underConstruction: false, upgradable: false, completedAt: null }]);
  assert.equal(b.hasConstruction, false);
  assert.deepEqual(Object.keys(api.get.city.buildings(1, { types: ['port'] }).byType), []);
});

test('another own city keeps its last snapshot and is marked stale; unseen cities read null', () => {
  const { obs, api } = rig();
  obs.observe(reply(1, 300, 'One'));
  obs.observe(reply(2, 999, 'Two'));
  assert.equal(api.get.city.current().id, 2);
  const one = api.get.city.resources(1);
  assert.equal(one.wood, 300); assert.equal(one.stale, true);
  assert.equal(api.get.city.resources().wood, 999);
  assert.equal(api.get.city.resources(1).stale, true);
  assert.equal(api.get.city.core(1).name, 'One');
  assert.equal(api.get.city.resources(77), null);
});

test('a later failed parse does not change what getters return', () => {
  const { obs, api } = rig(); obs.observe(reply(1, 300, 'One'));
  obs.observe([['updateGlobalData', { headerData: 'garbage' }]]);
  assert.equal(api.get.city.resources().wood, 300);
});

test('current city resources use the live source when given; other cities and failures fall back to the snapshot', () => {
  const obs = createObserver({ bus: createBus() });
  let liveVal = { wood: 305, population: 51.5 };
  const api = createGetters(obs, { resources: () => liveVal });
  obs.observe(reply(1, 300, 'One'));
  let r = api.get.city.resources();
  assert.equal(r.wood, 305); assert.equal(r.population, 51.5); assert.equal(r.wine, 10);   // live overrides only what it has
  obs.observe(reply(2, 999, 'Two'));
  liveVal = { wood: 1000 };
  assert.equal(api.get.city.resources(2).wood, 1000);
  assert.equal(api.get.city.resources(1).wood, 300);          // not current: snapshot, stale
  liveVal = null;
  assert.equal(api.get.city.resources(2).wood, 999);
  const boom = createGetters(obs, { resources: () => { throw new Error('x'); } });
  assert.equal(boom.get.city.resources(2).wood, 999);
});

test('an upgrade in progress (shape recorded from a real reply): type is split from the CSS class and construction is detected', () => {
  const { obs, api } = rig();
  const b = bg(1, 'One');
  b.underConstruction = 7; b.startUpgradeTime = 1000; b.endUpgradeTime = 1220;
  b.position = [{ building: 'townHall', level: 3, isBusy: false, canUpgrade: false },
    ...Array.from({ length: 6 }, () => ({ building: 'buildingGround land' })),
    { building: 'warehouse constructionSite', name: 'Warehouse', level: 1, isBusy: false, canUpgrade: true, completed: 1220 }];
  obs.observe([['updateGlobalData', { headerData: header(1, 300), backgroundData: b }]]);
  const r = api.get.city.buildings();
  assert.deepEqual(Object.keys(r.byType).sort(), ['townHall', 'warehouse']);   // not "warehouse constructionSite"
  assert.deepEqual(r.byType.warehouse, [{ position: 7, level: 1, underConstruction: true, upgradable: true, completedAt: 1220 }]);
  assert.equal(r.hasConstruction, true);
  assert.equal(api.get.city.core().underConstruction, 7);
});

test('city list carries the trade good', () => {
  const { obs, api } = rig(); obs.observe(reply(1, 300, 'One'));
  assert.deepEqual(api.get.city.list().map(c => c.tradegood), [3, 1]);
});

const garrison = (land, sea) => ['updateTemplateData', { js_TownHallGarrisonLimitLand: { text: 750 }, js_TownHallGarrisonLimitSea: { text: 200 }, js_GarrisonLand: { text: land }, js_GarrisonSea: { text: sea } }];

test('troops reply (real shape: updateTemplateData garrison totals) is filed under the selected own city', () => {
  const { obs, api } = rig(); obs.observe(reply(1, 300, 'One'));
  assert.equal(api.get.military.city(1), null);                    // never seen: null, not 0
  obs.observe([['updateGlobalData', { headerData: header(1, 300) }], ['changeView', ['cityMilitary', '<div/>', []]], garrison(18, 1)]);
  const m = api.get.military.city(1);
  assert.deepEqual([m.units, m.ships, m.unitsLimit, m.shipsLimit, m.stale], [18, 1, 750, 200, false]);
  obs.observe([['updateGlobalData', { headerData: header(2, 300) }], ['changeView', ['cityMilitary', '<div/>', []]], garrison(0, 0)]);
  assert.equal(api.get.military.city(2).units, 0);                 // a real zero stays 0
  const first = api.get.military.city(1);
  assert.equal(first.units, 18); assert.equal(first.stale, true);  // other city keeps its last value, marked stale
});

test('garrison data without both totals is ignored', () => {
  const { obs, api } = rig(); obs.observe(reply(1, 300, 'One'));
  obs.observe([['updateGlobalData', { headerData: header(1, 300) }], ['updateTemplateData', { js_GarrisonLand: { text: 5 } }]]);
  assert.equal(api.get.military.city(1), null);
});

// Town Hall view: values recorded from a real account (text with thousands commas and signs), 2026-12-17.
const townHallTpl = { js_TownHallMaxInhabitants: { text: '4,800' }, js_TownHallOccupiedSpace: { text: '4,800' }, js_TownHallGarrisonLimitLand: { text: '3,750' }, js_TownHallActionPointsAvailable: { text: '12' }, js_TownHallPopulationGrowthValue: { text: '0.00' }, js_TownHallIncomeGoldValue: { text: '7,569' }, js_TownHallCorruption: { text: '0%' }, js_TownHallHappinessLargeValue: { text: '29' }, js_TownHallHappinessLargeText: { text: 'neutral' }, js_TownHallPopulationGraphScientistsResearchCost: { text: '-722' }, js_TownHallPopulationGraphCitizensGoldProduction: { text: '+8,293' }, js_TownHallSatisfactionOverviewWineBoniServeBonusValue: { text: '+2,328' } };

test('Town Hall view is filed under the selected own city (net gold, satisfaction, bonuses)', () => {
  const { obs, api } = rig(); obs.observe(reply(1, 300, 'One'));
  assert.equal(api.get.city.townHall(1), null);
  obs.observe([['updateGlobalData', { headerData: header(1, 300) }], ['changeView', ['townHall', '<div/>', []]], ['updateTemplateData', townHallTpl]]);
  const t = api.get.city.townHall(1);
  assert.deepEqual([t.housing, t.netGold, t.satisfaction, t.mood, t.corruption, t.researchCost, t.citizensGold, t.bonus.wine, t.growth], [4800, 7569, 29, 'neutral', 0, -722, 8293, 2328, 0]);
  assert.equal(api.get.city.townHall(2), null);
});
