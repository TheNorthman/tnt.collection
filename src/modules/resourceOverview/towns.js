// towns.js: the one place the tables, the tooltips and the shipping dialog get their own towns from (step 4 of docs/architecture/api.md).
// A town is its record (who it is and its buildings) with the API's figures laid over it: stock, storage capacity, production, buildings, Town Hall figures, wine,
// happiness, growth, scientists, workers, the building queue, upgrade costs, the building views' figures, the units and ships, the town's name, place and luxury good, its construction, production
// bonuses and treaties come from tnt.ikariam.get.*; the record only answers for who the town is and its buildings where the API has not seen them. Nothing is copied
// back into the record. Further figure groups move here one at a time.
import { tnt } from '../../core/tnt.js';
import { withFacts } from '../../shared/withFacts.js';
import { buildingList } from '../../shared/buildingList.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';
import { TROOP_FIELDS } from '../../ikariam/troopStore.js';
import { constructionOf } from '../../shared/construction.js';
import { pruneCosts } from '../../shared/buildingCosts.js';

const GOODS = ['wood', 'wine', 'marble', 'crystal', 'sulfur', 'population', 'citizens'];
const last = new Map();   // id -> the object handed out last: the same object again while nothing changed, so callers can compare towns

function same(a, b) {
    const keys = Object.keys(b);
    return Object.keys(a).length === keys.length && keys.every(k => a[k] === b[k] || (typeof b[k] === 'object' && a[k] && b[k] && JSON.stringify(a[k]) === JSON.stringify(b[k])));
}

// One drawing asks for the same towns hundreds of times and every answer of the API is a fresh copy, so the API is asked once per
// run of the script: the answers are forgotten as soon as the current run ends, before anything new can arrive from the game.
const asked = new Map();
let list = null;   // the town list of the game, asked for once per run too
const forget = () => { asked.clear(); list = null; };
tnt.core?.bus?.on('ikariam:data.changed', forget);   // TNT's own bookings are drawn in the same run
function figures(id) {
    let f = asked.get(String(id));
    if (!f) {
        if (!asked.size) queueMicrotask(forget);
        const api = tnt.ikariam.get?.city;
        list ||= api?.list?.() || [];
        asked.set(String(id), f = { res: api?.resources?.(id), prod: api?.production?.(id), wine: api?.wine?.(id), happiness: api?.happiness?.(id), queue: api?.buildQueue?.(id), scientists: api?.scientists?.(id), workers: api?.workers?.(id), buildings: api?.buildings?.(id), hall: api?.townHall?.(id), costs: api?.upgradeCosts?.(id)?.costs, views: api?.viewFigures?.(id), troops: tnt.ikariam.get?.military?.counts?.(id), core: api?.core?.(id), culture: api?.culture?.(id), listed: list.find(c => String(c.id) === String(id)) });
    }
    return f;
}

// Goods TNT sent from a town take the green "can be upgraded" mark away (shipping.js notes it on the record's building). The mark
// stays off until the game shows that town again.
function keepCleared(buildings, had, seenAt) {
    for (const old of Object.values(had || {}).flat()) {
        if (!(old?.clearedAt > seenAt)) continue;
        const b = Object.values(buildings).flat().find(x => x.position === String(old.position));
        if (b) b.upgradable = false;
    }
    return buildings;
}

function fromApi(id, record) {
    if (!record) return record;
    const { res, prod, wine, happiness, queue, scientists, workers, buildings, hall, costs, views, troops, core, culture, listed } = figures(id);
    const out = { ...record };
    const put = (key, value) => { if (Number.isFinite(value)) out[key] = value; };
    for (const k of GOODS) put(k, res?.[k]);
    const max = Object.entries(res?.max || {}).filter(([, v]) => Number.isFinite(v));
    if (max.length) out.capacity = { ...record.capacity, ...Object.fromEntries(max) };
    put('max', res?.max?.wood);
    put('resourceProduction', prod?.wood);
    put('tradegoodProduction', prod?.tradegood);
    if (buildings) {
        out.buildings = keepCleared(buildingList(buildings.byType, TNT_BUILDING_DEFINITIONS.map(d => d.key)), record.buildings, buildings.observedAt);
        out.hasConstruction = buildings.hasConstruction;
    }
    if (hall && !(record.townHall?.seenAt > hall.observedAt)) {
        const { observedAt, stale, bonus, ...seen } = hall;
        out.townHall = { ...record.townHall, ...seen, bonus: { ...record.townHall?.bonus, ...bonus }, seenAt: observedAt };
    }
    if (costs) {
        // per building slot the newer sighting, without levels the building has reached meanwhile
        const all = { ...record.buildingCosts };
        for (const [pos, e] of Object.entries(costs)) if (!(all[pos]?.seenAt > e.seenAt)) all[pos] = e;
        const kept = pruneCosts(all, out.buildings);
        if (Object.keys(kept).length) out.buildingCosts = kept; else delete out.buildingCosts;
    }
    for (const [key, { observedAt, ...seen }] of Object.entries(views || {})) {
        if (record.viewFacts?.[key]?.seenAt > observedAt) continue;
        out.viewFacts = { ...out.viewFacts, [key]: { ...record.viewFacts?.[key], ...seen, seenAt: observedAt } };
    }
    if (troops) for (const k of TROOP_FIELDS) { if (troops[k] !== undefined) out[k] = troops[k]; else delete out[k]; }
    // who the town is: the game's town list is the newest, then what the town's own page said
    const name = listed?.name ?? core?.name, coords = listed?.coords?.trim(), tradegood = parseInt(listed?.tradegood);
    if (name) out.name = name;
    if (coords) out.cityIslandCoords = coords;
    if (Number.isFinite(tradegood)) out.producedTradegood = tradegood;
    if (typeof core?.isCapital === 'boolean') out.isCapital = core.isCapital;
    if (Number.isFinite(core?.islandId)) out.islandId = core.islandId;
    Object.assign(out, constructionOf(core));
    const hallLevel = out.buildings?.townHall?.[0]?.level;
    if (Number.isFinite(hallLevel)) out.cityLvl = hallLevel;
    const bonus = prod?.bonus;
    if (bonus && [bonus.wood?.god, bonus.tradegood?.god].some(Number.isFinite) && !(record.productionBonus?.seenAt > prod.observedAt)) out.productionBonus = { ...bonus, seenAt: prod.observedAt };
    if (culture) { const { observedAt, ...seen } = culture; out.culturalTreaties = { ...seen, seenAt: observedAt }; }
    withFacts(out, wine, happiness, queue, scientists, workers);
    const old = last.get(String(id));
    if (old && same(old, out)) return old;
    last.set(String(id), out);
    return out;
}

// costs seen in the building views and the premium building queue of one town, without building the whole town (asked for per building)
export const costsOf = (id) => figures(id).costs || {};
export const queueOf = (id) => figures(id).queue?.items || [];

export const town = (id) => fromApi(id, tnt.data?.storage?.city?.[id]);
export const towns = () => Object.fromEntries(Object.entries(tnt.data.storage.city || {}).map(([id, record]) => [id, fromApi(id, record)]));
