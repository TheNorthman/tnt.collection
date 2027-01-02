// tavernWatch.js: reads the open Tavern window when it changes, without waiting times.
//  - Window opened (reply or page load): the game's script picks the served level and writes its figures; that change is seen by a MutationObserver
//    and read at once. Reading stops at the player's first click or key press, because moving the slider only shows a preview.
//  - "Cheers!": the chosen level is noted at the click and stored when the game's reply confirms it. A refused order stores nothing. The window is
//    read again after a confirmed order, also when the reply does not draw it anew: what it shows then is the game's own state.
// A window belongs to the town that was current when it appeared; after a town switch it is ignored until it is drawn again.
import { readServedWine, readServedBonus, readServedMood, isCheersClick } from './tavernView.js';
import { parseWineForm, parseWineReply } from './wine.js';

const ORDER_MS = 20000;   // how long a click waits for its reply

export function createTavernWatch({ doc, currentCity, known, store, now = () => Date.now(), later = (fn, ms) => setTimeout(fn, ms), trace = () => {} }) {
    let win = null;       // { el, cityId, touched, last, form }
    let form = null;      // the levels of the last Tavern reply: { cityId, perHour[], satPerWine[] }
    let pending = null;   // a Cheers! click waiting for its reply: { cityId, level, perHour, at }
    const levelOf = (el) => { const n = Number(el.selectedOptions?.[0]?.value); return Number.isInteger(n) ? n : null; };

    function check() {
        const el = doc.getElementById('wineAmount');
        if (!el) { win = null; return; }
        const city = currentCity();
        if (!city) return;   // page still loading: the next change of the page checks again
        if (!win || win.el !== el) {
            win = { el, cityId: city, touched: false, last: null, form: form && form.cityId === city ? form : null };
            later(check, 1500);   // the choice in the list can change without a change of the page that an observer sees
        }
        if (win.touched || win.cityId !== city) return;
        const perHour = readServedWine(doc);
        if (perHour === null) return;
        // "No wine" is also what the list shows before the game's script ran: it never overrules a known serving (a real 0 comes from Cheers! or the header)
        if (perHour === 0 && known(city) > 0) return;
        const level = levelOf(el), shown = readServedBonus(doc);
        const listed = win.form && level !== null ? win.form.satPerWine[level] ?? null : null;
        const bonus = listed ?? (shown !== null && (shown > 0) === (perHour > 0) ? shown : null);
        const mood = win.form ? null : readServedMood(doc);   // a reply brings its own smiley; a window of the page load has only this one
        const key = JSON.stringify([perHour, bonus, mood]);
        if (win.last === key) return;
        win.last = key;
        trace('window read', { city, level, perHour, bonus, shown, mood });
        store(city, { perHour, bonus, mood }, { source: 'tavern', at: now() });
    }

    function input() { if (win) win.touched = true; }

    function click(target) {
        const el = doc.getElementById('wineAmount'), city = currentCity();
        if (!el || !city || !isCheersClick(target)) return;
        const perHour = readServedWine(doc);
        trace('Cheers! clicked', { city, level: levelOf(el), perHour, shown: readServedBonus(doc) });
        pending = perHour === null ? null : { cityId: city, level: levelOf(el), perHour, at: now() };
    }

    // every reply, after the observer has read it (the current town is the reply's town)
    function reply(tuples) {
        if (!Array.isArray(tuples)) return;
        const drawn = tuples.some(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === 'tavern');
        const ofTavern = drawn || tuples.some(t => Array.isArray(t) && t[0] === 'updateTemplateData' && t[1] && t[1].citySatisfaction);
        if (!ofTavern) return;
        const city = currentCity();
        if (drawn) { const f = parseWineForm(tuples); form = f && city ? { ...f, cityId: city } : null; win = null; }   // drawn again: what it shows now is the game's own state
        const answered = tuples.some(t => Array.isArray(t) && t[0] === 'provideFeedback'), ok = answered && parseWineReply(tuples).ok;
        trace('Tavern reply', { city, drawn, levels: form ? form.max : null, answered, ok, waiting: pending });
        if (ok) win = null;
        if (!pending) return;
        const p = pending;
        if (now() - p.at > ORDER_MS || p.cityId !== city) { pending = null; return; }
        if (!answered) return;
        pending = null;
        if (!ok) return;
        store(p.cityId, { perHour: p.perHour, bonus: form && p.level !== null ? form.satPerWine[p.level] ?? null : null }, { source: 'order', at: now() });
        later(check, 0);   // the window as the game left it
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
