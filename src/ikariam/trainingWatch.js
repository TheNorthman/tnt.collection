// trainingWatch.js: the Barracks / Shipyard window, read when it changes on screen: the units in training (side box "Construction queue") into
// training.army / training.fleet, and the figure under each unit (what is in the town) into units.army / units.fleet.
// A window belongs to the town that was current when it appeared. A queue is only taken from a complete window: every batch of the box readable,
// or no box while the unit figures are already filled in.
import { parseTrainingQueue, withTimes } from '../shared/trainingQueue.js';
import { ownedFromPage } from './unitsInTown.js';

const WINDOWS = { barracks: 'army', shipyard: 'fleet' };
// same queue: same units, ends within 20 s (the countdown is read at any moment of a second), both with or without a start.
// The running batch's progress bar is compared as well: the game fills it a moment after the page, and the start time comes from it.
const sameQueue = (a, b) => !!a && a.length === b.length && a.every((x, i) => JSON.stringify(x.units) === JSON.stringify(b[i].units) && Math.abs(x.endAt - b[i].endAt) < 20000 && !!x.startAt === !!b[i].startAt);

// store.training(cityId, kind, batches, opts), store.units(cityId, kind, counts, opts); seen(cityId, kind, at) tells that something new was read
export function createTrainingWatch({ doc, currentCity, store, seen = () => {}, now = () => Date.now(), trace = () => {}, watch = () => {} }) {
    let win = null;   // { node, cityId, kind, queue, counts, box }

    function check() {
        const id = Object.keys(WINDOWS).find(k => doc.getElementById(k));
        if (!id) { win = null; return; }
        const city = currentCity();
        if (!city) return;   // page still loading: the next change of the page checks again
        const kind = WINDOWS[id], node = doc.querySelector('[id*="UnitUnitsAvailable"]') || doc.getElementById(id);
        if (!win || win.node !== node || win.kind !== kind) win = { node, cityId: city, kind, queue: null, bars: '', counts: null, box: null };
        if (win.cityId !== city) return;
        const box = doc.getElementById('unitConstructionList'), counts = ownedFromPage(doc), at = now();
        const figures = Object.keys(counts).length > 0;
        if (box && win.box !== box) { win.box = box; watch(box, check); }   // the progress bar is filled by changing its style only
        const html = box ? box.outerHTML : '', parsed = parseTrainingQueue(html);
        const complete = box ? parsed.length === html.split(/class="unitConstructionBlock"/).length - 1 : figures;
        let news = false;
        if (complete) {
            const batches = withTimes(parsed, at);
            const bars = parsed.map(b => b.pct).join();
            if (bars !== win.bars || !sameQueue(win.queue, batches)) { win.bars = bars; win.queue = batches; store.training(city, kind, batches, { source: 'window', at }); news = true; }
        }
        if (figures && JSON.stringify(counts) !== win.counts) { win.counts = JSON.stringify(counts); store.units(city, kind, counts, { source: 'window', at }); news = true; }
        if (!news) return;
        trace('window read', { city, kind, counts, batches: complete ? win.queue : 'not complete' });
        seen(city, kind, at);
    }

    function start() {
        if (typeof MutationObserver === 'undefined' || !doc.body) return false;
        watch = (el, fn) => new MutationObserver(fn).observe(el, { subtree: true, attributes: true, attributeFilter: ['style'] });
        new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
        check();
        return true;
    }
    return { start, check };
}
