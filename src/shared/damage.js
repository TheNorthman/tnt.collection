// damage.js: "max damage" of a garrison. One unit's max damage is the damage of its strongest weapon (the units' help page lists
// one or two weapons, e.g. Slinger: Dagger 40 / Sling 60). A group's max damage is the sum of count x that value.
// NOT modelled: accuracy, armor of the enemy, research and upgrades (the help page shows base values), which weapon actually fires.
import { TNT_UNIT_STATS } from '../ikariam/static/unitStats.js';

export const unitMaxDamage = (code) => {
    const s = TNT_UNIT_STATS[code];
    return s && s.weapons.length ? Math.max(...s.weapons.map(w => w[1])) : 0;
};

// counts: { s303: 4, ... } -> { total, rows: [{ code, n, each, sum }] } (only types with n > 0, biggest sum first)
export function groupMaxDamage(counts) {
    const rows = Object.entries(counts || {}).map(([code, n]) => ({ code, n: parseInt(n) || 0, each: unitMaxDamage(code) }))
        .filter(r => r.n > 0).map(r => ({ ...r, sum: r.n * r.each })).sort((a, b) => b.sum - a.sum);
    return { total: rows.reduce((a, r) => a + r.sum, 0), rows };
}

// Everything a garrison adds up to, from the help-page stats: { units, hp, damage, upkeep, citizens, load, cost: { wood, ... } }.
// upkeep is gold per hour (assumed), load = weight on transport ships (land units only), cost = what the units cost to build.
export function groupTotals(counts) {
    const t = { units: 0, hp: 0, damage: 0, upkeep: 0, citizens: 0, load: 0, cost: {} };
    for (const [code, raw] of Object.entries(counts || {})) {
        const n = parseInt(raw) || 0, s = TNT_UNIT_STATS[code];
        if (!n || !s) continue;
        t.units += n; t.hp += n * s.hp; t.damage += n * unitMaxDamage(code); t.upkeep += n * (s.upkeep || 0);
        t.citizens += n * (s.citizens || 0); t.load += n * (s.load || 0);
        for (const [res, v] of Object.entries(s.cost || {})) t.cost[res] = (t.cost[res] || 0) + n * v;
    }
    return t;
}
