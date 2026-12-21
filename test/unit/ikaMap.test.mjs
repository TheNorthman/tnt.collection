import test from 'node:test';
import assert from 'node:assert/strict';
import { serverFromHost, parseInfo, parseGrowth, trend, infoUrl } from '../../src/shared/ikaMap.js';

test('serverFromHost maps game hosts to ika-map ids', () => {
  assert.deepEqual(serverFromHost('s62-us.ikariam.gameforge.com'), { server: 42, world: 62 });
  assert.equal(serverFromHost('s32-dk.ikariam.gameforge.com'), null);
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
