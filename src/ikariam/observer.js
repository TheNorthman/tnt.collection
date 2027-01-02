// observer.js: turns game replies into committed snapshots plus `ikariam:*` events (restructure step 3, observation only).
// Pure code over the bus; the hook (hook-observe.js) feeds it replies, tests feed it recorded replies.
// Follows the guarantees in docs/architecture/ikariam-event-vocabulary-v1.md section 7:
//  commit before emit, fixed emit order, diff-based *.updated, *.refreshed always, a failed parse keeps old snapshots.
// Event payloads carry ids only, never game values: subscribers read values with getters.
import { normalizeHeader, normalizeBackground, normalizeIsland, isIslandBackground } from './normalize.js';
import { parseFleetView } from './fleetView.js';
import { parseUpgradeCost } from './upgradeCost.js';
import { parseMineView } from './mineView.js';
import { parseResearchAdvisor } from './researchView.js';
import { parseAdvisors } from './advisorView.js';
import { reducerLevels } from '../shared/buildingCosts.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// own city = the dropdown list marks the id as ownCity
const isOwnId = (id, cities) => Array.isArray(cities) && cities.some(c => c.id === Number(id) && c.relationship === 'ownCity');
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(deepFreeze); Object.freeze(o); } return o; };

// "Troops in the town" (view cityMilitary) sends the garrison totals of the selected own city as template data:
// js_GarrisonLand = land units, js_GarrisonSea = ships, with the limits next to them. Not language dependent.
const num = (v) => { const n = Number(typeof v === 'object' && v !== null ? v.text : v); return Number.isFinite(n) ? n : null; };
export function parseGarrison(t) {
    if (!t || typeof t !== 'object') return null;
    const units = num(t.js_GarrisonLand), ships = num(t.js_GarrisonSea);
    if (units === null || ships === null) return null;
    return { units, ships, unitsLimit: num(t.js_TownHallGarrisonLimitLand), shipsLimit: num(t.js_TownHallGarrisonLimitSea) };
}

// The Town Hall view (changeView "townHall") sends its figures as template data keyed js_TownHall*, as text with thousands commas
// ("4,800", "+2,097", "-722"). Recorded 2026-12-17 on a real account (capital, 13 towns); meanings are the dialog's own labels.
const numc = (v) => {
    // Fields shown as text carry { text }; the worker/scientist boxes are input fields and may carry { value } instead.
    const raw = typeof v === 'object' && v !== null ? (v.text ?? v.value ?? v.html ?? '') : v ?? '';
    const s = String(raw).replace(/<[^>]*>/g, '').replace(/[,\s%]/g, '');
    if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
    return Number(s);
};
// Fallback for figures that the template data lacks: the Town Hall view's HTML holds them in elements (inputs carry value="241").
function htmlNumber(html, re) {
    if (typeof html !== 'string') return null;
    for (const tag of html.match(/<input\b[^>]*>/gi) || []) {
        if (!re.test(tag)) continue;
        const m = /\bvalue="\s*([\d,.]+)\s*"/i.exec(tag);
        if (m) return numc(m[1]);
    }
    return null;
}
// The Tavern view (changeView "tavern") shows "Growth: 17.27 per Hour" next to the smiley (seen 2026-12-20, screenshot); the number
// carries decimals, unlike the Town Hall's. Its exact markup is not recorded yet: read the number after the word Growth from the
// text of the view's HTML, with a fallback to template keys that contain "rowth". Returns { growth } or null.
// The Academy view's template has js_AcademySlider (the scientists slider). Its largest allowed value = the most scientists the Academy takes
// (same idea as the mine slider; recorded 2026-12-23: live slider max 241 = scientists 241, so it may be capped by the building or by citizens: unconfirmed).
// Searches the value for a max-like number. Returns { maxScientists } or null.
export function parseAcademy(t) {
    const sl = t && typeof t === 'object' ? t.js_AcademySlider : null;
    if (sl === null || sl === undefined) return null;
    const find = (o, depth = 0) => {
        if (!o || typeof o !== 'object' || depth > 4) return null;
        for (const k of ['max_value', 'maxValue', 'upper_limit', 'max']) { const v = numc(o[k]); if (v !== null && v > 0) return v; }
        for (const v of Object.values(o)) { const r = find(v, depth + 1); if (r !== null) return r; }
        return null;
    };
    const max = find(sl);
    // the slider's start position = the scientists now: real template (recorded 2026-12-25) is { slider: { id: 'slider_academy', max_value: 60, ini_value: 60, ... callback_data: { startCitizens: 98, startScientists: 60 } } }; `raw` keeps the start of it for the dev report
    const cur = (o, depth = 0) => {
        if (!o || typeof o !== 'object' || depth > 4) return null;
        for (const k of ['ini_value', 'startScientists', 'initialValue', 'actualValue', 'startValue', 'start', 'value', 'current']) { const v = numc(o[k]); if (v !== null && v >= 0) return v; }
        for (const v of Object.values(o)) { const r = cur(v, depth + 1); if (r !== null) return r; }
        return null;
    };
    let raw = null; try { raw = JSON.stringify(sl).slice(0, 400); } catch (e) { /* ignore */ }
    const scientists = cur(sl);
    return max === null && scientists === null ? null : { maxScientists: max, scientists, raw };
}
export function parseTavern(html, t) {
    let growth = null;
    if (typeof html === 'string') {
        const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
        const m = /Growth\s*:?\s*([+-]?\d[\d,]*(?:\.\d+)?)/i.exec(text);
        if (m) growth = numc(m[1]);
    }
    if (growth === null && t && typeof t === 'object') {
        for (const k of Object.keys(t)) if (/rowth/.test(k) && numc(t[k]) !== null) { growth = numc(t[k]); break; }
    }
    // "+3,101 Satisfied citizens" (a citizen count, not the Town Hall's satisfaction) next to the smiley, and the smiley's own name (picture or
    // class). Markup not recorded: both are read from the text and attributes of the view.
    let satisfaction = null, mood = null;
    if (typeof html === 'string') {
        const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
        const s = /([+-]?\d[\d,]*)\s*Satisfied\s+citizens/i.exec(text);
        if (s) satisfaction = numc(s[1]);   // kept as satisfiedCitizens
        const f = /smilies\/(outraged|sad|neutral|happy|ecstatic)\.png/i.exec(html) || /class="[^"]*\b(outraged|sad|neutral|happy|ecstatic)\b[^"]*"/i.exec(html);
        if (f) mood = f[1].toLowerCase();
    }
    // the smiley is a template value of the Tavern reply: citySatisfaction = { class: 'happy' } (recorded 2026-12-24; the markup itself has no smiley picture)
    if (!mood && t && typeof t === 'object' && t.citySatisfaction && typeof t.citySatisfaction === 'object') {
        const f = /\b(outraged|sad|neutral|happy|ecstatic|euphoric)\b/i.exec(String(t.citySatisfaction.class || ''));
        if (f) mood = f[1].toLowerCase();
    }
    if (satisfaction === null && t && typeof t === 'object' && numc(t.citySatisfaction) !== null) satisfaction = numc(t.citySatisfaction);   // template key of the Tavern reply (value not recorded yet)
    if (growth === null && satisfaction === null && !mood) return null;
    return { ...(growth === null ? {} : { growth }),  ...(satisfaction === null ? {} : { satisfiedCitizens: satisfaction }), ...(mood ? { mood } : {}) };
}
export function parseTownHall(t, html) {
    if (!t || typeof t !== 'object') return null;
    const g = (k) => numc(t['js_TownHall' + k]);
    const out = {
        housing: g('MaxInhabitants'), occupied: g('OccupiedSpace'), garrisonLand: g('GarrisonLimitLand'), garrisonSea: g('GarrisonLimitSea'),
        actionPoints: g('ActionPointsAvailable'), actionPointsMax: g('MaxActionPointsAvailable'),
        growth: g('PopulationGrowthValue'), netGold: g('IncomeGoldValue'), corruption: g('Corruption'),
        satisfaction: g('HappinessLargeValue'),
        wood: g('PopulationGraphWoodProduction'), tradegood: g('PopulationGraphTradeGoodProduction'),
        researchCost: g('PopulationGraphScientistsResearchCost'), research: g('PopulationGraphScientistsResearchProduction'),
        priestsGold: g('PopulationGraphPriestsGoldProduction'), citizensGold: g('PopulationGraphCitizensGoldProduction'),
        woodWorkers: g('PopulationGraphWoodWorkers'), specialWorkers: g('PopulationGraphSpecialWorkers'), scientists: g('PopulationGraphScientists'),
        priests: g('PopulationGraphPriests'), citizens: g('PopulationGraphCitizens'),
        bonus: { base: g('SatisfactionOverviewBaseBoniBaseBonusValue'), research: g('SatisfactionOverviewBaseBoniResearchBonusValue'), capital: g('SatisfactionOverviewBaseBoniCapitalBonusValue'), government: g('SatisfactionOverviewBaseBoniGovernmentBonusValue'), tavern: g('SatisfactionOverviewWineBoniTavernBonusValue'), wine: g('SatisfactionOverviewWineBoniServeBonusValue'), museum: g('SatisfactionOverviewCultureBoniMuseumBonusValue'), treaties: g('SatisfactionOverviewCultureBoniTreatyBonusValue') }
    };
    if (out.scientists === null) out.scientists = htmlNumber(html, /(id|name)="[^"]*cientists[^"]*"/);
    if (out.priests === null) out.priests = htmlNumber(html, /(id|name)="[^"]*riests[^"]*"/);
    if (out.scientists === null && t.js_TownHallPopulationGraphScientists !== undefined) out.scientistsRaw = JSON.stringify(t.js_TownHallPopulationGraphScientists).slice(0, 120);
    if (out.netGold === null && out.housing === null) return null;
    const label = t.js_TownHallHappinessLargeText; out.mood = label ? String(typeof label === 'object' ? label.text : label).trim() : null;
    return out;
}

// The reply of the Town Hall's "Save" has template figures but no view (recorded 2026-12-31): only what it holds, marked partial.
export function partialTownHall(t) {
    const th = parseTownHall(t, null);
    return th ? { ...known(th), bonus: known(th.bonus), partial: true } : null;
}
const known = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null && v !== undefined));

// The same reply carries the per-unit counts as HTML tables (not in the template data). Each tab's first box holds our own
// units: a header row of <div class="army s303"> / <div class="fleet s211"> and a "count" row of cells, "-" meaning none.
// Returns { army: {s303: 4, ...}, fleet: {...} } (a unit type shown with "-" counts as 0), or null when the HTML has no table.
export function parseTroops(html) {
    if (typeof html !== 'string' || !html.includes('militaryList')) return null;
    const cut = html.indexOf('id="tabShips"');
    const parts = { army: cut >= 0 ? html.slice(0, cut) : html, fleet: cut >= 0 ? html.slice(cut) : '' };
    const out = { army: {}, fleet: {} };
    for (const kind of ['army', 'fleet']) {
        const box = parts[kind].split('<div class="contentBox01h"').find(b => b.includes('militaryList'));
        if (!box) continue;
        for (const table of box.split('<table').slice(1)) {
            const heads = [...table.matchAll(new RegExp(`class="${kind} (s\\d+)"`, 'g'))].map(m => m[1]);
            const row = table.match(/<tr class="count">([\s\S]*?)<\/tr>/);
            if (!row || !heads.length) continue;
            const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].slice(1).map(m => m[1].replace(/<[^>]*>/g, '').trim());
            heads.forEach((code, i) => { const n = parseInt((cells[i] || '').replace(/[^\d]/g, ''), 10); out[kind][code] = Number.isFinite(n) ? n : 0; });
        }
    }
    return Object.keys(out.army).length || Object.keys(out.fleet).length ? out : null;
}

const withTroops = (garrison, html) => { if (!garrison) return null; const t = parseTroops(html); return t ? { ...garrison, army: t.army, fleet: t.fleet } : garrison; };

export function createObserver({ bus, now = () => Date.now() }) {
    const state = { view: null, cityId: null, player: null, resources: null, capacity: null, production: null, transporters: null, cities: null, cityInfo: null, buildings: null, island: null };
    const byCity = {};              // own cities only: id -> { resources, capacity, production, buildings, cityInfo, observedAt: {...} }
    let ready = false;
    const observedAt = {};          // domain -> ts of the last successful observation

    const emit = (name, payload) => bus.emit(`ikariam:${name}`, payload, 'ikariam');

    // Commits one domain; returns true when its value changed.
    function commit(domain, value) {
        observedAt[domain] = now();
        if (same(state[domain], value)) return false;
        state[domain] = clone(value);
        return true;
    }

    function pick(tuples) {
        const found = { global: null, background: null, view: null, template: null, html: null, upgrade: null, mineHtml: null };
        for (const t of tuples) {
            if (!Array.isArray(t)) continue;
            const [method, params] = t;
            if (method === 'updateGlobalData' && params && typeof params === 'object') found.global = params;
            else if (method === 'updateBackgroundData' && params && typeof params === 'object') found.background = params;
            else if (method === 'updateTemplateData' && params && typeof params === 'object') found.template = { ...(found.template || {}), ...params };
            else if (method === 'changeView' && Array.isArray(params) && typeof params[0] === 'string') { found.view = params[0]; if (params[0] === 'merchantNavy' && typeof params[1] === 'string') found.navyHtml = params[1]; if (params[0] === 'cityMilitary') found.html = params[1]; if (params[0] === 'townHall' && typeof params[1] === 'string') found.thHtml = params[1]; if (params[0] === 'tavern') found.tavernHtml = typeof params[1] === 'string' ? params[1] : ''; if (params[0] === 'resource' || params[0] === 'tradegood') found.mineHtml = params[1]; if (typeof params[1] === 'string' && /Research \(\d+%\)/.test(params[1])) found.discount = [...params[1].matchAll(/Research \((\d+)%\)/g)].map(x => parseInt(x[1], 10)); if (typeof params[1] === 'string' && params[1].includes('id="buildingUpgrade"')) found.upgrade = { type: params[0], html: params[1] }; }
        }
        return found;
    }

    // advisorsUnread: headerData.advisors was there but in a shape parseAdvisors does not know; the raw value goes to the dev report (once)
    let advisorsReported = false;
    function advisorsUnread(raw) { if (advisorsReported) return; advisorsReported = true; try { emit('advisors.unread', { raw: JSON.stringify(raw).slice(0, 800) }); } catch (e) { /* ignore */ } }

    // observe(reply): reply is the array of [method, params] tuples (a JSON string is accepted too)
    function observe(reply) {
        let tuples = reply;
        if (reply === undefined || reply === null) return;   // the game calls parseResponse without a reply now and then (proven in the dev.222 report): nothing to read, not a failure
        const what = (v) => { try { return { type: typeof v, head: (typeof v === 'string' ? v : JSON.stringify(v) || String(v)).slice(0, 120) }; } catch { return { type: typeof v }; } };   // for the dev report: what the "reply" was
        if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { emit('parse.failed', { domain: 'reply', ...what(reply) }); return; } }
        if (!Array.isArray(tuples)) { emit('parse.failed', { domain: 'reply', ...what(reply) }); return; }
        const found = pick(tuples);
        // updateGlobalData carries both; a bare updateBackgroundData carries only background
        const headerRaw = found.global?.headerData ?? null;
        const backgroundRaw = found.global?.backgroundData ?? found.background ?? null;
        const research = parseResearchAdvisor(found.template);   // the Research Advisor and its area switches carry the research state
        if (research) emit('research.seen', research);
        const advisors = parseAdvisors(headerRaw?.advisors);   // header buttons of the four advisors, alert state
        if (advisors) emit('advisors.seen', advisors);
        else if (headerRaw?.advisors !== undefined) advisorsUnread(headerRaw.advisors);
        if (found.navyHtml) { const fleet = parseFleetView(found.navyHtml); if (fleet) emit('fleet.seen', { ...fleet, source: 'view' }); }   // Trade Fleet view: transports on their way
        if (found.discount && found.discount.length >= 2) emit('finances.seen', { army: found.discount[0], fleet: found.discount[1] });   // Finances Basic Costs: troops then fleets
        applyData({ headerRaw, backgroundRaw, view: found.view, viewRefreshed: found.view !== null, military: withTroops(parseGarrison(found.template), found.html), upgrade: found.upgrade, townHall: found.view === 'townHall' ? parseTownHall(found.template, found.thHtml) : (found.view === null && found.template?.js_TownHallMaxInhabitants !== undefined ? partialTownHall(found.template) : null), tavern: found.view === 'tavern' ? parseTavern(found.tavernHtml, found.template) : (found.view === null && found.template && found.template.citySatisfaction ? parseTavern(null, found.template) : null),   // the reply of Cheers! carries the new smiley as template data (citySatisfaction.class, recorded 2026-12-26)
             academy: (found.view === 'academy' || found.template?.js_AcademySlider) ? parseAcademy(found.template) : null, mine: found.mineHtml ? parseMineView(found.view, found.mineHtml, found.template) : null });
    }

    // observeFleet: the Trade Fleet view HTML read by TNT itself (do.fleet.refresh); same event as a reply of the view
    function observeFleet(html) { const fleet = parseFleetView(html); if (fleet) emit('fleet.seen', { ...fleet, source: 'refresh' }); return !!fleet; }

    // observeMineScreen: a mine dialog that was part of the page load (?view=island&dialog=resource|tradegood, what TNT's own mine
    // click uses) never passes through the responder, so the hook reads it from the page and hands it over here with the island
    // background of the same page.
    function observeMineScreen(kind, html, template, background) {
        const mine = parseMineView(kind, html, template);
        if (!mine || !background || !isIslandBackground(background)) return false;
        applyData({ headerRaw: null, backgroundRaw: background, view: null, viewRefreshed: false, mine, source: 'bootstrap' });
        return true;
    }

    // bootstrap(model): first-load read from ikariam.model, which never passes through the responder
    // backgroundData (optional): the page data of the island view, or of a city page when it names an own city (the header's
    // dropdown list must say ownCity); a foreign city page is ignored here.
    function bootstrap(model, { view = null, background = null } = {}) {
        if (!model || typeof model !== 'object') { emit('parse.failed', { domain: 'bootstrap' }); return; }
        const advisors = parseAdvisors(model.headerData?.advisors);
        if (advisors) emit('advisors.seen', advisors);
        else if (model.headerData?.advisors !== undefined) advisorsUnread(model.headerData.advisors);
        // a foreign city page loaded as a whole page (not part of our own data): only offered to the intelligence module
        try {
            if (background && Array.isArray(background.position) && !isIslandBackground(background) && model.headerData && !bootstrapCityOk(background, model.headerData)) {
                const fv = normalizeBackground(background);
                const known = normalizeHeader(model.headerData).cities;
                if (fv.city.ownerName && fv.buildings.length && Array.isArray(known) && !isOwnId(fv.city.id, known)) emit('foreignCity.seen', { city: fv.city, buildings: fv.buildings });
            }
        } catch { /* ignore */ }
        applyData({ headerRaw: model.headerData ?? null, backgroundRaw: background && (isIslandBackground(background) || bootstrapCityOk(background, model.headerData)) ? background : null, view: typeof view === 'string' && view ? view : null, viewRefreshed: false, source: 'bootstrap' });
    }

    // A city-shaped page background is only trusted at first load when the model's own city list marks that id as ownCity.
    function bootstrapCityOk(bg, headerRaw) {
        if (!bg || !Array.isArray(bg.position) || !headerRaw) return false;
        try { return isOwnId(Number(bg.id), normalizeHeader(headerRaw).cities); } catch { return false; }
    }

    function applyData({ headerRaw, backgroundRaw, view, viewRefreshed, source = 'reply', military = null, upgrade = null, mine = null, townHall = null, tavern = null, academy = null }) {
        const changed = [];
        const failed = [];
        const prev = { view: state.view, cityId: state.cityId };

        let header = null, background = null;
        if (headerRaw) { try { header = normalizeHeader(headerRaw); } catch { failed.push('header'); } }
        let island = null;
        if (backgroundRaw && isIslandBackground(backgroundRaw)) { try { island = normalizeIsland(backgroundRaw); if (mine) island.mine = mine; } catch { failed.push('background'); } }
        else if (backgroundRaw) { try { background = normalizeBackground(backgroundRaw); } catch { failed.push('background'); } }

        // ---- commit everything first ----
        // The first-load read only names the view when no reply has named it yet (a reply always knows better).
        if (source === 'bootstrap' && state.view !== null) view = null;
        const viewChanged = view !== null && view !== state.view;
        if (view !== null) state.view = view;
        const cityId = background?.city.id ?? header?.selectedCityId ?? state.cityId;
        const cityChanged = cityId !== null && cityId !== state.cityId;
        if (cityId !== null) state.cityId = cityId;

        if (header) {
            if (commit('player', header.player)) changed.push('player');
            const resChanged = commit('resources', header.resources);
            const capChanged = commit('capacity', header.capacity);
            if (resChanged || capChanged) changed.push('resources');
            if (commit('production', header.production)) changed.push('production');
            if (commit('transporters', header.transporters)) changed.push('transporters');
            if (header.cities && commit('cities', header.cities)) changed.push('cities');
        }
        if (background) {
            const infoChanged = commit('cityInfo', background.city);
            const bChanged = commit('buildings', background.buildings);
            if (bChanged) changed.push('buildings');
            if (infoChanged) changed.push('cityInfo');
        }

        const islandChanged = island ? commit('island', island) : false;

        // Remember the data per own city, so getters can answer for a city that is not the current one (marked stale).
        // Each part is filed under the id it describes: the header under the city it was sent for (the dropdown selection),
        // the background under the id inside it. A part is kept only for an own city: the header says so itself, and a
        // background must name a city the dropdown list marks as ownCity. A reply without that proof (a foreign city page,
        // or a header-less reply before the list is known) is never filed, so it can not overwrite an own city's record.
        const t = now();
        const slotFor = (id) => (byCity[id] ||= { observedAt: {} });
        const headerId = header ? (header.selectedCityId ?? state.cityId) : null;
        if (header && headerId !== null && header.isOwnCity !== false && (header.cities === null || header.cities === undefined || isOwnId(headerId, header.cities) || header.selectedCityId === null)) {
            const slot = slotFor(headerId);
            for (const d of ['resources', 'capacity', 'production']) { slot[d] = clone(header[d]); slot.observedAt[d] = t; }
        }
        if (background && background.city.id !== null && isOwnId(background.city.id, state.cities)) {
            const slot = slotFor(background.city.id);
            slot.buildings = clone(background.buildings); slot.cityInfo = clone(background.city); slot.observedAt.buildings = slot.observedAt.cityInfo = t;
        } else if (background && background.city.id !== null && background.city.ownerName && Array.isArray(state.cities) && background.buildings.length) {
            // the inside of a foreign town (not filed with ours): offered to the intelligence module
            emit('foreignCity.seen', { city: clone(background.city), buildings: clone(background.buildings) });
        }

        // Garrison totals belong to the selected own city (the header's dropdown names it; a reply without it uses the current city).
        let militaryCityId = null;
        if (military) {
            const mid = header?.selectedCityId ?? state.cityId;
            if (mid !== null && mid !== undefined && isOwnId(mid, state.cities)) {
                const slot = slotFor(mid);
                if (!same(slot.military, military)) { militaryCityId = mid; }
                slot.military = clone(military); slot.observedAt.military = t;
            }
        }

        // Town Hall figures belong to the selected own city, like the garrison.
        let townHallCityId = null, townHallSeen = null;   // changed / read at all
        const hallFigures = townHall;                     // what this reply really held
        if (townHall) {
            const hid = header?.selectedCityId ?? state.cityId;
            if (hid !== null && hid !== undefined && isOwnId(hid, state.cities)) {
                const slot = slotFor(hid);
                if (townHall.partial) townHall = { ...(slot.townHall || {}), ...townHall, bonus: { ...(slot.townHall?.bonus || {}), ...townHall.bonus } };
                // also when nothing changed but the Tavern was read since: its older growth figure must give way again
                if (!same(slot.townHall, townHall) || slot.tavern?.growthAt > slot.observedAt.townHall) townHallCityId = hid;
                slot.townHall = clone(townHall); slot.observedAt.townHall = t; townHallSeen = hid;
            }
        }

        // Tavern growth (population per hour, with decimals) belongs to the selected own city too.
        if (tavern) {
            const vid = header?.selectedCityId ?? state.cityId;
            if (vid !== null && vid !== undefined && isOwnId(vid, state.cities)) {
                const slot = slotFor(vid);
                slot.tavern = { ...(slot.tavern || {}), ...clone(tavern), ...(Number.isFinite(tavern.growth) ? { growthAt: t } : {}), ...(tavern.mood ? { moodAt: t } : {}) }; slot.observedAt.tavern = t;
                emit('tavern.updated', { cityId: vid });
            }
        }

        if (academy) {
            const vid = header?.selectedCityId ?? state.cityId;
            if (vid !== null && vid !== undefined && isOwnId(vid, state.cities)) {
                const slot = slotFor(vid);
                slot.academy = clone(academy); slot.observedAt.academy = t;
                emit('academy.updated', { cityId: vid });
            }
        }

        // The "Needed for level N" box of a building view: one cost per building (slot) of an own city, filed with the reducer
        // levels (Carpenter, ...) the city had, so it can be scaled to another city later (docs/architecture/game-mechanics.md).
        let costCity = null, costPosition = null;
        if (upgrade) {
            const cost = parseUpgradeCost(upgrade.html);
            if (cost && isOwnId(cost.cityId, state.cities)) {
                const slot = slotFor(cost.cityId);
                const { cityId: cid, position, ...rest } = cost;
                const entry = { type: upgrade.type, ...rest, reducers: reducerLevels((slot.buildings || []).map(b => ({ type: b.type, level: b.level }))), seenAt: t };
                slot.upgradeCosts = { ...(slot.upgradeCosts || {}) };
                const strip = (e) => e && { ...e, seenAt: undefined };
                if (!same(strip(slot.upgradeCosts[position]), strip(entry))) { costCity = cid; costPosition = position; }
                slot.upgradeCosts[position] = entry; slot.observedAt.upgradeCosts = t;
            }
        }

        // ---- then emit, in the documented order ----
        failed.forEach(domain => emit('parse.failed', { domain }));
        // ready = a complete first picture: the player/resource header AND the city (id, buildings) have both been seen
        const firstReady = !ready && state.player !== null && state.cityInfo !== null && state.resources !== null && failed.length === 0;
        const initial = source === 'bootstrap';   // first-load read: no changeView reply happened, so UI reactions should not fire
        if (viewChanged) emit('view.changed', { view: state.view, previous: prev.view, ...(initial ? { initial: true } : {}) });
        else if (viewRefreshed) emit('view.refreshed', { view: state.view });
        if (cityChanged) emit('city.changed', { cityId: state.cityId, previous: prev.cityId });
        const id = { cityId: state.cityId };
        if (changed.includes('player')) emit('player.updated', {});
        if (changed.includes('cities')) emit('city.list.changed', {});
        if (changed.includes('resources')) emit('resources.updated', id);
        if (changed.includes('production')) emit('production.updated', id);
        if (changed.includes('buildings')) emit('buildings.updated', id);
        if (changed.includes('transporters')) emit('military.transporters.updated', {});
        if (militaryCityId !== null) emit('military.updated', { cityId: militaryCityId });
        if (townHallSeen !== null) emit('townhall.seen', { cityId: townHallSeen, figures: clone(hallFigures) });
        if (townHallCityId !== null) emit('townhall.updated', { cityId: townHallCityId });
        if (costCity !== null) emit('buildings.costs.updated', { cityId: costCity, position: costPosition });
        const cityParts = changed.filter(c => ['resources', 'production', 'buildings', 'cityInfo'].includes(c));
        if (cityParts.length) emit('city.updated', { ...id, changed: cityParts });
        if (island) emit('island.refreshed', { islandId: island.id, ...(islandChanged ? { changed: true } : {}) });
        if (header || background) emit('city.refreshed', { ...id, parts: [header && 'header', background && 'background'].filter(Boolean), ...(initial ? { initial: true } : {}) });
        if (firstReady) { ready = true; emit('ready', {}); }
    }

    return {
        observe, bootstrap, observeMineScreen, observeFleet,
        isReady: () => ready,
        cityData: (id) => (byCity[id] ? deepFreeze(clone(byCity[id])) : null),
        ownCityIds: () => Object.keys(byCity).map(Number),
        cityId: () => state.cityId,
        // Read-only copy of everything observed so far. The getter layer (step 4) is built on this.
        snapshot: () => deepFreeze({ ...clone(state), observedAt: { ...observedAt } })
    };
}
