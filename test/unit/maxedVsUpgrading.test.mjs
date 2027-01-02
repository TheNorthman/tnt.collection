import test from 'node:test';
import assert from 'node:assert/strict';
import { withOwnTowns } from './ownTowns.mjs';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.location = { hostname: 's1-xx.ikariam.gameforge.com' };
globalThis.$ = () => ({});
const { tnt } = await import('../../src/core/tnt.js');
tnt.core = { debug: { log() {}, warn() {}, error() {} } };
await import('../../src/modules/resourceOverview/tableBuilder.js');
withOwnTowns(tnt);
tnt.settings = { getMaxedLvl: () => 50 };

test('max-level cell is green, but upgrading (brown) wins', () => {
  const maxed = tnt.tableBuilder.renderBuildingLevelCell([{ level: 50, position: 1 }], 'academy', 1);
  assert.match(maxed, /tnt_building_maxed/);
  const upgrading = tnt.tableBuilder.renderBuildingLevelCell([{ level: 50, position: 1, underConstruction: true }], 'academy', 1);
  assert.doesNotMatch(upgrading, /tnt_building_maxed/);
  assert.match(upgrading, /background-color:#80404050/);
});
