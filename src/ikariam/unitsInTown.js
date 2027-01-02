// unitsInTown.js: the "in this town" figure under each unit of the Barracks / Shipyard. One slot per unit:
// js_<x>UnitUnitsAvailable<n> holds the figure, js_<x>BuyTextfield<n> (name = unit id) or js_<x>UnitHelp<n> (unitId= / shipId=) names the unit.
// The key names are seen in real replies; the shape of the figure's value is not recorded (a plain number is assumed).

const SLOT = /^js_(\w+?)UnitUnitsAvailable(\d+)$/;
const plain = (v) => String(v ?? '').replace(/<[^>]*>/g, '').trim();
const figure = (v) => (/^\d[\d.,]*$/.test(plain(v)) ? Number(plain(v).replace(/[.,]/g, '')) : null);
const idIn = (v) => (/(?:unit|ship)Id=(\d{3})/.exec(String(v ?? '')) || [])[1];

// from the template values of a reply (TNT's own read of the view)
export function ownedFromTemplate(tpl, html = '') {
    const out = {};
    const text = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' ? String(v.text ?? v.html ?? v.innerHTML ?? v.content ?? '') : typeof v === 'number' ? String(v) : '');
    for (const [key, value] of Object.entries(tpl || {})) {
        const slot = SLOT.exec(key);
        if (!slot) continue;
        const [, p, n] = slot, field = tpl[`js_${p}BuyTextfield${n}`], help = tpl[`js_${p}UnitHelp${n}`];
        const input = new RegExp(`<input\\b[^>]*id="js_${p}BuyTextfield${n}"[^>]*>`).exec(html)?.[0] || '';
        const id = String(field?.name || (/\sname="(\d{3})"/.exec(input) || [])[1] || idIn(help?.href ?? text(help)) || '');
        const count = figure(text(value));
        if (/^\d{3}$/.test(id) && count !== null) out['s' + id] = count;
    }
    return out;
}

// from the window the player has open
export function ownedFromPage(doc = document) {
    const out = {};
    for (const el of doc.querySelectorAll('[id*="UnitUnitsAvailable"]')) {
        const slot = SLOT.exec(el.id);
        if (!slot) continue;
        const [, p, n] = slot, help = doc.getElementById(`js_${p}UnitHelp${n}`);
        const id = doc.getElementById(`js_${p}BuyTextfield${n}`)?.getAttribute('name') || idIn(help?.getAttribute('href') || help?.querySelector('a')?.getAttribute('href')) || '';
        const count = figure(el.textContent);
        if (/^\d{3}$/.test(id) && count !== null) out['s' + id] = count;
    }
    return out;
}
