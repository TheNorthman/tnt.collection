import { tnt } from '../../core/tnt.js';
import { planShipment, leavesTooLittle, reserveOf } from '../../shared/shipMath.js';
import { resourceFacts, RESOURCE_KEYS } from '../../shared/resourceInfo.js';
import { warehouseSafe } from '../../shared/cityFacts.js';
import { formatDuration } from '../../shared/resourceInfo.js';
import { FREIGHTER_SLOWDOWN } from '../../ikariam/transport.js';
import { TIP_COLORS as C } from '../../shared/tipFormat.js';
// shipping.js: drag a resource cell of one town onto the same resource cell of another town and a dialog asks how many ships to send.
// The amount modes and reserve options are the ones Ronny picked on the mockup (2026-12-18, mockups/shipping-dialog.html).
// The real send is done by tnt.ikariam.do.transport; with the option "dry run" (default on) nothing is sent.

const RES_NAME = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal', sulfur: 'Sulphur' };
const RES_INDEX = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
const CELL = 'td[data-tooltip-section="resource"][data-tooltip-context="cell"][data-resource][data-city-id]';
const DEFAULT_PREFS = { rounding: 'nearest', reserves: { fixed: { on: true, value: 2000 }, pct: { on: false, value: 10 }, hours: { on: true, value: 6 }, queue: { on: true }, safe: { on: false } }, noWineBelowHours: 1, lastMode: {}, last: {} };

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
const isDryRun = () => tnt.settings.get('shippingDryRun', true) !== false;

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
    const city = tnt.data.storage.city?.[cityId];
    if (!city) return null;
    const f = resourceFacts(city, key);
    const stock = f.estimate !== null ? f.estimate : (f.stock ?? 0);
    return { id: cityId, name: city.name || `#${cityId}`, stock: Math.floor(stock), capacity: f.capacity ?? 0, use: key === 'wine' && Number.isFinite(f.wineSpending) ? f.wineSpending : 0, safe: warehouseSafe(city) ?? 0, queue: nextUpgradeCost(cityId, city, key), building: Object.values(city.buildings || {}).flat().some(b => b && b.underConstruction) };
}

// ---- the dialog ----
const MODE_GROUPS = [['ships', 'Ships', ['ships', 'quick', 'all']], ['goal', 'By goal', ['fill', 'keep']]];
const grpOf = (m) => MODE_GROUPS.find(g => g[2].includes(m));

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
.tsd .xrow{display:flex;align-items:center;gap:8px;margin:2px 0}.tsd .xrow .xn{width:90px}.tsd .xrow input{width:80px}.tsd .xrow button{padding:1px 8px}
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


function openDialog(res, srcId, dstId) {
    const src = townFacts(srcId, res), dst = townFacts(dstId, res);
    if (!src || !dst) { toast('TNT: no data for these towns yet. Visit them once so the table has numbers.'); return; }
    css(); closeDialog();
    const pf = prefs();
    const lastMode = pf.lastMode[res];
    const D = { res, srcId, dstId, src, dst, info: null, infoError: null, mode: ['ships', 'quick', 'all', 'fill', 'keep'].includes(lastMode) ? lastMode : 'ships', ships: 1, quickPct: 50, keep: 5000, busy: false, kind: 'ships', extra: {} };
    D.facts = {};
    RESOURCE_KEYS.forEach(k => { const a = k === res ? src : townFacts(srcId, k), b = k === res ? dst : townFacts(dstId, k); if (a && b) D.facts[k] = { src: a, dst: b }; if (k !== res) D.extra[k] = 0; });
    state.dlg = D;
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
    try { D.info = await tnt.ikariam.do.transport.prepare(D.srcId, D.dstId); }
    catch (e) { D.infoError = e.message || 'route could not be read'; }
    if (D.info && D.info.freeFreighters > 0) tnt.core.debug?.log?.(`[TNT] shipping: freighter inputs of the transport form: ${JSON.stringify(D.info.freighterInputs)}`, 2);
    if (state.dlg === D) { if (D.info && Number.isFinite(D.info.freeShips)) D.ships = Math.min(Math.max(D.ships, 0), freeShips(D)); drawKind(D); update(D); drawMode(D); }
}

const isFr = (D) => D.kind === 'freighters';
const unit = (D, n = 2) => (isFr(D) ? 'freighter' : 'ship') + (n === 1 ? '' : 's');
const freeShips = (D) => (isFr(D) ? (D.info?.freeFreighters ?? 0) : (D.info && Number.isFinite(D.info.freeShips) ? D.info.freeShips : (tnt.ikariam.get.military.transporters()?.free ?? 0)));
const shipCap = (D) => (isFr(D) ? (D.info?.freighterCapacity || 50000) : (D.info?.shipCapacity || 500));
const tripSeconds = (D) => (D.info ? (isFr(D) ? D.info.freighterJourneySeconds : D.info.journeySeconds) : null);

function plan(D) {
    const pf = prefs();
    const extras = Object.keys(D.extra).filter(k => D.facts[k]).map(k => ({ key: k, amount: D.extra[k], src: D.facts[k].src }));
    return planShipment({ mode: D.mode, p: { ships: D.ships, quickPct: D.quickPct, lastShips: pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships, keep: D.keep }, rounding: pf.rounding, shipCap: shipCap(D), freeShips: freeShips(D), src: D.src, dst: D.dst, reserves: pf.reserves, extras });
}

function render(D) {
    const pf = prefs(), dry = isDryRun();
    D.ov.innerHTML = `<div class="tsd" role="dialog" aria-label="Send goods">
      <div class="hd">${tnt.dataCollector.getIcon(RES_INDEX[D.res])}<span class="ti">Send ${RES_NAME[D.res]}: ${esc(D.src.name)} → ${esc(D.dst.name)}</span><span class="big" id="tsBig"></span><span class="x" data-act="close" title="Close">✕</span></div>
      <div class="bd">
        <div class="towns" id="tsTowns"></div>
        <div class="sec">How many?</div>
        <div class="ctl" id="tsKind"></div>
        <div class="tabs" id="tsTabs"></div>
        <div class="mode" id="tsMode"></div>
        <div id="tsRound"></div>
        <div class="sec">Also send in the same transport <span style="text-transform:none;letter-spacing:0">(shares the ships; whole ships, any room left is shown)</span></div>
        <div class="xrows" id="tsExtras"></div>
        <div class="sec">Keep in ${esc(D.src.name)} <span style="text-transform:none;letter-spacing:0">(the biggest ticked reserve counts)</span></div>
        <div class="resv" id="tsResv"></div>
        <div id="tsWarn"></div>
        <div id="tsResult"></div>
      </div>
      <div class="ft"><span class="small m" id="tsNote">${dry ? 'Dry run is on (Options, World tab): nothing is really sent.' : ''}</span><span class="sp"></span><button data-act="close">Cancel</button><button class="pri" data-act="another">${dry ? 'Dry run, then another' : 'Send, then another'}</button><button class="pri" data-act="send">${dry ? 'Dry run' : 'Send'}</button></div></div>`;
    drawTabs(D); drawMode(D); drawReserve(D); drawExtras(D); update(D);
}
function drawKind(D) {
    const el = D.ov.querySelector('#tsKind');
    const fr = D.info && D.info.maxFreighters !== 0 && D.info.freeFreighters > 0;
    el.style.display = fr ? '' : 'none';
    el.innerHTML = fr ? `<span class="small m">Ship type</span><button data-act="kind" data-k="ships" class="${D.kind === 'ships' ? 'on' : ''}">Merchant ships (${D.info.shipCapacity} each)</button><button data-act="kind" data-k="freighters" class="${D.kind === 'freighters' ? 'on' : ''}">Freighters (${fmt(D.info.freighterCapacity)} each, ${FREIGHTER_SLOWDOWN}× slower)</button>` : '';
}
function drawTabs(D) {
    D.ov.querySelector('#tsTabs').innerHTML = MODE_GROUPS.map(g => `<span class="tab ${grpOf(D.mode) === g ? 'on' : ''}" data-act="tab" data-g="${g[0]}">${g[1]}</span>`).join('');
}
function drawMode(D) {
    const pf = prefs(), m = D.mode, el = D.ov.querySelector('#tsMode'), g = grpOf(m);
    const lastN = pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships;
    let h = '';
    if (g[0] === 'ships') {
        h += `<div class="ctl"><button class="step" data-act="step" data-n="-10">−10</button><button class="step" data-act="step" data-n="-1">−</button><input type="number" id="tsShips" min="0" value="${D.ships}"><button class="step" data-act="step" data-n="1">+</button><button class="step" data-act="step" data-n="10">+10</button><input type="range" id="tsRange" min="0" max="${Math.max(1, freeShips(D))}" value="${D.ships}"><span class="small m">${freeShips(D)} free</span></div>`;
        h += `<div class="ctl" style="margin-top:6px">${[25, 50, 75].map(p => `<button data-act="quick" data-q="${p}" class="${m === 'quick' && D.quickPct === p ? 'on' : ''}">${p} %</button>`).join('')}<button data-act="all" class="${m === 'all' ? 'on' : ''}" title="All free ships, or every ship the spare goods fill">Max (everything free)</button><button data-act="quick" data-q="last" class="${m === 'quick' && D.quickPct === 'last' ? 'on' : ''}" ${lastN && !isFr(D) ? '' : 'disabled'}>Last: ${lastN ? lastN + ' ships' : 'none yet'}</button></div>`;
    } else {
        h += `<div class="ctl" style="margin-bottom:6px"><label><input type="radio" name="tsSub" data-act="sub" data-m="fill" ${m === 'fill' ? 'checked' : ''}> Fill target</label>&nbsp;&nbsp;<label><input type="radio" name="tsSub" data-act="sub" data-m="keep" ${m === 'keep' ? 'checked' : ''}> Keep in source</label></div>`;
        if (m === 'keep') h += `<div class="ctl"><span>Source keeps</span><input type="number" id="tsKeep" min="0" value="${D.keep}"><span class="small m">of ${fmt(D.src.stock)} in stock</span></div>`;
        else h += `<div class="small m">Enough ships to fill the target warehouse.</div>`;
    }
    h += `<div class="small m" id="tsDesc" style="margin-top:4px"></div>`;
    el.innerHTML = h;
}
function drawExtras(D) {
    D.ov.querySelector('#tsExtras').innerHTML = Object.keys(D.extra).map(k => D.facts[k] ? `<div class="xrow"><span class="xn">${tnt.dataCollector.getIcon(RES_INDEX[k])} ${RES_NAME[k]}</span><input type="number" min="0" data-x="${k}" value="${D.extra[k] || ''}" placeholder="0"><button data-act="xmax" data-k="${k}" title="Everything this town can spare">max</button><button data-act="xroom" data-k="${k}" title="Fill the room left in the ships">+ room</button><span class="small m" id="tsX_${k}"></span></div>` : '').join('');
}
function drawReserve(D) {
    const r = prefs().reserves;
    const row = (k, lab, inp) => `<label><input type="checkbox" data-act="rv" data-k="${k}" ${r[k].on ? 'checked' : ''}> ${lab} ${inp || ''}</label><span class="v" data-rvv="${k}"></span>`;
    D.ov.querySelector('#tsResv').innerHTML =
        row('fixed', 'Fixed', `<input type="number" data-p="fixed" min="0" value="${r.fixed.value}">`) +
        row('pct', 'Percent of warehouse', `<input type="number" data-p="pct" min="0" max="100" value="${r.pct.value}"> %`) +
        row('hours', 'Hours of own use', `<input type="number" data-p="hours" min="0" value="${r.hours.value}"> h <span class="small m">(wine only, other goods are not tracked)</span>`) +
        row('queue', 'Next upgrade', '<span class="small m">(cheapest next level that needs this)</span>') +
        row('safe', 'Safe amount (can not be looted)', '') +
        `<b>Reserve kept</b><span class="v" id="tsRvTot"></span>`;
}

function update(D) {
    if (state.dlg !== D) return;
    const pf = prefs(), $ = (s) => D.ov.querySelector(s);
    const w = [];
    const c = plan(D), { src, dst } = D;
    const free = freeShips(D);
    $('#tsBig').textContent = `${c.n} ${unit(D, c.n)} · ${fmt(c.goods)}`;
    const town = (t, after, isSrc) => `<div class="town"><div class="n"><span>${esc(t.name)}</span><span class="small m">${isSrc ? 'source' : 'target'}</span></div>${bar(t.stock, t.capacity, after, isSrc ? (after < t.capacity * .1 ? 'bad' : '') : (after > t.capacity ? 'bad' : after > t.capacity * .9 ? 'warn' : ''), isSrc ? c.reserve : 0)}<div class="rowf"><span class="m">Now</span><b>${fmt(t.stock)}</b></div><div class="rowf"><span class="m">After trip</span><b>${fmt(after)}</b></div>${t.use > 0 ? `<div class="rowf"><span class="m">Own use</span><span>${fmt(t.use)}/h · lasts ${fmtH(after / t.use)}</span></div>` : ''}</div>`;
    $('#tsTowns').innerHTML = town(src, c.srcAfter, true) + `<div class="arrow" data-act="swap" title="Swap direction">⇄</div>` + town(dst, c.dstAfter, false);
    const desc = $('#tsDesc');
    if (desc) desc.textContent = D.mode === 'fill' ? `Target has ${fmt(c.space)} free space.` : D.mode === 'keep' ? `Source keeps ${fmt(D.keep)}.` : D.mode === 'quick' ? (D.quickPct === 'last' ? 'Last amount sent on this route.' : `${D.quickPct} % of the most you can send now.`) : D.mode === 'all' ? (free <= c.maxByGoods ? 'Limited by free ships.' : 'Limited by the goods after the reserve.') : '';
    // reserve
    c.items.forEach(() => {});
    D.ov.querySelectorAll('[data-rvv]').forEach(el => {
        const k = el.dataset.rvv, item = c.items.find(i => i.key === k);
        const v = item ? item.value : (k === 'safe' ? src.safe : k === 'queue' ? src.queue : k === 'fixed' ? pf.reserves.fixed.value : k === 'pct' ? src.capacity * pf.reserves.pct.value / 100 : src.use * pf.reserves.hours.value);
        el.textContent = fmt(v); el.className = 'v' + (c.bindKey === k ? ' bind' : '');
    });
    $('#tsRvTot').textContent = `${fmt(c.reserve)}  (${fmt(c.avail)} can leave · ${c.maxByGoods} ${unit(D)} of goods)`;
    // rounding
    const diff = c.leftover;
    $('#tsRound').innerHTML = D.mode === 'ships' ? '' : `<div class="sec">Rounding to whole ships</div><div class="ctl"><span class="chip"><i>wanted</i><b>${fmt(c.wantTotal)}</b></span>→<span class="chip"><i>sent</i><b>${c.n} × ${shipCap(D)} = ${fmt(c.goods)}</b></span><span class="chip ${diff > 0 ? 'est' : ''}"><i>${diff >= 0 ? 'extra' : 'short'}</i><b>${fmt(Math.abs(diff))}</b></span><span style="margin-left:auto" class="ctl">${['nearest', 'up', 'down'].map(r => `<button data-act="round" data-r="${r}" class="${pf.rounding === r ? 'on' : ''}">${{ nearest: 'Nearest', up: 'Up ▲', down: 'Down ▼' }[r]}</button>`).join('')}</span></div><div class="small m">Exact amount would need ${c.ratio.toFixed(2)} ${unit(D)}.${c.cappedBy ? ' Capped by ' + c.cappedBy + '.' : ''}</div>`;
    // warnings
    const cargoOf = (k) => (k === D.res ? c.mainGoods : (c.extraGoods[k] || 0));
    const wf = D.facts.wine, wineAfter = wf ? wf.src.stock - cargoOf('wine') : 0;
    const wineBlock = !!wf && cargoOf('wine') > 0 && leavesTooLittle(wineAfter, wf.src.use, pf.noWineBelowHours);
    // the other goods of the transport: what the town can spare, and where they would land
    Object.keys(D.extra).forEach(k => {
        const f = D.facts[k], el = $(`#tsX_${k}`); if (!f || !el) return;
        const can = Math.max(0, f.src.stock - reserveOf(f.src, pf.reserves).reserve), amt = c.extraGoods[k] || 0;
        el.textContent = `can leave ${fmt(can)}${amt ? ` · ${esc(dst.name)} gets ${fmt(f.dst.stock)} → ${fmt(f.dst.stock + amt)} of ${fmt(f.dst.capacity)}` : ''}`;
        if (amt > 0 && f.dst.stock + amt > f.dst.capacity) w.push(['bad', `${fmt(f.dst.stock + amt - f.dst.capacity)} ${RES_NAME[k].toLowerCase()} would not fit in ${esc(dst.name)}.`]);
        if (amt > 0 && D.extra[k] > can) w.push(['amb', `${RES_NAME[k]}: only ${fmt(can)} can leave ${esc(src.name)} (after the reserve), so that is what is sent.`]);
    });
    if (D.infoError) w.push(['bad', `The route could not be read from the game (${esc(D.infoError)}). Sending is off.`]);
    else if (!D.info) w.push(['inf', 'Reading the route from the game…']);
    if (D.info && free <= 0) w.push(['bad', `No free ${unit(D)}.`]);
    if (isFr(D)) w.push(['amb', `Freighters sail ${FREIGHTER_SLOWDOWN} times slower (trip time worked out with the game's own formula). Only freighters are sent, no merchant ships are added.`]);
    if (D.info && c.n === 0 && free > 0) w.push(['amb', c.maxShips === 0 ? 'The reserve and the stock leave less than one shipload to send.' : 'The chosen amount is less than half a ship.']);
    if (c.cappedBy) w.push(['amb', `Wanted ${c.ratio.toFixed(1)} ${unit(D)}, capped at ${c.maxShips} by ${c.cappedBy}.`]);
    if (c.space <= 0) w.push(['bad', `${esc(dst.name)} warehouse is already full: everything sent would be wasted.`]);
    else if (c.wasted > 0) w.push(['bad', `${fmt(c.wasted)} would not fit in ${esc(dst.name)} and is lost.`]);
    else if (dst.capacity && c.dstAfter > dst.capacity * .9) w.push(['amb', `${esc(dst.name)} will be ${(c.dstAfter / dst.capacity * 100).toFixed(0)} % full after arrival.`]);
    if (src.use > 0 && c.mainGoods > 0 && c.srcAfter / src.use < 12) w.push(['amb', `${esc(src.name)} would hold only ${fmtH(c.srcAfter / src.use)} of its own use after sending.`]);
    if (wineBlock) w.push(['bad', `Rule: never send wine below ${pf.noWineBelowHours} h of own use (${esc(src.name)} would have ${fmtH(wineAfter / wf.src.use)}). Sending is off.`]);
    if (!c.fits) w.push(['bad', 'The extra goods need more ships than are free. Lower an amount or free some ships.']);
    if (src.safe && c.srcAfter < src.safe && c.mainGoods > 0) w.push(['inf', `${esc(src.name)} drops below its safe amount (${fmt(src.safe)}). That part can be looted.`]);
    if (c.goods > 0 && D.info) w.push(['inf', `The goods are on the road for ${formatDuration(tripSeconds(D))} (loading time not counted).`]);
    $('#tsWarn').innerHTML = w.map(x => `<div class="warn ${x[0]}">${x[1]}</div>`).join('');
    const arr = D.info ? new Date(Date.now() + tripSeconds(D) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
    $('#tsResult').innerHTML = `<div class="chips"><span class="chip good"><i>${unit(D)}</i><b>${c.n} of ${free} free</b></span><span class="chip"><i>goods</i><b>${[`${fmt(c.mainGoods)} ${RES_NAME[D.res].toLowerCase()}`, ...Object.entries(c.extraGoods).map(([k, v]) => `${fmt(v)} ${RES_NAME[k].toLowerCase()}`)].join(' + ')}</b></span>${c.room > 0 && c.n > 0 ? `<span class="chip est"><i>room left</i><b>${fmt(c.room)}</b></span>` : ''}${D.info ? `<span class="chip"><i>trip</i><b>${formatDuration(tripSeconds(D))}</b></span><span class="chip"><i>arrives about</i><b>${arr}</b></span>` : ''}</div>`;
    const ok = !!D.info && c.n > 0 && !wineBlock && !D.busy && c.fits;
    D.ov.querySelectorAll('[data-act="send"],[data-act="another"]').forEach(b => { b.disabled = !ok; });
    D.plan = c;
}

function onInput(e, D) {
    const t = e.target, pf = prefs();
    if (t.id === 'tsShips') { D.mode = 'ships'; D.ships = Math.max(0, Math.floor(+t.value || 0)); const r = D.ov.querySelector('#tsRange'); if (r) r.value = D.ships; clearQuick(D); }
    else if (t.id === 'tsRange') { D.mode = 'ships'; D.ships = +t.value; const n = D.ov.querySelector('#tsShips'); if (n) n.value = D.ships; clearQuick(D); }
    else if (t.dataset && t.dataset.x) { D.extra[t.dataset.x] = Math.max(0, Math.floor(+t.value || 0)); }
    else if (t.id === 'tsKeep') D.keep = Math.max(0, +t.value || 0);
    else if (t.dataset && t.dataset.p) { pf.reserves[t.dataset.p].value = Math.max(0, +t.value || 0); savePrefs(); }
    else return;
    update(D);
}
const clearQuick = (D) => D.ov.querySelectorAll('[data-act="quick"],[data-act="all"]').forEach(b => b.classList.remove('on'));

function onClick(e, D) {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, pf = prefs();
    if (act === 'close') return closeDialog();
    if (act === 'tab') { const g = MODE_GROUPS.find(x => x[0] === el.dataset.g); if (grpOf(D.mode) !== g) D.mode = g[2][0] === 'quick' ? 'ships' : g[2][0]; remember(D); drawTabs(D); drawMode(D); return update(D); }
    if (act === 'step') { D.mode = 'ships'; D.ships = Math.max(0, D.ships + +el.dataset.n); const a = D.ov.querySelector('#tsShips'), r = D.ov.querySelector('#tsRange'); if (a) a.value = D.ships; if (r) r.value = D.ships; clearQuick(D); remember(D); return update(D); }
    if (act === 'quick') { D.mode = 'quick'; D.quickPct = el.dataset.q === 'last' ? 'last' : +el.dataset.q; remember(D); drawMode(D); return update(D); }
    if (act === 'all') { D.mode = 'all'; remember(D); drawMode(D); return update(D); }
    if (act === 'sub') { D.mode = el.dataset.m; remember(D); drawMode(D); return update(D); }
    if (act === 'round') { pf.rounding = el.dataset.r; savePrefs(); return update(D); }
    if (act === 'rv') { pf.reserves[el.dataset.k].on = el.checked; savePrefs(); return update(D); }
    if (act === 'kind') { D.kind = el.dataset.k; D.ships = Math.min(D.ships, freeShips(D)); drawKind(D); drawMode(D); return update(D); }
    if (act === 'xmax' || act === 'xroom') {
        const k = el.dataset.k, f = D.facts[k], can = Math.floor(Math.max(0, f.src.stock - reserveOf(f.src, pf.reserves).reserve));
        const c0 = plan(D);
        D.extra[k] = act === 'xmax' ? can : Math.min(can, (D.extra[k] || 0) + c0.room);
        const inp = D.ov.querySelector(`[data-x="${k}"]`); if (inp) inp.value = D.extra[k] || '';
        return update(D);
    }
    if (act === 'swap') return openDialog(D.res, D.dstId, D.srcId);
    if (act === 'send') return doSend(D, true);
    if (act === 'another') return doSend(D, false);
}
function remember(D) { const pf = prefs(); pf.lastMode[D.res] = D.mode; savePrefs(); }

const cargoText = (D, c) => [`${fmt(c.mainGoods)} ${RES_NAME[D.res].toLowerCase()}`, ...Object.entries(c.extraGoods).map(([k, v]) => `${fmt(v)} ${RES_NAME[k].toLowerCase()}`)].join(' + ');
async function doSend(D, closeAfter) {
    const c = D.plan; if (!c || c.n <= 0 || !D.info || D.busy) return;
    D.busy = true; update(D);
    const dry = isDryRun();
    const r = await tnt.ikariam.do.transport.send({ srcId: D.srcId, dstId: D.dstId, cargo: { [D.res]: c.mainGoods, ...c.extraGoods }, ships: isFr(D) ? 0 : c.n, freighters: D.info.hasFreighterInput ? (isFr(D) ? c.n : 0) : undefined, fields: D.info.fields, dryRun: dry });
    D.busy = false;
    if (!r.ok) { toast(`TNT: not sent. ${r.text}`); return update(D); }
    const pf = prefs();
    if (!isFr(D)) { pf.last[`${D.res}|${D.srcId}|${D.dstId}`] = { mode: D.mode, ships: c.n }; savePrefs(); }
    toast(dry ? `TNT dry run: would send ${c.n} ${unit(D, c.n)} (${cargoText(D, c)}) ${D.src.name} → ${D.dst.name}. Nothing was sent.` : `Sent ${c.n} ${unit(D, c.n)} (${cargoText(D, c)}) ${D.src.name} → ${D.dst.name}. ${r.text}`);
    if (dry) tnt.core.debug?.log?.(`[TNT] shipping dry-run body: ${r.body}`, 3);
    if (closeAfter) return closeDialog();
    // send another: read the route and the town numbers again
    if (!dry) { D.src = townFacts(D.srcId, D.res) || D.src; D.dst = townFacts(D.dstId, D.res) || D.dst; }
    Object.keys(D.extra).forEach(k => { D.extra[k] = 0; }); D.facts = {}; ['wood', 'wine', 'marble', 'crystal', 'sulfur'].forEach(k => { const a = townFacts(D.srcId, k), b = townFacts(D.dstId, k); if (a && b) D.facts[k] = { src: a, dst: b }; }); if (D.facts[D.res]) { D.src = D.facts[D.res].src; D.dst = D.facts[D.res].dst; }
    drawExtras(D);
    await loadRoute(D);
}

// Shift-drop: repeat the last amount of this route without the dialog
async function quickRepeat(res, srcId, dstId) {
    const last = prefs().last[`${res}|${srcId}|${dstId}`];
    if (!last) return false;
    const src = townFacts(srcId, res), dst = townFacts(dstId, res);
    if (!src || !dst) return false;
    let info; try { info = await tnt.ikariam.do.transport.prepare(srcId, dstId); } catch (e) { toast('TNT: the route could not be read.'); return true; }
    const pf = prefs(), cap = info.shipCapacity || 500;
    const p = planShipment({ mode: 'ships', p: { ships: last.ships }, shipCap: cap, freeShips: info.freeShips ?? 0, src, dst, reserves: pf.reserves });
    if (p.n <= 0) { toast('TNT: nothing to send now (no free ships or the reserve is in the way).'); return true; }
    if (res === 'wine' && leavesTooLittle(p.srcAfter, src.use, pf.noWineBelowHours)) { toast(`TNT: wine rule stops this (would leave ${src.name} below ${pf.noWineBelowHours} h of own use).`); return true; }
    const dry = isDryRun();
    const r = await tnt.ikariam.do.transport.send({ srcId, dstId, cargo: { [res]: p.goods }, ships: p.n, fields: info.fields, dryRun: dry });
    toast(r.ok ? `${dry ? 'TNT dry run: would send' : 'Sent'} ${p.n} ship${p.n > 1 ? 's' : ''} (${fmt(p.goods)} ${RES_NAME[res].toLowerCase()}) ${src.name} → ${dst.name}.${dry ? ' Nothing was sent.' : ''}` : `TNT: not sent. ${r.text}`);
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

export const shippingModule = {
    id: 'shipping',
    name: 'Shipping',
    description: 'Drag a resource number onto the same resource of another town to send goods (dialog with ships, fill target, keep in source, reserve rules)',
    init() { bind(); },
    destroy() { state.handlers.forEach(([n, f]) => document.removeEventListener(n, f)); state.handlers = []; closeDialog(); }
};
tnt.core.modules.register(shippingModule);
export const _test = { townFacts };
