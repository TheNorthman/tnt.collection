import { tnt } from '../../core/tnt.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';
import { groupMaxDamage } from '../../shared/damage.js';
import { unitStatus } from '../../shared/unitAvailability.js';
import { TNT_UNIT_STATS } from '../../ikariam/static/unitStats.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';
import { RESOURCES, reducerLevels, nextLevel, learnWorldDiscount, costFor } from '../../shared/buildingCosts.js';
import { icon } from '../../shared/icons.js';
import { formatDuration } from '../../shared/resourceInfo.js';
import { troopsTo } from '../../ikariam/troopView.js';
import { incomingTo, shipsTotals, transportPlan, routeKey, routesWithEstimates } from '../../shared/incoming.js';
// the capital (one per empire) carries the game's Capital icon, floated to the right of the City cell
// One race track per movement behind the number of the Transport cell, laid out as in the Resources table: up to 5, each 1/5 of the cell height,
// soonest on top (Ronny, 2026-12-30), so the row keeps its height. Green = journey done, red = loading, striped = estimate, black line = where the
// movement is now. progs: [{ p, red, est } | null], one per movement; null = nothing known (empty track).
const stripsHtml = (progs) => {
    if (!progs || !progs.length) return '';
    const pc = (v) => (Math.max(0, Math.min(1, v)) * 100).toFixed(1);
    const rows = progs.slice(0, 5).map((g, i) => {
        const box = (inner) => `<span style="position:absolute;left:0;right:0;top:${i * 20}%;height:20%;background:#e8e2cc;">${inner}</span>`;
        if (g === null || g === undefined) return box('');
        const o = typeof g === 'number' ? { p: g } : g, red = o.red || 0;
        const green = o.est ? 'repeating-linear-gradient(135deg,#9fd49f 0 3px,#c9e6c9 3px 6px)' : '#7cc47c';
        const redPart = red > 0 ? `<span style="position:absolute;left:0;width:${pc(Math.min(red, o.p))}%;top:0;bottom:0;background:#ea6b62;"></span>` : '';
        const greenPart = o.p > red ? `<span style="position:absolute;left:${pc(red)}%;width:${pc(o.p - red)}%;top:0;bottom:0;background:${green};"></span>` : '';
        return box(`${redPart}${greenPart}<span style="position:absolute;left:${pc(o.p)}%;width:2px;margin-left:${o.p >= 1 ? -2 : 0}px;top:0;bottom:0;background:#000;"></span>`);
    }).join('');
    return `<span style="position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;">${rows}</span>`;
};
const capitalMark = (city) => (city && city.isCapital ? '<img class="tnt_capital" src="//gf1.geo.gfsrv.net/cdn6c/25dc11c13d58746265b98c96fed611.png" alt="Capital" title="Capital" style="float:right;height:16px;width:auto;margin-left:4px">' : '');
import { applyGroupOrder, moveGroup, sortColumnsByGroup } from './groupOrder.js';
import { orderTableColumns, moveColumn } from './columnOrder.js';
import { applyConfigMode, addConfigButton, HIDE_OPTION } from './configMode.js';
import { pendingUnits, settleTraining } from '../../shared/trainingQueue.js';
import { transferOf } from '../../shared/troopLedger.js';
import { forceBoxes, boxColor, fullSet, FULL_FORCES, HANDLE_PICTURE } from '../../shared/fullForce.js';
import { moodFace, empireMood } from '../../shared/mood.js';
import { bind as bindWineMenu } from './wineMenu.js';
import { bind as bindTroopSend, paint as paintTroopSend } from './troopSend.js';
import { town, towns } from './towns.js';
import { withAbroad } from './abroadList.js';
import { queuePlaces } from '../../shared/queueOrder.js';

// full = the population has reached the housing space (Town Hall view)
const isTownFull = (city) => Number.isFinite(city?.townHall?.housing) && city.townHall.housing > 0 && Math.round(city.population) >= city.townHall.housing;

const RESOURCE_GROUPS = ['cityInfo', 'resources', 'military', 'mines', 'transport'];
// colour of a transport strip = the goods it carries (Ronny, 2026-12-24)
const GOODS_COLOR = { wood: '#8b5a2b', wine: '#8e44ad', marble: '#9a9a9a', crystal: '#4a90d9', sulfur: '#e8cf1c' };
const GROUP_TH_STYLE = 'background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;cursor:move;';
const groupTh = (group, span, label) => `<th colspan="${span}" class="tnt_category_header tnt_group_header" draggable="true" data-group="${group}" title="Drag to reorder" style="${GROUP_TH_STYLE}">${label}</th>`;
// small numbers in front of a unit count: red = in training (Ronny, 2026-12-26), green = on their way to the town. Training always has the upper
// line and transport the lower one, also when a cell has only one of them (Ronny, 2026-12-30), in tight lines so the row keeps its height.
const tag = (n, color, title) => (n ? `<span style="display:block;color:${color};" title="${title}">+${n.toLocaleString()}</span>` : '<span style="display:block;">&nbsp;</span>');
const unitTags = (come, train, titleCome, titleTrain) => (come || train) ? `<span style="float:left;text-align:left;font-size:9px;font-weight:normal;line-height:8px;margin:-2px 0 0;position:relative;">${tag(train, '#c0392b', titleTrain)}<span style="display:block;position:relative;top:2px;">${tag(come, '#2a7a2a', titleCome)}</span></span>` : '';
// Big Full Army / Navy handles: square buttons hanging off the right end of a town's row, outside the table (Ronny, 2026-12-30). They sit in the
// row's last cell; troopSend.js drags them, snapping to the row at the pointer's height. A div, not a span, and the mouse events stop here:
// the cell's own tooltip code turns spans mouse-blind and would replace the handle's tooltip with the cell's.
const fullSetOf = (kind) => fullSet(tnt.settings.get(FULL_FORCES[kind].setting), FULL_FORCES[kind].defaults);
const forceHandles = (kind, counts, cityId) => {
    const boxes = forceBoxes(counts, fullSetOf(kind));
    if (!boxes.length) return '';
    return `<div class="tnt_fullstrip" onmouseover="event.stopPropagation()" onmouseout="event.stopPropagation()" style="position:absolute;left:100%;top:50%;margin:-13px 0 0 3px;white-space:nowrap;line-height:0;">${boxes.map((b, i) => `<div class="tnt_fullbox tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="fullForce:${kind}:${i}" data-kind="${kind}" data-city-id="${cityId}" data-box="${i}" style="display:inline-block;box-sizing:border-box;width:26px;height:26px;margin-right:2px;border:1px solid #542c0f;border-radius:4px;cursor:grab;touch-action:none;box-shadow:inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.3),1px 1px 3px rgba(0,0,0,.5);background:url(${HANDLE_PICTURE[kind]},${boxColor(b)};"></div>`).join('')}</div>`;
};
// own units on their way to a town (General's list) and in training there, summed over all unit types of army or fleet; cityId null = all towns
const unitExtras = (kind, cityId) => {
    const now = Date.now(), sum = (o) => Object.values(o).reduce((a, n) => a + n, 0);
    let come = 0, train = 0;
    for (const e of (tnt.data.storage.troopMoves?.events || [])) {
        if (!e.own || e.hostile || !Number.isFinite(e.arriveAt) || !(e.arriveAt > now)) continue;
        if (cityId !== null && String(e.to?.id) !== String(cityId)) continue;
        come += sum(transferOf(e)[kind]);
    }
    for (const [id, rec] of Object.entries(tnt.data.storage.training || {})) {
        if (cityId !== null && String(id) !== String(cityId)) continue;
        train += sum(pendingUnits(rec?.[kind]?.batches, now).units);
    }
    return { come, train };
};
// Table builder - Complete implementation matching working HTML structure
// All building costs seen in the stored towns and the world discount learned from them. learnWorldDiscount compares every pair of entries
// (quadratic), and nextCostInfo is asked hundreds of times per table redraw (one per building tooltip), so the pair is kept until the
// stored data is saved again (tnt.core.storage.save counts the saves) or one second has passed. Profiler, dev.134 big empire: 7120 calls, 17.7 s.
let costPoolCache = null;
function costPool(cities) {
    const saves = (tnt.core.storage && tnt.core.storage.saves) || 0, t = Date.now();
    if (costPoolCache && costPoolCache.cities === cities && costPoolCache.saves === saves && t - costPoolCache.t < 1000) return costPoolCache;
    const seen = [];
    Object.values(cities).forEach(c => Object.values(c?.buildingCosts || {}).forEach(e => seen.push(e)));
    costPoolCache = { cities, saves, t, seen, discount: learnWorldDiscount(seen) };
    return costPoolCache;
}

tnt.tableBuilder = {
    // Config mode per table (gear button in the table's top header bar), see configMode.js
    configMode: { resources: false, buildings: false, army: false, navy: false },

    // Hidden columns of a table as 'group:key'. In config mode the columns switched off by an Options setting are included (they are
    // drawn, dimmed, so they can be switched on again).
    hiddenColumnsFor(tableId, type) {
        const list = ((tnt.settings.get('hiddenColumns') || {})[tableId] || []).slice();
        if (type === 'resources' && this.configMode.resources) {
            const real = this.realDisplaySettings();
            Object.entries(HIDE_OPTION).forEach(([qk, opt]) => { if (!tnt.settings.get(opt, true) || (qk.startsWith('resources:') && !real.showResources)) list.push(qk); });
        }
        return list;
    },

    // The display settings the way the Options window has them; the Resources table in config mode shows every column.
    realDisplaySettings() { return tnt.settings.getResourceDisplaySettings(); },

    // Quick jump list: with all four tables switched off the panel only keeps a list of the towns (click = go to that town)
    buildJumpList() {
        const cities = towns();
        const ids = tnt.dataCollector.sortCities();
        if (!ids.length) return '';
        const currentCityId = (tnt.ikariam.get.city.selected?.() ?? tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        const th = 'padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;';
        let html = '<table id="tnt_jump_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>';
        html += '<tr class="tnt_category_header"><th class="tnt_category_header" style="background-color:#DBBE8C;border:1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th></tr>';
        html += `<tr class="tnt_subcategory_header"><th class="tnt_center tnt_bold" style="position:relative;${th}"><div style="position:relative; min-width:120px; text-align:center;"><span style="display:inline-block; text-align:center; min-width:60px;">City</span></div></th></tr>`;
        ids.forEach(cityId => {
            const city = cities[cityId];
            if (!city) return;
            const sel = cityId == currentCityId ? ' class="tnt_selected"' : '';
            html += `<tr data-city-id="${cityId}"${sel}><td class="tnt_city tnt_left" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;"><a href="#" class="tnt_city_link" data-city-id="${cityId}">${capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood)} ${tnt.get.city.name(cityId)}</a></td></tr>`;
        });
        return html + '</tbody></table>';
    },

    buildTable(type) {
        const shown = tnt.settings.getResourceDisplaySettings();
        if (type === 'resources' && !shown.showResourcesTable) return (!shown.showBuildingsTable && !shown.showArmy && !shown.showFleet) ? this.buildJumpList() : '';
        if (type === 'buildings' && !shown.showBuildingsTable) return '';
        let html = '';
        if (type === 'resources') html = this.buildResourceTable();
        else if (type === 'buildings') html = this.buildBuildingTable();
        else if (type === 'army' || type === 'navy') html = this.buildMilitaryTable(type);
        // the user's own column order inside each group (columnOrder setting, see columnOrder.js)
        const saved = tnt.settings.get('columnOrder') || {};
        const id = { resources: 'tnt_resources_table', buildings: 'tnt_buildings_table', army: 'tnt_army_table', navy: 'tnt_navy_table' }[type];
        const ordered = id ? orderTableColumns(html, saved[id] || {}) : html;
        if (!id) return ordered;
        const finished = addConfigButton(applyConfigMode(ordered, {
            tableId: id,
            config: !!this.configMode[type],
            hidden: this.hiddenColumnsFor(id, type),
            maxOf: (b) => tnt.settings.getMaxedLvl(b),
            maxCustom: (b) => tnt.settings.isMaxCustom(b),
            minOf: (r) => tnt.settings.getMinLimit(r),
            defaultMin: (r) => tnt.settings.defaultMinLimit(r),
            fullOf: (code) => fullSetOf(type === 'navy' ? 'fleet' : 'army')[code] || 0,
            fullDefault: (code) => FULL_FORCES[type === 'navy' ? 'fleet' : 'army'].defaults[code] || 0
        }), type, !!this.configMode[type]);
        return this.configMode[type] ? finished : withAbroad(finished, type);   // towns that are not ours, above the top header
    },

    // Ships on their way to each town (Trade Fleet view): per town counts, progress strips and next arrival, and the kinds that have a column.
    // A kind only gets a column while some town has ships of it coming (`always` = config mode: both).
    transportInfo(cities, sortedCityIds, always) {
        const shipsIn = {};
        const allRoutes = routesWithEstimates(tnt.data.storage.fleetRoutes?.routes, tnt.data.storage.movements?.fleets, cities).routes;   // learned journey times plus estimates for the routes not timed yet
        sortedCityIds.forEach(id => {
            const c = cities[id] || {};
            const now = Date.now(), routes = allRoutes;
            // arrival = end of loading + journey of the route when known; the list is sorted by that, so the earliest arrival comes first (dev.5)
            const arrives = (f) => f.arriveAt + (f.loading && routes?.[routeKey(f)] ? routes[routeKey(f)] * 1000 : 0);
            const fl = incomingTo(tnt.data.storage.movements, id, now, null, c.cityName || c.name || null).sort((a, b) => arrives(a) - arrives(b));
            shipsIn[id] = shipsTotals(fl);
            // the next transport of each kind (fleets come soonest first): how far it has come is the cell's background
            const prog = (f) => (f ? transportPlan(f, allRoutes, tnt.data.storage.fleetLoad, now) : null);
            // up to 5 transports of each kind (soonest first), each one a black line in the bar
            // colour = the goods the fleet carries most of
            const main = (f) => Object.entries(f.cargo || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
            const progs = (test) => fl.filter(f => !f.troops && test(f)).slice(0, 5).map(f => ({ v: prog(f), key: main(f) }));   // v = null while the journey time of the route is not learned: a hatched strip
            shipsIn[id].pctTransporter = progs(f => f.ships?.transport || f.ships?.premium);
            shipsIn[id].pctFreighter = progs(f => f.ships?.freighter);
            // time to the next arrival of each kind (loading counts with the journey time of the route when known)
            const eta = (test) => { const f = fl.find(x => !x.troops && test(x)); return f ? (arrives(f) - now) / 1000 : null; };
            shipsIn[id].etaTransporter = eta(f => f.ships?.transport || f.ships?.premium);
            shipsIn[id].etaFreighter = eta(f => f.ships?.freighter);
        });
        // a column only shows while some town has ships of its kind coming (config mode shows both)
        const tKinds = ['transporter', 'freighter'].filter(k => always || sortedCityIds.some(id => shipsIn[id][k] > 0));
        return { shipsIn, tKinds };
    },

    // The td cells of the Transport columns of one town (one per kind in tKinds)
    transportCells(shipsIn, tKinds, cityId) {
        let html = '';
        const s = shipsIn[cityId];
        tKinds.forEach(k => {
            const n = s[k], pct = s[k === 'transporter' ? 'pctTransporter' : 'pctFreighter'];
            // background = progress bar of the next transport of this kind (green up to the way done), nothing when the route time is not known yet
            const bg = 'background-color:#fdf7dd;';
            let strips = '';
            if (pct && pct.length) {
                // One strip per transport (soonest on top, up to 5), each exactly 1/5 of the cell height, as one bar for the whole way:
                // loading (red, like the race track in the Transport frame) + journey (the colour of the goods); the part done is coloured, the rest
                // is left empty with a 1 px dark gray line at the end of the part done. A route whose journey time is not learned yet is hatched in the goods colour.
                const seg = (l, w, bgc, i) => (w > 0.0001 ? `<span style="position:absolute;left:${(l * 100).toFixed(2)}%;width:${(w * 100).toFixed(2)}%;top:${i * 20}%;height:20%;background:${bgc};"></span>` : '');
                strips = pct.map(({ v, key }, i) => {
                    const c = GOODS_COLOR[key] || '#7cc47c';
                    if (v === null) return seg(0, 1, `${c}66`, i);   // no estimate possible (island not known): the goods colour, paler
                    const { L, P } = v;
                    // race track like in the Transport frame: the whole way is drawn (red = loading, goods colour = journey) and a black 2 px line is where the transport is now
                    const at = Math.max(0, Math.min(1, P));
                    return seg(0, L, '#ea6b62', i) + seg(L, 1 - L, c, i) + `<span style="position:absolute;left:${(at * 100).toFixed(2)}%;margin-left:${at >= 1 ? -2 : at <= 0 ? 0 : -1}px;width:2px;top:${i * 20}%;height:20%;background:#000;"></span>`;
                }).join('');
                strips = `<span style="position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;">${strips}</span>`;
            }
            const w = 'width:70px;min-width:70px;';
            // plain black number and time (Ronny, dev.8); the next arrival (soonest of this kind) at the right
            const txt = 'color:#000;';
            const eta = s[k === 'transporter' ? 'etaTransporter' : 'etaFreighter'];
            const etaHtml = eta !== null && eta !== undefined ? `<span title="next arrival" style="position:relative;float:left;font-size:10px;font-weight:bold;margin-top:2px;color:#000;">${formatDuration(eta)}</span>` : '';
            html += n > 0
                ? `<td class="tnt_transport tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;position:relative;${bg}${w}font-weight:bold;${txt}">${strips}${etaHtml}<span style="position:relative;">${n.toLocaleString()}</span></td>`
                : `<td class="tnt_transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${w}"></td>`;
        });
        return html;
    },

    buildResourceTable() {
        // Ensure we have the necessary data
        const cities = towns();
        const sortedCityIds = tnt.dataCollector.sortCities();
        const settings = tnt.settings.getResourceDisplaySettings();
        if (this.configMode.resources) for (const k of Object.keys(settings)) if (k.startsWith('show')) settings[k] = true;   // config mode draws every column
        const currentCityId = (tnt.ikariam.get.city.selected?.() ?? tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        // Option "Hide finished columns": a column whose cells are green in EVERY town (same rules as the cells below) is left out, so the table
        // only shows what still needs attention. Not in config mode. A column with an unknown town (grey, not green) stays.
        if (!this.configMode.resources && tnt.settings.get('cityAutoHideGreen', false) === true && sortedCityIds.length) {
            const all = (fn) => sortedCityIds.every((id) => { try { return fn(id, cities[id] || {}) === true; } catch { return false; } });
            const on = (k) => tnt.settings.get('cityHideFinished' + k, true) !== false;   // each column can be left out of this rule in Options
            if (on('Population') && all((id, c) => isTownFull(c))) settings.showPopulation = false;
            if (on('Citizens') && all((id, c) => { const open = tnt.tooltip?.openJobs ? tnt.tooltip.openJobs(id) : null; return open !== null && Number.isFinite(c.citizens) && Math.min(Math.floor(c.citizens), open) < 1; })) settings.showCitizens = false;
            if (on('Gold') && all((id) => { const g = tnt.dataCollector.cityNetGold(id); return g !== null && g >= 0; })) settings.showGold = false;
            if (on('Scientists') && all((id, c) => Number.isFinite(c.townHall?.scientists) && Number.isFinite(c.academy?.maxScientists) && c.townHall.scientists >= c.academy.maxScientists)) settings.showScientists = false;
        }

        // If no cities or no resources to display, return empty table
        if (sortedCityIds.length === 0) {
            return '<div>No city data available</div>';
        }

        // Transport group: ships on their way to each town (Trade Fleet view). The group only shows while a town has something coming
        // (always in config mode, so it can be hidden or moved).
        const { shipsIn, tKinds } = this.transportInfo(cities, sortedCityIds, this.configMode.resources || tnt.settings.get('cityTransportOnlyWhenComing', true) === false);
        if (!tKinds.length) settings.showTransport = false;
        // Happiness only shows while some town needs a look: it hides when every town is full (as the Population column shows it) and every
        // figure is known, above 0 and below 90 (config mode shows it always)
        if (settings.showHappiness && !this.configMode.resources && tnt.settings.get('cityAutoHideGreen', false) === true && tnt.settings.get('cityHideFinishedHappiness', true) !== false) {
            const done = (id) => {
                const c = cities[id], v = c?.townHall?.satisfaction;
                return Number.isFinite(v) && v > 0 && v < 90 && isTownFull(c);
            };
            if (sortedCityIds.length && sortedCityIds.every(done)) settings.showHappiness = false;
            tnt.debug?.report?.('happiness column', { hidden: !settings.showHappiness, towns: sortedCityIds.map(id => `${cities[id]?.name}: ${cities[id]?.townHall?.satisfaction ?? '?'}${isTownFull(cities[id] || {}) ? ' full' : ''}`) });
        }

        // Calculate colspan for City and Resources columns, based on enabled settings
        let cityColspan = 0; // Town Hall, Palace / Governor and the optional city info columns (the City name column is not counted)
        if (settings.showTownHall) cityColspan++;
        if (settings.showPalace) cityColspan++;
        if (settings.showPopulation) cityColspan++;
        if (settings.showCitizens) cityColspan++;
        if (settings.showGold) cityColspan++;
        if (settings.showScientists) cityColspan++;
        if (settings.showHappiness) cityColspan++;
        if (settings.showSpecialty) cityColspan++;

        let resourcesSpan = 0; // We start with 0 for the resources columns, which are all conditionally shown
        if (settings.showWood) resourcesSpan++;
        if (settings.showWine) resourcesSpan++;
        if (settings.showMarble) resourcesSpan++;
        if (settings.showCrystal) resourcesSpan++;
        if (settings.showSulfur) resourcesSpan++;

        let militarySpan = 0;
        if (settings.showMilitaryUnits) militarySpan++;
        if (settings.showNavy) militarySpan++;

        const transportSpan = settings.showTransport ? tKinds.length : 0;   // merchant ships, freighters
        const minesSpan = settings.showMines ? 2 : 0;   // wood mine level, luxury mine level (island data, shared by cities on one island)

        // Build the HTML table structure
        let html = '<table id="tnt_resources_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>';

        // The "html" variable is temporarily swapped by seg() so each column group is built on its own, then joined in the saved order
        const seg = (fn) => { const saved = html; html = ''; fn(); const out = html; html = saved; return out; };
        const order = applyGroupOrder(RESOURCE_GROUPS, tnt.settings.get('resourceGroupOrder'));
        const join = (parts) => order.map(k => parts[k] || '').join('');

        // Category header row
        html += '<tr class="tnt_category_header">';
        html += '<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th>';
        html += join({
            cityInfo: cityColspan > 0 ? groupTh('cityInfo', cityColspan, 'City Info') : '',
            resources: resourcesSpan > 0 ? groupTh('resources', resourcesSpan, 'Resources') : '',
            military: militarySpan > 0 ? groupTh('military', militarySpan, 'Military') : '',
            mines: minesSpan > 0 ? groupTh('mines', minesSpan, 'Mines') : '',
            transport: transportSpan > 0 ? groupTh('transport', transportSpan, 'Transport') : ''
        });
        html += '</tr>';

        // Subcategory header row - COMPLETELY CLEAN with NO buttons whatsoever
        html += '<tr class="tnt_subcategory_header">';
        html += '<th class="tnt_center tnt_bold" style="position:relative;text-align:center;padding:4px;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
        html += '<div style="position:relative; min-width:120px; text-align:center;">';
        html += '<span style="display:inline-block; text-align:center; min-width:60px;">City</span>';
        html += '</div></th>';

        const hp = {};
        hp.cityInfo = seg(() => {
        // Town Hall header
        if (settings.showTownHall) {
        html += '<th class="tnt_center tnt_bold" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
        html += '<span class="tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="townHallHeader" style="display:inline-block;line-height:0;">';
        html += `<a href="#" style="display:inline-block;line-height:0;" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=0&helpId=1');return false;">`;
        html += '<img class="tnt_resource_icon tnt_building_icon" src="/cdn/all/both/img/city/townhall_l.png">';
        html += '</a></span></th>';
        }
        // Palace / Governor's Residence (merged, like the Buildings table; off by default)
        if (settings.showPalace) {
            html += '<th class="tnt_center tnt_bold tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="header" data-building-type="palaceOrColony" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += `<a href="#" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=11&helpId=1');return false;"><img class="tnt_resource_icon tnt_building_icon tnt_tooltip_target" src="/cdn/all/both/img/city/palace_l.png" alt="Palace" data-tooltip-section="building" data-tooltip-context="header" data-building-type="palaceOrColony"></a>`;
            html += '</th>';   // palace icon only; the cell and tooltip still cover the Governor\'s Residence too
        }

        // Optional columns
        if (settings.showPopulation) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="population">' + tnt.dataCollector.getIcon('population') + '</span></th>';
        }
        if (settings.showCitizens) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="citizens">' + tnt.dataCollector.getIcon('citizens') + '</span></th>';
        }
        if (settings.showGold) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="gold" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="goldHeader" style="display:inline-block;">' + icon('gold', '') + '</span></th>';
        }
        if (settings.showScientists) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span data-resource="scientists" title="Scientists" style="display:inline-block;">' + icon('scientist', '') + '</span></th>';
        }
        if (settings.showHappiness) {
            // The header face is the state of the whole empire (average of the towns' moods); the tooltip tells the rest
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            const empire = empireMood(sortedCityIds.map(id => cities[id]?.townHall?.mood)).face || 'happy';
            html += `<span class="tnt_tooltip_target" data-resource="happiness" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="happinessHeader" style="display:inline-block;line-height:0;"><img class="tnt_resource_icon" src="/cdn/all/both/smilies/${empire}.png" alt="Happiness"></span></th>`;
        }
        if (settings.showSpecialty) {
            html += `<th class="tnt_center" title="Specialty: the building in position ${settings.specialtyPosition} of each town" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
            html += '<span data-resource="specialty" style="font-size:15px;line-height:15px;">&#9733;</span></th>';
        }
        });
        hp.resources = seg(() => {
        if (settings.showWood) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="wood">' + tnt.dataCollector.getIcon(0) + '</span></th>';
        }
        if (settings.showWine) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="wine">' + tnt.dataCollector.getIcon(1) + '</span></th>';
        }
        if (settings.showMarble) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="marble">' + tnt.dataCollector.getIcon(2) + '</span></th>';
        }
        if (settings.showCrystal) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="crystal">' + tnt.dataCollector.getIcon(3) + '</span></th>';
        }
        if (settings.showSulfur) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="sulfur">' + tnt.dataCollector.getIcon(4) + '</span></th>';
        }
        });
        hp.military = seg(() => {
        if (settings.showMilitaryUnits) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="militaryUnits">' + tnt.dataCollector.getIcon('militaryUnits') + '</span></th>';
        }
        if (settings.showNavy) {
            html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
            html += '<span class="tnt_tooltip_target" data-resource="navy">' + tnt.dataCollector.getIcon('navy') + '</span></th>';
        }
        });
        hp.mines = seg(() => {
        if (settings.showMines) html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;"><span class="tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="header" data-mine="wood">' + tnt.dataCollector.getIcon(0) + '</span></th>';
        if (settings.showMines) html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;"><span class="tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="header" data-mine="luxury"><img class="tnt_resource_icon" alt="Resources" src="//gf2.geo.gfsrv.net/cdn77/71de7ac5a3d6db694906cf6d28d913.png"></span></th>';
        });
        hp.transport = seg(() => {
        if (settings.showTransport) {
            const th = 'padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;width:70px;min-width:70px;';
            if (tKinds.includes('transporter')) html += `<th class="tnt_center" style="${th}"><span data-resource="transporter" title="Merchant ships on their way" style="display:inline-block;">${icon('ship', 'merchant ship')}</span></th>`;
            if (tKinds.includes('freighter')) html += `<th class="tnt_center" style="${th}"><span data-resource="freighter" title="Freighters on their way" style="display:inline-block;">${icon('freighter', 'freighter')}</span></th>`;
        }
        });
        html += join(hp);
        html += '</tr>';

        // Data rows
        sortedCityIds.forEach(cityId => {
            const city = cities[cityId];
            if (!city) return;

            const isCurrentCity = (cityId == currentCityId);
            const hasConstruction = city.hasConstruction;
            const isVisited = tnt.citySwitcher.isActive && tnt.citySwitcher.visitedCities.includes(cityId);
            const progressClass = this.getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited);
            const rowClass = isCurrentCity ? ' class="tnt_selected"' : '';

            // DEBUG: Simple state logging
            if (tnt.citySwitcher.isActive) {
                // console.log(`[TNT] City ${cityId}: Current=${isCurrentCity}, Visited=${isVisited}, Class="${progressClass}"`);
            }

            html += `<tr data-city-id="${cityId}"${rowClass}>`;

            // City name cell with progress styling
            // with the Town Hall or Palace column shown the City tooltip would repeat theirs: no tooltip there (option "tooltipCityOnlyAlone", default on)
            const cityTip = !((settings.showTownHall || settings.showPalace) && tnt.settings.get('tooltipCityOnlyAlone', true) !== false);
            html += `<td class="tnt_city tnt_left${progressClass}${cityTip ? ' tnt_tooltip_target' : ''}"${cityTip ? ' data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="city"' : ''} data-city-id="${cityId}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;">`;
            html += `<a href="#" class="tnt_city_link" data-city-id="${cityId}">`;
            html += capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood) + ' ' + tnt.get.city.name(cityId);
            html += '</a></td>';

            const p = {};
            p.cityInfo = seg(() => {
            // Town Hall level
            let townHallLevel = '-';
            let townHallGreen = false;
            if (city.buildings && Array.isArray(city.buildings['townHall']) && city.buildings['townHall'].length > 0) {
                const arr = city.buildings['townHall'];
                townHallLevel = arr.reduce((acc, b) => acc + (parseInt(b.level) || 0), 0);
                if (arr.some(b => b.upgradable)) townHallGreen = true;
            }
            // A click opens the Town Hall in its city (same as the Buildings table cells, see attachEventHandlers)
            const thFirst = city.buildings && Array.isArray(city.buildings['townHall']) ? city.buildings['townHall'][0] : null;
            const thOpen = thFirst && thFirst.position !== undefined ? ` data-open-view="townHall" data-open-position="${thFirst.position}"` : '';
            // Same colours as the Buildings table: brown while upgrading (wins), green when the (shared) max level is reached
            const thBuilding = city.buildings && Array.isArray(city.buildings['townHall']) ? city.buildings['townHall'] : [];
            const thBuilding_cons = thBuilding.some(b => b.underConstruction);
            const thMax = tnt.settings.getMaxedLvl('townHall');
            const thMaxed = thMax && !thBuilding_cons && typeof townHallLevel === 'number' && townHallLevel >= thMax;
            if (settings.showTownHall) html += `<td class="tnt_building_level${townHallGreen ? ' green' : ''}${thMaxed ? ' tnt_building_maxed' : ''} tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="townHall" data-city-id="${cityId}"${thOpen} style="padding:4px;text-align:center;border:1px solid #000;background-color:${thBuilding_cons ? '#80404050' : '#fdf7dd'};${thOpen ? 'cursor:pointer;' : ''}">${townHallLevel}</td>`;
            if (settings.showPalace) {
                const merged = (city.buildings?.palace || []).concat(city.buildings?.palaceColony || []);
                html += tnt.tableBuilder.renderBuildingLevelCell(merged, 'palaceOrColony', cityId);
            }

            // Optional data columns
            if (settings.showPopulation) {
                const val = parseInt(Math.round(city.population)).toLocaleString();
                // green + bold = the town is full: the population has reached the housing space (Town Hall view)
                const popFull = isTownFull(city);
                html += `<td class="tnt_population tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="population" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${popFull ? 'color:#060;font-weight:bold;' : ''}">${val}</td>`;
            }
            if (settings.showCitizens) {
                const val = parseInt(Math.round(city.citizens)).toLocaleString();
                // colour = free citizens who could take a job right now: green when none could (no open place in the mines or the Academy, or no free
                // citizen: full employment, bold), through amber to red when 25% of the population or more could work. Unknown places: plain.
                const pop = Math.round(city.population);
                let cCol = '';
                const open = tnt.tooltip?.openJobs ? tnt.tooltip.openJobs(cityId) : null;
                if (Number.isFinite(city.citizens) && Number.isFinite(pop) && pop > 0 && open !== null) {
                    const could = Math.min(Math.floor(city.citizens), open);
                    const share = Math.min(1, could / pop / 0.25);
                    cCol = `color:hsl(${Math.round(120 * (1 - share))},75%,28%);${could < 1 ? 'font-weight:bold;' : ''}`;
                }
                html += `<td class="tnt_citizens tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="citizens" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${cCol}">${val}</td>`;
            }
            if (settings.showGold) {
                const g = tnt.dataCollector.cityNetGold(cityId);
                const gTxt = g === null ? '?' : `${g < 0 ? '-' : '+'}${Math.abs(Math.round(g)).toLocaleString()}`;
                const gCol = g === null ? '' : (g < 0 ? 'color:#b00;' : 'color:#060;');
                html += `<td class="tnt_gold tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="gold" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${gCol}">${gTxt}</td>`;
            }
            if (settings.showScientists) {
                const sc = city.townHall?.scientists;
                const mx = city.academy?.maxScientists;
                const sTxt = Number.isFinite(sc) ? Math.round(sc).toLocaleString() : '?';
                const full = Number.isFinite(sc) && Number.isFinite(mx) && sc >= mx;
                html += `<td class="tnt_scientists" data-city-id="${cityId}" title="${Number.isFinite(mx) ? `Academy takes ${mx}` : 'Academy capacity not seen yet (open the Academy)'}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${full ? 'color:#060;font-weight:bold;' : ''}">${sTxt}</td>`;
            }
            if (settings.showHappiness) {
                const th = city.townHall;
                const sat = Number.isFinite(th?.satisfaction) ? th.satisfaction : null;
                // a click goes to the town and opens its Tavern (same as the Specialty cell and the building levels)
                const tvFirst = Array.isArray(city.buildings?.tavern) ? city.buildings.tavern[0] : null;
                const tavernOpen = tvFirst && tvFirst.position !== undefined ? ` data-open-view="tavern" data-open-position="${tvFirst.position}"` : '';
                // The game's own smilies (tavern CSS: outraged, sad, neutral, happy, ecstatic). The state comes from the mood text of the
                // Town Hall view (English wording); no icon when it is not one of the five.
                const state = moodFace(th?.mood);
                const face = state ? `<img class="tnt_resource_icon" src="/cdn/all/both/smilies/${state}.png" alt="${state}"> ` : '';
                html += `<td class="tnt_happiness tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="happiness" data-city-id="${cityId}"${tavernOpen} style="cursor:pointer;padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${sat !== null && sat < 0 ? 'color:#b00;' : ''}">${face}${sat === null ? '?' : Math.round(sat).toLocaleString()}</td>`;
            }
            if (settings.showSpecialty) {
                // The building in the chosen position, default 10 (its slot index in the city view). Click: switch to the town and open it.
                let spec = null;
                for (const [type, list] of Object.entries(city.buildings || {})) {
                    const hit = Array.isArray(list) ? list.find(b => String(b.position) === String(settings.specialtyPosition)) : null;
                    if (hit) { spec = { type, level: hit.level }; break; }
                }
                const def = spec ? TNT_BUILDING_DEFINITIONS.find(d => d.key === spec.type) : null;
                if (spec && def) {
                    html += `<td class="tnt_specialty tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="${spec.type}" data-city-id="${cityId}" data-open-view="${def.viewName || def.key}" data-open-position="${settings.specialtyPosition}" style="padding:4px;text-align:center;border:1px solid #000;background-color:#fdf7dd;cursor:pointer;"><img class="tnt_resource_icon" src="${def.icon}" alt="${def.name}" style="pointer-events:none;"></td>`;
                } else {
                    html += `<td class="tnt_specialty" data-city-id="${cityId}" style="padding:4px;text-align:center;border:1px solid #000;background-color:#fdf7dd;"></td>`;
                }
            }
            });
            p.resources = seg(() => {
            if (settings.showWood) {
                const cssClass = tnt.dataCollector.checkMinMax(city, 0);
                html += `<td class="tnt_wood${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="wood" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;color:black;">${city.wood.toLocaleString()}</td>`;
            }
            if (settings.showWine) {
                const cssClass = tnt.dataCollector.checkMinMax(city, 1);
                const fontWeight = city.producedTradegood == 1 ? 'font-weight:bold;color:black;' : '';
                html += `<td class="tnt_wine${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="wine" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.wine.toLocaleString()}</td>`;
            }
            if (settings.showMarble) {
                const cssClass = tnt.dataCollector.checkMinMax(city, 2);
                const fontWeight = city.producedTradegood == 2 ? 'font-weight:bold;color:black;' : '';
                html += `<td class="tnt_marble${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="marble" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.marble.toLocaleString()}</td>`;
            }
            if (settings.showCrystal) {
                const cssClass = tnt.dataCollector.checkMinMax(city, 3);
                const fontWeight = city.producedTradegood == 3 ? 'font-weight:bold;color:black;' : '';
                html += `<td class="tnt_crystal${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="crystal" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.crystal.toLocaleString()}</td>`;
            }
            if (settings.showSulfur) {
                const cssClass = tnt.dataCollector.checkMinMax(city, 4);
                const fontWeight = city.producedTradegood == 4 ? 'font-weight:bold;color:black;' : '';
                html += `<td class="tnt_sulfur${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="sulfur" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.sulfur.toLocaleString()}</td>`;
            }
            });
            p.military = seg(() => {
            if (settings.showMilitaryUnits) {
                const militaryUnitsDisplay = city.militaryUnits !== null && city.militaryUnits !== undefined ? city.militaryUnits.toLocaleString() : '-';
                html += `<td class="tnt_military_units tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="army" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;">${(() => { const x = unitExtras('army', cityId); return unitTags(x.come, x.train, 'soldiers on their way to this town', 'soldiers in training'); })()}${militaryUnitsDisplay}</td>`;
            }
            if (settings.showNavy) {
                const navyDisplay = city.navy !== null && city.navy !== undefined ? city.navy.toLocaleString() : '-';
                html += `<td class="tnt_navy tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="navy" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;">${(() => { const x = unitExtras('fleet', cityId); return unitTags(x.come, x.train, 'war ships on their way to this town', 'war ships in training'); })()}${navyDisplay}</td>`;
            }
            });
            p.mines = seg(() => {
            if (settings.showMines) {
                const isl = tnt.dataCollector.islandOfCity(cityId);
                const lvl = (v) => (v !== null && v !== undefined ? v : '-');
                // brown background (as in the Buildings table) while that mine is being upgraded; the game sends the end as seconds since 1970, 0 or -1 for none
                const upgrading = (end, level) => { const ms = Number.isFinite(end) && end > 0 ? (end > 1e12 ? end : end * 1000) : 0; return ms > Date.now() && Number.isFinite(level); };
                const woodBg = upgrading(isl?.woodUpgradeEnd, isl?.woodLevel) ? '#80404050' : '#fdf7dd';
                const luxBg = upgrading(isl?.tradegoodUpgradeEnd, isl?.tradegoodLevel) ? '#80404050' : '#fdf7dd';
                // upgradable: this town's wood covers what is still missing of the donation pool (donations are paid in wood), and no upgrade is running
                const city0 = town(cityId) || {};
                const canUp = (kind, end, level) => {
                    const m = isl?.mines?.[kind];
                    if (!m || upgrading(end, level) || m.level !== level || !(m.required > 0)) return false;
                    const miss = m.required - (Number.isFinite(m.available) ? m.available : 0);
                    return miss > 0 && Number.isFinite(city0.wood) && city0.wood >= miss;
                };
                const lvlUp = (kind, end, level) => (canUp(kind, end, level) ? `<b style="color:#1d7a1d;">${lvl(level)}</b>` : lvl(level));
                const luxIcon = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? tnt.dataCollector.getIcon(isl.tradegoodType) : '';
                html += `<td class="tnt_mine_wood tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="cell" data-mine="wood" data-city-id="${cityId}" style="cursor:pointer;padding:4px;text-align:center;border:1px solid #000;background-color:${woodBg};">${lvlUp('wood', isl?.woodUpgradeEnd, isl?.woodLevel)}</td>`;
                html += `<td class="tnt_mine_luxury tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="cell" data-mine="luxury" data-city-id="${cityId}" style="cursor:pointer;padding:4px;text-align:center;border:1px solid #000;background-color:${luxBg};">${luxIcon}${lvlUp('tradegood', isl?.tradegoodUpgradeEnd, isl?.tradegoodLevel)}</td>`;
            }

            });
            p.transport = seg(() => {
            if (settings.showTransport) {
                const s = shipsIn[cityId];
                html += this.transportCells(shipsIn, tKinds, cityId);
            }
            });
            html += join(p);
            html += '</tr>';
        });

        // Totals row
        const totals = tnt.dataCollector.calculateTotals();
        html += '<tr>';
        html += '<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="finances" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
        const tp = {};
        tp.cityInfo = seg(() => {
        if (settings.showTownHall) html += '<td style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;"></td>';
        if (settings.showPalace) html += `<td class="tnt_building_level" style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${tnt.dataCollector.calculateBuildingTotals([{ key: 'palaceOrColony' }]).palaceOrColony || ''}</td>`;

        if (settings.showPopulation) {
            html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.population.toLocaleString()}</td>`;
        }
        if (settings.showCitizens) {

            html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.citizens.toLocaleString()}</td>`;
        }
        if (settings.showGold) {
            const tg = totals.netGold;
            html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="goldHeader" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${tg === null ? '?' : (tg < 0 ? '-' : '+') + Math.abs(Math.round(tg)).toLocaleString()}</td>`;
        }
        if (settings.showScientists) html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.scientists == null ? '?' : totals.scientists.toLocaleString()}</td>`;
        if (settings.showHappiness) html += '<td style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;"></td>';
        if (settings.showSpecialty) html += '<td style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;"></td>';
        });
        tp.resources = seg(() => {
        if (settings.showWood) {
            html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="wood" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.wood.toLocaleString()}</td>`;
        }
        if (settings.showWine) {
            html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="wine" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.wine.toLocaleString()}</td>`;
        }
        if (settings.showMarble) {
            html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="marble" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.marble.toLocaleString()}</td>`;
        }
        if (settings.showCrystal) {
            html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="crystal" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.crystal.toLocaleString()}</td>`;
        }
        if (settings.showSulfur) {
            html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="sulfur" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.sulfur.toLocaleString()}</td>`;
        }
        });
        tp.military = seg(() => {
        if (settings.showMilitaryUnits) {
            const totalMilitary = totals.militaryUnits !== null ? totals.militaryUnits.toLocaleString() : '-';
            html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${(() => { const x = unitExtras('army', null); return unitTags(x.come, x.train, 'soldiers on their way to all towns', 'soldiers in training in all towns'); })()}${totalMilitary}</td>`;
        }
        if (settings.showNavy) {
            const totalNavy = totals.navy !== null ? totals.navy.toLocaleString() : '-';
            html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${(() => { const x = unitExtras('fleet', null); return unitTags(x.come, x.train, 'war ships on their way to all towns', 'war ships in training in all towns'); })()}${totalNavy}</td>`;
        }
        });
        tp.mines = seg(() => {
        if (settings.showMines) {
            html += '<td style="padding:4px;border:1px solid #000;background-color:#faeac6;"></td><td style="padding:4px;border:1px solid #000;background-color:#faeac6;"></td>';
        }
        });
        tp.transport = seg(() => {
        if (settings.showTransport) {
            tKinds.forEach(k => {
                const n = sortedCityIds.reduce((a, id) => a + shipsIn[id][k], 0);
                html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;width:70px;min-width:70px;">${n > 0 ? n.toLocaleString() : ''}</td>`;
            });
        }
        });
        html += join(tp);
        html += '</tr>';

        html += '</tbody></table>';
        return html;
    },

    // Own soldiers (Army table) or war ships (Navy table) on their way to each town: Trade Fleet troop transports plus the General's Troop movements.
    // Returns { id: { n, eta (seconds to the next arrival or null) } } and whether any town has something coming.
    militaryEnRoute(sortedCityIds, cities, kind) {
        // same arithmetic as the race track of the troop movements tooltip (cellTips.js): loading (red) + journey (green), estimate = striped
        const moveTrack = (f, t) => {
            if (f.loading) {
                const loadEnd = f.loadEndsAt || f.arriveAt, journey = Math.max(0, f.arriveAt - loadEnd), from = Math.min(f.firstSeen || t, t), total = Math.max(1, loadEnd - from + journey);
                return { p: Math.max(0, Math.min(1, (t - from) / total)), red: (loadEnd - from) / total, est: !!f.journeyEst };
            }
            if (f.startAt && f.arriveAt > f.startAt) return { p: Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))), est: !!f.startEst };
            if (f.firstSeen && f.arriveAt > f.firstSeen) return { p: Math.max(0, Math.min(1, (t - f.firstSeen) / (f.arriveAt - f.firstSeen))), est: true };
            return null;
        };
        const now = Date.now(), out = {};
        let any = false;
        sortedCityIds.forEach(id => {
            const c = cities[id] || {};
            // only the General's Troop movements (the Trade Fleet's troop rows gave a wrong count: 9,370 for 793 soldiers)
            const rows = troopsTo(tnt.data.storage.troopMoves, id, now);
            const part = (f) => (kind === 'army' ? (f.soldiers ?? f.units?.count ?? 0) : (f.warShips ?? 0));
            const used = rows.filter(f => part(f) > 0).sort((a, b) => a.arriveAt - b.arriveAt);
            const n = used.reduce((a, f) => a + part(f), 0);
            out[id] = { n, eta: used.length ? (used[0].arriveAt - now) / 1000 : null, progs: used.slice(0, 5).map(f => moveTrack(f, now)), prog: used.length && used[0].startAt && used[0].arriveAt > used[0].startAt ? Math.max(0, Math.min(1, (now - used[0].startAt) / (used[0].arriveAt - used[0].startAt))) : null };
            if (n > 0) any = true;
        });
        return { per: out, any };
    },

    // Army / Navy tables: one row per city, one column per unit or ship type (icon in the header), a Total row.
    // Counts come from the "Troops in the town" reply; "-" means none or not seen yet.
    buildMilitaryTable(type) {
        const settings = tnt.settings.getResourceDisplaySettings();
        if (type === 'army' ? !settings.showArmy : !settings.showFleet) return '';
        const kind = type === 'army' ? 'army' : 'fleet';
        const defs = kind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS;
        const cities = towns();
        const sortedCityIds = tnt.dataCollector.sortCities();
        const currentCityId = (tnt.ikariam.get.city.selected?.() ?? tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        if (sortedCityIds.length === 0) return '<div>No city data available</div>';
        const th = 'padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;';
        const label = kind === 'army' ? 'Army' : 'Navy';
        const totals = tnt.dataCollector.calculateTotals()[kind];
        // A unit a town can not train yet (building level there) or the player has not researched is dimmed: its cells, and its header icon when nobody can.
        const research = tnt.data.storage.research || {};
        const statusIn = (u, city) => unitStatus(TNT_UNIT_STATS[u.code]?.req, city, research, (totals[u.code] || 0) > 0).ok;
        // header icon: dim when a missing research is certain, or when no town with known buildings reaches the building level
        const headDim = (u) => {
            const req = TNT_UNIT_STATS[u.code]?.req;
            if ((totals[u.code] || 0) > 0) return '';
            if (unitStatus(req, null, research, false).research?.has === false) return 'opacity:.35;';
            const towns = sortedCityIds.map(id => cities[id]).filter(Boolean);
            return towns.length && !towns.some(c => unitStatus(req, c, research, true).ok !== false) ? 'opacity:.35;' : '';
        };
        const DIM_BG = 'background-color:#e6dcc0;color:#9a9078;';
        // Transport column: soldiers / war ships on their way to each town (own option; only while something is coming unless that is switched off)
        const enRoute = this.militaryEnRoute(sortedCityIds, cities, kind);
        const showMove = settings.showTransportMilitary !== false && (enRoute.any || tnt.settings.get('cityTransportOnlyWhenComing', true) === false) && !this.configMode[type];
        let html = `<table id="tnt_${type}_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>`;
        html += '<tr class="tnt_category_header"><th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th>';
        html += `<th colspan="${defs.length + 2}" class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">${label}</th>${showMove ? '<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">Transport</th>' : ''}</tr>`;
        html += '<tr class="tnt_subcategory_header"><th class="tnt_center tnt_bold" style="' + th + '"><div style="min-width:120px;text-align:center;">';
        html += 'City</div></th>';
        defs.forEach(u => {
            // Game help link (format taken from the Empire Overview script): army ?view=unitdescription&unitId=<id>&helpId=9, ships ?view=unitdescription&shipId=<id>&helpId=10
            const helpUrl = `?view=unitdescription&${kind === 'army' ? 'unitId' : 'shipId'}=${u.code.slice(1)}&helpId=${kind === 'army' ? 9 : 10}`;
            html += `<th class="tnt_center" style="${th}"><span class="tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="unit:${u.code}" style="display:inline-block;line-height:0;"><a href="#" class="tnt_unit_help" style="display:inline-block;line-height:0;" onclick="ajaxHandlerCall('${helpUrl}');return false;">`
                + (u.sprite ? `<span class="tnt_unit_sprite" style="display:inline-block;vertical-align:middle;width:${u.sprite.w}px;height:${u.sprite.h}px;background:url(${u.sprite.url}) ${u.sprite.x}px ${u.sprite.y}px no-repeat;${headDim(u)}"></span>` : u.icon ? `<img class="tnt_resource_icon tnt_unit_icon" alt="${u.name}" src="${u.icon}">` : `<span>${u.name.slice(0, 2)}</span>`) + '</a></span></th>';
        });
        html += `<th class="tnt_center" title="All ${label.toLowerCase()} units" style="${th}">&Sigma;</th>`;
        html += `<th class="tnt_center" title="Max damage: count x the strongest weapon of each unit type (base values, see tooltip)" style="${th}">Dmg</th>`;
        if (showMove) html += `<th class="tnt_center" title="${kind === 'army' ? 'Soldiers on their way to each town' : 'War ships on their way to each town'}" style="${th}width:70px;min-width:70px;"><span style="display:inline-block;">${kind === 'army' ? '<span style="display:inline-block;width:12px;height:22px;vertical-align:middle;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>' : icon('ship', 'war ships')}</span></th>`;
        html += '</tr>';
        const num = (n) => (n ? n.toLocaleString() : '');   // zero = empty cell, '?' = not seen yet
        const tipCell = (info, cid) => ` tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="${info}" data-city-id="${cid}`;
        const pendAll = {}, comeAll = {};   // units in training / on their way over all towns, per unit code (Total row)
        const coming = {};   // own soldiers / war ships on their way to each town, per unit code (from the General's list)
        for (const e of (tnt.data.storage.troopMoves?.events || [])) {
            if (!e.own || e.hostile || !Number.isFinite(e.arriveAt) || !(e.arriveAt > Date.now())) continue;
            const t = transferOf(e)[kind], id = String(e.to?.id);
            for (const [c, n] of Object.entries(t)) (coming[id] ||= {})[c] = (coming[id][c] || 0) + n;
        }
        sortedCityIds.forEach(cityId => {
            const city = cities[cityId];
            if (!city) return;
            const isCurrentCity = (cityId == currentCityId);
            const progressClass = this.getProgressClass(cityId, isCurrentCity, city.hasConstruction, tnt.citySwitcher.isActive && tnt.citySwitcher.visitedCities.includes(cityId));
            html += `<tr data-city-id="${cityId}"${isCurrentCity ? ' class="tnt_selected"' : ''}>`;
            html += `<td class="tnt_city tnt_left${progressClass}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;"><a href="#" class="tnt_city_link" data-city-id="${cityId}">${capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood)} ${tnt.get.city.name(cityId)}</a></td>`;
            const known = city[kind] !== null && city[kind] !== undefined;
            let sum = 0;
            defs.forEach(u => {
                const n = known ? (city[kind][u.code] || 0) : 0;
                sum += n;
                const comeN = (coming[cityId] || {})[u.code] || 0;
                const pend = pendingUnits(tnt.data.storage.training?.[cityId]?.[kind]?.batches, Date.now()), more = pend.units[u.code] || 0;   // units in training (Barracks/Shipyard queue)
                if (more) pendAll[u.code] = (pendAll[u.code] || 0) + more;
                if (comeN) comeAll[u.code] = (comeAll[u.code] || 0) + comeN;
                const dim = known && !n && !more && !comeN && statusIn(u, city) === false;
                const tb = more ? pend.byCode[u.code] : null, tp = tb && tb.startAt ? Math.max(0, Math.min(1, (Date.now() - tb.startAt) / (tb.endAt - tb.startAt))) : null;   // progress of the batch, as the Transport strips: coloured part done + a thin line at its end
                const bar = tp === null ? '' : `<span style="position:absolute;left:0;right:0;bottom:0;height:4px;pointer-events:none;"><span style="position:absolute;left:0;width:${(tp * 100).toFixed(1)}%;top:0;bottom:0;background:#7cc47c;"></span><span style="position:absolute;left:${(tp * 100).toFixed(1)}%;width:1px;top:0;bottom:0;background:#555;"></span></span>`;
                html += `<td class="tnt_unit tnt_${kind}_${u.key}${dim ? ' tnt_unavail' : ''}${known && (n || more || comeN) ? tipCell('unitcell:' + u.code, cityId) : ''}"${known && (n || more || comeN) ? ` data-unit="${u.code}"` : ''} style="padding:4px;text-align:right;border:1px solid #000;${more || comeN ? 'position:relative;' : ''}${dim ? DIM_BG : 'background-color:#fdf7dd;'}">${bar}${unitTags(comeN, more, '', '')}${known ? num(n) : '?'}</td>`;
            });
            html += `<td class="tnt_unit tnt_${kind}_sum${known && sum ? tipCell(kind === 'army' ? 'army' : 'navy', cityId) : ''}"${known && sum ? ' data-sumcell="1"' : ''} style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;">${known ? num(sum) : '?'}</td>`;
            const dmg = known ? groupMaxDamage(city[kind]).total : 0;
            const handles = known && !this.configMode[type] ? forceHandles(kind, city[kind], cityId) : '';   // go in whichever cell ends the row
            html += `<td class="tnt_unit tnt_${kind}_damage${known && dmg ? tipCell('damage-' + kind, cityId) : ''}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;${handles && !showMove ? 'position:relative;' : ''}">${known ? num(dmg) : '?'}${showMove ? '' : handles}</td>`;
            if (showMove) {
                const m = enRoute.per[cityId] || { n: 0, eta: null };
                const etaHtml = m.eta !== null ? `<span title="next arrival" style="position:relative;float:left;font-size:10px;font-weight:bold;margin-top:2px;">${formatDuration(m.eta)}</span>` : '';
                html += m.n > 0
                    ? `<td class="tnt_transport tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="troopMoves${kind === 'army' ? 'Army' : 'Fleet'}" data-city-id="${cityId}" style="position:relative;padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;width:70px;min-width:70px;font-weight:bold;color:#000;">${stripsHtml(m.progs)}${etaHtml}<span style="position:relative;">${m.n.toLocaleString()}</span>${handles}</td>`
                    : `<td class="tnt_transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;width:70px;min-width:70px;${handles ? 'position:relative;' : ''}">${handles}</td>`;
            }
            html += '</tr>';
        });
        html += '<tr><td class="tnt_total" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
        let all = 0;
        defs.forEach(u => {
            const n = totals[u.code] || 0; all += n;
            html += `<td class="tnt_total${n ? tipCell('unitcell:' + u.code, 'all') : ''}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${unitTags(comeAll[u.code] || 0, pendAll[u.code] || 0, `${(comeAll[u.code] || 0).toLocaleString()} on their way to all towns`, `${(pendAll[u.code] || 0).toLocaleString()} in training in all towns`)}${num(n)}</td>`;
        });
        html += `<td class="tnt_total${all ? ' tnt_tooltip_target' : ''}"${all ? ` data-tooltip-section="resource" data-tooltip-context="header" data-resource="${kind === 'army' ? 'militaryUnits' : 'navy'}"` : ''} style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num(all)}</td>`;
        const allDmg = groupMaxDamage(totals).total;
        html += `<td class="tnt_total${allDmg ? tipCell('damage-' + kind, 'all') : ''}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num(allDmg)}</td>`;
        if (showMove) { const tot = sortedCityIds.reduce((a, id) => a + (enRoute.per[id]?.n || 0), 0); html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num(tot)}</td>`; }
        html += '</tr></tbody></table>';
        return html;
    },

    // Fill the Army and Navy panels next to the resources and buildings tables (an empty string when switched off).
    fillMilitaryTables() {
        try { const st = tnt.data.storage; if (tnt.ikariam.troopStore.edit(Object.keys(st.city || {}), (towns) => settleTraining({ city: towns, training: st.training }))) tnt.core.storage.save(); } catch (e) { /* storage not ready */ }   // finished training batches join the counts
        $('#tnt_info_army_content').html(this.buildTable('army'));
        $('#tnt_info_navy_content').html(this.buildTable('navy'));
        paintTroopSend();
        // redraw when the next training batch is due, so it moves from "+x" into the count without a page load
        clearTimeout(this.batchTimer);
        const due = Object.values(tnt.data.storage.training || {}).flatMap(t => ['army', 'fleet'].map(k => pendingUnits(t?.[k]?.batches, Date.now()).next)).filter(Boolean);
        if (due.length) this.batchTimer = setTimeout(() => this.fillMilitaryTables(), Math.min(Math.min(...due) - Date.now() + 1000, 3600000));
        if (tnt.events && tnt.events.syncViewButtons) tnt.events.syncViewButtons();
    },

    buildBuildingTable() {
        const cities = towns();
        const sortedCityIds = tnt.dataCollector.sortCities();
        const currentCityId = (tnt.ikariam.get.city.selected?.() ?? tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        const buildingDefs = TNT_BUILDING_DEFINITIONS;
        const defaultColumns = tnt.dataCollector.getMergedBuildingColumns(buildingDefs);
        const categoryOf = (col) => (buildingDefs.find(d => d.key === col.key) || buildingDefs.find(d => d.key === 'palace' || d.key === 'palaceColony') || {}).category;
        const defaultCategories = [...new Set(defaultColumns.map(categoryOf))];
        const categoryOrder = applyGroupOrder(defaultCategories, tnt.settings.get('buildingGroupOrder'));
        const mergedColumns = sortColumnsByGroup(defaultColumns, categoryOrder, categoryOf);
        const categorySpans = {};
        categoryOrder.forEach(c => { const n = mergedColumns.filter(col => categoryOf(col) === c).length; if (n > 0) categorySpans[c] = n; });

        if (sortedCityIds.length === 0) {
            return `<div>No city data available</div>`;
        }

        // Transport columns at the end (own option; not while the table is in config mode, which only knows the building columns)
        const bSettings = tnt.settings.getResourceDisplaySettings();
        const tInfo = bSettings.showTransportBuildings !== false && !this.configMode.buildings ? this.transportInfo(cities, sortedCityIds, tnt.settings.get('cityTransportOnlyWhenComing', true) === false) : { shipsIn: {}, tKinds: [] };
        const bKinds = tInfo.tKinds;

        let html = `<table id="tnt_buildings_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>`;

        // Category header row
        html += `<tr class="tnt_category_header">`;
        html += `<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th>`;
        // html += `<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">City</th>`;
        Object.entries(categorySpans).forEach(([category, span]) => {
            if (span > 0) {
                let displayName = category.replace(/([A-Z])/g, ' $1')
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');
                html += groupTh(category, span, displayName);
            }
        });
        if (bKinds.length) html += `<th colspan="${bKinds.length}" class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">Transport</th>`;   // fixed at the end, not draggable
        html += `</tr>`;

        // Subcategory header row
        html += `<tr class="tnt_subcategory_header">`;
        html += `<th class="tnt_center tnt_bold" style="position:relative;text-align:center;padding:4px;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
        html += `<div style="position:relative; min-width:120px; text-align:center;">`;
        html += `<span style="display:inline-block; text-align:center; min-width:60px;">City</span>`;
        html += `</div></th>`;

        // Building column headers
        mergedColumns.forEach(building => {
            const thAttrs = `class="tnt_center tnt_bold tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="header" data-building-type="${building.key}"`;
            if (building.key === 'palaceOrColony') {
                html += `<th ${thAttrs} style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
                html += `<a href="#" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=11&helpId=1');return false;">`;
                html += `<img class="tnt_resource_icon tnt_building_icon tnt_tooltip_target" src="${building.icon}" alt="Palace" data-tooltip-section="building" data-tooltip-context="header" data-building-type="${building.key}">`;
                html += `</a></th>`;   // palace icon only
            } else {
                html += `<th ${thAttrs} style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
                html += `<a href="#" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=${building.buildingId}&helpId=${building.helpId}');return false;">`;
                html += `<img class="tnt_resource_icon tnt_building_icon tnt_tooltip_target" src="${building.icon}" alt="${building.name}" data-tooltip-section="building" data-tooltip-context="header" data-building-type="${building.key}">`;
                html += `</a></th>`;
            }
        });
        const tth = 'padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;width:70px;min-width:70px;';
        if (bKinds.includes('transporter')) html += `<th class="tnt_center" style="${tth}"><span data-resource="transporter" title="Merchant ships on their way" style="display:inline-block;">${icon('ship', 'merchant ship')}</span></th>`;
        if (bKinds.includes('freighter')) html += `<th class="tnt_center" style="${tth}"><span data-resource="freighter" title="Freighters on their way" style="display:inline-block;">${icon('freighter', 'freighter')}</span></th>`;
        html += `</tr>`;

        // Data rows
        sortedCityIds.forEach(cityId => {
            const city = cities[cityId];
            if (!city) return;

            // Determine city state
            const isCurrentCity = (cityId == currentCityId);
            const hasConstruction = city.hasConstruction;
            const isVisited = tnt.citySwitcher.isActive && tnt.citySwitcher.visitedCities.includes(cityId);
            const progressClass = this.getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited);
            const rowClass = isCurrentCity ? ' class="tnt_selected"' : '';

            html += `<tr data-city-id="${cityId}"${rowClass}>`;

            // City name cell with progress styling
            html += `<td class="tnt_city tnt_left${progressClass}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;">`;
            html += `<a href="#" class="tnt_city_link" data-city-id="${cityId}">`;
            html += capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood) + ' ' + tnt.get.city.name(cityId);
            html += '</a></td>';

            // Add building level cells for each merged column
            mergedColumns.forEach(building => {
                const buildingArray = city.buildings?.[building.key] || [];

                // Special merge handling for palace + palaceColony
                if (building.key === 'palaceOrColony') {
                    const palace = city.buildings?.palace || [];
                    const colony = city.buildings?.palaceColony || [];
                    const merged = palace.concat(colony);
                    html += tnt.tableBuilder.renderBuildingLevelCell(merged, building.key, cityId);
                } else {
                    html += tnt.tableBuilder.renderBuildingLevelCell(buildingArray, building.key, cityId);
                }
            });
            if (bKinds.length) html += this.transportCells(tInfo.shipsIn, bKinds, cityId);

            html += '</tr>';
        });

        // Total row with building level totals
        html += '<tr>';
        html += '<td class="tnt_total" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
        const buildingTotals = tnt.dataCollector.calculateBuildingTotals(mergedColumns);
        mergedColumns.forEach(col => {
            const total = buildingTotals[col.key] || '';
            html += `<td class="tnt_building_level" style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${total}</td>`;
        });
        bKinds.forEach(k => {
            const n = sortedCityIds.reduce((a, id) => a + (tInfo.shipsIn[id]?.[k] || 0), 0);
            html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;width:70px;min-width:70px;">${n > 0 ? n.toLocaleString() : ''}</td>`;
        });
        html += '</tr>';

        html += '</tbody></table>';
        return html;
    },

    // Cost of the next level of one building, from the costs seen in the building views (docs/architecture/game-mechanics.md):
    // { level, approx, items: [{ resource, value }], time } or null. approx = scaled from another city's reducer levels.
    // A value of null means "needs scaling but the world discount is not known yet".
    nextCostInfo(cityId, b) {
        const cities = tnt.data?.storage?.city || {};
        const own = cities[cityId];
        if (!own) return null;
        const type = b.name;
        // The game's "Needed for level N" box counts levels waiting in the premium building queue too (seen: Barracks lvl 34, queued to 35, box says 36)
        const queuedTo = (Array.isArray(own.buildQueue?.items) ? own.buildQueue.items : []).filter(q => String(q.position) === String(b.position) && Number.isFinite(q.level)).reduce((m, q) => Math.max(m, q.level), 0);
        const level = Math.max(nextLevel({ level: b.level, underConstruction: b.underConstruction }), queuedTo + 1);
        const { seen, discount } = costPool(cities);
        const direct = own.buildingCosts?.[b.position];
        const cost = direct && direct.type === type && direct.level === level
            ? { ...direct, approx: false }
            : costFor({ type, level, reducers: reducerLevels(own.buildings) }, seen, discount);
        if (!cost) return null;
        const items = RESOURCES.filter(r => cost[r] !== 0 && cost[r] !== undefined).map(resource => ({ resource, value: cost[resource] }));
        if (!items.length && !cost.time) return null;
        return { level, approx: !!cost.approx, items, time: cost.time || null };
    },

    renderBuildingLevelCell(buildingArray, buildingType, cityId) {
        let tdClass = "tnt_building_level";
        let bgColor = "#fdf7dd";
        let levelSum = 0;
        let hasConstruction = false;
        let upgradable = false;

        if (!Array.isArray(buildingArray) || buildingArray.length === 0) {
            // No building of this type in the city: nothing to show, so no tooltip target
            return `<td class="${tdClass}" data-building-type="${buildingType}" data-city-id="${cityId}" style="padding:4px;text-align:center;border:1px solid #000;background-color:${bgColor};"></td>`;
        }

        const buildingDef = TNT_BUILDING_DEFINITIONS.find(def => def.key === buildingType);

        buildingArray.forEach(b => {
            const lvl = typeof b.level === 'number' ? b.level : 0;
            levelSum += lvl;
            if (b.underConstruction) hasConstruction = true;
            if (b.upgradable) upgradable = true;
        });

        // premium building queue (city.buildQueue, read from the Building Construction List): a little green arrow when a building of this cell waits in the queue
        const bq = town(cityId)?.buildQueue;
        const queued = !!(bq && Array.isArray(bq.items) && buildingArray.some(b => bq.items.some(q => String(q.position) === String(b.position) && (q.level == null || typeof b.level !== 'number' || q.level > b.level + (b.underConstruction ? 1 : 0)))));   // a level reached or being built is not waiting
        // the level the cell will reach when the whole queue is built (single building: "34 ↑37"; several: the sum)
        let queuedTarget = 0;
        if (queued) queuedTarget = buildingArray.reduce((sum, b) => { const lv = typeof b.level === 'number' ? b.level : 0; const top = bq.items.filter(q => String(q.position) === String(b.position) && Number.isFinite(q.level)).reduce((m, q) => Math.max(m, q.level), 0); return sum + Math.max(lv + (b.underConstruction ? 1 : 0), top); }, 0);
        // small number by the arrow: the place of this cell's upgrades among the town's waiting ones (the list is in the game's queue order)
        const order = queued && tnt.settings.get('buildingsQueueOrder', true) !== false ? queuePlaces(bq.items, buildingArray) : [];
        const orderMark = order.length ? `<sub style="color:#7a3d00;font-size:8px;line-height:0;vertical-align:baseline;position:relative;top:3px;margin-right:2px;">${order.join('\u00b7')}</sub>` : '';
        const maxedLvl = tnt.settings.getMaxedLvl(buildingType);
        // Upgrading (brown) wins over max level (green): a maxed building that is being upgraded stays brown
        if (maxedLvl && !hasConstruction && levelSum >= maxedLvl) {
            tdClass += " tnt_building_maxed";
        }
        if (upgradable) tdClass += " green";
        if (hasConstruction) bgColor = "#80404050";

        // A click on the level opens the first building of the cell in its city (see attachEventHandlers)
        const first = buildingArray[0];
        const openView = TNT_BUILDING_DEFINITIONS.find(def => def.key === first.name)?.viewName || first.name;
        const openAttrs = first.name && first.position !== undefined ? ` data-open-view="${openView}" data-open-position="${first.position}"` : '';
        return `<td class="${tdClass} tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="${buildingType}" data-city-id="${cityId}"${openAttrs} style="padding:4px;text-align:center;border:1px solid #000;background-color:${bgColor};${openAttrs ? 'cursor:pointer;' : ''}">${levelSum > 0 ? levelSum : '0'}${queued ? '<span style="color:#1d9a1d;font-weight:bold;margin-left:2px;font-size:11px;line-height:1;position:relative;top:-1px;pointer-events:none;">\u2191' + orderMark + (queuedTarget > levelSum + 1 ? queuedTarget : '') + '</span>' : ''}</td>`;
    },

    // Visual progress class determination
    getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited) {
        if (!tnt.citySwitcher.isActive) {
            return hasConstruction ? ' tnt_construction' : '';
        }

        if (isCurrentCity) {
            return hasConstruction ? ' tnt_construction' : '';
        } else if (isVisited) {
            return ' tnt_progress_visited';
        } else {
            return hasConstruction ? ' tnt_construction' : '';
        }
    },

    // Drag a category header onto another one to reorder the column groups; the order is saved in settings.
    attachGroupDragHandlers() {
        const tables = { tnt_resources_table: ['resourceGroupOrder', RESOURCE_GROUPS], tnt_buildings_table: ['buildingGroupOrder', null] };
        let dragged = null;
        $(document).off('.tntGroups')
            .on('dragstart.tntGroups', '.tnt_group_header', function (e) {
                dragged = this;
                const dt = e.originalEvent && e.originalEvent.dataTransfer;
                if (dt) { dt.effectAllowed = 'move'; dt.setData('text/plain', this.getAttribute('data-group')); }
            })
            .on('dragover.tntGroups', '.tnt_group_header', function (e) {
                if (dragged && $(dragged).closest('table')[0] === $(this).closest('table')[0]) e.preventDefault();
            })
            .on('drop.tntGroups', '.tnt_group_header', function (e) {
                e.preventDefault();
                const from = dragged; dragged = null;
                if (!from || from === this || $(from).closest('table')[0] !== $(this).closest('table')[0]) return;
                const tableId = $(this).closest('table').attr('id');
                const cfg = tables[tableId];
                if (!cfg) return;
                const current = $(this).closest('tr').children('.tnt_group_header').map(function () { return this.getAttribute('data-group'); }).get();
                const next = moveGroup(current, from.getAttribute('data-group'), this.getAttribute('data-group'));
                const hidden = (tnt.settings.get(cfg[0]) || []).filter(k => !next.includes(k));
                tnt.settings.set(cfg[0], next.concat(hidden));
                tnt.dataCollector.show();
            })
            .on('dragend.tntGroups', function () { dragged = null; });
    },

    // Drag a column header onto another one of the SAME group to reorder the columns inside that group; saved in the columnOrder setting.
    attachColumnDragHandlers() {
        let dragged = null;
        const same = (a, b) => $(a).closest('table')[0] === $(b).closest('table')[0] && a.getAttribute('data-col-group') === b.getAttribute('data-col-group');
        $(document).off('.tntCols')
            .on('dragstart.tntCols', 'th[data-col-key]', function (e) {
                dragged = this;
                const dt = e.originalEvent && e.originalEvent.dataTransfer;
                if (dt) { dt.effectAllowed = 'move'; dt.setData('text/plain', this.getAttribute('data-col-key')); }
            })
            .on('dragover.tntCols', 'th[data-col-key]', function (e) { if (dragged && same(dragged, this)) e.preventDefault(); })
            .on('drop.tntCols', 'th[data-col-key]', function (e) {
                e.preventDefault();
                const from = dragged; dragged = null;
                if (!from || from === this || !same(from, this)) return;
                const tableId = $(this).closest('table').attr('id'), group = this.getAttribute('data-col-group');
                const current = $(this).closest('tr').children('th[data-col-key]').filter(function () { return this.getAttribute('data-col-group') === group; }).map(function () { return this.getAttribute('data-col-key'); }).get();
                const all = tnt.settings.get('columnOrder') || {};
                const next = moveColumn(current, from.getAttribute('data-col-key'), this.getAttribute('data-col-key'), (all[tableId] || {})[group] || []);
                tnt.settings.set('columnOrder', { ...all, [tableId]: { ...(all[tableId] || {}), [group]: next } });
                tnt.dataCollector.show();
            })
            .on('dragend.tntCols', function () { dragged = null; });
    },

    attachEventHandlers() {
        this.attachGroupDragHandlers();
        this.attachColumnDragHandlers();
        bindTroopSend();
        bindWineMenu();
        // City switching event handlers using proper Ikariam method
        $(document).off('click', '.tnt_city_link').on('click', '.tnt_city_link', function (event) {
            event.preventDefault();
            event.stopPropagation();

            // console.log('[TNT] City link clicked!');

            tnt.ikariam.do.city.switchTo($(this).data('city-id'));
            return false;
        });

        // Also add direct click handlers to newly created elements
        $('.tnt_city_link').off('click').on('click', function (event) {
            event.preventDefault();
            event.stopPropagation();

            // console.log('[TNT] Direct city link clicked!');

            tnt.ikariam.do.city.switchTo($(this).data('city-id'));
            return false;
        });

        // Click on a level: go to that city and open the building's dialog. Delayed a moment so a double click (edit the maxed
        // level, below) does not open anything.
        $(document).off('click.tntOpen').on('click.tntOpen', '#tnt_buildings_table td.tnt_building_level[data-open-position], #tnt_resources_table td.tnt_building_level[data-open-position], #tnt_resources_table td.tnt_specialty[data-open-position], #tnt_resources_table td.tnt_happiness[data-open-position]', function (event) {
            if ($(event.target).is('input')) return;
            const $cell = $(this);
            clearTimeout($cell.data('tntOpenTimer'));
            $cell.data('tntOpenTimer', setTimeout(() => {
                tnt.ikariam.do.building.open($cell.data('city-id'), $cell.attr('data-open-position'), $cell.attr('data-open-view'));
            }, 280));
        });

        // Click on a mine cell: go to that city and open the Saw Mill / luxury mine screen of its island.
        $(document).off('click.tntMine').on('click.tntMine', '#tnt_resources_table td.tnt_mine_wood, #tnt_resources_table td.tnt_mine_luxury', function () {
            const $cell = $(this);
            tnt.ikariam.do.mine.open($cell.attr('data-city-id'), $cell.attr('data-mine'));
        });

        // Gear button in the top header bar: toggle config mode of that table
        $(document).off('click.tntGear').on('click.tntGear', '.tnt_gear', function (event) {
            event.preventDefault();
            event.stopPropagation();
            const t = this.getAttribute('data-config-table');
            tnt.tableBuilder.configMode[t] = !tnt.tableBuilder.configMode[t];
            tnt.dataCollector.show();
        });

        // Config inputs store their value when they lose focus (no redraw, so Tab moves on to the next field)
        $(document).off('.tntCfg').on('change.tntCfg', 'input.tnt_cfg_input', function () {
            const v = $(this).val().trim();
            const res = this.getAttribute('data-limit-res'), bld = this.getAttribute('data-limit-building');
            if (!res && !bld) return;
            if (v !== '' && !/^\d+$/.test(v)) { $(this).val(res ? tnt.settings.getMinLimit(res) : (tnt.settings.getMaxedLvl(bld) || '')); return; }
            if (res) tnt.settings.setMinLimit(res, v);
            else tnt.settings.setMaxedLvl(bld, v);
        }).on('change.tntCfg', 'input.tnt_cfg_input[data-full-unit]', function () {
            // Full army / navy numbers: only the ones that differ from the TNT default are stored
            const force = FULL_FORCES[$(this).closest('table').attr('id') === 'tnt_navy_table' ? 'fleet' : 'army'];
            const code = this.getAttribute('data-full-unit'), v = $(this).val().trim();
            const own = { ...(tnt.settings.get(force.setting) || {}) };
            const n = /^\d+$/.test(v) ? parseInt(v, 10) : null;
            if (v !== '' && n === null) { $(this).val(fullSet(own, force.defaults)[code] || ''); return; }
            if (n === null || n === (force.defaults[code] || 0)) delete own[code]; else own[code] = n;
            tnt.settings.set(force.setting, own);
            if (v === '') $(this).val(force.defaults[code] || '');
        }).on('change.tntCfg', 'select.tnt_cfg_select', function () {
            tnt.settings.setMaxMode(this.getAttribute('data-limit-mode'), this.value);
            tnt.dataCollector.show();
        }).on('blur.tntCfg', 'input.tnt_cfg_input', function () {
            $(this).trigger('change');
        }).on('keydown.tntCfg', 'input.tnt_cfg_input', function (e) {
            if (e.key === 'Enter') this.blur();
        }).on('change.tntCfg', 'input.tnt_cfg_hide', function () {
            // hidden columns are stored per table; the checkbox column stays visible in config mode
            const tableId = $(this).closest('table').attr('id');
            const col = this.getAttribute('data-hide-col');
            if (HIDE_OPTION[col]) {
                // same setting as the Options window (it has no table, so a stored hide would never be shown)
                tnt.settings.set(HIDE_OPTION[col], !this.checked);
            } else {
                const all = tnt.settings.get('hiddenColumns') || {};
                const list = (all[tableId] || []).filter(k => k !== col);
                if (this.checked) list.push(col);
                tnt.settings.set('hiddenColumns', { ...all, [tableId]: list });
            }
            tnt.dataCollector.show();
        });

        // Add tooltips to resource icons
        tnt.tooltip.attachTooltips(); // Not sure where to move this. One run once after tables has been build!
    }
};
