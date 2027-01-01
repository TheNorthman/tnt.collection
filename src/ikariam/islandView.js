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

// the town spot under the pointer, else the nearest within `reach` pixels (TNT's buttons beside a town count as the town)
export function nearestSpot(x, y, reach = 70, spots = islandSpots()) {
    let best = null, near = reach;
    for (const spot of spots) {
        for (const el of [spot.el, spot.el.querySelector(':scope > .tnt_world')]) {
            const r = el?.getBoundingClientRect();
            if (!r) continue;
            const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
            if (d < near) { near = d; best = spot; }
        }
    }
    return best;
}

// The island's wonder (Hephaistos' Forge and the others) is drawn over TNT's buttons of a town next to it. Where it does, the town spot is
// lifted above it. The wonder is found by "wonder" in its id or class (assumed markup; the dev probe "island view: wonder" reports it).
const wonderParts = (doc) => [...doc.querySelectorAll('[id*="wonder" i], [class*="wonder" i]')].filter(el => el !== doc.body && el !== doc.documentElement);
const zOf = (el) => Number(el.ownerDocument.defaultView.getComputedStyle(el).zIndex) || 0;
const overlap = (a, b) => a.width > 0 && b.width > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export function liftOverWonder(box, doc = document) {
    const rect = box.getBoundingClientRect();
    for (const part of wonderParts(doc)) {
        if (part.contains(box) || !overlap(rect, part.getBoundingClientRect())) continue;
        // the two branches under the common parent decide which is on top: ours goes one above the wonder's
        let common = box.parentElement;
        while (common && !common.contains(part)) common = common.parentElement;
        if (!common) continue;
        let ours = box, theirs = part, z = 0;
        while (ours.parentElement !== common) ours = ours.parentElement;
        while (theirs !== common) { z = Math.max(z, zOf(theirs)); theirs = theirs.parentElement; }
        if (ours.dataset.tntZ !== undefined && Number(ours.style.zIndex) > z) continue;
        if (ours.dataset.tntZ === undefined) ours.dataset.tntZ = ours.style.zIndex;
        if (doc.defaultView.getComputedStyle(ours).position === 'static') ours.style.position = 'relative';
        ours.style.zIndex = String(z + 1);
    }
}

export const describeWonder = (doc = document) => wonderParts(doc).slice(0, 12).map(el => {
    const r = el.getBoundingClientRect(), chain = [];
    for (let n = el; n && n !== doc.body; n = n.parentElement) chain.push(`${n.tagName}#${n.id}.${n.className} z=${zOf(n)}`);
    return { chain, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] };
});

// dev report: the Actions box of the selected town (Diplomacy, Pillage, Occupy...), with the picture each element draws. Its markup and the
// pictures' address are not recorded yet; the box is found by its words (English game).
export function describeActions(doc = document) {
    const word = (re) => [...doc.querySelectorAll('a, li, span, div, p')].find(el => !el.closest('[class*="tnt"]') && re.test(el.textContent.trim()));
    let box = word(/^Send out spy$/);
    while (box && !/Diplomacy/.test(box.textContent)) box = box.parentElement;
    if (!box) return 'not on screen: click another player\u2019s town on the island view, then copy the report';
    const view = doc.defaultView, pictures = [];
    for (const el of [box, ...box.querySelectorAll('*')]) {
        for (const pseudo of [null, '::before', '::after']) {
            const s = view.getComputedStyle(el, pseudo), image = el.tagName === 'IMG' && !pseudo ? el.getAttribute('src') : s.backgroundImage;
            if (!image || image === 'none') continue;
            pictures.push({ tag: el.tagName, id: el.id, cls: String(el.className), parent: String(el.parentElement?.className), pseudo, image, position: s.backgroundPosition, size: `${s.width} x ${s.height}`, filter: s.filter, opacity: s.opacity, text: el.textContent.trim().slice(0, 30) });
        }
    }
    return { html: box.outerHTML.replace(/\s+/g, ' ').slice(0, 5000), pictures: pictures.slice(0, 40) };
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
    return { i, id: c?.id, level: c?.level, name: c?.name, owner: c?.ownerName, cls: el?.className ?? null, html: el ? el.innerHTML.replace(/\s+/g, ' ').slice(0, 600) : null, box: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, children: el ? [...el.children].map(x => `${x.tagName}.${x.className}`).slice(0, 6) : [] };
});

// the screen boxes of the names and labels on the island view (every text outside TNT's own marks), widened to their frames
export function labelRects(doc = document) {
    const out = [];
    if (!doc.createTreeWalker || !doc.createRange) return out;
    const walker = doc.createTreeWalker(doc.body, 4 /* text */), range = doc.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.nodeValue.trim(), parent = node.parentElement;
        if (!text || !parent || parent.closest('.tnt_world:not(.tnt_world_chip), script, style')) continue;
        range.selectNodeContents(node);
        const r = range.getBoundingClientRect?.();
        if (r && r.width && r.height) out.push({ text, left: r.left - 12, top: r.top - 5, right: r.right + 12, bottom: r.bottom + 5 });
    }
    return out;
}

// the text node that shows a town's name: inside its spot, else in the game's title element (js_cityLocation<i>TitleText, assumed)
function nameNode(doc, el, i, name) {
    for (const root of [el, doc.getElementById(`js_cityLocation${i}TitleText`)]) {
        if (!root) continue;
        const walker = doc.createTreeWalker(root, 4 /* text */);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (n.parentElement.closest('.tnt_world')) continue;
            const t = n.nodeValue.trim();
            if (t === name || t.endsWith(` - ${name}`)) return n;
        }
    }
    return null;
}

// TNT's chip over a town's banner. The game's banner is only made invisible, and the chip sits inside it: a click on the chip is the
// game's click on the label.
function setChip(banner, text, look) {
    let chip = banner.querySelector(':scope > .tnt_world_chip');
    if (!look) {
        if (chip) { chip.remove(); banner.style.visibility = ''; }
        return;
    }
    const sig = [text, look.c, look.bg, look.dot, look.bold].join('|');
    if (chip?.dataset.sig === sig) return;
    chip?.remove();
    const doc = banner.ownerDocument;
    chip = doc.createElement('div');
    chip.className = 'tnt_world tnt_world_chip'; chip.dataset.sig = sig;
    chip.style.cssText = `visibility:visible;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:3px;padding:0 6px;border:1px solid ${look.c};border-radius:8px;background:${look.bg};color:${look.c};font:bold 11px/15px Arial,sans-serif;white-space:nowrap;box-shadow:1px 1px 3px rgba(0,0,0,.4);cursor:pointer;`;
    if (look.dot) {
        const dot = doc.createElement('span');
        dot.className = 'tnt_world_dot';
        dot.style.cssText = 'width:7px;height:7px;border-radius:50%;background:#35c41f;border:1px solid #1d5c10;flex:none;';
        chip.appendChild(dot);
    }
    chip.appendChild(doc.createTextNode(text));
    if (banner.ownerDocument.defaultView.getComputedStyle(banner).position === 'static') banner.style.position = 'relative';
    banner.style.visibility = 'hidden';
    banner.appendChild(chip);
}

// Writes into the town labels what `look(city)` says: { owner, color, chip }. owner: "owner - town" (color: bold in that colour).
// chip: { c, bg, dot } shows TNT's chip instead of the game's banner. null: the game's own label. A label that grew is moved back so it
// stays centred where it was.
export function labelTowns(look, doc = document, cities = screenCities()) {
    cities.forEach((c, i) => {
        const el = c && Number(c.id) > 0 ? doc.getElementById(`cityLocation${i}`) : null;
        const node = el && c.name ? nameNode(doc, el, i, String(c.name)) : null;
        if (!node) return;
        const want = look(c), text = want?.owner ? `${want.owner} - ${c.name}` : String(c.name), label = node.parentElement;
        const banner = label.closest('[id$="TitleScroll"]') || (label.parentElement !== el ? label.parentElement : label);
        if (node.nodeValue.trim() !== text) {
            banner.style.marginLeft = '';
            const mid = () => { const r = banner.getBoundingClientRect(); return r.left + r.width / 2; };
            const before = mid();
            node.nodeValue = text;
            label.style.whiteSpace = want?.owner ? 'nowrap' : '';
            const k = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1, moved = (mid() - before) / (k || 1);
            if (want?.owner && Math.abs(moved) > 1) banner.style.marginLeft = `${(parseFloat(getComputedStyle(banner).marginLeft) || 0) - moved}px`;
        }
        for (const [prop, value] of [['color', want?.color], ['font-weight', want?.color && 'bold']]) {
            if (value) label.style.setProperty(prop, value, 'important'); else label.style.removeProperty(prop);
        }
        setChip(banner, text, want?.chip);
    });
}
