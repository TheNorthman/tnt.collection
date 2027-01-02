// viewFactsWatch.js: the last views read from the page: the Temple, Black Market, Trading Post and Embassy figures, the upkeep discount of the
// Finances screen and the researches a unit's help page names. Read when the page has stopped changing for a moment after being drawn.
// Fields that the player can type into (priests, Own Offers) are read once per opening: what is typed before Confirm is not a value.
// "Confirm": they are noted at the click and stored when the game's reply confirms it. A refused Confirm stores nothing.
import { parseBuildingText, parseOffers } from '../shared/buildingFacts.js';
import { parseResearchFlags } from '../shared/unitAvailability.js';
import { parseWineReply as parseOrderReply } from './wine.js';

const ORDER_MS = 20000;   // how long a click waits for its reply

const BUILDINGS = ['temple', 'blackMarket', 'branchOffice', 'embassy', 'branchOfficeOwnOffers'];

// store: { building(cityId, key, figures, opts), priests(cityId, n, opts), upkeep({army, fleet}, opts), research(flags, opts) }
// seen(what, data) tells the rest of TNT: 'building' { cityId, key, at }, 'research' {}, 'upkeep' {}
export function createViewFactsWatch({ doc, currentCity, store, seen = () => {}, now = () => Date.now(), trace = () => {}, later = (fn) => setTimeout(fn, 300), cancel = (t) => clearTimeout(t) }) {
    let pending = null;   // a Confirm click waiting for its reply: { cityId, view, value, at }
    let armed = null, timer = null, flagsKey = '';   // armed = { view, cityId, typed, key }

    function open(view) {
        armed = BUILDINGS.includes(view) || view === 'finances' ? { view, cityId: null, typed: false, key: '' } : null;
        changed();
    }
    function changed() {
        if (timer !== null) cancel(timer);
        timer = later(() => { timer = null; try { check(); } catch (e) { trace('read failed', { error: e.message }); } });
    }
    // the number of priests is the value of the number field next to "Confirm" (markup not recorded)
    function priestsField() {
        const root = doc.getElementById('mainview') || doc;
        // the Confirm is a button with a value, not page text: look for it in the field's form, else near the field
        const confirms = (box) => !!box?.querySelector?.('input[type="submit"], button[type="submit"], input[value="Confirm"]') || /Confirm/i.test(box?.innerText || '');
        return root.querySelector('input[id*="riest" i], input[name*="riest" i]') || [...root.querySelectorAll('input[type="text"], input:not([type])')].find(i => /^\d+$/.test(String(i.value).trim()) && confirms(i.form || i.closest('div')?.parentElement)) || null;
    }
    const numberIn = (inp) => (inp && String(inp.value).trim() !== '' ? Number(String(inp.value).replace(/,/g, '')) : NaN);

    // a click on the Confirm of the typed fields (not another button of the view, such as the miracle's)
    function click(target) {
        const b = target?.closest?.('input,button,a,.button');
        const view = armed?.view, city = currentCity();
        if (!b || !city || (view !== 'temple' && view !== 'branchOfficeOwnOffers')) return;
        if (!(b.type === 'submit' || /confirm/i.test(`${b.value || ''} ${b.textContent || ''}`))) return;
        let value = null;
        if (view === 'temple') {
            const inp = priestsField(), n = numberIn(inp);
            if (inp && (!inp.form || inp.form === b.form) && Number.isFinite(n) && n >= 0) value = n;
        } else value = parseOffers(doc, doc.body.innerText || '');
        if (value === null) return;
        trace('Confirm clicked', { city, view, value });
        pending = { cityId: city, view, value, at: now() };
    }

    // every reply, after the observer has read it
    function reply(tuples) {
        if (!pending || !Array.isArray(tuples) || !tuples.some(t => Array.isArray(t) && t[0] === 'provideFeedback')) return;
        const p = pending;
        pending = null;
        const ok = parseOrderReply(tuples).ok, at = now();
        trace('Confirm reply', { ok, waiting: p });
        if (!ok || at - p.at > ORDER_MS || p.cityId !== currentCity()) return;
        if (p.view === 'temple') store.priests(p.cityId, p.value, { source: 'order', at });
        else { store.building(p.cityId, 'branchOffice', p.value, { source: 'order', at }); seen('building', { cityId: p.cityId, key: 'branchOffice', at }); }
        changed();   // the view's other figures follow the change
    }

    function building(at) {
        const city = currentCity();
        if (!city || (armed.cityId && armed.cityId !== city)) return;   // the view is of the town it was opened in
        armed.cityId = city;
        const offers = armed.view === 'branchOfficeOwnOffers', key = offers ? 'branchOffice' : armed.view;
        const text = doc.body.innerText || '';
        if (armed.view === 'temple' && !armed.typed) {
            const n = numberIn(priestsField());
            if (!Number.isFinite(n)) trace('priests field not found', { inputs: [...doc.querySelectorAll('input')].slice(0, 12).map(i => String(i.outerHTML).slice(0, 200)) });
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
        doc.addEventListener('click', (e) => click(e.target), true);
        changed();
        return true;
    }
    return { start, open, check, click, reply };
}
