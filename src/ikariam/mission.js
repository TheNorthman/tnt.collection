// mission.js: pure helpers for the missions against another player's town (Pillage, Occupy, Defend). No game access, unit tested.
// The game's own form is read and sent back field by field, so its hidden fields (action, function, islandId, the upkeep values...) are
// never guessed; TNT only fills in the units and the trade ships. Pillage was recorded on s62 on 2027-01-01 (docs/architecture/game-mechanics.md,
// "Missions against another town"). The view names of the other missions are assumed: a wrong one gives no form and nothing is sent.
// The game's own Actions box pictures (seen 2027-01-01): 50x102, three states of 34: normal, mouse over, greyed out.
export const missionPicture = (key) => `/cdn/all/both/actions/${({ plunder: 'plunder', occupy: 'occupy', defendCity: 'defend', blockade: 'blockade', defendPort: 'defend_port' })[key]}.jpg`;

export const MISSIONS = {
    army: [
        { key: 'plunder', label: 'Pillage' },
        { key: 'occupy', label: 'Occupy town' },
        { key: 'defendCity', label: 'Defend town!' }
    ],
    fleet: [
        { key: 'blockade', label: 'Occupy port' },
        { key: 'defendPort', label: 'Defend port!' }
    ]
};

export function missionViewUrl({ srcId, dstId, view, token }) {
    const q = new URLSearchParams({ view, isMission: '1', destinationCityId: String(dstId), backgroundView: 'city', currentCityId: String(srcId), templateView: 'cityDetails', actionRequest: String(token ?? ''), ajax: '1' });
    return `/?${q.toString()}`;
}

const attr = (tag, name) => { const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag); return m ? m[2] ?? m[3] : null; };
const UNIT = /^cargo_(?:army|fleet)_(\d+)$/;

// What the mission view says: the form's fields in order, per unit (s304) the most that can be sent and its weight, the free trade ships,
// what one carries and whether the town is on another island. null when the reply holds no such mission form.
export function parseMissionView(reply, view) {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return null; } }
    if (!Array.isArray(tuples)) return null;
    const hit = tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && String(t[1][0]).toLowerCase() === String(view).toLowerCase());
    const html = hit && typeof hit[1][1] === 'string' ? hit[1][1] : null;
    if (!html) return null;
    const form = (html.match(/<form\b[\s\S]*?<\/form>/g) || []).find(f => /value\s*=\s*["']transportOperations["']/.test(f));
    if (!form) return null;
    const fields = [];
    for (const m of form.matchAll(/<input\b[^>]*>|<select\b[^>]*>[\s\S]*?<\/select>/g)) {
        const select = /^<select/i.test(m[0]), tag = select ? m[0].slice(0, m[0].indexOf('>') + 1) : m[0];
        const name = attr(tag, 'name'), type = (attr(tag, 'type') || 'text').toLowerCase();
        if (!name || type === 'submit' || type === 'button') continue;
        if ((type === 'radio' || type === 'checkbox') && !/\schecked\b/i.test(tag)) continue;
        let value = attr(tag, 'value') ?? (type === 'checkbox' ? 'on' : '');
        if (select) { const options = m[0].match(/<option\b[^>]*>/g) || []; value = attr(options.find(o => /\sselected\b/i.test(o)) || options[0] || '', 'value') ?? ''; }
        fields.push({ name, value });
    }
    const units = {};
    for (const m of html.matchAll(/create_slider\(\{[^}]*?maxValue:\s*(\d+)[^}]*?textfield:\s*["']cargo_(?:army|fleet)_(\d+)["'][^}]*\}\)/g)) {
        const after = html.slice(m.index + m[0].length, m.index + m[0].length + 300).split('create_slider')[0];
        const weight = /\.weight\s*=\s*([\d.]+)/.exec(after);
        units[`s${m[2]}`] = { max: Number(m[1]), weight: weight ? Number(weight[1]) : 0 };
    }
    // new missionController(freeShips, capacity, journeyTime, usedCapacity, missionTime, minimumDuration, isForeignIsland)
    const c = /new\s+missionController\(\s*(\d+)\s*,\s*(\d+)[^)]*?,\s*(true|false)\s*\)/.exec(html);
    const get = (n) => fields.find(f => f.name === n)?.value ?? null;
    return {
        fields, units,
        destinationCityId: Number(get('destinationCityId')),
        freeShips: c ? Number(c[1]) : 0,
        capacity: c ? Number(c[2]) : 0,
        foreignIsland: c ? c[3] === 'true' : false,
        hasShips: fields.some(f => f.name === 'transporter')
    };
}

// trade ships the units need to get there (the game takes these itself; only extra ones are asked for in the form)
export function shipsNeeded(units, info) {
    if (!info?.foreignIsland || !(info.capacity > 0)) return 0;
    const weight = Object.entries(units || {}).reduce((a, [code, n]) => a + n * (info.units[code]?.weight || 0), 0);
    return Math.ceil(weight / info.capacity);
}

// POST body: the form's fields as it has them, with the chosen units and extra ships
export function buildMissionBody({ srcId, view, units, ships, info, token }) {
    const q = new URLSearchParams();
    for (const { name, value } of info.fields) {
        const unit = UNIT.exec(name);
        q.append(name, name === 'actionRequest' ? token ?? '' : unit ? String(units[`s${unit[1]}`] || 0) : name === 'transporter' ? String(ships || 0) : value);
    }
    for (const [k, v] of Object.entries({ backgroundView: 'city', currentCityId: srcId, templateView: view, ajax: 1 })) q.append(k, String(v));
    return q.toString();
}
