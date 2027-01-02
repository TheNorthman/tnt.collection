import test from 'node:test';
import assert from 'node:assert/strict';
import { withOwnTowns } from './ownTowns.mjs';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.location = { hostname: 's1-xx.ikariam.gameforge.com' };
globalThis.ikariam = {};
globalThis.$ = Object.assign(() => ({}), { extend: (d, t, ...s) => Object.assign(t, ...s) });
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/bus.js'); await import('../../src/core/store.js');
tnt.core.debug = { log() {}, warn() {}, error() {} };
await import('../../src/core/data.js');
await import('../../src/core/settings.js');
await import('../../src/modules/resourceOverview/tableBuilder.js');
tnt.core.storage = { save() {} };
tnt.citySwitcher = { isActive: false, visitedCities: [] };
tnt.ikariam = { get: { city: { current: () => ({ id: 1 }) } } };
withOwnTowns(tnt);
tnt.utils = { calculateProduction: () => ({ wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0 }) };
tnt.dataCollector = {
  sortCities: () => ['1'], getIcon: () => '<i></i>', checkMinMax: () => '',
  cityNetGold: () => 12,
  islandOfCity: () => ({ woodLevel: 5, tradegoodLevel: 6, tradegoodType: 2 }),
  calculateTotals: () => ({ population: 1, citizens: 1, wood: 1, wine: 1, marble: 1, crystal: 1, sulfur: 1, netGold: 12, militaryUnits: null, navy: null, army: {}, fleet: {} }),
  getIcon: () => '<i></i>'
};
const city = { population: 10, citizens: 5, wood: 1, wine: 2, marble: 3, crystal: 4, sulfur: 5, producedTradegood: 1, buildings: {} };
const fresh = () => { tnt.data.storage = { settings: {}, city: { 1: { ...city } } }; };

test('toggling a never-stored on-by-default setting turns it OFF (was: stayed on)', () => {
  fresh();
  assert.equal(tnt.settings.toggle('cityShowResourcesWoods'), false);
  assert.equal(tnt.settings.getResourceDisplaySettings().showWood, false);
});

test('initDefaults stores defaults for missing keys and keeps existing values', () => {
  fresh();
  tnt.data.storage.settings.cityShowNavy = false;
  tnt.settings.initDefaults();
  assert.equal(tnt.settings.get('cityShowMines'), true);
  assert.equal(tnt.settings.get('cityShowNavy'), false);
});

const rowCells = (html) => (html.match(/<tr data-city-id[\s\S]*?<\/tr>/) || [''])[0].match(/<td/g).length;
const headers = (html) => (html.match(/class="tnt_category_header tnt_group_header"[^>]*>([^<]+)</g) || []).map(x => x.replace(/.*>/, '').replace('<', ''));

test('all on: every group and column is rendered', () => {
  fresh();
  const html = tnt.tableBuilder.buildResourceTable();
  assert.deepEqual(headers(html), ['City Info', 'Resources', 'Military', 'Mines']);
  assert.equal(rowCells(html), 1 + 1 + 5 + 5 + 2 + 2 + 1);   // + the Scientists column
});

test('each unchecked option removes its column, header cell and total', () => {
  fresh();
  Object.assign(tnt.data.storage.settings, { cityShowResourcesWoods: false, cityShowResourcesWine: false, cityShowResourcesMarble: false,
    cityShowResourcesCrystal: false, cityShowResourcesSulfur: false, cityShowResourcesGold: false, cityShowScientists: false, cityShowSpecialty: false, cityShowHappiness: false, cityShowMilitaryUnits: false, cityShowNavy: false, cityShowMines: false });
  const html = tnt.tableBuilder.buildResourceTable();
  assert.deepEqual(headers(html), ['City Info']);              // Resources, Military, Mines groups gone
  assert.equal(rowCells(html), 1 + 1 + 2);                     // name, town hall, population, citizens
  assert.equal(html.includes('tnt_mine_wood'), false);
  const total = html.match(/<td class="tnt_total[^"]*"[^>]*>Total[\s\S]*<\/tr>/)[0];
  assert.equal((total.match(/<td/g) || []).length, 1 + 1 + 2); // totals row has the same number of cells
});

test('Gold column: net gold per town and in the totals row, switchable', () => {
  fresh();
  let html = tnt.tableBuilder.buildResourceTable();
  assert.match(html, /<td class="tnt_gold[^"]*"[^>]*>\+12<\/td>/);
  assert.ok(html.includes('data-resource="gold"'));
  tnt.data.storage.settings.cityShowResourcesGold = false;
  html = tnt.tableBuilder.buildResourceTable();
  assert.equal(html.includes('tnt_gold'), false);
});

test('Specialty column: icon of the building in position 10, click data, switchable', () => {
  fresh();
  tnt.data.storage.city[1].buildings = { temple: [{ position: '10', level: 7, name: 'temple' }], warehouse: [{ position: '3', level: 2, name: 'warehouse' }] };
  let html = tnt.tableBuilder.buildResourceTable();
  const cell = html.match(/<td class="tnt_specialty[^"]*"[^>]*>[\s\S]*?<\/td>/)[0];
  assert.match(cell, /data-open-position="10"/);
  assert.match(cell, /data-open-view="temple"/);
  assert.match(cell, /temple_l\.png/);
  assert.ok(html.includes('data-resource="specialty"'));
  tnt.data.storage.settings.cityShowSpecialty = false;
  html = tnt.tableBuilder.buildResourceTable();
  assert.equal(html.includes('tnt_specialty'), false);
});

test('Happiness column: satisfaction from the Town Hall view, ? when unseen, switchable', () => {
  fresh();
  let html = tnt.tableBuilder.buildResourceTable();
  assert.match(html, /<td class="tnt_happiness[^"]*"[^>]*>\?<\/td>/);
  tnt.data.storage.city[1].townHall = { satisfaction: 4210, mood: 'euphoric' };
  html = tnt.tableBuilder.buildResourceTable();
  assert.match(html, /<td class="tnt_happiness[^"]*"[^>]*data-cityinfo="happiness"[^>]*>(?:<img[^>]*ecstatic\.png[^>]*> )4,?210<\/td>/);
  assert.ok(html.includes('data-resource="happiness"'));
  assert.match(html, /<span[^>]*data-cityinfo="happinessHeader"[^>]*><img[^>]*ecstatic\.png/);
  tnt.data.storage.settings.cityShowHappiness = false;
  assert.equal(tnt.tableBuilder.buildResourceTable().includes('tnt_happiness'), false);
});

test('only the mines group can be switched off on its own', () => {
  fresh();
  tnt.data.storage.settings.cityShowMines = false;
  const html = tnt.tableBuilder.buildResourceTable();
  assert.deepEqual(headers(html), ['City Info', 'Resources', 'Military']);
});

// ---- column group order (drag and drop, saved in settings) ----
const { applyGroupOrder, moveGroup, sortColumnsByGroup } = await import('../../src/modules/resourceOverview/groupOrder.js');

test('applyGroupOrder: saved order first, unknown dropped, missing appended', () => {
  assert.deepEqual(applyGroupOrder(['a', 'b', 'c'], ['c', 'x', 'a', 'c']), ['c', 'a', 'b']);
  assert.deepEqual(applyGroupOrder(['a', 'b'], undefined), ['a', 'b']);
});

test('moveGroup moves a group to the target place', () => {
  assert.deepEqual(moveGroup(['a', 'b', 'c', 'd'], 'a', 'c'), ['b', 'c', 'a', 'd']);
  assert.deepEqual(moveGroup(['a', 'b', 'c', 'd'], 'd', 'b'), ['a', 'd', 'b', 'c']);
  assert.deepEqual(moveGroup(['a', 'b'], 'a', 'zz'), ['a', 'b']);
});

test('sortColumnsByGroup keeps column order inside a group', () => {
  const cols = [{ k: 1, g: 'x' }, { k: 2, g: 'x' }, { k: 3, g: 'y' }];
  assert.deepEqual(sortColumnsByGroup(cols, ['y', 'x'], c => c.g).map(c => c.k), [3, 1, 2]);
});

test('resource table follows the saved group order (header and every row)', () => {
  fresh();
  tnt.data.storage.settings.resourceGroupOrder = ['mines', 'military', 'resources', 'cityInfo'];
  const html = tnt.tableBuilder.buildResourceTable();
  assert.deepEqual(headers(html), ['Mines', 'Military', 'Resources', 'City Info']);
  const row = html.match(/<tr data-city-id[\s\S]*?<\/tr>/)[0];
  assert.ok(row.indexOf('tnt_mine_wood') < row.indexOf('tnt_military_units'));
  assert.ok(row.indexOf('tnt_military_units') < row.indexOf('tnt_wood'));
  assert.ok(row.indexOf('tnt_wood') < row.indexOf('tnt_population'));
  assert.equal(rowCells(html), 1 + 1 + 5 + 5 + 2 + 2 + 1);   // + the Scientists column
});

test('building table groups follow the saved order', async () => {
  const { TNT_BUILDING_DEFINITIONS: defs } = await import('../../src/ikariam/static/buildings.js');
  const cats = [...new Set(defs.map(d => d.category))];
  assert.ok(cats.length >= 2);
  const pick = cats.map(c => defs.find(d => d.category === c));
  fresh();
  tnt.dataCollector.getMergedBuildingColumns = () => pick;
  tnt.dataCollector.calculateBuildingTotals = () => ({});
  const label = (c) => c.replace(/([A-Z])/g, ' $1').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  assert.deepEqual(headers(tnt.tableBuilder.buildBuildingTable()), cats.map(label));
  const reversed = cats.slice().reverse();
  tnt.data.storage.settings.buildingGroupOrder = reversed;
  const html = tnt.tableBuilder.buildBuildingTable();
  assert.deepEqual(headers(html), reversed.map(label));
  const th = [...html.matchAll(/<th class="tnt_center tnt_bold tnt_tooltip_target"[^>]*data-building-type="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(th, pick.slice().reverse().map(d => d.key));
});

test('army and navy tables: one icon column per unit type, counts per city, a sum column and a total row', () => {
  fresh();
  tnt.ikariam.get.city.current = () => ({ id: 1 });
  tnt.citySwitcher = { isActive: false, visitedCities: [] };
  const tot = tnt.dataCollector.calculateTotals;
  tnt.dataCollector.calculateTotals = () => ({ ...tot(), army: { s315: 4 }, fleet: { s210: 1 } });
  tnt.data.storage.city[1].army = { s315: 4 };
  tnt.data.storage.city[1].fleet = { s210: 1 };
  const army = tnt.tableBuilder.buildTable('army');
  assert.ok(army.includes('id="tnt_army_table"'));
  assert.equal((army.match(/class="tnt_unit_sprite"/g) || []).length, 15);      // 15 types, all drawn from the sprite strip
  assert.ok(army.includes('class="tnt_unit_sprite"') && army.includes('data-cityinfo="unit:s319"') && army.includes('-612px -36px'));
  assert.match(army, /tnt_army_spearman[^>]*>4</);
  assert.match(army, /tnt_army_hoplite[^>]*><\/td>/);   // none stationed: empty cell
  assert.match(army, /tnt_army_spearman[^>]*data-cityinfo="unitcell:s315"/);
  assert.match(army, /tnt_army_sum[^>]*>4</);
  const navy = tnt.tableBuilder.buildTable('navy');
  assert.equal((navy.match(/class="tnt_unit_sprite"/g) || []).length, 11);
  assert.match(navy, /tnt_fleet_ramShip[^>]*>1</);
  assert.equal(headers(tnt.tableBuilder.buildResourceTable()).join(), 'City Info,Resources,Military,Mines');   // not inside the resources table
  tnt.data.storage.settings.cityShowArmy = false; tnt.data.storage.settings.cityShowFleet = false;
  assert.equal(tnt.tableBuilder.buildTable('army'), '');
  assert.equal(tnt.tableBuilder.buildTable('navy'), '');
  tnt.dataCollector.calculateTotals = tot;
});

test('army table: a saved column order moves unit columns (cells and header together), sum and Dmg stay last', () => {
  fresh();
  tnt.settings.set('columnOrder', { tnt_army_table: { units: ['unit:s315', 'unit:s302'] } });
  tnt.dataCollector.calculateTotals = () => ({ army: { s315: 4, s302: 2 }, fleet: {} });
  tnt.data.storage.city[1].army = { s315: 4, s302: 2 };
  const army = tnt.tableBuilder.buildTable('army');
  const keys = [...army.matchAll(/data-col-key="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(keys.slice(0, 2), ['unit:s315', 'unit:s302']);
  assert.equal(keys.length, 15);
  const tr = army.slice(army.indexOf('<tr data-city-id="1"'));
  const row = tr.slice(0, tr.indexOf('</tr>')).match(/<td[^>]*>[\s\S]*?<\/td>/g).map(c => c.replace(/<[^>]*>/g, ''));
  assert.deepEqual(row.slice(1, 3), ['4', '2']);   // Spearman 4, Swordsman 2 now first
});

test('army table: one drag handle per Big Full Army and one for the rest at the end of the row, none in the navy table', () => {
  fresh();
  const set = { s308: 112, s304: 84, s302: 240, s305: 30, s312: 60, s309: 30, s310: 40, s311: 5 };
  tnt.data.storage.city[1].army = Object.fromEntries(Object.entries(set).map(([c, n]) => [c, n * 2 + 1]));
  const army = tnt.tableBuilder.buildTable('army');
  const tr = army.slice(army.indexOf('<tr data-city-id="1"'));
  const row = tr.slice(0, tr.indexOf('</tr>'));
  assert.deepEqual([...row.matchAll(/data-cityinfo="fullForce:army:(\d+)"/g)].map(m => m[1]), ['0', '1', '2']);
  assert.equal((row.match(/class="tnt_fullbox /g) || []).length, 3);
  assert.ok(row.slice(row.lastIndexOf('<td')).includes('tnt_fullstrip'));   // hanging off the last cell, no column of their own
  assert.ok(!army.includes('>Armies<'));
  tnt.data.storage.city[1].fleet = { s216: 35, s213: 84, s210: 36, s212: 25, s219: 6, s218: 30, s220: 3 };
  const navy = tnt.tableBuilder.buildTable('navy');
  assert.equal((navy.match(/data-kind="fleet"/g) || []).length, 1);
  assert.ok(navy.includes('data-cityinfo="fullForce:fleet:0"'));
});

test('army and navy tables: gear mode with Hide column, and the Full army / Full navy numbers', () => {
  fresh();
  tnt.data.storage.city[1].army = { s302: 500 };
  tnt.data.storage.city[1].fleet = { s210: 1 };
  assert.ok(tnt.tableBuilder.buildTable('army').includes('data-config-table="army"'));
  tnt.settings.set('fullArmy', { s302: 100 });
  tnt.tableBuilder.configMode.army = tnt.tableBuilder.configMode.navy = true;
  try {
    const army = tnt.tableBuilder.buildTable('army'), navy = tnt.tableBuilder.buildTable('navy');
    assert.ok(army.includes('Hide column') && army.includes('Full army'));
    assert.match(army, /data-full-unit="s302" value="100"/);
    assert.match(army, /data-full-unit="s310" value="40"/);
    assert.match(army, /data-full-unit="s303" value=""/);
    assert.ok(!army.includes('tnt_fullbox'));
    assert.ok(navy.includes('Hide column') && navy.includes('Full navy'));
    assert.match(navy, /data-full-unit="s210" value="36"/);
    assert.ok(!navy.includes('tnt_fullbox'));
  } finally { tnt.tableBuilder.configMode.army = tnt.tableBuilder.configMode.navy = false; }
  tnt.settings.set('hiddenColumns', { tnt_army_table: ['units:unit:s303'] });
  assert.ok(!tnt.tableBuilder.buildTable('army').includes('tnt_army_hoplite'));
  tnt.settings.set('hiddenColumns', {});
  tnt.settings.set('fullArmy', {});
});
