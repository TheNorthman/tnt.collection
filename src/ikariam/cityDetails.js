// cityDetails.js: the Info box of a town selected on the island view. Clicking a town loads changeView `cityDetails` (the box) and an
// updateTemplateData with js_selectedCity* values (recorded 2026-12-21; the field names are real, the value shape is read tolerantly:
// a plain string or an object with text/html/value). Pure parser, no game access.
const strip = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&bull;/g, ' ').replace(/\s+/g, ' ').trim();
const raw = (v) => {
    if (v == null) return '';
    if (typeof v === 'string' || typeof v === 'number') return strip(v);
    if (typeof v === 'object') { for (const k of ['text', 'html', 'value', 'innerHTML']) if (v[k] != null) return strip(v[k]); }
    return '';
};
const digits = (s) => { const t = String(s); if (/[a-zA-Z]/.test(t) && !/^\s*[\d.,\s]+$/.test(t)) return null; const d = t.replace(/\D/g, ''); return d === '' ? null : Number(d); };

// tuples: a whole reply ([method, params] list). Returns null when it holds no cityDetails view, else
// { name, level, ownerName, ownerTitle, allyName, score, builders, research, army, gold, noobMode, spies }
export function parseCityDetails(tuples) {
    if (!Array.isArray(tuples)) return null;
    let has = false, tpl = null;
    for (const t of tuples) {
        if (!Array.isArray(t)) continue;
        if (t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === 'cityDetails') has = true;
        if (t[0] === 'updateTemplateData' && t[1] && typeof t[1] === 'object' && 'js_selectedCityOwnerName' in t[1]) tpl = t[1];
    }
    if (!has || !tpl) return null;
    const g = (k) => raw(tpl[k]);
    const out = {
        name: g('js_selectedCityName') || null, level: digits(g('js_selectedCityLevel')),
        ownerName: g('js_selectedCityOwnerName') || null, ownerTitle: g('js_selectedCityOwnerTitle') || null, allyName: g('js_selectedCityAllyName') || null,
        score: digits(g('js_selectedCityScore')), builders: digits(g('js_selectedCityScoreBuildings')), research: digits(g('js_selectedCityScoreResearch')),
        army: digits(g('js_selectedCityScoreArmy')), gold: digits(g('js_selectedCityScoreGold')),
        noobMode: g('js_selectedCityNoobMode') || null, spies: digits(g('js_selectedCityActiveSpies'))
    };
    return out.ownerName ? out : null;
}
