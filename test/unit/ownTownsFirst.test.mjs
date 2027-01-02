import test from 'node:test';
import assert from 'node:assert/strict';
import { ownTownsFirst } from '../../src/shared/cityOrder.js';

test('own towns come before occupied and other foreign towns', () => {
    const list = [{ id: 1, relationship: 'ownCity' }, { id: 2, relationship: 'occupiedCities' }, { id: 3, relationship: 'ownCity' }];
    assert.deepEqual(ownTownsFirst(['1', '2', '3', '4'], list), ['1', '3', '4', '2']);
    assert.deepEqual(ownTownsFirst(['1', '2'], null), ['1', '2']);
});
