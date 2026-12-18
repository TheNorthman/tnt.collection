import { tnt } from '../../core/tnt.js';
import { mergeOrder, sortByOrder, moveId, matchCity, planList } from '../../shared/cityOrder.js';
// cityOrder: the user's own order of their cities, used by TNT's tables and applied to every game list that
// shows only own cities (city dropdown, palace, finances, port, transport targets, ...).
// Storage (tnt:mod:cityOrder): { enabled: bool, orders: { "<playerId>": ["554", ...] } }  (one order per account)

const SLOT_CLASSES = ['alt', 'first-child', 'last-child'];
const ENTRY_TAGS = 'tr, li, option, div';
const TILE_CAP = 40;       // a div only counts as a list entry when it is small (tiles, not page layout)
// Lists that show own cities among other players' towns in the game's own order: left alone
// (the mine/resource donation table keeps the player's rows together, own cities on top).
const SKIP_LISTS = '[id^="tnt"], .tnt_info_panel, #tntOptionsView, #donationTableContainer, .donationTable, #mainview table.donation, #merchantNavy';   // the Trade Fleet table pairs every row with a cargo row: moving rows apart shifts the cargo bars
const state = { ctx: null, observer: null, timer: null, busy: false, found: new Set() };

const playerKey = () => String(tnt.get.player.id() || 'default');

// Own cities as the game lists them now: [{ id, name, coords }]
function ownCities() {
    const list = tnt.ikariam?.get?.city?.list?.();
    if (list && list.length) return list.filter(c => c.own).map(c => ({ id: String(c.id), name: c.name, coords: c.coords }));
    const all = tnt.get.player.list.cities() || {};
    return Object.keys(all).map(id => ({ id, name: all[id].name, coords: all[id].coordinates }));
}

const api = {
    enabled: () => !!state.ctx && !!state.ctx.storage.get('enabled', false),
    // The saved order merged with the cities that exist now (new ones last, removed ones gone)
    order: () => mergeOrder((state.ctx?.storage.get('orders', {}) || {})[playerKey()], ownCities().map(c => c.id)),
    // Sort city ids; unchanged when the feature is off
    sortIds: (ids) => (api.enabled() ? sortByOrder(ids, api.order()) : ids),
    cities: ownCities,
    save(order, enabled) {
        if (!state.ctx) return false;
        const orders = state.ctx.storage.get('orders', {}) || {};
        orders[playerKey()] = mergeOrder(order, ownCities().map(c => c.id));
        state.ctx.storage.set('orders', orders);
        state.ctx.storage.set('enabled', !!enabled);
        return true;
    },
    // Names of the lists that were reordered on this page (for the debug console)
    found: () => [...state.found],
    apply: (root) => applyTo(root || document),

    // ---- the editor (Cities tab of the options dialog) ----
    editorHtml() {
        if (!state.ctx) return '<div class="content" style="padding:10px;">The "City order" module is switched off (Modules tab).</div>';
        const byId = Object.fromEntries(ownCities().map(c => [c.id, c]));
        const btn = (cls, img) => `<button type="button" class="tntCityOrderBtn ${cls}" style="cursor:pointer;border:none;width:17px;height:17px;background:url(/cdn/all/both/friends/${img}) no-repeat center 0;"></button>`;
        const rows = api.order().map((id, i) => `<tr class="${i % 2 ? 'alt' : ''}" draggable="true" data-city-id="${id}" style="cursor:move;"><td style="width:50px;">${btn('up', 'button17_up.png')}${btn('down', 'button17_down.png')}</td><td>${byId[id]?.name ?? id}</td><td>${byId[id]?.coords ?? ''}</td></tr>`).join('');
        return `
            <div class="tntBox tntWide">
                <h3>City order</h3>
                <div class="content"><table class="table01"><tbody>
                    <tr><td style="width:60px;"><input id="tntCityOrderEnabled" type="checkbox" class="notifications checkbox"${api.enabled() ? ' checked="checked"' : ''} /></td><td colspan="2">Use my city order in TNT's tables and in the game's city lists</td></tr>
                    <tr><td colspan="3" style="font-size:11px;color:#666;">Use the arrows or drag a city to a new place, then press Save.</td></tr>
                </tbody><tbody id="tntCityOrderList">${rows}</tbody></table></div>
            </div>`;
    },
    attachEditor() {
        const list = document.getElementById('tntCityOrderList');
        if (!list) return;
        const realt = () => [...list.children].forEach((tr, i) => tr.classList.toggle('alt', i % 2 === 1));
        list.addEventListener('click', (ev) => {
            const b = ev.target.closest('button.tntCityOrderBtn');
            if (!b) return;
            const tr = b.closest('tr');
            const ids = [...list.children].map(r => r.getAttribute('data-city-id'));
            const next = moveId(ids, tr.getAttribute('data-city-id'), b.classList.contains('up') ? -1 : 1);
            const rowsById = Object.fromEntries([...list.children].map(r => [r.getAttribute('data-city-id'), r]));
            next.forEach(id => list.appendChild(rowsById[id]));
            realt();
        });
        let dragged = null;
        list.addEventListener('dragstart', (ev) => { dragged = ev.target.closest('tr'); try { ev.dataTransfer.setData('text/plain', 'city'); } catch { /* old browsers */ } });
        list.addEventListener('dragover', (ev) => { if (dragged) ev.preventDefault(); });
        list.addEventListener('drop', (ev) => {
            const target = ev.target.closest('tr');
            if (!dragged || !target || target === dragged) return;
            ev.preventDefault();
            const before = [...list.children].indexOf(dragged) > [...list.children].indexOf(target);
            list.insertBefore(dragged, before ? target : target.nextSibling);
            dragged = null; realt();
        });
    },
    // Called by the options Save button
    saveFromEditor() {
        const list = document.getElementById('tntCityOrderList');
        if (!list || !state.ctx) return;
        api.save([...list.children].map(r => r.getAttribute('data-city-id')), document.getElementById('tntCityOrderEnabled').checked);
    }
};

// ---- game lists ----
function probeOf(el, cities) {
    const texts0 = [];
    const attrs = ['selectvalue', 'value', 'id', 'data-city-id', 'data-cityid'].map(a => el.getAttribute(a)).filter(v => v != null);
    const hrefs = [...el.querySelectorAll('a[href]')].slice(0, 6).map(a => a.getAttribute('href'));
    // tiles (Trading Port transport list) can carry the city in an onclick or data attribute instead of a link
    for (const n of [el, ...el.querySelectorAll('[onclick], [data-city-id], [data-cityid], [data-destination]')].slice(0, 8)) {
        const oc = n.getAttribute('onclick'); if (oc) hrefs.push(oc);
        for (const a of ['data-city-id', 'data-cityid', 'data-destination']) { const v = n.getAttribute(a); if (v != null) attrs.push(v); }
    }
    if (el.tagName === 'DIV') { const t = el.getAttribute('title'); if (t) texts0.push(t); }
    const texts = texts0;
    if (el.tagName === 'OPTION') texts.push(el.textContent);
    // leaf elements only (a name sits alone in its own cell, link or span), so numbers and other cells never match
    for (const n of el.querySelectorAll('a, td, span, div, b')) if (!n.firstElementChild) texts.push(n.textContent);
    if (!el.firstElementChild) texts.push(el.textContent);
    return { attrs, hrefs, texts };
}

const describe = (p) => `${p.tagName.toLowerCase()}${p.id ? '#' + p.id : ''}${p.className && typeof p.className === 'string' ? '.' + p.className.trim().split(/\s+/).join('.') : ''}` +
    (p.closest('[id]') && p.closest('[id]') !== p ? ' in #' + p.closest('[id]').id : '');

function reorderParent(parent, cities, order) {
    const entries = [...parent.children].filter(e => e.matches(ENTRY_TAGS) && (e.tagName !== 'DIV' || e.querySelectorAll('*').length < TILE_CAP));
    if (entries.length < 2) return false;
    if (entries.some(e => /\b\d{1,2}\.\d{1,2}\.\d{4}\b/.test(e.textContent))) return false;   // dated rows (Mayor town news, reports) are in time order, never city order
    const ids = entries.map(e => matchCity(probeOf(e, cities), cities));
    if (ids.filter(i => i === null).length >= ids.filter(i => i !== null).length) return false;   // rows that come in pairs (a city row plus a detail row) are not a plain city list
    const plan = planList(ids, order);
    if (!plan) return false;
    const nodes = plan.slots.map(i => entries[i]);
    const classes = nodes.map(n => SLOT_CLASSES.map(c => n.classList.contains(c)));
    const markers = nodes.map(n => { const m = document.createComment('tnt'); parent.insertBefore(m, n); return m; });
    nodes.forEach(n => parent.removeChild(n));
    plan.sorted.forEach((srcIndex, k) => {
        const node = entries[srcIndex];
        SLOT_CLASSES.forEach((c, ci) => node.classList.toggle(c, classes[k][ci]));
        parent.insertBefore(node, markers[k]);
        parent.removeChild(markers[k]);
    });
    const d = describe(parent);
    if (!state.found.has(d)) { state.found.add(d); tnt.core.debug.log(`[TNT] cityOrder: reordered list ${d}`, 2); }
    return true;
}

function applyTo(root) {
    if (!api.enabled() || state.busy) return;
    const cities = ownCities();
    if (cities.length < 2) return;
    const order = api.order();
    const parents = new Set();
    const add = (el) => { if (el.nodeType === 1 && el.matches(ENTRY_TAGS) && el.parentElement) parents.add(el.parentElement); };
    if (root === document) document.querySelectorAll(ENTRY_TAGS).forEach(add);
    else if (root.nodeType === 1) { add(root); root.querySelectorAll(ENTRY_TAGS).forEach(add); }
    state.busy = true;
    try {
        for (const p of parents) {
            if (p.closest(SKIP_LISTS) || p.querySelector(':scope > tr.avatar')) continue;       // never TNT's own tables or dialog, nor the donation table
            try { reorderParent(p, cities, order); } catch (e) { tnt.core.debug.warn(`[TNT] cityOrder list failed: ${e.message}`, 1); }
        }
    } finally { state.busy = false; }
}

function startObserver() {
    const pending = new Set();
    state.observer = new MutationObserver((muts) => {
        if (state.busy) return;
        for (const m of muts) m.addedNodes.forEach(n => { if (n.nodeType === 1) pending.add(n); });
        if (!pending.size || state.timer) return;
        state.timer = setTimeout(() => {
            state.timer = null;
            const nodes = [...pending]; pending.clear();
            nodes.forEach(n => { if (document.contains(n)) applyTo(n); });
        }, 120);
    });
    state.observer.observe(document.body, { childList: true, subtree: true });
}

export const cityOrderModule = {
    id: 'cityOrder',
    name: 'City order',
    description: 'Your own order of cities in TNT tables and game lists (set it in the Cities tab)',
    init(ctx) {
        state.ctx = ctx;
        tnt.cityOrder = api;
        const run = () => { try { applyTo(document); } catch (e) { tnt.core.debug.warn(`[TNT] cityOrder failed: ${e.message}`, 1); } };
        if (typeof document !== 'undefined' && document.body) startObserver();
        ctx.bus.on('ikariam:view.changed', run);
        ctx.bus.on('ikariam:view.refreshed', run);
        ctx.bus.on('ikariam:city.refreshed', run);
        setTimeout(run, 500);
    },
    destroy() {
        if (state.observer) state.observer.disconnect();
        state.observer = null; clearTimeout(state.timer); state.timer = null;
        state.ctx = null; state.found.clear();
        delete tnt.cityOrder;
    }
};

tnt.core.modules.register(cityOrderModule);
