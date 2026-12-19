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

// Returns { fleets: [...] } or null when the HTML has no Trade Fleet table. Each fleet:
// { eventId, mission, missionTitle, returning, loading, ships: {transport, premium, freighter}, from, to, owner, endsIn (seconds from the reply), cargo: {wood: n, ...}, unknownGoods }
// `to` is where the cargo ends up: the start town while the ships return home (a bought load), else the target.
export function parseFleetView(html) {
    if (typeof html !== 'string' || !/class="eventRow"/.test(html)) return html && /id="mainview"/.test(html) && /Trade Fleet|merchantNavy|table01/.test(html) ? { fleets: [] } : null;
    const countdowns = {};
    for (const m of html.matchAll(/getCountdown\(\{\s*enddate:\s*'?(\d+)'?,\s*currentdate:\s*'?(\d+)'?,\s*el:\s*["'](eta\d+)["']/g)) countdowns[m[3]] = Number(m[1]) - Number(m[2]);
    const fleets = [];
    for (const chunk of html.split(/<tr class="eventRow">/).slice(1)) {
        const ships = {};
        for (const m of chunk.matchAll(/ship_(transport|premium_transport|freighter) icon40"><\/span><\/td>\s*<td>(\d+)<\/td>/g)) ships[m[1] === 'premium_transport' ? 'premium' : m[1]] = Number(m[2]);
        const mission = /mission_icon (\w+)"\s*title="([^"]*)"/.exec(chunk);
        const from = cityOf(chunk, 'source'), target = cityOf(chunk, 'target');
        if (!from || !target) continue;
        const owner = /<td class="target">[\s\S]*?receiverId=(\d+)[^>]*>\(([^)]*)\)/.exec(chunk);
        const etaId = (/<span id="(eta\d+)">/.exec(chunk) || [])[1];
        const returning = /<td class="returning">/.test(chunk);
        const cargo = {}, seen = new Set(); let unknownGoods = 0;
        const payload = /<div class="payload">([\s\S]*?)<\/div>/.exec(chunk);
        if (payload) for (const m of payload[1].matchAll(/title="([\d.,]+) ([^"]+)"/g)) {
            if (seen.has(m[0])) continue;   // one icon per ~500 goods, all with the same title
            seen.add(m[0]);
            const key = goodKey(decode(m[2])), n = Number(m[1].replace(/[.,]/g, ''));
            if (key) cargo[key] = (cargo[key] || 0) + n; else unknownGoods += n;
        }
        fleets.push({
            eventId: Number((/eventId=(\d+)/.exec(chunk) || [])[1] || (etaId || '').replace('eta', '')) || null,
            mission: mission ? mission[1] : null, missionTitle: mission ? decode(mission[2]) : '',
            returning, loading: /\(loading\)/i.test(chunk) || /loading/i.test(mission ? mission[2] : ''),
            ships: { transport: ships.transport || 0, premium: ships.premium || 0, freighter: ships.freighter || 0 },
            from, to: returning ? from : target, other: returning ? target : from, owner: owner ? decode(owner[2]) : null,
            endsIn: etaId in countdowns ? countdowns[etaId] : null, cargo, unknownGoods
        });
    }
    return { fleets };
}
