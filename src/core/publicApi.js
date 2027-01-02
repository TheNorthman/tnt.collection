// publicApi.js: the door for other userscripts (step 5 of docs/architecture/api.md). Read only: they get the same getters and
// "something changed" events the TNT modules use, as copies, never the actions (tnt.ikariam.do) and never TNT's own objects.
// Off unless switched on in Options, because whatever is put on the page can be read by the game's own scripts too.
// Pure, unit tested: the page and the API are passed in.
export const API_VERSION = '1.0';
export const PUBLIC_NAME = 'tntCollection';
const EVENTS = ['ready', 'view.changed', 'city.changed', 'city.refreshed', 'island.refreshed', 'data.changed'];

const copy = (v) => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v);
function mirror(source) {
    const out = {};
    for (const [k, v] of Object.entries(source || {})) {
        if (typeof v === 'function') out[k] = (...args) => copy(v(...args));
        else if (v && typeof v === 'object') out[k] = mirror(v);
    }
    return Object.freeze(out);
}

export function createPublicApi({ get, is, bus, version, log = () => {} }) {
    const safe = (fn, ...args) => { try { fn(...args); } catch (e) { log(`an outside script's handler failed: ${e && e.message}`); } };
    const ready = () => is.ready() === true;
    return Object.freeze({
        apiVersion: API_VERSION,
        tntVersion: version,
        get: mirror(get),
        ready,
        // runs fn once the first picture of the game has been read, at once when that already happened
        onReady(fn) {
            if (typeof fn !== 'function') throw new TypeError('onReady(fn) needs a function');
            if (ready()) { safe(fn); return; }
            const un = bus.on('ikariam:ready', () => { un(); safe(fn); });
        },
        // name without the "ikariam:" prefix, one of EVENTS; returns a function that unsubscribes
        on(name, fn) {
            if (!EVENTS.includes(name) || typeof fn !== 'function') throw new Error(`on(name, fn): name is one of ${EVENTS.join(', ')}`);
            return bus.on(`ikariam:${name}`, (e) => safe(fn, copy(e.payload)));
        }
    });
}

// Puts the API on the page as window.tntCollection and says so with a "tntCollection:api" event on the document,
// for scripts that started before TNT did.
export function publish(page, doc, api) {
    page[PUBLIC_NAME] = api;
    doc.dispatchEvent(new page.CustomEvent(`${PUBLIC_NAME}:api`));
}
