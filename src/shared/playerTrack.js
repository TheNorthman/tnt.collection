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
    const mine = island.cities.filter(c => (rec.ownerId != null ? c.ownerId != null && String(c.ownerId) === String(rec.ownerId) : same(c.ownerName, rec.name)));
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
        rec.towns[c.id] = { ...old, ...cur };   // keeps what other views stored on the town (buildings and bseen from the city view)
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
    // a row is the player's by id; by name only while the record has no avatar id yet
    const ids = [rec.ownerId, rec.avatarId].filter(v => v != null && v !== '').map(String);
    const isMe = (p) => (p.avatarId && ids.length ? ids.includes(String(p.avatarId)) || (rec.avatarId == null && same(p.name, rec.name)) : same(p.name, rec.name));
    const rows = mine.players.filter(p => isMe(p) && Number.isFinite(p.donated));
    if (!rows.length) return 0;
    const row = rows[0];
    if (row.avatarId) rec.avatarId = row.avatarId;
    // workers: a player's further towns are rows without a name under his first row, so they are added to the player above
    let isWho = false, totalWorkers = 0, workers = 0;
    for (const p of mine.players) {
        if (String(p.name || '').trim() || p.avatarId) isWho = isMe(p);
        const w = Number.isFinite(p.workers) ? p.workers : 0;
        totalWorkers += w;
        if (isWho) workers += w;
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
// A player is away when the island view marks his towns as vacation or inactive (the town `state` string the game sends; the exact
// words are matched loosely because the markup is not recorded). Returns null, or { kind: 'vacation'|'inactive', towns, of, since, seen }.
// since = when TNT saw the first of those towns change to that state (null if it was already so at the first look), seen = newest sighting.
export function awayKind(state) { const s = String(state || '').toLowerCase(); return /vac/.test(s) ? 'vacation' : /inact/.test(s) ? 'inactive' : null; }
// The status belongs to the whole account (Ronny): one town of his in that state means all towns are. The newest sighting decides, so a
// town on an island we have not opened since he came back does not keep him "away".
export function awayStatus(rec) {
    const towns = Object.values((rec && rec.towns) || {});
    if (!towns.length) return null;
    const seen = Math.max(...towns.map(t => t.seen || 0));
    const fresh = towns.filter(t => (t.seen || 0) === seen);
    const kinds = fresh.map(t => awayKind(t.state)).filter(Boolean);
    if (!kinds.length) return null;
    const kind = kinds.includes('vacation') ? 'vacation' : 'inactive';
    const ev = (rec.log || []).filter(e => e.type === 'town-state').sort((x, y) => x.t - y.t);
    const lastNormal = ev.filter(e => !awayKind(e.to)).pop();
    const run = ev.filter(e => awayKind(e.to) && (!lastNormal || e.t > lastNormal.t));
    return { kind, towns: towns.length, of: towns.length, since: run.length ? run[0].t : null, seen };
}
export function townList(rec) { return Object.entries(rec.towns).map(([id, t]) => ({ id: Number(id), ...t })).sort((a, b) => (b.level || 0) - (a.level || 0)); }

// The inside of a foreign town as the city view shows it (an occupied port, a blockade, a town of an ally...): building names and levels.
// view: { city: { id, name, ownerName, ... }, buildings: [{ type, name, level, underConstruction }] }; only the player's own record is changed.
export function observeCityView(rec, view, now = Date.now()) {
    if (!rec || !view || !view.city || !Array.isArray(view.buildings) || !view.buildings.length || !(view.city.ownerId != null && idOf(rec) ? String(view.city.ownerId) === idOf(rec) : same(view.city.ownerName, rec.name))) return 0;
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

// Same as islandPlayers but with the player id: [{ id, name, kind }] (kind 'owner' = island town list, 'avatar' = mine table profile link; id null when
// only a name is known). Used to follow everybody on our islands. One entry per player: the town list wins over the mine table.
export function islandPlayerRefs(island, ownCityIds = []) {
    const own = new Set(ownCityIds.map(Number)), out = [], seenId = new Set(), seenName = new Set();
    const add = (id, n, kind) => {
        const name = String(n || '').trim(); if (!name) return;
        const hasId = id != null && id !== '' && id !== 0 && id !== '0';
        if ((hasId && seenId.has(String(id))) || seenName.has(lower(name))) return;
        if (hasId) seenId.add(String(id)); seenName.add(lower(name));
        out.push({ id: hasId ? String(id) : null, name, kind });
    };
    for (const c of island?.cities || []) if (!own.has(Number(c.id))) add(c.ownerId, c.ownerName, 'owner');
    for (const p of island?.mine?.players || []) if (!p.own) add(p.avatarId, p.name, 'avatar');
    return out;
}

// Players who occupy a town shown on this island (island town `occupier`, see normalize.occupierOf): [{ id, name, kind, town, townId, owner }].
// Own towns are left out (ownCityIds); the occupier of a town of ours is an enemy and is wanted too, so only the occupier being us is the caller's concern.
export function occupierRefs(island) {
    const out = [];
    for (const c of island?.cities || []) {
        for (const [how, o] of [['occupation', c && c.occupier], ['blockade', c && c.blocker]]) {
            if (!o || (!o.name && !o.id)) continue;
            const hasId = o.id != null && o.id !== '' && o.id !== 0 && o.id !== '0';
            out.push({ id: hasId ? String(o.id) : null, name: String(o.name || '').trim(), kind: 'occupier', how, town: c.name || '', townId: c.id, owner: c.ownerName || '', ownerId: c.ownerId ?? null, allyTag: o.allyTag || '' });
        }
    }
    return out;
}

// Remember on the occupier's record which towns he holds: rec.occupies[townId] = { town, owner, ownerId, islandId, islandName, seen }.
// Towns of this island that he no longer holds are dropped. Returns the number of changes.
export function observeOccupation(rec, island, now = Date.now()) {
    if (!rec || !island) return 0;
    const map = (rec.occupies ||= {}), mine = new Set();
    let n = 0;
    for (const ref of occupierRefs(island)) {
        const same = ref.id && idOf(rec) ? ref.id === idOf(rec) : lower(ref.name) === lower(rec.name);
        if (!same) continue;
        const k = (ref.how === 'blockade' ? 'b' : '') + ref.townId;
        mine.add(k);
        const old = map[k];
        if (!old || old.owner !== ref.owner) n++;
        map[k] = { how: ref.how, town: ref.town, owner: ref.owner, ownerId: ref.ownerId, islandId: island.id, islandName: island.name, x: island.x, y: island.y, since: old ? old.since : now, seen: now };
    }
    for (const [tid, t] of Object.entries(map)) if (t.islandId === island.id && !mine.has(tid)) { delete map[tid]; n++; }
    if (!Object.keys(map).length) delete rec.occupies;
    return n;
}

// Owner of a town by its name: the island on screen first (its towns carry owner id and name), then the towns stored on the followed records.
// Returns { id, name } or null (several players with that town name -> null, a guess would mislead).
export function townOwnerByName(records, island, townName) {
    const t = lower(townName); if (!t) return null;
    const found = new Map();
    for (const c of island?.cities || []) if (lower(c.name) === t && c.ownerName) found.set(c.ownerId != null ? 'i' + c.ownerId : 'n' + lower(c.ownerName), { id: c.ownerId != null ? String(c.ownerId) : null, name: c.ownerName });
    if (!found.size) for (const r of Object.values(records || {})) if (Object.values(r.towns || {}).some(x => lower(x.name) === t)) found.set(idOf(r) ? 'i' + idOf(r) : 'n' + lower(r.name), { id: idOf(r), name: r.name });
    return found.size === 1 ? [...found.values()][0] : null;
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

// ---- Players are identified by id ----------------------------------------------------------------------------------------------------------
// The game identifies a player by id (island towns: ownerId, mine table profile link: avatarId); the name is only a label and can change.
// Records live under recKey(rec) = 'id:<id>', or 'name:<lowercase name>' only until an id has been seen (rekey() then moves them).
// When the same id shows up under another name the record is renamed (old name kept in rec.aliases, event 'rename').
const lower = (n) => String(n ?? '').trim().toLowerCase();
export const idOf = (rec) => { const v = rec && (rec.ownerId ?? rec.avatarId); return v == null || v === '' || v === 0 || v === '0' ? null : String(v); };
export const recKey = (rec) => { const id = idOf(rec); return id ? 'id:' + id : 'name:' + lower(rec && rec.name); };
const hasName = (rec, n) => lower(rec.name) === n || (rec.aliases || []).some(a => lower(a) === n);

// The record of a player: by id first, else by a name he has or had (a label only; used where the game gives no id, e.g. battle reports).
export function findRecord(players, { id = null, name = null } = {}) {
    if (id != null && id !== '') {
        const sid = String(id);
        if (players['id:' + sid]) return players['id:' + sid];
        const r = Object.values(players).find(x => String(x.ownerId ?? '') === sid || String(x.avatarId ?? '') === sid);
        if (r) return r;
    }
    const n = lower(name);
    if (!n) return null;
    return players['name:' + n] || Object.values(players).find(r => hasName(r, n)) || null;
}

const mergeLists = (a = [], b = [], max = 1e9) => { const m = new Map(); [...a, ...b].forEach(e => { if (!m.has(e.t)) m.set(e.t, e); }); return [...m.values()].sort((x, y) => x.t - y.t).slice(-max); };
export function mergeRecords(target, source) {
    target.since = Math.min(target.since ?? Infinity, source.since ?? Infinity);
    for (const [id, t] of Object.entries(source.towns || {})) {
        const have = target.towns[id];
        if (!have) { target.towns[id] = t; continue; }
        // the newer island sighting wins; the inside of the town comes from whichever city view is newer
        const town = (t.seen || 0) > (have.seen || 0) ? { ...have, ...t } : { ...t, ...have };
        const inside = (t.bseen || 0) > (have.bseen || 0) ? t : have;
        if (inside.buildings) { town.buildings = inside.buildings; town.bseen = inside.bseen; }
        target.towns[id] = town;
    }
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
    if (source.mapHidden) target.mapHidden = true;
    if (!source.auto) target.auto = false;
    if (!target.state && source.state) target.state = source.state;
    if (!target.ikaMap && source.ikaMap) target.ikaMap = source.ikaMap;
    target.aliases = [...new Set([...(target.aliases || []), ...(source.aliases || []), source.name])].filter(n => n && n !== target.name);
    return target;
}

// Put every record under its key (a record that learned an id moves from 'name:..' to 'id:..') and merge records that turn out to be one
// player (same id, or a name-only record carrying the name or an old name of an id record). Returns [{ from, to, merged }] for every merge.
// players is changed in place.
export function rekey(players, now = Date.now()) {
    const groups = new Map();
    for (const r of Object.values(players)) { const k = recKey(r); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
    for (const [k, g] of [...groups]) {
        if (!k.startsWith('name:')) continue;
        const nm = k.slice(5), host = [...groups].find(([k2, g2]) => k2.startsWith('id:') && g2.some(r => hasName(r, nm)));
        if (host) { host[1].push(...g); groups.delete(k); }
    }
    const out = {}, done = [];
    for (const [, g] of groups) {
        const list = [...g].sort((a, b) => (a.since || 0) - (b.since || 0)), target = list[0], oldName = target.name;
        if (list.length > 1) {
            const withId = list.filter(idOf), pick = [...(withId.length ? withId : list)].sort((a, b) => (b.since || 0) - (a.since || 0))[0];
            for (const r of list.slice(1)) mergeRecords(target, r);
            target.name = pick.name;
            if (lower(oldName) !== lower(pick.name)) { target.log.push({ t: now, type: 'rename', from: oldName, to: pick.name }); target.aliases = [...new Set([...(target.aliases || []), oldName])]; }
            target.aliases = (target.aliases || []).filter(n => lower(n) !== lower(target.name));
            done.push({ from: oldName, to: target.name, merged: list.length - 1 });
        }
        out[recKey(target)] = target;
    }
    for (const k of Object.keys(players)) delete players[k];
    Object.assign(players, out);
    return done;
}

// pairs: [[id, name, 'owner'|'avatar']] as seen now (island town owner, mine table profile link). A known id with a new name renames the record;
// a name-only record with that name learns the id. Returns [{ from, to, merged }] for every record that was renamed or merged.
export function reconcileRenames(players, pairs, now = Date.now()) {
    const done = [];
    for (const [id, name, kind] of pairs || []) {
        const nk = lower(name);
        if (!id || !nk) continue;
        const field = kind === 'avatar' ? 'avatarId' : 'ownerId', sid = String(id);
        let rec = findRecord(players, { id });
        if (rec && rec[field] == null) rec[field] = id;
        if (!rec) { rec = players['name:' + nk]; if (rec) rec[field] = id; }
        if (!rec) continue;
        const dup = players['name:' + nk];
        if (dup && dup !== rec) { mergeRecords(rec, dup); delete players['name:' + nk]; done.push({ from: dup.name, to: rec.name, merged: 1 }); }
        if (lower(rec.name) !== nk) {
            const oldName = rec.name;
            rec.name = String(name).trim();
            rec.log.push({ t: now, type: 'rename', from: oldName, to: rec.name });
            rec.aliases = [...new Set([...(rec.aliases || []), oldName])].filter(n => lower(n) !== nk);
            done.push({ from: oldName, to: rec.name, merged: 0 });
        }
    }
    done.push(...rekey(players, now));
    return done;
}

// colours of the player state chips (Intelligence Center, town names on the world view)
export const STATE_STYLE = { '?': { c: '#8a7a5a', bg: '#EFE6CC', t: '?' }, friend: { c: '#1d7a1d', bg: '#DDF0D0', t: 'friend' }, neutral: { c: '#5d6670', bg: '#E4E7EA', t: 'neutral' }, enemy: { c: '#b52a2a', bg: '#F6D6D2', t: 'enemy' } };
