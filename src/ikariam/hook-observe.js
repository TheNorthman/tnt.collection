// hook-observe.js: the one choke point (restructure step 3, observation only).
// Wraps parseResponse on ajax.Responder and, when it exists, on ikariam.controller.ajaxResponder (the game copies the
// Responder on the first reply, so both must be covered). The game's own code always runs first; ours runs after it
// inside try/catch and can never change what the game does. Nothing consumes the events yet except the debug log.
import { createTroopStore } from './troopStore.js';
import { parsePremiumCitizens, parsePremiumWine } from './premiumView.js';
import { parseCityDetails } from './cityDetails.js';
import { parseHighscore } from './highscoreView.js';
import { parseBattleReply } from './battleView.js';
import { parseSpyReply } from './spyView.js';
import { parseMuseumMoods } from './museumView.js';
import { parseTroopMovements } from './troopView.js';
import { parseAbroad } from './abroadView.js';
import { tnt } from '../core/tnt.js';
import { createObserver } from './observer.js';
import { probeReply, scanKeys } from './movementProbe.js';
import { parseSendReply } from './transport.js';
import { createFacts } from './facts.js';
import { createTownFacts } from './townFacts.js';
import { createCityStore } from './cityStore.js';
import { createTavernWatch } from './tavernWatch.js';
import { createAcademyWatch } from './academyWatch.js';
import { createTownHallWatch } from './townHallWatch.js';
import { createMuseumWatch } from './museumWatch.js';
import { createTrainingWatch } from './trainingWatch.js';
import { createShrineWatch } from './shrineWatch.js';
import { createTownNewsWatch } from './townNewsWatch.js';
import { createWorkshopWatch } from './workshopWatch.js';
import { createViewFactsWatch } from './viewFactsWatch.js';
import { toMovements } from '../shared/incoming.js';
import { createIslandStore } from './islandStore.js';
import { createQueueWatch } from './queueWatch.js';

// The game's own transport dialog: a click while its form is on screen arms the detector for 20 s; the next reply that says
// "order carried out" in that time is a send, and the Trade Fleet is read at once (do.fleet.afterSend). A false alarm only costs one read.
const SEND_ARM_MS = 20000;
let sendArmedAt = 0;
export const transportFormOpen = (doc) => !!(doc && doc.querySelector('input[name="cargo_resource"], input[name="transporters"], #transportForm'));
export function armSendDetector(doc, now = Date.now()) { if (transportFormOpen(doc)) sendArmedAt = now; return sendArmedAt; }
const ORDER_VIEWS = /^(deployment|deploymentFleet|defendCity|defendPort)$/i;
export function takeSendReply(reply, now = Date.now()) {
    if (!sendArmedAt || now - sendArmedAt > SEND_ARM_MS) return false;
    let r = reply; if (typeof r === 'string') { try { r = JSON.parse(r); } catch (e) { return false; } }
    if (!parseSendReply(r).ok) return false;
    sendArmedAt = 0;
    return true;
}

// What a mission form holds: its tag, every field, the slider scripts and the view's script data (dev report only; the token is masked)
export function missionForm(html, script) {
    const flat = (t) => String(t).replace(/\s+/g, ' ').replace(/(name="actionRequest"[^>]*value=")[0-9a-f]+/gi, '$1***').replace(/("?actionRequest"?\s*[:=]\s*["'])[0-9a-f]{8,}/gi, '$1***');
    const all = (re, n) => (flat(html).match(re) || []).slice(0, n);
    return {
        forms: all(/<form\b[^>]*>/g, 4),
        fields: all(/<(?:input|select|option|button)\b[^>]*>/g, 80),
        sliders: all(/create_?[Ss]lider\(\{[^}]*\}/g, 30).map(s => s.slice(0, 300)),
        script: flat(JSON.stringify(script ?? null)).slice(0, 3000)
    };
}

export function wrapParseResponse(target, onReply, seen = new WeakSet()) {
    if (!target || typeof target.parseResponse !== 'function' || target.parseResponse.__tntObserved) return false;
    const original = target.parseResponse;
    const wrapped = function (response) {
        const result = original.apply(this, arguments);
        try {
            // A copied responder may carry our wrapper twice; observe each reply object only once.
            if (response && typeof response === 'object') { if (seen.has(response)) return result; seen.add(response); }
            tnt.perf.time('game reply hook (onReply)', () => onReply(response));
        } catch (e) { /* observation must never break the game */ }
        return result;
    };
    wrapped.__tntObserved = true;
    target.parseResponse = wrapped;
    return true;
}

const state_view_from_body = () => (typeof document !== 'undefined' && document.body && document.body.id) || null;

tnt.ikariam = tnt.ikariam || {};
tnt.ikariam.observer = createObserver({ bus: tnt.core.bus });

// The data store and what fills it. Subscribed before the modules start, so every later listener of the same event finds the new values.
tnt.ikariam.facts = createFacts({ ns: { get: (...a) => tnt.core.store.ns('facts').get(...a), set: (...a) => tnt.core.store.ns('facts').set(...a) }, emit: (name, payload) => tnt.core.bus.emit(`ikariam:${name}`, payload, 'ikariam') });
tnt.ikariam.townFacts = createTownFacts({ facts: tnt.ikariam.facts, academyLevel: (id) => (tnt.ikariam.observer.cityData(id)?.buildings?.find(b => b.type === 'academy') ?? tnt.data?.storage?.city?.[id]?.buildings?.academy?.[0])?.level ?? null });
// islands seen have their own saved key: they are many and rarely change
const islandFacts = createFacts({ ns: { get: (k, d) => tnt.core.store.ns('islands').get(k, d), set: (k, v) => tnt.core.store.ns('islands').set(k, v) } });
tnt.ikariam.troopStore = createTroopStore({ facts: tnt.ikariam.facts });
tnt.ikariam.islands = createIslandStore({ facts: islandFacts, isOwnCity: (id) => !!tnt.data?.storage?.city?.[id] });

function startFacts() {
    const { facts, townFacts, observer } = tnt.ikariam, bus = tnt.core.bus;
    facts.load();
    townFacts.seed(tnt.data?.storage?.city);
    townFacts.seedCulture(tnt.data?.storage?.museum);
    const cityStore = createCityStore({ facts });
    cityStore.seed(tnt.data?.storage?.city);
    if (tnt.ikariam.troopStore.seed(tnt.data?.storage?.city)) tnt.core.storage.save();
    const own = () => (observer.snapshot().cities || []).filter(c => c.relationship === 'ownCity');
    const isOwn = (id) => own().some(c => String(c.id) === String(id));
    bus.on('ikariam:city.refreshed', (e) => { if (e.payload.parts.includes('header')) for (const id of new Set([e.payload.cityId, observer.snapshot().cityId])) { const c = observer.cityData(id); if (c?.production) townFacts.header(id, c.production.wineSpendings, c.observedAt.production); } });
    bus.on('ikariam:city.refreshed', (e) => { for (const id of new Set([e.payload.cityId, observer.snapshot().cityId])) if (isOwn(id)) cityStore.record(id, observer.cityData(id)); });
    bus.on('ikariam:tavern.updated', (e) => townFacts.tavern(e.payload.cityId, observer.cityData(e.payload.cityId)?.tavern));
    bus.on('ikariam:buildings.costs.updated', (e) => { const c = observer.cityData(e.payload.cityId), entry = c?.upgradeCosts?.[e.payload.position]; if (isOwn(e.payload.cityId)) townFacts.upgradeCost(e.payload.cityId, e.payload.position, entry, entry?.seenAt); });
    bus.on('ikariam:townhall.seen', (e) => { const c = observer.cityData(e.payload.cityId); townFacts.townHall(e.payload.cityId, e.payload.figures ?? c?.townHall, c?.observedAt.townHall); });
    bus.on('ikariam:academy.updated', (e) => { const c = observer.cityData(e.payload.cityId); townFacts.scientists(e.payload.cityId, { count: c?.academy?.scientists, max: c?.academy?.maxScientists }, { source: 'academy', at: c?.observedAt.academy }); });
    bus.on('ikariam:premium.citizens', (e) => townFacts.premiumCitizens(e.payload.towns, isOwn, Date.now()));
    bus.on('ikariam:premium.wine', (e) => townFacts.premiumWine(e.payload.towns, isOwn, Date.now()));
    bus.on('ikariam:moods.seen', (e) => townFacts.moods(e.payload.towns, (name) => own().find(c => c.name === name)?.id, Date.now(), e.payload.total));
    tnt.debug?.probe?.('data store: all values per town', () => Object.fromEntries(Object.entries(facts.dump()).map(([id, fields]) => [id, Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, k.startsWith('city.') ? `${f.source} ${new Date(f.at).toTimeString().slice(0, 8)}` : f]))])));
    if (typeof document === 'undefined' || !document.getElementById) return null;
    // dev report: what the window readers saw, newest last
    const tracer = (name) => {
        const steps = [];
        tnt.debug?.probe?.(`${name}: what TNT saw (last 30 steps)`, () => steps);
        return (what, d) => { if (!tnt.debug?.probe) return; steps.push(`${new Date().toTimeString().slice(0, 8)} ${what} ${JSON.stringify(d)}`); if (steps.length > 30) steps.shift(); };
    };
    const currentCity = () => { const s = observer.snapshot(); return s.cityId !== null && isOwn(s.cityId) ? s.cityId : null; };
    const watch = createTavernWatch({
        trace: tracer('tavern'), currentCity,
        doc: document, store: townFacts.wine, known: (id) => facts.get(id, 'wine.perHour')?.value ?? 0
    });
    watch.start();
    const academy = createAcademyWatch({
        trace: tracer('academy'), currentCity, doc: document, store: townFacts.scientists, known: (id) => facts.get(id, 'scientists.count')?.value ?? 0,
        slider: () => { try { return ikariam.controller.sliders.slider_academy || null; } catch { return null; } }
    });
    academy.start();
    const hall = createTownHallWatch({ trace: tracer('town hall'), currentCity, doc: document, store: townFacts.workers });
    hall.start();
    const museum = createMuseumWatch({ trace: tracer('museum'), doc: document, isOwn, seen: (towns) => bus.emit('ikariam:moods.seen', { towns }, 'ikariam') });
    museum.start();
    townFacts.seedShrine(tnt.data?.storage?.shrine);
    createShrineWatch({ doc: document, stored: () => facts.get('player', 'shrine.worship')?.value ?? null, store: townFacts.shrine, trace: tracer('shrine') }).start();
    createTownNewsWatch({ doc: document, store: townFacts.news, trace: tracer('town news'), seen: (at) => bus.emit('ikariam:news.seen', { at }, 'ikariam') }).start();
    townFacts.seedWorkshop(tnt.data?.storage?.workshop);
    createWorkshopWatch({ doc: document, store: townFacts.workshop, trace: tracer('workshop'), seen: () => bus.emit('ikariam:workshop.seen', {}, 'ikariam') }).start();
    let viewsReply = () => {};
    const views = createViewFactsWatch({
        doc: document, currentCity, trace: tracer('building views, finances, unit help'),
        store: { building: townFacts.building, priests: (id, n, opts) => townFacts.workers(id, { priests: n }, opts), upkeep: townFacts.upkeep, research: townFacts.researchFlags },
        seen: (what, data) => bus.emit(`ikariam:${what === 'building' ? 'viewFigures' : what === 'research' ? 'researchFlags' : 'upkeep'}.seen`, data, 'ikariam')
    });
    bus.on('ikariam:view.changed', (e) => views.open(e.payload.view));
    bus.on('ikariam:research.seen', (e) => townFacts.research(e.payload, { source: 'advisor', at: Date.now() }));
    bus.on('ikariam:finances.seen', (e) => townFacts.upkeep(e.payload, { source: 'finances', at: Date.now() }));
    views.start();
    viewsReply = views.reply;
    bus.on('ikariam:city.refreshed', (e) => { if (e.payload.parts.includes('header')) { const sn = observer.snapshot(); townFacts.headerPlayer(sn.player, sn.transporters, Date.now()); } });
    bus.on('ikariam:fleet.seen', (e) => townFacts.fleets(toMovements(e.payload).fleets, Date.now()));
    bus.on('ikariam:troops.seen', (e) => townFacts.troops(e.payload.events, Date.now()));
    bus.on('ikariam:foreignCity.seen', (e) => townFacts.foreignTown(e.payload, Date.now()));
    bus.on('ikariam:abroad.seen', (e) => townFacts.abroad(e.payload, Date.now()));
    islandFacts.load();
    const keepIsland = () => tnt.ikariam.islands.record(observer.snapshot().island, Date.now());
    bus.on('ikariam:island.refreshed', keepIsland);
    if (observer.snapshot().island) keepIsland();
    // dev report: does the store agree with the town records the tables still show? (to be sure before the tables read the store)
    tnt.debug?.probe?.('api vs records: resources, storage, production', () => {
        const out = [];
        for (const [id, c] of Object.entries(tnt.data.storage.city || {})) {
            const r = tnt.ikariam.get.city.resources(id), p = tnt.ikariam.get.city.production(id);
            const pairs = [...['wood', 'wine', 'marble', 'crystal', 'sulfur', 'population', 'citizens'].map(k => [k, c[k], r?.[k]]),
                ...Object.entries(c.capacity || {}).map(([k, v]) => [`capacity.${k}`, v, r?.max?.[k]]),
                ['production.wood', c.resourceProduction, p?.wood], ['production.tradegood', c.tradegoodProduction, p?.tradegood]];
            const diff = pairs.filter(([, a, b]) => Number.isFinite(Number(a)) && Math.abs(Number(a) - Number(b ?? NaN)) !== 0).map(([k, a, b]) => [k, a, b ?? null]);
            if (diff.length) out.push({ town: c.name, onScreen: String(id) === String(observer.snapshot().cityId), recordAgeSec: Math.round((Date.now() - c.lastUpdate) / 1000), storeAgeSec: r ? Math.round((Date.now() - r.observedAt) / 1000) : null, recordThenStore: diff });
        }
        return { towns: Object.keys(tnt.data.storage.city || {}).length, differ: out };
    });
    townFacts.seedTraining(tnt.data?.storage?.training);
    createTrainingWatch({
        doc: document, currentCity, store: townFacts, trace: tracer('barracks and shipyard'),
        seen: (cityId, kind, at) => bus.emit('ikariam:training.seen', { cityId, kind, at }, 'ikariam')
    }).start();
    const queue = createQueueWatch({
        doc: document, isOwn, stored: (id) => facts.get(id, 'build.queue'), store: townFacts.queue,
        town: () => { const id = observer.snapshot().cityId, c = id !== null && isOwn(id) ? observer.cityData(id) : null; return c ? { cityId: id, buildings: c.buildings, buildingsAt: c.observedAt.buildings ?? 0, costs: c.upgradeCosts } : null; }
    });
    queue.start();
    bus.on('ikariam:city.refreshed', () => queue.seen());
    // dev report: does the game send the queue itself with every town? (fields named in the game's code, content never recorded)
    tnt.debug?.probe?.('building queue: fields in the town data', () => {
        const d = typeof ikariam !== 'undefined' ? ikariam.backgroundView?.screen?.data : null;
        if (!d || !Array.isArray(d.position)) return 'open the town view first';
        const top = Object.fromEntries(Object.entries(d).filter(([k]) => /construction|upgrade|queue/i.test(k)));
        return { cityId: d.id, top, slots: d.position.map((p, i) => ({ i, building: p?.building, level: p?.level, inConstructionList: p?.inConstructionList, isBusy: p?.isBusy, completed: p?.completed })).filter(p => p.inConstructionList || p.completed || p.isBusy) };
    });
    return { reply: (r) => { for (const f of [watch.reply, academy.reply, hall.reply, museum.reply, viewsReply, queue.seen]) try { f(r); } catch { /* the others still read */ } } };
}

// A mine dialog opened by the page load itself (?dialog=resource|tradegood): rebuild the pieces a reply would have carried
// from the page (the template keys are element ids, the players table is in the page). Returns true once handed over.
export function readMineDialog(doc, search, observer, background) {
    const kind = (/[?&]dialog=(resource|tradegood)\b/.exec(search || '') || [])[1];
    if (!kind || !doc) return false;
    if (!doc.querySelector('.building_level') || !doc.querySelector('table.breakdown_table')) return false;
    // the sidebar box (level, required/available) and the main window (bonus table) are separate boxes: take the whole page
    const html = doc.body ? doc.body.innerHTML : [...doc.querySelectorAll('.resUpgrade, .building_level, table.breakdown_table, form')].map(e => e.outerHTML).join('\n');
    const txt = (id) => doc.getElementById(id)?.textContent?.trim() ?? null;
    const template = { cityIdFromUrl: (/[?&]cityId=(\d+)/.exec(search || '') || [])[1] ?? null, valueWorkers: (() => { const num = (v) => { const n = Number(String(v ?? '').replace(/[^\d.]/g, '')); return String(v ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };
            // the worker count the dialog shows: its own label, else the slider's actual value, else the number box (the donation table rounds down)
            let sl = null; try { sl = Object.entries(ikariam.controller.sliders || {}).find(([k]) => /^slider_/.test(k))?.[1] ?? null; } catch { /* no slider yet */ }
            return num(txt('valueWorkers')) ?? num(sl?.actualValue) ?? num(doc.getElementById('inputWorkers')?.value) ?? num(doc.querySelector('.sliderinput')?.parentElement?.querySelector('input[type=text]')?.value); })(), valueCitizens: txt('valueCitizens'), valueWorkCosts: txt('valueWorkCosts'),
        js_resource_tooltip_basic_production: { text: txt('js_resource_tooltip_basic_production') }, js_resource_tooltip_total_production: { text: txt('js_resource_tooltip_total_production') },
        // the slider object of the mine: maxValue = the most workers this mine takes at its level (ikariam.controller.sliders['slider_<mineId>'])
        js_ResourceSlider: { slider: { max_value: (() => { try { const sl = Object.entries(ikariam.controller.sliders || {}).find(([k]) => /^slider_/.test(k)); return sl ? sl[1].maxValue : null; } catch { return null; } })() } },
        donationTableContainer: doc.querySelector('tr.avatar')?.closest('table')?.outerHTML || '' };
    return observer.observeMineScreen(kind, html, template, background);
}

tnt.ikariam.install = function () {
    const log = (m, l = 2) => tnt.core.debug?.log?.(m, l);
    try {
        tnt.core.bus.on('ikariam:*', (e) => tnt.debug?.trail?.(`${e.name} #${e.seq}${/^ikariam:(parse\.failed|command\.(failed|rejected))$/.test(e.name) ? ' ' + JSON.stringify(e.payload || {}) : ''}`));   // dev builds only: names of the last events for the report
        let watches = null;
        try { watches = startFacts(); } catch (e) { log(`[TNT] Data store could not start: ${e && e.message}`, 1); }   // reading the game goes on without it
        const seen = new WeakSet();
        // a cancelled or recalled move changes the General's list: read it again
        const rereadMoves = () => [800, 5000].forEach(t => setTimeout(() => { Promise.resolve(tnt.ikariam.do?.troops?.refresh?.()).catch(() => {}); }, t));
        const movesUnderWay = () => (tnt.data?.storage?.troopMoves?.events || []).some(e => e.own && e.arriveAt > Date.now());
        const onReply = (r) => {
            tnt.ikariam.observer.observe(r);
            try { watches?.reply(typeof r === 'string' ? JSON.parse(r) : r); } catch { /* never break the game */ }
            try {   // a town selected on the island view: the Info box figures of its owner
                const arr = typeof r === 'string' ? JSON.parse(r) : r;
                const det = parseCityDetails(arr);
                if (det) tnt.core.bus.emit('ikariam:player.details.seen', det, 'ikariam');
                const hs = parseHighscore(arr);
                if (hs) tnt.core.bus.emit('ikariam:highscore.seen', hs, 'ikariam');
                const bt = parseBattleReply(arr);   // Military window: combat reports list, one report, "reported missing"
                if (bt) tnt.core.bus.emit('ikariam:battle.seen', bt, 'ikariam');
                const tm = parseTroopMovements(arr);   // General's Troop movements list: soldiers and ships on their way
                if (tm) tnt.core.bus.emit('ikariam:troops.seen', tm, 'ikariam');
                const ab = parseAbroad(arr);   // "Occupied Town" window: our units standing there
                if (ab) tnt.core.bus.emit('ikariam:abroad.seen', ab, 'ikariam');
                // any accepted order while own moves are under way (the game's cancel buttons answer like this)
                if (!tm && movesUnderWay() && arr.some(t => Array.isArray(t) && t[0] === 'provideFeedback' && Array.isArray(t[1]) && t[1].some(f => f?.type === 10))) rereadMoves();
                // an order of the Deploy / Defend dialogs was accepted: read the list at once (the reply itself holds no unit numbers)
                const views = arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1])).map(t => String(t[1][0]));
                if (views.some(v => ORDER_VIEWS.test(v))) onReply.orderOpen = Date.now();
                else if (views.some(v => v !== 'cityDetails')) onReply.orderOpen = 0;
                if (onReply.orderOpen && Date.now() - onReply.orderOpen < 20 * 60 * 1000 && arr.some(t => Array.isArray(t) && t[0] === 'provideFeedback' && /TXT_ACTION_SUCCESSFUL/.test(JSON.stringify(t[1])))) { onReply.orderOpen = 0; tnt.ikariam.do?.troops?.afterOrder?.(); }
                // dev report: what a Tavern reply holds (also the reply of Cheers!): the template figures and the markup around the smiley
                if (tnt.debug?.report) {
                    const tv = arr.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === 'tavern');
                    if (tv) {
                        const tpl = {}; arr.filter(t => Array.isArray(t) && t[0] === 'updateTemplateData' && t[1] && typeof t[1] === 'object').forEach(t => Object.assign(tpl, t[1]));
                        const html = typeof tv[1][1] === 'string' ? tv[1][1].replace(/\s+/g, ' ') : '', at = html.search(/Satisfied|smil|citySatisfaction|happy|ecstatic|neutral/i);
                        const keep = Object.fromEntries(Object.entries(tpl).filter(([k]) => /rowth|atisfaction|avern|mood|smil/i.test(k)).map(([k, v]) => [k, JSON.stringify(v).slice(0, 300)]));
                        tnt.debug.report('tavern: last view reply', { at: new Date().toTimeString().slice(0, 8), templateFigures: keep, htmlLength: html.length, markupAroundSmiley: at >= 0 ? html.slice(Math.max(0, at - 400), at + 900) : 'no smiley/satisfaction word found in the view html', feedback: JSON.stringify(arr.filter(t => Array.isArray(t) && t[0] === 'provideFeedback').map(t => t[1])).slice(0, 200) });
                        // for ordering wine from TNT (not recorded yet): the wine levels, the form and the figures behind the slider
                        const mask = (t) => String(t).replace(/(actionRequest[^>]{0,40}?(?:value=|":)\s*"?)[0-9a-f]{8,}/gi, '$1***');
                        tnt.debug.report('tavern: wine form', { wineOptions: mask((/<select[^>]*id="wineAmount"[\s\S]*?<\/select>/.exec(html) || [''])[0].slice(0, 2500)), inputs: (html.match(/<(?:input|form)\b[^>]*>/g) || []).slice(0, 14).map(mask), scriptData: mask(JSON.stringify(tv[1][2] ?? null).slice(0, 2500)), template: Object.fromEntries(Object.entries(tpl).map(([k, v]) => [k, mask(JSON.stringify(v)).slice(0, 500)]).slice(0, 30)) });
                    }
                }
                // dev report: the premium advisor overviews (Constructor's overview with its Resources / Citizens / Building tabs): the markup is not recorded yet
                if (tnt.debug?.report && Array.isArray(arr)) arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /premium/i.test(String(t[1][0]))).forEach(m => tnt.debug.report(`premium view: ${m[1][0]}`, { at: new Date().toTimeString().slice(0, 8), htmlLength: String(m[1][1]).length, html: String(m[1][1]).replace(/\s+/g, ' ').slice(0, 6000) }));
                // dev report: the forms of the missions against other towns (Pillage, Occupy, Blockade, Defend, Deploy): markup not recorded yet
                if (tnt.debug?.report && Array.isArray(arr)) arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /transportOperations/.test(String(t[1][1]))).forEach(m => tnt.debug.report(`missions: form (${m[1][0]})`, missionForm(String(m[1][1]), m[1][2])));
                // Premium Constructor's overview: every own town in one reply (Citizens tab: satisfaction, citizens, workers; Resources tab with Wine: wine served per hour)
                if (Array.isArray(arr)) arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /^premiumTradeAdvisor/.test(String(t[1][0]))).forEach(m => {
                    const html = String(m[1][1] || ''), cz = parsePremiumCitizens(html), pw = parsePremiumWine(html);
                    if (cz) tnt.core.bus.emit('ikariam:premium.citizens', { towns: cz }, 'ikariam');
                    if (pw) tnt.core.bus.emit('ikariam:premium.wine', pw, 'ikariam');
                });
                // Museum > Distribute cultural goods: the mood word of every own town
                const mm = parseMuseumMoods(arr, Object.values(tnt.data?.storage?.city || {}).map(c => c && c.name));
                if (mm) tnt.core.bus.emit('ikariam:moods.seen', mm, 'ikariam');
                // dev report: the markup of the distribution view is not recorded yet
                if (tnt.debug?.report && Array.isArray(arr)) arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /culturalPossessions_assign/.test(String(t[1][0]))).forEach(m => { const html = String(m[1][1]).replace(/\s+/g, ' '), at = html.indexOf('goodscity'); tnt.debug.report('museum: distribution view', { read: mm, markup: html.slice(Math.max(0, at - 700), at + 1500), script: JSON.stringify(m[1][2] ?? null).slice(0, 1500) }); });
                const sp = parseSpyReply(arr);   // Hideout and spy mission window: where the spies are
                if (sp) tnt.core.bus.emit('ikariam:spies.seen', sp, 'ikariam');
                if (tnt.debug?.report && Array.isArray(arr)) { const m = arr.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /military|combat|battle/i.test(String(t[1][0]))); if (m) { tnt.debug.report(`battles: reply html (${m[1][0]})`, String(m[1][1]).replace(/\s+/g, ' ').slice(0, 15000)); const rs = /<div class="result"[\s\S]*?<div class="footer"/.exec(String(m[1][1])); if (rs) tnt.debug.report('battles: result block (winners, loot)', rs[0].replace(/\s+/g, ' ')); } }
                if (tnt.debug?.report && Array.isArray(arr)) { arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /deploy|defend|station|movements|cityMilitary|relatedCities|militaryAdvisor/i.test(String(t[1][0]))).forEach(m => tnt.debug.report(`troops: reply html (${m[1][0]})`, String(m[1][1]).replace(/\s+/g, ' ').slice(0, 9000))); }
                if (tnt.debug?.report && Array.isArray(arr)) { arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][2] && typeof t[1][2] === 'object' && /militaryAdvisor|deploy|cityMilitary/i.test(String(t[1][0]))).forEach(m => tnt.debug.report(`troops: view script data (${m[1][0]})`, JSON.stringify(m[1][2]).slice(0, 9000))); }
                // dev report: a window with our units in a foreign town ("Occupied Town": Own Units / Garrison Units): view name and markup not recorded yet
                if (tnt.debug?.report && Array.isArray(arr)) arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && (/occup|relatedCities|foreign|plunder|blockade/i.test(String(t[1][0])) || /Own Units|Garrison Units/.test(String(t[1][1])))).forEach(m => tnt.debug.report(`abroad: view reply (${m[1][0]})`, { html: String(m[1][1]).replace(/\s+/g, ' ').slice(0, 14000), script: JSON.stringify(m[1][2] ?? null).slice(0, 3000) }));
                if (tnt.debug?.report && Array.isArray(arr)) { arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /spy|spies|safehouse|espionage|hideout/i.test(String(t[1][0]))).forEach(m => tnt.debug.report(`spies: reply html (${m[1][0]})`, String(m[1][1]).replace(/\s+/g, ' ').slice(0, 15000))); }
                if (tnt.debug?.report && Array.isArray(arr)) { const h = arr.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /highscore/i.test(String(t[1][0]))); if (h) tnt.debug.report('highscore: reply html', String(h[1][1]).replace(/\s+/g, ' ').slice(0, 15000)); }
            } catch { /* never break the game */ }
            if (tnt.debug?.probe) {   // dev builds only: the shape of the last replies (what a click on a town in the island view loads)
                try {
                    const arr = typeof r === 'string' ? JSON.parse(r) : r;
                    (onReply.ring ||= []).push((Array.isArray(arr) ? arr : []).map(t => Array.isArray(t) ? [t[0], Array.isArray(t[1]) ? t[1].map(x => (typeof x === 'string' ? x.replace(/\s+/g, ' ').slice(0, 400) : x && typeof x === 'object' ? Object.keys(x).slice(0, 25) : x)) : (t[1] && typeof t[1] === 'object' ? Object.keys(t[1]).slice(0, 25) : t[1])] : t));
                    if (onReply.ring.length > 8) onReply.ring.shift();
                    // every reply with something beyond the routine updates (feedback messages, other methods, views): what the game answered to an order
                    const ROUTINE = new Set(['updateGlobalData', 'updateTemplateData', 'popupData', 'removeIngameCounterData', 'ingameCounterData', 'updateBacklink']);
                    const names = (Array.isArray(arr) ? arr : []).filter(Array.isArray).map(t => t[0]);
                    if (names.some(n => !ROUTINE.has(n))) {
                        (onReply.notes ||= []).push({ at: new Date().toTimeString().slice(0, 8), methods: names, views: arr.filter(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1])).map(t => t[1][0]), other: arr.filter(t => Array.isArray(t) && !ROUTINE.has(t[0]) && t[0] !== 'changeView' && t[0] !== 'changeHTML').map(t => `${t[0]} ${JSON.stringify(t[1]).slice(0, 600)}`) });
                        if (onReply.notes.length > 14) onReply.notes.shift();
                    }
                } catch { /* diagnostics only */ }
            }
            try { if (takeSendReply(r)) tnt.ikariam.do?.fleet?.afterSend?.(); } catch (e) { /* never break the game */ }
            if (tnt.debug?.report) {   // dev builds only: remember the Trade Fleet view and any movement-looking keys, for the report
                try { const p = probeReply(typeof r === 'string' ? JSON.parse(r) : r); if (p.navyHtml) tnt.debug.report('movements: Trade Fleet view html', p.navyHtml); if (p.keys.length) tnt.debug.report('movements: keys in last replies', p.keys.slice(0, 25)); } catch { /* diagnostics only */ }
            }
        };
        try { document.addEventListener('click', (e) => { const el = e.target?.closest?.('[href*="function=abort"], [onclick*="function=abort"]'); if (el) rereadMoves(); }, true); } catch (e) { /* no document */ }
        try { document.addEventListener('click', () => armSendDetector(document), true); } catch (e) { /* no document */ }
        // dev report: what the island view really knows about other players (all keys of two foreign town entries, the Info box of the selected town, a mine table row)
        tnt.debug?.probe?.('island: raw town entries of other players', () => {
            const cities = (typeof ikariam !== 'undefined' && ikariam.backgroundView?.screen?.data?.cities) || [];
            const mine = new Set(Object.keys(tnt.data?.storage?.city || {}).map(Number));
            const foreign = cities.filter(c => c && Number(c.id) > 0 && !mine.has(Number(c.id)));
            return { ownIdsKnown: mine.size, total: cities.length, sample: foreign.slice(0, 2), allKeys: [...new Set(cities.flatMap(c => (c ? Object.keys(c) : [])))] };
        });
        tnt.debug?.probe?.('spies: main view on screen (html, when a spy or hideout view is open)', () => (typeof document !== 'undefined' && /spy|safehouse|espionage|hideout/i.test(`${document.body && document.body.id} ${location.search}`) ? (document.querySelector('#mainview')?.innerHTML || '').replace(/\s+/g, ' ').slice(0, 15000) : 'not open: open the Hideout (spy list) and a spy mission window, then copy the report'));
        tnt.debug?.probe?.('abroad: moves tried', () => tnt.data.storage.moveLog || 'none');
        tnt.debug?.probe?.('abroad: window on screen (open an Occupied Town window, then copy the report)', () => { const mv = typeof document !== 'undefined' && document.querySelector('#mainview'); if (!mv || !/Own Units|Garrison Units|Occupied (Town|Cities|Ports)/.test(mv.textContent || '')) return 'not open'; const box = mv.closest('.mainContentScroll, .mainContent, .contentBox01h') || mv; return { containerId: mv.parentElement?.closest('[id]')?.id || null, html: box.innerHTML.replace(/\s+/g, ' ').slice(0, 14000) }; });
        tnt.debug?.probe?.('world map: islands on screen (open Show World, then copy the report)', () => {
            const map = typeof document !== 'undefined' && (document.querySelector('#worldmap_iso') || document.querySelector('#worldmap'));
            if (!map || !document.querySelector('div[id^="tile_"]')) return 'not open';
            const cut = (el) => el.outerHTML.replace(/\s+/g, ' ').slice(0, 900);
            const tiles = [...document.querySelectorAll('div[id^="tile_"]')], islands = tiles.filter(el => !el.classList.contains('oceanTile'));
            const marked = islands.filter(el => [...el.querySelectorAll('[id^="marking_"], [id^="owner_"]')].some(x => x.className.trim() || x.innerHTML));
            let screen = null; try { const sc = ikariam.getScreen(); screen = { keys: Object.keys(sc).slice(0, 60), data: sc.data && Object.keys(sc.data).slice(0, 30), sample: sc.data ? JSON.stringify(sc.data).slice(0, 1500) : null }; } catch (e) { screen = String(e && e.message); }
            const chain = []; for (let el = tiles[0].parentElement; el && chain.length < 5; el = el.parentElement) chain.push(`${el.tagName} #${el.id} .${el.className} style=${el.getAttribute('style')}`);
            return { tiles: tiles.length, islandTiles: islands.length, marked: marked.slice(0, 6).map(cut), unmarked: islands.filter(el => !marked.includes(el)).slice(0, 3).map(cut), parents: chain, screen };
        });
        tnt.debug?.probe?.('replies: everything beyond routine updates (last 14: feedback, other methods, views)', () => onReply.notes || []);
        tnt.debug?.probe?.('replies: last 8 (what a click loads)', () => onReply.ring || []);
        tnt.debug?.probe?.('island: Info box of the selected town (html)', () => (typeof document !== 'undefined' ? (document.querySelector('#infocontainer')?.innerHTML || 'not on screen: click a foreign town on the island view first').slice(0, 6000) : null));
        tnt.debug?.probe?.('mine: players table header (html)', () => (typeof document !== 'undefined' ? [...document.querySelectorAll('tr.avatar')].slice(0, 1).map(r => (r.closest('table').querySelector('tr') || {}).outerHTML) : null));
        tnt.debug?.probe?.('mine: players table row (html)', () => (typeof document !== 'undefined' ? [...document.querySelectorAll('tr.avatar')].filter(r => !/\bown\b/.test(r.className)).slice(0, 2).map(r => r.outerHTML.slice(0, 3000)) : null));
        tnt.debug?.probe?.('mine: workers and slider (stored mines + live sliders)', () => {
            const isl = tnt.data?.storage?.island || {}, out = [];
            Object.keys(isl).forEach(k => ['wood', 'tradegood'].forEach(w => {
                const m = isl[k]?.mines?.[w];
                if (m) out.push({ island: k, kind: w, level: m.level, maxWorkers: m.maxWorkers, workers: m.workers, citizens: m.citizens, towns: m.towns, players: (m.players || []).map(p => [p.name, p.town, p.workers]), tooltipMax: tnt.tooltip?.mineMax?.(m) });
            }));
            const sl = typeof ikariam !== 'undefined' ? ikariam.controller?.sliders : null;
            const live = {};
            if (sl) Object.keys(sl).forEach(n => { const o = sl[n] || {}; live[n] = { min: o.minValue, max: o.maxValue, value: o.actualValue ?? o.value, keys: Object.keys(o).slice(0, 30) }; });
            return { stored: out.slice(0, 6), liveSliders: live };
        });
        // dev builds only: the game's own requests (what a click sends) with the start of the reply; tokens are masked
        if (tnt.debug?.probe && typeof XMLHttpRequest !== 'undefined' && !XMLHttpRequest.prototype.__tntSpy) {
            const ring = (tnt.ikariam._requestRing = []), missions = (tnt.ikariam._missionRing = []), mask = (t) => String(t == null ? '' : t).replace(/(actionRequest=)[0-9a-f]+/gi, '$1***').replace(/("actionRequest":")[0-9a-f]+/gi, '$1***');
            const open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send;
            XMLHttpRequest.prototype.open = function (m, u) { try { this.__tnt = { m, u: mask(u) }; } catch (e) { /* ignore */ } return open.apply(this, arguments); };
            XMLHttpRequest.prototype.send = function (body) {
                try {
                    const rec = this.__tnt;
                    if (rec) {
                        rec.at = new Date().toTimeString().slice(0, 8); rec.body = typeof body === 'string' ? mask(body).slice(0, 1500) : (body ? '[' + Object.prototype.toString.call(body) + ']' : null);
                        ring.push(rec); if (ring.length > 12) ring.shift();
                        // orders and mission windows are kept apart, so background reads cannot push them out
                        if (/transportOperations|view=(plunder|occupy|blockade|defendCity|defendPort|deployment)/i.test(`${rec.u} ${rec.body}`)) {
                            if (typeof body === 'string') rec.body = mask(body).slice(0, 3000);
                            missions.push(rec); if (missions.length > 8) missions.shift();
                        }
                        this.addEventListener('load', () => { try { rec.status = this.status; rec.reply = mask(String(this.responseText || '').replace(/\s+/g, ' ')).slice(0, 700); } catch (e) { /* ignore */ } });
                    }
                } catch (e) { /* never break the game */ }
                return send.apply(this, arguments);
            };
            XMLHttpRequest.prototype.__tntSpy = true;
        }
        tnt.debug?.probe?.('requests: the game\'s own XHR calls (last 12: url, form body, start of reply)', () => tnt.ikariam._requestRing || 'not installed (XHR not reachable from the script?)');
        tnt.debug?.probe?.('missions: windows and orders the game sent (last 8)', () => tnt.ikariam._missionRing || 'not installed');
        tnt.debug?.probe?.('training form: Barracks / Shipyard (open it first)', () => {
            if (typeof document === 'undefined') return null;
            const view = document.querySelector('#barracks, #shipyard');
            if (!view) return 'no Barracks or Shipyard window is open';
            const flat = (t) => String(t || '').replace(/\s+/g, ' ').replace(/(actionRequest[^>]*value=")[0-9a-f]+/gi, '$1***');
            const form = view.querySelector('form') || document.querySelector('#mainview form');
            return {
                view: view.id,
                form: form ? { id: form.id, action: form.getAttribute('action'), fields: [...form.querySelectorAll('input, select')].map(i => `${i.name || i.id}=${i.name === 'actionRequest' ? '***' : i.value}`).slice(0, 60) } : null,
                html: flat((form || view).innerHTML).slice(0, 6000),
            };
        });
        tnt.debug?.probe?.('academy: scientists slider and view (open the Academy first)', () => {
            if (typeof document === 'undefined') return null;
            const sl = typeof ikariam !== 'undefined' ? ikariam.controller?.sliders : null;
            const live = {};
            if (sl) Object.keys(sl).forEach(n => { const o = sl[n] || {}; live[n] = { min: o.minValue, max: o.maxValue, value: o.actualValue ?? o.value }; });
            return { stored: (() => { const c = tnt.data?.storage?.city?.[tnt.ikariam.get.city.current?.()?.id]; return c ? { academy: c.academy, thScientists: c.townHall?.scientists } : null; })(), sliders: live, ids: [...document.querySelectorAll('#academy [id], #mainview [id*="cientist"]')].slice(0, 40).map(e => `${e.tagName}#${e.id}: ${(e.textContent || e.value || '').trim().slice(0, 40)}`) };
        });
        tnt.debug?.probe?.('production bonuses: header (live, current town)', () => {
            const h = typeof ikariam !== 'undefined' ? ikariam.model?.headerData : null;
            if (!h) return null;
            const pick = {};
            Object.keys(h).filter(k => /bonus|premium|boost|motivat|plus/i.test(k)).forEach(k => { pick[k] = h[k]; });
            return { activeResourceBonuses: h.activeResourceBonuses, activeTradegoodBonuses: h.activeTradegoodBonuses, other: pick };
        });
        tnt.debug?.probe?.('training queue: side box (Barracks/Shipyard)', () => {   // the box "Construction queue" with the units being trained (markup not recorded)
            if (typeof document === 'undefined') return null;
            const h = [...document.querySelectorAll('a.accordionTitle, .dynamic h3, .dynamic .header')].find(e => /^\s*Construction queue\s*$/i.test(e.textContent || ''));
            if (!h) return 'not on screen: open the Barracks or Shipyard of a town that is training units first';
            const box = (h.closest('li.accordionItem') || h.closest('.dynamic') || h.parentElement);
            return { text: (box.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300), html: box.outerHTML.replace(/\s+/g, ' ').slice(0, 2500) };
        });
        tnt.debug?.probe?.('sidebar boxes (html)', () => {   // finds the game's left side boxes by their title text and records the ancestor chain and markup
            if (typeof document === 'undefined') return null;
            const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            for (let n = w.nextNode(); n && out.length < 3; n = w.nextNode()) {
                if (!/overview|construction list|^\s*vineyard|sawmill|saw mill|mine\s*$/i.test(n.nodeValue) || n.parentElement.closest('#TNTPlayers, #tntMapSidebox, script, style')) continue;
                const chain = []; let el = n.parentElement;
                for (let k = 0; el && k < 7; k++, el = el.parentElement) chain.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`);
                let box = n.parentElement; for (let k = 0; box.parentElement && k < 3; k++) box = box.parentElement;
                out.push({ text: n.nodeValue.trim().slice(0, 40), chain, boxHtml: box.outerHTML.slice(0, 1500) });
            }
            return out;
        });
        tnt.debug?.probe?.('game code: how views pick main box or sidebar', () => {   // reads the game's own source text, to learn how a view is routed to the main box or the sidebar
            if (typeof ikariam === 'undefined') return null;
            const r = (ikariam.controller && ikariam.controller.ajaxResponder) || (typeof ajax !== 'undefined' && ikariam.getClass(ajax.Responder));
            const src = (f) => { try { return String(f).slice(0, 3500); } catch (e) { return String(e); } };
            return {
                responderKeys: r ? Object.keys(Object.getPrototypeOf(r) || {}).concat(Object.keys(r)).filter(k => /change|view|html|sidebar|main/i.test(k)).slice(0, 40) : null,
                changeHTML: r && src(r.changeHTML), changeView: r && src(r.changeView),
                templateViewKeys: ikariam.templateView ? Object.keys(ikariam.templateView).slice(0, 40) : null,
                sidebarKeys: ikariam.templateView && ikariam.templateView.sidebar ? Object.keys(ikariam.templateView.sidebar).slice(0, 40) : null,
                viewTypes: ikariam.viewTypes || ikariam.controller && ikariam.controller.viewTypes || null
            };
        });
        tnt.debug?.probe?.('movements: live model keys', () => ({ model: scanKeys(typeof ikariam !== 'undefined' ? ikariam.model : null), background: scanKeys(typeof ikariam !== 'undefined' ? ikariam.backgroundView?.screen?.data : null) }));
        const a = typeof ajax !== 'undefined' && wrapParseResponse(ajax.Responder, onReply, seen);
        const b = typeof ikariam !== 'undefined' && wrapParseResponse(ikariam.controller?.ajaxResponder, onReply, seen);
        log(`[TNT] Ikariam observer installed (ajax.Responder: ${a}, controller responder: ${b})`, 2);
        // First load: the data never passes through the responder, so read it from the model once. At install time the
        // game may not have created ikariam.model yet (seen in a real run), so retry for a few seconds. Never overwrite
        // data that a reply already delivered.
        const tryBootstrap = () => {
            if (tnt.ikariam.observer.snapshot().player !== null) return 'already-observed';
            if (typeof ikariam === 'undefined' || !ikariam.model) return 'no-model';
            if (!ikariam.model.headerData) return 'model-without-headerData';
            // On first load there is no changeView reply; the page's <body id> names the current view (city, island, ...).
            const view = state_view_from_body();
            tnt.ikariam.observer.bootstrap(ikariam.model, { view, background: ikariam.backgroundView?.screen?.data ?? null });
            return 'read-header';
        };
        // the mine dialog of a page load: wait (up to 20 s) until the game has drawn it
        const search = () => (typeof location !== 'undefined' && location.search) || '';
        let mineTries = 0;
        const tryMine = () => {
            let ok = false;
            try { ok = readMineDialog(document, search(), tnt.ikariam.observer, ikariam.backgroundView?.screen?.data ?? null); } catch (e) { /* never break the game */ }
            if (!ok && ++mineTries < 40 && /[?&]dialog=(resource|tradegood)\b/.test(search())) setTimeout(tryMine, 500);
        };
        if (/[?&]dialog=(resource|tradegood)\b/.test(search())) setTimeout(tryMine, 500);
        let bootstrap = tryBootstrap();
        tnt.core.bus.emit('core:ikariam.installed', { responder: a, controllerResponder: b, bootstrap, hasAjax: typeof ajax !== 'undefined' }, 'ikariam');
        let tries = 0;
        const retry = () => {
            // the game copies the Responder on the first reply; make sure the copy is covered as well
            if (typeof ikariam !== 'undefined') wrapParseResponse(ikariam.controller?.ajaxResponder, onReply, seen);
            const r = bootstrap === 'read-header' || bootstrap === 'already-observed' ? bootstrap : tryBootstrap();
            if (r !== bootstrap) {
                bootstrap = r;
                tnt.core.bus.emit('core:ikariam.bootstrap', { result: r, afterMs: tries * 100 }, 'ikariam');
            }
            if (++tries < 100 && !(bootstrap === 'read-header' || bootstrap === 'already-observed')) setTimeout(retry, 100);
        };
        if (!(bootstrap === 'read-header' || bootstrap === 'already-observed')) setTimeout(retry, 100);
    } catch (e) {
        log(`[TNT] Ikariam observer could not be installed: ${e && e.message}`, 1);
    }
};
