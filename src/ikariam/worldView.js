// worldView.js: the island tiles of the game's world view (Show World). The only place that reads them. Real markup recorded 2027-01-01:
// #worldmap > #map1 > div.islandTile[title="Name [x:y]"]; the map re-uses and moves its tiles while it is dragged, so watch() tells when
// to draw again.
export function worldTiles(doc = document) {
    const map = doc.querySelector('#worldmap');
    if (!map) return [];
    return [...map.querySelectorAll('div.islandTile')].map(el => {
        const m = /\[(\d+):(\d+)\]/.exec(el.getAttribute('title') || '');
        return m && el.style.display !== 'none' ? { el, key: `${+m[1]}:${+m[2]}`, name: el.getAttribute('title') } : null;
    }).filter(Boolean);
}

export const isWorldView = (doc = document) => !!(doc.body && doc.body.id === 'worldmap_iso');

// calls `draw` shortly after the map changes (not for TNT's own marks, class tnt_world)
export function watchWorld(draw, doc = document) {
    const map = doc.querySelector('#worldmap');
    if (!map || typeof MutationObserver === 'undefined') return null;
    let timer = null;
    const ours = (n) => n.nodeType === 1 && n.classList.contains('tnt_world');
    const observer = new MutationObserver((records) => {
        const game = records.some(r => (r.type === 'attributes' ? r.target.classList?.contains('islandTile') : [...r.addedNodes, ...r.removedNodes].some(n => !ours(n))));
        if (!game || timer !== null) return;
        timer = setTimeout(() => { timer = null; draw(); }, 150);
    });
    observer.observe(map, { subtree: true, childList: true, attributes: true, attributeFilter: ['title', 'style', 'class'] });
    return observer;
}
