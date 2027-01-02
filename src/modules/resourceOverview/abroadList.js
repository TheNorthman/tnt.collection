// abroadList.js: the foldable "Abroad" rows on top of the Resources, Buildings, Army and Navy tables (Ronny, 2027-01-01): the towns
// that are not ours, in a copy of the shown table's own columns (same order, same hidden columns). The rows sit inside the table so
// the columns line up. A cell shows what TNT has seen of that town; "?" = never seen. Their rows carry none of the own towns' classes
// (tnt_city, tnt_unit) or data-city-id, so clicks meant for own towns (send troops) do not reach them. The town name is the same link as
// an own town's (switches to it), and the row and name cell use the own rows' colours (current town, building under way).
import { tnt } from '../../core/tnt.js';
import { abroadTowns, byResource, townsTouched } from '../../shared/abroad.js';
import { sorted as sortedBattles, lootFrom } from '../../shared/battles.js';
import { goodFile, goodOfCoords } from '../../shared/townGood.js';
import { forceBoxes, boxColor, fullSet, FULL_FORCES, HANDLE_PICTURE } from '../../shared/fullForce.js';
import { columnKey } from './columnOrder.js';
import { unitCodeOf, troopsTo } from '../../ikariam/troopView.js';
import { groupMaxDamage } from '../../shared/damage.js';
import { incomingTo, shipsTotals } from '../../shared/incoming.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROW = /<tr\b[^>]*>[\s\S]*?<\/tr>/g, CELL = /<(td|th)\b[^>]*>[\s\S]*?<\/\1>/g;
const STALE = 10 * 60000;
const tried = new Map();   // town id -> when it was last asked for in this page
let bound = false, reading = false;
const option = (key) => tnt.settings.get(key, true) !== false;
const isOpen = () => tnt.settings.get('abroadOpen', false) === true;

function towns() {
    let cities = [], island = null;
    try { cities = tnt.ikariam.get.city.list() || []; } catch (e) { /* town list not there yet */ }
    try { island = tnt.ikariam.get.island.current(); } catch (e) { /* no island on screen */ }
    const st = tnt.data.storage;
    const ownGoods = (tnt.dataCollector.sortCities?.() || []).map(id => st.city?.[id]?.producedTradegood);
    return byResource(abroadTowns({
        cities, island,
        records: Object.values(st.playerTracker?.players || {}),
        battles: st.battles?.battles ? sortedBattles(st.battles) : [],
        ownNames: Object.values(st.city || {}).map(c => c && c.name).filter(Boolean),
        moves: st.troopMoves?.events || [],
        seen: tnt.ikariam.get.military?.abroad?.() || {}
    }), (t) => (t.x != null ? goodOfCoords(st, t.x, t.y) : null), ownGoods);
}

const homeName = (id) => { const c = tnt.data.storage.city?.[id]; return c ? c.cityName || c.name || String(id) : `town ${id}`; };
const ago = (t) => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 60 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`; };
const lux = (good) => (good ? `<img src="/cdn/all/both/resources/icon_${good === 'crystal' ? 'glass' : good}.png" alt="${good}" style="height:14px;vertical-align:middle;margin-right:3px">` : '');

// our units of one kind standing in the town: counts by unit code, the total, and the text saying where they came from
export function unitsThere(t, kind) {
    const byCode = {}, from = [];
    let total = 0;
    for (const r of t.rows.filter(x => x.kind === kind)) {
        for (const u of r.units) { const c = unitCodeOf(u.css) || u.css; byCode[c] = (byCode[c] || 0) + u.n; total += u.n; }
        from.push(`From ${homeName(r.homeId)}: ${r.units.map(u => `${u.n} ${u.name}`).join(', ')}${r.goldPerHour != null ? ` (${r.goldPerHour.toLocaleString()} gold/h)` : ''}`);
    }
    return { byCode, total, title: from.join('\n') };
}

// our units of one kind on their way to the town (the General's troop movements): counts by unit code and the total
export function unitsComing(t, kind, now = Date.now()) {
    const byCode = {};
    let total = 0;
    for (const m of troopsTo(tnt.data.storage.troopMoves, t.id, now)) {
        for (const u of m.unitList) {
            if (/^ship_/.test(u.css) !== (kind === 'fleet')) continue;
            const c = unitCodeOf(u.css) || u.css;
            byCode[c] = (byCode[c] || 0) + u.n; total += u.n;
        }
    }
    return { byCode, total };
}

// the town's own garrison of one kind, as the same window lists it (counts by unit code and the total)
export function garrisonThere(t, kind) {
    const byCode = {}, names = [];
    let total = 0;
    for (const u of t.garrison || []) {
        if (/^ship_/.test(u.css) !== (kind === 'fleet')) continue;
        const c = unitCodeOf(u.css) || u.css;
        byCode[c] = (byCode[c] || 0) + u.n; total += u.n; names.push(`${u.n.toLocaleString()} ${u.name}`);
    }
    return { byCode, total, title: names.length ? `Garrison of ${t.owner || 'the town'}: ${names.join(', ')}` : '' };
}

// the towns with a garrison as last drawn, for the comparison tooltips: town id -> { name, owner, ours, foe }
const compared = new Map();
export const comparedTown = (id, kind) => compared.get(`${kind}:${Number(id)}`) || null;
// what a comparison cell is about: a unit code, 'total' or 'damage'; null for every other column
const cellId = (key, head) => unitKey(key) || (head.includes('title="All ') ? 'total' : head.includes('title="Max damage') ? 'damage' : null);
const amount = (id, side) => (id === 'total' ? side.total : id === 'damage' ? groupMaxDamage(side.byCode).total : side.byCode[id] || 0);

const unitKey = (key) => (key && key.startsWith('unit:') ? key.slice(5) : /^s\d+$/.test(key || '') ? key : null);

// units on their way, written like in the own towns' rows: a green "+N"
const onWay = (n) => (n ? `<span style="color:#2a7a2a;font-weight:bold;font-size:10px;margin-left:2px" title="On their way there">+${n.toLocaleString()}</span>` : '');

// one line of a comparison cell: the number on a bar that is as long as its share of the bigger side; `more` (units on the way)
// continues the bar in brown. The lines let the mouse through, so the whole cell is one hover area
const line = (n, max, fill, style, more = 0) => {
    const at = Math.round(n / max * 100), to = Math.round((n + more) / max * 100);
    return `<div style="pointer-events:none;white-space:nowrap;margin:0;padding:0 4px;background:linear-gradient(90deg,${fill} 0 ${at}%,#c99a62 ${at}% ${to}%,transparent ${to}% 100%);${style}">${n ? n.toLocaleString() : ''}${onWay(more)}${n || more ? '' : '&nbsp;'}</div>`;
};

// ours against the town's garrison in one cell, where either side has something: our number always on line 1, theirs in small red
// on line 2; the side that is alone has a full bar
// { text } that replaces the cell, or null
export function against(key, head, ours, foe, coming = { byCode: {}, total: 0 }) {
    const id = cellId(key, head);
    if (!id) return null;
    const mine = amount(id, ours), theirs = amount(id, foe), more = amount(id, coming);
    if (!mine && !more && !theirs) return null;
    const max = Math.max(mine + more, theirs);
    return { text: line(mine, max, '#a8cf8a', 'height:18px;line-height:18px', more) + line(theirs, max, '#f2a79c', 'height:18px;line-height:18px;font-size:10px;font-weight:bold;color:#b00000') };
}

const LOOT_COLUMNS = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
// what one cell says: [text or markup, title]
function cellOf(key, head, t, ctx) {
    const unknown = ['?', 'TNT has not seen this for this town'];
    const army = ctx.army, fleet = ctx.fleet, b = ctx.buildings;
    const level = (keys) => {
        if (!b) return ['?', 'Open the town once (Show Town) and its buildings are kept'];
        const list = b.buildings.filter(x => keys.includes(x.type));
        const sum = list.reduce((a, x) => a + (x.level || 0), 0);
        const busy = list.some(x => x.underConstruction);
        return [list.length ? `${sum}${busy ? ' \u2191' : ''}` : '', list.length ? `Seen ${ago(b.observedAt)} ago` : '', busy];
    };
    const count = (side, code) => (t.readAt ? [side.byCode[code] ? side.byCode[code].toLocaleString() : '', side.byCode[code] ? side.title : ''] : unknown);
    if (key && key.startsWith('unit:')) { const code = key.slice(5); return count(ctx.kind === 'army' ? army : fleet, code); }
    if (/^s\d+$/.test(key || '')) return count(ctx.kind === 'army' ? army : fleet, key);
    if (ctx.type === 'army' || ctx.type === 'navy') {
        const side = ctx.kind === 'army' ? army : fleet;
        if (head.includes('title="All ')) return t.readAt ? [side.total ? side.total.toLocaleString() : '', side.title] : unknown;
        if (head.includes('title="Max damage')) { const d = t.readAt ? groupMaxDamage(side.byCode).total : 0; return t.readAt ? [d ? d.toLocaleString() : '', ''] : unknown; }
        const n = ctx.kind === 'army' ? t.soldiers : t.warShips;   // the Transport column: on their way there
        return [n ? n.toLocaleString() : '', n ? 'On their way there' : ''];
    }
    // the resources of a foreign town cannot be seen: the columns show what we have pillaged from it instead (stored combat reports)
    if (ctx.type === 'resources' && LOOT_COLUMNS.includes(key) && !head.includes('data-mine="')) {
        const got = ctx.loot[key];
        return got ? [got.total.toLocaleString(), `Pillaged from ${t.name}: ${got.total.toLocaleString()} ${key} in ${got.times} battle${got.times === 1 ? '' : 's'}${got.last ? `, last ${got.last}` : ''}`]
            : ['', 'Nothing pillaged from here in the combat reports TNT has'];
    }
    if (key === 'transporter' || key === 'freighter') { const n = ctx.ships[key] || 0; return [n ? n.toLocaleString() : '', n ? 'Ships on their way there' : '']; }
    if (key === 'militaryUnits') return t.readAt ? [army.total ? army.total.toLocaleString() : '', army.title] : unknown;
    if (key === 'navy') return t.readAt ? [fleet.total ? fleet.total.toLocaleString() : '', fleet.title] : unknown;
    if (head.includes('data-mine="')) {
        const isl = ctx.island, wood = key === 'wood', lv = wood ? isl?.woodLevel : isl?.tradegoodLevel;
        return lv == null ? ['?', 'Open the island once'] : [`${wood ? '' : lux(goodFile(isl.tradegoodType))}${lv}`, ''];
    }
    if (key === 'townHallHeader') return level(['townHall']);
    if (key === 'palaceOrColony') return level(['palace', 'palaceColony']);
    if (key === 'specialty') {
        const hit = b && b.buildings.find(x => String(x.slot) === String(ctx.specialtyPosition));
        const def = hit && TNT_BUILDING_DEFINITIONS.find(d => d.key === hit.type);
        return def ? [`<img class="tnt_resource_icon" src="${def.icon}" alt="${esc(def.name)}">`, `${def.name} ${hit.level}`] : b ? ['', ''] : unknown;
    }
    if (TNT_BUILDING_DEFINITIONS.some(d => d.key === key)) return level([key]);
    return unknown;
}

// all our units of one kind in a foreign town (every home town's together), split like an own town's
function stationedBoxes(byCode, kind) {
    const force = FULL_FORCES[kind];
    return forceBoxes(byCode, fullSet(tnt.settings.get(force.setting), force.defaults));
}

// what one handle of units abroad holds: its box, the home town of most of the units and the town they stand in; null when gone
export function abroadBox(townId, kind, index) {
    const t = tnt.ikariam.get.military?.abroad?.()?.[townId];
    const rows = (t?.rows || []).filter(r => r.kind === kind);
    if (!rows.length) return null;
    const box = stationedBoxes(unitsThere({ rows }, kind).byCode, kind)[index];
    const size = (r) => r.units.reduce((a, u) => a + u.n, 0), main = [...rows].sort((a, b) => size(b) - size(a))[0];
    const homes = [...new Set(rows.map(r => homeName(r.homeId)))].join(', ');
    return box ? { box, homeId: String(main.homeId), home: homeName(main.homeId), homes, town: t.name || String(townId) } : null;
}

// the handles of the stationed units, split like an own town's (full, incomplete, outside the set), right of the table: dragged onto
// an own town they bring the whole stationed row back
function handles(t, kind) {
    const boxes = stationedBoxes(unitsThere(t, kind).byCode, kind).map((b, index) =>
        `<div class="tnt_abroadbox tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="abroadForce:${kind}:${index}" data-abroad-id="${t.id}" data-box="${index}" data-kind="${kind}" style="display:inline-block;box-sizing:border-box;width:26px;height:26px;margin-right:2px;border:1px solid #542c0f;border-radius:4px;cursor:grab;touch-action:none;box-shadow:inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.3),1px 1px 3px rgba(0,0,0,.5);background:url(${HANDLE_PICTURE[kind]},${boxColor(b)};"></div>`);
    return boxes.length ? `<div class="tnt_fullstrip" onmouseover="event.stopPropagation()" onmouseout="event.stopPropagation()" style="position:absolute;left:100%;top:50%;margin:-13px 0 0 3px;white-space:nowrap;line-height:0;">${boxes.join('')}</div>` : '';
}

const TD = 'padding:4px;border:1px solid #000;background-color:#fdf7dd;';

// html: one finished table of `type` ('resources', 'buildings', 'army', 'navy'); returns it with the Abroad rows on top
export function withAbroad(html, type) {
    bind();
    if (typeof html !== 'string' || !html.includes('tnt_subcategory_header')) return html;
    const header = (html.match(ROW) || [])[1];
    const cells = header ? header.match(CELL) || [] : [];
    const list = cells.length > 1 && option('abroadShow') ? towns() : [];
    if (!list.length) return html;
    const open = isOpen(), kind = type === 'navy' ? 'fleet' : 'army';
    const total = type === 'army' || type === 'navy' ? list.reduce((a, t) => a + unitsThere(t, kind).total, 0) : 0;
    // two cells: the first column stays when the panel is minimized, like the town names below it
    const head = `${TD}background-color:#DBBE8C;font-weight:bold;cursor:pointer;text-align:left;white-space:nowrap`;
    const title = `<tr class="tnt_abroad_row"><td class="tnt_abroad_head" style="${head};border-right:0">${open ? '\u25BE' : '\u25B8'} Abroad</td>`
        + `<td class="tnt_abroad_head" colspan="${cells.length - 1}" style="${head};border-left:0">${list.length} town${list.length === 1 ? '' : 's'}${total ? `, ${total.toLocaleString()} ${kind === 'army' ? 'units' : 'ships'}` : ''}`
        + (type === 'resources' && option('abroadLoot') ? ' <span style="font-weight:normal">· resources = pillaged from there</span>' : '')
        + (open ? ` <span class="tnt_abroad_read" style="float:right;font-weight:normal;text-decoration:underline">${reading ? 'Reading...' : 'Read again'}</span>` : '') + '</td></tr>';
    let rows = title;
    if (open) {
        const battles = type === 'resources' && option('abroadLoot') && tnt.data.storage.battles?.battles ? sortedBattles(tnt.data.storage.battles) : [];
        const ownNames = Object.values(tnt.data.storage.city || {}).map(c => c && c.name).filter(Boolean);
        const seenTowns = tnt.ikariam.get.military?.foreignTowns?.() || {};
        const settings = tnt.settings.getResourceDisplaySettings?.() || {};
        for (const t of list) {
            const good = t.x != null ? goodFile(goodOfCoords(tnt.data.storage, t.x, t.y)) : null;
            const ctx = {
                type, kind, loot: lootFrom(battles, t, ownNames), army: unitsThere(t, 'army'), fleet: unitsThere(t, 'fleet'), buildings: seenTowns[t.id] || null,
                island: t.x != null ? tnt.data.storage.island?.[`${t.x}:${t.y}`] : null, specialtyPosition: settings.specialtyPosition,
                ships: type === 'resources' || type === 'buildings' ? shipsTotals(incomingTo(tnt.data.storage.movements, t.id, Date.now(), null, t.name)) : {}
            };
            const about = [t.owner ? `Owner: ${t.owner}${t.ally ? ` [${t.ally}]` : ''}` : '', t.occupied ? `Occupied${t.how.length ? ` (${t.how.join(' + ')})` : ''}` : 'Foreign town', t.readAt ? `Units read ${ago(t.readAt)} ago` : 'Units not read yet'].filter(Boolean).join('\n');
            const current = Number(tnt.ikariam.get.city.selected?.() ?? tnt.ikariam.get.city.current?.()?.id) === t.id;
            const busy = !!ctx.buildings?.buildings.some(x => x.underConstruction);
            rows += `<tr class="tnt_abroad_row ${t.occupied ? 'tnt_abroad_occupied' : 'tnt_abroad_guest'}${current ? ' tnt_selected' : ''}" data-abroad-id="${t.id}"><td class="tnt_left${busy ? ' tnt_construction' : ''}" title="${esc(about)}" style="${TD}text-align:left;white-space:nowrap"><a href="#" class="tnt_city_link" data-city-id="${t.id}">${lux(good)}${esc(t.name)}</a>${t.x != null ? ` <span style="font-size:10px;color:#7a6a45">[${t.x}:${t.y}]</span>` : ''}</td>`;
            const strip = type === 'army' || type === 'navy' ? handles(t, kind) : '';
            const foe = (type === 'army' || type === 'navy') && t.readAt && option('abroadCompare') ? garrisonThere(t, kind) : null;
            const coming = type === 'army' || type === 'navy' ? unitsComing(t, kind) : undefined;
            // its Town Hall level sets the battlefield size: seen inside the town, else as the island view shows it
            const level = seenTowns[t.id]?.buildings.find(x => x.type === 'townHall')?.level
                || (t.x != null ? tnt.data.storage.island?.[`${t.x}:${t.y}`]?.cities?.find(x => x.id === t.id)?.level : null) || null;
            if (foe && foe.total) compared.set(`${kind}:${t.id}`, { level, name: t.name, owner: t.owner, readAt: t.readAt, ours: kind === 'army' ? ctx.army : ctx.fleet, foe, coming });
            cells.slice(1).forEach((head, i) => {
                const last = strip && i === cells.length - 2;
                const key = columnKey(head) || (/data-resource="([^"]+)"/.exec(head) || [])[1] || null;
                let [text, tip, building] = cellOf(key, head, t, ctx);
                const vs = foe ? against(key, head, kind === 'army' ? ctx.army : ctx.fleet, foe, coming) : null;
                if (vs) text = vs.text;
                // without a garrison to compare with, what is on its way is added to the plain number
                const more = !vs && coming && cellId(key, head) ? amount(cellId(key, head), coming) : 0;
                if (more) text = `${text === '?' ? '' : text}${onWay(more)}`;
                // where the town has a garrison, every unit, total and damage cell with something to tell opens the comparison tooltip
                const id = foe && foe.total ? cellId(key, head) : null;
                const rich = !!id && [kind === 'army' ? ctx.army : ctx.fleet, foe, coming].some(side => amount(id, side) > 0);
                const target = rich ? ` data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="abroad:${kind}:${id}"` : '';
                // in the cell with the drag handles the target is the content only, so the handles do not open it
                // our units in the cell can be clicked like an own town's: a unit cell, or the total cell for all of them
                const ours = kind === 'army' ? ctx.army : ctx.fleet;
                const code = type === 'army' || type === 'navy' ? unitKey(key) || (head.includes('title="All ') ? '*' : null) : null;
                const pick = code && (code === '*' ? ours.total : ours.byCode[code]) > 0 ? ` data-abroad-unit="${code}"` : '';
                const inner = rich && last;
                if (inner) text = `<div class="tnt_tooltip_target"${target}>${text || '&nbsp;'}</div>`;
                const cls = [building ? 'tnt_abroad_busy' : '', rich && !inner ? 'tnt_tooltip_target' : ''].filter(Boolean).join(' ');
                const hover = rich ? (inner ? '' : target) : tip ? ` title="${esc(tip)}"` : '';
                rows += `<td${cls ? ` class="${cls}"` : ''}${hover}${pick} style="${TD}${pick ? 'cursor:pointer;' : ''}${vs ? 'padding:0;' : ''}text-align:${type === 'buildings' ? 'center' : 'right'};${text === '?' ? 'color:#9a9078;' : ''}${last ? 'position:relative;' : ''}">${text}${last ? strip : ''}</td>`;
            });
            rows += '</tr>';
        }
        setTimeout(() => read(false), 0);
    }
    return html.replace('<tbody>', () => `<tbody>${rows}`);
}

// ask the game for the Occupied Town window of the towns not read lately, one after the other
async function read(all) {
    const api = tnt.ikariam.do?.military;
    if (reading || !api || tnt.citySwitcher?.busy?.()) return;
    const now = Date.now();
    const arrived = (t) => (tnt.data.storage.troopMoves?.events || []).some(e => e.own && Number(e.to?.id) === t.id && e.arriveAt <= now && e.arriveAt > (t.readAt || 0) && e.arriveAt > (tried.get(t.id) || 0));
    const todo = towns().filter(t => all || due.has(t.id) || arrived(t) || ((!t.readAt || !t.rows.length || now - t.readAt > STALE) && now - (tried.get(t.id) || 0) > STALE));
    if (!todo.length) return;
    reading = true; redraw();
    try { for (const t of todo) { if (tnt.citySwitcher?.busy?.()) break; due.delete(t.id); tried.set(t.id, Date.now()); await api.readAbroad(t.id); } } catch (e) { /* shown as not read */ }
    reading = false; redraw();
    if (towns().some(t => due.has(t.id))) read(false);   // changed while the others were read
}

// the General's list says units left a town, turned back or arrived: read the foreign ones among them again, also at the arrival time
const due = new Set(), timed = new Set();
let lastMoves = null;
function watchMoves() {
    lastMoves = tnt.data.storage.troopMoves?.events || [];
    tnt.core.bus.on('ikariam:troops.seen', (e) => {
        const now = e.payload.events || [];
        for (const id of townsTouched(lastMoves, now)) due.add(id);
        lastMoves = now;
        for (const m of now) {
            const id = Number(m.to?.id), key = `${m.id}|${id}`;
            if (!m.own || m.loading || !(m.soldiers > 0 || m.warShips > 0) || !(m.inSec > 0) || timed.has(key)) continue;
            timed.add(key);
            setTimeout(() => { due.add(id); read(false); }, (m.inSec + 3) * 1000);
        }
        read(false);
    });
}
const redraw = () => { try { tnt.dataCollector.show(); tnt.events?.alignControls?.(); } catch (e) { /* drawn at the next update */ } };

function bind() {
    if (bound || typeof document === 'undefined' || !document.addEventListener) return; bound = true;
    watchMoves();
    document.addEventListener('click', (e) => {
        const again = e.target.closest?.('.tnt_abroad_read');
        if (!again && !e.target.closest?.('.tnt_abroad_head')) return;
        e.preventDefault(); e.stopPropagation();
        if (again) { read(true); return; }
        tnt.settings.set('abroadOpen', !isOpen());
        redraw();
    }, true);
}
