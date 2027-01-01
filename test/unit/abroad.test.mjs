import test from 'node:test';
import assert from 'node:assert/strict';
import { abroadTowns, byResource } from '../../src/shared/abroad.js';

test('lists foreign towns of the town list with owner and movements on their way', () => {
    const list = abroadTowns({
        cities: [
            { id: 1, name: 'Odense', coords: '[31:5]', relationship: 'ownCity' },
            { id: 2, name: 'Vulcan', coords: '[32:5]', relationship: 'occupiedCities' }
        ],
        records: [{ name: 'Star Fleet', ownerId: 7, towns: { 2: { name: 'Vulcan', x: 32, y: 5 } } }],
        moves: [
            { own: true, to: { id: 2 }, arriveAt: 2000, soldiers: 5, warShips: 0 },
            { own: true, to: { id: 2 }, arriveAt: 500, soldiers: 9, warShips: 0 }
        ],
        now: 1000
    });
    assert.equal(list.length, 1);
    assert.equal(list[0].owner, 'Star Fleet');
    assert.equal(list[0].occupied, true);
    assert.equal(list[0].soldiers, 5);
    assert.equal(list[0].readAt, null);
    assert.deepEqual([list[0].x, list[0].y], [32, 5]);
});

test('resource order follows the goods of our own towns, unknown good last', () => {
    const list = [{ name: 'Andoria', g: 3 }, { name: 'Nowhere', g: null }, { name: 'Pacifica', g: 2 }, { name: 'Tellar', g: 4 }, { name: 'Vulcan', g: 1 }];
    assert.deepEqual(byResource(list, t => t.g, [2, 2, 1, 3, 4]).map(t => t.name), ['Pacifica', 'Vulcan', 'Andoria', 'Tellar', 'Nowhere']);
});
