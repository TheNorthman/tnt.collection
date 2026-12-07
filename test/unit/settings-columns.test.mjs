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
  calculateTotals: () => ({ population: 1, citizens: 1, wood: 1, wine: 1, marble: 1, crystal: 1, sulfur: 1, militaryUnits: null, navy: null })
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
const headers = (html) => (html.match(/class="tnt_category_header"[^>]*>([^<]+)</g) || []).map(x => x.replace(/.*>/, '').replace('<', ''));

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
