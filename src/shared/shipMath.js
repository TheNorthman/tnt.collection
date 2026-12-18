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
export function planShipment({ mode, p = {}, rounding = 'nearest', shipCap = 500, freeShips = 0, src, dst, reserves }) {
    const cap = shipCap > 0 ? shipCap : 500;
    const res = reserveOf(src, reserves);
    const stock = Math.max(0, Number(src.stock) || 0);
    const avail = Math.max(0, stock - res.reserve);
    const maxByGoods = Math.floor(avail / cap);
    const maxShips = Math.max(0, Math.min(Math.floor(freeShips) || 0, maxByGoods));
    const space = Math.max(0, (Number(dst.capacity) || 0) - (Number(dst.stock) || 0));
    let want = 0;
    if (mode === 'ships') want = Math.max(0, Math.floor(Number(p.ships) || 0)) * cap;
    else if (mode === 'quick') want = p.quickPct === 'last' ? Math.max(0, Number(p.lastShips) || 0) * cap : maxShips * cap * (Number(p.quickPct) || 0) / 100;
    else if (mode === 'all') want = maxShips * cap;
    else if (mode === 'fill') want = space;
    else if (mode === 'keep') want = Math.max(0, stock - Math.max(0, Number(p.keep) || 0));
    const ratio = want / cap;
    let n = mode === 'ships' ? Math.floor(ratio + 1e-9) : roundShips(ratio, rounding);
    let cappedBy = null;
    if (n > maxShips) { cappedBy = (Math.floor(freeShips) || 0) < maxByGoods ? 'free ships' : 'reserve / stock'; n = maxShips; }
    n = Math.max(0, n);
    const goods = n * cap;
    return {
        ...res, avail, maxByGoods, maxShips, space, want, ratio, n, goods, cappedBy,
        srcAfter: stock - goods, dstAfter: (Number(dst.stock) || 0) + goods,
        wasted: Math.max(0, goods - space), leftover: goods - want
    };
}

// Wine rule: true when sending would leave the source with less than `hours` of its own use (use per hour > 0 only).
export function leavesTooLittle(srcAfter, usePerHour, hours = 1) {
    return usePerHour > 0 && srcAfter / usePerHour < hours;
}
