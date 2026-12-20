import test from 'node:test';
import assert from 'node:assert/strict';
import { parseShrine } from '../../src/shared/shrine.js';

// minimal DOM stand-in: the parser only needs querySelectorAll / querySelector / getAttribute / textContent
const el = (text, kids = {}) => ({ textContent: text, querySelector: (sel) => kids[sel] || null });
test('shrine: not a DOM root gives no rows', () => {
    assert.deepEqual(parseShrine(null), []);
    assert.deepEqual(parseShrine({}), []);
});
test('shrine: rows with town, deity and detail text', () => {
    const li = { getAttribute: () => '1', textContent: ' Svendborg  Dionysus worshipping since 12.12.2026 ', querySelector: (sel) => (sel.includes('Cities1') ? el('Svendborg') : sel.includes('Gods1') ? el('Dionysus') : null) };
    const root = { querySelectorAll: () => [li] };
    assert.deepEqual(parseShrine(root), [{ city: 'Svendborg', god: 'Dionysus', detail: 'worshipping since 12.12.2026' }]);
});
