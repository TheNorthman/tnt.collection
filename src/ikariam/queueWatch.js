// queueWatch.js: keeps each town's building queue in the data store (field build.queue = { count, items: [{ position, level }] }), without waiting times.
//  - The Building Construction List is read when it changes on screen. The links in it name the town, so it can never be filed under another one.
//  - The list is only there while the player has it open. When it is not, every reply about the town is used to drop entries that no longer wait
//    (queueView.js stillWaiting). While it is open the list itself decides.
import { parseQueueBox, queueBox, stillWaiting } from './queueView.js';

// isOwn(cityId); stored(cityId) -> fact or null; store(cityId, queue, { source, at }); town() -> { cityId, buildings, buildingsAt, costs } of the current own town or null
export function createQueueWatch({ doc, isOwn, stored, store, town, now = () => Date.now() }) {
    let last = null;   // what was read last: the box's countdown changes the page every second

    function check() {
        const el = queueBox(doc);
        if (!el) { last = null; return null; }
        const q = parseQueueBox(el.outerHTML);
        if (!q || !isOwn(q.cityId)) return null;   // page still loading (the town list is not known yet): checked again later
        const { cityId, ...queue } = q, key = JSON.stringify(q);
        if (key !== last) { last = key; store(cityId, queue, { source: 'list', at: now() }); }
        return cityId;
    }

    // after every reply, and once the first data of the page is known
    function seen() {
        const onScreen = check(), t = town();
        if (!t || String(t.cityId) === String(onScreen)) return;
        const fact = stored(t.cityId);
        if (!fact || !fact.value.items.length) return;
        const fresh = (at) => at >= fact.at;   // only what was seen after the queue was
        const needed = Object.fromEntries(Object.entries(t.costs || {}).filter(([, c]) => fresh(c.seenAt)).map(([pos, c]) => [pos, c.level]));
        const items = stillWaiting(fact.value.items, fresh(t.buildingsAt) ? t.buildings : null, needed);
        if (items !== fact.value.items) store(t.cityId, { count: items.length, items }, { source: 'reply', at: now() });
    }

    function start() {
        if (typeof MutationObserver === 'undefined' || !doc.body) return false;
        new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
        check();
        return true;
    }
    return { start, check, seen };
}
