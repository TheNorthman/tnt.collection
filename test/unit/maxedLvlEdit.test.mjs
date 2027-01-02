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
const { TNT_BUILDING_DEFINITIONS } = await import("../../src/ikariam/static/buildings.js");
tnt.core.storage = { save() {} };
tnt.citySwitcher = { isActive: false, visitedCities: [] };
tnt.ikariam = { get: { city: { current: () => ({ id: 1 }) } } };
withOwnTowns(tnt);
tnt.utils = { calculateProduction: () => ({ wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0 }) };
tnt.dataCollector = {
  sortCities: () => ['1'], getIcon: () => '<i></i>', checkMinMax: () => '',
  islandOfCity: () => ({ woodLevel: 5, tradegoodLevel: 6, tradegoodType: 2 }),
  calculateTotals: () => ({ population: 1, citizens: 1, wood: 1, wine: 1, marble: 1, crystal: 1, sulfur: 1, militaryUnits: null, navy: null, army: {}, fleet: {} }),
  getIcon: () => '<i></i>'
};
const fresh = () => { tnt.data.storage = { settings: {} }; };

test('merged palace column: entering 13 sets the max for both palace and colony and the cells turn over', () => {
  fresh();
  tnt.settings.setMaxedLvl('palaceOrColony', 13);
  assert.equal(tnt.settings.getMaxedLvl('palace'), 13);
  assert.equal(tnt.settings.getMaxedLvl('palaceColony'), 13);
  assert.equal(tnt.settings.getMaxedLvl('palaceOrColony'), 13);
  const lvl12 = tnt.tableBuilder.renderBuildingLevelCell([{ level: 12, position: 1 }], 'palaceOrColony', 1);
  const lvl13 = tnt.tableBuilder.renderBuildingLevelCell([{ level: 13, position: 1 }], 'palaceOrColony', 1);
  assert.doesNotMatch(lvl12, /tnt_building_maxed/);
  assert.match(lvl13, /tnt_building_maxed/);
});

test('typing the current override again keeps it; typing the built-in default removes it', () => {
  fresh();
  tnt.settings.setMaxedLvl('academy', 7);
  tnt.settings.setMaxedLvl('academy', 7);
  assert.equal(tnt.settings.getMaxedLvl('academy'), 7);
  const builtIn = TNT_BUILDING_DEFINITIONS.find(b => b.key === 'academy').maxedLvl;
  tnt.settings.setMaxedLvl('academy', builtIn);
  assert.equal(tnt.data.storage.settings.maxedLvl.academy, undefined);
});

test('several buildings of one type: the max is for the combined level shown in the cell', () => {
  fresh();
  tnt.settings.setMaxedLvl('warehouse', 100);
  const at = tnt.tableBuilder.renderBuildingLevelCell([{ level: 34, position: 1 }, { level: 34, position: 2 }, { level: 34, position: 3 }], 'warehouse', 1);
  const below = tnt.tableBuilder.renderBuildingLevelCell([{ level: 33, position: 1 }, { level: 33, position: 2 }, { level: 33, position: 3 }], 'warehouse', 1);
  assert.match(at, /tnt_building_maxed/);
  assert.doesNotMatch(below, /tnt_building_maxed/);
});

test('max level mode: Highest building level = no override, Custom stays on even when the value equals the default', () => {
  fresh();
  assert.equal(tnt.settings.isMaxCustom('academy'), false);
  tnt.settings.setMaxMode('academy', 'custom');
  assert.equal(tnt.settings.isMaxCustom('academy'), true);
  const builtIn = TNT_BUILDING_DEFINITIONS.find(b => b.key === 'academy').maxedLvl;
  assert.equal(tnt.settings.getMaxedLvl('academy'), builtIn);        // no value typed yet: still the default
  tnt.settings.setMaxedLvl('academy', 7);
  assert.equal(tnt.settings.getMaxedLvl('academy'), 7);
  tnt.settings.setMaxMode('academy', 'highest');                     // back: override and flag gone
  assert.equal(tnt.settings.isMaxCustom('academy'), false);
  assert.equal(tnt.settings.getMaxedLvl('academy'), builtIn);
  tnt.settings.setMaxedLvl('palaceOrColony', 9);                     // merged column: both real buildings
  assert.equal(tnt.settings.isMaxCustom('palaceOrColony'), true);
  tnt.settings.setMaxMode('palaceOrColony', 'highest');
  assert.equal(tnt.settings.isMaxCustom('palaceOrColony'), false);
});

test('Highest building level = highest combined level over the stored towns; Custom keeps its own number', () => {
  fresh();
  tnt.data.storage.city = {
    1: { buildings: { port: [{ level: 30 }], palace: [{ level: 5 }] } },
    2: { buildings: { port: [{ level: 35 }, { level: 0 }], palaceColony: [{ level: 7 }] } }
  };
  assert.equal(tnt.settings.getMaxedLvl('port'), 35);
  assert.equal(tnt.settings.getMaxedLvl('palaceOrColony'), 7);
  tnt.settings.setMaxMode('port', 'custom');          // starts at the number in use
  assert.equal(tnt.settings.getMaxedLvl('port'), 35);
  tnt.settings.setMaxedLvl('port', 40);
  assert.equal(tnt.settings.getMaxedLvl('port'), 40);
  tnt.settings.setMaxMode('port', 'highest');
  assert.equal(tnt.settings.getMaxedLvl('port'), 35);
  tnt.data.storage.city = {};
});
