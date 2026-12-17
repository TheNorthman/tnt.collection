import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTownHall } from '../../src/ikariam/observer.js';

test('scientists parse from text, value or markup', () => {
    for (const v of [{ text: '241' }, { value: '241' }, '241', { text: '<b>241</b>' }]) {
        assert.equal(parseTownHall({ js_TownHallMaxInhabitants: { text: '4,800' }, js_TownHallPopulationGraphScientists: v }).scientists, 241);
    }
});
test('unparseable scientists stay null and keep the raw value', () => {
    const th = parseTownHall({ js_TownHallMaxInhabitants: { text: '4,800' }, js_TownHallPopulationGraphScientists: { foo: 1 } });
    assert.equal(th.scientists, null);
    assert.ok(th.scientistsRaw);
});

test('scientists fall back to the input field in the view HTML', () => {
    const html = '<input type="text" id="inputScientists" class="textfield" value="241" />';
    assert.equal(parseTownHall({ js_TownHallMaxInhabitants: { text: '4,800' } }, html).scientists, 241);
});
