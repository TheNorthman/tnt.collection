// store.js: namespaced storage service (restructure step 2b). Pure code over a localStorage-like backend,
// unit-tested in Node. Not wired into the old `tnt.core.storage` yet (that is step 5), so nothing changes at runtime.
//
// Keys: tnt:core, tnt:settings, tnt:ikariam, tnt:mod:<id>. Each holds JSON { v: 1, data: { ... } }.
// Reads never throw and never overwrite a damaged value: a corrupt entry reads as empty and is copied to
// `<key>.corrupt` the first time something is written over it.
import { tnt } from './tnt.js';

const SCHEMA = 1;
const LEGACY_KEY = 'tnt_storage';
const LEGACY_BACKUP_KEY = 'tnt_storage.bak';

export function createStore(backend, { onWarn = () => {} } = {}) {
    const fullKey = (name) => `tnt:${name}`;

    function read(name) {
        let raw;
        try { raw = backend.getItem(fullKey(name)); } catch (e) { onWarn(`storage read failed for ${name}: ${e.message}`); return { data: {}, damaged: false }; }
        if (raw == null) return { data: {}, damaged: false };
        try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object') return { data: parsed.data, damaged: false };
        } catch { /* fall through */ }
        onWarn(`storage entry ${fullKey(name)} is damaged; reading it as empty`);
        return { data: {}, damaged: true, raw };
    }

    function write(name, data) {
        const current = read(name);
        try {
            if (current.damaged) backend.setItem(`${fullKey(name)}.corrupt`, current.raw);
            backend.setItem(fullKey(name), JSON.stringify({ v: SCHEMA, data }));
            return true;
        } catch (e) { onWarn(`storage write failed for ${name}: ${e.message}`); return false; }
    }

    // One namespace, e.g. ns('settings') or ns('mod:resourceOverview')
    function ns(name) {
        return {
            get: (key, fallback = null) => { const d = read(name).data; return key in d ? d[key] : fallback; },
            set: (key, value) => { const d = read(name).data; d[key] = value; return write(name, d); },
            remove: (key) => { const d = read(name).data; delete d[key]; return write(name, d); },
            all: () => ({ ...read(name).data }),
            replace: (data) => write(name, { ...data }),
            clear: () => write(name, {})
        };
    }

    // One-time split of the old single key. Safe to call on every start:
    //  - nothing to do when the new keys already exist or the old key is absent
    //  - the old key is left in place and copied to tnt_storage.bak (kept for one release)
    //  - if the old value cannot be parsed, nothing is written and the old key stays untouched
    function migrate({ scriptVersion = null } = {}) {
        let migrated;
        try {
            if (backend.getItem(fullKey('core')) != null) return { status: 'already-migrated' };
            const raw = backend.getItem(LEGACY_KEY);
            if (raw == null) return { status: 'fresh' };
            let old;
            try { old = JSON.parse(raw); } catch { return { status: 'legacy-unreadable' }; }
            if (!old || typeof old !== 'object' || Array.isArray(old)) return { status: 'legacy-unreadable' };

            backend.setItem(LEGACY_BACKUP_KEY, raw);
            const { version, settings, city, foreign, spy, avatar, ...rest } = old;
            // tnt:core is written last: it marks the migration as complete, so an interrupted run is simply repeated.
            const ok = ns('settings').replace(settings && typeof settings === 'object' ? settings : {})
                && ns('ikariam').replace({ city: city || {}, foreign: foreign || {}, spy: spy || {}, avatar: avatar || {} })
                // Anything the old structure held that we do not know about is kept, not dropped.
                && ns('core').replace({ schema: SCHEMA, migratedFromVersion: version ?? null, migratedByVersion: scriptVersion, legacyExtra: rest });
            if (!ok) throw new Error('could not write the new keys');
            migrated = { status: 'migrated' };
        } catch (e) {
            onWarn(`storage migration failed: ${e.message}`);
            return { status: 'failed', error: e.message };
        }
        return migrated;
    }

    // The old code works on one object shaped like the old `tnt_storage` value. These two functions translate between
    // that shape and the new keys, so the old code can keep working unchanged while its data lives in the new keys.
    //   loadLegacyShape(): null when nothing was ever migrated or saved; otherwise { version, settings, city, foreign, spy, avatar, ...extra }
    //   saveLegacyShape(obj): writes settings, the ikariam part and the core part (version, unknown extra keys) in that order;
    //                         returns false if any write failed, so the caller can fall back to the old key.
    function loadLegacyShape() {
        if (backend.getItem(fullKey('core')) == null) return null;
        const core = ns('core').all(), ik = ns('ikariam').all();
        return { ...(core.legacyExtra || {}), version: core.version ?? core.migratedFromVersion ?? core.migratedByVersion ?? null,
            settings: ns('settings').all(), city: ik.city || {}, foreign: ik.foreign || {}, spy: ik.spy || {}, avatar: ik.avatar || {},
            ...(ik.island ? { island: ik.island } : {}) };
    }
    function saveLegacyShape(obj) {
        const { version, settings, city, foreign, spy, avatar, island, ...rest } = obj || {};
        const core = ns('core').all();
        return ns('settings').replace(settings || {})
            && ns('ikariam').replace({ city: city || {}, foreign: foreign || {}, spy: spy || {}, avatar: avatar || {}, ...(island ? { island } : {}) })
            && ns('core').replace({ ...core, schema: SCHEMA, version: version ?? core.version ?? null, legacyExtra: rest });
    }

    return { ns, migrate, loadLegacyShape, saveLegacyShape };
}

tnt.core.store = createStore(globalThis.localStorage, {
    onWarn: (m) => tnt.core.debug?.warn?.(`[TNT] ${m}`, 1)
});
