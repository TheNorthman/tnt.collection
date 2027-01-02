import { tnt } from '../core/tnt.js';
import { parseBattleReply } from './battleView.js';
import { parseTroopMovements } from './troopView.js';
import { parseAbroad } from './abroadView.js';
import { parseHighscoreHtml } from './highscoreView.js';
import { MISSIONS, missionViewUrl, parseMissionView, shipsNeeded, buildMissionBody } from './mission.js';
import { deployViewUrl, parseDeployView, buildDeployBody, clampUnits } from './deploy.js';
import { trainViewUrl, parseTrainView, trainSample, trainFormOk, buildTrainBody, parseOrderReply } from './training.js';
import { storeOwned } from '../shared/ownedUnits.js';
import { wineViewUrl, viewOf, parseWineForm, buildWineBody, parseWineReply } from './wine.js';
import { parseTownHall } from './observer.js';
import { moodForSatisfaction } from '../shared/mood.js';
import { viewUrl, parseTransportView, buildTransportBody, parseSendReply, replyToken } from './transport.js';
// do.js: the commands layer (restructure step 7). The only place that makes the game DO something
// (switch city, ...). Modules call tnt.ikariam.do.*; nothing else may talk to the game's own functions.
// Each command validates its input, returns true/false (never throws) and says what it did on the bus.

// Attempts to switch to the specified city using several fallback methods (moved unchanged from legacy-commands.js).
// Tries AJAX, dropdown, and direct URL navigation for maximum compatibility.
function switchToCity(cityId) {
        // tntConsole.log('[TNT] Utils switching to city:', cityId);

        // Try multiple methods to switch cities
        let switchSuccess = false;

        // Method 0: the call Ikariam's own city dropdown makes (recorded 2026-12-07):
        // action=header&function=changeCurrentCity&cityId=<target>&oldView=<view>&islandX=0&islandY=0&backgroundView=<view>.
        // ajaxHandlerCall adds actionRequest, currentCityId (the city we are in), templateView and ajax=1 itself,
        // so the page and open dialogs update in place.
        try {
            if (typeof ajaxHandlerCall === 'function') {
                const view = (typeof ikariam !== 'undefined' && ikariam.backgroundView && ikariam.backgroundView.id) || 'city';
                ajaxHandlerCall(`?action=header&function=changeCurrentCity&oldView=${view}&cityId=${cityId}&islandX=0&islandY=0&backgroundView=${view}`);
                return true;
            }
        } catch (e) {
            // fall through to the older methods
        }

        // Method 1: Direct ajaxHandlerCall (most reliable)
        try {
            if (typeof ajaxHandlerCall === 'function') {
                // console.log('[TNT] Utils using ajaxHandlerCall method');
                ajaxHandlerCall(`?view=city&cityId=${cityId}`);
                switchSuccess = true;
                return true;
            }
        } catch (e) {
            // console.log('[TNT] Utils ajaxHandlerCall failed:', e.message);
        }

        // Method 2: Try to find and trigger the city select dropdown change
        try {
            const $citySelect = $('#js_GlobalMenu_citySelect');
            if ($citySelect.length > 0) {
                // console.log('[TNT] Utils using city select dropdown method');
                $citySelect.val(cityId).trigger('change');
                switchSuccess = true;
                return true;
            }
        } catch (e) {
            // console.log('[TNT] Utils city select dropdown failed:', e.message);
        }

        // Method 3: Try the dropdown li click with more specific targeting
        try {
            const $cityOption = $(`#dropDown_js_citySelectContainer li[selectValue="${cityId}"]`);
            if ($cityOption.length > 0) {
                // console.log('[TNT] Utils using improved dropdown click method');

                // Get the select element that the dropdown controls
                const $select = $('#js_GlobalMenu_citySelect, #citySelect');
                if ($select.length > 0) {
                    // Update the select value first
                    $select.val(cityId);

                    // Then trigger the change event
                    $select.trigger('change');

                    // Also trigger a click on the option for good measure
                    $cityOption.trigger('click');

                    switchSuccess = true;
                    return true;
                }
            }
        } catch (e) {
            // console.log('[TNT] Utils improved dropdown method failed:', e.message);
        }

        // Method 4: Direct URL navigation (fallback)
        if (!switchSuccess) {
            // console.log('[TNT] Utils using URL navigation fallback');
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.set('cityId', cityId);
            currentUrl.searchParams.set('currentCityId', cityId);
            window.location.href = currentUrl.toString();
            return true;
        }

        return false;
    }

const issue = (name, payload) => tnt.core.bus.emit(`ikariam:command.${name}`, payload, 'ikariam');

// ---- opening a building's dialog ----
// The building's own link in the city view: its click makes the exact call the game makes for a real click (with the window layout
// it needs when no dialog is open). After a city switch the page redraws first: wait until the link shows and does not name another
// city, then click it. Only when it never shows, fall back to the plain call.
function showBuilding(id, pos, view, tries = 0, patient = false) {
    const report = (name) => { issue(name, { command: 'building.open', cityId: id, position: pos, view }); return name === 'issued'; };
    try {
        const link = typeof document !== 'undefined' ? document.querySelector(`#js_CityPosition${pos}Link`) : null;
        const named = link ? /[?&]cityId=(\d+)/.exec(String(link.href || (link.getAttribute && link.getAttribute('href')) || '')) : null;
        if (link && typeof link.click === 'function' && !(named && Number(named[1]) !== id)) { link.click(); return report('issued'); }
        if (patient && tries < 50) { setTimeout(() => showBuilding(id, pos, view, tries + 1, true), 200); return true; }
        ajaxHandlerCall(`?view=${view}&cityId=${id}&position=${pos}&backgroundView=city`);
        return report('issued');
    } catch (e) { return report('failed'); }
}
// A mine screen is a dialog over the ISLAND view of the city's island: the page is loaded as ?view=island&dialog=<resource|tradegood>
// (seen in the real game). The island view belongs to the CURRENT city, so the city must be switched first; the window layout the game
// puts in its own URLs (mainbox_x.., sidebar_x..) is carried along so the boxes stay where the player put them.
function loadMine(id, dialog) {
    try {
        const url = new URL(window.location.href);
        const from = url.searchParams.get('view') || 'city';
        url.search = '';
        url.searchParams.set('view', 'island');
        url.searchParams.set('dialog', dialog);
        url.searchParams.set('cityId', id);
        url.searchParams.set('currentCityId', id);
        url.searchParams.set('oldBackgroundView', from);
        for (const k of ['mainbox_x', 'mainbox_y', 'mainbox_z', 'sidebar_x', 'sidebar_y', 'sidebar_z']) {
            const v = typeof ikariam !== 'undefined' ? ikariam[k] : undefined;
            if (Number.isFinite(v)) url.searchParams.set(k, v);
        }
        issue('issued', { command: 'mine.open', cityId: id, dialog });
        window.location.href = url.toString();
        return true;
    } catch (e) {
        issue('failed', { command: 'mine.open', cityId: id, dialog });
        return false;
    }
}
// The island view of an island by id; with a town of the player on it, that town is the current one (cityId), so dialogs opened there (mines) belong to it.
function loadIsland(islandId, cityId) {
    try {
        const url = new URL(window.location.href);
        const from = url.searchParams.get('view') || 'city';
        url.search = '';
        url.searchParams.set('view', 'island');
        url.searchParams.set('islandId', islandId);
        if (cityId) { url.searchParams.set('cityId', cityId); url.searchParams.set('currentCityId', cityId); url.searchParams.set('oldBackgroundView', from); }
        issue('issued', { command: 'island.open', islandId, cityId: cityId || null });
        window.location.href = url.toString();
        return true;
    } catch (e) { issue('failed', { command: 'island.open', islandId }); return false; }
}
// Without an open dialog the game reloads the whole page for a city switch (with a dialog open it updates in place), so the
// request is kept in sessionStorage and carried out when the new page is ready.
const PENDING = 'tnt:pendingBuildingOpen';
const pending = {
    save(v) { try { sessionStorage.setItem(PENDING, JSON.stringify({ ...v, at: Date.now() })); } catch (e) { /* no storage: only the in-place path works */ } },
    clear() { try { sessionStorage.removeItem(PENDING); } catch (e) { /* nothing to clear */ } },
    take() { try { const v = JSON.parse(sessionStorage.getItem(PENDING) || 'null'); sessionStorage.removeItem(PENDING); return v; } catch (e) { return null; } }
};
tnt.core.bus.on('ikariam:ready', () => {
    const p = pending.take();
    if (!p || !(Date.now() - p.at < 30000)) return;
    if ((tnt.ikariam.observer?.snapshot().cityId ?? null) !== p.cityId) return;
    if (p.mine) { setTimeout(() => loadMine(p.cityId, p.mine), 300); return; }
    if (p.island) { setTimeout(() => loadIsland(p.island, p.cityId), 300); return; }
    setTimeout(() => showBuilding(p.cityId, p.position, p.view, 0, true), 600);
});


// ---- sending goods (Transport) ----
// Give a reply to the game's own response handler, as if the game had asked for it. Returns true when it was handed over.
function feedGame(text) {
    try {
        const responder = (ikariam.controller && ikariam.controller.ajaxResponder) || ikariam.getClass(ajax.Responder);
        responder.parseResponse(text);
        return true;
    } catch (e) {
        return false;
    }
}
// Read-only: the transport view of one route (journey time, free ships, hidden form fields). Never changes anything in the game.
// Our own requests get a fresh token in their reply that the game never sees; the next order must use it (WRONG_REQUEST_ID otherwise).
// Used only while the game's own token has not moved on since (any later game request carries a newer one).
let ownToken = null; // { token, seenModel }
// Every request that carries the action token runs one after the other. The server rotates the token with each request it handles, so two of our
// own requests in flight at once (a Trade Fleet read 5 s after a send while the next send leaves, a route read next to a send) make the second one
// fail with TXT_ERROR_WRONG_REQUEST_ID. The token is read when the request's turn comes, never before.
let netChain = Promise.resolve();
// A background read must not go out while the city switcher runs: each request changes the game's token, so the switch that meets it
// is refused ("the last action was invalid", Ronny 2027-01-02). The read is left out; the next trigger asks again.
const unlessSwitching = (fn) => (...a) => (tnt.citySwitcher?.busy?.() ? false : fn(...a));
const serial = (fn) => (...a) => { const run = netChain.then(() => fn(...a)); netChain = run.catch(() => {}); return run; };
const modelToken = () => (typeof ikariam !== 'undefined' ? ikariam.model?.actionRequest : null) ?? null;
function currentToken() { return ownToken && ownToken.seenModel === modelToken() ? ownToken.token : modelToken(); }
function keepToken(text) {
    const t = replyToken(text); if (!t) return;
    // Hand the newest token to the game too, or its next own request (switching town) is refused with WRONG_REQUEST_ID.
    try { if (typeof ikariam !== 'undefined' && ikariam.model) { ikariam.model.actionRequest = t; if (ikariam.model.actionRequest === t) { ownToken = null; return; } } } catch (e) { /* fall back to remembering it */ }
    ownToken = { token: t, seenModel: modelToken() };
}
async function prepareTransport(srcId, dstId) {
    const token = currentToken();
    // a route read that never answers must not leave the dialog waiting for ever
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    let rtext;
    try {
        const res = await fetch(viewUrl({ srcId, dstId, token }), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal });
        rtext = await res.text();
    } catch (e) { throw new Error(e && e.name === 'AbortError' ? 'the game did not answer in 12 seconds' : (e.message || 'request failed')); }
    finally { clearTimeout(timer); }
    keepToken(rtext);
    const info = parseTransportView(rtext);
    if (!info) throw new Error('transport view not readable');
    return info;
}
// Read-only: the Trade Fleet view (transports on their way), fetched like the game's own request but never shown. The reply goes to the
// observer as a "fleet.seen" event; nothing else of the reply is used. Returns true when a fleet table was read.
async function refreshFleet() {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId) return false;
    const q = new URLSearchParams({ view: 'merchantNavy', backgroundView: 'city', currentCityId: String(cityId), templateView: 'merchantNavy', actionRequest: String(currentToken() ?? ''), ajax: '1' });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    let text;
    try { const res = await fetch(`/?${q.toString()}`, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); text = await res.text(); }
    catch (e) { return false; }
    finally { clearTimeout(timer); }
    keepToken(text);
    let tuples; try { tuples = JSON.parse(text); } catch (e) { return false; }
    const view = Array.isArray(tuples) && tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === 'merchantNavy');
    return view && typeof view[1][1] === 'string' ? tnt.ikariam.observer.observeFleet(view[1][1]) : false;
}
// Read-only: the Military window's Combat reports list, or one report page, fetched like the game's own request but never shown. The reply is
// handed to the observers as a "battle.seen" event (the same one the game's own replies make). Returns true when the page was read.
async function fetchBattle(kind, id) {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId) return false;
    const list = kind === 'list';
    if (!list && !/^\d+(:\d+)?$/.test(String(id))) return false;
    const round = kind === 'round';
    const view = list ? 'militaryAdvisorCombatList' : round ? 'militaryAdvisorDetailedReportView' : 'militaryAdvisorReportView';
    const [cid, rnd] = round ? String(id).split(':') : [id];
    if (round && !/^\d+$/.test(String(rnd))) return false;
    const q = new URLSearchParams(list ? { view, activeTab: 'combatReports' } : round ? { view, detailedCombatId: String(cid), combatRound: String(rnd), archivedReport: '0', activeTab: 'combatReports' } : { view, combatId: String(id), activeTab: 'combatReports' });
    q.set('backgroundView', 'city'); q.set('currentCityId', String(cityId)); q.set('templateView', view); q.set('actionRequest', String(currentToken() ?? '')); q.set('ajax', '1');
    // A request token that was replaced by another request meanwhile gets a bare updateGlobalData back: try once more with the fresh token.
    for (let attempt = 0; attempt < 2; attempt++) {
        q.set('actionRequest', String(currentToken() ?? ''));
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
        let text;
        let status = 0;
        try { const res = await fetch(`/?${q.toString()}`, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); status = res.status; text = await res.text(); }
        catch (e) { fetchBattle.last = { kind, error: e && e.message }; return false; }
        finally { clearTimeout(timer); }
        keepToken(text);
        let tuples; try { tuples = JSON.parse(text); } catch (e) { fetchBattle.last = { kind, status, length: text.length, head: text.slice(0, 160), attempt }; return false; }
        fetchBattle.last = { kind, status, length: text.length, head: text.slice(0, 160), attempt, views: Array.isArray(tuples) ? tuples.map(t => Array.isArray(t) ? `${t[0]}${t[0] === 'changeView' && Array.isArray(t[1]) ? ':' + t[1][0] : ''}` : '?') : [] };   // short term debugging for the report
        const bt = parseBattleReply(tuples);
        if (bt) { tnt.core.bus.emit('ikariam:battle.seen', bt, 'ikariam'); return true; }
        await new Promise(r => setTimeout(r, 400));
    }
    return false;
}
// Read-only: one highscore search (a player name in one category), fetched like the game's own request but never shown. Returns the parsed
// list ({ category, label, rows }) or null. The window and the view the player is on are untouched.
async function searchHighscore(name, type) {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId || typeof name !== 'string' || !/^[\w-]+$/.test(String(type))) return null;
    // The game's request token changes with every request, also the ones the player makes meanwhile (own highscore searches, clicks): a search
    // sent with a token that has just been replaced is answered with a bare updateGlobalData carrying the new token. So a miss is tried
    // once more at once with the token that came back.
    for (let attempt = 0; attempt < 2; attempt++) {
        const q = new URLSearchParams({ view: 'highscore', highscoreType: type, offset: '-1', searchUser: name, backgroundView: 'city', currentCityId: String(cityId), templateView: 'highscore', actionRequest: String(currentToken() ?? ''), ajax: '1' });
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
        let text;
        let status = 0;
        try { const res = await fetch(`/?${q.toString()}`, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); status = res.status; text = await res.text(); }
        catch (e) { searchHighscore.last = { error: e && e.message }; return null; }
        finally { clearTimeout(timer); }
        keepToken(text);
        // short term debugging: what the game answered (status, length, start of the text), kept for the report
        searchHighscore.last = { status, length: text.length, head: text.slice(0, 160), attempt };
        try { searchHighscore.last.views = JSON.parse(text).map(t => Array.isArray(t) ? `${t[0]}${t[0] === 'changeView' && Array.isArray(t[1]) ? ':' + t[1][0] : ''}` : '?'); } catch (e) { /* not JSON */ }
        let tuples; try { tuples = JSON.parse(text); } catch (e) { return null; }
        const view = Array.isArray(tuples) && tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === 'highscore');
        if (view && typeof view[1][1] === 'string') { const parsed = parseHighscoreHtml(view[1][1]); if (!parsed) searchHighscore.last.noRows = true; return parsed; }   // noRows: the game answered with the list page but the player is not on it (no points in that category)
        await new Promise(r => setTimeout(r, 400));
    }
    return null;
}
// Read-only: the General's Troop movements (soldiers and war ships on their way), fetched like the game's own request but never shown.
// The reply goes to the observer ("troops.seen"). Used after an accepted Deploy / Defend order and when the list is old.
async function refreshTroops() {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId) return false;
    const q = new URLSearchParams({ view: 'militaryAdvisor', backgroundView: 'city', currentCityId: String(cityId), templateView: 'militaryAdvisor', actionRequest: String(currentToken() ?? ''), ajax: '1' });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    let text;
    try { const res = await fetch(`/?${q.toString()}`, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); text = await res.text(); }
    catch (e) { return false; }
    finally { clearTimeout(timer); }
    keepToken(text);
    let arr; try { arr = JSON.parse(text); } catch (e) { return false; }
    const tm = parseTroopMovements(arr);
    if (!tm) return false;
    tnt.core.bus.emit('ikariam:troops.seen', tm, 'ikariam');
    return true;
}
const refreshTroopsQ = serial(unlessSwitching(refreshTroops));

// The server takes the town named in a request as the current one and the next page load opens there (Ronny 2027-01-01: every reload
// landed in Tellar Prime). After a foreign town was named, say again which town is on screen, with the game's own town switch.
async function backToTown(foreignId) {
    const home = Number(tnt.ikariam.get?.city?.selected?.() ?? tnt.ikariam.observer?.snapshot().cityId);
    if (!home || home === Number(foreignId)) return;
    const q = new URLSearchParams({ action: 'header', function: 'changeCurrentCity', oldView: 'city', cityId: String(home), islandX: '0', islandY: '0', backgroundView: 'city', currentCityId: String(foreignId), templateView: 'relatedCities', actionRequest: String(currentToken() ?? ''), ajax: '1' });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    try { const res = await fetch(`/index.php?${q.toString()}`, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); keepToken(await res.text()); }
    catch (e) { /* the next read tries again */ }
    finally { clearTimeout(timer); }
}

// Read-only: the "Occupied Town" window of one foreign town, fetched like the game's own request but never shown ("abroad.seen").
async function readAbroad(townId) { return !!(await fetchAbroad(townId)); }
// the same, giving what the window says (null when it could not be read)
async function fetchAbroad(townId) {
    if (!townId) return null;
    // as the game asks it: the occupied town is named as the current one too; naming an own town gave a window without our units
    const q = new URLSearchParams({ view: 'relatedCities', activeTab: 'tabUnits', cityId: String(townId), currentCityId: String(townId), backgroundView: 'city', templateView: 'relatedCities', actionRequest: String(currentToken() ?? ''), ajax: '1' });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    let text;
    try { const res = await fetch(`/?${q.toString()}`, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); text = await res.text(); }
    catch (e) { return null; }
    finally { clearTimeout(timer); }
    keepToken(text);
    await backToTown(townId);
    let arr; try { arr = JSON.parse(text); } catch (e) { return null; }
    const ab = parseAbroad(arr);
    tnt.debug?.report?.(`abroad: read by TNT (town ${townId})`, { at: new Date().toTimeString().slice(0, 8), length: text.length, parsed: ab, html: String(arr.find(t => Array.isArray(t) && t[0] === 'changeView')?.[1]?.[1] ?? '').replace(/\s+/g, ' ').slice(0, 5000) });
    if (!ab || ab.cityId !== Number(townId)) return null;
    tnt.core.bus.emit('ikariam:abroad.seen', ab, 'ikariam');
    return ab;
}
// Bring units back from a foreign town with the window's own controls: when the target is not their home town, the row's "change home town"
// form is sent first, then the row's "withdraw" link (the units go to their home town). Each step is checked by reading the window again.
// The whole row moves: the game has no amounts here. Requests taken from the window's markup, not yet recorded from the game.
async function recallAbroad({ townId, rowId, kind, toId }) {
    const town = Number(townId), to = Number(toId);
    const find = (ab) => ab?.rows.find(r => r.id === Number(rowId) && r.kind === kind);
    // kept in storage so the dev report still has it after the page reloads
    const note = (result) => { try { const log = (tnt.data.storage.moveLog ||= []); log.push({ at: new Date().toISOString().slice(0, 19), town, to, kind, row: Number(rowId), result }); log.splice(0, log.length - 10); tnt.core.storage.save(); } catch (e) { /* only for the report */ } };
    const fail = (text, reason = text) => { note(text); issue('failed', { command: 'troops.withdraw', srcId: town, dstId: to, reason }); return { ok: false, text }; };
    const call = async (url, init) => {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
        try { const res = await fetch(url, { credentials: 'same-origin', signal: ctl.signal, ...init, headers: { 'X-Requested-With': 'XMLHttpRequest', ...(init?.headers || {}) } }); const text = await res.text(); keepToken(text); return text; }
        catch (e) { return null; }
        finally { clearTimeout(timer); }
    };
    const said = (text) => { const r = parseSendReply(String(text || '')); return r.text ? ` The game says: ${r.text}` : ''; };
    let row = find(await fetchAbroad(town));
    if (!row) return fail('those units are no longer in that town');
    if (!row.withdraw) return fail('no withdraw button found in the game\'s window');
    const common = () => ({ actionRequest: String(currentToken() ?? ''), currentCityId: String(town), backgroundView: 'city', templateView: 'relatedCities', ajax: '1' });
    if (row.homeId !== to) {
        if (!row.home || !row.home.towns.includes(to)) return fail('the game does not offer that town as their home town');
        const body = new URLSearchParams({ action: 'transportOperations', function: 'changeHomeCityOfMilitary', ...row.home.fields, [row.home.select]: String(to), ...common() }).toString();
        const reply = await call('/index.php', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' }, body });
        tnt.debug?.report?.('abroad: change home town', { town, to, sent: body.replace(/actionRequest=[^&]*/, 'actionRequest=x'), reply: String(reply).slice(0, 1500) });
        row = find(await fetchAbroad(town));
        if (row?.homeId !== to) return fail(`their home town was not changed, nothing was moved.${said(reply)}`, 'home not changed');
    }
    const query = new URLSearchParams(row.withdraw);
    for (const [k, v] of Object.entries(common())) query.set(k, v);
    const reply = await call(`/index.php?${query.toString()}`);
    tnt.debug?.report?.('abroad: withdraw', { town, to, sent: row.withdraw, reply: String(reply).slice(0, 1500) });
    const after = await fetchAbroad(town);
    if (after && find(after)) return fail(`the units are still there.${said(reply)}`, 'still there');
    note(after ? 'withdrawn' : 'sent, the town could not be read back');
    issue('issued', { command: 'troops.withdraw', srcId: town, dstId: to });
    afterOrder();
    return { ok: true, checked: !!after };
}
function afterOrder() { try { tnt.ikariam.lastOrderAt = Date.now(); } catch (e) { /* only a hint: the departure time of the new movement */ } [800, 5000].forEach(t => setTimeout(() => { Promise.resolve(refreshTroopsQ()).catch(() => {}); }, t)); return true; }
const refreshFleetQ = serial(unlessSwitching(refreshFleet));
const fetchBattleQ = serial(fetchBattle);
// Register a transport right after it was sent (ours or the game's own dialog): read the Trade Fleet again at once, so the incoming
// goods show in the tooltips without the player opening the Merchant Fleet. The fleet is in the view as soon as the order is accepted
// (loading phase). Needs the option "fleetAutoRefresh" (default on); one retry when the first read fails.
function afterSend(delayMs = 800) {
    try { tnt.ikariam.lastSendAt = Date.now(); } catch (e) { /* only a hint for the journey time learning */ }
    try { if (tnt.settings?.get('fleetAutoRefresh', true) === false) return false; } catch (e) { /* option unreadable: default on */ }
    // the first read may come before the game lists the order: read again after 5 s and 15 s whatever the first read said
    [delayMs, 5000, 15000].forEach(t => setTimeout(() => { Promise.resolve(refreshFleetQ()).catch(() => {}); }, t));
    return true;
}
// After the game handled our send it shows the Trading Port view; close it by clicking the game's own close control
// (best effort: the game has no documented function for it, so look for a visible control named "close" in the building view).
function closePortView() {
    try {
        const root = document.querySelector('#mainview, #js_mainview, #container') || document;
        const cands = [...root.querySelectorAll('a, span, div, button, img')].filter(el => {
            const tag = `${el.id} ${typeof el.className === 'string' ? el.className : ''} ${el.getAttribute('title') || ''} ${el.getAttribute('onclick') || ''}`;
            return /close/i.test(tag) && !/closePopup|accloading/i.test(tag) && el.offsetParent !== null;
        });
        tnt.core.debug?.log?.(`[TNT] shipping: close candidates: ${cands.slice(0, 5).map(e => e.outerHTML.slice(0, 160)).join(' | ') || 'none'}`, 2);
        if (cands[0]) { cands[0].click(); return true; }
    } catch (e) { /* the view just stays open */ }
    return false;
}
// The real order.
async function sendTransport({ srcId, dstId, cargo, ships, freighters, fields }) {
    const s = Number(srcId), d = Number(dstId), n = Number(ships);
    const fr = freighters === undefined ? undefined : Number(freighters);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || !Number.isInteger(n) || n < 0 || (fr !== undefined && (!Number.isInteger(fr) || fr < 0)) || n + (fr || 0) <= 0) {
        issue('rejected', { command: 'transport.send', reason: 'invalid-input' });
        return { ok: false, text: 'invalid order' };
    }
    let body = null, text = '', result = null;
    for (let attempt = 0; attempt < 2; attempt++) {
        body = buildTransportBody({ srcId: s, dstId: d, cargo, ships: n, freighters: fr, token: currentToken(), fields });
        try {
            // The server remembers the town of the latest request as the sending town. Our background reads (Trade Fleet, highscore, ...) use the
            // town on screen, so one of them between the dialog's route read and this order makes the server see "source = destination"
            // (TXT_ERROR_SOURCEPORT_EQUAL_DESTINATIONPORT, seen 2026-12-23). So the route is read again right before the order, in the same turn of the queue.
            try {
                const rc = new AbortController(), rt = setTimeout(() => rc.abort(), 12000);
                try { const rr = await fetch(viewUrl({ srcId: s, dstId: d, token: currentToken() }), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: rc.signal }); keepToken(await rr.text()); }
                finally { clearTimeout(rt); }
            } catch (e) { /* the order is tried anyway */ }
            body = buildTransportBody({ srcId: s, dstId: d, cargo, ships: n, freighters: fr, token: currentToken(), fields });
            const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
            try {
                const res = await fetch('/index.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body, signal: ctl.signal });
                text = await res.text();
            } finally { clearTimeout(timer); }
        } catch (e) {
            issue('failed', { command: 'transport.send', srcId: s, dstId: d, ships: n, reason: e && e.name === 'AbortError' ? 'timeout' : 'request failed' });
            return { ok: false, text: e && e.name === 'AbortError' ? 'the game did not answer in 20 seconds' : 'request failed' };
        }
        keepToken(text);
        result = parseSendReply(text);
        // A refused token (another request got in between, e.g. one of the game's own) never executes the order: try once more with the token that came back.
        if (!result.ok && result.badToken && attempt === 0) continue;
        break;
    }
    try {
        if (result.ok) {
            // The reply holds the port view and the new header numbers. When the sending town is the one on screen, the game
            // handles it exactly as after its own Send button (the port redraws and the ship is loaded in the animation); our
            // observer sees it through the parseResponse hook. For any other town only our own data is updated.
            const onScreen = (tnt.ikariam.observer?.snapshot().cityId ?? null) === s;
            // Never observe the reply of another town: its header numbers belong to the town on screen and would be stored under the sender.
            if (onScreen) { if (feedGame(text)) setTimeout(closePortView, 600); else { try { tnt.ikariam.observer.observe(text); } catch (e) { /* our own data catches up at the next reply */ } } }
            result.onScreen = onScreen;
            if (!onScreen) tnt.ikariam.townFacts?.spent(s, cargo, Date.now());
        }
        issue(result.ok ? 'issued' : 'failed', { command: 'transport.send', srcId: s, dstId: d, ships: n, ...(result.ok ? {} : { reason: result.text, key: result.key || null, head: text.slice(0, 200) }) });
        if (result.ok) afterSend();
        return result;
    } catch (e) {
        issue('failed', { command: 'transport.send', srcId: s, dstId: d, ships: n });
        return { ok: false, text: 'request failed' };
    }
}

// the town a reply's header says is selected (the game's town dropdown), or null
function selectedTownOf(reply) {
    const m = /"selectedCity"\s*:\s*"city_(\d+)"/.exec(String(reply));
    return m ? Number(m[1]) : null;
}

// Station own troops in another own town (the game's "Deploy troops"). units: { s308: n } wanted counts; they are capped at what the game's own form
// allows (so "all" can be asked for). Request recorded 2026-12-25 (game-mechanics.md "Deploying troops").
async function deployTroops({ srcId, dstId, kind = 'army', units, abroad = false }) {
    const s = Number(srcId), d = Number(dstId);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || (kind !== 'army' && kind !== 'fleet') || !units || typeof units !== 'object') {
        issue('rejected', { command: 'troops.deploy', reason: 'invalid-input' });
        return { ok: false, text: 'invalid order' };
    }
    let rtext = '', info = null;
    for (let attempt = 0; attempt < 3 && !(info && info.islandId); attempt++) {
        try {
            const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
            try { const r = await fetch(deployViewUrl({ srcId: s, dstId: d, kind, token: currentToken() }), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); rtext = await r.text(); }
            finally { clearTimeout(timer); }
        } catch (e) { return { ok: false, text: 'the game did not answer' }; }
        keepToken(rtext);   // a refused token comes back with a fresh one: try again with it
        info = parseDeployView(rtext, kind);
        if (!info || !info.islandId) await new Promise(r => setTimeout(r, 700));
    }
    if (!info || !info.islandId) {
        // no form: the game usually answers with a message instead (for example when no units are at home in that town, so the table is out of date)
        const fb = /"provideFeedback",\s*\[\s*\{[^}]*?"text"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(String(rtext)), why = fb ? fb[1].replace(/\\u([0-9a-f]{4})/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).slice(0, 160) : null;
        tnt.debug?.report?.('troops: deployment view not readable', { srcId: s, dstId: d, feedback: why, views: [...String(rtext).matchAll(/\["(changeView|changeHTML)",\s*\["([A-Za-z]+)"/g)].map(m => m[2]), tail: String(rtext).slice(-500), head: String(rtext).slice(0, 300) });
        issue('failed', { command: 'troops.deploy', srcId: s, dstId: d, reason: 'deployment view not readable' });
        return { ok: false, text: why ? `the game says: ${why}` : 'deployment view not readable (no form in the reply; maybe no units at home there, open its Troops in town to refresh the table)' };
    }
    // from a foreign town the form must be that town's own: never send if the game stayed on another town
    if (abroad && selectedTownOf(rtext) !== s) {
        issue('failed', { command: 'troops.deploy', srcId: s, dstId: d, reason: 'town not selected' });
        tnt.debug?.report?.('troops: form not for the foreign town', { srcId: s, selected: selectedTownOf(rtext) });
        return { ok: false, text: 'the game did not switch to that town, so nothing was sent' };
    }
    if (!Object.keys(info.units).length) tnt.debug?.report?.('troops: deployment form without sliders', { kind, srcId: s, dstId: d, sample: (String(rtext).match(/cargo_[a-z]+_?\d*[\s\S]{0,300}/) || [String(rtext).slice(0, 1500)])[0].slice(0, 1500) });   // markup of the fleet form not recorded
    const { units: send, total, short } = clampUnits(units, info);
    if (total <= 0) return { ok: false, text: 'nothing to send (no units at home or not allowed)', info };
    let body = buildDeployBody({ srcId: s, dstId: d, kind, units: send, info, token: currentToken() });
    let text = '', result = null;
    for (let attempt = 0; attempt < 2; attempt++) {
        body = buildDeployBody({ srcId: s, dstId: d, kind, units: send, info, token: currentToken() });
        try {
            const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
            try { const res = await fetch('/index.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body, signal: ctl.signal }); text = await res.text(); }
            finally { clearTimeout(timer); }
        } catch (e) { issue('failed', { command: 'troops.deploy', srcId: s, dstId: d, total, reason: 'request failed' }); return { ok: false, text: 'request failed' }; }
        keepToken(text);
        result = parseSendReply(text);
        if (!result.ok && result.badToken && attempt === 0) continue;
        break;
    }
    issue(result.ok ? 'issued' : 'failed', { command: 'troops.deploy', srcId: s, dstId: d, total, ...(result.ok ? {} : { reason: result.text, key: result.key || null, head: text.slice(0, 200) }) });
    if (result.ok) { result.units = send; result.total = total; result.short = short; result.atHome = Object.fromEntries(Object.entries(info.units).map(([c, u]) => [c, u.max])); if (Object.keys(short).length) tnt.debug?.report?.('troops: game allowed fewer than the table said', { srcId: s, dstId: d, short }); afterOrder(); }
    return result;
}

// The form of a mission against another player's town (read-only), as the sending town sees it. Never changes anything in the game.
async function readMission({ srcId, dstId, view }) {
    const s = Number(srcId), d = Number(dstId);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || !Object.values(MISSIONS).flat().some(m => m.key === view)) return { ok: false, text: 'invalid order' };
    let text = '', info = null;
    for (let attempt = 0; attempt < 2 && !info; attempt++) {
        try {
            const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
            try { const r = await fetch(missionViewUrl({ srcId: s, dstId: d, view, token: currentToken() }), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); text = await r.text(); }
            finally { clearTimeout(timer); }
        } catch (e) { return { ok: false, text: 'the game did not answer' }; }
        keepToken(text);   // a refused token comes back with a fresh one: try again with it
        info = parseMissionView(text, view);
        if (!info) await new Promise(r => setTimeout(r, 700));
    }
    if (!info || info.destinationCityId !== d || !Object.keys(info.units).length) {
        const why = parseSendReply(text);
        tnt.debug?.report?.(`missions: ${view} not readable`, { srcId: s, dstId: d, feedback: why.text, views: [...String(text).matchAll(/\["(changeView|changeHTML)",\s*\["([A-Za-z]+)"/g)].map(m => m[2]), tail: String(text).slice(-500) });
        return { ok: false, unavailable: true, text: why.key ? `the game says: ${why.text}` : 'the game gave no form for this mission' };
    }
    // the units leave from the town the game has selected: never send if that is not the town asked for
    if (selectedTownOf(text) !== s) { tnt.debug?.report?.('missions: form not for the town', { srcId: s, selected: selectedTownOf(text) }); return { ok: false, text: 'the game did not switch to that town, so nothing was sent' }; }
    return { ok: true, info };
}
// Send a mission (Pillage, Occupy, Defend): the game's own form with these units and extra trade ships.
async function sendMission({ srcId, dstId, view, units, ships = 0 }) {
    let result = { ok: false, text: 'not sent' }, sent = null;
    for (let attempt = 0; attempt < 2; attempt++) {
        const read = await readMission({ srcId, dstId, view });
        if (!read.ok) return read;
        const info = read.info, { units: send, total, short } = clampUnits(units, info);
        if (total <= 0) return { ok: false, text: 'no units of these are at home in that town' };
        if (Object.keys(short).length) return { ok: false, text: 'the town has fewer units than asked for, so nothing was sent; drop again to see the numbers', short };
        const needed = shipsNeeded(send, info);
        if (needed > info.freeShips) return { ok: false, text: `the units need ${needed} trade ships, ${info.freeShips} are free` };
        const extra = info.hasShips ? Math.max(0, Math.min(Math.floor(Number(ships) || 0), info.freeShips - needed)) : 0;
        const body = buildMissionBody({ srcId: Number(srcId), view, units: send, ships: extra, info, token: currentToken() });
        let text = '';
        try {
            const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
            try { const res = await fetch('/index.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body, signal: ctl.signal }); text = await res.text(); }
            finally { clearTimeout(timer); }
        } catch (e) { issue('failed', { command: 'mission.send', srcId, dstId, reason: 'request failed' }); return { ok: false, text: 'request failed (look in the Military window whether it went)' }; }
        keepToken(text);
        result = parseSendReply(text);
        sent = { units: send, total, ships: extra + needed };
        tnt.debug?.report?.('missions: last order sent', { view, body: body.replace(/(actionRequest=)[^&]*/, '$1***'), ok: result.ok, feedback: result.text });
        if (!result.ok && result.badToken && /WRONG_REQUEST_ID/i.test(result.key || '') && attempt === 0) continue;
        break;
    }
    issue(result.ok ? 'issued' : 'failed', { command: 'mission.send', srcId, dstId, view, ...(result.ok ? {} : { reason: result.text, key: result.key || null }) });
    if (result.ok) { Object.assign(result, sent); afterOrder(); }
    return result;
}

// The Barracks / Shipyard of one town, fetched like the game's own request but never shown: what each unit costs there and how long it takes.
async function readTraining({ cityId, position, kind }) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    let text = '';
    try { const r = await fetch(trainViewUrl({ cityId, position, kind, token: currentToken() }), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); text = await r.text(); }
    catch (e) { return null; }
    finally { clearTimeout(timer); }
    keepToken(text);
    const info = parseTrainView(text, kind);
    const ok = trainFormOk(info, cityId);
    if (ok && tnt.ikariam.get.city.own(cityId) && tnt.ikariam.troopStore?.edit([String(cityId)], (towns) => storeOwned(towns[cityId], kind, info.owned))) { try { tnt.core.storage.save(); tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ } }
    tnt.debug?.report?.(ok ? 'training: last view read' : 'training: view not readable', { cityId, kind, hidden: info?.hidden ?? null, units: info?.units ?? null, sample: trainSample(text) });
    return ok ? info : null;
}
// Order units in one town (the game's "Recruit" / "Build"). Spends resources.
async function orderTraining({ cityId, position, kind = 'army', units }) {
    const id = Number(cityId);
    if (!Number.isInteger(id) || id <= 0 || (kind !== 'army' && kind !== 'fleet') || !units || !Object.values(units).some(n => n > 0)) return { ok: false, text: 'invalid order' };
    let result = { ok: false, text: 'not sent' }, text = '', offered = {};
    for (let attempt = 0; attempt < 2; attempt++) {
        const info = await readTraining({ cityId: id, position, kind });
        if (!info) return { ok: false, text: 'the Barracks / Shipyard could not be read' };
        if (Object.entries(units).some(([code, n]) => n > 0 && !info.units[code])) return { ok: false, text: 'a unit is not offered there' };
        offered = info.units;
        const body = buildTrainBody({ info, units, cityId: id, kind, token: currentToken() });
        text = '';
        try {
            const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
            try { const res = await fetch('/index.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body, signal: ctl.signal }); text = await res.text(); }
            finally { clearTimeout(timer); }
        } catch (e) { return { ok: false, text: 'no answer; open that town\'s queue to see whether it was taken' }; }
        keepToken(text);
        result = parseOrderReply(text, kind);
        if (!result.retry) break;
    }
    if (result.ok) {   // the order's reply is not read: take its cost off the stored stock
        const cost = {};
        for (const [code, n] of Object.entries(units)) {
            const u = offered[code];
            for (const [k, v] of Object.entries({ ...u?.cost, citizens: u?.citizens })) if (n > 0 && v > 0) cost[k] = (cost[k] || 0) + v * n;
        }
        tnt.ikariam.townFacts?.spent(id, cost, Date.now());
    }
    issue(result.ok ? 'issued' : 'failed', { command: 'training.order', cityId: id, kind, units, ...(result.ok ? {} : { reason: result.text }) });
    tnt.debug?.report?.('training: order sent', { cityId: id, kind, units, ok: result.ok, text: result.text, ...(result.ok ? {} : { reply: trainSample(text) }) });
    return result;
}

// The Town Hall / Tavern view of one town, fetched like the game's own request but never shown.
async function fetchView(view, cityId, position) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    let text = '';
    try { const r = await fetch(wineViewUrl({ view, cityId, position, token: currentToken() }), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal }); text = await r.text(); }
    catch (e) { return ''; }
    finally { clearTimeout(timer); }
    keepToken(text);
    return text;
}
const wineLevels = {};   // cityId -> the levels of its Tavern as last read: { perHour[], satPerWine[] }
async function readTownHall(cityId, position) {
    const v = viewOf(await fetchView('townHall', cityId, position), 'townHall');
    const th = v ? parseTownHall(v.template, v.html) : null;
    // every view read updates the store; the caller redraws once when all are read
    tnt.ikariam.townFacts?.townHall(cityId, th && { ...th, mood: th.mood || moodForSatisfaction(th.satisfaction) }, Date.now(), true);
    tnt.ikariam.townFacts?.population(cityId, th, Date.now());
    return th;
}
// What the wine level is decided from: the town's Town Hall figures and its Tavern's levels. Read-only.
async function readWine({ cityId, townHallPosition = 0, tavernPosition }) {
    const townHall = await readTownHall(cityId, townHallPosition);
    const form = parseWineForm(await fetchView('tavern', cityId, tavernPosition));
    if (form) wineLevels[cityId] = form;
    tnt.debug?.report?.('wine: town read', { cityId, townHall: townHall && { satisfaction: townHall.satisfaction, wineBonus: townHall.bonus?.wine, housing: townHall.housing, occupied: townHall.occupied }, levels: form?.max ?? null });
    return { townHall, form };
}
// Serve a wine level in one town (the Tavern's "Cheers!"). Then the Town Hall is read again, so the new figures are the game's own.
async function setWine({ cityId, townHallPosition = 0, tavernPosition, level }) {
    const id = Number(cityId), slot = Number(tavernPosition);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(slot) || slot < 0 || !Number.isInteger(level) || level < 0) return { ok: false, text: 'invalid order' };
    let result = { ok: false, text: 'not sent' };
    for (let attempt = 0; attempt < 2; attempt++) {
        let text = '';
        try {
            const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
            try { const res = await fetch('/index.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body: buildWineBody({ cityId: id, position: slot, level, token: currentToken() }), signal: ctl.signal }); text = await res.text(); }
            finally { clearTimeout(timer); }
        } catch (e) { return { ok: false, text: 'no answer; open that town\'s Tavern to see whether it was taken' }; }
        keepToken(text);
        result = parseWineReply(text);
        if (!result.retry) break;
    }
    issue(result.ok ? 'issued' : 'failed', { command: 'wine.set', cityId: id, level, ...(result.ok ? {} : { reason: result.text }) });
    const levels = wineLevels[id];
    if (result.ok) tnt.ikariam.townFacts?.wine(id, { perHour: levels?.perHour[level], bonus: levels?.satPerWine[level] }, { source: 'order', at: Date.now(), batch: true });
    if (result.ok) result.townHall = await readTownHall(id, townHallPosition);
    tnt.debug?.report?.('wine: order sent', { cityId: id, level, ok: result.ok, text: result.text });
    return result;
}

tnt.ikariam = tnt.ikariam || {};
// Open (or refresh) one of the game's own floating windows with our HTML (the way IkaTweaks does).
// `id` becomes the window id (#<id>_c); `html` is the mainview content. Returns true when it was shown.
function openGameWindow(id, html) {
    try {
        const responder = (ikariam.controller && ikariam.controller.ajaxResponder) || ikariam.getClass(ajax.Responder);
        responder.changeHTML([id, html], true);
        if (ikariam.controller && ikariam.controller.adjustSizes) setTimeout(ikariam.controller.adjustSizes, 500);
        return true;
    } catch (e) {
        return false;
    }
}

// Let the game restyle plain checkboxes and drop-downs inside a window we just opened.
function skinGameControls() {
    try {
        ikariam.controller.replaceCheckboxes();
        ikariam.controller.replaceDropdownMenus();
    } catch (e) { /* plain controls still work */ }
}

// Show new free-ship numbers in the game's header (the "233 (233)" and "3 (12)" lines of the Shop box). The element ids are the game's
// js_GlobalMenu_freeTransporters / js_GlobalMenu_freeFreighters (looked up by their ending, not proven on every skin); null leaves a number alone.
function setHeaderFreeShips({ ships = null, freighters = null } = {}) {
    const put = (suffix, v) => {
        if (!Number.isFinite(v)) return false;
        const el = document.querySelector(`[id^="js_GlobalMenu_"][id$="${suffix}"]`);
        if (!el) return false;
        el.textContent = String(Math.max(0, Math.floor(v)));
        return true;
    };
    return { ships: put('freeTransporters', ships), freighters: put('freeFreighters', freighters) };
}

tnt.ikariam.do = {
    header: { setFreeShips: setHeaderFreeShips },
    transport: { prepare: serial(prepareTransport), send: serial(sendTransport) },
    fleet: { refresh: refreshFleetQ, afterSend },
    military: { readAbroad: serial(unlessSwitching(readAbroad)), recallAbroad: serial(recallAbroad) },
    troops: { refresh: refreshTroopsQ, afterOrder, deploy: serial(deployTroops) },
    // a mission read or order names the sending town: the server is told the town on screen again afterwards (never between read and order)
    mission: {
        read: serial(async (a) => { const r = await readMission(a); await backToTown(a.srcId); return r; }),
        send: serial(async (a) => { const r = await sendMission(a); await backToTown(a.srcId); return r; }),
    },
    training: { read: serial(readTraining), order: serial(orderTraining) },
    wine: { read: serial(readWine), set: serial(setWine) },
    battles: { list: () => fetchBattleQ('list'), report: (id) => fetchBattleQ('report', id), round: (id, n) => fetchBattleQ('round', `${id}:${n}`), last: () => fetchBattle.last || null },
    highscore: { search: serial(searchHighscore), last: () => searchHighscore.last || null },
    window: {
        // Show a game window with the given mainview HTML. Command names go on the bus like the other commands.
        // Ask the game to resize its windows to their content (call after folding sections or switching tabs).
        refit() {
            try { ikariam.controller.adjustSizes(); return true; } catch (e) { return false; }
        },
        show(id, html) {
            const ok = typeof id === 'string' && id !== '' && typeof html === 'string' && openGameWindow(id, html);
            if (ok) skinGameControls();
            issue(ok ? 'issued' : 'failed', { command: 'window.show', id });
            return ok;
        }
    },
    building: {
        // Open a building's own dialog (the game call behind a click on the building in the city view). In another city the game
        // is switched there first and the dialog opens once that city is current. Returns true when it was started.
        open(cityId, position, view) {
            const id = Number(cityId), pos = Number(position);
            if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(pos) || pos < 0 || typeof view !== 'string' || !/^[A-Za-z]+$/.test(view)) {
                issue('rejected', { command: 'building.open', reason: 'invalid-input' });
                return false;
            }
            const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
            if (current === null || current === id) return showBuilding(id, pos, view);
            pending.save({ cityId: id, position: pos, view });
            if (!tnt.ikariam.do.city.switchTo(id)) { pending.clear(); return false; }
            let off = null, timer = null;
            const done = () => { if (off) off(); if (timer) clearTimeout(timer); off = timer = null; };
            off = tnt.core.bus.on('ikariam:city.changed', (e) => {
                if (e.payload?.cityId !== id) return;
                done();
                pending.clear();                          // switched in place: no reload is coming
                setTimeout(() => showBuilding(id, pos, view, 0, true), 600);     // let the game start drawing the new city first
            });
            timer = setTimeout(() => { done(); }, 10000);   // a reload kills this page anyway; if nothing happened, give up quietly
            return true;
        }
    },
    mine: {
        // Open a mine screen: kind 'wood' (Saw Mill, dialog `resource`) or 'luxury' (dialog `tradegood`). In another city the game is
        // switched there first (request kept across the reload like the building dialog), then the island view page is loaded.
        open(cityId, kind) {
            const id = Number(cityId);
            const dialog = kind === 'wood' ? 'resource' : kind === 'luxury' ? 'tradegood' : null;
            if (!Number.isInteger(id) || id <= 0 || !dialog) {
                issue('rejected', { command: 'mine.open', reason: 'invalid-input' });
                return false;
            }
            const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
            if (current === id) return loadMine(id, dialog);
            pending.save({ cityId: id, mine: dialog });
            if (!tnt.ikariam.do.city.switchTo(id)) { pending.clear(); return false; }
            let off = null, timer = null;
            const done = () => { if (off) off(); if (timer) clearTimeout(timer); off = timer = null; };
            off = tnt.core.bus.on('ikariam:city.changed', (e) => {
                if (e.payload?.cityId !== id) return;
                done();
                pending.clear();
                setTimeout(() => loadMine(id, dialog), 300);
            });
            timer = setTimeout(done, 10000);
            return true;
        }
    },
    island: {
        // Load an island view by island id (the game's own link form, works from any page; the page reloads). Returns true when started.
        // When the player has a town on that island and the current town is on another island, the game is switched to that town first
        // (like for a mine), so dialogs opened on the island afterwards belong to a town there.
        open(islandId) {
            const id = Number(islandId);
            if (!Number.isInteger(id) || id <= 0) { issue('rejected', { command: 'island.open', reason: 'invalid-id' }); return false; }
            const cities = tnt.ikariam.get.city.own();
            const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
            const here = Object.keys(cities).find(k => Number(cities[k]?.islandId) === id);
            const curOn = current !== null && Number(cities[current]?.islandId) === id;
            if (!here || curOn || current === null) return loadIsland(id, curOn ? current : null);
            const cid = Number(here);
            pending.save({ cityId: cid, island: id });
            if (!tnt.ikariam.do.city.switchTo(cid)) { pending.clear(); return loadIsland(id, null); }
            let off = null, timer = null;
            const done = () => { if (off) off(); if (timer) clearTimeout(timer); off = timer = null; };
            off = tnt.core.bus.on('ikariam:city.changed', (e) => {
                if (e.payload?.cityId !== cid) return;
                done();
                pending.clear();
                setTimeout(() => loadIsland(id, cid), 300);
            });
            timer = setTimeout(done, 10000);
            return true;
        }
    },
    page: {
        // Load one of a small set of game pages by URL (the page reloads): the alliance page or the highscore. Returns true when started.
        open(view, params = {}) {
            const allowed = { allyPage: ['allyId'], highscore: [] };
            if (!Object.prototype.hasOwnProperty.call(allowed, view)) { issue('rejected', { command: 'page.open', reason: 'unknown-view' }); return false; }
            try {
                const url = new URL(window.location.href);
                const from = url.searchParams.get('view') || (document.body && document.body.id) || 'city';
                url.search = '';
                url.searchParams.set('view', view);
                // keep the current background and the window positions, like the mine link does: else the game shows the world map and puts the window in a default place
                url.searchParams.set('oldBackgroundView', from);
                for (const k of ['mainbox_x', 'mainbox_y', 'mainbox_z', 'sidebar_x', 'sidebar_y', 'sidebar_z']) {
                    const v = typeof ikariam !== 'undefined' ? ikariam[k] : undefined;
                    if (Number.isFinite(v)) url.searchParams.set(k, v);
                }
                for (const k of allowed[view]) { const v = Number(params[k]); if (!Number.isInteger(v) || v <= 0) { issue('rejected', { command: 'page.open', reason: 'invalid-' + k }); return false; } url.searchParams.set(k, v); }
                issue('issued', { command: 'page.open', view });
                window.location.href = url.toString();
                return true;
            } catch (e) { issue('failed', { command: 'page.open', view }); return false; }
        }
    },
    city: {
        // Switch the game to one of the player's cities. Returns true when a switch was started.
        switchTo(cityId) {
            const id = Number(cityId);
            if (!Number.isInteger(id) || id <= 0) { issue('rejected', { command: 'city.switchTo', reason: 'invalid-id' }); return false; }
            try {
                const ok = switchToCity(id) === true;
                issue(ok ? 'issued' : 'failed', { command: 'city.switchTo', cityId: id });
                return ok;
            } catch (e) {
                issue('failed', { command: 'city.switchTo', cityId: id });
                return false;
            }
        }
    }
};
