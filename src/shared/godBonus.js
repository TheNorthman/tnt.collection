// godBonus.js: the god bonus (in %) a town gets on its wood or trade good production, from what the replies taught us.
// The header of every reply carries the bonus of the CURRENT town only (city.productionBonus, see game-mechanics.md "Production bonuses in
// every reply"). All towns that worship the same deity got the same value in the recorded replies (11.00 in four towns at once), so a value
// seen in one town holds for the others on that deity; the Shrine's worship list (storage.shrine.rows: { city, god }) says who worships whom.
// cities: storage.city (id -> record with name, productionBonus {wood:{god}, tradegood:{god}, seenAt}); shrine: storage.shrine or null;
// kind: 'wood' | 'tradegood'. Returns { pct, seenAt, own } (own = the town's own header) or null when nothing is known.
export function liveGodBonus(cities, shrine, cityId, kind) {
    const own = cities?.[cityId];
    if (!own) return null;
    const read = (c) => (Number.isFinite(c?.productionBonus?.[kind]?.god) && Number.isFinite(c?.productionBonus?.seenAt) ? { pct: c.productionBonus[kind].god, seenAt: c.productionBonus.seenAt } : null);
    const mine = read(own);
    const godOf = (c) => (shrine?.rows || []).find(r => r.city === c.name)?.god || null;
    const god = godOf(own);
    let best = mine ? { ...mine, own: true } : null;
    if (god) {
        for (const [id, c] of Object.entries(cities)) {
            if (String(id) === String(cityId) || !c || godOf(c) !== god) continue;
            const r = read(c);
            if (r && (!best || r.seenAt > best.seenAt)) best = { ...r, own: false };
        }
    }
    return best;
}
