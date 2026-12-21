// highscoreView.js: the Highscore window (a search or a list page of one category). Markup not recorded yet (2026-12-21): the parser is
// tolerant and shape based: the category comes from the selected option of the category <select>, a result row is a <tr> whose first cell
// is the position and whose other cells hold the name, the alliance and the points (the last cell is the actions icon, empty text).
// Pure, no game access. Returns null when the reply has no highscore view.
const strip = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&bull;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// "217,306", "324.89M", "1.2K" -> number (suffix values are rounded by the game, so they are approximate)
export function parsePoints(text) {
    const m = /^\s*([\d][\d,.\s]*?)\s*([kKmMbB])?\s*$/.exec(String(text ?? ''));
    if (!m) return null;
    const mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] || '').toLowerCase()] || 1;
    const n = m[2] ? Number(m[1].replace(/,/g, '')) : Number(m[1].replace(/[,.\s]/g, ''));
    return Number.isFinite(n) ? Math.round(n * mult) : null;
}
export function parseHighscore(tuples) {
    if (!Array.isArray(tuples)) return null;
    let html = null;
    for (const t of tuples) if (Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /highscore/i.test(String(t[1][0])) && typeof t[1][1] === 'string') html = t[1][1];
    return html === null ? null : parseHighscoreHtml(html);
}
// the same from the html of the window (a reply, or the page as it is on screen)
export function parseHighscoreHtml(html) {
    let category = null, label = null;
    const sel = [...html.matchAll(/<select\b[^>]*>([\s\S]*?)<\/select>/gi)].map(m => m[1]);
    for (const body of sel) {
        const opt = /<option\b[^>]*\bselected\b[^>]*>([\s\S]*?)<\/option>/i.exec(body);
        const full = /<option\b([^>]*\bselected\b[^>]*)>/i.exec(body);
        if (opt && full && /Total|score|point|builder|scien|military|gold|trader|resource|donat|pillag|capture|offens|defen|research|building/i.test(strip(body))) {
            label = strip(opt[1]); category = (/value="([^"]*)"/i.exec(full[1]) || [])[1] ?? label; break;
        }
    }
    const rows = [];
    for (const r of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
        const cells = [...r[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(c => strip(c[1].replace(/<i\b[^>]*>[\s\S]*?<\/i>/gi, '')));   // a player title is shown in italics in front of the name ("Point Hunter Piraten"): not part of the name
        if (cells.length < 3 || !/^\d[\d,.]*$/.test(cells[0])) continue;
        const rest = cells.slice(1).filter(Boolean);
        if (rest.length < 2) continue;
        const pointsRaw = rest[rest.length - 1];
        const points = parsePoints(pointsRaw);
        if (points === null) continue;
        rows.push({ pos: Number(cells[0].replace(/\D/g, '')), name: rest[0], ally: rest.length >= 3 ? rest[1] : '', points, pointsRaw });
    }
    return rows.length ? { category: category || 'unknown', label: label || category || 'unknown', rows } : null;
}
