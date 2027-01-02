import test from 'node:test';
import assert from 'node:assert/strict';
import { quarters } from '../../src/shared/mapBox.js';

test('an island box is only split when the statuses differ', () => {
  assert.equal(quarters([]), null);
  assert.equal(quarters(['enemy', 'enemy']), null);
  assert.deepEqual(quarters(['friend', 'enemy', 'friend']), ['enemy', 'friend', 'friend', 'enemy']);
  assert.deepEqual(quarters(['?', 'friend', 'enemy', '?']), ['enemy', 'friend', '?', 'enemy']);
  assert.deepEqual(quarters(['?', 'neutral', 'friend', 'enemy']), ['enemy', 'friend', 'neutral', '?']);
});
