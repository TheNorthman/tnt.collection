// happiness.js: a town's happiness from the stored sightings (src/ikariam/facts.js). Pure, unit tested.
// The satisfaction figure is exact when it was read (Town Hall, premium Citizens tab). When the wine bonus was seen to change after that, the figure
// moves by the difference (proven, game-mechanics.md "Satisfaction follows the wine") and is marked estimated until the game shows it again.
// The same for the cultural treaties (`culture`: satisfaction they give, meta.treatyBonus = what the figure was read with): goods moved in the
// Museum move the figure at once.
// The smiley is the newest word the game gave; when the figure is newer than the word, the word that goes with the figure (assumed limits).
import { moodFace, moodForSatisfaction } from './mood.js';

const SAME_MOMENT_MS = 5000;   // a smiley and a figure of one action arrive in replies a moment apart

export function happinessOf({ satisfaction: s, mood: m, bonus: b, culture: c, growth: g } = {}) {
    let value = s ? s.value : null, at = s ? s.at : 0, estimated = !!s?.meta?.estimated;
    const seen = s?.meta?.wineBonus;
    if (s && b && Number.isFinite(seen) && b.at > s.at && b.value !== seen) { value = s.value + b.value - seen; at = b.at; estimated = true; }
    const had = s?.meta?.treatyBonus;
    if (s && c && Number.isFinite(had) && c.at > s.at && c.value !== had) { value += c.value - had; at = Math.max(at, c.at); estimated = true; }
    let mood = m ? m.value : null, moodEstimated = false;
    if (value !== null && at > (m ? m.at : 0) + SAME_MOMENT_MS) {
        const word = moodForSatisfaction(value);
        if (moodFace(word) !== moodFace(mood)) { mood = word; moodEstimated = true; }
    }
    if (value === null && mood === null && !g) return null;
    return { satisfaction: value, estimated, mood, moodEstimated, growth: g ? g.value : null, treatyBonus: c ? c.value : null, observedAt: at || null, moodObservedAt: m ? m.at || null : null, growthObservedAt: g ? g.at || null : null, source: s ? s.source : null };
}
