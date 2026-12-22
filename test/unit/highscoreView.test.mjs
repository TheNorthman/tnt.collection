import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHighscore, parseHighscoreHtml, parsePoints } from '../../src/ikariam/highscoreView.js';
const html = `<form><select name="highscoreType"><option value="score">Total score</option><option value="donate" selected="selected">Donate</option></select><input type="text" name="searchUser"></form>
<table><tr><th>Position</th><th>Player name</th><th>Alliance</th><th>Points</th><th>Actions</th></tr>
<tr class="alt"><td class="place">1,232</td><td class="name"><span class="img"></span>Star Fleet</td><td class="allytag">AuLux</td><td class="score">217,306</td><td class="actions"><a><img></a></td></tr>
<tr><td>1</td><td>Point Hunter Myefre</td><td>MsA</td><td>324.89M</td><td><a></a></td></tr></table>`;
test('reads category and rows of a highscore reply', () => {
  const r = parseHighscore([['updateGlobalData', {}], ['changeView', ['highscore', html, []]]]);
  assert.equal(r.category, 'donate'); assert.equal(r.label, 'Donate');
  assert.deepEqual(r.rows[0], { pos: 1232, name: 'Star Fleet', ally: 'AuLux', points: 217306, pointsRaw: '217,306' });
  assert.equal(r.rows[1].points, 324890000);
});
test('points formats', () => { assert.equal(parsePoints('1.2K'), 1200); assert.equal(parsePoints('15,012,397'), 15012397); assert.equal(parsePoints('abc'), null); });
test('other replies give null', () => { assert.equal(parseHighscore([['changeView', ['city', '<div/>', []]]]), null); assert.equal(parseHighscore(null), null); });

test('player title in italics is not part of the name', () => {
  const html = '<select name="highscoreType"><option value="score" selected="selected">Total score</option></select><table><tr><th>Position</th></tr><tr><td class="place">2</td><td class="name"><div><a title="<i> Point Hunter </i>Piraten"><i> Point Hunter </i>Piraten </a></div></td><td class="allytag"><a>VIP</a></td><td class="score">236,953 </td><td class="action"><a></a></td></tr></table>';
  const d = parseHighscoreHtml(html);
  assert.equal(d.rows[0].name, 'Piraten');
  assert.equal(d.rows[0].points, 236953);
});
