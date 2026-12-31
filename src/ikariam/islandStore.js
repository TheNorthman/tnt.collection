// islandStore.js: every island the game showed, as last seen (towns with their owners and alliances, mine and wonder levels).
// Other players are what these islands show: a player is the ownerId, the name is only its label.
// Kept apart from the town figures (its own saved key), at most `keep` islands; islands with an own town are never dropped.
const copy = (v) => JSON.parse(JSON.stringify(v));

// facts: a second createFacts over its own key; isOwnCity(cityId) marks the islands to keep
export function createIslandStore({ facts, isOwnCity = () => false, keep = 60 }) {
    const get = (id) => { const f = facts.get(id, 'island'); return f ? { ...copy(f.value), observedAt: f.at } : null; };
    const all = () => facts.towns().map(get).filter(Boolean);

    function record(island, at) {
        if (!island || !Number.isFinite(island.id) || !Array.isArray(island.cities) || !island.cities.length) return;
        const { mine, ...seen } = island;   // the mine screen's figures belong to the window, not to the island
        facts.put(island.id, { island: seen }, { source: 'island', at });
        const extra = all().filter(i => !i.cities.some(c => isOwnCity(c.id))).sort((a, b) => b.observedAt - a.observedAt).slice(keep);
        if (extra.length) facts.drop(extra.map(i => i.id));
    }

    // { id: { id, name, allyId, allyTag, towns: [{ cityId, name, islandId, x, y, level, state, observedAt }] } }, a town where it was last seen
    function players() {
        const out = {}, placed = new Set();
        for (const isl of all().sort((a, b) => b.observedAt - a.observedAt)) for (const c of isl.cities) {
            if (!(c.ownerId > 0) || placed.has(c.id)) continue;
            placed.add(c.id);
            const p = (out[c.ownerId] ||= { id: c.ownerId, name: c.ownerName, allyId: c.ownerAllyId, allyTag: c.ownerAllyTag, towns: [] });
            p.towns.push({ cityId: c.id, name: c.name, islandId: isl.id, x: isl.x, y: isl.y, level: c.level, state: c.state, observedAt: isl.observedAt });
        }
        return out;
    }
    return { record, get, list: all, players };
}
