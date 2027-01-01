// abroadList.js: the foldable "Abroad" list above the Army and Navy tables (Ronny, 2027-01-01). Divs only, no <table>:
// the panel's own code looks for its tables there. Width 0 / min-width 100% keeps it from widening the panel.
import { tnt } from '../../core/tnt.js';
import { abroadTowns } from '../../shared/abroad.js';
import { sorted as sortedBattles } from '../../shared/battles.js';
import { goodFile, goodOfCoords } from '../../shared/townGood.js';
import { unitIconUrl } from '../../ikariam/troopView.js';

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let bound = false, reading = false;
const STALE = 10 * 60000;
const isOpen = () => tnt.settings.get('abroadOpen', false) === true;

function rows() {
    let cities = [], island = null;
    try { cities = tnt.ikariam.get.city.list() || []; } catch (e) { /* town list not there yet */ }
    try { island = tnt.ikariam.get.island.current(); } catch (e) { /* no island on screen */ }
    const st = tnt.data.storage;
    return abroadTowns({
        cities, island,
        records: Object.values(st.playerTracker?.players || {}),
        battles: st.battles?.battles ? sortedBattles(st.battles) : [],
        ownNames: Object.values(st.city || {}).map(c => c && c.name).filter(Boolean),
        moves: st.troopMoves?.events || [],
        seen: tnt.ikariam.get.military?.abroad?.() || {}
    });
}

export function abroadHtml(kind) {
    bind();
    const list = rows();
    if (!list.length) return '';
    const open = isOpen();
    const ofKind = (t) => t.rows.filter(r => r.kind === kind);
    const count = (rs) => rs.reduce((a, r) => a + r.units.reduce((b, u) => b + u.n, 0), 0);
    const homeName = (id) => { const c = tnt.data.storage.city?.[id]; return c ? c.cityName || c.name || String(id) : `town ${id}`; };
    const unit = (u) => { const url = unitIconUrl(u.css); return `<span title="${esc(u.name)}" style="display:inline-block;margin-right:6px;white-space:nowrap">${url ? `<img src="${url}" alt="${esc(u.name)}" style="height:22px;vertical-align:middle">` : `${esc(u.name)} `}<b>${u.n.toLocaleString()}</b></span>`; };
    const line = (t) => {
        const good = t.x != null ? goodFile(goodOfCoords(tnt.data.storage, t.x, t.y)) : null;
        const pic = good ? `<img src="/cdn/all/both/resources/icon_${good === 'crystal' ? 'glass' : good}.png" alt="${good}" style="height:14px;vertical-align:middle;margin-right:3px">` : '';
        const what = t.occupied ? `occupied${t.how.length ? ` (${t.how.join(' + ')})` : ''}` : 'foreign town';
        const n = kind === 'army' ? t.soldiers : t.warShips;
        const mine = ofKind(t);
        const units = mine.length
            ? mine.map(r => `<div style="padding-left:16px">${r.units.map(unit).join('')}<span style="color:#7a6a45">from ${esc(homeName(r.homeId))}${r.goldPerHour != null ? `, ${r.goldPerHour.toLocaleString()} gold/h` : ''}</span></div>`).join('')
            : `<div style="padding-left:16px;color:#7a6a45">${t.readAt ? `no ${kind === 'army' ? 'army' : 'navy'} of yours here` : 'not read yet'}</div>`;
        return `<div style="padding:2px 6px;border-top:1px solid #d9c98f"><div style="display:flex;flex-wrap:wrap;gap:0 8px">`
            + `<span>${pic}<b>${esc(t.name)}</b>${t.x != null ? ` [${t.x}:${t.y}]` : ''}</span>`
            + `<span>${t.owner ? esc(t.owner) : ''}${t.ally ? ` [${esc(t.ally)}]` : ''}</span>`
            + `<span style="color:#b52a2a">${what}</span>`
            + (n ? `<span style="color:#2a7a2a">+${n.toLocaleString()} on the way</span>` : '')
            + `</div>${units}</div>`;
    };
    const total = list.reduce((a, t) => a + count(ofKind(t)), 0);
    const oldest = Math.min(...list.map(t => t.readAt || Infinity));
    const age = Number.isFinite(oldest) ? `, read ${Math.max(0, Math.round((Date.now() - oldest) / 60000))} min ago` : '';
    return `<div class="tnt_abroad" style="width:0;min-width:100%;box-sizing:border-box;border:1px solid #000;border-bottom:0;background:#fdf7dd;font:12px Arial,Helvetica,sans-serif;text-align:left">`
        + `<div class="tnt_abroad_head" style="cursor:pointer;padding:3px 6px;background:#DBBE8C;font-weight:bold">${open ? '\u25BE' : '\u25B8'} Abroad (${list.length} town${list.length === 1 ? '' : 's'}${total ? `, ${total.toLocaleString()} ${kind === 'army' ? 'units' : 'ships'}` : ''})</div>`
        + (open ? `<div style="max-height:260px;overflow:auto">${list.map(line).join('')}</div><div style="padding:2px 6px;border-top:1px solid #d9c98f;font-size:10.5px;color:#7a6a45">${reading ? 'Reading...' : `<a href="#" class="tnt_abroad_read">Read again</a>${age}`}</div>` : '')
        + `</div>`;
}

// ask the game for the Occupied Town window of every town not read lately, one after the other
async function read(all) {
    const api = tnt.ikariam.do?.military;
    if (reading || !api) return;
    const todo = rows().filter(t => all || !t.readAt || Date.now() - t.readAt > STALE);
    if (!todo.length) return;
    reading = true; redraw();
    try { for (const t of todo) await api.readAbroad(t.id); } catch (e) { /* shown as not read */ }
    reading = false; redraw();
}
const redraw = () => { tnt.tableBuilder.fillMilitaryTables(); tnt.events?.alignControls?.(); };

function bind() {
    if (bound || typeof document === 'undefined' || !document.addEventListener) return; bound = true;
    document.addEventListener('click', (e) => {
        const again = e.target.closest?.('.tnt_abroad_read');
        if (!again && !e.target.closest?.('.tnt_abroad_head')) return;
        e.preventDefault(); e.stopPropagation();
        if (again) { read(true); return; }
        tnt.settings.set('abroadOpen', !isOpen());
        redraw();
        if (isOpen()) read(false);
    }, true);
}
