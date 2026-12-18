// advisorAlerts.js (shared, pure): decides which advisors just turned to "alert" since the last time we looked.
// prev: { cities: 'normal'|'active'|'alert', ... } or null; next: parseAdvisors() output. Returns the advisor keys that are new alerts.
export function newAlerts(prev, next) {
    if (!next) return [];
    return Object.keys(next).filter(k => next[k].state === 'alert' && (!prev || prev[k] !== 'alert'));
}
