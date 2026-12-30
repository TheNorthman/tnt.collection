import { test } from 'node:test';
import assert from 'node:assert/strict';
import { storeTownHall } from '../../src/shared/townViews.js';

test('a Town Hall view updates population, free citizens and happiness', () => {
    const city = { population: 4000, citizens: 100, townHall: { housing: 4550, scientists: 5, bonus: { museum: 590 } } };
    storeTownHall(city, { occupied: 4500, citizens: 700, satisfaction: 29, mood: 'neutral', housing: null, bonus: { wine: 1500, museum: null } }, 7);
    assert.equal(city.population, 4500);
    assert.equal(city.citizens, 700);
    assert.deepEqual(city.townHall, { housing: 4550, scientists: 5, occupied: 4500, citizens: 700, satisfaction: 29, mood: 'neutral', moodAt: 7, seenAt: 7, estimated: false, bonus: { museum: 590, wine: 1500 } });
});
test('nothing read, nothing changed', () => {
    const city = { population: 4000 };
    assert.equal(storeTownHall(city, null), false);
    assert.deepEqual(city, { population: 4000 });
});
