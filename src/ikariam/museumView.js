// museumView.js: the Museum's "Distribute cultural goods" tab lists every own town with a smiley and its mood word (neutral, euphoric, ...),
// seen 2026-12-24 (screenshot). Markup not recorded: the view's text is read, each mood word is paired with the last own town name before it.
// reply: the array of [method, params]; ownNames: names of the own towns. Returns [{ town, mood }] or null when the view is not in the reply.
const MOODS = 'outraged|sad|neutral|happy|ecstatic|euphoric';
const esc = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function parseMuseumMoods(reply, ownNames) {
    if (!Array.isArray(reply) || !Array.isArray(ownNames) || !ownNames.length) return null;
    let html = null;
    for (const t of reply) if (Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && typeof t[1][1] === 'string' && /cultural goods/i.test(t[1][1])) { html = t[1][1]; break; }
    if (!html) return null;
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    const names = [...ownNames].filter(Boolean).sort((a, b) => b.length - a.length);
    const events = [];
    const nameRe = new RegExp(`(?<![\\w])(${names.map(esc).join('|')})(?![\\w])`, 'g'), moodRe = new RegExp(`\\b(${MOODS})\\b`, 'gi');
    let m;
    while ((m = nameRe.exec(text))) events.push({ pos: m.index, kind: 'name', v: m[1] });
    while ((m = moodRe.exec(text))) events.push({ pos: m.index, kind: 'mood', v: m[1].toLowerCase() });
    events.sort((a, b) => a.pos - b.pos);
    const out = [], used = new Set();
    let last = null;
    for (const e of events) {
        if (e.kind === 'name') { last = e.v; continue; }
        if (last && !used.has(last)) { out.push({ town: last, mood: e.v }); used.add(last); }
    }
    return out.length ? out : null;
}
