// playerTrack.js: history of a tracked player, pure helpers (the DOM and bus part lives in modules/playerTracker).
// Only values the game already shows everybody are kept: the player's towns on the islands we see (name, level, state) and the
// donations in the island mine dialog. A snapshot is stored only when a value differs from the last one, so the log is a list of changes.
//   record: { name, ownerId, since, towns: { [cityId]: {name, level, state, islandId, islandName, x, y, seen} },
//             donations: { 'islandId:kind': {amount, workers, level, islandId, islandName, kind, seen} }, log: [event] }
//   event:  { t, type: 'town-new'|'town-lost'|'town-level'|'town-state'|'donation', ... , baseline?: true }
export const LOG_MAX = 300;

const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

export function newRecord(name, now = Date.now(), ownerId = null) {
    return { name: String(name), ownerId, since: now, towns: {}, donations: {}, log: [] };
}

function push(rec, ev) { rec.log.push(ev); if (rec.log.length > LOG_MAX) rec.log.splice(0, rec.log.length - LOG_MAX); }

// island: { id, name, x, y, cities: [{id, name, ownerId, ownerName, level, state}] } (normalizeIsland shape); sees the island's town list.
// Returns the number of events logged.
export function observeIsland(rec, island, now = Date.now()) {
    if (!rec || !island || !Array.isArray(island.cities)) return 0;
    const mine = island.cities.filter(c => (rec.ownerId != null && c.ownerId === rec.ownerId) || (rec.ownerId == null && same(c.ownerName, rec.name)));
    if (rec.ownerId == null && mine.length && mine[0].ownerId != null) rec.ownerId = mine[0].ownerId;
    const baseline = !Object.keys(rec.towns).length && !rec.log.length;
    // the alliance is the same on all of a player's towns: read it from the first one
    if (mine.length && (mine[0].ownerAllyTag !== undefined || mine[0].ownerAllyId !== undefined)) {
        const tag = mine[0].ownerAllyTag || '', id = mine[0].ownerAllyId ?? 0;
        if (rec.allyId !== undefined && (rec.allyTag || '') !== tag) { push(rec, { t: now, type: 'ally', from: rec.allyTag || '', to: tag }); }
        else if (rec.allyId === undefined && tag) push(rec, { t: now, type: 'ally', from: null, to: tag, baseline: true });
        rec.allyTag = tag; rec.allyId = id;
    }
    let n = 0;
    const b = (ev) => (baseline ? { ...ev, baseline: true } : ev);
    const seen = new Set();
    for (const c of mine) {
        seen.add(String(c.id));
        const old = rec.towns[c.id];
        const cur = { name: c.name, level: c.level, state: c.state || '', plague: !!c.plague, islandId: island.id, islandName: island.name || '', x: island.x ?? null, y: island.y ?? null, seen: now };
        if (!old) { push(rec, b({ t: now, type: 'town-new', cityId: c.id, town: c.name, level: c.level, islandId: island.id, islandName: cur.islandName })); n++; }
        else {
            if (old.level !== cur.level) { push(rec, { t: now, type: 'town-level', cityId: c.id, town: c.name, from: old.level, to: cur.level }); n++; }
            if (!!old.plague !== cur.plague) { push(rec, { t: now, type: 'town-plague', cityId: c.id, town: c.name, to: cur.plague }); n++; }
            if ((old.state || '') !== cur.state) { push(rec, { t: now, type: 'town-state', cityId: c.id, town: c.name, from: old.state || '', to: cur.state }); n++; }
        }
        rec.towns[c.id] = cur;
    }
    // a town we knew on this island that is not in the list any more was abandoned, conquered or the player moved
    for (const [id, t] of Object.entries(rec.towns)) {
        if (t.islandId === island.id && !seen.has(id) && !t.lost) {
            push(rec, { t: now, type: 'town-lost', cityId: Number(id), town: t.name, level: t.level, islandId: island.id });
            delete rec.towns[id]; n++;
        }
    }
    return n;
}

// mine: { kind: 'wood'|'tradegood', level, players: [{name, town, level, workers, donated}] } seen on island {id, name}
// A player's extra towns have no donation cell, so only a row with a number counts.
export function observeMine(rec, mine, island, now = Date.now()) {
    if (!rec || !mine || !Array.isArray(mine.players)) return 0;
    const rows = mine.players.filter(p => same(p.name, rec.name) && Number.isFinite(p.donated));
    if (!rows.length) return 0;
    const row = rows[0];
    if (row.avatarId) rec.avatarId = row.avatarId;
    // workers: a player's further towns are rows without a name under his first row, so they are added to the player above
    let who = null, totalWorkers = 0, workers = 0;
    for (const p of mine.players) {
        if (String(p.name || '').trim()) who = p.name;
        const w = Number.isFinite(p.workers) ? p.workers : 0;
        totalWorkers += w;
        if (who && same(who, rec.name)) workers += w;
    }
    const key = `${island?.id ?? 0}:${mine.kind}`;
    const old = rec.donations[key];
    const cur = { amount: row.donated, workers: workers || (row.workers ?? null), totalWorkers: totalWorkers || null, level: mine.level ?? null, islandId: island?.id ?? null, islandName: island?.name || '', x: island?.x ?? null, y: island?.y ?? null, good: island?.tradegoodType ?? null, kind: mine.kind, seen: now,
        // what the whole island put in, and what the viewing account itself donated: to compare (not logged as changes)
        total: mine.players.reduce((a, p) => a + (Number.isFinite(p.donated) ? p.donated : 0), 0), own: mine.players.filter(p => p.own).reduce((a, p) => a + (Number.isFinite(p.donated) ? p.donated : 0), 0) };
    let n = 0;
    if (!old || old.amount !== cur.amount) {
        push(rec, { t: now, type: 'donation', kind: mine.kind, islandId: cur.islandId, islandName: cur.islandName, from: old ? old.amount : null, to: cur.amount, ...(old ? {} : { baseline: true }) });
        n++;
    }
    rec.donations[key] = cur;
    return n;
}

// donation change per day: [{day: 'YYYY-MM-DD', delta}] over all mines, from the logged changes (the first sighting is a baseline, not a gift)
export function donationPerDay(rec) {
    const days = new Map();
    for (const e of rec.log) {
        if (e.type !== 'donation' || e.baseline || e.from == null) continue;
        const day = new Date(e.t).toISOString().slice(0, 10);
        days.set(day, (days.get(day) || 0) + (e.to - e.from));
    }
    return [...days].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([day, delta]) => ({ day, delta }));
}

// name of a mine: the Saw Mill, or the luxury good of the island (tradegood type 1 wine, 2 marble, 3 crystal, 4 sulphur)
export function mineName(d) { return d.kind === 'wood' ? 'Saw Mill' : ({ 1: 'Vineyard (wine)', 2: 'Quarry (marble)', 3: 'Crystal mine', 4: 'Sulphur pit' }[d.good] || 'Luxury mine'); }
export function donationList(rec) { return Object.values(rec.donations).sort((a, b) => (b.amount || 0) - (a.amount || 0)); }
export function totalDonated(rec) { return Object.values(rec.donations).reduce((a, d) => a + (d.amount || 0), 0); }
export function townList(rec) { return Object.entries(rec.towns).map(([id, t]) => ({ id: Number(id), ...t })).sort((a, b) => (b.level || 0) - (a.level || 0)); }

// The inside of a foreign town as the city view shows it (an occupied port, a blockade, a town of an ally...): building names and levels.
// view: { city: { id, name, ownerName, ... }, buildings: [{ type, name, level, underConstruction }] }; only the player's own record is changed.
export function observeCityView(rec, view, now = Date.now()) {
    if (!rec || !view || !view.city || !Array.isArray(view.buildings) || !view.buildings.length || !same(view.city.ownerName, rec.name)) return 0;
    const id = view.city.id;
    if (id == null) return 0;
    const t = (rec.towns[id] ||= { name: view.city.name || '', level: null, state: '', islandId: view.city.islandId ?? null, islandName: view.city.islandName || '', x: view.city.islandX ?? null, y: view.city.islandY ?? null, seen: now });
    const prev = t.buildings || null;
    const cur = {};
    for (const b of view.buildings) if (b.type && Number.isFinite(b.level)) cur[b.type] = { name: b.name || b.type, level: Math.max(cur[b.type]?.level || 0, b.level) };   // two of a kind (warehouses): the highest level
    let changed = 0;
    if (prev) for (const [type, c] of Object.entries(cur)) {
        const was = prev[type] ? prev[type].level : 0;
        if (c.level !== was) { push(rec, { t: now, type: 'building', city: id, town: t.name, name: c.name, from: prev[type] ? was : null, to: c.level }); changed++; }
    }
    t.buildings = cur; t.bseen = now;
    return changed + (prev ? 0 : 1);
}

// one readable line for a log event
export function describe(e) {
    const num = (v) => (v == null ? '?' : Number(v).toLocaleString('en-US'));
    switch (e.type) {
        case 'town-new': return `${e.baseline ? 'Known town' : 'New town'} ${e.town} (level ${e.level ?? '?'}) on ${e.islandName || 'island ' + e.islandId}`;
        case 'town-lost': return `Town ${e.town} (level ${e.level ?? '?'}) is gone from ${'island ' + e.islandId}`;
        case 'town-level': return `${e.town}: level ${e.from ?? '?'} to ${e.to ?? '?'}`;
        case 'town-state': return `${e.town}: status ${e.from || 'normal'} to ${e.to || 'normal'}`;
        case 'donation': return e.baseline || e.from == null ? `Donated ${num(e.to)} to the ${e.kind === 'wood' ? 'sawmill' : 'luxury mine'} (first seen)` : `Donated +${num(e.to - e.from)} to the ${e.kind === 'wood' ? 'sawmill' : 'luxury mine'} (total ${num(e.to)})`;
        case 'score': return e.baseline || e.from == null ? `Points ${num(e.to)} (first seen)` : `Points ${e.to >= e.from ? '+' : ''}${num(e.to - e.from)} (now ${num(e.to)})`;
        case 'building': return e.from == null ? `${e.town}: ${e.name} built (level ${e.to})` : `${e.town}: ${e.name} level ${e.from} to ${e.to}`;
        case 'ally': return e.from == null ? `Alliance ${e.to}` : `Alliance ${e.from || 'none'} to ${e.to || 'none'}`;
        case 'rename': return `Changed name from ${e.from} to ${e.to}`;
        case 'town-plague': return `${e.town}: plague ${e.to ? 'broke out' : 'is over'}`;
        default: return e.type;
    }
}

// Names of the other players seen on an island: from the mine dialog's player table (own rows skipped) and from the island's town list
// (towns that are not in ownCityIds). Used to follow everybody on the islands the viewer lives on.
export function islandPlayers(island, ownCityIds = []) {
    const own = new Set(ownCityIds.map(Number)), out = new Map();
    const add = (n) => { const name = String(n || '').trim(); if (name) out.set(name.toLowerCase(), name); };
    for (const c of island?.cities || []) if (!own.has(Number(c.id))) add(c.ownerName);
    for (const p of island?.mine?.players || []) if (!p.own) add(p.name);
    // the viewer's own players can show up with their own name in the mine table; the own flag already removed them
    return [...out.values()];
}

// The Info box figures of a town (points and the four score lists), read when a town of the player is selected on the island view.
// d: { score, builders, research, army, gold, allyName }. A snapshot is kept only when a figure changed.
export const SCORE_MAX = 120;
export function observeScores(rec, d, now = Date.now()) {
    if (!rec || !d || ![d.score, d.builders, d.research, d.army, d.gold].some(v => Number.isFinite(v))) return 0;
    const cur = { t: now, score: d.score ?? null, builders: d.builders ?? null, research: d.research ?? null, army: d.army ?? null, gold: d.gold ?? null };
    const list = (rec.scores ||= []);
    const last = list[list.length - 1];
    if (d.allyName != null) rec.allyName = d.allyName;
    if (last && ['score', 'builders', 'research', 'army', 'gold'].every(k => last[k] === cur[k])) { last.seen = now; return 0; }
    list.push(cur);
    if (list.length > SCORE_MAX) list.splice(0, list.length - SCORE_MAX);
    push(rec, { t: now, type: 'score', from: last ? last.score : null, to: cur.score, ...(last ? {} : { baseline: true }) });
    return 1;
}
export const SCORE_FIELDS = [['score', 'Points'], ['builders', 'Master builders'], ['research', 'Scientists'], ['army', 'Military'], ['gold', 'Gold stock']];

// Highscore positions and points per category (Total score, Master builders, ..., Donate), read from any highscore list or search result.
// d: { category, label, rows: [{pos, name, ally, points}] }. A snapshot is stored per category only when position or points changed.
export const HS_MAX = 200;
export function observeHighscore(rec, d, now = Date.now()) {
    if (!rec || !d || !Array.isArray(d.rows)) return 0;
    const row = d.rows.find(r => same(r.name, rec.name));
    if (!row) return 0;
    rec.highscore ||= {};
    rec.hsLabels ||= {};
    rec.hsLabels[d.category] = d.label;
    const list = (rec.highscore[d.category] ||= []);
    const last = list[list.length - 1];
    if (row.ally && row.ally !== rec.allyTag && rec.allyId === undefined) rec.allyTag = rec.allyTag || row.ally;
    if (last && last.pos === row.pos && last.points === row.points) { last.seen = now; return 0; }
    list.push({ t: now, pos: row.pos, points: row.points });
    if (list.length > HS_MAX) list.splice(0, list.length - HS_MAX);
    return 1;
}

// ---- A player who renamed himself ----------------------------------------------------------------------------------------------------------
// Records are keyed by name, but the game identifies a player by id (island towns: ownerId, mine table profile link: avatarId). When the same
// id shows up under another name the records are merged into the oldest one, which gets the new name (the old name is kept in rec.aliases).
const mergeLists = (a = [], b = [], max = 1e9) => { const m = new Map(); [...a, ...b].forEach(e => { const k = e.t; if (!m.has(k)) m.set(k, e); }); return [...m.values()].sort((x, y) => x.t - y.t).slice(-max); };
export function mergeRecords(target, source) {
    target.since = Math.min(target.since ?? Infinity, source.since ?? Infinity);
    for (const [id, t] of Object.entries(source.towns || {})) if (!target.towns[id] || (t.seen || 0) > (target.towns[id].seen || 0)) target.towns[id] = t;
    for (const [k, d] of Object.entries(source.donations || {})) if (!target.donations[k] || (d.seen || 0) > (target.donations[k].seen || 0)) target.donations[k] = d;
    target.log = mergeLists(target.log, source.log, LOG_MAX);
    if (source.scores || target.scores) target.scores = mergeLists(target.scores, source.scores, SCORE_MAX);
    if (source.highscore) {
        target.highscore ||= {}; target.hsLabels ||= {};
        for (const [c, list] of Object.entries(source.highscore)) target.highscore[c] = mergeLists(target.highscore[c], list, HS_MAX);
        Object.assign(target.hsLabels, { ...(source.hsLabels || {}), ...target.hsLabels });
    }
    for (const f of ['ownerId', 'avatarId', 'allyTag', 'allyId']) if (target[f] === undefined || target[f] === null) { if (source[f] !== undefined) target[f] = source[f]; }
    if (source.self) target.self = true;
    if (!source.auto) target.auto = false;
    if (!target.state && source.state) target.state = source.state;
    if (!target.ikaMap && source.ikaMap) target.ikaMap = source.ikaMap;
    target.aliases = [...new Set([...(target.aliases || []), ...(source.aliases || []), source.name])].filter(n => n && n !== target.name);
    return target;
}

// players: { key: record } (modified: renamed records move to their new key); pairs: [[id, name, 'owner'|'avatar']] as seen now.
// Returns [{ from, to }] for every record that was renamed or merged.
export function reconcileRenames(players, pairs, keyOf, now = Date.now()) {
    const done = [];
    for (const [id, name, kind] of pairs || []) {
        const nk = keyOf(name);
        if (!id || !nk) continue;
        const field = kind === 'avatar' ? 'avatarId' : 'ownerId';
        const group = new Set(Object.values(players).filter(r => r[field] != null && String(r[field]) === String(id)));
        const byName = players[nk];
        if (byName && group.size) group.add(byName);   // a record already holding the new name belongs to the same player
        if (!group.size || (group.size === 1 && [...group][0] === byName)) continue;
        const list = [...group].sort((a, b) => (a.since || 0) - (b.since || 0));
        const target = list[0], oldName = target.name;
        for (const r of list.slice(1)) { mergeRecords(target, r); delete players[keyOf(r.name)]; }
        for (const k of Object.keys(players)) if (players[k] === target) delete players[k];
        const wasRenamed = keyOf(oldName) !== nk;
        target.name = String(name).trim();
        target[field] = id;
        if (wasRenamed) { target.log.push({ t: now, type: 'rename', from: oldName, to: target.name }); target.aliases = [...new Set([...(target.aliases || []), oldName])]; }
        target.aliases = (target.aliases || []).filter(n => keyOf(n) !== nk);
        players[nk] = target;
        done.push({ from: oldName, to: target.name, merged: list.length - 1 });
    }
    return done;
}

// Records that already share a player id (a rename that was seen before the merge existed): the name of the newest record is the current one.
// Returns the pairs for reconcileRenames, [] when every id has one record.
export function sameIdPairs(players) {
    const out = [];
    for (const [field, kind] of [['ownerId', 'owner'], ['avatarId', 'avatar']]) {
        const groups = new Map();
        for (const r of Object.values(players)) if (r[field] != null && r[field] !== '') { const g = groups.get(String(r[field])) || []; g.push(r); groups.set(String(r[field]), g); }
        for (const [id, g] of groups) if (g.length > 1) out.push([id, g.sort((a, b) => (b.since || 0) - (a.since || 0))[0].name, kind]);
    }
    return out;
}
