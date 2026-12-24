import test from 'node:test';
import assert from 'node:assert/strict';
import { withTavernMood } from '../../src/shared/mood.js';
test('the Tavern smiley replaces the mood word when newer or missing; the satisfaction figure is never taken from the Tavern', () => {
  const th = { satisfaction: 29, mood: 'sad', growth: 3, seenAt: 1000 };
  assert.equal(withTavernMood(th, null), th);
  assert.equal(withTavernMood(th, { growth: 1, satisfiedCitizens: 2800, seenAt: 2000 }), th);   // no smiley read
  assert.equal(withTavernMood(th, { mood: 'happy', seenAt: 500 }), th);                         // older tavern read loses
  assert.deepEqual(withTavernMood(th, { mood: 'happy', satisfiedCitizens: 2800, seenAt: 2000 }), { ...th, mood: 'happy' });
  assert.equal(withTavernMood({ satisfaction: 40, mood: null, seenAt: 3000 }, { mood: 'ecstatic', seenAt: 2000 }).mood, 'ecstatic');   // Town Hall gave no mood: the smiley fills it
  assert.equal(withTavernMood(undefined, { mood: 'neutral', seenAt: 1 }).mood, 'neutral');
});
import { withMoods } from '../../src/shared/mood.js';
test('withMoods takes the newest of Town Hall, Tavern and Museum', () => {
  const th = { satisfaction: 29, mood: 'sad', seenAt: 1000 };
  assert.equal(withMoods(th, [{ mood: 'happy', seenAt: 2000 }, { mood: 'neutral', seenAt: 1500 }]).mood, 'happy');
  assert.equal(withMoods(th, [{ mood: 'happy', seenAt: 2000 }, { mood: 'euphoric', seenAt: 3000 }]).mood, 'euphoric');
  assert.equal(withMoods(th, [{ mood: 'happy', seenAt: 500 }]), th);
  assert.equal(withMoods(undefined, [undefined, { mood: 'neutral', seenAt: 1 }]).mood, 'neutral');
});
