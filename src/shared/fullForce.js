// fullForce.js: the "Big Full Army" and "Big Full Navy" (Ronny, 2026-12-30): a fixed set of units that fills the battlefield, and how many of
// those sets a town holds. Pure functions, no game access.

// Units of one Big Full Army by unit code: the TNT defaults, a player can set their own. The first six fill every slot of the 25+ land grid (Ronny's
// Defend town preview of 2026-12-30); Cooks and Doctors stand outside the grid, their numbers are Ronny's choice (2026-12-30).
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

// Units of one Big Full Navy: fills the sea grid of a Town Hall 36 town (Ronny's Station fleets previews of 2026-12-30: front 7 slots of
// 5 Steam Rams, long range 7 of 12 Ballista Ships, flanks 6 of 6 Ram Ships, first strike 5 of 5 Diving Boats, 2 x 3 Balloon Carriers,
// 2 x 15 Paddle Speedboats). Which ship is best per row is worked out from the help pages' figures; 3 Tenders is a proposal.
export const BIG_FULL_NAVY = {
    s216: 35,    // Steam Ram
    s213: 84,    // Ballista Ship
    s210: 36,    // Ram Ship
    s212: 25,    // Diving Boat
    s219: 6,     // Balloon Carrier
    s218: 30,    // Paddle Speedboat
    s220: 3      // Tender
};
// per kind of table: the defaults, the setting with the player's own numbers, the name in texts
export const FULL_FORCES = {
    army: { defaults: BIG_FULL_ARMY, setting: 'fullArmy', name: 'Big Full Army' },
    fleet: { defaults: BIG_FULL_NAVY, setting: 'fullNavy', name: 'Big Full Navy' }
};

// The set the player uses: the defaults with their own numbers on top (gear mode of the Army table; 0 = the unit is not part of it).
export function fullSet(own, defaults = BIG_FULL_ARMY) {
    const set = {};
    for (const [c, n] of Object.entries({ ...defaults, ...(own || {}) })) if (Math.floor(Number(n)) > 0) set[c] = Math.floor(Number(n));
    return set;
}

// counts: { code: n at home }. Returns one box per complete set, then one for the rest if it holds any unit of the set:
// [{ full, units: { code: n in this box }, missing: { code: n }, ratio: share of the set's units that are there (0..1) }]
export function forceBoxes(counts, set = BIG_FULL_ARMY) {
    const codes = Object.keys(set).filter(c => set[c] > 0);
    if (!codes.length) return [];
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
