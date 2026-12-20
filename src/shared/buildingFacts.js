// buildingFacts.js: figures from the text of four building views (recorded from the live game 2026-12-20, see game-mechanics.md "Building views"):
// temple (faith, conversion), blackMarket (tax, offer slots), branchOffice = Trading Post (storage capacity), embassy (diplomacy points).
// text: the visible text of the page while the view is open. Returns an object (only what was found) or null.
const num = (s) => Number(String(s).replace(/,/g, ''));
export function parseBuildingText(view, text) {
    const t = String(text || '').replace(/\s+/g, ' ');
    const take = (re) => { const m = re.exec(t); return m ? m : null; };
    const out = {};
    if (view === 'temple') {
        let m;
        if ((m = take(/Island faith percentage is ([\d.]+)\s*%/))) out.islandFaith = num(m[1]);
        if ((m = take(/Conversion rate of your population:\s*([\d.]+)\s*%/))) out.conversion = num(m[1]);
        if ((m = take(/Faith Barometer\s*(\d+)/))) out.barometer = num(m[1]);
    } else if (view === 'blackMarket') {
        let m;
        if ((m = take(/Tax break:\s*([\d.]+)\s*%/))) out.tax = num(m[1]);
        if ((m = take(/Offer units\s*(\d+)\s*\/\s*(\d+)/))) { out.offers = num(m[1]); out.offerSlots = num(m[2]); }
    } else if (view === 'branchOffice') {
        const m = take(/Current storage capacity\s*:\s*([\d,]+)/);
        if (m) out.storage = num(m[1]);
    } else if (view === 'embassy') {
        const m = take(/Diplomacy Points\s*:\s*(\d+)/);
        if (m) out.diplomacyPoints = num(m[1]);
    }
    return Object.keys(out).length ? out : null;
}

// Own Offers tab of the Trading Post (view branchOfficeOwnOffers): one row per resource with Buy/Sell, amount, price per piece and the
// allowed price range ("4 - 11"). The markup was not recorded, so rows are found as table rows holding a <select> and two <input>s;
// the resource comes from the row's picture (wood/wine/marble/crystal/sulfur) or, failing that, from the row order.
// root: the element or document to look in. Returns { offers: [{ resource, type, amount, price, min, max }], reservedGold } or null.
const ORDER = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
export function parseOffers(root, text) {
    if (!root || !root.querySelectorAll) return null;
    const offers = [];
    root.querySelectorAll('tr').forEach(tr => {
        const sel = tr.querySelector('select'), ins = tr.querySelectorAll('input');
        if (!sel || !ins || ins.length < 2) return;
        const img = tr.querySelector('img');
        const key = /(wood|wine|marble|crystal|glass|sulphur|sulfur)/i.exec(img?.getAttribute?.('src') || img?.src || tr.innerHTML?.slice(0, 600) || '');
        const resource = key ? (/glass/i.test(key[1]) ? 'crystal' : /sulphur/i.test(key[1]) ? 'sulfur' : key[1].toLowerCase()) : ORDER[offers.length];
        const range = /(\d+)\s*-\s*(\d+)\s*$/.exec(String(tr.textContent || '').replace(/\s+/g, ' ').trim());
        const type = String(sel.selectedOptions?.[0]?.textContent || sel.value || '').trim();
        offers.push({ resource, type, amount: num(ins[0].value), price: num(ins[1].value), min: range ? num(range[1]) : null, max: range ? num(range[2]) : null });
    });
    if (!offers.length) return null;
    const g = /Reserved gold for acquisitions:\s*([\d,]+)/.exec(String(text || '').replace(/\s+/g, ' '));
    return { offers, reservedGold: g ? num(g[1]) : null };
}
