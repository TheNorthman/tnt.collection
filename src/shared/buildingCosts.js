// buildingCosts.js: pure helpers for upgrade costs (see docs/architecture/game-mechanics.md, "Building upgrade costs").
// The game shows the cost of the next level in each building view. Cost = base * (1 - worldDiscount - reducerLevel/100) per resource,
// where the reducer building of that resource (Carpenter for wood, ...) gives 1% per level (max 50%) and worldDiscount is the
// research discount, equal for all cities. A seen cost keeps the reducer levels it was seen with, so it can be re-scaled to
// another city, and the world discount is learned from pairs of costs for the same building and level with different reducers.
export const RESOURCES = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
export const REDUCER = { wood: 'carpentering', wine: 'vineyard', marble: 'architect', crystal: 'optician', sulfur: 'fireworker' };
const pct = (lvl) => Math.min(50, Math.max(0, Number(lvl) || 0)) / 100;

// buildings: array of { type, level } or the stored shape { type: [{ level }] }; returns { wood: level, ... }
export function reducerLevels(buildings) {
    const out = {};
    const list = Array.isArray(buildings) ? buildings : Object.entries(buildings || {}).flatMap(([type, l]) => (Array.isArray(l) ? l : []).map(b => ({ ...b, type })));
    for (const r of RESOURCES) out[r] = list.filter(b => b.type === REDUCER[r]).reduce((m, b) => Math.max(m, Number(b.level) || 0), 0);
    return out;
}

// The level a building's next NEW upgrade would be for: the one after the level it has, or two after while one is being built.
export const nextLevel = (b) => (Number(b.level) || 0) + 1 + (b.underConstruction ? 1 : 0);

// Drops entries for levels the building has reached. costs: { position: entry }, buildings: stored byType.
export function pruneCosts(costs, buildings) {
    const byPos = {};
    for (const [type, l] of Object.entries(buildings || {})) for (const b of (Array.isArray(l) ? l : [])) byPos[String(b.position)] = { ...b, type };
    const out = {};
    for (const [pos, e] of Object.entries(costs || {})) {
        const b = byPos[String(pos)];
        if (!b || b.type !== e.type) continue;                       // building gone or replaced
        if (nextLevel(b) - 1 >= e.level) continue;                   // the level it describes is reached
        out[pos] = e;
    }
    return out;
}

// World discount from every pair of costs (same building type, same level, same resource) seen with different reducer levels:
//   cA (1 - R - rB) = cB (1 - R - rA)  =>  R = (cA (1 - rB) - cB (1 - rA)) / (cA - cB). Median of all pairs, or null.
export function learnWorldDiscount(entries) {
    const found = [];
    for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
        const a = entries[i], b = entries[j];
        if (a.type !== b.type || a.level !== b.level) continue;
        for (const r of RESOURCES) {
            const rA = pct(a.reducers?.[r]), rB = pct(b.reducers?.[r]);
            if (rA === rB || a[r] === b[r] || !a[r] || !b[r]) continue;
            const R = (a[r] * (1 - rB) - b[r] * (1 - rA)) / (a[r] - b[r]);
            if (Number.isFinite(R) && R >= 0 && R < 0.6) found.push(R);
        }
    }
    if (!found.length) return null;
    found.sort((x, y) => x - y);
    return found[Math.floor(found.length / 2)];
}

// Cost for `target` { type, level, reducers } from the seen entries (each { type, level, reducers, wood.., time }).
// Returns { ...resources, time, approx } or null. approx is true when scaled from another reducer level.
export function costFor(target, entries, worldDiscount = null) {
    const same = entries.filter(e => e.type === target.type && e.level === target.level);
    if (!same.length) return null;
    const exact = same.find(e => RESOURCES.every(r => pct(e.reducers?.[r]) === pct(target.reducers?.[r])));
    const pickEntry = exact || same[0];
    const out = { time: pickEntry.time ?? null, approx: false };
    for (const r of RESOURCES) {
        const have = same.find(e => pct(e.reducers?.[r]) === pct(target.reducers?.[r]));
        if (have) { out[r] = have[r]; continue; }
        if (worldDiscount === null) { out[r] = null; out.approx = true; continue; }   // not known yet: the tooltip shows nothing for it
        const e = same[0], den = 1 - worldDiscount - pct(e.reducers?.[r]);
        out[r] = den > 0 ? Math.round(e[r] / den * (1 - worldDiscount - pct(target.reducers?.[r]))) : null;
        out.approx = true;
    }
    return out;
}
