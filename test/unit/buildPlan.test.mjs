import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planBuild, townsInScope } from '../../src/shared/buildPlan.js';
import { parseTrainView, trainFormOk, buildTrainBody, parseOrderReply } from '../../src/ikariam/training.js';
import { TNT_UNIT_STATS } from '../../src/ikariam/static/unitStats.js';

const town = (over = {}) => ({ isOwn: true, islandId: '7', wood: 100000, sulfur: 100000, citizens: 1000, buildings: { barracks: [{ level: 20 }] }, ...over });
const offer = (secs, sulfur = 30) => ({ s302: { cost: { wood: 30, sulfur }, citizens: 2, secs } });
const plan = (towns, n, by) => planBuild({ wanted: { s302: n }, towns, stats: TNT_UNIT_STATS, by });
const t = (id, secs, over = {}, sulfur) => ({ id, city: town(over), offer: offer(secs, sulfur), queueSecs: 0 });

test('scope: town, island, empire; foreign towns never', () => {
    const cities = { 1: town(), 2: town(), 3: town({ islandId: '9' }), 4: town({ isOwn: false }) };
    assert.deepEqual(townsInScope(cities, '1', 'town').map(x => x.id), ['1']);
    assert.deepEqual(townsInScope(cities, '1', 'island').map(x => x.id), ['1', '2']);
    assert.deepEqual(townsInScope(cities, '1', 'empire').map(x => x.id), ['1', '2', '3']);
});
test('by time: the faster Barracks takes more, a busy queue less', () => {
    const p = plan([t('1', 60), t('2', 30)], 30, 'time');
    assert.deepEqual(p.orders.map(o => [o.units.s302, o.doneSecs]), [[10, 600], [20, 600]]);
    const busy = plan([t('1', 60), { ...t('2', 60), queueSecs: 600 }], 10, 'time');
    assert.deepEqual(busy.orders.map(o => o.id), ['1']);
});
test('by sulfur cost: the cheaper town first; equal cost is spread like by time', () => {
    assert.deepEqual(plan([t('1', 60), t('2', 60, {}, 24)], 10, 'sulfur').orders.map(o => o.id), ['2']);
    assert.equal(plan([t('1', 60), t('2', 60)], 10, 'sulfur').orders.length, 2);
});
test('resources and citizens limit a town, the rest is reported', () => {
    const p = plan([t('1', 60, { citizens: 5 })], 5, 'sulfur');
    assert.equal(p.orders[0].units.s302, 2);
    assert.equal(p.short.s302.n, 3);
});
test('no offer: says which Barracks level is needed', () => {
    const p = plan([{ id: '1', city: town({ buildings: { barracks: [{ level: 2 }] } }), offer: null }], 1);
    assert.match(p.short.s302.why, /Barracks level 6/);
});

const html = '<input type="hidden" name="action" value="BuildUnits"> <input type="hidden" name="actionRequest" value="x"> <input type="hidden" name="cityId" value="13203"> <input type="hidden" name="position" value="4">'
    + '<input id="js_barracksBuyTextfield1" type="text" name="303" value="0"><div id="js_barracksCosts1" class="costs"><ul class="resources"><li class="citizens" title="Citizens"><span class="accesshint">Citizens: </span>2</li><li class="wood" title="Building material"><span class="accesshint">Building material: </span>1,040</li><li class="sulfur" title="Sulfur"><span class="accesshint">Sulfur: </span>30</li><li class="time" title="Building time"><span class="accesshint">Building time: </span>1m 28s</li></ul></div>'
    + '<input type="text" name="302" value="0">';
const reply = JSON.stringify([['updateGlobalData', {}], ['changeView', ['barracks', html]]]);

test('training form: costs, time, body and reply', () => {
    const info = parseTrainView(reply, 'army');
    assert.deepEqual(info.units, { s303: { cost: { wood: 1040, sulfur: 30 }, citizens: 2, upkeep: 0, secs: 88 } });
    assert.ok(trainFormOk(info, 13203) && !trainFormOk(info, 1));
    assert.equal(buildTrainBody({ info, units: { s303: 5 }, cityId: 13203, kind: 'army', token: 'abc' }),
        '303=5&302=0&action=BuildUnits&cityId=13203&position=4&actionRequest=abc&backgroundView=city&currentCityId=13203&templateView=barracks&ajax=1');
    assert.equal(parseOrderReply(reply, 'army').ok, true);
    assert.equal(parseOrderReply('[["updateGlobalData",{}]]', 'army').ok, false);
    assert.equal(parseOrderReply('[["provideFeedback",[{"type":11,"text":"no"}]]]', 'army').ok, false);
    assert.equal(parseOrderReply('[["provideFeedback",[{"type":11,"locakey":"TXT_ERROR_WRONG_REQUEST_ID"}]]]', 'army').retry, true);
});

test('training form: empty view filled by the template data', () => {
    const empty = '<input type="hidden" name="action" value="BuildUnits"><input type="hidden" name="cityId" value="7"><input id="js_barracksBuyTextfield1" type="text" value="0"><div id="js_barracksCosts1" class="costs"></div>';
    const costs = '<ul class="resources"><li class="citizens"><span class="accesshint">Citizens: </span>2</li><li class="wood"><span class="accesshint">x: </span>30</li><li class="time"><span class="accesshint">Building time: </span>58s</li></ul>';
    for (const tpl of [
        { js_barracksBuyTextfield1: { name: '302', value: 0 }, js_barracksCosts1: costs },
        { js_barracksBuyTextfield1: { value: 0 }, js_barracksUnitHelp1: { href: '?view=unitdescription&helpId=9&unitId=302' }, js_barracksCosts1: { html: costs } },
    ]) {
        const info = parseTrainView(JSON.stringify([['changeView', ['barracks', empty]], ['updateTemplateData', tpl]]), 'army');
        assert.deepEqual(info.units, { s302: { cost: { wood: 30 }, citizens: 2, upkeep: 0, secs: 58 } });
        assert.deepEqual(info.fields, ['302']);
    }
});

// the inputs as the game sends them (dev report 2026-12-30): type=hidden without quotes, filled by template data
test('training form: the real reply shape gives a form for the asked town', () => {
    const view = '<input type=hidden name="action" value="BuildUnits"/> <input type="hidden" name="actionRequest" value="x"/> <input type=hidden name="cityId" value="13206"/> <input type=hidden name="position" value="4"/>'
        + '<input class="button" type="submit" id="button_recruit" value="Recruit"> <input\n  id="js_barracksBuyTextfield1" type="text"  name="303" value="0" size="4" readonly="readonly"/>';
    const tpl = {
        js_barracksBuyTextfield1: { class: 'textfield', clearAttribute: 'readonly' },
        js_barracksCosts1: { text: '<ul class="resources"><li class="citizens" title="Citizens"><span class="accesshint">Citizens: </span>2</li><li class="wood"><span class="accesshint">Building material: </span>40</li><li class="time"><span class="accesshint">Building time: </span>1m 28s</li></ul>' },
    };
    const info = parseTrainView(JSON.stringify([['changeView', ['barracks', view]], ['updateTemplateData', tpl]]), 'army');
    assert.ok(trainFormOk(info, 13206));
    assert.equal(buildTrainBody({ info, units: { s303: 2 }, cityId: 13206, kind: 'army', token: 't' }),
        '303=2&action=BuildUnits&cityId=13206&position=4&actionRequest=t&backgroundView=city&currentCityId=13206&templateView=barracks&ajax=1');
});

test('crystal is read from the game\'s "glass" cost, a town without crystal gets no Tender', () => {
    const li = (c, v) => `<li class="${c}" title="x"><span class="accesshint">x: </span>${v}</li>`;
    const reply = [
        ['changeView', ['shipyard', '<input type=hidden name="action" value="BuildShips"/><input type=hidden name="cityId" value="1"/><input id="js_barracksBuyTextfield1" type="text" name="220" value="0"/>']],
        ['updateTemplateData', { js_barracksBuyTextfield1: { class: 'textfield' }, js_barracksCosts1: { text: `<ul class="resources">${li('citizens', 7)}${li('wood', 150)}${li('glass', 125)}${li('sulfur', 125)}</ul>` } }],
    ];
    const offer = parseTrainView(reply, 'fleet').units;
    assert.deepEqual(offer.s220.cost, { wood: 150, crystal: 125, sulfur: 125 });
    const town = (crystal) => ({ isOwn: true, wood: 1000, crystal, sulfur: 1000, citizens: 100, position: {} });
    const plan = planBuild({ wanted: { s220: 1 }, towns: [{ id: '1', city: town(0), offer }, { id: '2', city: town(500), offer }], stats: { s220: { req: { building: 5, level: 1 }, cost: {} } } });
    assert.deepEqual(plan.orders.map(o => o.id), ['2']);
});
