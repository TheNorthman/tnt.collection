// townFacts.js: which sighting fills which field of the data store (facts.js): wine, happiness and growth of the own towns.
// Fields: wine.header (the header's wineSpendings), wine.perHour (what the town really serves), wine.bonus (satisfied citizens from the wine),
// happiness.satisfaction (meta.wineBonus / meta.treatyBonus = what it was read with), culture.bonus (satisfaction from the town's cultural treaties), happiness.mood, growth.perHour,
// scientists.count, scientists.max (places in the Academy, meta.level = the Academy level it was seen at),
// workers.wood, workers.luxury, workers.priests (the other jobs of the Town Hall),
// training.army / training.fleet (batches of units in training), units.army / units.fleet (figures under the units in Barracks / Shipyard),
// player: shrine.worship (Gods' Shrine: [{ cityId, city, god, since }], shrineWatch.js),
// news.production, news.bonuses, news.occupations, news.serverOffsetMs (Town News rows, townNewsWatch.js),
// workshop.damage.<unit>, workshop.armor.<unit>, workshop.cargo.<ship> (upgrade levels the player has, workshopWatch.js),
// view.<building>.<figure> (Temple, Black Market, Trading Post, Embassy views, viewFactsWatch.js),
// player: research.done.<id>, research.points, research.perHour, research.scientists, research.area.<type>, upkeep.army, upkeep.fleet (research discount in %),
// player: finances.<figure> and transporters.<figure> (header of every reply), abroad.<town id> (Occupied Town window), movements.fleets (Trade Fleet), movements.troops
// (General's Troop movements), both with the arrival as a time,
// build.queue (upgrades waiting in the premium building queue: { count, items: [{ position, level }] }, queueWatch.js).
import { growthOf } from '../shared/growth.js';

// each cultural treaty in a town's museum is +50 satisfaction (proven: 13, 14 and 15 treaties = 650, 700, 750 in the Town Hall, 2027-01-02)
export const TREATY_BONUS = 50;

const known = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null && v !== undefined));

export function createTownFacts({ facts, academyLevel = () => null }) {
    const readWith = (id, wine = null) => ({ wineBonus: wine ?? facts.get(id, 'wine.bonus')?.value ?? null, treatyBonus: facts.get(id, 'culture.bonus')?.value ?? null });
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
            const culture = Number.isFinite(th.bonus?.treaties) ? th.bonus.treaties : null;
            facts.put(id, { 'culture.bonus': culture, 'wine.bonus': wine, 'happiness.mood': th.mood || null, 'growth.perHour': th.growth }, { source: 'townHall', at, batch });
            facts.put(id, { 'happiness.satisfaction': th.satisfaction }, { source: 'townHall', at, batch, meta: readWith(id, wine) });
            facts.put(id, { 'scientists.count': th.scientists, 'workers.wood': th.woodWorkers, 'workers.luxury': th.specialWorkers, 'workers.priests': th.priests }, { source: 'townHall', at, batch });
            // everything the view said, as one group (get.city.townHall); a value this sighting does not give stays
            const had = facts.get(id, 'townHall.figures')?.value, { bonus, partial, ...figures } = th;
            facts.put(id, { 'townHall.figures': { ...had, ...known(figures), bonus: { ...had?.bonus, ...known(bonus) } } }, { source: 'townHall', at, batch });
        },
        premiumCitizens(towns, own, at) {
            for (const [id, v] of Object.entries(towns || {})) if (own(id)) {
                facts.put(id, { 'happiness.satisfaction': v.satisfaction }, { source: 'premium', at, meta: readWith(id) });
                facts.put(id, { 'growth.perHour': v.growth }, { source: 'premium', at });
                w.scientists(id, { count: v.scientists?.n, max: v.scientists?.max }, { source: 'premium', at });
            }
        },
        premiumWine(towns, own, at) { for (const [id, v] of Object.entries(towns || {})) if (own(id)) facts.put(id, { 'wine.perHour': v.consumption }, { source: 'premium', at }); },
        // Museum > Distribute cultural goods (read, or a saved distribution): rows name the town by `id` or `town`
        moods(rows, idOfName, at, total = null) {
            if (Number.isFinite(total)) facts.put('player', { 'culture.total': total }, { source: 'museum', at });
            for (const { id: known, town, mood, treaties, max } of rows || []) {
                const id = known ?? idOfName(town);
                if (!id) continue;
                // the treaties and the museum's places (a saved distribution does not name them: the last seen stays)
                const places = Number.isFinite(max) ? max : facts.get(id, 'culture.treaties')?.value?.max ?? null;
                facts.put(id, { 'culture.bonus': Number.isFinite(treaties) ? treaties * TREATY_BONUS : null, 'culture.treaties': Number.isFinite(treaties) ? { given: treaties, max: places } : null, 'happiness.mood': mood }, { source: 'museum', at });
            }
        },
        // `source` 'academy' (reply or window), 'order' (an accepted Confirm) or 'premium'
        scientists(id, { count = null, max = null }, opts) {
            const level = academyLevel(id);
            facts.put(id, { 'scientists.count': count }, opts);
            facts.put(id, { 'scientists.max': max }, { ...opts, meta: Number.isFinite(level) ? { level } : null });
        },
        // an accepted Save of the Town Hall
        workers(id, { wood = null, luxury = null, scientists = null, priests = null }, opts) {
            facts.put(id, { 'workers.wood': wood, 'workers.luxury': luxury, 'workers.priests': priests }, opts);
            w.scientists(id, { count: scientists }, opts);
        },
        training(id, kind, batches, opts) { facts.put(id, { [`training.${kind}`]: batches }, { ...opts, batch: true }); },
        units(id, kind, counts, opts) { facts.put(id, { [`units.${kind}`]: counts }, { ...opts, batch: true }); },
        shrine(rows, opts) { facts.put('player', { 'shrine.worship': rows }, opts); },
        seedShrine(saved) { if (saved?.rows?.length && !facts.get('player', 'shrine.worship')) w.shrine(saved.rows, { source: 'saved', at: saved.seenAt || 0 }); },
        news(lists, opts) { facts.put('player', Object.fromEntries(Object.entries(lists).map(([k, v]) => [`news.${k}`, v])), opts); },
        workshop(levels, opts) {
            facts.put('player', Object.fromEntries(Object.entries(levels).flatMap(([kind, list]) => Object.entries(list || {}).map(([code, n]) => [`workshop.${kind}.${code}`, n]))), opts);
        },
        seedWorkshop(saved) {
            if (saved && !Object.keys(facts.all('player')).some(k => k.startsWith('workshop.'))) w.workshop({ damage: saved.damage, armor: saved.armor, cargo: saved.cargo }, { source: 'saved', at: saved.seenAt || 0 });
        },
        building(id, key, figures, opts) { facts.put(id, Object.fromEntries(Object.entries(figures).map(([k, v]) => [`view.${key}.${k}`, v])), opts); },
        upkeep({ army, fleet } = {}, opts) { facts.put('player', { 'upkeep.army': army, 'upkeep.fleet': fleet }, opts); },
        researchFlags(flags, opts) { facts.put('player', Object.fromEntries(Object.entries(flags).map(([id, has]) => [`research.done.${id}`, !!has])), opts); },
        // a Research Advisor reply
        research(r, opts) {
            w.researchFlags(Object.fromEntries((r.list || []).map(x => [x.id, x.state === 'done'])), opts);
            facts.put('player', {
                'research.points': r.points, 'research.perHour': r.perHour, 'research.scientists': r.scientists,
                ...Object.fromEntries((r.areas || []).map(a => [`research.area.${a.type}`, { next: a.next, cost: a.cost, endsAt: a.end ? a.end * 1000 : null }]))
            }, opts);
        },
        // the player's figures in the header; a figure the header lacks (null) leaves the stored one
        headerPlayer(player, transporters, at) {
            facts.put('player', Object.fromEntries([...Object.entries(player || {}).map(([k, v]) => [`finances.${k}`, v]), ...Object.entries(transporters || {}).map(([k, v]) => [`transporters.${k}`, v])]), { source: 'header', at, batch: true });
        },
        // fleets: toMovements(...).fleets; troops: the events of parseTroopMovements (seconds left, turned into the arrival time here)
        fleets(fleets, at) { facts.put('player', { 'movements.fleets': fleets }, { source: 'tradeFleet', at }); },
        troops(events, at) { facts.put('player', { 'movements.troops': (events || []).map(({ inSec, ...e }) => ({ ...e, arriveAt: Number.isFinite(inSec) ? at + inSec * 1000 : null })) }, { source: 'troopMovements', at }); },
        // the "Occupied Town" window of one foreign town (parseAbroad): our units there, and the garrison
        abroad({ cityId, ...seen }, at) { facts.put('player', { [`abroad.${cityId}`]: seen }, { source: 'occupiedTown', at }); },
        // the inside of a foreign town (city view of an occupied town, or through a spy): its buildings
        foreignTown({ city, buildings }, at) {
            if (!city?.id) return;
            facts.put('player', { [`foreign.${city.id}`]: { name: city.name ?? null, ownerId: city.ownerId ?? null, buildings: (buildings || []).map(b => ({ type: b.type, slot: b.slot, level: b.level, underConstruction: !!b.underConstruction })) } }, { source: 'foreignCity', at });
        },
        // TNT sent goods or ordered units from a town whose reply is not read: the stored stock is lowered until the game is seen again
        // (worked out by TNT, so its source is 'sent'; a town never seen stays unknown)
        spent(id, amounts, at) {
            const cur = facts.get(id, 'city.resources');
            if (!cur) return;
            const next = { ...cur.value };
            for (const [k, v] of Object.entries(amounts || {})) if (Number.isFinite(next[k]) && v > 0) next[k] = Math.max(0, next[k] - Math.floor(v));
            facts.put(id, { 'city.resources': next }, { source: 'sent', at });
        },
        // a Town Hall view gives the town's population and free citizens as well
        population(id, th, at) {
            const cur = facts.get(id, 'city.resources');
            if (!cur || !th) return;
            const next = { ...cur.value, ...(Number.isFinite(th.occupied) ? { population: th.occupied } : {}), ...(Number.isFinite(th.citizens) ? { citizens: th.citizens } : {}) };
            facts.put(id, { 'city.resources': next }, { source: 'townHall', at, batch: true });
        },
        // take over the training queues earlier versions kept
        seedTraining(records) {
            for (const [id, byKind] of Object.entries(records || {})) for (const kind of ['army', 'fleet']) {
                const r = byKind?.[kind];
                if (Array.isArray(r?.batches) && !facts.get(id, `training.${kind}`)) w.training(id, kind, r.batches, { source: 'saved', at: r.seenAt || 0 });
            }
        },
        // the "Needed for level N" box of one building slot (get.city.upgradeCosts); the other slots stay as seen
        upgradeCost(id, position, entry, at) {
            if (!entry) return;
            facts.put(id, { 'build.costs': { ...facts.get(id, 'build.costs')?.value, [position]: entry } }, { source: 'window', at });
        },
        // TNT sent goods from a town: these building slots can no longer pay their next level (until the town is seen again)
        cleared(id, positions, at) {
            if (!positions?.length) return;
            facts.put(id, { 'build.cleared': { ...facts.get(id, 'build.cleared')?.value, ...Object.fromEntries(positions.map(p => [p, at])) } }, { source: 'sent', at });
        },
        queue(id, queue, opts) { facts.put(id, { 'build.queue': queue }, opts); },
        seedCulture(museum) {
            if (Number.isFinite(museum?.totalTreaties) && !facts.get('player', 'culture.total')) facts.put('player', { 'culture.total': museum.totalTreaties }, { source: 'saved', at: museum.seenAt || 0 });
        },
        // First start with the data store: take over what earlier versions kept in the town records. What is already in the store is left alone.
        seed(cities) {
            for (const [id, c] of Object.entries(cities || {})) {
                const isNew = !facts.has(id);   // queue and scientists joined the store later than the rest, so they are asked for by themselves
                if (Array.isArray(c?.buildQueue?.items) && !facts.get(id, 'build.queue')) facts.put(id, { 'build.queue': { count: c.buildQueue.items.length, items: c.buildQueue.items } }, { source: 'saved', at: c.buildQueue.seenAt || 0 });
                if (!c) continue;
                const th = c.townHall || {}, tv = c.tavern || {}, last = c.lastUpdate || 0, hallAt = th.seenAt || 0;
                const put = (values, at, meta = null) => facts.put(id, values, { source: 'saved', at: at || 0, meta });
                const costs = Object.values(c.buildingCosts || {});
                if (costs.length && !facts.get(id, 'build.costs')) put({ 'build.costs': c.buildingCosts }, Math.max(...costs.map(e => e.seenAt || 0)));
                if (!facts.get(id, 'townHall.figures') && hallAt && (Number.isFinite(th.netGold) || Number.isFinite(th.housing))) {
                    const { seenAt, moodAt, premiumAt, estimated, ...figures } = th;
                    put({ 'townHall.figures': figures }, hallAt);
                }
                if (!facts.get(id, 'scientists.count')) put({ 'scientists.count': th.scientists ?? c.academy?.scientists }, Math.max(hallAt, c.academy?.seenAt || 0));
                if (!facts.get(id, 'scientists.max')) put({ 'scientists.max': c.academy?.maxScientists }, c.academy?.seenAt);
                const ct = c.culturalTreaties;   // treaties noted before they were a field of their own
                if (Number.isFinite(ct?.given)) put({ 'culture.bonus': ct.given * TREATY_BONUS }, ct.seenAt);
                if (Number.isFinite(ct?.given) && !facts.get(id, 'culture.treaties')) put({ 'culture.treaties': { given: ct.given, max: ct.max ?? null } }, ct.seenAt);
                if (!isNew) continue;
                put({ 'wine.header': c.wineHeaderAtTavern, 'wine.perHour': c.wineSpending }, last);
                put({ 'wine.bonus': c.wineBonusNow ?? th.bonus?.wine }, c.wineBonusAt || hallAt);
                put({ 'happiness.satisfaction': th.satisfaction }, Math.max(hallAt, th.premiumAt || 0), { wineBonus: th.bonus?.wine ?? null, treatyBonus: th.bonus?.treaties ?? null, ...(th.estimated ? { estimated: true } : {}) });
                put({ 'happiness.mood': th.mood || null }, Math.max(hallAt, th.moodAt || 0));
                put({ 'happiness.mood': c.moodSeen?.mood }, c.moodSeen?.seenAt);
                put({ 'growth.perHour': growthOf(c) }, Math.max(hallAt, tv.growthAt || tv.seenAt || 0));
            }
        }
    };
    return w;
}
