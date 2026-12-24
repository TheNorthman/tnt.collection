import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGrid, gridHtml, packGrid, unpackGrid } from '../../src/shared/battleGrid.js';
// a small grid in the shape of the real sea battle markup (recorded 2026-12-23)
const slot = (id, t, n, l, loss, ammo) => `<div id="slot${id}" class="slot fleet_small normal ${t}"> <div class="hitpoints"></div> <div class="loss" style="height:${loss}px"></div> ${ammo === undefined ? '' : `<div class="ammo"></div> <div class="ammoLoss" style="height:${ammo}px"></div> `}<div class="number center"> ${n} (-${l}) </div> </div>`;
const side = (S, short, lis, locs) => `<div id="res${S}"> <div class="nav"> <ul> <li><a id="js_${short}Back" class="pointer">&lt;&lt;</a></li> <li class="res">Reserve</li> <li><a id="js_${short}Fore" class="pointer">>></a></li> </ul> </div> <div class="units ships"> ${lis ? `<ul id="${S.toLowerCase()}Page1"> ${lis} </ul>` : ''} </div> </div> <div class="field seafight" id="field${S}"> ${locs} </div>`;
const html = `<div id="battlefield" class="battlefield_sea_A_D"> ${side('Attacker', 'att', '<li> <div class="fleet_small normal s211"></div>251 </li> <li> <div class="fleet_small normal s212"></div>70 </li>',
    `<div class="location large airfighter"> <div class="slot empty"></div> <div style="width:37px"></div> </div> <div class="location large main"> ${slot('11_21_5', 's211', 7, 0, 1)} ${slot('11_21_3', 's215', 3, 2, 0, 7)} </div>`)} ${side('Defender', 'def', '', `<div class="location large main"> ${slot('12_21_0', 's210', 5, 5, 3)} </div>`)} </div>`;
test('parseGrid keeps the slots, spacers and reserve', () => {
    const g = parseGrid(html);
    assert.equal(g.bf, 'battlefield_sea_A_D'); assert.equal(g.k, 'fleet_small');
    assert.deepEqual(g.a.res, [['s211', 251], ['s212', 70]]);
    assert.deepEqual(g.a.loc[0], ['large airfighter', 0, 37]);
    assert.deepEqual(g.a.loc[1][1], ['s211', 7, 0, 1, null]);
    assert.deepEqual(g.a.loc[1][2], ['s215', 3, 2, 0, 7]);
    assert.deepEqual(g.d.loc[0][1], ['s210', 5, 5, 3, null]);
    assert.ok(JSON.stringify(g).length < 700);
});
test('gridHtml gives the game classes back and survives a second round trip', () => {
    const g = parseGrid(html), out = gridHtml(g);
    assert.match(out, /id="battlefield" class="battlefield_sea_A_D"/);
    assert.match(out, /class="slot fleet_small normal s211"/);
    assert.match(out, /<div class="ammoLoss" style="height:7px"><\/div>/);
    assert.match(out, /7 \(-0\)/);
    assert.deepEqual(parseGrid(out), g);
});
test('anything not understood gives null', () => {
    assert.equal(parseGrid('<div>nothing</div>'), null);
    assert.equal(parseGrid(''), null);
});
test('packGrid keeps the layout once and unpackGrid gives the same grid back', () => {
    const g = parseGrid(html), layouts = {};
    const p = packGrid(g, layouts), p2 = packGrid(JSON.parse(JSON.stringify(g)), layouts);
    assert.equal(p.v, 4); assert.equal(Object.keys(layouts).length, 1); assert.equal(p.t, p2.t);
    assert.deepEqual(unpackGrid(p, layouts), g);
    assert.ok(JSON.stringify(p).length < JSON.stringify(g).length);
    assert.equal(unpackGrid(p, {}), null);
});
test('a later round with other empty slots still uses the same layout', () => {
    const g = parseGrid(html), g2 = JSON.parse(JSON.stringify(g)), layouts = {};
    g2.a.loc[1][1] = 0;   // a unit slot is empty in the next round
    assert.equal(packGrid(g, layouts).t, packGrid(g2, layouts).t);
    assert.equal(Object.keys(layouts).length, 1);
    assert.deepEqual(unpackGrid(packGrid(g2, layouts), layouts), g2);
});
test('packed text keeps ammo, state and runs of empty slots', () => {
    const g = parseGrid(html), layouts = {};
    g.a.loc[1][1] = ['s211', 7, 0, 1, null, 'burning'];
    g.a.loc[1][2] = ['s215', 3, 2, 0, 7];
    g.d.loc[0][1] = 0;
    const p = packGrid(g, layouts);
    assert.equal(typeof p.u, 'string');
    assert.deepEqual(unpackGrid(p, layouts), g);
});
