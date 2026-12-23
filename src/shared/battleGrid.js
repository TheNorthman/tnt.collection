// battleGrid.js: the game's battle grid of one round (view militaryAdvisorDetailedReportView, div#battlefield) kept as a small structure
// instead of its HTML (about 0.7 KB instead of 7 KB), and turned back into the game's own markup so the game's CSS draws it.
// Markup recorded 2026-12-23 for a sea battle (see docs/architecture/game-mechanics.md "Detailed battle report grid"); land battles: not recorded,
// parseGrid returns null for anything it does not fully understand and the caller falls back to plain unit pictures.
//
// grid = { v: 1, bf: 'battlefield_sea_A_D', k: 'fleet_small', uc: 'units ships', fc: 'field seafight',
//          a: { res: [[sNNN, count], ...], loc: [[name, item, ...], ...] }, d: { ... } }
// item: a number > 0 = empty spacer of that width in px, 0 = empty slot, [sNNN, units, lost, lossPx, ammoLossPx|null, state?] = a unit slot.
const TOKEN = /<div style="width:(\d+)px"><\/div>|<div class="slot empty"><\/div>|<div (?:id="slot[\w]*" )?class="slot ([a-z_]+) ([a-z]+) (s\d+)">\s*<div class="hitpoints"><\/div>\s*<div class="loss" style="height:(\d+)px"><\/div>\s*(?:<div class="ammo"><\/div>\s*<div class="ammoLoss" style="height:(\d+)px"><\/div>\s*)?<div class="number center">\s*(\d[\d,.]*)\s*\(-(\d[\d,.]*)\)\s*<\/div>\s*<\/div>/g;
const num = (s) => Number(String(s).replace(/[,.]/g, ''));

function parseSide(h, side, kinds) {
    const S = side === 'a' ? 'Attacker' : 'Defender';
    const r0 = h.indexOf(`id="res${S}"`), f0 = h.indexOf(`id="field${S}"`);
    if (r0 < 0 || f0 < 0) return null;
    const fEnd = side === 'a' ? h.indexOf('id="resDefender"') : h.length;
    const resHtml = h.slice(r0, f0), fieldHtml = h.slice(f0, fEnd < 0 ? h.length : fEnd);
    const res = [...resHtml.matchAll(/<li>\s*<div class="([a-z_]+) ([a-z]+) (s\d+)"><\/div>\s*(\d[\d,.]*)\s*<\/li>/g)].map(m => { kinds.add(m[1]); return [m[3], num(m[4])]; });
    const loc = [];
    for (const part of fieldHtml.split('<div class="location ').slice(1)) {
        const name = /^([^"]*)"/.exec(part);
        if (!name) return null;
        const items = [];
        for (const m of part.matchAll(TOKEN)) {
            if (m[1] !== undefined) items.push(Number(m[1]));
            else if (m[4] === undefined) items.push(0);
            else { kinds.add(m[2]); items.push([m[4], num(m[7]), num(m[8]), Number(m[5]), m[6] === undefined ? null : Number(m[6]), ...(m[3] === 'normal' ? [] : [m[3]])]); }
        }
        loc.push([name[1], ...items]);
    }
    return { res, loc };
}

export function parseGrid(html) {
    const h = String(html || '');
    const bf = /<div id="battlefield" class="([^"]+)"/.exec(h);
    const uc = /<div class="(units[^"]*)"/.exec(h);
    const fc = /<div class="(field[^"]*)" id="fieldAttacker"/.exec(h);
    if (!bf || !fc) return null;
    const kinds = new Set();
    const a = parseSide(h, 'a', kinds), d = parseSide(h, 'd', kinds);
    if (!a || !d || kinds.size !== 1 || !(a.loc.length || d.loc.length)) return null;
    return { v: 1, bf: bf[1], k: [...kinds][0], uc: uc ? uc[1] : 'units', fc: fc[1], a, d };
}

const esc = (s) => String(s).replace(/[^\w ,.-]/g, '');
export function gridHtml(g) {
    if (!g || g.v !== 1) return '';
    const side = (key, S, short) => {
        const s = g[key], lis = s.res.map(([t, n]) => `<li><div class="${g.k} normal ${esc(t)}"></div>${n}</li>`).join('');
        const slot = (it) => it === 0 ? '<div class="slot empty"></div>'
            : typeof it === 'number' ? `<div style="width:${it}px"></div>`
            : `<div class="slot ${g.k} ${esc(it[5] || 'normal')} ${esc(it[0])}"><div class="hitpoints"></div><div class="loss" style="height:${it[3]}px"></div>${it[4] === null ? '' : `<div class="ammo"></div><div class="ammoLoss" style="height:${it[4]}px"></div>`}<div class="number center"> ${it[1]} (-${it[2]}) </div></div>`;
        return `<div id="res${S}"><div class="nav"><ul><li><a id="js_${short}Back" class="pointer">&lt;&lt;</a></li><li class="res">Reserve</li><li><a id="js_${short}Fore" class="pointer">&gt;&gt;</a></li></ul></div><div class="${esc(g.uc)}">${lis ? `<ul id="${key === 'a' ? 'attacker' : 'defender'}Page1">${lis}</ul>` : ''}</div></div>`
            + `<div class="${esc(g.fc)}" id="field${S}">${s.loc.map(l => `<div class="location ${esc(l[0])}">${l.slice(1).map(slot).join('')}</div>`).join('')}</div>`;
    };
    return `<div id="battlefield" class="${esc(g.bf)}">${side('a', 'Attacker', 'att')}${side('d', 'Defender', 'def')}</div>`;
}

// Layouts stored once. The geometry of a grid (battlefield class, locations, spacer widths, how many slots each location has) is the same for every
// round at the same town size, so it is kept once in store.layouts[id]. A round keeps one entry per slot in order: 0 for an empty slot or
// [sNNN, units, lost, lossPx, ammoPx|null, state?] for a unit, plus its reserve.  Packed round: { v: 3, t: layoutId, u: [...], r: [[res a], [res d]] }.
// (v: 2 was the same with empty slots in the layout, which made every round a new layout; still read, converted by battles.cleanup.)
const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h.toString(36); };
const skeleton = (s) => ({ loc: s.loc.map(l => l.map((it, i) => (i > 0 && (it === 0 || Array.isArray(it)) ? 's' : it))) });
const SCODE = (c) => String(c).replace(/^s/, '');
const unitStr = (it) => `${SCODE(it[0])},${it[1]},${it[2]},${it[3]}${it[5] ? `,${it[4] === null ? '' : it[4]},${it[5]}` : it[4] === null ? '' : `,${it[4]}`}`;
const unitArr = (t) => { const f = t.split(','); return ['s' + f[0], Number(f[1]), Number(f[2]), Number(f[3]), f[4] === undefined || f[4] === '' ? null : Number(f[4]), ...(f[5] ? [f[5]] : [])]; };
// v: 4 = the slots of a round as one short text: "-" an empty slot ("-3" three in a row), "211,7,0,1[,ammoLossPx[,state]]" a unit (ship or troop code without the s);
// reserve as "211:251 212:70" per side, the two sides joined by "|".
export function packGrid(g, layouts) {
    if (!g || g.v !== 1) return g;
    const lay = { bf: g.bf, k: g.k, uc: g.uc, fc: g.fc, a: skeleton(g.a), d: skeleton(g.d) };
    const id = hash(JSON.stringify(lay));
    if (!layouts[id]) layouts[id] = lay;
    const out = []; let run = 0;
    const flush = () => { if (run) out.push(run > 1 ? `-${run}` : '-'); run = 0; };
    for (const s of [g.a, g.d]) for (const l of s.loc) for (const it of l.slice(1)) {
        if (it === 0) run++;
        else if (Array.isArray(it)) { flush(); out.push(unitStr(it)); }
    }
    flush();
    const res = (r) => r.map(([c, n]) => `${SCODE(c)}:${n}`).join(' ');
    return { v: 4, t: id, u: out.join(' '), r: `${res(g.a.res)}|${res(g.d.res)}` };
}
export function unpackGrid(c, layouts) {
    if (!c || c.v === 1 || c.v === undefined) return c;
    const lay = layouts[c.t];
    if (!lay) return null;
    let slots, res;
    if (c.v === 4) {
        slots = [];
        for (const t of c.u.split(' ').filter(Boolean)) { if (t[0] === '-') { const n = t.length > 1 ? Number(t.slice(1)) : 1; for (let k = 0; k < n; k++) slots.push(0); } else slots.push(unitArr(t)); }
        res = c.r.split('|').map(x => x.split(' ').filter(Boolean).map(y => { const [a, b] = y.split(':'); return ['s' + a, Number(b)]; }));
    } else { slots = c.u; res = c.r; }
    const mark = c.v === 2 ? 'u' : 's';
    let i = 0;
    const side = (sk, r) => ({ res: r, loc: sk.loc.map(l => l.map((it, n) => (n > 0 && it === mark ? slots[i++] : it))) });
    const a = side(lay.a, res[0]), d = side(lay.d, res[1]);
    return { v: 1, bf: lay.bf, k: lay.k, uc: lay.uc, fc: lay.fc, a, d };
}
