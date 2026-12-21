// donationBars.js: the mine dialog's "Other players on this island" table: the Actions column is taken over. Its message link moves in front of the flag in the
// Player cell, the column is renamed Share and holds a bar with the player's share of all donations of the island (own row green, others blue).
// The game redraws the dialog when it opens or is reloaded, so a MutationObserver repeats the (idempotent) pass. Presentation DOM only, no game globals.
import { tnt } from '../../core/tnt.js';
import { donationShares, formatShare } from '../../shared/donationShare.js';

let observer = null;
export function decorateDonations(root = document) {
    const cells = [...root.querySelectorAll('tr.avatar td.ownerDonation')];
    if (!cells.length) return;
    const rows = cells.map(td => ({ td, donated: Number(String(td.firstChild?.textContent ?? td.textContent).replace(/\D/g, '')) || 0, own: /\bown\b/.test(td.parentElement.className) }));
    const shares = donationShares(rows);
    rows.forEach((r, i) => {
        const tr = r.td.parentElement, tds = [...tr.children].filter(c => c.tagName === 'TD');
        // the Actions column (last cell of the player's first row): its message link moves in front of the flag in the Player cell, the cell then holds the share bar
        const act = tds.length >= 5 && tds[tds.length - 1] !== r.td ? tds[tds.length - 1] : null;
        if (!act) return;
        const nameTd = (tr.querySelector('.avatarName') || {}).closest ? tr.querySelector('.avatarName').closest('td') : null;
        const msg = act.querySelector('a');
        if (nameTd && nameTd !== act && !nameTd.querySelector('.tntMsgSlot')) {
            // a fixed slot for the message icon (empty on our own row) and one for the flag, so all names start at the same place
            const slot = document.createElement('span'); slot.className = 'tntMsgSlot'; slot.style.cssText = 'display:inline-block;width:17px;vertical-align:middle;text-align:center;';
            if (msg) { msg.classList.add('tntMsgMoved'); msg.style.cssText += ';display:inline-block;vertical-align:middle;zoom:0.65;'; slot.appendChild(msg); }
            nameTd.insertBefore(slot, nameTd.firstChild);
            const flag = [...nameTd.querySelectorAll('img')].find(im => !im.closest('.tntMsgSlot'));
            if (!flag) { const sp = document.createElement('span'); sp.style.cssText = 'display:inline-block;width:22px;'; slot.after(sp); }
        }
        act.style.width = '68px';   // the Share column takes the room the message icon gave up
        const old = r.td.querySelector('.tntDonationShare'); if (old) old.remove();   // an older version drew the bar under the number
        const key = `${r.donated}/${shares[i].toFixed(2)}`;
        let box = act.querySelector('.tntDonationShare');
        if (box && box.dataset.key === key) return;
        if (!box) { box = document.createElement('div'); box.className = 'tntDonationShare'; act.appendChild(box); }
        box.dataset.key = key;
        // a small bar that fits the narrow column: the fill is the share, the figure sits on top
        const pc = Math.max(0, Math.min(100, shares[i])), col = r.own ? '#7cc47c' : '#8fb8e0';
        box.style.cssText = `width:100%;box-sizing:border-box;height:15px;line-height:13px;margin:2px 0 0;border:1px solid #8B6B3D;border-radius:2px;font-size:10px;text-align:center;color:#2b1d0e;overflow:hidden;white-space:nowrap;background:linear-gradient(90deg,${col} ${pc}%,#f3ead0 ${pc}%);`;
        box.title = `${formatShare(shares[i])} of all donations on this island`;
        box.textContent = formatShare(shares[i]);
    });
    // the column header says Share instead of Actions
    [...new Set(rows.map(r => r.td.closest('table')).filter(Boolean))].forEach(table => {
        const th = [...table.querySelectorAll('th')].find(h => /action/i.test(h.textContent));
        if (th && !th.dataset.tntRenamed) { th.dataset.tntRenamed = '1'; th.textContent = 'Share'; th.title = 'Share of all donations on this island (TNT)'; th.style.width = '68px'; }
    });
}
export function watchDonations() {
    if (observer || typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    let timer = null;
    observer = new MutationObserver(() => {
        if (timer) return;
        timer = setTimeout(() => { timer = null; try { decorateDonations(); } catch (e) { tnt.core.debug.warn(`[TNT] donation bars failed: ${e.message}`, 1); } }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });
}
