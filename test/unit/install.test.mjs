import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/bus.js');
await import('../../src/ikariam/hook-observe.js');
await import('../../src/ikariam/get.js');
const wait = (ms) => new Promise(r => setTimeout(r, ms));

const header = { gold: 5, currentResources: { resource: 1 }, relatedCity: { owncity: 1 }, cityDropdownMenu: { city_9: { id: 9, name: 'N', relationship: 'ownCity' }, selectedCity: 'city_9' } };

test('install before the game model exists: bootstraps once the model appears, and reports both steps', async () => {
  const seen = [];
  tnt.core.bus.on('core:*', e => seen.push([e.name, e.payload.bootstrap ?? e.payload.result]));
  globalThis.ajax = { Responder: { parseResponse() { return 'ok'; } } };
  delete globalThis.ikariam;
  tnt.ikariam.install();
  assert.deepEqual(seen[0], ['core:ikariam.installed', 'no-model']);
  globalThis.ikariam = { model: { headerData: header } };
  await wait(250);
  assert.deepEqual(seen.at(-1), ['core:ikariam.bootstrap', 'read-header']);
  assert.equal(tnt.ikariam.get.player.finances().gold, 5);
});

test('the wrapped responder feeds the observer and returns the game result', () => {
  const out = globalThis.ajax.Responder.parseResponse([['updateGlobalData', { headerData: { ...header, gold: 77 }, backgroundData: { id: 9, name: 'N', position: [] } }]]);
  assert.equal(out, 'ok');
  assert.equal(tnt.ikariam.get.player.finances().gold, 77);
  assert.equal(tnt.ikariam.is.ready(), true);
});

test('buildingList turns the buildings of a reply into the shape the tables use, including an upgrade in progress', async () => {
  const { buildingList } = await import('../../src/shared/buildingList.js');
  const bgData = { id: 9, name: 'N', underConstruction: 2, position: [
    { building: 'townHall', level: 3, canUpgrade: false },
    { building: 'buildingGround land' },
    { building: 'warehouse constructionSite', level: 1, canUpgrade: true, completed: 5 },
    { building: 'port', level: 0, canUpgrade: true }] };
  globalThis.ajax.Responder.parseResponse([['updateGlobalData', { headerData: header, backgroundData: bgData }]]);
  const seen = tnt.ikariam.get.city.buildings(9);
  const r = { buildings: buildingList(seen.byType, ['townHall', 'warehouse', 'port', 'academy']), hasConstruction: seen.hasConstruction };
  assert.deepEqual(r.buildings.townHall, [{ position: '0', level: 3, name: 'townHall', underConstruction: false, upgradable: false }]);
  assert.deepEqual(r.buildings.warehouse, [{ position: '2', level: 1, name: 'warehouse', underConstruction: true, upgradable: true }]);
  assert.deepEqual(r.buildings.port, []);                 // level 0 and not under construction: left out
  assert.deepEqual(r.buildings.academy, []);              // every known type is present
  assert.equal(r.hasConstruction, true);
});
