// shrine.js: reads the Worship tab of the Gods' Shrine (see game-mechanics.md "Gods' Shrine deities"): one row per worship slot with the
// town and the deity chosen in the game's two drop-downs, and the "Worshipping since" date of the row's detail block.
// The chosen town/deity are read from the <select> elements (value 0 = nothing chosen), never from the row text, which also lists every option.
// root: the element that holds the tab. Returns [{ cityId, city, god, since }] (cityId = the value of the town drop-down) for the rows with a chosen town, or [] when the tab is not there.
const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const chosen = (li, sel) => {
    const s = li.querySelector(sel);
    if (!s || String(s.value) === '0' || !s.selectedOptions || !s.selectedOptions[0]) return '';
    return clean(s.selectedOptions[0].textContent);
};
export function parseShrine(root) {
    if (!root || !root.querySelectorAll) return [];
    const rows = [];
    root.querySelectorAll('ul.gods.worshiping > li[data-number], #tabWorship ul.gods li[data-number]').forEach(li => {
        const picked = li.querySelector('select.js_citySelect'), cityId = Number(picked?.value) || null;
        const city = chosen(li, 'select.js_citySelect'), god = chosen(li, 'select.js_godSelect');
        if (!city) return;
        const m = /Worshipping since:\s*([0-9.:\- ]{6,20})/i.exec(clean(li.textContent));
        rows.push({ cityId, city, god, since: m ? clean(m[1]) : '' });
    });
    return rows;
}
