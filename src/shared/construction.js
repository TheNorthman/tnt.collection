// construction.js: when the running building job of a town ends, from the API's city.core (times in seconds there). Nothing known: {},
// so what was known before stays. Pure.
export function constructionOf(core) {
    if (core?.underConstruction === null || core?.underConstruction === undefined) return {};
    const building = core.underConstruction >= 0 && core.upgradeEnd > 0;
    return { constructionEnd: building ? core.upgradeEnd * 1000 : null, constructionStart: building && core.upgradeStart > 0 ? core.upgradeStart * 1000 : null };
}
