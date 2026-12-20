import test from 'node:test';
import assert from 'node:assert/strict';
import { scanKeys, probeReply } from '../../src/ikariam/movementProbe.js';

test('scanKeys finds movement-looking keys at any depth and cuts long values', () => {
    const r = scanKeys({ a: { b: { fleetMovements: [{ x: 1 }], other: 1 } }, cargoList: 'y'.repeat(900) }, { max: 50 });
    assert.deepEqual(r.map(k => k.path).sort(), ['.a.b.fleetMovements', '.cargoList']);
    assert.equal(r.find(k => k.path === '.cargoList').value.length, 50);
});

test('probeReply keeps the Trade Fleet html and the keys of data blocks', () => {
    const p = probeReply([['changeView', ['merchantNavy', '<div>\n  a   b </div>']], ['updateGlobalData', { headerData: { transporters: 3 } }]]);
    assert.equal(p.navyHtml, '<div> a b </div>');
    assert.equal(p.keys[0].path, '.headerData.transporters');
    assert.equal(probeReply([['updateBackgroundData', { movements: { n: 1 } }]]).keys[0].path, '.movements');
});
