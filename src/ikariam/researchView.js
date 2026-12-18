// researchView.js: reads the Research Advisor reply (template data of ?view=researchAdvisor and the area switches).
// Pure function, no game access. The reply carries:
//   js_researchAdvisorScientists / Points / Time        scientists, research points in stock, points per hour ("3,862", "216.24")
//   js_researchAdvisorChangeResearchTypeTxt<i>          area name of sidebar box i (Seafaring, Economy, Science, Military, Mythology),
//   js_researchAdvisorNextResearchName<i> / Cost<i>     its next research and cost, js_researchAdvisorProgressbar<i>.progressbar
//                                                       { startdate, enddate, currentdate } (unix seconds: when the next one is affordable)
//   js_researchAdvisorChangeResearchType<i>.class       "active" for the area whose list is shown
//   load_js.params (JSON text)  currResearchType: { "<name>": { aHref: "...researchId=N", liClass } } = the active area's whole list,
//                               liClass "explored" = done, "gray" = locked (a prerequisite is missing), anything else = open.
// Returns null when the template is not an advisor reply.
const num = (v) => { const n = Number(String(v ?? '').replace(/,/g, '')); return String(v ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };

export function parseResearchAdvisor(t) {
    if (!t || typeof t !== 'object' || !('js_researchAdvisorPoints' in t)) return null;
    const out = { points: num(t.js_researchAdvisorPoints), perHour: num(t.js_researchAdvisorTime), scientists: num(t.js_researchAdvisorScientists), area: null, areas: [], list: [] };
    for (let i = 0; i < 12; i++) {
        const type = t[`js_researchAdvisorChangeResearchTypeTxt${i}`];
        if (typeof type !== 'string') break;
        const pb = t[`js_researchAdvisorProgressbar${i}`]?.progressbar;
        const cost = t[`js_researchAdvisorNextResearchCost${i}`];
        out.areas.push({ type, next: t[`js_researchAdvisorNextResearchName${i}`] ?? null, cost: num(cost && typeof cost === 'object' ? cost.text : cost),
            start: pb?.startdate ?? null, end: pb?.enddate ?? null, now: pb?.currentdate ?? null });
        if (t[`js_researchAdvisorChangeResearchType${i}`]?.class === 'active') out.area = type;
    }
    if (!out.area && typeof t.js_researchAdvisorCurrResearchType === 'string') out.area = t.js_researchAdvisorCurrResearchType || null;
    try {
        const raw = t.load_js?.params ?? t.new_js_params;
        const p = typeof raw === 'string' ? JSON.parse(raw) : raw;
        for (const [name, v] of Object.entries(p?.currResearchType || {})) {
            const id = /researchId=(\d+)/.exec(v.aHref || '')?.[1];
            if (!id) continue;
            const cls = `${v.liClass || ''} ${v.aClass || ''}`;
            out.list.push({ id: Number(id), name, state: /explored/.test(cls) ? 'done' : /gray/.test(cls) ? 'locked' : 'open' });
        }
    } catch { /* no list in this reply */ }
    return out;
}
