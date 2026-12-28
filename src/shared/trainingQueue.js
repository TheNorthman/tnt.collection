// trainingQueue.js: the units a town is training, read from the Barracks / Shipyard side box "Construction queue" (markup recorded 2026-12-26, Barracks, real report):
// <div id="unitConstructionList"> one <div class="unitConstructionBlock"> per batch: "(1) Under construction" with class "running", <div id="unitBuildCountDown">29m 46s</div>
// (time left), or "(2) In Queue - <span id="counterNNN">1h 3m</span>:" (assumed: time until this batch is done, counted from now); units as
// <div class="army_wrapper" title="Swordsman"><div class="army army_small normal s302"></div><div class="unitcounttextlabel">45</div></div> (ships: status assumed the same, markup not recorded).
import { applyTransfer } from './troopLedger.js';
const unitsOf = (s) => {
    const units = {};
    for (const m of String(s).matchAll(/class="[^"]*\bs(\d{3})\b[^"]*"[^>]*>\s*<\/div>\s*<div class="unitcounttextlabel">\s*([\d,.]+)\s*</g)) units['s' + m[1]] = (units['s' + m[1]] || 0) + Number(m[2].replace(/[,.]/g, ''));
    return units;
};
// "29m 46s", "1h 3m", "01h 03m", "1D 9h" -> seconds, or null
export function parseDuration(text) {
    const t = String(text || '');
    let s = 0, hit = false;
    for (const m of t.matchAll(/(\d+)\s*([dDhHmMsS])/g)) { hit = true; s += Number(m[1]) * { d: 86400, h: 3600, m: 60, s: 1 }[m[2].toLowerCase()]; }
    return hit ? s : null;
}
// html of #unitConstructionList -> [{ units: { s302: 45 }, secs, pct }] (pct = how far the running batch is, 0..1, else null) (secs = time until the batch is done, from the moment of reading)
export function parseTrainingQueue(html) {
    const out = [];
    for (const blk of String(html || '').split(/class="unitConstructionBlock"/).slice(1)) {
        const running = /\brunning\b/.test(blk);
        const secs = parseDuration(running ? (/id="unitBuildCountDown"[^>]*>([^<]*)</.exec(blk) || [])[1] : (/In Queue[\s\S]*?<span[^>]*>([^<]*)<\/span>/i.exec(blk) || [])[1]);
        const units = unitsOf(blk);
        // the running batch's own progress bar: <div class="bar" id="unitBuildProgress" style="width: 38%;"> (proven 2026-12-26)
        const pm = running ? /id="unitBuildProgress"[^>]*style="[^"]*width:\s*([\d.]+)%/.exec(blk) : null;
        if (secs !== null && Object.keys(units).length) out.push({ units, secs, pct: pm ? Math.min(0.999, Number(pm[1]) / 100) : null });
    }
    return out;
}
// batches as stored: [{ units, endAt, startAt }] (startAt: when the batch began = now - done share of its whole time; a queued batch begins when the one before it ends)
export function withTimes(parsed, now) {
    let prevEnd = null;
    return parsed.map((b) => {
        const endAt = now + b.secs * 1000;
        const startAt = b.pct !== null && b.pct !== undefined ? endAt - (b.secs * 1000) / (1 - b.pct) : prevEnd;
        prevEnd = endAt;
        return { units: b.units, endAt, ...(startAt !== null && startAt !== undefined ? { startAt: Math.round(startAt) } : {}) };
    });
}
// stored batches -> { units: { code: count } of the batches not done yet, next: end of the first one, byCode: { code: the first batch holding it } }
export function pendingUnits(batches, now) {
    const units = {}, byCode = {}; let next = null;
    for (const b of batches || []) {
        if (!(b.endAt > now)) continue;
        for (const [c, n] of Object.entries(b.units || {})) { units[c] = (units[c] || 0) + n; if (!byCode[c] || b.endAt < byCode[c].endAt) byCode[c] = b; }
        if (next === null || b.endAt < next) next = b.endAt;
    }
    return { units, next, byCode };
}

// Finished batches join the stored army / fleet of their town once (the garrison is only re-read when the player opens a town view):
// a batch counts when it ended after the town's last military read (city.militaryAt) and after the last batch booked here (rec.settledAt).
// Returns true when a count changed (tables must be redrawn, storage saved).
export function settleTraining(storage, now = Date.now()) {
    let changed = false;
    for (const [id, byKind] of Object.entries(storage.training || {})) {
        const city = (storage.city || {})[id];
        if (!city) continue;
        for (const kind of ['army', 'fleet']) {
            const rec = byKind?.[kind];
            if (!rec || !Array.isArray(rec.batches) || !city[kind] || typeof city[kind] !== 'object') continue;
            const from = Math.max(city.militaryAt || 0, rec.settledAt || 0, city.productionAt?.[kind] || 0);   // the Town News may have booked it already (bookNews)
            const done = rec.batches.filter(b => b.endAt <= now && b.endAt > from);
            if (!done.length) continue;
            for (const b of done) applyTransfer(city, { army: kind === 'army' ? b.units : {}, fleet: kind === 'fleet' ? b.units : {} }, +1);
            city.productionAt = { ...(city.productionAt || {}), [kind]: Math.max(city.productionAt?.[kind] || 0, ...done.map(b => b.endAt)) };
            rec.settledAt = Math.max(...done.map(b => b.endAt));
            changed = true;
        }
    }
    return changed;
}
