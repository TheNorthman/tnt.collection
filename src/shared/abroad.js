// abroad.js: the foreign towns in the game's own town list (towns we occupy, and any other town that is not ours), for the
// "Abroad" list above the Army and Navy tables (pure, no game access). What stands in them comes from each town's "Occupied Town"
// window (abroadView.js); movements on their way there from the General's list.
import { resolveSpyTarget, occupationKinds } from './spyTarget.js';
import { outcomeOf, lootTotal } from './battles.js';

// cities: tnt.ikariam.get.city.list(); records: player records; battles: stored battle list; moves: storage.troopMoves.events
export function abroadTowns({ cities = [], island = null, records = [], battles = [], ownNames = [], moves = [], seen = {}, now = Date.now() } = {}) {
    return (cities || []).filter(c => c && c.relationship && c.relationship !== 'ownCity').map(c => {
        const t = resolveSpyTarget({ targetId: c.id }, { cities, island, records });
        const occupied = c.relationship === 'occupiedCities';
        const how = occupied ? occupationKinds(battles.filter(b => b.town === (t.town || c.name)).map(b => ({ kind: b.kind || b.listType, won: outcomeOf(b, ownNames) === 'won', loot: lootTotal(b) }))) : [];
        const coming = (moves || []).filter(e => e.own && !e.hostile && Number(e.to?.id) === Number(c.id) && e.arriveAt > now);
        return {
            id: Number(c.id), name: t.town || c.name || `town ${c.id}`, x: t.x, y: t.y, owner: t.owner || seen?.[c.id]?.owner || '', ally: t.ally,
            // a reading without rows and without the town's own link is not a reading (dev.76 stored such empties)
            rows: seen?.[c.id]?.rows || [], garrison: seen?.[c.id]?.garrison || [], readAt: seen?.[c.id] && (seen[c.id].rows?.length || seen[c.id].name) ? seen[c.id].observedAt : null,
            occupied, how, relationship: c.relationship,
            soldiers: coming.reduce((a, e) => a + (e.soldiers || 0), 0), warShips: coming.reduce((a, e) => a + (e.warShips || 0), 0)
        };
    }).sort((a, b) => a.name.localeCompare(b.name));
}

// The towns whose units may have changed between two readings of the General's list: a move with units or war ships from or to
// them is new, has turned back, or has left the list (arrived). before / after = events with id, from, to, returning.
export function townsTouched(before = [], after = []) {
    const moving = (list) => new Map((list || []).filter(e => e.own && !e.hostile && e.id && (e.soldiers > 0 || e.warShips > 0)).map(e => [e.id, e]));
    const old = moving(before), now = moving(after), out = new Set();
    const touch = (e) => [e.from?.id, e.to?.id].forEach(id => { if (id) out.add(Number(id)); });
    for (const [id, e] of now) if (!old.has(id) || !!old.get(id).returning !== !!e.returning) touch(e);
    for (const [id, e] of old) if (!now.has(id)) touch(e);
    return out;
}

// towns in resource order: goods in the order our own towns list them (the game's town order), then wine, marble, crystal,
// sulfur; a town with an unknown good last; by name within one good. goodOf(town) and ownGoods are trade good numbers 1-4.
export function byResource(list, goodOf, ownGoods = []) {
    const order = [...new Set([...ownGoods.map(Number), 1, 2, 3, 4])];
    const rank = (t) => { const i = order.indexOf(Number(goodOf(t))); return i < 0 ? order.length : i; };
    return [...list].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}
