// academyWatch.js: the scientists of a town, read from the Academy window without waiting times.
//  - An Academy opened by a reply brings its slider with it (observer.js, `academy.updated`): the window itself is not read then.
//  - An Academy that is part of the page load has no reply: the window is read when it changes, until the player's first click or key press, because
//    moving the slider only shows a preview.
//  - "Confirm": the number is noted at the click and stored when the game's reply confirms it. A refused order stores nothing.
import { parseWineReply as parseOrderReply } from './wine.js';

const ORDER_MS = 20000;   // how long a click waits for its reply
const num = (v) => { const t = String(v ?? '').replace(/\D/g, ''); return t === '' ? null : Number(t); };

// slider(): the game's slider object { actualValue, maxValue } or null; known(cityId): the stored number; store(cityId, { count, max }, { source, at })
export function createAcademyWatch({ doc, currentCity, known, slider, store, now = () => Date.now(), later = (fn, ms) => setTimeout(fn, ms), trace = () => {} }) {
    let win = null;        // { el, cityId, touched, last }
    let byReply = false;   // the next window comes from a reply
    let pending = null;    // a Confirm click waiting for its reply: { cityId, count, at }
    // the Town Hall window has a field of the same name, so the Academy window has to be there
    const field = () => (doc.getElementById('academy') ? doc.getElementById('inputScientists') : null);

    function check() {
        const el = field();
        if (!el) { win = null; return; }
        const city = currentCity();
        if (!city) return;   // page still loading: the next change of the page checks again
        if (!win || win.el !== el) {
            win = { el, cityId: city, touched: byReply, last: null };
            byReply = false;
            if (!win.touched) later(check, 1500);   // the field can change without a change of the page that an observer sees
        }
        if (win.touched || win.cityId !== city) return;
        const s = slider(), count = num(doc.getElementById('valueWorkers')?.textContent) ?? num(el.value);
        // 0 is also what the window shows before the game's script ran: it counts only when the slider says so too
        if (count === null || (count === 0 && known(city) > 0 && num(s?.actualValue) !== 0)) return;
        const max = num(s?.maxValue), key = `${count}/${max}`;
        if (win.last === key || (max !== null && count > max)) return;
        win.last = key;
        trace('window read', { city, count, max });
        store(city, { count, max }, { source: 'academy', at: now() });
    }

    function input() { if (win) win.touched = true; }

    function click(target) {
        const el = field(), city = currentCity(), b = target?.closest?.('input,button,a,.button');
        if (!el || !city || !b || !(b.id === 'inputWorkersSubmit' || /confirm/i.test(`${b.value || ''} ${b.textContent || ''}`))) return;
        const count = num(el.value);
        trace('Confirm clicked', { city, count });
        pending = count === null ? null : { cityId: city, count, at: now() };
    }

    // every reply, after the observer has read it
    function reply(tuples) {
        if (!Array.isArray(tuples)) return;
        const has = (m, f) => tuples.some(t => Array.isArray(t) && t[0] === m && f(t[1]));
        const drawn = has('changeView', p => Array.isArray(p) && p[0] === 'academy'), sliderSent = has('updateTemplateData', p => p && p.js_AcademySlider);
        if (!drawn && !sliderSent) return;
        if (drawn) {   // the page may already hold the new window, or get it later
            byReply = true;
            const el = field();
            if (el && win?.el !== el) check();
        }
        const answered = has('provideFeedback', () => true), ok = answered && parseOrderReply(tuples).ok, p = pending;
        trace('Academy reply', { drawn, sliderSent, answered, ok, waiting: p });
        if (!p) return;
        if (now() - p.at > ORDER_MS || p.cityId !== currentCity()) { pending = null; return; }
        if (!answered) return;
        pending = null;
        if (ok) store(p.cityId, { count: p.count }, { source: 'order', at: now() });
    }

    function start() {
        if (typeof MutationObserver === 'undefined' || !doc.body) return false;
        new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
        for (const type of ['pointerdown', 'keydown', 'wheel']) doc.addEventListener(type, input, { capture: true, passive: true });
        doc.addEventListener('click', (e) => click(e.target), true);
        check();
        return true;
    }
    return { start, check, input, click, reply };
}
