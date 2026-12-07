// plugins.js: third-party Plugin host (restructure step 10). Pure code, unit-tested in Node.
// A Plugin is { id, name?, init(api), destroy?() }. It only receives `api`, never the internals:
//   api.get / api.is   the read-only `tnt.ikariam` getters
//   api.on(name, fn)   subscribe to `ikariam:*` events only (unsubscribed automatically on stop)
//   api.log(msg)       logger
// A failing Plugin is isolated: its error is caught and reported as `core:plugin.failed`, other Plugins keep running.
export function createPluginHost({ bus, getApi, debug = {} }) {
    const defs = new Map();
    const running = new Map();
    const log = (m) => { try { debug.log?.(m, 2); } catch { /* never throw from logging */ } };

    function start(id) {
        const def = defs.get(id);
        if (!def || running.has(id)) return false;
        const unsubs = [];
        const base = getApi() || {};
        const api = Object.freeze({
            get: base.get, is: base.is,
            on: (name, fn) => {
                if (typeof name !== 'string' || !name.startsWith('ikariam:') || typeof fn !== 'function') throw new Error('plugins may only subscribe to ikariam:* events');
                const un = bus.on(name, (e) => { try { fn(e); } catch (err) { bus.emit('core:plugin.failed', { id, phase: 'event', message: String(err && err.message) }, 'core'); } });
                unsubs.push(un); return un;
            },
            log: (m) => log(`[TNT plugin ${id}] ${m}`)
        });
        try { def.init(api); } catch (err) {
            unsubs.splice(0).forEach(u => u());
            bus.emit('core:plugin.failed', { id, phase: 'init', message: String(err && err.message) }, 'core');
            return false;
        }
        running.set(id, unsubs);
        bus.emit('core:plugin.started', { id }, 'core');
        return true;
    }

    function stop(id) {
        const unsubs = running.get(id);
        if (!unsubs) return false;
        running.delete(id);
        try { defs.get(id).destroy?.(); } catch (err) { bus.emit('core:plugin.failed', { id, phase: 'destroy', message: String(err && err.message) }, 'core'); }
        unsubs.splice(0).forEach(u => u());
        bus.emit('core:plugin.stopped', { id }, 'core');
        return true;
    }

    return {
        register(def) {
            const id = def && (def.id || def.name);
            if (!id || typeof def.init !== 'function') return false;
            if (defs.has(id)) return false;
            defs.set(id, { ...def, id });
            if (this.started) start(id);
            return true;
        },
        started: false,
        startAll() { this.started = true; for (const id of defs.keys()) start(id); },
        stopAll() { for (const id of [...running.keys()].reverse()) stop(id); this.started = false; },
        isRunning: (id) => running.has(id),
        list: () => [...defs.keys()].map(id => ({ id, running: running.has(id) }))
    };
}
