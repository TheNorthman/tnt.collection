import test from 'node:test';
import assert from 'node:assert/strict';
import { goodOfCoords, goodOfIslandId, goodOfTown, goodOfTownId, knownTownGoods } from '../../src/shared/townGood.js';

const storage = {
    island: { '32:5': { islandId: 77, tradegoodType: 3 }, '33:5': { islandId: 78, tradegoodType: 1 } },
    city: { 10: { name: 'Herning', producedTradegood: 4 } },
    troopMoves: { events: [{ from: { id: 5, name: 'Andoria', islandId: 77 }, to: { id: 10, name: 'Herning', islandId: 78 } }, { from: { id: 6, name: 'Dup', islandId: 77 }, to: { id: 7, name: 'Dup', islandId: 78 } }] }
};
test('island good by coordinates and id', () => {
    assert.equal(goodOfCoords(storage, 32, 5), 3);
    assert.equal(goodOfCoords(storage, 1, 1), null);
    assert.equal(goodOfIslandId(storage, '78'), 1);
});
test('own town uses its own good, a foreign town its island', () => {
    assert.equal(goodOfTown(storage, { id: 10, islandId: 78 }), 4);
    assert.equal(goodOfTown(storage, { id: 5, islandId: 77 }), 3);
    assert.equal(goodOfTown(storage, { id: 5 }), null);
    assert.equal(goodOfTownId(storage, { id: 5, name: 'Andoria' }), 3);
});
test('known names: ambiguous names are left out', () => {
    const m = knownTownGoods(storage, [{ name: 'Odense', tradegood: 2 }]);
    assert.equal(m.get('odense'), 2);
    assert.equal(m.get('andoria'), 3);
    assert.equal(m.get('herning'), 4);
    assert.equal(m.has('dup'), false);
});
