import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWorkshop } from '../../src/shared/workshop.js';

const box = (id, type, label, from, to) => `<div class="highlightbox floatleft"><a class="button" href="?action=StartWorkshopUpgrade&cityId=554&position=10&${id}&upgradeType=${type}">Improve!</a><div class="bold upgrade_desc">Next Level: x <p class="smallFont">${label}  +${from}   &DoubleRightArrow;  +${to}</p></div></div>`;

test('workshop view: current upgrade levels per unit and ship, cargo of the transport ships', () => {
    const html = box('unitId=303', 'offensive', 'Damage', 0, 5) + box('unitId=303', 'defensive', 'Armour', 0, 5) + box('unitId=315', 'offensive', 'Damage', 5, 10)
        + box('shipId=210', 'offensive', 'Damage', 0, 10) + box('shipId=201', 'cargo', 'Cargo space', 0, 20);
    assert.deepEqual(parseWorkshop(html), { damage: { s303: 0, s315: 5, s210: 0 }, armor: { s303: 0 }, cargo: { s201: 0 } });
    assert.equal(parseWorkshop('<div>nothing</div>'), null);
    assert.equal(parseWorkshop(undefined), null);
});
