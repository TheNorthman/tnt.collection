// museumView.js: the Museum's "Distribute cultural goods" tab lists every own town with a slider, the number of cultural treaties given to it
// (an input, "(max N)" beside it), a smiley and its mood word (neutral, euphoric, ...), seen 2026-12-24 (screenshot). It also says "You have a total
// of 188 cultural goods treaties". Markup not recorded: the view's text is read (input values are turned into [[n]] first); the figures after a
// town name belong to that town until the next own town name.
// reply: the array of [method, params]; ownNames: names of the own towns.
// Returns { towns: [{ town, mood, treaties, max }], total } or null when the view is not in the reply.
const MOODS = 'outraged|sad|neutral|happy|ecstatic|euphoric';
const esc = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function parseMuseumMoods(reply, ownNames) {
    if (!Array.isArray(reply) || !Array.isArray(ownNames) || !ownNames.length) return null;
    let html = null;
    for (const t of reply) if (Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && typeof t[1][1] === 'string' && /cultural goods/i.test(t[1][1])) { html = t[1][1]; break; }
    if (!html) return null;
    const text = html.replace(/<input\b[^>]*\bvalue="(\d+)"[^>]*>/gi, ' [[$1]] ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    const names = [...ownNames].filter(Boolean).sort((a, b) => b.length - a.length);
    const events = [];
    const add = (re, kind, f) => { let m; while ((m = re.exec(text))) events.push({ pos: m.index, kind, v: f(m) }); };
    add(new RegExp(`(?<![\\w])(${names.map(esc).join('|')})(?![\\w])`, 'g'), 'name', (m) => m[1]);
    add(new RegExp(`\\b(${MOODS})\\b`, 'gi'), 'mood', (m) => m[1].toLowerCase());
    add(/\[\[(\d+)\]\]/g, 'num', (m) => Number(m[1]));
    add(/\(\s*max\s+(\d+)\s*\)/gi, 'max', (m) => Number(m[1]));
    events.sort((a, b) => a.pos - b.pos);
    const rows = [], used = new Set();
    let cur = null, lastNum = null;
    for (const e of events) {
        if (e.kind === 'name') { cur = used.has(e.v) ? null : { town: e.v, mood: null, treaties: null, max: null }; if (cur) { used.add(e.v); rows.push(cur); } lastNum = null; continue; }
        if (!cur) continue;
        if (e.kind === 'num') lastNum = e.v;
        else if (e.kind === 'max' && cur.max === null) { cur.max = e.v; if (lastNum !== null && cur.treaties === null) cur.treaties = lastNum; }
        else if (e.kind === 'mood' && cur.mood === null) cur.mood = e.v;
    }
    const towns = rows.filter(r => r.mood !== null || r.treaties !== null);
    const tm = /total of ([\d,]+) cultural goods/i.exec(text);
    return towns.length ? { towns, total: tm ? Number(tm[1].replace(/,/g, '')) : null } : null;
}
