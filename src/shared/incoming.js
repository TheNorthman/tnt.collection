// incoming.js: transports that are on their way to one of our towns, from the stored Trade Fleet view (pure, unit tested).
// movements = { seenAt, fleets: [{ arriveAt (ms), to: {id,name}, other: {id,name}, cargo, loading, returning, ships, ... }] }
// v2: arrival time is always read (dev.43); stored lists of an older shape are read again at once
export const MOVEMENTS_VERSION = 2;
export const MOVEMENT_MAX_AGE = 6 * 3600 * 1000;

// Fleets carrying goods to town `cityId` that have not arrived yet, soonest first. key: only fleets with that resource.
export function incomingTo(movements, cityId, now = Date.now(), key = null) {
    if (!movements || movements.v !== MOVEMENTS_VERSION || !Array.isArray(movements.fleets)) return [];
    return movements.fleets
        .filter(f => Number(f.to?.id) === Number(cityId) && Number.isFinite(f.arriveAt) && f.arriveAt > now && Object.values(f.cargo || {}).some(n => n > 0) && (!key || f.cargo[key] > 0))
        .sort((a, b) => a.arriveAt - b.arriveAt);
}

// Total per resource of a list of fleets
export function cargoTotals(fleets) {
    const t = {};
    fleets.forEach(f => Object.entries(f.cargo || {}).forEach(([k, n]) => { t[k] = (t[k] || 0) + n; }));
    return t;
}

// Turns a parsed view into storable movements: arrival time = the moment the view was read + the seconds the page said.
export function toMovements(parsed, now = Date.now()) {
    return { v: MOVEMENTS_VERSION, seenAt: now, fleets: parsed.fleets.map(({ endsIn, ...f }) => ({ ...f, arriveAt: Number.isFinite(endsIn) ? now + endsIn * 1000 : null })) };
}
