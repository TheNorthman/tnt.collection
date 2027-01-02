// townViews.js: what each game view says about a town, written into the town's stored record whenever that view is loaded, also when TNT
// fetches it itself (Ronny, 2026-12-30: every view updates its values, then the table is redrawn once). Pure, unit tested.
import { moodForSatisfaction } from './mood.js';

const known = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null && v !== undefined));

// Town Hall view (parseTownHall): its figures, plus the town's population and free citizens. A value the view does not give stays.
export function storeTownHall(city, th, now = Date.now()) {
    if (!city || !th) return false;
    const fresh = known(th), bonus = { ...(city.townHall?.bonus || {}), ...known(th.bonus) };
    const mood = th.mood || moodForSatisfaction(th.satisfaction);
    city.townHall = { ...(city.townHall || {}), ...fresh, bonus, seenAt: now, estimated: false, ...(mood ? { mood, moodAt: now } : {}) };
    if (Number.isFinite(th.occupied)) city.population = th.occupied;
    if (Number.isFinite(th.citizens)) city.citizens = th.citizens;
    return true;
}
