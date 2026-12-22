import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCityDetails } from '../../src/ikariam/cityDetails.js';
const reply = (tpl) => [['updateGlobalData', {}], ['changeView', ['cityDetails', '<div></div>', []]], ['updateTemplateData', tpl]];
test('reads the Info box values (text objects or strings)', () => {
  const d = parseCityDetails(reply({
    js_selectedCityName: { text: 'Pacifica (26)' }, js_selectedCityLevel: '26', js_selectedCityOwnerName: { text: 'Star Fleet' }, js_selectedCityAllyName: { text: 'AuLux' },
    js_selectedCityScore: { text: '15,012,397' }, js_selectedCityScoreBuildings: { text: '14,230,218' }, js_selectedCityScoreResearch: { text: '735,968' },
    js_selectedCityScoreArmy: { text: '11,063' }, js_selectedCityScoreGold: { text: '6,725,217' } }));
  assert.equal(d.ownerName, 'Star Fleet'); assert.equal(d.score, 15012397); assert.equal(d.builders, 14230218); assert.equal(d.research, 735968);
  assert.equal(d.army, 11063); assert.equal(d.gold, 6725217); assert.equal(d.allyName, 'AuLux');
});
test('other replies give null', () => {
  assert.equal(parseCityDetails([['updateGlobalData', {}]]), null);
  assert.equal(parseCityDetails(null), null);
  assert.equal(parseCityDetails(reply({ js_selectedCityName: 'x' })), null);
});
