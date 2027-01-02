// refresh.js: when the data store says a town's figures changed (ikariam:data.changed), the tables are drawn once. They read the figures
// through towns.js, so nothing is copied into the town records.
import { tnt } from '../../core/tnt.js';

let timer = null, drawnAtChange = 0;
// one drawing for all changes of a reply; not needed when the tables were drawn after the last change
export function drawSoon() {
    drawnAtChange = tnt.dataCollector.drawn;
    if (timer !== null) return;
    timer = setTimeout(() => { timer = null; if (tnt.dataCollector.drawn === drawnAtChange) try { tnt.dataCollector.show(); } catch (e) { tnt.core.debug?.warn?.(`[TNT] tables not drawn: ${e && e.message}`, 1); } }, 0);
}
tnt.core.bus.on('ikariam:city.changed', () => drawSoon());   // the current town is marked, abroad towns too
tnt.core.bus.on('ikariam:data.changed', (e) => { const abroad = (e.payload.fields || []).some(f => (f.startsWith('abroad.') || f.startsWith('foreign.'))); if ((abroad || tnt.ikariam.get.city.own(e.payload.cityId)) && !e.payload.batch) drawSoon(); });
