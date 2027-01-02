import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownedFromTemplate } from '../../src/ikariam/unitsInTown.js';
import { storeOwned } from '../../src/shared/ownedUnits.js';
import { settleTraining } from '../../src/shared/trainingQueue.js';

test('the figure under each unit is read with its unit id', () => {
    const tpl = {
        js_barracksUnitUnitsAvailable1: '5', js_barracksBuyTextfield1: { name: '210' },
        js_barracksUnitUnitsAvailable2: { text: '1,200' }, js_barracksUnitHelp2: { href: '?view=shipDescription&shipId=211' },
        js_barracksUnitUnitsAvailable3: { class: 'x' }, js_barracksBuyTextfield3: { name: '212' }
    };
    assert.deepEqual(ownedFromTemplate(tpl), { s210: 5, s211: 1200 });
});
test('the figures replace the stored ones and finished training is not added on top', () => {
    const city = { fleet: { s210: 10, s211: 2 }, army: {} };
    assert.equal(storeOwned(city, 'fleet', { s210: 5 }, 1000), true);
    assert.deepEqual([city.fleet, city.navy], [{ s210: 5, s211: 2 }, 7]);
    const storage = { city: { 1: city }, training: { 1: { fleet: { batches: [{ units: { s210: 5 }, endAt: 900 }] } } } };
    settleTraining(storage, 2000);
    assert.equal(city.fleet.s210, 5);
});
