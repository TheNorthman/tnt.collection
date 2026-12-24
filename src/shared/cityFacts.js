// cityFacts.js: pure facts about one stored own city, shared by the tooltips (no game access, unit tested).
import { resourceFacts } from './resourceInfo.js';

// Amount of every resource a pillager cannot take: the Town gives 100, every warehouse level 480 (proven, game-mechanics.md "Warehouse").
// null when the city's warehouses were never seen.
export function warehouseSafe(city) {
    const list = city?.buildings?.warehouse;
    if (!Array.isArray(list) || !list.length) return null;
    return 100 + 480 * list.reduce((a, b) => a + (Number(b.level) || 0), 0);
}

// Wine: hourly production minus what the town uses (header wineSpendings, per hour is ASSUMED), and the hours until the stock is gone.
// null when the use per hour was never seen. hoursLeft is null when the net is not negative or the stock is unknown.
// incoming: wine on its way to the town (transports), counted as stock
export function wineOutlook(city, now = Date.now(), incoming = 0) {
    const f = resourceFacts(city, 'wine', now);
    if (!Number.isFinite(f.wineSpending) || f.wineSpending <= 0) return null;
    const prod = f.produced ? f.perHour : 0;
    const net = prod - f.wineSpending;
    const stock0 = f.estimate !== null ? f.estimate : f.stock;
    const stock = Number.isFinite(stock0) ? stock0 + (Number(incoming) || 0) : stock0;
    // coverHours: how long the stock lasts at the wine use alone (production ignored), the figure the runway bar shows
    return { net, stock, use: f.wineSpending, coverHours: Number.isFinite(stock) ? Math.max(0, stock / f.wineSpending) : null, hoursLeft: net < 0 && Number.isFinite(stock) ? Math.max(0, stock / -net) : null };
}
