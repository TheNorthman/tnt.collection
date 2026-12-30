// troopSend.js: quick send of own troops between own towns from the Army and Navy tables (Ronny, 2026-12-25).
// Left click a unit cell selects it (Ctrl+click adds more), a click on a town name sends all selected units there at once ("Deploy", the
// game's Station army). The right-click menu has the dialog way (choose amounts) and a few shortcuts. Dry run is on until switched off in Options.
import { tnt } from '../../core/tnt.js';
import { applyTransfer } from '../../shared/troopLedger.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';
import { forceBoxes, fullSet, FULL_FORCES } from '../../shared/fullForce.js';
import { planBuild, townsInScope, BUILD_RESOURCES } from '../../shared/buildPlan.js';
import { pendingUnits } from '../../shared/trainingQueue.js';
import { TNT_UNIT_STATS } from '../../ikariam/static/unitStats.js';

const sel = new Set();            // 'cityId|code'
let selKind = null;               // 'army' | 'fleet'
let bound = false;
const TABLES = '#tnt_army_table, #tnt_navy_table';
const isDry = () => tnt.settings.get('troopsDryRun', true) !== false;
const cityName = (id) => tnt.data.storage.city?.[id]?.name || String(id);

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
}
function clear() { sel.clear(); selKind = null; paint(); }
const atHome = (cityId, code, kind) => tnt.data.storage.city?.[cityId]?.[kind]?.[code] || 0;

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
    const codes = Object.keys(tnt.data.storage.city?.[cityId]?.[kind] || {}).filter(c => atHome(cityId, c, kind) > 0);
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
async function deployFrom(dstId, kind, bySrc) {
    const srcs = Object.keys(bySrc);
    if (!srcs.length) { toast('TNT: nothing to send there (the selected units are already in that town or none are at home).'); return; }
    const dry = isDry();
    const lines = [];
    for (const src of srcs) {
        const r = await tnt.ikariam.do.troops.deploy({ srcId: src, dstId, kind, units: bySrc[src], dryRun: dry });
        if (!r.ok) { lines.push(`${cityName(src)}: not sent. ${r.text}`); continue; }
        const cut = Object.values(r.short || {}), wantTotal = cut.reduce((a, x) => a + x.want, 0), gotTotal = cut.reduce((a, x) => a + x.max, 0);
        lines.push(`${cityName(src)} → ${cityName(dstId)}: ${r.total} unit${r.total > 1 ? 's' : ''}` + (cut.length ? ` (the table said ${r.total - gotTotal + wantTotal}, but the game had only ${r.total} at home; the table was out of date and is corrected)` : ''));
        if (!dry) {
            const city = tnt.data.storage.city?.[src];
            if (city) { applyTransfer(city, { army: kind === 'army' ? r.units : {}, fleet: kind === 'fleet' ? r.units : {} }, -1);
                for (const [code, x] of Object.entries(r.short || {})) { if (city[kind]) city[kind][code] = Math.max(0, x.max - (r.units[code] || 0)); }   // the game's own number wins over the stored one
                city.militaryAt = Date.now() + 120000; }   // marks the count as read after the move left, so the arrival booking does not subtract it a second time
        }
    }
    if (!dry) { try { tnt.core.storage.save(); tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ } }
    toast(`${dry ? 'TNT dry run, nothing was sent. Would deploy ' : 'Deployed '}${lines.join('; ')}`);
    clear();
}

// ---- dragging a Big Full Army / Navy handle to another town's row ----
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
    const tr = [...(table?.querySelectorAll('tr[data-city-id]') || [])].find(r => { const b = r.getBoundingClientRect(); return e.clientY >= b.top && e.clientY < b.bottom; });
    let left = e.clientX - 13, top = e.clientY - 13;
    if (tr) {
        const b = tr.getBoundingClientRect(), own = String(tr.dataset.cityId) === drag.src;
        const strip = own ? null : tr.querySelector('.tnt_fullstrip');   // next to the handles the target town already has
        left = own ? drag.box.getBoundingClientRect().left : strip ? strip.getBoundingClientRect().right + 1 : table.getBoundingClientRect().right + 3;
        top = (b.top + b.bottom) / 2 - 13;
    }
    drag.ghost.style.left = `${left}px`;
    drag.ghost.style.top = `${top}px`;
    drag.dst = tr && String(tr.dataset.cityId) !== drag.src ? tr.dataset.cityId : null;
    light(drag.dst ? tr : null);
}
function bindDrag() {
    document.addEventListener('pointerdown', (e) => {
        const box = e.button === 0 && e.target.closest?.('.tnt_fullbox');
        if (!box) return;
        e.preventDefault();   // no text selection while dragging
        endDrag();
        drag = { kind: box.dataset.kind, src: String(box.dataset.cityId), index: Number(box.dataset.box), box, x: e.clientX, y: e.clientY, ghost: null, dst: null };
    });
    document.addEventListener('pointermove', moveDrag);
    document.addEventListener('pointerup', () => {
        if (!drag) return;
        const { kind, src, index, dst } = drag;
        endDrag();
        if (!dst) return;
        // the handle is worked out again: the counts may have changed while it was dragged
        const force = FULL_FORCES[kind], box = forceBoxes(tnt.data.storage.city?.[src]?.[kind], fullSet(tnt.settings.get(force.setting), force.defaults))[index];
        if (box) deployFrom(dst, kind, { [src]: box.units });
    });
    document.addEventListener('pointercancel', endDrag);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') endDrag(); });
}

// ---- right-click menu and the dialog ----
function closeMenu() { document.querySelectorAll('.tnt_troopmenu').forEach(m => m.remove()); }
function menuBox(x, y) {
    const m = document.createElement('div'); m.className = 'tnt_troopmenu';
    m.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:100002;background:#fdf7dd;border:1px solid #542c0f;box-shadow:2px 2px 6px rgba(0,0,0,.4);font:12px Arial,sans-serif;min-width:200px;padding:2px 0`;
    return m;
}
// items: null = a line, { label, run } or { label, sub: items } (opens beside it on hover), off = greyed
function fill(m, items) {
    let child = null;
    const shut = () => { while (child) { child.el.remove(); child = child.next; } };
    items.forEach(it => {
        if (!it) { const hr = document.createElement('div'); hr.style.cssText = 'border-top:1px solid #d9c79a;margin:2px 0'; m.appendChild(hr); return; }
        const d = document.createElement('div'); d.textContent = it.label + (it.sub ? '  ▸' : '');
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
function menu(x, y, items) {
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

// what the menu entry should build: mode 'missing' = fill up the handle's army (less what is in training in that town), 'new' = one whole set
function wantedFor(kind, cityId, index, mode) {
    const force = FULL_FORCES[kind], set = fullSet(tnt.settings.get(force.setting), force.defaults);
    if (mode === 'new') return { wanted: set, training: {} };
    const box = forceBoxes(tnt.data.storage.city?.[cityId]?.[kind], set)[index];
    const pending = pendingUnits(batchesOf(cityId, kind), Date.now()).units;
    const wanted = {}, training = {};
    for (const [code, n] of Object.entries(box?.missing || {})) {
        const t = Math.min(n, pending[code] || 0);
        if (t > 0) training[code] = t;
        if (n > t) wanted[code] = n - t;
    }
    return { wanted, training };
}

function planWindow(kind, cityId, index, mode, scope) {
    const by = buildBy(), force = FULL_FORCES[kind], cities = tnt.data.storage.city || {};
    const { wanted, training } = wantedFor(kind, cityId, index, mode);
    const now = Date.now();
    const towns = townsInScope(cities, cityId, scope).map(t => ({ ...t, queueSecs: Math.max(0, ...batchesOf(t.id, kind).map(b => (b.endAt - now) / 1000)) }));
    const owned = {};
    Object.values(cities).forEach(c => Object.entries(c?.[kind] || {}).forEach(([code, n]) => { owned[code] = (owned[code] || 0) + n; }));
    const plan = planBuild({ wanted, towns, stats: TNT_UNIT_STATS, by, research: tnt.data.storage.research || {}, owned });
    const num = (n) => Number(n || 0).toLocaleString('en-US');
    const res = BUILD_RESOURCES.filter(r => plan.total[r]);
    const resName = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal', sulfur: 'Sulfur' };
    const cell = (v, head) => `<${head ? 'th' : 'td'} style="border:1px solid #d9c79a;padding:3px 6px;vertical-align:top;text-align:${head ? 'center' : 'right'}">${v}</${head ? 'th' : 'td'}>`;
    const left = (v) => `<td style="border:1px solid #d9c79a;padding:3px 6px;vertical-align:top;max-width:280px">${v}</td>`;
    const wait = (s) => (s > 0 ? (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m` : `${Math.ceil(s / 60)}m`) : 'now');
    let html = `<div style="font-weight:bold;margin-bottom:6px">${mode === 'new' ? `Build a new ${force.name}` : `Build what is missing for the ${force.name}`} in ${cityName(cityId)}: ${BUILD_SCOPES.find(x => x[0] === scope)[1].toLowerCase()}, by ${by === 'time' ? 'time' : 'sulfur cost'}</div>`;
    if (plan.orders.length) {
        html += `<table style="border-collapse:collapse;font:12px Arial,sans-serif"><tr>${cell('Town', true)}${cell('Units', true)}${res.map(r => cell(resName[r], true)).join('')}${cell('Citizens', true)}${cell('Queue free', true)}</tr>`
            + plan.orders.map(o => `<tr>${left(cityName(o.id))}${left(unitList(kind, o.units))}${res.map(r => cell(num(o.cost[r]))).join('')}${cell(num(o.citizens))}${cell(wait(o.queueSecs))}</tr>`).join('')
            + `<tr style="font-weight:bold">${left('Total')}${left('')}${res.map(r => cell(num(plan.total[r]))).join('')}${cell(num(plan.citizens))}${cell('')}</tr></table>`;
    } else if (!Object.keys(plan.short).length) html += '<div>Nothing to build.</div>';
    if (Object.keys(training).length) html += `<div style="margin-top:6px">Already in training here: ${unitList(kind, training)}</div>`;
    const short = Object.entries(plan.short);
    if (short.length) html += `<div style="margin-top:6px;color:#a02818">Cannot be built: ${short.map(([c, x]) => `${x.n} ${unitLabel(kind, c)} (${x.why})`).join(', ')}</div>`;
    html += '<div style="margin-top:6px;color:#7a6a48">Training time is not known to TNT yet. TNT cannot place the order yet either: nothing is sent.</div>'
        + '<div style="margin-top:8px;text-align:right"><button data-a="go" disabled>Build</button> <button data-a="no">Close</button></div>';
    document.getElementById('tntTroopDlg')?.remove();
    const d = document.createElement('div'); d.id = 'tntTroopDlg';
    d.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);max-height:70vh;overflow:auto;z-index:100003;background:#fdf7dd;border:2px solid #542c0f;padding:10px 14px;font:12px Arial,sans-serif;box-shadow:3px 3px 10px rgba(0,0,0,.5);white-space:normal;min-width:420px';
    d.innerHTML = html;
    document.body.appendChild(d);
    d.onclick = (e) => { if (e.target.dataset?.a === 'no') d.remove(); };
}

function handleMenu(x, y, handle) {
    const kind = handle.dataset.kind, cityId = String(handle.dataset.cityId), index = Number(handle.dataset.box);
    const complete = !Object.keys(wantedFor(kind, cityId, index, 'missing').wanted).length;
    const scopes = (mode) => BUILD_SCOPES.map(([scope, label]) => ({ label, run: () => planWindow(kind, cityId, index, mode, scope) }));
    const pick = (value, label) => ({ label: `${buildBy() === value ? '☑' : '☐'} ${label}`, run: () => { tnt.settings.set('buildBy', value); handleMenu(x, y, handle); } });
    menu(x, y, [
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
    d.style.cssText = 'position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:100003;background:#fdf7dd;border:2px solid #542c0f;padding:10px 14px;font:12px Arial,sans-serif;box-shadow:3px 3px 10px rgba(0,0,0,.5)';
    const unitName = (c) => (selKind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS).find(u => u.code === c)?.name || c;
    d.innerHTML = `<div style="font-weight:bold;margin-bottom:6px">Deploy to ${cityName(dstId)}${isDry() ? ' (dry run)' : ''}</div>`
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
    const handle = e.target.closest?.('.tnt_fullbox');
    if (handle) {
        e.preventDefault();
        $(handle).trigger('mouseout');   // its tooltip would cover the menu
        handleMenu(e.clientX, e.clientY, handle);
        return;
    }
    const td = e.target.closest?.(`${TABLES.split(', ').map(t => t + ' td').join(', ')}`);
    if (!td) return;
    const table = td.closest('table'), kind = table.id === 'tnt_army_table' ? 'army' : 'fleet';
    const tr = td.closest('tr'), cityId = tr?.dataset.cityId;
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
        const ok = sel.size > 0 && selKind === kind;
        items.push({ label: ok ? `Deploy selection to ${cityName(cityId)} (all)` : 'Deploy selection here (select units first)', off: !ok, run: () => send(cityId) });
        items.push({ label: 'Deploy half of the selection here', off: !ok, run: () => send(cityId, (s, c) => Math.floor(atHome(s, c, kind) / 2)) });
        items.push({ label: 'Choose amounts and deploy…', off: !ok, run: () => dialog(cityId) });
    }
    items.push(null, { label: 'Clear selection', off: !sel.size, run: clear });
    menu(e.clientX, e.clientY, items);
}

export function bind() {
    if (bound) return; bound = true;
    // capture phase: a click on a town name while units are selected sends instead of switching the town
    document.addEventListener('click', (e) => {
        if (!e.target.closest) return;
        const cell = e.target.closest(`${TABLES.split(', ').map(t => t + ' td').join(', ')}`);
        const menuEl = e.target.closest('.tnt_troopmenu'); if (!menuEl) closeMenu();
        if (!cell || cell.classList.contains('tnt_config_cell') || e.target.closest('.tnt_fullbox')) return;   // an army handle is for dragging, a click on it sends nothing
        const table = cell.closest('table'), kind = table.id === 'tnt_army_table' ? 'army' : 'fleet';
        const cityId = cell.closest('tr')?.dataset.cityId;
        if (cell.matches('td.tnt_unit[data-unit]')) { if (!cityId) return; e.preventDefault(); e.stopPropagation(); toggle(cityId, cell.dataset.unit, kind, e.ctrlKey || e.metaKey); return; }
        if (cell.matches('td[data-sumcell]')) { if (!cityId) return; e.preventDefault(); e.stopPropagation(); toggleTown(cityId, kind, e.ctrlKey || e.metaKey); return; }
        if (cell.matches('td.tnt_city') && sel.size && selKind === kind && cityId) { e.preventDefault(); e.stopImmediatePropagation(); send(cityId); }
    }, true);
    document.addEventListener('contextmenu', onContext);
    bindDrag();
}
