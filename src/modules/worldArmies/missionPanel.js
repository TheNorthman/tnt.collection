// missionPanel.js: army or navy buttons dropped on another player's town (island view): one picture button per mission over the unit table.
// A click on a mission picture sends it; the first one (Pillage, navy: Occupy port) lies under the pointer. A button works once the game's
// form for it was read (units at home, free trade ships). Nothing is sent without a click.
import { tnt } from '../../core/tnt.js';
import { MISSIONS, missionPicture, shipsNeeded } from '../../ikariam/mission.js';
import { unitPanel } from './unitPanel.js';
import { TNT_ICONS } from '../../shared/icons.js';
import { bookLeft } from '../resourceOverview/troopSend.js';

function say(msg) {
    let t = document.getElementById('tntShipToast');
    if (!t) { t = document.createElement('div'); t.id = 'tntShipToast'; t.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2b2418;color:#f3e6bd;padding:8px 14px;border-radius:6px;z-index:100001;font:13px Arial,sans-serif;max-width:80vw'; document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(say._t); say._t = setTimeout(() => { t.style.display = 'none'; }, 8000);
}

export function missionPanel(x, y, { kind, stack, box, to, done }) {
    const missions = MISSIONS[kind], info = {}, closed = new Set();   // per mission: the game's form, or refused
    let over = '', typed = false, busy = false, limited = false, failed = '', units = {};

    const head = document.createElement('div');
    head.innerHTML = '<div data-missions style="display:flex;gap:6px;align-items:flex-start;margin-bottom:4px"></div><div data-status style="max-width:360px;color:#7a1f10"></div>';
    const row = head.querySelector('[data-missions]'), status = head.querySelector('[data-status]');
    // the trade ships: one more column of the unit table, under the game's transporter picture
    const shipHead = document.createElement('img'), ships = document.createElement('input');
    shipHead.src = TNT_ICONS.ship.src; shipHead.alt = '';
    shipHead.style.cssText = 'display:block;margin:0 auto;height:28px';
    ships.type = 'text'; ships.inputMode = 'numeric'; ships.dataset.ships = '';
    ships.style.cssText = 'width:46px;text-align:center;font:bold 12px Arial,sans-serif;border:1px solid #b8a26a;background:#fff';

    // one picture per mission, the game's own, with its name under it like in the town's Actions box; greyed when refused
    const buttons = missions.map(m => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.mission = m.key;
        b.innerHTML = '<span style="display:block;width:50px;height:34px;margin:0 auto"></span><span style="display:block;margin-top:2px;font:11px Arial,sans-serif;color:#000;white-space:nowrap"></span>';
        b.lastChild.textContent = m.label;
        b.addEventListener('click', () => go(m.key));
        b.addEventListener('mouseenter', () => { over = m.key; table.refresh(); });
        b.addEventListener('mouseleave', () => { over = ''; table.refresh(); });
        row.appendChild(b);
        return b;
    });

    // the form the figures are shown for: the button under the mouse, else the first mission that is possible
    const shown = () => (info[over] ? over : missions.find(m => info[m.key])?.key || '');
    const room = (key) => Math.max(0, info[key].freeShips - shipsNeeded(units, info[key]));
    // pillaging without ships brings nothing home: all the free ones unless a number was typed
    const extraShips = (key) => (typed ? Math.min(Number(ships.value) || 0, room(key)) : key === 'plunder' ? room(key) : 0);
    const possible = (key) => !!info[key] && Object.keys(units).length > 0 && shipsNeeded(units, info[key]) <= info[key].freeShips && Object.keys(units).every(c => info[key].units[c]);

    const show = (next) => {
        units = next;
        buttons.forEach(b => {
            const key = b.dataset.mission, off = closed.has(key), ok = possible(key);
            b.disabled = !ok; b.title = off ? `${b.textContent} not possible here` : '';
            b.style.cssText = `min-width:58px;padding:0;border:0;background:none;cursor:${ok ? 'pointer' : 'default'};opacity:${!off && !ok ? '.5' : '1'};`;
            b.firstChild.style.background = `url(${missionPicture(key)}) 0 ${off ? -68 : ok && key === over ? -34 : 0}px no-repeat`;
        });
        const key = shown(), form = info[key];
        shipHead.parentElement && (shipHead.parentElement.style.display = ships.parentElement.style.display = form?.hasShips ? '' : 'none');
        if (!form) { status.textContent = failed || (closed.size === missions.length ? 'Nothing is possible against this town from here.' : 'Reading the game’s forms…'); return; }
        const needed = shipsNeeded(units, form);
        if (!typed) ships.value = String(extraShips(key));
        else if (Number(ships.value) > room(key)) ships.value = String(room(key));
        ships.title = shipHead.title = `Extra trade ships: ${room(key)} free${needed ? `, ${needed} more carry the units` : ''}`;
        status.textContent = needed > form.freeShips ? `The units need ${needed} trade ships, ${form.freeShips} are free.`
            : key === 'plunder' && form.hasShips && !Number(ships.value) && !needed ? 'No trade ships: nothing is taken home.'
            : !stack.own && Object.entries(stack.units).every(([c, n]) => (units[c] || 0) >= n) ? `These are all your ${kind === 'army' ? 'units' : 'ships'} in ${stack.name}. Moving them may end an occupation or blockade.` : '';
    };

    // every mission's form is read when the dialog opens, the one under the pointer first
    async function load() {
        for (const m of missions) {
            if (!head.isConnected) return;
            const r = await tnt.ikariam.do.mission.read({ srcId: stack.townId, dstId: to.id, view: m.key });
            if (r.ok) {
                info[m.key] = r.info;
                if (!limited) { limited = true; table.limit(Object.fromEntries(Object.entries(r.info.units).map(([c, u]) => [c, u.max]))); }
            } else if (r.unavailable) closed.add(m.key);
            else failed = `${m.label}: ${r.text}`;
            table.refresh();
        }
    }

    async function go(mission) {
        if (busy || !possible(mission)) return;
        busy = true;
        const send = { ...units }, extra = extraShips(mission), what = missions.find(m => m.key === mission).label.replace('!', '');
        table.panel.remove();
        const r = await tnt.ikariam.do.mission.send({ srcId: stack.townId, dstId: to.id, view: mission, units: send, ships: extra });
        if (!r.ok) { say(`TNT: ${what} not sent. ${r.text}`); return; }
        const city = tnt.data.storage.city?.[stack.townId];
        if (city) bookLeft(city, kind, r.units);
        try { tnt.core.storage.save(); tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ }
        if (!stack.own) { try { await tnt.ikariam.do.military.readAbroad(Number(stack.townId)); tnt.dataCollector.show(); } catch (e) { /* read at the next visit */ } }
        say(`${what}: ${r.total} unit${r.total > 1 ? 's' : ''} from ${stack.name} to ${to.name}${r.ships ? `, ${r.ships} trade ships` : ''}.`);
        done?.();
    }

    const table = unitPanel(x, y, { title: `${stack.name} → ${to.name}`, kind, units: box.units, max: stack.units, changed: (u) => show(u),
        head, anchor: buttons[0], column: { head: shipHead, body: ships } });
    ships.addEventListener('input', () => { typed = true; ships.value = ships.value.replace(/\D/g, ''); table.refresh(); });
    load();
}
