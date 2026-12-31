// refresh.js: when the data store says a town's figures changed (ikariam:data.changed), the town's record gets them and the tables are drawn once.
// The record copy (city.wineSpending, city.townHall...) is for the tables and tooltips that still read the record; it is never written elsewhere.
import { tnt } from '../../core/tnt.js';
import { withFacts } from '../../shared/withFacts.js';

let timer = null, drawnAtChange = 0;
export function applyFacts(cityId) {
    const city = tnt.data.storage.city?.[cityId], get = tnt.ikariam.get?.city;
    if (city) withFacts(city, get?.wine?.(cityId), get?.happiness?.(cityId), get?.buildQueue?.(cityId), get?.scientists?.(cityId), get?.workers?.(cityId));
    return city;
}
export function applyAllFacts() { for (const id of Object.keys(tnt.data.storage.city || {})) applyFacts(id); }

// one drawing for all changes of a reply; not needed when the tables were drawn after the last change
function drawSoon() {
    drawnAtChange = tnt.dataCollector.drawn;
    if (timer !== null) return;
    timer = setTimeout(() => { timer = null; if (tnt.dataCollector.drawn === drawnAtChange) try { tnt.dataCollector.show(); } catch (e) { tnt.core.debug?.warn?.(`[TNT] tables not drawn: ${e && e.message}`, 1); } }, 0);
}
tnt.core.bus.on('ikariam:data.changed', (e) => { if (applyFacts(e.payload.cityId) && !e.payload.batch) drawSoon(); });
