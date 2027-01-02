// townHallWatch.js: the workers set with the Town Hall's "Save". The reply brings no view, only template figures (read by observer.js) and the
// confirmation, so the numbers are noted from the form at the click and stored when the reply confirms them (recorded 2026-12-31: the request is
// function=workerPlan&screen=TownHall&wood=..&luxury=..&scientists=..&priests=..). A refused Save stores nothing.
import { parseWineReply as parseOrderReply } from './wine.js';

const ORDER_MS = 20000;   // how long a click waits for its reply
const FIELDS = ['wood', 'luxury', 'scientists', 'priests'];   // the form's names = the request's; the page markup of the inputs is not recorded
const num = (v) => { const t = String(v ?? '').replace(/\D/g, ''); return t === '' ? null : Number(t); };

// store(cityId, { wood, luxury, scientists, priests }, { source, at })
export function createTownHallWatch({ doc, currentCity, store, now = () => Date.now(), trace = () => {} }) {
    let pending = null;

    // the figures in the form that was submitted, or null when it is not the workers' form
    function read(form) {
        if (!doc.getElementById('townHall')) return null;
        const out = {};
        for (const k of FIELDS) out[k] = num(form?.elements?.namedItem(k)?.value);
        out.scientists ??= num(doc.getElementById('inputScientists')?.value);
        return out.scientists === null ? null : out;
    }

    function submit(form) {
        const city = currentCity(), workers = city ? read(form) : null;
        if (!workers) return;
        trace('Save clicked', { city, ...workers });
        pending = { cityId: city, workers, at: now() };
    }

    function click(target) {
        const b = target?.closest?.('input,button');
        if (b && b.type === 'submit') submit(b.form);
    }

    // every reply, after the observer has read it
    function reply(tuples) {
        if (!pending || !Array.isArray(tuples)) return;
        const figures = tuples.find(t => Array.isArray(t) && t[0] === 'updateTemplateData' && t[1]?.js_TownHallMaxInhabitants !== undefined);
        if (!figures || !tuples.some(t => Array.isArray(t) && t[0] === 'provideFeedback')) return;
        const p = pending;
        pending = null;
        const ok = parseOrderReply(tuples).ok;
        trace('Save reply', { ok, waiting: p.workers, template: JSON.stringify(Object.fromEntries(Object.entries(figures[1]).filter(([k]) => /Graph(Citizens|WoodWorkers|SpecialWorkers|Scientists|Priests)$/.test(k)))).slice(0, 600) });
        if (ok && now() - p.at <= ORDER_MS && p.cityId === currentCity()) store(p.cityId, p.workers, { source: 'order', at: now() });
    }

    function start() {
        doc.addEventListener('click', (e) => click(e.target), true);
        doc.addEventListener('submit', (e) => submit(e.target), true);
        return true;
    }
    return { start, click, submit, reply };
}
