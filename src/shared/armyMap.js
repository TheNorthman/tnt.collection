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
