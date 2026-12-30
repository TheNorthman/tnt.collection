import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planWine } from '../../src/shared/wineLevel.js';
import { parseWineForm, buildWineBody, parseWineReply } from '../../src/ikariam/wine.js';

const satPerWine = [0, 60, 120, 181, 242, 304];
const town = { satisfaction: 200, wineBonus: 242, housing: 1000, population: 990, satPerWine, max: 5 };

test('optimal: a full town gets the least wine that keeps it happy', () => {
    // without wine -42: level 1 gives 18
    assert.deepEqual(planWine({ ...town, population: 1000, mode: 'optimal' }), { from: 4, level: 1, after: 18, full: true, fits: true });
});
test('optimal: a town that is not full gets the most wine', () => {
    assert.deepEqual(planWine({ ...town, mode: 'optimal' }), { from: 4, level: 5, after: 262, full: false, fits: true });
});
test('max is the highest level the Tavern offers', () => {
    assert.deepEqual(planWine({ ...town, population: 1000, mode: 'max' }), { from: 4, level: 5, after: 262, full: true, fits: true });
});
test('a town that cannot be filled says so', () => {
    assert.deepEqual(planWine({ ...town, mode: 'optimal', housing: 2000 }), { from: 4, level: 5, after: 262, full: false, fits: false });
});
test('missing figures give no plan', () => {
    assert.equal(planWine({ ...town, mode: 'optimal', housing: null }), null);
});

const reply = (fb) => JSON.stringify([
    ['changeView', ['tavern', '<select id="wineAmount" name="amount"> <option value="0" >No wine</option> <option value="1">2 Wine per hour </option> <option value="2">1,004 Wine per hour </option> </select>']],
    ['updateTemplateData', { load_js: { filepath: 'x.js', params: JSON.stringify({ satPerWine: [0, 60, 120] }) } }],
    ...(fb ? [['provideFeedback', fb]] : [])
]);
test('the Tavern reply gives the levels and what each satisfies', () => {
    assert.deepEqual(parseWineForm(reply()), { perHour: [0, 2, 1004], max: 2, satPerWine: [0, 60, 120] });
    assert.equal(parseWineForm('nonsense'), null);
});
test('the request is the recorded one', () => {
    assert.equal(buildWineBody({ cityId: 13196, position: 8, level: 40, token: 'T' }), 'action=CityScreen&function=assignWinePerTick&cityId=13196&position=8&amount=40&backgroundView=city&currentCityId=13196&templateView=tavern&actionRequest=T&ajax=1');
});
test('feedback type 10 is an accepted serving', () => {
    assert.equal(parseWineReply(reply([{ location: 5, text: '', type: 10 }])).ok, true);
    assert.equal(parseWineReply(reply([{ text: 'no', type: 11 }])).ok, false);
    assert.equal(parseWineReply(reply()).ok, false);
});
