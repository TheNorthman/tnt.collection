import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCombatReport, parseCombatList, parseBattleReply, parseGameDate, splitName } from '../../src/ikariam/battleView.js';
import { mergeList, mergeReport, outcomeOf, tally, sorted, withPlayer } from '../../src/shared/battles.js';
const rep = `<div><h3>Sea battle near Pacifica (21.12.2026 6:52:11)</h3><div>Attacker:<br>TheNorthman[TNT] from København</div><div>Defender:<br>Star Fleet[AuLux] from Pacifica</div>
<div>Outcome of the Battle - Round 2</div><table><tr><td></td><td><img></td></tr><tr><td>TheNorthman</td><td>300</td><td>(-0)</td><td>31</td><td>(-0)</td></tr><tr><td>Enemies</td><td>0</td><td>(-44)</td><td>0</td><td>(-5)</td></tr></table>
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
  assert.deepEqual(r.outcome[1].lost, [44, 5]); assert.deepEqual(r.outcome[0].units, [300, 31]);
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
