import { strict as assert } from 'node:assert';
import { estimateTroopJourney } from '../../src/ikariam/troopView.js';
const cities = { 1: { cityIslandCoords: '[10:10]' }, 2: { cityIslandCoords: '[10:10]' }, 3: { cityIslandCoords: '[13:14]' }, 4: { cityIslandCoords: '[20:10]' } };
const routes = { '1>2|fleet': { cook: 600 }, '1>3|fleet': { cook: 1000 } };
// same island: the timed same-island trip; other island: seconds per distance x distance; unknown units or coordinates: null
assert.equal(estimateTroopJourney(routes, cities, 2, 1, ['cook']), 600);
assert.equal(estimateTroopJourney(routes, cities, 1, 4, ['cook']), 2000);   // distance 5 -> 200 s per unit, 10 units
assert.equal(estimateTroopJourney(routes, cities, 1, 4, ['swordsman']), null);
assert.equal(estimateTroopJourney(routes, cities, 1, 9, ['cook']), null);
console.log('troopEstimate ok');
