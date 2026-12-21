import { tnt } from '../../core/tnt.js';
import { addSaved, removeSaved, savedKeys, normalizeMessage, formatMessages } from '../../shared/savedMessages.js';
// diplomacyInbox: "Save to TNT" in the Diplomatic Advisor inbox.
//  - a button after the bulk "Delete" under the list saves the ticked messages (those not saved yet) into TNT's own storage (tnt.data.storage.savedMessages)
//  - a star in front of the checkbox (first column) marks the saved messages
//  - "TNT saved (n)" opens our own message view inside the Diplomatic Advisor (the game's content is hidden, "Back to Diplomatic Advisor" returns): read, tick, delete, and generate a readable text of the ticked messages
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

// Our own message view: it replaces the content of the Diplomatic Advisor (the game's boxes are hidden, not removed) until "Back to Diplomatic Advisor".
const VIEW = 'tntSavedMessages';
const hostOf = (ib) => document.getElementById('tab_diplomacyAdvisor') || (ib.table.closest('.contentBox01h') || ib.table).parentElement || ib.root;
function hideOthers(host) {
    [...host.children].forEach(el => { if (el.id !== VIEW && el.dataset.tntHid == null) { el.dataset.tntHid = el.style.display || ''; el.style.display = 'none'; } });
}
function closeView() {
    const v = document.getElementById(VIEW);
    if (!v) return;
    const host = v.parentElement;
    v.remove();
    if (host) [...host.children].forEach(el => { if (el.dataset.tntHid != null) { el.style.display = el.dataset.tntHid; delete el.dataset.tntHid; } });
}
const mk = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
function gameButton(label, onClick) {
    const b = mk('a', 'margin-right:6px;cursor:pointer;', label);
    b.className = 'button';
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); onClick(b); });
    return b;
}
function openView() {
    const ib = inbox();
    if (!ib) return;
    closeView();
    const host = hostOf(ib);
    const v = mk('div', 'padding:10px 12px;background:#fdf7dd;border:1px solid #d9c98f;color:#542c0f;font:13px sans-serif;');
    v.id = VIEW;
    const top = mk('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px');
    const title = mk('b', 'font-size:15px');
    top.append(title, gameButton('Back to Diplomatic Advisor', closeView));
    const bar = mk('div', 'margin:6px 0;display:flex;flex-wrap:wrap;gap:4px 0;align-items:center');
    const list = mk('div');
    const out = mk('div', 'display:none;margin-top:8px');
    v.append(top, bar, list, out);
    host.appendChild(v);
    hideOthers(host);
    const picked = new Set();
    const items = () => saved().slice().reverse();
    const draw = () => {
        const all = items();
        for (const k of [...picked]) if (!all.some(m => m.key === k)) picked.delete(k);
        title.textContent = `TNT saved messages (${all.length})`;
        list.textContent = '';
        if (!all.length) { list.textContent = 'Nothing saved yet. Tick messages in the inbox and press Save to TNT.'; return; }
        const head = mk('div', 'display:flex;gap:10px;font-weight:bold;padding:4px 0;border-bottom:1px solid #b8860b');
        head.append(mk('span', 'width:18px'), mk('span', 'width:110px', 'Sender'), mk('span', 'flex:1', 'Subject'), mk('span', 'width:140px', 'Town'), mk('span', 'width:130px', 'Date'));
        list.appendChild(head);
        all.forEach(m => {
            const box = mk('div', 'border-bottom:1px solid #d9c98f;padding:4px 0');
            const line = mk('div', 'display:flex;gap:10px;align-items:center;cursor:pointer');
            const cb = mk('input'); cb.type = 'checkbox'; cb.checked = picked.has(m.key); cb.style.cssText = 'margin:0;width:18px';
            cb.addEventListener('click', (e) => { e.stopPropagation(); if (cb.checked) picked.add(m.key); else picked.delete(m.key); });
            line.append(cb, mk('span', 'width:110px;font-weight:bold', m.sender || '-'), mk('span', 'flex:1', m.subject || '-'), mk('span', 'width:140px', m.town || '-'), mk('span', 'width:130px;opacity:.75', m.date || '-'));
            const body = mk('div', 'display:none;white-space:pre-wrap;margin:6px 0 2px 28px;padding:6px 8px;background:#fff9;border-radius:3px', m.body || '(no text saved)');
            line.addEventListener('click', () => { body.style.display = body.style.display === 'none' ? '' : 'none'; });
            box.append(line, body); list.appendChild(box);
        });
    };
    const chosen = () => items().filter(m => picked.has(m.key));
    const setAll = (on) => { items().forEach(m => on ? picked.add(m.key) : picked.delete(m.key)); draw(); };
    let armed = null;
    bar.append(
        gameButton('Select all', () => setAll(true)),
        gameButton('Select none', () => setAll(false)),
        gameButton('Generate text', (b) => {
            const sel = chosen();
            if (!sel.length) return flash(b, 'Tick messages first', 'Generate text');
            out.textContent = '';
            const ta = mk('textarea', 'width:98%;height:240px;font:12px monospace;box-sizing:border-box;');
            ta.readOnly = true; ta.value = formatMessages(sel);
            const row = mk('div', 'margin-top:4px');
            row.append(
                gameButton('Copy text', (c) => { ta.select(); try { navigator.clipboard.writeText(ta.value); flash(c, 'Copied', 'Copy text'); } catch (e) { flash(c, 'Press Ctrl+C', 'Copy text'); } }),
                gameButton('Close text', () => { out.style.display = 'none'; out.textContent = ''; }));
            out.append(mk('b', '', `Text of ${sel.length} message${sel.length > 1 ? 's' : ''}`), mk('br'), ta, row);
            out.style.display = '';
        }),
        gameButton('Delete selected', (b) => {
            const sel = chosen();
            if (!sel.length) return flash(b, 'Tick messages first', 'Delete selected');
            // a second click within 3 s confirms (no browser dialog)
            if (armed !== b) { armed = b; setLabel(b, `Click again: delete ${sel.length}`); setTimeout(() => { if (armed === b) { armed = null; setLabel(b, 'Delete selected'); } }, 3000); return; }
            armed = null; setLabel(b, 'Delete selected');
            sel.forEach(m => store(removeSaved(saved(), m.key)));
            draw(); refresh();
        }));
    draw();
}

function refresh() {
    const ib = inbox();
    if (!ib) return;
    const open = document.getElementById(VIEW);
    if (open) hideOthers(open.parentElement);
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
        const list = makeButton(proto, `TNT saved (${n})`, openView);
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
                tnt.debug?.probe?.('diplomacy inbox markup', () => {
            const ib = inbox();
            return ib ? { rows: ib.entries.length, idx: ib.idx, hasHeader: !!ib.header, anchor: (() => { const a = bulkAnchor(ib.root, ib.table); return a ? { kind: a.kind, html: a.el.outerHTML.slice(0, 300), parent: a.el.parentElement?.outerHTML?.slice(0, 600) } : null; })(), tableHtml: ib.table.outerHTML.slice(0, 4000) } : 'inbox not open';
        });
        later();
    }
};
tnt.core.modules.register(diplomacyInboxModule);
