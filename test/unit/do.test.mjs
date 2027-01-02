import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/bus.js');
await import('../../src/ikariam/do.js');
const names = [];
tnt.core.bus.on('ikariam:*', e => names.push([e.name.replace('ikariam:', ''), e.payload]));

test('switchTo uses the game call first and reports it', () => {
  const calls = [];
  globalThis.ajaxHandlerCall = (u) => calls.push(u);
  assert.equal(tnt.ikariam.do.city.switchTo('554'), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0], '?action=header&function=changeCurrentCity&oldView=city&cityId=554&islandX=0&islandY=0&backgroundView=city');
  assert.deepEqual(names.at(-1), ['command.issued', { command: 'city.switchTo', cityId: 554 }]);
});

test('invalid ids are rejected without touching the game', () => {
  const calls = [];
  globalThis.ajaxHandlerCall = (u) => calls.push(u);
  for (const bad of [undefined, null, 'abc', 0, -3, 1.5, '']) assert.equal(tnt.ikariam.do.city.switchTo(bad), false);
  assert.deepEqual(calls, []);
  assert.equal(names.at(-1)[0], 'command.rejected');
});

test('falls back to the dropdown, and a total failure is reported, not thrown', () => {
  delete globalThis.ajaxHandlerCall;
  const log = [];
  globalThis.$ = (sel) => (sel === '#js_GlobalMenu_citySelect'
    ? { length: 1, val(v) { log.push(['val', v]); return this; }, trigger(ev) { log.push(['trigger', ev]); return this; } }
    : { length: 0 });
  assert.equal(tnt.ikariam.do.city.switchTo(7), true);
  assert.deepEqual(log, [['val', 7], ['trigger', 'change']]);
  globalThis.$ = () => { throw new Error('no dom'); };
  globalThis.window = { location: { href: 'https://x/?view=city' } };
  globalThis.URL = URL;
  assert.doesNotThrow(() => tnt.ikariam.do.city.switchTo(7));
});

test('building.open opens the dialog in the current city, or switches first and clicks the building link once the city changed', async () => {
  const calls = []; const clicked = [];
  globalThis.ajaxHandlerCall = (u) => calls.push(u);
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 554 }) };
  assert.equal(tnt.ikariam.do.building.open(554, 7, 'warehouse'), true);          // no link in the page: the plain call
  assert.deepEqual(calls, ['?view=warehouse&cityId=554&position=7&backgroundView=city']);
  calls.length = 0;
  globalThis.document = { querySelector: () => ({ href: '?view=academy&cityId=648&position=5', click: () => clicked.push('link') }) };
  assert.equal(tnt.ikariam.do.building.open(648, 5, 'academy'), true);
  assert.equal(calls.length, 1);                                   // only the city switch so far
  assert.ok(calls[0].includes('changeCurrentCity') && calls[0].includes('cityId=648'));
  tnt.core.bus.emit('ikariam:city.changed', { cityId: 648, previous: 554 }, 'ikariam');
  await new Promise(r => setTimeout(r, 700));
  assert.deepEqual(clicked, ['link']);
  for (const bad of [[0, 1, 'x'], [5, -1, 'x'], [5, 1, ''], [5, 1, 'a b'], ['z', 1, 'x']]) assert.equal(tnt.ikariam.do.building.open(...bad), false);
  assert.equal(calls.length, 1);
  delete globalThis.document; delete tnt.ikariam.observer;
});

test('building.open clicks the building link of the city view when it exists (the game then makes its own call)', () => {
  const calls = []; const clicks = [];
  globalThis.ajaxHandlerCall = (u) => calls.push(u);
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 554 }) };
  globalThis.document = { querySelector: (sel) => (sel === '#js_CityPosition7Link' ? { click: () => clicks.push(sel) } : null) };
  assert.equal(tnt.ikariam.do.building.open(554, 7, 'warehouse'), true);
  assert.deepEqual([clicks.length, calls.length], [1, 0]);
  delete globalThis.document; delete tnt.ikariam.observer;
});

test('a city switch that reloads the page: the request survives in sessionStorage and the dialog opens once the new page is ready', async () => {
  const store = {}; const clicks = [];
  globalThis.sessionStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } };
  globalThis.ajaxHandlerCall = () => {};
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 554 }) };
  assert.equal(tnt.ikariam.do.building.open(648, 5, 'academy'), true);
  assert.ok(store['tnt:pendingBuildingOpen']);                        // saved before the switch (the page reload would lose everything else)
  // ... page reloads: new page, now in city 648, the observer is ready
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 648 }) };
  globalThis.document = { querySelector: () => ({ href: '?view=academy&cityId=648&position=5', click: () => clicks.push('link') }) };
  tnt.core.bus.emit('ikariam:ready', {}, 'ikariam');
  await new Promise(r => setTimeout(r, 800));
  assert.deepEqual(clicks, ['link']);
  assert.equal(store['tnt:pendingBuildingOpen'], undefined);          // used up: never opens twice
  // a request that is too old, or for another city, is dropped
  store['tnt:pendingBuildingOpen'] = JSON.stringify({ cityId: 648, position: 5, view: 'academy', at: Date.now() - 60000 });
  tnt.core.bus.emit('ikariam:ready', {}, 'ikariam');
  await new Promise(r => setTimeout(r, 800));
  assert.deepEqual(clicks, ['link']);
  delete globalThis.document; delete globalThis.sessionStorage; delete tnt.ikariam.observer;
});

test('mine.open loads the island view with the mine dialog (layout kept) in the current city, and rejects bad input', () => {
  const loc = { href: 'https://s32-dk.ikariam.gameforge.com/?view=city&cityId=1' };
  globalThis.window = { location: loc };
  globalThis.ikariam = { mainbox_x: 607, sidebar_x: 157 };
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 628 }) };
  assert.equal(tnt.ikariam.do.mine.open(628, 'wood'), true);
  assert.equal(loc.href, 'https://s32-dk.ikariam.gameforge.com/?view=island&dialog=resource&cityId=628&currentCityId=628&oldBackgroundView=city&mainbox_x=607&sidebar_x=157');
  assert.equal(tnt.ikariam.do.mine.open(628, 'luxury'), true);
  assert.match(loc.href, /dialog=tradegood/);
  for (const bad of [[0, 'wood'], [5, 'x']]) assert.equal(tnt.ikariam.do.mine.open(...bad), false);
  delete globalThis.window; delete globalThis.ikariam; delete tnt.ikariam.observer;
});

// ---- sending goods ----
const { buildTransportBody, parseTransportView, parseSendReply, viewUrl } = await import('../../src/ikariam/transport.js');

test('the send body matches the recorded order (test account, 2 ships, 1000 wood)', () => {
  const body = buildTransportBody({ srcId: 554, dstId: 561, cargo: { wood: 1000 }, ships: 2, token: 'tok', fields: { islandId: '5694', max_capacity: '5' } });
  assert.equal(body, 'action=transportOperations&function=loadTransportersWithFreight&destinationCityId=561&islandId=5694&oldView=&position=&avatar2Name=&city2Name=&type=&activeTab=&transportDisplayPrice=0&premiumTransporter=0&normalTransportersMax=2&cargo_resource=1000&cargo_tradegood1=0&cargo_tradegood2=0&cargo_tradegood3=0&cargo_tradegood4=0&capacity=5&max_capacity=5&jetPropulsion=0&transporters=2&backgroundView=city&currentCityId=554&templateView=transport&currentTab=tabSendTransporter&actionRequest=tok&ajax=1');
});
test('luxury goods go into their own cargo fields', () => {
  const body = buildTransportBody({ srcId: 1, dstId: 2, cargo: { wine: 500, sulfur: 1500 }, ships: 4, token: 't' });
  assert.match(body, /cargo_tradegood1=500/); assert.match(body, /cargo_tradegood4=1500/); assert.match(body, /cargo_resource=0/);
});
test('the transport view gives journey time, free ships and hidden fields', () => {
  const html = `<input type="hidden" name="islandId" value="5694"/><input id="max_capacity" type="hidden" name="max_capacity" value="5"/><script>transportConfig = { 'journeyDuration': 970, 'transporterSpeed': 60, 'availableTransporters': 18, 'maxCapacityPerTransport': 500, 'loadingSpeed': 2.8, 'freeFreighters' : 2, 'freighterCapacity': 50000 }</script><input id="selectedFreightersInput" name="freightersMax" value="0"/>`;
  const v = parseTransportView([['changeView', ['transport', html]]]);
  assert.deepEqual([v.journeySeconds, v.freeShips, v.shipCapacity, v.fields.islandId, v.fields.max_capacity], [970, 18, 500, '5694', '5']);
  assert.deepEqual([v.freeFreighters, v.freighterCapacity, v.freighterInputs.length], [2, 50000, 1]);
  assert.equal(parseTransportView([['changeView', ['port', html]]]), null);
  assert.equal(parseTransportView('nope'), null);
});
test('the answer: type 10 is success, anything else a refusal', () => {
  assert.equal(parseSendReply([['provideFeedback', [{ text: 'Your order has been carried out.', type: 10 }]]]).ok, true);
  assert.equal(parseSendReply([['provideFeedback', [{ text: 'Not enough.', type: 11 }]]]).ok, false);
  assert.equal(parseSendReply([['provideFeedback', [{ text: 'Not enough.', type: 11 }]]]).badToken, false);
  assert.equal(parseSendReply([['provideFeedback', [{ text: 'x', type: 11, locakey: 'TXT_ERROR_WRONG_REQUEST_ID' }]]]).badToken, true);
  assert.equal(parseSendReply([['updateGlobalData', {}]]).badToken, true);
  assert.equal(parseSendReply([]).ok, false);
});
test('an invalid order is not sent', async () => {
  let fetched = 0; globalThis.fetch = async () => { fetched++; return { text: async () => '[]' }; };
  assert.equal((await tnt.ikariam.do.transport.send({ srcId: 554, dstId: 554, cargo: {}, ships: 1 })).ok, false);
  assert.equal(fetched, 0);
  assert.equal(viewUrl({ srcId: 1, dstId: 2, token: 'a b' }).includes('actionRequest=a+b'), true);
});

test('a real send from the town on screen goes through the game\'s own handler, from another town to neither (its header numbers belong to the town on screen)', async () => {
  const okReply = JSON.stringify([['provideFeedback', [{ text: 'Your order has been carried out.', type: 10 }]], ['changeView', ['port', '<div/>']]]);
  globalThis.fetch = async () => ({ text: async () => okReply });
  const fed = [], seen = [];
  globalThis.ikariam = { model: { actionRequest: 'tok' }, controller: { ajaxResponder: { parseResponse: (t) => fed.push(t) } } };
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 554 }), observe: (t) => seen.push(t) };
  let r = await tnt.ikariam.do.transport.send({ srcId: 554, dstId: 561, cargo: { wood: 500 }, ships: 1 });
  assert.equal(r.ok, true); assert.equal(fed.length, 1); assert.equal(seen.length, 0);
  const { createFacts } = await import('../../src/ikariam/facts.js'), { createTownFacts } = await import('../../src/ikariam/townFacts.js');
  const facts = createFacts({ ns: { get: (k, d) => d, set: () => true } });
  facts.put(628, { 'city.resources': { wood: 1000, wine: 215 } }, { source: 'reply', at: 100 });
  tnt.ikariam.townFacts = createTownFacts({ facts });
  r = await tnt.ikariam.do.transport.send({ srcId: 628, dstId: 561, cargo: { wood: 500, wine: 179 }, ships: 1 });
  assert.equal(r.ok, true); assert.equal(r.onScreen, false); assert.equal(fed.length, 1); assert.equal(seen.length, 0);
  const stock = facts.get(628, 'city.resources');   // the sender's reply is not read, so the store takes the goods off itself
  assert.deepEqual([stock.value, stock.source], [{ wood: 500, wine: 36 }, 'sent']);
  facts.put(628, { 'city.resources': { wood: 1000, wine: 215 } }, { source: 'reply', at: 100 });   // the older sighting does not bring them back
  assert.equal(facts.get(628, 'city.resources').value.wine, 36);
  delete tnt.ikariam.townFacts;
  delete globalThis.ikariam;
});

test('journey formula reproduces the recorded 970 s and gives the freighter time', async () => {
  const { journeySeconds } = await import('../../src/ikariam/transport.js');
  const c = { distance: 1.4142135623730951, fleetJourneyTime: 72000, transporterSpeed: 60, worldBonus: 1.75, governmentBonus: 1, tritonInjectorLevel: 0, poseidonEffect: 0, marineChartArchiveBonus: 1, minimumJourneyDuration: 90 };
  assert.equal(journeySeconds(c), 970);
  assert.equal(journeySeconds(c, true), 16971);                       // ceil(60*1.75/20)=6 -> 101823.4/6 = 16970.6, rounded up
  assert.equal(journeySeconds({ ...c, marineChartArchiveBonus: 0.5 }), 485);   // Sea Chart Archive halves it
  assert.equal(journeySeconds({ ...c, distance: 0.0001 }), 90);       // never below the minimum
  assert.equal(journeySeconds({ ...c, worldBonus: undefined }), null);
});

test('a freighter order carries usedFreightersShips after normalTransportersMax (recorded on a real account: 1 freighter + 1 merchant ship, 35,419 wood + 18,201 marble)', () => {
  const body = buildTransportBody({ srcId: 13204, dstId: 13197, cargo: { wood: 35419, marble: 18201 }, ships: 1, freighters: 1, token: 't', fields: { islandId: '4136', max_capacity: '5' } });
  assert.match(body, /normalTransportersMax=1&usedFreightersShips=1&cargo_resource=35419&cargo_tradegood1=0&cargo_tradegood2=18201&/);
  assert.match(body, /&transporters=1&/);
  assert.doesNotMatch(buildTransportBody({ srcId: 1, dstId: 2, cargo: {}, ships: 1, token: 't' }), /usedFreightersShips/);
});
test('a freighters-only order is accepted by the command, an empty one is not', async () => {
  const bodies = [];
  globalThis.fetch = async (url, o) => { if (o?.body) bodies.push(o.body); return { text: async () => JSON.stringify([['provideFeedback', [{ text: 'ok', type: 10 }]]]) }; };
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 999 }), observe: () => {} };
  const a = await tnt.ikariam.do.transport.send({ srcId: 5, dstId: 6, cargo: { wood: 50000 }, ships: 0, freighters: 1 });
  assert.equal(a.ok, true); assert.match(bodies[0], /transporters=0/);
  assert.equal((await tnt.ikariam.do.transport.send({ srcId: 5, dstId: 6, cargo: {}, ships: 0, freighters: 0 })).ok, false);
  assert.equal(bodies.length, 1);
});

test('replyToken reads the next actionRequest from updateGlobalData', async () => {
  const { replyToken } = await import('../../src/ikariam/transport.js');
  assert.equal(replyToken(JSON.stringify([['changeView', ['x', '']], ['updateGlobalData', { actionRequest: 'abc123' }]])), 'abc123');
  assert.equal(replyToken('not json'), null);
  assert.equal(replyToken('[["updateGlobalData",{}]]'), null);
});

test('reading a town abroad switches the server back to the town on screen, or the next reload would open there', async () => {
  const urls = [];
  globalThis.fetch = async (url) => { urls.push(url); return { text: async () => '[]' }; };
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 554 }), observe: () => {} };
  await tnt.ikariam.do.military.readAbroad(26472);
  assert.equal(urls.length, 2);
  const back = new URL(urls[1], 'https://x').searchParams;
  assert.deepEqual([back.get('function'), back.get('cityId'), back.get('currentCityId')], ['changeCurrentCity', '554', '26472']);
});

test('TNT sends no background reads of its own while the city switcher runs', async () => {
  let asked = 0;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { asked++; return { text: async () => '[]' }; };
  tnt.ikariam.observer = { snapshot: () => ({ cityId: 554 }) };
  tnt.citySwitcher = { busy: () => true };
  assert.equal(await tnt.ikariam.do.troops.refresh(), false);
  assert.equal(await tnt.ikariam.do.fleet.refresh(), false);
  assert.equal(await tnt.ikariam.do.military.readAbroad(7), false);
  assert.equal(asked, 0);
  delete tnt.citySwitcher; delete tnt.ikariam.observer; globalThis.fetch = realFetch;
});
