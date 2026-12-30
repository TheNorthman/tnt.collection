// buildPlan.js: which of the own towns should train the units of an army / navy (the right-click menu of the Big Full handles). Pure, no game access.
// Cost per unit = base cost (unitStats, help page) less the town's reducer building (1% per level, max 50%, e.g. Firework Test Area for sulphur).
// Time: the game's training time per unit is not recorded yet. "By time" only compares towns: a higher Barracks / Shipyard is taken to be
// faster (5% per level, assumed), a unit's work is taken to grow with its resource cost (assumed), and a running queue is waited out first.
import { reducerLevels } from './buildingCosts.js';
import { buildingLevel, unitStatus } from './unitAvailability.js';

export const BUILD_RESOURCES = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
const SPEED_PER_LEVEL = 1.05;
const WORK_PER_SECOND = 1;   // turns queued seconds into the same scale as cost work (rough, only for ordering)

export function unitCost(stats, city) {
    const red = reducerLevels(city?.buildings), out = {};
    for (const r of BUILD_RESOURCES) if (stats.cost?.[r]) out[r] = Math.ceil(stats.cost[r] * (1 - Math.min(50, red[r] || 0) / 100) - 1e-9);
    return out;
}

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

// wanted { code: n }, towns [{ id, city, queueSecs }], stats = TNT_UNIT_STATS, by = 'sulfur' | 'time'.
// -> { orders: [{ id, units: {code: n}, cost: {res: n}, citizens, queueSecs }], total: {…cost}, citizens, short: { code: { n, why } } }
export function planBuild({ wanted, towns, stats, by = 'sulfur', research = {}, owned = {} }) {
    const state = (towns || []).map(t => ({
        id: t.id, city: t.city, queueSecs: t.queueSecs || 0, work: (t.queueSecs || 0) * WORK_PER_SECOND,
        left: Object.fromEntries(BUILD_RESOURCES.map(r => [r, Number.isFinite(t.city?.[r]) ? t.city[r] : 0])),
        citizensLeft: Number.isFinite(parseInt(t.city?.citizens)) ? parseInt(t.city.citizens) : 0,
        units: {}, cost: {}, citizens: 0,
    }));
    const short = {};
    // the sulphur-hungry units first: they gain the most from the cheapest town while it still has resources
    const codes = Object.keys(wanted || {}).filter(c => wanted[c] > 0 && stats[c]).sort((a, b) => (stats[b].cost.sulfur || 0) - (stats[a].cost.sulfur || 0));
    for (const code of codes) {
        const s = stats[code], req = s.req;
        const eligible = state.filter(t => {
            const level = buildingLevel(t.city, req.building === 5 ? 'shipyard' : 'barracks');
            return level !== null && level >= req.level && unitStatus(req, t.city, research, (owned[code] || 0) > 0).ok !== false;
        });
        let n = wanted[code];
        if (!eligible.length) {
            short[code] = { n, why: req.research && research[req.research.id] === false && !owned[code] ? `needs research ${req.research.name}` : `needs ${req.buildingName} level ${req.level}` };
            continue;
        }
        const info = new Map(eligible.map(t => {
            const cost = unitCost(s, t.city), level = buildingLevel(t.city, req.building === 5 ? 'shipyard' : 'barracks');
            const work = BUILD_RESOURCES.reduce((a, r) => a + (s.cost[r] || 0), 0) / Math.pow(SPEED_PER_LEVEL, level);
            return [t, { cost, level, work }];
        }));
        const canPay = (t) => t.citizensLeft >= s.citizens && Object.entries(info.get(t).cost).every(([r, v]) => t.left[r] >= v);
        const cheapest = (a, b) => (info.get(a).cost.sulfur || 0) - (info.get(b).cost.sulfur || 0)
            || BUILD_RESOURCES.reduce((x, r) => x + (info.get(a).cost[r] || 0) - (info.get(b).cost[r] || 0), 0)
            || info.get(b).level - info.get(a).level || a.work - b.work;
        const soonest = (a, b) => (a.work + info.get(a).work) - (b.work + info.get(b).work) || cheapest(a, b);
        while (n > 0) {
            const t = eligible.filter(canPay).sort(by === 'time' ? soonest : cheapest)[0];
            if (!t) break;
            const { cost, work } = info.get(t);
            t.units[code] = (t.units[code] || 0) + 1;
            for (const [r, v] of Object.entries(cost)) { t.left[r] -= v; t.cost[r] = (t.cost[r] || 0) + v; }
            t.citizensLeft -= s.citizens; t.citizens += s.citizens; t.work += work;
            n--;
        }
        if (n > 0) short[code] = { n, why: 'not enough resources or free citizens' };
    }
    const orders = state.filter(t => Object.keys(t.units).length).map(({ id, units, cost, citizens, queueSecs }) => ({ id, units, cost, citizens, queueSecs }));
    const total = {};
    for (const o of orders) for (const [r, v] of Object.entries(o.cost)) total[r] = (total[r] || 0) + v;
    return { orders, total, citizens: orders.reduce((a, o) => a + o.citizens, 0), short };
}
