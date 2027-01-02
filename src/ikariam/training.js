// training.js: pure helpers for ordering units and ships (Barracks / Shipyard view). No game access, unit tested.
// Real request and form recorded 2026-12-30 (Barracks), see docs/architecture/game-mechanics.md "Ordering units". The body is built from the
// form the game itself shows (its hidden inputs and unit fields), so the Shipyard works the same way if its form is alike (not recorded).
import { parseDuration } from '../shared/trainingQueue.js';
import { ownedFromTemplate } from './unitsInTown.js';

export const TRAIN_VIEWS = { army: 'barracks', fleet: 'shipyard' };

export function trainViewUrl({ cityId, position, kind, token }) {
    const view = TRAIN_VIEWS[kind];
    const q = new URLSearchParams({ view, cityId: String(cityId), position: String(position), backgroundView: 'city', currentCityId: String(cityId), templateView: view, actionRequest: String(token ?? ''), ajax: '1' });
    return `/?${q.toString()}`;
}

// the game writes some attributes without quotes (<input type=hidden name="cityId" ...>)
const attr = (tag, name) => { const m = new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+?)(?=\\s|/?>))`).exec(tag); return m ? m[1] ?? m[2] ?? m[3] : undefined; };
const amount = (t) => Number(String(t).replace(/[^\d]/g, '')) || 0;

// The view comes as an empty form plus an updateTemplateData that fills it (seen 2026-12-30: names, costs and unit fields are blank in the
// view's own html). A template value is a plain string or an object with attributes; both are read.
const templateOf = (tuples) => Object.assign({}, ...tuples.filter(t => Array.isArray(t) && t[0] === 'updateTemplateData' && t[1] && typeof t[1] === 'object').map(t => t[1]));
const content = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' ? String(v.html ?? v.innerHTML ?? v.content ?? v.text ?? '') : '');

function costsOf(list) {
    const m = /<ul[^>]*>([\s\S]*?)<\/ul>/.exec(list);
    const u = { cost: {}, citizens: 0, upkeep: 0, secs: null };
    let unknown = false;
    for (const li of (m ? m[1] : list).matchAll(/<li class="(\w+)[^"]*"[^>]*>([\s\S]*?)<\/li>/g)) {
        const value = li[2].replace(/<span class="accesshint">[\s\S]*?<\/span>/g, '').replace(/<[^>]*>/g, ' ').trim();
        if (li[1] === 'time') u.secs = parseDuration(value);
        else if (li[1] === 'citizens') u.citizens = amount(value);
        else if (li[1] === 'upkeep') u.upkeep = amount(value);
        else if (['wood', 'wine', 'marble', 'crystal', 'glass', 'sulfur'].includes(li[1])) u.cost[li[1] === 'glass' ? 'crystal' : li[1]] = amount(value);   // the game calls crystal 'glass'
        else unknown = true;
    }
    // a cost TNT cannot name would be left out of the plan: such a unit is not offered at all
    return !unknown && Object.keys(u.cost).length ? u : null;
}

// -> { hidden: { action, cityId, position, … }, fields: ['303', …], units: { s303: { cost: { wood, … }, citizens, upkeep, secs } } } or null
export function parseTrainView(reply, kind) {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return null; } }
    if (!Array.isArray(tuples)) return null;
    const view = tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === TRAIN_VIEWS[kind]);
    const html = view && typeof view[1][1] === 'string' ? view[1][1] : null;
    if (!html) return null;
    const tpl = templateOf(tuples);
    const hidden = {}, fields = [], units = {};
    const inputs = [...html.matchAll(/<input\b[^>]*>/g)];
    for (const m of inputs) {
        const name = attr(m[0], 'name');
        if (attr(m[0], 'type') === 'hidden' && name && name !== 'actionRequest') hidden[name] = attr(m[0], 'value') ?? '';
    }
    const add = (id, list) => {
        if (!/^\d{3}$/.test(id || '') || fields.includes(id)) return;
        fields.push(id);
        const u = costsOf(list);
        if (u) units['s' + id] = u;
    };
    // the filled-in template: one slot per unit, js_barracksBuyTextfield1 / js_barracksCosts1 / js_barracksUnitHelp1
    for (const [key, field] of Object.entries(tpl)) {
        const slot = /^js_(\w+?)BuyTextfield(\d+)$/.exec(key);
        if (!slot) continue;
        const [, p, n] = slot, help = tpl[`js_${p}UnitHelp${n}`];
        const input = inputs.find(m => attr(m[0], 'id') === key);
        const id = String(field?.name || (input && attr(input[0], 'name')) || (/(?:unit|ship)Id=(\d{3})/.exec(help?.href ?? content(help)) || [])[1] || '');
        add(id, content(tpl[`js_${p}Costs${n}`]));
    }
    // a form that arrives already filled in: each unit's own cost list follows its input, before the next unit's input
    const boxes = inputs.filter(m => /^\d{3}$/.test(attr(m[0], 'name') || '') && attr(m[0], 'type') !== 'hidden');
    boxes.forEach((m, i) => add(attr(m[0], 'name'), (/class="costs"[^>]*>\s*(<ul[\s\S]*?<\/ul>)/.exec(html.slice(m.index, boxes[i + 1]?.index ?? html.length)) || [])[1] || ''));
    return Object.keys(units).length ? { hidden, fields, units, owned: ownedFromTemplate(tpl, html) } : null;
}

// what the reply holds for the first unit slots (dev report, when the view cannot be read or to check the reading)
export function trainSample(reply) {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return { unreadable: String(reply).slice(0, 500) }; } }
    if (!Array.isArray(tuples)) return null;
    const tpl = templateOf(tuples);
    const view = tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]));
    return {
        methods: tuples.map(t => t?.[0]),
        template: Object.fromEntries(Object.entries(tpl).filter(([k]) => /(Costs|BuyTextfield|UnitHelp|UnitClass|UnitUnitsAvailable|Slider)[12]$/.test(k)).map(([k, v]) => [k, JSON.stringify(v).slice(0, 700)])),
        inputs: (String(view?.[1]?.[1] || '').match(/<input\b[^>]*>/g) || []).slice(0, 12).map(x => x.replace(/(name="actionRequest"[^>]*value=")[^"]*/, '$1***')),
    };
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
    return { ok: shown, text: shown ? '' : 'the game did not confirm it; check the queue in that town' };
}
