import { tnt } from '../../core/tnt.js';
import { mergeOrder, matchCity, planList, cleanName } from '../../shared/cityOrder.js';
import { knownTownGoods, goodOfCoords, goodFile } from '../../shared/townGood.js';
// cityOrder (game town order in the game's lists): the game applies the Town Order (Options > Town Order, Sort by Custom) only to
// its city dropdown. Every other list that shows only own cities (palace, finances, port, dockyard, shrine, ...) comes in the
// server's id order, so this module puts them in the game's order (tnt.ikariam.get.city.order()) and puts the picture of the
// town's trade good in front of each town name. TNT keeps no order of its own.
const SLOT_CLASSES = ['alt', 'first-child', 'last-child'];
const ENTRY_TAGS = 'tr, li, option, div';
const TILE_CAP = 80;       // a div only counts as a list entry when it is small (tiles, not page layout)
// Lists that show own cities among other players' towns in the game's own order: left alone
// (the mine/resource donation table keeps the player's rows together, own cities on top).
const SKIP_LISTS = '[id^="tnt"], .tntNoCityOrder, .tnt_info_panel, #tntOptionsView, #donationTableContainer, .donationTable, #mainview table.donation, #merchantNavy';
const NO_ICONS = '#culturalPossessions_assign, body#culturalPossessions_assign #mainview';   // Museum > Distribute cultural goods: sorted like the others, but the game's own building icons stay (no trade good picture)   // the Trade Fleet table pairs every row with a cargo row: moving rows apart shifts the cargo bars
// The Town Order editor in the game's Options (a drag-and-drop list, Save Order) must keep the order the player is building:
// it is never reordered (icons are still added), and nothing is reordered while a mouse button is held down.
function isOrderEditor(parent) {
    if (parent.closest('.ui-sortable, [class*="sortable"], [id*="ustomOrder"], [id*="itySort"]')) return true;
    const save = document.getElementById('saveCityCustomOrder');
    if (!save) return false;
    const box = save.closest('form, .contentBox01h, #mainview') || save.parentElement;
    return !!box && box.contains(parent);
}
const state = { dragging: false, ctx: null, observer: null, timer: null, busy: false, found: new Set() };

export function cityIcon(good) {
    const img = document.createElement('img');
    img.className = 'tntCityIcon';
    img.src = `/cdn/all/both/resources/icon_${good}.png`;
    img.style.cssText = 'height:14px;width:auto;vertical-align:middle;margin-right:4px;';
    return img;
}
const TRADEGOOD = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };

// Own cities as the game lists them now: [{ id, name, coords, tradegood }]
function ownCities() {
    const list = tnt.ikariam?.get?.city?.list?.() || [];
    return list.filter(c => c.own).map(c => ({ id: String(c.id), name: c.name, coords: c.coords, tradegood: c.tradegood }));
}

// Other towns of the header list (occupied towns, red in the dropdown): name -> good number, from the list's own tradegood or else the island's good by its coordinates
function otherTowns() {
    const out = new Map();
    for (const c of (tnt.ikariam?.get?.city?.list?.() || [])) {
        if (c.own || !c.name) continue;
        const m = /(\d+)\s*:\s*(\d+)/.exec(c.coords || '');
        const g = TRADEGOOD[c.tradegood] ? c.tradegood : (m ? goodOfCoords(tnt.data?.storage, m[1], m[2]) : null);
        if (g) out.set(cleanName(c.name), g);
    }
    return out;
}

const api = {
    // The game's own order of the own cities now (new ones last)
    order: () => mergeOrder(tnt.ikariam?.get?.city?.order?.() || [], ownCities().map(c => c.id)),
    cities: ownCities,
    // Names of the lists that were reordered on this page (for the debug console)
    found: () => [...state.found],
    apply: (root) => applyTo(root || document)
};

// ---- game lists ----
function probeOf(el, cities) {
    const texts0 = [];
    const attrs = ['selectvalue', 'value', 'id', 'data-city-id', 'data-cityid'].map(a => el.getAttribute(a)).filter(v => v != null);
    const picked = el.querySelector('select.js_citySelect');   // Gods' Shrine row: the town chosen in the row's drop-down
    if (picked && picked.value && picked.value !== '0') attrs.unshift(picked.value);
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

// The entries of a parent when it is a plain list of own cities, else null
function cityList(parent, cities) {
    const entries = [...parent.children].filter(e => e.matches(ENTRY_TAGS) && (e.tagName !== 'DIV' || e.querySelectorAll('*').length < TILE_CAP));
    if (entries.length < 2) return null;
    // (the Gods' Shrine worship list has a "worshipping since" date in every row but is a plain town list)
    if (!parent.classList.contains('worshiping') && entries.some(e => /\b\d{1,2}\.\d{1,2}\.\d{4}\b/.test(e.textContent))) return null;   // dated rows (Mayor town news, reports) are in time order, never city order
    const ids = entries.map(e => matchCity(probeOf(e, cities), cities));
    if (ids.filter(i => i === null).length >= ids.filter(i => i !== null).length) return null;   // rows that come in pairs (a city row plus a detail row) are not a plain city list
    return { entries, ids };
}

function reorderParent(parent, cities, order) {
    const found = cityList(parent, cities);
    if (!found) return false;
    const { entries, ids } = found;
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

// The trade good picture before the town name of every entry (the leaf element whose text is the name, with or without [x:y])
// An entry of a town list that is no own town (an occupied town in the header dropdown): its picture by name
function decorateOther(entry, others) {
    if (!others.size || entry.tagName === 'OPTION') return;
    const leaves = [entry, ...entry.querySelectorAll('a, td, span, div, b, strong, p')].filter(n => !n.firstElementChild && others.has(cleanName(n.textContent)));
    const target = leaves[0];
    if (!target) return;
    const file = goodFile(others.get(cleanName(target.textContent)));
    if (!file) return;
    const text = [...target.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
    const m = text && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text.nodeValue);
    if (m && m[2].trim()) { text.nodeValue = m[1]; text.after(cityIcon(file), document.createTextNode(m[2])); }
    else target.insertBefore(cityIcon(file), target.firstChild);
}

function decorateParent(parent, cities) {
    const found = cityList(parent, cities);
    if (!found) return false;
    // Table rows with a button per town (Dockyard "To the Trading Port") are tall in the game: make them compact so all towns fit
    const mine = found.entries.filter((e, i) => found.ids[i] !== null);   // (the header row is no town)
    if (mine.every(e => e.tagName === 'TR' && e.querySelector('input.button, a.button, button'))) parent.classList.add('tntCompactRows');
    const byId = Object.fromEntries(cities.map(c => [c.id, c]));
    const others = otherTowns();
    const current = String(tnt.ikariam?.get?.city?.current?.()?.id ?? '');
    found.entries.forEach((entry, i) => {
        const c = byId[found.ids[i]];
        if (!c && found.ids[i] === null && !entry.querySelector('.tntCityIcon') && !entry.closest(NO_ICONS)) decorateOther(entry, others);
        // the town on screen is bold in every list; only an entry that shows the town's name counts (a tab or a fleet row can carry the current town id in a link without being a town row)
        if (c && entry.tagName !== 'OPTION') entry.classList.toggle('tntCurrentCity', c.id === current && cleanName(entry.textContent).includes(cleanName(c.name)));
        const good = c && TRADEGOOD[c.tradegood];
        if (!good || entry.querySelector('.tntCityIcon') || entry.closest(NO_ICONS)) return;
        const name = cleanName(c.name);
        const leaves = [entry, ...entry.querySelectorAll('a, td, span, div, b, strong, p')].filter(n => !n.firstElementChild && cleanName(n.textContent) === name);
        const target = leaves[0];
        if (!target || target.tagName === 'OPTION') return;
        // "[31:5] Name": the coordinates stay in front, the picture goes between them and the name
        const text = [...target.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
        const m = text && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text.nodeValue);
        if (m && m[2].trim()) {
            text.nodeValue = m[1];
            text.after(cityIcon(good), document.createTextNode(m[2]));
        } else target.insertBefore(cityIcon(good), target.firstChild);
    });
    return true;
}

// The closed drop-down boxes ("[31:5] Korsør", the town selector in the header) are no list: give their name the picture too
function decorateButtons(root, cities) {
    const byName = new Map(cities.map(c => [cleanName(c.name), c])), others = otherTowns();
    const scope = root === document ? root : (root.nodeType === 1 ? (root.closest('.select_container') || root) : null);
    if (!scope) return;
    scope.querySelectorAll('.dropDownButton a, .dropDownButton').forEach(a => {
        if (a.firstElementChild && !a.firstElementChild.classList.contains('tntCityIcon')) return;
        if (a.querySelector('.tntCityIcon') || a.closest('[id^="tnt"], #tntOptionsView')) return;
        const nm = cleanName(a.textContent), c = byName.get(nm);
        const good = c ? TRADEGOOD[c.tradegood] : goodFile(others.get(nm));
        if (!good) return;
        const text = [...a.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
        const m = text && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text.nodeValue);
        if (m && m[2].trim()) { text.nodeValue = m[1]; text.after(cityIcon(good), document.createTextNode(m[2])); }
        else a.insertBefore(cityIcon(good), a.firstChild);
    });
}


// ---- town names that are no plain list of own towns (Military window: Troop movements origin and target, Occupied Cities/Ports) ----
// Own and foreign towns alike get the luxury good picture of the island they stand on, when the island's good is known
// (own towns, islands seen in the game, towns of followed players). Markup of these tables is not recorded: every text node that is
// exactly a known town name (or "Island [x:y]") gets its picture, one pass per root; unknown towns and islands stay without.
const TOWN_SCOPES = '#militaryAdvisor';
const ISLAND_TEXT = /^\s*(.*\S)\s*\[\s*(\d+)\s*:\s*(\d+)\s*\]\s*$/;
function iconBefore(textNode, good) {
    const prev = textNode.previousSibling;
    if (prev && prev.nodeType === 1 && prev.classList.contains('tntCityIcon')) return false;
    textNode.parentNode.insertBefore(cityIcon(good), textNode);
    return true;
}
function decorateTownNames(scope, known, storage) {
    if (!scope || scope.closest(SKIP_LISTS) || scope.closest(NO_ICONS)) return;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.nodeValue.trim().length > 1 && n.parentElement && !n.parentElement.closest('script, style, option, select, textarea, th, .tntCityIcon') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
    });
    const nodes = []; for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    for (const node of nodes) {
        const raw = node.nodeValue, isl = ISLAND_TEXT.exec(raw);
        let g = null;
        if (isl) g = goodOfCoords(storage, isl[2], isl[3]);
        if (!g) { const t = cleanName(raw).toLowerCase(); g = known.get(t) || null; }
        // an island cell next to an unlisted occupied town: the town of the same row says which good it is
        const tr = node.parentElement.closest('tr');
        if (!g && isl && tr) { const first = tr.querySelector('td'); const t = first && cleanName(first.textContent).toLowerCase(); g = t && known.get(t) || null; }
        const file = g && goodFile(g);
        if (!file) continue;
        const m = /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(raw);   // "[31:5] Name": the coordinates stay in front
        if (m && m[2].trim()) { node.nodeValue = m[1]; const rest = document.createTextNode(m[2]); node.after(rest); iconBefore(rest, file); } else iconBefore(node, file);
        // the Occupied tables' Town column: the town stands on the island of its row
        if (isl && tr) {
            const first = tr.querySelector('td');
            const tn = first && !first.contains(node) && [...first.childNodes].find(c => c.nodeType === 3 && c.nodeValue.trim());
            if (tn && !first.querySelector('.tntCityIcon')) iconBefore(tn, file);
        }
    }
}
function decorateTowns(roots) {
    if (typeof document === 'undefined') return;
    const scopes = new Set();
    for (const r of roots) {
        if (r === document) { const s = document.querySelector(TOWN_SCOPES); if (s) scopes.add(s); }
        else if (r.nodeType === 1) { const c = r.closest(TOWN_SCOPES); if (c) scopes.add(r); else r.querySelectorAll?.(TOWN_SCOPES).forEach(s => scopes.add(s)); }
    }
    if (!scopes.size) return;
    const storage = { ...tnt.data?.storage, city: tnt.ikariam?.get?.city?.own?.() || {} };
    const known = knownTownGoods(storage, tnt.ikariam?.get?.city?.list?.() || []);
    scopes.forEach(s => { try { decorateTownNames(s, known, storage); } catch (e) { tnt.core.debug.warn(`[TNT] cityOrder town names failed: ${e.message}`, 1); } });
}

// Work is cut into slices of about SLICE_MS so a big page (city view, many lists) never blocks the game for a long time
// (Chrome's "[Violation] 'setTimeout' handler took N ms", measured 60-116 ms with the dev slow-timer report, 2026-12-20).
const SLICE_MS = 12;
const notList = new WeakMap();   // parent -> child count when a full-document scan found it is no town list (skipped until its children change)
let queue = [], pumping = false;

function collectParents(roots) {
    const parents = new Set();
    const add = (el) => { if (el.nodeType === 1 && el.matches(ENTRY_TAGS) && el.parentElement) parents.add(el.parentElement); };
    for (const root of roots) {
        if (root === document) document.querySelectorAll(ENTRY_TAGS).forEach(add);
        else if (root.nodeType === 1) { const e = root.closest(ENTRY_TAGS); if (e) add(e); add(root); root.querySelectorAll(ENTRY_TAGS).forEach(add); }
    }
    // a list needs two or more entries: drop the rest before any costly test
    return [...parents].filter(p => p.childElementCount >= 2);
}

function processParents(list, cities, order, fullScan) {
    state.busy = true;
    try {
        for (const p of list) {
            if (!document.contains(p)) continue;
            if (p.closest(SKIP_LISTS) || p.querySelector(':scope > tr.avatar')) continue;       // never TNT's own tables or dialog, nor the donation table
            if (fullScan && notList.get(p) === p.childElementCount) continue;
            try {
                if (!state.dragging && !isOrderEditor(p)) reorderParent(p, cities, order);
                if (!decorateParent(p, cities) && fullScan) notList.set(p, p.childElementCount);
            } catch (e) { tnt.core.debug.warn(`[TNT] cityOrder list failed: ${e.message}`, 1); }
        }
    } finally { state.busy = false; }
}

function pump() {
    pumping = false;
    if (state.busy || !queue.length) return;
    const cities = ownCities();
    if (cities.length < 2) { queue = []; return; }
    const order = api.order();
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < SLICE_MS) {
        const job = queue[0];
        const chunk = job.list.splice(0, 5);
        if (chunk.length) processParents(chunk, cities, order, job.fullScan);
        if (!job.list.length) queue.shift();
    }
    if (queue.length) { pumping = true; setTimeout(pump, 0); }
}

function applyTo(roots) {
    if (state.busy) return;
    roots = Array.isArray(roots) ? roots : [roots];
    const cities = ownCities();
    if (cities.length < 2) return;
    try { roots.forEach(r => decorateButtons(r, cities)); } catch (e) { tnt.core.debug.warn(`[TNT] cityOrder buttons failed: ${e.message}`, 1); }
    try { decorateTowns(roots); } catch (e) { tnt.core.debug.warn(`[TNT] cityOrder towns failed: ${e.message}`, 1); }
    const fullScan = roots.includes(document);
    queue.push({ list: collectParents(roots), fullScan });
    if (!pumping) { pumping = true; setTimeout(pump, 0); }
}

function startObserver() {
    const pending = new Set();
    state.observer = new MutationObserver((muts) => {
        if (state.busy) return;
        for (const m of muts) m.addedNodes.forEach(n => { if (n.nodeType === 1) pending.add(n); else if (n.nodeType === 3 && n.parentElement) pending.add(n.parentElement); });   // the game rewrites a name by replacing its text: look at the parent
        if (!pending.size || state.timer) return;
        state.timer = setTimeout(() => {
            state.timer = null;
            const nodes = [...pending].filter(n => document.contains(n)); pending.clear();
            if (nodes.length) applyTo(nodes);   // one pass for the whole batch (cities and order are read once)
        }, 120);
    });
    state.observer.observe(document.body, { childList: true, subtree: true });
}

export const cityOrderModule = {
    id: 'cityOrder',
    name: 'Town order in game lists',
    description: "Puts the game's lists of your towns in your Town Order (Game options) and shows each town's trade good",
    init(ctx) {
        state.ctx = ctx;
        if (typeof document !== 'undefined' && !document.getElementById('tntCityListStyle')) {
            const st = document.createElement('style');
            st.id = 'tntCityListStyle';
            st.textContent = '.tntCurrentCity:not(tr) { box-shadow: inset 0 0 0 100px rgba(90, 80, 60, 0.22); } .tntCurrentCity > td { box-shadow: inset 0 0 0 100px rgba(90, 80, 60, 0.22); } .tntCurrentCity, .tntCurrentCity > a:not(.button), .tntCurrentCity td:not(:has(.button)), .tntCurrentCity b { font-weight: bold !important; color: #3a2410 !important; } .tntCompactRows > tr > td { padding-top: 0 !important; padding-bottom: 0 !important; height: 32px !important; line-height: 1.1; } .tntCompactRows > tr > td * { margin-top: 0 !important; margin-bottom: 0 !important; } .tntCompactRows .button { padding-top: 1px !important; padding-bottom: 1px !important; }';
            (document.head || document.documentElement).appendChild(st);
        }
        if (typeof document !== 'undefined') {
            document.addEventListener('mousedown', () => { state.dragging = true; }, true);
            document.addEventListener('mouseup', () => { state.dragging = false; }, true);
        }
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
