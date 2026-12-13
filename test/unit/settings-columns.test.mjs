import test from 'node:test';
import assert from 'node:assert/strict';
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
tnt.get = { city: { id: () => 1, name: () => 'One' } };
tnt.utils = { calculateProduction: () => ({ wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0 }) };
tnt.dataCollector = {
  sortCities: () => ['1'], getIcon: () => '<i></i>', checkMinMax: () => '',
  islandOfCity: () => ({ woodLevel: 5, tradegoodLevel: 6, tradegoodType: 2 }),
  getMilitaryColumns: () => [],
  calculateTotals: () => ({ population: 1, citizens: 1, wood: 1, wine: 1, marble: 1, crystal: 1, sulfur: 1, militaryUnits: null, navy: null, army: {}, fleet: {} })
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
  assert.equal(rowCells(html), 1 + 1 + 2 + 5 + 2 + 2);
});

test('each unchecked option removes its column, header cell and total', () => {
  fresh();
  Object.assign(tnt.data.storage.settings, { cityShowResourcesWoods: false, cityShowResourcesWine: false, cityShowResourcesMarble: false,
    cityShowResourcesCrystal: false, cityShowResourcesSulfur: false, cityShowMilitaryUnits: false, cityShowNavy: false, cityShowMines: false });
  const html = tnt.tableBuilder.buildResourceTable();
  assert.deepEqual(headers(html), ['City Info']);              // Resources, Military, Mines groups gone
  assert.equal(rowCells(html), 1 + 1 + 2);                     // name, town hall, population, citizens
  assert.equal(html.includes('tnt_mine_wood'), false);
  const total = html.match(/<td class="tnt_total"[^>]*>Total[\s\S]*<\/tr>/)[0];
  assert.equal((total.match(/<td/g) || []).length, 1 + 1 + 2); // totals row has the same number of cells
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
  assert.equal(rowCells(html), 1 + 1 + 2 + 5 + 2 + 2);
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

test('army and navy groups: one icon column per unit type some city owns, counts per city and totals', () => {
  fresh();
  const defs = { army: [{ code: 's315', key: 'spearman', name: 'Spearman', icon: '/a.png' }, { code: 's319', key: 'spartan', name: 'Spartan', icon: null }],
                 fleet: [{ code: 's210', key: 'ramShip', name: 'Ram Ship', icon: '/s.png' }] };
  const saved = { cols: tnt.dataCollector.getMilitaryColumns, tot: tnt.dataCollector.calculateTotals };
  tnt.dataCollector.getMilitaryColumns = (k) => defs[k];
  tnt.dataCollector.calculateTotals = () => ({ ...saved.tot(), army: { s315: 4 }, fleet: { s210: 1 } });
  tnt.data.storage.city[1].army = { s315: 4, s319: 0 };      // a type shown with 0 prints "-"
  tnt.data.storage.city[1].fleet = { s210: 1 };
  const html = tnt.tableBuilder.buildResourceTable();
  assert.deepEqual(headers(html), ['City Info', 'Resources', 'Military', 'Army', 'Navy', 'Mines']);
  assert.equal(rowCells(html), 1 + 1 + 2 + 5 + 2 + 2 + 2 + 1);
  assert.ok(html.includes('src="/a.png"') && html.includes('src="/s.png"'));
  assert.ok(html.includes('<span title="Spartan">Sp</span>'));          // no icon: short text label
  assert.match(html, /tnt_army_spearman[^>]*>4</);
  assert.match(html, /tnt_army_spartan[^>]*>-</);
  assert.match(html, /tnt_fleet_ramShip[^>]*>1</);
  tnt.data.storage.settings.cityShowArmy = false; tnt.data.storage.settings.cityShowFleet = false;
  assert.deepEqual(headers(tnt.tableBuilder.buildResourceTable()), ['City Info', 'Resources', 'Military', 'Mines']);
  Object.assign(tnt.dataCollector, { getMilitaryColumns: saved.cols, calculateTotals: saved.tot });
});
