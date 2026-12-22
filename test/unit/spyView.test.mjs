import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHideout, parseMissionWindow, parseSpyReply, mergeSpies } from '../../src/ikariam/spyView.js';

// condensed from the real replies of 2026-12-22
const HIDEOUT = `<div id="mainview"> <div id="tabSafehouse"> <form id="buildForm"> <input type="hidden" name="cityId" value="34114"/> <input type="hidden" name="position" value="12"/> </form>
<div class="contentBox01h"><h3 class="header">Info</h3> <div class="spy_stats_content"> <b>You can train 45</b> <ul class="disc-list"> <li>0 are waiting on their training</li> <li>40 are currently working in the defense</li> <li>5 are currently in use</li> </ul> </div> </div> </div>
<div class="contentBox01h"> <h3 class="header">Current Spy Missions</h3> <div class="content"> <div class="spyinfo"> <ul> <li class="user"> <a href="index.php?view=avatarProfile&avatarId=102807" onclick="x">Star Fleet</a> [<a href="index.php?view=allyPage&allyId=9" onclick="x">AuLux</a>] </li> <li title="Residence" class="city"> <a title="Tellar Prime" href="index.php?view=city&cityId=26472">Tellar Prime (33:5)</a> </li> <li> 5 are currently in use </li> <li title="Status" class="status">Your spies are awaiting new orders.</li> </ul> </div> </div> </div> </div>`;
const MISSION = `<div id="mainview"><h3 class="header">Select mission for spies in Tellar Prime</h3><input type="hidden" name="targetCity" value="26472"/>
<span class="before"></span><span id="js_spyCount_13198">5</span><span class="after"></span> <span id="js_decoy_spyCount_13198">5</span> <div class="city_name floatleft">Herning</div>
<span class="before"></span><span id="js_spyCount_34114">3</span><span class="after"></span> <span id="js_decoy_spyCount_34114">3</span> <div class="city_name floatleft">Grindsted</div></div>`;

test('hideout: counts and missions', () => {
    const h = parseHideout(HIDEOUT);
    assert.equal(h.cityId, 34114); assert.equal(h.capacity, 45); assert.equal(h.waiting, 0); assert.equal(h.home, 40); assert.equal(h.abroad, 5);
    assert.equal(h.missions.length, 1);
    assert.deepEqual(h.missions[0], { targetId: 26472, town: 'Tellar Prime', x: 33, y: 5, owner: 'Star Fleet', ownerId: 102807, ally: 'AuLux', count: 5, status: 'Your spies are awaiting new orders.' });
});
test('mission window: spies per own town in the target', () => {
    const m = parseMissionWindow(MISSION);
    assert.equal(m.targetId, 26472); assert.equal(m.town, 'Tellar Prime');
    assert.deepEqual(m.homes, [{ cityId: 13198, name: 'Herning', count: 5 }, { cityId: 34114, name: 'Grindsted', count: 3 }]);
});
test('reply and merge', () => {
    const ev = parseSpyReply([['updateGlobalData', {}], ['changeView', ['safehouse', HIDEOUT, []]]]);
    assert.equal(ev.kind, 'hideout');
    const st = {}; mergeSpies(st, ev, 1000);
    assert.equal(st.homes[34114].home, 40);
    mergeSpies(st, parseSpyReply([['changeView', ['spyMissions', MISSION, []]]]), 2000);
    assert.equal(st.homes[34114].missions[0].count, 3);   // the mission window refreshes the count in that town
    assert.equal(st.homes[13198].missions[0].count, 5);
    assert.equal(parseSpyReply([['changeView', ['city', '<div></div>', []]]]), null);
});

test('hideout on another wording: defence / on a mission / no missions', () => {
    const h = parseHideout(`<input type="hidden" name="cityId" value="7"/><div id="tabSafehouse"><div class="spy_stats_content"><b>You can train 4</b><ul class="disc-list"><li>0 are waiting on their training</li><li>4 are currently working in the defence</li><li>0 are currently on a mission</li></ul></div></div></div></div><h3 class="header">Spy on a mission</h3> None of your spies are currently on a mission!`);
    assert.equal(h.cityId, 7); assert.equal(h.capacity, 4); assert.equal(h.home, 4); assert.equal(h.abroad, 0); assert.deepEqual(h.missions, []);
});
