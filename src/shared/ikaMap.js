// ikaMap.js: reading the public ika-map.com service (api.ika-map.com). Pure helpers, no DOM and no game globals.
// Used only when the player presses "Fetch from ika-map" in the Intelligence Center: nothing here runs by itself.
// Endpoints (found in the site's own scripts, no key needed, CORS allows the game origin):
//   /v1/players/<name>/info?server=<n>&world=<n>            -> data { nicknames, alliances, states, playerID, cities[] }
//   /v1/players/growth-multiple?server&world&name=..&scoreType=donations -> data [{ playerName, playerID, playerScore:[{p, d:{t,d,m,y}}] }]
// Built-in copy of ika-map's own server and world tables (from its site script). Replaced by the cached copy TNT reads from ika-map itself.
export const DEFAULT_LISTS = {
    servers: { cz: 11, en: 2, us: 42, pl: 31, gr: 16, fr: 15, hu: 18, ae: 41, tr: 40, es: 37, bg: 8 },
    worlds: { cz: [53, 54, 55, 56, 57, 58], en: [68, 69, 70, 71, 72, 73, 74, 75, 301, 302, 303, 304, 305, 401, 402], us: [62, 63], pl: [], gr: [68, 70], fr: [], hu: [], ae: [68], tr: [73, 74, 75, 76], bg: [31, 32], es: [72] }
};
export const API = 'https://api.ika-map.com/v1';
export const LISTS_URL = 'https://www.ika-map.com/globalFunctions.js';

// The site script holds `export const serverWorlds = {'CZ': [53, ...], ...}` and `export const server = {'CZ': 11, ...}`; ika-map has no list endpoint.
// Returns { servers, worlds } (lower-case codes) or null when the text does not look like it.
export function parseSiteLists(text) {
    const grab = (name) => { const m = new RegExp('export\\s+const\\s+' + name + '\\s*=\\s*\\{([^}]*)\\}').exec(String(text || '')); return m ? m[1] : null; };
    const sv = grab('server'), ww = grab('serverWorlds');
    if (sv == null || ww == null) return null;
    const servers = {}, worlds = {};
    for (const m of sv.matchAll(/['"]?([A-Za-z]+)['"]?\s*:\s*(\d+)/g)) servers[m[1].toLowerCase()] = Number(m[2]);
    for (const m of ww.matchAll(/['"]?([A-Za-z]+)['"]?\s*:\s*\[([^\]]*)\]/g)) worlds[m[1].toLowerCase()] = (m[2].match(/\d+/g) || []).map(Number);
    return Object.keys(servers).length ? { servers, worlds } : null;
}

// s62-us.ikariam.gameforge.com -> { server: 42, world: 62 }. Otherwise { why }: 'host' (not a game host), 'server' (country code unknown to ika-map),
// 'world' (known server, but ika-map does not follow that world). `lists` is the cached copy or DEFAULT_LISTS.
export function lookupHost(host, lists) {
    const L = lists || DEFAULT_LISTS;
    const m = /^s(\d+)-([a-z]+)\.ikariam\./i.exec(String(host || ''));
    if (!m) return { why: 'host' };
    const code = m[2].toLowerCase(), world = Number(m[1]), server = L.servers[code];
    if (!server) return { why: 'server', code, world };
    if (!(L.worlds[code] || []).includes(world)) return { why: 'world', code, world };
    return { server, world };
}
export const serverFromHost = (host, lists) => { const r = lookupHost(host, lists); return r.why ? null : r; };
export const infoUrl = (name, ctx) => `${API}/players/${encodeURIComponent(name)}/info?server=${ctx.server}&world=${ctx.world}`;
export const donateUrl = (name, ctx) => `${API}/players/growth-multiple?server=${ctx.server}&world=${ctx.world}&name=${encodeURIComponent(name)}&scoreType=donations`;

// up to 5 names per call (repeat name=): one call for the donation history, one for the towns
export const MULTI_MAX = 5;
const names = (list) => list.map(n => `&name=${encodeURIComponent(n)}`).join('');
// scoreType: donations (default), score, army_score_main, resources, trade, trader_score_secondary, pillaging, offense, defense (others answer "Invalid score type", checked 2026-12-21)
export const growthMultiUrl = (list, ctx, type = 'donations') => `${API}/players/growth-multiple?server=${ctx.server}&world=${ctx.world}${names(list)}&scoreType=${type}`;
export const citiesMultiUrl = (list, ctx) => `${API}/players/cities-multiple?server=${ctx.server}&world=${ctx.world}${names(list)}`;

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);

// info reply -> { towns:[{name, coords, level, wood, lux, good, islandId}], alliances:[], nicknames:[] } or null
export function parseInfo(json) {
    const d = json && json.ok !== false ? json.data : null;
    if (!d || !Array.isArray(d.cities)) return null;
    return {
        towns: d.cities.map(c => ({ name: String(c.cityName || ''), coords: String(c.coords || ''), level: num(c.level), wood: num(c.resourceLevel), lux: num(c.tradegoodLevel), good: num(c.tradegood), islandId: num(c.islandID) })),
        alliances: (Array.isArray(d.alliances) ? d.alliances : []).map(String),
        nicknames: (Array.isArray(d.nicknames) ? d.nicknames : []).map(String)
    };
}

// {t:'08:33', d:'15', m:'11', y:'2026'} -> ms (read as UTC: only differences between points are used)
export const pointTime = (p) => { const [h, mi] = String(p.d?.t || '0:0').split(':'); return Date.UTC(Number(p.d?.y), Number(p.d?.m) - 1, Number(p.d?.d), Number(h) || 0, Number(mi) || 0); };

// growth reply -> [{ t, p }] oldest first, for the first player in the reply
export function parseGrowth(json) {
    const row = json && json.ok !== false && Array.isArray(json.data) ? json.data[0] : null;
    if (!row || !Array.isArray(row.playerScore)) return null;
    return row.playerScore.map(s => ({ t: pointTime(s), p: num(s.p) })).filter(s => s.p != null && Number.isFinite(s.t)).sort((a, b) => a.t - b.t);
}

// points -> { last, d7, d30, flatDays }: score now, gain over the last 7 / 30 days (null when the history is shorter) and days since the score last rose
export function trend(points) {
    if (!points || !points.length) return null;
    const DAY = 864e5, last = points[points.length - 1];
    const at = (days) => { const t0 = last.t - days * DAY; const old = points.filter(s => s.t <= t0 + DAY / 2); return old.length && points[0].t <= t0 + DAY / 2 ? old[old.length - 1] : null; };
    const gain = (days) => { const o = at(days); return o ? last.p - o.p : null; };
    let flatFrom = last.t;
    for (let i = points.length - 1; i > 0; i--) { if (points[i].p === points[i - 1].p) flatFrom = points[i - 1].t; else break; }
    return { last: last.p, d7: gain(7), d30: gain(30), flatDays: Math.round((last.t - flatFrom) / DAY), days: Math.round((last.t - points[0].t) / DAY) };
}

// World map: one reply holds every island of the world ({ "x:y": { c, d: [{ pN player, cN town, pID, l level, s state, a alliance tag }] } }, about 2 MB).
export const worldUrl = (ctx) => `https://api.ika-map.com/v2/world/coords/?server=${ctx.server}&world=${ctx.world}`;
// -> { occupied: [x*100+y, ...], islands: { x*100+y: [[player, town, level, alliance, state], ...] }, towns: [{ pn, x, y, cn, l, a }] } where towns are only those of the given lowercase player names (a Set)
export function parseWorld(json, names) {
    const data = json && json.ok !== false ? json.data : null;
    if (!data || typeof data !== 'object') return null;
    const occupied = [], towns = [], islands = {};
    for (const [k, isl] of Object.entries(data)) {
        const m = /^(\d+):(\d+)$/.exec(k);
        if (!m || !isl || !Array.isArray(isl.d) || !isl.d.length) continue;
        const x = Number(m[1]), y = Number(m[2]);
        occupied.push(x * 100 + y);
        // every town of the island (kept in memory only by the caller, it is big): player, town, level, alliance, state
        islands[x * 100 + y] = isl.d.map(t => [String(t.pN || ''), String(t.cN || ''), num(t.l), String(t.a || ''), String(t.s || '')]);
        const seen = new Set();
        for (const t of isl.d) {
            const pn = String(t.pN || '').toLowerCase();
            const id = `${pn}|${t.cN}|${t.l}`;
            if (!names.has(pn) || seen.has(id)) continue;
            seen.add(id);
            towns.push({ pn, x, y, cn: String(t.cN || ''), l: num(t.l), a: String(t.a || '') });
        }
    }
    return { occupied, towns, islands };
}

// growth-multiple reply -> { lowerName: [{t,p}] }
export function parseGrowthMulti(json) {
    const out = {};
    for (const row of (json && json.ok !== false && Array.isArray(json.data) ? json.data : [])) {
        if (!row || !Array.isArray(row.playerScore)) continue;
        out[String(row.playerName || '').toLowerCase()] = row.playerScore.map(s => ({ t: pointTime(s), p: num(s.p) })).filter(s => s.p != null && Number.isFinite(s.t)).sort((a, b) => a.t - b.t);
    }
    return out;
}
// cities-multiple reply -> { lowerName: [town] } (same town shape as parseInfo)
export function parseCitiesMulti(json) {
    const out = {};
    for (const row of (json && json.ok !== false && Array.isArray(json.data) ? json.data : [])) {
        if (!row || !Array.isArray(row.cities)) continue;
        out[String(row.playerName || '').toLowerCase()] = row.cities.map(c => ({ name: String(c.cityName || ''), coords: String(c.coords || ''), level: num(c.level), wood: num(c.resourceLevel), lux: num(c.tradegoodLevel), good: num(c.tradegood), islandId: num(c.islandID) }));
    }
    return out;
}
