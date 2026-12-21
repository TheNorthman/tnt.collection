// battleView.js: the Military window's Combat reports (a list of reports, one report page, a "reported missing" page). Pure, no game access.
// Markup NOT recorded yet (2026-12-21): the parser is text based. A list row is a <tr> with a date "21.12.2026 6:52:11", the rounds, a town "Pacifica [31:5]"
// and the owner. A report page has a title "Sea battle near Pacifica (21.12.2026 6:52:11)", "Attacker: Name[TAG] from Town", "Defender: ...",
// "Outcome of the Battle - Round 2" tables (rows of "300 (-0)" per ship/unit type, icons only) and "Winners: / Losers:". A lost fleet shows
// "Battle for Pacifica (date)" and "Your troops have been reported missing."
const NL = '\u0001';
const toText = (html) => String(html ?? '').replace(/<(br|\/p|\/div|\/tr|\/h\d|\/li|\/table|\/ul)\b[^>]*>/gi, NL).replace(/<\/t[dh]>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&bull;/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/[ \t\r\f\v]+/g, ' ');
const lines = (html) => toText(html).split(NL).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
const DATE = /(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})/;
export const parseGameDate = (s) => { const m = DATE.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +m[6]).getTime() : null; };
// "TheNorthman[TNT]" -> { name, tag }
export const splitName = (s) => { const m = /^(.*?)\s*\[([^\]]*)\]\s*$/.exec(String(s || '').trim()); return m ? { name: m[1].trim(), tag: m[2].trim() } : { name: String(s || '').trim(), tag: '' }; };
const side = (text) => { const m = /^(.*?)\s+from\s+(.+)$/i.exec(text.trim()); return { ...splitName(m ? m[1] : text), town: m ? m[2].trim() : '' }; };
const townFromTitle = (t) => { const m = /\b(?:near|for|at|in|of)\s+(.+?)\s*(?:\(|$)/i.exec(t); return m ? m[1].trim() : ''; };
const tokens = (cells) => { const units = [], lost = []; for (const c of cells) for (const m of String(c).matchAll(/(-)?\s*(\d[\d,.]*)/g)) (m[1] ? lost : units).push(Number(m[2].replace(/[,.]/g, ''))); return { units, lost }; };

export function parseCombatList(html) {
    const rows = [];
    for (const r of String(html ?? '').matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
        const cells = [...r[2].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(c => lines(c[1]).join(' '));
        const di = cells.findIndex(c => DATE.test(c));
        if (di < 0) continue;
        const date = DATE.exec(cells[di])[0], at = parseGameDate(date);
        const ti = cells.findIndex(c => /\[\s*\d+\s*:\s*\d+\s*\]/.test(c));
        const rounds = cells.slice(di + 1).map(c => /^\d+$/.test(c) ? Number(c) : null).find(n => n != null) ?? null;
        const town = ti >= 0 ? cells[ti] : '';
        const m = /^(.*?)\s*\[\s*(\d+)\s*:\s*(\d+)\s*\]/.exec(town);
        const owner = cells.slice(ti >= 0 ? ti + 1 : di + 1).find(c => c && !/^\d+$/.test(c)) || '';
        const icon = (/<img\b[^>]*\b(?:title|alt)="([^"]*)"/i.exec(r[2]) || [])[1] || '';
        rows.push({ date, at, rounds, town: m ? m[1].trim() : town, x: m ? +m[2] : null, y: m ? +m[3] : null, owner: splitName(owner), type: icon, color: (/\b(green|red)\b/i.exec(r[1]) || [])[1]?.toLowerCase() || '', id: (/combatId=(\d+)/.exec(r[0]) || [])[1] || '' });
    }
    return rows;
}

export function parseCombatReport(html) {
    const ls = lines(html);
    if (!ls.length) return null;
    const ti = ls.findIndex(l => DATE.test(l) && /\b(battle|combat|fight|blockade|siege|attack)\b/i.test(l));
    if (ti < 0) return null;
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
    // outcome table rows: name + numbers "300 (-0)"
    let round = 0;
    for (const t of String(html).split(/(?=Outcome of the Battle)/i).slice(1)) {
        round = +((/Round\s*(\d+)/i.exec(t) || [])[1] || round + 1);
        for (const r of t.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
            const cells = [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c => lines(c[1]).join(' '));
            const nm = cells.find(c => /[A-Za-z]/.test(c));
            const nums = cells.filter(c => /^\(?-?\s*\d/.test(c) || c === '-');
            if (!nm || !/\d/.test(nums.join(''))) continue;
            const tk = tokens(nums);
            rep.outcome.push({ round, name: nm, units: tk.units, lost: tk.lost });
        }
    }
    if (!rep.rounds && rep.outcome.length) rep.rounds = Math.max(...rep.outcome.map(o => o.round));
    return rep;
}

// a reply: changeView tuples of the military views. Returns { list, report } (either may be empty/null)
export function parseBattleReply(tuples) {
    if (!Array.isArray(tuples)) return null;
    let out = null;
    for (const t of tuples) {
        if (!(Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /military|combat|battle/i.test(String(t[1][0])) && typeof t[1][1] === 'string')) continue;
        const html = t[1][1], rep = parseCombatReport(html), list = parseCombatList(html);
        if (rep || list.length) out = { view: String(t[1][0]), report: rep, list: rep ? [] : list };
    }
    return out;
}
