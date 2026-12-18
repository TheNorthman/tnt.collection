// Runs the REAL built code (bundled from src/) inside the real game page of the capture browser, without installing
// anything in Tampermonkey. It prints the ikariam:* events as they fire and a state summary on demand.
// Use the TEST account only. Same login flow as record.mjs (same profile, so you stay logged in).
//   npm run verify -- "https://s32-dk.ikariam.gameforge.com/"
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { gamePage, parseArgs, waitForGame } from './record.mjs';

const captureDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(captureDir, '..');

export async function buildInjection({ jq: jqSource } = {}) {
    const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
    const jqUrl = pkg.userscript.require.find(u => /jquery/i.test(u));
    const jq = jqSource ?? await (await fetch(jqUrl)).text();
    const out = await build({
        entryPoints: [path.join(root, 'test/equivalence/entry.mjs')], bundle: true, format: 'iife', target: 'es2020',
        write: false, legalComments: 'none', logLevel: 'warning', define: { __TNT_DEBUG__: 'true' }
    });
    const bundle = out.outputFiles[0].text;
    // jQuery gets its own closure and must not replace the page's own `$`; GM_* are small stand-ins for Tampermonkey.
    return `(function () {
  if (!/\\.ikariam\\.gameforge\\.com$/.test(location.hostname) || /^lobby\\./.test(location.hostname)) return;
  const run = function () {
    var module = { exports: {} };
    ${jq}
    var $ = module.exports, jQuery = $;
    var GM_info = { script: { version: 'verify' } };
    var GM_addStyle = function (css) { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
    var GM_getValue = function (k, d) { try { var v = localStorage.getItem('gm:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
    var GM_setValue = function (k, v) { try { localStorage.setItem('gm:' + k, JSON.stringify(v)); } catch (e) {} };
    var GM_log = function () {}, GM_xmlhttpRequest = function () {};
    ${bundle}
    try {
      window.__tntEvents = [];
      tnt.core.bus.on('*', function (e) { window.__tntEvents.push(e.seq + ' ' + e.name.replace('ikariam:', '') + ' ' + JSON.stringify(e.payload)); console.log('[TNT-EVT] ' + e.seq + ' ' + e.name + ' ' + JSON.stringify(e.payload)); });
      // After each view tweak, look at the page once and note whether the thing the tweak should do is visible on screen.
      window.__tntProbes = [];
      var probes = {
        tradeAdvisor: function () { var el = $('#tradeAdvisor').children('div.contentBox01h').eq(1); return { found: el.length, hidden: el.length ? el.css('display') === 'none' : null }; },
        militaryAdvisor: function () { var el = $('#militaryAdvisor').find('div.contentBox01h').eq(0); return { found: el.length, hidden: el.length ? el.css('display') === 'none' : null }; },
        researchAdvisor: function () { var el = $('#researchAdvisor').find('div.contentBox01h').eq(1); return { found: el.length, hidden: el.length ? el.css('display') === 'none' : null }; },
        diplomacyAdvisor: function () { var el = $('#tab_diplomacyAdvisor').find('div.contentBox01h').eq(2); return { found: el.length, hidden: el.length ? el.css('display') === 'none' : null }; },
        transport: function () { var el = $('#setPremiumJetPropulsion'); return { found: el.length, hidden: el.length ? el.css('display') === 'none' : null }; }
      };
      tnt.core.bus.on('viewTweaks:applied', function (e) {
        var v = e.payload.view; if (!probes[v]) { window.__tntProbes.push({ view: v, note: 'no visible effect to probe' }); return; }
        setTimeout(function () { try { window.__tntProbes.push(Object.assign({ view: v }, probes[v]())); } catch (err) { window.__tntProbes.push({ view: v, error: err.message }); } }, 1500);
      });
    } catch (e) { console.log('[TNT-EVT] could not subscribe: ' + e.message); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();`;
}

export const summaryInPage = () => {
    try {
        const s = tnt.ikariam.observer.snapshot();
        return {
            ready: tnt.ikariam.observer.isReady(), view: s.view, cityId: s.cityId, gold: s.player?.gold, resources: s.resources,
            compare: (() => { try { const n = tnt.ikariam.get.city.resources(), l = tnt.get.city.resources; const out = {}; for (const k of ['wood','wine','marble','crystal','sulfur','population','citizens']) out[k] = { getter: n && n[k], legacyLive: Number(l[k]()) }; out.max = { getter: n && n.max && n.max.wood, legacyLive: Number(l.max()) }; out.production = { getter: tnt.ikariam.get.city.production()?.wood, legacyLive: Number(tnt.get.city.production.resource()) }; return out; } catch (e) { return { error: String(e.message) }; } })(),
            stored: (() => { try { tnt.dataCollector.update(); const c = tnt.data.storage.city[tnt.get.city.id()] || {}; const { wood, wine, marble, crystal, sulfur, population, citizens, max, resourceProduction, tradegoodProduction, name, cityLvl, cityIslandCoords, producedTradegood } = c; return { wood, wine, marble, crystal, sulfur, population, citizens, max, resourceProduction, tradegoodProduction, name, cityLvl, cityIslandCoords, producedTradegood, legacyCoords: tnt.get.city.coords(), legacyTradegood: tnt.get.city.tradegood() }; } catch (e) { return { error: String(e.message) }; } })(),
            buildingsCompare: (() => { try { const id = tnt.get.city.id(); const a = tnt.utils.scanAllBuildings(), b = tnt.utils.buildingsFromGetters(id); if (!b) return { getters: 'no fresh data' }; const norm = (x) => JSON.stringify(Object.keys(x.buildings).sort().map(k => [k, x.buildings[k].slice().sort((p, q) => Number(p.position) - Number(q.position)).map(e => [String(e.position), e.level, e.name, !!e.underConstruction, !!e.upgradable])]).concat([x.hasConstruction])); const same = norm(a) === norm(b); const brief = (x) => Object.entries(x.buildings).filter(([, v]) => v.length).map(([k, v]) => k + ':' + v.map(e => e.position + '/L' + e.level + (e.underConstruction ? '/C' : '') + (e.upgradable ? '/U' : '')).join(',')).join(' '); return same ? { same: true, buildings: brief(b) } : { same: false, scan: brief(a), getters: brief(b), scanConstruction: a.hasConstruction, gettersConstruction: b.hasConstruction }; } catch (e) { return { error: String(e.message) }; } })(),
            citiesCompare: (() => { try { const a = JSON.stringify(tnt.get.player.list.cities()); const m = ikariam.model.relatedCityData; const legacy = {}; for (const k in m) if (k.startsWith('city_')) legacy[k.slice(5)] = { name: m[k].name, coordinates: m[k].coords }; return { same: a === JSON.stringify(legacy), now: a }; } catch (e) { return { error: String(e.message) }; } })(),
            replySync: (() => { try {
                const o = tnt.ikariam.observer, id = tnt.ikariam.get.city.current()?.id, d = id ? o.cityData(id) : null;
                const list = tnt.ikariam.get.city.list() || [];
                const stored = tnt.data.storage.city || {};
                const mismatched = list.filter(c => c.own && stored[c.id] && (stored[c.id].name !== c.name || String(stored[c.id].cityIslandCoords) !== String(c.coords.trim()))).map(c => c.id);
                const c = id ? stored[id] : null;
                return { cityId: id, ownIds: o.ownCityIds(), observedBuildings: d && d.buildings ? d.buildings.length : 0, storedBuildingTypes: c ? Object.keys(c.buildings || {}).filter(k => (c.buildings[k] || []).length).length : 0, listMismatch: mismatched, constructionEnd: c ? c.constructionEnd ?? null : null, isCapital: c ? c.isCapital ?? null : null };
            } catch (e) { return { error: String(e.message) }; } })(),
            troops: (() => { try {
                tnt.dataCollector.update();
                const sum = (o) => Object.values(o || {}).reduce((x, y) => x + y, 0);
                const cities = Object.entries(tnt.data.storage.city || {}).map(([id, c]) => ({ id, units: c.militaryUnits ?? null, ships: c.navy ?? null, army: c.army ?? null, fleet: c.fleet ?? null, armySum: c.army ? sum(c.army) : null, fleetSum: c.fleet ? sum(c.fleet) : null }));
                return { cities, armyTable: tnt.tableBuilder.buildTable('army').includes('id="tnt_army_table"'), navyTable: tnt.tableBuilder.buildTable('navy').includes('id="tnt_navy_table"'), totals: tnt.dataCollector.calculateTotals() };
            } catch (e) { return { error: String(e.message) }; } })(),
            modules: (() => { try { return tnt.core.modules.list(); } catch (e) { return { error: String(e.message) }; } })(),
            probes: (globalThis.__tntProbes || []).splice(0),
            storage: (() => { try { const keys = Object.keys(localStorage).filter(k => k.startsWith('tnt')).sort(); const shape = tnt.core.store.loadLegacyShape(); const sizes = Object.fromEntries(keys.map(k => [k, localStorage.getItem(k).length])); return { keys, sizes, assembledCityIds: shape ? Object.keys(shape.city) : null, inMemoryCityIds: Object.keys(tnt.data.storage.city), settingsKeys: Object.keys(tnt.data.storage.settings).length, version: shape && shape.version }; } catch (e) { return { error: String(e.message) }; } })(),
            events: (globalThis.__tntEvents || []).splice(0), cityName: s.cityInfo?.name, island: (() => { const i = tnt.ikariam.get.island.current(); return i ? { id: i.id, name: i.name, cities: i.cities.length, sample: i.cities.slice(0, 2) } : null; })(), bodyId: document.body && document.body.id, pageIsland: (() => { try { const d = ikariam.backgroundView.screen.data; return d ? { id: d.id, islandId: d.islandId, cities: (d.cities || []).length } : null; } catch (e) { return 'n/a'; } })(), buildings: (s.buildings || []).length, cities: s.cities?.length ?? null, observedAt: s.observedAt
        };
    } catch (e) { return { error: String(e.message) }; }
};

// Boils the big summary down to PASS/FAIL lines so a run can be judged at a glance (and by Claude Code without reading the whole JSON).
export function digest(sum) {
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    if (!sum || sum.error) { add('summary', false, sum && sum.error); return checks; }
    add('observer ready', sum.ready, sum.view && `view ${sum.view}`);
    if (sum.compare && !sum.compare.error) {
        for (const [k, v] of Object.entries(sum.compare)) add(`getter equals legacy: ${k}`, Number(v.getter) === Number(v.legacyLive), `${v.getter} vs ${v.legacyLive}`);
    } else add('getters vs legacy', false, sum.compare && sum.compare.error);
    if (sum.buildingsCompare) add('buildings getters equal scan', sum.buildingsCompare.same || sum.buildingsCompare.getters === 'no fresh data', sum.buildingsCompare.error || (sum.buildingsCompare.same ? '' : 'differs'));
    if (sum.citiesCompare) add('city list equals legacy', sum.citiesCompare.same, sum.citiesCompare.error || '');
    for (const p of sum.probes || []) if (p.error || p.found === 0) add(`view tweak probe: ${p.view}`, false, p.error || 'element not found'); else if (p.view) add(`view tweak probe: ${p.view}`, true, p.note || '');
    if (sum.replySync) {
        const r = sum.replySync;
        add('reply sync: buildings known from replies/page data (no scan needed)', !r.error && r.observedBuildings > 0, r.error || `${r.observedBuildings} observed, ${r.storedBuildingTypes} stored types`);
        add('reply sync: stored city names/coords equal the dropdown list', !r.error && r.listMismatch.length === 0, r.error || (r.listMismatch.length ? `mismatch ${r.listMismatch}` : ''));
        add('reply sync: current city is filed as own', !r.error && r.ownIds.includes(Number(r.cityId)), r.error || `own ids ${r.ownIds}`);
    }
    if (sum.troops) {
        const t = sum.troops;
        if (t.error) add('troops: per unit counts', false, t.error);
        else {
            const seen = t.cities.filter(c => c.army || c.fleet);
            // informational until a city's troops tab was opened; once seen, the per unit counts must add up to the totals
            add(`troops: per unit counts stored for ${seen.length} of ${t.cities.length} cities (open the troops tab per city)`, true, '');
            const bad = seen.filter(c => (c.army && c.units !== null && c.armySum !== c.units) || (c.fleet && c.ships !== null && c.fleetSum !== c.ships)).map(c => c.id);
            if (seen.length) add('troops: per unit counts add up to the garrison totals', bad.length === 0, bad.length ? `mismatch in ${bad}` : '');
            add('troops: Army and Navy tables are built', t.armyTable && t.navyTable);
        }
    }
    // the header's advisor buttons: the detail shows the raw class of each so the reply shape is visible in the run output
    const adv = (sum.events || []).map(String).filter(e => e.includes(' advisors.seen ')).pop();
    add('advisor alert state read from the header', !!adv, adv ? adv.replace(/^\d+ advisors\.seen /, '').slice(0, 300) : 'no advisors.seen event (headerData.advisors missing or in another shape)');
    add('events seen', (sum.events || []).length > 0, `${(sum.events || []).length} events`);
    return checks;
}

// Town Hall entries stored for the current own city (what the overview table reads). 0 means the table would show "-".
const storedTownHall = () => { try { tnt.dataCollector.update(); const c = tnt.data.storage.city[tnt.get.city.id()]; return { id: tnt.get.city.id(), body: document.body.id, townHall: ((c && c.buildings && c.buildings.townHall) || []).length }; } catch (e) { return { error: String(e.message) }; } };

// Hands-off troops check (--troops): switches to each own city with the game's own city change, opens that city's
// "Troops in the town" view (units tab; the reply carries the ships tab too) and then checks the per unit counts.
export async function troopsScenario(context, settleSeconds) {
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    const page = (await waitForGame(context, 60)) || (await gamePage(context));
    const pause = Math.max(settleSeconds, 6) * 1000;
    const ids = await page.evaluate(() => (tnt.ikariam.get.city.list() || []).filter(c => c.own).map(c => c.id)).catch(() => []);
    add('troops scenario: own cities found', ids.length > 0, `ids ${ids}`);
    for (const id of ids) {
        await page.evaluate((cityId) => { tnt.ikariam.do.city.switchTo(cityId); }, id).catch(() => {});
        await new Promise((r) => setTimeout(r, pause));
        await page.evaluate((cityId) => { ajaxHandlerCall(`?view=cityMilitary&activeTab=tabUnits&cityId=${cityId}`); }, id).catch(() => {});
        await new Promise((r) => setTimeout(r, pause));
    }
    const sum = await page.evaluate(summaryInPage).catch((e) => ({ error: String(e.message) }));
    const t = sum && sum.troops;
    if (!t || t.error) { add('troops scenario: summary', false, (t && t.error) || (sum && sum.error) || 'no troops section'); return checks; }
    const seen = t.cities.filter((c) => c.army && c.fleet).map((c) => c.id);
    add('troops scenario: every own city has per unit counts', ids.every((id) => seen.includes(String(id))), `seen ${seen}, expected ${ids}`);
    add('troops scenario: totals are stored per city', t.cities.every((c) => !seen.includes(c.id) || (c.units !== null && c.ships !== null)), JSON.stringify(t.cities.map((c) => [c.id, c.units, c.ships])));
    const bad = t.cities.filter((c) => (c.army && c.units !== null && c.armySum !== c.units) || (c.fleet && c.ships !== null && c.fleetSum !== c.ships)).map((c) => c.id);
    add('troops scenario: per unit counts add up to the garrison totals', bad.length === 0, bad.length ? `mismatch in ${bad}` : t.cities.map((c) => `${c.id}:${c.armySum}/${c.fleetSum}`).join(' '));
    add('troops scenario: Army and Navy tables are built', t.armyTable && t.navyTable);
    // picture of the table for a look by eye (git-ignored with the other fixtures): back to the plain city view, panel opened
    try {
        const base = new URL(page.url()); base.search = '?view=city';
        try { await page.goto(base.href, { waitUntil: 'domcontentloaded' }); } catch { /* reload while navigating */ }
        await new Promise((r) => setTimeout(r, pause + 4000));
        const live = (await waitForGame(context, 60)) || page;
        await live.evaluate(() => { tnt.dataCollector.show(); const p = $('#tnt_info_resources'); p.show(); $('#tnt_info_resources_content, #tnt_info_buildings_content, #tnt_info_navy_content').hide(); $('#tnt_info_army_content').show(); });
        await new Promise((r) => setTimeout(r, 1500));
        const el = await live.$('#tnt_army_table');
        const box = el ? await el.boundingBox() : null;
        if (el && box && box.width > 0) { const file = path.join(captureDir, 'fixtures', 'troops-table.png'); await el.screenshot({ path: file }); add('troops scenario: screenshot saved', true, `${Math.round(box.width)}x${Math.round(box.height)} ${file}`); }
        else add('troops scenario: screenshot saved', false, el ? 'table has no size (hidden?)' : 'table not found');
    } catch (e) { add('troops scenario: screenshot saved', false, String(e.message)); }
    return checks;
}

// Records the game's help page of every land unit (301-319) and ship (210-220) into capture/fixtures/unit-help.json (--unithelp).
// The pages are static game rules (no account data). Each is opened with the game's own ajaxHandlerCall; the reply is caught by
// wrapping parseResponse. The saved HTML is what src/ikariam/unitHelp.js must learn to read (damage, hit points, armor, speed, size).
export async function unitHelpScenario(context, settleSeconds) {
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    const page = (await waitForGame(context, 60)) || (await gamePage(context));
    const wanted = [];
    for (let n = 301; n <= 319; n++) wanted.push({ kind: 'army', n });
    for (let n = 210; n <= 220; n++) wanted.push({ kind: 'fleet', n });
    await page.evaluate(() => {
        if (window.__tntHelpWrapped) return;
        window.__tntHelpWrapped = true;
        const wrap = (t) => { if (!t || typeof t.parseResponse !== 'function') return; const o = t.parseResponse; t.parseResponse = function (r) { try { window.__tntHelpLast = JSON.parse(JSON.stringify(r)); } catch (e) { window.__tntHelpLast = null; } return o.apply(this, arguments); }; };
        wrap(ajax.Responder); try { wrap(ikariam.controller.ajaxResponder); } catch (e) { /* none yet */ }
    }).catch(() => {});
    const out = {};
    for (const w of wanted) {
        const url = `?view=unitdescription&${w.kind === 'army' ? 'unitId' : 'shipId'}=${w.n}&helpId=${w.kind === 'army' ? 9 : 10}`;
        await page.evaluate((u) => { window.__tntHelpLast = null; ajaxHandlerCall(u); }, url).catch(() => {});
        let reply = null;
        for (let i = 0; i < 20 && !reply; i++) { await new Promise((r) => setTimeout(r, 500)); reply = await page.evaluate(() => window.__tntHelpLast).catch(() => null); }
        out[`${w.kind}:${w.n}`] = { url, reply };
        add(`unit help ${w.kind} ${w.n}`, reply, reply ? '' : 'no reply (unit may not exist)');
    }
    await mkdir(path.join(captureDir, 'fixtures'), { recursive: true });
    await writeFile(path.join(captureDir, 'fixtures', 'unit-help.json'), JSON.stringify(out, null, 1));
    return checks;
}

// Records the Workshop view (--workshop) of the current own city into capture/fixtures/workshop.json: the per unit and per ship
// upgrade levels (Damage +5, Armour +5 ...) that change the real stats. Both tabs are asked for; the raw replies are saved.
export async function workshopScenario(context, settleSeconds) {
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    const page = (await waitForGame(context, 60)) || (await gamePage(context));
    await page.evaluate(() => {
        if (window.__tntHelpWrapped) return;
        window.__tntHelpWrapped = true;
        const wrap = (t) => { if (!t || typeof t.parseResponse !== 'function') return; const o = t.parseResponse; t.parseResponse = function (r) { try { window.__tntHelpLast = JSON.parse(JSON.stringify(r)); } catch (e) { window.__tntHelpLast = null; } return o.apply(this, arguments); }; };
        wrap(ajax.Responder); try { wrap(ikariam.controller.ajaxResponder); } catch (e) { /* none yet */ }
    }).catch(() => {});
    const info = await page.evaluate(() => { const id = tnt.get.city.id(); const w = (tnt.data.storage.city[id]?.buildings?.workshop || [])[0]; return { id, position: w ? w.position : null }; }).catch(() => ({}));
    add('workshop: found in the current city', info.position !== null && info.position !== undefined, JSON.stringify(info));
    if (info.position === null || info.position === undefined) return checks;
    const out = {};
    for (const tab of ['tabUnits', 'tabShips']) {
        const url = `?view=workshop&cityId=${info.id}&position=${info.position}&activeTab=${tab}`;
        await page.evaluate((u) => { window.__tntHelpLast = null; ajaxHandlerCall(u); }, url).catch(() => {});
        let reply = null;
        for (let i = 0; i < 20 && !reply; i++) { await new Promise((r) => setTimeout(r, 500)); reply = await page.evaluate(() => window.__tntHelpLast).catch(() => null); }
        out[tab] = { url, reply };
        add(`workshop reply ${tab}`, reply, reply ? '' : 'no reply');
    }
    await mkdir(path.join(captureDir, 'fixtures'), { recursive: true });
    await writeFile(path.join(captureDir, 'fixtures', 'workshop.json'), JSON.stringify(out, null, 1));
    return checks;
}

// Records the research views (--research) into capture/fixtures/research.json: the Research Advisor (default and per area) and the
// detail page of every research id that may exist (areas 1xxx seafaring, 2xxx economy, 3xxx science, 4xxx military; ids look like
// 1060, 4030). Pages that do not exist answer with an error text, which is saved too. The help pages are static game rules; the
// advisor shows the player's own research state (test account only).
export async function iconsScenario(context, settleSeconds) {
    // finds the game header's transport-ship icon: elements whose text looks like "233 (233)" plus the background images / imgs around them
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    const page = (await waitForGame(context, 60)) || (await gamePage(context));
    const found = await page.evaluate(() => {
        const out = [];
        const bg = (el) => { const b = getComputedStyle(el).backgroundImage; return b && b !== 'none' ? b : null; };
        document.querySelectorAll('body *').forEach((el) => {
            if (el.children.length) return;
            if (!/^\s*\d[\d,.]*\s*\(\d[\d,.]*\)\s*$/.test(el.textContent || '')) return;
            const chain = [];
            let n = el;
            for (let i = 0; i < 4 && n && n.parentElement; i++, n = n.parentElement) {
                const kids = [n, ...n.parentElement.children].map((k) => ({ tag: k.tagName, id: k.id, cls: k.className && k.className.toString(), bg: bg(k), img: k.tagName === 'IMG' ? k.src : null }));
                chain.push(kids);
            }
            out.push({ text: el.textContent.trim(), id: el.id, cls: el.className && el.className.toString(), chain });
        });
        return out;
    }).catch(() => []);
    add('icons: header elements found', found.length > 0, `${found.length} elements`);
    await mkdir(path.join(captureDir, 'fixtures'), { recursive: true });
    await writeFile(path.join(captureDir, 'fixtures', 'icons.json'), JSON.stringify(found, null, 1));
    return checks;
}

export async function researchScenario(context, settleSeconds) {
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    const page = (await waitForGame(context, 60)) || (await gamePage(context));
    await page.evaluate(() => {
        if (window.__tntHelpWrapped) return;
        window.__tntHelpWrapped = true;
        const wrap = (t) => { if (!t || typeof t.parseResponse !== 'function') return; const o = t.parseResponse; t.parseResponse = function (r) { try { window.__tntHelpLast = JSON.parse(JSON.stringify(r)); } catch (e) { window.__tntHelpLast = null; } return o.apply(this, arguments); }; };
        wrap(ajax.Responder); try { wrap(ikariam.controller.ajaxResponder); } catch (e) { /* none yet */ }
    }).catch(() => {});
    const urls = ['?view=researchAdvisor', '?view=researchAdvisor&oldView=city&researchType=seafaring', '?view=researchAdvisor&oldView=city&researchType=economy',
        '?view=researchAdvisor&oldView=city&researchType=science', '?view=researchAdvisor&oldView=city&researchType=military'];
    for (let area = 1; area <= 4; area++) for (let n = 1; n <= 25; n++) { const id = area * 1000 + n * 10; urls.push(`?view=researchDetail&researchId=${id}&helpId=17&subHelpId=${area}`); }
    const out = {};
    let got = 0;
    for (const url of urls) {
        await page.evaluate((u) => { window.__tntHelpLast = null; ajaxHandlerCall(u); }, url).catch(() => {});
        let reply = null;
        for (let i = 0; i < 12 && !reply; i++) { await new Promise((r) => setTimeout(r, 400)); reply = await page.evaluate(() => window.__tntHelpLast).catch(() => null); }
        out[url] = reply;
        if (reply) got++;
    }
    add('research: pages answered', got > 0, `${got} of ${urls.length}`);
    await mkdir(path.join(captureDir, 'fixtures'), { recursive: true });
    await writeFile(path.join(captureDir, 'fixtures', 'research.json'), JSON.stringify(out));
    return checks;
}

// Regression: leaving city view for island view must not wipe the stored buildings of the city that was active.
export async function islandScenario(context, settleSeconds) {
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    let page = await gamePage(context);
    const read = async (label) => {
        page = (await waitForGame(context, 60)) || page;
        const r = await page.evaluate(storedTownHall).catch((e) => ({ error: String(e.message) }));
        add(`stored Town Hall kept (${label})`, !r.error && r.townHall > 0, r.error || `city ${r.id}, view ${r.body}, entries ${r.townHall}`);
    };
    await read('start, city view');
    for (const view of ['island', 'city']) {
        const base = new URL(page.url());
        base.search = `?view=${view}`;
        try { await page.goto(base.href, { waitUntil: 'domcontentloaded' }); } catch { /* page reload while navigating */ }
        await new Promise((r) => setTimeout(r, Math.max(settleSeconds, 8) * 1000));
        await read(`after ${view} view`);
    }
    return checks;
}

// Where does the game keep the town order? Opens the game's Options page, saves its HTML, records the order the game
// shows its own lists in, and logs every request for `watchSeconds` so a click on "Save order" in the browser is caught.
export async function townOrderScenario(context, settleSeconds, watchSeconds = 60) {
    const checks = [];
    const add = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
    let page = await gamePage(context);
    const reqs = [];
    const onReq = (r) => { if (r.method() === 'POST' || /action=|view=options|Order|sort/i.test(r.url())) reqs.push({ method: r.method(), url: r.url(), body: (r.postData() || '').slice(0, 2000) }); };
    page.on('request', onReq);
    const out = { orders: {}, requests: reqs };
    const base = new URL(page.url());
    base.search = '?view=options';
    try { await page.goto(base.href, { waitUntil: 'domcontentloaded' }); } catch { /* reload while navigating */ }
    await new Promise((r) => setTimeout(r, Math.max(settleSeconds, 8) * 1000));
    page = (await waitForGame(context, 60)) || page;
    page.on('request', onReq);
    out.orders = await page.evaluate(() => {
        const r = {};
        try { r.relatedCityData = Object.keys(ikariam.model.relatedCityData).filter((k) => /^city_/.test(k)); } catch (e) { r.relatedCityData = String(e.message); }
        try { r.dropdown = [...document.querySelectorAll('#js_citySelectContainer .dropbutton, #js_citySelectContainer li, #js_citySelectContainer option')].map((e) => (e.textContent || '').trim()); } catch (e) { r.dropdown = String(e.message); }
        try { r.headerCities = Object.keys(ikariam.model.relatedCityData); } catch { /* none */ }
        try { r.selectedCity = ikariam.model.relatedCityData.selectedCity; } catch { /* none */ }
        r.optionsHtml = (document.querySelector('#mainview') || document.body).innerHTML;
        return r;
    }).catch((e) => ({ error: String(e.message) }));
    add('town order: options page read', out.orders && !out.orders.error && out.orders.optionsHtml, out.orders.error || `${(out.orders.optionsHtml || '').length} chars`);
    console.log(`Options page is open. Watching requests for ${watchSeconds}s: change the Town Order (Sort by Custom) and press Save order now.`);
    await new Promise((r) => setTimeout(r, watchSeconds * 1000));
    const after = await page.evaluate(() => { try { return Object.keys(ikariam.model.relatedCityData).filter((k) => /^city_/.test(k)); } catch (e) { return String(e.message); } }).catch(() => null);
    out.relatedCityDataAfter = after;
    await mkdir(path.join(captureDir, 'fixtures'), { recursive: true });
    await writeFile(path.join(captureDir, 'fixtures', 'townorder.json'), JSON.stringify(out, null, 1));
    add('town order: requests recorded', true, `${reqs.length} requests, ${JSON.stringify(reqs.filter((q) => q.method === 'POST').map((q) => q.url.slice(-80)))}`);
    add('town order: saved to capture/fixtures/townorder.json', true, JSON.stringify({ model: out.orders.relatedCityData, dropdown: out.orders.dropdown }));
    return checks;
}

async function main() {
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    const lines = terminal[Symbol.asyncIterator]();
    const prompt = async (m) => { process.stdout.write(m); const { value, done } = await lines.next(); return done ? null : value; };
    let context;
    const log = [];
    try {
        const opts = parseArgs(process.argv.slice(2));
        const url = new URL(opts.url.trim());
        context = await chromium.launchPersistentContext(path.join(captureDir, 'profile'), { headless: false });
        await context.addInitScript(await buildInjection());
        context.on('page', (p) => p.on('console', (m) => {
            const t = m.text();
            if (t.startsWith('[TNT-EVT]')) { console.log(t); log.push({ t: Date.now(), msg: t }); }
            else if (m.type() === 'error' && /TNT/.test(t)) { console.log('[page error] ' + t.slice(0, 300)); log.push({ t: Date.now(), msg: t }); }
        }));
        const page = context.pages()[0] ?? await context.newPage();
        page.on('console', (m) => { if (m.text().startsWith('[TNT-EVT]')) { console.log(m.text()); log.push({ t: Date.now(), msg: m.text() }); } });
        try { await page.goto(url.href, { waitUntil: 'domcontentloaded' }); } catch { console.error('First navigation did not finish. Continue in the browser.'); }
        let active = opts.once ? await waitForGame(context, opts.timeout) : await gamePage(context);
        if (opts.once && !active) throw new Error('The game did not open in time.');
        while (!active) {
            if (await prompt('Log in and open your game in Chromium, then press Enter: ') === null) return;
            active = await gamePage(context);
        }
        if (opts.once) {
            // Hands-off mode: let the game settle (the welcome dialog may need closing by hand), print one summary, exit.
            console.log(`Game is up. Collecting for ${opts.settle}s...`);
            await new Promise((r) => setTimeout(r, opts.settle * 1000));
            active = await gamePage(context);
            if (!active) throw new Error('The game page went away before the summary.');
            const sum = await active.evaluate(summaryInPage).catch(e => ({ error: String(e.message) }));
            log.push({ t: Date.now(), summary: sum });
            console.log(JSON.stringify(sum, null, 1));
            const checks = digest(sum);
            if (opts.island) checks.push(...await islandScenario(context, opts.settle));
            if (opts.troops) checks.push(...(await troopsScenario(context, opts.settle)));
            if (opts.unithelp) checks.push(...(await unitHelpScenario(context, opts.settle)));
            if (opts.workshop) checks.push(...(await workshopScenario(context, opts.settle)));
            if (opts.research) checks.push(...(await researchScenario(context, opts.settle)));
            if (opts.icons) checks.push(...(await iconsScenario(context, opts.settle)));
            if (opts.townorder) checks.push(...(await townOrderScenario(context, opts.settle, opts.seconds || 60)));
            for (const c of checks) console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? ' (' + c.detail + ')' : ''}`);
            const failed = checks.filter(c => !c.ok).length;
            console.log(failed ? `VERIFY FAILED: ${failed} of ${checks.length} checks` : `VERIFY OK: ${checks.length} checks`);
            if (failed) process.exitCode = 1;
            return;
        }
        while (true) {
            const line = await prompt('Enter = show state / q = quit: ');
            if (line === null || line.trim() === 'q') break;
            active = await gamePage(context);
            if (!active) { console.error('No game page found right now.'); continue; }
            const sum = await active.evaluate(summaryInPage).catch(e => ({ error: String(e.message) }));
            console.log(JSON.stringify(sum, null, 1));
            log.push({ t: Date.now(), summary: sum });
        }
    } finally {
        terminal.close();
        await mkdir(path.join(captureDir, 'fixtures'), { recursive: true });
        await writeFile(path.join(captureDir, 'fixtures', `verify-${Date.now()}.json`), JSON.stringify(log, null, 1));
        if (context) await context.close();
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    main().catch((e) => { console.error(`Verify failed: ${e.message}`); process.exitCode = 1; });
}
