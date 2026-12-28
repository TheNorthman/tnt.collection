// icons.js: the game's own icons for the TNT tooltips, one place for the picture addresses.
// icon(name) gives a small <img> with the word as hover title; if the picture does not load, the img is replaced by the short text.
// Addresses are relative to the game server (checked to exist 2026-12-18), listed in docs/icons.md.
const BASE = '/cdn/all/both/';
export const TNT_ICONS = {
    gold: { src: `${BASE}resources/icon_gold.png`, text: 'gold' },
    upkeep: { src: `${BASE}resources/icon_upkeep.png`, text: 'upkeep' },
    ambrosia: { src: `${BASE}resources/icon_ambrosia_small.png`, text: 'ambrosia' },
    population: { src: `${BASE}resources/icon_population.png`, text: 'pop' },
    citizen: { src: `${BASE}resources/icon_citizen.png`, text: 'free' },
    scientist: { src: `${BASE}characters/scientist.png`, text: 'scientists', h: 18 },   // portrait like the priest (resources/icon_scientist.png exists but shows nothing useful)
    garrisonLand: { src: `${BASE}advisors/military/bang_soldier.png`, text: 'land garrison', h: 18 },   // from the game's CSS .garrisonLimit
    garrisonSea: { src: `${BASE}advisors/military/bang_ship.png`, text: 'sea garrison', h: 18 },   // .garrisonLimitSea
    priest: { src: `${BASE}characters/templer.png`, text: 'priests', h: 18 },   // portrait from the game's temple CSS (.priests)
    warehouse: { src: `${BASE}buildings/y100/warehouse.png`, text: 'warehouse', h: 16 },   // building picture, small
    safe: { src: '//gf2.geo.gfsrv.net/cdnd8/4ff1b6cc9c251b3b07385d7dba64bc.png', text: 'safe', h: 16 },   // "theft security" picture from the game (Ronny, 2026-12-20); a CDN path, not under /cdn/all/both/
    research: { src: `${BASE}resources/icon_research.png`, text: 'research' },
    actionPoints: { src: `${BASE}resources/icon_actionpoints.png`, text: 'action points' },
    time: { src: `${BASE}resources/icon_time.png`, text: 'time' },
    ship: { src: 'https://gf3.geo.gfsrv.net/cdne6/dae19f5400587672a3198c7094c05f.png', text: 'transporters', h: 18 },   // the game's own transporter picture (Ronny, 2026-12-22)
    freighter: { src: 'https://gf3.geo.gfsrv.net/cdn81/01887ed2afbd67b07de9561b5e202d.png', text: 'freighters', h: 18 },
    // no picture of the game known for satisfaction yet: a plain smiley character
    palm: { src: `${BASE}layout/icon-palm.png`, text: 'vacation', h: 16 },   // vacation marker of the island view (.city.vacation .city_state_icon, Ronny 2026-12-27)
    tavern: { src: `${BASE}buildings/y100/tavern.png`, text: 'tavern', h: 16 },   // building picture, checked 2026-12-23
    happy: { src: `${BASE}smilies/happy.png`, text: 'satisfaction', h: 16 }   // the game's own smiley (same pictures as the Happiness column)
};
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// name: key of TNT_ICONS; title: hover text (default: the short text)
export function icon(name, title) {
    const d = TNT_ICONS[name];
    if (!d) return '';
    const t = attr(title || d.text);
    if (d.char) return `<span title="${t}" style="font-size:13px;line-height:1;vertical-align:middle;">${d.char}</span>`;
    return `<img src="${d.src}" alt="${attr(d.text)}" title="${t}" style="height:${d.h || 14}px;width:auto;max-width:100%;object-fit:contain;vertical-align:middle;" onerror="this.replaceWith(document.createTextNode(this.alt))">`;
}

// A town name for tooltips with the picture of the town's trade good in front (like the game lists), e.g. cityLabel(city).
// city: a stored town ({ name, producedTradegood }); fallback: shown when the town has no name yet.
const GOOD_FILE = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };
export function cityLabel(city, fallback = '?', plain = false) {   // plain: the name only (wood tooltips: a luxury good picture there would mislead)
    const name = String((city && city.name) || fallback);
    const good = GOOD_FILE[city && (city.producedTradegood ?? city.tradegood)];
    if (!good || plain) return name;
    return `<img src="${BASE}resources/icon_${good}.png" alt="" style="height:14px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">${name}`;
}
