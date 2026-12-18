// unitAvailability.js: can a town train a unit or ship? Two requirements from the unit's help page (unitStats `req`):
// the building level in THAT town (Barracks for land units, Shipyard for ships) and a research, which belongs to the player.
// Pure functions, no game access.

// Reads the research requirements of a unit help page: every "<span class="available|notAvailable red">* <a ...researchId=N...>"
// says whether the player has that research. Returns { '4030': true, '4100': false } (empty when none).
export function parseResearchFlags(html) {
    const out = {};
    if (typeof html !== 'string') return out;
    for (const m of html.matchAll(/<span class="(available|notAvailable)[^"]*">[^<]*<a[^>]*researchId=(\d+)/g)) out[m[2]] = m[1] === 'available';
    return out;
}

// Highest level of a building type in a town (a town can have several), 0 when it has none, null when its buildings were never seen.
export function buildingLevel(city, key) {
    if (!city || !city.buildings || typeof city.buildings !== 'object') return null;
    const list = city.buildings[key];
    return Array.isArray(list) ? list.reduce((a, b) => Math.max(a, parseInt(b.level) || 0), 0) : 0;
}

// -> { building: { name, need, have } | null, research: { id, name, has: true|false|null } | null, ok: true|false|null }
// ok false = surely missing something; null = nothing missing as far as known, but something is unknown; true = all met.
// research: the stored player research flags { id: boolean }; ownedAnywhere = the player has units of this type (so the research is there).
export function unitStatus(req, city, research = {}, ownedAnywhere = false) {
    if (!req) return { building: null, research: null, ok: true };
    const key = req.building === 5 ? 'shipyard' : 'barracks';
    const have = buildingLevel(city, key);
    const b = { name: req.buildingName, need: req.level, have };
    const flag = req.research ? research?.[req.research.id] : undefined;
    const r = req.research ? { id: req.research.id, name: req.research.name, has: ownedAnywhere ? true : (typeof flag === 'boolean' ? flag : null) } : null;
    const missing = (have !== null && have < req.level) || (r && r.has === false);
    const unknown = have === null || (r && r.has === null);
    return { building: b, research: r, ok: missing ? false : unknown ? null : true };
}
