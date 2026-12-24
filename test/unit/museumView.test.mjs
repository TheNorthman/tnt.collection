import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMuseumMoods } from '../../src/ikariam/museumView.js';
const row = (n, given, max, mood) => `<tr><td><img src="x.png"><div>${n}</div></td><td><input type="hidden" value="999"><input type="text" value="${given}"> (max ${max})</td><td><img src="/cdn/all/both/smilies/happy.png"> <span>${mood}</span></td></tr>`;
const reply = (html) => [['updateGlobalData', {}], ['changeView', ['museum', html, []]]];
test('mood word and treaties of each own town, and the total', () => {
  const html = `<div>Redistribute cultural goods. You have a total of 188 cultural goods treaties.</div><table>${row('København', 15, 15, 'neutral')}${row('Odense', 13, 15, 'neutral')}${row('Svendborg', 15, 15, 'euphoric')}</table>`;
  assert.deepEqual(parseMuseumMoods(reply(html), ['København', 'Odense', 'Svendborg', 'Aalborg']), { total: 188, towns: [
    { town: 'København', mood: 'neutral', treaties: 15, max: 15 }, { town: 'Odense', mood: 'neutral', treaties: 13, max: 15 }, { town: 'Svendborg', mood: 'euphoric', treaties: 15, max: 15 }] });
});
test('other views and replies without towns give null', () => {
  assert.equal(parseMuseumMoods(reply('<div>cultural goods but no towns</div>'), ['Odense']), null);
  assert.equal(parseMuseumMoods(reply('<div>Tavern happy</div>'), ['Odense']), null);
  assert.equal(parseMuseumMoods(null, ['Odense']), null);
});
