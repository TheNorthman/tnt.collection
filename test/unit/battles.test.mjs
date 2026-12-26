import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCombatReport, parseCombatList, parseBattleReply, parseGameDate, splitName } from '../../src/ikariam/battleView.js';
import { mergeList, mergeReport, outcomeOf, tally, sorted, withPlayer } from '../../src/shared/battles.js';
const rep = `<div><h3>Sea battle near Pacifica (21.12.2026 6:52:11)</h3><div>Attacker:<br>TheNorthman[TNT] from København</div><div>Defender:<br>Star Fleet[AuLux] from Pacifica</div>
<div>Outcome of the Battle - Round 2</div><table><tr><td></td><td><img></td></tr></table>
<div>Winners:<br>TheNorthman[TNT]</div><div>Losers:<br>Star Fleet[AuLux]</div><div>428 units are blocking the port.</div></div>`;
const miss = '<h3>Battle for Pacifica (21.12.2026 6:53:36)</h3><div>Your troops have been reported missing.</div>';
test('date and name helpers', () => {
  assert.ok(parseGameDate('21.12.2026 6:52:11') > 0);
  assert.deepEqual(splitName('TheNorthman[TNT]'), { name: 'TheNorthman', tag: 'TNT' });
});
test('reads a report', () => {
  const r = parseCombatReport(rep);
  assert.equal(r.kind, 'sea'); assert.equal(r.town, 'Pacifica'); assert.equal(r.rounds, 2);
  assert.deepEqual(r.attacker, { name: 'TheNorthman', tag: 'TNT', town: 'København' });
  assert.equal(r.defender.name, 'Star Fleet'); assert.equal(r.winners, 'TheNorthman'); assert.equal(r.losers, 'Star Fleet');
});
test('reads a missing report and a list', () => {
  assert.equal(parseCombatReport(miss).missing, true);
  const l = parseCombatList('<table><tr><td><img title="Sea"></td><td>21.12.2026 6:52:11</td><td>2</td><td>Pacifica [31:5]</td><td>Star Fleet</td></tr></table>');
  assert.equal(l.length, 1); assert.equal(l[0].town, 'Pacifica'); assert.equal(l[0].x, 31); assert.equal(l[0].rounds, 2); assert.equal(l[0].owner.name, 'Star Fleet');
  assert.equal(parseBattleReply([['changeView', ['militaryAdvisor', rep, []]]]).report.town, 'Pacifica');
  assert.equal(parseBattleReply([['changeView', ['city', rep, []]]]), null);
});
test('stores and rates battles', () => {
  const st = { battles: {} };
  mergeList(st, parseCombatList('<table><tr><td>21.12.2026 6:52:11</td><td>2</td><td>Pacifica [31:5]</td><td>Star Fleet</td></tr></table>'));
  mergeReport(st, parseCombatReport(rep)); mergeReport(st, parseCombatReport(miss));
  assert.equal(sorted(st).length, 2);
  assert.equal(sorted(st).find(b => b.attacker).x, 31);   // list and report merged
  assert.deepEqual(tally(sorted(st), ['København']), { won: 1, lost: 0, draw: 0, missing: 1, '?': 0 });
  assert.equal(outcomeOf(sorted(st)[1], ['Somewhere']), '?');
  assert.equal(withPlayer(st, 'Star Fleet', ['København']).length, 1);
});
test('real list markup (militaryAdvisorCombatList, 2026-12-21)', () => {
  const row = (cls, id, type, date, rounds, town, owner) => `<tr class="${cls}" style="cursor:pointer;"><td><input type="checkbox" name="combatId[${id}]" value="1"/></td><td onclick="ajaxHandlerCall('?view=militaryAdvisorReportView&amp;combatId=${id}&amp;activeTab=combatReports');return false;" class="left"> <img title="${type}" src="//x/a.png"> </td><td class="date"> ${date} </td><td class="right">${rounds}</td><td class="left"> <a class="${cls}" href="?view=island&amp;cityId=26471"> ${town} </a> </td><td class="left"> <a class="${cls}" href="?view=avatarProfile&amp;avatarId=102807"> ${owner} </a> </td><td class="subject"> <a class="watchBattle" href="?view=militaryAdvisorReportView&amp;combatId=${id}&amp;activeTab=combatReports"> </a> </td></tr>`;
  const html = `<table class="table01 dotted" id="combatList"><thead><tr><th colspan="2">Type</th><th>Last round</th></tr></thead><tbody>${row('red', 214799, 'Sea battle', '21.12.2026 7:46:11', 1, 'Andoria [32:6]', 'Star Fleet')}${row('green', 214783, 'Sea battle', '21.12.2026 6:52:11', 2, 'Pacifica [31:5]', 'Star Fleet')}</tbody></table>`;
  const l = parseCombatList(html);
  assert.equal(l.length, 2); assert.equal(l[0].id, '214799'); assert.equal(l[0].color, 'red'); assert.equal(l[0].type, 'Sea battle'); assert.equal(l[0].town, 'Andoria'); assert.equal(l[1].rounds, 2);
  const st = { battles: {} };
  mergeList(st, l); mergeReport(st, parseCombatReport(rep));
  assert.equal(Object.keys(st.battles).length, 2);   // report merged into the list row of the same date and town
  assert.equal(st.battles.id214783.attacker.name, 'TheNorthman'); assert.equal(st.battles.id214783.kind, 'sea');
  assert.equal(outcomeOf(st.battles.id214799, []), 'lost'); assert.equal(outcomeOf(st.battles.id214783, ['København']), 'won');
  mergeList(st, l); assert.equal(Object.keys(st.battles).length, 2);   // second read adds nothing
});
import realReport from './battleReport.fixture.mjs';
test('real report page markup (militaryAdvisorReportView, 2026-12-21)', () => {
  const r = parseCombatReport(realReport);
  assert.equal(r.id, '214783'); assert.equal(r.kind, 'sea'); assert.equal(r.town, 'Pacifica'); assert.equal(r.rounds, 2); assert.equal(r.missing, false);
  assert.deepEqual(r.attacker, { name: 'TheNorthman', tag: 'TNT', town: 'København' });
  assert.deepEqual(r.defender, { name: 'Star Fleet', tag: 'AuLux', town: 'Pacifica' });
  assert.equal(r.winners, 'TheNorthman'); assert.equal(r.losers, 'Star Fleet');
  assert.match(r.result[0], /428 units/); assert.equal(r.result.length, 2);
  const [a, d] = r.outcome;
  assert.equal(a.side, 'attacker'); assert.deepEqual(a.cells.map(c => c.type), ['Fire Ship', 'Mortar Ship', 'Ram-Ship', 'Diving Boat']);
  assert.deepEqual(a.cells.map(c => c.units), [300, 31, 12, 85]); assert.deepEqual(d.cells.map(c => c && c.lost), [44, 5, null, null]);
  const st = { battles: {} }; mergeReport(st, r); mergeList(st, [{ at: r.at, date: r.date, town: 'Pacifica', x: 31, y: 5, rounds: 2, owner: { name: 'Star Fleet' }, type: 'Sea battle', color: 'green', id: '214783' }]);
  assert.equal(Object.keys(st.battles).length, 1); assert.equal(Object.values(st.battles)[0].attacker.name, 'TheNorthman');
});
import { parseDetailedRound } from '../../src/ikariam/battleView.js';
import { mergeDetail, cleanup } from '../../src/shared/battles.js';
test('detailed round page is a detail, not a battle', () => {
  const html = `<div id="militaryAdvisorDetailedReportView"><table class="round_nav"><tr><td style="text-align:center"><span class="headline_big bold">Sea battle near Pacifica Round<br />2 / 2</span><br /> (21.12.2026 6:52:11)</td><td><a href="?detailedCombatId=214783&amp;view=militaryAdvisorDetailedReportView&amp;combatRound=1">x</a></td></tr></table><table><tr><td class="avatarName">TheNorthman[TNT]</td><td class="militarySize">428 (-0) </td><td class="morale left">80 % </td></tr></table></div>`;
  const rep = parseBattleReply([['changeView', ['militaryAdvisorDetailedReportView', html, []]]]);
  assert.equal(rep.report, null); assert.deepEqual([rep.detail.id, rep.detail.round, rep.detail.rounds, rep.detail.units, rep.detail.lost, rep.detail.morale], ['214783', 2, 2, 428, 0, 80]);
  const st = { battles: { id214783: { key: 'id214783', id: '214783', town: 'Pacifica' }, junk: { key: 'junk', detailSeen: 1 } } };
  assert.equal(mergeDetail(st, rep.detail), true); assert.equal(st.battles.id214783.detail[2].morale, 80);
  assert.equal(cleanup(st), 1); assert.equal(Object.keys(st.battles).length, 1);
});
test('a table row with only a date (round navigation) is not a battle', () => {
  assert.equal(parseCombatList('<table><tr><td>Sea battle near Pacifica Round 2 / 2 (21.12.2026 6:52:11)</td></tr></table>').length, 0);
  const st = { battles: { x: { key: 'x', listSeen: 1, town: '' }, y: { key: 'y', town: 'Pacifica' } } };
  assert.equal(cleanup(st), 1);
});
test('land battle with two unit groups and loot', () => {
  const hd = (cls, names) => `<tr><td class="col1"></td>${names.map(n => `<td colspan="2"><div class="${cls}"><div class="tooltip">${n}</div></div></td>`).join('')}</tr>`;
  const row = (c, n, cells) => `<tr><td class="firstCol ${c}Line">${n}</td>${cells.map(x => x === '-' ? '<td class="center" colspan="2">-</td>' : `<td class="numbers">${x[0]}</td><td class="numbers2">(-${x[1]})</td>`).join('')}</tr>`;
  const html = `<h3 class="header">Battle for Tellar Prime <span class="date">(15.12.2026 2:49:14)</span></h3><div class="attacker"><label>Attacker:</label><span>TheNorthman[TNT] from <b>Herning</b></span></div><div class="defender"><label>Defender:</label><span>Star Fleet[AuLux] from <b>Tellar Prime</b></span></div><h5>Outcome of the Battle - Round 1</h5><table>${hd('army s303', ['Hoplite', 'Archer'])}${row('attacker', 'TheNorthman', [[162, 0], [165, 0]])}${row('defender', 'Enemies', ['-', '-'])}${hd('army s307', ['Ram'])}${row('attacker', 'TheNorthman', [[50, 0]])}${row('defender', 'Enemies', [[0, 7]])}</table><div class="clearfix"></div><div class="result"><div class="winners">Winners: <br />TheNorthman[TNT]</div><div class="losers">Losers: <br />Star Fleet[AuLux]</div><div>The town Tellar Prime has been pillaged by TheNorthman[TNT]. The following resources have been stolen:</div><ul class="resources"><li class="value">59,442 <img src="x.png" title="Building material" alt="Building material"></li><li class="value">11,749 <img src="y.png" title="Wine" alt="Wine"></li><li class="value">73,267 <img src="z.png" title="Sulfur" alt="Sulfur"></li></ul></div><div class="footer"></div>`;
  const r = parseCombatReport(html);
  assert.equal(r.kind, ''); assert.equal(r.town, 'Tellar Prime');
  assert.deepEqual(r.outcome.map(o => [o.group, o.name, o.cells.map(c => c && c.type)]), [[1, 'TheNorthman', ['Hoplite', 'Archer']], [1, 'Enemies', [null, null]], [2, 'TheNorthman', ['Ram']], [2, 'Enemies', ['Ram']]]);
  assert.deepEqual(r.loot.map(l => [l.amount, l.res]), [[59442, 'wood'], [11749, 'wine'], [73267, 'sulfur']]);
});
import { lootSplit } from '../../src/shared/battles.js';
test('loot totals split by gained and lost', () => {
  const a = { attacker: { town: 'Herning' }, loot: [{ amount: 100, res: 'wood' }, { amount: 5, res: 'wine' }] }, b = { attacker: { town: 'Herning' }, loot: [{ amount: 50, res: 'wood' }] }, c = { defender: { town: 'Herning' }, loot: [{ amount: 7, res: 'wood' }] };
  assert.deepEqual(lootSplit([a, b, c], ['Herning']), { gained: { wood: 150, wine: 5 }, lost: { wood: 7 } });
});
test('prune removes battles older than the limit and their unused layouts', async () => {
    const { prune } = await import('../../src/shared/battles.js');
    const day = 86400000, now = Date.now();
    const st = { battles: { a: { town: 'X', at: now - 400 * day, detail: { 1: { grid: { v: 4, t: 'L1', u: '', r: '|' } } } }, b: { town: 'X', at: now - 10 * day } }, layouts: { L1: {} } };
    assert.equal(prune(st, 365, now), 1);
    assert.deepEqual(Object.keys(st.battles), ['b']);
    assert.deepEqual(Object.keys(st.layouts), []);
    assert.equal(prune(st, 0, now), 0);
    st.battles.c = { town: 'X', at: now - 900 * day, keep: true };
    assert.equal(prune(st, 365, now), 0);
    assert.ok(st.battles.c);
});
test('withPlayer finds the battles of a renamed player by any of his names', async () => {
  const { withPlayer } = await import('../../src/shared/battles.js');
  const store = { battles: { a: { key: 'a', at: 2, town: 'X', attacker: { name: 'OldName', town: 'Mine' }, defender: { name: 'Foe', town: 'X' } }, b: { key: 'b', at: 1, town: 'Y', attacker: { name: 'NewName', town: 'Mine' }, defender: { name: 'Foe2', town: 'Y' } } } };
  assert.equal(withPlayer(store, ['NewName', 'OldName'], []).length, 2);
  assert.equal(withPlayer(store, 'NewName', []).length, 1);
});
test('detailed round keeps the defender side too', () => {
  const html = `<div id="militaryAdvisorDetailedReportView"><span class="headline_big bold">Land battle near Vulcan Round<br />2 / 2</span> (26.12.2026 13:57:02) <a href="?detailedCombatId=9&amp;view=militaryAdvisorDetailedReportView&amp;combatRound=1">x</a><table><tr><td class="avatarName">A[T]</td><td class="militarySize">1202 (-0) </td><td class="morale left">100 % </td></tr><tr><td class="avatarName">B[X]</td><td class="militarySize">260 (-65) </td><td class="morale left">65 % </td></tr></table></div>`;
  const d = parseBattleReply([['changeView', ['militaryAdvisorDetailedReportView', html, []]]]).detail;
  assert.deepEqual([d.units, d.lost, d.morale, d.def.units, d.def.lost, d.def.morale], [1202, 0, 100, 260, 65, 65]);
  const st = { battles: { id9: { key: 'id9', id: '9', town: 'Vulcan' } } };
  mergeDetail(st, d); assert.equal(st.battles.id9.detail[2].def.morale, 65);
});
