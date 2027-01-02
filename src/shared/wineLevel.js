// wineLevel.js: which wine level a town should serve (Happiness right-click menu). Pure, unit tested.
// satisfaction = all bonuses - population, so one more citizen is one point less. A town can fill its housing when the satisfaction left
// with the housing full is still above 0: satisfaction >= (housing - population) + 1.
// satPerWine[level] = satisfied citizens from serving that level (the Tavern view's own table), max = the highest level the Tavern offers.

export function currentLevel(satPerWine, wineBonus, max) {
    let best = 0;
    for (let i = 1; i <= max; i++) if (Math.abs(satPerWine[i] - wineBonus) < Math.abs(satPerWine[best] - wineBonus)) best = i;
    return best;
}

// mode 'max' = as much as the Tavern serves. mode 'optimal' (Ronny, 2026-12-30): a full town gets the least wine that keeps its happiness
// above 0; a town that is not full gets the most, so it grows as fast as it can.
// -> { from, level, after (satisfaction), full, fits (false: even this much wine does not fill the housing) } or null when figures are missing
export function planWine({ mode, satisfaction, wineBonus, housing, population, satPerWine, max }) {
    if (![satisfaction, wineBonus, housing, population, max].every(Number.isFinite) || !Array.isArray(satPerWine)) return null;
    const top = Math.min(Math.floor(max), satPerWine.length - 1);
    if (top < 0 || !satPerWine.slice(0, top + 1).every(Number.isFinite)) return null;
    const rest = satisfaction - wineBonus, need = Math.max(0, housing - population) + 1;
    const full = Math.round(population) >= housing;
    let level = top;
    if (mode !== 'max' && full) for (let i = 0; i <= top; i++) if (rest + satPerWine[i] >= need) { level = i; break; }
    const after = rest + satPerWine[level];
    return { from: currentLevel(satPerWine, wineBonus, top), level, after, full, fits: after >= need };
}
