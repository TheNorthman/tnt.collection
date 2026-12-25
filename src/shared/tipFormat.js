// tipFormat.js: the one layout of every TNT tooltip ("B · Strip", agreed with Ronny 2026-12-15, mockup in the project files).
// Pure string building, no game access. Anatomy, always in the same order:
//   header band: title (left) and the one headline value (right, "tag")
//   optional topLines (chips above the bar: the most important figure, e.g. production)
//   optional progress bar with the figures written in it (quantity against a limit)
//   chips: small pills "label value", grouped in lines
//   optional notes (small grey text), footer (age of the data)
// Colour means one thing: red = short / full / problem, green = ok / upgradable, amber = estimate (also marked ~), blue = time / progress.
export const TIP_COLORS = { ink: '#000', mute: '#6b5d3c', line: '#b9a36a', red: '#b3261e', green: '#2f7d32', amber: '#a86a00', blue: '#1f5f99' };
const C = TIP_COLORS;
const KIND_COLOR = { good: C.green, bad: C.red, est: C.amber, info: C.blue, gold: '#7a4e00' };

// Sizes are fixed, nothing wraps inside a chip.
const chipStyle = (kind) => {
    const col = KIND_COLOR[kind];
    if (kind === 'gold') return 'display:inline-block;margin:0 4px 3px 0;padding:0 6px;border:1px solid #c9971c;border-radius:10px;background:linear-gradient(#fff1b8,#f2c744);box-shadow:0 0 3px rgba(201,151,28,.8);white-space:nowrap;line-height:1.5;';
    const bg = kind === 'bad' ? 'rgba(179,38,30,.10)' : kind === 'good' ? 'rgba(47,125,50,.10)' : kind === 'info' ? 'rgba(31,95,153,.10)' : 'rgba(255,255,255,.35)';
    return `display:inline-block;margin:0 4px 3px 0;padding:0 6px;border:1px ${kind === 'est' ? 'dashed' : 'solid'} ${col || C.line};border-radius:10px;background:${bg};white-space:nowrap;line-height:1.5;`;
};

// chip: { label, value, unit (small grey, after the value), kind: 'good'|'bad'|'est'|'info'|'gold' (colours the value; gold = golden box, used for ambrosia) }
export function chip({ label, value, unit, kind } = {}) {
    const lab = label ? `<span style="font-size:10px;color:${C.mute};">${label}</span> ` : '';
    const val = `<b style="color:${KIND_COLOR[kind] || C.ink} !important;font-size:12px;">${value}</b>`;
    const un = unit ? ` <span style="font-size:10px;color:${C.mute};">${unit}</span>` : '';
    return `<span style="${chipStyle(kind)}">${lab}${val}${un}</span>`;
}

// Progress bar with text inside. pct 0..100; kind: 'ok' (green), 'warn' (amber), 'bad' (red), 'info' (blue); thin: no text, 7 px.
export function bar({ pct, label = '', right = '', kind = 'ok', thin = false, glow = false }) {
    const fill = { ok: '#7cc47c', warn: '#f2c744', bad: '#ea6b62', info: '#8fb8e0' }[kind] || '#7cc47c'; // light fills like segBar, so the black text stays readable
    const p = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
    const text = thin ? '' : `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:${thin ? 7 : 14}px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:${thin ? 7 : 15}px;border:1px solid ${glow ? '#2e8b2e' : 'rgba(0,0,0,.35)'};border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;${glow ? 'box-shadow:0 0 0 1px #2e8b2e,0 0 6px 2px rgba(60,200,60,.75);' : ''}"><span style="position:absolute;left:0;top:0;bottom:0;width:${p}%;background:${fill};"></span>${text}</div>`;
}

// Zone bar: the scale is split into coloured zones (zones = [{ to, color }] with `to` as a share 0..100 of the scale, ascending); the part up to `pct`
// is drawn in full colour, the rest of each zone stays pale, so every zone is visible whatever the value (wine runway: red, orange, green).
export function zoneBar({ pct, zones, label = '', right = '' }) {
    const p = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
    let from = 0;
    const parts = zones.map(z => {
        const w = z.to - from, filled = Math.max(0, Math.min(w, p - from));
        const html = `<span style="position:absolute;left:${from}%;width:${w}%;top:0;bottom:0;background:${z.color};opacity:.28;"></span><span style="position:absolute;left:${from}%;width:${filled}%;top:0;bottom:0;background:${z.color};"></span>`;
        from = z.to;
        return html;
    }).join('');
    const marker = `<span style="position:absolute;left:${p}%;top:0;bottom:0;width:2px;margin-left:-1px;background:#000;opacity:.7;"></span>`;
    const text = `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:14px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:15px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;">${parts}${marker}${text}</div>`;
}

// Segmented bar: segs = [{ n, color }] drawn left to right, each as a share of the sum; label/right as in bar().
export function segBar({ segs, label = '', right = '' }) {
    const total = segs.reduce((a, g) => a + (g.n > 0 ? g.n : 0), 0) || 1;
    // seg.strip: the colour is drawn as a thin strip along the bottom, the segment itself stays grey (marks a part of the segment)
    const parts = segs.filter(g => g.n > 0).map(g => `<span title="${String(g.title || '').replace(/"/g, '&quot;')}" style="display:block;float:left;height:100%;width:${(Math.floor(g.n / total * 10000) / 100).toFixed(2)}%;background:${g.strip ? 'rgba(120,120,120,.55)' : g.color};${g.strip ? `box-shadow:inset 0 -4px 0 ${g.color};` : ''}"></span>`).join('');
    const text = `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:14px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:15px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;">${parts}${text}</div>`;
}

const esc = (s) => String(s ?? '');
// spec: { title, tag, tagKind, bar: {..}, chipLines: [[chip,...],...], notes: [html,...], footer }
// chipLines holds chip() strings; a falsy entry is skipped, an empty line is dropped.
export function tip({ minWidth = 230, title, tag, tagKind, topLines = [], bar: b, extraBars = [], lowerBars = [], chipLines = [], notes = [], footer, titleSub, age } = {}) {
    const head = `<div style="display:block;overflow:hidden;padding:3px 8px;background:rgba(120,90,30,.14);border-bottom:1px solid ${C.line};white-space:nowrap;"><b style="color:#000 !important;">${esc(title)}</b>${titleSub ? `<span style="font-size:10.5px;color:${C.mute};margin-left:6px;">${titleSub}</span>` : ''}${tag !== undefined && tag !== null && tag !== '' ? `<span style="float:right;margin-left:14px;font-size:11px;color:${KIND_COLOR[tagKind] || C.mute};${tagKind ? 'font-weight:bold;' : ''}">${tag}</span>` : ''}</div>`;
    const toLines = (ls) => ls.map(l => l.filter(Boolean).join('')).filter(Boolean).map(l => `<div style="font-size:12px;">${l}</div>`).join('');
    const top = toLines(topLines), lines = toLines(chipLines);
    const nts = notes.filter(Boolean).map(n => `<div style="font-size:10.5px;color:${C.mute};white-space:normal;max-width:300px;">${n}</div>`).join('');
    const body = top + extraBars.join('') + (b ? (b.iconHtml ? iconBar(b.iconHtml, bar(b)) : bar(b)) : '') + lowerBars.join('') + lines + nts;
    const foot = footer ? `<div style="padding:0 8px 3px;font-size:10px;color:${C.mute};">${footer}</div>` : '';
    // age strip: 2 px along the whole bottom edge; its red fades in with the age of the data (clear when fresh, full red at 1 hour or more)
    const strip = Number.isFinite(age) ? `<div title="data age" style="height:2px;background:rgba(179,38,30,${Math.min(1, Math.max(0, age / 3600)).toFixed(2)});"></div>` : '';
    return `<div class="tnt_tip_wide" style="min-width:${minWidth}px;font-size:12px;line-height:1.35;">${head}<div style="padding:4px 8px 1px;">${body}</div>${foot}${strip}</div>`;
}

// number helpers shared by the tooltips
export const fmt = (v) => Number(v).toLocaleString('en-US');
// donation / storage percentage kind: fills up = amber from 70 %, red from 90 % (storage); donation pools use fillKind 'progress'
export const storageKind = (pct) => (pct >= 90 ? 'bad' : pct >= 70 ? 'warn' : 'ok');

// A progress bar with a picture in front: the picture sits in a fixed 24px box, so every such bar in a tooltip starts and ends at the same place.
export function iconBar(iconHtml, barHtml) {
    return `<div style="display:flex;align-items:center;gap:4px;"><span style="flex:none;display:block;width:24px;text-align:center;line-height:0;">${iconHtml}</span><div style="flex:1;min-width:0;">${barHtml}</div></div>`;
}

// A framed block with its name as a small title (a bordered box with a small caps title): used for the transport and production tables of the resource tooltips.
export function frame(label, innerHtml) {
    return `<div style="margin:5px 0 4px;padding:2px 6px 2px;border:1px solid ${C.line};border-radius:4px;background:rgba(255,255,255,.18);"><div style="font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:${C.mute};">${label}</div>${innerHtml}</div>`;
}

// Housing bar: how full the housing space is (unused space = lost growth and gold). Colour red (80% or less) to green (100%).
// Percent text of a housing bar: 100 only when really full, else one decimal above 99 (4,778 of 4,800 is 99.5, not 100)
export function housingPct(used, max) {
    const raw = used / max * 100;
    return raw >= 100 ? '100' : raw > 99 ? Math.min(99.9, Math.floor(raw * 10) / 10).toFixed(1) : String(Math.round(raw));
}
export function housingBar(used, max, iconHtml) {
    const raw = used / max * 100, hp = Math.min(100, Math.round(raw)), label = housingPct(used, max), hue = Math.max(0, Math.min(120, Math.round((hp - 80) / 20 * 120)));
    return iconBar(iconHtml, `<div title="Unused housing space means lost growth and gold"><div style="position:relative;height:17px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;"><span style="position:absolute;left:0;top:0;bottom:0;width:${hp}%;background:hsl(${hue},62%,58%);"></span><span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 6px;font-size:12px;font-weight:bold;line-height:16px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">Housing ${label}% full</span><span style="float:right;">${Number(used).toLocaleString('en-US')} / ${Number(max).toLocaleString('en-US')}</span></span></div></div>`);
}
