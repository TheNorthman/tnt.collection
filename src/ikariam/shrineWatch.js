// shrineWatch.js: the Worship tab of the Gods' Shrine, read whenever it changes on screen (who worships which deity; one list for the player).
import { parseShrine } from '../shared/shrine.js';

// stored() -> the rows already in the store; store(rows, { source, at }) saves them
export function createShrineWatch({ doc, stored = () => null, store, now = () => Date.now(), trace = () => {} }) {
    function check() {
        if (!doc.querySelector('select.js_godSelect')) return;   // the tab is not there
        const rows = parseShrine(doc);
        if (!rows.length) return;   // nothing chosen, or not filled in yet: unknown never overwrites
        if (JSON.stringify(rows) === JSON.stringify(stored())) return;
        store(rows, { source: 'window', at: now() });
        trace('worship read', { rows });
    }
    function start() {
        if (typeof MutationObserver === 'undefined' || !doc.body) return false;
        new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
        doc.addEventListener('change', check, true);
        check();
        return true;
    }
    return { start, check };
}
