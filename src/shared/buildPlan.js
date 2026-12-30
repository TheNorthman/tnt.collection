// buildPlan.js: which of the own towns should train the units of an army / navy (the right-click menu of the Big Full handles). Pure, no game access.
// Cost, citizens and training time per unit are the ones each town's own Barracks / Shipyard shows (towns[].offer, ikariam/training.js).
import { buildingLevel } from './unitAvailability.js';

export const BUILD_RESOURCES = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
export const trainBuilding = (stats) => (stats.req.building === 5 ? 'shipyard' : 'barracks');

// Own towns the menu entry covers: 'town' = the handle's town, 'island' = own towns on its island, 'empire' = all own towns.
export function townsInScope(cities, cityId, scope) {
    const own = Object.entries(cities || {}).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id: String(id), city: c }));
    if (scope === 'empire') return own;
    const here = cities?.[cityId];
    if (scope === 'town' || !here) return own.filter(t => t.id === String(cityId));
    const same = (c) => (here.islandId && c.islandId ? String(here.islandId) === String(c.islandId)
        : !!here.cityIslandCoords && here.cityIslandCoords === c.cityIslandCoords);
    return own.filter(t => t.id === String(cityId) || same(t.city));
}

// wanted { code: n }, towns [{ id, city, queueSecs, offer: { code: { cost, citizens, secs } } | null }], by = 'sulfur' | 'time'.
// -> { orders: [{ id, units, cost, citizens, queueSecs, doneSecs }], total, citizens, short: { code: { n, why } } }
export function planBuild({ wanted, towns, stats, by = 'sulfur' }) {
    const state = (towns || []).map(t => ({
        ...t, queueSecs: t.queueSecs || 0, done: t.queueSecs || 0,
        left: Object.fromEntries(BUILD_RESOURCES.map(r => [r, Number.isFinite(t.city?.[r]) ? t.city[r] : 0])),
        citizensLeft: parseInt(t.city?.citizens) || 0,
        units: {}, cost: {}, citizens: 0,
    }));
    const short = {};
    // the sulfur-hungry units first: they gain the most from the cheapest town while it still has resources
    const codes = Object.keys(wanted || {}).filter(c => wanted[c] > 0 && stats[c]).sort((a, b) => (stats[b].cost.sulfur || 0) - (stats[a].cost.sulfur || 0));
    for (const code of codes) {
        const req = stats[code].req;
        const eligible = state.filter(t => t.offer?.[code]);
        let n = wanted[code];
        if (!eligible.length) {
            const high = state.some(t => (buildingLevel(t.city, trainBuilding(stats[code])) || 0) >= req.level);
            short[code] = { n, why: !high ? `needs ${req.buildingName} level ${req.level}` : `no ${req.buildingName} here offers it` };
            continue;
        }
        const of = (t) => t.offer[code];
        const canPay = (t) => t.citizensLeft >= of(t).citizens && Object.entries(of(t).cost).every(([r, v]) => t.left[r] >= v);
        const soonest = (a, b) => (a.done + (of(a).secs || 1)) - (b.done + (of(b).secs || 1));
        const cheapest = (a, b) => (of(a).cost.sulfur || 0) - (of(b).cost.sulfur || 0)
            || BUILD_RESOURCES.reduce((x, r) => x + (of(a).cost[r] || 0) - (of(b).cost[r] || 0), 0) || soonest(a, b);
        while (n > 0) {
            const t = eligible.filter(canPay).sort(by === 'time' ? soonest : cheapest)[0];
            if (!t) break;
            t.units[code] = (t.units[code] || 0) + 1;
            for (const [r, v] of Object.entries(of(t).cost)) { t.left[r] -= v; t.cost[r] = (t.cost[r] || 0) + v; }
            t.citizensLeft -= of(t).citizens; t.citizens += of(t).citizens; t.done += of(t).secs || 1;
            n--;
        }
        if (n > 0) short[code] = { n, why: 'not enough resources or free citizens' };
    }
    const orders = state.filter(t => Object.keys(t.units).length).map(({ id, units, cost, citizens, queueSecs, done }) => ({ id, units, cost, citizens, queueSecs, doneSecs: done }));
    const total = {};
    for (const o of orders) for (const [r, v] of Object.entries(o.cost)) total[r] = (total[r] || 0) + v;
    return { orders, total, citizens: orders.reduce((a, o) => a + o.citizens, 0), short };
}
