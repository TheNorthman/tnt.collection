// townFacts.js: which sighting fills which field of the data store (facts.js): wine, happiness and growth of the own towns.
// Fields: wine.header (the header's wineSpendings), wine.perHour (what the town really serves), wine.bonus (satisfied citizens from the wine),
// happiness.satisfaction (meta.wineBonus = the wine bonus it was read with), happiness.mood, growth.perHour,
// build.queue (upgrades waiting in the premium building queue: { count, items: [{ position, level }] }, queueWatch.js).
import { growthOf } from '../shared/growth.js';

export function createTownFacts({ facts }) {
    const w = {
        // The header may lag behind a change of the wine (unconfirmed), so an unchanged header never overrules a newer Tavern reading:
        // it counts only when its figure moved, agrees, or nothing else is known.
        header(id, figure, at) {
            if (!Number.isFinite(figure)) return;
            const before = facts.get(id, 'wine.header'), cur = facts.get(id, 'wine.perHour');
            const counts = !cur || !before || before.value !== figure || cur.value === figure;
            facts.put(id, { 'wine.header': figure, ...(counts ? { 'wine.perHour': figure } : {}) }, { source: 'header', at });
        },
        // the Tavern's own figures: `source` 'tavern' (window) or 'order' (an accepted Cheers!)
        wine(id, { perHour = null, bonus = null, mood = null }, opts) { facts.put(id, { 'wine.perHour': perHour, 'wine.bonus': bonus, 'happiness.mood': mood }, opts); },
        tavern(id, tv) {
            if (!tv) return;
            facts.put(id, { 'growth.perHour': tv.growth }, { source: 'tavern', at: tv.growthAt });
            facts.put(id, { 'happiness.mood': tv.mood }, { source: 'tavern', at: tv.moodAt });
        },
        townHall(id, th, at, batch = false) {
            if (!th) return;
            const wine = Number.isFinite(th.bonus?.wine) ? th.bonus.wine : null;
            facts.put(id, { 'wine.bonus': wine, 'happiness.mood': th.mood || null, 'growth.perHour': th.growth }, { source: 'townHall', at, batch });
            facts.put(id, { 'happiness.satisfaction': th.satisfaction }, { source: 'townHall', at, batch, meta: { wineBonus: wine } });
        },
        premiumCitizens(towns, own, at) {
            for (const [id, v] of Object.entries(towns || {})) if (own(id)) {
                facts.put(id, { 'happiness.satisfaction': v.satisfaction }, { source: 'premium', at, meta: { wineBonus: facts.get(id, 'wine.bonus')?.value ?? null } });
                facts.put(id, { 'growth.perHour': v.growth }, { source: 'premium', at });
            }
        },
        premiumWine(towns, own, at) { for (const [id, v] of Object.entries(towns || {})) if (own(id)) facts.put(id, { 'wine.perHour': v.consumption }, { source: 'premium', at }); },
        moods(rows, idOfName, at) { for (const { town, mood } of rows || []) { const id = idOfName(town); if (id && mood) facts.put(id, { 'happiness.mood': mood }, { source: 'museum', at }); } },
        queue(id, queue, opts) { facts.put(id, { 'build.queue': queue }, opts); },
        // First start with the data store: take over what earlier versions kept in the town records. What is already in the store is left alone.
        seed(cities) {
            for (const [id, c] of Object.entries(cities || {})) {
                const isNew = !facts.has(id);   // the queue joined the store later than the rest, so it is asked for by itself
                if (Array.isArray(c?.buildQueue?.items) && !facts.get(id, 'build.queue')) facts.put(id, { 'build.queue': { count: c.buildQueue.items.length, items: c.buildQueue.items } }, { source: 'saved', at: c.buildQueue.seenAt || 0 });
                if (!c || !isNew) continue;
                const th = c.townHall || {}, tv = c.tavern || {}, last = c.lastUpdate || 0, hallAt = th.seenAt || 0;
                const put = (values, at, meta = null) => facts.put(id, values, { source: 'saved', at: at || 0, meta });
                put({ 'wine.header': c.wineHeaderAtTavern, 'wine.perHour': c.wineSpending }, last);
                put({ 'wine.bonus': c.wineBonusNow ?? th.bonus?.wine }, c.wineBonusAt || hallAt);
                put({ 'happiness.satisfaction': th.satisfaction }, Math.max(hallAt, th.premiumAt || 0), { wineBonus: th.bonus?.wine ?? null, ...(th.estimated ? { estimated: true } : {}) });
                put({ 'happiness.mood': th.mood || null }, Math.max(hallAt, th.moodAt || 0));
                put({ 'happiness.mood': c.moodSeen?.mood }, c.moodSeen?.seenAt);
                put({ 'growth.perHour': growthOf(c) }, Math.max(hallAt, tv.growthAt || tv.seenAt || 0));
            }
        }
    };
    return w;
}
