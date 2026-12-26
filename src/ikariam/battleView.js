// battleView.js: the Military window's Combat reports (a list of reports, one report page, a "reported missing" page). Pure, no game access.
// Markup NOT recorded yet (2026-12-21): the parser is text based. A list row is a <tr> with a date "21.12.2026 6:52:11", the rounds, a town "Pacifica [31:5]"
// and the owner. A report page has a title "Sea battle near Pacifica (21.12.2026 6:52:11)", "Attacker: Name[TAG] from Town", "Defender: ...",
// "Outcome of the Battle - Round 2" tables (rows of "300 (-0)" per ship/unit type, icons only) and "Winners: / Losers:". A lost fleet shows
// "Battle for Pacifica (date)" and "Your troops have been reported missing."
import { parseGrid } from '../shared/battleGrid.js';
const NL = '\u0001';
const toText = (html) => String(html ?? '').replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<(br|\/p|\/div|\/tr|\/h\d|\/li|\/table|\/ul)\b[^>]*>/gi, NL).replace(/<\/t[dh]>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&bull;/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/[ \t\r\f\v]+/g, ' ');
const lines = (html) => toText(html).split(NL).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
const DATE = /(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})/;
export const parseGameDate = (s) => { const m = DATE.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +m[6]).getTime() : null; };
// "TheNorthman[TNT]" -> { name, tag }
export const splitName = (s) => { const m = /^(.*?)\s*\[([^\]]*)\]\s*$/.exec(String(s || '').trim()); return m ? { name: m[1].trim(), tag: m[2].trim() } : { name: String(s || '').trim(), tag: '' }; };
const side = (text) => { const m = /^(.*?)\s+from\s+(.+)$/i.exec(text.trim()); return { ...splitName(m ? m[1] : text), town: m ? m[2].trim() : '' }; };
const townFromTitle = (t) => { const m = /\b(?:near|for|at|in|of)\s+(.+?)\s*(?:\(|$)/i.exec(t); return m ? m[1].trim() : ''; };

export function parseCombatList(html) {
    const rows = [];
    for (const r of String(html ?? '').matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
        const cells = [...r[2].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(c => lines(c[1]).join(' '));
        const di = cells.findIndex(c => DATE.test(c));
        if (di < 0) continue;
        const date = DATE.exec(cells[di])[0], at = parseGameDate(date);
        const ti = cells.findIndex(c => /\[\s*\d+\s*:\s*\d+\s*\]/.test(c));
        if (ti < 0) continue;   // a row without a town [x:y] is not a combat report row
        const rounds = cells.slice(di + 1).map(c => /^\d+$/.test(c) ? Number(c) : null).find(n => n != null) ?? null;
        const town = ti >= 0 ? cells[ti] : '';
        const m = /^(.*?)\s*\[\s*(\d+)\s*:\s*(\d+)\s*\]/.exec(town);
        const owner = cells.slice(ti >= 0 ? ti + 1 : di + 1).find(c => c && !/^\d+$/.test(c)) || '';
        const icon = (/<img\b[^>]*\b(?:title|alt)="([^"]*)"/i.exec(r[2]) || [])[1] || '';
        rows.push({ date, at, rounds, town: m ? m[1].trim() : town, x: m ? +m[2] : null, y: m ? +m[3] : null, owner: splitName(owner), type: icon, color: (/\b(green|red)\b/i.exec(r[1]) || [])[1]?.toLowerCase() || '', id: (/combatId=(\d+)/.exec(r[0]) || [])[1] || '' });
    }
    return rows;
}

const LOOT_NAMES = { 'building material': 'wood', wood: 'wood', wine: 'wine', marble: 'marble', 'crystal glass': 'crystal', crystal: 'crystal', glass: 'crystal', sulfur: 'sulfur', sulphur: 'sulfur', gold: 'gold' };
export function parseCombatReport(html) {
    const ls = lines(html);
    if (!ls.length) return null;
    const ti = ls.findIndex(l => DATE.test(l) && /\b(battle|combat|fight|blockade|siege|attack)\b/i.test(l));
    if (ti < 0) return null;
    if (!townFromTitle(ls[ti])) return null;   // a page without a town in its title is not a battle report
    const title = ls[ti].replace(DATE, '').replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
    const date = DATE.exec(ls[ti])[0];
    const rep = { date, at: parseGameDate(date), title, town: townFromTitle(ls[ti]), kind: /\bsea\b/i.test(title) ? 'sea' : /\bland\b/i.test(title) ? 'land' : '', missing: ls.some(l => /reported missing/i.test(l)), attacker: null, defender: null, winners: '', losers: '', result: [], rounds: 0, outcome: [] };
    const after = (re) => { const i = ls.findIndex(l => re.test(l)); if (i < 0) return ''; const same = ls[i].replace(re, '').trim(); return same || ls[i + 1] || ''; };
    const a = after(/^Attacker:\s*/i), d = after(/^Defender:\s*/i);
    if (a) rep.attacker = side(a);
    if (d) rep.defender = side(d);
    rep.winners = splitName(after(/^Winners?:\s*/i)).name;
    rep.losers = splitName(after(/^Losers?:\s*/i)).name;
    const li = ls.findIndex(l => /^Losers?:/i.test(l));
    if (li >= 0) rep.result = ls.slice(li + (/^Losers?:\s*\S/.test(ls[li]) ? 1 : 2)).filter(l => !/^(Back|Combat report converter|Detailed battle report)$/i.test(l)).slice(0, 4);
    for (const l of ls) { const m = /Round\s*(\d+)\s*(?:\/\s*(\d+))?/i.exec(l); if (m && /outcome|round/i.test(l)) rep.rounds = Math.max(rep.rounds, +(m[2] || m[1])); }
    // Outcome tables (real markup, 2026-12-21): the header row has one <div class="fleet s211"><div class="tooltip">Fire Ship</div> per unit type (colspan 2),
    // then a row per side: td.firstCol name, per type td.numbers (units) + td.numbers2 "(-44)" (lost), or td.center "-" when the type is not there.
    rep.id = (/(?:detailedCombatId|combatId)=(\d+)/.exec(html) || [])[1] || '';
    let round = 0;
    for (const t of String(html).split(/(?=Outcome of the Battle)/i).slice(1)) {
        round = +((/Round\s*(\d+)/i.exec(t) || [])[1] || round + 1);
        const body = t.split(/<div class="(?:clearfix|result)"/)[0];   // every table of the round (a land battle has one block per unit group), up to the buttons
        let types = [], group = 0;
        for (const r of body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
            const hd = [...r[1].matchAll(/<div class="(?:fleet|army|unit)[^"]*"[^>]*>\s*<div class="tooltip">([\s\S]*?)<\/div>/gi)].map(m => lines(m[1]).join(' '));
            if (hd.length) { types = hd; group++; continue; }
            const first = /<td\b[^>]*class="[^"]*firstCol([^"]*)"[^>]*>([\s\S]*?)<\/td>/i.exec(r[1]);
            if (!first) continue;
            const cells = [];
            let cur = null;
            for (const c of r[1].matchAll(/<td\b[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/td>/gi)) {
                const cls = c[1], txt = lines(c[2]).join(' ');
                if (/\bfirstCol\b/.test(cls)) continue;
                if (/\bnumbers2\b/.test(cls)) { if (cur) { cur.lost = Number((/(\d[\d,.]*)/.exec(txt) || [0, 0])[1].toString().replace(/[,.]/g, '')); cur = null; } }
                else if (/\bnumbers\b/.test(cls)) { cur = { units: Number(txt.replace(/[^\d]/g, '')) || 0, lost: 0 }; cells.push(cur); }
                else if (/\bcenter\b/.test(cls)) cells.push(null);
            }
            rep.outcome.push({ round, group, side: /attackerLine/.test(first[1]) ? 'attacker' : /defenderLine/.test(first[1]) ? 'defender' : '', name: lines(first[2]).join(' '), cells: cells.map((c, i) => (c ? { type: types[i] || `type ${i + 1}`, ...c } : null)) });
        }
    }
    // loot of a pillage: "The following resources have been stolen:" then amounts with a resource icon each (icon markup not recorded: the resource is guessed from the tag text after the amount, else kept as a hint)
    // real markup: <ul class="resources"><li class="value">59,442 <img title="Building material" alt="Building material"></li>...
    const res = (/<div class="result"[\s\S]*?(?=<div class="footer")/i.exec(html) || [''])[0];
    rep.loot = [];
    for (const m of res.matchAll(/<li\b[^>]*class="[^"]*value[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)) {
        const amount = Number(((/(\d[\d,.]*)/.exec(lines(m[1]).join(' ')) || [])[1] || '0').replace(/[,.]/g, ''));
        const name = ((/<img\b[^>]*\b(?:title|alt)="([^"]*)"/i.exec(m[1]) || [])[1] || '').trim();
        if (amount > 0) rep.loot.push({ amount, res: LOOT_NAMES[name.toLowerCase()] || name.toLowerCase(), hint: name });
    }
    if (!rep.rounds && rep.outcome.length) rep.rounds = Math.max(...rep.outcome.map(o => o.round));
    return rep;
}

// the "Detailed battle report" page of one round (view militaryAdvisorDetailedReportView): only the totals are kept (units, losses, morale of the attacker)
// The block starting at the first tag `<div id="battlefield"` up to its closing tag (the game's own grid of one round, drawn with the game's CSS).
export function extractBattlefield(html) {
    const h = String(html ?? ''), start = h.search(/<div\s+id="battlefield"/i);
    if (start < 0) return '';
    let depth = 0;
    for (const m of h.slice(start).matchAll(/<(\/?)div\b/gi)) {
        depth += m[1] ? -1 : 1;
        if (depth === 0) return h.slice(start, start + m.index + 6).replace(/\s+/g, ' ').replace(/> </g, '><');
    }
    return '';
}
export function parseDetailedRound(html) {
    const h = String(html ?? '');
    const id = (/detailedCombatId=(\d+)/.exec(h) || [])[1];
    const rd = /Round\s*(?:<br\s*\/?>)?\s*(\d+)\s*\/\s*(\d+)/i.exec(h);
    if (!id || !rd) return null;
    // the page lists both sides in document order: attacker first, defender second (td.avatarName, td.militarySize "260 (-65)", td.morale "65 %"; defender markup not recorded, assumed the same)
    const sizes = [...h.matchAll(/class="militarySize"[^>]*>\s*(\d[\d,.]*)\s*\(\s*-?\s*(\d[\d,.]*)\s*\)/gi)], morales = [...h.matchAll(/class="morale[^"]*"[^>]*>\s*(\d+)\s*%/gi)], names = [...h.matchAll(/class="avatarName"[^>]*>([\s\S]*?)<\/td>/gi)];
    const un = sizes[0], mo = morales[0];
    const num = (x) => Number(String(x).replace(/[,.]/g, ''));
    return { id, round: +rd[1], rounds: +rd[2], at: parseGameDate((/\((\d{1,2}\.\d{1,2}\.\d{4}[^)]*)\)/.exec(toText(h)) || [])[1]), units: un ? num(un[1]) : null, lost: un ? num(un[2]) : null, morale: mo ? +mo[1] : null, def: sizes[1] ? { units: num(sizes[1][1]), lost: num(sizes[1][2]), morale: morales[1] ? +morales[1][1] : null } : null, grid: parseGrid(extractBattlefield(h)) };
}
// a reply: changeView tuples of the military views. Returns { list, report } (either may be empty/null)
export function parseBattleReply(tuples) {
    if (!Array.isArray(tuples)) return null;
    let out = null;
    for (const t of tuples) {
        if (!(Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /military|combat|battle/i.test(String(t[1][0])) && typeof t[1][1] === 'string')) continue;
        const html = t[1][1];
        if (/DetailedReport/i.test(String(t[1][0]))) { const d = parseDetailedRound(html); if (d) out = { view: String(t[1][0]), report: null, list: [], detail: d }; continue; }
        const rep = parseCombatReport(html), list = parseCombatList(html);
        if (rep || list.length || /CombatList$/i.test(String(t[1][0]))) out = { view: String(t[1][0]), report: rep, list: rep ? [] : list };
    }
    return out;
}
