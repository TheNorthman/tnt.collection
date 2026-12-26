// trainingQueue.js: the units a town is training, read from the Barracks / Shipyard side box "Construction queue" (markup recorded 2026-12-26, Barracks, real report):
// <div id="unitConstructionList"> one <div class="unitConstructionBlock"> per batch: "(1) Under construction" with class "running", <div id="unitBuildCountDown">29m 46s</div>
// (time left), or "(2) In Queue - <span id="counterNNN">1h 3m</span>:" (assumed: time until this batch is done, counted from now); units as
// <div class="army_wrapper" title="Swordsman"><div class="army army_small normal s302"></div><div class="unitcounttextlabel">45</div></div> (ships: status assumed the same, markup not recorded).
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
// html of #unitConstructionList -> [{ units: { s302: 45 }, secs }] (secs = time until the batch is done, from the moment of reading)
export function parseTrainingQueue(html) {
    const out = [];
    for (const blk of String(html || '').split(/class="unitConstructionBlock"/).slice(1)) {
        const running = /\brunning\b/.test(blk);
        const secs = parseDuration(running ? (/id="unitBuildCountDown"[^>]*>([^<]*)</.exec(blk) || [])[1] : (/In Queue[\s\S]*?<span[^>]*>([^<]*)<\/span>/i.exec(blk) || [])[1]);
        const units = unitsOf(blk);
        if (secs !== null && Object.keys(units).length) out.push({ units, secs });
    }
    return out;
}
// stored batches [{ units, endAt }] -> { code: count } of the batches not done yet, and the end of the first one
export function pendingUnits(batches, now) {
    const units = {}; let next = null;
    for (const b of batches || []) {
        if (!(b.endAt > now)) continue;
        for (const [c, n] of Object.entries(b.units || {})) units[c] = (units[c] || 0) + n;
        if (next === null || b.endAt < next) next = b.endAt;
    }
    return { units, next };
}
