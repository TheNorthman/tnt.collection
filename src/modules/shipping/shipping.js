import { tnt } from '../../core/tnt.js';
import { planShipment, leavesTooLittle, reserveOf, checkCargo, fitShips, planFleet, roundShips, loadingSeconds, trimMainToFleet } from '../../shared/shipMath.js';
import { resourceFacts, RESOURCE_KEYS } from '../../shared/resourceInfo.js';
import { warehouseSafe } from '../../shared/cityFacts.js';
import { formatDuration } from '../../shared/resourceInfo.js';
import { FREIGHTER_SLOWDOWN } from '../../ikariam/transport.js';
import { TIP_COLORS as C } from '../../shared/tipFormat.js';
import { town } from '../resourceOverview/towns.js';
import { isIslandView, nearestSpot, spotOf } from '../../ikariam/islandView.js';
import { goodFile } from '../../shared/townGood.js';
// shipping.js: drag a resource cell of one town onto the same resource cell of another town and a dialog asks how many ships to send.
// The amount modes and reserve options are the ones Ronny picked on the mockup (2026-12-18, mockups/shipping-dialog.html).
// The send is done by tnt.ikariam.do.transport.

const RES_NAME = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal', sulfur: 'Sulphur' };
const RES_INDEX = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
const CELL = 'td[data-tooltip-section="resource"][data-tooltip-context="cell"][data-resource][data-city-id]';
const DEFAULT_PREFS = { rounding: 'nearest', reserves: { fixed: { on: true, value: 2000 }, pct: { on: false, value: 10 }, hours: { on: true, value: 6 }, queue: { on: true }, safe: { on: false } }, noWineBelowHours: 1, lastMode: {}, last: {}, noWineOn: true };

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('en-US');
const fmtH = (h) => (h >= 48 ? (h / 24).toFixed(1) + ' d' : h.toFixed(1) + ' h');

const state = { drag: null, prefs: null, dlg: null, handlers: [] };

const prefs = () => {
    if (!state.prefs) {
        const saved = tnt.settings.get('shipping', null) || {};
        state.prefs = { ...DEFAULT_PREFS, ...saved, reserves: { ...DEFAULT_PREFS.reserves, ...(saved.reserves || {}) }, lastMode: saved.lastMode || {}, last: saved.last || {} };
    }
    return state.prefs;
};
const savePrefs = () => tnt.settings.set('shipping', state.prefs);

// ---- facts about one town and one resource ----
function nextUpgradeCost(cityId, city, key) {
    // the cheapest next upgrade of the town that costs this resource (what a "queued upgrade" would need first)
    let best = 0;
    try {
        Object.values(city.buildings || {}).flat().forEach(b => {
            if (!b || b.underConstruction) return;
            const c = tnt.tableBuilder.nextCostInfo(cityId, b);
            const v = c && c.items.find(i => i.resource === key)?.value;
            if (Number.isFinite(v) && v > 0 && (best === 0 || v < best)) best = v;
        });
    } catch (e) { /* no cost data seen yet */ }
    return best;
}
function townFacts(cityId, key) {
    const city = town(cityId);   // the same figures the table shows
    if (!city) return null;
    const f = resourceFacts(city, key);
    // the stored number, the one the table shows (an estimate of the production since the last visit could promise goods that are not there)
    const stock = f.stock ?? 0;
    return { id: cityId, name: city.name || `#${cityId}`, stock: Math.floor(stock), capacity: f.capacity ?? 0, use: key === 'wine' && Number.isFinite(f.wineSpending) ? f.wineSpending : 0, safe: warehouseSafe(city) ?? 0, queue: nextUpgradeCost(cityId, city, key), building: Object.values(city.buildings || {}).flat().some(b => b && b.underConstruction) };
}

// A send from a town that is not on screen: the game's reply is not stored (its numbers belong to the town on screen),
// so take the goods off the stored stock of the sender; the real numbers arrive at the next visit.
function bookSent(r, srcId, cargo) {
    if (!r || !r.ok || r.onScreen) return;
    const city = tnt.data.storage.city?.[srcId]; if (!city) return;
    for (const [k, v] of Object.entries(cargo || {})) if (typeof city[k] === 'number' && v > 0) city[k] = Math.max(0, city[k] - Math.floor(v));
    // the "can be upgraded" (green) flag was stored when the town was last seen: clear it where the goods that are left no longer pay the next level
    try {
        Object.values(city.buildings || {}).flat().forEach(b => {
            if (!b || !b.upgradable || b.underConstruction) return;
            const c = tnt.tableBuilder.nextCostInfo(srcId, b);
            if (c && c.items.some(i => Number.isFinite(i.value) && typeof city[i.resource] === 'number' && i.value > city[i.resource])) { b.upgradable = false; b.clearedAt = Date.now(); }
        });
    } catch (e) { /* no cost data seen yet: the flag stays until the next visit */ }
    try { tnt.core.storage.save(); } catch (e) { /* kept in memory */ }
    // show it right away: redraw the tables from the stored numbers
    try {
        const $ = typeof jQuery !== 'undefined' ? jQuery : null;
        if ($ && $('#tnt_info_resources').is(':visible')) {
            $('#tnt_info_resources_content').html(tnt.tableBuilder.buildTable('resources'));
            $('#tnt_info_buildings_content').html(tnt.tableBuilder.buildTable('buildings'));
            tnt.tableBuilder.fillMilitaryTables();
            tnt.tableBuilder.attachEventHandlers();
        }
    } catch (e) { /* the next normal redraw shows it */ }
}

// Free ships after our own orders. The route of a town that is not on screen can still report the old free numbers right after a send
// (seen on Ronny's account 2026-12-19: the counts did not go down), so remember what is left and never trust a higher number for a while.
const ledger = { S: null, F: null, at: 0 };
const LEDGER_MS = 5 * 60 * 1000;
function noteShipsSent(info, S, F, r) {
    if (!info || !r || !r.ok) return;
    const fresh = Date.now() - ledger.at < LEDGER_MS;
    const baseS = fresh && ledger.S !== null ? Math.min(ledger.S, info.freeShips ?? Infinity) : (info.freeShips ?? null);
    const baseF = fresh && ledger.F !== null ? Math.min(ledger.F, info.freeFreighters ?? Infinity) : (info.freeFreighters ?? null);
    ledger.S = baseS === null ? null : Math.max(0, baseS - (S || 0));
    ledger.F = baseF === null ? null : Math.max(0, baseF - (F || 0));
    ledger.at = Date.now();
    // the header numbers of the game ("233 (233)", "3 (12)") count down too
    try { const h = tnt.ikariam.do.header.setFreeShips({ ships: ledger.S, freighters: ledger.F }); tnt.core.debug?.log?.(`[TNT] shipping: header ship numbers set ${JSON.stringify(h)}`, 2); } catch (e) { /* the header keeps the game's number */ }
}
function ledgerOf(k) { return Date.now() - ledger.at < LEDGER_MS && ledger[k] !== null ? ledger[k] : undefined; }
function applyLedger(info) {
    if (!info) return info;
    if (Date.now() - ledger.at >= LEDGER_MS) { ledger.at = 0; return info; }
    let caught = true;
    if (ledger.S !== null && Number.isFinite(info.freeShips)) { if (info.freeShips > ledger.S) { info.freeShips = ledger.S; caught = false; } }
    if (ledger.F !== null && info.freeFreighters > ledger.F) { info.freeFreighters = ledger.F; caught = false; }
    if (caught) ledger.at = 0;   // the game's own numbers went down by themselves: trust them again
    return info;
}

// ---- the dialog ----
function css() {
    if (document.getElementById('tntShipCss')) return;
    const s = document.createElement('style');
    s.id = 'tntShipCss';
    s.textContent = `
td.tnt_ship_ok{outline:2px solid ${C.green};outline-offset:-2px;background:rgba(47,125,50,.18)!important}
td.tnt_ship_no{outline:2px solid ${C.red};outline-offset:-2px;opacity:.6}
#tntShipOv{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:100000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 10px;font:13px/1.35 Arial,Helvetica,sans-serif}
.tsd{background:rgba(250,235,190,.98);border:1px solid ${C.line};border-radius:4px;box-shadow:0 6px 24px rgba(0,0,0,.5);width:640px;max-width:100%;color:#000;text-align:left}
.tsd *{box-sizing:border-box}
.tsd .hd{display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(120,90,30,.14);border-bottom:1px solid ${C.line}}
.tsd .hd .ti{font-weight:bold;font-size:14px}.tsd .hd .big{margin-left:auto;font-size:16px;font-weight:bold;white-space:nowrap}.tsd .x{margin-left:8px;cursor:pointer;color:${C.mute};font-size:16px}
.tsd .bd{padding:8px 10px;display:flex;flex-direction:column;gap:8px}
.tsd .sec{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:${C.mute};border-top:1px dotted ${C.line};padding-top:5px}
.tsd .towns{display:grid;grid-template-columns:1fr 24px 1fr;gap:6px}
.tsd .town{border:1px solid ${C.line};border-radius:3px;padding:5px 7px;background:rgba(255,255,255,.3)}
.tsd .town .n{font-weight:bold;display:flex;justify-content:space-between}.tsd .arrow{display:flex;align-items:center;justify-content:center;font-size:20px;color:${C.mute};cursor:pointer}
.tsd .pb{position:relative;height:16px;border-radius:3px;background:rgba(0,0,0,.14);border:1px solid rgba(0,0,0,.35);overflow:hidden;margin:4px 0 2px}
.tsd .pb>.f{position:absolute;inset:0 auto 0 0;background:${C.green}}.tsd .pb.warn>.f{background:${C.amber}}.tsd .pb.bad>.f{background:${C.red}}
.tsd .pb>.g{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,rgba(31,95,153,.85),rgba(31,95,153,.85) 4px,rgba(31,95,153,.6) 4px,rgba(31,95,153,.6) 8px)}
.tsd .pb>.r{position:absolute;top:0;bottom:0;width:2px;background:#000}
.tsd .pb>em{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 5px;font-style:normal;font-size:10.5px;font-weight:bold;text-shadow:0 0 2px #fff,0 0 2px #fff}
.tsd .rowf{display:flex;justify-content:space-between;gap:8px;font-size:11.5px}.tsd .m{color:${C.mute}}.tsd .small{font-size:10.5px}
.tsd .tabs{display:flex;gap:2px;margin-bottom:-9px;position:relative;z-index:1;padding-left:6px}
.tsd .tab{padding:6px 18px 5px;border:1px solid ${C.line};border-bottom:none;border-radius:7px 7px 0 0;background:rgba(120,90,30,.22);cursor:pointer;color:${C.mute};font-weight:bold;position:relative;top:1px}
.tsd .tab.on{background:#fbf3d4;color:#000;padding-top:8px;border-bottom:1px solid #fbf3d4;box-shadow:0 -2px 0 ${C.green} inset}
.tsd .mode{border:1px solid ${C.line};border-radius:0 3px 3px 3px;padding:9px 10px;background:#fbf3d4;min-height:60px;position:relative}
.tsd .ctl{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tsd button,.tsd .btn{font:inherit;padding:3px 10px;border:1px solid ${C.line};background:#f3e6bd;border-radius:4px;cursor:pointer;color:#000}
.tsd button.on{background:#2b2418;color:#f3e6bd}.tsd button[disabled]{opacity:.45;cursor:not-allowed}
.tsd input[type=number]{width:80px;font:inherit;padding:2px 4px}.tsd input[type=range]{flex:1;min-width:150px}
.tsd .step{width:26px;padding:3px 0;font-weight:bold}
.tsd .chips{display:flex;flex-wrap:wrap;gap:5px}
.tsd .chip{display:inline-flex;gap:4px;align-items:baseline;padding:1px 7px;border:1px solid ${C.line};border-radius:10px;background:rgba(255,255,255,.35);white-space:nowrap}
.tsd .chip i{font-style:normal;font-size:10px;color:${C.mute}}.tsd .chip.good{border-color:${C.green};background:rgba(47,125,50,.1)}.tsd .chip.est{border-style:dashed}
.tsd .warn{padding:3px 8px;border-radius:3px;border:1px solid;font-size:11.5px;margin-top:3px}
.tsd .warn.bad{border-color:${C.red};background:rgba(179,38,30,.1);color:${C.red}}.tsd .warn.amb{border-color:${C.amber};background:rgba(168,106,0,.1);color:${C.amber}}.tsd .warn.inf{border-color:${C.blue};background:rgba(31,95,153,.08);color:${C.blue}}
.tsd .resv{display:grid;grid-template-columns:1fr auto;gap:3px 10px;align-items:center}.tsd .resv .v{text-align:right;font-weight:bold}.tsd .resv .bind{background:rgba(168,106,0,.15);border-radius:3px;padding:0 4px}
.tsd .resv input[type=number]{width:64px}
.tsd .fleet{display:grid;grid-template-columns:120px 1fr 70px 190px;gap:4px 8px;align-items:center}.tsd .fleet input[type=range]{width:100%;min-width:0}
.tsd .goods{display:grid;grid-template-columns:95px 84px auto auto auto 1fr;gap:3px 6px;align-items:center}.tsd .goods input{width:84px}.tsd .goods .main{font-weight:bold}
.tsd .goods button,.tsd .helpers button{padding:1px 7px}.tsd .helpers{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.tsd .rsv{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}.tsd .rsv input[type=number]{width:60px}
.tsd .bd{gap:6px}.tsd .sec{padding-top:3px}
.tsd .ft{display:flex;gap:8px;padding:8px 10px;border-top:1px solid ${C.line};align-items:center;flex-wrap:wrap}.tsd .ft .sp{flex:1}
.tsd .pri{background:${C.green};color:#fff;border-color:#1f5a22;font-weight:bold}
#tntShipToast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2b2418;color:#f3e6bd;padding:8px 14px;border-radius:6px;z-index:100001;font:13px Arial,sans-serif;max-width:80vw}`;
    document.head.appendChild(s);
}
function toast(msg) {
    let t = document.getElementById('tntShipToast');
    if (!t) { t = document.createElement('div'); t.id = 'tntShipToast'; document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.display = 'none'; }, 5000);
}

const bar = (s, c, after, cls, reserve) => {
    const p = (v) => Math.max(0, Math.min(100, c > 0 ? v / c * 100 : 0));
    return `<div class="pb ${cls || ''}"><span class="f" style="width:${p(Math.min(s, after))}%"></span>${after > s ? `<span class="g" style="left:${p(s)}%;width:${p(after) - p(s)}%"></span>` : ''}${reserve ? `<span class="r" style="left:${p(reserve)}%" title="reserve"></span>` : ''}<em><span>${fmt(after)}</span><span>${c > 0 ? (after / c * 100).toFixed(0) : 0} %</span></em></div>`;
};



const isFr = (D) => D.F > 0;
// Free ships per type. Merchant ships and freighters are two separate pools for the whole account; the game's header ("0 (216)", "1 (13)")
// is updated by every reply, the route read is the figure for this very order. Both are read and the LOWER one counts (a stale number is
// always the higher one), then the ledger of our own orders caps it. Unknown counts as 0, never as "some".
const lowest = (...v) => { const n = v.filter(Number.isFinite); return n.length ? Math.max(0, Math.min(...n)) : 0; };
const headerShips = () => tnt.ikariam.get.military.transporters();
const freeS = (D) => lowest(D.info?.freeShips, headerShips()?.free, ledgerOf('S'));
const freeF = (D) => lowest(D.info?.freeFreighters, headerShips()?.freeFreighters, ledgerOf('F'));
const hasFreighters = (D) => freeF(D) > 0 || (D.info?.freeFreighters ?? 0) > 0 || (headerShips()?.maxFreighters ?? 0) > 0;
const capS = (D) => D.info?.shipCapacity || 500;
const capF = (D) => D.info?.freighterCapacity || 50000;
const loadSeconds = (D, total) => loadingSeconds(total, D.info?.loadingSpeed);
const tripSeconds = (D) => (D.info ? (D.F > 0 ? (D.info.freighterJourneySeconds ?? D.info.journeySeconds * 20) : D.info.journeySeconds) : null);
const canLeave = (D, k) => Math.floor(Math.max(0, D.facts[k].src.stock - reserveOf(D.facts[k].src, prefs().reserves).reserve));
const GOODS = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];

function openDialog(res, srcId, dstId) {
    const src = townFacts(srcId, res), dst = townFacts(dstId, res);
    if (!src || !dst) { toast('TNT: no data for these towns yet. Visit them once so the table has numbers.'); return; }
    css(); closeDialog();
    const D = { res, srcId, dstId, src, dst, info: null, infoError: null, S: 0, F: 0, goods: {}, keep: 5000, busy: false, facts: {} };
    GOODS.forEach(k => { const a = k === res ? src : townFacts(srcId, k), b = k === res ? dst : townFacts(dstId, k); if (a && b) { D.facts[k] = { src: a, dst: b }; D.goods[k] = 0; } });
    state.dlg = D;
    firstLook(D, false);
    const ov = document.createElement('div');
    ov.id = 'tntShipOv'; D.ov = ov;
    document.body.appendChild(ov);
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) closeDialog(); });
    ov.addEventListener('click', (e) => onClick(e, D));
    ov.addEventListener('input', (e) => onInput(e, D));
    document.addEventListener('keydown', escKey);
    render(D);
    loadRoute(D);
}
const escKey = (e) => { if (e.key === 'Escape') closeDialog(); };
function closeDialog() {
    document.getElementById('tntShipOv')?.remove();
    document.removeEventListener('keydown', escKey);
    state.dlg = null;
}
async function loadRoute(D) {
    D.info = null; D.infoError = null; update(D);
    for (let tries = 0; tries < 2 && !D.info; tries++) {
        try { D.info = applyLedger(await tnt.ikariam.do.transport.prepare(D.srcId, D.dstId)); D.infoError = null; }
        catch (e) { D.infoError = e.message || 'route could not be read'; }
        if (state.dlg !== D) return;
    }
    if (D.info && D.info.freeFreighters > 0) tnt.core.debug?.log?.(`[TNT] shipping: freighter inputs of the transport form: ${JSON.stringify(D.info.freighterInputs)}`, 2);
    firstLook(D);
}
// Ships and the main good before the person has touched anything: freighters if one is free, else merchant ships; every count is clamped to
// what is free NOW (header + route + ledger). Runs when the dialog opens (header numbers only, so no ship the game does not have is ever
// shown) and again when the route has been read.
function firstLook(D, draw = true) {
    const fix = (v, max) => Math.min(Math.max(0, v), max);
    D.S = fix(D.S, freeS(D)); D.F = fix(D.F, freeF(D));
    if (!D.touched) {
        const can = canLeave(D, D.res), p = fleetFor(D, can, 'down');
        D.S = p.S; D.F = p.F;
        if (!D.S && !D.F && can > 0) D.S = Math.min(1, freeS(D));
        D.goods[D.res] = Math.min(can, D.S * capS(D) + D.F * capF(D));
    }
    if (draw) { drawFleet(D); drawGoods(D); update(D); }
}

function render(D) {
    D.ov.innerHTML = `<div class="tsd" role="dialog" aria-label="Send goods">
      <div class="hd">${tnt.dataCollector.getIcon(RES_INDEX[D.res])}<span class="ti">Send ${RES_NAME[D.res]}: ${esc(D.src.name)} → ${esc(D.dst.name)}</span><span class="big" id="tsBig"></span><span class="x" data-act="close" title="Close">✕</span></div>
      <div class="bd">
        <div class="towns" id="tsTowns"></div>
        <div class="sec">Ships</div>
        <div class="fleet" id="tsFleet"></div>
        <div class="sec">Goods <span style="text-transform:none;letter-spacing:0">(amounts are yours to type; the buttons only fill them in)</span></div>
        <div class="goods" id="tsGoods"></div>
        <div class="helpers" id="tsHelpers"></div>
        <div class="sec">Keep in ${esc(D.src.name)} <span style="text-transform:none;letter-spacing:0">(the biggest ticked reserve counts)</span></div>
        <div class="rsv" id="tsRsv"></div>
        <div id="tsWarn"></div>
        <div id="tsResult"></div>
      </div>
      <div class="ft"><span class="small m" id="tsNote"></span><span class="sp"></span><button data-act="close">Cancel</button><button class="pri" data-act="another">Send, then another</button><button class="pri" data-act="send">Send</button></div></div>`;
    drawFleet(D); drawGoods(D); drawHelpers(D); drawReserve(D); update(D);
}
const val = (n) => (n ? String(n) : '');
function drawFleet(D) {
    const rows = [['S', 'Merchant ships', freeS(D), capS(D)]];
    if (hasFreighters(D)) rows.push(['F', 'Freighters', freeF(D), capF(D)]);
    D.ov.querySelector('#tsFleet').innerHTML = rows.map(([k, lab, free, cap]) => `<span>${lab}</span><input type="range" data-fl="${k}" min="0" max="${Math.max(1, free)}" value="${D[k]}" ${free > 0 ? '' : 'disabled'}><input type="number" min="0" data-fn="${k}" value="${val(D[k])}" placeholder="0" style="width:64px"><span class="small m" id="tsFl_${k}">${free} free · ${fmt(cap)} each</span>`).join('');
}
function drawGoods(D) {
    const pf = prefs(), r = pf.reserves;
    const wineRow = `<div class="wrule" style="grid-column:1/-1;margin:0 0 2px 20px;font-size:11.5px"><label><input type="checkbox" data-act="wr" ${pf.noWineOn !== false ? 'checked' : ''}> never send wine below <input type="number" min="0" data-wr="1" value="${pf.noWineBelowHours}" style="width:50px"> h of own use</label> &nbsp;·&nbsp; <label><input type="checkbox" data-act="rv" data-k="hours" ${r.hours.on ? 'checked' : ''}> also keep <input type="number" min="0" data-p="hours" value="${r.hours.value}" style="width:50px"> h as reserve</label></div>`;
    D.ov.querySelector('#tsGoods').innerHTML = GOODS.filter(k => D.facts[k]).map(k => `<span class="${k === D.res ? 'main' : ''}">${tnt.dataCollector.getIcon(RES_INDEX[k])} ${RES_NAME[k]}</span><input type="number" min="0" data-g="${k}" value="${val(D.goods[k])}" placeholder="0"><button data-act="gmax" data-k="${k}" title="Everything this town can spare">max</button><button data-act="groom" data-k="${k}" title="Fill the room left in the ships">+ room</button><button data-act="gzero" data-k="${k}" title="Zero this amount">0</button><span class="small m" id="tsG_${k}"></span>${k === 'wine' ? wineRow : ''}`).join('');
}
function drawHelpers(D) {
    const pf = prefs(), last = pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships;
    D.ov.querySelector('#tsHelpers').innerHTML = `<span class="small m">Fill in ${RES_NAME[D.res].toLowerCase()}:</span><button data-act="h" data-h="fill">Fill target</button><button data-act="h" data-h="keep">Keep</button><input type="number" min="0" id="tsKeep" value="${D.keep}" style="width:70px" title="what stays in the source"><button data-act="h" data-h="25">25 %</button><button data-act="h" data-h="50">50 %</button><button data-act="h" data-h="75">75 %</button><button data-act="h" data-h="all" title="All free ships, or every ship the spare goods fill">Max</button><button data-act="h" data-h="last" ${last ? '' : 'disabled'}>Last${last ? ': ' + last : ''}</button><button data-act="gclear" title="Zero every amount and the ships">Clear all</button><span style="margin-left:auto" class="small m">Fit ships:</span>${['nearest', 'up', 'down'].map(r => `<button data-act="fit" data-r="${r}" class="${pf.rounding === r ? 'on' : ''}" title="Set the merchant ships to hold the goods, rounding ${r === 'nearest' ? 'to the nearest ship' : r === 'up' ? 'up' : 'down'}">${{ nearest: '≈', up: '▲', down: '▼' }[r]}</button>`).join('')}`;
}
function drawReserve(D) {
    const r = prefs().reserves;
    const box = (k, lab, inp) => `<label><input type="checkbox" data-act="rv" data-k="${k}" ${r[k].on ? 'checked' : ''}> ${lab} ${inp || ''}</label>`;
    D.ov.querySelector('#tsRsv').innerHTML = box('fixed', 'Fixed', `<input type="number" data-p="fixed" min="0" value="${r.fixed.value}">`) + box('pct', '% of warehouse', `<input type="number" data-p="pct" min="0" max="100" value="${r.pct.value}">`) + box('queue', 'next upgrade') + box('safe', 'safe amount') + `<b id="tsRsvTot"></b>`;
}

// helpers: put numbers into the controls (never live links)
function mainRoom(D) { // what the fleet can still carry of the main good once the other goods are counted
    const others = GOODS.reduce((a, k) => a + (k === D.res ? 0 : Math.min(Math.floor(D.goods[k] || 0), D.facts[k] ? canLeave(D, k) : 0)), 0);
    return Math.max(0, D.S * capS(D) + D.F * capF(D) - others);
}
function setShipsFromGoods(D) {
    const c = checkCargo(cargoArgs(D));
    const p = planFleet({ total: c.total, freeShips: freeS(D), freeFreighters: freeF(D), shipCap: capS(D), freighterCap: capF(D), rounding: prefs().rounding });
    D.S = p.S; D.F = p.F;
}
const fleetFor = (D, total, rounding) => planFleet({ onlyFull: true, total, freeShips: freeS(D), freeFreighters: freeF(D), shipCap: capS(D), freighterCap: capF(D), rounding });
function applyHelper(D, h) {
    const pf = prefs(), k = D.res, can = canLeave(D, k), cap = capS(D);
    D.touched = true;
    const others = GOODS.reduce((a, g) => a + (g === k ? 0 : Math.min(Math.floor(D.goods[g] || 0), D.facts[g] ? canLeave(D, g) : 0)), 0);
    if (h === 'fill') D.goods[k] = Math.min(can, Math.max(0, D.facts[k].dst.capacity - D.facts[k].dst.stock));
    else if (h === 'keep') D.goods[k] = Math.max(0, Math.min(can, D.facts[k].src.stock - D.keep));
    else {
        if (h === 'last') {
            const maxS = Math.max(0, Math.min(freeS(D), Math.floor((can + others) / cap)));
            const n = Math.min(maxS, pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships || 0);
            D.S = n; D.F = 0; D.goods[k] = Math.max(0, Math.min(can, n * cap - others));
            return;
        }
        const spare = can + others, want = h === 'all' ? spare : spare * Number(h) / 100;
        const p = fleetFor(D, want, h === 'all' ? 'down' : pf.rounding);
        D.S = p.S; D.F = p.F; D.goods[k] = Math.max(0, Math.min(can, p.S * cap + p.F * capF(D) - others));
        return;
    }
    setShipsFromGoods(D);
}
const cargoArgs = (D) => ({ cargo: D.goods, facts: D.facts, reserves: prefs().reserves, ships: D.S, freighters: D.F, shipCap: capS(D), freighterCap: capF(D), freeShips: freeS(D), freeFreighters: freeF(D) });

function update(D) {
    if (state.dlg !== D) return;
    const pf = prefs(), $ = (s) => D.ov.querySelector(s), w = [];
    const c = checkCargo(cargoArgs(D)), free = freeS(D);
    const byKey = Object.fromEntries(c.items.map(i => [i.key, i]));
    const main = byKey[D.res] || { amount: 0 };
    const { src, dst } = D, srcAfter = src.stock - main.amount, dstAfter = dst.stock + main.amount;
    $('#tsBig').textContent = `${D.S ? D.S + ' ship' + (D.S === 1 ? '' : 's') : ''}${D.S && D.F ? ' + ' : ''}${D.F ? D.F + ' freighter' + (D.F === 1 ? '' : 's') : ''}${D.S || D.F ? ' · ' : ''}${fmt(c.total)}`;
    const resv = reserveOf(src, pf.reserves);
    const town = (t, after, isSrc) => `<div class="town"><div class="n"><span>${esc(t.name)}</span><span class="small m">${isSrc ? 'source' : 'target'}</span></div>${bar(t.stock, t.capacity, after, isSrc ? (after < t.capacity * .1 ? 'bad' : '') : (after > t.capacity ? 'bad' : after > t.capacity * .9 ? 'warn' : ''), isSrc ? resv.reserve : 0)}<div class="rowf"><span class="m">Now → after</span><b>${fmt(t.stock)} → ${fmt(after)}</b></div>${t.use > 0 ? `<div class="rowf"><span class="m">Own use</span><span>${fmt(t.use)}/h · lasts ${fmtH(after / t.use)}</span></div>` : ''}</div>`;
    $('#tsTowns').innerHTML = town(src, srcAfter, true) + `<div class="arrow" data-act="swap" title="Swap direction">⇄</div>` + town(dst, dstAfter, false);
    // fleet labels and goods rows
    ['S', 'F'].forEach(k => { const el = $(`#tsFl_${k}`); if (el) el.textContent = `${k === 'S' ? free : freeF(D)} free · ${fmt(k === 'S' ? capS(D) : capF(D))} each = ${fmt(D[k] * (k === 'S' ? capS(D) : capF(D)))}`; });
    GOODS.forEach(k => {
        const f = D.facts[k], el = $(`#tsG_${k}`); if (!f || !el) return;
        const it = byKey[k], can = canLeave(D, k);
        el.textContent = `${it && it.amount < it.typed ? `sends ${fmt(it.amount)} · ` : ''}can leave ${fmt(can)}${it && it.amount ? ` · ${f.dst.stock ? fmt(f.dst.stock) + ' → ' : ''}${fmt(it.dstAfter)}/${fmt(f.dst.capacity)}` : ''}`;
    });
    // reserve numbers
    $('#tsRsvTot').textContent = `keeping ${fmt(resv.reserve)}${resv.bindKey ? ' (' + { fixed: 'fixed', pct: '%', hours: 'hours', queue: 'next upgrade', safe: 'safe' }[resv.bindKey] + ')' : ''}`;
    // warnings
    if (D.infoError) w.push(['bad', `The route could not be read from the game (${esc(D.infoError)}). Sending is off.`]);
    else if (!D.info) w.push(['inf', 'Reading the route from the game…']);
    if (D.info && free <= 0 && freeF(D) <= 0) w.push(['bad', 'No free ships.']);
    if (c.tooManyShips) w.push(['bad', 'More ships chosen than are free.']);
    if (c.over > 0) w.push(['bad', `The goods (${fmt(c.total)}) are ${fmt(c.over)} more than the ships carry (${fmt(c.capacity)}). Add ships, or press "Fit ships".`]);
    else if (c.room > 0 && c.total > 0) w.push(['amb', `${fmt(c.room)} of room left in the ships (that is ${(c.room / (D.F ? capF(D) : capS(D)) * 100).toFixed(0)} % of ${D.F ? 'a freighter' : 'a ship'}). Fill it with another good, or lower the ships.`]);
    c.items.forEach(it => {
        const nm = RES_NAME[it.key];
        if (it.amount < it.typed) w.push(['amb', `${nm}: only ${fmt(it.can)} can leave ${esc(src.name)} (after the reserve), so that is what is sent.`]);
        if (it.wasted > 0) w.push(['bad', `${fmt(it.wasted)} ${nm.toLowerCase()} would not fit in ${esc(dst.name)} and is lost.`]);
        else if (it.dstAfter > D.facts[it.key].dst.capacity * .9 && it.amount > 0) w.push(['amb', `${esc(dst.name)} will be ${(it.dstAfter / D.facts[it.key].dst.capacity * 100).toFixed(0)} % full of ${nm.toLowerCase()}.`]);
    });
    const wf = D.facts.wine, wc = byKey.wine?.amount || 0, wineAfter = wf ? wf.src.stock - wc : 0;
    const wineBlock = pf.noWineOn !== false && !!wf && wc > 0 && leavesTooLittle(wineAfter, wf.src.use, pf.noWineBelowHours);
    if (wineBlock) w.push(['bad', `Rule: never send wine below ${pf.noWineBelowHours} h of own use (${esc(src.name)} would have ${fmtH(wineAfter / wf.src.use)}). Sending is off.`]);
    if (src.use > 0 && main.amount > 0 && srcAfter / src.use < 12) w.push(['amb', `${esc(src.name)} would hold only ${fmtH(srcAfter / src.use)} of its own use after sending.`]);
    if (src.safe && srcAfter < src.safe && main.amount > 0) w.push(['inf', `${esc(src.name)} drops below its safe amount (${fmt(src.safe)}). That part can be looted.`]);
    if (c.total > 0 && D.info) w.push(['inf', `On the road for ${formatDuration(tripSeconds(D))}${D.F ? ' (a freighter slows the whole fleet)' : ''}${D.info.loadingSpeed > 0 ? `, plus ${formatDuration(loadSeconds(D, c.total))} loading at the Trading Port (${D.info.loadingSpeed} goods/s).` : ', loading time not counted (the game gave no loading speed).'}`]);
    $('#tsWarn').innerHTML = w.map(x => `<div class="warn ${x[0]}">${x[1]}</div>`).join('');
    const goodsText = c.items.filter(i => i.amount > 0).map(i => `${fmt(i.amount)} ${RES_NAME[i.key].toLowerCase()}`).join(' + ') || 'nothing';
    const arr = D.info ? new Date(Date.now() + (tripSeconds(D) + loadSeconds(D, c.total)) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
    $('#tsResult').innerHTML = `<div class="chips"><span class="chip ${c.over > 0 ? '' : 'good'}"><i>cargo</i><b>${fmt(c.total)} of ${fmt(c.capacity)}</b></span><span class="chip"><i>goods</i><b>${goodsText}</b></span>${D.info ? `${D.info.loadingSpeed > 0 && c.total > 0 ? `<span class="chip"><i>loading</i><b>${formatDuration(loadSeconds(D, c.total))}</b></span>` : ''}<span class="chip"><i>trip</i><b>${formatDuration(tripSeconds(D))}</b></span><span class="chip"><i>arrives about</i><b>${arr}</b></span>` : ''}</div>`;
    const ok = !!D.info && c.total > 0 && c.over === 0 && !c.tooManyShips && (D.S + D.F) > 0 && !wineBlock && !D.busy;
    D.ov.querySelectorAll('[data-act="send"],[data-act="another"]').forEach(b => { b.disabled = !ok; });
    D.plan = c;
}

function onInput(e, D) {
    const t = e.target, pf = prefs(), n = Math.max(0, Math.floor(+t.value || 0));
    if (t.dataset.fl) { D[t.dataset.fl] = n; const i = D.ov.querySelector(`[data-fn="${t.dataset.fl}"]`); if (i) i.value = val(n); D.touched = true; trimToShips(D); }
    else if (t.dataset.fn) { D[t.dataset.fn] = n; const r = D.ov.querySelector(`[data-fl="${t.dataset.fn}"]`); if (r) r.value = n; D.touched = true; trimToShips(D); }
    else if (t.dataset.g) { D.goods[t.dataset.g] = n; D.touched = true; }
    else if (t.id === 'tsKeep') D.keep = n;
    else if (t.dataset.wr) { pf.noWineBelowHours = +t.value || 0; savePrefs(); }
    else if (t.dataset.p) { pf.reserves[t.dataset.p].value = n; savePrefs(); }
    else return;
    update(D);
}
// Changing the ships sets the main good to what the fleet carries (or all the town can spare); other goods stay as typed. Typing goods by hand is never changed.
function trimToShips(D) {
    const k = D.res, now = Math.floor(D.goods[k] || 0);
    const others = GOODS.reduce((a, g) => a + (g === k ? 0 : Math.min(Math.floor(D.goods[g] || 0), D.facts[g] ? canLeave(D, g) : 0)), 0);
    // the ships fill with the main good (up to what the town can spare), so more ships raise it and fewer ships lower it
    const next = trimMainToFleet({ main: canLeave(D, k), others, capacity: D.S * capS(D) + D.F * capF(D) });
    if (next !== now) { D.goods[k] = next; setField(D, `[data-g="${k}"]`, next); }
}
function setField(D, sel, v) { const el = D.ov.querySelector(sel); if (el) el.value = val(v); }
function onClick(e, D) {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, pf = prefs();
    if (act === 'close') return closeDialog();
    if (act === 'swap') return openDialog(D.res, D.dstId, D.srcId);
    if (act === 'wr') { pf.noWineOn = el.checked; savePrefs(); return update(D); }
    if (act === 'rv') { pf.reserves[el.dataset.k].on = el.checked; savePrefs(); return update(D); }
    if (act === 'send') return doSend(D, true);
    if (act === 'another') return doSend(D, false);
    if (act === 'fit') { pf.rounding = el.dataset.r; savePrefs(); D.touched = true; setShipsFromGoods(D); drawHelpers(D); drawFleet(D); return update(D); }
    if (act === 'h') { applyHelper(D, el.dataset.h); }
    else if (act === 'gzero') { D.goods[el.dataset.k] = 0; D.touched = true; }
    else if (act === 'gclear') { GOODS.forEach(k => { D.goods[k] = 0; }); D.S = 0; D.F = 0; D.touched = true; }
    else if (act === 'gmax') { D.goods[el.dataset.k] = canLeave(D, el.dataset.k); D.touched = true; }
    else if (act === 'groom') { const k = el.dataset.k, c = checkCargo(cargoArgs(D)); D.goods[k] = Math.min(canLeave(D, k), (D.goods[k] || 0) + c.room); D.touched = true; }
    else return;
    GOODS.forEach(k => setField(D, `[data-g="${k}"]`, D.goods[k]));
    drawFleet(D); update(D);
}

async function doSend(D, closeAfter) {
    const c = D.plan; if (!c || c.total <= 0 || !D.info || D.busy) return;
    D.busy = true; update(D);
    const cargo = Object.fromEntries(c.items.filter(i => i.amount > 0).map(i => [i.key, i.amount]));
    const r = await tnt.ikariam.do.transport.send({ srcId: D.srcId, dstId: D.dstId, cargo, ships: D.S, freighters: D.info.hasFreighterInput ? D.F : undefined, fields: D.info.fields });
    D.busy = false;
    noteShipsSent(D.info, D.S, D.F, r);
    bookSent(r, D.srcId, cargo);
    if (!r.ok) { toast(`TNT: not sent. ${r.text}`); return update(D); }
    const pf = prefs(), text = c.items.filter(i => i.amount > 0).map(i => `${fmt(i.amount)} ${RES_NAME[i.key].toLowerCase()}`).join(' + ');
    const fleet = `${D.S ? D.S + ' ship' + (D.S > 1 ? 's' : '') : ''}${D.S && D.F ? ' + ' : ''}${D.F ? D.F + ' freighter' + (D.F > 1 ? 's' : '') : ''}`;
    if (!D.F && D.S) { pf.last[`${D.res}|${D.srcId}|${D.dstId}`] = { ships: D.S }; savePrefs(); }
    toast(`Sent ${fleet} (${text}) ${D.src.name} → ${D.dst.name}. ${r.text}`);
    if (closeAfter) return closeDialog();
    // send another: read the route and the town numbers again
    D.touched = false;
    GOODS.forEach(k => { const a = townFacts(D.srcId, k), b = townFacts(D.dstId, k); if (a && b) { D.facts[k] = { src: a, dst: b }; D.goods[k] = 0; } });
    if (D.facts[D.res]) { D.src = D.facts[D.res].src; D.dst = D.facts[D.res].dst; }
    D.goods[D.res] = Math.min(500, canLeave(D, D.res)); D.S = 1; D.F = 0;
    drawGoods(D); drawHelpers(D); await loadRoute(D);
}

// Shift-drop: repeat the last amount of this route without the dialog
async function quickRepeat(res, srcId, dstId) {
    const last = prefs().last[`${res}|${srcId}|${dstId}`];
    if (!last) return false;
    const src = townFacts(srcId, res), dst = townFacts(dstId, res);
    if (!src || !dst) return false;
    let info; try { info = applyLedger(await tnt.ikariam.do.transport.prepare(srcId, dstId)); } catch (e) { toast('TNT: the route could not be read.'); return true; }
    const pf = prefs(), cap = info.shipCapacity || 500;
    const p = planShipment({ mode: 'ships', p: { ships: last.ships }, shipCap: cap, freeShips: info.freeShips ?? 0, src, dst, reserves: pf.reserves });
    if (p.n <= 0) { toast('TNT: nothing to send now (no free ships or the reserve is in the way).'); return true; }
    if (res === 'wine' && pf.noWineOn !== false && leavesTooLittle(p.srcAfter, src.use, pf.noWineBelowHours)) { toast(`TNT: wine rule stops this (would leave ${src.name} below ${pf.noWineBelowHours} h of own use).`); return true; }
    const r = await tnt.ikariam.do.transport.send({ srcId, dstId, cargo: { [res]: p.goods }, ships: p.n, fields: info.fields });
    noteShipsSent(info, p.n, 0, r);
    bookSent(r, srcId, { [res]: p.goods });
    toast(r.ok ? `Sent ${p.n} ship${p.n > 1 ? 's' : ''} (${fmt(p.goods)} ${RES_NAME[res].toLowerCase()}) ${src.name} → ${dst.name}.` : `TNT: not sent. ${r.text}`);
    return true;
}

// ---- drag and drop on the resource table ----
function bind() {
    const on = (name, fn) => { document.addEventListener(name, fn); state.handlers.push([name, fn]); };
    const cellOf = (e) => (e.target && e.target.closest ? e.target.closest(CELL) : null);
    const clear = () => document.querySelectorAll('td.tnt_ship_ok,td.tnt_ship_no').forEach(td => td.classList.remove('tnt_ship_ok', 'tnt_ship_no'));
    // the table is rebuilt often, so cells are made draggable when the pointer reaches them
    on('mouseover', (e) => { const td = cellOf(e); if (td && td.getAttribute('draggable') !== 'true') td.setAttribute('draggable', 'true'); });
    on('dragstart', (e) => {
        const td = cellOf(e); if (!td) return;
        state.drag = { res: td.dataset.resource, cityId: Number(td.dataset.cityId) };
        try { e.dataTransfer.setData('text/plain', 'tnt-ship'); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* ignore */ }
    });
    on('dragover', (e) => {
        if (!state.drag) return;
        const td = cellOf(e); if (!td) return;
        clear();
        const ok = td.dataset.resource === state.drag.res && Number(td.dataset.cityId) !== state.drag.cityId;
        td.classList.add(ok ? 'tnt_ship_ok' : 'tnt_ship_no');
        if (ok) e.preventDefault();
    });
    on('dragend', () => { state.drag = null; clear(); });
    on('drop', (e) => {
        const d = state.drag; state.drag = null; clear();
        const td = cellOf(e); if (!d || !td) return;
        const res = td.dataset.resource, dstId = Number(td.dataset.cityId);
        if (res !== d.res || dstId === d.cityId || !RESOURCE_KEYS.includes(res)) return;
        e.preventDefault();
        if (e.shiftKey && tnt.settings.get('shippingShiftDrop', true) !== false) { quickRepeat(res, d.cityId, dstId).then(done => { if (!done) openDialog(res, d.cityId, dstId); }); return; }
        openDialog(res, d.cityId, dstId);
    });
}

// ---- drag and drop on the island view (Ronny, 2027-01-01): drag one of your towns onto another and the same dialog opens ----
// Pointer events, not HTML drag and drop: the game's island map is dragged with the mouse, and cancelling the press on an own town keeps
// the map still while a plain click still opens the town.
const ownTown = (spot) => (spot && tnt.data.storage.city?.[spot.id] ? spot : null);
function bindIsland() {
    const on = (name, fn) => { document.addEventListener(name, fn, true); state.handlers.push([name, fn, true]); };
    let drag = null, lit = null;
    const light = (el) => { if (lit === el) return; if (lit) lit.style.filter = ''; lit = el; if (el) el.style.filter = 'brightness(1.35)'; };
    const end = () => { drag?.ghost?.remove(); drag = null; light(null); };
    on('pointerdown', (e) => {
        end();
        if (e.button !== 0 || !isIslandView() || e.target.closest?.('.tnt_world_btn')) return;
        const from = ownTown(spotOf(e.target));
        if (!from) return;
        e.preventDefault();
        drag = { from, x: e.clientX, y: e.clientY, ghost: null };
    });
    on('dragstart', (e) => { if (drag) e.preventDefault(); });   // the browser's own drag of the town's picture or link
    on('pointermove', (e) => {
        if (!drag) return;
        if (!e.buttons) return end();
        if (!drag.ghost) {
            if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
            const g = drag.ghost = document.createElement('div');
            g.className = 'tnt_ship_ghost';
            g.textContent = `${drag.from.name} → send goods`;
            g.style.cssText = 'position:fixed;z-index:100000002;pointer-events:none;padding:1px 8px;border:1px solid #542c0f;border-radius:8px;background:#fdf7dd;color:#000;font:bold 11px/15px Arial,sans-serif;white-space:nowrap;box-shadow:1px 1px 3px rgba(0,0,0,.5);';
            document.body.appendChild(g);
        }
        drag.ghost.style.left = `${e.clientX + 12}px`;
        drag.ghost.style.top = `${e.clientY + 8}px`;
        const to = nearestSpot(e.clientX, e.clientY);
        light(to && to.id !== drag.from.id ? to.el : null);
    });
    on('pointerup', (e) => {
        if (!drag) return;
        const { from, ghost } = drag;
        end();
        if (!ghost) return;   // a plain click: the game opens the town as usual
        // the click that follows a drag back onto the same town must not open it
        const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
        document.addEventListener('click', eat, true);
        setTimeout(() => document.removeEventListener('click', eat, true), 0);
        const to = nearestSpot(e.clientX, e.clientY);
        if (!to || to.id === from.id) return;
        if (!ownTown(to)) { css(); toast('TNT: goods can only be dragged to your own towns.'); return; }
        const res = goodFile(tnt.data.storage.city[from.id].producedTradegood) || 'wood';
        setTimeout(() => {
            if (e.shiftKey && tnt.settings.get('shippingShiftDrop', true) !== false) quickRepeat(res, from.id, to.id).then(done => { if (!done) openDialog(res, from.id, to.id); });
            else openDialog(res, from.id, to.id);
        }, 0);
    });
    on('pointercancel', end);
    on('keydown', (e) => { if (e.key === 'Escape') end(); });
}

export const shippingModule = {
    id: 'shipping',
    name: 'Shipping',
    description: 'Drag a resource number onto the same resource of another town to send goods, or one of your towns onto another on the island view (dialog with ships, fill target, keep in source, reserve rules)',
    init() { bind(); bindIsland(); },
    destroy() { state.handlers.forEach(([n, f, capture]) => document.removeEventListener(n, f, capture)); state.handlers = []; closeDialog(); }
};
tnt.core.modules.register(shippingModule);
