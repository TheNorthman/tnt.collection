import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { parseUpgradeCost } = await import('../../src/ikariam/upgradeCost.js');
const { reducerLevels, nextLevel, pruneCosts, learnWorldDiscount, costFor } = await import('../../src/shared/buildingCosts.js');
const { createBus } = await import('../../src/core/bus.js');
const { createObserver } = await import('../../src/ikariam/observer.js');

// The box as the game sends it (shape copied from a recorded Town Hall view; numbers from the recording, token removed)
const box = (cityId, position, level, needed, items, time = '1h 5m') => `
<div id="buildingUpgrade" class="dynamic"><h3 class="header">Upgrade </h3><div class="content"><div class="buildingLevel"><ul class="actions"><li class="upgrade">
<a id="js_buildingUpgradeButton" class="action_btn " onclick="ajaxHandlerCall(this.href); return false;" href="?action=UpgradeExistingBuilding&actionRequest=&quot;x&quot;&cityId=${cityId}&position=${position}&level=${level}" title="Upgrade"></a></li>
<li class="showLevel"><div class="textLabel">Level </div>${level}</li></ul></div>
<h4>Needed for level ${needed}:</h4>
<ul class="resources ">${items.map(([k, n, label]) => `<li class="${k}  red bold"
   title="${label}: ${n.toLocaleString('en-US')}"><span class="accesshint">${label}: </span>${n.toLocaleString('en-US')}</li>`).join('\n')}
<li class="time"><span class="accesshint">Building time: </span>${time} <div class="tooltip"><div>Building time: ${time} 23s</div></div></li></ul></div></div>
<div id="informationSidebar" class="dynamic"><h3 class="header">in level 9</h3></div>`;

test('parseUpgradeCost reads the needed-for-level box (town hall 8 -> 9, from a recording)', () => {
  const c = parseUpgradeCost(box(554, 0, 8, 9, [['wood', 2118, 'Building material'], ['marble', 1386, 'Marble']]));
  assert.deepEqual(c, { cityId: 554, position: 0, level: 9, wood: 2118, wine: 0, marble: 1386, crystal: 0, sulfur: 0, time: '1h 5m' });
});

test('parseUpgradeCost: five resources, no box, abbreviated numbers', () => {
  const c = parseUpgradeCost(box(554, 19, 3, 4, [['wood', 30289, 'Building material'], ['wine', 9174, 'Wine'], ['marble', 5950, 'Marble'], ['crystal', 100, 'Crystal Glass'], ['sulfur', 7072, 'Sulphur']], '9h 42m'));
  assert.deepEqual([c.wood, c.wine, c.marble, c.crystal, c.sulfur, c.time, c.level], [30289, 9174, 5950, 100, 7072, '9h 42m', 4]);
  assert.equal(parseUpgradeCost('<div>no box</div>'), null);
  assert.equal(parseUpgradeCost(null), null);
  assert.equal(parseUpgradeCost(box(1, 1, 1, 2, [['wood', 1, 'x']]).replace(/title="[^"]*"/g, '').replace('</span>1</li>', '</span>5.36M</li>')), null);
});

test('reducerLevels, nextLevel, pruneCosts', () => {
  assert.deepEqual(reducerLevels([{ type: 'carpentering', level: 9 }, { type: 'warehouse', level: 4 }]), { wood: 9, wine: 0, marble: 0, crystal: 0, sulfur: 0 });
  assert.equal(reducerLevels({ carpentering: [{ level: 9 }], architect: [{ level: 3 }, { level: 5 }] }).marble, 5);
  assert.equal(nextLevel({ level: 1 }), 2);
  assert.equal(nextLevel({ level: 1, underConstruction: true }), 3);   // a started upgrade shows the level after it (recorded: level 1, "Needed for level 3")
  const buildings = { warehouse: [{ position: '7', level: 2 }], academy: [{ position: '5', level: 6 }] };
  const costs = { 7: { type: 'warehouse', level: 3 }, 5: { type: 'academy', level: 6 }, 9: { type: 'tavern', level: 2 } };
  assert.deepEqual(Object.keys(pruneCosts(costs, buildings)), ['7']);   // 5: level reached, 9: building gone
});

// Recorded pair: town hall 8 -> 9, Bangkok has Carpenter 9, Chiang Mai none; wood 2118 / 2342, marble equal 1386.
const bangkok = { type: 'townHall', level: 9, wood: 2118, marble: 1386, time: '1h 5m', reducers: { wood: 9, wine: 0, marble: 0, crystal: 0, sulfur: 0 } };
const chiangMai = { type: 'townHall', level: 9, wood: 2342, marble: 1386, time: '1h 5m', reducers: { wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0 } };

test('world discount is learned from a pair with different reducer levels', () => {
  const R = learnWorldDiscount([bangkok, chiangMai]);
  assert.ok(Math.abs(R - 0.059) < 0.002, String(R));
  assert.equal(learnWorldDiscount([bangkok]), null);
  assert.equal(learnWorldDiscount([bangkok, { ...bangkok, reducers: { ...bangkok.reducers } }]), null);   // same reducers: nothing to learn
});

test('costFor: exact match, scaled estimate, unknown discount', () => {
  const none = { wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0 };
  const exact = costFor({ type: 'townHall', level: 9, reducers: { ...none, wood: 9 } }, [bangkok, chiangMai], 0.059);
  assert.deepEqual([exact.wood, exact.marble, exact.approx], [2118, 1386, false]);
  // a third city with Carpenter 20: base = 2342 / (1 - R) ; wood = base * (1 - R - 0.20)
  const est = costFor({ type: 'townHall', level: 9, reducers: { ...none, wood: 20 } }, [bangkok, chiangMai], 0.059);
  assert.equal(est.approx, true);
  assert.ok(Math.abs(est.wood - Math.round(2342 / (1 - 0.059) * (1 - 0.059 - 0.2))) <= 1);
  assert.equal(est.marble, 1386);
  const unknown = costFor({ type: 'townHall', level: 9, reducers: { ...none, wood: 20 } }, [bangkok], null);
  assert.equal(unknown.wood, null); assert.equal(unknown.approx, true); assert.equal(unknown.marble, 1386);
  assert.equal(costFor({ type: 'tavern', level: 9, reducers: none }, [bangkok], 0.05), null);
});

test('observer files the cost under the city and slot, with the reducer levels, only for own cities', () => {
  const bus = createBus(); const events = []; bus.on('ikariam:buildings.costs.updated', e => events.push(e.payload));
  const obs = createObserver({ bus, now: () => 1000 });
  const header = { gold: '1', currentResources: { 1: 1, 2: 1, 3: 1, 4: 1, resource: 1, citizens: 1, population: 1 }, maxResources: { resource: 1 }, cityDropdownMenu: { city_554: { id: 554, name: 'A', coords: '[1:1] ', tradegood: 1, relationship: 'ownCity' }, selectedCity: 'city_554' } };
  const bg = { id: 554, name: 'A', underConstruction: -1, position: [{ building: 'townHall', level: 8, name: 'Town Hall' }, { building: 'carpentering', level: 9, name: 'Carpenter' }] };
  const html = box(554, 0, 8, 9, [['wood', 2118, 'Building material'], ['marble', 1386, 'Marble']]);
  obs.observe([['updateGlobalData', { headerData: header, backgroundData: bg }], ['changeView', ['townHall', html, []]]]);
  const costs = obs.cityData(554).upgradeCosts;
  assert.equal(costs[0].type, 'townHall'); assert.equal(costs[0].level, 9); assert.equal(costs[0].wood, 2118); assert.equal(costs[0].reducers.wood, 9);
  assert.deepEqual(events, [{ cityId: 554, position: 0 }]);
  obs.observe([['updateGlobalData', { headerData: header, backgroundData: bg }], ['changeView', ['townHall', html, []]]]);
  assert.equal(events.length, 1);                                   // same cost again: no event
  obs.observe([['updateGlobalData', { headerData: header, backgroundData: bg }], ['changeView', ['townHall', box(999, 0, 8, 9, [['wood', 5, 'x']]), []]]]);
  assert.equal(obs.cityData(999), null);                            // a city the list does not mark as own is never filed
});
