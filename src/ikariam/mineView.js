// mineView.js: reads the Saw Mill / luxury mine view (changeView `resource` or `tradegood`, plus its updateTemplateData).
// The numbers are in the HTML and in template data: level, "Required for next Level" and "Available" (building material, a
// donation pool), workers and worker costs, the production breakdown (bonuses) and the table of players on the island.
// Language independent where possible: ids, classes, attribute names and digits; bonus labels are kept as the game shows them.
const digits = (s) => { const t = String(s ?? '').trim(); if (/[a-zA-Z]/.test(t)) return null; const d = t.replace(/\D/g, ''); return d === '' ? null : Number(d); };
const firstInt = (s) => { const m = /\d[\d,.]*/.exec(String(s ?? '')); return m ? Number(m[0].replace(/\D/g, '')) : null; };
const text = (s) => String(s ?? '').replace(/<[^>]*>/g, '').replace(/&bull;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const signed = (s) => { const m = /([+-])?\s*(\d+(?:\.\d+)?)\s*%/.exec(String(s ?? '')); return m ? (m[1] === '-' ? -1 : 1) * Math.round(Number(m[2]) * 100) / 100 + 0 : null; };   // the game sends float noise such as 14.000000000000002

// Returns { kind: 'wood'|'tradegood', level, required, available, cityId, workers, citizens, income, ratio, basic, total,
// bonuses: [{label, pct}], motivationEnd, players: [{name, town, level, workers, donated, own}] } or null.
export function parseMineView(view, html, template) {
    if ((view !== 'resource' && view !== 'tradegood') || typeof html !== 'string') return null;
    const tpl = template && typeof template === 'object' ? template : {};
    const level = digits((/<div class="center building_level">[\s\S]*?<p class="headline_huge bold">([^<]*)<\/p>/.exec(html) || [])[1]);
    // the two <ul class="resources"> after "Required for next Level" and "Available" (an upgrade in progress has neither)
    const heads = [...html.matchAll(/<h4 class="bold center">([^<]*)<\/h4>\s*<ul class="resources">\s*<li class="[^"]*">([^<]*)<\/li>/g)];
    const required = heads[0] ? digits(heads[0][2]) : null;
    const available = heads[1] ? digits(heads[1][2]) : null;
    if (level === null) return null;
    const cb = tpl.js_ResourceSlider?.slider?.callback_data || {};
    const bonuses = [];
    const table = /<table class="breakdown_table">([\s\S]*?)<\/table>/.exec(html);
    if (table) {
        for (const r of table[1].matchAll(/<tr>\s*<td[^>]*>([^<]*)<\/td>\s*<td([^>]*)>([^<]*)<\/td>\s*<\/tr>/g)) {
            const pct = signed(r[3]);
            // key from the value cell's id (language independent): js_resource_tooltip_god_bonus -> 'god', ..._adVideo_production_bonus -> 'adVideo'
            const id = (/id="js_resource_tooltip_([a-zA-Z_]+?)(?:_production)?_bonus"/.exec(r[2]) || [])[1];
            if (pct !== null) bonuses.push({ label: text(r[1]).replace(/:$/, '').trim(), pct, ...(id ? { key: { god: 'god', adVideo: 'adVideo', helios_tower: 'helios', premium: 'premium', server: 'server' }[id] || id } : {}) });
        }
    }
    const cd = tpl.videoOfferCountdown?.countdown;
    const players = [];
    for (const r of String(tpl.donationTableContainer || '').matchAll(/<tr class="([^"]*avatar[^"]*)">([\s\S]*?)<\/tr>/g)) {
        const cell = (c) => (new RegExp(`<td class="${c}[^"]*">([\\s\\S]*?)</td>`).exec(r[2]) || [])[1];
        players.push({
            name: text((/<span class=['"]avatarName['"]>([^<]*)<\/span>/.exec(r[2]) || [])[1]), town: text(cell('cityName')), level: firstInt(text(cell('cityLevel'))),
            workers: firstInt(text(cell('cityWorkers'))), donated: firstInt(text(cell('ownerDonation'))), own: /\bown\b/.test(r[1]),
            avatarId: digits((/avatarId=(\d+)/.exec(r[2]) || [])[1])   // the player's id from the profile link
        });
    }
    const num = (v) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : null);
    return {
        kind: view === 'resource' ? 'wood' : 'tradegood',
        level, required, available,
        cityId: digits((/name="cityId" value="(\d+)"/.exec(html) || [])[1]) || digits(tpl.cityIdFromUrl) || null,   // the page-load HTML carries cityId 0
        // the most workers this mine takes at its level = the slider's top end (field names assumed, first one present wins)
        maxWorkers: (() => { const sl = tpl.js_ResourceSlider?.slider || {}; for (const k of ['max_value', 'maxValue', 'upper_limit', 'max']) { const v = num(sl[k]); if (v !== null && v > 0) return v; } return null; })(),
        workers: num(tpl.valueWorkers), citizens: num(tpl.valueCitizens), income: num(tpl.valueWorkCosts),
        // a screen read from the page (not a reply) has no slider data: production = workers x (1 + the added bonuses)
        ratio: num(cb.production_ratio) ?? (bonuses.length ? 1 + bonuses.reduce((a, b) => a + b.pct, 0) / 100 : null), basic: num(tpl.js_resource_tooltip_basic_production?.text), total: num(tpl.js_resource_tooltip_total_production?.text),
        bonuses,
        motivationEnd: num(cd?.enddate),
        players
    };
}
