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
