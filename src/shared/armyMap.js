// armyMap.js: where our soldiers and war ships stand, island by island (pure). One "stack" = what stands in one town:
// (abroad: every home town's together) { townId, name, own, kind: 'army'|'fleet', units: { s303: 5 }, total } under the island key "x:y".
const xy = (s) => { const m = /(\d+)\s*:\s*(\d+)/.exec(String(s || '')); return m ? `${+m[1]}:${+m[2]}` : null; };
const sum = (units) => Object.values(units).reduce((a, n) => a + n, 0);

// own: stored own towns { id: { cityName, cityIslandCoords, army, fleet } }; abroad: abroadTowns(); codeOf(css) -> unit code
export function forcesByIsland({ own = {}, abroad = [], codeOf = (c) => c } = {}) {
    const out = {};
    const add = (key, stack) => { if (key && stack.total > 0) (out[key] ||= []).push(stack); };
    for (const [id, c] of Object.entries(own)) {
        for (const kind of ['army', 'fleet']) {
            const units = Object.fromEntries(Object.entries(c?.[kind] || {}).filter(([, n]) => n > 0));
            add(xy(c?.cityIslandCoords), { townId: Number(id), name: c?.cityName || c?.name || `town ${id}`, own: true, kind, units, total: sum(units) });
        }
    }
    for (const t of abroad) {
        for (const kind of ['army', 'fleet']) {
            const units = {};
            for (const r of (t.rows || []).filter(x => x.kind === kind)) for (const u of r.units) { const code = codeOf(u.css) || u.css; units[code] = (units[code] || 0) + u.n; }
            add(t.x != null ? `${t.x}:${t.y}` : null, { townId: t.id, name: t.name, own: false, kind, units, total: sum(units) });
        }
    }
    return out;
}

// Where a box of `size` covers the least of what is already there: the first candidate { x, y } with no overlap, else the one with
// the smallest. obstacles = [{ left, top, right, bottom }] in the same coordinates.
export function freeSpot(size, candidates, obstacles) {
    const covered = (c) => obstacles.reduce((a, o) => a + Math.max(0, Math.min(c.x + size.w, o.right) - Math.max(c.x, o.left)) * Math.max(0, Math.min(c.y + size.h, o.bottom) - Math.max(c.y, o.top)), 0);
    let best = candidates[0], least = Infinity;
    for (const c of candidates) { const n = covered(c); if (n < least) { best = c; least = n; } if (!n) break; }
    return best;
}

// Which islands the players marked "enemy" have towns on: "x:y" -> [{ name, towns: [{ name, level }] }]. A player's towns are the ones TNT saw
// itself plus the ones in the online data (rec.ikaMap.towns), which also covers islands not visited; TNT's own reading wins for a town.
export function enemiesByIsland(records = []) {
    const out = {};
    for (const rec of records) {
        if (rec?.state !== 'enemy' || rec.self) continue;
        const towns = new Map();
        const put = (key, town, level) => { if (key) towns.set(`${key}|${String(town).toLowerCase()}`, { key, town: { name: String(town), level: level || null } }); };
        for (const t of rec.ikaMap?.towns || []) put(xy(t.coords), t.name, t.level);
        for (const t of Object.values(rec.towns || {})) put(t.x != null ? `${t.x}:${t.y}` : null, t.name, t.level);
        for (const { key, town } of towns.values()) {
            const list = (out[key] ||= []);
            let row = list.find(r => r.name === rec.name);
            if (!row) list.push(row = { name: rec.name, towns: [] });
            row.towns.push(town);
        }
    }
    return out;
}
