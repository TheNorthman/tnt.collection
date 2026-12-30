// training.js: pure helpers for ordering units and ships (Barracks / Shipyard view). No game access, unit tested.
// Real request and form recorded 2026-12-30 (Barracks), see docs/architecture/game-mechanics.md "Ordering units". The body is built from the
// form the game itself shows (its hidden inputs and unit fields), so the Shipyard works the same way if its form is alike (not recorded).
import { parseDuration } from '../shared/trainingQueue.js';

export const TRAIN_VIEWS = { army: 'barracks', fleet: 'shipyard' };

export function trainViewUrl({ cityId, position, kind, token }) {
    const view = TRAIN_VIEWS[kind];
    const q = new URLSearchParams({ view, cityId: String(cityId), position: String(position), backgroundView: 'city', currentCityId: String(cityId), templateView: view, actionRequest: String(token ?? ''), ajax: '1' });
    return `/?${q.toString()}`;
}

const attr = (tag, name) => (new RegExp(`\\b${name}="([^"]*)"`).exec(tag) || [])[1];
const amount = (t) => Number(String(t).replace(/[^\d]/g, '')) || 0;

// -> { hidden: { action, cityId, position, … }, fields: ['303', …], units: { s303: { cost: { wood, … }, citizens, upkeep, secs } } } or null
export function parseTrainView(reply, kind) {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return null; } }
    if (!Array.isArray(tuples)) return null;
    const view = tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === TRAIN_VIEWS[kind]);
    const html = view && typeof view[1][1] === 'string' ? view[1][1] : null;
    if (!html) return null;
    const hidden = {}, fields = [], units = {};
    const inputs = [...html.matchAll(/<input\b[^>]*>/g)];
    for (const m of inputs) {
        const name = attr(m[0], 'name');
        if (attr(m[0], 'type') === 'hidden' && name && name !== 'actionRequest') hidden[name] = attr(m[0], 'value') ?? '';
    }
    const boxes = inputs.filter(m => /^\d{3}$/.test(attr(m[0], 'name') || '') && attr(m[0], 'type') !== 'hidden');
    boxes.forEach((m, i) => {
        const id = attr(m[0], 'name');
        fields.push(id);
        // the unit's own cost list follows its input, before the next unit's input
        const part = html.slice(m.index, boxes[i + 1]?.index ?? html.length);
        const list = /class="costs"[^>]*>\s*<ul[^>]*>([\s\S]*?)<\/ul>/.exec(part);
        if (!list) return;
        const u = { cost: {}, citizens: 0, upkeep: 0, secs: null };
        for (const li of list[1].matchAll(/<li class="(\w+)[^"]*"[^>]*>([\s\S]*?)<\/li>/g)) {
            const value = li[2].replace(/<span class="accesshint">[\s\S]*?<\/span>/g, '').replace(/<[^>]*>/g, ' ').trim();
            if (li[1] === 'time') u.secs = parseDuration(value);
            else if (li[1] === 'citizens') u.citizens = amount(value);
            else if (li[1] === 'upkeep') u.upkeep = amount(value);
            else if (['wood', 'wine', 'marble', 'crystal', 'sulfur'].includes(li[1])) u.cost[li[1]] = amount(value);
        }
        if (Object.keys(u.cost).length) units['s' + id] = u;
    });
    return Object.keys(units).length ? { hidden, fields, units } : null;
}

// The form belongs to the asked town and is a build order form.
export const trainFormOk = (info, cityId) => !!info && /^Build/.test(info.hidden.action || '') && String(info.hidden.cityId) === String(cityId);

// POST body of one order, in the order of the recorded request. units: { s302: 1 }
export function buildTrainBody({ info, units, cityId, kind, token }) {
    const q = new URLSearchParams();
    for (const id of info.fields) q.append(id, String(units['s' + id] || 0));
    for (const [k, v] of Object.entries(info.hidden)) q.append(k, String(v));
    q.append('actionRequest', token ?? ''); q.append('backgroundView', 'city'); q.append('currentCityId', String(cityId));
    q.append('templateView', TRAIN_VIEWS[kind]); q.append('ajax', '1');
    return q.toString();
}

// Did the game take the order? A feedback message decides when there is one; without one, the game showing the Barracks / Shipyard again does.
// retry = the order was surely not carried out (outdated request token).
export function parseOrderReply(reply, kind) {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return { ok: false, text: 'unreadable reply' }; } }
    if (!Array.isArray(tuples)) return { ok: false, text: 'unreadable reply' };
    const fb = tuples.find(t => Array.isArray(t) && t[0] === 'provideFeedback');
    const list = fb && Array.isArray(fb[1]) ? fb[1] : [];
    const text = list.map(x => x && x.text).filter(Boolean).join(' ');
    if (list.some(x => /WRONG_REQUEST_ID/i.test(x?.locakey || ''))) return { ok: false, retry: true, text: text || 'outdated request' };
    if (list.length) return { ok: list.every(x => x && x.type === 10), text };
    const shown = tuples.some(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === TRAIN_VIEWS[kind]);
    return { ok: shown, text: shown ? '' : 'no answer from the game' };
}
