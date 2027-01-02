// cellTips.js: tooltips of the Resources table cells that had none (city, population, citizens, army, navy, group headers, total row,
// finances) and the extras of the resource cell (safe / lootable, wine runs out, who produces what this town lacks).
// Mockup and decisions: project files mockups/resource-tooltips.html, agreed with Ronny 2026-12-16. Layout B (tipFormat.js).
import { tnt } from '../../core/tnt.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';
import { unitStatus } from '../../shared/unitAvailability.js';
import { groupMaxDamage, groupTotals, unitMaxDamage } from '../../shared/damage.js';
import { TNT_RESEARCH } from '../../ikariam/static/research.js';
import { researchPlan } from '../../shared/researchPlan.js';
import { TNT_UNIT_STATS } from '../../ikariam/static/unitStats.js';
import { icon, cityLabel } from '../../shared/icons.js';
import { goodOfTownId } from '../../shared/townGood.js';
import { TNT_BUILDING_INFO } from '../../shared/buildingInfo.js';
import { moodFace, empireMood, faceImg, MOOD_FACES } from '../../shared/mood.js';
import { tip, chip, bar, zoneBar, segBar, iconBar, frame, housingBar, housingPct, fmt, TIP_COLORS } from '../../shared/tipFormat.js';
import { RESOURCE_KEYS, TRADEGOOD_KEYS, formatDuration, productionPerSecond, resourceFacts } from '../../shared/resourceInfo.js';
import { warehouseSafe, wineOutlook } from '../../shared/cityFacts.js';
import { buildingLevel } from '../../shared/unitAvailability.js';
import { incomingTo, cargoTotals, journeyProgress, routeKey, routesWithEstimates } from '../../shared/incoming.js';
import { growthOf } from '../../shared/growth.js';
import { troopsTo, unitIconUrl } from '../../ikariam/troopView.js';
import { pendingUnits } from '../../shared/trainingQueue.js';
import { fullSet, forceBoxes, FULL_FORCES } from '../../shared/fullForce.js';
import { predict } from '../../shared/battleSim.js';
import { town, towns } from '../resourceOverview/towns.js';
import { comparedTown, abroadBox } from '../resourceOverview/abroadList.js';

const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Wine runway bar (full = 14 days; red under 1 day, orange 1 to 7, green over 7), shared by the resource and the town tooltip
const RES_INDEX = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
const RES_NAME = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal Glass', sulfur: 'Sulfur' };
const GREEN = '#7cc47c', RED = '#ea6b62', YELLOW = '#f2c744', BLUE = '#8fb8e0', PURPLE = '#b79ad6', ORANGE = '#f0a35e', GREY = 'rgba(120,120,120,.35)';
const bold = (t, col) => `<b style="color:${col || '#000'} !important;">${t}</b>`;
const ic = (i) => tnt.dataCollector.getIcon(i);
// wine on its way to this town (Trade Fleet), counted into the wine outlook so the use bar and "short for 24h" see it
const wineOf = (city) => { try { const id = Object.keys(towns()).find(k => town(k) === city); return id ? (cargoTotals(incomingTo(tnt.data.storage.movements, id, Date.now(), 'wine')).wine || 0) : 0; } catch (e) { return 0; } };
const wineRunwayBar = (w) => iconBar(ic(1), zoneBar({ pct: w.coverHours / 24 / 14 * 100, zones: [{ to: 100 / 14, color: '#ea6b62' }, { to: 50, color: '#f2a23c' }, { to: 100, color: '#7cc47c' }], label: `~${formatDuration(w.coverHours * 3600)}`, right: `use -${fmt(Math.round(w.use))} /h` }));
// A town with a Tavern that serves no wine riots: the game's own rioter (city view, class "protester") instead of the use bar. Its movement is
// the game's keyframes, which only run where the game's city style sheet is loaded; elsewhere the first picture stands still.
const RIOTER = '//gf2.geo.gfsrv.net/cdnda/a148e2641e3bf773c1cbc98735e8af.png';
const riotRow = () => `<div style="display:flex;align-items:center;gap:6px;"><span style="display:inline-block;width:70px;height:70px;background:url(${RIOTER}) 0 0 no-repeat;animation:2s steps(16) infinite protester_ani32steps;"></span><b style="font-size:15px;color:#b00;">No wine served</b></div>`;
const wineRow = (city, w) => (w && w.coverHours !== null ? wineRunwayBar(w) : city.wineSpending === 0 && buildingLevel(city, 'tavern') > 0 ? riotRow() : '');
const sciOf = (c) => { const v = c.townHall?.scientists; return Number.isFinite(v) && v !== null ? v : null; };
const HELM_ICON = '<span style="display:inline-block;width:9px;height:17px;vertical-align:middle;margin-right:3px;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>';   // the game's helmet (see docs/icons.md)
const optOn = (key) => { try { return tnt.settings.get(key, true) !== false; } catch (e) { return true; } };   // tooltip options, default on: tooltipShowTransports, tooltipShowProduction
const mute = (t) => `<span style="font-size:10px;color:${TIP_COLORS.mute};">${t}</span>`;
// own towns in the game's chosen town order (Options > Town Order); towns the order does not list (or an unreadable order) keep the stored order after the listed ones
const ownCities = () => {
    const list = Object.entries(towns()).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id, c }));
    let order = [];
    try { order = (tnt.ikariam?.get?.city?.order?.() || []).map(String); } catch (e) { /* unreadable: stored order */ }
    const rank = (x) => { const i = order.indexOf(String(x.id)); return i < 0 ? 9999 : i; };
    return list.map((x, n) => ({ x, n })).sort((a, b) => (rank(a.x) - rank(b.x)) || (a.n - b.n)).map(o => o.x);
};
const color = (i, n) => `hsl(${Math.round(i * 360 / n + 200) % 360},55%,68%)`;

// Workshop upgrade levels the player has for a unit (from the Workshop view); [] until that view was opened or when the unit is not listed there.
// The effect of "+5" (points or percent) is NOT proven, so it is shown as the game shows it and not added into any number.
const RES_LABEL = { wood: 'wood', wine: 'wine', marble: 'marble', crystal: 'crystal', sulfur: 'sulphur' };
// Game icons for the chips (a missing picture hides itself): gold and inhabitants next to the resources
const GOLD_ICON = icon('gold');
const resIcon = (k) => (k in RES_INDEX ? ic(RES_INDEX[k]) : '');
// Build cost as chips with the resource icon in front, e.g. [wood 80] [sulphur 230]; prefix = small grey word before the chips
const costChips = (cost, prefix) => {
    const chips = Object.entries(cost || {}).filter(([, v]) => v > 0).map(([k, v]) => chip({ label: resIcon(k) || RES_LABEL[k] || k, value: fmt(v) }));
    return chips.length && prefix ? [mute(prefix), ...chips] : chips;
};
// What a group of units adds up to: hit points, damage, upkeep per hour (assumed), inhabitants, transport load
// Upkeep after the player's research discount (read from the Finances screen: troops and fleets differ); null discount = raw help-page value.
const upkeepFactor = (kind) => { const d = tnt.data.storage.upkeepDiscount; return d && Number.isFinite(d[kind]) ? 1 - d[kind] / 100 : null; };
const upkeepAfter = (raw, kind) => { const f = upkeepFactor(kind); return f === null ? raw : raw * f; };
const upkeepUnit = (kind) => upkeepFactor(kind) === null ? '/h upkeep (before research)' : '/h upkeep';
// Ship icon for the transport load (the merchant ship icon of the game's own Merchant Fleet, given by Ronny, hidden if it does not load; the text label "load" stays)
const SHIP_ICON = icon('ship', 'transport load');
const totalChips = (t, kind) => [chip({ label: 'hit points', value: fmt(t.hp) }), chip({ label: 'max damage', value: fmt(t.damage) }), chip({ label: GOLD_ICON, value: fmt(Math.round(upkeepAfter(t.upkeep, kind))), unit: upkeepUnit(kind) }), chip({ label: ic('citizens'), value: fmt(t.citizens), unit: 'inhabitants' }), ...(t.load ? [chip({ label: SHIP_ICON, value: fmt(t.load), unit: 'load' })] : [])];
const workshopLine = (code) => {
    const w = tnt.data.storage.workshop;
    if (!w) return [];
    const out = [];
    if (code in (w.damage || {})) out.push(chip({ label: 'workshop damage', value: `+${w.damage[code]}` }));
    if (code in (w.armor || {})) out.push(chip({ label: 'workshop armour', value: `+${w.armor[code]}` }));
    return out;
};
const kindColor = (k) => (k === 'bad' ? TIP_COLORS.red : k === 'good' ? TIP_COLORS.green : k === 'est' ? TIP_COLORS.amber : undefined);

// A scaled copy of a game sprite tile (the army / navy table headers use the same tiles).
function spriteIcon(u, h = 20) {
    if (!u?.sprite) return `<span style="display:inline-block;width:${h}px;"></span>`;
    const s = h / u.sprite.h, w = Math.round(u.sprite.w * s);
    return `<span title="${u.name}" style="display:inline-block;width:${w}px;height:${h}px;overflow:hidden;vertical-align:middle;margin-right:5px;"><span style="display:block;width:${u.sprite.w}px;height:${u.sprite.h}px;background:url(${u.sprite.url}) ${u.sprite.x}px ${u.sprite.y}px no-repeat;transform:scale(${s});transform-origin:0 0;"></span></span>`;
}

// Picture of the merchant ship (transporter) / freighter: the game's own pictures, see shared/icons.js
function transportIcon(freighter) {
    return `<span style="display:inline-block;width:28px;margin-right:5px;vertical-align:middle;text-align:center;">${icon(freighter ? 'freighter' : 'ship', freighter ? 'freighter' : 'merchant ship')}</span>`;
}

const ageSec = (city) => (Number.isFinite(city?.lastUpdate) ? (Date.now() - city.lastUpdate) / 1000 : undefined);
// how long ago the satisfaction itself was seen (not the town's last reply of any kind)
const happinessAge = (id, city) => { const at = tnt.ikariam.get.city.happiness?.(id)?.observedAt; return at ? (Date.now() - at) / 1000 : ageSec(city); };

// Town income as the mine screen showed it last (assumed per hour; the sign is the game's own).
function townIncome(cityId) {
    const isl = tnt.dataCollector.islandOfCity(cityId);
    const seen = ['wood', 'tradegood'].map(k => isl?.mines?.[k]?.towns?.[cityId]).filter(t => t && Number.isFinite(t.income)).sort((a, b) => b.seenAt - a.seenAt)[0];
    return seen ? seen.income : null;
}
const incomeChip = (v) => (v === null ? null : chip({ label: icon('gold', 'town income') + ' town', value: `${v >= 0 ? '+' : '-'}${fmt(Math.abs(Math.round(v)))}`, unit: '/h', kind: v >= 0 ? 'good' : 'bad' }));

// The Gold tooltip's bar: this town's net gold as a share of the net gold of all towns (gold icon in front). null when there is nothing to
// compare (net unknown, not positive, or only one town); the Population and Free citizens tooltips use it for their gold line.
function goldShareBar(cityId) {
    const ok = Number.isFinite;
    const net = tnt.dataCollector.cityNetGold(cityId);
    if (!ok(net) || net <= 0) return null;
    const nets = ownCities().map(({ id }) => tnt.dataCollector.cityNetGold(id)).filter(ok);
    const all = nets.reduce((a, v) => a + v, 0);
    if (nets.length < 2 || all <= 0) return null;
    const sg = (v) => `${v < 0 ? '-' : '+'}${fmt(Math.abs(Math.round(v)))}`;
    return iconBar(icon('gold', 'gold'), segBar({ segs: [{ n: net, color: '#f2c744', title: `this town ${sg(net)}` }, { n: Math.max(0, all - net), color: 'rgba(0,0,0,0)' }], label: 'Share of all towns', right: `${sg(net)} of ${sg(all)} (${Math.round(net / all * 100)}%)` }));
}

function mineWorkers(cityId) {
    const isl = tnt.dataCollector.islandOfCity(cityId);
    const one = (kind, level) => {
        const m = isl?.mines?.[kind];
        if (!m || m.level !== level) return null;
        const w = m.towns?.[cityId]?.workers;
        return Number.isFinite(w) ? { workers: Math.round(w), max: tnt.tooltip.mineMax(m) } : null;
    };
    return { isl, wood: one('wood', isl?.woodLevel), lux: one('tradegood', isl?.tradegoodLevel) };
}

// Goods on their way to a town (Trade Fleet view, see game-mechanics.md): a table of shipments, soonest first, and their totals.
// key: only that resource. Returns { html, total, fleets, seenAgo } or null when nothing is coming.
// Army / Navy production frame: the batches a town is training (read from its Barracks / Shipyard queue), one row per batch: unit pictures with counts,
// a race track (green = done, black line = now; the running batch has its real progress), time left and the clock time it is done. null when nothing is training.
function productionBlock(cityId, kind, label = null) {
    const rec = tnt.data.storage.training?.[cityId]?.[kind], now = Date.now();
    const batches = (rec?.batches || []).filter(b => b.endAt > now).sort((a, b) => a.endAt - b.endAt);
    if (!batches.length) return null;
    const defs = kind === 'fleet' ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const when = (t) => { const d = new Date(t), hm = d.toTimeString().slice(0, 5); return d.toDateString() === new Date(now).toDateString() ? hm : `${d.getDate()}.${d.getMonth() + 1}. ${hm}`; };
    const rows = batches.map((b, i) => {
        const units = Object.entries(b.units || {}).map(([code, n]) => { const u = defs.find(x => x.code === code); return `${u ? spriteIcon(u) : ''}${bold(fmt(n))}`; }).join(' ');
        const p = b.startAt && b.endAt > b.startAt ? Math.max(0, Math.min(1, (now - b.startAt) / (b.endAt - b.startAt))) * 100 : null;
        const track = p === null ? '' : `<span title="${Math.round(p)}% done" style="position:relative;display:inline-block;width:70px;height:8px;vertical-align:middle;margin:0 6px;background:#e8e2cc;"><span style="position:absolute;left:0;width:${p}%;top:0;bottom:0;background:#7cc47c;"></span><span style="position:absolute;left:${p}%;top:-1px;bottom:-1px;width:2px;margin-left:${p >= 100 ? -2 : p <= 0 ? 0 : -1}px;background:#000;"></span></span>`;
        return { sw: null, cells: [`${i === 0 ? 'now' : 'queued'}`, units, `${track}${bold('~' + formatDuration((b.endAt - now) / 1000), TIP_COLORS.blue)}`, `<span style="color:${TIP_COLORS.mute};">${when(b.endAt)}</span>`] };
    });
    const all = pendingUnits(batches, now), total = Object.values(all.units).reduce((a, n) => a + n, 0);
    const last = batches[batches.length - 1].endAt;
    const tbl = tnt.tooltip.legendTable(['', 'Units', 'Time left', 'Done at'], rows);
    return { html: frame(`${label || (kind === 'fleet' ? 'Navy' : 'Army') + ' production'} · ${fmt(total)} in ${batches.length} ${batches.length === 1 ? 'batch' : 'batches'}`, `${tbl}<div style="margin-top:2px;font-size:10px;color:${TIP_COLORS.mute};">all done in ~${formatDuration((last - now) / 1000)} (${when(last)})</div>`), total };
}

function incomingBlock(cityId, key = null, force = false, troopsOnly = false) {
    const mv = tnt.data.storage.movements, now = Date.now();
    // troopsOnly (Army/Navy tables): only the General's Troop movements, the Trade Fleet's troop rows are not used there (their count was wrong)
    const own = troopsOnly ? [] : incomingTo(mv, cityId, now, key, town(cityId)?.cityName || town(cityId)?.name || null);
    // soldiers and war ships from the General's Troop movements (deployments are not in the Trade Fleet); not for a single resource
    const have = new Set(own.map(f => f.eventId).filter(Boolean));
    const fleets = own.concat(key ? [] : troopsTo(tnt.data.storage.troopMoves, cityId, now).filter(f => !have.has(f.eventId))).filter(f => !troopsOnly || f.troops).sort((a, b) => a.arriveAt - b.arriveAt);
    if (!fleets.length) return null;
    // Army / Navy tables: moves of the other kind first, then a line, then the kind of the hovered table at the bottom
    const moveKind = (f) => (f.troops && f.warShips > 0 && !(f.soldiers > 0) ? 'fleet' : 'army');
    const focusKind = troopsOnly === 'fleet' ? 'fleet' : 'army';
    if (troopsOnly) fleets.sort((a, b) => (moveKind(a) === focusKind) - (moveKind(b) === focusKind) || a.arriveAt - b.arriveAt);
    const mixed = !!troopsOnly && new Set(fleets.map(moveKind)).size > 1;
    const firstFocus = mixed ? fleets.findIndex(f => moveKind(f) === focusKind) : -1;
    // troop transports: the game's helm picture and the number of soldiers on board
    const HELM = '<span style="display:inline-block;width:9px;height:17px;vertical-align:middle;margin-right:2px;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>';
    const unitPic = (u) => { const url = unitIconUrl(u.css); return url ? `<img src="${url}" alt="" title="${u.css}" style="height:18px;width:auto;vertical-align:middle;margin-right:1px;" onerror="this.remove()">` : ''; };
    // soldiers and war ships of one move go on separate lines with a line between; the kind of the table that was hovered (Army or Navy) is at the bottom
    const focus = troopsOnly === 'fleet' ? 'fleet' : 'army';
    const unitsHtml = (list) => list.map(u => `${unitPic(u) || HELM}${bold(fmt(u.n))}`).join(' ');
    const cargoOf = (f) => {
        if (!f.troops) return goods(f.cargo);
        if (!f.unitList?.length) return `${HELM}${bold(fmt(f.units?.count || 0))}`;
        const ships = f.unitList.filter(u => String(u.css).startsWith('ship_')), men = f.unitList.filter(u => !String(u.css).startsWith('ship_'));
        if (!ships.length || !men.length) return unitsHtml(f.unitList);
        const [top, bottom] = focus === 'fleet' ? [men, ships] : [ships, men];
        return `<div>${unitsHtml(top)}</div><div style="border-top:1px solid ${TIP_COLORS.line};margin-top:2px;padding-top:2px;">${unitsHtml(bottom)}</div>`;
    };
    const goods = (cargo) => (key ? [key] : RESOURCE_KEYS).filter(k => cargo[k] > 0).map(k => `${resIcon(k)}${bold(fmt(cargo[k]))}`).join(' ');
    // the arrival time sits on a bar that shows how far the transport has come (when the journey time of its route is known)
    const routes = routesWithEstimates(tnt.data.storage.fleetRoutes?.routes, tnt.data.storage.movements?.fleets, towns()).routes;   // learned times plus estimates
    // race track (like the wine runway): loading = the whole track red; travelling = an orange -> green track, filled up to the way
    // done (the rest pale) with a black marker where the transport is now
    const TRACK_W = 96, GRAD = 'linear-gradient(90deg,#f2a23c,#7cc47c)';
    // One bar for the whole transport time (loading + journey): red = loading, green = the journey, black line = where the transport is now.
    // The loading time is learned from the first sight of a loading transport (the most "after loading" seconds seen; a transport first seen
    // half way through loading starts the bar from there), the journey time from the route (storage.fleetRoutes, learned once).
    const loadSeen = (tnt.data.storage.fleetLoad ||= {});
    const eta = (f, t) => {
        if (f.troops) {   // troops and war ships: the departure is known only for movements TNT saw leave (startAt) or whose route and units were timed before
            const box = (inner, text, title) => `<span title="${title}" style="position:relative;display:block;margin-left:14px;min-width:${TRACK_W}px;text-align:right;">${inner}<span style="position:relative;padding-right:3px;">${text}</span></span>`;
            const seg = (c, l, w, extra = '') => (w > 0 ? `<span style="position:absolute;left:${l}%;width:${w}%;top:1px;bottom:1px;background:${c};${extra}"></span>` : '');
            const mark = (p) => `<span style="position:absolute;left:${p}%;top:0;bottom:0;width:2px;margin-left:${p >= 100 ? -2 : p <= 0 ? 0 : -1}px;background:#000;"></span>`;
            const left = formatDuration(Math.max(0, f.arriveAt - t) / 1000);
            if (f.loading) {   // still loading: eventTime is the end of loading, so the time is "after loading" until the journey time of this route is known (red = loading, green = journey)
                const loadEnd = f.loadEndsAt || f.arriveAt, journey = Math.max(0, f.arriveAt - loadEnd), from = Math.min(f.firstSeen || t, t), total = Math.max(1, loadEnd - from + journey);
                const text = bold(journey > 0 ? `${f.journeyEst ? '≈' : '~'}${left}` : `after loading ~${formatDuration(Math.max(0, loadEnd - t) / 1000)}`, TIP_COLORS.blue);
                const redW = (loadEnd - from) / total * 100, p = Math.max(0, Math.min(100, (t - from) / total * 100));
                return box(seg('#ea6b62', 0, redW) + seg('#7cc47c', redW, 100 - redW, journey > 0 ? '' : 'opacity:.25;') + mark(p), text, `loading until ${new Date(loadEnd).toTimeString().slice(0, 5)}${journey > 0 ? `, then ${f.journeyEst ? 'about ' : ''}${formatDuration(journey / 1000)} at sea${f.journeyEst ? ' (ESTIMATE from the distance and earlier trips, this route was never timed)' : ''}` : ', journey time of this route not learned yet'}`);
            }
            const text = bold(`~${left}`, TIP_COLORS.blue);
            if (f.startAt && f.arriveAt > f.startAt && f.startEst) {   // departure and journey estimated (route never timed): striped bar
                const p = Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))) * 100;
                return box(seg('repeating-linear-gradient(135deg,#9fd49f 0 4px,#c9e6c9 4px 8px)', 0, p) + seg('#e8e2cc', p, 100 - p) + mark(p), bold(`≈${left}`, TIP_COLORS.blue), `ESTIMATE: journey about ${formatDuration((f.arriveAt - f.startAt) / 1000)} from the distance and earlier trips (this route was never timed), ${Math.round(p)}% done`);
            }
            if (f.startAt && f.arriveAt > f.startAt) {
                const p = Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))) * 100;
                return box(seg('#7cc47c', 0, p) + seg('#e8e2cc', p, 100 - p) + mark(p), text, `journey ${formatDuration((f.arriveAt - f.startAt) / 1000)}, ${Math.round(p)}% done`);
            }
            // departure not seen and this route / unit set never timed: the bar counts from the first sight (striped = estimate, the real departure was earlier)
            if (f.firstSeen && f.arriveAt > f.firstSeen) {
                const p = Math.max(0, Math.min(1, (t - f.firstSeen) / (f.arriveAt - f.firstSeen))) * 100;
                return box(seg('repeating-linear-gradient(135deg,#9fd49f 0 4px,#c9e6c9 4px 8px)', 0, p) + seg('#e8e2cc', p, 100 - p) + mark(p), text, `departure not seen: the bar counts from the first sight (${formatDuration((t - f.firstSeen) / 1000)} ago), the real trip is longer`);
            }
            return text;
        }
        const jr = routes && routes[routeKey(f)];
        // the time is always the whole way to arrival (loading + journey); only when the journey time of the route is not known yet it is "after loading"
        const text = bold(f.loading ? (jr ? `~${formatDuration((f.arriveAt - t) / 1000 + jr)}` : `after loading ~${formatDuration((f.arriveAt - t) / 1000)}`) : `~${formatDuration((f.arriveAt - t) / 1000)}`, TIP_COLORS.blue);
        const loadSec = f.loading ? Math.max(0, (f.arriveAt - t) / 1000) : 0;
        if (f.eventId && f.loading) loadSeen[f.eventId] = Math.max(loadSeen[f.eventId] || 0, Math.round(loadSec));
        const lt = (f.eventId && loadSeen[f.eventId]) || 0;
        if (!f.loading && !jr) return text;
        const box = (inner, title) => `<span title="${title}" style="position:relative;display:block;margin-left:14px;min-width:${TRACK_W}px;text-align:right;">${inner}<span style="position:relative;padding-right:3px;">${text}</span></span>`;
        const seg = (c, l, w) => (w > 0 ? `<span style="position:absolute;left:${l}%;width:${w}%;top:1px;bottom:1px;background:${c};"></span>` : '');
        const total = lt + (jr || 0);
        if (!(total > 0)) return text;
        const here = f.loading ? lt - loadSec : lt + (journeyProgress(f, routes, t) ?? 0) * jr;
        const redW = lt / total * 100, pos = Math.max(0, Math.min(100, here / total * 100));
        const marker = `<span style="position:absolute;left:${pos}%;top:0;bottom:0;width:2px;margin-left:${pos >= 100 ? -2 : pos <= 0 ? 0 : -1}px;background:#000;"></span>`;
        const title = `${lt ? `loading ${formatDuration(lt)}` : 'loading time not seen'}${jr ? `, then ${formatDuration(jr)} at sea` : ', journey time of this route not learned yet'}`;
        return box(seg('#ea6b62', 0, redW) + seg('#7cc47c', redW, 100 - redW) + marker, title);
    };
    const rows = fleets.map((f, i) => ({ sw: null, total: i === firstFocus, cells: [cargoOf(f), mute(`${f.returning ? '← ' : ''}${f.other?.name ? cityLabel({ name: f.other.name, producedTradegood: goodOfTownId(tnt.data.storage, f.other) }) : '?'}`), eta(f, now)] }));
    const goodsFleets = fleets.filter(f => !f.troops), troopFleets = fleets.filter(f => f.troops);
    const total = cargoTotals(goodsFleets);
    // the total is its own line under the table (as a table row its long goods cell made the whole tooltip wide)
    const totalLine = fleets.length > 1 ? `<div style="display:flex;justify-content:space-between;gap:10px;border-top:1px solid ${TIP_COLORS.line};margin-top:2px;padding-top:1px;white-space:nowrap;"><span>${[goodsFleets.length ? goods(total) : '', troopFleets.length ? `${HELM}${bold(fmt(troopFleets.reduce((a, f) => a + (f.units?.count || 0), 0)))}` : ''].filter(Boolean).join(' ')}</span><span>${bold('Total')} ${mute(`${fleets.length} shipments`)}</span></div>` : '';
    const table = tnt.tooltip.legendTable(['', 'From', 'In'], rows, ['left', 'left', 'right'], 2);
    return { html: force || optOn('tooltipShowTransports') ? frame(troopsOnly ? 'Troop movements' : 'Transport', table + totalLine) : '', total, fleets, seenAgo: Math.max(0, (now - (mv.seenAt || now)) / 1000) };
}

Object.assign(tnt.tooltip, {
    // The Town frame, shared by the town name tooltip and the Town Hall cell tooltip: people and jobs, money, research, action points,
    // garrison, then the bars (building under way when asked for, housing, wine runway) and the mood / growth line. Returns the inner
    // html, or '' when nothing is known. Data: city record + Town Hall view data (city.townHall).
    townFrameBody(cityId, { buildBar = null } = {}) {
        const city = town(cityId);
        if (!city) return '';
        const th = city.townHall || {}, okN = (v) => Number.isFinite(v) && v !== null;
        const popN = Number(city.population), freeN = Number(city.citizens);
        const sg = (v) => `${v < 0 ? '-' : '+'}${fmt(Math.abs(Math.round(v)))}`;
        const col = (c, t) => `<span style="color:${c};">${t}</span>`;
        // three columns: label | extra information (middle, grey-brown) | the important number (right, bold)
        const mid = (m) => `<td style="padding:0 12px;text-align:right;color:#6b5d3c;white-space:nowrap;">${m || ''}</td>`;
        const val = (v) => `<td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td>`;
        const lab = (l, span = 1) => `<td${span > 1 ? ` rowspan="${span}"` : ''} style="padding:0 10px 0 0;color:#6b5d3c;white-space:nowrap;${span > 1 ? 'vertical-align:middle;' : ''}">${l}</td>`;
        const row = (l, v, m) => `<tr>${lab(l)}${mid(m)}${val(v)}</tr>`;
        const rows = [
            Number.isFinite(popN) && popN > 0 ? row(`${icon('population', 'inhabitants')} Population`, okN(th.housing) && th.housing > 0 && popN >= th.housing - 0.5 ? col('#2a7a2a', fmt(Math.round(popN))) : fmt(Math.round(popN))) : '',
            Number.isFinite(freeN) ? row(`${icon('citizen', 'free citizens')} Free citizens`, fmt(Math.floor(freeN)), popN ? `${Math.round(Math.floor(freeN) / popN * 100)}%` : '') : '',
            okN(th.netGold) ? row(`${icon('gold', 'net gold')} Net gold`, col(th.netGold < 0 ? TIP_COLORS.red : '#2a7a2a', sg(th.netGold) + ' /h')) : '',
            // Scientists: one line, the count on the right; the research points and what the scientists cost (coin) are the extra information in the middle
            okN(th.scientists) ? (() => {
                const lbl = `${icon('scientist', 'scientists')} Scientists`;
                const rs = okN(th.research) ? `${icon('research', 'research points per hour')} ${col('#2a7a2a', sg(th.research) + ' /h')}` : '';
                const cs = okN(th.researchCost) ? `${icon('gold', 'cost of the scientists')} ${col(TIP_COLORS.red, sg(th.researchCost) + ' /h')}` : '';
                return row(lbl, fmt(th.scientists), [rs, cs].filter(Boolean).join(' &nbsp; '));
            })() : (okN(th.researchCost) ? row('Cost of scientists', col(TIP_COLORS.red, sg(th.researchCost) + ' /h')) : ''),
            // Priests: the success figure is the conversion rate of the population (Temple view): it should be 100%, then it shows bold green
            okN(th.priests) && th.priests > 0 ? (() => {
                const cv = city.viewFacts?.temple?.conversion, full = okN(cv) && cv >= 100;
                const m = okN(cv) ? `<span title="Conversion rate of the population (Temple)" style="${full ? 'font-weight:bold;' : ''}color:${full ? '#2a7a2a' : TIP_COLORS.red};">${cv.toFixed(2).replace(/\.00$/, '')}%</span>` : '';
                return row(`${icon('priest', 'priests')} Priests`, fmt(th.priests), m);
            })() : '',
            okN(th.actionPoints) ? row(`${icon('actionPoints', 'action points')} Action points`, okN(th.actionPointsMax) && th.actionPoints >= th.actionPointsMax ? col('#2a7a2a', `${th.actionPoints} / ${th.actionPointsMax}`) : `${th.actionPoints}${okN(th.actionPointsMax) ? ' / ' + th.actionPointsMax : ''}`) : '',
            okN(th.garrisonLand) ? row(`${HELM_ICON}Garrison limit`, okN(th.garrisonSea) ? `${icon('garrisonSea', 'sea garrison limit')} ${fmt(th.garrisonSea)}` : '', `${icon('garrisonLand', 'land garrison limit')} ${fmt(th.garrisonLand)}`) : ''
        ].filter(Boolean).join('');
        const bars = [];
        if (buildBar) bars.push(iconBar(buildBar.iconHtml || '', bar(buildBar)));
        if (okN(th.housing) && th.housing > 0) bars.push(housingBar(Number.isFinite(popN) && popN > 0 ? Math.floor(popN) : th.occupied, th.housing, icon('population', 'inhabitants')));
        const wine = wineRow(city, wineOutlook(city, Date.now(), wineOf(city)));
        if (wine) bars.push(wine);
        const face = moodFace(th.mood), gv = growthOf(city);
        const right = [okN(gv) ? col(gv < 0 ? TIP_COLORS.red : '#000', `growth ${gv > 0 ? '+' : ''}${gv} /h`) : '', okN(th.corruption) ? col(th.corruption > 0 ? TIP_COLORS.red : '#000', `corruption ${th.corruption}%`) : ''].filter(Boolean);
        const foot = face || okN(th.satisfaction) || right.length
            ? `<div style="overflow:hidden;color:#000;">${right.length ? `<div style="float:right;text-align:right;font-size:11px;line-height:1.35;">${right.join('<br>')}</div>` : ''}<div style="font-size:17px;font-weight:bold;line-height:26px;">${face ? faceImg(face).replace('<img ', '<img style="height:24px;vertical-align:middle;" ') + ' ' : ''}${okN(th.satisfaction) ? fmt(th.satisfaction) : ''}<span style="font-size:11px;font-weight:normal;"> ${th.mood || ''}</span></div></div>`
            : '';
        return (rows ? `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>` : '') + bars.join('') + foot;
    },

    // City name cell: what is about to happen in this town, soonest first.
    cityTip(cityId) {
        const city = town(cityId);
        if (!city) return null;
        const now = Date.now();
        let buildBar = null;
        const types = Object.entries(city.buildings || {});
        const up = types.flatMap(([type, arr]) => (arr || []).filter(b => b.underConstruction).map(b => ({ type, b }))).find(Boolean);
        if (up && Number.isFinite(city.constructionEnd) && city.constructionEnd > now) {
            const bdef = TNT_BUILDING_DEFINITIONS.find(d => d.key === up.type), name = bdef?.name || up.type;
            // Bar = elapsed / total build time (start and end times come from the city reply); full only when the start is unknown.
            const total = Number.isFinite(city.constructionStart) ? city.constructionEnd - city.constructionStart : NaN;
            const pct = Number.isFinite(total) && total > 0 ? Math.max(0, Math.min(100, (now - city.constructionStart) / total * 100)) : 100;
            buildBar = { pct, kind: 'info', label: `Building ${name} → ${(up.b.level || 0) + 1}`, right: formatDuration((city.constructionEnd - now) / 1000),
                iconHtml: bdef?.icon ? `<img src="${bdef.icon}" alt="" title="${name}" style="max-width:24px;max-height:20px;width:auto;height:auto;" onerror="this.remove()">` : '' };
        }
        const events = [];
        RESOURCE_KEYS.forEach(key => {
            const f = resourceFacts(city, key);
            if (f.secondsToFull !== null) {
                const kind = f.secondsToFull <= 0 || f.secondsToFull < 6 * 3600 ? 'bad' : f.secondsToFull < 48 * 3600 ? 'est' : null;
                events.push({ sec: f.secondsToFull, label: `${ic(RES_INDEX[key])} warehouse full`, kind });
            }
        });
        events.sort((a, b) => a.sec - b.sec);
        const shown = events.filter(e => e.sec < 14 * 86400).slice(0, 5);   // a warehouse that fills in months is no news
        const tbl = shown.length ? tnt.tooltip.legendTable(['Next', 'In'], shown.map(e => ({ sw: null, cells: [e.label, bold(e.sec <= 0 ? 'now' : `~${formatDuration(e.sec)}`, kindColor(e.kind) || TIP_COLORS.mute)] }))) : '';
        const inc = incomingBlock(cityId);
        const isl = tnt.dataCollector.islandOfCity(cityId);
        const place = [isl?.name, city.cityIslandCoords ? city.cityIslandCoords.trim() : ''].filter(Boolean).join(' ');
        const townBody = tnt.tooltip.townFrameBody(cityId, { buildBar });
        const prods = ['army', 'fleet'].map(k => productionBlock(cityId, k)).filter(Boolean);
        const foot = townBody ? '' : (!buildBar && !shown.length && !inc && !prods.length ? 'nothing pending' : '');
        const topL = [];
        if (inc) topL.push([inc.html]);
        prods.forEach(pr => topL.push([pr.html]));
        if (townBody) topL.push([frame('Town', townBody)]);
        return tip({
            minWidth: 300, title: cityLabel(city, `City ${cityId}`), titleSub: place, tag: Number.isFinite(city.cityLvl) ? `Town Hall ${city.cityLvl}` : '',
            topLines: topL, chipLines: [[tbl]],
            footer: foot, age: ageSec(city)
        });
    },

    // Facts read from the building's own view (city.viewFacts, see shared/buildingFacts.js): temple, Black Market, Trading Post, Embassy.
    factsHtml(cityId, key) {
        const f = town(cityId)?.viewFacts?.[key] || (key === 'temple' ? {} : undefined);
        const none = frame('This town', `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open this building in this town once</div>`);
        const priests = key === 'temple' ? town(cityId)?.townHall?.priests : undefined;
        if (!f || (key === 'temple' && !Number.isFinite(f.conversion) && !Number.isFinite(priests))) return none;
        const row = (l, v) => `<tr><td style="padding:0 10px 0 0;color:#6b5d3c;white-space:nowrap;">${l}</td><td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td></tr>`;
        const tbl = (rows) => `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`;
        const pctBar = (pct, label, kind) => bar({ pct: Math.max(0, Math.min(100, pct)), kind, label, right: `${pct}%` });
        if (key === 'temple') return frame('Faith', (Number.isFinite(priests) ? tbl(row(`${icon('priest', 'priests')} Priests`, fmt(priests))) : '') + (Number.isFinite(f.conversion) ? pctBar(f.conversion, 'Population converted', f.conversion >= 90 ? 'ok' : f.conversion >= 50 ? 'warn' : 'bad') : ''));
        if (key === 'blackMarket') return frame('Black Market', (Number.isFinite(f.offerSlots) ? bar({ pct: f.offerSlots ? f.offers / f.offerSlots * 100 : 0, kind: 'info', label: 'Offers in use', right: `${f.offers} / ${f.offerSlots}` }) : '') + (Number.isFinite(f.tax) ? tbl(row('Tax on sales', `${f.tax}%`)) : ''));
        if (key === 'branchOffice') {
            const own = Array.isArray(f.offers) && f.offers.length ? (() => {
                const GOODS = { wood: 'wood', wine: 'wine', marble: 'marble', crystal: 'crystal', glass: 'crystal', sulphur: 'sulfur', sulfur: 'sulfur' };
                const th = (t, al) => `<td style="text-align:${al || 'right'};padding-left:10px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">${t}</td>`;
                const rows = f.offers.map(o => {
                    const g = GOODS[o.resource] || o.resource, buy = /buy/i.test(o.type || ''), total = (o.amount || 0) * (o.price || 0);
                    const inRange = Number.isFinite(o.min) && Number.isFinite(o.max) ? `${o.min}-${o.max}` : '';
                    return `<tr><td style="padding:0 6px 0 0;white-space:nowrap;"><img src="/cdn/all/both/resources/icon_${g}.png" alt="" style="height:16px;width:auto;vertical-align:middle;" onerror="this.remove()"></td>`
                        + `<td style="white-space:nowrap;font-weight:bold;color:${buy ? '#2e7d32' : '#a33'};">${buy ? 'Buy' : 'Sell'}</td>`
                        + `<td style="text-align:right;padding-left:10px;white-space:nowrap;">${fmt(o.amount || 0)}</td>`
                        + `<td style="text-align:right;padding-left:10px;white-space:nowrap;"><b>${fmt(o.price || 0)}</b></td>`
                        + `<td style="text-align:right;padding-left:10px;white-space:nowrap;color:#6b5d3c;">${inRange}</td>`
                        + `<td style="text-align:right;padding-left:10px;white-space:nowrap;">${fmt(total)}</td></tr>`;
                }).join('');
                const head = `<tr><td></td>${th('Offer', 'left')}${th('Amount')}${th('Price')}${th('Limits')}${th('Gold')}</tr>`;
                const sumBuy = f.offers.filter(o => /buy/i.test(o.type || '')).reduce((a, o) => a + (o.amount || 0) * (o.price || 0), 0);
                const reserved = Number.isFinite(f.reservedGold) ? f.reservedGold : sumBuy;
                return frame('Own offers', `<table style="border-collapse:collapse;font-size:12px;width:100%;">${head}${rows}</table>`
                    + `<div style="margin-top:4px;font-size:12px;display:flex;justify-content:space-between;"><span style="color:#6b5d3c;">Reserved gold for acquisitions</span><b>${fmt(reserved)}</b></div>`);
            })() : frame('Own offers', `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Own Offers tab once</div>`);
            return frame('Trading Post', tbl(Number.isFinite(f.storage) ? row('Storage capacity', fmt(f.storage)) : '')) + own;
        }
        if (key === 'embassy') return frame('Embassy', tbl(Number.isFinite(f.diplomacyPoints) ? row('Diplomacy points', fmt(f.diplomacyPoints)) : ''));
        return none;
    },

    // Warehouse: one bar per resource scaled to the capacity: blue = stock, orange = what the town makes in x hours (option), brown = on its way,
    // grey = unused. The safe amount is a black vertical line on the bar (above it is lootable). Text: stock / capacity.
    warehouseHtml(cityId) {
        const city = town(cityId) || {};
        const safe = warehouseSafe(city);
        const hrs = tnt.settings.get('tooltipProduceHours', 24);
        const seg = (c, w, t) => (w > 0 ? `<span title="${t}" style="display:block;height:100%;width:${w}%;background:${c};float:left;"></span>` : '');
        const rows = RESOURCE_KEYS.map((k) => {
            const cap = city.capacity?.[k];
            const f = resourceFacts(city, k);
            const st = f.estimate !== null ? f.estimate : f.stock;
            if (!Number.isFinite(cap) || !cap || !Number.isFinite(st)) return `<tr><td style="padding:1px 6px 1px 0;">${ic(RES_INDEX[k])}</td><td style="font-size:11px;color:#6b5d3c;">?</td></tr>`;
            const ps = productionPerSecond(city, k) || 0;
            const coming = cargoTotals(incomingTo(tnt.data.storage.movements, cityId, Date.now(), k))[k] || 0;
            const pc = (v) => Math.max(0, v / cap * 100);
            const w1 = Math.min(100, pc(st));
            const w2 = Math.min(100 - w1, pc(ps * hrs * 3600));
            const w3 = Math.min(100 - w1 - w2, pc(coming));
            const block = safe !== null ? `<span title="Safe from pillagers: ${fmt(safe)}" style="position:absolute;top:0;bottom:0;left:${Math.min(99, pc(safe))}%;width:2px;margin-left:-1px;background:#000;"></span>` : '';
            // the stock figure starts after the safe line so the line never cuts the digits
            const textLeft = safe !== null ? `calc(${Math.min(99, pc(safe))}% + 5px)` : '4px';
            const bar = `<span style="position:relative;display:block;width:100%;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#c9c4b8;overflow:hidden;">${seg('#7cc47c', w1, `Stock ${fmt(Math.floor(st))}`)}${seg('#f0a030', w2, `Made in ${hrs}h: ${fmt(Math.round(ps * hrs * 3600))}`)}${seg('#b98a4e', w3, `On its way: ${fmt(coming)}`)}${block}<span style="position:absolute;left:${textLeft};top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${fmt(Math.floor(st))}</span><span style="position:absolute;right:4px;top:0;line-height:15px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${fmt(cap)}</span></span>`;
            return `<tr><td style="padding:1px 6px 1px 0;">${ic(RES_INDEX[k])}</td><td style="width:100%;">${bar}</td></tr>`;
        }).join('');
        return frame('Warehouse', `<table style="border-collapse:collapse;width:100%;">${rows}</table><div style="font-size:11px;margin-top:2px;color:#6b5d3c;">Black line = safe limit, above it is lootable${safe !== null ? ` ${fmt(safe)}` : ' (?)'} &middot; green stock, orange made in ${hrs}h, brown on its way</div>`);
    },

    // How many free citizens could take a job right now: open places of the wood and luxury mine plus free places of the Academy.
    // null when no job place is known at all (mine screens and Academy not seen yet).
    openJobs(cityId) {
        const city = town(cityId);
        if (!city) return null;
        const { wood, lux } = mineWorkers(cityId);
        let open = 0, known = false;
        [wood, lux].forEach((m) => { if (m && Number.isFinite(m.max)) { known = true; open += Math.max(0, m.max - m.workers); } });
        const sc = city.townHall?.scientists, mx = city.academy?.maxScientists;
        if (Number.isFinite(sc) && Number.isFinite(mx)) { known = true; open += Math.max(0, mx - sc); }
        return known ? open : null;
    },

    // Academy: scientists (bar against the Academy's capacity when that is known), research points per hour and gold cost of this town (Town Hall view),
    // and one bar per research area from the Research Advisor: points owned (estimated up to now) against the cost of the next research, with the time
    // until it can be researched (the game's own progress end date when it is in the future, else computed from points per hour).
    academyHtml(cityId) {
        const city = town(cityId) || {};
        const th = city.townHall || {};
        const mute = '#6b5d3c';
        const item = (ico, title, v) => `<span title="${title}" style="white-space:nowrap;margin-right:12px;">${ico} <b style="vertical-align:middle;">${v}</b></span>`;
        const num = (v, f = (x) => fmt(x)) => (Number.isFinite(v) ? f(v) : '?');
        const max = city.academy?.maxScientists;
        const sciBar = Number.isFinite(th.scientists) && Number.isFinite(max) && max > 0
            ? iconBar(icon('scientist', 'Scientists'), bar({ pct: Math.min(100, th.scientists / max * 100), kind: th.scientists >= max ? 'ok' : 'warn', label: th.scientists >= max ? 'Academy full' : `${fmt(max - th.scientists)} places free`, right: `${fmt(th.scientists)} / ${fmt(max)}` }))
            : '';
        // research points of this town against all own towns (total per hour in the text), and what the scientists cost against the town's income
        const own = Object.values(towns()).filter((c) => c?.isOwn !== false && Number.isFinite(c?.townHall?.research));
        const totalRes = own.reduce((a, c) => a + c.townHall.research, 0);
        const resBar = Number.isFinite(th.research) && totalRes > 0
            ? iconBar(icon('research', 'Research points per hour'), bar({ pct: Math.min(100, th.research / totalRes * 100), kind: 'ok', label: `+${fmt(th.research)}/h`, right: `${Math.round(th.research / totalRes * 100)}% of ${fmt(totalRes)}/h (${own.length} towns)` }))
            : '';
        const income = Number.isFinite(th.citizensGold) ? th.citizensGold + (Number.isFinite(th.priestsGold) ? th.priestsGold : 0) : null;
        const cost = Number.isFinite(th.researchCost) ? Math.abs(th.researchCost) : null;
        // blue = the part of the income the scientists use; if they cost more than the town earns, the bar grows to fit and the excess is red (black line = the income)
        const costBar = cost !== null && income !== null && income > 0
            ? (() => {
                const scale = Math.max(cost, income), blue = Math.min(cost, income) / scale * 100, red = cost > income ? (cost - income) / scale * 100 : 0;
                const txt = 'position:absolute;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;';
                const html = `<span title="Scientists cost ${fmt(cost)}/h of ${fmt(income)}/h income" style="position:relative;display:block;width:100%;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#c9c4b8;overflow:hidden;font-size:10.5px;"><span style="display:block;float:left;height:100%;width:${blue}%;background:#8fb8e0;"></span><span style="display:block;float:left;height:100%;width:${red}%;background:#ea6b62;"></span>${red ? `<span style="position:absolute;top:0;bottom:0;left:${income / scale * 100}%;width:2px;margin-left:-1px;background:#000;"></span>` : ''}<span style="${txt}left:5px;">-${fmt(cost)}/h scientists</span><span style="${txt}right:5px;">${Math.round(cost / income * 100)}% of ${fmt(income)}/h income</span></span>`;
                return iconBar(icon('gold', 'Gold'), html);
            })()
            : '';
        const line = [
            sciBar ? '' : item(icon('scientist', 'Scientists'), 'Scientists working in this town (the Academy capacity has not been read yet)', num(th.scientists)),
            resBar ? '' : item(icon('research', 'Research'), 'Research points per hour made by this town', num(th.research, (x) => `+${fmt(x)}/h`)),
            costBar ? '' : item(icon('gold', 'Gold'), 'Gold per hour the scientists cost', num(th.researchCost, (x) => `-${fmt(Math.abs(x))}/h`))
        ].join('');
        const ri = tnt.data.storage.researchInfo || {};
        const now = Date.now();
        const areas = Object.entries(ri.areas || {});
        let areaBars = '';
        if (areas.length) {
            const pts = Number.isFinite(ri.points) ? ri.points + (Number.isFinite(ri.perHour) && ri.seenAt ? ri.perHour * (now - ri.seenAt) / 3600000 : 0) : null;
            // the game's own area pictures are not known: pictures we already have stand for them (ship, gold, research, soldier, priest)
            const AREA_ICON = { seafaring: icon('ship', 'Seafaring'), economy: icon('gold', 'Economy'), science: icon('research', 'Science'), military: icon('garrisonLand', 'Military'), mythology: icon('priest', 'Mythology') };
            const withIcon = (type, html) => iconBar(AREA_ICON[String(type).toLowerCase()] || '', html);
            areaBars = areas.map(([type, a]) => {
                if (!a.next || !Number.isFinite(a.cost)) return withIcon(type, bar({ pct: 0, kind: 'info', label: `${type}: nothing to research`, right: '' }));
                const pct = pts === null ? 0 : Math.min(100, pts / a.cost * 100);
                let secs = null;
                if (a.endsAt && a.endsAt > now) secs = (a.endsAt - now) / 1000;
                else if (pts !== null && pts >= a.cost) secs = 0;
                else if (pts !== null && ri.perHour > 0) secs = (a.cost - pts) / ri.perHour * 3600;
                return withIcon(type, bar({ pct, kind: 'ok', label: `${type}: ${a.next}`, right: secs === null ? '?' : secs === 0 ? 'ready' : `~${formatDuration(secs)}` }));
            }).join('');
        }
        const none = areas.length ? '' : `<div style="font-size:11px;color:${mute};">research areas not seen yet: open the Research Advisor once</div>`;
        const age = ri.seenAt ? `<div style="font-size:10px;color:${mute};margin-top:2px;">research read ${formatDuration((now - ri.seenAt) / 1000)} ago</div>` : '';
        return frame('Academy', sciBar + resBar + costBar + (line ? `<div style="font-size:12px;margin:2px 0;">${line}</div>` : '') + (areaBars ? `<div style="border-top:1px solid ${TIP_COLORS.line};margin:4px 0 3px;"></div>` + areaBars : '') + none + age);
    },

    // Tavern: wine use, how long the stock lasts, growth and the satisfaction parts the Town Hall gives (all read earlier; "?" = not seen yet).
    tavernHtml(cityId) {
        const city = town(cityId) || {};
        const th = city.townHall || {}, tv = city.tavern || {};
        const mute = '#6b5d3c';
        // the story with pictures, in one line: icon + value, the word is the hover
        const item = (ico, title, v) => `<span title="${title}" style="white-space:nowrap;margin-right:12px;">${ico} <b style="vertical-align:middle;">${v}</b></span>`;
        const num = (v, f = (x) => fmt(x)) => (Number.isFinite(v) ? f(v) : '?');
        const w = wineOutlook(city, Date.now(), wineOf(city));
        const gr = growthOf(city);
        const line = [
            item(ic(1), 'Wine used per hour', num(city.wineSpending, (x) => `-${fmt(x)}/h`)),
            item(icon('time', 'Wine lasts'), 'The wine stock lasts (use alone, production ignored)', w && w.coverHours !== null ? formatDuration(w.coverHours * 3600) : '?'),
            item(icon('population', 'Population growth'), 'Population growth per hour', num(gr, (x) => `${x > 0 ? '+' : ''}${Math.round(x * 100) / 100}/h`)),
            item(icon('happy', 'Satisfaction'), `Satisfaction of the town (Tavern +${fmt(th.bonus?.tavern ?? 0)}, wine +${fmt(th.bonus?.wine ?? 0)})`, num(th.satisfaction))
        ].join('');
        const rows = `<tr><td style="font-size:12px;">${line}</td></tr>`;
        return frame('Tavern', `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`);
    },

    // Museum: cultural goods treaties given to this town (city.culturalTreaties, read from Museum > Distribute cultural goods), the empire total, mood and what the Town Hall credits.
    museumHtml(cityId) {
        const city = town(cityId) || {}, ct = city.culturalTreaties, th = city.townHall || {}, total = tnt.ikariam.get?.player?.culture?.()?.total;
        const mute = '#6b5d3c', ok = Number.isFinite;
        if (!ct && !ok(total)) return frame('Museum', `<div style="font-size:11px;color:${mute};">not seen yet: open Museum > Distribute cultural goods once</div>`);
        const row = (l, v) => `<tr><td style="padding:0 10px 0 0;color:${mute};white-space:nowrap;">${l}</td><td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td></tr>`;
        const mood = th.mood;
        const rows = [ct ? row('Treaties in this town', ok(ct.max) ? `${ct.given} / ${ct.max}` : ct.given) : '', ok(total) ? row('Treaties owned (empire)', fmt(total)) : '',
            ok(th.bonus?.museum) ? row('Satisfaction from Museum', `+${fmt(th.bonus.museum)}`) : '', ok(th.bonus?.treaties) ? row('Satisfaction from treaties', `+${fmt(th.bonus.treaties)}`) : '',
            mood ? row('Mood', String(mood).replace(/</g, '&lt;')) : ''].join('');
        const b = ct && ok(ct.max) && ct.max ? bar({ pct: ct.given / ct.max * 100, kind: ct.given >= ct.max ? 'ok' : 'info', label: 'Treaties given', right: `${ct.given} / ${ct.max}` }) : '';
        return frame('Museum', b + `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`);
    },

    // Gods' Shrine: who worships which deity (storage.shrine, read when the Worship tab was shown). This town's row is bold; the deities in use are counted.
    shrineHtml(cityId) {
        const sh = tnt.data.storage.shrine, name = town(cityId)?.name;
        if (!sh || !sh.rows?.length) return frame('Worship', `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Gods' Shrine once</div>`);
        const GOOD = { Pan: 'wood', Dionysus: 'wine', Tyche: 'marble', Plutus: 'gold', Theia: 'crystal', Hephaestus: 'sulfur' };
        const img = (g) => (GOOD[g] ? `<img src="/cdn/all/both/resources/icon_${GOOD[g]}.png" alt="" style="height:14px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">` : '');
        const esc = (t) => String(t).replace(/</g, '&lt;');
        // "12.11.2026 2:21:53" -> days since (the game's date is day.month.year): "38d"; anything else is shown without the time
        const sinceShort = (t) => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || ''); if (!m) return String(t || '').split(' ')[0]; const d = Math.floor((Date.now() - new Date(+m[3], +m[2] - 1, +m[1]).getTime()) / 86400000); return d >= 0 ? `${d}d` : ''; };
        const rows = sh.rows.map(r => { const me = r.city === name; return `<tr style="${me ? 'font-weight:bold;' : ''}"><td style="padding:0 10px 0 0;white-space:nowrap;">${esc(r.city)}</td><td style="white-space:nowrap;">${img(r.god)}${esc(r.god || '?')}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;color:#6b5d3c;">${esc(sinceShort(r.since))}</td></tr>`; }).join('');
        const counts = {}; sh.rows.forEach(r => { if (r.god) counts[r.god] = (counts[r.god] || 0) + 1; });
        const sum = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<span style="white-space:nowrap;">${img(g)}${esc(g)} ×${n}</span>`).join(' · ');
        const mine = sh.rows.find(r => r.city === name);
        return frame('Worship', `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table><div style="font-size:11px;margin-top:3px;">${sum}</div>`);
    },

    // Workshop upgrades of the player (storage.workshop, read when the Workshop view was shown): one row per unit with damage and armour level.
    workshopHtml() {
        const w = tnt.data.storage.workshop;
        const codes = [...new Set([...Object.keys(w?.damage || {}), ...Object.keys(w?.armor || {})])];
        const cargo = Object.entries(w?.cargo || {}).sort((x, y) => x[1] - y[1]);
        if (!codes.length && !cargo.length) return frame('Upgrades', `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Workshop once</div>`);
        const all = [...TNT_ARMY_UNITS, ...TNT_FLEET_UNITS];
        const lv = (v) => (v === undefined ? '' : `<b>+${v}</b>`);
        const group = (label, kind) => {
            const list = codes.map(c => ({ c, u: all.find(x => x.code === c) || { name: c, kind: c.startsWith('s2') ? 'fleet' : 'army' } })).filter(x => x.u.kind === kind)
                .sort((x, y) => ((w.damage?.[y.c] || 0) + (w.armor?.[y.c] || 0)) - ((w.damage?.[x.c] || 0) + (w.armor?.[x.c] || 0)));
            if (!list.length) return '';
            return `<tr><td colspan="3" style="padding:3px 0 1px;font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:#6b5d3c;border-top:1px solid rgba(120,90,30,.5);">${label}</td></tr>`
                + list.map(({ c, u }) => `<tr><td style="padding:0 10px 0 0;white-space:nowrap;">${u.sprite ? spriteIcon(u, 18) : ''}${u.name}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;">${lv(w.damage?.[c])}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;">${lv(w.armor?.[c])}</td></tr>`).join('');
        };
        const th = (t) => `<td style="text-align:right;padding-left:12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">${t}</td>`;
        const rows = `<tr><td></td>${th('Damage')}${th('Armour')}</tr>` + group('Units', 'army') + group('Ships', 'fleet')
            + (cargo.length ? `<tr><td style="padding:3px 0 1px;font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:#6b5d3c;">Transport ships</td><td colspan="2" style="text-align:right;padding-left:12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">Cargo space</td></tr>`
                + cargo.map(([c, v]) => {
                    // capacity of one ship = base (merchant ship 500, freighter 50,000) + the Workshop upgrade; whole fleet = ships owned x that
                    const big = v >= 1000, base = big ? 50000 : 500, one = base + v, ships = (tnt.ikariam?.get?.military?.transporters?.() || {})[big ? 'maxFreighters' : 'max'];
                    const bar = segBar({ segs: [{ n: base, color: 'rgba(120,120,120,.45)', title: `base ${fmt(base)}` }, { n: v, color: '#7cc47c', title: `Workshop +${fmt(v)}` }],
                        label: `${fmt(one)} per ship`, right: Number.isFinite(ships) && ships > 0 ? `${fmt(ships)} ships · ${fmt(ships * one)}` : '' });
                    return `<tr><td style="padding:2px 10px 0 0;white-space:nowrap;">${transportIcon(big)}${big ? 'Freighter' : 'Merchant ship'}</td><td colspan="2" style="text-align:right;white-space:nowrap;padding-left:12px;"><b>+${fmt(v)}</b></td></tr><tr><td colspan="3" style="padding:0 0 2px;">${bar}</td></tr>`;
                }).join('') : '');
        return frame('Upgrades (account-wide)', `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`);
    },

    // Production frame of the Barracks / Shipyard building tooltip (what the town is training), lowest in the tooltip. Never empty: says so when nothing trains
    // or when the queue was never read (it is read when the Barracks / Shipyard side box is shown).
    productionHtml(cityId, kind) {
        const p = productionBlock(cityId, kind, 'Production');
        if (p) return p.html;
        const rec = tnt.data.storage.training?.[cityId]?.[kind];
        const msg = rec ? 'Nothing is being trained.' : `Queue not seen yet: open the ${kind === 'fleet' ? 'Shipyard' : 'Barracks'} of this town once.`;
        return frame('Production', `<div style="font-size:11px;color:${TIP_COLORS.mute};">${msg}</div>`);
    },

    // Transport frame alone (goods on their way to the town), used by the Town Hall and Palace building tooltips; '' when nothing is coming.
    incomingHtml(cityId) {
        const inc = cityId ? incomingBlock(cityId) : null;
        return inc ? inc.html : '';
    },

    // Transport column of the Resources table: the Transport frame of that town (always, whatever the tooltip option says).
    transportTip(cityId, troopsOnly = false) {
        const city = town(cityId);
        const inc = cityId ? incomingBlock(cityId, null, true, troopsOnly) : null;
        if (!inc) return null;
        if (troopsOnly) tnt.tooltip.lastTroopTip = { at: new Date().toTimeString().slice(0, 8), town: cityId, kind: troopsOnly, rows: (inc.fleets || []).map(f => `${f.other?.name}:${f.soldiers}/${f.warShips}`), lines: (inc.html.match(/<tr style="border-top/g) || []).length };   // dev report probe
        return tip({ minWidth: 300, title: cityLabel(city, `City ${cityId}`), topLines: [[inc.html]], age: inc.seenAgo });
    },

    // Population cell: where the inhabitants are (mine workers, free citizens, the rest) and the town income.
    populationTip(cityId) {
        const city = town(cityId);
        if (!city || !Number.isFinite(Number(city.population))) return null;
        const pop = Math.round(Number(city.population));
        const free = Number.isFinite(Number(city.citizens)) ? Math.floor(Number(city.citizens)) : 0;
        const { isl, wood, lux } = mineWorkers(cityId);
        const th = city.townHall, num = (v) => (Number.isFinite(v) && v !== null ? v : null);
        // Every job comes from the town's Town Hall view when it was opened (that split adds up to the population); the mine
        // screens are the fallback for the two mine jobs. null = not known yet.
        const job = {
            wood: num(th?.woodWorkers) ?? (wood ? wood.workers : null),
            lux: num(th?.specialWorkers) ?? (lux ? lux.workers : null),
            sci: num(th?.scientists), pri: num(th?.priests), free
        };
        const unknown = Object.keys(job).filter(k => job[k] === null);
        const known = Object.values(job).reduce((a, v) => a + (v || 0), 0);
        const rest = Math.max(0, pop - known);
        if (unknown.length === 1) job[unknown[0]] = rest;   // one missing job: the remainder is exactly that job
        const share = (n) => `${pop ? Math.round(n / pop * 100) : 0}%`;
        const luxIdx = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? isl.tradegoodType : null;
        const defs = [
            { k: 'wood', name: 'Wood workers', ico: ic(0), color: GREEN },
            { k: 'lux', name: 'Luxury workers', ico: luxIdx ? ic(luxIdx) : '', color: BLUE },
            { k: 'sci', name: 'Scientists', ico: icon('scientist', 'scientists'), color: PURPLE },
            { k: 'pri', name: 'Priests', ico: icon('priest', 'priests'), color: ORANGE },
            { k: 'free', name: 'Free citizens', ico: icon('population', 'free citizens'), color: YELLOW }];
        // columns: picture + job name (pictures in front, in a fixed-width box so the names line up) | citizens | share
        // jobs table: name | picture | number on a bar in the job's colour (bar length against the biggest job) | share of the inhabitants
        const have = defs.filter(d => job[d.k] !== null);
        const unsplit = unknown.length > 1 ? rest : 0;
        const big = Math.max(1, unsplit, ...have.map(d => job[d.k]));
        const nbar = (n, color) => `<span style="position:relative;display:block;margin-left:14px;min-width:100px;text-align:right;"><span style="position:absolute;left:0;top:1px;bottom:1px;width:${n > 0 ? Math.max(3, Math.round(n / big * 100)) : 0}%;background:${color};border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold(fmt(n))}</span></span>`;
        // a town without a Temple has no priests: say so instead of 0 and 0% (only when the buildings of the town are known)
        const noTemple = !!city.buildings && !(city.buildings.temple || []).length;
        const rows = have.map(d => ({ sw: null, cells: [`<span style="display:inline-block;width:20px;text-align:center;vertical-align:middle;">${d.ico}</span> ${d.name}`, d.k === 'pri' && noTemple && !job.pri ? mute('No temple') : nbar(job[d.k], d.color), d.k === 'pri' && noTemple && !job.pri ? '' : share(job[d.k])] }));
        if (unknown.length > 1) rows.push({ sw: null, cells: [`<span style="display:inline-block;width:20px;"></span> Not split yet (${unknown.map(k => defs.find(d => d.k === k).name.toLowerCase()).join(', ')})`, nbar(unsplit, GREY), share(unsplit)] });
        const segs = [...defs.map(d => ({ n: job[d.k] || 0, color: d.color, title: `${d.name} ${fmt(job[d.k] || 0)}` })), { n: unsplit, color: GREY, title: `not split yet ${fmt(unsplit)}` }];
        const workers = (job.wood || 0) + (job.lux || 0);
        // housing: unused housing space is lost gold (the town only grows while there is room), so it is the focus bar
        const housing = num(th?.housing);
        const bars = [];
        let housingBar = '';
        if (housing) {
            const hp = Math.min(100, Math.round(pop / housing * 100)), hue = Math.max(0, Math.min(120, Math.round((hp - 80) / 20 * 120)));
            housingBar = `<div title="Unused housing space means lost growth and gold"><div style="position:relative;height:17px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;"><span style="position:absolute;left:0;top:0;bottom:0;width:${hp}%;background:hsl(${hue},62%,58%);"></span><span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 6px;font-size:12px;font-weight:bold;line-height:16px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">Housing ${housingPct(pop, housing)}% full</span><span style="float:right;">${fmt(pop)} / ${fmt(housing)}</span></span></div></div>`;
        }
        // one picture centred on both bars (housing fill and the worker split), they describe the same inhabitants
        bars.push(iconBar(housingBar ? icon('population', 'inhabitants') : '', housingBar + segBar({ segs, label: `${fmt(workers)} workers · ${fmt((job.sci || 0) + (job.pri || 0))} sci/priests · ${fmt(free)} free${unsplit ? ` · ${fmt(unsplit)} ?` : ''}` })));
        // the other towns: rank and the difference to the average
        const list = ownCities().map(({ id, c }) => ({ id: String(id), v: Math.round(Number(c.population)) })).filter(x => Number.isFinite(x.v)).sort((a, b) => b.v - a.v);
        const n = list.length, avg = n ? list.reduce((a, x) => a + x.v, 0) / n : 0, me = list.findIndex(x => x.id === String(cityId));
        const diff = avg ? Math.round((pop / avg - 1) * 100) : 0;
        const ord = (i) => `${i}${['th', 'st', 'nd', 'rd'][(i % 100 > 10 && i % 100 < 14) ? 0 : Math.min(i % 10, 4) % 4] || 'th'}`;
        const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? '+' : ''}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : '';
        const figures = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${fmt(pop)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> inhabitants</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
        const goldBar = goldShareBar(cityId);
        if (goldBar) bars.push(goldBar);
        return tip({
            minWidth: 310, title: `Population · ${cityLabel(city, cityId)}`,
            topLines: [[frame('Jobs', tnt.tooltip.legendTable(['', 'Citizens', 'Share'], rows, [], 1))]], extraBars: bars,
            chipLines: goldBar ? [] : [[incomeChip(townIncome(cityId))]],
            notes: [unknown.length > 1 ? 'Open this town\'s Town Hall (and its mine screens) once to split the grey part.' : ''].filter(Boolean),
            footer: figures, age: ageSec(city)
        });
    },

    // Citizens cell. From the top: header, Mines frame (workers against places, bars), the bar free citizens against the inhabitants (population
    // icon in front), the chips, and at the bottom the big figure with how this town compares with the others.
    citizensTip(cityId) {
        const city = town(cityId);
        if (!city || !Number.isFinite(Number(city.citizens))) return null;
        const pop = Math.round(Number(city.population)) || 0, free = Math.floor(Number(city.citizens));
        const { isl, wood, lux } = mineWorkers(cityId);
        const luxIdx = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? isl.tradegoodType : null;
        const rows = [];
        let open = 0;
        [[wood, 0, 'Wood'], [lux, luxIdx, 'Luxury']].forEach(([m, idx, name]) => {
            if (!m || idx === null) return;
            const o = Math.max(0, m.max - m.workers), fill = m.max ? Math.min(100, Math.round(m.workers / m.max * 100)) : 0;
            open += o;
            const bar = `<span title="${fill}% of the places are worked" style="position:relative;display:block;margin-left:14px;min-width:110px;text-align:right;"><span style="position:absolute;left:0;right:0;top:1px;bottom:1px;background:rgba(0,0,0,.12);border-radius:2px;"></span><span style="position:absolute;left:0;width:${fill}%;top:1px;bottom:1px;background:${o > 0 ? '#f2a23c' : '#7cc47c'};border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold(fmt(m.workers))} / ${fmt(m.max)}</span></span>`;
            rows.push({ sw: null, cells: [`${ic(idx)} ${name} mine`, bar, bold(fmt(o), o > 0 ? TIP_COLORS.green : undefined)] });
        });
        const tops = rows.length ? [[frame('Mines', tnt.tooltip.legendTable(['', 'Workers', 'Open'], rows, [], 1))]] : [];
        const bars = [];
        if (pop) bars.push(iconBar(icon('population', 'inhabitants'), segBar({ segs: [{ n: free, color: BLUE, title: `free ${fmt(free)}` }, { n: Math.max(0, pop - free), color: 'rgba(0,0,0,0)' }], label: `Free ${Math.round(free / pop * 100)}%`, right: `${fmt(free)} of ${fmt(pop)}` })));
        // the other towns: rank and the difference to the average
        const list = ownCities().map(({ id, c }) => ({ id: String(id), v: Math.floor(Number(c.citizens)) })).filter(x => Number.isFinite(x.v)).sort((a, b) => b.v - a.v);
        const n = list.length, avg = n ? list.reduce((a, x) => a + x.v, 0) / n : 0, me = list.findIndex(x => x.id === String(cityId));
        const diff = avg ? Math.round((free / avg - 1) * 100) : 0;
        const ord = (i) => `${i}${['th', 'st', 'nd', 'rd'][(i % 100 > 10 && i % 100 < 14) ? 0 : Math.min(i % 10, 4) % 4] || 'th'}`;
        const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? '+' : ''}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : '';
        const figures = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${fmt(free)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> free citizens</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
        const goldBar = goldShareBar(cityId);
        if (goldBar) bars.push(goldBar);
        return tip({
            minWidth: 300, title: `Free citizens · ${cityLabel(city, cityId)}`,
            topLines: tops, extraBars: bars,
            chipLines: goldBar ? [] : [[incomeChip(townIncome(cityId))]],
            notes: [rows.length ? '' : 'Mine places show after the mine screen was seen once.'],
            footer: figures, age: ageSec(city)
        });
    },

    // Army / navy cell: the units of this town, the game's own tile in front of each.
    militaryTip(cityId, kind) {
        const city = town(cityId);
        if (!city) return null;
        const navy = kind === 'navy';
        const defs = navy ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
        const counts = (navy ? city.fleet : city.army) || {};
        const rows = defs.map(u => ({ u, n: parseInt(counts[u.code]) || 0 })).filter(r => r.n > 0).sort((a, b) => b.n - a.n);
        const total = rows.reduce((a, r) => a + r.n, 0) || (navy ? city.navy : city.militaryUnits);
        const name = navy ? 'Navy' : 'Army';
        if (!rows.length) return tip({ title: `${name} · ${cityLabel(city, cityId)}`, tag: Number.isFinite(total) ? fmt(total) : '', notes: [Number.isFinite(total) ? 'Units by type show after the troops view was seen.' : 'Troops not seen in this town yet.'] });
        const segs = rows.map((r, i) => ({ n: r.n, color: color(i, rows.length), title: `${r.u.name} ${fmt(r.n)}` }));
        const tbl = tnt.tooltip.legendTable(['', 'Count', 'Share'], rows.map(r => ({ sw: null, cells: [`${spriteIcon(r.u)}${r.u.name}`, bold(fmt(r.n)), `${Math.round(r.n / total * 100)}%`] })));
        const prod = productionBlock(cityId, navy ? 'fleet' : 'army');
        return tip({ minWidth: 240, title: `${name} · ${cityLabel(city, cityId)}`, tag: fmt(total), topLines: prod ? [[prod.html]] : undefined, extraBars: [segBar({ segs, label: `${rows.length} types`, right: fmt(total) })], chipLines: [totalChips(groupTotals(counts), navy ? 'fleet' : 'army'), [tbl]] });
    },

    // Header icon of a unit / ship column: the help page's stats (base values) and weapons.
    unitTip(code) {
        const u = [...TNT_ARMY_UNITS, ...TNT_FLEET_UNITS].find(x => x.code === code), st = TNT_UNIT_STATS[code];
        if (!u || !st) return null;
        // stat bars: each stat as a share of the best unit of its kind (land units or ships), so strong and weak units show at a glance
        const peers = Object.entries(TNT_UNIT_STATS).filter(([c]) => (c < 's300') === (code < 's300')).map(([, v]) => v);
        const top = (f) => Math.max(1, ...peers.map(f));
        const dmgOf = (v) => Math.max(...v.weapons.map(w => w[1]));
        const statBar = (label, val, f, kind) => bar({ pct: val / top(f) * 100, label, right: fmt(val), kind });
        // speed: against the fastest unit of its kind whose research you have (no research needed counts as had); all units if none known
        const rflags = tnt.data.storage.research || {};
        const hasRes = (c, v) => !v.req || !v.req.research || rflags[v.req.research.id] === true
            || Object.values(towns()).some(ct => (parseInt((v.req.building === 5 ? ct.fleet : ct.army)?.[c]) || 0) > 0);
        const speedBar = (me, myCode) => {
            const mine = Object.entries(TNT_UNIT_STATS).filter(([c, v]) => (c < 's300') === (myCode < 's300') && hasRes(c, v)).map(([, v]) => v.speed);
            const fastest = Math.max(1, ...mine, ...(hasRes(myCode, me) ? [me.speed] : []));
            return bar({ pct: Math.min(100, me.speed / fastest * 100), label: 'Speed vs fastest researched', right: `${fmt(me.speed)} / ${fmt(fastest)}`, kind: 'warn' });
        };
        const bars = [statBar('Hit points', st.hp, v => v.hp, 'ok'), statBar('Max damage', dmgOf(st), dmgOf, 'bad'), ...(st.armor > 0 ? [statBar('Armour', st.armor, v => v.armor, 'info')] : []), speedBar(st, code)];
        const chips = [chip({ label: 'size', value: fmt(st.size) }), ...(st.armor > 0 ? [] : [chip({ label: 'armour', value: 'none' })])];
        const up = workshopLine(code);
        const perHead = [chip({ label: ic('citizens'), value: fmt(st.citizens || 0), unit: 'inhabitants' }), chip({ label: GOLD_ICON, value: fmt(Math.round(upkeepAfter(st.upkeep || 0, code < 's300' ? 'fleet' : 'army') * 100) / 100), unit: upkeepUnit(code < 's300' ? 'fleet' : 'army') }), ...(st.load ? [chip({ label: SHIP_ICON, value: fmt(st.load), unit: 'load' })] : []),
            ...(st.upkeep ? [chip({ label: 'damage per upkeep', value: (Math.max(...st.weapons.map(w => w[1])) / upkeepAfter(st.upkeep, code < 's300' ? 'fleet' : 'army')).toFixed(1) })] : [])];
        // requirements: building level per town (best town) and the research
        const cities = Object.values(towns());
        const owned = cities.some(c => (parseInt((st.req && st.req.building === 5 ? c.fleet : c.army)?.[code]) || 0) > 0);
        const reqChips = [], reqBars = [];
        if (st.req) {
            const stats = cities.map(c => unitStatus(st.req, c, tnt.data.storage.research || {}, true).building);
            const known = stats.filter(b => b && b.have !== null).map(b => b.have);
            const best = known.length ? Math.max(...known) : null;
            reqChips.push(chip({ label: st.req.buildingName, value: `${st.req.level}${best === null ? '' : ' (best town ' + best + ')'}`, kind: best === null ? 'est' : best >= st.req.level ? 'good' : 'bad' }));
            if (best !== null) reqBars.push(bar({ pct: Math.min(100, best / st.req.level * 100), label: st.req.buildingName, right: `${best} / ${st.req.level}`, kind: best >= st.req.level ? 'ok' : 'bad' }));
            if (st.req.research) {
                const has = owned ? true : (tnt.data.storage.research || {})[st.req.research.id];
                reqChips.push(chip({ label: icon('research', 'research needed'), value: `${st.req.research.name}${has === true ? '' : has === false ? ' - missing' : ' - unknown'}`, kind: has === true ? 'good' : has === false ? 'bad' : 'est' }));
                if (has !== true) {
                    const ri = tnt.data.storage.researchInfo || {};
                    const plan = researchPlan(st.req.research.id, tnt.data.storage.research || {}, TNT_RESEARCH, ri.points || 0, ri.perHour || 0);
                    if (has === false && plan.missing.length) {
                        reqChips.push(chip({ label: 'researches to go', value: String(plan.missing.length), kind: 'bad' }));
                        reqChips.push(chip({ label: icon('research', 'research points needed'), value: plan.points ? fmt(plan.points) + (plan.unknownCost ? '+' : '') : '?', kind: plan.unknownCost ? 'est' : undefined }));
                        if (plan.hours !== null && plan.points) reqChips.push(chip({ label: icon('time', 'time to the research'), value: (plan.hours <= 0 ? 'enough points' : '~' + formatDuration(plan.hours * 3600)), kind: 'est' }));
                        if (plan.points && ri.points) reqBars.push(bar({ pct: Math.min(100, ri.points / plan.points * 100), label: icon('research') + ' Research points', right: `${fmt(ri.points)} / ${fmt(plan.points)}`, kind: ri.points >= plan.points ? 'ok' : 'warn' }));
                    } else if (has === undefined) {
                        reqChips.push(chip({ label: 'tip', value: 'open the Research Advisor to read your researches', kind: 'est' }));
                    }
                }
            }
        }
        const tbl = tnt.tooltip.legendTable(['Weapon', 'Damage', 'Accuracy'], st.weapons.map(w => ({ sw: null, cells: [w[0], bold(fmt(w[1])), `${w[2]}%`] })));
        return tip({ minWidth: 240, title: u.name, tag: bold(fmt(Math.max(...st.weapons.map(w => w[1])))), extraBars: [...bars, ...reqBars], chipLines: [chips, costChips(st.cost, 'cost'), perHead, reqChips, up, [tbl]],
            notes: [`${st.role}. The tag is the strongest weapon (max damage per unit). Cost, upkeep and inhabitants are per unit (upkeep per hour is assumed). Base values from the game help page; click the icon to open it (this also reads which researches you have). A dimmed unit in the table cannot be trained yet.`] });
    },

    // Count cell of a unit / ship type: this town (cityId 'all' = every town, one row per town) with its hit points and max damage.
    unitCellTip(code, cityId) {
        const u = [...TNT_ARMY_UNITS, ...TNT_FLEET_UNITS].find(x => x.code === code), st = TNT_UNIT_STATS[code];
        if (!u || !st) return null;
        const kind = u.kind === 'fleet' ? 'fleet' : 'army';
        const each = Math.max(...st.weapons.map(w => w[1]));
        const cities = towns();
        const own = cityId === 'all' ? Object.values(cities) : [cities[cityId]].filter(Boolean);
        const rows = own.map(c => ({ c, n: parseInt(c[kind]?.[code]) || 0 })).filter(r => r.n > 0).sort((a, b) => b.n - a.n);
        const n = rows.reduce((a, r) => a + r.n, 0);
        const prod = cityId === 'all' ? null : productionBlock(cityId, kind), inc = cityId === 'all' ? null : incomingBlock(cityId, null, true, kind === 'fleet' ? 'fleet' : 'army');
        const extra = [inc ? [inc.html] : null, prod ? [prod.html] : null].filter(Boolean);
        if (!n) return extra.length ? tip({ minWidth: 260, title: `${u.name} · ${cityLabel(cities[cityId], cityId)}`, topLines: extra, notes: ['None stationed yet.'] }) : null;
        const tot = groupTotals({ [code]: n });
        // this unit type as a share of everything stationed there (damage, hit points, upkeep)
        const scope = groupTotals(cityId === 'all' ? (tnt.dataCollector.calculateTotals()[kind] || {}) : (cities[cityId]?.[kind] || {}));
        const share = (label, a, b, k) => (b > 0 ? bar({ pct: a / b * 100, label, right: `${Math.round(a / b * 100)}%`, kind: k }) : '');
        const shareBars = [share('Share of damage', tot.damage, scope.damage, 'bad'), share('Share of hit points', tot.hp, scope.hp, 'ok'), share('Share of upkeep', tot.upkeep, scope.upkeep, 'warn')].filter(Boolean);
        const lines = [totalChips(tot, kind === 'fleet' ? 'fleet' : 'army'), costChips(tot.cost, 'built for'), workshopLine(code)];
        if (cityId === 'all' && rows.length > 1) lines.push([tnt.tooltip.legendTable(['Town', 'Count', 'Dmg', 'Upkeep'], rows.map(r => ({ sw: null, cells: [cityLabel(r.c), fmt(r.n), bold(fmt(r.n * each)), fmt(Math.round(upkeepAfter(r.n * (st.upkeep || 0), kind === 'fleet' ? 'fleet' : 'army')))] })))]);
        return tip({ minWidth: 220, title: `${u.name}${cityId === 'all' ? ' - all towns' : ' · ' + cityLabel(own[0], cityId)}`, tag: bold(fmt(n)), topLines: extra, extraBars: shareBars, chipLines: lines,
            notes: [`Each: ${fmt(each)} damage, ${fmt(st.hp)} hit points, ${fmt(Math.round(upkeepAfter(st.upkeep || 0, kind === 'fleet' ? 'fleet' : 'army') * 100) / 100)} upkeep (gold per hour${upkeepFactor(kind === 'fleet' ? 'fleet' : 'army') === null ? ', before research' : ', after research'}), ${fmt(st.citizens || 0)} inhabitants. Base values.`] });
    },

    // One Big Full Army / Navy handle: what it holds and what is missing.
    // away: a handle of units standing in a foreign town ({ box, home, town } from abroadList)
    // An army / navy button on the world and island views: a picture and a big number per unit type, missing ones in red, the total
    // at the bottom (tooltips open above the mouse). place: the town's name, " (abroad)" included.
    badgeTip(kind, box, place) {
        const defs = kind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS, name = kind === 'army' ? 'army' : 'navy';
        const set = box.extra ? box.units : { ...box.units, ...Object.fromEntries(Object.keys(box.missing || {}).map(c => [c, box.units[c] || 0])) };
        const tiles = defs.filter(u => u.code in set).map(u => {
            const n = box.units[u.code] || 0, miss = (box.missing || {})[u.code] || 0;
            return `<div style="min-width:52px;text-align:center;"><div style="height:36px;${n ? '' : 'opacity:.35;'}">${spriteIcon(u, 36).replace('margin-right:5px;', '')}</div><div style="font-size:16px;font-weight:bold;color:#000;line-height:1.2;">${fmt(n)}</div>${miss ? `<div style="font-size:11px;font-weight:bold;color:${TIP_COLORS.red};line-height:1.1;">-${fmt(miss)}</div>` : ''}<div style="font-size:9.5px;color:${TIP_COLORS.mute};line-height:1.2;max-width:64px;">${u.name}</div></div>`;
        }).join('');
        const total = Object.values(box.units).reduce((a, n) => a + n, 0), pct = Math.floor((box.ratio || 0) * 100);
        const sum = `<div style="text-align:center;margin:4px 0 2px;"><b style="font-size:20px;color:#000;">${fmt(total)}</b> <span style="color:${TIP_COLORS.mute};">${kind === 'army' ? 'units' : 'ships'}</span></div>`;
        const share = box.full || box.extra ? '' : bar({ pct, label: `${pct}% of a full ${name}`, kind: 'warn' });
        return tip({ minWidth: 220, title: box.full ? `Full ${name}` : box.extra ? 'Outside the full set' : `Incomplete ${name}`, titleSub: escHtml(place),
            extraBars: [`<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 8px;max-width:340px;">${tiles}</div>`, sum, share] });
    },

    // The enemy chip of an island on the world view: each player with their towns there and the town levels.
    enemyTownsTip(players) {
        const frames = players.map(p => frame(escHtml(p.name), p.towns.map(t => `<div style="display:flex;justify-content:space-between;gap:14px;"><span>${escHtml(t.name)}</span><b style="color:#000;">${t.level ? fmt(t.level) : ''}</b></div>`).join('')));
        return tip({ minWidth: 200, title: 'Enemy towns here', extraBars: frames });
    },

    fullForceTip(kind, index, cityId, away) {
        const force = FULL_FORCES[kind];
        const city = away ? null : town(cityId), set = fullSet(tnt.settings.get(force.setting), force.defaults), box = away ? away.box : forceBoxes(city?.[kind], set)[index];
        if (!box) return null;
        const title = `${force.name} · ${away ? `${String(away.town).replace(/</g, '&lt;')} (from ${String(away.homes).replace(/</g, '&lt;')})` : cityLabel(city, cityId)}`;
        const defs = kind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS;
        if (box.extra) {
            const left = defs.filter(u => box.units[u.code]).map(u => ({ sw: null, cells: [`${spriteIcon(u)}${u.name}`, bold(fmt(box.units[u.code]))] }));
            return tip({ minWidth: 220, title, tag: 'left over', tagKind: 'bad',
                chipLines: [[tnt.tooltip.legendTable(['Unit', 'Here'], left)]], notes: [`These fit in no full ${kind === 'army' ? 'army' : 'navy'}. Drag the handle to another town to send them.`] });
        }
        const rows = Object.entries(set).map(([code, need]) => {
            const u = defs.find(x => x.code === code), n = box.units[code] || 0;
            return { sw: null, cells: [`${spriteIcon(u)}${u.name}`, bold(fmt(n)), n < need ? bold(fmt(need - n), TIP_COLORS.red) : ''] };
        });
        return tip({ minWidth: 220, title, tag: box.full ? 'complete' : `${Math.floor(box.ratio * 100)}%`, tagKind: box.full ? 'good' : 'bad',
            chipLines: [[tnt.tooltip.legendTable(['Unit', 'Here', box.full ? '' : 'Missing'], rows)]],
            notes: [`Drag the handle to another town to send ${box.full ? (kind === 'army' ? 'this army' : 'this navy') : 'these units'}.`] });
    },

    // A unit, total or damage cell of an Abroad row where the town has its own garrison: a duel, ours against theirs.
    // what: a unit code, 'total' or 'damage'
    abroadTip(kind, what, townId) {
        const defs = kind === 'fleet' ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
        const unit = defs.find(x => x.code === what), c = comparedTown(townId, kind);
        if (!c || (!unit && what !== 'total' && what !== 'damage') || (unit && !TNT_UNIT_STATS[what])) return null;
        const force = kind === 'fleet' ? 'navy' : 'army';
        const counts = (side) => side?.byCode || {};
        const value = (byCode) => (unit ? parseInt(byCode[what]) || 0 : what === 'damage' ? groupMaxDamage(byCode).total : defs.reduce((x, u) => x + (parseInt(byCode[u.code]) || 0), 0));
        const mine = value(counts(c.ours)), theirs = value(counts(c.foe)), coming = value(counts(c.coming)), d = mine - theirs;
        const who = String(c.owner || 'Theirs').replace(/</g, '&lt;');
        const ratio = (x, y) => (x / y >= 10 ? Math.round(x / y) : Math.round(x / y * 10) / 10);
        const verdict = !theirs ? 'they have none' : !mine ? 'you have none' : d === 0 ? 'even' : ratio(Math.max(mine, theirs), Math.min(mine, theirs)) === 1 ? (d > 0 ? 'you lead, barely' : 'they lead, barely') : d > 0 ? `you lead ${ratio(mine, theirs)} : 1` : `they lead ${ratio(theirs, mine)} : 1`;
        const BROWN = '#c99a62';
        const sign = (ch, col, title, size = 18) => `<span title="${title}" style="font-size:${size}px;line-height:${size + 12}px;color:${col};">${ch}</span>`;
        const picture = unit ? spriteIcon(unit, 40) : what === 'damage' ? sign('\u2694', '#000', 'max damage', 28) : sign('\u03a3', '#000', `all ${force} units`, 28);
        const side = (n, name, col, align, more = '') => `<div style="flex:1;text-align:${align};"><div style="font-size:22px;line-height:24px;font-weight:bold;color:${col};">${fmt(n)}</div><div style="font-size:10px;color:${TIP_COLORS.mute};">${name}${more}</div></div>`;
        const versus = `<div style="display:flex;align-items:center;gap:8px;margin:2px 0;">${side(mine, 'You', TIP_COLORS.green, 'right', coming ? ` <b style="color:#8a5a22 !important;">+${fmt(coming)} on the way</b>` : '')}<div style="line-height:0;">${picture}</div>${side(theirs, who, TIP_COLORS.red, 'left')}</div>`;
        const plus = (n) => (n ? ` <span style="color:#4a2a00;">+${fmt(n)}</span>` : '');
        const duel = (x, more, y, label, right) => segBar({ segs: [{ n: x, color: '#7cc47c' }, { n: more, color: BROWN, title: 'on the way' }, { n: y, color: '#ea6b62' }], label, right });
        const all = mine + coming + theirs || 1;
        const tug = duel(mine, coming, theirs, `${Math.round(mine / all * 100)}%`, `${Math.round(theirs / all * 100)}%`);
        // one figure, both sides: two bars scaled to the bigger side, ours with what is on the way in brown, the sign in front
        const scaled = (n, extra, max, color, label) => segBar({ segs: [{ n, color }, { n: extra, color: BROWN, title: 'on the way' }, { n: max - n - extra, color: 'transparent' }], label, right: `${fmt(n)}${plus(extra)}` });
        const pair = (icn, label, x, y, more) => { const max = Math.max(x + more, y, 1); return iconBar(icn, scaled(x, more, max, '#7cc47c', label) + scaled(y, 0, max, '#ea6b62', '')); };
        const heart = sign('\u2665', TIP_COLORS.red, 'hit points'), swords = sign('\u2694', '#000', 'max damage');
        const us = groupTotals(counts(c.ours)), them = groupTotals(counts(c.foe)), on = groupTotals(counts(c.coming));
        const army = frame(`Whole ${force}`, pair(heart, 'Hit points', us.hp, them.hp, on.hp) + (what === 'damage' ? '' : pair(swords, 'Max damage', us.damage, them.damage, on.damage)));
        // one unit: its own hit points and damage; total and damage: one duel bar per unit type either side has
        let detail;
        if (unit) {
            const st = TNT_UNIT_STATS[what];
            detail = frame(unit.name, pair(heart, 'Hit points', mine * st.hp, theirs * st.hp, coming * st.hp) + pair(swords, 'Max damage', mine * unitMaxDamage(what), theirs * unitMaxDamage(what), coming * unitMaxDamage(what)));
        } else {
            const each = (code) => (what === 'damage' ? unitMaxDamage(code) : 1);
            const of = (s, code) => (parseInt(counts(s)[code]) || 0) * each(code);
            const rows = defs.map(u => ({ u, x: of(c.ours, u.code), y: of(c.foe, u.code), more: of(c.coming, u.code) })).filter(r => r.x + r.y + r.more > 0);
            detail = frame(what === 'damage' ? 'Damage by unit' : 'Unit by unit', rows.map(r => iconBar(spriteIcon(r.u), duel(r.x, r.more, r.y, `${fmt(r.x)}${plus(r.more)}`, fmt(r.y)))).join(''));
        }
        // behind: what is here, on the way (brown) and in our own towns (blue), and what is still missing
        let answer = '';
        if (d < 0) {
            const athome = Object.values(towns()).reduce((x, t) => x + value(t[kind] || {}), 0);
            const use = Math.min(athome, Math.max(0, -d - coming)), short = Math.max(0, -d - coming - use);
            // big figures (damage) are cut to thousands here, so the texts fit in one bar
            const few = (n) => (n >= 10000 ? `${Math.round(n / 1000)}k` : fmt(n));
            const parts = [`${few(mine)} here`, coming ? `${few(coming)} coming` : '', use ? `${few(use)} at home` : ''].filter(Boolean).join(' \u00b7 ');
            answer = frame(`To match them: ${fmt(-d)} more${what === 'damage' ? ' damage' : ''}`,
                segBar({ segs: [{ n: mine, color: '#7cc47c', title: 'here' }, { n: Math.min(coming, -d), color: BROWN, title: 'on the way' }, { n: use, color: '#8fb8e0', title: 'in your towns' }, { n: short, color: '#ea6b62', title: 'missing' }], label: parts, right: short ? `${few(short)} missing` : 'enough' }));
        }
        // the tooltip opens above the mouse, so it is read from the bottom: the duel and who leads are last, the detail is highest
        const lead = `<div style="text-align:center;font-size:13px;margin:0 0 2px;">${bold(verdict, d < 0 ? TIP_COLORS.red : d > 0 ? TIP_COLORS.green : '#000')}</div>`;
        // land battles only: who would win if the two armies fought now (an estimate, shared/battleSim.js), and again with what is on the way
        let forecast = '';
        if (kind === 'army' && theirs) {
            const show = (p, label) => {
                const word = p.outcome === 'win' ? 'you win' : p.outcome === 'lose' ? 'they win' : 'no winner yet';
                const loser = p.outcome === 'win' ? 'they' : 'you';
                const why = p.outcome === 'open' ? (p.rounds < 40 ? `both run out of morale in round ${p.rounds}` : `after ${p.rounds} rounds`)
                    : p.fled ? `${loser} run out of morale in round ${p.rounds}` : `${loser === 'they' ? 'all their' : 'all your'} units fall by round ${p.rounds}`;
                const col = p.outcome === 'win' ? TIP_COLORS.green : p.outcome === 'lose' ? TIP_COLORS.red : '#000';
                return `<div style="text-align:center;font-size:12px;">${label}${bold(word, col)} <span style="color:${TIP_COLORS.mute};font-size:10.5px;">${why}</span></div>`
                    + segBar({ segs: [{ n: p.mine, color: '#7cc47c', title: 'your hit points left' }, { n: 2 - p.mine - p.theirs, color: 'transparent' }, { n: p.theirs, color: '#ea6b62', title: 'their hit points left' }], label: `yours left ${Math.round(p.mine * 100)}%`, right: `theirs left ${Math.round(p.theirs * 100)}%` });
            };
            const now = predict(counts(c.ours), counts(c.foe), c.level, { wall: true });
            const all = { ...counts(c.ours) };
            for (const [code, n] of Object.entries(counts(c.coming))) all[code] = (all[code] || 0) + n;
            forecast = frame(`Battle prediction \u00b7 ${c.level ? `Town Hall ${c.level}` : 'Town Hall unknown, 25+ assumed'}`,
                (c.coming?.total ? show(predict(all, counts(c.foe), c.level, { wall: true }), 'with those coming: ') : '') + show(now, c.coming?.total ? 'now: ' : ''));
        }
        const name = unit ? unit.name : what === 'damage' ? 'Max damage' : kind === 'fleet' ? 'All ships' : 'All units';
        return tip({
            minWidth: 300, title: `${name} · ${String(c.name).replace(/</g, '&lt;')}`,
            // the total and damage tooltips are tall already: the prediction sums up the whole army there
            extraBars: [mute(forecast ? 'Estimate from base values, with their town wall; no upgrades or allies.' : 'Base values; their workshop upgrades cannot be seen.'), forecast && !unit ? '' : army, detail, answer, versus, tug, lead, forecast],
            age: c.readAt ? (Date.now() - c.readAt) / 1000 : undefined
        });
    },

    // Damage cell of the Army / Navy table (cityId 'all' = the Total row): max damage per unit type, count x strongest weapon.
    damageTip(cityId, kind) {
        const navy = kind === 'fleet';
        const defs = navy ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
        const cities = towns();
        let counts, title;
        if (cityId === 'all') {
            counts = tnt.dataCollector.calculateTotals()[kind] || {};
            title = `${navy ? 'Navy' : 'Army'} max damage - all towns`;
        } else {
            const city = cities[cityId];
            if (!city) return null;
            counts = city[kind] || {};
            title = `${navy ? 'Navy' : 'Army'} max damage · ${cityLabel(city, cityId)}`;
        }
        const { total, rows } = groupMaxDamage(counts);
        const tot = groupTotals(counts);
        if (!rows.length) return tip({ title, notes: ['No units seen in the troops view yet (or none stationed).'] });
        const nameOf = (code) => defs.find(u => u.code === code);
        const segs = rows.map((r, i) => ({ n: r.sum, color: color(i, rows.length), title: `${nameOf(r.code)?.name || r.code} ${fmt(r.sum)}` }));
        const tbl = tnt.tooltip.legendTable(['', 'Count', 'Dmg each', 'Sum', 'Hit points'], rows.map(r => { const u = nameOf(r.code); const w = TNT_UNIT_STATS[r.code]?.weapons || []; return { sw: null, cells: [`${u ? spriteIcon(u) : ''}${u?.name || r.code}`, fmt(r.n), `${fmt(r.each)}`, bold(fmt(r.sum)), fmt(r.n * (TNT_UNIT_STATS[r.code]?.hp || 0))], title: w.map(x => `${x[0]} ${x[1]}`).join(' / ') }; }));
        // reconcile with the game's gold tooltip (header upkeep = whole player): army + navy computed here, the rest is unexplained
        const recon = [];
        if (cityId === 'all') {
            const f = tnt.ikariam.get.player.finances();
            const gameUp = f && Number.isFinite(f.upkeep) ? Math.abs(f.upkeep) : null;
            if (gameUp !== null) {
                const calc = tnt.dataCollector.calculateTotals(), disc = tnt.data.storage.upkeepDiscount;
                const rawA = groupTotals(calc.army || {}).upkeep, rawF = groupTotals(calc.fleet || {}).upkeep;
                const mine = disc ? Math.round(rawA * (1 - disc.army / 100)) + Math.round(rawF * (1 - disc.fleet / 100)) : rawA + rawF, diff = gameUp - mine;
                // quiet when it adds up; only speak when the Finances screen is unseen or the numbers differ
                if (!disc) recon.push(chip({ label: 'tip', value: 'open the game Finances screen once to apply your research discount', kind: 'est' }));
                else if (Math.abs(diff) > 1) recon.push(chip({ label: 'game upkeep', value: fmt(gameUp), unit: '/h' }), chip({ label: 'difference', value: fmt(diff), kind: 'est' }));
            }
        }
        return tip({ minWidth: 300, title, tag: bold(fmt(total)), extraBars: [segBar({ segs, label: `${rows.length} types`, right: fmt(total) })], chipLines: [totalChips(tot, navy ? 'fleet' : 'army'), costChips(tot.cost, 'built for'), ...(recon.length ? [recon] : []), [tbl]],
            notes: ['Upkeep (gold per hour, after your research discount once the Finances screen was seen) and inhabitants are the sum over the units. Max damage = count x the damage of the unit\'s strongest weapon, base values from the game help pages. Accuracy, enemy armor, research and upgrades are not included.'] });
    },

    // Header icons Population / Citizens / Military / Navy: all own towns, one bar split per town and a table.
    groupTip(key) {
        const def = {
            population: { title: 'Population', val: c => Math.round(Number(c.population)), cols: [icon('population', 'inhabitants'), icon('citizen', 'free citizens'), icon('citizen', 'free citizens') + ' %', icon('scientist', 'scientists')], extra: (c, v) => { const f = Math.floor(Number(c.citizens)), sc = sciOf(c); return [bold(fmt(v)), fmt(f), `${v ? Math.round(f / v * 100) : 0}%`, sc !== null ? fmt(sc) : mute('?')]; } },
            citizens: { title: 'Free citizens', val: c => Math.floor(Number(c.citizens)), cols: [icon('citizen', 'free citizens'), icon('population', 'inhabitants'), icon('citizen', 'free citizens') + ' %'], extra: (c, v) => { const p = Math.round(Number(c.population)); return [bold(fmt(v)), fmt(p), `${p ? Math.round(v / p * 100) : 0}%`]; } },
            militaryUnits: { title: 'Army', val: c => c.militaryUnits, cols: ['Units'], extra: (c, v) => [bold(fmt(v))] },
            navy: { title: 'Navy', val: c => c.navy, cols: ['Ships'], extra: (c, v) => [bold(fmt(v))] }
        }[key];
        if (!def) return null;
        const rows = ownCities().map(({ c }) => ({ c, v: def.val(c) })).filter(r => Number.isFinite(r.v)).sort((a, b) => b.v - a.v);
        if (!rows.length) return tip({ title: `${def.title} - nothing seen yet` });
        const total = rows.reduce((a, r) => a + r.v, 0);
        const segs = rows.map((r, i) => ({ n: r.v, color: color(i, rows.length), title: `${r.c.name}: ${fmt(r.v)}` }));
        const sum = (f) => rows.reduce((a, r) => a + f(r.c), 0);
        const sciKnown = rows.filter(r => sciOf(r.c) !== null);
        const sciTot = sciKnown.length ? bold(fmt(sciKnown.reduce((a, r) => a + sciOf(r.c), 0)) + (sciKnown.length < rows.length ? '+' : '')) : mute('?');
        const tot = key === 'population' ? [bold(fmt(total)), fmt(sum(c => Math.floor(Number(c.citizens)) || 0)), '', sciTot] : key === 'citizens' ? [bold(fmt(total)), fmt(sum(c => Math.round(Number(c.population)) || 0)), ''] : [bold(fmt(total))];
        const tbl = tnt.tooltip.legendTable(['City', ...def.cols], [
            ...rows.map((r, i) => ({ sw: color(i, rows.length), cells: [cityLabel(r.c), ...def.extra(r.c, r.v)] })),
            { sw: 'transparent', total: true, cells: [bold('Total'), ...tot] }]);
        const oldest = Math.max(...rows.map(r => (Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1000 : 0)));
        return tip({ minWidth: 300, title: `${def.title} - ${rows.length} ${rows.length === 1 ? 'city' : 'cities'}`, tag: bold(fmt(total)), extraBars: [segBar({ segs })], chipLines: [[tbl]], footer: key === 'population' && sciKnown.length < rows.length ? "? = open that town's Town Hall once" : '', age: oldest || undefined });
    },

    // Total row cell of a resource: where the stock is, and how much of it a pillager could take.
    totalTip(key) {
        const rows = ownCities().map(({ c }) => ({ c, v: Number.isFinite(c[key]) ? c[key] : null })).filter(r => r.v !== null).sort((a, b) => b.v - a.v);
        if (!rows.length) return null;
        const total = rows.reduce((a, r) => a + r.v, 0);
        const segs = rows.map((r, i) => ({ n: r.v, color: color(i, rows.length), title: `${r.c.name}: ${fmt(r.v)}` }));
        let looted = 0, known = false;
        const lines = rows.map((r, i) => {
            const cap = r.c.capacity?.[key], safe = warehouseSafe(r.c);
            const loot = safe === null ? null : Math.max(0, r.v - safe);
            if (loot !== null) { known = true; looted += loot; }
            return { sw: color(i, rows.length), cells: [cityLabel(r.c), bold(fmt(r.v)), Number.isFinite(cap) && cap ? `${Math.round(r.v / cap * 100)}%` : '-', loot === null ? mute('?') : bold(fmt(loot), loot > 0 ? TIP_COLORS.red : undefined)] };
        });
        lines.push({ sw: 'transparent', total: true, cells: [bold('Total'), bold(fmt(total)), '', known ? bold(fmt(looted), looted > 0 ? TIP_COLORS.red : undefined) : ''] });
        const oldest = Math.max(...rows.map(r => (Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1000 : 0)));
        return tip({ minWidth: 320, title: `${RES_NAME[key]} - total stock`, tag: bold(fmt(total)), extraBars: [segBar({ segs })], chipLines: [[tnt.tooltip.legendTable(['City', 'Stock', 'Full', 'Lootable'], lines)]], age: oldest || undefined });
    },

    // Total row label: the player's gold (the header gives the whole player only; per town gold is not collected yet).
    financesTip() {
        const f = tnt.ikariam.get.player.finances();
        if (!f || !Number.isFinite(f.income)) return tip({ title: 'Finances', notes: ['Not seen yet.'] });
        const income = f.income, upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), costs = upkeep + sci, net = income - costs;
        const pct = income > 0 ? Math.round(costs / income * 100) : 100;
        const sg = (v) => `${v < 0 ? '-' : '+'}${fmt(Math.abs(Math.round(v)))}`;
        const nc = net < 0 ? TIP_COLORS.red : TIP_COLORS.green;
        const row = (label, v, col) => ({ sw: null, cells: [label, bold(sg(v), col), sg(v * 24)] });
        const tbl = tnt.tooltip.legendTable(['', '/h', '/24h'], [
            row('Income', income, TIP_COLORS.green), row('Upkeep', -upkeep, upkeep ? TIP_COLORS.red : undefined), row("Scientists' upkeep", -sci, sci ? TIP_COLORS.red : undefined),
            { sw: null, total: true, cells: [bold('Net'), bold(sg(net), nc), bold(sg(net * 24), nc)] }]);
        return tip({
            minWidth: 280, title: 'Finances', tag: bold(Number.isFinite(f.gold) ? fmt(Math.round(f.gold)) : '', ''),
            bar: { pct: Math.min(100, pct), kind: pct >= 100 ? 'bad' : pct >= 85 ? 'warn' : 'ok', label: `Costs take ${pct}% of income`, right: `Net ${sg(net)}/h` },
            lowerBars: costs ? [segBar({ segs: [{ n: upkeep, color: RED, title: `upkeep ${fmt(upkeep)}` }, { n: sci, color: YELLOW, title: `scientists ${fmt(sci)}` }], label: `Upkeep ${fmt(upkeep)}`, right: `Scientists ${fmt(sci)}` })] : [],
            chipLines: [[tbl], [Number.isFinite(f.ambrosia) ? chip({ label: icon('ambrosia'), value: fmt(f.ambrosia), kind: 'gold' }) : null, Number.isFinite(f.gold) ? chip({ label: icon('gold', 'gold in 24h') + ' in 24h', value: `~${fmt(Math.round(f.gold + net * 24))}`, kind: 'est' }) : null]],
            notes: ['Whole player, per hour (unit assumed). Per town gold is not collected yet.']
        });
    },

    // Extras of the resource cell tooltip (called from resourceTip): { lowerBars, chipLines }.
    resourceExtras(city, key, f, cityId) {
        let safeBar = null;
        const lowerBars = [], chipLines = [], frames = [];   // frames: the Production and Transport boxes, drawn at the top of the tooltip
        // every town that produces this resource, also when this town does (option Show Production)
        const prod = ownCities().map(({ c }) => ({ c, f: resourceFacts(c, key) })).filter(x => x.f.produced).sort((a, b) => (b.f.stock || 0) - (a.f.stock || 0));
        if (prod.length && optOn('tooltipShowProduction')) {
            // the /h cell carries a data bar (length = share of the best producer, colour red -> green by how the town does)
            const hi = Math.max(1, ...prod.map(x => x.f.perHour || 0)), lo = Math.min(...prod.map(x => x.f.perHour || 0));
            const hueOf = (v) => (hi > lo ? Math.round((v - lo) / (hi - lo) * 120) : 120);
            const perHourCell = (v) => `<span style="position:relative;display:block;margin-left:14px;min-width:84px;text-align:right;"><span style="position:absolute;left:0;top:1px;bottom:1px;width:${Math.max(4, Math.round(v / hi * 100))}%;background:hsl(${hueOf(v)},55%,66%);border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold(`+${fmt(v)}`)}</span></span>`;
            const rowsP = prod.map(x => ({ sw: null, cells: [key === 'wood' ? ic(0) + ' ' + cityLabel(x.c, '?', true) : cityLabel(x.c), bold(fmt(x.f.stock ?? 0)), perHourCell(x.f.perHour || 0)] }));
            rowsP.push({ sw: null, total: true, cells: [bold('Total'), bold(fmt(prod.reduce((a, x) => a + (x.f.stock || 0), 0))), bold(`+${fmt(prod.reduce((a, x) => a + (x.f.perHour || 0), 0))}`)] });
            const tableP = tnt.tooltip.legendTable(['Produced in', 'Stock', '/h'], rowsP, [], 2);
            frames.push([frame('Production', key === 'wood' ? `<div class="tntNoCityOrder">${tableP}</div>` : tableP)]);   // wood: no luxury good pictures, so the town order module keeps out
        }
        const inc = cityId ? incomingBlock(cityId, key) : null;
        if (inc) {
            const sum = inc.total[key] || 0;
            const after = f.stock !== null ? f.stock + sum : null;
            // the bar and the table's total line show the incoming goods; only a delivery that does not fit the warehouse is worth a chip
            if (after !== null && f.capacity && after > f.capacity) chipLines.push([chip({ label: 'over capacity by', value: fmt(after - f.capacity), kind: 'bad' })]);
            frames.unshift([inc.html]);   // Transport above Production
        }
        const safe = warehouseSafe(city);
        if (safe !== null && f.stock !== null) {
            const s = Math.min(f.stock, safe), loot = Math.max(0, f.stock - safe);
            // the scale is the safe amount (100%) while the stock is below it: green = protected, empty = room left.
            // Above it the scale grows to the stock: green up to the safe amount, red = lootable.
            const sb = segBar({ segs: [{ n: s, color: GREEN, title: `safe ${fmt(s)}` }, { n: loot, color: RED, title: `lootable ${fmt(loot)}` }, { n: Math.max(0, safe - s), color: 'rgba(0,0,0,0)', title: `room left ${fmt(safe - s)}` }], label: `Safe ${fmt(s)} / ${fmt(safe)}`, right: loot > 0 ? `Lootable ${fmt(loot)}` : `Room left ${fmt(safe - s)}` });
            safeBar = iconBar(icon('safe', 'theft security'), sb);   // drawn in the Warehouse frame with the Full bar
        }
        if (key === 'wine') {
            const w = wineOutlook(city, Date.now(), wineOf(city));
            const wine = wineRow(city, w);
            if (wine) lowerBars.push(wine);
            if (w && w.net < 0) {
                const short = Math.ceil(-w.net * 24 - w.stock);
                if (short > 0) chipLines.push([chip({ label: 'short for 24h', value: fmt(short), kind: 'bad' })]);
            }
        }
        return { lowerBars, chipLines, frames, safeBar };
    },

    // Header icons of the Mines group: every mine of the player, one row per island (towns on one island share the mines), so the
    // mines compare at a glance. Columns: level (arrow while an upgrade runs), own workers, pool for the next level, bonus, own production.
    // The bar splits the own production per island. Mine screens not seen yet show "?" / "-".
    minesHeaderTip(which) {
        const wood = which === 'wood';
        const groups = new Map();
        ownCities().forEach(({ id, c }) => {
            const m = /(\d+)\s*:\s*(\d+)/.exec(c.cityIslandCoords || '');
            const isl = tnt.dataCollector.islandOfCity(id);
            if (!m || !isl) return;
            const k = `${m[1]}:${m[2]}`;
            if (!groups.has(k)) groups.set(k, { k, isl, towns: [] });
            groups.get(k).towns.push({ id, c });
        });
        const now = Date.now();
        const goodRank = (r) => { const t = r.isl?.tradegoodType; return t ? Number(t) : 9; };   // tradegoodType 1..4 = wine, marble, crystal glass, sulfur
        const rows = [...groups.values()].map(({ k, isl, towns }) => {
            const resKey = wood ? 'wood' : TRADEGOOD_KEYS[isl.tradegoodType];
            const level = wood ? isl.woodLevel : isl.tradegoodLevel, end = wood ? isl.woodUpgradeEnd : isl.tradegoodUpgradeEnd;
            const endMs = Number.isFinite(end) && end > 0 ? (end > 1e12 ? end : end * 1000) : 0;
            const mine = isl.mines?.[wood ? 'wood' : 'tradegood'];
            const cur = mine && Number.isFinite(level) && mine.level === level ? mine : null;
            const workers = cur ? towns.reduce((a, t) => a + (Number.isFinite(cur.towns?.[t.id]?.workers) ? Math.round(cur.towns[t.id].workers) : 0), 0) : null;
            const known = cur ? towns.filter(t => Number.isFinite(cur.towns?.[t.id]?.workers)).length : 0;
            const pool = cur && cur.required > 0 ? Math.min(100, Math.round((Number.isFinite(cur.available) ? cur.available : 0) / cur.required * 100)) : null;
            const bonus = cur && Number.isFinite(cur.ratio) ? Math.round((cur.ratio - 1) * 10000) / 100 : null;
            const perHour = resKey ? towns.reduce((a, t) => { const f = resourceFacts(t.c, resKey); return a + (f.produced && Number.isFinite(f.perHour) ? f.perHour : 0); }, 0) : 0;
            return { k, isl, towns, resKey, level, upg: endMs > now ? endMs : 0, workers, known, pool, bonus, perHour };
        }).sort((a, b) => goodRank(a) - goodRank(b) || b.perHour - a.perHour || (b.level || 0) - (a.level || 0));   // the game's order of goods (wine, marble, crystal glass, sulfur), then the biggest first
        const title = wood ? 'Saw mills' : 'Luxury mines';
        if (!rows.length) return tip({ title: `${title} - nothing seen yet`, notes: ['Visit the island view of your towns first.'] });
        const totalH = rows.reduce((a, r) => a + r.perHour, 0);
        // each island's part of the bar has the colour of its resource (same colours as the Transport bars), so the table needs no legend squares
        const GOODS = { wood: '#8b5a2b', wine: '#8e44ad', marble: '#9a9a9a', crystal: '#4a90d9', sulfur: '#e8cf1c' };
        // both tooltips: an island's part of the bar has the colour of the luxury good of that island (saw mills too: wood islands differ by their luxury good)
        const sw = (i) => GOODS[TRADEGOOD_KEYS[rows[i].isl.tradegoodType]] || color(i, rows.length);
        const u = (t) => mute(t);
        const tableRows = rows.map((r, i) => ({ sw: null, cells: [
            `${TRADEGOOD_KEYS[r.isl.tradegoodType] ? ic(RES_INDEX[TRADEGOOD_KEYS[r.isl.tradegoodType]]) + ' ' : ''}${r.isl.name || '?'} ${u(`[${r.k}] x${r.towns.length}`)}`,
            Number.isFinite(r.level) ? bold(`${r.level}${r.upg ? bold(` ▸${r.level + 1}`, TIP_COLORS.blue) : ''}`) : u('?'),
            r.workers === null ? u('-') : bold(fmt(r.workers)) + (r.known < r.towns.length ? u('+') : ''),
            r.pool === null ? u('-') : bold(`${r.pool}%`, r.pool >= 100 ? TIP_COLORS.green : undefined),
            r.bonus === null ? u('-') : bold(`+${r.bonus}%`),
            r.perHour > 0 ? bold(`+${fmt(r.perHour)}`) : u('0')] }));
        tableRows.push({ sw: null, total: true, cells: [bold('Total'), '', '', '', '', bold(`+${fmt(totalH)}`)] });
        const tbl = tnt.tooltip.legendTable(['Island', 'Lv', 'Workers', 'Next lvl', 'Bonus', '/h'], tableRows);
        const segsIn = rows.filter(r => r.perHour > 0).map(r => ({ n: r.perHour, color: sw(rows.indexOf(r)), title: `${r.isl.name}: ${fmt(r.perHour)}/h` }));
        // order of the bar: the game's order of goods (wine, marble, crystal glass, sulfur); islands of the same good are dealt out in rounds so none sits next to another of its kind
        const ORDER = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
        const goodOf = (g) => ORDER.indexOf(Object.keys(GOODS).find(k => GOODS[k] === g.color) || 'wood');
        const byGood = ORDER.map((_, gi) => segsIn.filter(g => goodOf(g) === gi).sort((x, y) => y.n - x.n));
        const segs = [];
        while (byGood.some(l => l.length)) byGood.forEach(l => { if (l.length) segs.push(l.shift()); });
        const notes = ['Workers: your workers on the island (+ = some town not seen yet). Next lvl: share of the building material donated. Bonus: production bonus of the mine. /h: your own production there.'];
        const oldest = Math.max(0, ...rows.map(r => r.isl.mines?.[wood ? 'wood' : 'tradegood']?.seenAt ? (now - r.isl.mines[wood ? 'wood' : 'tradegood'].seenAt) / 1000 : 0));
        return tip({ minWidth: 420, title: `${title} - ${rows.length} ${rows.length === 1 ? 'island' : 'islands'}`, tag: bold(`+${fmt(totalH)}/h`), extraBars: segs.length ? [segBar({ segs, label: 'Own production per island', right: `+${fmt(totalH)}/h` })] : [], chipLines: [[tbl]], notes, age: oldest || undefined });
    },

    // Building column header icon: what the building does and how it stands in every own town. Levels per town (bar against the max level
    // setting, which is for the number shown in one cell), towns without it, upgrades with time left, next-level cost of the lowest town.
    // Stored data only; the Palace column merges Palace and Governor's Residence like the table does.
    buildingHeaderTip(key) {
        const merged = key === 'palaceOrColony';
        const def = TNT_BUILDING_DEFINITIONS.find(d => d.key === key) || {};
        const name = merged ? "Palace / Governor's Residence" : (def.name || key);
        const types = merged ? ['palace', 'palaceColony'] : [key];
        const max = tnt.settings.getMaxedLvl(key);
        const now = Date.now();
        const towns = ownCities().map(({ id, c }) => {
            const list = types.flatMap(t => (c.buildings?.[t] || []).map(b => ({ ...b, name: t })));
            const level = list.reduce((a, b) => a + (Number(b.level) || 0), 0);
            const up = list.filter(b => b.underConstruction).map(b => {
                const end = Number.isFinite(b.completedAt) && b.completedAt > 0 ? (b.completedAt > 1e12 ? b.completedAt : b.completedAt * 1000) : 0;
                return { to: (Number(b.level) || 0) + 1, left: end > now ? (end - now) / 1000 : null };
            });
            return { id, c, list, level, up, seen: !!c.buildings };
        });
        const have = towns.filter(t => t.list.length);
        const unseen = towns.filter(t => !t.seen);
        const total = have.reduce((a, t) => a + t.level, 0);
        const scale = max > 0 ? max : Math.max(1, ...have.map(t => t.level));
        const info = merged ? `${TNT_BUILDING_INFO.palace} ${TNT_BUILDING_INFO.palaceColony}` : TNT_BUILDING_INFO[key] || '';
        const rows = have.slice().sort((a, b) => b.level - a.level).map(t => {
            const pct = Math.min(100, t.level / scale * 100);
            const done = max > 0 && t.level >= max && !t.up.length;
            const u = t.up.map(x => bold(` ▸${x.to}`, TIP_COLORS.blue) + (x.left !== null ? mute(` ${formatDuration(x.left)}`) : '')).join('');
            return `<tr><td style="padding:0 8px 0 0;white-space:nowrap;">${cityLabel(t.c)}</td><td style="width:90px;padding:0;">${bar({ pct, thin: true, kind: done ? 'ok' : 'info' })}</td><td style="padding:0 0 0 8px;text-align:right;white-space:nowrap;">${bold(t.level, done ? TIP_COLORS.green : undefined)}${u}</td></tr>`;
        }).join('');
        const chips = [chip({ label: 'towns', value: `${have.length}/${towns.length}`, kind: have.length === towns.length ? 'good' : undefined })];
        if (have.length > 1) chips.push(chip({ label: 'sum', value: fmt(total) }));
        if (max > 0 && have.length) chips.push(chip({ label: 'best', value: `${Math.max(...have.map(t => t.level))} / ${max}` }));
        const lines = [chips];
        // next level of the lowest town that can still grow: one cost block, with the game's resource icons
        const grow = have.filter(t => !(max > 0 && t.level >= max) && !t.up.length).sort((a, b) => a.level - b.level)[0];
        if (grow) {
            const b = grow.list.slice().sort((x, y) => (Number(x.level) || 0) - (Number(y.level) || 0))[0];
            const f = tnt.tooltip.nextCostFrame(grow.id, b);
            if (f) lines.push([`<div style="margin:2px 0;">${cityLabel(grow.c)}</div>`, tnt.tooltip.incomingHtml(grow.id), f.html].filter(Boolean));
        }
        const notes = [info, max > 0 ? `Max level ${max} counts the number shown in one cell.` : 'No max level set (double-click a level in the table to set one).', unseen.length ? `Not seen yet: ${unseen.map(t => cityLabel(t.c)).join(', ')}.` : ''];
        return tip({
            minWidth: 250, title: name, tag: max > 0 ? `max ${max}` : 'no max set',
            lowerBars: rows ? [`<table style="border-collapse:collapse;font-size:12px;margin:2px 0 4px;">${rows}</table>`] : [],
            chipLines: lines, notes
        });
    },

    // A building of a foreign town in the Intelligence Center: his level against my own towns (p: type, name, lv, max, myN, myAvg, myBest, info)
    foreignBuildingTip(p) {
        const def = TNT_BUILDING_DEFINITIONS.find(d => d.key === p.type) || {};
        const max = Number(p.max) || 0, haveMine = p.myN > 0;
        const diff = haveMine ? p.lv - p.myAvg : null;
        const dk = diff == null ? undefined : diff > 0.05 ? 'bad' : diff < -0.05 ? 'good' : undefined;
        const chips = [chip({ label: 'his level', value: p.lv, kind: max && p.lv >= max ? 'good' : undefined })];
        if (haveMine) { chips.push(chip({ label: 'my avg', value: p.myAvg.toFixed(1), unit: `${p.myN} town${p.myN === 1 ? '' : 's'}` })); chips.push(chip({ label: 'my best', value: p.myBest })); chips.push(chip({ label: 'diff', value: `${diff > 0.05 ? '+' : ''}${Math.abs(diff) < 0.05 ? '0' : diff.toFixed(1)}`, kind: dk })); }
        const notes = [p.info || TNT_BUILDING_INFO[p.type] || '', haveMine ? '' : 'None of my stored towns has this building.'].filter(Boolean);
        return tip({
            minWidth: 230, title: p.name || def.name || p.type, tag: max ? `max ${max}` : undefined,
            bar: max ? { pct: p.lv / max * 100, label: `${p.lv} / ${max}`, right: `${Math.round(p.lv / max * 100)}%`, kind: p.lv >= max ? 'ok' : 'info' } : undefined,
            chipLines: [chips], notes, ...(def.icon ? { } : {})
        });
    },

    // Town Hall header icon: the empire's money and the towns side by side (level, inhabitants, free citizens, town income).
    // Everything is stored data: player finances from the header, town level/population/citizens from each town's last reading, town income from the mine screen.
    townHallHeaderTip() {
        const f = tnt.ikariam.get.player.finances();
        const rows = ownCities().map(({ id, c }) => {
            const th = c.buildings?.townHall;
            const lvl = Array.isArray(th) && th.length ? th.reduce((a, b) => a + (parseInt(b.level) || 0), 0) : (Number(c.cityLvl) || null);
            const pop = Number.isFinite(Number(c.population)) ? Math.round(Number(c.population)) : null;
            const free = Number.isFinite(Number(c.citizens)) ? Math.floor(Number(c.citizens)) : null;
            const up = Array.isArray(th) && th.some(b => b.underConstruction);
            const hall = c.townHall;
            const inc = Number.isFinite(hall?.netGold) ? hall.netGold : townIncome(id);
            return { id, c, lvl, up, pop, free, inc, sat: Number.isFinite(hall?.satisfaction) ? hall.satisfaction : null, mood: hall?.mood || '' };
        }).sort((a, b) => (b.pop ?? -1) - (a.pop ?? -1));
        if (!rows.length && (!f || !Number.isFinite(f.income))) return tip({ title: 'Town Hall', notes: ['Nothing seen yet.'] });
        const sg = (v) => `${v < 0 ? '-' : '+'}${fmt(Math.abs(Math.round(v)))}`;
        const sum = (k) => rows.reduce((a, r) => a + (Number.isFinite(r[k]) ? r[k] : 0), 0);
        const known = (k) => rows.some(r => Number.isFinite(r[k]));
        const incKnown = known('inc'), incSum = sum('inc');
        const tbl = rows.length ? tnt.tooltip.legendTable(['City', 'Lvl', icon('population', 'inhabitants'), icon('citizen', 'free citizens'), icon('gold', 'net gold per hour') + '/h', icon('happy', 'satisfaction')], [
            ...rows.map((r, i) => ({ sw: color(i, rows.length), cells: [cityLabel(r.c), r.lvl === null ? mute('?') : bold(`${r.lvl}${r.up ? ' ↑' : ''}`, r.up ? TIP_COLORS.blue : undefined), r.pop === null ? mute('?') : fmt(r.pop), r.free === null ? mute('?') : fmt(r.free), r.inc === null ? mute('?') : bold(sg(r.inc), r.inc < 0 ? TIP_COLORS.red : TIP_COLORS.green), r.sat === null ? mute('?') : fmt(r.sat)] })),
            { sw: 'transparent', total: true, cells: [bold('Total'), '', bold(fmt(sum('pop'))), fmt(sum('free')), incKnown ? bold(sg(incSum), incSum < 0 ? TIP_COLORS.red : TIP_COLORS.green) : '', ''] }]) : '';
        const segs = rows.filter(r => r.pop > 0).map((r, i) => ({ n: r.pop, color: color(i, rows.length), title: `${r.c.name}: ${fmt(r.pop)}` }));
        let money = {};
        if (f && Number.isFinite(f.income)) {
            const upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), costs = upkeep + sci, net = f.income - costs;
            const pct = f.income > 0 ? Math.round(costs / f.income * 100) : 100;
            money = {
                tag: bold(Number.isFinite(f.gold) ? `${fmt(Math.round(f.gold))} gold` : ''),
                bar: { pct: Math.min(100, pct), kind: pct >= 100 ? 'bad' : pct >= 85 ? 'warn' : 'ok', label: `Costs take ${pct}% of income`, right: `Net ${sg(net)}/h` },
                chips: [chip({ label: icon('gold') + ' income', value: sg(f.income), unit: '/h', kind: 'good' }), chip({ label: icon('upkeep') + ' upkeep', value: sg(-upkeep), unit: '/h', kind: upkeep ? 'bad' : undefined }), chip({ label: icon('gold') + ' net', value: sg(net), unit: '/h', kind: net < 0 ? 'bad' : 'good' }), chip({ label: icon('scientist', 'scientists') + ' scientists', value: sg(-sci), unit: '/h', kind: sci ? 'bad' : undefined })],
                chips2: [Number.isFinite(f.gold) ? chip({ label: icon('gold', 'gold in 24h') + ' in 24h', value: `~${fmt(Math.round(f.gold + net * 24))}`, kind: 'est' }) : null, Number.isFinite(f.ambrosia) ? chip({ label: icon('ambrosia'), value: fmt(f.ambrosia), kind: 'gold' }) : null]
            };
        }
        const tr = tnt.ikariam.get.military.transporters();
        const oldest = Math.max(0, ...rows.map(r => (Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1000 : 0)));
        return tip({
            minWidth: 340, title: `Town Hall - ${rows.length} ${rows.length === 1 ? 'city' : 'cities'}`, tag: money.tag,
            bar: money.bar, extraBars: segs.length ? [segBar({ segs, label: `${fmt(sum('pop'))} inhabitants`, right: `${fmt(sum('free'))} free` })] : [],
            chipLines: [money.chips || [], money.chips2 || [], [tbl], [tr && Number.isFinite(tr.max) ? chip({ label: icon('ship', 'transporters free') + ' transporters free', value: `${fmt(tr.free)} / ${fmt(tr.max)}` }) : null, tr && Number.isFinite(tr.maxFreighters) && tr.maxFreighters > 0 ? chip({ label: icon('freighter', 'freighters free') + ' freighters free', value: `${fmt(tr.freeFreighters)} / ${fmt(tr.maxFreighters)}` }) : null]],
            notes: ['Gold figures are for the whole player, per hour (unit assumed). Gold /h = net gold of the town and Happy = its satisfaction, both from its Town Hall view (else the mine screen town income); ? = open that Town Hall once.'],
            age: oldest || undefined
        });
    },

    // Gold column cell: one town's net gold per hour with the split the Town Hall view gives (citizens, priests, scientists).
    goldTip(cityId) {
        const city = town(cityId);
        if (!city) return null;
        const th = city.townHall, ok = Number.isFinite;
        const net = tnt.dataCollector.cityNetGold(cityId);
        const sg = (v) => `${v < 0 ? '-' : '+'}${fmt(Math.abs(Math.round(v)))}`;
        const col = (v) => (v < 0 ? TIP_COLORS.red : TIP_COLORS.green);
        const fromHall = ok(th?.netGold);
        if (net === null) return tip({ minWidth: 240, title: `Gold · ${cityLabel(city, cityId)}`, notes: ['Not seen yet. Open this town\'s Town Hall once (or its mine screen) and the net gold per hour shows here.'] });
        // layout from the top: header, Income frame (data bars), share of all towns, then the big figures and the comparison
        const items = [];
        if (ok(th?.citizensGold)) items.push([`${icon('citizen', 'citizens')} Citizens`, th.citizensGold]);
        if (ok(th?.priestsGold)) items.push([`${icon('priest', 'priests')} Priests`, th.priestsGold]);
        if (ok(th?.researchCost)) items.push([`${icon('scientist', 'scientists')} Scientists cost`, -Math.abs(th.researchCost)]);
        const big = Math.max(1, Math.abs(net), ...items.map(i => Math.abs(i[1])));
        const bar = (v, strong) => `<span style="position:relative;display:block;margin-left:14px;min-width:100px;text-align:right;"><span style="position:absolute;left:0;top:${strong ? 0 : 1}px;bottom:${strong ? 0 : 1}px;width:${Math.max(3, Math.round(Math.abs(v) / big * 100))}%;background:${v < 0 ? '#ea6b62' : '#7cc47c'};border-radius:2px;opacity:${strong ? 1 : .8};"></span><span style="position:relative;padding-right:3px;">${bold(sg(v), col(v))}</span></span>`;
        const rows = items.map(([label, v]) => ({ sw: null, cells: [label, bar(v)] }));
        rows.push({ sw: null, total: true, cells: [bold('Net (game)'), bar(net, true)] });
        const tops = [];
        if (optOn('tooltipShowIncome') && items.length) tops.push([frame('Income', tnt.tooltip.legendTable(['', '/h'], rows, [], 1))]);
        // the other towns: share of the total, rank and the difference to the average
        const nets = ownCities().map(({ id }) => ({ id: String(id), v: tnt.dataCollector.cityNetGold(id) })).filter(x => ok(x.v)).sort((a, b) => b.v - a.v);
        const n = nets.length, all = nets.reduce((a, x) => a + x.v, 0), avg = n ? all / n : 0, me = nets.findIndex(x => x.id === String(cityId));
        const bars = [];
        if (net > 0 && all > 0 && n > 1) {
            const pct = Math.round(net / all * 100);
            bars.push(iconBar(icon('gold', 'gold'), segBar({ segs: [{ n: net, color: '#f2c744', title: `this town ${sg(net)}` }, { n: Math.max(0, all - net), color: 'rgba(0,0,0,0)' }], label: 'Share of all towns', right: `${sg(net)} of ${sg(all)} (${pct}%)` })));
        }
        const diff = avg ? Math.round((net - avg) / Math.abs(avg) * 100) : 0;
        const ord = (i) => `${i}${['th', 'st', 'nd', 'rd'][(i % 100 > 10 && i % 100 < 14) ? 0 : Math.min(i % 10, 4) % 4] || 'th'}`;
        const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? '+' : ''}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : '';
        const figures = `<div title="${fromHall ? 'From the town\'s Town Hall view' : 'From the mine screen (town income)'}; unit assumed per hour" style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:${net < 0 ? TIP_COLORS.red : '#000'};white-space:nowrap;">${sg(net)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> /h</span> &nbsp;<span style="font-size:13px;">${sg(net * 24)}</span><span style="font-size:10px;color:${TIP_COLORS.mute};"> /24h</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
        return tip({
            minWidth: 300, title: `Gold · ${cityLabel(city, cityId)}`,
            topLines: tops, extraBars: bars,
            notes: fromHall ? [] : ['From the mine screen (town income). Open this town\'s Town Hall once for the split into citizens, priests and scientists.'],
            footer: figures, age: ageSec(city)
        });
    },

    // Gold column header: whole-player finances next to every town's net gold.
    goldHeaderTip() {
        const f = tnt.ikariam.get.player.finances();
        const ok = Number.isFinite;
        const sg = (v) => `${v < 0 ? '-' : '+'}${fmt(Math.abs(Math.round(v)))}`;
        const rows = ownCities().map(({ id, c }) => ({ c, net: tnt.dataCollector.cityNetGold(id), sci: ok(c.townHall?.researchCost) ? Math.abs(c.townHall.researchCost) : null }))
            .sort((a, b) => (b.net ?? -Infinity) - (a.net ?? -Infinity));
        const known = rows.filter(r => r.net !== null), sum = known.reduce((a, r) => a + r.net, 0);
        const lines = rows.map((r, i) => ({ sw: color(i, rows.length), cells: [cityLabel(r.c), r.net === null ? mute('?') : bold(sg(r.net), r.net < 0 ? TIP_COLORS.red : TIP_COLORS.green), r.sci === null ? mute('?') : sg(-r.sci)] }));
        lines.push({ sw: 'transparent', total: true, cells: [bold('Total'), known.length ? bold(sg(sum), sum < 0 ? TIP_COLORS.red : TIP_COLORS.green) : '', ''] });
        let bar, chips = [];
        if (f && ok(f.income)) {
            const upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), net = f.income - upkeep - sci;
            const pct = f.income > 0 ? Math.round((upkeep + sci) / f.income * 100) : 100;
            bar = { pct: Math.min(100, pct), kind: pct >= 100 ? 'bad' : pct >= 85 ? 'warn' : 'ok', label: `Costs take ${pct}% of income`, right: `Net ${sg(net)}/h` };
            chips = [chip({ label: icon('gold') + ' income', value: sg(f.income), unit: '/h', kind: 'good' }), chip({ label: icon('upkeep') + ' upkeep', value: sg(-upkeep), unit: '/h', kind: upkeep ? 'bad' : undefined }), chip({ label: icon('scientist', 'scientists') + ' scientists', value: sg(-sci), unit: '/h', kind: sci ? 'bad' : undefined })];
        }
        const oldest = Math.max(0, ...rows.map(r => (ok(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1000 : 0)));
        return tip({
            minWidth: 300, title: 'Gold per hour', tag: known.length ? bold(`${sg(sum)}/h`, sum < 0 ? TIP_COLORS.red : TIP_COLORS.green) : '', bar,
            chipLines: [chips, [tnt.tooltip.legendTable(['City', icon('gold', 'net gold') + '/h', icon('scientist', 'scientists cost') + '/h'], lines)]],
            notes: ['Net gold of each town as its Town Hall view shows it (else the mine screen town income); ? = open that Town Hall once. The bar is the whole player (header numbers), the town nets may not add up to it because unit upkeep is not split by town. Unit assumed per hour.'],
            age: oldest || undefined
        });
    },

    // Happiness cell: the town's satisfaction with the parts the Town Hall view lists, the mood, and how it compares with the other towns.
    happinessTip(cityId) {
        const city = town(cityId);
        if (!city) return null;
        const th = city.townHall, ok = Number.isFinite;
        const sat = ok(th?.satisfaction) ? th.satisfaction : null;
        if (sat === null) return tip({ minWidth: 240, title: `Happiness · ${cityLabel(city, cityId)}`, notes: ['Not seen yet. Open this town\'s Town Hall once and its satisfaction shows here.'] });
        const sg = (v) => `${v < 0 ? '-' : '+'}${fmt(Math.abs(Math.round(v)))}`;
        const face = moodFace(th.mood), gv = growthOf(city);
        const faceHtml = face ? faceImg(face) + ' ' : '';
        const parts = [['Base', th.bonus?.base], ['Research', th.bonus?.research], ['Capital', th.bonus?.capital], ['Government', th.bonus?.government],
            ['Tavern', th.bonus?.tavern], ['Wine', th.bonus?.wine], ['Museum', th.bonus?.museum], ['Cultural treaties', th.bonus?.treaties]].filter(([, v]) => ok(v));
        // like the game's Satisfaction chart: groups of bonuses as stacked bars (Basic, Wine, Culture), then the deduction (population), all on one scale
        const bonus = (k) => (ok(th.bonus?.[k]) ? th.bonus[k] : null);
        const groups = [['Basic', [['Base', 'base', '#8fb8e0'], ['Research', 'research', '#b79ad8'], ['Capital', 'capital', '#f2c744'], ['Government', 'government', '#9bd0c4']]],
            ['Wine', [['Tavern', 'tavern', '#ea9b62'], ['Wine', 'wine', '#d98ec9']]],
            ['Culture', [['Museum', 'museum', '#e0a070'], ['Cultural treaties', 'treaties', '#f0d98a']]]]
            .map(([g, segs]) => [g, segs.map(([label, k, c]) => ({ label, v: bonus(k), c })).filter(x => x.v !== null && x.v !== 0)]).filter(([, segs]) => segs.length);
        const gain = groups.reduce((a, [, segs]) => a + segs.reduce((x, y) => x + Math.max(0, y.v), 0), 0);
        const deduct = Math.max(0, Math.round(gain - sat));   // what the population takes away (the game shows it as "Population")
        const scale = Math.max(1, deduct, ...groups.map(([, segs]) => segs.reduce((x, y) => x + Math.max(0, y.v), 0)));
        const W = 250;
        const segHtml = (x) => { const w = Math.max(34, Math.round(Math.abs(x.v) / scale * W)); return `<span title="${x.label} ${sg(x.v)}" style="display:inline-block;box-sizing:border-box;width:${w}px;height:17px;line-height:16px;padding:0 3px;background:${x.v < 0 ? '#ea6b62' : x.c};border-right:1px solid rgba(0,0,0,.25);font-size:11px;font-weight:bold;color:#000;white-space:nowrap;overflow:hidden;text-align:right;">${w >= 78 ? `<span style="float:left;font-weight:normal;font-size:10px;">${x.label}</span>` : ''}${sg(x.v)}</span>`; };
        const line = (name, inner) => `<div style="display:flex;align-items:center;gap:6px;margin:2px 0;"><span style="width:44px;font-size:10px;color:${TIP_COLORS.mute};flex:none;">${name}</span><span style="display:flex;border:1px solid rgba(0,0,0,.35);border-radius:3px;overflow:hidden;background:rgba(0,0,0,.08);">${inner}</span></div>`;
        const bars = groups.map(([g, segs]) => line(g, segs.map(segHtml).join('')));
        if (deduct > 0) bars.push(`<div style="border-top:1px solid ${TIP_COLORS.line};margin-top:3px;padding-top:2px;"></div>` + line('Deduct', segHtml({ label: 'Population', v: -deduct, c: '#ea6b62' })));
        bars.push(`<div style="display:flex;justify-content:space-between;border-top:1px solid ${TIP_COLORS.line};margin-top:3px;padding-top:2px;"><b>Satisfaction</b>${bold(fmt(Math.round(sat)), sat < 0 ? TIP_COLORS.red : '#000')}</div>`);
        const tops = groups.length ? [[frame('Satisfaction', bars.join(''))]] : [];
        const list = ownCities().map(({ id, c }) => ({ id: String(id), v: c.townHall?.satisfaction })).filter(x => ok(x.v)).sort((a, b) => b.v - a.v);
        const n = list.length, avg = n ? list.reduce((a, x) => a + x.v, 0) / n : 0, me = list.findIndex(x => x.id === String(cityId));
        const diff = avg ? Math.round((sat - avg) / Math.abs(avg) * 100) : 0;
        const ord = (i) => `${i}${['th', 'st', 'nd', 'rd'][(i % 100 > 10 && i % 100 < 14) ? 0 : Math.min(i % 10, 4) % 4] || 'th'}`;
        const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? '+' : ''}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : '';
        const figures = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${faceHtml}${fmt(Math.round(sat))}<span style="font-size:10px;color:${TIP_COLORS.mute};"> ${th.mood ? String(th.mood).replace(/</g, '&lt;') : 'satisfaction'}</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
        return tip({
            minWidth: 280, title: `Happiness · ${cityLabel(city, cityId)}`,
            topLines: tops,
            chipLines: ok(gv) ? [[`<span style="font-size:10px;color:${TIP_COLORS.mute};">growth</span> ` + `<span style="color:${gv < 0 ? TIP_COLORS.red : gv > 0 ? TIP_COLORS.green : '#000'};"><b>${gv > 0 ? '+' : ''}${Math.round(gv * 100) / 100}</b> /h</span>`]] : [],
            notes: [groups.length ? '' : 'The split into parts shows after this town\'s Town Hall was opened again.'],
            footer: figures, age: happinessAge(cityId, city)
        });
    },

    // Happiness header: the empire's mood (average of the towns) and every town's satisfaction.
    happinessHeaderTip() {
        const ok = Number.isFinite;
        const rows = ownCities().map(({ id, c }) => ({ id, c, sat: ok(c.townHall?.satisfaction) ? c.townHall.satisfaction : null, face: moodFace(c.townHall?.mood), mood: c.townHall?.mood || '' }))
            .sort((a, b) => (b.sat ?? -Infinity) - (a.sat ?? -Infinity));
        const emp = empireMood(rows.map(r => r.mood));
        const known = rows.filter(r => r.sat !== null), avg = known.length ? known.reduce((a, r) => a + r.sat, 0) / known.length : null;
        const lines = rows.map((r, i) => ({ sw: color(i, rows.length), cells: [cityLabel(r.c), r.sat === null ? mute('?') : bold(fmt(Math.round(r.sat)), r.sat < 0 ? TIP_COLORS.red : '#000'), r.face ? faceImg(r.face) + ' ' + String(r.mood).replace(/</g, '&lt;') : mute('?')] }));
        if (avg !== null) lines.push({ sw: 'transparent', total: true, cells: [bold('Average'), bold(fmt(Math.round(avg))), emp.face ? faceImg(emp.face) + ' ' + emp.face : ''] });
        const counts = MOOD_FACES.filter(f => emp.counts[f]).map(f => `${emp.counts[f]} ${f}`).join(', ');
        const oldest = Math.max(0, ...rows.map(r => (ok(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1000 : 0)));
        return tip({
            minWidth: 300, title: 'Happiness', tag: emp.face ? faceImg(emp.face) + ' ' + bold(emp.face) : '',
            chipLines: [[tnt.tooltip.legendTable(['City', 'Satisfaction', 'Mood'], lines)]],
            notes: [emp.n ? `The header face is the average mood of ${emp.n} town${emp.n > 1 ? 's' : ''}: ${counts}. ? = open that town's Town Hall once.` : 'Open a Town Hall to see its mood. ? = not seen yet.'],
            age: oldest || undefined
        });
    },

    // Dispatcher for the cells marked data-tooltip-section="cityinfo".
    cityInfoTip($el) {
        const what = $el.data('cityinfo'), cityId = $el.data('city-id') || $el.closest('tr').data('city-id');
        switch (what) {
            case 'city': return tnt.tooltip.cityTip(cityId);
            case 'population': return tnt.tooltip.populationTip(cityId);
            case 'citizens': return tnt.tooltip.citizensTip(cityId);
            case 'army': return tnt.tooltip.militaryTip(cityId, 'army');
            case 'navy': return tnt.tooltip.militaryTip(cityId, 'navy');
            case 'damage-army': return tnt.tooltip.damageTip(cityId, 'army');
            case 'damage-fleet': return tnt.tooltip.damageTip(cityId, 'fleet');
            case 'total': return tnt.tooltip.totalTip($el.data('total-res'));
            // built when hovered, not when the table is drawn: the order of the rows and the progress bars use the data and the time of the hover
            case 'transport': return () => tnt.tooltip.transportTip(cityId);
            case 'troopMoves': case 'troopMovesArmy': return () => tnt.tooltip.transportTip(cityId, 'army');
            case 'troopMovesFleet': return () => tnt.tooltip.transportTip(cityId, 'fleet');
            case 'gold': return tnt.tooltip.goldTip(cityId);
            case 'goldHeader': return tnt.tooltip.goldHeaderTip();
            case 'happiness': return tnt.tooltip.happinessTip(cityId);
            case 'happinessHeader': return tnt.tooltip.happinessHeaderTip();
            case 'finances': return tnt.tooltip.financesTip();
            case 'townHallHeader': return tnt.tooltip.townHallHeaderTip();
            default:
                if (typeof what === 'string' && what.startsWith('fullForce:')) { const [, kind, index] = what.split(':'); return tnt.tooltip.fullForceTip(kind, Number(index), String(cityId)); }
                if (typeof what === 'string' && what.startsWith('abroadForce:')) { const [, kind, index] = what.split(':'), away = abroadBox($el.data('abroad-id'), kind, Number(index)); return away ? tnt.tooltip.fullForceTip(kind, Number(index), null, away) : null; }
                if (typeof what === 'string' && what.startsWith('abroad:')) { const [, kind, id] = what.split(':'); return tnt.tooltip.abroadTip(kind, id, $el.closest('tr').data('abroad-id')); }
                if (typeof what === 'string' && what.startsWith('unit:')) return tnt.tooltip.unitTip(what.slice(5));
                if (typeof what === 'string' && what.startsWith('unitcell:')) return tnt.tooltip.unitCellTip(what.slice(9), String(cityId));
                return null;
        }
    }
});
