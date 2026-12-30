// wine.js: pure helpers for setting a town's wine serving (the Tavern's "Cheers!"). No game access, unit tested.
// Request and form recorded 2026-12-30, see docs/architecture/game-mechanics.md "Serving wine".

const tuplesOf = (reply) => {
    if (typeof reply !== 'string') return Array.isArray(reply) ? reply : null;
    try { const t = JSON.parse(reply); return Array.isArray(t) ? t : null; } catch { return null; }
};
const templateOf = (tuples) => Object.assign({}, ...tuples.filter(t => Array.isArray(t) && t[0] === 'updateTemplateData' && t[1] && typeof t[1] === 'object').map(t => t[1]));

// The view and its template values of a fetched reply: { html, template } or null
export function viewOf(reply, view) {
    const tuples = tuplesOf(reply);
    const hit = tuples?.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === view);
    return hit && typeof hit[1][1] === 'string' ? { html: hit[1][1], template: templateOf(tuples) } : null;
}

export function wineViewUrl({ view, cityId, position, token }) {
    const q = new URLSearchParams({ view, cityId: String(cityId), position: String(position), backgroundView: 'city', currentCityId: String(cityId), templateView: view, actionRequest: String(token ?? ''), ajax: '1' });
    return `/?${q.toString()}`;
}

// Tavern reply -> { perHour: [wine per hour of each level], max, satPerWine: [satisfied citizens of each level] } or null
export function parseWineForm(reply) {
    const v = viewOf(reply, 'tavern');
    if (!v) return null;
    const select = (/<select[^>]*id="wineAmount"[\s\S]*?<\/select>/.exec(v.html) || [])[0];
    if (!select) return null;
    const perHour = [];
    for (const m of select.matchAll(/<option\s+value="(\d+)"[^>]*>([\s\S]*?)<\/option>/g)) {
        const n = /(\d[\d.,]*)\s*Wine per hour/i.exec(m[2]);
        perHour[Number(m[1])] = n ? Number(n[1].replace(/[.,]/g, '')) : (Number(m[1]) === 0 ? 0 : null);
    }
    let params = v.template.load_js?.params;
    if (typeof params === 'string') { try { params = JSON.parse(params); } catch { params = null; } }
    const satPerWine = Array.isArray(params?.satPerWine) ? params.satPerWine.map(Number) : null;
    return perHour.length && satPerWine ? { perHour, max: perHour.length - 1, satPerWine } : null;
}

export function buildWineBody({ cityId, position, level, token }) {
    return new URLSearchParams({ action: 'CityScreen', function: 'assignWinePerTick', cityId: String(cityId), position: String(position), amount: String(level), backgroundView: 'city', currentCityId: String(cityId), templateView: 'tavern', actionRequest: String(token ?? ''), ajax: '1' }).toString();
}

// The game answers an accepted serving with feedback type 10. retry = surely not carried out (outdated request token).
export function parseWineReply(reply) {
    const tuples = tuplesOf(reply);
    if (!tuples) return { ok: false, text: 'unreadable reply' };
    const fb = tuples.find(t => Array.isArray(t) && t[0] === 'provideFeedback');
    const list = fb && Array.isArray(fb[1]) ? fb[1] : [];
    const text = list.map(x => x && x.text).filter(Boolean).join(' ');
    if (list.some(x => /WRONG_REQUEST_ID/i.test(x?.locakey || ''))) return { ok: false, retry: true, text: text || 'outdated request' };
    if (!list.length) return { ok: false, text: 'the game did not confirm it' };
    return { ok: list.every(x => x && x.type === 10), text };
}
