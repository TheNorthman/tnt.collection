import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { buildInjection } from './verify.mjs';

// The real jQuery is downloaded at run time; tests use a minimal stand-in so they work offline.
const FAKE_JQ = 'module.exports = function () { return { ready() {}, attr() {}, hide() {}, length: 0 }; };';

// The injected program must at least run in a fake page: no exceptions, bus events reach the console, page `$` untouched.
test('injection runs in a stub page and logs bus events', async () => {
  const code = await buildInjection({ jq: FAKE_JQ });
  const logs = [];
  const doc = { readyState: 'complete', body: { dataset: {} }, head: { appendChild() {} }, createElement: () => ({}), addEventListener() {} };
  const sandbox = { location: { hostname: 's32-dk.ikariam.gameforge.com' }, document: doc, console: { log: (m) => logs.push(m) },
    localStorage: { getItem: () => null, setItem() {} }, performance, URL, URLSearchParams, setTimeout, $: 'PAGE-DOLLAR', Notification: undefined };
  sandbox.window = sandbox; sandbox.navigator = {};
  vm.createContext(sandbox);
  assert.doesNotThrow(() => vm.runInContext(code, sandbox));
  assert.equal(sandbox.$, 'PAGE-DOLLAR');
  assert.equal(typeof sandbox.tnt?.core?.bus?.emit, 'function');
  sandbox.tnt.core.bus.emit('ikariam:test', { a: 1 }, 'x');
  assert.ok(logs.some(l => l.startsWith('[TNT-EVT]') && l.includes('ikariam:test')));
});

test('injection does nothing on the lobby host', async () => {
  const code = await buildInjection({ jq: FAKE_JQ });
  const sandbox = { location: { hostname: 'lobby.ikariam.gameforge.com' }, document: { readyState: 'complete' }, console };
  sandbox.window = sandbox; vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  assert.equal(sandbox.tnt, undefined);
});

import { parseArgs } from './record.mjs';
import { digest } from './verify.mjs';

test('parseArgs defaults to the test account and takes flags', () => {
    const d = parseArgs([], {});
    assert.match(d.url, /s32-dk/);
    assert.equal(d.once, false);
    const o = parseArgs(['--once', '--settle', '5', '--label', 'x', 'https://a.example/'], {});
    assert.deepEqual([o.once, o.settle, o.label, o.url], [true, 5, 'x', 'https://a.example/']);
    assert.throws(() => parseArgs(['--bogus'], {}));
    assert.throws(() => parseArgs(['--seconds'], {}));
});

test('digest flags failing checks', () => {
    const ok = digest({ ready: true, view: 'city', compare: { wood: { getter: 5, legacyLive: 5 } }, events: ['a'], probes: [] });
    assert.ok(ok.every(c => c.ok));
    const bad = digest({ ready: true, compare: { wood: { getter: 5, legacyLive: 6 } }, events: [], probes: [] });
    assert.equal(bad.filter(c => !c.ok).length, 2);
});
