import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBuildingText, parseOffers } from "../../src/shared/buildingFacts.js";

test('building views: figures from the recorded page text', () => {
    assert.deepEqual(parseBuildingText('temple', 'Faith Barometer 5 Island faith percentage is 100 %. Assign priests 1,605 894 Conversion rate of your population: 98.24% Island conversion'), { islandFaith: 100, conversion: 98.24, barometer: 5 });
    assert.deepEqual(parseBuildingText('blackMarket', 'Offer units My offers Offer units 0 /12 Tax break: 1% Your current'), { tax: 1, offers: 0, offerSlots: 12 });
    assert.deepEqual(parseBuildingText('branchOffice', 'Storage capacity Current storage capacity : 270,400 Trading Post'), { storage: 270400 });
    assert.deepEqual(parseBuildingText('embassy', 'Diplomacy Points : 1 Alliance Member list'), { diplomacyPoints: 1 });
    assert.equal(parseBuildingText('temple', 'nothing here'), null);
    assert.equal(parseBuildingText('other', 'Diplomacy Points : 1'), null);
});

test('trading post own offers: rows with select + 2 inputs, resource from the picture, reserved gold from the text', () => {
    const row = (res, type, amount, price, range) => ({ innerHTML: '', textContent: ` ${type} Per Piece ${range} `, querySelector: (s) => (s === 'select' ? { selectedOptions: [{ textContent: type }], value: type } : { getAttribute: () => `/cdn/all/both/resources/icon_${res}.png` }), querySelectorAll: () => [{ value: String(amount) }, { value: String(price) }] });
    const root = { querySelectorAll: () => [row('wood', 'Buy', 1000000, 5, '4 - 11'), row('crystal', 'Sell', 500000, 8, '8 - 21')] };
    assert.deepEqual(parseOffers(root, 'Reserved gold for acquisitions: 17,500,000'), { offers: [
        { resource: 'wood', type: 'Buy', amount: 1000000, price: 5, min: 4, max: 11 },
        { resource: 'crystal', type: 'Sell', amount: 500000, price: 8, min: 8, max: 21 }], reservedGold: 17500000 });
    assert.equal(parseOffers({ querySelectorAll: () => [] }, ''), null);
});
