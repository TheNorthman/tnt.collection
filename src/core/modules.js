// modules.js: module registry and lifecycle (restructure step 2c). Pure code, unit-tested in Node.
// A Module is { id, name, options?, defaultEnabled?, init(ctx), destroy?() } and receives everything through ctx:
//   ctx.bus      scoped bus: on() subscriptions are removed automatically when the module stops; emit() sets source=id
//   ctx.settings get/set of this module's own options (stored under tnt:settings -> modules.<id>)
//   ctx.storage  this module's private namespace (tnt:mod:<id>)
//   ctx.debug    logger
// One failing module never stops the others. Not wired into the old code yet: the existing features still run through tnt.core.init().
import { tnt } from './tnt.js';

export function createModuleManager({ bus, store, debug = {} }) {
    const log = (level, msg) => { try { (debug[level] || debug.log)?.call(debug, msg, 1); } catch { /* logging must never throw */ } };
    const defs = new Map();      // id -> definition, in registration order
    const running = new Map();   // id -> { ctx, unsubs }

    const core = () => store.ns('core');
    const settingsNs = () => store.ns('settings');

    function isEnabled(id) {
        const flags = core().get('enabled', {});
        if (id in flags) return !!flags[id];
        return defs.get(id)?.defaultEnabled !== false;
    }

    function optionsOf(id) {
        const def = defs.get(id);
        const saved = settingsNs().get('modules', {})[id] || {};
        const out = {};
        for (const [k, spec] of Object.entries(def?.options || {})) out[k] = k in saved ? saved[k] : spec.default;
        return out;
    }

    function makeCtx(id) {
        const unsubs = [];
        const scopedBus = {
            on: (name, fn) => { const un = bus.on(name, fn); unsubs.push(un); return un; },
            once: (name, fn) => { const un = bus.once(name, fn); unsubs.push(un); return un; },
            emit: (name, payload) => bus.emit(name, payload, id)
        };
        const settings = {
            get: (key) => optionsOf(id)[key],
            all: () => optionsOf(id),
            set: (key, value) => {
                if (!(key in (defs.get(id).options || {}))) throw new Error(`module ${id} has no option "${key}"`);
                const all = settingsNs().get('modules', {});
                all[id] = { ...(all[id] || {}), [key]: value };
                return settingsNs().set('modules', all);
            }
        };
        return { ctx: { id, bus: scopedBus, settings, storage: store.ns(`mod:${id}`), debug }, unsubs };
    }

    function start(id) {
        const def = defs.get(id);
        if (!def || running.has(id)) return false;
        const { ctx, unsubs } = makeCtx(id);
        try {
            def.init(ctx);
        } catch (e) {
            unsubs.splice(0).forEach(u => u());
            log('error', `[TNT] Module ${id} failed to start: ${e && e.message}`);
            bus.emit('core:module.failed', { id, phase: 'init', message: String(e && e.message) }, 'core');
            return false;
        }
        running.set(id, { ctx, unsubs });
        bus.emit('core:module.started', { id }, 'core');
        return true;
    }

    function stop(id) {
        const r = running.get(id);
        if (!r) return false;
        running.delete(id);
        try { defs.get(id).destroy?.(); } catch (e) {
            log('error', `[TNT] Module ${id} failed to stop cleanly: ${e && e.message}`);
            bus.emit('core:module.failed', { id, phase: 'destroy', message: String(e && e.message) }, 'core');
        }
        r.unsubs.splice(0).forEach(u => u());
        bus.emit('core:module.stopped', { id }, 'core');
        return true;
    }

    return {
        register(def) {
            if (!def || typeof def.id !== 'string' || !def.id || typeof def.init !== 'function') throw new TypeError('a module needs a string id and an init function');
            if (defs.has(def.id)) throw new Error(`module "${def.id}" is already registered`);
            defs.set(def.id, def);
        },
        startAll() { for (const id of defs.keys()) if (isEnabled(id)) start(id); },
        stopAll() { for (const id of [...running.keys()].reverse()) stop(id); },
        setEnabled(id, on) {
            if (!defs.has(id)) throw new Error(`unknown module "${id}"`);
            const flags = core().get('enabled', {});
            flags[id] = !!on;
            core().set('enabled', flags);
            return on ? start(id) : stop(id);
        },
        isEnabled, isRunning: (id) => running.has(id),
        options: optionsOf,
        list: () => [...defs.values()].map(d => ({ id: d.id, name: d.name || d.id, description: d.description || '', enabled: isEnabled(d.id), running: running.has(d.id) }))
    };
}

// Lazy on purpose: bus and store are created by their own files, which load before this one.
tnt.core.modules = createModuleManager({ bus: tnt.core.bus, store: tnt.core.store, debug: tnt.core.debug });
