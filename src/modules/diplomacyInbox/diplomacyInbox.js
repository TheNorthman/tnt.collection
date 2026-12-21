import { tnt } from '../../core/tnt.js';
import { addSaved, removeSaved, savedKeys, normalizeMessage } from '../../shared/savedMessages.js';
// diplomacyInbox: "Save to TNT" in the Diplomatic Advisor inbox.
//  - a button after the bulk "Delete" under the list saves the ticked messages (those not saved yet) into TNT's own storage (tnt.data.storage.savedMessages)
//  - a star in front of the checkbox (first column) marks the saved messages
//  - a second button "TNT saved (n)" opens a list of the saved messages (read, copy, delete)
// The inbox markup has not been recorded yet, so everything is found by shape (rows with a checkbox, header row with "Sender"), never by class names.
// The dev report probe "diplomacy inbox markup" records the real markup. Messages come from other players: only text is stored and shown (textContent).
const ROOT = '#tab_diplomacyAdvisor, #diplomacyAdvisor, #mainview';
const COLS = { sender: /^sender$/i, subject: /^subject$/i, town: /^town$/i, date: /^date$/i };
const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
const saved = () => tnt.data.storage.savedMessages || [];
const store = (list) => { tnt.data.storage.savedMessages = list; tnt.core.storage.save(); };

function inbox() {
    const root = document.querySelector(ROOT);
    if (!root) return null;
    const rows = [...root.querySelectorAll('tr')];
    const entries = rows.filter(r => r.querySelector('input[type="checkbox"]') && r.children.length >= 4 && !r.closest('#tntSavedMessages'));
    if (!entries.length) return null;
    const table = entries[0].closest('table');
    const header = [...table.querySelectorAll('tr')].find(r => r !== entries[0] && /sender/i.test(txt(r)) && /subject/i.test(txt(r)));
    // Column positions count colspans: the real header is "Action" (colspan 2: checkbox + arrow), Sender, Subject, Town, Date over six cells per row.
    const idx = { sender: 2, subject: 3, town: 4, date: 5 };
    if (header) { let at = 0; [...header.children].forEach(c => { for (const k in COLS) if (COLS[k].test(txt(c))) idx[k] = at; at += parseInt(c.getAttribute('colspan'), 10) || 1; }); }
    return { root, table, header, entries, idx };
}

// The message text row under a message row (real markup: <tr class="text ..."><td class="msgText">, hidden until the message is opened)
const bodyRowOf = (row) => { const n = row.nextElementSibling; return n && n.classList.contains('text') && n.querySelector('.msgText') ? n : null; };
// text of the message with line breaks kept (textContent does not see <br>, innerText does not read hidden rows)
function bodyText(row) {
    const td = row && row.querySelector('.msgText');
    if (!td) return '';
    const c = td.cloneNode(true);
    c.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    return c.textContent;
}
function cellAt(row, col) { let at = 0; for (const c of row.children) { if (at === col) return c; at += parseInt(c.getAttribute('colspan'), 10) || 1; } return null; }

function readRow(ib, row) {
    const cell = (k) => txt(cellAt(row, ib.idx[k]));
    return { sender: cell('sender'), subject: cell('subject'), town: cell('town'), date: cell('date'), body: bodyText(bodyRowOf(row)) };
}
// The saved marker is a star in front of the checkbox in the game's first column (Action): an extra table column upset the game's column widths.
function markColumn(ib) {
    const keys = savedKeys(saved());
    ib.entries.forEach(row => {
        const first = row.children[0];
        if (!first) return;
        let star = first.querySelector(':scope > .tntSavedStar');
        if (!star) {
            star = document.createElement('span');
            star.className = 'tntSavedStar';
            star.style.cssText = 'display:inline-block;width:12px;margin-right:2px;color:#b8860b;text-align:center;';
            first.insertBefore(star, first.firstChild);
        }
        const on = keys.has(normalizeMessage(readRow(ib, row)).key), want = on ? '\u2605' : '';
        if (star.textContent !== want) { star.textContent = want; star.title = on ? 'Saved to TNT' : ''; }
    });
}

// Anything that looks like a button: links, buttons, inputs, and plain elements whose only content is the label (the game styles several kinds as buttons)
const buttons = (root) => [...root.querySelectorAll('a, button, input[type="button"], input[type="submit"], .button, [role="button"], span, div, td')]
    .filter(e => !e.closest('#tntSavedMessages, .tntSaveBar') && !e.querySelector('a, button, input, div, td, tr'));
const labelOf = (e) => (e.tagName === 'INPUT' ? e.value : txt(e)) || '';
// The bulk "Delete" under the list (next to "marked as read"): the last "Delete" on the page part (the per message Delete in the Answer/report/Ignore row is above it).
// Fallbacks: the "marked as read" button, then the end of the inbox table.
function bulkAnchor(root, table) {
    const all = buttons(root), last = (re) => all.filter(e => re.test(labelOf(e).trim())).pop() || null;
    const del = last(/^delete$/i);
    if (del) return { el: del, kind: 'delete' };
    const read = last(/^marked as read$/i);
    if (read) return { el: read, kind: 'read' };
    return table ? { el: table, kind: 'table' } : null;
}
const setLabel = (el, t) => { if (el.tagName === 'INPUT') el.value = t; else el.textContent = t; };
function makeButton(from, label, onClick) {
    const b = from.cloneNode(true);
    ['id', 'onclick', 'href', 'name', 'target', 'title'].forEach(a => b.removeAttribute(a));
    if (b.tagName === 'INPUT') b.type = 'button';
    b.classList.add('tntSaveBtn');
    setLabel(b, label);
    b.style.marginLeft = '8px';
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); onClick(b); });
    return b;
}
function flash(btn, text, back) { setLabel(btn, text); setTimeout(() => setLabel(btn, back), 2500); }

function saveSelected(ib, btn) {
    // only the ticked messages; a message that is already saved is skipped (addSaved)
    const rows = ib.entries.filter(r => r.querySelector('input[type="checkbox"]:checked'));
    if (!rows.length) return flash(btn, 'Tick messages first', 'Save to TNT');
    const r = addSaved(saved(), rows.map(row => readRow(ib, row)));
    store(r.list);
    refresh();
    flash(btn, r.added ? `Saved ${r.added}` : 'Already saved', 'Save to TNT');
}

// the list of saved messages
function closePanel() { const p = document.getElementById('tntSavedMessages'); if (p) p.remove(); }
function openPanel() {
    closePanel();
    const p = document.createElement('div');
    p.id = 'tntSavedMessages';
    p.style.cssText = 'position:fixed;z-index:100001;top:8vh;left:50%;transform:translateX(-50%);width:640px;max-width:94vw;max-height:80vh;overflow:auto;background:#fdf7dd;border:2px solid #b8860b;border-radius:6px;box-shadow:0 4px 18px #000a;font:13px sans-serif;color:#542c0f;padding:10px 12px';
    const head = document.createElement('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:15px;margin-bottom:8px';
    const title = document.createElement('span'); head.appendChild(title);
    const x = document.createElement('a'); x.textContent = '\u2715'; x.style.cssText = 'cursor:pointer;padding:0 6px'; x.addEventListener('click', closePanel); head.appendChild(x);
    p.appendChild(head);
    const list = document.createElement('div'); p.appendChild(list);
    const draw = () => {
        const items = saved().slice().reverse();
        title.textContent = `TNT saved messages (${items.length})`;
        list.textContent = '';
        if (!items.length) { list.textContent = 'Nothing saved yet. Open a message in the Diplomatic Advisor and press Save to TNT.'; return; }
        items.forEach(m => {
            const box = document.createElement('div');
            box.style.cssText = 'border-top:1px solid #d9c98f;padding:6px 0';
            const line = document.createElement('div');
            line.style.cssText = 'cursor:pointer;display:flex;gap:10px;flex-wrap:wrap';
            [[m.sender, 'bold'], [m.subject, ''], [m.town, ''], [m.date, 'opacity:.7']].forEach(([t, css]) => { const s = document.createElement('span'); s.textContent = t || '-'; if (css === 'bold') s.style.fontWeight = 'bold'; else if (css) s.style.cssText = css; line.appendChild(s); });
            const body = document.createElement('div');
            body.style.cssText = 'white-space:pre-wrap;margin:6px 0 4px;padding:6px 8px;background:#fff9;border-radius:3px;';
            body.textContent = m.body || '(no text saved: open the message in the inbox and press Save to TNT again)';
            const bar = document.createElement('div'); bar.style.cssText = 'text-align:right';
            const del = document.createElement('a'); del.textContent = 'Delete'; del.style.cssText = 'cursor:pointer;color:#a00;margin-left:12px';
            del.addEventListener('click', () => { store(removeSaved(saved(), m.key)); draw(); refresh(); });
            const cp = document.createElement('a'); cp.textContent = 'Copy'; cp.style.cssText = 'cursor:pointer;color:#036';
            cp.addEventListener('click', () => { try { navigator.clipboard.writeText(`${m.sender} | ${m.subject} | ${m.town} | ${m.date}\n\n${m.body}`); cp.textContent = 'Copied'; } catch (e) { cp.textContent = 'Copy failed'; } });
            bar.append(cp, del);
            body.style.display = 'none'; bar.style.display = 'none';
            line.addEventListener('click', () => { const on = body.style.display === 'none'; body.style.display = on ? '' : 'none'; bar.style.display = on ? '' : 'none'; });
            box.append(line, body, bar); list.appendChild(box);
        });
    };
    draw();
    document.body.appendChild(p);
}

function refresh() {
    const ib = inbox();
    if (!ib) return;
    // dev.33-37 read the columns one cell off (sender empty): those entries are dropped, they can be saved again
    if (saved().some(m => !m.sender)) store(saved().filter(m => m.sender));
    markColumn(ib);
    const anchor = bulkAnchor(ib.root, ib.table);
    if (!anchor) return;
    const del = anchor.el;
    const n = saved().length;
    // Inline after the bulk Delete under the list: the row with the per message buttons (Answer, Delete, report, Ignore) is left alone
    let save = del.nextElementSibling;
    if (!save || !save.classList.contains('tntSaveBtn')) {
        const proto = anchor.kind === 'table' ? Object.assign(document.createElement('a'), { className: 'button' }) : del;
        save = makeButton(proto, 'Save to TNT', (b) => saveSelected(inbox() || ib, b));
        const list = makeButton(proto, `TNT saved (${n})`, openPanel);
        list.classList.add('tntSavedListBtn');
        del.after(save); save.after(list);
    }
    const lb = save.nextElementSibling, want = `TNT saved (${n})`;
    if (lb && lb.classList.contains('tntSavedListBtn') && labelOf(lb) !== want) setLabel(lb, want);
}

export const diplomacyInboxModule = {
    id: 'diplomacyInbox',
    name: 'Diplomacy inbox: Save to TNT',
    init() {
        let timer = null;
        const later = () => { clearTimeout(timer); timer = setTimeout(() => { try { refresh(); } catch (e) { tnt.core.debug.warn(`[TNT] diplomacyInbox failed: ${e && e.message}`, 1); } }, 150); };
        if (typeof MutationObserver !== 'undefined') new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
        tnt.debug?.probe?.('diplomacy inbox markup', () => {
            const ib = inbox();
            return ib ? { rows: ib.entries.length, idx: ib.idx, hasHeader: !!ib.header, anchor: (() => { const a = bulkAnchor(ib.root, ib.table); return a ? { kind: a.kind, html: a.el.outerHTML.slice(0, 300), parent: a.el.parentElement?.outerHTML?.slice(0, 600) } : null; })(), tableHtml: ib.table.outerHTML.slice(0, 4000) } : 'inbox not open';
        });
        later();
    }
};
tnt.core.modules.register(diplomacyInboxModule);
