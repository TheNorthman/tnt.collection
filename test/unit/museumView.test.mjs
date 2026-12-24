import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMuseumMoods } from '../../src/ikariam/museumView.js';
const row = (n, mood) => `<tr><td><img src="x.png"><div>${n}</div></td><td><input value="15"> (max 15)</td><td><img src="/cdn/all/both/smilies/happy.png"> <span>${mood}</span></td></tr>`;
const reply = (html) => [['updateGlobalData', {}], ['changeView', ['museum', html, []]]];
test('mood words of the Distribute cultural goods tab are paired with the own towns', () => {
  const html = `<div>Redistribute cultural goods. You have 188 cultural goods treaties.</div><table>${row('København', 'neutral')}${row('Odense', 'neutral')}${row('Svendborg', 'euphoric')}</table>`;
  assert.deepEqual(parseMuseumMoods(reply(html), ['København', 'Odense', 'Svendborg', 'Aalborg']), [{ town: 'København', mood: 'neutral' }, { town: 'Odense', mood: 'neutral' }, { town: 'Svendborg', mood: 'euphoric' }]);
});
test('other views and replies without towns give null', () => {
  assert.equal(parseMuseumMoods(reply('<div>cultural goods but no towns</div>'), ['Odense']), null);
  assert.equal(parseMuseumMoods(reply('<div>Tavern happy</div>'), ['Odense']), null);
  assert.equal(parseMuseumMoods(null, ['Odense']), null);
});
