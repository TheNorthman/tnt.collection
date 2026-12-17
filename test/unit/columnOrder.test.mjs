import test from 'node:test';
import assert from 'node:assert/strict';
import { orderTableColumns, columnKey, moveColumn } from '../../src/modules/resourceOverview/columnOrder.js';

const th = (attrs, txt) => `<th class="x" ${attrs}>${txt}</th>`;
const table = `<table id="t"><tbody><tr class="tnt_category_header"><th></th>`
  + `<th colspan="3" class="tnt_group_header" data-group="res">Res</th><th colspan="2" class="tnt_group_header" data-group="mines">Mines</th></tr>`
  + `<tr class="tnt_subcategory_header"><th>City</th>${th('data-resource="wood"', 'W')}${th('data-resource="wine"', 'V')}${th('data-resource="marble"', 'M')}${th('data-mine="wood"', 'mw')}${th('data-mine="luxury"', 'ml')}</tr>`
  + `<tr><td>A</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>`
  + `<tr><td>Total</td><td>10</td><td>20</td><td>30</td><td></td><td></td></tr></tbody></table>`;
const texts = (html, row) => [...html.match(/<tr\b[\s\S]*?<\/tr>/g)[row].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(m => m[1]);

test('columns move only inside their group, all rows follow', () => {
  const out = orderTableColumns(table, { res: ['marble', 'wood', 'wine'], mines: ['luxury', 'wood'] });
  assert.deepEqual(texts(out, 1), ['City', 'M', 'W', 'V', 'ml', 'mw']);
  assert.deepEqual(texts(out, 2), ['A', '3', '1', '2', '5', '4']);
  assert.deepEqual(texts(out, 3), ['Total', '30', '10', '20', '', '']);
  assert.match(out, /data-col-key="marble" data-col-group="res"/);
});

test('no saved order: same cell order, header cells marked draggable; unknown/missing keys are tolerated', () => {
  const out = orderTableColumns(table, { res: ['gone', 'wine'] });
  assert.deepEqual(texts(out, 1), ['City', 'V', 'W', 'M', 'mw', 'ml']);
  assert.deepEqual(texts(orderTableColumns(table, {}), 2), ['A', '1', '2', '3', '4', '5']);
});

test('columns without a key stay where they are; odd shapes are left alone', () => {
  const t = `<table><tbody><tr class="tnt_category_header"><th></th><th colspan="4">Army</th></tr><tr class="tnt_subcategory_header"><th>City</th>`
    + `<th><span data-cityinfo="unit:s1">a</span></th><th><span data-cityinfo="unit:s2">b</span></th><th>S</th><th>D</th></tr><tr><td>X</td><td>1</td><td>2</td><td>3</td><td>4</td></tr></tbody></table>`;
  assert.deepEqual(texts(orderTableColumns(t, { units: ['unit:s2', 'unit:s1'] }), 2).slice(1), ['2', '1', '3', '4']);
  const broken = t.replace('<td>4</td>', '');
  assert.equal(orderTableColumns(broken, { units: ['unit:s2'] }), broken);
  assert.equal(orderTableColumns('<div></div>', {}), '<div></div>');
});

test('moveColumn keeps hidden keys at the end; columnKey reads the header', () => {
  assert.deepEqual(moveColumn(['a', 'b', 'c'], 'c', 'a', ['a', 'b', 'c', 'h']), ['c', 'a', 'b', 'h']);
  assert.equal(columnKey('<th><img data-building-type="tavern"></th>'), 'tavern');
  assert.equal(columnKey('<th>City</th>'), null);
});
