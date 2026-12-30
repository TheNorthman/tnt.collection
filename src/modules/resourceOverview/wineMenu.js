// wineMenu.js: right-click menu on the Happiness column (Ronny, 2026-12-30): "Set to optimal" / "Set to max". A cell sets its own town,
// the header every town in the table. The plan is shown first; "Set wine" serves it town by town.
import { tnt } from '../../core/tnt.js';
import { menu, planShell } from './troopSend.js';
import { planWine } from '../../shared/wineLevel.js';
import { moodForSatisfaction, moodFace, faceImg } from '../../shared/mood.js';

const HEADER = '#tnt_resources_table [data-cityinfo="happinessHeader"]';
const cityName = (id) => tnt.data.storage.city?.[id]?.name || String(id);
const slotOf = (city, building) => [...(city?.buildings?.[building] || [])].sort((a, b) => (parseInt(b.level) || 0) - (parseInt(a.level) || 0))[0]?.position ?? null;
const num = (n) => Math.round(n).toLocaleString('en-US');
const ROW_COLOR = { busy: '#fff0b0', ok: '#c4e6a6', failed: '#f4bcb2' };

let bound = false;
export function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('contextmenu', onContext);
}

function onContext(e) {
    const cell = e.target.closest?.('#tnt_resources_table td.tnt_happiness');
    const th = cell ? null : e.target.closest?.('#tnt_resources_table th');
    if (!cell && !th?.querySelector('[data-cityinfo="happinessHeader"]')) return;
    e.preventDefault();
    const ids = cell ? [String(cell.dataset.cityId)] : [...document.querySelectorAll('#tnt_resources_table td.tnt_happiness')].map(td => String(td.dataset.cityId));
    $(cell || HEADER).trigger('mouseout');   // its tooltip would cover the menu
    menu(e.clientX, e.clientY, [
        { label: 'Set to optimal', run: () => planWindow(ids, 'optimal') },
        { label: 'Set to max', run: () => planWindow(ids, 'max') }
    ]);
}

async function planWindow(ids, mode) {
    const who = ids.length === 1 ? cityName(ids[0]) : 'all towns';
    const d = planShell(`Wine in ${who}: ${mode === 'max' ? 'as much as the Tavern serves' : 'least for full towns, most for the others'}`, 'Set wine');
    const body = d.querySelector('[data-body]'), go = d.querySelector('[data-a="go"]');
    let orders = [];
    d.onclick = (e) => {
        const a = e.target.dataset?.a;
        if (a === 'no') d.remove();
        if (a === 'go' && !go.disabled) { go.disabled = true; placeOrders(orders, body, d); }
    };
    const rows = [];
    for (const id of ids) {
        const city = tnt.data.storage.city?.[id];
        const tavernPosition = slotOf(city, 'tavern'), townHallPosition = slotOf(city, 'townHall') ?? 0;
        if (tavernPosition === null) { rows.push({ id, note: 'no Tavern' }); continue; }
        body.textContent = `Reading ${cityName(id)}…`;
        const { townHall: th, form } = await tnt.ikariam.do.wine.read({ cityId: id, townHallPosition, tavernPosition });
        if (!d.isConnected) return;
        const plan = th && form && planWine({ mode, satisfaction: th.satisfaction, wineBonus: th.bonus?.wine, housing: th.housing, population: th.occupied, satPerWine: form.satPerWine, max: form.max });
        if (!plan) { rows.push({ id, note: 'could not be read' }); continue; }
        rows.push({ id, plan, townHallPosition, tavernPosition, was: th.satisfaction, wasMood: th.mood, fromHour: form.perHour[plan.from], toHour: form.perHour[plan.level] });
    }
    orders = rows.filter(r => r.plan && r.plan.level !== r.plan.from);
    const cell = (v, align = 'right', tag = 'td') => `<${tag} style="border:1px solid #d9c79a;padding:3px 6px;text-align:${align}">${v}</${tag}>`;
    const hour = (n) => (Number.isFinite(n) ? num(n) : '?');
    const note = (r) => r.note || [!r.plan.fits ? (r.plan.full ? 'still not happy' : 'still not enough to fill the housing') : (mode !== 'max' && !r.plan.full ? 'not full, growing' : ''), r.plan.level === r.plan.from ? 'no change' : ''].filter(Boolean).join(', ');
    // the smiley now (the game's word) and the one expected after (from the figure)
    const face = (mood, sat) => { const f = moodFace(mood) || moodFace(moodForSatisfaction(sat)); return f ? `${faceImg(f, f)} ` : ''; };
    const happiness = (r) => { const same = r.plan.level === r.plan.from; return `${face(r.wasMood, r.was)}${num(r.was)} → ${face(same ? r.wasMood : null, r.plan.after)}${num(r.plan.after)}`; };
    const planned = rows.filter(r => r.plan);
    const sum = (k) => planned.reduce((a, r) => a + (r[k] || 0), 0);
    body.innerHTML = `<table style="border-collapse:collapse;font:12px Arial,sans-serif"><tr>${['Town', 'Wine per hour', 'Happiness', ''].map(h => cell(h, 'center', 'th')).join('')}</tr>`
        + rows.map(r => `<tr data-town="${r.id}">${cell(cityName(r.id), 'left')}${cell(r.plan ? `${hour(r.fromHour)} → ${hour(r.toHour)}` : '')}${cell(r.plan ? happiness(r) : '')}${cell(note(r), 'left')}</tr>`).join('')
        + (planned.length > 1 ? `<tr style="font-weight:bold">${cell('Total', 'left')}${cell(`${num(sum('fromHour'))} → ${num(sum('toHour'))}`)}${cell('')}${cell('')}</tr>` : '')
        + '</table>';
    go.disabled = !orders.length;
}

// Town by town, stops at the first town the game does not accept: yellow while sending, green when set, red when refused.
async function placeOrders(orders, body, d) {
    const note = document.createElement('div'); note.style.marginTop = '6px'; body.appendChild(note);
    const mark = (id, state) => { const tr = body.querySelector(`tr[data-town="${id}"]`); if (tr) tr.style.background = ROW_COLOR[state]; };
    for (const o of orders) {
        if (!d.isConnected) break;   // closed: send no more
        mark(o.id, 'busy');
        const r = await tnt.ikariam.do.wine.set({ cityId: o.id, townHallPosition: o.townHallPosition, tavernPosition: o.tavernPosition, level: o.plan.level });
        if (!r.ok) { mark(o.id, 'failed'); note.style.color = '#a02818'; note.textContent = `${cityName(o.id)}: not set${r.text ? ` (${r.text})` : ''}. Stopped here.`; break; }
        mark(o.id, 'ok');
        store(o, r.townHall);
    }
    try { tnt.core.storage.save(); tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ }
}

// the new serving and the Town Hall figures read after it
function store(o, th) {
    const city = tnt.data.storage.city?.[o.id];
    if (!city) return;
    const now = Date.now();
    if (Number.isFinite(o.toHour)) city.wineSpending = city.wineServed = o.toHour;
    const fresh = Object.fromEntries(Object.entries(th || {}).filter(([k, v]) => v !== null && v !== undefined && k !== 'bonus'));
    const bonus = { ...(city.townHall?.bonus || {}), ...Object.fromEntries(Object.entries(th?.bonus || {}).filter(([, v]) => v !== null)) };
    if (!th) { fresh.satisfaction = o.plan.after; bonus.wine = (bonus.wine || 0) + (o.plan.after - o.was); }
    const mood = th?.mood || moodForSatisfaction(fresh.satisfaction);
    city.townHall = { ...(city.townHall || {}), ...fresh, bonus, seenAt: now, estimated: !th, ...(mood ? { mood, moodAt: now } : {}) };
    city.wineBonusNow = bonus.wine; city.wineBonusAt = now;
}
