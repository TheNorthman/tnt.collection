import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTrainingQueue, parseDuration, pendingUnits, withTimes } from '../../src/shared/trainingQueue.js';

test('durations', () => { assert.equal(parseDuration('29m 46s'), 1786); assert.equal(parseDuration('1h 3m'), 3780); assert.equal(parseDuration('01h 03m'), 3780); assert.equal(parseDuration('x'), null); });
test('Barracks queue from the real markup', () => {
    const html = '<div id="unitConstructionList" class="dynamic"> <div class="unitConstructionBlock"> <h4 class="smallFont"><b>(1) Under construction</b></h4> <div class="margin10_10_0 running"> <div class="time smallFont" id="unitBuildCountDown">29m 46s</div> </div> <div class="army_wrapper" title="Swordsman"> <div class="army army_small normal s302"> </div> <div class="unitcounttextlabel">45</div> </div> </div> <div class="unitConstructionBlock"> <h4 class="smallFont"> (2) In Queue - <span class="bold red" id="counter15524390">1h 3m</span>: </h4> <div class="hidden"> <div class="time smallFont" id="unitBuildCountDown">01h 03m</div> </div> <div class="army_wrapper" title="x"> <div class="army army_small normal s308"> </div> <div class="unitcounttextlabel">5</div> </div> </div>';
    const q = parseTrainingQueue(html);
    assert.deepEqual(q.map(b => [b.units, b.secs]), [[{ s302: 45 }, 1786], [{ s308: 5 }, 3780]]);
    const p = pendingUnits(q.map(b => ({ units: b.units, endAt: 1000 + b.secs * 1000 })), 1000);
    assert.deepEqual(p.units, { s302: 45, s308: 5 });
    assert.equal(pendingUnits([{ units: { s302: 1 }, endAt: 5 }], 10).next, null);
});

test('progress of the running batch gives its start', () => {
    const html = '<div class="unitConstructionBlock"><div class="margin10_10_0 running"><div class="bar" id="unitBuildProgress" style="width: 50%;"></div><div id="unitBuildCountDown">10m 0s</div></div><div class="army_wrapper"><div class="army army_small normal s302"> </div><div class="unitcounttextlabel">3</div></div></div>';
    const b = withTimes(parseTrainingQueue(html), 1000000);
    assert.equal(b[0].endAt, 1600000);
    assert.equal(b[0].startAt, 400000);   // half done after 10 min: the whole batch takes 20 min
});

import { settleTraining } from '../../src/shared/trainingQueue.js';
test('finished batches join the army once', () => {
    const st = { city: { 1: { army: { s302: 10 }, militaryUnits: 10, militaryAt: 500 } }, training: { 1: { army: { batches: [{ units: { s302: 45 }, endAt: 1000 }, { units: { s311: 5 }, endAt: 5000 }] } } } };
    assert.equal(settleTraining(st, 2000), true);
    assert.equal(st.city[1].army.s302, 55); assert.equal(st.city[1].militaryUnits, 55);
    assert.equal(settleTraining(st, 2000), false);
    assert.equal(settleTraining(st, 6000), true); assert.equal(st.city[1].army.s311, 5);
});

import { parseDeployView } from '../../src/ikariam/deploy.js';
test('fleet deployment view id', () => {
    const html = '<input name="islandId" value="55"><script>create_slider({maxValue: 7, textfield: "cargo_fleet_210"});</script>';
    const r = parseDeployView(JSON.stringify([['changeView', ['deploymentFleet', html, []]]]), 'fleet');
    assert.equal(r.islandId, '55'); assert.equal(r.units.s210.max, 7);
});
