// withFacts.js: copies the data store's wine, happiness and building queue figures into a town record (one way, changes the record). Pure, unit tested.
export function withFacts(city, wine, happiness, queue = null) {
    if (queue) city.buildQueue = { count: queue.count, items: queue.items, seenAt: queue.observedAt };
    if (Number.isFinite(wine?.perHour)) city.wineSpending = wine.perHour;
    if (happiness) {
        const th = { ...(city.townHall || {}) };
        if (happiness.satisfaction !== null) { th.satisfaction = happiness.satisfaction; th.estimated = happiness.estimated; }
        if (happiness.mood) th.mood = happiness.mood;
        if (th.bonus && Number.isFinite(wine?.bonus)) th.bonus = { ...th.bonus, wine: wine.bonus };
        if (happiness.satisfaction !== null || happiness.mood) city.townHall = th;
        if (Number.isFinite(happiness.growth)) city.growthNow = happiness.growth;
    }
    return city;
}
