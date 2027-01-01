// islandView.js: the town spots of the game's island view. The only place that reads them. The game draws plot i as #cityLocation<i>
// (class "city ... level<n>" when a town stands there), in the order of the island's town list in backgroundView.screen.data.cities
// (assumed; checked here by the town's level, and reported by the dev probe).
export const isIslandView = (doc = document) => !!(doc.body && doc.body.id === 'island');

const screenCities = () => { try { return ikariam.backgroundView.screen.data.cities || []; } catch (e) { return []; } };

export function islandSpots(doc = document, cities = screenCities()) {
    const spots = [];
    cities.forEach((c, i) => {
        const el = c && Number(c.id) > 0 ? doc.getElementById(`cityLocation${i}`) : null;
        if (!el) return;
        const level = /\blevel(\d+)\b/.exec(el.className || '')?.[1];
        if (level !== undefined && c.level !== undefined && Number(level) !== Number(c.level)) return;   // not the same town: better no buttons than wrong ones
        spots.push({ el, id: Number(c.id), name: String(c.name || '') });
    });
    return spots;
}

// calls `draw` shortly after the island changes (not for TNT's own marks, classes tnt_world and tntLvl)
export function watchIsland(draw, doc = document) {
    const root = doc.getElementById('cities') || doc.getElementById('cityLocation0')?.parentElement;
    if (!root || typeof MutationObserver === 'undefined') return null;
    let timer = null;
    const ours = (n) => n.nodeType === 1 && (n.classList.contains('tnt_world') || n.classList.contains('tntLvl'));
    const observer = new MutationObserver((records) => {
        const game = records.some(r => !r.target.closest?.('.tnt_world') && (r.type === 'attributes' || [...r.addedNodes, ...r.removedNodes].some(n => !ours(n))));
        if (!game || timer !== null) return;
        timer = setTimeout(() => { timer = null; draw(); }, 150);
    });
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    return observer;
}

// dev report: how the town spots really look (the order assumption above)
export const describeSpots = (doc = document, cities = screenCities()) => cities.map((c, i) => {
    const el = doc.getElementById(`cityLocation${i}`), r = el?.getBoundingClientRect();
    return { i, id: c?.id, level: c?.level, name: c?.name, cls: el?.className ?? null, box: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, children: el ? [...el.children].map(x => `${x.tagName}.${x.className}`).slice(0, 6) : [] };
});

// the screen boxes of the names and labels on the island view (every text outside TNT's own marks), widened to their frames
export function labelRects(doc = document) {
    const out = [];
    if (!doc.createTreeWalker || !doc.createRange) return out;
    const walker = doc.createTreeWalker(doc.body, 4 /* text */), range = doc.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.nodeValue.trim(), parent = node.parentElement;
        if (!text || !parent || parent.closest('.tnt_world, script, style')) continue;
        range.selectNodeContents(node);
        const r = range.getBoundingClientRect?.();
        if (r && r.width && r.height) out.push({ text, left: r.left - 12, top: r.top - 5, right: r.right + 12, bottom: r.bottom + 5 });
    }
    return out;
}
