import test from 'node:test';
import assert from 'node:assert/strict';
import { applyConfigMode } from '../../src/modules/resourceOverview/configMode.js';

const th = (k) => `<th data-building-type="${k}">${k}</th>`;
const table = `<table id="tnt_buildings_table"><tbody>
<tr class="tnt_category_header"><th></th><th colspan="2" data-group="a">A</th><th colspan="1" data-group="b">B</th></tr>
<tr class="tnt_subcategory_header"><th>City</th>${th('x')}${th('y')}${th('z')}</tr>
<tr data-city-id="1" class="tnt_selected"><td>One</td><td>1</td><td>2</td><td>3</td></tr>
<tr data-city-id="2"><td>Two</td><td>4</td><td>5</td><td>6</td></tr>
<tr data-city-id="3"><td>Three</td><td>7</td><td>8</td><td>9</td></tr>
<tr data-city-id="4"><td>Four</td><td>7</td><td>8</td><td>9</td></tr>
<tr><td>Total</td><td>1</td><td>1</td><td>1</td></tr>
</tbody></table>`;
const o = { tableId: 'tnt_buildings_table', config: false, hidden: [], maxOf: () => 12, minOf: () => 1, defaultMin: () => 1 };

test('normal mode without hidden columns leaves the table alone', () => {
    assert.equal(applyConfigMode(table, o), table);
});
test('hidden column is removed and the group colspan shrinks', () => {
    const out = applyConfigMode(table, { ...o, hidden: ['a:y'] });
    assert.ok(!out.includes('>y<') && !out.includes('>5<'));
    assert.ok(out.includes('colspan="1" data-group="a"'));
});
test('a group with all columns hidden disappears', () => {
    const out = applyConfigMode(table, { ...o, hidden: ['b:z'] });
    assert.ok(!out.includes('data-group="b"'));
});
test('config mode: option lines, hidden city rows, footer, same row count', () => {
    const out = applyConfigMode(table, { ...o, config: true, hidden: ['a:y'] });
    assert.equal((out.match(/<tr/g) || []).length, (table.match(/<tr/g) || []).length);
    assert.ok(out.includes('Hide column') && out.includes('Max level'));
    assert.ok(out.includes('data-hide-col="a:y" checked'));
    assert.ok(out.includes('data-limit-building="x"'));
    assert.ok(out.includes('Click &#9881; to leave'));
    assert.ok(out.includes('visibility:hidden">Three'));   // later city rows stay (invisible) so the size is kept
    assert.ok(out.includes('tnt_cfg_sel') && !out.includes('tnt_selected'));
});
test('resources table: Max level only for the Town Hall column, Low warning only for resources', () => {
    const rt = table.replace('tnt_buildings_table', 'tnt_resources_table').replace('data-group="a"', 'data-group="cityInfo"').replace('data-group="b"', 'data-group="resources"')
        .replace(th('x'), '<th data-cityinfo="townHallHeader">T</th>').replace(th('y'), '<th data-resource="wood">w</th>').replace(th('z'), '<th data-resource="wine">v</th>');
    const out = applyConfigMode(rt, { ...o, tableId: 'tnt_resources_table', config: true });
    assert.ok(out.includes('data-limit-building="townHall"'));
    assert.ok(!out.includes('data-limit-res="wood"'));   // wood sits in the City Info group here, only the Resources group gets Low warning
    assert.ok(out.includes('data-limit-res="wine"'));
    assert.ok(!out.includes('data-limit-building="z"'));
    assert.ok(out.includes('Low warning'));
});

test('Max level cell: dropdown Highest building level / Custom, number box only for Custom', () => {
    for (const custom of [false, true]) {
        const out = applyConfigMode(table, { ...o, config: true, maxCustom: () => custom });
        assert.ok(out.includes('data-limit-mode="x"') && out.includes('Highest building level'));
        assert.equal(out.includes('data-limit-building="x"'), custom);
    }
});
