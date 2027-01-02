// normalize.js: turns the game's raw header/background data into small, stable shapes (restructure step 3).
// Pure code (no game, no DOM), unit-tested against recorded replies. Rules:
//  - unknown or missing values become null, never 0 or ''. "I do not know" must not look like "zero".
//  - the game mixes strings and numbers ("633.5004641907523"); numbers are returned as numbers.
//  - a function throws only when its input is not an object at all; the caller reports that as parse.failed.

const num = (v) => {
    if (v === null || v === undefined || v === '') return null;
    const n = typeof v === 'number' ? v : Number(v);
    return Number.isFinite(n) ? n : null;
};
const str = (v) => (v === null || v === undefined ? null : String(v));
const bool = (v) => (v === null || v === undefined ? null : !!Number(v) || v === true);
const need = (v, what) => { if (!v || typeof v !== 'object' || Array.isArray(v)) throw new TypeError(`${what} is not an object`); return v; };

// Resource keys used by the game: 'resource' = wood, 1 wine, 2 marble, 3 crystal, 4 sulfur
const RES = [['wood', 'resource'], ['wine', 1], ['marble', 2], ['crystal', 3], ['sulfur', 4]];
const perResource = (src) => Object.fromEntries(RES.map(([name, key]) => [name, num(src?.[key])]));

export function normalizeHeader(header) {
    const h = need(header, 'headerData');
    return {
        player: {
            gold: num(h.gold), ambrosia: num(h.ambrosia), income: num(h.income), upkeep: num(h.upkeep),
            scientistsUpkeep: num(h.scientistsUpkeep), godGoldResult: num(h.godGoldResult)
        },
        resources: { ...perResource(h.currentResources), population: num(h.currentResources?.population), citizens: num(h.currentResources?.citizens) },
        capacity: perResource(h.maxResources),
        production: {
            wood: num(h.resourceProduction), tradegood: num(h.tradegoodProduction),
            tradegoodType: num(h.producedTradegood), wineSpendings: num(h.wineSpendings),
            // production bonuses of the CURRENT town, sent with every reply (headerData.activeResourceBonuses / activeTradegoodBonuses):
            // god = the town's worshipped god's bonus in %, adVideo = Cinetheatre bonus in %, premium = Premium bonus (e.g. the 24h paddle wheel, +20) in %. null = the reply did not carry them.
            bonus: {
                wood: { god: num(h.activeResourceBonuses?.activeGodBonus), adVideo: num(h.activeResourceBonuses?.activeAdVideoResourceBonus), premium: num(h.activeResourceBonuses?.activePremiumResourceBonus) },
                tradegood: { god: num(h.activeTradegoodBonuses?.activeGodBonus), adVideo: num(h.activeTradegoodBonuses?.activeAdVideoTradegoodBonus), premium: num(h.activeTradegoodBonuses?.activePremiumTradegoodBonus) }
            }
        },
        transporters: { free: num(h.freeTransporters), max: num(h.maxTransporters), freeFreighters: num(h.freeFreighters), maxFreighters: num(h.maxFreighters) },
        // city list as the dropdown reports it
        cities: normalizeCityList(h.cityDropdownMenu),
        selectedCityId: selectedCityId(h.cityDropdownMenu),
        // relatedCity.owncity is 1 when the header describes one of the player's own cities
        isOwnCity: h.relatedCity && typeof h.relatedCity === 'object' ? !!Number(h.relatedCity.owncity) : null
    };
}

function selectedCityId(menu) {
    const sel = menu && typeof menu.selectedCity === 'string' ? menu.selectedCity : null;
    const m = sel && /^city_(\d+)$/.exec(sel);
    return m ? Number(m[1]) : null;
}

function normalizeCityList(menu) {
    if (!menu || typeof menu !== 'object') return null;
    const out = [];
    for (const [k, v] of Object.entries(menu)) {
        if (!/^city_\d+$/.test(k) || !v || typeof v !== 'object') continue;
        out.push({ id: num(v.id), name: str(v.name), coords: str(v.coords), tradegood: num(v.tradegood), relationship: str(v.relationship) });
    }
    return out;
}

// An island view sends the island as backgroundData: it has `cities` and islandId == id but no `position` (building slots).
export function isIslandBackground(b) {
    return !!b && typeof b === 'object' && !Array.isArray(b.position) && Array.isArray(b.cities) && b.islandId !== undefined && String(b.islandId) === String(b.id);
}

// The occupier of a town (the island tooltip "X is being occupied by Y"). The field names are not recorded yet, so any key with "occup", "blockad" or "besieg" in a town entry is
// read: a number is the player id, a text is the name (a trailing "[tag]" is split off). Only present when the game sent one.
// Real shape (recorded 2026-12-28, dev report): town.infos.occupation = { id: "100800", name: "fernandochino", tooltip: "GAL02-M is being occupied by fernandochino[-IV-]",
// color: "foreignOccupier" } and town.infos.fleetAction = { id, name: "fernandochino[-IV-]", tooltip: "The harbor of GAL02-M is being blocked by player ...", color: "foreignBlocker" };
// a sea battle in front of a town has fleetAction = { color: "seafight", tooltip: "Sea battle in front of Allianz" } without id (no player named).
const infoPlayer = (o) => {
    if (!o || typeof o !== 'object' || !num(o.id)) return null;
    let name = String(o.name || '').trim(), tag = '';
    const m = /^(.*?)\s*\[([^\]]*)\]\s*$/.exec(name); if (m) { name = m[1].trim(); tag = m[2]; }
    if (!tag) { const t = /\[([^\]]*)\]\s*$/.exec(String(o.tooltip || '')); if (t) tag = t[1]; }
    return { id: num(o.id), name, allyTag: tag };
};
export const blockerOf = (c) => (c && c.infos && /block/i.test(String(c.infos.fleetAction?.color || '') + String(c.infos.fleetAction?.tooltip || '')) ? infoPlayer(c.infos.fleetAction) : null);
export function occupierOf(c) {
    if (!c || typeof c !== 'object') return null;
    const real = infoPlayer(c.infos && c.infos.occupation); if (real) return real;
    let id = null, name = '', tag = '';
    for (const [k, v] of Object.entries(c)) {
        if (!/occup|blockad|besieg/i.test(k) || v === null || v === undefined || v === '' || v === 0 || v === false) continue;
        if (v && typeof v === 'object') {
            const i = num(v.id ?? v.ownerId ?? v.avatarId), n = str(v.name ?? v.ownerName ?? v.playerName);
            if (i) id = id ?? i; if (n && !name) name = n;
        } else if (typeof v === 'number' || /^\d+$/.test(String(v))) { if (/id$/i.test(k) || id === null) id = id ?? num(v); }
        else if (typeof v === 'string' && !/^(true|false)$/i.test(v)) {
            if (/tag|ally/i.test(k)) tag = v; else if (!name) name = v;
        }
    }
    const m = /^(.*?)\s*\[([^\]]*)\]\s*$/.exec(name);
    if (m) { name = m[1].trim(); tag = tag || m[2]; }
    return id || name ? { id, name, allyTag: tag } : null;
}

export function normalizeIsland(background) {
    const b = need(background, 'backgroundData');
    return {
        id: num(b.islandId), name: str(b.name), type: num(b.type),
        // Coordinates identify the island for storage; levels are the island's shared mines (every city there uses the same ones).
        x: num(b.islandXCoord ?? b.xCoord), y: num(b.islandYCoord ?? b.yCoord),
        tradegoodType: num(b.tradegood), woodLevel: num(b.resourceLevel), tradegoodLevel: num(b.tradegoodLevel),
        woodUpgradeEnd: num(b.resourceEndUpgradeTime), tradegoodUpgradeEnd: num(b.tradegoodEndUpgradeTime),
        wonder: num(b.wonder), wonderLevel: num(b.wonderLevel), wonderName: str(b.wonderName),
        // free building plots arrive as entries with id -1 ("Building ground"); they are not cities
        cities: (Array.isArray(b.cities) ? b.cities : []).filter(c => c && num(c.id) !== null && num(c.id) > 0).map(c => ({
            id: num(c?.id), name: str(c?.name), ownerId: num(c?.ownerId), ownerName: str(c?.ownerName),
            level: num(c?.level), state: str(c?.state),
            // the owner's alliance as the island view sends it (id 0 = none, tag only present with an alliance) and the plague flag
            ownerAllyId: num(c?.ownerAllyId), ownerAllyTag: str(c?.ownerAllyTag), plague: c?.infestedByPlague === true,
            ...(occupierOf(c) ? { occupier: occupierOf(c) } : {}), ...(blockerOf(c) ? { blocker: blockerOf(c) } : {})
        }))
    };
}

export function normalizeBackground(background) {
    const b = need(background, 'backgroundData');
    const buildings = [];
    // Top-level underConstruction is the slot index of the building being upgraded, or -1 (seen in a recorded upgrade).
    const constructionSlot = num(b.underConstruction);
    (Array.isArray(b.position) ? b.position : []).forEach((p, slot) => {
        if (!p || typeof p.building !== 'string' || p.building.startsWith('buildingGround')) return;   // empty building ground
        // While a building is being upgraded the game appends a CSS class: "warehouse constructionSite"
        const [type, ...classes] = p.building.split(/\s+/);
        buildings.push({
            slot, type, name: str(p.name), level: num(p.level),
            isBusy: bool(p.isBusy), canUpgrade: bool(p.canUpgrade), isMaxLevel: bool(p.isMaxLevel),
            underConstruction: classes.includes('constructionSite') || (constructionSlot !== null && constructionSlot >= 0 && slot === constructionSlot),
            completedAt: num(p.completed)
        });
    });
    return {
        city: {
            id: num(b.id), name: str(b.name), ownerId: num(b.ownerId), ownerName: str(b.ownerName), isCapital: bool(b.isCapital),
            islandId: num(b.islandId), islandName: str(b.islandName), islandX: num(b.islandXCoord), islandY: num(b.islandYCoord),
            underConstruction: constructionSlot, upgradeStart: num(b.startUpgradeTime), upgradeEnd: num(b.endUpgradeTime)
        },
        buildings
    };
}
