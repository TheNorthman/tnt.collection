// cityStore.js: the header figures and the buildings of each own town in the data store, so the API still answers for them after a page reload.
// The observer reads them (observer.js); this keeps each part with the time it was seen. Fields: city.resources, city.capacity, city.production,
// city.info, city.buildings. Pure, unit tested.
const PARTS = { resources: 'city.resources', capacity: 'city.capacity', production: 'city.production', cityInfo: 'city.info', buildings: 'city.buildings' };
const has = (o) => !!o && Object.values(o).some(v => v !== null && v !== undefined);
const num = (v) => (Number.isFinite(v) ? v : null);

// What earlier versions kept in the town records and now lives only in the store. Call after every seed, which reads them.
const OLD_FIGURES = ['population', 'citizens', 'max', 'capacity', 'wineSpending', 'wood', 'wine', 'marble', 'crystal', 'sulfur', 'townHall', 'tavern', 'productionBonus', 'resourceProduction', 'tradegoodProduction', 'buildingCosts', 'buildQueue'];
export function stripFigures(cities) {
    let changed = false;
    for (const c of Object.values(cities || {})) for (const k of OLD_FIGURES) if (c && k in c) { delete c[k]; changed = true; }
    return changed;
}

export function createCityStore({ facts }) {
    return {
        // slot: what the observer knows of the town ({ resources, ..., observedAt: { resources: ms } })
        record(id, slot) {
            for (const [part, field] of Object.entries(PARTS)) {
                const value = slot?.[part], at = slot?.observedAt?.[part];
                if (at && has(value)) facts.put(id, { [field]: value }, { source: 'reply', at, batch: true });
            }
        },
        // The town as the getters see it: what was seen in this page, or the stored sighting where that is newer or all there is.
        // `saved` names the parts that come from the store.
        read(id, seen) {
            const out = { ...(seen || {}), observedAt: { ...(seen?.observedAt || {}) }, saved: {} };
            for (const [part, field] of Object.entries(PARTS)) {
                const f = facts.get(id, field);
                if (!f || (out[part] && !(f.at > out.observedAt[part]))) continue;
                out[part] = f.value; out.observedAt[part] = f.at; out.saved[part] = true;
            }
            return out;
        },
        // First start: take over what earlier versions kept in the town records. Parts already stored are left alone.
        seed(cities) {
            for (const [id, c] of Object.entries(cities || {})) {
                const at = c?.lastUpdate;
                if (!at) continue;
                const put = (field, value) => { if (has(value) && !facts.get(id, field)) facts.put(id, { [field]: value }, { source: 'saved', at, batch: true }); };
                put('city.resources', { wood: num(c.wood), wine: num(c.wine), marble: num(c.marble), crystal: num(c.crystal), sulfur: num(c.sulfur), population: num(c.population), citizens: num(c.citizens) });
                put('city.capacity', c.capacity);
                put('city.production', { wood: num(c.resourceProduction), tradegood: num(c.tradegoodProduction), tradegoodType: num(c.producedTradegood), wineSpendings: num(c.wineSpending) });
                const list = Object.entries(c.buildings || {}).flatMap(([type, all]) => (Array.isArray(all) ? all : []).map(b => ({
                    slot: Number(b.position), type, name: b.name ?? type, level: b.level, underConstruction: b.underConstruction === true, canUpgrade: b.upgradable === true, completedAt: null
                }))).sort((a, b) => a.slot - b.slot);
                if (list.length && !facts.get(id, 'city.buildings')) facts.put(id, { 'city.buildings': list }, { source: 'saved', at, batch: true });
            }
        }
    };
}
