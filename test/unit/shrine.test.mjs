import test from 'node:test';
import assert from 'node:assert/strict';
import { parseShrine } from '../../src/shared/shrine.js';

const select = (value, text) => ({ value, selectedOptions: [{ textContent: text }] });
const li = (city, god, text) => ({ textContent: text, querySelector: (sel) => (sel.includes('citySelect') ? city : god) });
test('shrine: not a DOM root gives no rows', () => {
    assert.deepEqual(parseShrine(null), []);
    assert.deepEqual(parseShrine({}), []);
});
test('shrine: chosen town and deity from the selects, since date from the text, empty slots skipped', () => {
    const root = { querySelectorAll: () => [
        li(select('13201', 'Svendborg'), select('2', 'Dionysus'), 'Svendborg Pan Dionysus Tyche Worshipping since: 12.12.2026 10:00'),
        li(select('0', 'You haven’t selected a town.'), select('0', 'x'), 'nothing') ] };
    assert.deepEqual(parseShrine(root), [{ cityId: 13201, city: 'Svendborg', god: 'Dionysus', since: '12.12.2026 10:00' }]);
});
