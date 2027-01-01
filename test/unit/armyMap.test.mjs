import test from 'node:test';
import assert from 'node:assert/strict';
import { forcesByIsland } from '../../src/shared/armyMap.js';

test('own garrisons and units abroad are listed by island', () => {
    const f = forcesByIsland({
        own: { 1: { cityName: 'A', cityIslandCoords: '[31:05] ', army: { s303: 2, s302: 0 }, fleet: {} } },
        abroad: [{ id: 9, name: 'V', x: 32, y: 5, rows: [{ kind: 'fleet', id: 12, homeId: 1, units: [{ css: 'ship_x', n: 1 }] }] }]
    });
    assert.deepEqual(Object.keys(f).sort(), ['31:5', '32:5']);
    assert.deepEqual(f['31:5'].map(s => [s.kind, s.total, s.own]), [['army', 2, true]]);
    assert.deepEqual(f['32:5'].map(s => [s.kind, s.total, s.own]), [['fleet', 1, false]]);
    assert.equal(f['32:5'][0].rowId, 12);
});
