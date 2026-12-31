// towns.js: the one place the tables, the tooltips and the shipping dialog get their own towns from (step 4 of docs/architecture/api.md).
// A town is its record with the API's figures laid over it: stock, storage capacity and production come from tnt.ikariam.get.*; the
// record only answers for what the API has not seen. Further figure groups move here one at a time.
import { tnt } from '../../core/tnt.js';

const GOODS = ['wood', 'wine', 'marble', 'crystal', 'sulfur', 'population', 'citizens'];
const last = new Map();   // id -> the object handed out last: the same object again while nothing changed, so callers can compare towns

function same(a, b) {
    const keys = Object.keys(b);
    return Object.keys(a).length === keys.length && keys.every(k => a[k] === b[k] || (k === 'capacity' && a[k] && b[k] && JSON.stringify(a[k]) === JSON.stringify(b[k])));
}

function fromApi(id, record) {
    if (!record) return record;
    const api = tnt.ikariam.get?.city;
    const res = api?.resources?.(id), prod = api?.production?.(id);
    const out = { ...record };
    const put = (key, value) => { if (Number.isFinite(value)) out[key] = value; };
    for (const k of GOODS) put(k, res?.[k]);
    const max = Object.entries(res?.max || {}).filter(([, v]) => Number.isFinite(v));
    if (max.length) out.capacity = { ...record.capacity, ...Object.fromEntries(max) };
    put('max', res?.max?.wood);
    put('resourceProduction', prod?.wood);
    put('tradegoodProduction', prod?.tradegood);
    const old = last.get(String(id));
    if (old && same(old, out)) return old;
    last.set(String(id), out);
    return out;
}

export const town = (id) => fromApi(id, tnt.data.storage.city?.[id]);
export const towns = () => Object.fromEntries(Object.entries(tnt.data.storage.city || {}).map(([id, record]) => [id, fromApi(id, record)]));
