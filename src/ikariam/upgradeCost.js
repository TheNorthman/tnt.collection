// upgradeCost.js: reads the "Needed for level N" box of a building view (changeView reply, HTML only: the game sends no data for it).
// The box (<div id="buildingUpgrade">) holds the upgrade link (cityId, position), a heading with the level the cost is for,
// one <li class="wood|wine|marble|crystal|sulfur"> per resource (full number in the title attribute) and a time <li>.
// It is also in the reply to an upgrade start, where it already shows the level AFTER the one now building.
// Language independent: only class names, attribute names and digits are used, except the time, kept as the game shows it.
const RESOURCES = ['wood', 'wine', 'marble', 'crystal', 'sulfur'];
const digits = (s) => { const d = String(s ?? '').replace(/\D/g, ''); return d === '' ? null : Number(d); };

// Returns { cityId, position, level, wood, wine, marble, crystal, sulfur, time } (a resource not needed is 0) or null.
export function parseUpgradeCost(html) {
    if (typeof html !== 'string') return null;
    const start = html.indexOf('id="buildingUpgrade"');
    if (start < 0) return null;
    const end = html.indexOf('id="informationSidebar"', start);
    const box = html.slice(start, end > start ? end : start + 6000);
    const link = box.match(/cityId=(\d+)&(?:amp;)?position=(\d+)/);
    const head = box.match(/<h4>([^<]*)<\/h4>\s*<ul class="resources/);
    const level = head ? digits(head[1]) : null;
    if (!link || level === null) return null;
    const out = { cityId: Number(link[1]), position: Number(link[2]), level, wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0, time: null };
    for (const m of box.matchAll(/<li class="(wood|wine|marble|crystal|glass|sulfur)\b[^"]*"([^>]*)>\s*<span class="accesshint">[^<]*<\/span>([^<]*)</g)) {
        const title = m[2].match(/title="([^"]*)"/);
        const n = digits(title ? title[1].split(':').pop() : null) ?? (/[a-zA-Z]/.test(m[3]) ? null : digits(m[3]));
        if (n === null) return null;   // an abbreviated number we can not read exactly: keep nothing rather than a wrong value
        out[m[1] === 'glass' ? 'crystal' : m[1]] = n;
    }
    const time = box.match(/<li class="time">\s*<span class="accesshint">[^<]*<\/span>\s*([^<]*)/);
    out.time = time ? time[1].trim() || null : null;
    return out;
}
export { RESOURCES };
