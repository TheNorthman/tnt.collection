// troopLedger.js: keeps the Army and Navy tables right when own troops arrive (deploy, defend, coming home).
// The per-town counts only change when the "Troops in the town" view of that town is read, so a move that has arrived is booked here:
// the target gets the units, the origin loses them (unless that town was read after the move left / arrived). Pure functions, no globals.
import { unitCodeOf } from '../ikariam/troopView.js';

// { army: {s303: n}, fleet: {...} } carried by one General's event (only units TNT knows by code)
export function transferOf(ev) {
    const out = { army: {}, fleet: {} };
    (ev.units || []).forEach(u => { const c = unitCodeOf(u.css); if (c) out.army[c] = (out.army[c] || 0) + u.n; });
    (ev.ships || []).forEach(s => { const c = unitCodeOf(s.css); if (c) out.fleet[c] = (out.fleet[c] || 0) + s.n; });
    return out;
}

const sum = (o) => Object.values(o).reduce((a, n) => a + n, 0);

// Adds sign * transfer to a stored city record (army / fleet per code, militaryUnits, navy). Unknown counts (null) stay unknown.
export function applyTransfer(city, tr, sign) {
    if (!city) return false;
    let hit = false;
    for (const [kind, total] of [['army', 'militaryUnits'], ['fleet', 'navy']]) {
        const delta = sum(tr[kind]);
        if (!delta || !city[kind] || typeof city[kind] !== 'object') continue;
        const next = { ...city[kind] };
        for (const [code, n] of Object.entries(tr[kind])) next[code] = Math.max(0, (next[code] || 0) + sign * n);
        city[kind] = next;
        if (Number.isFinite(city[total])) city[total] = Math.max(0, city[total] + sign * delta);
        hit = true;
    }
    return hit;
}

// when the counts a move would change were last read from the game (troops view, or the Barracks / Shipyard for that kind)
const readAt = (city, tr) => Math.max(city.militaryAt || 0, ...['army', 'fleet'].filter(k => Object.keys(tr[k] || {}).length).map(k => city.ownedAt?.[k] || 0));

// the origin of a move: already without the units when read after it left, or when TNT's own send took them off (city.sentAt)
const leftBy = (city, tr) => Math.max(readAt(city, tr), city.sentAt || 0);

// Books every arrived own move once. store = storage.troopMoves ({events:[{id, arriveAt, firstSeen, from, to, own, hostile, units, ships}]});
// ledger = { done: {eventId: at}, entries: [{at, cityId, sign, tr}] }. Returns true when a table must be redrawn.
export function settleArrivals(store, ledger, cities, now = Date.now()) {
    if (!store || !Array.isArray(store.events)) return false;
    ledger.done ||= {}; ledger.entries ||= [];
    let changed = false;
    for (const ev of store.events) {
        if (!ev.own || ev.hostile || ev.loading || !ev.id || ledger.done[ev.id] || !Number.isFinite(ev.arriveAt) || ev.arriveAt > now) continue;
        ledger.done[ev.id] = now;
        const tr = transferOf(ev);
        if (!sum(tr.army) && !sum(tr.fleet)) continue;
        const to = cities[ev.to?.id], from = cities[ev.from?.id];
        // the target counts only if its troops were read before the arrival, the origin only if they were read before the move left
        if (to && to.army !== undefined && readAt(to, tr) <= ev.arriveAt && applyTransfer(to, tr, +1)) { ledger.entries.push({ at: now, cityId: String(ev.to.id), sign: 1, tr, id: ev.id }); changed = true; }
        if (from && !ev.returning && !ledger.dep?.[ev.id] && String(ev.from?.id) !== String(ev.to?.id) && leftBy(from, tr) <= (ev.firstSeen || now) && applyTransfer(from, tr, -1)) { ledger.entries.push({ at: now, cityId: String(ev.from.id), sign: -1, tr }); changed = true; }
    }
    ledger.entries = ledger.entries.filter(e => now - e.at < 6 * 3600 * 1000).slice(-60);
    Object.keys(ledger.done).forEach(k => { if (now - ledger.done[k] > 24 * 3600 * 1000) delete ledger.done[k]; });
    return changed;
}

// An arrival booked too early is taken back: the game's newer list still shows that move on its way (its first
// time was the end of loading, not the arrival). A town read since the booking already has the game's own count and stays.
export function unbookEarly(store, ledger, cities, now = Date.now()) {
    const coming = new Set((store?.events || []).filter(e => e.id && (e.loading || e.arriveAt > now + 5000)).map(e => e.id));
    // the game can list the same move under a new id once it is under way: same units, same town, first listed right after the booking
    const again = (b) => (store?.events || []).some(e => e.own && !e.hostile && e.id !== b.id && e.arriveAt > now + 5000 && String((e.returning ? e.from : e.to)?.id) === b.cityId
        && e.firstSeen >= b.at && e.firstSeen - b.at < 120000 && JSON.stringify(transferOf(e)) === JSON.stringify(b.tr));
    let changed = false;
    ledger.entries = (ledger.entries || []).filter(b => {
        if (b.sign !== 1 || !b.id || !(coming.has(b.id) || again(b))) return true;
        delete ledger.done?.[b.id];
        const city = cities[b.cityId];
        if (city && readAt(city, b.tr) <= b.at && applyTransfer(city, b.tr, -1)) changed = true;
        return false;
    });
    return changed;
}

// Books the origin side of own moves when they are first seen on the General's list (the units have left): the Army table
// then drops at once, also for a send made with the game's own dialog. The target still gets them at arrival (settleArrivals).
export function bookDepartures(events, ledger, cities, now = Date.now()) {
    ledger.dep ||= {}; ledger.entries ||= [];
    let changed = false;
    for (const ev of events || []) {
        if (!ev.own || ev.hostile || ev.returning || !ev.id || ledger.dep[ev.id] || ledger.done?.[ev.id]) continue;
        ledger.dep[ev.id] = now;
        const tr = transferOf(ev);
        if (!sum(tr.army) && !sum(tr.fleet)) continue;
        const from = cities[ev.from?.id];
        // only when the origin's troops were read before the move was first seen (a later read already lacks the units)
        if (from && String(ev.from?.id) !== String(ev.to?.id) && leftBy(from, tr) <= (ev.firstSeen || now) && applyTransfer(from, tr, -1)) { ledger.entries.push({ at: now, cityId: String(ev.from.id), sign: -1, tr }); changed = true; }
    }
    Object.keys(ledger.dep).forEach(k => { if (now - ledger.dep[k] > 24 * 3600 * 1000) delete ledger.dep[k]; });
    return changed;
}

// Garrison read of a town (army/fleet/units/ships from the game) that is older than some booked moves: add those moves again.
export function reapply(garrison, cityId, observedAt, ledger) {
    const out = { army: { ...(garrison.army || {}) }, fleet: { ...(garrison.fleet || {}) }, units: garrison.units, ships: garrison.ships };
    for (const e of ledger?.entries || []) {
        if (String(e.cityId) !== String(cityId) || e.at <= (observedAt || 0)) continue;
        const c = { army: out.army, fleet: out.fleet, militaryUnits: out.units, navy: out.ships };
        applyTransfer(c, e.tr, e.sign);
        out.army = c.army; out.fleet = c.fleet; out.units = c.militaryUnits; out.ships = c.navy;
    }
    return out;
}

// Two sources book the same finished batch (the training queue, settleTraining, and the Town News, bookNews): city.productionAt = { army, fleet }
// remembers up to when finished production is already in the counts, so the second source skips it (Ronny, 2026-12-26: 90 Gyrocopters counted as 180).
export function markProduced(city, tr, upTo) {
    const p = (city.productionAt = { ...(city.productionAt || {}) });
    for (const k of ['army', 'fleet']) if (Object.keys(tr?.[k] || {}).length) p[k] = Math.max(p[k] || 0, upTo);
}

// The Town News says these units are done: take them out of the town's training batches, the earliest first, so the "+x" goes away even when
// TNT's own estimate of the batch is still running (Ronny, 2026-12-30: "+5" stayed beside the 5 finished ships, and would have been counted twice).
// Not touched: a queue read after the event (it no longer lists the batch), batches begun after it, and batches that ended long before it.
// rec = storage.training[town][kind]. Returns { code: n } that settleTraining had already added to the counts.
export function consumeBatches(rec, units, at) {
    const counted = {};
    if (!rec || !Array.isArray(rec.batches) || (rec.seenAt || 0) >= at + 60000) return counted;
    const left = { ...units };
    for (const b of [...rec.batches].sort((a, z) => a.endAt - z.endAt)) {
        if (b.startAt >= at - 30000 || b.endAt < at - 3600000) continue;
        const rest = { ...b.units };
        for (const [c, n] of Object.entries(rest)) {
            const k = Math.min(n, left[c] || 0);
            if (!k) continue;
            left[c] -= k; rest[c] = n - k;
            if (b.endAt <= (rec.settledAt || 0)) counted[c] = (counted[c] || 0) + k;
            if (!rest[c]) delete rest[c];
        }
        b.units = rest;
    }
    rec.batches = rec.batches.filter(b => Object.keys(b.units || {}).length);
    return counted;
}

// Books finished unit production from the Mayor's Town News once: the town gets the units when its troops were read before they were done.
// items = parseUnitProduction(html); offsetMs = server time zone offset. ledger.news = { key: at }, ledger.cut = { key: at } (batches taken out).
export function bookNews(items, ledger, cities, offsetMs, now = Date.now(), log = null, training = {}) {
    ledger.news ||= {}; ledger.cut ||= {}; ledger.entries ||= [];
    let changed = false;
    for (const it of items) {
        const key = `${it.cityId}|${it.date}|${JSON.stringify(it.army)}|${JSON.stringify(it.fleet)}`;
        const at = Date.UTC(it.y, it.mo - 1, it.d, it.h, it.mi) - offsetMs, city = cities[it.cityId], counted = { army: {}, fleet: {} };
        if (!ledger.cut[key] && at <= now + 120000) {   // once per row, also for rows handled before batches were taken out
            ledger.cut[key] = now;
            for (const k of ['army', 'fleet']) {
                const rec = training?.[it.cityId]?.[k], before = JSON.stringify(rec?.batches);
                counted[k] = consumeBatches(rec, it[k] || {}, at);
                if (JSON.stringify(rec?.batches) !== before) changed = true;
            }
        }
        if (ledger.news[key]) { log?.push({ city: it.cityId, date: it.date, why: 'already handled before' }); continue; }
        ledger.news[key] = now;
        const covered = Math.max(city?.productionAt?.army && Object.keys(it.army || {}).length ? city.productionAt.army : 0, city?.productionAt?.fleet && Object.keys(it.fleet || {}).length ? city.productionAt.fleet : 0);   // the Barracks/Shipyard queue already booked it (settleTraining)
        if (city && covered >= at) { log?.push({ city: it.cityId, date: it.date, why: 'already booked from the training queue' }); continue; }
        if (!city || at > now + 120000 || readAt(city, it) >= at) { log?.push({ city: it.cityId, date: it.date, why: !city ? 'town unknown' : at > now + 120000 ? 'event in the future (zone offset?)' : `troops read after it (read ${Math.round((readAt(city, it) - at) / 60000)} min after)` }); continue; }   // never read, or read after the production was done
        const less = (k) => Object.fromEntries(Object.entries(it[k] || {}).map(([c, n]) => [c, n - (counted[k][c] || 0)]).filter(([, n]) => n > 0));
        const tr = { army: less('army'), fleet: less('fleet') };
        if (!Object.keys(tr.army).length && !Object.keys(tr.fleet).length) { markProduced(city, it, at + 60000); log?.push({ city: it.cityId, date: it.date, why: 'already booked from the training queue' }); continue; }
        if (applyTransfer(city, tr, +1)) { ledger.entries.push({ at, cityId: String(it.cityId), sign: 1, tr }); changed = true; markProduced(city, tr, at + 60000); log?.push({ city: it.cityId, date: it.date, why: 'booked' }); }
        else log?.push({ city: it.cityId, date: it.date, why: 'not booked: town has no stored count for that unit kind' });
    }
    for (const m of [ledger.news, ledger.cut]) Object.keys(m).forEach(k => { if (now - m[k] > 3 * 24 * 3600 * 1000) delete m[k]; });
    return changed;
}
