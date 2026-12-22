import test from 'node:test';
import assert from 'node:assert/strict';
import { donationShares, formatShare } from '../../src/shared/donationShare.js';
test('shares add up to 100 and zero donors get 0', () => {
  const s = donationShares([{ donated: 11158531 }, { donated: 2917489 }, { donated: 0 }]);
  assert.ok(Math.abs(s.reduce((a, b) => a + b, 0) - 100) < 1e-9);
  assert.equal(s[2], 0);
  assert.equal(formatShare(s[0]), '79%');
});
test('nobody donated', () => { assert.deepEqual(donationShares([{ donated: 0 }]), [0]); assert.equal(formatShare(0), '0%'); assert.equal(formatShare(4.26), '4.3%'); });
