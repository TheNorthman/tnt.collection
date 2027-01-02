import test from 'node:test';
import assert from 'node:assert/strict';
import { occupierOf, blockerOf, normalizeIsland } from '../../src/ikariam/normalize.js';
import { occupierRefs, observeOccupation, newRecord } from '../../src/shared/playerTrack.js';

test('occupierOf reads id and name from guessed field names', () => {
    assert.deepEqual(occupierOf({ occupiedById: 77, occupiedByName: 'fernandochino[-IV-]' }), { id: 77, name: 'fernandochino', allyTag: '-IV-' });
    assert.equal(occupierOf({ id: 1, name: 'x' }), null);
    assert.equal(occupierOf({ occupied: false }), null);
    assert.equal(occupierOf({ blockadedBy: { id: 5, name: 'Bob' } }).id, 5);
});

test('normalizeIsland keeps the occupier only when present', () => {
    const isl = normalizeIsland({ islandId: 1, id: 1, cities: [{ id: 5, name: 'GAL02-M', ownerId: 9, ownerName: 'GAL02', occupierId: 77, occupierName: 'fernandochino' }, { id: 6, name: 'b', ownerId: 1, ownerName: 'q' }] });
    assert.equal(isl.cities[0].occupier.id, 77);
    assert.equal('occupier' in isl.cities[1], false);
});

test('observeOccupation stores and drops held towns', () => {
    const isl = { id: 1, name: 'I', cities: [{ id: 5, name: 'GAL02-M', ownerId: 9, ownerName: 'GAL02', occupier: { id: 77, name: 'fernandochino' } }] };
    assert.equal(occupierRefs(isl)[0].id, '77');
    const rec = newRecord('fernandochino', 1, 77);
    assert.equal(observeOccupation(rec, isl), 1);
    assert.equal(rec.occupies[5].owner, 'GAL02');
    delete isl.cities[0].occupier;
    assert.equal(observeOccupation(rec, isl), 1);
    assert.equal(rec.occupies, undefined);
});

import { parseOccupationNews } from '../../src/shared/townNews.js';
import { townOwnerByName } from '../../src/shared/playerTrack.js';
test('occupation news rows name the attacking town', () => {
    const html = '<table><tr><td class="city">C</td><td class="date"> 28.12.2026 16:54 </td><td class="subject">The city <a href="?view=city&cityId=1">GAL02-M</a>, that is on your island, has been occupied by troops from Bronce.</td></tr>' +
        '<tr><td class="date">28.12.2026 16:25</td><td>The port of GAL02-M, which is on your island, has been occupied by a fleet from Transmutation.</td></tr></table>';
    const r = parseOccupationNews(html);
    assert.deepEqual(r.map(x => [x.kind, x.town, x.from, x.date]), [['land', 'GAL02-M', 'Bronce', '28.12.2026 16:54'], ['sea', 'GAL02-M', 'Transmutation', '28.12.2026 16:25']]);
});
test('townOwnerByName uses island then records', () => {
    assert.deepEqual(townOwnerByName({}, { cities: [{ name: 'Bronce', ownerId: 3, ownerName: 'Fer' }] }, 'bronce'), { id: '3', name: 'Fer' });
    assert.equal(townOwnerByName({}, null, 'x'), null);
});

test('real island shape: infos.occupation and infos.fleetAction', () => {
    const c = { id: 38981, name: 'GAL02-M', ownerId: '103654', ownerName: 'GAL02', infos: {
        occupation: { id: '100800', name: 'fernandochino', tooltip: 'GAL02-M is being occupied by fernandochino[-IV-]', color: 'foreignOccupier' },
        fleetAction: { id: '100800', name: 'fernandochino[-IV-]', tooltip: 'The harbor of GAL02-M is being blocked by player fernandochino[-IV-]', color: 'foreignBlocker' } } };
    assert.deepEqual(occupierOf(c), { id: 100800, name: 'fernandochino', allyTag: '-IV-' });
    assert.deepEqual(blockerOf(c), { id: 100800, name: 'fernandochino', allyTag: '-IV-' });
    assert.equal(blockerOf({ infos: { fleetAction: { color: 'seafight', tooltip: 'Sea battle in front of Allianz' } } }), null);
    const isl = normalizeIsland({ islandId: 1, id: 1, cities: [c] });
    assert.equal(isl.cities[0].blocker.id, 100800);
    assert.equal(occupierRefs(isl).length, 2);
});
