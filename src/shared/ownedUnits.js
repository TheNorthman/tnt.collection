// ownedUnits.js: the units a town has, as the Barracks / Shipyard shows them (Ronny, 2026-12-30: update whenever we see them).
// counts = { s210: 5, … } for the units the view lists. Finished training and arrivals up to now are in these figures, so
// city.ownedAt / productionAt tell the other bookings (training queue, Town News, General's list) not to add them again.

export function storeOwned(city, kind, counts, now = Date.now()) {
    if (!city || (kind !== 'army' && kind !== 'fleet') || !counts || !Object.keys(counts).length) return false;
    const before = city[kind] || {};
    const changed = !city[kind] || Object.entries(counts).some(([c, n]) => (before[c] || 0) !== n);
    city[kind] = { ...before, ...counts };
    city[kind === 'army' ? 'militaryUnits' : 'navy'] = Object.values(city[kind]).reduce((a, n) => a + (Number(n) || 0), 0);
    city.ownedAt = { ...(city.ownedAt || {}), [kind]: now };
    city.productionAt = { ...(city.productionAt || {}), [kind]: Math.max(city.productionAt?.[kind] || 0, now) };
    return changed;
}
