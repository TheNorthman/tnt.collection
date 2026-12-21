// donationBars.js: the mine dialog's "Other players on this island" table gets a bar under each player's Donated number showing the
// player's share of all donations of the island (own row green, others blue). The game redraws the dialog when it opens or is reloaded,
// so a MutationObserver repeats the (idempotent) pass. Presentation DOM only, no game globals.
import { tnt } from '../../core/tnt.js';
import { bar } from '../../shared/tipFormat.js';
import { donationShares, formatShare } from '../../shared/donationShare.js';

let observer = null;
export function decorateDonations(root = document) {
    const cells = [...root.querySelectorAll('tr.avatar td.ownerDonation')];
    if (!cells.length) return;
    const rows = cells.map(td => ({ td, donated: Number(String(td.firstChild?.textContent ?? td.textContent).replace(/\D/g, '')) || 0, own: /\bown\b/.test(td.parentElement.className) }));
    const shares = donationShares(rows);
    rows.forEach((r, i) => {
        const key = `${r.donated}/${shares[i].toFixed(2)}`;
        let box = r.td.querySelector('.tntDonationShare');
        if (box && box.dataset.key === key) return;
        if (!box) { box = document.createElement('div'); box.className = 'tntDonationShare'; r.td.appendChild(box); }
        box.dataset.key = key;
        box.style.cssText = 'width:96px;margin:2px 0 0 auto;';
        box.title = `${formatShare(shares[i])} of all donations on this island`;
        box.innerHTML = bar({ pct: shares[i], label: formatShare(shares[i]), kind: r.own ? 'ok' : 'info' });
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
