// buildingList.js: the API's buildings (get.city.buildings(id).byType) in the shape the tables and tooltips use: every known type
// present, position as text, only buildings that exist or are being built. Pure.
export function buildingList(byType, types) {
    const out = {};
    for (const type of types) out[type] = [];
    for (const [type, list] of Object.entries(byType || {})) for (const b of list) {
        if (!(b.underConstruction || (b.level ?? 0) > 0)) continue;
        (out[type] ||= []).push({ position: String(b.position), level: b.level ?? 0, name: type, underConstruction: b.underConstruction === true, upgradable: b.upgradable === true });
    }
    return out;
}
