// spyTarget.js: everything TNT knows about a town that holds our spies, found by the town id (pure helper, no game access).
// The Hideout and the spy mission window do not always name the owner. A foreign town that WE occupy is in the game's town list
// (relationship "occupiedCities", red in the dropdown) but its owner stays the foreign player (Ronny, 2026-12-26), so owner, name and
// coordinates come from other places: the header town list, the island on screen and the stored player records.
// Sources, first hit wins per field: the reading itself (m), the header town list, the island on screen, the player records.
// cities: [{ id, name, coords, relationship }], island: { cities: [{ id, name, ownerId, ownerName, ownerAllyTag }] } | null,
// records: [{ name, ownerId, self, allyTag, towns: { [cityId]: { name, x, y } } }]
const MINE = new Set(['ownCity']);
const xy = (s) => { const m = /(\d+)\s*:\s*(\d+)/.exec(String(s || '')); return m ? { x: +m[1], y: +m[2] } : null; };

export function resolveSpyTarget(m, { cities = [], island = null, records = [] } = {}) {
    const id = Number(m.targetId);
    const out = { town: m.town || '', x: m.x ?? null, y: m.y ?? null, owner: m.owner || '', ownerId: m.ownerId ?? null, ally: m.ally || '', mine: false, occupied: false, source: m.owner ? 'reading' : '' };
    const self = records.find(r => r && r.self);
    const c = (cities || []).find(k => k && Number(k.id) === id);
    if (c) {
        out.town = out.town || c.name || '';
        const p = xy(c.coords); if (out.x == null && p) { out.x = p.x; out.y = p.y; }
        out.occupied = c.relationship === 'occupiedCities';   // a foreign town occupied by us
        if (MINE.has(c.relationship) && self) {
            out.mine = true;
            if (!out.owner) { out.owner = self.name; out.ownerId = self.ownerId ?? null; out.ally = self.allyTag || out.ally; out.source = 'header'; }
        }
    }
    const ic = island && (island.cities || []).find(k => k && Number(k.id) === id);
    if (ic) {
        out.town = out.town || ic.name || '';
        if (!out.owner && ic.ownerName) { out.owner = ic.ownerName; out.ownerId = ic.ownerId ?? null; out.ally = ic.ownerAllyTag || out.ally; out.source = 'island'; }
    }
    for (const r of records) {
        const t = r && r.towns && r.towns[id];
        if (!t) continue;
        out.town = out.town || t.name || '';
        if (out.x == null && t.x != null) { out.x = t.x; out.y = t.y; }
        if (!out.owner) { out.owner = r.name; out.ownerId = r.ownerId ?? null; out.ally = r.allyTag || out.ally; out.source = 'record'; }
        break;
    }
    return out;
}

// How we occupy a town, from our won battles there (the game's Military window has separate "Occupied Cities" (land) and "Occupied Ports" (sea)
// tables, markup not recorded). Both header lists say "occupiedCities", so only the battles tell. A won land battle with loot is a pillage,
// which does not occupy. Assumed rule. battles: [{ kind: 'land'|'sea', won: bool, loot: number }] -> ['land'?, 'sea'?]
export function occupationKinds(battles) {
    const k = new Set();
    for (const b of battles || []) {
        if (!b || !b.won) continue;
        if (b.kind === 'sea') k.add('sea');
        else if (b.kind === 'land' && !(b.loot > 0)) k.add('land');
    }
    return ['land', 'sea'].filter(x => k.has(x));
}
