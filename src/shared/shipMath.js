// shipMath.js: the arithmetic of the shipping dialog (no game access, unit tested). Every amount is a whole number of ships.
export const RESERVE_KEYS = ['fixed', 'pct', 'hours', 'queue', 'safe'];

// What the source town keeps. reserves: { fixed: {on, value}, pct: {on, value}, hours: {on, value}, queue: {on}, safe: {on} }.
// src: { stock, capacity, use (goods per hour of own use, 0 when unknown), safe, queue (cost of queued upgrades in this resource) }.
// The biggest ticked reserve counts (they are not added up). Returns { items: [{key, value}], reserve, bindKey }.
export function reserveOf(src, reserves) {
    const items = [];
    const r = reserves || {};
    if (r.fixed?.on) items.push({ key: 'fixed', value: Math.max(0, Number(r.fixed.value) || 0) });
    if (r.pct?.on) items.push({ key: 'pct', value: (Number(src.capacity) || 0) * Math.max(0, Number(r.pct.value) || 0) / 100 });
    if (r.hours?.on) items.push({ key: 'hours', value: (Number(src.use) || 0) * Math.max(0, Number(r.hours.value) || 0) });
    if (r.queue?.on) items.push({ key: 'queue', value: Math.max(0, Number(src.queue) || 0) });
    if (r.safe?.on) items.push({ key: 'safe', value: Math.max(0, Number(src.safe) || 0) });
    let reserve = 0, bindKey = null;
    for (const it of items) if (it.value > reserve) { reserve = it.value; bindKey = it.key; }
    return { items, reserve: Math.min(reserve, Math.max(0, Number(src.stock) || 0)), bindKey };
}

export function roundShips(ratio, rounding) {
    if (!(ratio > 0)) return 0;
    if (rounding === 'up') return Math.ceil(ratio - 1e-9);
    if (rounding === 'down') return Math.floor(ratio + 1e-9);
    return Math.round(ratio);
}

// One plan. mode: 'ships' (p.ships), 'quick' (p.quickPct: 25|50|75|'last', p.lastShips), 'all', 'fill' (fill the target), 'keep' (p.keep stays in the source).
// extras: other goods sent in the same transport, [{ key, amount, src }] (src as above, for that resource). In ships/quick/all the ship count is the
// fleet and the main resource fills what the extras leave; in fill/keep the extras are added to what is wanted. Returns `goods` = everything
// carried, `mainGoods` and `extraGoods` { key: amount } (an extra is cut to what its town can spare after its own reserve).
export function planShipment({ mode, p = {}, rounding = 'nearest', shipCap = 500, freeShips = 0, src, dst, reserves, extras = [] }) {
    const cap = shipCap > 0 ? shipCap : 500;
    const res = reserveOf(src, reserves);
    const stock = Math.max(0, Number(src.stock) || 0);
    const avail = Math.max(0, stock - res.reserve);
    const extraGoods = {};
    let extraTotal = 0;
    for (const e of extras) {
        const r = reserveOf(e.src, reserves);
        const can = Math.max(0, (Number(e.src.stock) || 0) - r.reserve);
        const v = Math.max(0, Math.min(Math.floor(Number(e.amount) || 0), Math.floor(can)));
        if (v > 0) { extraGoods[e.key] = v; extraTotal += v; }
    }
    const free = Math.max(0, Math.floor(freeShips) || 0);
    const maxByGoods = Math.floor((avail + extraTotal) / cap);
    const maxShips = Math.max(0, Math.min(free, maxByGoods));
    const space = Math.max(0, (Number(dst.capacity) || 0) - (Number(dst.stock) || 0));
    let want = 0;
    if (mode === 'ships') want = Math.max(0, Math.floor(Number(p.ships) || 0)) * cap;
    else if (mode === 'quick') want = p.quickPct === 'last' ? Math.max(0, Number(p.lastShips) || 0) * cap : maxShips * cap * (Number(p.quickPct) || 0) / 100;
    else if (mode === 'all') want = maxShips * cap;
    else if (mode === 'fill') want = space;
    else if (mode === 'keep') want = Math.max(0, stock - Math.max(0, Number(p.keep) || 0));
    // ships/fill/keep: the extras are added on top of what is wanted; quick/all: the ship count is the fleet and the extras ride inside it.
    // In ships mode the main goods stay at the chosen ships' worth and any room left over is reported (room), so the extras never eat into it.
    const additive = mode === 'ships' || mode === 'fill' || mode === 'keep';
    const wantTotal = additive ? want + extraTotal : want;
    const ratio = wantTotal / cap;
    let n = mode === 'ships' ? (extraTotal > 0 ? Math.ceil(ratio - 1e-9) : Math.floor(ratio + 1e-9)) : roundShips(ratio, rounding);
    n = Math.max(n, Math.ceil(extraTotal / cap - 1e-9));
    let cappedBy = null;
    if (n > maxShips) { cappedBy = free < maxByGoods ? 'free ships' : 'reserve / stock'; n = maxShips; }
    n = Math.max(0, n);
    const mainGoods = Math.max(0, Math.min(Math.floor(avail), n * cap - extraTotal, mode === 'ships' ? want : Infinity));
    const carried = mainGoods + extraTotal;
    return {
        ...res, avail, maxByGoods, maxShips, space, want, wantTotal, ratio, n, cappedBy,
        goods: carried, mainGoods, extraGoods, extraTotal, room: Math.max(0, n * cap - carried), fits: extraTotal <= n * cap,
        srcAfter: stock - mainGoods, dstAfter: (Number(dst.stock) || 0) + mainGoods,
        wasted: Math.max(0, mainGoods - space), leftover: n * cap - wantTotal
    };
}

// Wine rule: true when sending would leave the source with less than `hours` of its own use (use per hour > 0 only).
export function leavesTooLittle(srcAfter, usePerHour, hours = 1) {
    return usePerHour > 0 && srcAfter / usePerHour < hours;
}

// ---- the dialog's own model: ships and goods are separate numbers, helpers only fill them in ----
// Ships needed for a cargo: merchant ships for what the freighters (kept as chosen) do not carry. rounding: nearest|up|down.
export function fitShips({ total, freighters = 0, shipCap = 500, freighterCap = 50000, rounding = 'nearest' }) {
    return roundShips(Math.max(0, total - freighters * freighterCap) / (shipCap > 0 ? shipCap : 500), rounding);
}

// Freighters first: as many free freighters as the goods fill, merchant ships for the rest. Returns { S, F }.
export function planFleet({ total, freeShips = 0, freeFreighters = 0, shipCap = 500, freighterCap = 50000, rounding = 'nearest', onlyFull = false }) {
    const t = Math.max(0, total);
    const F = freighterCap > 0 ? Math.min(freeFreighters, Math.floor(t / freighterCap + 1e-9)) : 0;
    // onlyFull: freighters alone (at least one when any is free); a remainder stays in the town
    if (onlyFull && freeFreighters > 0 && t > 0) return { S: 0, F: Math.max(1, F) };
    let S = roundShips(Math.max(0, t - F * freighterCap) / (shipCap > 0 ? shipCap : 500), rounding);
    let f = F;
    if (S > freeShips && f < freeFreighters) { f++; S = roundShips(Math.max(0, t - f * freighterCap) / shipCap, rounding); }
    return { S: Math.min(S, freeShips), F: f };
}

// What an order really carries. cargo: { key: typed amount }, facts: { key: { src, dst } } (src/dst as in planShipment).
// Every amount is cut to what its town can spare after the reserve. Returns { items: [{ key, typed, amount, can, space, dstAfter, wasted }], total, capacity, room, over, tooManyShips }.
export function checkCargo({ cargo, facts, reserves, ships = 0, freighters = 0, shipCap = 500, freighterCap = 50000, freeShips = 0, freeFreighters = 0 }) {
    const items = [];
    let total = 0;
    for (const [key, typedRaw] of Object.entries(cargo || {})) {
        const f = facts[key]; if (!f) continue;
        const typed = Math.max(0, Math.floor(Number(typedRaw) || 0));
        const can = Math.max(0, Math.floor((Number(f.src.stock) || 0) - reserveOf(f.src, reserves).reserve));
        const amount = Math.min(typed, can);
        const space = Math.max(0, (Number(f.dst.capacity) || 0) - (Number(f.dst.stock) || 0));
        items.push({ key, typed, amount, can, space, dstAfter: (Number(f.dst.stock) || 0) + amount, wasted: Math.max(0, amount - space) });
        total += amount;
    }
    const capacity = ships * shipCap + freighters * freighterCap;
    return { items, total, capacity, room: Math.max(0, capacity - total), over: Math.max(0, total - capacity), tooManyShips: ships > freeShips || freighters > freeFreighters };
}

// Loading at the Trading Port: seconds = goods / loadingSpeed (goods per second, from the route's transportConfig; see game-mechanics.md, assumed unit).
export function loadingSeconds(total, speed) {
    return speed > 0 && total > 0 ? Math.ceil(total / speed - 1e-6) : 0;
}

// After the ships were lowered: the main good drops to what the fleet carries beside the other goods. Never raised, never below 0.
export function trimMainToFleet({ main, others = 0, capacity }) {
    return Math.max(0, Math.min(main, capacity - others));
}
