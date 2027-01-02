// facts.js: the data store behind the read functions (docs/architecture/data-store.md). One saved value per town and field, each with the time
// it was seen and where it came from: { value, at, source, meta? }. The newest sighting wins; an older one is ignored.
// Figures of the player as a whole (not of one town) are kept under the id 'player'; their change is announced with cityId null.
// Only files under src/ikariam write here. Everything else reads with tnt.ikariam.get.* and listens to `ikariam:data.changed`.
// Saved at once under its own key (tnt:facts), because every city / island / world switch reloads the page. Pure, unit tested.
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const known = (v) => v !== null && v !== undefined && !(typeof v === 'number' && !Number.isFinite(v));

export function createFacts({ ns, emit = () => {}, now = () => Date.now() }) {
    let towns = {};   // cityId -> { field: fact }

    // another tab may have saved newer sightings since: take those over before writing
    function flush() {
        const saved = ns.get('town', {}) || {};
        for (const [id, fields] of Object.entries(saved)) for (const [k, f] of Object.entries(fields || {})) {
            const mine = towns[id]?.[k];
            if (f && (!mine || f.at > mine.at)) (towns[id] ||= {})[k] = f;
        }
        return ns.set('town', towns);
    }

    // values: { 'wine.perHour': 220, ... }; unknown values (null, undefined, NaN) are skipped. `batch`: one of many reads whose caller redraws once
    // at the end. Returns the names of the fields whose value changed.
    function put(cityId, values, { source, at = now(), meta = null, batch = false } = {}) {
        const id = String(cityId ?? '');
        if (id !== 'player' && !/^\d+$/.test(id)) return [];
        const town = (towns[id] ||= {}), changed = [];
        let touched = false;
        for (const [k, value] of Object.entries(values)) {
            const old = town[k];
            if (!known(value) || (old && old.at > at)) continue;
            if (!old || !same(old.value, value) || !same(old.meta ?? null, meta)) changed.push(k);
            town[k] = { value, at, source, ...(meta ? { meta } : {}) };
            touched = true;
        }
        if (touched) flush();
        if (changed.length) emit('data.changed', { cityId: id === 'player' ? null : Number(id), fields: changed, ...(batch ? { batch: true } : {}) });
        return changed;
    }

    return {
        load() { towns = JSON.parse(JSON.stringify(ns.get('town', {}) || {})); },
        put,
        get: (cityId, field) => { const f = towns[String(cityId)]?.[field]; return f ? { ...f } : null; },
        has: (cityId) => !!towns[String(cityId)],
        all: (id) => JSON.parse(JSON.stringify(towns[String(id)] || {})),   // every field of one town (or 'player')
        // forget whole entries (to bound what is kept); takes over newer sightings of other tabs first
        drop(ids) { flush(); for (const id of ids) delete towns[String(id)]; ns.set('town', towns); },
        towns: () => Object.keys(towns),
        dump: () => JSON.parse(JSON.stringify(towns))
    };
}
