// bus.js: the event bus (restructure step 2). Pure code, no game or browser access, so it is unit-tested in Node.
// Guarantees (see docs/architecture/ikariam-event-vocabulary-v1.md section 7):
//  - synchronous dispatch, subscribers called in subscription order
//  - each subscriber runs in its own try/catch; one failing subscriber never blocks the others or the emitter
//  - every event gets an envelope { name, seq, ts, source, payload }; seq grows by one per emit
//  - no replay: a late subscriber only sees later events
import { tnt } from './tnt.js';

export function createBus({ now = () => Date.now(), onError = () => {} } = {}) {
    const exact = new Map();      // 'ikariam:city.updated' -> [fn]
    const prefix = new Map();     // 'ikariam:' (from 'ikariam:*') -> [fn]; '' (from '*') receives everything
    let seq = 0;

    const listFor = (name) => {
        if (name === '*') return [prefix, ''];
        if (name.endsWith(':*')) return [prefix, name.slice(0, -1)];
        return [exact, name];
    };

    function off(name, fn) {
        const [map, key] = listFor(name);
        const list = map.get(key);
        if (!list) return;
        const i = list.indexOf(fn);
        if (i >= 0) list.splice(i, 1);
        if (!list.length) map.delete(key);
    }

    function on(name, fn) {
        if (typeof name !== 'string' || typeof fn !== 'function') throw new TypeError('bus.on(name, fn) needs a string and a function');
        const [map, key] = listFor(name);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(fn);
        return () => off(name, fn);
    }

    function once(name, fn) {
        const un = on(name, (evt) => { un(); fn(evt); });
        return un;
    }

    function emit(name, payload = {}, source = 'unknown') {
        const evt = Object.freeze({ name, seq: ++seq, ts: now(), source, payload });
        // Copy the lists first so a subscriber that unsubscribes or subscribes during dispatch cannot disturb this round.
        const targets = [...(exact.get(name) || [])];
        for (const [key, list] of prefix) if (name.startsWith(key)) targets.push(...list);
        for (const fn of targets) {
            try { fn(evt); } catch (e) { try { onError(e, evt); } catch { /* the error reporter must not break dispatch */ } }
        }
        return evt;
    }

    return { on, once, off, emit, get seq() { return seq; } };
}

tnt.core.bus = createBus({
    onError: (e, evt) => tnt.core.debug?.warn?.(`[TNT] Subscriber for ${evt.name} failed: ${e && e.message}`, 1)
});
