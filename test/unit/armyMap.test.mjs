import test from 'node:test';
import assert from 'node:assert/strict';
import { forcesByIsland, freeSpot, enemiesByIsland } from '../../src/shared/armyMap.js';

test('own garrisons and units abroad are listed by island', () => {
    const f = forcesByIsland({
        own: { 1: { cityName: 'A', cityIslandCoords: '[31:05] ', army: { s303: 2, s302: 0 }, fleet: {} } },
        abroad: [{ id: 9, name: 'V', x: 32, y: 5, rows: [{ kind: 'fleet', id: 12, homeId: 1, units: [{ css: 'ship_x', n: 1 }] }] }]
    });
    assert.deepEqual(Object.keys(f).sort(), ['31:5', '32:5']);
    assert.deepEqual(f['31:5'].map(s => [s.kind, s.total, s.own]), [['army', 2, true]]);
    assert.deepEqual(f['32:5'].map(s => [s.kind, s.total, s.own]), [['fleet', 1, false]]);
});

test('a free spot is the first candidate that covers no label, else the least covered', () => {
    const size = { w: 10, h: 10 }, label = { left: 0, top: 0, right: 20, bottom: 20 };
    assert.deepEqual(freeSpot(size, [{ x: 0, y: 0 }, { x: 30, y: 0 }], [label]), { x: 30, y: 0 });
    assert.deepEqual(freeSpot(size, [{ x: 0, y: 0 }, { x: 15, y: 0 }], [label]), { x: 15, y: 0 });
});

test('enemy islands: only enemies, seen and online towns together, one entry per town', () => {
    const got = enemiesByIsland([
        { name: 'Bad', state: 'enemy', towns: { 5: { name: 'Lair', level: 20, x: 1, y: 2 } }, ikaMap: { towns: [{ name: 'Lair', level: 19, coords: '[1:2]' }, { name: 'Den', level: 8, coords: '3:4' }] } },
        { name: 'Pal', state: 'friend', towns: { 6: { name: 'Home', x: 1, y: 2 } } }
    ]);
    assert.deepEqual(got, { '1:2': [{ name: 'Bad', towns: [{ name: 'Lair', level: 20 }] }], '3:4': [{ name: 'Bad', towns: [{ name: 'Den', level: 8 }] }] });
});
