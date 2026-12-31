// townNewsWatch.js: the Mayor's Town News, read whenever it changes on screen: finished unit production, Cinetheatre bonuses and occupations.
// The rows are those of the page shown; a kind without a row on it keeps what was seen before.
import { parseUnitProduction, parseBonusNews, parseOccupationNews, serverOffsetMs } from '../shared/townNews.js';

// store({ production, bonuses, occupations, serverOffsetMs }, { source, at }) saves the lists that have rows; seen(at) tells that the news was read
export function createTownNewsWatch({ doc, store, seen = () => {}, now = () => Date.now(), trace = () => {} }) {
    let shown = null, last = '';

    function check() {
        const root = doc.getElementById('tradeAdvisor');
        if (!root) { shown = null; return; }
        const html = root.innerHTML, at = now();
        const lists = { production: parseUnitProduction(html), bonuses: parseBonusNews(html), occupations: parseOccupationNews(html) };
        if (!Object.values(lists).some(l => l.length)) return;
        // the game's clock (top bar) gives the time zone of the dates; null until it is on screen
        const offset = serverOffsetMs(doc.getElementById('GF_toolbar')?.textContent || doc.body.textContent.slice(0, 4000), at);
        const key = JSON.stringify([lists, offset]);
        if (root === shown && key === last) return;
        shown = root; last = key;
        store({ ...Object.fromEntries(Object.entries(lists).filter(([, l]) => l.length)), serverOffsetMs: offset }, { source: 'window', at });
        trace('news read', { production: lists.production.length, bonuses: lists.bonuses.length, occupations: lists.occupations.length, serverOffsetMs: offset });
        seen(at);
    }
    function start() {
        if (typeof MutationObserver === 'undefined' || !doc.body) return false;
        new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
        check();
        return true;
    }
    return { start, check };
}
