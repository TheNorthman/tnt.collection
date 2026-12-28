// townNews.js: reads finished unit production from the Mayor's Town News (view tradeAdvisor, markup seen 2026-12-25 on a premium account).
// Row: <tr><td class="city">..</td><td ..><a href="?view=city&cityId=13200">Århus</a></td><td class="date"> 25.12.2026 15:34 </td>
//   <td class="subject"> Unit production has been completed in the following building: <a ..>Barracks</a>
//   <div class="armyListItem army_small normal s308" title="Steam Giant"><div class="amount">20</div></div> ...</td></tr>
// Ships (Shipyard) are assumed to use the same pattern with "fleetListItem ... sNNN": markup not recorded.
// Dates are the game's server time without a zone. Returns [{ cityId, date: 'dd.mm.yyyy hh:mm', y, mo, d, h, mi, army: {code:n}, fleet: {code:n} }].
const num = (s) => parseInt(String(s).replace(/[^\d]/g, ''), 10) || 0;

export function parseUnitProduction(html) {
    if (typeof html !== 'string') return [];
    const out = [];
    for (const tr of html.split(/<tr\b/i).slice(1)) {
        if (!/Unit production has been completed/i.test(tr)) continue;
        const city = /cityId=(\d+)/.exec(tr), dt = /class="date"[^>]*>\s*(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/.exec(tr);
        if (!city || !dt) continue;
        const army = {}, fleet = {};
        for (const m of tr.matchAll(/class="(army|fleet)ListItem[^"]*?\b(s\d{3})\b[^"]*"[^>]*>\s*<div class="amount">([\d.,\s]+)</g)) {
            const into = m[1] === 'army' ? army : fleet;
            into[m[2]] = (into[m[2]] || 0) + num(m[3]);
        }
        if (!Object.keys(army).length && !Object.keys(fleet).length) continue;
        out.push({ cityId: city[1], date: `${dt[1]}.${dt[2]}.${dt[3]} ${dt[4]}:${dt[5]}`, y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5], army, fleet });
    }
    return out;
}

// Server clock text ("25.12.2026 15:34:22 CET", the game's top bar) -> offset of the server time from UTC in ms, rounded to 30 min; null when unreadable.
export function serverOffsetMs(text, now = Date.now()) {
    const m = /(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/.exec(String(text || ''));
    if (!m) return null;
    const wall = Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +m[6]);
    return Math.round((wall - now) / 1800000) * 1800000;
}

export const eventMs = (e, offsetMs) => Date.UTC(e.y, e.mo - 1, e.d, e.h, e.mi) - offsetMs;

// Cinetheatre bonus rows of the Town News (markup text seen 2026-12-25, screenshot; the tr markup is assumed to be like the other rows):
// "You have activated a bonus in the Cinetheater: Building material production + 10 % for 12 hrs" / "... Luxury Resource Bonus + 10 % for 12 hrs".
// Returns [{ cityId, kind: 'wood' | 'tradegood', pct, hours, y, mo, d, h, mi }] (the date is when the bonus was activated, server time).
export function parseBonusNews(html) {
    if (typeof html !== 'string') return [];
    const out = [];
    for (const tr of html.split(/<tr\b/i).slice(1)) {
        if (!/activated a bonus in the Cinetheater/i.test(tr)) continue;
        const city = /cityId=(\d+)/.exec(tr), dt = /class="date"[^>]*>\s*(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/.exec(tr);
        const text = tr.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
        const b = /(Building material|Luxury)[^+]*\+\s*(\d+)\s*%\s*for\s*(\d+)\s*hrs?/i.exec(text);
        if (!city || !dt || !b) continue;
        out.push({ cityId: city[1], kind: /^Building/i.test(b[1]) ? 'wood' : 'tradegood', pct: +b[2], hours: +b[3], y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5] });
    }
    return out;
}

// Occupation rows of the Town News (text seen in Ronny's screenshot 2026-12-28; the tr markup is assumed to be like the other rows, only the text is used):
// "The city GAL02-M, that is on your island, has been occupied by troops from Bronce." and
// "The port of GAL02-M, which is on your island, has been occupied by a fleet from Transmutation."
// The news names the TOWN the attackers came from, not the player. Returns [{ cityId, kind: 'land' | 'sea', town (occupied), from (attacker town), date, y, mo, d, h, mi }].
export function parseOccupationNews(html) {
    if (typeof html !== 'string') return [];
    const out = [];
    for (const tr of html.split(/<tr\b/i).slice(1)) {
        if (!/has been occupied by/i.test(tr)) continue;
        const text = tr.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
        const m = /The (city|port of)\s+(.+?),\s+(?:that|which) is on your (?:own )?island,\s+has been occupied by (troops|a fleet) from\s+(.+?)\.(?:\s|$)/i.exec(text);
        const dt = /(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/.exec(text), city = /cityId=(\d+)/.exec(tr);
        if (!m || !dt) continue;
        out.push({ cityId: city ? city[1] : null, kind: /fleet/i.test(m[3]) || /port/i.test(m[1]) ? 'sea' : 'land', town: m[2].trim(), from: m[4].trim(), date: `${dt[1]}.${dt[2]}.${dt[3]} ${dt[4]}:${dt[5]}`, y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5] });
    }
    return out;
}
