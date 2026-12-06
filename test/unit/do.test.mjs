import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.GM_info = { script: { version: 'TEST' } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { tnt } = await import('../../src/core/tnt.js');
await import('../../src/core/bus.js');
await import('../../src/ikariam/do.js');
const names = [];
tnt.core.bus.on('ikariam:*', e => names.push([e.name.replace('ikariam:', ''), e.payload]));

test('switchTo uses the game call first and reports it', () => {
  const calls = [];
  globalThis.ajaxHandlerCall = (u) => calls.push(u);
  assert.equal(tnt.ikariam.do.city.switchTo('554'), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0], '?view=city&cityId=554');
  assert.deepEqual(names.at(-1), ['command.issued', { command: 'city.switchTo', cityId: 554 }]);
});

test('invalid ids are rejected without touching the game', () => {
  const calls = [];
  globalThis.ajaxHandlerCall = (u) => calls.push(u);
  for (const bad of [undefined, null, 'abc', 0, -3, 1.5, '']) assert.equal(tnt.ikariam.do.city.switchTo(bad), false);
  assert.deepEqual(calls, []);
  assert.equal(names.at(-1)[0], 'command.rejected');
});

test('falls back to the dropdown, and a total failure is reported, not thrown', () => {
  delete globalThis.ajaxHandlerCall;
  const log = [];
  globalThis.$ = (sel) => (sel === '#js_GlobalMenu_citySelect'
    ? { length: 1, val(v) { log.push(['val', v]); return this; }, trigger(ev) { log.push(['trigger', ev]); return this; } }
    : { length: 0 });
  assert.equal(tnt.ikariam.do.city.switchTo(7), true);
  assert.deepEqual(log, [['val', 7], ['trigger', 'change']]);
  globalThis.$ = () => { throw new Error('no dom'); };
  globalThis.window = { location: { href: 'https://x/?view=city' } };
  globalThis.URL = URL;
  assert.doesNotThrow(() => tnt.ikariam.do.city.switchTo(7));
});

test('clicks the game dropdown entry when it exists', () => {
  const calls = [];
  let clicked = 0;
  globalThis.ajaxHandlerCall = (u) => calls.push(u);
  globalThis.document = { querySelector: (sel) => (sel.includes('selectvalue="554"') ? { click() { clicked++; } } : null) };
  delete globalThis.$;
  assert.equal(tnt.ikariam.do.city.switchTo(554), true);
  assert.equal(clicked, 1);
  assert.deepEqual(calls, []);
  delete globalThis.document;
});
