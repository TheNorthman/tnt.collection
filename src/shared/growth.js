// Population growth per hour of a town. Two sources: the Town Hall view and the Tavern (two decimals). The figure read last wins; an older
// Tavern reading must not hide what the Town Hall shows now (Ronny, 2026-12-30). Pure, unit tested.
export function growthOf(city) {
    const th = city?.townHall, tv = city?.tavern;
    const hall = Number.isFinite(th?.growth), tavern = Number.isFinite(tv?.growth);
    if (hall && tavern) return (tv.growthAt ?? tv.seenAt ?? 0) > (th.seenAt ?? 0) ? tv.growth : th.growth;
    return tavern ? tv.growth : hall ? th.growth : null;
}
