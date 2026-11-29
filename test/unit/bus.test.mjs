import test from 'node:test';
import assert from 'node:assert/strict';
// bus.js attaches itself to the global tnt at import time (tnt.js reads GM_info), so stub it before importing
globalThis.GM_info = { script: { version: 'TEST' } };
const { createBus } = await import('../../src/core/bus.js');

test('delivers in subscription order with a numbered envelope', () => {
  const bus = createBus({ now: () => 42 });
  const seen = [];
  bus.on('a:x', e => seen.push(['1', e.seq]));
  bus.on('a:x', e => seen.push(['2', e.seq]));
  const evt = bus.emit('a:x', { n: 1 }, 'test');
  bus.emit('a:x');
  assert.deepEqual(seen, [['1', 1], ['2', 1], ['1', 2], ['2', 2]]);
  assert.deepEqual({ ...evt }, { name: 'a:x', seq: 1, ts: 42, source: 'test', payload: { n: 1 } });
  assert.ok(Object.isFrozen(evt));
});

test('a failing subscriber does not block the others and is reported', () => {
  const errors = [];
  const bus = createBus({ onError: (e, evt) => errors.push([e.message, evt.name]) });
  const seen = [];
  bus.on('a:x', () => { throw new Error('boom'); });
  bus.on('a:x', () => seen.push('ok'));
  bus.emit('a:x');
  assert.deepEqual(seen, ['ok']);
  assert.deepEqual(errors, [['boom', 'a:x']]);
});

test('a throwing error reporter still does not break dispatch', () => {
  const bus = createBus({ onError: () => { throw new Error('reporter'); } });
  const seen = [];
  bus.on('a:x', () => { throw new Error('boom'); });
  bus.on('a:x', () => seen.push('ok'));
  bus.emit('a:x');
  assert.deepEqual(seen, ['ok']);
});

test('unsubscribe, once, and no replay for late subscribers', () => {
  const bus = createBus();
  const seen = [];
  bus.emit('a:x');
  const un = bus.on('a:x', () => seen.push('late'));
  assert.deepEqual(seen, []);
  bus.once('a:x', () => seen.push('once'));
  bus.emit('a:x'); bus.emit('a:x');
  un(); bus.emit('a:x');
  assert.deepEqual(seen, ['late', 'once', 'late']);
});

test('subscribing or unsubscribing during dispatch does not change the current round', () => {
  const bus = createBus();
  const seen = [];
  let un2;
  bus.on('a:x', () => { seen.push('1'); un2(); bus.on('a:x', () => seen.push('new')); });
  un2 = bus.on('a:x', () => seen.push('2'));
  bus.emit('a:x');
  assert.deepEqual(seen, ['1', '2']);
  bus.emit('a:x');
  assert.deepEqual(seen, ['1', '2', '1', 'new']);
});

test('prefix and catch-all subscriptions', () => {
  const bus = createBus();
  const seen = [];
  bus.on('ikariam:*', e => seen.push('p:' + e.name));
  bus.on('*', e => seen.push('all:' + e.name));
  bus.emit('ikariam:city.updated');
  bus.emit('other:thing');
  assert.deepEqual(seen, ['p:ikariam:city.updated', 'all:ikariam:city.updated', 'all:other:thing']);
});

test('on() rejects bad arguments', () => {
  const bus = createBus();
  assert.throws(() => bus.on(1, () => {}), TypeError);
  assert.throws(() => bus.on('a', null), TypeError);
});
