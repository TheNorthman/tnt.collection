// troopStore.js: the units and war ships each own town has, kept in the data store (`troops.counted`). The figure is TNT's count: the
// last view that showed the town, with the moves, sends and finished training it knows of since. The stamps say what is already in it:
// militaryAt (troops view), ownedAt (Barracks / Shipyard), sentAt (TNT's own sends), productionAt (finished training).
export const TROOP_FIELDS = ['army', 'fleet', 'militaryUnits', 'navy', 'militaryAt', 'ownedAt', 'sentAt', 'productionAt'];
const copy = (v) => JSON.parse(JSON.stringify(v));

export function createTroopStore({ facts }) {
    const FIELD = 'troops.counted';
    const of = (id) => { const f = facts.get(id, FIELD); return f ? copy(f.value) : null; };
    // fn gets { townId: counts } (an empty object for a town with nothing yet), changes it like town records, and what changed is stored
    function edit(ids, fn) {
        const before = Object.fromEntries(ids.map(id => [id, of(id) || {}]));
        const towns = copy(before);
        const result = fn(towns);
        for (const id of ids) if (JSON.stringify(towns[id]) !== JSON.stringify(before[id])) facts.put(id, { [FIELD]: towns[id] }, { source: 'counted' });
        return result;
    }
    // first start: take the counts out of the town records of earlier versions, so there is only one copy. Returns true when records changed.
    function seed(records) {
        let moved = false;
        for (const [id, record] of Object.entries(records || {})) {
            const had = TROOP_FIELDS.filter(k => record?.[k] !== undefined);
            if (!had.length) continue;
            if (!facts.get(id, FIELD)) facts.put(id, { [FIELD]: Object.fromEntries(had.map(k => [k, record[k]])) }, { source: 'saved', at: record.lastUpdate || 0 });
            if (!facts.get(id, FIELD)) continue;   // not stored: the record keeps them
            for (const k of had) delete record[k];
            moved = true;
        }
        return moved;
    }
    return { of, edit, seed };
}
