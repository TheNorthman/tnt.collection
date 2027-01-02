// get.js: the read-only getter surface (restructure step 4), built on the observer's snapshots.
// Branch style, e.g. tnt.ikariam.get.city.resources(id). Every result is a deep-frozen copy.
// Conventions (vocabulary doc section 8.2): id omitted = current city; unknown = null (never 0);
// observedAt (ms) says when the data was seen; stale is false only for the current city.
// Domains the game does not expose for a city (foreign cities, never-visited cities) return null.
import { tnt } from '../core/tnt.js';
import { createObserver } from './observer.js';
import { happinessOf } from '../shared/happiness.js';
import { createCityStore } from './cityStore.js';
import { buildingList } from '../shared/buildingList.js';
import { constructionOf } from '../shared/construction.js';
import { TNT_BUILDING_DEFINITIONS } from './static/buildings.js';

const safeLive = (fn) => { try { const v = fn && fn(); return v && typeof v === 'object' ? v : null; } catch { return null; } };
const TRADEGOOD = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };
const freeze = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };

// live: optional { resources() } returning the game's live-ticking values for the CURRENT city (same shape as the
// observer's `resources` snapshot), or null. The current city's resources are read from it so they never lag behind
// the last reply; other cities always come from their last snapshot (stale: true).
// facts: the data store (facts.js); its getters answer for every own town, also after a page reload.
export function createGetters(observer, live = {}, facts = { get: () => null }, islands = { get: () => null, list: () => [], players: () => ({}) }) {
    const stored = createCityStore({ facts });
    const cur = () => observer.snapshot().cityId;
    const resolve = (id) => (id === undefined || id === null ? cur() : Number(id));
    const stale = (id, snap) => id !== snap.cityId;
    const modelTowns = () => {
        try {
            const m = ikariam.model.relatedCityData;
            const towns = Object.keys(m).filter(k => /^city_\d+$/.test(k)).map(k => ({ id: Number(k.slice(5)), name: m[k].name, coords: m[k].coords, tradegood: m[k].tradegood, relationship: m[k].relationship }));
            return towns.length ? towns : null;
        } catch (e) { return null; }
    };
    const onScreen = () => (observer.cityId ? observer.cityId() : observer.snapshot().cityId);
    const withMeta = (id, domain, value) => {
        const snap = { cityId: onScreen() };   // not snapshot(): that copies everything seen, for every getter call
        const city = stored.read(id, observer.cityData(id));
        if (!city[domain]) return null;
        // a stored sighting is not this page's: never call it fresh, so it is not taken for what the game shows now
        const saved = !!city.saved[domain];
        return freeze({ ...JSON.parse(JSON.stringify(value(city, snap))), observedAt: city.observedAt[domain] ?? null, stale: saved || stale(id, snap), ...(saved ? { saved } : {}) });
    };

    const storedList = (field, key) => { const f = facts.get('player', field); return f ? freeze({ [key]: JSON.parse(JSON.stringify(f.value)), observedAt: f.at }) : null; };
    const storedGroup = (area) => {
        const out = {};
        let at = null;
        for (const [k, f] of Object.entries(facts.all?.('player') || {})) {
            const [a, name] = k.split('.');
            if (a === area) { out[name] = f.value; at = Math.max(at || 0, f.at); }
        }
        return at === null ? null : freeze({ ...out, observedAt: at, stale: true, saved: true });
    };

    // The own towns: every town the store holds header figures or buildings of (only own towns are filed there), plus what earlier
    // versions kept as town records (read only now, for towns not seen since). A town the game lists as somebody else's is left out.
    let ids = null;
    const composed = new Map();
    const forget = () => { ids = null; composed.clear(); };
    tnt.core?.bus?.on('ikariam:data.changed', forget);
    const later = () => { if (ids === null && !composed.size) queueMicrotask(forget); };
    const records = () => tnt.data?.storage?.city || {};
    function ownIds() {
        if (!ids) {
            later();
            const seen = (facts.towns?.() || []).filter(id => facts.get(id, 'city.resources') || facts.get(id, 'city.buildings'));
            const others = new Set((api.get.city.list() || []).filter(t => t.own === false && t.relationship).map(t => String(t.id)));
            ids = [...new Set([...Object.keys(records()), ...seen])].filter(id => !others.has(id));
        }
        return ids;
    }
    // what the store says about one town; worked out once per run, laid over the old record each time
    function seenOf(id) {
        let out = composed.get(id);
        if (out) return out;
        later();
        out = { isOwn: true };
        const at = facts.get(id, 'city.resources')?.at;
        if (at) out.lastUpdate = at;   // when the town itself was last seen (the age shown in tooltips)
        const listed = (api.get.city.list() || []).find(t => String(t.id) === id), core = api.get.city.core(Number(id)), b = api.get.city.buildings(Number(id));
        const name = listed?.name ?? core?.name, coords = listed?.coords?.trim(), good = parseInt(listed?.tradegood ?? facts.get(id, 'city.production')?.value?.tradegoodType);
        if (name) out.name = name;
        if (coords) out.cityIslandCoords = coords;
        if (Number.isFinite(good)) out.producedTradegood = good;
        if (typeof core?.isCapital === 'boolean') out.isCapital = core.isCapital;
        if (Number.isFinite(core?.islandId)) out.islandId = core.islandId;
        Object.assign(out, constructionOf(core));
        if (b) {
            out.buildings = buildingList(b.byType, TNT_BUILDING_DEFINITIONS.map(d => d.key));
            out.hasConstruction = b.hasConstruction;
            // TNT sent goods away since the town was seen: the "can be upgraded" mark stays off where they no longer pay
            const cleared = facts.get(id, 'build.cleared')?.value || {};
            for (const x of Object.values(out.buildings).flat()) if (cleared[x.position] > b.observedAt) { x.upgradable = false; x.clearedAt = cleared[x.position]; }
            const hall = out.buildings.townHall?.[0]?.level;
            if (Number.isFinite(hall)) out.cityLvl = hall;
        }
        composed.set(id, out);
        return out;
    }
    const ownTown = (id) => ({ buildings: {}, ...records()[id], ...seenOf(id) });

    const api = {
        is: { ready: () => observer.isReady() },
        get: {
            view: { current: () => { const v = observer.snapshot().view; return v === null ? null : freeze({ view: v }); } },
            player: {
                // { done: { '2010': true }, areas: { <type>: { next, cost, endsAt } }, points, perHour, scientists, observedAt (the newest) } | null
                // Cultural goods treaties of the whole empire: { total, observedAt } | null
                culture: () => { const f = facts.get('player', 'culture.total'); return f ? freeze({ total: f.value, observedAt: f.at }) : null; },
                research: () => {
                    const out = { done: {}, areas: {}, points: null, perHour: null, scientists: null, observedAt: null };
                    for (const [k, f] of Object.entries(facts.all?.('player') || {})) {
                        const [area, key, id] = k.split('.');
                        if (area !== 'research') continue;
                        if (key === 'done') out.done[id] = f.value; else if (key === 'area') out.areas[id] = f.value; else out[key] = f.value;
                        out.observedAt = Math.max(out.observedAt || 0, f.at);
                    }
                    return out.observedAt === null ? null : freeze(JSON.parse(JSON.stringify(out)));
                },
                // The research discount on unit upkeep in %, from the Finances screen: { army, fleet, observedAt } | null
                upkeepDiscount: () => { const a = facts.get('player', 'upkeep.army'), f = facts.get('player', 'upkeep.fleet'); return a && f ? freeze({ army: a.value, fleet: f.value, observedAt: Math.min(a.at, f.at) }) : null; },
                // Upgrade levels the player has, as the Workshop showed them: { damage: { s303: 5 }, armor, cargo, observedAt (the newest) } | null
                workshop: () => {
                    const out = { damage: {}, armor: {}, cargo: {}, observedAt: null };
                    for (const [k, f] of Object.entries(facts.all?.('player') || {})) {
                        const [area, kind, code] = k.split('.');
                        if (area !== 'workshop' || !out[kind]) continue;
                        out[kind][code] = f.value; out.observedAt = Math.max(out.observedAt || 0, f.at);
                    }
                    return out.observedAt === null ? null : freeze(out);
                },
                // The Town News rows last seen: { production, bonuses, occupations: { items, observedAt } | null, serverOffsetMs } | null
                townNews: () => {
                    const list = (k) => { const f = facts.get('player', `news.${k}`); return f ? { items: f.value, observedAt: f.at } : null; };
                    const out = { production: list('production'), bonuses: list('bonuses'), occupations: list('occupations') };
                    return Object.values(out).some(Boolean) ? freeze(JSON.parse(JSON.stringify({ ...out, serverOffsetMs: facts.get('player', 'news.serverOffsetMs')?.value ?? null }))) : null;
                },
                // Who worships which deity, as the Gods' Shrine last showed it: { rows: [{ cityId, city, god, since }], observedAt } | null
                shrine: () => { const f = facts.get('player', 'shrine.worship'); return f ? freeze({ rows: JSON.parse(JSON.stringify(f.value)), observedAt: f.at }) : null; },
                // header figures of the player; after a page reload, before the game sent them again, the stored ones (stale: true)
                finances: () => { const p = observer.snapshot().player; return p ? freeze({ ...p, observedAt: observer.snapshot().observedAt.player }) : storedGroup('finances'); }
            },
            city: {
                // the town the game's dropdown has selected, also a foreign one we are looking at (live model) | null
                selected: () => {
                    try { const m = /^city_(\d+)$/.exec(String(typeof ikariam !== 'undefined' ? ikariam.model?.relatedCityData?.selectedCity ?? '' : '')); return m ? Number(m[1]) : null; } catch (e) { return null; }
                },
                current: () => { const id = cur(); return id === null ? null : freeze({ id, own: observer.cityData(id) !== null }); },
                // Our own towns as the data store knows them across page loads: who each one is (name, coordinates, luxury good,
                // island, construction) and its buildings; no figures. own() -> { id: town }, own(id) -> town | undefined. Copies
                // one level deep only (they are asked for on hover and in loops): read them, do not change what is inside.
                own: (id) => (id === undefined ? Object.fromEntries(ownIds().map(k => [k, ownTown(k)])) : (id !== null && ownIds().includes(String(id)) ? ownTown(String(id)) : undefined)),
                ownIds: () => ownIds(),
                // The town dropdown of the game; before the first reply is read, the game's own list in the page answers
                list: () => { const c = observer.snapshot().cities ?? modelTowns(); return c ? freeze(c.map(x => ({ id: x.id, name: x.name, coords: x.coords, tradegood: x.tradegood, own: x.relationship === 'ownCity', relationship: x.relationship }))) : null; },
                // Own city ids in the order the game shows them (Options > Town Order). The model is re-sorted by the game
                // itself, while the header data of a reply comes in id order, so the live model is read here.
                order: () => {
                    try {
                        const m = typeof ikariam !== 'undefined' ? ikariam.model?.relatedCityData : null;
                        if (m && typeof m === 'object') {
                            const ids = Object.keys(m).filter(k => /^city_\d+$/.test(k) && m[k] && m[k].relationship === 'ownCity').map(k => k.slice(5));
                            if (ids.length) return ids;
                        }
                    } catch (e) { /* fall back to the observed list */ }
                    const c = observer.snapshot().cities;
                    return c ? c.filter(x => x.relationship === 'ownCity').map(x => String(x.id)) : null;
                },
                // Everything the Town Hall view said, as last seen (also after a reload): { housing, netGold, growth, corruption, research, bonus, …, observedAt, stale } | null
                townHall: (id) => {
                    id = resolve(id);
                    const f = facts.get(id, 'townHall.figures');
                    if (!f) return withMeta(id, 'townHall', (c) => c.townHall);
                    return freeze({ ...JSON.parse(JSON.stringify(f.value)), observedAt: f.at, stale: stale(id, { cityId: onScreen() }) || !observer.cityData(id)?.townHall });
                },
                academy: (id) => { id = resolve(id); return withMeta(id, 'academy', (c) => c.academy); },
                tavern: (id) => { id = resolve(id); return withMeta(id, 'tavern', (c) => c.tavern); },
                // What the town serves: { perHour, bonus (satisfied citizens from it), observedAt, bonusObservedAt, source }
                wine: (id) => {
                    id = resolve(id);
                    const w = facts.get(id, 'wine.perHour'), b = facts.get(id, 'wine.bonus');
                    return w || b ? freeze({ perHour: w ? w.value : null, bonus: b ? b.value : null, observedAt: w?.at || null, bonusObservedAt: b?.at || null, source: w ? w.source : null }) : null;
                },
                // { satisfaction, estimated, mood, moodEstimated, growth, observedAt, moodObservedAt, growthObservedAt, source }
                // Cultural goods treaties in this town's museum: { given, max, observedAt } | null
                culture: (id) => { const f = facts.get(resolve(id), 'culture.treaties'); return f ? freeze({ ...f.value, observedAt: f.at }) : null; },
                happiness: (id) => {
                    id = resolve(id);
                    let sat = facts.get(id, 'happiness.satisfaction');
                    // a Town Hall figure saved before the treaties were noted with it: the same reading's breakdown tells
                    const hall = facts.get(id, 'townHall.figures');
                    if (sat && !Number.isFinite(sat.meta?.treatyBonus) && hall && hall.at === sat.at) sat = { ...sat, meta: { ...sat.meta, treatyBonus: hall.value.bonus?.treaties } };
                    const h = happinessOf({ satisfaction: sat, culture: facts.get(id, 'culture.bonus'), mood: facts.get(id, 'happiness.mood'), bonus: facts.get(id, 'wine.bonus'), growth: facts.get(id, 'growth.perHour') });
                    return h ? freeze(h) : null;
                },
                // Scientists at work and the places in the Academy: { count, max, maxLevel (Academy level the places were seen at), observedAt, maxObservedAt, source }
                scientists: (id) => {
                    id = resolve(id);
                    const n = facts.get(id, 'scientists.count'), m = facts.get(id, 'scientists.max');
                    return n || m ? freeze({ count: n ? n.value : null, max: m ? m.value : null, maxLevel: m?.meta?.level ?? null, observedAt: n?.at ?? null, maxObservedAt: m?.at ?? null, source: n ? n.source : null }) : null;
                },
                // The other jobs set in the Town Hall: { wood, luxury, priests, observedAt }
                workers: (id) => {
                    id = resolve(id);
                    const all = ['wood', 'luxury', 'priests'].map(k => facts.get(id, `workers.${k}`));
                    return all.some(Boolean) ? freeze({ wood: all[0]?.value ?? null, luxury: all[1]?.value ?? null, priests: all[2]?.value ?? null, observedAt: Math.max(...all.map(f => f?.at ?? 0)) }) : null;
                },
                // Units in training as the Barracks ('army') / Shipyard ('fleet') showed them: { army: { batches: [{ units, endAt, startAt }], observedAt } | null, fleet }
                training: (id) => {
                    id = resolve(id);
                    const [a, f] = ['army', 'fleet'].map(k => { const q = facts.get(id, `training.${k}`); return q ? { batches: q.value, observedAt: q.at } : null; });
                    return a || f ? freeze(JSON.parse(JSON.stringify({ army: a, fleet: f }))) : null;
                },
                // What the Barracks / Shipyard showed under each unit (in the town): { army: { counts: { s302: 12 }, observedAt } | null, fleet }
                unitCounts: (id) => {
                    id = resolve(id);
                    const [a, f] = ['army', 'fleet'].map(k => { const q = facts.get(id, `units.${k}`); return q ? { counts: q.value, observedAt: q.at } : null; });
                    return a || f ? freeze(JSON.parse(JSON.stringify({ army: a, fleet: f }))) : null;
                },
                // Figures of the Temple, Black Market, Trading Post (branchOffice) and Embassy views: { temple: { conversion, … , observedAt }, … } | null
                viewFigures: (id) => {
                    id = resolve(id);
                    const out = {};
                    for (const [k, f] of Object.entries(facts.all?.(id) || {})) {
                        const [area, key, name] = k.split('.');
                        if (area !== 'view') continue;
                        const b = (out[key] ||= { observedAt: 0 });
                        b[name] = f.value; b.observedAt = Math.max(b.observedAt, f.at);
                    }
                    return Object.keys(out).length ? freeze(JSON.parse(JSON.stringify(out))) : null;
                },
                // Upgrades waiting in the premium building queue (not the running one): { count, items: [{ position, level }], observedAt, source }
                buildQueue: (id) => { const q = facts.get(resolve(id), 'build.queue'); return q ? freeze({ ...q.value, observedAt: q.at, source: q.source }) : null; },
                core: (id) => { id = resolve(id); return withMeta(id, 'cityInfo', (c) => c.cityInfo); },
                resources: (id) => {
                    id = resolve(id);
                    return withMeta(id, 'resources', (c, snap) => {
                        const now = id === snap.cityId ? safeLive(live.resources) : null;   // the game's live figures beat any sighting
                        return { ...c.resources, ...(now || {}), max: c.capacity ?? null };
                    });
                },
                production: (id) => {
                    id = resolve(id);
                    return withMeta(id, 'production', (c) => ({
                        wood: c.production.wood, tradegood: c.production.tradegood, tradegoodType: TRADEGOOD[c.production.tradegoodType] ?? null,
                        wineSpending: c.production.wineSpendings, bonus: c.production.bonus ?? null
                    }));
                },
                // One seen upgrade cost per building slot of an own city: { costs: { position: { type, level, wood.., time, reducers, seenAt } } }
                upgradeCosts: (id) => {
                    id = resolve(id);
                    const f = facts.get(id, 'build.costs');
                    if (!f) return withMeta(id, 'upgradeCosts', (c) => ({ costs: c.upgradeCosts }));
                    return freeze({ costs: JSON.parse(JSON.stringify(f.value)), observedAt: f.at, stale: stale(id, { cityId: onScreen() }) || !observer.cityData(id)?.upgradeCosts });
                },
                buildings: (id, { types = null } = {}) => {
                    id = resolve(id);
                    return withMeta(id, 'buildings', (c) => {
                        const byType = {};
                        for (const b of c.buildings) {
                            if (types && !types.includes(b.type)) continue;
                            (byType[b.type] ||= []).push({ position: b.slot, level: b.level, underConstruction: b.underConstruction, upgradable: b.canUpgrade, completedAt: b.completedAt });
                        }
                        return { byType, hasConstruction: c.buildings.some(b => b.underConstruction === true) };
                    });
                }
            },
            // Players seen on islands: { id, name, allyId, allyTag, towns: [{ cityId, name, islandId, x, y, level, state, observedAt }] }
            players: {
                get: (id) => { const p = islands.players()[Number(id)]; return p ? freeze(p) : null; },
                list: () => freeze(Object.values(islands.players()))
            },
            island: {
                // Any island the game showed, as last seen (also after a reload): { id, name, x, y, cities: [...], observedAt } | null
                get: (id) => { const i = islands.get(Number(id)); return i ? freeze(i) : null; },
                list: () => freeze(islands.list()),
                rawCities: () => { try { const cs = ikariam.backgroundView.screen.data.cities || []; const pick = (c) => { const o = {}; Object.keys(c).filter(k => /occup|blockad|besieg|owner|name|state|infos|^id$/i.test(k)).forEach(k => { o[k] = c[k]; }); return o; }; return { flagged: cs.filter(c => c && (c.infos || Object.keys(c).some(k => /occup|blockad|besieg/i.test(k)))).map(pick), keys: Object.keys(cs.find(c => c && c.id > 0) || {}) }; } catch (e) { return { flagged: String(e), keys: [] }; } }, current: () => { const sn = observer.snapshot(); return sn.island ? freeze({ ...JSON.parse(JSON.stringify(sn.island)), observedAt: sn.observedAt.island }) : null; } },
            military: {
                // Transports on their way, as the Trade Fleet last showed them: { fleets: [...], observedAt } | null (arriveAt = time, may be past)
                fleets: () => storedList('movements.fleets', 'fleets'),
                // Soldiers and war ships on their way, as the General's Troop movements last showed them: { events: [...], observedAt } | null
                troops: () => storedList('movements.troops', 'events'),
                // Our units standing in foreign towns, as each "Occupied Town" window last showed them:
                // { <townId>: { name, ownerId, owner, rows: [{ kind, homeId, units, goldPerHour }], garrison, observedAt } }
                abroad: () => {
                    const out = {};
                    for (const [k, f] of Object.entries(facts.all?.('player') || {})) if (k.startsWith('abroad.')) out[k.slice(7)] = { ...f.value, observedAt: f.at };
                    return freeze(JSON.parse(JSON.stringify(out)));
                },
                // The buildings of foreign towns seen from inside: { <townId>: { name, ownerId, buildings: [{ type, slot, level, underConstruction }], observedAt } }
                foreignTowns: () => {
                    const out = {};
                    for (const [k, f] of Object.entries(facts.all?.('player') || {})) if (k.startsWith('foreign.')) out[k.slice(8)] = { ...f.value, observedAt: f.at };
                    return freeze(JSON.parse(JSON.stringify(out)));
                },
                city: (id) => { id = resolve(id); return withMeta(id, 'military', (c) => c.military); },
                // The units and war ships an own town has, as TNT counts them (see troopStore.js): { army: { s302: 4 }, fleet, militaryUnits, navy,
                // militaryAt, ownedAt, sentAt, productionAt, observedAt } | null
                counts: (id) => { const f = facts.get(resolve(id), 'troops.counted'); return f ? freeze({ ...JSON.parse(JSON.stringify(f.value)), observedAt: f.at }) : null; },
                transporters: () => { const t = observer.snapshot().transporters; if (!t) return storedGroup('transporters'); return t ? freeze({ free: t.free, max: t.max, freeFreighters: t.freeFreighters, maxFreighters: t.maxFreighters, observedAt: observer.snapshot().observedAt.transporters }) : null; } }
        }
    };
    return api;
}

// hook-observe.js creates the observer; this file hangs the getters on the same object.
tnt.ikariam = tnt.ikariam || {};
const num = (v) => { const n = Number(v); return v === null || v === undefined || v === '' || !Number.isFinite(n) ? null : n; };
const liveResources = () => {
    const r = typeof ikariam !== 'undefined' ? ikariam.model?.currentResources : null;
    if (!r) return null;
    const out = { wood: num(r.resource), wine: num(r[1]), marble: num(r[2]), crystal: num(r[3]), sulfur: num(r[4]), population: num(r.population), citizens: num(r.citizens) };
    // Only use values the game really has; a null never replaces a known value.
    return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== null));
};
Object.assign(tnt.ikariam, createGetters(tnt.ikariam.observer || (tnt.ikariam.observer = createObserver({ bus: tnt.core.bus })), { resources: liveResources }, tnt.ikariam.facts, tnt.ikariam.islands));
