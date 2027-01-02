import test from 'node:test';
import assert from 'node:assert/strict';
import { queuePlaces } from '../../src/shared/queueOrder.js';

test('queue places: 1 is next, a building queued twice has two, a reached level is left out', () => {
    const items = [{ position: 3, level: 11 }, { position: 5, level: 8 }, { position: 3, level: 12 }];
    assert.deepEqual(queuePlaces(items, [{ position: 3, level: 10 }]), [1, 3]);
    assert.deepEqual(queuePlaces(items, [{ position: 5, level: 7, underConstruction: true }]), []);
});
