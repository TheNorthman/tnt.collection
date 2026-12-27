// deploy.js: pure helpers for stationing own troops in another own town ("Deploy troops", view deployment). No game access, unit tested.
// Real request recorded 2026-12-25 on s62 (Korsør -> Odense, 20 Steam Giants), see docs/architecture/game-mechanics.md "Deploying troops".
export const DEPLOY_KINDS = { army: { type: 'army', fn: 'deployArmy', field: 'cargo_army_' }, fleet: { type: 'fleet', fn: 'deployFleet', field: 'cargo_fleet_' } };

// GET url of the deployment view for a route (the game opens it with POST on the island view; the source town is the one the request names).
export function deployViewUrl({ srcId, dstId, kind = 'army', token }) {
    const q = new URLSearchParams({ view: 'deployment', deploymentType: kind, destinationCityId: String(dstId), backgroundView: 'city', currentCityId: String(srcId), templateView: 'cityDetails', actionRequest: String(token ?? ''), ajax: '1' });
    return `/?${q.toString()}`;
}

// What the view says: destination island id, and per unit code (s308) the most that can be sent (slider maxValue) and its upkeep field value (when the form has one).
export function parseDeployView(reply, kind = 'army') {
    let tuples = reply;
    if (typeof tuples === 'string') { try { tuples = JSON.parse(tuples); } catch { return null; } }
    if (!Array.isArray(tuples)) return null;
    const view = tuples.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /^deployment(Fleet)?$/i.test(String(t[1][0])));   // the fleet form comes as view "deploymentFleet" (seen in the dev.88 report), the army form as "deployment"
    const html = view && typeof view[1][1] === 'string' ? view[1][1] : null;
    if (!html) return null;
    const island = /<input[^>]*\bname="islandId"[^>]*\bvalue="(\d+)"/.exec(html) || /<input[^>]*\bvalue="(\d+)"[^>]*\bname="islandId"/.exec(html);
    const prefix = DEPLOY_KINDS[kind].field;
    const units = {};
    for (const m of html.matchAll(/create_slider\(\{[^}]*?maxValue:\s*(\d+)[^}]*?textfield:\s*["']([a-z_]+)(\d+)["']/g)) {
        if (`${m[2]}` !== prefix) continue;
        units[(kind === 'army' ? 's' : 's') + m[3]] = { max: Number(m[1]), upkeep: null };
    }
    for (const code of Object.keys(units)) {
        const name = `${prefix}${code.slice(1)}_upkeep`;
        const u = new RegExp(`<input[^>]*\\bname="${name}"[^>]*\\bvalue="([^"]*)"`).exec(html) || new RegExp(`<input[^>]*\\bvalue="([^"]*)"[^>]*\\bname="${name}"`).exec(html);
        if (u) units[code].upkeep = u[1];
    }
    return { islandId: island ? island[1] : null, units };
}

// POST body of one deployment, in the order of the recorded request. units: { s308: 20 }, info: parseDeployView result (upkeep fields are repeated as the form has them).
export function buildDeployBody({ srcId, dstId, kind = 'army', units, info, token }) {
    const k = DEPLOY_KINDS[kind];
    const q = new URLSearchParams();
    const put = (a, b) => q.append(a, String(b));
    put('action', 'transportOperations'); put('function', k.fn); put('actionRequest', token ?? '');
    put('islandId', info?.islandId ?? ''); put('destinationCityId', dstId);
    for (const [code, n] of Object.entries(units)) {
        const up = info?.units?.[code]?.upkeep;
        if (up !== null && up !== undefined) put(`${k.field}${code.slice(1)}_upkeep`, up);
        put(`${k.field}${code.slice(1)}`, n);
    }
    put('deploymentType', k.type); put('backgroundView', 'city'); put('currentCityId', srcId); put('templateView', 'deployment'); put('ajax', 1);
    return q.toString();
}

// Cap the wanted counts at what the view allows (and drop zeros). Returns { units, total }.
export function clampUnits(want, info) {
    const units = {}, short = {}; let total = 0;
    for (const [code, n] of Object.entries(want || {})) {
        const max = info?.units?.[code]?.max ?? 0, w = Math.floor(Number(n) || 0);
        const v = Math.max(0, Math.min(w, max));
        if (v > 0) { units[code] = v; total += v; }
        if (w > max) short[code] = { want: w, max };   // the game offers fewer at home than TNT's table said
    }
    return { units, total, short };
}
