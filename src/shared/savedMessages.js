// savedMessages.js: the list of Diplomatic Advisor messages the player chose to keep ("Save to TNT").
// Pure helpers, no DOM and no game globals. Every field is plain text (other players write these messages, so nothing is stored as HTML).
export const FIELDS = ['sender', 'subject', 'town', 'date', 'body'];
const MAX_BODY = 5000, MAX_FIELD = 300, MAX_ITEMS = 500;

const clean = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);

// Same message, same key: sender, subject, town and date identify it (the game's own message id is not needed).
export function messageKey(m) {
    const s = [m.sender, m.subject, m.town, m.date].map(v => clean(v, MAX_FIELD).toLowerCase()).join('|');
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
}

export function normalizeMessage(m) {
    const body = String(m.body == null ? '' : m.body).replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_BODY);
    const out = { sender: clean(m.sender, MAX_FIELD), subject: clean(m.subject, MAX_FIELD), town: clean(m.town, MAX_FIELD), date: clean(m.date, MAX_FIELD), body };
    out.key = messageKey(out);
    return out;
}

// Adds messages not saved yet (a message already saved keeps its saved time, and gets its body filled in if it was saved without one).
export function addSaved(list, msgs, now = Date.now()) {
    const out = Array.isArray(list) ? list.slice() : [];
    let added = 0;
    msgs.forEach(raw => {
        const m = normalizeMessage(raw);
        if (!m.sender && !m.subject && !m.date) return;
        const i = out.findIndex(x => x.key === m.key);
        if (i >= 0) { if (!out[i].body && m.body) out[i] = { ...out[i], body: m.body }; return; }
        out.push({ ...m, savedAt: now }); added++;
    });
    return { list: out.slice(-MAX_ITEMS), added };
}

export const removeSaved = (list, key) => (Array.isArray(list) ? list : []).filter(x => x.key !== key);
export const savedKeys = (list) => new Set((Array.isArray(list) ? list : []).map(x => x.key));

// A readable text of the given messages (for sending to other players or keeping): one block per message, plain text only.
export function formatMessages(list) {
    const line = '------------------------------------------------------------';
    return (Array.isArray(list) ? list : []).map(m => [
        `From:    ${m.sender || '-'}`,
        `Subject: ${m.subject || '-'}`,
        `Town:    ${m.town || '-'}`,
        `Date:    ${m.date || '-'}`,
        '',
        m.body || '(no text)'
    ].join('\n')).join(`\n\n${line}\n\n`);
}
