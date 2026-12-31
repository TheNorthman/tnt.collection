// viewTweaks.js: the reactions that used to live inside the ajax.Responder overrides in ikariam/hook.js (restructure step 6).
// Same behavior, now driven by ikariam:* events instead of wrapping the game's own methods:
//   view.changed / view.refreshed  <- the old changeView override (layout, per-view DOM tweaks, tnt.all)
//   city.refreshed (header part)    <- the old updateGlobalData override (collect data, refresh the overview, tnt.all)
//   city.refreshed (background)     <- the old updateBackgroundData override (city UI tweaks, army selection helpers)
// One difference on purpose: handlers run after the whole reply has been processed, not in the middle of it.
// Presentation DOM is allowed here (rule 7.x); game state is read through tnt.ikariam.get only.
import { readQueueFromPage } from '../../ikariam/queueView.js';
import { readServedWine, readServedBonus, readServedMood, isCheersClick } from '../../ikariam/tavernView.js';
import { parseWorkshop } from '../../shared/workshop.js';
import { parseShrine } from '../../shared/shrine.js';
import { parseBuildingText, parseOffers } from '../../shared/buildingFacts.js';
import { toMovements, incomingTo, learnRoutes, MOVEMENTS_VERSION } from '../../shared/incoming.js';
import { parseResearchFlags } from '../../shared/unitAvailability.js';
import { settleArrivals, bookDepartures, bookNews, transferOf } from '../../shared/troopLedger.js';
import { ownedFromPage } from '../../ikariam/unitsInTown.js';
import { storeOwned } from '../../shared/ownedUnits.js';
import { parseTrainingQueue, withTimes, settleTraining } from '../../shared/trainingQueue.js';
import { parseUnitProduction, parseBonusNews, parseOccupationNews, serverOffsetMs } from '../../shared/townNews.js';
import { estimateTroopJourney } from '../../ikariam/troopView.js';
import { tnt } from '../../core/tnt.js';
import { watchDonations } from './donationBars.js';

const debug = (msg, level) => tnt.core.debug.log(msg, level);

// Trade Fleet: the game's "Expand all" arrow (<a onclick="pulldownAll()">) sits in the view header. Independent of events and of the view's
// name, a MutationObserver sees the arrow arrive in the page and clicks it once per element (marked on the link). The click runs the page's
// own inline handler, which also works when the userscript sandbox cannot see the page's pulldownAll global.
let expandObserver = null;
function expandIfPresent() {
    const link = document.querySelector('a[onclick*="pulldownAll"]');
    if (!link || link.dataset.tntExpanded) return;
    link.dataset.tntExpanded = '1';
    setTimeout(() => {
        try {
            link.click();
            debug(`Trade Fleet: Expand all clicked (page pulldownAll visible: ${typeof pulldownAll === 'function'}, rows: ${document.querySelectorAll('.pulldown').length})`, 3);
        } catch (e) { debug(`Trade Fleet expand failed: ${e && e.message}`, 1); }
    }, 300);
}
function watchTradeFleet() {
    if (expandObserver || typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    expandObserver = new MutationObserver(() => { if (tnt.settings.get('merchantNavyExpandAll', true)) expandIfPresent(); });
    expandObserver.observe(document.body, { childList: true, subtree: true });
}

// Gods' Shrine (Worship tab): every town drop-down gets the picture of the town's trade good in front of the name, in the closed
// box and in the opened list. The game redraws those boxes when a choice is made, so a MutationObserver repeats the (idempotent) pass.
const TRADEGOOD_ICON = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };
// Each deity belongs to one trade good (seen on a real account: the town's god is the one of its own trade good)
const DEITY_ICON = { Pan: 'wood', Dionysus: 'wine', Tyche: 'marble', Plutus: 'gold', Theia: 'crystal', Hephaestus: 'sulfur' };
let shrineObserver = null;
function decorateShrine() {
    const root = document.getElementById('shrineOfOlympus') || document.getElementById('mainview');
    if (!root) return;
    const byName = {};
    (tnt.ikariam.get.city.list() || []).filter(c => c.own).forEach(c => { if (TRADEGOOD_ICON[c.tradegood]) byName[c.name] = TRADEGOOD_ICON[c.tradegood]; });
    const mark = (a) => {
        const name = a.textContent.trim();
        const good = byName[name] || DEITY_ICON[name];
        if (!good || a.querySelector('.tntCityIcon')) return;
        const img = document.createElement('img');
        img.className = 'tntCityIcon';
        img.src = `/cdn/all/both/resources/icon_${good}.png`;
        img.style.cssText = 'height:14px;width:auto;vertical-align:middle;margin-right:4px;';
        a.insertBefore(img, a.firstChild);
    };
    root.querySelectorAll('.select_container').forEach(box => {
        box.querySelectorAll('.dropDownButton a').forEach(mark);
        const list = box.id ? document.getElementById(`dropDown_${box.id}`) : null;
        if (list) list.querySelectorAll('li a').forEach(mark);
    });
}
// Remember who worships which deity (storage.shrine) for the Gods' Shrine tooltip; saves and redraws only when something changed.
function readShrine() {
    if (shrineReadAt && Date.now() - shrineReadAt < 1500) return;   // the page changes a lot while the tab is open: read at most every 1.5 s
    shrineReadAt = Date.now();
    const root = document.getElementById('shrineOfOlympus') || document.getElementById('mainview');
    const rows = parseShrine(root);
    if (!rows.length) return;
    const prev = tnt.data.storage.shrine;
    if (prev && JSON.stringify(prev.rows) === JSON.stringify(rows)) return;
    tnt.data.storage.shrine = { rows, seenAt: Date.now() };
    tnt.core.storage.save();
    tnt.dataCollector.show();
}
let shrineReadAt = 0;
function watchShrine() {
    decorateShrine();
    setTimeout(() => { try { readShrine(); } catch (e) { debug(`shrine read failed: ${e.message}`, 1); } }, 500);
    if (shrineObserver || typeof MutationObserver === 'undefined') return;
    let timer = null;
    shrineObserver = new MutationObserver(() => {
        if (timer) return;
        timer = setTimeout(() => { timer = null; try { decorateShrine(); readShrine(); } catch (e) { debug(`shrine icons failed: ${e.message}`, 1); } }, 80);
    });
    shrineObserver.observe(document.body, { childList: true, subtree: true });
}
function unwatchShrine() { if (shrineObserver) { shrineObserver.disconnect(); shrineObserver = null; } }

// Per-view tweaks, keyed by the view the game switched to (ikariam.templateView.id in the old code).
// Remember the upgrade levels the Workshop shows (player-wide); a tab only updates the units it lists.
function readWorkshop() {
            // opened as a dialog the view is not in #mainview: take the box that holds the Improve links, else the whole page
            let html = document.getElementById('mainview')?.innerHTML;
            if (!html || !html.includes('StartWorkshopUpgrade')) {
                const link = document.querySelector('a[href*="StartWorkshopUpgrade"]');
                html = (link ? (link.closest('.contentBox01h')?.parentElement || link.closest('[id]') || document.body) : document.body).innerHTML;
            }
            const w = parseWorkshop(html);
            tnt.debug?.report?.('workshop: view read', { mainview: !!html, hasUpgradeLinks: !!html && html.includes('StartWorkshopUpgrade'), parsed: w ? { damage: Object.keys(w.damage).length, armor: Object.keys(w.armor).length } : null, sample: html ? html.slice(html.indexOf('highlightbox'), html.indexOf('highlightbox') + 700) : null });
            if (w) {
                const st = (tnt.data.storage.workshop ||= { damage: {}, armor: {} });
                Object.assign(st.damage, w.damage); Object.assign(st.armor, w.armor); if (w.cargo) Object.assign(st.cargo ||= {}, w.cargo); st.seenAt = Date.now();
                tnt.core.storage.save();
                tnt.dataCollector.show();     // tooltips are built with the table: redraw so the Workshop tooltip sees the new levels
            }
}

const PROBE_VIEWS = ['tradingPost', 'branchOffice', 'branchOfficeOwnOffers', 'temple', 'blackMarket', 'embassy', 'cinema', 'barracks', 'shipyard'];
// Mayor > Town News: finished unit production changes the Army and Navy tables (the counts only change when a town's troops view is read otherwise)
function readTownNews(tryNo = 1) {
    const rep = (o) => tnt.debug?.report?.('troops: town news read', { at: new Date().toTimeString().slice(0, 8), tryNo, ...o });
    try {
        const root = document.getElementById('tradeAdvisor') || document.getElementById('mainview');
        if (!root) { rep({ note: 'no #tradeAdvisor / #mainview on screen' }); return; }
        // Cinetheatre bonuses ("You have activated a bonus ... + 10 % for 12 hrs"): keep when each runs out, per town and kind
        const bonuses = parseBonusNews(root.innerHTML), offB = bonuses.length ? serverOffsetMs(document.getElementById('GF_toolbar')?.textContent || document.body.textContent.slice(0, 4000)) : null;
        if (bonuses.length && offB !== null) {
            let saved = false;
            const ad = (tnt.data.storage.adVideo ||= {});   // the Cinetheatre bonus is for the whole account, not per town
            for (const b of bonuses) {
                const startAt = Date.UTC(b.y, b.mo - 1, b.d, b.h, b.mi) - offB, cur = ad[b.kind];
                if (cur && cur.startAt >= startAt) continue;
                ad[b.kind] = { pct: b.pct, startAt, endAt: startAt + b.hours * 3600000, town: b.cityId }; saved = true;
            }
            if (saved) { tnt.core.storage.save(); try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ } }
            tnt.debug?.report?.('cinetheatre: bonuses from town news', { at: new Date().toTimeString().slice(0, 8), rows: bonuses.length, stored: tnt.data.storage.adVideo });
        }
        try { const occ = parseOccupationNews(root.innerHTML); if (occ.length) { tnt.core.bus.emit('townNews:occupations', { items: occ }, 'viewTweaks'); tnt.debug?.report?.('town news: occupations', { rows: occ.length, first: occ[0] }); } } catch (err) { /* ignore */ }
        const items = parseUnitProduction(root.innerHTML);
        if (!items.length) {
            rep({ note: 'no unit production rows parsed', trRows: root.querySelectorAll('tr').length, hasText: /Unit production has been completed/i.test(root.textContent) });
            if (tryNo < 3) setTimeout(() => readTownNews(tryNo + 1), 1500);
            return;
        }
        const off = serverOffsetMs(document.getElementById('GF_toolbar')?.textContent || document.body.textContent.slice(0, 4000));
        if (off === null) { rep({ items: items.length, note: 'server clock not found, nothing booked' }); return; }
        const st = tnt.data.storage, ledger = (st.troopLedger ||= { done: {}, entries: [] });
        const log = [];
        const did = bookNews(items, ledger, st.city || {}, off, Date.now(), log, st.training || {});
        const past = (tnt.data.storage.newsLog = [...(tnt.data.storage.newsLog || []), ...log.filter(x => x.why !== 'already handled before')].slice(-60));   // dev: keeps why each row was (not) booked, a later read only says "handled"
        rep({ offsetH: off / 3600000, rows: items.length, decisions: log, earlier: past });
        if (did) {
            tnt.core.storage.save();
            try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ }
            tnt.debug?.report?.('troops: town news booked', { at: new Date().toTimeString().slice(0, 8), offsetH: off / 3600000, entries: ledger.entries.slice(-6) });
        }
    } catch (e) { rep({ error: String(e && e.stack || e).slice(0, 400) }); }
}

export function applyViewTweaks(view) {
    debug(`view tweaks for ${view}`, 3);
    tnt.debug?.report?.('views: last view tweaks', { view, at: new Date().toTimeString().slice(0, 8) });
    // dev report only: what the views of the Specialty buildings look like (their tooltips are built from this), see PROBE_VIEWS
    if (['temple', 'blackMarket', 'branchOffice', 'embassy', 'branchOfficeOwnOffers'].includes(view)) setTimeout(() => {   // figures for the Specialty tooltips
        try {
            const own = view === 'branchOfficeOwnOffers';   // the Trading Post's Own Offers tab belongs to the same building
            const f = own ? parseOffers(document, document.body?.innerText) : parseBuildingText(view, document.body?.innerText);
            if (own) view = 'branchOffice';
            const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
            const city = id && tnt.data.storage.city?.[id];
            if (!city || (!f && view !== 'temple')) return;
            // Temple: the number of priests is the value of the number field next to "Confirm" (markup not recorded: found by an id/name with "priest", else the text field in the Assign priests box)
            if (view === 'temple') {
                const root = document.getElementById('mainview') || document;
                const inp = root.querySelector('input[id*="riest" i], input[name*="riest" i]') || [...root.querySelectorAll('input[type="text"], input:not([type])')].find(i => /^\d+$/.test(String(i.value).trim()) && i.closest('div') && /Confirm/i.test(i.closest('div').parentElement?.innerText || ''));
                const pr = inp ? Number(String(inp.value).replace(/,/g, '')) : NaN;
                if (Number.isFinite(pr) && pr >= 0) {
                    const th = (city.townHall ||= {});
                    if (th.priests !== pr) { th.priests = pr; tnt.core.storage.save(); tnt.dataCollector.show(); }
                    tnt.debug?.report?.('temple: priests read', { priests: pr, input: inp.outerHTML.slice(0, 200) });
                }
            }
            if (!f) return;
            const vf = (city.viewFacts ||= {});
            if (JSON.stringify({ ...vf[view], seenAt: 0 }) === JSON.stringify({ ...vf[view], ...f, seenAt: 0 })) return;
            vf[view] = { ...vf[view], ...f, seenAt: Date.now() };
            tnt.core.storage.save();
            tnt.dataCollector.show();
        } catch (e) { debug(`building view read failed: ${e.message}`, 1); }
    }, 700);
    if (view === 'barracks' || view === 'shipyard') for (const wait of [900, 3500]) setTimeout(() => {   // read twice: the game fills the progress bar width a moment after the page (dev.84)
        // units in training: the side box "Construction queue" (no box = nothing in training)
        try {
            const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
            if (!id) return;
            const el = document.getElementById('unitConstructionList'), now = Date.now(), kind = view === 'barracks' ? 'army' : 'fleet';
            const batches = withTimes(parseTrainingQueue(el ? el.outerHTML : ''), now);
            settleTraining(tnt.data.storage, now);   // batches that finished meanwhile are counted before the queue is replaced
            const rec = ((tnt.data.storage.training ||= {})[id] ||= {});
            const owned = ownedFromPage(document), city = tnt.data.storage.city?.[id];   // the figure under each unit: the town's own count now
            if (storeOwned(city, kind, owned, now)) { tnt.core.storage.save(); try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ } }
            else if (Object.keys(owned).length) tnt.core.storage.save();
            tnt.debug?.report?.('training: units in town', { at: new Date().toTimeString().slice(0, 8), view, city: id, owned, raw: [...document.querySelectorAll('[id*="UnitUnitsAvailable"]')].slice(0, 3).map(e => e.outerHTML.slice(0, 200)) });
            const sig = (l) => JSON.stringify((l || []).map(b => [b.units, Math.round(b.endAt / 20000), !!b.startAt]));   // same queue = same units, end within 20 s, both with or without a start (dev.81 data has none)
            if (sig(rec[kind]?.batches) === sig(batches)) return;
            rec[kind] = { seenAt: now, batches, ...(rec[kind]?.settledAt ? { settledAt: rec[kind].settledAt } : {}) };
            tnt.core.storage.save();
            try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ }
            tnt.debug?.report?.('training: queue read', { at: new Date().toTimeString().slice(0, 8), view, city: id, batches });
        } catch (e) { debug(`training queue read failed: ${e.message}`, 1); }
    }, wait);
    if (tnt.debug?.report && PROBE_VIEWS.includes(view)) setTimeout(() => {
        const box = document.getElementById('mainview') || document.querySelector('.dialog, #container');
        const text = (box?.innerText || '').replace(/\s+/g, ' ').trim();
        tnt.debug.report(`view: ${view}`, { text: text.slice(0, 1500), html: (box?.innerHTML || '').replace(/\s+/g, ' ').slice(0, 2500) });
    }, 600);
    if (view === 'shrineOfOlympus') watchShrine(); else unwatchShrine();
    switch (view) {
        case 'workshop': setTimeout(readWorkshop, 400); break;   // opened as a dialog: the view HTML is in the page a moment after the event
        case 'townHall':
            if (tnt.ikariam.get.city.core()?.isCapital === false && $('#sidebarWidget .indicator').length > 1) {
                $('#sidebarWidget .indicator').last().trigger('click');
            }
            break;
        case 'finances': {
            // Basic Costs box: "- Research (28%)" under Troops, then "- Research (26%)" under Fleets (supply costs repeat the pair).
            const m = [...(document.getElementById('mainview')?.textContent || '').matchAll(/Research \((\d+)%\)/g)].map(x => parseInt(x[1], 10));
            if (m.length >= 2) {
                tnt.data.storage.upkeepDiscount = { army: m[0], fleet: m[1], seenAt: Date.now() };
                tnt.core.storage.save();
            }
            break;
        }
        case 'tradeAdvisor': $('#tradeAdvisor').children('div.contentBox01h').eq(1).hide(); setTimeout(readTownNews, 600); break;
        case 'militaryAdvisor': $('#militaryAdvisor').find('div.contentBox01h').eq(0).hide(); break;
        case 'researchAdvisor': $('#researchAdvisor').find('div.contentBox01h').eq(1).hide(); break;
        case 'diplomacyAdvisor': $('#tab_diplomacyAdvisor').find('div.contentBox01h').eq(2).hide(); break;
        case 'transport': $('#setPremiumJetPropulsion').hide().prev().hide(); break;
        case 'resource': $('#sidebarWidget .indicator').eq(1).trigger('click'); break;
        case 'merchantNavy':
            // Trade Fleet: run the game's own "Expand all" (the arrow in the view header). The rows arrive with the view HTML, so wait until they are in the DOM.
            break;
        case 'plunder':
        case 'deployment':
        case 'plunderFleet':
            // Wait for the dialog to be ready
            setTimeout(() => {
                $('#selectArmy .assignUnits .setMax').trigger('click');
                $('#fleetDeploymentForm .setMax').trigger('click');
                const freeTransporters = tnt.ikariam.get.military.transporters()?.free ?? 0;
                $('#extraTransporter').val(freeTransporters);
                // Prevent 0 transporters when min is clicked
                $('#selectArmy .assignUnits .setMin').on('click', function () {
                    if (parseInt($('#extraTransporter').val()) === 0) $('#extraTransporter').val(freeTransporters);
                });
            }, 1200);
            break;
    }
}

// After a background update (the old updateBackgroundData override); `view` is the page's body id.
export function applyBackgroundTweaks(view) {
    if (view === 'city') tnt.ui.applyUIModifications();
    switch (view) {
        case 'worldmap_iso': break;
        case 'plunder':
        case 'deploymentFleet':
        case 'deployment':
        case 'plunderFleet':
            // Select all units when pillaging
            setTimeout(() => {
                $('#selectArmy .setMax').trigger('click');
                $('#fleetDeploymentForm .setMax').trigger('click');
                const freeTransporters = tnt.ikariam.get.military.transporters()?.free ?? 0;
                $('#extraTransporter').val(freeTransporters);
            }, 1500);
            break;
        case 'unitdescription': {
            // A unit help page says which researches the player has (available / notAvailable); keep it for the Army and Navy tables.
            const flags = parseResearchFlags(document.querySelector('.infoBoxContent')?.innerHTML);
            if (Object.keys(flags).length) {
                const st = (tnt.data.storage.research ||= {});
                Object.entries(flags).forEach(([id, has]) => { st[id] = has; });
                tnt.core.storage.save();
                tnt.dataCollector.show();     // the tables dim or undim at once
            }
            break;
        }
        case 'workshop': readWorkshop(); break;
        case 'tradeAdvisor': debug('tradeAdvisor', 3); break;
    }
}

tnt.debug?.probe?.('workshop: stored', () => ({ stored: tnt.data.storage.workshop || null, mainviewHasLinks: !!document.getElementById('mainview')?.innerHTML.includes('StartWorkshopUpgrade') }));

export const viewTweaksModule = {
    id: 'viewTweaks',
    name: 'View tweaks',
    init(ctx) {
        watchTradeFleet();
        watchDonations();
        const guard = (what, fn) => { try { fn(); } catch (e) { tnt.core.debug.warn(`[TNT] viewTweaks ${what} failed: ${e && e.message}`, 1); } };
        // A reply that switched or refreshed the view (the old changeView override)
        const onView = (e) => {
            if (e.payload.initial) return;     // first-load read: no reply happened, nothing to react to
            debug(`changeView (view: ${e.payload.view})`, 3);
            guard('layout', () => { if (e.payload.view === 'city') tnt.utils.applyLayoutDirectly(); });
            tnt.core.notification.check();
            guard('view tweaks', () => applyViewTweaks(e.payload.view));
            guard('tnt.all', () => tnt.all());
            ctx.bus.emit('viewTweaks:applied', { view: e.payload.view });
        };
        // Research Advisor: which researches are done (flags for the unit tables), points, rate, and the next research of every area with its ETA.
        ctx.bus.on('ikariam:finances.seen', (e) => {
            const d = e && e.payload;
            if (!d || !Number.isFinite(d.army) || !Number.isFinite(d.fleet)) return;
            tnt.data.storage.upkeepDiscount = { army: d.army, fleet: d.fleet, seenAt: Date.now() };
            tnt.core.storage.save();
        });
        // Trade Fleet: transports on their way (read from the view the player opened, or by TNT itself, see refreshFleet below)
        const loadEndReads = new Set();   // transports whose end of loading is already scheduled for a read
        ctx.bus.on('ikariam:fleet.seen', (e) => guard('fleet', () => {
            // journey times of routes: learned from a transport first seen right after a send (a fleet sent from elsewhere is not timed)
            const prevMv = tnt.data.storage.movements;
            tnt.data.storage.fleetRoutes = learnRoutes(tnt.data.storage.fleetRoutes, e.payload.fleets, Date.now() - (tnt.ikariam?.lastSendAt || 0) < 20000, prevMv && prevMv.v === MOVEMENTS_VERSION ? prevMv.fleets : []);
            // a transport that is loading starts its trip when loading ends: read the Trade Fleet again just after that, so the trip is timed
            e.payload.fleets.forEach(f => {
                if (!f.loading || !f.eventId || !(f.endsIn > 0) || f.endsIn > 3600 || loadEndReads.has(f.eventId)) return;
                loadEndReads.add(f.eventId);
                setTimeout(() => { Promise.resolve(tnt.ikariam?.do?.fleet?.refresh?.()).catch(() => false); }, (f.endsIn + 3) * 1000);
            });
            tnt.data.storage.movements = toMovements(e.payload);
            tnt.core.storage.save();
            try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ }   // tooltips are built with the table: redraw so a transport sent a moment ago shows at once, not at the game's next refresh
            tnt.debug?.report?.('movements: last fleet.seen', { at: new Date().toTimeString().slice(0, 8), source: e.payload.source, fleets: e.payload.fleets.length, first: e.payload.fleets[0] || null, troopSample: e.payload.fleets.find(f => f.troops) || null });
        }));
        // General's Troop movements: own soldiers and war ships on their way (deployments, defend orders, coming home)
        // departure of a movement: kept once known. A movement first seen within 20 s of an order TNT or the game's dialog sent left at that order (the list is read 0.8 s
        // after it); its journey time is then learned per route and kind (storage.troopRoutes). A movement TNT did not see leave gets its start from the learned time of
        // the same route (arrival - journey, an estimate: ship speed differs per type). The game's list has no start field (raw entries recorded 2026-12-26).
        const troopLoadReads = new Set();
        const routeKey = (ev) => `${ev.from?.id}>${ev.to?.id}|${ev.type}`;
        // journey time depends on the slowest unit: learned per route AND per unit/ship class set; a mix with no exact record uses the slowest of its known single classes
        const classesOf = (ev) => [...new Set([...(ev.units || []), ...(ev.ships || [])].map(x => x.css).filter(Boolean))].sort();
        const startOf = (ev, prev, now) => {
            if (prev?.startAt) return prev.startAt;
            if (ev.loading) return null;   // while loading, eventTime is the departure, not the arrival: nothing to learn, no start yet
            if (prev?.loading && Number.isFinite(prev.loadEndsAt)) {   // loading just ended: the trip started at that moment, so time left + time since is the journey
                const cl0 = classesOf(ev), arrive0 = Number.isFinite(ev.inSec) ? now + ev.inSec * 1000 : null;
                if (cl0.length && arrive0 && arrive0 > prev.loadEndsAt && now - prev.loadEndsAt < 45000) {
                    const routes0 = (tnt.data.storage.troopRoutes ||= {}), rk0 = routeKey(ev);
                    const rec0 = (routes0[rk0] && typeof routes0[rk0] === 'object') ? routes0[rk0] : (routes0[rk0] = {});
                    rec0[cl0.join('+')] = Math.round((arrive0 - prev.loadEndsAt) / 1000);
                    return prev.loadEndsAt;
                }
            }
            const arrive = Number.isFinite(ev.inSec) ? now + ev.inSec * 1000 : null, routes = (tnt.data.storage.troopRoutes ||= {});
            const cl = classesOf(ev), rk = routeKey(ev), rec = (routes[rk] && typeof routes[rk] === 'object') ? routes[rk] : (routes[rk] = {});
            const o = Number(tnt.ikariam?.lastOrderAt) || 0;
            if (!cl.length) return null;
            if (!prev && o && now - o < 20000) { if (arrive && arrive > o) rec[cl.join('+')] = Math.round((arrive - o) / 1000); return o; }
            let j = rec[cl.join('+')];
            if (!j && cl.every(c => rec[c] > 0)) j = Math.max(...cl.map(c => rec[c]));
            return arrive && j ? arrive - j * 1000 : null;
        };
        ctx.bus.on('ikariam:troops.seen', (e) => guard('troops', () => {
            const now = Date.now();
            settleTroops();   // book what arrived before the list is replaced
            tnt.debug?.report?.('troops: raw movement entries (start time? progress?)', { at: new Date().toTimeString().slice(0, 8), sample: e.payload.rawSample || null });
            const old = new Map((tnt.data.storage.troopMoves?.events || []).map(ev => [ev.id, ev]));
            // a movement still loading: eventTime = end of loading. Its arrival is that plus the learned journey (when known); it is never booked as arrived until the list says it is under way
            const journeyOf = (ev) => { const rec = tnt.data.storage.troopRoutes?.[routeKey(ev)], cl = classesOf(ev); if (!rec || typeof rec !== 'object' || !cl.length) return 0; return rec[cl.join('+')] || (cl.every(c => rec[c] > 0) ? Math.max(...cl.map(c => rec[c])) : 0); };
            // a route / unit set never timed gets an ESTIMATE from the timed ones (distance of the islands), flagged journeyEst / startEst so the tooltip says so
            const estimateOf = (ev) => estimateTroopJourney(tnt.data.storage.troopRoutes, tnt.data.storage.city, ev.from?.id, ev.to?.id, classesOf(ev));
            tnt.data.storage.troopMoves = { v: 1, seenAt: now, events: e.payload.events.map(ev => {
                const prev = old.get(ev.id), jr = journeyOf(ev), est = !jr && ev.loading ? estimateOf(ev) : 0;
                const out = { ...ev, ...(ev.loading && Number.isFinite(ev.inSec) ? { loadEndsAt: now + ev.inSec * 1000 } : {}), arriveAt: Number.isFinite(ev.inSec) ? now + ev.inSec * 1000 + (ev.loading ? (jr || est || 0) * 1000 : 0) : null, firstSeen: prev?.firstSeen || now, ...(est ? { journeyEst: true } : {}) };
                const st0 = startOf(ev, prev, now);
                if (st0) { out.startAt = st0; if (prev?.startEst && prev.startAt === st0) out.startEst = true; }
                else if (!ev.loading && out.arriveAt) { const e2 = estimateOf(ev); if (e2 > 0) { out.startAt = out.arriveAt - e2 * 1000; out.startEst = true; } }
                return out;
            }) };
            tnt.core.storage.save();
            // read the list again just after loading ends, so the real arrival time (and the journey time) is known
            for (const ev of tnt.data.storage.troopMoves.events) {
                if (!ev.loading || !ev.id || !(ev.inSec > 0) || ev.inSec > 3600 || troopLoadReads.has(ev.id)) continue;
                troopLoadReads.add(ev.id);
                setTimeout(() => { Promise.resolve(tnt.ikariam?.do?.troops?.refresh?.()).catch(() => false); }, (ev.inSec + 3) * 1000);
            }
            const st = tnt.data.storage, ledger = (st.troopLedger ||= { done: {}, entries: [] });
            try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ }   // the tables must show every move of the new list, not only the ones that changed a count (Ronny 2026-12-26: the second deployment was missing)
            if (bookDepartures(st.troopMoves.events, ledger, st.city || {}, now)) { tnt.core.storage.save(); try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ } tnt.debug?.report?.('troops: departures booked', { at: new Date().toTimeString().slice(0, 8), entries: ledger.entries.slice(-6) }); }
        }));
        // Own troops that arrived change the Army and Navy tables (the counts only change when a town's troops view is read otherwise)
        // dev report: per town, what the unit counts are and when each source last touched them
        tnt.debug?.probe?.('units: counts and stamps per town', () => Object.fromEntries(Object.entries(tnt.data.storage.city || {}).map(([id, c]) => {
            const have = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, n]) => n)), ago = (t) => (t ? Math.round((Date.now() - t) / 60000) : null);
            return [c.name || id, { army: have(c.army), fleet: have(c.fleet), minAgo: { troopsView: ago(c.militaryAt), sent: ago(c.sentAt), barracks: ago(c.ownedAt?.army), shipyard: ago(c.ownedAt?.fleet), producedArmy: ago(c.productionAt?.army), producedFleet: ago(c.productionAt?.fleet) }, training: tnt.data.storage.training?.[id] }];
        })));
        const settleTroops = () => {
            const st = tnt.data?.storage;
            if (!st?.troopMoves) return;
            const ledger = (st.troopLedger ||= { done: {}, entries: [] });
            if (settleArrivals(st.troopMoves, ledger, st.city || {})) {
                tnt.core.storage.save();
                try { tnt.dataCollector.show(); } catch (err) { /* tables not built yet */ }
                tnt.debug?.report?.('troops: arrivals booked', { at: new Date().toTimeString().slice(0, 8), entries: ledger.entries.slice(-6) });
            }
        };
        // dev report: what the General's list gave us and what was booked (why an arrival is missing from the Army table)
        // dev report: the order and kinds of the rows of the Army / Navy table tooltips (Ronny 2026-12-26: the Army table one had the wrong order)
        tnt.debug?.probe?.('troops: tooltip row order', () => {
            const st = tnt.data.storage, ids = [...new Set((st.troopMoves?.events || []).filter(e => e.own && e.to?.id).map(e => e.to.id))], out = {};
            for (const id of ids) for (const k of ['army', 'fleet']) {
                const h = String(tnt.tooltip.transportTip(id, k) || '');
                out[`${id} ${k}`] = { from: [...h.matchAll(/color:#6b5d3c;">([^<]+)<\/span><\/td>/g)].map(m => m[1]).join(' > '), lines: (h.match(/<tr style="border-top/g) || []).length, title: /Troop movements/.test(h) };
            }
            return { lastBuilt: tnt.tooltip.lastTroopTip || 'none yet (hover a troop movement cell)', ev: (st.troopMoves?.events || []).filter(e => e.own).map(e => ({ id: e.id, to: e.to?.name, from: e.from?.name, soldiers: e.soldiers, warShips: e.warShips })), out };
        });
        tnt.debug?.probe?.('troops: moves and ledger', () => {
            const st = tnt.data.storage, now = Date.now(), L = st.troopLedger || {};
            return { listSeenAgoSec: st.troopMoves ? Math.round((now - st.troopMoves.seenAt) / 1000) : null,
                events: (st.troopMoves?.events || []).map(ev => ({ id: ev.id, from: ev.from?.name, to: ev.to?.name, own: ev.own, hostile: ev.hostile, loading: !!ev.loading, type: ev.type, mission: ev.mission, returning: ev.returning, toId: ev.to?.id, toOwn: !!st.city?.[ev.to?.id], soldiers: ev.soldiers, warShips: ev.warShips, ships: (ev.ships || []).map(x => `${x.css}:${x.n}`), shownInTable: !!(ev.own && !ev.hostile && st.city?.[ev.to?.id] && (ev.soldiers > 0 || ev.warShips > 0)), units: transferOf(ev).army, inSec: Number.isFinite(ev.arriveAt) ? Math.round((ev.arriveAt - now) / 1000) : null, sinceFirstSeenSec: Math.round((now - (ev.firstSeen || now)) / 1000), done: !!(L.done || {})[ev.id] })),
                doneCount: Object.keys(L.done || {}).length,
                entries: (L.entries || []).map(e => ({ agoMin: Math.round((now - e.at) / 60000), city: (st.city?.[e.cityId] || {}).name, sign: e.sign, tr: e.tr })),   // every booking the ledger made to a town's count (last 6 h)
                odense: Object.entries(st.city || {}).filter(([, c]) => c.name === 'Odense').map(([id, c]) => ({ id, army: c.army, militaryUnits: c.militaryUnits, readAgoMin: c.militaryAt ? Math.round((now - c.militaryAt) / 60000) : null })) };
        });
        const settleTimer = setInterval(settleTroops, 10000);
        settleTimer?.unref?.();   // (Node tests: do not keep the process alive)
        tnt.debug?.probe?.('wine: header vs tavern', () => Object.fromEntries(Object.entries(tnt.data.storage.city || {}).map(([id, c]) => [c.name || id, { wineSpending: c.wineSpending, headerAtTavern: c.wineHeaderAtTavern, tavernWine: c.tavern?.wine }])));
        tnt.debug?.probe?.('building queue: stored per city', () => Object.entries(tnt.data.storage.city || {}).map(([id, c]) => ({ id, name: c.name, seenMin: c.buildQueue ? Math.round((Date.now() - c.buildQueue.seenAt) / 60000) : null, queue: c.buildQueue ? c.buildQueue.items : null, count: c.buildQueue ? c.buildQueue.count : null, levels: c.buildQueue ? c.buildQueue.items.map(q => { const b = Object.values(c.buildings || {}).flat().find(x => x && String(x.position) === String(q.position)); return b ? `${b.name || ''} pos ${q.position} now ${b.level} -> ${q.level}` : `pos ${q.position} ?`; }) : null })));
        // Mayor (Town News): rows like "Unit production has been completed in the following building: Barracks" carry unit pictures and counts; markup not recorded yet
        tnt.debug?.probe?.('mayor: town news rows', () => {
            const rows = [...document.querySelectorAll('#mainview tr, #tradeAdvisor tr')].filter(r => /production has been completed|has arrived|expanded to level/i.test(r.textContent));
            if (!rows.length) return 'Town News not on screen: open the Mayor (Town News) first, then copy the report';
            const pick = (re) => rows.filter(r => re.test(r.textContent)).slice(0, 2).map(r => r.outerHTML.replace(/\s+/g, ' ').slice(0, 1800));
            return { rows: rows.length, unitProduction: pick(/Unit production/i), other: pick(/arrived|expanded/i).slice(0, 1) };
        });
        tnt.debug?.probe?.('building queue: sidebar box', () => { const q = readQueueFromPage(); return q ? { parsed: q.parsed, html: q.html.replace(/\s+/g, ' ').slice(0, 3000) } : 'the Building Construction List box is not open (premium accounts only)'; });
        tnt.debug?.probe?.('movements: stored and per own town', () => {
            const mv = tnt.data.storage.movements, now = Date.now();
            return { seenAgoSec: mv ? Math.round((now - mv.seenAt) / 1000) : null, fleets: (mv?.fleets || []).map(f => ({ to: f.to?.id, other: f.other?.name, returning: f.returning, inSec: Math.round((f.arriveAt - now) / 1000), cargo: f.cargo })),
                incoming: Object.keys(tnt.data.storage.city || {}).map(id => [id, incomingTo(mv, id, now).length]).filter(x => x[1]) };
        });
        // keep the list fresh without the player opening the Trade Fleet: at most every 4 minutes, after a city refresh, when the option is on
        let fleetBusy = false;
        const refreshFleet = () => {
            const mvs = tnt.data?.storage?.movements, seen = mvs && mvs.v === MOVEMENTS_VERSION ? mvs.seenAt || 0 : 0;
            if (!tnt.ikariam?.do?.fleet || fleetBusy || Date.now() - seen < 4 * 60 * 1000 || tnt.settings.get('fleetAutoRefresh', true) === false) return;
            fleetBusy = true;
            Promise.resolve(tnt.ikariam.do.fleet.refresh()).catch(() => false).finally(() => { fleetBusy = false; });
        };
        ctx.bus.on('ikariam:city.refreshed', () => guard('fleet refresh', () => setTimeout(refreshFleet, 1500)));
        ctx.bus.on('ikariam:research.seen', (e) => guard('research', () => {
            const r = e.payload, now = Date.now();
            const flags = (tnt.data.storage.research ||= {});
            r.list.forEach(x => { flags[x.id] = x.state === 'done'; });
            const info = (tnt.data.storage.researchInfo ||= { areas: {} });
            Object.assign(info, { points: r.points, perHour: r.perHour, scientists: r.scientists, seenAt: now });
            // endsAt = when the next research of an area is affordable (the game's progress bar end date, unix seconds)
            r.areas.forEach(a => { info.areas[a.type] = { next: a.next, cost: a.cost, endsAt: a.end ? a.end * 1000 : null, seenAt: now }; });
            tnt.core.storage.save();
            tnt.dataCollector.show();
        }));
        // Premium Constructor's overview lists every own town: keep the figures of each town with it (city.premiumCitizens, wine served per hour)
        ctx.bus.on('ikariam:premium.citizens', (e) => guard('premium citizens', () => {
            const cities = tnt.data.storage.city || {}, now = Date.now();
            for (const [id, v] of Object.entries((e.payload && e.payload.towns) || {})) if (cities[id]) cities[id].premiumCitizens = { ...v, seenAt: now };
            tnt.core.storage.save(); tnt.dataCollector.update(); tnt.dataCollector.show();
        }));
        ctx.bus.on('ikariam:premium.wine', (e) => guard('premium wine', () => {
            const cities = tnt.data.storage.city || {};
            for (const [id, v] of Object.entries((e.payload && e.payload.towns) || {})) if (cities[id]) cities[id].wineServed = v.consumption;
            tnt.core.storage.save(); tnt.dataCollector.update(); tnt.dataCollector.show();
        }));
        ctx.bus.on('ikariam:view.changed', onView);
        ctx.bus.on('ikariam:view.refreshed', onView);
        // An island snapshot without a header (the mine dialog read from a page load) is stored right away.
        // Museum > Distribute cultural goods lists the mood word of every own town: keep it with the town (the newest mood wins, see withTavernMood)
        ctx.bus.on('ikariam:moods.seen', (e) => guard('museum moods', () => {
            const cities = tnt.data.storage.city || {}, now = Date.now();
            for (const { town, mood, treaties, max } of (e.payload && e.payload.towns) || []) {
                const hit = Object.values(cities).find(c => c && c.name === town);
                if (!hit) continue;
                if (mood) hit.moodSeen = { mood, seenAt: now, source: 'museum' };
                if (Number.isFinite(treaties)) hit.culturalTreaties = { given: treaties, max: Number.isFinite(max) ? max : null, seenAt: now };   // cultural goods treaties given to this town's museum
            }
            if (e.payload && Number.isFinite(e.payload.total)) tnt.data.storage.museum = { totalTreaties: e.payload.total, seenAt: now };
            tnt.core.storage.save(); tnt.dataCollector.show();
        }));
        // the Tavern was read (view reply, or the window after Cheers!): happiness and growth are in the stored town, redraw the tables
        // wine served per hour: read from the Tavern window when it opens and after Cheers!, stored as city.wineServed together with the header figure of that moment
        // `want` = the town the Tavern belonged to when the read was planned: when the player has moved on (clicking through the towns), the window on screen is another town's or half drawn and must not be stored here.
        // A 0 while the header still says wine is used is that half drawn window, except right after Cheers! (`afterCheers`), where 0 can be the player's own choice and the header may lag.
        const readWine = (want, afterCheers) => guard('tavern wine', () => {
            const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(), city = id && tnt.data.storage.city?.[id], w = readServedWine();
            if (!city || w === null) return;
            if (want && want !== id) return;
            if (w === 0 && !afterCheers && Number(city.wineHeaderAtTavern) > 0) return;
            let changed = false;
            if (!(city.wineServed === w && city.wineHeaderAtTavern === city.wineSpending)) { city.wineServed = w; city.wineSpending = w; changed = true; }
            // the satisfaction figure moves by the change of the wine bonus: new satisfaction = Town Hall figure + (wine bonus now - wine bonus the Town Hall saw)
            const b = readServedBonus();
            if (b !== null && city.wineBonusNow !== b) { city.wineBonusNow = b; city.wineBonusAt = Date.now(); changed = true; }   // the data collector applies it to the Town Hall figure
            // the smiley the game shows now (after Cheers! its script has set it): newer than any estimate
            const mood = readServedMood();
            if (mood && (city.moodSeen?.mood !== mood || afterCheers)) { city.moodSeen = { mood, seenAt: Date.now(), source: 'tavern' }; changed = true; }
            tnt.debug?.report?.('tavern: smiley after wine change', { at: new Date().toTimeString().slice(0, 8), city: id, mood, bonus: b, afterCheers: !!afterCheers, html: (document.getElementById('bonus')?.parentElement?.parentElement?.outerHTML || '').slice(0, 900) });
            if (!changed) return;
            tnt.core.storage.save(); tnt.dataCollector.update(); tnt.dataCollector.show();
        });
        ctx.bus.on('ikariam:tavern.updated', () => { const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(); [1200, 3500].forEach(ms => setTimeout(() => readWine(want, false), ms)); });
        if (typeof document !== 'undefined') document.addEventListener('click', (e) => { if (isCheersClick(e.target)) { const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(); [1500, 4000].forEach(ms => setTimeout(() => readWine(want, true), ms)); } }, true);
        // Academy: after Confirm the game saves the slider and shows a green check; the new scientist count is the number field of the window (id inputScientists). Read it a moment after the click and store it for that town. Reply markup of the save is not recorded.
        const readScientists = (want, tag) => guard('academy scientists', () => {
            const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(), city = id && tnt.data.storage.city?.[id];
            const el = document.getElementById('inputScientists'), wk = document.getElementById('valueWorkers');   // number field of the slider, and the "Scientists" figure under the picture (both show the new value after a save)
            const num = (v) => { const t = String(v == null ? '' : v).replace(/[^\d]/g, ''); return t === '' ? null : Number(t); };
            const n = num(wk && wk.textContent) ?? num(el && el.value), max = city && city.academy?.maxScientists;
            tnt.debug?.report?.('academy: confirm read', { tag, at: new Date().toTimeString().slice(0, 8), id, want, hasCity: !!city, field: el ? el.value : null, workers: wk ? wk.textContent : null, n, max });
            if (!city || n === null || (want && want !== id)) return;
            if (Number.isFinite(max) && n > max) return;
            if (city.academy?.scientists === n && city.townHall?.scientists === n) return;
            city.academy = { ...(city.academy || {}), scientists: n, seenAt: Date.now() };
            tnt.core.storage.save(); tnt.dataCollector.update(); tnt.dataCollector.show();
        });
        if (typeof document !== 'undefined') document.addEventListener('click', (e) => {
            const b = e.target && e.target.closest && e.target.closest('input,button,a,.button');
            if (!b || !document.getElementById('inputScientists') || !/confirm/i.test((b.value || '') + ' ' + (b.textContent || ''))) return;
            const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
            tnt.debug?.report?.('academy: confirm click', { at: new Date().toTimeString().slice(0, 8), want });
            [800, 2500].forEach(ms => setTimeout(() => readScientists(want, ms), ms));
        }, true);
        // the save reply (provideFeedback type 10 together with the Academy slider template) is the other trigger
        ctx.bus.on('ikariam:academy.updated', () => { const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(); [400, 1500].forEach(ms => setTimeout(() => readScientists(want, 'reply ' + ms), ms)); });
        ctx.bus.on('ikariam:tavern.updated', () => guard('collect tavern', () => { tnt.dataCollector.update(); tnt.dataCollector.show(); }));
        // the Town Hall was read: store and draw its figures (growth, net gold, satisfaction) at once, not at the next update
        ctx.bus.on('ikariam:townhall.updated', () => guard('collect town hall', () => { tnt.dataCollector.update(); tnt.dataCollector.show(); }));
        tnt.debug?.probe?.('growth: town hall vs tavern', () => Object.fromEntries(Object.entries(tnt.data.storage.city || {}).map(([id, c]) => [c.name || id, { townHall: c.townHall?.growth, townHallAt: c.townHall?.seenAt, tavern: c.tavern?.growth, tavernAt: c.tavern?.growthAt ?? c.tavern?.seenAt }])));
        ctx.bus.on('ikariam:island.refreshed', () => guard('collect island', () => tnt.dataCollector.collectIsland()));
        // Data was refreshed (the old updateGlobalData / updateBackgroundData overrides)
        ctx.bus.on('ikariam:city.refreshed', (e) => {
            if (e.payload.initial) return;
            const bodyView = $('body').attr('id');
            if (e.payload.parts.includes('header')) {
                tnt.core.notification.check();
                guard('collect', () => { tnt.dataCollector.update(); tnt.dataCollector.show(); });
                guard('tnt.all', () => tnt.all());
            } else if (e.payload.parts.includes('background')) {
                // A reply with only the city background (no header) still carries the buildings and construction state
                guard('collect', () => { tnt.dataCollector.update(); tnt.dataCollector.show(); });
            }
            // premium building queue: read from the Building Construction List box a moment after the city is drawn (city.buildQueue = { count, items: [{ position, level }], seenAt })
            guard('building queue', () => [1500, 5000, 12000].forEach(ms => setTimeout(() => {
                try {
                    const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(), city = id && tnt.data.storage.city?.[id], q = readQueueFromPage();
                    if (!city || !q || !q.parsed) return;
                    const next = { count: q.parsed.count, items: q.parsed.items, seenAt: Date.now() };
                    if (JSON.stringify({ ...city.buildQueue, seenAt: 0 }) === JSON.stringify({ ...next, seenAt: 0 })) return;
                    city.buildQueue = next; tnt.core.storage.save(); tnt.dataCollector.show();
                } catch (err) { /* the box is not on screen */ }
            }, ms)));
            if (e.payload.parts.includes('background')) {
                tnt.core.notification.check();
                guard('background tweaks', () => applyBackgroundTweaks(bodyView));
            }
        });
    }
};

tnt.core.modules.register(viewTweaksModule);
