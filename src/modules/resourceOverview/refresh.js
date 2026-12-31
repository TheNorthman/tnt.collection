// refresh.js: when the data store says a town's figures changed (ikariam:data.changed), the town's record gets them and the tables are drawn once.
// The record copy (city.wineSpending, city.townHall...) is for the tables and tooltips that still read the record; it is never written elsewhere.
import { tnt } from '../../core/tnt.js';
import { withFacts } from '../../shared/withFacts.js';

let timer = null;
export function applyFacts(cityId) {
    const city = tnt.data.storage.city?.[cityId], get = tnt.ikariam.get?.city;
    if (city) withFacts(city, get?.wine?.(cityId), get?.happiness?.(cityId));
    return city;
}
export function applyAllFacts() { for (const id of Object.keys(tnt.data.storage.city || {})) applyFacts(id); }

// one drawing for all changes of a reply; a drawing that happens in the meantime makes this one unnecessary
function drawSoon() {
    if (timer !== null) return;
    const drawn = tnt.dataCollector.drawn;
    timer = setTimeout(() => { timer = null; if (tnt.dataCollector.drawn === drawn) try { tnt.dataCollector.show(); } catch (e) { /* tables not built yet */ } }, 0);
}
tnt.core.bus.on('ikariam:data.changed', (e) => { if (applyFacts(e.payload.cityId) && !e.payload.batch) drawSoon(); });
