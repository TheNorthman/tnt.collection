// researchPlan.js: what is still missing for a research. Pure; the tree comes from static/research.js, the state from the stored
// flags { id: true|false } (true = researched). A research with no flag yet is unknown and is not counted.
// -> { missing: [ids still to research, prerequisites first], points, unknownCost, hours, unknown: n unknown flags }
export function researchPlan(id, flags, tree, points = 0, perHour = 0) {
    const missing = [], seen = new Set();
    let unknown = 0;
    const walk = (rid) => {
        if (seen.has(rid)) return;
        seen.add(rid);
        const r = tree[rid];
        if (!r) return;
        const f = flags?.[rid];
        if (f === true) return;
        if (f === undefined) { unknown++; return; }
        (r.req || []).forEach(walk);
        missing.push(Number(rid));
    };
    walk(String(id));
    const costs = missing.map(m => tree[m]?.cost);
    const total = costs.reduce((a, c) => a + (c || 0), 0);
    const remaining = Math.max(0, total - (points || 0));
    return { missing, points: total, unknownCost: costs.some(c => c === null || c === undefined), unknown, hours: perHour > 0 ? remaining / perHour : null };
}
