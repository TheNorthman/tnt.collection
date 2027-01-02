// intel.js: the numbers behind the Intelligence Center (pure, no DOM).
// Donor rating: in a mine every worker is paid by the donations of the whole island, so a fair share of the donations follows the share
// of the workers. rating = what the player donated / what his worker share would have asked for. 1.0 = fair, 0 = nothing given.
export const STATES = ['?', 'friend', 'neutral', 'enemy'];
export const nextState = (s) => STATES[(STATES.indexOf(s) + 1) % STATES.length] || '?';

// d: one donations entry { amount, total, workers, totalWorkers }. Returns { expected, actual, ratio } or null when it cannot be judged
// (nobody donated yet, or the worker counts are unknown).
export function mineRating(d) {
    if (!d || !(d.total > 0) || !(d.totalWorkers > 0) || !Number.isFinite(d.workers) || !Number.isFinite(d.amount)) return null;
    const expected = d.total * (d.workers / d.totalWorkers);
    if (!(expected > 0)) return null;
    return { expected, actual: d.amount, ratio: d.amount / expected };
}

export function ratingLabel(ratio, actual) {
    if (ratio == null) return { label: 'unknown', kind: 'none' };
    if (!(actual > 0)) return { label: 'Freeloader', kind: 'bad' };
    if (ratio < 0.35) return { label: 'Poor', kind: 'bad' };
    if (ratio < 0.8) return { label: 'Low', kind: 'warn' };
    if (ratio < 1.2) return { label: 'Fair', kind: 'ok' };
    return { label: 'Generous', kind: 'great' };
}

// Over all mines seen for a record (optionally only those on the given island ids): the sum of what he gave against the sum of what
// his worker shares asked for. { ratio, expected, actual, mines: [{key, ratio, expected, actual}], label, kind }
export function donorRating(rec, islandIds = null) {
    const mines = [], unrated = [];
    for (const [key, d] of Object.entries(rec.donations || {})) {
        if (islandIds && !islandIds.has(d.islandId)) continue;
        const r = mineRating(d);
        if (r) mines.push({ key, d, ...r }); else unrated.push({ key, d });
    }
    const expected = mines.reduce((a, m) => a + m.expected, 0), actual = mines.reduce((a, m) => a + m.actual, 0);
    const ratio = expected > 0 ? actual / expected : null;
    return { ratio, expected, actual, mines, unrated, seen: Object.keys(rec.donations || {}).length, ...ratingLabel(ratio, actual) };
}

// The parts of one mine's donation bar: me, then each other player of the same reading, then the rest of the island's total.
// The viewer has a record too, so it is taken out of the donors (me would be counted twice); a donor not seen in the latest reading
// (left the island, no longer followed) is left to the rest, so the parts always add up to the total. mine: islandSummary().mines[kind].
export function mineShares({ d, donors }) {
    const own = d.own ?? donors.find(x => x.self)?.amount ?? 0;
    const others = donors.filter(x => !x.self && !(x.seen < d.seen - 60000));
    const rest = Math.max(0, (d.total || 0) - own - others.reduce((a, x) => a + x.amount, 0));
    return { own, others, rest };
}

// Everything about one island from the stored records: its mines with the donors of each, and the players with towns there.
// kinds: 'wood' and 'tradegood'. Returns { mines: { kind: {d, donors:[{name, amount, workers, ratio}], total, own, ownWorkers} }, players: [rec] }
export function islandSummary(recs, islandId) {
    const mines = {};
    for (const kind of ['wood', 'tradegood']) {
        let meta = null;
        const donors = [];
        for (const r of recs) {
            const d = (r.donations || {})[`${islandId}:${kind}`];
            if (!d) continue;
            meta = meta && meta.seen > d.seen ? meta : d;
            const rt = mineRating(d);
            donors.push({ name: r.name, amount: d.amount || 0, workers: d.workers ?? null, self: !!r.self, seen: d.seen, ratio: rt ? rt.ratio : null, expected: rt ? rt.expected : null });
        }
        donors.sort((a, b) => b.amount - a.amount);
        mines[kind] = meta ? { d: meta, donors } : null;
    }
    const players = recs.filter(r => Object.values(r.towns || {}).some(t => t.islandId === islandId));
    return { mines, players };
}
