// workshopWatch.js: the Workshop, read whenever it changes on screen: the upgrade levels the player has (one set for the player).
// Each unit's level is its own figure: a tab only lists some units, so the others keep what was seen before.
import { parseWorkshop } from '../shared/workshop.js';

// store({ damage, armor, cargo }, { source, at }) saves the levels on screen; seen() tells that new levels were read
export function createWorkshopWatch({ doc, store, seen = () => {}, now = () => Date.now(), trace = () => {} }) {
    let shown = null, last = '';

    function check() {
        const link = doc.querySelector('a[href*="StartWorkshopUpgrade"]');
        if (!link) { shown = null; return; }
        const boxes = [...new Set([...doc.querySelectorAll('a[href*="StartWorkshopUpgrade"]')].map(a => a.closest('.highlightbox')).filter(Boolean))];
        const levels = parseWorkshop(boxes.map(b => b.outerHTML).join(''));
        if (!levels) { trace('links on screen, no level read', { sample: (boxes[0] || link).outerHTML.slice(0, 700) }); return; }
        const key = JSON.stringify(levels);
        if (boxes[0] === shown && key === last) return;
        shown = boxes[0]; last = key;
        store(levels, { source: 'window', at: now() });
        trace('levels read', levels);
        seen();
    }
    function start() {
        if (typeof MutationObserver === 'undefined' || !doc.body) return false;
        new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
        check();
        return true;
    }
    return { start, check };
}
