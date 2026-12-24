// transport.js: pure helpers for sending goods between two own towns (no game access, unit tested).
// The request shape was recorded on the test account (capture label "transport-send", 2026-12-18) and is described in
// docs/architecture/game-mechanics.md, section "Sending goods (Transport)".

// cargo_* form field of each resource (wood is called cargo_resource, the luxury goods cargo_tradegood1-4)
export const CARGO_FIELD = { wood: 'cargo_resource', wine: 'cargo_tradegood1', marble: 'cargo_tradegood2', crystal: 'cargo_tradegood3', sulfur: 'cargo_tradegood4' };
export const DEFAULT_SHIP_CAPACITY = 500;
export const FREIGHTER_CAPACITY = 50000;
export const FREIGHTER_SLOWDOWN = 20;   // freighters sail 20 times slower (the game's FREIGHTER_SHIP_BASE_SPEED_FACTOR)

const num = (m) => (m ? Number(m[1]) : null);
const cfgNum = (html, key) => num(new RegExp(`'${key}'\\s*:\\s*(-?[\\d.]+)`).exec(html));

// The game's own journey formula (read from the transport page's script, game-mechanics.md): the fleet speed is the ship speed times the
// world and government bonus (rounded up) times 1/20 for freighters, times 1 + Triton + Poseidon; the Sea Chart Archive bonus scales the
// time; never below the minimum. Returns null when a number is missing.
export function journeySeconds(c, freighter = false) {
    const need = ['distance', 'fleetJourneyTime', 'transporterSpeed', 'worldBonus', 'governmentBonus', 'tritonInjectorLevel', 'poseidonEffect', 'marineChartArchiveBonus', 'minimumJourneyDuration'];
    if (!c || need.some(k => !Number.isFinite(c[k]))) return null;
    const speed = Math.ceil(c.transporterSpeed * c.worldBonus * c.governmentBonus * (freighter ? 1 / FREIGHTER_SLOWDOWN : 1)) * (1 + c.tritonInjectorLevel + c.poseidonEffect);
    return Math.max(Math.ceil(c.distance * c.fleetJourneyTime / speed * c.marineChartArchiveBonus), c.minimumJourneyDuration);
}

// URL of the transport view of one route, as the game asks for it (GET, ajax). The reply is the usual array of [method, params].
export function viewUrl({ srcId, dstId, token }) {
    const q = new URLSearchParams({ view: 'transport', destinationCityId: String(dstId), position: '1', activeTab: 'tabSendTransporter', backgroundView: 'city', currentCityId: String(srcId), templateView: 'port', actionRequest: String(token ?? ''), ajax: '1' });
    return `/?${q.toString()}`;
}

// Read what the transport view says about a route: journey time, free ships, cargo per ship and the hidden form fields.
// reply: the array of [method, params] tuples (or the JSON text). Returns null when it holds no transport view.
const journeySeconds_ = (cfg, fallback) => journeySeconds(cfg, true) ?? fallback * FREIGHTER_SLOWDOWN;

export function parseTransportView(reply) {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return null; } }
    if (!Array.isArray(tuples)) return null;
    const view = tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === 'transport');
    const html = view && typeof view[1][1] === 'string' ? view[1][1] : null;
    if (!html) return null;
    const journeySeconds = num(/'journeyDuration'\s*:\s*([\d.]+)/.exec(html));
    if (!Number.isFinite(journeySeconds)) return null;
    const fields = {};
    for (const m of html.matchAll(/<input[^>]*\bname="(islandId|max_capacity|jetPropulsion)"[^>]*\bvalue="([^"]*)"/g)) fields[m[1]] = m[2];
    const cfg = {};
    ['distance', 'fleetJourneyTime', 'transporterSpeed', 'worldBonus', 'governmentBonus', 'tritonInjectorLevel', 'poseidonEffect', 'marineChartArchiveBonus', 'minimumJourneyDuration'].forEach(k => { cfg[k] = cfgNum(html, k); });
    return {
        journeySeconds,
        freighterJourneySeconds: journeySeconds_(cfg, journeySeconds),
        freeShips: num(/'availableTransporters'\s*:\s*(\d+)/.exec(html)),
        shipCapacity: num(/'maxCapacityPerTransport'\s*:\s*(\d+)/.exec(html)) || DEFAULT_SHIP_CAPACITY,
        loadingSpeed: num(/'loadingSpeed'\s*:\s*([\d.]+)/.exec(html)),
        // large slow freighters (50,000 goods each, 20 times slower, see game-mechanics.md); the form only has their inputs when some are free
        freeFreighters: num(/'freeFreighters'\s*:\s*(\d+)/.exec(html)) ?? 0,
        freighterCapacity: num(/'freighterCapacity'\s*:\s*(\d+)/.exec(html)) || FREIGHTER_CAPACITY,
        hasFreighterInput: /name="usedFreightersShips"/.test(html),
        freighterInputs: [...html.matchAll(/<input[^>]*\b(?:name|id)="([^"]*[Ff]reighter[^"]*)"[^>]*>/g)].map(m => m[0].replace(/\s+/g, ' ')),
        fields
    };
}

// The POST body of one "send goods" order, in the order the game's own form sends it. cargo: { wood, wine, ... } goods per resource.
// ships = merchant ships (`transporters`), freighters = large slow ships (`usedFreightersShips`, only in the form when freighters exist; pass undefined to leave it out).
export function buildTransportBody({ srcId, dstId, cargo, ships, freighters, token, fields = {} }) {
    const q = new URLSearchParams();
    const put = (k, v) => q.append(k, String(v));
    put('action', 'transportOperations'); put('function', 'loadTransportersWithFreight');
    put('destinationCityId', dstId); put('islandId', fields.islandId ?? '');
    ['oldView', 'position', 'avatar2Name', 'city2Name', 'type', 'activeTab'].forEach(k => put(k, ''));
    put('transportDisplayPrice', 0); put('premiumTransporter', 0); put('normalTransportersMax', ships);
    if (freighters !== undefined) put('usedFreightersShips', freighters);
    for (const [res, field] of Object.entries(CARGO_FIELD)) put(field, Math.max(0, Math.floor(Number(cargo?.[res]) || 0)));
    // "capacity" was the form's max_capacity value in the recorded order (meaning not fully understood, see the docs)
    put('capacity', fields.max_capacity ?? 5); put('max_capacity', fields.max_capacity ?? 5); put('jetPropulsion', fields.jetPropulsion ?? 0);
    put('transporters', ships); put('backgroundView', 'city'); put('currentCityId', srcId); put('templateView', 'transport');
    put('currentTab', 'tabSendTransporter'); put('actionRequest', token ?? ''); put('ajax', 1);
    return q.toString();
}

// Read the answer of a send: the game says "provideFeedback" with type 10 for success; anything else is a refusal.
export function parseSendReply(reply) {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return { ok: false, text: 'unreadable reply' }; } }
    if (!Array.isArray(tuples)) return { ok: false, text: 'unreadable reply' };
    const fb = tuples.find(t => Array.isArray(t) && t[0] === 'provideFeedback');
    const list = fb && Array.isArray(fb[1]) ? fb[1] : [];
    const text = list.map(x => x && x.text).filter(Boolean).join(' ');
    const key = list.map(x => x && x.locakey).filter(Boolean).join(' ');
    const ok = list.length > 0 && list.every(x => x && x.type === 10);
    // refused because the request token was outdated (the order was NOT carried out), or no feedback at all (a bare updateGlobalData)
    const badToken = !ok && (/WRONG_REQUEST_ID/i.test(key) || list.length === 0);
    return { ok, text: text || 'no answer from the game', key, badToken };
}

// Every reply carries the next actionRequest token in updateGlobalData (the server wants the newest one).
export function replyToken(text) {
    try {
        const a = JSON.parse(text);
        const g = Array.isArray(a) && a.find(x => Array.isArray(x) && x[0] === 'updateGlobalData');
        const t = g && g[1] && g[1].actionRequest;
        return typeof t === 'string' && t ? t : null;
    } catch (e) { return null; }
}
