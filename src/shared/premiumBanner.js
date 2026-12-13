// premiumBanner.js: finds the "premium" advertising banner at the top of many views.
// Matched by its stable part (a link whose onclick opens ?view=premium), not by the image URL.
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
    return out;
}

export function hidePremiumBanners(root) {
    const els = findPremiumBanners(root);
    for (const el of els) el.style.display = 'none';
    return els.length;
}
