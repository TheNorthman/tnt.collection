import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from './static/units.js';
// troopView.js: the General's "Troop movements" list (view "militaryAdvisor"). Pure, no game access. Real reply recorded 2026-12-22.
// The table is filled by a script: the changeView tuple carries a third element { viewScriptUrl, viewScriptParams } and
// viewScriptParams.militaryAndFleetMovements is the list of events (own and foreign movements the player may see):
// { event:{id,type:'army'|'fleet',mission,missionState,missionText,missionIconClass,isReturning,isHostile...}, eventTime (server seconds),
//   army:{amount,units:[{cssClass,amount}]}, fleet:{amount,ships:[{cssClass,amount}]}, resources:[{cssClass,amount}],
//   isOwnArmyOrFleet, origin:{name,avatarId,avatarName,cityId,islandId}, target:{...} }, currentTime = server seconds when read.
const n = (v) => { const x = Number(String(v ?? '').replace(/[^\d]/g, '')); return Number.isFinite(x) ? x : 0; };
const side = (s) => (s ? { id: Number(s.cityId) || null, name: s.name || null, owner: s.avatarName || null, ownerId: Number(s.avatarId) || null, islandId: Number(s.islandId) || null } : null);

// Ships that carry goods or soldiers only; everything else counts as a war fleet
const TRANSPORT_SHIPS = /freighter|transport|merchant|ship_trade/i;

export function parseTroopMovements(arr) {
    if (!Array.isArray(arr)) return null;
    const view = arr.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /^militaryAdvisor$/i.test(String(t[1][0])) && t[1][2] && t[1][2].viewScriptParams);
    const p = view && view[1][2].viewScriptParams;
    if (!p || !Array.isArray(p.militaryAndFleetMovements)) return null;
    const now = Number(p.currentTime) || null;
    const events = p.militaryAndFleetMovements.map(m => {
        const e = m.event || {};
        const units = (m.army?.units || []).map(u => ({ css: u.cssClass, n: n(u.amount) })).filter(u => u.n > 0);
        const ships = (m.fleet?.ships || []).map(u => ({ css: u.cssClass, n: n(u.amount) })).filter(u => u.n > 0);
        const warShips = ships.filter(s => !TRANSPORT_SHIPS.test(s.css));
        // a move turned back (cancelled) keeps its origin and target in the list: with units aboard it is heading back to the origin
        const returning = !!(e.isReturning || e.isFleetReturning), back = returning && (units.length > 0 || warShips.length > 0);
        return {
            id: Number(e.id) || null, type: e.type === 'fleet' ? 'fleet' : 'army', mission: String(e.missionIconClass || ''), text: String(e.missionText || ''),
            state: Number(e.missionState) || 0, loading: Number(e.missionState) === 1 || /\(loading\)/i.test(String(e.missionText || '')),   // loading: eventTime is when loading ends (departure), not the arrival (Ronny's s62 report 2026-12-26)
            returning, hostile: !!m.isHostile, own: !!m.isOwnArmyOrFleet, fight: !!e.isInFight,
            inSec: now && Number.isFinite(Number(m.eventTime)) ? Math.max(0, Number(m.eventTime) - now) : null,
            units, ships, warShips: warShips.reduce((a, s) => a + s.n, 0), soldiers: units.reduce((a, u) => a + u.n, 0),
            resources: (m.resources || []).map(r => ({ css: r.cssClass, n: n(r.amount) })),
            from: side(back ? m.target : m.origin), to: side(back ? m.origin : m.target)
        };
    });
    return { events, rawSample: p.militaryAndFleetMovements.slice(0, 2) };
}

// Picture of a unit or ship from the game's class name in the list (army: "cook", fleet: "ship_ram"); null when unknown.
// The picture files are named like the class (".../y60_cook_faceright.png", ".../ship_ram_faceright.png").
export function unitIconUrl(css) {
    const c = String(css || '').toLowerCase();
    const list = c.startsWith('ship_') ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const u = list.find(x => x.icon && (x.icon.toLowerCase().includes(`_${c}_faceright`) || x.icon.toLowerCase().includes(`/${c}_faceright`))) || list.find(x => String(x.key).toLowerCase() === c);
    return u?.icon || null;
}

// Own soldiers or war ships that are on their way to town `cityId` (deploy, defend, coming home), soonest first.
// store = { seenAt, events: [{ ...event, arriveAt }] }. Returns fleet-like rows for the town tooltip (troops:true, units.count).
export function troopsTo(store, cityId, now = Date.now()) {
    if (!store || !Array.isArray(store.events)) return [];
    return store.events
        .filter(e => e.own && !e.hostile && Number(e.to?.id) === Number(cityId) && Number.isFinite(e.arriveAt) && e.arriveAt > now && (e.soldiers > 0 || e.warShips > 0))
        .map(e => ({ eventId: e.id, troops: true, returning: e.returning, arriveAt: e.arriveAt, startAt: e.startAt || null, loading: !!e.loading, loadEndsAt: e.loadEndsAt || null, firstSeen: e.firstSeen || null, journeyEst: !!e.journeyEst, startEst: !!e.startEst, soldiers: e.soldiers, warShips: e.warShips, units: { count: e.soldiers + e.warShips }, unitList: e.units.concat(e.ships.filter(x => !TRANSPORT_SHIPS.test(x.css))), to: e.to, other: e.from, mission: e.mission, fromMoves: true }))
        .sort((a, b) => a.arriveAt - b.arriveAt);
}

// Game class name of a unit or ship in the General's list -> TNT unit code ("s303", "s210"); null when unknown (e.g. Spartan, transports).
export function unitCodeOf(css) {
    const c = String(css || '').toLowerCase();
    if (!c || TRANSPORT_SHIPS.test(c)) return null;
    const list = c.startsWith('ship_') ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const u = list.find(x => x.icon && (x.icon.toLowerCase().includes(`_${c}_faceright`) || x.icon.toLowerCase().includes(`/${c}_faceright`))) || list.find(x => String(x.key).toLowerCase() === c);
    return u?.code || null;
}

// Estimated journey time (seconds) of a movement whose route / unit set was never timed: from the timed ones. routes = storage.troopRoutes
// ({ "fromId>toId|type": { "classA+classB": seconds } }), cities = storage.city (cityIslandCoords "[x:y]"), classes = unit/ship css names of the move.
// Different islands: median seconds per unit of island distance of the timed moves with the same units; same island: their median time. null when nothing fits.
// Assumed, not proven: time grows with the distance of the islands, same shape as the goods routes (game-mechanics.md "Journey time").
export function estimateTroopJourney(routes, cities, fromId, toId, classes) {
    const xy = (id) => { const m = /(\d+)\s*:\s*(\d+)/.exec(String(cities?.[id]?.cityIslandCoords || '')); return m ? [Number(m[1]), Number(m[2])] : null; };
    const dist = (a, b) => { const p = xy(a), q = xy(b); return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : null; };
    const cl = [...new Set(classes || [])].sort();
    if (!cl.length) return null;
    const secOf = (rec) => rec[cl.join('+')] || (cl.every(c => rec[c] > 0) ? Math.max(...cl.map(c => rec[c])) : 0);
    const want = dist(fromId, toId);
    if (want === null) return null;
    const per = [], same = [];
    for (const [k, rec] of Object.entries(routes || {})) {
        if (!rec || typeof rec !== 'object') continue;
        const [pair] = k.split('|'), [a, b] = pair.split('>'), sec = secOf(rec), d = dist(a, b);
        if (!(sec > 0) || d === null) continue;
        if (d > 0) per.push(sec / d); else same.push(sec);
    }
    const median = (v) => { if (!v.length) return null; const s = v.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
    const est = want > 0 ? (median(per) === null ? null : median(per) * want) : median(same);
    return est > 0 ? Math.round(est) : null;
}
