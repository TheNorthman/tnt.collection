// worldArmies: army and navy buttons beside the islands of the world view and beside the towns of the island view (Ronny, 2027-01-01). Drag a button onto another island to
// get the list of towns there. The buttons are split like the handles of the tables (full, incomplete, outside the set) and grouped
// under a name label per town (army and navy in one line). Units move with the game's own "Deploy troops", from own towns and from towns abroad.
import { towns } from '../resourceOverview/towns.js';
import { tnt } from '../../core/tnt.js';
import { worldTiles, watchWorld, isWorldView } from '../../ikariam/worldView.js';
import { islandSpots, labelRects, labelTowns, bareName, watchIsland, isIslandView, describeSpots, describeWonder, liftOverWonder, nearestSpot } from '../../ikariam/islandView.js';
import { unitCodeOf } from '../../ikariam/troopView.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';
import { goodOfTownId } from '../../shared/townGood.js';
import { abroadTowns } from '../../shared/abroad.js';
import { forcesByIsland, freeSpot, enemiesByIsland } from '../../shared/armyMap.js';
import { STATE_STYLE, findRecord } from '../../shared/playerTrack.js';
import { forceBoxes, boxColor, fullSet, FULL_FORCES, HANDLE_PICTURE as PICTURE } from '../../shared/fullForce.js';
import { unitPanel } from './unitPanel.js';
import { missionPanel } from './missionPanel.js';
import { deployFrom, menu, handleMenu, bind as bindTroopSend } from '../resourceOverview/troopSend.js';

// the same pictures and colours as the Big Full Army / Navy handles of the tables
const setOf = (kind) => fullSet(tnt.settings.get(FULL_FORCES[kind].setting), FULL_FORCES[kind].defaults);
const option = (key) => tnt.settings.get(key, true) !== false;
const OWN = { c: '#1d7a1d', bg: '#DDF0D0' };
const LABEL = { army: 'Army', fleet: 'Navy' };
let forces = {}, drag = null;

function gather() {
    const st = tnt.data.storage;
    let cities = [];
    try { cities = tnt.ikariam.get.city.list() || []; } catch (e) { /* town list not there yet */ }
    const abroad = abroadTowns({ cities, records: Object.values(st.playerTracker?.players || {}), moves: [], seen: tnt.ikariam.get.military?.abroad?.() || {} });
    return forcesByIsland({ own: towns(), abroad, codeOf: unitCodeOf });
}

const unitName = (kind, code) => (kind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS).find(u => u.code === code)?.name || code;
const about = (s) => `${s.name}${s.own ? '' : ' (abroad)'}: ${Object.entries(s.units).map(([c, n]) => `${n} ${unitName(s.kind, c)}`).join(', ')}`;

// the town of a stack with its luxury good, for the picture in front of its name
const townOf = (s) => ({ name: s.name, producedTradegood: goodOfTownId({ ...tnt.data.storage, city: tnt.ikariam.get.city.own() }, { id: s.townId }) });

// one button per handle of the tables: every full army / navy, the incomplete one and the units outside the set, town by town
const boxesOf = (kind, stack) => forceBoxes(stack.units, setOf(kind));
const unitTotal = (units) => Object.values(units).reduce((a, n) => a + n, 0);

function button(key, kind, stack, stackAt, box, index) {
    const b = document.createElement('div');
    b.className = 'tnt_world_btn';
    b.dataset.island = key; b.dataset.kind = kind; b.dataset.stack = String(stackAt); b.dataset.box = String(index);
    const place = `${stack.name}${stack.own ? '' : ' (abroad)'}`;
    b.dataset.tip = `${place} ${JSON.stringify([box.full, box.extra, box.units, box.missing])}`;   // what the button shows: a change redraws it
    b.setAttribute('aria-label', `${place}: ${Object.entries(box.units).map(([c, n]) => `${n} ${unitName(kind, c)}`).join(', ')}`);
    b.style.cssText = `position:relative;box-sizing:border-box;width:26px;height:26px;border:1px solid #542c0f;border-radius:4px;cursor:grab;touch-action:none;box-shadow:inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.3),1px 1px 3px rgba(0,0,0,.5);background:url(${PICTURE[kind]},${boxColor(box)};`;
    b.innerHTML = `<span style="position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);font:bold 10px Arial,sans-serif;color:#000;background:#fdf7dd;border:1px solid #542c0f;border-radius:3px;padding:0 2px;white-space:nowrap;pointer-events:none">${unitTotal(box.units).toLocaleString()}</span>`;
    // TNT's own tooltip, built when hovered; none while a button is being dragged
    tnt.tooltip.bindToElement($(b), () => (drag ? '' : tnt.tooltip.badgeTip(kind, box, townOf(stack), !stack.own)), true);
    // right click: the same menu as on the tables' handles
    b.addEventListener('contextmenu', (e) => {
        e.preventDefault(); e.stopPropagation();
        tnt.tooltip.hide();   // it would cover the menu
        handleMenu(e.clientX, e.clientY, { kind, index, townId: stack.townId, abroad: !stack.own });
    });
    return b;
}

// a box that is redrawn under the pointer never gets its mouse-out: close the tooltip with it
function removeBox(box) { if (!box) return; if (box.matches(':hover')) tnt.tooltip.hide(); box.remove(); }

// the chip colours of the town's player: "me" for own towns, else the state set for the owner in the Intelligence Center
function chipStyle(s) {
    if (s.own) return OWN;
    const seen = tnt.ikariam.get.military?.abroad?.()?.[s.townId] || {};
    const records = Object.values(tnt.data.storage.playerTracker?.players || {});
    const rec = records.find(r => seen.ownerId && Number(r.ownerId) === Number(seen.ownerId)) || records.find(r => seen.owner && r.name === seen.owner);
    return STATE_STYLE[rec?.state] || STATE_STYLE['?'];
}

// one group per town: its name centred above its army buttons and navy buttons in one line. The name has the colours of the player chips
function card(key, townStacks, enemy) {
    const { name } = townStacks[0].s, st = enemy ? STATE_STYLE.enemy : chipStyle(townStacks[0].s);
    const c = document.createElement('div');
    c.className = 'tnt_world_town';
    c.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:2px;padding-bottom:11px;';
    const label = document.createElement('div');
    label.textContent = enemy ? nameAndTowns([[enemy, name]]) : name;
    label.style.cssText = `padding:0 6px;border:1px solid ${st.c};border-radius:8px;background:${st.bg};color:${st.c};font:bold 11px/13px Arial,sans-serif;white-space:pre;text-align:center;box-shadow:1px 1px 3px rgba(0,0,0,.4);`;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:2px;';
    for (const kind of ['army', 'fleet']) row.append(...townStacks.filter(x => x.s.kind === kind).flatMap(({ s, at }) => boxesOf(kind, s).map((b, i) => button(key, kind, s, at, b, i))));
    c.append(label, row);
    return c;
}

// the text of an enemy chip: each player's name with that player's town names under it
const nameAndTowns = (rows) => rows.map(([player, towns]) => `${player}\n${towns}`).join('\n');

// one chip per island for the enemy towns there, in the enemy colours of the player chips: player and town names, levels in the
// tooltip. Towns already named above our units (`named`) are left out.
function enemyChip(players, named) {
    const rows = players.map(p => [p.name, p.towns.map(t => t.name).filter(n => !named.has(n)).join(', ')]).filter(r => r[1]);
    if (!rows.length) return null;
    const st = STATE_STYLE.enemy, c = document.createElement('div');
    c.className = 'tnt_world_enemy';
    c.textContent = nameAndTowns(rows);
    c.dataset.tip = JSON.stringify(players.map(p => [p.name, p.towns.map(t => [t.name, t.level])]));
    tnt.tooltip.bindToElement($(c), () => (drag ? '' : tnt.tooltip.enemyTownsTip(players)), true);
    c.style.cssText = `max-width:160px;width:max-content;padding:0 6px;border:1px solid ${st.c};border-radius:8px;background:${st.bg};color:${st.c};font:bold 11px/13px Arial,sans-serif;text-align:center;white-space:pre-line;box-shadow:1px 1px 3px rgba(0,0,0,.4);`;
    return c;
}

// The game layers its island tiles over each other, which hides our marks behind the next island: tiles with marks are lifted above the
// others, the lower on screen on top (marks reach upwards). The tile's own layer is put back when its marks go.
function lift(tiles) {
    const boxed = tiles.filter(el => el.querySelector(':scope > .tnt_world'));
    for (const el of tiles) {
        if (!boxed.includes(el) && el.dataset.tntZ !== undefined) { el.style.zIndex = el.dataset.tntZ; delete el.dataset.tntZ; }
    }
    const z = (el) => Number(el.dataset.tntZ ?? el.style.zIndex ?? 0) || Number(getComputedStyle(el).zIndex) || 0;
    const base = Math.max(0, ...tiles.map(el => (el.dataset.tntZ !== undefined ? Number(el.dataset.tntZ) || 0 : z(el)))) + 1;
    boxed.map(el => ({ el, top: el.getBoundingClientRect().top })).sort((a, b) => a.top - b.top).forEach(({ el }, i) => {
        if (el.dataset.tntZ === undefined) el.dataset.tntZ = el.style.zIndex;
        if (el.style.zIndex !== String(base + i)) el.style.zIndex = String(base + i);   // only when different: a style change redraws
    });
}

// The island's town labels: "player - town" for other players' towns (bold red for those marked enemy in the Intelligence Center), and,
// if chosen, TNT's chip as on the world view: own towns green, others in their player's colours, a green dot where we can open the town
function nameTowns() {
    const players = tnt.data.storage.playerTracker?.players || {}, own = tnt.ikariam.get.city.own();
    const names = option('islandOwnerNames'), chips = tnt.settings.get('islandChipLabels', false) === true;
    let open = new Set();
    try { open = new Set((tnt.ikariam.get.city.list() || []).map(c => Number(c.id))); } catch (e) { /* town list not there yet */ }
    labelTowns((c) => {
        const mine = !!own[c.id];
        const rec = !mine && c.ownerName ? findRecord(players, { id: c.ownerId, name: c.ownerName }) : null;
        const owner = names && !mine && c.ownerName ? c.ownerName : null;
        const color = owner && rec?.state === 'enemy' ? STATE_STYLE.enemy.c : null;
        if (!chips) return owner ? { owner, color } : null;
        const st = mine ? OWN : STATE_STYLE[rec?.state] || STATE_STYLE['?'];
        return { owner, color, chip: { c: st.c, bg: st.bg, dot: mine || open.has(Number(c.id)) || Number(c.viewAble) > 0 } };   // viewAble: a town we may look into, as with a spy there (assumed)
    });
}

// island view: the same buttons beside each town where units of ours stand; the game shows the names itself
function drawIsland() {
    if (!isIslandView()) return;
    forces = option('islandArmyButtons') ? gather() : {};
    const stacks = Object.entries(forces).flatMap(([key, list]) => list.map((s, at) => ({ key, s, at })));
    nameTowns();
    const labels = labelRects();
    for (const { el, id, name } of islandSpots()) {
        const buttons = stacks.filter(x => x.s.townId === id).sort((a, b) => (a.s.kind === 'army' ? 0 : 1) - (b.s.kind === 'army' ? 0 : 1))
            .flatMap(({ key, s, at }) => boxesOf(s.kind, s).map((b, i) => button(key, s.kind, s, at, b, i)));
        const sig = buttons.map(b => `${b.dataset.stack}.${b.dataset.box}.${b.dataset.tip}.${b.style.background}`).join('|');
        let box = el.querySelector(':scope > .tnt_world');
        if ((box?.dataset.sig || '') !== sig) {
            removeBox(box); box = null;
            if (!sig) continue;
            box = document.createElement('div');
            box.className = 'tnt_world'; box.dataset.sig = sig;
            box.style.cssText = 'position:absolute;left:0;top:0;display:flex;gap:2px;width:max-content;padding-bottom:11px;z-index:1000;';
            box.append(...buttons);
            ['mousedown', 'mouseup', 'click', 'dblclick', 'touchstart'].forEach(ev => box.addEventListener(ev, (e) => e.stopPropagation()));
            el.appendChild(box);
        }
        // never move the buttons away from under the pointer; their place still counts for the towns after this one
        if (box?.matches(':hover')) { labels.push({ text: '', ...box.getBoundingClientRect().toJSON() }); continue; }
        if (box) { place(box, el, name, labels); liftOverWonder(box); }
    }
}

// put the buttons where they hide no name: under the town's own name, else above, right or left of the town
function place(box, el, name, labels) {
    const spot = el.getBoundingClientRect(), size = box.getBoundingClientRect(), w = size.width, h = size.height;
    const mid = spot.left + spot.width / 2;
    const own = labels.filter(l => l.text === name || bareName(l.text) === name || bareName(l.text).endsWith(` - ${name}`)).sort((a, b) => Math.hypot((a.left + a.right) / 2 - mid, a.top - spot.bottom) - Math.hypot((b.left + b.right) / 2 - mid, b.top - spot.bottom))[0]
        || { left: spot.left, right: spot.right, top: spot.bottom - 10, bottom: spot.bottom };
    const cx = (own.left + own.right) / 2;
    const at = freeSpot({ w, h }, [
        { x: cx - w / 2, y: own.bottom + 1 },
        { x: mid - w / 2, y: spot.top - h },
        { x: own.right + 2, y: (own.top + own.bottom) / 2 - 13 },
        { x: own.left - w - 2, y: (own.top + own.bottom) / 2 - 13 },
        { x: cx - w / 2, y: own.bottom + 30 },
        { x: mid - w / 2, y: spot.top - h - 30 }
    ], labels);
    // the island is drawn scaled: back from screen pixels to the town spot's own
    const k = el.offsetWidth ? spot.width / el.offsetWidth : 1;
    box.style.left = `${(at.x - spot.left) / k}px`;
    box.style.top = `${(at.y - spot.top) / k}px`;
    labels.push({ text: '', left: at.x, top: at.y, right: at.x + w, bottom: at.y + h });
}

// the table of units to send from the dragged stack's town to `to`, opening at the pointer
function askUnits(x, y, kind, stack, box, to, done) {
    unitPanel(x, y, { title: `${stack.name} → ${to.name}`, kind, units: box.units, max: stack.units,
        send: (units) => { deployFrom(to.id, kind, { [stack.townId]: units }).then(done); } });
}

// after a drop on the island view: the units to send to that town
function offerTown(x, y, kind, from, townId, at, index, name) {
    const stack = forces[from]?.[at], box = stack && boxesOf(kind, stack)[index];
    if (!box || stack.townId === townId) return;
    let cities = [];
    try { cities = tnt.ikariam.get.city.list() || []; } catch (e) { /* town list not there yet */ }
    const to = cities.find(c => Number(c.id) === townId);
    // another player's town: the game's missions (Pillage, Occupy, Defend). From a town abroad too: the game's form decides if that is allowed
    if (!to && !tnt.ikariam.get.city.own(townId)) {
        missionPanel(x, y, { kind, stack, box, to: { id: townId, name }, done: drawIsland });
        return;
    }
    // units can go to our own towns, and from our own towns also to a town we hold
    const own = !!tnt.ikariam.get.city.own(townId);
    const why = !to ? 'This town is not in your town list' : !own && !stack.own ? 'Bring them home first' : null;
    if (why) menu(x, y, [{ label: why, off: true, run() {} }, { label: 'Cancel', run() {} }]);
    else askUnits(x, y, kind, stack, box, { id: townId, name: to.name }, drawIsland);
}

function draw() {
    if (!isWorldView()) return;
    forces = option('worldArmyButtons') ? gather() : {};
    const enemies = option('worldEnemyChips') ? enemiesByIsland(Object.values(tnt.data.storage.playerTracker?.players || {})) : {};
    for (const { el, key } of worldTiles()) {
        const towns = new Map();
        (forces[key] || []).forEach((s, at) => { if (!towns.has(s.townId)) towns.set(s.townId, []); towns.get(s.townId).push({ s, at }); });
        const here = enemies[key] || [], hostile = new Map(here.flatMap(p => p.towns.map(t => [t.name, p.name])));
        const cards = [...towns.values()].map(t => card(key, t, !t[0].s.own && hostile.get(t[0].s.name)));
        const chips = [enemyChip(here, new Set([...towns.values()].map(t => t[0].s.name)))].filter(Boolean);
        const sig = chips.map(c => c.textContent + c.dataset.tip).join('/') + cards.map(c => c.firstChild.style.color + c.textContent + [...c.querySelectorAll('.tnt_world_btn')].map(b => `${b.dataset.stack}.${b.dataset.box}.${b.dataset.tip}.${b.style.background}`).join('|')).join('/');
        let box = el.querySelector(':scope > .tnt_world');
        if ((box?.dataset.sig || '') === sig) continue;
        removeBox(box);
        if (!sig) continue;
        box = document.createElement('div');
        box.className = 'tnt_world'; box.dataset.sig = sig;
        // above the island, the towns side by side
        box.style.cssText = 'position:absolute;left:50%;bottom:calc(100% - 20px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;width:max-content;z-index:1000;';
        // enemy names on top, the towns with our units in one line under them
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:flex-end;gap:8px;';
        row.append(...cards);
        box.append(...chips, ...(cards.length ? [row] : []));
        // the game's map drags and opens islands on these events: they stay with the buttons
        ['mousedown', 'mouseup', 'click', 'dblclick', 'touchstart'].forEach(ev => box.addEventListener(ev, (e) => e.stopPropagation()));
        el.appendChild(box);
    }
    lift(worldTiles().map(t => t.el));
}

// the list of choices after a drop: the towns on the island the dragged units can go to
function offer(x, y, kind, from, to, at, index) {
    const st = tnt.data.storage;
    let cities = [];
    try { cities = tnt.ikariam.get.city.list() || []; } catch (e) { /* town list not there yet */ }
    const xy = (s) => { const m = /(\d+)\s*:\s*(\d+)/.exec(String(s || '')); return m ? `${+m[1]}:${+m[2]}` : null; };
    const targets = cities.filter(c => xy(st.city?.[c.id]?.cityIslandCoords || c.coords) === to);
    const stack = forces[from]?.[at], box = stack && boxesOf(kind, stack)[index];
    if (!box) return;
    const n = unitTotal(box.units).toLocaleString();
    const items = [{ label: `Move ${n} from ${stack.name} to ${to}`, off: true, run() {} }, null];
    if (!targets.length) items.push({ label: 'None of your towns are on this island', off: true, run() {} });
    for (const c of targets) {
        const label = `${c.name}${c.own ? '' : ' (abroad)'}`;
        // from a town abroad the units can only go to one of our own towns
        const toForeign = !stack.own && !c.own;
        items.push({ label: toForeign ? `${label}: bring them home first` : label, off: toForeign || stack.townId === c.id, run: (e) => askUnits(e.clientX, e.clientY, kind, stack, box, c, draw) });
    }
    menu(x, y, items);
}

const under = (e) => {
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const tile = hit?.closest?.('#worldmap div.islandTile');
    return tile ? worldTiles().find(t => t.el === tile) || null : null;
};
let lit = null;
const light = (el) => { if (lit === el) return; if (lit) lit.style.filter = ''; lit = el; if (el) el.style.filter = 'brightness(1.35)'; };
function end() { if (!drag) return; drag.ghost?.remove(); drag = null; light(null); }

function bindDrag() {
    document.addEventListener('pointerdown', (e) => {
        const b = e.button === 0 && e.target.closest?.('.tnt_world_btn');
        if (!b) return;
        e.preventDefault(); e.stopPropagation();
        end();
        drag = { stack: Number(b.dataset.stack), box: Number(b.dataset.box), from: b.dataset.island, kind: b.dataset.kind, button: b, x: e.clientX, y: e.clientY, ghost: null };
    }, true);
    document.addEventListener('pointermove', (e) => {
        if (!drag) return;
        if (!drag.ghost) {
            if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 4) return;
            drag.ghost = drag.button.cloneNode(true);
            tnt.tooltip.hide();
            Object.assign(drag.ghost.style, { position: 'fixed', margin: '0', zIndex: '100000002', pointerEvents: 'none' });
            document.body.appendChild(drag.ghost);
        }
        drag.ghost.style.left = `${e.clientX - 14}px`;
        drag.ghost.style.top = `${e.clientY - 14}px`;
        if (isIslandView()) { const s = nearestSpot(e.clientX, e.clientY); light(s ? s.el : null); return; }
        const t = under(e);
        light(t && t.key !== drag.from ? t.el : null);
    }, true);
    document.addEventListener('pointerup', (e) => {
        if (!drag) return;
        const { from, kind, ghost, stack, box } = drag, island = isIslandView(), t = ghost && !island ? under(e) : null;
        const spot = ghost && island ? nearestSpot(e.clientX, e.clientY) : null;
        end();
        if (spot) setTimeout(() => offerTown(e.clientX, e.clientY, kind, from, spot.id, stack, box, spot.name), 0);
        if (t) setTimeout(() => offer(e.clientX, e.clientY, kind, from, t.key, stack, box), 0);   // after the click that follows, which closes open menus
    }, true);
    document.addEventListener('pointercancel', end, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') end(); });
}

export const worldArmiesModule = {
    id: 'worldArmies',
    name: 'Armies on the world view',
    init(ctx) {
        tnt.debug?.probe?.('world armies: forces by island', () => (isWorldView() ? forces : 'open Show World'));
        tnt.debug?.probe?.('island view: town spots', () => (isIslandView() ? describeSpots() : 'open Show Island'));
        tnt.debug?.probe?.('island view: wonder', () => (isIslandView() ? describeWonder() : 'open Show Island'));
        let observer = null;
        const start = (tries = 0) => {
            const island = isIslandView();
            if (!island && !isWorldView()) return;
            if (!(island ? islandSpots() : worldTiles()).length) { if (tries < 20) setTimeout(() => start(tries + 1), 500); return; }
            const redraw = island ? drawIsland : draw;
            bindTroopSend();   // menus close on a click elsewhere
            bindDrag();
            observer = island ? watchIsland(redraw) : watchWorld(redraw);
            redraw();
            ctx.bus.on('ikariam:data.changed', () => redraw());
            ctx.bus.on('ikariam:troops.seen', () => redraw());
            ctx.bus.on('playerTracker:changed', () => redraw());
        };
        start();
        this.destroy = () => { observer?.disconnect(); const tiles = worldTiles().map(t => t.el); document.querySelectorAll('.tnt_world').forEach(x => x.remove()); lift(tiles); };
    }
};
tnt.core.modules.register(worldArmiesModule);
