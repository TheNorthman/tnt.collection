// resourceInfo.js: pure helpers for the resource tooltips (no game access, unit tested).

export const RESOURCE_KEYS = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
// tradegood number of a city/island (producedTradegood, tradegoodType) -> resource key
export const TRADEGOOD_KEYS = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };

// Production of one resource of a stored city in units per second (the game's own unit; x3600 = per hour). 0 when the
// city does not produce it, null when the production was never seen.
export function productionPerSecond(city, key) {
    if (!city) return null;
    if (key === 'wood') return Number.isFinite(city.resourceProduction) ? city.resourceProduction : null;
    if (!Number.isFinite(city.tradegoodProduction)) return null;
    return TRADEGOOD_KEYS[city.producedTradegood] === key ? city.tradegoodProduction : 0;
}

// "3d 4h", "5h 12m", "7m", "<1m"
export function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '-';
    const m = Math.floor(seconds / 60);
    if (m < 1) return '<1m';
    const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${mm}m`;
    return `${mm}m`;
}

// Facts for the tooltip of one resource number. `now` in ms. The stock is the last seen value; the estimate adds what the
// production has made since then (capped at the capacity), so a city that was not visited for hours does not look empty.
export function resourceFacts(city, key, now = Date.now()) {
    const stock = Number.isFinite(city?.[key]) ? city[key] : null;
    const perSec = productionPerSecond(city, key);
    const capacity = Number.isFinite(city?.capacity?.[key]) ? city.capacity[key] : (key === 'wood' && Number.isFinite(city?.max) ? city.max : null);
    const seenAgo = Number.isFinite(city?.lastUpdate) ? Math.max(0, (now - city.lastUpdate) / 1000) : null;
    let estimate = null, secondsToFull = null;
    if (stock !== null && perSec !== null && perSec > 0 && seenAgo !== null) {
        estimate = stock + perSec * seenAgo;
        if (capacity !== null) {
            estimate = Math.min(estimate, capacity);
            secondsToFull = Math.max(0, (capacity - estimate) / perSec);
        }
    }
    return {
        stock, capacity, seenAgo, estimate, secondsToFull,
        perHour: perSec === null ? null : Math.round(perSec * 3600),
        per24h: perSec === null ? null : Math.round(perSec * 86400),
        produced: perSec !== null && perSec > 0,
        wineSpending: key === 'wine' && Number.isFinite(city?.wineSpending) ? city.wineSpending : null
    };
}

// Rows of the "Own production here" table of a mine tooltip: towns with identical per hour and per 24 h are combined
// into one row (names shortened to maxNames, then "..." and the count "(xN)"), plus a total over all towns.
// entries: [{ name, perHour, per24h }]. Returns { rows: [{ label, count, perHour, per24h }], total: { perHour, per24h } | null } (total only for 2+ towns).
export function groupProduction(entries, maxNames = 3) {
    const groups = [];
    for (const e of entries) {
        const g = groups.find(x => x.perHour === e.perHour && x.per24h === e.per24h);
        if (g) g.names.push(e.name || '?');
        else groups.push({ names: [e.name || '?'], perHour: e.perHour, per24h: e.per24h });
    }
    const rows = groups.map(g => {
        const shown = g.names.slice(0, maxNames).join(', ') + (g.names.length > maxNames ? ' ...' : '');
        return { label: g.names.length > 1 ? `${shown} (x${g.names.length})` : shown, count: g.names.length, perHour: g.perHour, per24h: g.per24h };
    });
    const total = entries.length > 1
        ? { perHour: entries.reduce((s, e) => s + (e.perHour || 0), 0), per24h: entries.reduce((s, e) => s + (e.per24h || 0), 0) }
        : null;
    return { rows, total };
}
