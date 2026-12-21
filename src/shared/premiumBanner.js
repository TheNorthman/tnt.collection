// premiumBanner.js: finds the "premium" advertising banner at the top of many views.
// Matched by its stable part (a link whose onclick opens ?view=premium, or the shape of the merchantNavy banner), not by the image URL.
// Pure DOM helper, no game globals. Returns the elements that should be hidden.
export function findPremiumBanners(root) {
    const out = [];
    for (const a of root.querySelectorAll('a[onclick*="view=premium"]')) {
        const wrap = a.parentElement;
        // The banner is a centered div holding only the link; hide the whole div so no gap is left.
        const onlyChild = wrap && wrap.children.length === 1;
        const centered = wrap && wrap.classList && wrap.classList.contains('center');
        out.push(onlyChild && centered ? wrap : a);
    }
    // Second banner (seen 2026-12-21): a centered 60px high div holding one link to ?view=merchantNavy that wraps a single clickable picture.
    // A real merchantNavy link is never alone in such a div, so the shape (div.center > a > img.clickable, fixed height) is the match.
    for (const a of root.querySelectorAll('div.center > a[onclick*="view=merchantNavy"]')) {
        const wrap = a.parentElement;
        const img = a.children && a.children.length === 1 ? a.children[0] : null;
        const tall = wrap && /height:\s*60px/.test((wrap.getAttribute && wrap.getAttribute('style')) || (wrap.style && wrap.style.cssText) || '');
        const clickable = img && img.classList && img.classList.contains('clickable');
        if (wrap && wrap.children.length === 1 && tall && clickable && !out.includes(wrap)) out.push(wrap);
    }
    return out;
}

export function hidePremiumBanners(root) {
    const els = findPremiumBanners(root);
    for (const el of els) el.style.display = 'none';
    return els.length;
}
