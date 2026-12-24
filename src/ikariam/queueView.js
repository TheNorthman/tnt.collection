// queueView.js: the building queue of a premium account. The Building Construction List box (left side) shows "Under construction:" with the
// running upgrade and, below "In Queue:", the buildings that start after each other ("2. Level 30  10h 23s until completion", seen 2026-12-24,
// screenshot). Markup NOT recorded: each queue entry is searched for the building's position (a link or onclick with position=N) and the
// level it goes to ("Level 30"). An entry without a position is counted but cannot be tied to a table cell.
// html: the outer HTML of the box (or of the left menu). Returns { count, items: [{ position, level }] } or null when there is no queue part.
export function parseQueueHtml(html) {
    const h = String(html || '');
    const at = h.search(/In Queue/i);
    if (at < 0) return null;
    const rest = h.slice(at);
    const chunks = rest.split(/<li\b/i).slice(1);
    const parts = chunks.length ? chunks : [rest];
    const items = [];
    let count = 0;
    for (const c of parts) {
        const lv = /Level\s*(?:<[^>]*>|\s|&nbsp;)*(\d+)/i.exec(c), pos = /position=(\d+)/i.exec(c);
        if (!lv && !pos) continue;
        count++;
        if (pos) items.push({ position: Number(pos[1]), level: lv ? Number(lv[1]) : null });
    }
    return { count, items };
}
// The box in the page: the element holding "In Queue" (its closest container that also holds "Under construction"). Returns null when the list is not on screen.
export function readQueueFromPage(doc = document) {
    const boxes = [...doc.querySelectorAll('#leftMenu, .accordionContent, #sidebar, #js_viewCityMenu')];
    for (const b of boxes) {
        const t = b.textContent || '';
        if (/In Queue/i.test(t)) return { html: b.outerHTML, parsed: parseQueueHtml(b.outerHTML) };
    }
    const any = [...doc.querySelectorAll('#leftMenu, .accordionContent, #sidebar')].find(b => /Under construction/i.test(b.textContent || ''));
    return any ? { html: any.outerHTML, parsed: { count: 0, items: [] } } : null;
}
