// tavernView.js: the wine served per hour, as chosen in the Tavern window. The drink list (select#wineAmount, entries like "220 Wine per hour") has the
// current entry selected by the game's script, so it is read from the page, never from the reply text (the option list in the reply has no selected mark;
// real markup recorded 2026-12-24). Returns the number or null when the Tavern window is not on screen.
export function readServedWine(doc = document) {
    const sel = doc.getElementById('wineAmount');
    if (!sel || !sel.selectedOptions || !sel.selectedOptions[0]) return null;
    const m = /([\d.,]+)\s*Wine per hour/i.exec(sel.selectedOptions[0].textContent || '');
    if (!m) return /No wine/i.test(sel.selectedOptions[0].textContent || '') ? 0 : null;
    const n = Number(m[1].replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
}
// true when the click was on the Tavern's "Cheers!" button (markup not recorded: any button-like element with that text or value)
export function isCheersClick(target) {
    const b = target && target.closest && target.closest('input,button,a,.button');
    return !!b && /cheers/i.test((b.value || '') + ' ' + (b.textContent || ''));
}
// The wine's "+2,238 Satisfied citizens" shown in the open Tavern window (span#bonus; the reply's own markup holds a start value that the game's script replaces)
export function readServedBonus(doc = document) {
    const el = doc.getElementById('bonus');
    if (!el) return null;
    const n = Number(String(el.textContent || '').replace(/[^\d.-]/g, ''));
    return Number.isFinite(n) && String(el.textContent || '').trim() !== '' ? n : null;
}
