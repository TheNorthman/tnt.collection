import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDeployView, buildDeployBody, clampUnits, deployViewUrl } from '../../src/ikariam/deploy.js';

const html = '<form><input type="hidden" name="islandId" value="4136"/><input type="hidden" name="cargo_army_308_upkeep" value="12"/></form><script>create_slider({ dir: \'ltr\', id: "slider_308", maxValue: 20, overcharge: 0, iniValue: 0, bg: "sliderbg_308", thumb: "sliderthumb_308", topConstraint: -10, bottomConstraint: 326, bg_value: "actualValue_308", textfield: "cargo_army_308" });</script>';
const reply = JSON.stringify([['changeView', ['deployment', html, []]]]);

test('deploy view: island, max and upkeep per unit', () => {
    const info = parseDeployView(reply, 'army');
    assert.equal(info.islandId, '4136');
    assert.deepEqual(info.units, { s308: { max: 20, upkeep: '12' } });
});
test('deploy body matches the recorded request', () => {
    const info = parseDeployView(reply, 'army');
    const body = buildDeployBody({ srcId: 13199, dstId: 13197, units: { s308: 20 }, info, token: 'T' });
    assert.ok(body.startsWith('action=transportOperations&function=deployArmy&actionRequest=T&islandId=4136&destinationCityId=13197&cargo_army_308_upkeep=12&cargo_army_308=20&deploymentType=army'));
});
test('clamp to what the view allows', () => {
    const info = parseDeployView(reply, 'army');
    assert.deepEqual(clampUnits({ s308: 99, s301: 5 }, info), { units: { s308: 20 }, total: 20, short: { s308: { want: 99, max: 20 }, s301: { want: 5, max: 0 } } });
    assert.ok(deployViewUrl({ srcId: 1, dstId: 2, token: 'x' }).includes('view=deployment'));
});
test('no deployment view gives null', () => assert.equal(parseDeployView('[["updateGlobalData",{}]]'), null));
