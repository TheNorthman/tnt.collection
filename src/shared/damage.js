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
