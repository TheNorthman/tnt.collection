// townGood.js: which luxury good a town stands next to, also for towns of other players (pure, storage is passed in).
// An own town knows its own good; any other town is placed by the island it stands on (island id or coordinates), and an island's
// good is stored once seen (storage.island["x:y"].tradegoodType, .islandId). null when nothing known (island never seen).
const GOODS = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };
const good = (t) => (GOODS[Number(t)] ? Number(t) : null);
export const goodFile = (t) => GOODS[Number(t)] || null;

export function goodOfCoords(storage, x, y) {
    const i = (storage?.island || {})[`${Number(x)}:${Number(y)}`];
    return good(i && i.tradegoodType);
}
export function goodOfIslandId(storage, islandId) {
    if (islandId == null) return null;
    const i = Object.values(storage?.island || {}).find(v => v && String(v.islandId) === String(islandId));
    return good(i && i.tradegoodType);
}
// side: { id, name, islandId } as stored for movements ({ from, to, other })
export function goodOfTown(storage, side) {
    if (!side) return null;
    const own = side.id != null ? (storage?.city || {})[side.id] : null;
    if (own && good(own.producedTradegood)) return good(own.producedTradegood);
    return goodOfIslandId(storage, side.islandId);
}
// a town of a Trade Fleet row has only id and name: its island is known from the General's list when that town was in a troop movement
export function goodOfTownId(storage, side) {
    const g = goodOfTown(storage, side);
    if (g || !side || side.id == null) return g;
    for (const e of (storage?.troopMoves?.events || [])) for (const x of [e.from, e.to]) if (x && x.id === side.id) { const v = goodOfTown(storage, x); if (v) return v; }
    return null;
}
// name -> good for every town TNT knows by name; a name that two towns share with different goods is left out (cannot tell which is meant)
export function knownTownGoods(storage, listed = []) {
    const map = new Map(), bad = new Set();
    const put = (name, g) => {
        const k = String(name || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!k || !g) return;
        if (map.has(k) && map.get(k) !== g) bad.add(k); else map.set(k, g);
    };
    for (const c of listed) put(c.name, good(c.tradegood));
    for (const c of Object.values(storage?.city || {})) if (c) put(c.cityName || c.name, good(c.producedTradegood));
    for (const e of (storage?.troopMoves?.events || [])) { put(e.from?.name, goodOfTown(storage, e.from)); put(e.to?.name, goodOfTown(storage, e.to)); }
    for (const r of Object.values(storage?.playerTracker?.players || {})) for (const t of Object.values(r?.towns || {})) put(t.name, t.x != null ? goodOfCoords(storage, t.x, t.y) : goodOfIslandId(storage, t.islandId));
    bad.forEach(k => map.delete(k));
    return map;
}
