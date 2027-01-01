// missionPanel.js: army or navy buttons dropped on another player's town (island view): the unit table with a choice of mission.
// Army: Pillage is chosen from the start; navy: nothing until picked. The game's form is read first (units at home, free trade ships) and the
// green button only works after that. Nothing is sent without a click on it.
import { tnt } from '../../core/tnt.js';
import { MISSIONS, missionPicture, shipsNeeded } from '../../ikariam/mission.js';
import { unitPanel } from './unitPanel.js';
import { bookLeft } from '../resourceOverview/troopSend.js';

function say(msg) {
    let t = document.getElementById('tntShipToast');
    if (!t) { t = document.createElement('div'); t.id = 'tntShipToast'; t.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2b2418;color:#f3e6bd;padding:8px 14px;border-radius:6px;z-index:100001;font:13px Arial,sans-serif;max-width:80vw'; document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(say._t); say._t = setTimeout(() => { t.style.display = 'none'; }, 8000);
}

export function missionPanel(x, y, { kind, stack, box, to, done }) {
    let info = null, mission = kind === 'army' ? 'plunder' : '', asked = 0, typed = false, picked = false, table = null, busy = false;
    const closed = new Set();   // missions the game gave no form for
    const label = () => MISSIONS[kind].find(m => m.key === mission)?.label || '';
    const extra = document.createElement('div');
    extra.style.cssText = 'display:flex;flex-direction:column;gap:3px;margin:0 0 4px';
    extra.innerHTML = '<div data-missions style="display:flex;gap:6px;align-items:center"><b data-name style="order:1;margin-left:4px"></b></div>'
        + '<div style="display:flex;gap:8px;align-items:center;white-space:nowrap"><label data-shipsrow style="display:none">Extra trade ships <input type="text" inputmode="numeric" data-ships style="width:46px;text-align:center"> <span data-free></span></label></div>'
        + '<div data-status style="max-width:360px;color:#7a1f10"></div>';
    const row = extra.querySelector('[data-missions]'), ships = extra.querySelector('[data-ships]'), status = extra.querySelector('[data-status]');
    // one picture per mission, the game's own: the chosen one framed, a refused one in the game's greyed state
    const name = extra.querySelector('[data-name]');
    let over = '';
    const buttons = MISSIONS[kind].map(m => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.mission = m.key;
        b.setAttribute('aria-label', m.label);
        b.addEventListener('click', () => { mission = m.key; picked = true; typed = false; load(); });
        b.addEventListener('mouseenter', () => { over = m.key; paint(); });
        b.addEventListener('mouseleave', () => { over = ''; paint(); });
        row.appendChild(b);
        return b;
    });
    const paint = () => {
        name.textContent = closed.has(mission) ? '' : label();
        buttons.forEach(b => {
            const key = b.dataset.mission, off = closed.has(key), on = !off && key === mission;
            b.disabled = off; b.setAttribute('aria-pressed', String(on));
            b.title = off ? `${b.getAttribute('aria-label')}: not possible here` : b.getAttribute('aria-label');
            b.style.cssText = `width:50px;height:34px;padding:0;border:0;cursor:${off ? 'default' : 'pointer'};background:url(${missionPicture(key)}) 0 ${off ? -68 : on || key === over ? -34 : 0}px no-repeat;outline:${on ? '3px solid #542c0f' : 'none'};`;
        });
    };
    // grey out the other missions the game gives no window for, before they are tried
    async function check() {
        for (const m of MISSIONS[kind]) {
            if (m.key === mission || closed.has(m.key) || !row.isConnected) continue;
            const r = await tnt.ikariam.do.mission.read({ srcId: stack.townId, dstId: to.id, view: m.key });
            if (r.unavailable && m.key !== mission) { closed.add(m.key); paint(); }
        }
    }

    // what the ships line and the status say for the numbers chosen
    const show = (units) => {
        if (!info) return;
        const needed = shipsNeeded(units, info), room = Math.max(0, info.freeShips - needed);
        extra.querySelector('[data-shipsrow]').style.display = info.hasShips ? '' : 'none';
        // pillaging without ships brings nothing home: all the free ones unless a number was typed
        if (!typed) ships.value = String(mission === 'plunder' ? room : 0);
        else if (Number(ships.value) > room) ships.value = String(room);
        extra.querySelector('[data-free]').textContent = `of ${room} free${needed ? ` (${needed} more carry the units)` : ''}`;
        status.textContent = needed > info.freeShips ? `The units need ${needed} trade ships, ${info.freeShips} are free.`
            : mission === 'plunder' && info.hasShips && !Number(ships.value) && !needed ? 'No trade ships: nothing is taken home.'
            : !stack.own && Object.entries(stack.units).every(([c, n]) => (units[c] || 0) >= n) ? `These are all your ${kind === 'army' ? 'units' : 'ships'} in ${stack.name}. Moving them may end an occupation or blockade.` : '';
    };

    async function load() {
        const mine = ++asked;
        info = null;
        paint();
        extra.querySelector('[data-shipsrow]').style.display = 'none';
        status.textContent = mission ? 'Reading the game’s form…' : '';
        table.refresh();
        if (!mission) return;
        const r = await tnt.ikariam.do.mission.read({ srcId: stack.townId, dstId: to.id, view: mission });
        if (mine !== asked) return;
        if (!r.ok) {
            const why = `${label()}: not possible. ${r.text}`;
            if (r.unavailable) {
                closed.add(mission);
                // no pillage here: occupying is the second choice
                if (!picked && mission === 'plunder') { mission = 'occupy'; await load(); return; }
                paint();
            }
            status.textContent = why;
            return;
        }
        info = r.info;
        status.textContent = '';
        table.limit(Object.fromEntries(Object.entries(info.units).map(([c, u]) => [c, u.max])));
    }

    async function go(units) {
        if (busy) return;
        busy = true;
        const what = label(), r = await tnt.ikariam.do.mission.send({ srcId: stack.townId, dstId: to.id, view: mission, units, ships: Number(ships.value) || 0 });
        if (!r.ok) { say(`TNT: ${what} not sent. ${r.text}`); return; }
        const city = tnt.data.storage.city?.[stack.townId];
        if (city) bookLeft(city, kind, r.units);
        try { tnt.core.storage.save(); tnt.dataCollector.show(); } catch (e) { /* redrawn at the next update */ }
        if (!stack.own) { try { await tnt.ikariam.do.military.readAbroad(Number(stack.townId)); tnt.dataCollector.show(); } catch (e) { /* read at the next visit */ } }
        say(`${what}: ${r.total} unit${r.total > 1 ? 's' : ''} from ${stack.name} to ${to.name}${r.ships ? `, ${r.ships} trade ships` : ''}.`);
        done?.();
    }

    table = unitPanel(x, y, { title: `${stack.name} → ${to.name}`, kind, units: box.units, max: stack.units, send: go, underPointer: false, enter: false,
        ready: (units) => !!info && shipsNeeded(units, info) <= info.freeShips && Object.keys(units).every(c => info.units[c]),
        changed: show });
    table.panel.insertBefore(extra, table.panel.querySelector('table'));
    ships.addEventListener('input', () => { typed = true; ships.value = ships.value.replace(/\D/g, ''); table.refresh(); });
    load().then(check);
}
