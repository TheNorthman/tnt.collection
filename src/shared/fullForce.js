// fullForce.js: the "Big Full Army" (Ronny, 2026-12-30): a fixed set of units that fills the biggest land battlefield, and how many of
// those sets a town holds. Pure functions, no game access. The same functions will take a navy set later.

// Units of one Big Full Army by unit code. Change the numbers here. The first six fill every slot of the 25+ land grid (Ronny's
// Defend town preview of 2026-12-30); Cooks and Doctors stand outside the grid and their numbers are a proposal (not confirmed).
export const BIG_FULL_ARMY = {
    s308: 112,   // Steam Giant
    s304: 84,    // Sulphur Carabineer
    s302: 240,   // Swordsman
    s305: 30,    // Mortar
    s312: 60,    // Gyrocopter
    s309: 30,    // Balloon-Bombardier
    s310: 40,    // Cook
    s311: 5      // Doctor
};

// counts: { code: n at home }. Returns one box per complete set, then one for the rest if it holds any unit of the set:
// [{ full, units: { code: n in this box }, missing: { code: n }, ratio: share of the set's units that are there (0..1) }]
export function forceBoxes(counts, set = BIG_FULL_ARMY) {
    const codes = Object.keys(set);
    const have = (c) => Math.max(0, Math.floor(Number(counts?.[c]) || 0));
    const size = codes.reduce((a, c) => a + set[c], 0);
    const full = Math.min(...codes.map(c => Math.floor(have(c) / set[c])));
    const boxes = [];
    for (let i = 0; i < full; i++) boxes.push({ full: true, units: { ...set }, missing: {}, ratio: 1 });
    const units = {}, missing = {};
    let there = 0;
    for (const c of codes) {
        const n = Math.min(set[c], have(c) - full * set[c]);
        if (n > 0) { units[c] = n; there += n; }
        if (n < set[c]) missing[c] = set[c] - n;
    }
    if (there) boxes.push({ full: false, units, missing, ratio: there / size });
    return boxes;
}

// Green for a complete set, otherwise from yellow (nearly complete) to red (nearly everything missing).
export function boxColor(box) {
    return box.full ? '#3fae3f' : `hsl(${Math.round(55 * box.ratio)}, 90%, 50%)`;
}
