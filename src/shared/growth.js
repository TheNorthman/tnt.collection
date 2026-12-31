// Population growth per hour of a town. Two sources: the Town Hall view and the Tavern (two decimals). The figure read last wins; an older
// Tavern reading must not hide what the Town Hall shows now (Ronny, 2026-12-30). Pure, unit tested.
// city.growthNow is the data store's figure (withFacts.js); the rest is for records from before it.
export function growthOf(city) {
    if (Number.isFinite(city?.growthNow)) return city.growthNow;
    const th = city?.townHall, tv = city?.tavern;
    const hall = Number.isFinite(th?.growth), tavern = Number.isFinite(tv?.growth);
    if (hall && tavern) return (tv.growthAt ?? tv.seenAt ?? 0) > (th.seenAt ?? 0) ? tv.growth : th.growth;
    return tavern ? tv.growth : hall ? th.growth : null;
}
