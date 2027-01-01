// worldArmies: army and navy buttons beside the islands of the world view (Ronny, 2027-01-01). Drag a button onto another island to
// get the list of towns there; choosing one sends the units with the game's own "Deploy troops". Only moves between own towns are
// offered: how the game moves units into or out of a foreign town is not recorded.
import { tnt } from '../../core/tnt.js';
import { worldTiles, watchWorld, isWorldView } from '../../ikariam/worldView.js';
import { unitCodeOf } from '../../ikariam/troopView.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';
import { abroadTowns } from '../../shared/abroad.js';
import { forcesByIsland } from '../../shared/armyMap.js';
import { forceBoxes, boxColor, fullSet, FULL_FORCES } from '../../shared/fullForce.js';
import { deployFrom, menu, bind as bindTroopSend } from '../resourceOverview/troopSend.js';

// the same pictures and colours as the Big Full Army / Navy handles of the tables
const PICTURE = { army: '/cdn/all/both/minimized/militaryAdvisor.png) no-repeat center/20px 20px', fleet: '/cdn/all/both/characters/fleet/60x60/ship_ram_faceright.png) no-repeat center/22px 22px' };
// green when one of the towns holds a full army / navy, orange for an incomplete one, red when only units outside the set are there
const colorOf = (kind, stacks) => {
    const set = fullSet(tnt.settings.get(FULL_FORCES[kind].setting), FULL_FORCES[kind].defaults);
    const boxes = stacks.flatMap(s => forceBoxes(s.units, set));
    const best = boxes.find(b => b.full) || boxes.find(b => !b.extra) || boxes[0];
    return best ? boxColor(best) : boxColor({ extra: true });
};
const LABEL = { army: 'Army', fleet: 'Navy' };
let forces = {}, drag = null;

function gather() {
    const st = tnt.data.storage;
    let cities = [];
    try { cities = tnt.ikariam.get.city.list() || []; } catch (e) { /* town list not there yet */ }
    const abroad = abroadTowns({ cities, records: Object.values(st.playerTracker?.players || {}), moves: [], seen: tnt.ikariam.get.military?.abroad?.() || {} });
    return forcesByIsland({ own: st.city || {}, abroad, codeOf: unitCodeOf });
}

const unitName = (kind, code) => (kind === 'army' ? TNT_ARMY_UNITS : TNT_FLEET_UNITS).find(u => u.code === code)?.name || code;
const about = (s) => `${s.name}${s.own ? '' : ' (abroad)'}: ${Object.entries(s.units).map(([c, n]) => `${n} ${unitName(s.kind, c)}`).join(', ')}`;

function button(key, kind, stacks) {
    const total = stacks.reduce((a, s) => a + s.total, 0);
    const b = document.createElement('div');
    b.className = 'tnt_world_btn';
    b.dataset.island = key; b.dataset.kind = kind;
    b.title = `${LABEL[kind]} on ${key}\n${stacks.map(about).join('\n')}`;
    b.style.cssText = `position:relative;box-sizing:border-box;width:26px;height:26px;border:1px solid #542c0f;border-radius:4px;cursor:grab;touch-action:none;box-shadow:inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.3),1px 1px 3px rgba(0,0,0,.5);background:url(${PICTURE[kind]},${colorOf(kind, stacks)};`;
    b.innerHTML = `<span style="position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);font:bold 10px Arial,sans-serif;color:#000;background:#fdf7dd;border:1px solid #542c0f;border-radius:3px;padding:0 2px;white-space:nowrap;pointer-events:none">${total.toLocaleString()}</span>`;
    return b;
}

function draw() {
    if (!isWorldView()) return;
    forces = gather();
    for (const { el, key } of worldTiles()) {
        const stacks = forces[key] || [];
        const sig = stacks.length ? JSON.stringify([key, stacks.map(s => [s.townId, s.kind, s.total])]) : '';
        let box = el.querySelector(':scope > .tnt_world');
        if ((box?.dataset.sig || '') === sig) continue;
        box?.remove();
        if (!sig) continue;
        box = document.createElement('div');
        box.className = 'tnt_world'; box.dataset.sig = sig;
        box.style.cssText = 'position:absolute;left:50%;top:-6px;transform:translateX(-50%);display:flex;gap:4px;z-index:1000;';
        for (const kind of ['army', 'fleet']) {
            const of = stacks.filter(s => s.kind === kind);
            if (of.length) box.appendChild(button(key, kind, of));
        }
        // the game's map drags and opens islands on these events: they stay with the buttons
        ['mousedown', 'mouseup', 'click', 'dblclick', 'touchstart'].forEach(ev => box.addEventListener(ev, (e) => e.stopPropagation()));
        el.appendChild(box);
    }
}

// the list of choices after a drop: every stack of the dragged kind to every town on the island
function offer(x, y, kind, from, to) {
    const st = tnt.data.storage;
    let cities = [];
    try { cities = tnt.ikariam.get.city.list() || []; } catch (e) { /* town list not there yet */ }
    const xy = (s) => { const m = /(\d+)\s*:\s*(\d+)/.exec(String(s || '')); return m ? `${+m[1]}:${+m[2]}` : null; };
    const targets = cities.filter(c => xy(st.city?.[c.id]?.cityIslandCoords || c.coords) === to);
    const stacks = (forces[from] || []).filter(s => s.kind === kind);
    const items = [{ label: `Move ${LABEL[kind].toLowerCase()} from ${from} to ${to}`, off: true, run() {} }, null];
    if (!targets.length) items.push({ label: 'None of your towns are on this island', off: true, run() {} });
    for (const c of targets) {
        const own = c.own;
        items.push({ label: `${c.name}${own ? '' : ' (abroad)'}`, off: !own, sub: own ? stacks.map(s => (s.own
            ? { label: `All ${s.total.toLocaleString()} from ${s.name}`, off: s.townId === c.id, run: () => { deployFrom(c.id, kind, { [s.townId]: s.units }).then(draw); } }
            : { label: `${s.total.toLocaleString()} in ${s.name}: not possible from here yet`, off: true, run() {} })) : undefined, run() {} });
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
        drag = { from: b.dataset.island, kind: b.dataset.kind, button: b, x: e.clientX, y: e.clientY, ghost: null };
    }, true);
    document.addEventListener('pointermove', (e) => {
        if (!drag) return;
        if (!drag.ghost) {
            if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 4) return;
            drag.ghost = drag.button.cloneNode(true);
            drag.ghost.removeAttribute('title');
            Object.assign(drag.ghost.style, { position: 'fixed', margin: '0', zIndex: '100000002', pointerEvents: 'none' });
            document.body.appendChild(drag.ghost);
        }
        drag.ghost.style.left = `${e.clientX - 14}px`;
        drag.ghost.style.top = `${e.clientY - 14}px`;
        const t = under(e);
        light(t && t.key !== drag.from ? t.el : null);
    }, true);
    document.addEventListener('pointerup', (e) => {
        if (!drag) return;
        const { from, kind, ghost } = drag, t = ghost ? under(e) : null;
        end();
        if (t) setTimeout(() => offer(e.clientX, e.clientY, kind, from, t.key), 0);   // after the click that follows, which closes open menus
    }, true);
    document.addEventListener('pointercancel', end, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') end(); });
}

export const worldArmiesModule = {
    id: 'worldArmies',
    name: 'Armies on the world view',
    init(ctx) {
        tnt.debug?.probe?.('world armies: forces by island', () => (isWorldView() ? forces : 'open Show World'));
        let observer = null;
        const start = (tries = 0) => {
            if (!isWorldView()) return;
            if (!worldTiles().length) { if (tries < 20) setTimeout(() => start(tries + 1), 500); return; }
            bindTroopSend();   // menus close on a click elsewhere
            bindDrag();
            observer = watchWorld(draw);
            draw();
            ctx.bus.on('ikariam:data.changed', () => draw());
            ctx.bus.on('ikariam:troops.seen', () => draw());
        };
        start();
        this.destroy = () => { observer?.disconnect(); document.querySelectorAll('.tnt_world').forEach(x => x.remove()); };
    }
};
tnt.core.modules.register(worldArmiesModule);
