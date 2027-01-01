// abroadList.js: the foldable "Abroad" list above the Army and Navy tables (Ronny, 2027-01-01). Divs only, no <table>:
// the panel's own code looks for its tables there. Width 0 / min-width 100% keeps it from widening the panel.
import { tnt } from '../../core/tnt.js';
import { abroadTowns } from '../../shared/abroad.js';
import { sorted as sortedBattles } from '../../shared/battles.js';
import { goodFile, goodOfCoords } from '../../shared/townGood.js';

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let bound = false;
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
        moves: st.troopMoves?.events || []
    });
}

export function abroadHtml(kind) {
    bind();
    const list = rows();
    if (!list.length) return '';
    const open = isOpen();
    const line = (t) => {
        const good = t.x != null ? goodFile(goodOfCoords(tnt.data.storage, t.x, t.y)) : null;
        const pic = good ? `<img src="/cdn/all/both/resources/icon_${good === 'crystal' ? 'glass' : good}.png" alt="${good}" style="height:14px;vertical-align:middle;margin-right:3px">` : '';
        const what = t.occupied ? `occupied${t.how.length ? ` (${t.how.join(' + ')})` : ''}` : 'foreign town';
        const n = kind === 'army' ? t.soldiers : t.warShips;
        return `<div style="display:flex;flex-wrap:wrap;gap:0 8px;padding:2px 6px;border-top:1px solid #d9c98f">`
            + `<span>${pic}<b>${esc(t.name)}</b>${t.x != null ? ` [${t.x}:${t.y}]` : ''}</span>`
            + `<span>${t.owner ? esc(t.owner) : ''}${t.ally ? ` [${esc(t.ally)}]` : ''}</span>`
            + `<span style="color:#b52a2a">${what}</span>`
            + (n ? `<span style="color:#2a7a2a">+${n.toLocaleString()} on the way</span>` : '')
            + `</div>`;
    };
    return `<div class="tnt_abroad" style="width:0;min-width:100%;box-sizing:border-box;border:1px solid #000;border-bottom:0;background:#fdf7dd;font:12px Arial,Helvetica,sans-serif;text-align:left">`
        + `<div class="tnt_abroad_head" style="cursor:pointer;padding:3px 6px;background:#DBBE8C;font-weight:bold">${open ? '\u25BE' : '\u25B8'} Abroad (${list.length} town${list.length === 1 ? '' : 's'})</div>`
        + (open ? `<div style="max-height:220px;overflow:auto">${list.map(line).join('')}<div style="padding:2px 6px;border-top:1px solid #d9c98f;font-size:10.5px;color:#7a6a45">Units stationed there are not read yet.</div></div>` : '')
        + `</div>`;
}

function bind() {
    if (bound || typeof document === 'undefined' || !document.addEventListener) return; bound = true;
    document.addEventListener('click', (e) => {
        if (!e.target.closest?.('.tnt_abroad_head')) return;
        e.preventDefault(); e.stopPropagation();
        tnt.settings.set('abroadOpen', !isOpen());
        tnt.tableBuilder.fillMilitaryTables();
        tnt.events?.alignControls?.();
    }, true);
}
