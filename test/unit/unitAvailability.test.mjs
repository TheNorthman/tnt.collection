import test from 'node:test';
import assert from 'node:assert/strict';
import { parseResearchFlags, buildingLevel, unitStatus } from '../../src/shared/unitAvailability.js';
import { TNT_UNIT_STATS } from '../../src/ikariam/static/unitStats.js';

test('help page research flags', () => {
    const html = `<span class="available">* <a href="?view=buildingDetail&buildingId=5">Shipyard ( 4 )</a></span>
        <span class="notAvailable red">* <a onclick="x" href="?view=researchDetail&researchId=1060&helpId=17">Greek Fire</a></span>
        <span class="available">* <a href="?view=researchDetail&researchId=4030&helpId=17">Professional Army</a></span>`;
    assert.deepEqual(parseResearchFlags(html), { 1060: false, 4030: true });
    assert.deepEqual(parseResearchFlags(undefined), {});
});

test('building level of a town: highest, 0 when none, null when never seen', () => {
    assert.equal(buildingLevel({ buildings: { barracks: [{ level: '3' }, { level: 10 }] } }, 'barracks'), 10);
    assert.equal(buildingLevel({ buildings: {} }, 'barracks'), 0);
    assert.equal(buildingLevel({}, 'barracks'), null);
});

test('unit status: building level per town, research per player', () => {
    const req = TNT_UNIT_STATS.s308.req;                                  // Steam Giant: Barracks 12 + Robotics
    const town = (lvl) => ({ buildings: { barracks: [{ level: lvl }] } });
    assert.equal(unitStatus(req, town(10), { 4110: true }).ok, false);    // building too low
    assert.equal(unitStatus(req, town(12), { 4110: false }).ok, false);   // research missing
    assert.equal(unitStatus(req, town(12), {}).ok, null);                 // research unknown
    assert.equal(unitStatus(req, town(12), { 4110: true }).ok, true);
    assert.equal(unitStatus(req, town(12), {}, true).ok, true);           // units owned: the research is there
    assert.equal(unitStatus(req, {}, { 4110: true }).ok, null);           // buildings never seen
    assert.equal(unitStatus(TNT_UNIT_STATS.s319.req, town(0)).ok, true);  // Spartan has no requirement
});
