// museumWatch.js: the distribution saved in Museum > Distribute cultural goods. The numbers are noted from the form at the click and passed on
// when the reply confirms them (recorded 2027-01-02: the request is action=culturalPossessions&function=assign&goodscity_<town id>=N for every
// town; the reply says "Your order was carried out"). A refused save passes nothing on.
import { parseWineReply as parseOrderReply } from './wine.js';

const ORDER_MS = 20000;   // how long a click waits for its reply

// seen([{ id, treaties }])
export function createMuseumWatch({ doc, isOwn, seen, now = () => Date.now(), trace = () => {} }) {
    let pending = null;

    function submit(form) {
        const towns = [];
        for (const el of Array.from(form?.elements || [])) {
            const id = /^goodscity_(\d+)$/.exec(el.name || '')?.[1];
            if (id && isOwn(id) && /^\d+$/.test(String(el.value).trim())) towns.push({ id, treaties: Number(el.value) });
        }
        if (!towns.length) return;
        trace('Save clicked', { towns });
        pending = { towns, at: now() };
    }

    function click(target) {
        const b = target?.closest?.('input,button');
        if (b && b.type === 'submit') submit(b.form);
    }

    // every reply, after the observer has read it
    function reply(tuples) {
        if (!pending || !Array.isArray(tuples)) return;
        if (!tuples.some(t => Array.isArray(t) && t[0] === 'provideFeedback')) return;
        const p = pending;
        pending = null;
        const ok = parseOrderReply(tuples).ok;
        trace('Save reply', { ok });
        if (ok && now() - p.at <= ORDER_MS) seen(p.towns);
    }

    function start() {
        doc.addEventListener('click', (e) => click(e.target), true);
        doc.addEventListener('submit', (e) => submit(e.target), true);
        return true;
    }
    return { start, click, submit, reply };
}
