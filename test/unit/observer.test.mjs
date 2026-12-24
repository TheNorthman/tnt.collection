import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { createBus } = await import('../../src/core/bus.js');
const { createObserver, parseTroops } = await import('../../src/ikariam/observer.js');
const { normalizeHeader, normalizeBackground } = await import('../../src/ikariam/normalize.js');
const { wrapParseResponse } = await import('../../src/ikariam/hook-observe.js');

// Synthetic reply in the real shape (field names checked against a recorded Town Hall reply; values invented)
const header = (over = {}) => ({
  ambrosia: 5, gold: '633.5', freeTransporters: 2, maxTransporters: 2, freeFreighters: 0, maxFreighters: 0,
  scientistsUpkeep: -168, income: 148.6, upkeep: 0, godGoldResult: 0,
  currentResources: { 1: 180, 2: 130, 3: 57, 4: 130, citizens: 49.5, population: 128.5, resource: 291 },
  maxResources: { 0: 10500, 1: 10500, 2: 10500, 3: 10500, 4: 10500, resource: 10500 },
  resourceProduction: 0.014, tradegoodProduction: 0, producedTradegood: 3, wineSpendings: 0,
  cityDropdownMenu: { city_554: { id: 554, name: 'Testville', coords: '[1:2] ', tradegood: 3, relationship: 'ownCity' }, additionalInfo: 'cityCoords', selectedCity: 'city_554' },
  ...over
});
const background = (over = {}) => ({
  id: 554, name: 'Testville', ownerId: 9, ownerName: 'Tester', islandId: 7, islandName: 'Isle', islandXCoord: 1, islandYCoord: 2, isCapital: true,
  underConstruction: -1, startUpgradeTime: 0, endUpgradeTime: 0,
  position: [
    { buildingId: 0, name: 'Town Hall', level: 3, isBusy: false, canUpgrade: false, isMaxLevel: false, building: 'townHall', groundId: 0, allowedBuildings: [0] },
    { buildingId: 3, name: 'Trading Port', level: 1, isBusy: false, canUpgrade: true, isMaxLevel: false, building: 'port', groundId: 1, allowedBuildings: [3, 5] },
    { buildingId: null, building: 'buildingGround shore', groundId: 1, allowedBuildings: [3, 5] }
  ],
  ...over
});
const reply = (h = header(), b = background(), view = 'townHall') => [['updateGlobalData', { headerData: h, backgroundData: b }], ['changeView', [view, '<html>', []]], ['updateTemplateData', {}]];

const rig = () => {
  const bus = createBus(); const names = [];
  bus.on('*', e => names.push(e.name.replace('ikariam:', '')));
  return { bus, names, obs: createObserver({ bus }) };
};

test('normalizers map real field names, keep unknowns null, parse numeric strings', () => {
  const h = normalizeHeader(header());
  assert.equal(h.player.gold, 633.5);
  assert.equal(h.player.scientistsUpkeep, -168);
  assert.deepEqual(h.resources, { wood: 291, wine: 180, marble: 130, crystal: 57, sulfur: 130, population: 128.5, citizens: 49.5 });
  assert.equal(h.selectedCityId, 554);
  const sparse = normalizeHeader({ currentResources: {} });
  assert.equal(sparse.player.gold, null);            // unknown is null, not 0
  assert.equal(sparse.resources.wood, null);
  assert.throws(() => normalizeHeader(null), TypeError);
  const b = normalizeBackground(background());
  assert.deepEqual(b.buildings.map(x => [x.slot, x.type, x.level]), [[0, 'townHall', 3], [1, 'port', 1]]);   // empty ground skipped
  assert.equal(b.city.id, 554);
});

test('first reply: documented order, ready once, ids only in payloads', () => {
  const { obs, names, bus } = rig(); const payloads = [];
  bus.on('*', e => payloads.push(JSON.stringify(e.payload)));
  obs.observe(reply());
  assert.deepEqual(names, ['view.changed', 'city.changed', 'player.updated', 'city.list.changed', 'resources.updated', 'production.updated',
    'buildings.updated', 'military.transporters.updated', 'city.updated', 'city.refreshed', 'ready']);
  assert.ok(!payloads.join('').includes('633'));      // no game values travel on the bus
  assert.equal(obs.isReady(), true);
});

test('same data again: only *.refreshed events, no *.updated, no second ready', () => {
  const { obs, names } = rig();
  obs.observe(reply()); names.length = 0;
  obs.observe(reply());
  assert.deepEqual(names, ['view.refreshed', 'city.refreshed']);
});

test('a changed resource emits resources.updated and the city.updated umbrella after it', () => {
  const { obs, names } = rig();
  obs.observe(reply()); names.length = 0;
  obs.observe(reply(header({ currentResources: { ...header().currentResources, resource: 300 } })));
  assert.deepEqual(names, ['view.refreshed', 'resources.updated', 'city.updated', 'city.refreshed']);
  assert.equal(obs.snapshot().resources.wood, 300);
});

test('snapshots are frozen and carry observedAt', () => {
  const { obs } = rig(); obs.observe(reply());
  const s = obs.snapshot();
  assert.ok(Object.isFrozen(s) && Object.isFrozen(s.resources));
  assert.equal(typeof s.observedAt.resources, 'number');
});

test('a broken part reports parse.failed and keeps the old snapshot', () => {
  const { obs, names } = rig();
  obs.observe(reply()); names.length = 0;
  obs.observe([['updateGlobalData', { headerData: 'garbage', backgroundData: background({ name: 'Renamed' }) }]]);
  assert.ok(names.includes('parse.failed'));
  assert.equal(obs.snapshot().resources.wood, 291);          // header snapshot untouched
  assert.equal(obs.snapshot().cityInfo.name, 'Renamed');     // the good part still committed
  names.length = 0;
  obs.observe('not json'); obs.observe({});
  assert.deepEqual(names, ['parse.failed', 'parse.failed']);
});

test('bootstrap can name the first view; a later reply with the same view only refreshes it', () => {
  const { obs, names } = rig();
  obs.bootstrap({ headerData: header() }, { view: 'city' });
  assert.equal(obs.snapshot().view, 'city');
  assert.ok(names.includes('view.changed'));
  names.length = 0;
  obs.observe(reply(header(), background(), 'city'));
  assert.ok(names.includes('view.refreshed') && !names.includes('view.changed'));
});

test('a late first-load read does not overwrite a view a reply already named', () => {
  const { obs, names } = rig();
  obs.observe(reply(header(), background(), 'buildingConstructionList')); names.length = 0;
  obs.bootstrap({ headerData: header() }, { view: 'city' });
  assert.equal(obs.snapshot().view, 'buildingConstructionList');
  assert.ok(!names.includes('view.changed'));
});

test('ready needs both the header and the city; bootstrap alone is not ready', () => {
  const { obs, names } = rig();
  obs.bootstrap({ headerData: header() });
  assert.equal(obs.snapshot().player.gold, 633.5);
  assert.equal(obs.snapshot().cityId, 554);
  assert.ok(!names.includes('ready'));
  obs.observe([['updateBackgroundData', background()]]);
  assert.ok(names.includes('ready'));
  const { obs: o2, names: n2 } = rig();
  o2.observe([['updateBackgroundData', background()]]);
  assert.ok(!n2.includes('ready'));         // background alone: not ready either
  const { obs: o3, names: n3 } = rig();
  o3.bootstrap(null);
  assert.deepEqual(n3, ['parse.failed']);
});

test('event handler errors never reach the observer caller', () => {
  const { obs, bus } = rig();
  bus.on('ikariam:*', () => { throw new Error('subscriber'); });
  assert.doesNotThrow(() => obs.observe(reply()));
});

test('hook: game runs first, result passes through, each reply is observed once, double wrapping is refused', () => {
  const order = []; const target = { parseResponse(r) { order.push('game'); return 'game-result'; } };
  const seen = new WeakSet(); const got = [];
  assert.equal(wrapParseResponse(target, r => { order.push('ours'); got.push(r); }, seen), true);
  const copy = { parseResponse: target.parseResponse };               // the game copies the responder on the first reply
  assert.equal(wrapParseResponse(copy, () => {}, seen), false);
  const r = [];
  assert.equal(target.parseResponse(r), 'game-result');
  copy.parseResponse(r);                                              // same reply through the copy
  assert.deepEqual(order, ['game', 'ours', 'game']);
  const broken = { parseResponse() { return 1; } };
  wrapParseResponse(broken, () => { throw new Error('ours'); });
  assert.equal(broken.parseResponse([]), 1);                          // our failure does not touch the game
});

// Optional: replay real recorded replies when they exist locally (capture/fixtures is git-ignored)
const dir = process.env.TNT_FIXTURES || path.resolve('capture/fixtures');
const real = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^\d+-.*\.json$/.test(f) && !f.includes('.model.')) : [];
test('real recorded replies: observing never throws and Town Hall style replies produce a ready state', { skip: real.length === 0 && 'no local fixtures' }, () => {
  const { obs } = rig(); let withData = 0;
  for (const f of real) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (!Array.isArray(j.body)) continue;
    assert.doesNotThrow(() => obs.observe(j.body), f);
    if (j.body.some(t => t[0] === 'updateGlobalData')) withData++;
  }
  if (withData) { assert.equal(obs.isReady(), true); assert.equal(typeof obs.snapshot().player.gold, 'number'); }
});

test('island backgroundData (no position) is an island, never a city', () => {
  const { bus, names, obs } = rig();
  obs.observe(reply());                                  // own city first
  const isl = { id: 5691, type: 1, name: 'Isle', islandId: 5691, cities: [{ id: -1, name: 'Building ground', level: 0 }, { id: 445, name: 'Far', ownerId: 3, ownerName: 'Other', level: 7, state: '' }, { id: 554, name: 'Testville', ownerId: 9, ownerName: 'Tester', level: 3 }] };
  names.length = 0;
  obs.observe(reply(header(), isl, 'cityDetails'));
  const s = obs.snapshot();
  assert.equal(s.cityId, 554);
  assert.equal(s.cityInfo.id, 554);
  assert.equal(s.buildings.length, 2);
  assert.equal(s.island.id, 5691);
  assert.equal(s.island.cities.length, 2);
  assert.ok(names.includes('island.refreshed'));
  assert.deepEqual(obs.ownCityIds(), [554]);
});

test('bootstrap reads island page data but ignores a city-shaped background', () => {
  const isl = { id: 5691, type: 1, name: 'Isle', islandId: 5691, cities: [{ id: 445, name: 'Far', ownerId: 3 }] };
  let r = rig();
  r.obs.bootstrap({ headerData: header() }, { view: 'island', background: isl });
  assert.equal(r.obs.snapshot().island.id, 5691);
  assert.equal(r.obs.snapshot().buildings, null);
  r = rig();
  r.obs.bootstrap({ headerData: header() }, { view: 'city', background: background({ id: 999 }) });   // 999 is not in the own list
  assert.equal(r.obs.snapshot().island, null);
  assert.equal(r.obs.snapshot().cityInfo, null);
});

test('bootstrap reads the city page background when it names an own city', () => {
  const r = rig();
  r.obs.bootstrap({ headerData: header() }, { view: 'city', background: background() });
  const s = r.obs.snapshot();
  assert.equal(s.cityInfo.id, 554);
  assert.equal(s.buildings.length, 2);
  assert.equal(r.obs.cityData(554).buildings.length, 2);
  assert.ok(r.obs.isReady());
});

test('a header-less background is filed under its own id, and only when that city is known to be own', () => {
  const { obs } = rig();
  obs.observe(reply());                                                   // learns the list: 554 is own
  const before = obs.cityData(554).resources;
  const lvl = (n) => background({ position: [{ buildingId: 0, name: 'Town Hall', level: n, isBusy: false, canUpgrade: true, isMaxLevel: false, building: 'townHall', groundId: 0 }] });
  obs.observe([['updateBackgroundData', lvl(4)]]);                         // own city, no header: buildings refresh, resources stay
  assert.equal(obs.cityData(554).buildings[0].level, 4);
  assert.deepEqual(obs.cityData(554).resources, before);
  obs.observe([['updateBackgroundData', background({ id: 445, name: 'Far', position: [] })]]);   // foreign city, no header: never filed
  assert.equal(obs.cityData(445), null);
  assert.equal(obs.cityData(554).buildings[0].level, 4);
  assert.deepEqual(obs.ownCityIds(), [554]);
});

// "Troops in the town" HTML in the real shape (trimmed): our own row is the first box of each tab, allied boxes follow.
const troopTable = (kind, codes, cells) => `<table class="table01 center militaryList fixed"><tr class="title_img_row"><th></th>`
  + codes.map(c => `<th><div class="${kind} ${c}"><div class="tooltip">x</div></div></th>`).join('') + `</tr><tr class="count"><td><a>Me</a></td>`
  + cells.map(c => `<td>${c} </td>`).join('') + `</tr></table>`;
const troopsHtml = `<div id="mainview"><div id="tabUnits"><div class="contentBox01h"><h3>Troops</h3>`
  + troopTable('army', ['s303', 's315', 's301'], ['0', '4', '-']) + troopTable('army', ['s319'], ['2'])
  + `</div><div class="contentBox01h"><h3>Defender</h3>` + troopTable('army', ['s303'], ['99']) + `</div></div>`
  + `<div id="tabShips" style="display: none;"><div class="contentBox01h"><h3>Ships</h3>`
  + troopTable('fleet', ['s211', 's210'], [' - ', ' 1 ']) + `</div></div></div>`;

test('parseTroops: per unit counts of our own row, "-" is 0, allied boxes and other languages do not matter', () => {
  assert.deepEqual(parseTroops(troopsHtml), { army: { s303: 0, s315: 4, s301: 0, s319: 2 }, fleet: { s211: 0, s210: 1 } });
  assert.equal(parseTroops('<div>nothing</div>'), null);
  assert.equal(parseTroops(undefined), null);
});

test('a mine view reply (resource/tradegood) puts the parsed mine screen on the island snapshot', () => {
  const { obs } = rig();
  obs.observe(reply());
  const isl = { id: 5691, type: 1, name: 'Isle', islandId: 5691, cities: [] };
  const html = '<div class="center building_level"><p>Level:</p><p class="headline_huge bold">5</p></div><h4 class="bold center">Required for next Level:</h4><ul class="resources"><li class="wood">3,220</li></ul><h4 class="bold center">Available:</h4><ul class="resources"><li class="wood">50</li></ul>';
  obs.observe([['updateGlobalData', { headerData: header(), backgroundData: isl }], ['changeView', ['resource', html]], ['updateTemplateData', { valueWorkers: '80' }]]);
  const s = obs.snapshot();
  assert.equal(s.island.mine.kind, 'wood');
  assert.equal(s.island.mine.required, 3220);
  assert.equal(s.island.mine.workers, 80);
});

// A mine dialog that came with the page load (?view=island&dialog=resource) never passes through the responder: the hook reads
// it from the page. Fake document: players table with double quotes as the browser serialises it.
test('readMineDialog stores the mine screen of a page-load dialog on the island', async () => {
  const { readMineDialog } = await import('../../src/ikariam/hook-observe.js');
  const dlg = `<div class="resUpgrade"><div class="center building_level"><p>Level:</p><p class="headline_huge bold">6</p></div>
<h4 class="bold center">Required for next Level:</h4><ul class="resources"><li class="wood">4,550</li></ul>
<h4 class="bold center">Available:</h4><ul class="resources"><li class="wood">0</li></ul></div>`;
  const tbl = `<table class="breakdown_table"><tr><td>Cinetheatre: </td><td class="value">+ 10%</td></tr><tr><td>Gods (Pan):</td><td class="value">+ 11.00%</td></tr></table>`;
  const players = `<table><tr class="alt own avatar"><td class="ownerName left"><span class="avatarName">Me</span></td><td class="cityName left">Bang Saen</td><td class="cityLevel">Level 8</td><td class="cityWorkers right">97 Workers</td><td class="ownerDonation">6,485 <img/></td></tr></table>`;
  const el = (outer, extra = {}) => ({ outerHTML: outer, closest: () => ({ outerHTML: players }), ...extra });
  const doc = {
    querySelector: (q) => (q === 'tr.avatar' ? el('') : q === '.building_level' || q === 'table.breakdown_table' ? el('x') : null),
    querySelectorAll: () => [el(dlg), el(tbl)],
    getElementById: (id) => ({ textContent: { valueWorkers: '97', valueCitizens: '277', valueWorkCosts: '525' }[id] ?? null }) 
  };
  const { obs } = rig();
  obs.observe(reply());
  const isl = { id: 5691, type: 1, name: 'Samayos', islandId: 5691, cities: [{ id: 445, name: 'Far', ownerId: 3 }] };
  assert.equal(readMineDialog(doc, '?view=island&dialog=resource&cityId=1', obs, isl), true);
  const m = obs.snapshot().island.mine;
  assert.equal(m.kind, 'wood'); assert.equal(m.level, 6); assert.equal(m.required, 4550); assert.equal(m.available, 0);
  assert.equal(m.workers, 97); assert.equal(m.ratio, 1.21);
  assert.deepEqual(m.players.map(p => [p.town, p.workers, p.donated, p.own]), [['Bang Saen', 97, 6485, true]]);
  assert.equal(readMineDialog(doc, '?view=island', obs, isl), false);   // no dialog in the URL: nothing to read
});

import { parseTavern as _parseTavern } from '../../src/ikariam/observer.js';
test('parseTavern reads the growth per hour from the tavern view text', () => {
  assert.deepEqual(_parseTavern('<div class="growth"><span>Growth:</span> <b>17.27</b><br>per Hour</div>', null), { growth: 17.27 });
  assert.equal(_parseTavern('<p>nothing</p>', null), null);
});
test('parseTavern also reads satisfied citizens and the smiley', () => {
  const html = '<div class="smiley happy"></div><span>+3,101</span> <span>Satisfied citizens</span><div>Growth: <b>17.62</b> per Hour</div>';
  assert.deepEqual(_parseTavern(html, null), { growth: 17.62, satisfiedCitizens: 3101, mood: 'happy' });
  assert.deepEqual(_parseTavern('<img src="/cdn/all/both/smilies/ecstatic.png"> 55 Satisfied citizens', null), { satisfiedCitizens: 55, mood: 'ecstatic' });
});
test('parseTavern reads the wine served per hour', () => {
  assert.deepEqual(_parseTavern('<select><option>0 Wine per hour</option><option selected="selected">220 Wine per hour</option></select>', null), { wine: 220 });
  assert.deepEqual(_parseTavern('<div>1,040 Wine per hour</div>', null), { wine: 1040 });
});
