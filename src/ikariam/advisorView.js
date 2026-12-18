// advisorView.js: reads the advisor buttons of the header (headerData.advisors) into a small stable shape.
// The game styles each button with a class: "normal", "normalactive" (its page is open), "normalalert" (needs attention),
// "premium", "premiumactive", "premiumalert". Each entry may arrive as a plain class string or as an object with the class in it;
// both are accepted because the exact reply shape is checked by `verify` (raw value is kept in `raw`).
// Returns { cities, military, research, diplomacy: { state: 'normal'|'active'|'alert', premium, raw } } or null.
const KEYS = ['cities', 'military', 'research', 'diplomacy'];

export function parseAdvisors(advisors) {
    if (!advisors || typeof advisors !== 'object' || Array.isArray(advisors)) return null;
    const out = {};
    let found = 0;
    for (const k of KEYS) {
        const v = advisors[k];
        if (v === undefined || v === null) continue;
        const cls = typeof v === 'string' ? v : (typeof v === 'object' ? (v.class ?? v.cssClass ?? v.cssclass ?? v.iconClass ?? '') : '');
        const c = String(cls).toLowerCase();
        out[k] = { state: /alert/.test(c) ? 'alert' : /active/.test(c) ? 'active' : 'normal', premium: /premium/.test(c), raw: typeof v === 'string' ? v : JSON.stringify(v) };
        found++;
    }
    return found ? out : null;
}

export const ADVISOR_NAMES = { cities: 'Mayor', military: 'General', research: 'Scientist', diplomacy: 'Diplomat' };

// Advisor portrait of the game's CDN (used in desktop notifications).
const PICTURE = { cities: 'mayor', military: 'general_alert', research: 'scientist', diplomacy: 'diplomat' };
export const advisorPicture = (k) => `https://${location.hostname.split('.')[0]}.ikariam.gameforge.com/cdn/all/both/layout/advisors/${PICTURE[k] || 'mayor'}${k === 'military' ? '_premium' : ''}.png`;
