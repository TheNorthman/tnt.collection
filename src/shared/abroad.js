// abroad.js: the foreign towns in the game's own town list (towns we occupy, and any other town that is not ours), for the
// "Abroad" list above the Army and Navy tables (pure, no game access). What stands in them is not read yet: the game's
// "Occupied Town" window (Own Units) is not recorded. Only movements on their way there (General's list) are known.
import { resolveSpyTarget, occupationKinds } from './spyTarget.js';
import { outcomeOf, lootTotal } from './battles.js';

// cities: tnt.ikariam.get.city.list(); records: player records; battles: stored battle list; moves: storage.troopMoves.events
export function abroadTowns({ cities = [], island = null, records = [], battles = [], ownNames = [], moves = [], now = Date.now() } = {}) {
    return (cities || []).filter(c => c && c.relationship && c.relationship !== 'ownCity').map(c => {
        const t = resolveSpyTarget({ targetId: c.id }, { cities, island, records });
        const occupied = c.relationship === 'occupiedCities';
        const how = occupied ? occupationKinds(battles.filter(b => b.town === (t.town || c.name)).map(b => ({ kind: b.kind || b.listType, won: outcomeOf(b, ownNames) === 'won', loot: lootTotal(b) }))) : [];
        const coming = (moves || []).filter(e => e.own && !e.hostile && !e.returning && Number(e.to?.id) === Number(c.id) && e.arriveAt > now);
        return {
            id: Number(c.id), name: t.town || c.name || `town ${c.id}`, x: t.x, y: t.y, owner: t.owner, ally: t.ally,
            occupied, how, relationship: c.relationship,
            soldiers: coming.reduce((a, e) => a + (e.soldiers || 0), 0), warShips: coming.reduce((a, e) => a + (e.warShips || 0), 0)
        };
    }).sort((a, b) => a.name.localeCompare(b.name));
}
