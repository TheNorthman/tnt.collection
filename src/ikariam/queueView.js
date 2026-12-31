// queueView.js: the "Building Construction List" box of a premium account (left side): the running upgrade (div.currentUnit) and one <li> per
// waiting upgrade with the building's picture link (cityId, position) and "2. Level 30" (markup proven 2026-12-24, game-mechanics.md).
// Read by its structure, not by its words, so it works in every language of the game.

// html: the list's outer HTML. Returns { cityId, count, items: [{ position, level }] }, or null when it names no town (nothing in it, or not this list).
export function parseQueueBox(html) {
    const h = String(html || ''), town = /[?&;]cityId=(\d+)/.exec(h);
    if (!town) return null;
    const items = [];
    for (const c of h.split(/<li\b/i).slice(1)) {
        if (!/\bbuildingImg\b/.test(c) || /\bcurrentUnit\b/.test(c)) continue;   // the cost lines of an entry's tooltip, or the running upgrade
        const pos = /[?&;]position=(\d+)/.exec(c), text = /class="[^"]*\bamount\b[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(c);
        const level = text ? text[1].replace(/<[^>]*>|&#?\w+;/g, ' ').match(/\d+/g)?.pop() : null;   // the number before the dot is the place in the queue
        if (pos) items.push({ position: Number(pos[1]), level: level ? Number(level) : null });
    }
    return { cityId: Number(town[1]), count: items.length, items };
}

// The list in the page, or null when it is not on screen (box closed, no premium, no list for this view).
export const queueBox = (doc = document) => doc.getElementById('constructionList');

// What the rest of the game says about stored entries, for a town whose list is not on screen. An entry is gone when its level is reached or being
// built, when the building's own "Needed for level N" says nothing that high waits (N = highest waiting level + 1), or when the town builds nothing.
// buildings: [{ slot, level, underConstruction }] or null; needed: { position: N }. Returns the entries still waiting (the same array when all are).
export function stillWaiting(items, buildings, needed = {}) {
    const idle = !!buildings && buildings.length > 0 && !buildings.some(b => b.underConstruction);
    const left = items.filter(({ position, level }) => {
        if (idle) return false;
        if (level === null) return true;
        const b = buildings?.find(x => String(x.slot) === String(position)), n = needed[position];
        if (b && Number.isFinite(b.level) && level <= b.level + (b.underConstruction ? 1 : 0)) return false;
        return !(Number.isFinite(n) && level >= n);
    });
    return left.length === items.length ? items : left;
}
