// get.js: the read-only getter surface (restructure step 4), built on the observer's snapshots.
// Branch style, e.g. tnt.ikariam.get.city.resources(id). Every result is a deep-frozen copy.
// Conventions (vocabulary doc section 8.2): id omitted = current city; unknown = null (never 0);
// observedAt (ms) says when the data was seen; stale is false only for the current city.
// Domains the game does not expose for a city (foreign cities, never-visited cities) return null.
import { tnt } from '../core/tnt.js';
import { createObserver } from './observer.js';

const TRADEGOOD = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };
const freeze = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };

export function createGetters(observer) {
    const cur = () => observer.snapshot().cityId;
    const resolve = (id) => (id === undefined || id === null ? cur() : Number(id));
    const stale = (id, snap) => id !== snap.cityId;
    const withMeta = (id, domain, value) => {
        const snap = observer.snapshot();
        const city = observer.cityData(id);
        if (!city || !city[domain]) return null;
        return freeze({ ...JSON.parse(JSON.stringify(value(city, snap))), observedAt: city.observedAt[domain] ?? null, stale: stale(id, snap) });
    };

    return {
        is: { ready: () => observer.isReady() },
        get: {
            view: { current: () => { const v = observer.snapshot().view; return v === null ? null : freeze({ view: v }); } },
            player: {
                finances: () => { const p = observer.snapshot().player; return p ? freeze({ ...p, observedAt: observer.snapshot().observedAt.player }) : null; }
            },
            city: {
                current: () => { const id = cur(); return id === null ? null : freeze({ id, own: observer.cityData(id) !== null }); },
                list: () => { const c = observer.snapshot().cities; return c ? freeze(c.map(x => ({ id: x.id, name: x.name, own: x.relationship === 'ownCity' }))) : null; },
                core: (id) => { id = resolve(id); return withMeta(id, 'cityInfo', (c) => c.cityInfo); },
                resources: (id) => {
                    id = resolve(id);
                    return withMeta(id, 'resources', (c) => ({ ...c.resources, max: c.capacity ?? null }));
                },
                production: (id) => {
                    id = resolve(id);
                    return withMeta(id, 'production', (c) => ({
                        wood: c.production.wood, tradegood: c.production.tradegood, tradegoodType: TRADEGOOD[c.production.tradegoodType] ?? null,
                        wineSpending: c.production.wineSpendings
                    }));
                },
                buildings: (id, { types = null } = {}) => {
                    id = resolve(id);
                    return withMeta(id, 'buildings', (c) => {
                        const byType = {};
                        for (const b of c.buildings) {
                            if (types && !types.includes(b.type)) continue;
                            (byType[b.type] ||= []).push({ position: b.slot, level: b.level, underConstruction: b.isBusy, upgradable: b.canUpgrade });
                        }
                        return { byType, hasConstruction: c.buildings.some(b => b.isBusy === true) };
                    });
                }
            },
            military: { transporters: () => { const t = observer.snapshot().transporters; return t ? freeze({ free: t.free, max: t.max, observedAt: observer.snapshot().observedAt.transporters }) : null; } }
        }
    };
}

// hook-observe.js creates the observer; this file hangs the getters on the same object.
tnt.ikariam = tnt.ikariam || {};
Object.assign(tnt.ikariam, createGetters(tnt.ikariam.observer || (tnt.ikariam.observer = createObserver({ bus: tnt.core.bus }))));
