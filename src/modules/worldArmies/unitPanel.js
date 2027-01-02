// unitPanel.js: the table shown after army or navy buttons are dropped on a town: the units with their game pictures and the number of each
// to send. The mouse wheel over a number steps it (Shift: by 10). The green button sits under the pointer, so drop and click sends as is.
// The mission dialog has no green button (send: null): its own buttons in `head` send, and `anchor`, one of them, goes under the pointer.
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';

const DEFS = { army: TNT_ARMY_UNITS, fleet: TNT_FLEET_UNITS };
const clamp = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));

// units: { code: n } as dragged; max: { code: n } standing in the source town. send(units) gets the numbers above 0.
export function unitPanel(x, y, { title, kind, units, max = units, send = null, changed = () => {}, head = null, anchor = null, column = null }) {
    document.querySelectorAll('.tnt_troopmenu').forEach(m => m.remove());
    const panel = document.createElement('div');
    panel.className = 'tnt_troopmenu tnt_unitpanel';
    panel.style.cssText = 'position:fixed;left:0;top:0;z-index:100000003;background:#fdf7dd;border:1px solid #542c0f;box-shadow:2px 2px 6px rgba(0,0,0,.4);font:12px Arial,sans-serif;padding:4px 6px 6px;width:max-content';
    const codes = Object.keys(units);
    const cell = 'padding:2px;border:1px solid #d9c79a;text-align:center;';
    panel.innerHTML = '<div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:3px;font-weight:bold;white-space:nowrap"><span data-title></span><span data-close title="Cancel" style="cursor:pointer">✕</span></div>'
        + '<table style="border-collapse:collapse"><tr>' + (send ? '<td></td>' : '') + codes.map(() => `<th style="${cell}background:#DBBE8C"></th>`).join('') + '</tr>'
        + '<tr>' + (send ? '<td style="padding:2px 6px 2px 0"><button type="button" data-send title="Send" style="width:28px;height:24px;padding:0;cursor:pointer;border:1px solid #1d5c10;border-radius:4px;background:#3faa28;color:#fff;font:bold 15px Arial,sans-serif">✓</button></td>' : '')
        + codes.map(() => `<td style="${cell}"><input type="text" inputmode="numeric" style="width:46px;text-align:center;font:bold 12px Arial,sans-serif;border:1px solid #b8a26a;background:#fff"></td>`).join('') + '</tr></table>';
    panel.querySelector('[data-title]').textContent = title;
    const button = panel.querySelector('[data-send]');
    const inputs = [...panel.querySelectorAll('input')];
    const chosen = () => Object.fromEntries(codes.map((c, i) => [c, clamp(inputs[i].value, max[c] ?? units[c])]).filter(([, n]) => n > 0));
    const refresh = () => { const out = chosen(); if (button) { const none = !Object.keys(out).length; button.disabled = none; button.style.opacity = none ? '.4' : ''; } changed(out); };
    codes.forEach((code, i) => {
        const def = DEFS[kind].find(u => u.code === code), head = panel.querySelectorAll('th')[i], input = inputs[i], top = () => max[code] ?? units[code];
        head.title = def?.name || code;
        if (def?.sprite) {
            const pic = document.createElement('span');
            pic.style.cssText = `display:block;margin:0 auto;width:${def.sprite.w}px;height:${def.sprite.h}px;background:url(${def.sprite.url}) ${def.sprite.x}px ${def.sprite.y}px no-repeat;`;
            head.appendChild(pic);
        } else head.textContent = def?.name || code;
        input.value = String(units[code]);
        input.title = `${def?.name || code}: ${top().toLocaleString()} in the town. Mouse wheel changes it, Shift by 10`;
        input.addEventListener('wheel', (e) => {
            e.preventDefault(); e.stopPropagation();
            const step = (e.deltaY || e.deltaX) < 0 ? 1 : -1;   // Shift turns the wheel sideways in some browsers
            input.value = String(clamp(Number(input.value) + step * (e.shiftKey ? 10 : 1), top()));
            refresh();
        }, { passive: false });
        input.addEventListener('input', refresh);
        input.addEventListener('change', () => { input.value = String(clamp(input.value, top())); refresh(); });
    });
    const go = () => { const out = chosen(); if (!send || !Object.keys(out).length) return; panel.remove(); send(out); };
    button?.addEventListener('click', go);
    panel.querySelector('[data-close]').addEventListener('click', () => panel.remove());
    panel.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } if (e.key === 'Escape') panel.remove(); e.stopPropagation(); });
    ['mousedown', 'mouseup', 'pointerdown', 'wheel'].forEach(ev => panel.addEventListener(ev, (e) => e.stopPropagation()));
    const table = panel.querySelector('table');
    if (head) panel.insertBefore(head, table);
    if (column) [column.head, column.body].forEach((content, i) => { const td = document.createElement(i ? 'td' : 'th'); td.style.cssText = cell + (i ? '' : 'background:#DBBE8C'); td.appendChild(content); table.rows[i].appendChild(td); });
    document.body.appendChild(panel);
    refresh();
    // the green button (or the anchor) under the pointer, unless that would put the table outside the window
    const target = anchor || button, p = panel.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dx = (b.left - p.left) + b.width / 2, dy = (b.top - p.top) + b.height / 2;
    const left = Math.max(0, Math.min(window.innerWidth - p.width, x - dx));
    let top = Math.max(0, Math.min(window.innerHeight - p.height, y - dy));
    // pushed sideways by the window's edge, another mission would lie under the pointer and one click would send it: move clear of it
    if (anchor && Math.abs(left - (x - dx)) > b.width / 2) top = y + 12 + p.height <= window.innerHeight ? y + 12 : Math.max(0, y - 12 - p.height);
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    // limits: the most of each unit, when the game has said so (a smaller number already typed in is kept)
    const limit = (next) => { max = next; codes.forEach((c, i) => { inputs[i].value = String(clamp(inputs[i].value, next[c] ?? 0)); }); refresh(); };
    return { panel, chosen, refresh, limit };
}
