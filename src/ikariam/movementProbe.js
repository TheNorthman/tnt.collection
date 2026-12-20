// movementProbe.js: dev-only diagnostics for "what does the game tell us about transports that are on their way".
// Nothing here changes behaviour; the results only go into the dev report (tnt.debug.report), so the real data shape can be seen
// before a parser is written. Pure helpers, game objects are passed in.
const KEY = /transport|movement|fleet|merchant|cargo|arriv|journey|shipping|trade(?!r)/i;

// Finds object paths whose key looks like a movement key; returns [{ path, value }] with values cut to `max` characters.
export function scanKeys(root, { maxDepth = 7, max = 600, limit = 40 } = {}) {
    const out = [], seen = new WeakSet();
    const walk = (o, path, depth) => {
        if (!o || typeof o !== 'object' || out.length >= limit || depth > maxDepth || seen.has(o)) return;
        seen.add(o);
        for (const k of Object.keys(o)) {
            let v; try { v = o[k]; } catch { continue; }
            if (typeof v === 'function') continue;
            if (KEY.test(k)) { let s; try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch { s = String(v); } out.push({ path: `${path}.${k}`, value: String(s).replace(/\s+/g, ' ').slice(0, max) }); if (out.length >= limit) return; }
            else walk(v, `${path}.${k}`, depth + 1);
        }
    };
    walk(root, '', 0);
    return out;
}

// One reply: the Trade Fleet view HTML (collapsed whitespace, cut) and every movement-looking key in the data blocks.
export function probeReply(tuples, htmlMax = 20000) {
    const found = { navyHtml: null, keys: [] };
    for (const t of Array.isArray(tuples) ? tuples : []) {
        if (!Array.isArray(t)) continue;
        const [method, params] = t;
        if (method === 'changeView' && Array.isArray(params) && params[0] === 'merchantNavy' && typeof params[1] === 'string') found.navyHtml = params[1].replace(/\s+/g, ' ').slice(0, htmlMax);
        else if ((method === 'updateGlobalData' || method === 'updateBackgroundData' || method === 'updateTemplateData') && params && typeof params === 'object') found.keys.push(...scanKeys(params).map(k => ({ method, ...k })));
    }
    return found;
}
