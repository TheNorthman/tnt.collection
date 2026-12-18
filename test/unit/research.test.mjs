import test from 'node:test';
import assert from 'node:assert/strict';
import { parseResearchAdvisor } from '../../src/ikariam/researchView.js';
import { researchPlan } from '../../src/shared/researchPlan.js';
import { TNT_RESEARCH } from '../../src/ikariam/static/research.js';

const template = {
    js_researchAdvisorScientists: '204', js_researchAdvisorPoints: '3,862', js_researchAdvisorTime: '216.24', js_researchAdvisorCurrResearchType: 'Economy',
    js_researchAdvisorChangeResearchType0: { class: '' }, js_researchAdvisorChangeResearchTypeTxt0: 'Seafaring', js_researchAdvisorNextResearchName0: 'Greek Fire',
    js_researchAdvisorNextResearchCost0: { text: '9,126', addClass: 'red' }, js_researchAdvisorProgressbar0: { progressbar: { startdate: 100, enddate: 700, currentdate: 400 } },
    js_researchAdvisorChangeResearchType1: { class: 'active' }, js_researchAdvisorChangeResearchTypeTxt1: 'Economy', js_researchAdvisorNextResearchName1: 'Relaxation holiday',
    js_researchAdvisorNextResearchCost1: { text: '9,360' }, js_researchAdvisorProgressbar1: { progressbar: { startdate: 100, enddate: 900, currentdate: 400 } },
    load_js: { params: JSON.stringify({ currResearchType: {
        Conservation: { aHref: '?view=noViewChange&researchId=2010', liClass: 'explored', aClass: '' },
        'Relaxation holiday': { aHref: '?view=noViewChange&researchId=2080', liClass: 'selected unexplorable red', aClass: 'red' },
        Legislation: { aHref: '?view=noViewChange&researchId=2170', liClass: 'gray', aClass: 'gray' } } }) }
};

test('research advisor reply: points, rate, areas with ETA data and the active area list with states', () => {
    const r = parseResearchAdvisor(template);
    assert.equal(r.points, 3862); assert.equal(r.perHour, 216.24); assert.equal(r.scientists, 204); assert.equal(r.area, 'Economy');
    assert.deepEqual(r.areas[0], { type: 'Seafaring', next: 'Greek Fire', cost: 9126, start: 100, end: 700, now: 400 });
    assert.deepEqual(r.list.map(x => [x.id, x.state]), [[2010, 'done'], [2080, 'open'], [2170, 'locked']]);
    assert.equal(parseResearchAdvisor({ js_nothing: 1 }), null);
    assert.equal(parseResearchAdvisor(null), null);
});

test('research tree: Robotics needs Gunpowder; plan counts what is missing and the points', () => {
    assert.equal(TNT_RESEARCH[4110].name, 'Robotics');
    assert.deepEqual(TNT_RESEARCH[4110].req, [4100]);
    const flags = { 4100: false, 4110: false };
    const p = researchPlan(4110, flags, TNT_RESEARCH, 1000, 100);
    assert.deepEqual(p.missing.slice(-2), [4100, 4110]);
    assert.ok(p.points >= TNT_RESEARCH[4110].cost + TNT_RESEARCH[4100].cost);
    assert.equal(p.hours, (p.points - 1000) / 100);
    assert.equal(researchPlan(4110, { 4110: true }, TNT_RESEARCH).missing.length, 0);
    assert.equal(researchPlan(4110, {}, TNT_RESEARCH).unknown, 1);
});
