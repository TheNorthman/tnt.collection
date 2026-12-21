// battles.js: stored battle records (pure). store = { battles: { key: record }, seen } kept in tnt.data.storage.battles.
// A record comes from the Combat reports list (date, rounds, town, owner) and/or a report page (attacker, defender, winners, outcome per round).
const norm = (s) => String(s ?? '').trim().toLowerCase();
export const battleKey = (b) => `${b.at ?? b.date}|${norm(b.town)}`;
export function mergeList(store, rows, now = Date.now()) {
    let added = 0;
    for (const r of rows) {
        const k = battleKey(r), old = store.battles[k];
        const rec = { ...(old || { key: k, firstSeen: now }), key: k, at: r.at, date: r.date, town: r.town || old?.town || '', x: r.x ?? old?.x ?? null, y: r.y ?? old?.y ?? null, rounds: r.rounds ?? old?.rounds ?? 0, owner: r.owner?.name ? r.owner : old?.owner, listType: r.type || old?.listType || '', id: r.id || old?.id || '', listSeen: now };
        if (!old) added++;
        store.battles[k] = rec;
    }
    return added;
}
export function mergeReport(store, rep, now = Date.now()) {
    const k = battleKey(rep), old = store.battles[k];
    store.battles[k] = { ...(old || { key: k, firstSeen: now }), key: k, at: rep.at, date: rep.date, town: rep.town || old?.town || '', kind: rep.kind || old?.kind || '', title: rep.title, missing: rep.missing, attacker: rep.attacker || old?.attacker || null, defender: rep.defender || old?.defender || null, winners: rep.winners || old?.winners || '', losers: rep.losers || old?.losers || '', result: rep.result?.length ? rep.result : (old?.result || []), rounds: rep.rounds || old?.rounds || 0, outcome: rep.outcome?.length ? rep.outcome : (old?.outcome || []), detailSeen: now };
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
    const me = mySide(b, ownTowns);
    if (!b.winners && !b.losers) return '?';
    if (!me) return '?';
    const name = norm((me === 'attacker' ? b.attacker : b.defender)?.name);
    if (b.winners && norm(b.winners) === name) return 'won';
    if (b.losers && norm(b.losers) === name) return 'lost';
    return '?';
}
export const opponent = (b, ownTowns = []) => { const me = mySide(b, ownTowns); const o = me === 'attacker' ? b.defender : me === 'defender' ? b.attacker : null; return o ? o.name : (b.owner?.name || ''); };
export const sorted = (store) => Object.values(store.battles).sort((a, b) => (b.at || 0) - (a.at || 0));
export const withPlayer = (store, name, ownTowns = []) => sorted(store).filter(b => norm(opponent(b, ownTowns)) === norm(name) || norm(b.attacker?.name) === norm(name) || norm(b.defender?.name) === norm(name) || norm(b.owner?.name) === norm(name));
export const withIsland = (store, x, y) => sorted(store).filter(b => b.x === x && b.y === y);
export function tally(list, ownTowns = []) { const t = { won: 0, lost: 0, draw: 0, missing: 0, '?': 0 }; for (const b of list) t[outcomeOf(b, ownTowns)]++; return t; }
