// towns.js: the one place the tables, the tooltips and the shipping dialog get their own towns from (step 4 of docs/architecture/api.md).
// A town is its record with the API's figures laid over it: stock, storage capacity, production, wine, happiness, growth, scientists,
// workers and the building queue come from tnt.ikariam.get.*; the record only answers for what the API has not seen. Nothing is copied
// back into the record. Further figure groups move here one at a time.
import { tnt } from '../../core/tnt.js';
import { withFacts } from '../../shared/withFacts.js';

const GOODS = ['wood', 'wine', 'marble', 'crystal', 'sulfur', 'population', 'citizens'];
const last = new Map();   // id -> the object handed out last: the same object again while nothing changed, so callers can compare towns

function same(a, b) {
    const keys = Object.keys(b);
    return Object.keys(a).length === keys.length && keys.every(k => a[k] === b[k] || (typeof b[k] === 'object' && a[k] && b[k] && JSON.stringify(a[k]) === JSON.stringify(b[k])));
}

// One drawing asks for the same towns hundreds of times and every answer of the API is a fresh copy, so the API is asked once per
// run of the script: the answers are forgotten as soon as the current run ends, before anything new can arrive from the game.
const asked = new Map();
function figures(id) {
    let f = asked.get(String(id));
    if (!f) {
        if (!asked.size) queueMicrotask(() => asked.clear());
        const api = tnt.ikariam.get?.city;
        asked.set(String(id), f = { res: api?.resources?.(id), prod: api?.production?.(id), wine: api?.wine?.(id), happiness: api?.happiness?.(id), queue: api?.buildQueue?.(id), scientists: api?.scientists?.(id), workers: api?.workers?.(id) });
    }
    return f;
}

function fromApi(id, record) {
    if (!record) return record;
    const { res, prod, wine, happiness, queue, scientists, workers } = figures(id);
    const out = { ...record };
    const put = (key, value) => { if (Number.isFinite(value)) out[key] = value; };
    for (const k of GOODS) put(k, res?.[k]);
    const max = Object.entries(res?.max || {}).filter(([, v]) => Number.isFinite(v));
    if (max.length) out.capacity = { ...record.capacity, ...Object.fromEntries(max) };
    put('max', res?.max?.wood);
    put('resourceProduction', prod?.wood);
    put('tradegoodProduction', prod?.tradegood);
    withFacts(out, wine, happiness, queue, scientists, workers);
    const old = last.get(String(id));
    if (old && same(old, out)) return old;
    last.set(String(id), out);
    return out;
}

export const town = (id) => fromApi(id, tnt.data?.storage?.city?.[id]);
export const towns = () => Object.fromEntries(Object.entries(tnt.data.storage.city || {}).map(([id, record]) => [id, fromApi(id, record)]));
