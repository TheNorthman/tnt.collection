import test from 'node:test';
import assert from 'node:assert/strict';
import { readServedWine } from '../../src/ikariam/tavernView.js';
const doc = (txt) => ({ getElementById: () => ({ selectedOptions: [{ textContent: txt }] }) });
test('reads the chosen wine entry', () => {
  assert.equal(readServedWine(doc('220 Wine per hour ')), 220);
  assert.equal(readServedWine(doc('1,040 Wine per hour')), 1040);
  assert.equal(readServedWine(doc('No wine')), 0);
  assert.equal(readServedWine({ getElementById: () => null }), null);
});
import { readServedBonus } from '../../src/ikariam/tavernView.js';
test('reads the wine bonus shown in the Tavern', () => {
  assert.equal(readServedBonus({ getElementById: () => ({ textContent: '2,238' }) }), 2238);
  assert.equal(readServedBonus({ getElementById: () => null }), null);
});
