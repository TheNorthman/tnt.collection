// donationShare.js: each player's share of everything donated to a mine (resource or trade good) on the island.
// Pure helpers, the DOM part lives in modules/viewTweaks/donationBars.js.
// rows: [{ donated }] one per PLAYER (the game prints the total once per player, a player's extra towns have no donation cell).
export function donationShares(rows) {
    const total = rows.reduce((a, r) => a + (Number.isFinite(r.donated) && r.donated > 0 ? r.donated : 0), 0);
    return rows.map(r => (total > 0 && r.donated > 0 ? (r.donated / total) * 100 : 0));
}
export function formatShare(pct) {
    if (!(pct > 0)) return '0%';
    return pct < 10 ? `${pct.toFixed(1)}%` : `${Math.round(pct)}%`;
}
