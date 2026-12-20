import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBuildingText } from '../../src/shared/buildingFacts.js';

test('building views: figures from the recorded page text', () => {
    assert.deepEqual(parseBuildingText('temple', 'Faith Barometer 5 Island faith percentage is 100 %. Assign priests 1,605 894 Conversion rate of your population: 98.24% Island conversion'), { islandFaith: 100, conversion: 98.24, barometer: 5 });
    assert.deepEqual(parseBuildingText('blackMarket', 'Offer units My offers Offer units 0 /12 Tax break: 1% Your current'), { tax: 1, offers: 0, offerSlots: 12 });
    assert.deepEqual(parseBuildingText('branchOffice', 'Storage capacity Current storage capacity : 270,400 Trading Post'), { storage: 270400 });
    assert.deepEqual(parseBuildingText('embassy', 'Diplomacy Points : 1 Alliance Member list'), { diplomacyPoints: 1 });
    assert.equal(parseBuildingText('temple', 'nothing here'), null);
    assert.equal(parseBuildingText('other', 'Diplomacy Points : 1'), null);
});
