import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMineView } from '../../src/ikariam/mineView.js';

// Structure as recorded 2026-12-14 (test account), names and numbers made up.
const html = `<div class="dynamic resUpgrade"><div class="content">
<div class="center building_level"><p>Level:</p><p class="headline_huge bold">5</p></div>
<h4 class="bold center">Required for next Level:</h4><ul class="resources"><li class="wood">3,220</li></ul>
<h4 class="bold center">Available:</h4><ul class="resources"><li class="wood">50</li></ul>
<input type="hidden" name="cityId" value="628" /></div></div>
<table class="breakdown_table">
<tr><td class="description">Worker production: </td><td class="value" id="js_resource_tooltip_basic_production">80.00</td></tr>
<tr><td>Cinetheatre: </td><td id="x" class="value" >+ 10%</td></tr>
<tr><td>Gods (Pan):</td><td class="value" >+ 11.00%</td></tr>
<tr><td>Corruption: </td><td  class="value" >- 0%</td></tr>
<tr><td>Total: </td><td class="value" >104</td></tr></table>`;
const tpl = {
    valueWorkers: '80', valueCitizens: '310', valueWorkCosts: '720',
    js_ResourceSlider: { slider: { callback_data: { production_ratio: 1.31 } } },
    js_resource_tooltip_basic_production: { text: '80.00' }, js_resource_tooltip_total_production: { text: 104 },
    videoOfferCountdown: { countdown: { enddate: 1797211847, currentdate: 1797183678 } },
    donationTableContainer: `<table><tbody><tr class="alt own avatar"><td class="ownerName left"><span class='avatarName'>Me</span></td><td class="cityName left">Town A</td><td class="cityLevel">Level 8</td><td class="cityWorkers right">79 Workers</td><td class="ownerDonation">5,134 <img alt="x"/></td></tr>
<tr class="avatar"><td class="ownerName left"><span class='avatarName'>Other</span></td><td class="cityName left">Town B</td><td class="cityLevel">Level 1</td><td class="cityWorkers right">0 Workers</td><td class="ownerDonation">0 <img/></td></tr></tbody></table>`
};

test('parseMineView reads level, donation pool, workers, bonuses and players', () => {
    const m = parseMineView('resource', html, tpl);
    assert.equal(m.kind, 'wood');
    assert.equal(m.level, 5);
    assert.equal(m.required, 3220);
    assert.equal(m.available, 50);
    assert.equal(m.cityId, 628);
    assert.equal(m.workers, 80);
    assert.equal(m.income, 720);
    assert.equal(m.ratio, 1.31);
    assert.equal(m.total, 104);
    assert.deepEqual(m.bonuses.map(b => [b.label, b.pct]), [['Cinetheatre', 10], ['Gods (Pan)', 11], ['Corruption', 0]]);
    assert.equal(m.motivationEnd, 1797211847);
    assert.deepEqual(m.players[0], { name: 'Me', town: 'Town A', level: 8, workers: 79, donated: 5134, own: true, avatarId: null });
    assert.equal(m.players.length, 2);
});

test('parseMineView: other views and bad input give null; tradegood view is kind tradegood', () => {
    assert.equal(parseMineView('townHall', html, tpl), null);
    assert.equal(parseMineView('resource', null, tpl), null);
    assert.equal(parseMineView('tradegood', html, {}).kind, 'tradegood');
});

test('bonus percentages are rounded to 2 decimals (the game sends 14.000000000000002)', () => {
    const h = html.replace('+ 10%', '+ 14.000000000000002%');
    assert.equal(parseMineView('resource', h, tpl).bonuses[0].pct, 14);
});

test('mine view: maxWorkers comes from the slider max_value', async () => {
    const { parseMineView } = await import('../../src/ikariam/mineView.js');
    const html = '<div class="center building_level"><p class="headline_huge bold">8</p></div>';
    const r = parseMineView('tradegood', html, { js_ResourceSlider: { slider: { max_value: 110 } } });
    assert.equal(r.maxWorkers, 110);
});

test('mine view: cityId falls back to the page URL when the HTML has none', () => {
    const html = '<div class="center building_level"><p class="headline_huge bold">4</p></div>';
    assert.equal(parseMineView('tradegood', html, { cityIdFromUrl: '628' }).cityId, 628);
});

test('mine view: a cityId of 0 in the HTML is not a city', () => {
    const html = '<input name="cityId" value="0"><div class="center building_level"><p class="headline_huge bold">4</p></div>';
    assert.equal(parseMineView('tradegood', html, { cityIdFromUrl: '628' }).cityId, 628);
});

test('parseMineView keys bonus rows by the value cell id (recorded 2026-12-21: js_resource_tooltip_god_bonus)', () => {
    const h = html.replace('<tr><td>Gods (Pan):</td><td class="value" >', '<tr><td>Gods (Pan):</td><td id="js_resource_tooltip_god_bonus" class="value" >').replace('<td id="x"', '<td id="js_resource_tooltip_adVideo_production_bonus"');
    const m = parseMineView('resource', h, tpl);
    assert.deepEqual(m.bonuses.map(b => b.key), ['adVideo', 'god', undefined]);
});
