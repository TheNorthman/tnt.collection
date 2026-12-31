// viewFactsWatch.js: the last views read from the page: the Temple, Black Market, Trading Post and Embassy figures, the upkeep discount of the
// Finances screen and the researches a unit's help page names. Read when the page has stopped changing for a moment after being drawn.
// Fields that the player can type into (priests, Own Offers) are read once per opening: what is typed before Confirm is not a value.
import { parseBuildingText, parseOffers } from '../shared/buildingFacts.js';
import { parseResearchFlags } from '../shared/unitAvailability.js';

const BUILDINGS = ['temple', 'blackMarket', 'branchOffice', 'embassy', 'branchOfficeOwnOffers'];

// store: { building(cityId, key, figures, opts), priests(cityId, n, opts), upkeep({army, fleet}, opts), research(flags, opts) }
// seen(what, data) tells the rest of TNT: 'building' { cityId, key, at }, 'research' {}, 'upkeep' {}
export function createViewFactsWatch({ doc, currentCity, store, seen = () => {}, now = () => Date.now(), trace = () => {}, later = (fn) => setTimeout(fn, 300), cancel = (t) => clearTimeout(t) }) {
    let armed = null, timer = null, flagsKey = '';   // armed = { view, cityId, typed, key }

    function open(view) {
        armed = BUILDINGS.includes(view) || view === 'finances' ? { view, cityId: null, typed: false, key: '' } : null;
        changed();
    }
    function changed() {
        if (timer !== null) cancel(timer);
        timer = later(() => { timer = null; try { check(); } catch (e) { trace('read failed', { error: e.message }); } });
    }
    function building(at) {
        const city = currentCity();
        if (!city || (armed.cityId && armed.cityId !== city)) return;   // the view is of the town it was opened in
        armed.cityId = city;
        const offers = armed.view === 'branchOfficeOwnOffers', key = offers ? 'branchOffice' : armed.view;
        const text = doc.body.innerText || '';
        if (armed.view === 'temple' && !armed.typed) {
            // the number of priests is the value of the number field next to "Confirm" (markup not recorded)
            const root = doc.getElementById('mainview') || doc;
            const inp = root.querySelector('input[id*="riest" i], input[name*="riest" i]') || [...root.querySelectorAll('input[type="text"], input:not([type])')].find(i => /^\d+$/.test(String(i.value).trim()) && /Confirm/i.test(i.closest('div')?.parentElement?.innerText || ''));
            const n = inp && String(inp.value).trim() !== '' ? Number(String(inp.value).replace(/,/g, '')) : NaN;
            if (Number.isFinite(n) && n >= 0) { armed.typed = true; store.priests(city, n, { source: 'temple', at }); trace('priests read', { city, priests: n }); }
        }
        if (offers && armed.typed) return;
        const figures = offers ? parseOffers(doc, text) : parseBuildingText(armed.view, text);
        if (!figures || JSON.stringify(figures) === armed.key) return;
        armed.key = JSON.stringify(figures);
        if (offers) armed.typed = true;
        store.building(city, key, figures, { source: 'window', at });
        trace('building read', { city, key, figures });
        seen('building', { cityId: city, key, at });
    }
    function check() {
        const at = now();
        // a unit help page says which researches the player has (available / notAvailable)
        const help = doc.querySelector('.infoBoxContent a[href*="researchId="]') ? doc.querySelector('.infoBoxContent') : null;
        if (help) {
            const flags = parseResearchFlags(help.innerHTML), k = JSON.stringify(flags);
            if (Object.keys(flags).length && k !== flagsKey) { flagsKey = k; store.research(flags, { source: 'unitHelp', at }); seen('research', {}); }
        }
        if (!armed) return;
        if (armed.view !== 'finances') return building(at);
        // Basic Costs box: "- Research (28%)" under Troops, then "- Research (26%)" under Fleets
        const m = [...(doc.getElementById('mainview')?.textContent || '').matchAll(/Research \((\d+)%\)/g)].map(x => Number(x[1]));
        if (m.length < 2 || `${m[0]},${m[1]}` === armed.key) return;
        armed.key = `${m[0]},${m[1]}`;
        store.upkeep({ army: m[0], fleet: m[1] }, { source: 'finances', at });
        seen('upkeep', {});
    }
    function start() {
        if (typeof MutationObserver === 'undefined' || !doc.body) return false;
        new MutationObserver(changed).observe(doc.body, { childList: true, subtree: true });
        changed();
        return true;
    }
    return { start, open, check };
}
