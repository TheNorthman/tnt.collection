import test from 'node:test';
import assert from 'node:assert/strict';
import { lookupHost, parseSiteLists, DEFAULT_LISTS, serverFromHost, parseInfo, parseGrowth, trend, infoUrl } from '../../src/shared/ikaMap.js';

test('serverFromHost maps game hosts to ika-map ids', () => {
  assert.deepEqual(serverFromHost('s62-us.ikariam.gameforge.com'), { server: 42, world: 62 });
  assert.equal(serverFromHost('s32-dk.ikariam.gameforge.com'), null);
  assert.equal(serverFromHost('s99-us.ikariam.gameforge.com'), null);
  assert.equal(serverFromHost('example.com'), null);
});
test('infoUrl encodes the name', () => {
  assert.equal(infoUrl('star fleet', { server: 42, world: 62 }), 'https://api.ika-map.com/v1/players/star%20fleet/info?server=42&world=62');
});
test('parseInfo reads towns, alliances', () => {
  const r = parseInfo({ ok: true, data: { nicknames: ['a'], alliances: ['x'], cities: [{ coords: '33:6', tradegood: 2, resourceLevel: 32, tradegoodLevel: 28, level: 35, cityName: 'Earth', islandID: '4133' }] } });
  assert.deepEqual(r.towns[0], { name: 'Earth', coords: '33:6', level: 35, wood: 32, lux: 28, good: 2, islandId: 4133 });
  assert.deepEqual(r.alliances, ['x']);
  assert.equal(parseInfo({ ok: false }), null);
});
test('parseGrowth and trend', () => {
  const pt = (d, m, p) => ({ p, d: { t: '08:00', d: String(d), m: String(m), y: '2026' } });
  const pts = parseGrowth({ ok: true, data: [{ playerScore: [pt(15, 11, 100), pt(1, 12, 100), pt(14, 12, 150), pt(21, 12, 150)] }] });
  const t = trend(pts);
  assert.equal(t.last, 150);
  assert.equal(t.d30, 50);
  assert.equal(t.flatDays, 7);
  assert.equal(trend([]), null);
  assert.equal(trend(pts.slice(2)).d30, null);
});
import { parseWorld } from '../../src/shared/ikaMap.js';
test('parseWorld keeps occupied islands and the wanted players towns once', () => {
  const j = { ok: true, data: { '31:5': { c: '31:5', d: [{ pN: 'star fleet', cN: 'Pacifica', l: 26, a: 'AuLux' }, { pN: 'star fleet', cN: 'Pacifica', l: 26, a: 'AuLux' }, { pN: 'other', cN: 'X', l: 5, a: '' }] }, '1:1': { c: '1:1', d: [] } } };
  const w = parseWorld(j, new Set(['star fleet']));
  assert.deepEqual(w.occupied, [3105]);
  assert.equal(w.towns.length, 1);
  assert.deepEqual(w.towns[0], { pn: 'star fleet', x: 31, y: 5, cn: 'Pacifica', l: 26, a: 'AuLux' });
  assert.equal(parseWorld({ ok: false }, new Set()), null);
});
test('parseWorld keeps every town per island for the side panel', () => {
  const w = parseWorld({ ok: true, data: { '31:5': { c: '31:5', d: [{ pN: 'a', cN: 'T1', l: 10, a: 'X', s: '' }, { pN: 'b', cN: 'T2', l: 12, a: '', s: 'i' }] } } }, new Set());
  assert.deepEqual(w.islands[3105], [['a', 'T1', 10, 'X', ''], ['b', 'T2', 12, '', 'i']]);
});

test('site lists are parsed and used for lookups', () => {
  const js = "export const serverWorlds = {\n 'CZ': [53, 54],\n 'DK': [32],\n 'PL': []\n}\nexport const server = {\n 'CZ': 11,\n 'DK': 77,\n 'PL': 31\n}\nexport function x(){}";
  const l = parseSiteLists(js);
  assert.deepEqual(l.servers, { cz: 11, dk: 77, pl: 31 });
  assert.deepEqual(l.worlds.dk, [32]);
  assert.deepEqual(lookupHost('s32-dk.ikariam.gameforge.com', l), { server: 77, world: 32 });
  assert.equal(lookupHost('s32-dk.ikariam.gameforge.com', DEFAULT_LISTS).why, 'server');
  assert.equal(lookupHost('s9-cz.ikariam.gameforge.com', l).why, 'world');
  assert.equal(lookupHost('example.com', l).why, 'host');
  assert.equal(parseSiteLists('<html>nope</html>'), null);
});

test('multi replies are keyed by lower-case name', async () => {
  const { parseGrowthMulti, parseCitiesMulti, growthMultiUrl } = await import('../../src/shared/ikaMap.js');
  const g = parseGrowthMulti({ ok: true, data: [{ playerName: 'Star Fleet', playerScore: [{ p: 5, d: { t: '08:00', d: '2', m: '1', y: '2026' } }] }] });
  assert.equal(g['star fleet'][0].p, 5);
  const c = parseCitiesMulti({ ok: true, data: [{ playerName: 'A', cities: [{ cityName: 'X', coords: '1:2', level: 3, resourceLevel: 4, tradegood: 1, tradegoodLevel: 5 }] }] });
  assert.equal(c.a[0].name, 'X');
  assert.equal(growthMultiUrl(['a b', 'c'], { server: 42, world: 62 }), 'https://api.ika-map.com/v1/players/growth-multiple?server=42&world=62&name=a%20b&name=c&scoreType=donations');
});
