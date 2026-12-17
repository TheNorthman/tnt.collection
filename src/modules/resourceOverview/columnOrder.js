// columnOrder.js: user-chosen order of the columns INSIDE a group of the TNT tables (pure string work, no DOM, no game access).
// A column can only move among the columns of its own group (City Info, Resources, Military, Mines; a building category; the
// unit columns of Army / Navy), never outside it. Columns without a key in their header (the Army/Navy sum and Dmg columns) stay put.
//
// The tables are built as HTML strings (row 1: group header cells with colspan, row 2: column headers, then data rows). This reads
// that string, rearranges the cells of every row, and marks the movable header cells draggable. Saved shape:
//   { <tableId>: { <group>: [key, ...] } }   e.g. { tnt_army_table: { units: ['s303', 's315'] } }
import { applyGroupOrder, moveGroup } from './groupOrder.js';

const ROW = /<tr\b[^>]*>[\s\S]*?<\/tr>/g;
const CELL = /<(td|th)\b[^>]*>[\s\S]*?<\/\1>/g;
const KEY = /data-(?:building-type|resource|mine)="([^"]+)"|data-cityinfo="(unit:[^"]+|townHallHeader)"/;

// Key of a column header cell, or null (a fixed column).
export function columnKey(cellHtml) {
    const m = KEY.exec(cellHtml);
    return m ? (m[1] || m[2]) : null;
}

// Group of every column after the first (City) column, from the first row's cells (data-group, colspan); one group "units" when it has none.
function columnGroups(categoryRow, count) {
    const groups = [];
    (categoryRow.match(CELL) || []).slice(1).forEach(c => {
        const g = (/data-group="([^"]+)"/.exec(c) || [])[1] || 'units';
        const span = parseInt((/colspan="(\d+)"/.exec(c) || [])[1], 10) || 1;
        for (let i = 0; i < span; i++) groups.push(g);
    });
    return groups.length === count ? groups : null;
}

// html: one table; saved: { group: [keys] } for this table. Returns html with columns reordered and header cells marked draggable.
export function orderTableColumns(html, saved = {}) {
    if (typeof html !== 'string' || !html.includes('tnt_subcategory_header')) return html;
    const rows = [...html.matchAll(ROW)].map(m => ({ start: m.index, end: m.index + m[0].length, html: m[0] }));
    if (rows.length < 3) return html;
    const cellsOf = rows.map(r => r.html.match(CELL) || []);
    const open = rows.map(r => /^<tr\b[^>]*>/.exec(r.html)[0]);
    const n = cellsOf[1].length - 1;
    const groups = columnGroups(rows[0].html, n);
    if (n < 2 || !groups || cellsOf.slice(1).some(c => c.length !== n + 1)) return html;   // unexpected shape: leave the table alone

    // movable columns per group: their column numbers (1-based after City) and keys
    const byGroup = {};
    cellsOf[1].slice(1).forEach((c, i) => { const k = columnKey(c); if (k) (byGroup[groups[i]] ||= []).push({ col: i + 1, key: k }); });
    const target = new Map();                                    // slot column -> source column
    for (const [g, cols] of Object.entries(byGroup)) {
        const desired = applyGroupOrder(cols.map(c => c.key), saved[g]);
        desired.forEach((key, i) => target.set(cols[i].col, cols.find(c => c.key === key).col));
    }
    const colGroup = (col) => groups[col - 1];

    let out = '', pos = 0;
    rows.forEach((r, ri) => {
        out += html.slice(pos, r.start); pos = r.end;
        if (ri === 0) { out += r.html; return; }                 // group header row stays as is
        const cells = cellsOf[ri].slice();
        const moved = cells.map((c, col) => (col > 0 && target.has(col) ? cellsOf[ri][target.get(col)] : c));
        if (ri === 1) moved.forEach((c, col) => { const k = col > 0 ? columnKey(c) : null; if (k) moved[col] = c.replace(/^<th\b/, `<th draggable="true" data-col-key="${k}" data-col-group="${colGroup(col)}"`); });
        out += open[ri] + moved.join('') + '</tr>';
    });
    return out + html.slice(pos);
}

// New saved order of one group after dragging `dragged` onto `target`; keys of the group not in `current` (hidden columns) are kept at the end.
export function moveColumn(current, dragged, target, previouslySaved = []) {
    const next = moveGroup(current, dragged, target);
    return next.concat(previouslySaved.filter(k => !next.includes(k)));
}
