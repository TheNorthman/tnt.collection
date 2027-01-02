import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.location = { hostname: 's1-xx.ikariam.gameforge.com' };
globalThis.ikariam = {};
globalThis.__body = 'city';
const extend = (deep, t, ...src) => Object.assign(t, ...src.map(x => JSON.parse(JSON.stringify(x))));
globalThis.$ = Object.assign((sel) => (sel === 'body' ? { attr: () => globalThis.__body } : { length: 0 }), { extend, each: (o, f) => Object.entries(o).forEach(([k, v]) => f(k, v)) });
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/bus.js'); await import('../../src/core/store.js');
tnt.core.debug = { log() {}, warn() {}, error() {} };
await import('../../src/core/data.js');
await import('../../src/ikariam/hook-observe.js');
await import('../../src/ikariam/get.js');
await import('../../src/modules/resourceOverview/dataCollector.js');
const { town } = await import('../../src/modules/resourceOverview/towns.js');
tnt.core.storage = { save() { tnt.__saved = (tnt.__saved || 0) + 1; } };
tnt.citySwitcher = { isActive: false };
tnt.data.storage = { city: {}, foreign: {}, spy: {} };

// what src/ikariam does on every reply (hook-observe): file the own town's figures and buildings in the data store
const { createCityStore } = await import('../../src/ikariam/cityStore.js');
const cityStore = createCityStore({ facts: tnt.ikariam.facts });
tnt.core.bus.on('ikariam:city.refreshed', (e) => {
  const o = tnt.ikariam.observer;
  for (const id of new Set([e.payload.cityId, o.snapshot().cityId])) if (o.ownCityIds().map(Number).includes(Number(id))) cityStore.record(id, o.cityData(id));
});
const own = (id) => tnt.ikariam.get.city.own(id);

const list = { city_1: { id: 1, name: 'One', coords: '[1:1] ', tradegood: 3, relationship: 'ownCity' }, city_2: { id: 2, name: 'Two', coords: '[2:2] ', tradegood: 1, relationship: 'ownCity' } };
const header = (id, wood, over = {}) => ({
  gold: '100', ambrosia: 2, income: 5, upkeep: 1, scientistsUpkeep: -3, godGoldResult: 0, relatedCity: { owncity: 1 },
  currentResources: { resource: wood, 1: 10, 2: 20, 3: 30, 4: 40, population: 50, citizens: 5 }, maxResources: { resource: 1000, 1: 1000, 2: 1000, 3: 1000, 4: 1000 },
  resourceProduction: 0.5, tradegoodProduction: 0.1, producedTradegood: 3, wineSpendings: 0,
  cityDropdownMenu: { ...list, selectedCity: `city_${id}` }, ...over
});
const bg = (id, over = {}) => ({
  id, name: `City${id}`, ownerId: 9, isCapital: id === 1, islandId: 7, underConstruction: -1, endUpgradeTime: 0,
  position: [{ building: 'townHall', name: 'Town Hall', level: 2, isBusy: false, canUpgrade: true, isMaxLevel: false }, { building: 'buildingGround land' }], ...over
});
const observe = (r) => tnt.ikariam.observer.observe(r);
const lvl = (id) => own(id)?.buildings?.townHall?.[0]?.level;
const counts = () => tnt.ikariam.troopStore.of(1);

test('own city is stored from reply data, buildings from the reply', () => {
  observe([['updateGlobalData', { headerData: header(1, 300), backgroundData: bg(1) }], ['changeView', ['city', '', []]]]);
  tnt.dataCollector.update();
  const c = own(1);
  assert.equal(town(1).wood, 300);
  assert.equal(c.wood, undefined);                                     // the record holds no figures
  assert.equal(lvl(1), 2);
  assert.equal(c.isCapital, true);
  assert.equal(c.islandId, 7);
  assert.equal(c.constructionEnd, null);
});

test('outside city view the stored buildings are kept and refreshed from the reply data', () => {
  globalThis.__body = 'island';
  observe([['updateGlobalData', { headerData: header(1, 310), backgroundData: { id: 5, islandId: 5, cities: [{ id: 1, name: 'One' }] } }]]);
  tnt.dataCollector.update();
  assert.equal(town(1).wood, 310);
  assert.equal(lvl(1), 2);                                             // not wiped
  globalThis.__body = 'city';
});

test('a header-less background reply updates buildings and construction of the right city', () => {
  const later = Math.floor(Date.now() / 1000) + 600;
  const pos = [{ building: 'townHall constructionSite', name: 'Town Hall', level: 2, isBusy: false, canUpgrade: true, isMaxLevel: false, completed: later }, { building: 'buildingGround land' }];
  observe([['updateBackgroundData', bg(1, { underConstruction: 0, endUpgradeTime: later, position: pos })]]);
  tnt.dataCollector.update();
  const c = own(1);
  assert.equal(c.hasConstruction, true);
  assert.equal(c.constructionEnd, later * 1000);
  assert.equal(town(1).wood, 310);                                         // resources untouched
});

test('a foreign city background without header never touches an own city record', () => {
  const before = JSON.stringify(own(1).buildings);
  observe([['updateBackgroundData', bg(445, { name: 'Far', position: [] })]]);
  tnt.dataCollector.update();
  assert.equal(JSON.stringify(own(1).buildings), before);
  assert.equal(own(445), undefined);
});

test('the dropdown list updates name, coordinates and trade good of stored cities that are not current', () => {
  globalThis.__body = 'city';
  tnt.data.storage.city[2] = { name: 'old', cityIslandCoords: '[0:0]', producedTradegood: 4, buildings: { townHall: [{ level: 5 }] } };
  observe([['updateGlobalData', { headerData: header(1, 320), backgroundData: bg(1) }]]);
  tnt.dataCollector.update();
  const c2 = own(2);
  assert.equal(c2.name, 'Two');
  assert.equal(c2.cityIslandCoords, '[2:2]');
  assert.equal(c2.producedTradegood, 1);
  assert.equal(c2.buildings.townHall[0].level, 5);                     // other fields kept
  assert.equal(own(2).wood, undefined);
});

test('island mine levels are stored once per island by coordinates and shared by the cities there', () => {
  tnt.data.storage.island = {};
  tnt.data.storage.city[4] = { name: 'Four', cityIslandCoords: '[12:97] ' };
  tnt.data.storage.city[3] = { name: 'Three', cityIslandCoords: '[12:97]' };
  const isl = { id: 5691, type: 1, name: 'Untitia', islandId: 5691, islandXCoord: '12', islandYCoord: '97', tradegood: 3, resourceLevel: '15', tradegoodLevel: '11', wonder: '1', wonderLevel: '4', tradegoodEndUpgradeTime: 0, resourceEndUpgradeTime: 0, cities: [{ id: 445, name: 'Far', ownerId: 3, level: 7 }] };
  observe([['updateGlobalData', { headerData: header(1, 300), backgroundData: isl }]]);
  tnt.dataCollector.update();
  const rec = tnt.data.storage.island['12:97'];
  assert.equal(rec.woodLevel, 15);
  assert.equal(rec.tradegoodLevel, 11);
  assert.equal(rec.tradegoodType, 3);
  assert.deepEqual(tnt.dataCollector.islandOfCity(4), tnt.dataCollector.islandOfCity(3));
  assert.equal(tnt.dataCollector.islandOfCity(3).woodLevel, 15);
  // an unchanged island is not written again; a level change is
  const saves = tnt.__saved; tnt.dataCollector.collectIsland();
  assert.equal(tnt.__saved, saves);
  observe([['updateGlobalData', { headerData: header(1, 300), backgroundData: { ...isl, tradegoodLevel: '12' } }]]);
  tnt.dataCollector.update();
  assert.equal(tnt.data.storage.island['12:97'].tradegoodLevel, 12);
  assert.equal(tnt.data.storage.island['12:97'].woodLevel, 15);
});

test('military columns: units and ships come from the troops reply, an unseen city keeps null, later replies update', () => {
  observe([['updateGlobalData', { headerData: header(1, 300), backgroundData: bg(1) }], ['changeView', ['city', '', []]]]);
  tnt.dataCollector.update();
  assert.equal(counts().militaryUnits, null);
  assert.equal(counts().navy, null);
  observe([['updateGlobalData', { headerData: header(1, 300) }], ['changeView', ['cityMilitary', '', []]],
    ['updateTemplateData', { js_GarrisonLand: { text: 18 }, js_GarrisonSea: { text: 1 } }]]);
  tnt.dataCollector.update();
  assert.equal(counts().militaryUnits, 18);
  assert.equal(counts().navy, 1);
});

const troopTable = (kind, codes, cells) => `<table class="table01 center militaryList fixed"><tr class="title_img_row"><th></th>`
  + codes.map(c => `<th><div class="${kind} ${c}"></div></th>`).join('') + `</tr><tr class="count"><td>Me</td>` + cells.map(c => `<td>${c} </td>`).join('') + `</tr></table>`;
const troopsHtml = `<div id="tabUnits"><div class="contentBox01h">${troopTable('army', ['s315', 's301'], ['4', '14'])}</div></div>`
  + `<div id="tabShips"><div class="contentBox01h">${troopTable('fleet', ['s211', 's210'], ['-', '1'])}</div></div>`;

test('per unit counts: stored per city from the troops reply, kept when unseen, summed in totals, totals summed', () => {
  observe([['updateGlobalData', { headerData: header(1, 300), backgroundData: bg(1) }], ['changeView', ['city', '', []]]]);
  tnt.dataCollector.update();
  assert.equal(counts().army, null);
  observe([['updateGlobalData', { headerData: header(1, 300) }], ['changeView', ['cityMilitary', troopsHtml, []]],
    ['updateTemplateData', { js_GarrisonLand: { text: 18 }, js_GarrisonSea: { text: 1 } }]]);
  tnt.dataCollector.update();
  assert.deepEqual(counts().army, { s315: 4, s301: 14 });
  assert.deepEqual(counts().fleet, { s211: 0, s210: 1 });
  // a later reply without the troops keeps the stored counts
  observe([['updateGlobalData', { headerData: header(1, 310), backgroundData: bg(1) }]]);
  tnt.dataCollector.update();
  assert.deepEqual(counts().army, { s315: 4, s301: 14 });
  assert.deepEqual(tnt.dataCollector.calculateTotals().army, { s315: 4, s301: 14 });
});

test('the seen upgrade cost is stored per building slot and dropped once that level is reached', async () => {
  const nextRun = () => new Promise(r => setTimeout(r, 0));   // towns.js asks the API once per run
  globalThis.__body = 'city';
  const box = (n) => `<div id="buildingUpgrade"><a href="?action=UpgradeExistingBuilding&cityId=1&position=0&level=2"></a><h4>Needed for level ${n}:</h4><ul class="resources "><li class="wood " title="Building material: 120"><span class="accesshint">Building material: </span>120</li><li class="time"><span class="accesshint">Building time: </span>5m</li></ul></div><div id="informationSidebar"></div>`;
  const noConstruction = bg(1, { position: [{ building: 'townHall', name: 'Town Hall', level: 2, isBusy: false, canUpgrade: true, isMaxLevel: false }, { building: 'buildingGround land' }] });
  observe([['updateGlobalData', { headerData: header(1, 330), backgroundData: noConstruction }], ['changeView', ['townHall', box(3), []]]]);
  tnt.dataCollector.update();
  const cost = town(1).buildingCosts?.[0];
  assert.deepEqual([cost.type, cost.level, cost.wood, cost.time], ['townHall', 3, 120, '5m']);
  // a reply without a new view keeps it
  observe([['updateGlobalData', { headerData: header(1, 331), backgroundData: noConstruction }]]);
  tnt.dataCollector.update();
  await nextRun();
  assert.equal(town(1).buildingCosts[0].wood, 120);
  // the building reaches level 3: the cost for level 3 is dropped
  observe([['updateGlobalData', { headerData: header(1, 332), backgroundData: bg(1, { position: [{ building: 'townHall', name: 'Town Hall', level: 3, isBusy: false, canUpgrade: true, isMaxLevel: false }, { building: 'buildingGround land' }] }) }]]);
  tnt.dataCollector.update();
  await nextRun();
  assert.equal(town(1).buildingCosts, undefined);
});

test('a town needs no record: the data store keeps it, and a mark taken off after a send stays off', async () => {
  tnt.data.storage.city = {};
  observe([['updateGlobalData', { headerData: header(1, 300), backgroundData: bg(1) }]]);
  await new Promise(r => setTimeout(r, 0));
  assert.ok(tnt.ikariam.get.city.ownIds().includes('1'));
  assert.equal(own(1).buildings.townHall[0].upgradable, true);
  assert.deepEqual(tnt.data.storage.city, {});
  const { createTownFacts } = await import('../../src/ikariam/townFacts.js');
  createTownFacts({ facts: tnt.ikariam.facts }).cleared(1, ['0'], Date.now() + 1000);
  await new Promise(r => setTimeout(r, 0));
  assert.equal(own(1).buildings.townHall[0].upgradable, false);
});
