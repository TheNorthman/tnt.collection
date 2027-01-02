// cityOrder.js: pure helpers for the custom city order (no DOM, no game globals), unit-tested in Node.

// Saved order -> a complete order for the cities that exist now: saved ids that still exist keep their place
// (duplicates dropped), cities that are new are appended in the order the game lists them, removed ones disappear.
export function mergeOrder(saved, currentIds) {
    const current = (currentIds || []).map(String);
    const known = new Set(current);
    const out = [];
    for (const id of (Array.isArray(saved) ? saved : []).map(String)) if (known.has(id) && !out.includes(id)) out.push(id);
    for (const id of current) if (!out.includes(id)) out.push(id);
    return out;
}

// Stable sort of ids (or objects, with `key`) by the order; anything not in the order goes last, keeping its own order.
export function sortByOrder(items, order, key = (x) => x) {
    const rank = new Map((order || []).map((id, i) => [String(id), i]));
    const r = (x) => (rank.has(String(key(x))) ? rank.get(String(key(x))) : Infinity);
    return items.map((x, i) => [x, i]).sort((a, b) => (r(a[0]) - r(b[0])) || (a[1] - b[1]) || 0).map(p => p[0]);
}

// Move one id inside an order (editor buttons and drag). Moving up from the top wraps to the bottom, like IkaTweaks.
export function moveId(order, id, dir) {
    const o = order.map(String), i = o.indexOf(String(id));
    if (i < 0 || o.length < 2) return o;
    const [x] = o.splice(i, 1);
    const j = dir < 0 ? (i === 0 ? o.length : i - 1) : (i === o.length ? 0 : i + 1);
    o.splice(j, 0, x);
    return o;
}

// Cleans the text of a list entry so it can be compared with a city name: coordinates like "[12:97]" removed, spaces collapsed.
export const cleanName = (t) => String(t == null ? '' : t).replace(/\[\s*\d+\s*:\s*\d+\s*\]/g, '').replace(/\s+/g, ' ').trim();

// Which own city (id) does a list entry belong to? `probe` gives what can be read from the entry:
//   { attrs: [strings], hrefs: [strings], texts: [strings] }
// Ids win over names; a name only counts when it matches exactly one own city. Returns the id as a string or null.
export function matchCity(probe, cities) {
    const ids = new Set(cities.map(c => String(c.id)));
    for (const a of probe.attrs || []) {
        const m = /^(?:city[_-]?)?(\d+)$/i.exec(String(a).trim());
        if (m && ids.has(m[1])) return m[1];
    }
    for (const h of probe.hrefs || []) {
        const m = /(?:^|[?&'"(,\s])(?:cityId|currentCityId|destinationCityId|targetCityId)=(\d+)/i.exec(String(h));
        if (m && ids.has(m[1])) return m[1];
    }
    const byName = new Map();
    for (const c of cities) { const n = cleanName(c.name); byName.set(n, byName.has(n) ? null : String(c.id)); }
    for (const t of probe.texts || []) {
        const n = cleanName(t);
        if (n && byName.get(n)) return byName.get(n);
    }
    return null;
}

// Given the entries of one list as [{ id }] (id = matched city id or null, in page order), decide whether it is a list of own cities
// worth reordering and where each entry goes. Returns null (leave alone) or the new order of indexes for the matched slots.
export function planList(entryIds, order) {
    const slots = [];
    entryIds.forEach((id, i) => { if (id !== null) slots.push(i); });
    if (slots.length < 2) return null;
    const seen = new Set(slots.map(i => entryIds[i]));
    if (seen.size !== slots.length) return null;               // the same city twice: not a plain city list
    const sorted = sortByOrder(slots, order, (i) => entryIds[i]);
    return sorted.every((v, k) => v === slots[k]) ? null : { slots, sorted };
}

// ids with our own towns first, then the others (occupied and other foreign towns), each part in the order given.
// list: [{ id, relationship }] as get.city.list() gives it; an id it does not know counts as our own.
export function ownTownsFirst(ids, list) {
    const foreign = new Set((list || []).filter(c => c.relationship && c.relationship !== 'ownCity').map(c => String(c.id)));
    return [...ids.filter(id => !foreign.has(String(id))), ...ids.filter(id => foreign.has(String(id)))];
}
