import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMessages, addSaved, removeSaved, messageKey, normalizeMessage, savedKeys } from '../../src/shared/savedMessages.js';

const m = { sender: 'Star Fleet', subject: 'Message', town: 'Earth [33:6]', date: '16.12.2026 23:23:15', body: 'I had started\n\n\n\nsetting up' };

test('key ignores spacing and case', () => {
    assert.equal(messageKey(m), messageKey({ ...m, sender: '  star   fleet ' }));
    assert.notEqual(messageKey(m), messageKey({ ...m, date: '17.12.2026 23:23:15' }));
});
test('addSaved adds once, keeps plain text, fills a missing body', () => {
    let r = addSaved([], [m], 5);
    assert.equal(r.added, 1); assert.equal(r.list[0].savedAt, 5); assert.equal(r.list[0].body, 'I had started\n\nsetting up');
    r = addSaved(r.list, [{ ...m, body: '' }], 9);
    assert.equal(r.added, 0); assert.equal(r.list.length, 1);
    r = addSaved([{ ...r.list[0], body: '' }], [m], 9);
    assert.ok(r.list[0].body);
});
test('empty messages are skipped, remove works', () => {
    assert.equal(addSaved([], [{ body: 'x' }]).added, 0);
    const r = addSaved([], [m]);
    assert.equal(removeSaved(r.list, r.list[0].key).length, 0);
    assert.ok(savedKeys(r.list).has(normalizeMessage(m).key));
});
test('long text is cut', () => {
    assert.equal(normalizeMessage({ ...m, body: 'x'.repeat(9000) }).body.length, 5000);
});
test('formatMessages gives one readable block per message', () => {
    const txt = formatMessages([normalizeMessage(m), normalizeMessage({ ...m, sender: 'POTUS', body: '' })]);
    assert.match(txt, /From:\s+Star Fleet\nSubject: Message\nTown:\s+Earth \[33:6\]\nDate:\s+16.12.2026 23:23:15\n\nI had started/);
    assert.match(txt, /-{20,}\n\nFrom:\s+POTUS[\s\S]*\(no text\)$/);
    assert.equal(formatMessages([]), '');
});
