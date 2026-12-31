// mood.js: the game's mood words and smiley pictures (tavern CSS classes outraged, sad, neutral, happy, ecstatic; the Town Hall calls the top state "euphoric").
export const MOOD_FACES = ['outraged', 'sad', 'neutral', 'happy', 'ecstatic'];
// mood word from the Town Hall view -> picture name, or null when it is not one of the known words
export const moodFace = (mood) => {
    const m = String(mood || '').toLowerCase().match(/outraged|sad|neutral|happy|ecstatic|euphoric/);
    return m ? (m[0] === 'euphoric' ? 'ecstatic' : m[0]) : null;
};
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
// The mood word that goes with a satisfaction figure, for figures TNT worked out itself. Limits from the Ikariam wiki "Happiness" (growth per hour =
// satisfaction x 0.02); 29 neutral, 79 happy and 739 euphoric were seen in the game. Returns the Town Hall's word, or null without a figure.
export function moodForSatisfaction(sat) {
    if (!Number.isFinite(sat)) return null;
    if (sat >= 300) return 'euphoric';
    if (sat >= 50) return 'happy';
    if (sat >= 0) return 'neutral';
    return sat >= -50 ? 'sad' : 'outraged';
}
