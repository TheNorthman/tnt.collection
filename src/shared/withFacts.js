// withFacts.js: lays the wine, happiness, building queue, scientists and worker figures of the API over a town (changes the object given; towns.js gives it a copy of the record). Pure, unit tested.
import { ACADEMY_PLACES } from '../ikariam/static/academy.js';

export function withFacts(city, wine, happiness, queue = null, scientists = null, workers = null) {
    if (queue) city.buildQueue = { count: queue.count, items: queue.items, seenAt: queue.observedAt };
    if (Number.isFinite(wine?.perHour)) city.wineSpending = wine.perHour;
    if (happiness) {
        const th = { ...(city.townHall || {}) };
        if (happiness.satisfaction !== null) { th.satisfaction = happiness.satisfaction; th.estimated = happiness.estimated; }
        if (happiness.mood) th.mood = happiness.mood;
        if (th.bonus && Number.isFinite(wine?.bonus)) th.bonus = { ...th.bonus, wine: wine.bonus };
        if (th.bonus && Number.isFinite(happiness.treatyBonus)) th.bonus = { ...th.bonus, treaties: happiness.treatyBonus };
        if (happiness.satisfaction !== null || happiness.mood) city.townHall = th;
        if (Number.isFinite(happiness.growth)) city.growthNow = happiness.growth;
    }
    if (scientists) {
        // the places in the Academy grow with its level: a number seen at another level is not shown as today's
        const level = city.buildings?.academy?.[0]?.level, old = Number.isFinite(level) && Number.isFinite(scientists.maxLevel) && level !== scientists.maxLevel;
        city.academy = { scientists: scientists.count, maxScientists: old ? null : scientists.max, seenAt: scientists.observedAt };
        if (scientists.count !== null) city.townHall = { ...(city.townHall || {}), scientists: scientists.count };
    }
    // the game's own figure for the places wins; until it is seen, the Academy's level tells
    const places = ACADEMY_PLACES[city.buildings?.academy?.[0]?.level];
    if (places && !Number.isFinite(city.academy?.maxScientists)) city.academy = { ...(city.academy || {}), maxScientists: places };
    for (const [from, to] of [['wood', 'woodWorkers'], ['luxury', 'specialWorkers'], ['priests', 'priests']]) if (Number.isFinite(workers?.[from])) city.townHall = { ...(city.townHall || {}), [to]: workers[from] };
    return city;
}
