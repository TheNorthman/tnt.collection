import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { armSendDetector, takeSendReply, transportFormOpen } = await import('../../src/ikariam/hook-observe.js');

const ok = [['provideFeedback', [{ text: 'Your order has been carried out.', type: 10, locakey: 'TXT_ACTION_SUCCESSFUL' }]]];
const refused = [['provideFeedback', [{ text: 'no', type: 11 }]]];
const doc = (open) => ({ querySelector: () => (open ? {} : null) });

test('a reply is only a send when the game transport form was clicked just before', () => {
  assert.equal(transportFormOpen(doc(true)), true);
  assert.equal(takeSendReply(ok, 1e9), false);                       // never armed
  armSendDetector(doc(false), 1e9);                                  // click, but no transport form on screen
  assert.equal(takeSendReply(ok, 1e9 + 1000), false);
  armSendDetector(doc(true), 1e9);
  assert.equal(takeSendReply(refused, 1e9 + 1000), false);           // refusal is not a send
  assert.equal(takeSendReply(ok, 1e9 + 30000), false);               // armed too long ago
  armSendDetector(doc(true), 2e9);
  assert.equal(takeSendReply(JSON.stringify(ok), 2e9 + 1500), true); // success within 20 s
  assert.equal(takeSendReply(ok, 2e9 + 1600), false);                // used up
});
