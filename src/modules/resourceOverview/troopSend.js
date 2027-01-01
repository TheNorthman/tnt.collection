// troopSend.js: quick send of own troops between own towns from the Army and Navy tables (Ronny, 2026-12-25).
// Left click a unit cell selects it (Ctrl+click adds more), a click on a town name sends all selected units there at once ("Deploy", the
// game's Station army). The right-click menu has the dialog way (choose amounts) and a few shortcuts.
import { tnt } from '../../core/tnt.js';
import { abroadBox } from './abroadList.js';
import { applyTransfer } from '../../shared/troopLedger.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';
import { forceBoxes, fullSet, fillFrom, FULL_FORCES } from '../../shared/fullForce.js';
import { planBuild, townsInScope, trainBuilding, BUILD_RESOURCES } from '../../shared/buildPlan.js';
import { pendingUnits } from '../../shared/trainingQueue.js';
import { TNT_UNIT_STATS } from '../../ikariam/static/unitStats.js';
import { unitCodeOf, troopsTo } from '../../ikariam/troopView.js';

const sel = new Set();            // 'cityId|code'
let selKind = null;               // 'army' | 'fleet'
let bound = false;
const TABLES = '#tnt_army_table, #tnt_navy_table';
const cityName = (id) => {
    const own = tnt.data.storage.city?.[id]?.name;
    if (own) return own;
    try { return (tnt.ikariam.get.city.list() || []).find(c => String(c.id) === String(id))?.name || String(id); } catch (e) { return String(id); }
};

function toast(msg) {
    let t = document.getElementById('tntShipToast');
    if (!t) { t = document.createElement('div'); t.id = 'tntShipToast'; t.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2b2418;color:#f3e6bd;padding:8px 14px;border-radius:6px;z-index:100001;font:13px Arial,sans-serif;max-width:80vw'; document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.display = 'none'; }, 6000);
}

export function paint() {
    document.querySelectorAll(`${TABLES.split(', ').map(t => t + ' td.tnt_unit[data-unit]').join(', ')}`).forEach(td => {
        const on = sel.has(`${td.closest('tr').dataset.cityId}|${td.dataset.unit}`);
        td.style.outline = on ? '2px solid #2e7d32' : '';
        td.style.outlineOffset = on ? '-2px' : '';
        td.style.backgroundColor = on ? '#d9efc9' : '';
    });
    // the total cell of a town is lit when every unit type that is at home there is selected
    document.querySelectorAll(TABLES.split(', ').map(t => t + ' td[data-sumcell]').join(', ')).forEach(td => {
        const cityId = td.closest('tr').dataset.cityId, kind = td.closest('table').id === 'tnt_army_table' ? 'army' : 'fleet';
        const codes = Object.keys(tnt.data.storage.city?.[cityId]?.[kind] || {}).filter(c => atHome(cityId, c, kind) > 0);
        const on = codes.length > 0 && selKind === kind && codes.every(c => sel.has(`${cityId}|${c}`));
        td.style.outline = on ? '2px solid #2e7d32' : '';
        td.style.outlineOffset = on ? '-2px' : '';
        td.style.backgroundColor = on ? '#d9efc9' : '';
    });
    // the cells of units abroad, picked like an own town's ('*' = the total cell)
    document.querySelectorAll(TABLES.split(', ').map(t => t + ' td[data-abroad-unit]').join(', ')).forEach(td => {
        const townId = td.closest('tr').dataset.abroadId, kind = kindOf(td), code = td.dataset.abroadUnit;
        const codes = code === '*' ? Object.keys(countsAt(townId, kind)) : [code];
        const on = selKind === kind && codes.length > 0 && codes.every(c => sel.has(`${townId}|${c}`));
        td.style.outline = on ? '2px solid #2e7d32' : '';
        td.style.outlineOffset = on ? '-2px' : '';
        if (on) td.style.setProperty('background-color', '#d9efc9', 'important'); else td.style.removeProperty('background-color');
    });
}
const kindOf = (el) => (el.closest('table').id === 'tnt_army_table' ? 'army' : 'fleet');
const isAbroad = (id) => !tnt.data.storage.city?.[id];
// our units standing in a foreign town, by unit code (all home towns together)
function stationed(townId, kind) {
    const out = {};
    for (const r of tnt.ikariam.get.military?.abroad?.()?.[townId]?.rows || []) {
        if (r.kind !== kind) continue;
        for (const u of r.units) { const c = unitCodeOf(u.css) || u.css; out[c] = (out[c] || 0) + u.n; }
    }
    return out;
}
const countsAt = (id, kind) => (isAbroad(id) ? stationed(id, kind) : tnt.data.storage.city[id][kind] || {});
function clear() { sel.clear(); selKind = null; paint(); }
const atHome = (cityId, code, kind) => countsAt(cityId, kind)[code] || 0;

function toggle(cityId, code, kind, add) {
    if (selKind && selKind !== kind) { sel.clear(); }
    selKind = kind;
    const key = `${cityId}|${code}`;
    if (!add) { const only = sel.size === 1 && sel.has(key); sel.clear(); if (!only) sel.add(key); }
    else if (sel.has(key)) sel.delete(key); else sel.add(key);
    if (!sel.size) selKind = null;
    paint();
}

// click on the total cell of a town: select (or unselect, when all are selected) every unit type at home there
function toggleTown(cityId, kind, add) {
    if (selKind && selKind !== kind) sel.clear();
    selKind = kind;
    const codes = Object.keys(countsAt(cityId, kind)).filter(c => atHome(cityId, c, kind) > 0);
    const all = codes.length > 0 && codes.every(c => sel.has(`${cityId}|${c}`));
    if (!add) sel.clear();
    codes.forEach(c => { if (all) sel.delete(`${cityId}|${c}`); else sel.add(`${cityId}|${c}`); });
    if (!sel.size) selKind = null;
    paint();
}

// group the selection by source town: { srcId: { code: wanted } }; wanted(n at home) lets the caller send all, half or typed amounts
function plan(dstId, wanted) {
    const bySrc = {};
    for (const key of sel) {
        const [src, code] = key.split('|');
        if (String(src) === String(dstId)) continue;
        const n = wanted(src, code);
        if (n > 0) (bySrc[src] ||= {})[code] = n;
    }
    return bySrc;
}

export async function send(dstId, wanted = (src, code) => atHome(src, code, selKind)) {
    await deployFrom(dstId, selKind, plan(dstId, wanted));
}

// Sends { srcId: { code: n } } to one town: the quick send of the selection and the dragged Big Full Army box.
export async function deployFrom(dstId, kind, bySrc, sure = false) {
    const srcs = Object.keys(bySrc);
    if (!srcs.length) { toast('TNT: nothing to send there (the selected units are already in that town or none are at home).'); return; }
    // moving the last units out of a foreign town can end the occupation: ask first
    const emptied = srcs.filter(src => isAbroad(src) && Object.entries(stationed(src, kind)).every(([c, n]) => (bySrc[src][c] || 0) >= n));
    if (emptied.length && !sure) { askLeave(emptied.map(cityName).join(', '), dstId, kind, () => deployFrom(dstId, kind, bySrc, true)); return; }
    const lines = [];
    for (const src of srcs) {
        const r = await tnt.ikariam.do.troops.deploy({ srcId: src, dstId, kind, units: bySrc[src], abroad: isAbroad(src) });
        if (!r.ok) { lines.push(`${cityName(src)}: not sent. ${r.text}`); continue; }
        const cut = Object.values(r.short || {}), wantTotal = cut.reduce((a, x) => a + x.want, 0), gotTotal = cut.reduce((a, x) => a + x.max, 0);
        lines.push(`${cityName(src)} → ${cityName(dstId)}: ${r.total} unit${r.total > 1 ? 's' : ''}` + (cut.length ? ` (the table said ${r.total - gotTotal + wantTotal}, but the game had only ${r.total} at home; the table was out of date and is corrected)` : ''));
        const city = tnt.data.storage.city?.[src];
        if (city) { applyTransfer(city, { army: kind === 'army' ? r.units : {}, fleet: kind === 'fleet' ? r.units : {} }, -1);
            for (const [code, x] of Object.entries(r.short || {})) { if (city[kind]) city[kind][code] = Math.max(0, x.max - (r.units[code] || 0)); }   // the game's own number wins over the stored one
            city.sentAt = Date.now() + 120000;   // already taken off: the General's list must not subtract this move a second time (finished training is still added)
            if (Object.keys(r.short || {}).length) city.productionAt = { ...(city.productionAt || {}), [kind]: Date.now() }; }   // the game's own number holds what was finished
    }
    try { tnt.core.storage.save(); tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ }
    toast(`Deployed ${lines.join('; ')}`);
    clear();
    const away = srcs.filter(isAbroad);
    if (!away.length) return;
    for (const src of away) await tnt.ikariam.do.military.readAbroad(Number(src));
    try { tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ }
}

function askLeave(towns, dstId, kind, go) {
    const d = planShell(`Leave ${towns}`, 'Send');
    d.querySelector('[data-body]').textContent = `These are all your ${kind === 'army' ? 'units' : 'ships'} in ${towns}. Sending them to ${cityName(dstId)} may end an occupation or blockade.`;
    const button = d.querySelector('[data-a="go"]');
    button.disabled = false;
    d.onclick = (e) => {
        const a = e.target.dataset?.a;
        if (a === 'no') d.remove();
        if (a === 'go') { d.remove(); go(); }
    };
}

// ---- bringing units back from a foreign town: asked first, as it can end an occupation ----
export function askWithdraw({ townId, rowId, kind, toId }) {
    const row = tnt.ikariam.get.military?.abroad?.()?.[townId]?.rows?.find(r => r.id === rowId && r.kind === kind);
    if (!row) { toast('TNT: press "Read again" first, those units are not in the last reading.'); return; }
    const units = row.units.map(u => `${u.n} ${u.name}`).join(', ');
    const d = planShell(`Bring back from ${cityName(townId)}`, 'Withdraw');
    const via = String(row.homeId) === String(toId) ? '' : ` Their home town changes from ${cityName(row.homeId)} to ${cityName(toId)} first.`;
    d.querySelector('[data-body]').textContent = `Withdraw ${units} to ${cityName(toId)}? All of them go.${via} If these are your last units there, an occupation or blockade may end.`;
    const go = d.querySelector('[data-a="go"]');
    go.disabled = false;
    d.onclick = async (e) => {
        const a = e.target.dataset?.a;
        if (a === 'no') d.remove();
        if (a !== 'go' || go.disabled) return;
        d.remove();
        toast(`TNT: withdrawing from ${cityName(townId)}…`);
        const r = await tnt.ikariam.do.military.recallAbroad({ townId, rowId, kind, toId });
        toast(r.ok ? `Withdrawn: ${units}, ${cityName(townId)} → ${cityName(toId)}${r.checked ? '' : ' (the town could not be read back, check it in the game)'}` : `TNT: ${r.text}`);
        try { tnt.dataCollector.show(); } catch (err) { /* redrawn at the next update */ }
    };
}

// ---- dragging a handle to another town's row: an own town's Big Full Army / Navy, or units standing in a foreign town ----
// Own pointer handling instead of the browser's drag and drop: only the height of the pointer counts, the handle snaps to that row.
let drag = null;   // { kind, src, index, box, x, y, ghost, dst }
const tableId = (kind) => (kind === 'army' ? 'tnt_army_table' : 'tnt_navy_table');
let lit = null;
function light(tr) {
    if (lit === tr) return;
    if (lit) lit.style.outline = '';
    lit = tr;
    if (tr) { tr.style.outline = '3px solid #2e7d32'; tr.style.outlineOffset = '-2px'; }
}
function endDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    drag.box.style.opacity = '';
    drag = null;
    light(null);
}
function moveDrag(e) {
    if (!drag) return;
    if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 4) return;   // a click, not a drag
        $(drag.box).trigger('mouseout');   // the handle's tooltip would otherwise stay over the rows
        drag.ghost = drag.box.cloneNode(true);
        drag.ghost.removeAttribute('data-tooltip-section');
        drag.ghost.className = 'tnt_fullghost';
        Object.assign(drag.ghost.style, { position: 'fixed', margin: '0', zIndex: '100000002', pointerEvents: 'none', cursor: 'grabbing' });
        document.body.appendChild(drag.ghost);
        drag.box.style.opacity = '.35';
    }
    // looked up on every move: the table may have been redrawn meanwhile
    const table = document.getElementById(tableId(drag.kind));
    // units abroad can only be brought to an own town; own units can also go to a foreign one
    const rowsOf = drag.abroad ? 'tr[data-city-id]' : 'tr[data-city-id], tr[data-abroad-id]';
    const idOf = (r) => r.dataset.cityId || r.dataset.abroadId;
    const tr = [...(table?.querySelectorAll(rowsOf) || [])].find(r => { const b = r.getBoundingClientRect(); return e.clientY >= b.top && e.clientY < b.bottom; });
    let left = e.clientX - 13, top = e.clientY - 13;
    if (tr) {
        const b = tr.getBoundingClientRect(), own = String(idOf(tr)) === drag.src;
        const strip = own ? null : tr.querySelector('.tnt_fullstrip');   // next to the handles the target town already has
        left = own ? drag.box.getBoundingClientRect().left : strip ? strip.getBoundingClientRect().right + 1 : table.getBoundingClientRect().right + 3;
        top = (b.top + b.bottom) / 2 - 13;
    }
    drag.ghost.style.left = `${left}px`;
    drag.ghost.style.top = `${top}px`;
    drag.dst = tr && String(idOf(tr)) !== drag.src ? idOf(tr) : null;
    light(drag.dst ? tr : null);
}
function bindDrag() {
    document.addEventListener('pointerdown', (e) => {
        const box = e.button === 0 && e.target.closest?.('.tnt_fullbox, .tnt_abroadbox');
        if (!box) return;
        e.preventDefault();   // no text selection while dragging
        endDrag();
        const abroad = box.classList.contains('tnt_abroadbox');
        drag = { abroad, kind: box.dataset.kind, src: String(abroad ? box.dataset.abroadId : box.dataset.cityId), index: Number(box.dataset.box), box, x: e.clientX, y: e.clientY, ghost: null, dst: null };
    });
    document.addEventListener('pointermove', moveDrag);
    document.addEventListener('pointerup', () => {
        if (!drag) return;
        const { kind, src, index, dst, abroad } = drag;
        endDrag();
        if (!dst) return;
        // the handle is worked out again: the counts may have changed while it was dragged
        const force = FULL_FORCES[kind];
        const box = abroad ? abroadBox(src, kind, index)?.box : forceBoxes(tnt.data.storage.city?.[src]?.[kind], fullSet(tnt.settings.get(force.setting), force.defaults))[index];
        if (box) deployFrom(dst, kind, { [src]: box.units });
    });
    document.addEventListener('pointercancel', endDrag);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') endDrag(); });
}

// ---- right-click menu and the dialog ----
function closeMenu() { document.querySelectorAll('.tnt_troopmenu').forEach(m => m.remove()); }
function menuBox(x, y) {
    const m = document.createElement('div'); m.className = 'tnt_troopmenu';
    m.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:100000003;background:#fdf7dd;border:1px solid #542c0f;box-shadow:2px 2px 6px rgba(0,0,0,.4);font:12px Arial,sans-serif;min-width:200px;padding:2px 0`;
    return m;
}
// items: null = a line, { label, run } or { label, sub: items } (opens beside it on hover), off = greyed
function fill(m, items) {
    let child = null;
    const shut = () => { while (child) { child.el.remove(); child = child.next; } };
    items.forEach(it => {
        if (!it) { const hr = document.createElement('div'); hr.style.cssText = 'border-top:1px solid #d9c79a;margin:2px 0'; m.appendChild(hr); return; }
        const d = document.createElement('div'); d.textContent = it.label + (it.sub ? '  ▸' : '');
        if (it.title) d.title = it.title;
        d.style.cssText = `padding:4px 12px;${it.off ? 'color:#9a9078;' : 'cursor:pointer;'}`;
        d.onmouseenter = () => {
            [...m.children].forEach(c => { c.style.background = ''; });
            shut();
            if (it.off) return;
            d.style.background = '#e9d9a8';
            if (!it.sub) return;
            const r = d.getBoundingClientRect(), el = menuBox(r.right, r.top - 3);
            fill(el, it.sub); document.body.appendChild(el); keepOnScreen(el, r.left);
            child = { el };
        };
        if (!it.off && !it.sub) d.onclick = (e) => { e.stopPropagation(); closeMenu(); it.run(); };
        m.appendChild(d);
    });
}
// a menu that would leave the window opens to the left of its anchor (or moves up)
function keepOnScreen(m, anchorLeft) {
    const r = m.getBoundingClientRect();
    if (r.right > window.innerWidth) m.style.left = `${Math.max(0, anchorLeft - r.width)}px`;
    if (r.bottom > window.innerHeight) m.style.top = `${Math.max(0, window.innerHeight - r.height - 2)}px`;
}
export function menu(x, y, items) {
    closeMenu();
    const m = menuBox(x, y);
    fill(m, items);
    document.body.appendChild(m);
    keepOnScreen(m, x);
}

// ---- building an army or navy from a handle (right click) ----
const BUILD_SCOPES = [['town', 'In this town'], ['island', 'On the island'], ['empire', 'In the Empire']];
const buildBy = () => (tnt.settings.get('buildBy', 'sulfur') === 'time' ? 'time' : 'sulfur');
const unitLabel = (kind, code) => (kind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS).find(u => u.code === code)?.name || code;
const unitList = (kind, units) => Object.entries(units).map(([c, n]) => `${n} ${unitLabel(kind, c)}`).join(', ');
const batchesOf = (cityId, kind) => tnt.data.storage.training?.[cityId]?.[kind]?.batches || [];

// what the menu entry should build: mode 'missing' = fill up the handle's army (less what is in training in the chosen towns), 'new' = one whole set
function wantedFor(kind, cityId, index, mode, townIds = [cityId], away = null) {
    const force = FULL_FORCES[kind], set = fullSet(tnt.settings.get(force.setting), force.defaults);
    if (mode === 'new') return { wanted: set, training: {} };
    const box = away ? away.box : forceBoxes(tnt.data.storage.city?.[cityId]?.[kind], set)[index];
    const pending = pendingUnits(townIds.flatMap(id => batchesOf(id, kind)), Date.now()).units;
    const wanted = {}, training = {};
    for (const [code, n] of Object.entries(box?.missing || {})) {
        const t = Math.min(n, pending[code] || 0);
        if (t > 0) training[code] = t;
        if (n > t) wanted[code] = n - t;
    }
    return { wanted, training };
}

const wait = (s) => (s <= 0 ? 'now' : s >= 86400 ? `${Math.floor(s / 86400)}d ${Math.floor(s % 86400 / 3600)}h` : s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m` : `${Math.ceil(s / 60)}m`);
// position of the town's highest Barracks / Shipyard (the game's request names it), or null
const slotOf = (city, building) => [...(city?.buildings?.[building] || [])].sort((a, b) => (parseInt(b.level) || 0) - (parseInt(a.level) || 0))[0]?.position ?? null;

export function planShell(title, goLabel = 'Build') {
    document.getElementById('tntTroopDlg')?.remove();
    const d = document.createElement('div'); d.id = 'tntTroopDlg';
    d.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);max-height:70vh;overflow:auto;z-index:100000001;background:#fdf7dd;border:2px solid #542c0f;padding:10px 14px;font:12px Arial,sans-serif;box-shadow:3px 3px 10px rgba(0,0,0,.5);white-space:normal;min-width:420px';
    d.innerHTML = `<div style="font-weight:bold;margin-bottom:6px">${title}</div><div data-body>Reading…</div><div style="margin-top:8px;text-align:right"><button data-a="go" disabled>${goLabel}</button> <button data-a="no">Close</button></div>`;
    document.body.appendChild(d);
    return d;
}

async function planWindow(kind, cityId, index, mode, scope, away = null) {
    const by = buildBy(), force = FULL_FORCES[kind], cities = tnt.data.storage.city || {};
    const towns = townsInScope(cities, cityId, scope);
    const { wanted, training } = wantedFor(kind, cityId, index, mode, towns.map(t => t.id), away);
    const d = planShell(`${mode === 'new' ? `Build a new ${force.name}` : `Build what is missing for the ${force.name}`} ${away ? `in ${away.town}` : `in ${cityName(cityId)}`}: ${away && scope === 'town' ? `in ${away.home}` : BUILD_SCOPES.find(x => x[0] === scope)[1].toLowerCase()}, by ${by === 'time' ? 'time' : 'sulfur cost'}`);
    const body = d.querySelector('[data-body]'), go = d.querySelector('[data-a="go"]');
    let orders = [];
    d.onclick = (e) => {
        const a = e.target.dataset?.a;
        if (a === 'no') d.remove();
        if (a === 'go' && !go.disabled) { go.disabled = true; placeOrders(kind, orders, body); }
    };
    // ask each town's Barracks / Shipyard that can matter what it offers
    const codes = Object.keys(wanted);
    let unread = 0;
    for (const t of towns) {
        const building = codes.length ? trainBuilding(TNT_UNIT_STATS[codes[0]]) : null;
        const slot = slotOf(t.city, building);
        t.queueSecs = Math.max(0, ...batchesOf(t.id, kind).map(b => (b.endAt - Date.now()) / 1000));
        t.offer = null;
        if (slot === null) continue;
        body.textContent = `Reading ${cityName(t.id)}…`;
        t.offer = (await tnt.ikariam.do.training.read({ cityId: t.id, position: slot, kind }))?.units || null;
        if (!t.offer) unread++;
        if (!d.isConnected) return;
    }
    const plan = planBuild({ wanted, towns, stats: TNT_UNIT_STATS, by });
    orders = plan.orders.map(o => ({ ...o, position: slotOf(cities[o.id], trainBuilding(TNT_UNIT_STATS[codes[0]])) }));
    const num = (n) => Number(n || 0).toLocaleString('en-US');
    const res = BUILD_RESOURCES.filter(r => plan.total[r]);
    const resName = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal', sulfur: 'Sulfur' };
    const cell = (v, head) => `<${head ? 'th' : 'td'} style="border:1px solid #d9c79a;padding:3px 6px;vertical-align:top;text-align:${head ? 'center' : 'right'}">${v}</${head ? 'th' : 'td'}>`;
    const left = (v) => `<td style="border:1px solid #d9c79a;padding:3px 6px;vertical-align:top;max-width:280px">${v}</td>`;
    let html = '';
    if (orders.length) {
        html += `<table style="border-collapse:collapse;font:12px Arial,sans-serif"><tr>${cell('Town', true)}${cell('Units', true)}${res.map(r => cell(resName[r], true)).join('')}${cell('Citizens', true)}${cell('Queue free', true)}${cell('Done in', true)}</tr>`
            + orders.map(o => `<tr data-town="${o.id}">${left(cityName(o.id))}${left(unitList(kind, o.units))}${res.map(r => cell(num(o.cost[r]))).join('')}${cell(num(o.citizens))}${cell(wait(o.queueSecs))}${cell(wait(o.doneSecs))}</tr>`).join('')
            + `<tr style="font-weight:bold">${left('Total')}${left('')}${res.map(r => cell(num(plan.total[r]))).join('')}${cell(num(plan.citizens))}${cell('')}${cell(wait(Math.max(...orders.map(o => o.doneSecs))))}</tr></table>`;
    } else if (!Object.keys(plan.short).length) html += '<div>Nothing to build.</div>';
    if (Object.keys(training).length) html += `<div style="margin-top:6px">Already in training: ${unitList(kind, training)}</div>`;
    const short = Object.entries(plan.short);
    if (short.length) html += `<div style="margin-top:6px;color:#a02818">Cannot be built: ${short.map(([c, x]) => `${x.n} ${unitLabel(kind, c)} (${x.why})`).join(', ')}</div>`;
    if (unread) html += `<div style="margin-top:6px;color:#a02818">${unread} town${unread > 1 ? 's' : ''} could not be read and ${unread > 1 ? 'are' : 'is'} left out.</div>`;
    body.innerHTML = html;
    go.disabled = !orders.length;
}

// Sends the plan town by town, stops at the first town the game does not accept. Each row of the plan shows how it went:
// yellow while it is being ordered, green when ordered, red when refused.
const ROW_COLOR = { busy: '#fff0b0', ok: '#c4e6a6', failed: '#f4bcb2' };
async function placeOrders(kind, orders, body) {
    const note = document.createElement('div'); note.style.marginTop = '6px'; body.appendChild(note);
    const mark = (o, state) => { const tr = body.querySelector(`tr[data-town="${o.id}"]`); if (tr) tr.style.background = ROW_COLOR[state] || ''; };
    for (const o of orders) {
        mark(o, 'busy');
        const r = await tnt.ikariam.do.training.order({ cityId: o.id, position: o.position, kind, units: o.units });
        if (!r.ok) { mark(o, 'failed'); note.style.color = '#a02818'; note.textContent = `${cityName(o.id)}: not ordered${r.text ? ` (${r.text})` : ''}. Stopped here.`; break; }
        mark(o, 'ok');
        bookOrder(kind, o);
    }
    try { tnt.core.storage.save(); tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ }
}

// an accepted order joins the town's training queue and leaves its resources, so a second plan does not order it again
function bookOrder(kind, o) {
    const now = Date.now(), rec = (((tnt.data.storage.training ||= {})[o.id] ||= {})[kind] ||= { seenAt: now, batches: [] });
    rec.batches.push({ units: o.units, startAt: now + o.queueSecs * 1000, endAt: now + o.doneSecs * 1000 });
    const city = tnt.data.storage.city?.[o.id];
    if (!city) return;
    for (const [r, v] of Object.entries(o.cost)) if (Number.isFinite(city[r])) city[r] = Math.max(0, city[r] - v);
    if (Number.isFinite(parseInt(city.citizens))) city.citizens = Math.max(0, parseInt(city.citizens) - o.citizens);
}

// "Send missing": fill the handle's army or navy up from own towns that have the units, less what is already on its way there
function missingItem(kind, dstId, box) {
    const coming = {};
    for (const m of troopsTo(tnt.data.storage.troopMoves, Number(dstId))) for (const u of m.unitList) { const c = unitCodeOf(u.css); if (c) coming[c] = (coming[c] || 0) + u.n; }
    const missing = Object.fromEntries(Object.entries(box?.missing || {}).map(([c, n]) => [c, n - (coming[c] || 0)]).filter(([, n]) => n > 0));
    const plan = fillFrom(missing, Object.keys(tnt.data.storage.city || {}).filter(id => id !== String(dstId)).map(id => ({ id, counts: tnt.data.storage.city[id][kind] })));
    if (!plan.need) return { label: Object.keys(box?.missing || {}).length ? 'Send missing (already on the way)' : 'Send missing (nothing is missing)', off: true };
    if (!plan.each.length) return { label: 'Send missing (no town has them)', off: true };
    const count = (n) => (n >= plan.need ? `all ${plan.need}` : `${n} of ${plan.need}`);
    const items = plan.each.map(t => ({ label: `From ${cityName(t.id)} (${count(t.n)})`, title: unitList(kind, t.units), run: () => deployFrom(dstId, kind, { [t.id]: t.units }) }));
    if (plan.several.n > plan.each[0].n) items.unshift({ label: `From several towns (${count(plan.several.n)})`, title: Object.entries(plan.several.bySrc).map(([id, u]) => `${cityName(id)}: ${unitList(kind, u)}`).join('\n'), run: () => deployFrom(dstId, kind, plan.several.bySrc) });
    return { label: `Send missing (${plan.need})`, sub: items };
}

function handleMenu(x, y, handle) {
    const kind = handle.dataset.kind, index = Number(handle.dataset.box);
    // units abroad are built at home: "In this town" is then the home town of the group
    const away = handle.classList.contains('tnt_abroadbox') ? abroadBox(handle.dataset.abroadId, kind, index) : null;
    if (handle.classList.contains('tnt_abroadbox') && !away) return;
    const cityId = away ? away.homeId : String(handle.dataset.cityId);
    const complete = !Object.keys(wantedFor(kind, cityId, index, 'missing', [cityId], away).wanted).length;
    const scopes = (mode) => BUILD_SCOPES.map(([scope, label]) => ({ label: away && scope === 'town' ? `In ${away.home}` : label, run: () => planWindow(kind, cityId, index, mode, scope, away) }));
    const pick = (value, label) => ({ label: `${buildBy() === value ? '☑' : '☐'} ${label}`, run: () => { tnt.settings.set('buildBy', value); handleMenu(x, y, handle); } });
    menu(x, y, [
        missingItem(kind, String(away ? handle.dataset.abroadId : cityId), away ? away.box : forceBoxes(tnt.data.storage.city?.[cityId]?.[kind], fullSet(tnt.settings.get(FULL_FORCES[kind].setting), FULL_FORCES[kind].defaults))[index]),
        null,
        { label: complete ? 'Build missing (nothing is missing)' : 'Build missing', off: complete, sub: scopes('missing') },
        { label: `Build new ${kind === 'army' ? 'Army' : 'Navy'}`, sub: scopes('new') },
        null,
        pick('sulfur', 'By sulfur cost'),
        pick('time', 'By time'),
    ]);
}

function dialog(dstId) {
    const rows = [...sel].map(k => { const [src, code] = k.split('|'); return { src, code, max: atHome(src, code, selKind) }; }).filter(r => r.max > 0 && String(r.src) !== String(dstId));
    if (!rows.length) { toast('TNT: select units that are at home in another town first.'); return; }
    document.getElementById('tntTroopDlg')?.remove();
    const d = document.createElement('div'); d.id = 'tntTroopDlg';
    d.style.cssText = 'position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:100000001;background:#fdf7dd;border:2px solid #542c0f;padding:10px 14px;font:12px Arial,sans-serif;box-shadow:3px 3px 10px rgba(0,0,0,.5)';
    const unitName = (c) => (selKind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS).find(u => u.code === c)?.name || c;
    d.innerHTML = `<div style="font-weight:bold;margin-bottom:6px">Deploy to ${cityName(dstId)}</div>`
        + rows.map((r, i) => `<div style="margin:3px 0"><span style="display:inline-block;width:150px">${cityName(r.src)}, ${unitName(r.code)}</span><input type="number" min="0" max="${r.max}" value="${r.max}" data-i="${i}" style="width:70px"> of ${r.max}</div>`).join('')
        + '<div style="margin-top:8px;text-align:right"><button data-a="go">Deploy</button> <button data-a="no">Cancel</button></div>';
    document.body.appendChild(d);
    d.onclick = (e) => {
        const a = e.target.dataset?.a; if (!a) return;
        if (a === 'no') return d.remove();
        const amounts = {}; d.querySelectorAll('input').forEach(inp => { const r = rows[Number(inp.dataset.i)]; amounts[`${r.src}|${r.code}`] = Math.max(0, Math.min(r.max, Math.floor(Number(inp.value) || 0))); });
        d.remove();
        send(dstId, (src, code) => amounts[`${src}|${code}`] || 0);
    };
}

function onContext(e) {
    const handle = e.target.closest?.('.tnt_fullbox, .tnt_abroadbox');
    if (handle) {
        e.preventDefault();
        $(handle).trigger('mouseout');   // its tooltip would cover the menu
        handleMenu(e.clientX, e.clientY, handle);
        return;
    }
    const td = e.target.closest?.(`${TABLES.split(', ').map(t => t + ' td').join(', ')}`);
    if (!td) return;
    const table = td.closest('table'), kind = table.id === 'tnt_army_table' ? 'army' : 'fleet';
    const tr = td.closest('tr'), cityId = tr?.dataset.cityId, abroadId = tr?.dataset.abroadId;
    const deployItems = (dstId) => {
        const ok = sel.size > 0 && selKind === kind;
        return [
            { label: ok ? `Deploy selection to ${cityName(dstId)} (all)` : 'Deploy selection here (select units first)', off: !ok, run: () => send(dstId) },
            { label: 'Deploy half of the selection here', off: !ok, run: () => send(dstId, (s, c) => Math.floor(atHome(s, c, kind) / 2)) },
            { label: 'Choose amounts and deploy…', off: !ok, run: () => dialog(dstId) },
        ];
    };
    const clearItem = { label: 'Clear selection', off: !sel.size, run: clear };
    if (abroadId) {
        const unit = td.dataset.abroadUnit;
        if (!unit && td.cellIndex !== 0) return;
        e.preventDefault();
        menu(e.clientX, e.clientY, [...(unit ? [
            { label: 'Select this cell', run: () => (unit === '*' ? toggleTown(abroadId, kind, true) : toggle(abroadId, unit, kind, true)) },
        ] : deployItems(abroadId)), null, clearItem]);
        return;
    }
    if (!cityId) return;
    const unitCell = td.matches('td.tnt_unit[data-unit]');
    const cityCell = td.matches('td.tnt_city');
    if (!unitCell && !cityCell) return;
    e.preventDefault();
    const items = [];
    if (unitCell) {
        const code = td.dataset.unit;
        items.push({ label: 'Select this cell', run: () => toggle(cityId, code, kind, true) });
        items.push({ label: 'Select this unit in every town', run: () => { if (selKind !== kind) sel.clear(); selKind = kind; Object.keys(tnt.data.storage.city || {}).forEach(id => { if (atHome(id, code, kind) > 0) sel.add(`${id}|${code}`); }); paint(); } });
        items.push({ label: 'Select everything in this town', run: () => { if (selKind !== kind) sel.clear(); selKind = kind; Object.keys(tnt.data.storage.city?.[cityId]?.[kind] || {}).forEach(c => { if (atHome(cityId, c, kind) > 0) sel.add(`${cityId}|${c}`); }); paint(); } });
    }
    if (cityCell) {
        items.push(...deployItems(cityId));
    }
    items.push(null, clearItem);
    menu(e.clientX, e.clientY, items);
}

export function bind() {
    if (bound) return; bound = true;
    // capture phase: a click on a town name while units are selected sends instead of switching the town
    document.addEventListener('click', (e) => {
        if (!e.target.closest) return;
        const cell = e.target.closest(`${TABLES.split(', ').map(t => t + ' td').join(', ')}`);
        const menuEl = e.target.closest('.tnt_troopmenu'); if (!menuEl) closeMenu();
        if (!cell || cell.classList.contains('tnt_config_cell') || e.target.closest('.tnt_fullbox, .tnt_abroadbox')) return;   // an army handle is for dragging, a click on it sends nothing
        const table = cell.closest('table'), kind = table.id === 'tnt_army_table' ? 'army' : 'fleet';
        const cityId = cell.closest('tr')?.dataset.cityId, abroadId = cell.closest('tr')?.dataset.abroadId;
        if (cell.matches('td[data-abroad-unit]')) { e.preventDefault(); e.stopPropagation(); const add = e.ctrlKey || e.metaKey; if (cell.dataset.abroadUnit === '*') toggleTown(abroadId, kind, add); else toggle(abroadId, cell.dataset.abroadUnit, kind, add); return; }
        // the name of a foreign town with units selected: send them there, as with an own town's name
        if (abroadId && cell.cellIndex === 0 && sel.size && selKind === kind) { e.preventDefault(); e.stopImmediatePropagation(); send(abroadId); return; }
        if (cell.matches('td.tnt_unit[data-unit]')) { if (!cityId) return; e.preventDefault(); e.stopPropagation(); toggle(cityId, cell.dataset.unit, kind, e.ctrlKey || e.metaKey); return; }
        if (cell.matches('td[data-sumcell]')) { if (!cityId) return; e.preventDefault(); e.stopPropagation(); toggleTown(cityId, kind, e.ctrlKey || e.metaKey); return; }
        if (cell.matches('td.tnt_city') && sel.size && selKind === kind && cityId) { e.preventDefault(); e.stopImmediatePropagation(); send(cityId); }
    }, true);
    document.addEventListener('contextmenu', onContext);
    bindDrag();
}
