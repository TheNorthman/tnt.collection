import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMissionView, shipsNeeded, buildMissionBody, missionViewUrl } from '../../src/ikariam/mission.js';

// cut down from the Pillage window recorded on 2027-01-01 (ids changed)
const html = `<div id="mission"><script>new missionController( 250, 620, 480, null, 0, 90, true );</script>
<form id="plunderForm" method="post"> <input type="hidden" name="action" value="transportOperations"/>
<input type="hidden" name="function" value="sendArmyPlunderLand"/> <input type="hidden" name="actionRequest" value="aaaa"/>
<input type="hidden" name="islandId" value="7"/> <input type="hidden" name="destinationCityId" value="42"/>
<input type="hidden" id="cargo_army_304_upkeep" name="cargo_army_304_upkeep" value="3"/> <input class="textfield" id="cargo_army_304" type="text" name="cargo_army_304" value="0"/>
<input type="hidden" name="cargo_army_302_upkeep" value="4"/> <input type="text" name="cargo_army_302" value="0"/>
<input id="extraTransporter" type="text" value="0" name="transporter"/> <input type="submit" class="plunderbutton" value=""/></form>
<script>create_slider({ dir: 'ltr', id: "slider_304", maxValue: 84, textfield: "cargo_army_304" }); var s = ikariam.controller.sliders["slider_304"]; s.upkeep = 2.16; s.weight = 5; s.unitJourneyTime = 600;
create_slider({ dir: 'ltr', id: "slider_302", maxValue: 240, textfield: "cargo_army_302" }); var s = ikariam.controller.sliders["slider_302"]; s.upkeep = 2.88; s.weight = 3;</script></div>`;
const reply = [['changeView', ['plunder', html, []]]];

test('reads units, ships and the island from the form', () => {
    const info = parseMissionView(JSON.stringify(reply), 'plunder');
    assert.deepEqual(info.units, { s304: { max: 84, weight: 5 }, s302: { max: 240, weight: 3 } });
    assert.equal(info.destinationCityId, 42);
    assert.equal(info.freeShips, 250);
    assert.equal(info.capacity, 620);
    assert.equal(info.foreignIsland, true);
    assert.equal(shipsNeeded({ s304: 84, s302: 100 }, info), 2);
    assert.equal(shipsNeeded({ s304: 84 }, { ...info, foreignIsland: false }), 0);
});

test('sends the form back with the units and ships filled in', () => {
    const info = parseMissionView(reply, 'plunder');
    const q = new URLSearchParams(buildMissionBody({ srcId: 9, view: 'plunder', units: { s302: 12 }, ships: 30, info, token: 'bbbb' }));
    assert.equal(q.get('function'), 'sendArmyPlunderLand');
    assert.equal(q.get('actionRequest'), 'bbbb');
    assert.equal(q.get('cargo_army_302'), '12');
    assert.equal(q.get('cargo_army_304'), '0');
    assert.equal(q.get('cargo_army_304_upkeep'), '3');
    assert.equal(q.get('transporter'), '30');
    assert.equal(q.get('currentCityId'), '9');
    assert.equal(q.get('destinationCityId'), '42');
});

test('another view or a reply without the form gives nothing', () => {
    assert.equal(parseMissionView(reply, 'occupy'), null);
    assert.equal(parseMissionView([['provideFeedback', []]], 'plunder'), null);
    assert.match(missionViewUrl({ srcId: 9, dstId: 42, view: 'plunder', token: 't' }), /view=plunder&isMission=1&destinationCityId=42&backgroundView=city&currentCityId=9/);
});
