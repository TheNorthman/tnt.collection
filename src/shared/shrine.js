// shrine.js: reads the Worship tab of the Gods' Shrine (see game-mechanics.md "Gods' Shrine deities"): one row per worship slot with the
// town and the deity chosen in the game's two drop-downs, plus the text of the row's hidden detail block (worshipping since, blessing).
// root: the element that holds the tab (document or the view). Returns [{ city, god, detail }] or [] when the tab is not there.
const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
export function parseShrine(root) {
    if (!root || !root.querySelectorAll) return [];
    const rows = [];
    root.querySelectorAll('ul.gods.worshiping > li[data-number], #tabWorship ul.gods li[data-number]').forEach(li => {
        const n = li.getAttribute('data-number');
        const pick = (id) => clean(li.querySelector(`#${id} .dropDownButton a`)?.textContent);
        const city = pick(`js_worshipCities${n}Container`), god = pick(`js_worshipGods${n}Container`);
        if (!city && !god) return;
        let detail = clean(li.textContent);
        if (city) detail = detail.replace(city, '');
        if (god) detail = detail.replace(god, '');
        rows.push({ city, god, detail: clean(detail).slice(0, 240) });
    });
    return rows;
}
