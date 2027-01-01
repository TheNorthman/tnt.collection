import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAbroad } from '../../src/ikariam/abroadView.js';

// the shape of the real window (2027-01-01), with made-up names
const html = `<div id="mainview"><div class="contentBox01h"><h3 class="header">Own Units</h3><table><tr><th>Unit Information</th></tr>
<tr><td><form><input type="hidden" name="armyId" value="11"/><select name="newHomeCity"><option class="coords" value="1" >A</option><option class="coords" value="2" selected="selected" >B</option></select></form><div class="gold">8 per Hour</div></td>
<td><div class="troops"> <div title="Hoplite" class="armybutton phalanx">2</div> </div></td><td><a href="?action=transportOperations&function=abortFleetOperation&oldView=relatedCities&eventId=5&cityId=99">x</a></td></tr>
<tr class="alt"><td><form><input type="hidden" name="fleetId" value="12"/><select><option value="2" selected="selected">B</option></select></form><div class="gold">1,037 per Hour</div></td>
<td><div title="Fire Ship" class="fleetbutton ship_flamethrower">1</div></td></tr></table></div>
<div class="contentBox01h"><h3 class="header">Garrison Units</h3><table><tr><tr><td><a href="?view=avatarProfile&avatarId=7" onclick="x"> Enemy </a><a href="?view=island&cityId=99"> Vulcan </a></td>
<td><div title="Cook" class="armybutton cook">10 </div></td></tr></tr></table></div></div>`;

test('reads own units per home town and the garrison', () => {
    const r = parseAbroad([['changeView', ['relatedCities', html]]]);
    assert.equal(r.cityId, 99);
    assert.equal(r.owner, 'Enemy');
    assert.deepEqual(r.rows.map(x => [x.kind, x.homeId, x.goldPerHour, x.units[0].css, x.units[0].n]), [['army', 2, 8, 'phalanx', 2], ['fleet', 2, 1037, 'ship_flamethrower', 1]]);
    assert.deepEqual(r.garrison, [{ css: 'cook', name: 'Cook', n: 10 }]);
});

test('other views give null', () => {
    assert.equal(parseAbroad([['changeView', ['relatedCities', '<div></div>']]]), null);
    assert.equal(parseAbroad([['changeView', ['city', html]]]), null);
});

test('line breaks inside the tags, as the game sends them', () => {
    const broken = html.replace(/ (?=(value|class|name|selected|href)=?)/g, '\r\n\t\t  ');
    const r = parseAbroad([['changeView', ['relatedCities', broken]]]);
    assert.deepEqual(r, parseAbroad([['changeView', ['relatedCities', html]]]));
    assert.equal(r.rows.length, 2);
});

test('a row keeps its withdraw link and its change-home form', () => {
    const [army] = parseAbroad([['changeView', ['relatedCities', html]]]).rows;
    assert.equal(army.withdraw, 'action=transportOperations&function=abortFleetOperation&oldView=relatedCities&eventId=5&cityId=99');
    assert.deepEqual(army.home, { fields: { armyId: '11' }, select: 'newHomeCity', towns: [1, 2] });
});
