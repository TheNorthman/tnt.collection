// premiumView.js: the premium "Constructor's overview" (views premiumTradeAdvisor = Resources, premiumTradeAdvisorCitizens = Citizens,
// premiumTradeAdvisorBuildings = Building). It lists every own town in one table, so one reply refreshes all towns.
// Markup recorded 2026-12-24 (dev report): rows are <tr class="normal|alt">, the first cell links ?view=city&cityId=N, the cells carry a css class.
// Citizens tab cells in order: population "4800 / 4800", free living space, growth "0.00/h", satisfaction (class satisfaction_*), citizens,
// worker1 "893 / 893" (wood), worker2 (trade good), scientists, priests. The Total row has no city link and is skipped.
const rows = (html) => String(html || '').split(/<tr\b/i).slice(1);
const cells = (row) => [...row.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)].map(m => ({ attrs: m[1], text: m[2].replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() }));
const num = (s) => { const n = Number(String(s ?? '').replace(/[^\d.\-]/g, '')); return Number.isFinite(n) && /\d/.test(String(s ?? '')) ? n : null; };
const pair = (s) => { const m = /(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)/.exec(String(s || '')); return m ? { n: num(m[1].replace(/,/g, '')), max: num(m[2].replace(/,/g, '')) } : null; };

// Citizens tab: { [cityId]: { population, maxPopulation, free, growth, satisfaction, citizens, wood:{n,max}, trade:{n,max}, scientists:{n,max}, priests:{n,max} } } or null
export function parsePremiumCitizens(html) {
    const h = String(html || '');
    if (!/id="populationOverview"/i.test(h)) return null;
    const out = {};
    for (const r of rows(h)) {
        const id = /cityId=(\d+)/i.exec(r); if (!id) continue;
        const c = cells(r); if (c.length < 10) continue;   // the city cell and nine figures
        const pop = pair(c[1].text), sat = num(c[4].text);
        out[id[1]] = {
            population: pop ? pop.n : null, maxPopulation: pop ? pop.max : null, free: num(c[2].text), growth: num(c[3].text),
            satisfaction: sat, citizens: num(c[5].text),
            wood: pair(c[6].text), trade: pair(c[7].text), scientists: pair(c[8].text), priests: pair(c[9].text)
        };
    }
    return Object.keys(out).length ? out : null;
}

// Resources tab, when the Wine type is chosen (the header cell id js_wine_consumption_header exists for every type, so the selected option decides):
// { type: 'wine', towns: { [cityId]: { consumption } } } with the wine served per hour of every town ("236/h"), else null
export function parsePremiumWine(html) {
    const h = String(html || '');
    if (!/id="resourceOverview"/i.test(h)) return null;
    const sel = /<option\b[^>]*value="([^"]*)"[^>]*selected="selected"/i.exec(h);
    if (!sel || sel[1] !== '1') return null;
    const towns = {};
    for (const m of h.matchAll(/id="js_city(\d+)_consumption"[^>]*>\s*([^<]*)</gi)) { const v = num(m[2].replace(/,/g, '')); if (v !== null && /\/h/.test(m[2])) towns[m[1]] = { consumption: v }; }
    return Object.keys(towns).length ? { type: 'wine', towns } : null;
}
