// configMode.js: hidden columns and the gear "config mode" of the Resources, Buildings, Army and Navy tables (pure string work, no DOM, no game access).
// Runs on a finished table string after the column order was applied (see tnt.tableBuilder.buildTable).
//  - Normal mode: columns whose key is in `hidden` are removed (group header colspans shrink, empty groups go).
//  - Config mode: no numbers. The first data rows become option lines (label + one cell per column, an input where the option
//    applies), every other city row is kept but invisible (so the table keeps its exact size) and the Total row becomes a footer.
import { columnKey } from './columnOrder.js';

const ROW = /<tr\b[^>]*>[\s\S]*?<\/tr>/g;
const CELL = /<(td|th)\b[^>]*>[\s\S]*?<\/\1>/g;
const BG = '#fdf7dd';
const INVIS = `border:1px solid ${BG};background-color:${BG};`;
// Columns that already have a show/hide option in the Options window: the Hide column box and that option are the same setting.
export const HIDE_OPTION = {
    'cityInfo:townHallHeader': 'cityShowTownHall', 'cityInfo:palaceOrColony': 'cityShowPalace',
    'cityInfo:population': 'cityShowResourcesPorpulation', 'cityInfo:citizens': 'cityShowResourcesCitizens', 'cityInfo:gold': 'cityShowResourcesGold', 'cityInfo:scientists': 'cityShowScientists', 'cityInfo:happiness': 'cityShowHappiness', 'cityInfo:specialty': 'cityShowSpecialty',
    'resources:wood': 'cityShowResourcesWoods', 'resources:wine': 'cityShowResourcesWine', 'resources:marble': 'cityShowResourcesMarble',
    'resources:crystal': 'cityShowResourcesCrystal', 'resources:sulfur': 'cityShowResourcesSulfur',
    'military:militaryUnits': 'cityShowMilitaryUnits', 'military:navy': 'cityShowNavy',
    'mines:wood': 'cityShowMines', 'mines:luxury': 'cityShowMines',
    'transport:transporter': 'cityShowTransport', 'transport:freighter': 'cityShowTransport'
};
const RESOURCES = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const innerOf = (cell) => /<t[dh]\b[^>]*>([\s\S]*)<\/t[dh]>/.exec(cell)?.[1] ?? '';
// Every config cell is built ON TOP of the original cell of the same row and column: the original content stays in it, invisible,
// so the cell gets exactly its normal size (the table cannot change size when switching mode). The option content floats over it.
const DROP_CLASS = /^(tnt_storage_min|tnt_storage_danger|green|tnt_building_maxed|tnt_construction|tnt_tooltip_target|tnt_progress_visited)$/;
// The config cell keeps the ORIGINAL cell's tag (class and inline style: padding, font, alignment), only colours are neutralised
// (class-based red/green/brown backgrounds dropped, the inline background and border forced to the page colour).
const cfgCell = (orig, over, extra = '') => {
    const open = /^<t[dh]\b([^>]*)>/.exec(orig)?.[1] || '';
    const cls = ((/class="([^"]*)"/.exec(open) || [])[1] || '').split(/\s+/).filter(c => c && !DROP_CLASS.test(c)).concat('tnt_config_cell').join(' ');
    const style = ((/style="([^"]*)"/.exec(open) || [])[1] || 'padding:4px;').replace(/(^|;)\s*(background-color|border|color)\s*:[^;]*/g, '$1');
    return `<td class="${cls}" style="${style};border:1px solid ${BG} !important;background-color:${BG} !important;${extra}"><div class="tnt_cfg_rel"><span style="visibility:hidden">${innerOf(orig)}</span>${over ? `<div class="tnt_cfg_over">${over}</div>` : ''}</div></td>`;
};
const textInput = (attr, value, title) => `<input type="text" class="tnt_cfg_input" ${attr} value="${esc(value)}" title="${esc(title)}">`;

const qkGroup = (qk) => qk.split(':')[0];

// The option lines of a table. cell(key) returns the cell for one column or null (blank).
function optionLines(tableId, o) {
    const hide = {
        label: 'Hide column',
        cell: (key, qk) => (`<input type="checkbox" class="tnt_cfg_hide" data-hide-col="${esc(qk)}"${o.hidden.includes(qk) ? ' checked' : ''} title="Hide this column (it stays visible here so it can be shown again)${HIDE_OPTION[qk] ? '. Same setting as in the Options window.' : ''}">`)
    };
    const maxLevel = {
        label: 'Max level',
        cell: (key, qk) => {
            const b = tableId === 'tnt_buildings_table' ? key : (qkGroup(qk) === 'cityInfo' && key === 'townHallHeader') ? 'townHall' : (qkGroup(qk) === 'cityInfo' && key === 'palaceOrColony') ? 'palaceOrColony' : null;
            if (!b) return null;
            const v = o.maxOf(b);
            if (typeof o.maxCustom === 'function') {
                const custom = o.maxCustom(b);
                const sel = `<select class="tnt_cfg_select" data-limit-mode="${esc(b)}" title="Highest building level = the highest combined level any of your towns has${v ? ' (now ' + v + ')' : ''}. Custom = your own number."><option value="highest"${custom ? '' : ' selected'}>Highest building level</option><option value="custom"${custom ? ' selected' : ''}>Custom</option></select>`;
                return custom ? sel + textInput(`data-limit-building="${esc(b)}"`, v || '', 'Max level for the combined number shown in this column') : sel;
            }
            return textInput(`data-limit-building="${esc(b)}"`, v || '', 'Max level for the combined number shown in this column (empty = default)');
        }
    };
    const low = {
        label: 'Low warning',
        cell: (key, qk) => (qkGroup(qk) === 'resources' && RESOURCES.includes(key)) ? textInput(`data-limit-res="${key}"`, o.minOf(key), `Red background when below this amount (empty = default ${o.defaultMin(key).toLocaleString()})`) : null
    };
    // Army / Navy table: the units of one Big Full Army / Navy. The box shows the number in use; empty = the TNT default, 0 = not part of it.
    const full = {
        label: tableId === 'tnt_navy_table' ? 'Full navy' : 'Full army',
        cell: (key) => (key.startsWith('unit:') ? textInput(`data-full-unit="${key.slice(5)}"`, o.fullOf(key.slice(5)) || '', `How many of this unit one Big Full ${tableId === 'tnt_navy_table' ? 'Navy' : 'Army'} has (empty = TNT default ${o.fullDefault(key.slice(5))}, 0 = not part of it)`) : null)
    };
    if (tableId === 'tnt_army_table' || tableId === 'tnt_navy_table') return [hide, full];
    return tableId === 'tnt_resources_table' ? [hide, maxLevel, low] : [hide, maxLevel];
}

// Build one option line from the column keys (index 0 of `keys` is the City column and has no key); orig = the cells of the
// city row this line replaces.
function optionRow(open, def, keys, qkeys, orig) {
    const cells = keys.map((k, i) => (i === 0 || !k ? null : def.cell(k, qkeys[i])));
    const first = cells.findIndex((c, i) => i > 0 && c);
    const labelCss = 'font-weight:bold;white-space:nowrap;';
    const label = (text, align) => `<span style="${labelCss}width:100%;text-align:${align};">${text}</span>`;
    let html;
    if (first < 2) html = cfgCell(orig[0], label(def.label, 'left'), 'text-align:left;');
    else {
        html = cfgCell(orig[0], '');
        // the empty cells in front of the first box are merged into one right-aligned label next to the boxes
        html += `<td class="tnt_config_label" colspan="${first - 1}" style="padding:4px;${INVIS}text-align:right;${labelCss}">${def.label}</td>`;
    }
    const from = first < 2 ? 1 : first;
    for (let i = from; i < keys.length; i++) html += cfgCell(orig[i], cells[i]);
    return open + html + '</tr>';
}

// Group header cells of row 0 -> for every column after City, the index of its group cell.
function groupOfColumns(row0Cells) {
    const map = [];
    row0Cells.slice(1).forEach((c, gi) => {
        const span = parseInt((/colspan="(\d+)"/.exec(c) || [])[1], 10) || 1;
        for (let i = 0; i < span; i++) map.push(gi);
    });
    return map;
}

// The gear button that toggles config mode: at the right end of the table's top (category) header row. It is absolutely positioned,
// so the header cell only gets room for it (class tnt_gear_cell) and the row keeps its height.
export function addConfigButton(html, type, on) {
    if (typeof html !== 'string' || !html.includes('tnt_subcategory_header')) return html;
    const rowEnd = html.indexOf('</tr>');
    const end = html.lastIndexOf('</th>', rowEnd), start = html.lastIndexOf('<th ', end);
    if (rowEnd < 0 || end < 0 || start < 0) return html;
    const cell = html.slice(start, end).replace('class="', 'class="tnt_gear_cell ');
    const button = `<span class="tnt_gear${on ? ' tnt_gear_on' : ''}" data-config-table="${type}" title="Configure the table (click again to leave)"></span>`;
    return html.slice(0, start) + cell + button + html.slice(end);
}

// html: one finished table; o: { tableId, config, hidden, maxOf(buildingKey), minOf(res), defaultMin(res) }
export function applyConfigMode(html, o) {
    if (typeof html !== 'string' || !html.includes('tnt_subcategory_header')) return html;
    const rows = [...html.matchAll(ROW)].map(m => ({ start: m.index, end: m.index + m[0].length, html: m[0] }));
    if (rows.length < 3) return html;
    const cellsOf = rows.map(r => r.html.match(CELL) || []);
    const n = cellsOf[1].length;
    if (cellsOf.some(c => c.length !== n && c !== cellsOf[0]) ) return html;   // unexpected shape (e.g. a colspan row): leave alone
    const keys = cellsOf[1].map((c, i) => (i === 0 ? null : columnKey(c)));
    const open = rows.map(r => /^<tr\b[^>]*>/.exec(r.html)[0]);
    // column key qualified with its group (mine "wood" and resource "wood" are different columns)
    const colGroup = [null, ...groupOfColumns(cellsOf[0]).map(gi => (/data-group="([^"]+)"/.exec(cellsOf[0][gi + 1]) || [])[1] || 'units')];
    const qkeys = keys.map((k, i) => (k ? `${colGroup[i]}:${k}` : null));
    const hiddenIdx = new Set(qkeys.map((k, i) => (k && o.hidden.includes(k) ? i : -1)).filter(i => i > 0));

    if (!o.config) {
        if (!hiddenIdx.size) return html;
        const groups = groupOfColumns(cellsOf[0]);
        const keep = (i) => !hiddenIdx.has(i);
        const spanLeft = {};
        groups.forEach((g, ci) => { if (keep(ci + 1)) spanLeft[g] = (spanLeft[g] || 0) + 1; });
        let out = '', pos = 0;
        rows.forEach((r, ri) => {
            out += html.slice(pos, r.start); pos = r.end;
            let cells;
            if (ri === 0) {
                cells = cellsOf[0].map((c, ci) => (ci === 0 ? c : spanLeft[ci - 1] ? c.replace(/colspan="\d+"/, `colspan="${spanLeft[ci - 1]}"`) : ''));
            } else cells = cellsOf[ri].filter((c, i) => i === 0 || keep(i));
            out += open[ri] + cells.join('') + '</tr>';
        });
        return out + html.slice(pos);
    }

    // config mode
    const lines = optionLines(o.tableId, o);
    const last = rows.length - 1;
    let out = '', pos = 0;
    rows.forEach((r, ri) => {
        out += html.slice(pos, r.start); pos = r.end;
        if (ri === 0) { out += r.html; return; }
        if (ri === 1) {
            const cells = cellsOf[1].map((c, i) => (hiddenIdx.has(i) ? c.replace(/^<th\b/, '<th style="opacity:.35"') : c));
            out += open[1] + cells.join('') + '</tr>';
            return;
        }
        if (ri === last) {
            // fewer towns than option lines: the rest of the lines go in front of the footer, built on the last town's row
            for (let line = last - 2; line < lines.length; line++) out += optionRow(open[last - 1].replace('tnt_selected', 'tnt_cfg_sel'), lines[line], keys, qkeys, cellsOf[last - 1]);
            out += `<tr>${`<td class="tnt_config_footer tnt_left" colspan="${n}" style="padding:4px;border:1px solid #000;background-color:#faeac6;font-size:12px;color:#542C0F;">Click <span class="tnt_gear_ico"></span> in the top bar to leave config mode</td>`}</tr>`;
            return;
        }
        const line = ri - 2;
        const tr = open[ri].replace('tnt_selected', 'tnt_cfg_sel');
        if (line < lines.length) { out += optionRow(tr, lines[line], keys, qkeys, cellsOf[ri]); return; }
        out += tr + cellsOf[ri].map(c => cfgCell(c, '')).join('') + '</tr>';
    });
    return out + html.slice(pos);
}
