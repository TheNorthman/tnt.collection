import { parseGrid, packGrid, unpackGrid } from "./battleGrid.js";
// battles.js: stored battle records (pure). store = { battles: { key: record }, seen } kept in tnt.data.storage.battles.
// A record comes from the Combat reports list (date, rounds, town, owner) and/or a report page (attacker, defender, winners, outcome per round).
const norm = (s) => String(s ?? '').trim().toLowerCase();
export const battleKey = (b) => `${b.at ?? b.date}|${norm(b.town)}`;
const findByWhen = (store, r) => Object.values(store.battles).find(b => b.at === r.at && norm(b.town) === norm(r.town));
export function mergeList(store, rows, now = Date.now()) {
    let added = 0;
    for (const r of rows) {
        const k = battleKey(r), old = store.battles[k] || findByWhen(store, r);
        const id = r.id || '', k2 = id ? `id${id}` : k, old2 = store.battles[k2] || old;
        const rec = { ...(old2 || { key: k2, firstSeen: now }), key: k2, color: r.color || old2?.color || '', at: r.at, date: r.date, town: r.town || old?.town || '', x: r.x ?? old?.x ?? null, y: r.y ?? old?.y ?? null, rounds: r.rounds ?? old?.rounds ?? 0, owner: r.owner?.name ? r.owner : old?.owner, listType: r.type || old2?.listType || '', kind: old2?.kind || (/sea/i.test(r.type) ? 'sea' : /ground|land/i.test(r.type) ? 'land' : ''), id: id || old2?.id || '', listSeen: now };
        if (!old2) added++;
        if (old && old.key !== k2) delete store.battles[old.key];
        store.battles[k2] = rec;
    }
    return added;
}
export function mergeReport(store, rep, now = Date.now()) {
    const old = (rep.id && store.battles[`id${rep.id}`]) || findByWhen(store, rep) || store.battles[battleKey(rep)], k = old ? old.key : (rep.id ? `id${rep.id}` : battleKey(rep));
    store.battles[k] = { ...(old || { key: k, firstSeen: now }), key: k, at: rep.at, date: rep.date, town: rep.town || old?.town || '', id: rep.id || old?.id || '', kind: rep.kind || old?.kind || '', title: rep.title, missing: rep.missing, attacker: rep.attacker || old?.attacker || null, defender: rep.defender || old?.defender || null, winners: rep.winners || old?.winners || '', losers: rep.losers || old?.losers || '', result: rep.result?.length ? rep.result : (old?.result || []), rounds: rep.rounds || old?.rounds || 0, outcome: rep.outcome?.length ? rep.outcome : (old?.outcome || []), loot: rep.loot?.length ? rep.loot : (old?.loot || []), detailSeen: now };
    return !old;
}
// which side are we: the side whose town is one of our towns (names given), else the winners/losers name, else null
export function mySide(b, ownTowns = []) {
    const own = new Set(ownTowns.map(norm));
    if (b.attacker?.town && own.has(norm(b.attacker.town))) return 'attacker';
    if (b.defender?.town && own.has(norm(b.defender.town))) return 'defender';
    return null;
}
// 'won' | 'lost' | 'draw' | 'missing' | '?'
export function outcomeOf(b, ownTowns = []) {
    if (b.missing) return 'missing';
    const me = mySide(b, ownTowns), byColor = b.color === 'green' ? 'won' : b.color === 'red' ? 'lost' : '?';   // the list row is green when we won, red when we lost
    if (!b.winners && !b.losers) return byColor;
    if (!me) return byColor;
    const name = norm((me === 'attacker' ? b.attacker : b.defender)?.name);
    if (b.winners && norm(b.winners) === name) return 'won';
    if (b.losers && norm(b.losers) === name) return 'lost';
    return byColor;
}
export const opponent = (b, ownTowns = []) => { const me = mySide(b, ownTowns); const o = me === 'attacker' ? b.defender : me === 'defender' ? b.attacker : null; return o ? o.name : (b.owner?.name || ''); };
export const sorted = (store) => Object.values(store.battles).sort((a, b) => (b.at || 0) - (a.at || 0));
// name: one name or a list (the player's current name and the names he had before: reports only carry names, no ids)
export const withPlayer = (store, name, ownTowns = []) => { const names = new Set([].concat(name).map(norm).filter(Boolean)); return sorted(store).filter(b => names.has(norm(opponent(b, ownTowns))) || names.has(norm(b.attacker?.name)) || names.has(norm(b.defender?.name)) || names.has(norm(b.owner?.name))); };
export function tally(list, ownTowns = []) { const t = { won: 0, lost: 0, draw: 0, missing: 0, '?': 0 }; for (const b of list) t[outcomeOf(b, ownTowns)]++; return t; }

export function mergeDetail(store, d) {
    if (d.grid && d.grid.v === 1) d = { ...d, grid: packGrid(d.grid, (store.layouts ||= {})) };
    const b = store.battles[`id${d.id}`] || Object.values(store.battles).find(x => x.id === d.id);
    if (!b) return false;
    b.detail = { ...(b.detail || {}), [d.round]: { at: d.at, units: d.units, lost: d.lost, morale: d.morale, ...(d.def ? { def: d.def } : (b.detail?.[d.round]?.def ? { def: b.detail[d.round].def } : {})), ...(d.grid ? { grid: d.grid } : (b.detail?.[d.round]?.grid ? { grid: b.detail[d.round].grid } : {})) } };
    b.rounds = Math.max(b.rounds || 0, d.rounds || 0);
    return true;
}
// Battles older than `days` (by the date of the battle) are removed, except those marked to keep (b.keep); 0 or less keeps everything. Returns how many were removed.
export function prune(store, days, now = Date.now()) {
    if (!(days > 0)) return 0;
    let n = 0;
    for (const [k, b] of Object.entries(store.battles)) if (!b.keep && b.at && now - b.at > days * 86400000) { delete store.battles[k]; n++; }
    if (n) cleanup(store);   // layouts no battle uses any more go too
    return n;
}
// records without a town are junk of an older build (a detail page read as a report or as a list row)
export function cleanup(store) {
    let n = 0;
    for (const [k, b] of Object.entries(store.battles)) {
        if (!b.town) { delete store.battles[k]; n++; continue; }
        // older builds kept the grid as HTML or as a full structure: keep the small packed form (layout stored once)
        for (const d of Object.values(b.detail || {})) {
            if (!d.grid || d.grid.v === 4) continue;
            const g = typeof d.grid === 'string' ? parseGrid(d.grid) : unpackGrid(d.grid, store.layouts || {});
            if (g && g.v === 1) d.grid = packGrid(g, (store.layouts ||= {})); else delete d.grid;
            n++;
        }
    }
    // layouts no round points to any more (older packings)
    if (store.layouts) { const used = new Set(Object.values(store.battles).flatMap(b => Object.values(b.detail || {}).map(d => d.grid && d.grid.t))); for (const id of Object.keys(store.layouts)) if (!used.has(id)) { delete store.layouts[id]; n++; } }
    return n;
}
export const lootTotal = (b) => (b.loot || []).reduce((n, l) => n + (l.amount || 0), 0);
// what we pillaged from one town (by name, and by island when both say where it is): { wood: { total, times, last (date text) }, ... }
export function lootFrom(list, town, ownTowns = []) {
    const out = {};
    for (const b of list) {
        if (norm(b.town) !== norm(town.name) || (b.x != null && town.x != null && (Number(b.x) !== Number(town.x) || Number(b.y) !== Number(town.y))) || mySide(b, ownTowns) === 'defender') continue;
        for (const l of b.loot || []) {
            const r = (out[l.res] ||= { total: 0, times: 0, at: 0, last: '' });
            r.total += l.amount || 0; r.times++;
            if ((b.at || 0) >= r.at) { r.at = b.at || 0; r.last = b.date || ''; }
        }
    }
    return out;
}
// resource totals of the loot: gained when we attacked (or the side is unknown and we won), lost when we were the defender
export function lootSplit(list, ownTowns = []) {
    const out = { gained: {}, lost: {} };
    for (const b of list) {
        if (!(b.loot || []).length) continue;
        const side = mySide(b, ownTowns), to = side === 'defender' ? out.lost : out.gained;
        for (const l of b.loot) to[l.res || '?'] = (to[l.res || '?'] || 0) + l.amount;
    }
    return out;
}
