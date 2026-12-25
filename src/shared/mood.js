// mood.js: the game's mood words and smiley pictures (tavern CSS classes outraged, sad, neutral, happy, ecstatic; the Town Hall calls the top state "euphoric").
export const MOOD_FACES = ['outraged', 'sad', 'neutral', 'happy', 'ecstatic'];
// mood word from the Town Hall view -> picture name, or null when it is not one of the known words
export const moodFace = (mood) => {
    const m = String(mood || '').toLowerCase().match(/outraged|sad|neutral|happy|ecstatic|euphoric/);
    return m ? (m[0] === 'euphoric' ? 'ecstatic' : m[0]) : null;
};
// The mood word comes from three places: the Town Hall view, the Tavern view (smiley) and the Museum's Distribute cultural goods list (word per town);
// the newest wins (withMoods). The Tavern view shows the town's smiley and is read again after the wine is set; the Town Hall view gives the satisfaction figure and the mood
// word. The smiley of the Tavern replaces the mood word when it was seen later (or the Town Hall gave none). The Tavern's "Satisfied citizens"
// is a citizen count (seen 2026-12-24: +2,800 while the Town Hall says 20..38), not the Town Hall's satisfaction, so the figure is never taken from it.
export function withMoods(townHall, candidates) {
    let best = townHall && moodFace(townHall.mood) ? { mood: townHall.mood, seenAt: Math.max(Number.isFinite(townHall.seenAt) ? townHall.seenAt : 0, Number.isFinite(townHall.moodAt) ? townHall.moodAt : 0) } : null;
    for (const c of candidates || []) {
        if (!c || !moodFace(c.mood)) continue;
        const at = Number.isFinite(c.seenAt) ? c.seenAt : 0;
        if (!best || at > best.seenAt) best = { mood: c.mood, seenAt: at };
    }
    if (!best || (townHall && best.mood === townHall.mood)) return townHall;
    return { ...(townHall || {}), mood: best.mood };
}
export const withTavernMood = (townHall, tavern) => withMoods(townHall, [tavern]);
export const faceImg = (face, title) => `<img class="tnt_resource_icon" src="/cdn/all/both/smilies/${face}.png" alt="${face}"${title ? ` title="${title}"` : ''}>`;
// The state of the whole empire: the average of the towns' mood faces (outraged 0 .. ecstatic 4), rounded. moods: Town Hall mood words.
// Returns { face, n, counts } (face null when no town's mood is known).
export function empireMood(moods) {
    const counts = {};
    let sum = 0, n = 0;
    for (const m of moods) {
        const f = moodFace(m);
        if (f) { sum += MOOD_FACES.indexOf(f); n++; counts[f] = (counts[f] || 0) + 1; }
    }
    return { face: n ? MOOD_FACES[Math.round(sum / n)] : null, n, counts };
}
// The mood word that goes with a satisfaction figure, learnt from the towns whose figure and word were both read from the game (the game's limits are not
// known to us): the word of the nearest known figure. towns: [{ satisfaction, mood }]. Returns the mood word or null.
export function moodForSatisfaction(sat, towns) {
    if (!Number.isFinite(sat)) return null;
    let best = null;
    for (const t of towns || []) {
        if (!t || !Number.isFinite(t.satisfaction) || !moodFace(t.mood)) continue;
        const d = Math.abs(t.satisfaction - sat);
        if (!best || d < best.d) best = { d, mood: t.mood };
    }
    return best ? best.mood : null;
}
