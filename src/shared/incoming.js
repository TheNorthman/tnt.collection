// incoming.js: transports that are on their way to one of our towns, from the stored Trade Fleet view (pure, unit tested).
// movements = { seenAt, fleets: [{ arriveAt (ms), to: {id,name}, other: {id,name}, cargo, loading, returning, ships, ... }] }
// v2: arrival time is always read (dev.43); stored lists of an older shape are read again at once
export const MOVEMENTS_VERSION = 2;
export const MOVEMENT_MAX_AGE = 6 * 3600 * 1000;

// Fleets carrying goods to town `cityId` that have not arrived yet, soonest first. key: only fleets with that resource.
// Troop transports (soldiers, no goods) are listed for the town too, but never for a single resource. cityName matches troop rows without a town id.
export function incomingTo(movements, cityId, now = Date.now(), key = null, cityName = null) {
    if (!movements || movements.v !== MOVEMENTS_VERSION || !Array.isArray(movements.fleets)) return [];
    return movements.fleets
        .filter(f => (Number(f.to?.id) === Number(cityId) || (f.to?.id == null && cityName && f.to?.name === cityName)) && Number.isFinite(f.arriveAt) && f.arriveAt > now
            && (f.troops ? !key && f.units?.count > 0 : Object.values(f.cargo || {}).some(n => n > 0) && (!key || f.cargo[key] > 0)))
        .sort((a, b) => a.arriveAt - b.arriveAt);
}

// Ships on their way to a town: { transporter, freighter } summed over the goods fleets (troop transports use war ships, not counted).
// The premium merchant ship counts as a transporter.
export function shipsTotals(fleets) {
    const t = { transporter: 0, freighter: 0 };
    (fleets || []).forEach(f => { if (f.troops) return; t.transporter += (f.ships?.transport || 0) + (f.ships?.premium || 0); t.freighter += f.ships?.freighter || 0; });
    return t;
}

// How far a transport is on its whole way (loading + journey), 0..1, or null when not known. loadSeen = { eventId: loading seconds seen }.
// Same arithmetic as the race track in the Transport frame (cellTips.js).
export function transportProgress(f, routes, loadSeen, now = Date.now()) {
    return transportPlan(f, routes, loadSeen, now)?.P ?? null;
}
// The whole way as one bar: { L: share that is loading (0..1), P: how far the transport has come (0..1) }, or null when not known.
export function transportPlan(f, routes, loadSeen, now = Date.now()) {
    if (!Number.isFinite(f.arriveAt)) return null;
    const jr = routes && routes[routeKey(f)];
    const lt = (f.eventId && loadSeen && loadSeen[f.eventId]) || 0;
    if (!jr) return null;
    const total = lt + jr;
    const left = Math.max(0, (f.arriveAt - now) / 1000);
    const here = f.loading ? lt - left : lt + (journeyProgress(f, routes, now) ?? 0) * jr;
    return { L: Math.max(0, Math.min(1, lt / total)), P: Math.max(0, Math.min(1, here / total)) };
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

// Journey time of a route, learned when TNT sees a transport right after it was sent: the remaining time is then the whole trip.
// The route is the pair of towns (either direction, the way is the same). store = { routes: { "a-b": seconds }, known: [eventId] }.
export const routeKey = (f) => {
    const a = Number(f.from?.id), b = Number(f.returning ? f.other?.id : f.to?.id);
    return Number.isFinite(a) && Number.isFinite(b) ? `${Math.min(a, b)}-${Math.max(a, b)}` : null;
};
// Journey times for routes TNT has not timed yet, estimated from the routes it has: travel time grows with the distance of the two islands
// (island coordinates "[x:y]" of the towns, from city.cityIslandCoords). Different islands: the median seconds per unit of distance of the
// known routes; same island: the median time of the known same-island routes. Assumed, not proven (game-mechanics.md "Journey time").
// Returns { routes: known + estimated, estimated: [keys] } for the routes of `fleets`; pure.
export function routesWithEstimates(routes, fleets, cities) {
    const known = { ...(routes || {}) };
    const xy = (id) => { const m = /(\d+)\s*:\s*(\d+)/.exec(String(cities?.[id]?.cityIslandCoords || '')); return m ? [Number(m[1]), Number(m[2])] : null; };
    const dist = (a, b) => { const p = xy(a), q = xy(b); return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : null; };
    const ratios = [], same = [];
    for (const [k, sec] of Object.entries(known)) {
        const [a, b] = k.split('-');
        const d = dist(a, b);
        if (d === null || !(sec > 0)) continue;
        if (d > 0) ratios.push(sec / d); else same.push(sec);
    }
    const median = (v) => { if (!v.length) return null; const s = v.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
    const perUnit = median(ratios), sameSec = median(same), estimated = [];
    for (const f of fleets || []) {
        const k = routeKey(f);
        if (!k || known[k]) continue;
        const [a, b] = k.split('-');
        const d = dist(a, b);
        const est = d === null ? null : d > 0 ? (perUnit === null ? null : perUnit * d) : sameSec;
        if (est > 0) { known[k] = Math.round(est); estimated.push(k); }
    }
    return { routes: known, estimated };
}
// Two ways to catch a whole trip. (1) A transport first seen right after a send and not loading: its time left is the whole trip.
// (2) A transport that was loading in the previous read (prevFleets, stored with arriveAt = when loading ends) and now travels: read within
// 45 s of the end of loading, its time left plus the seconds since loading ended is the whole trip (the game counts the loading phase
// as its own countdown). Returns the updated store (pure).
export function learnRoutes(store, fleets, justSent, prevFleets = [], now = Date.now()) {
    const routes = { ...(store && store.routes) }, known = new Set((store && store.known) || []);
    const prev = new Map((prevFleets || []).filter(f => f.eventId).map(f => [f.eventId, f]));
    for (const f of fleets || []) {
        if (!f.eventId || f.loading || !(Number(f.endsIn) > 0)) continue;
        const k = routeKey(f);
        if (!k) continue;
        const before = prev.get(f.eventId);
        if (before && before.loading && Number.isFinite(before.arriveAt)) {
            const late = now - before.arriveAt;
            if (late >= -3000 && late <= 45000) routes[k] = Math.round(f.endsIn + Math.max(0, late) / 1000);
        } else if (!known.has(f.eventId) && justSent) routes[k] = Math.round(f.endsIn) + 1;
    }
    return { routes, known: (fleets || []).map(f => f.eventId).filter(Boolean) };
}
// How far a transport has come, 0..1, or null when the route's journey time is not known (or it is still loading)
export function journeyProgress(f, routes, now = Date.now()) {
    if (f.loading || !Number.isFinite(f.arriveAt)) return null;
    const total = routes && routes[routeKey(f)];
    if (!total) return null;
    return Math.max(0, Math.min(1, 1 - ((f.arriveAt - now) / 1000) / total));
}

// Seconds until `missing` of one resource is in the town, counting what the town produces (ps per second) and the fleets on their way
// (fleets of incomingTo for that resource, key = resource). { sec, byTransport } (byTransport: the last needed goods come by ship) or null when it never gets there.
export function readyIn(missing, ps, fleets, key, now = Date.now()) {
    if (!(missing > 0)) return { sec: 0, byTransport: false };
    const arr = (fleets || []).map(f => ({ t: Math.max(0, (f.arriveAt - now) / 1000), n: Number(f.cargo?.[key]) || 0 })).filter(a => a.n > 0).sort((a, b) => a.t - b.t);
    let cum = 0, from = 0;
    for (const a of arr) {
        // before this fleet arrives: only production adds up
        if (ps > 0 && cum + ps * (a.t - from) >= missing) return { sec: from + (missing - cum) / ps, byTransport: false };
        cum += ps > 0 ? ps * (a.t - from) : 0;   // production up to now is counted into cum
        from = a.t;
        cum += a.n;
        if (cum >= missing) return { sec: a.t, byTransport: true };
    }
    if (ps > 0) return { sec: from + (missing - cum) / ps, byTransport: false };
    return null;
}
