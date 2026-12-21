// fleetView.js: reads the Trade Fleet view (changeView "merchantNavy") into a list of transports on their way. Pure, no game access.
// Markup recorded 2026-12-19 on a real account, see docs/architecture/game-mechanics.md "Trade Fleet view". One fleet = a
// <tr class="eventRow"> (ships, mission, start, target, arrival) followed by <tr class="alt"> with the cargo; the arrival
// countdown of each fleet is in the page script as getCountdown({enddate, currentdate, el: "eta<id>"}) (server seconds).
const GOODS = [['wood', /wood|building|timber|material/i], ['wine', /wine/i], ['marble', /marble/i], ['crystal', /crystal|glass/i], ['sulfur', /sul(?:f|ph)ur/i]];
export const goodKey = (name) => (GOODS.find(([, re]) => re.test(name)) || [null])[0];

const decode = (s) => String(s ?? '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;|&#34;/g, '"').replace(/&#0?39;/g, "'").trim();
const cityOf = (html, cls) => {
    const m = new RegExp(`<td class="${cls}">[\\s\\S]*?cityId=(\\d+)[^>]*>([^<]*)</a>`).exec(html);
    return m ? { id: Number(m[1]), name: decode(m[2]) } : null;
};

// town without an id (troop rows, markup unknown): the first text in the cell
const nameOf = (html, cls) => {
    const m = new RegExp(`<td class="${cls}">([\\s\\S]*?)</td>`).exec(html);
    const t = m ? decode(m[1].replace(/<[^>]*>/g, ' ').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ')) : '';
    return t ? { id: null, name: t } : null;
};

// "2h 11m", "6m 14s", "1d 3h": the arrival text of the view (minute or second resolution), used when the page script has no countdown
export function textSeconds(text) {
    if (!text) return null;
    let sec = 0, found = false;
    for (const m of String(text).matchAll(/(\d+)\s*([dhms])/g)) { found = true; sec += Number(m[1]) * { d: 86400, h: 3600, m: 60, s: 1 }[m[2]]; }
    return found ? sec : null;
}

// Returns { fleets: [...] } or null when the HTML has no Trade Fleet table. Each fleet:
// { eventId, mission, missionTitle, returning, loading, ships: {transport, premium, freighter}, from, to, owner, endsIn (seconds from the reply), cargo: {wood: n, ...}, unknownGoods }
// `to` is where the cargo ends up: the start town while the ships return home (a bought load), else the target.
export function parseFleetView(html) {
    if (typeof html !== 'string' || !/class="eventRow"/.test(html)) return html && /id="mainview"/.test(html) && /Trade Fleet|merchantNavy|table01/.test(html) ? { fleets: [] } : null;
    const countdowns = {};
    // every getCountdown({...}) call, read field by field so spacing, quotes and field order do not matter
    for (const call of html.matchAll(/getCountdown\s*\(([^)]*)\)/g)) {
        const end = /enddate["']?\s*:\s*["']?(\d+)/.exec(call[1]), cur = /currentdate["']?\s*:\s*["']?(\d+)/.exec(call[1]), el = /\bel["']?\s*:\s*["']?(eta\d+)/.exec(call[1]);
        if (end && cur && el) countdowns[el[1]] = Number(end[1]) - Number(cur[1]);
    }
    const fleets = [];
    // The view has two sections, "Troop transports" and "Goods transports" (a heading each, screenshot 2026-12-21). A fleet belongs to
    // the last heading before its row. The troop markup itself is not recorded yet, so everything about it is read tolerantly.
    const headings = [...html.matchAll(/Troop transports|Goods transports/gi)].map(m => ({ at: m.index, troops: /^troop/i.test(m[0]) }));
    let pos = 0;
    for (const chunk of html.split(/<tr class="eventRow">/).slice(1)) {
        pos = html.indexOf(chunk, pos); const before = headings.filter(h => h.at < pos).pop(); pos += 1;
        const troops = !!(before && before.troops);
        const ships = {};
        for (const m of chunk.matchAll(/ship_(transport|premium_transport|freighter) icon40"><\/span><\/td>\s*<td>(\d+)<\/td>/g)) ships[m[1] === 'premium_transport' ? 'premium' : m[1]] = Number(m[2]);
        const mission = /mission_icon (\w+)"\s*title="([^"]*)"/.exec(chunk);
        const from = cityOf(chunk, 'source') || (troops ? nameOf(chunk, 'source') : null), target = cityOf(chunk, 'target') || (troops ? nameOf(chunk, 'target') : null);
        if (!from || !target) continue;
        const owner = /<td class="target">[\s\S]*?receiverId=(\d+)[^>]*>\(([^)]*)\)/.exec(chunk);
        const etaId = (/\bid\s*=\s*["'](eta\d+)["']/.exec(chunk) || [])[1];
        const returning = /<td class="returning">/.test(chunk);
        const cargo = {}, seen = new Set(); let unknownGoods = 0;
        let units = null;
        if (troops) {   // "9385 / 9920": soldiers on board / room; per unit type from the icon titles ("N Name") when there are any
            const load = /([\d.,]+)\s*\/\s*([\d.,]+)/.exec(chunk.replace(/<[^>]*>/g, ' '));
            const byUnit = {};
            for (const m of chunk.matchAll(/title="([\d.,]+) ([^"]+)"/g)) byUnit[decode(m[2])] = Number(m[1].replace(/[.,]/g, ''));
            const num = (x) => Number(String(x).replace(/[.,]/g, ''));
            units = { count: load ? num(load[1]) : Object.values(byUnit).reduce((a, b) => a + b, 0), capacity: load ? num(load[2]) : null, byUnit };
            const n = /<td[^>]*>\s*(\d+)\s*(?:<|\s)/.exec(chunk); if (n && !ships.transport && !ships.freighter && !ships.premium) ships.transport = Number(n[1]);
        }
        const payload = troops ? null : /<div class="payload">([\s\S]*?)<\/div>/.exec(chunk);
        if (payload) for (const m of payload[1].matchAll(/title="([\d.,]+) ([^"]+)"/g)) {
            if (seen.has(m[0])) continue;   // one icon per ~500 goods, all with the same title
            seen.add(m[0]);
            const key = goodKey(decode(m[2])), n = Number(m[1].replace(/[.,]/g, ''));
            if (key) cargo[key] = (cargo[key] || 0) + n; else unknownGoods += n;
        }
        fleets.push({
            eventId: Number((/eventId=(\d+)/.exec(chunk) || [])[1] || (etaId || '').replace('eta', '')) || null,
            mission: mission ? mission[1] : null, missionTitle: mission ? decode(mission[2]) : '',
            troops, units, returning, loading: /\(loading\)/i.test(chunk) || /loading/i.test(mission ? mission[2] : ''),
            ships: { transport: ships.transport || 0, premium: ships.premium || 0, freighter: ships.freighter || 0 },
            from, to: returning ? from : target, other: returning ? target : from, owner: owner ? decode(owner[2]) : null,
            endsIn: etaId in countdowns ? countdowns[etaId] : textSeconds((new RegExp(`id\\s*=\\s*["']${etaId}["'][^>]*>([^<]*)<`).exec(chunk) || [])[1]), cargo, unknownGoods
        });
        if (troops) fleets[fleets.length - 1].raw = chunk.replace(/\s+/g, ' ').slice(0, 900);   // markup sample for the dev report (troop markup not recorded yet)
        if (fleets[fleets.length - 1].endsIn === null) { const i = chunk.indexOf('eta'); fleets[fleets.length - 1].etaRaw = JSON.stringify(chunk.slice(Math.max(0, i - 60), i + 240)); }   // diagnostics for the dev report: the markup around the arrival cell
    }
    return { fleets };
}
