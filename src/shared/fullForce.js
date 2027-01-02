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

// counts: { code: n at home }. Returns one box per complete set, then one for the next, incomplete set if any of its units are left, then one
// ("extra") for the units that fit in neither: types outside the set and more of a type than those sets take (Ronny, 2026-12-31).
// [{ full, extra, units: { code: n in this box }, missing: { code: n }, ratio: share of the set's units that are there (0..1) }]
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
    const extra = {};
    for (const c of Object.keys(counts || {})) {
        const n = have(c) - (set[c] > 0 ? full * set[c] + (units[c] || 0) : 0);
        if (n > 0) extra[c] = n;
    }
    if (Object.keys(extra).length) boxes.push({ full: false, extra: true, units: extra, missing: {}, ratio: 0 });
    return boxes;
}

// Where the missing units of a box can come from. towns: [{ id, counts: { code: n at home } }].
// -> { need, each: [{ id, units, n }] (towns that have some, the most first), several: { bySrc: { id: units }, n } (filled town by town) }
export function fillFrom(missing, towns) {
    const need = Object.values(missing || {}).reduce((a, n) => a + n, 0);
    const take = (counts, want) => {
        const units = {};
        for (const [c, n] of Object.entries(want)) { const k = Math.min(n, Math.max(0, Math.floor(Number(counts?.[c]) || 0))); if (k) units[c] = k; }
        return units;
    };
    const sum = (u) => Object.values(u).reduce((a, n) => a + n, 0);
    const each = (towns || []).map(t => { const units = take(t.counts, missing || {}); return { id: t.id, units, n: sum(units), counts: t.counts }; })
        .filter(t => t.n > 0).sort((a, b) => b.n - a.n);
    const left = { ...(missing || {}) }, bySrc = {};
    let n = 0;
    for (const t of each) {
        const units = take(t.counts, left);
        if (!sum(units)) continue;
        bySrc[t.id] = units; n += sum(units);
        for (const [c, k] of Object.entries(units)) left[c] -= k;
    }
    return { need, each: each.map(({ id, units, n }) => ({ id, units, n })), several: { bySrc, n } };
}

// Green for a complete set, orange for one with units missing, red for the units that fit in none (Ronny, 2026-12-31).
export function boxColor(box) {
    return box.full ? '#3fae3f' : box.extra ? '#d9362b' : '#f08c00';
}

// the picture on a handle (a CSS background up to its colour), the same on the tables and the world view
export const HANDLE_PICTURE = { army: '/cdn/all/both/minimized/militaryAdvisor.png) no-repeat center/20px 20px', fleet: '/cdn/all/both/characters/fleet/60x60/ship_ram_faceright.png) no-repeat center/22px 22px' };
