import test from 'node:test';
import assert from 'node:assert/strict';
import { withTavernMood } from '../../src/shared/mood.js';
test('the newer of Town Hall and Tavern decides satisfaction and mood', () => {
  const th = { satisfaction: 100, mood: 'sad', growth: 3, seenAt: 1000 };
  assert.equal(withTavernMood(th, null), th);
  assert.equal(withTavernMood(th, { growth: 1, seenAt: 2000 }), th);                         // no satisfaction in the tavern read
  assert.equal(withTavernMood(th, { satisfaction: 900, mood: 'happy', seenAt: 500 }), th);   // older tavern read loses
  assert.deepEqual(withTavernMood(th, { satisfaction: 900, mood: 'happy', seenAt: 2000 }), { ...th, satisfaction: 900, mood: 'happy' });
  assert.equal(withTavernMood(th, { satisfaction: 900, seenAt: 2000 }).mood, null);          // no face known: no stale face
  assert.equal(withTavernMood(th, { satisfaction: 100, seenAt: 2000 }).mood, 'sad');         // same figure keeps the Town Hall mood
  assert.equal(withTavernMood(undefined, { satisfaction: 5, seenAt: 1 }).satisfaction, 5);
});
