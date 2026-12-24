// advisorView.js: reads the advisor buttons of the header (headerData.advisors) into a small stable shape.
// The game styles each button with a class: "normal", "normalactive" (its page is open), "normalalert" (needs attention),
// "premium", "premiumactive", "premiumalert". Each entry may arrive as a plain class string or as an object with the class in it;
// both are accepted because the exact reply shape is checked by `verify` (raw value is kept in `raw`).
// Returns { cities, military, research, diplomacy: { state: 'normal'|'active'|'alert', premium, raw } } or null.
const KEYS = ['cities', 'military', 'research', 'diplomacy'];
// The reply may name the buttons after the advisor (mayor, general, scientist, diplomat) or after the page (cities, military ...).
const ALIAS = { cities: 'cities', city: 'cities', mayor: 'cities', tradeadvisor: 'cities', military: 'military', general: 'military', militaryadvisor: 'military', research: 'research', scientist: 'research', researchadvisor: 'research', diplomacy: 'diplomacy', diplomat: 'diplomacy', diplomacyadvisor: 'diplomacy' };

// All text the entry carries about its look: the class string itself, or any string field of an object (class, cssClass, icon, link ...)
function classText(v) {
    if (typeof v === 'string') return v;
    if (v && typeof v === 'object') return Object.entries(v).filter(([, x]) => typeof x === 'string' && x.length < 80 && !/^(https?:)?\/\//.test(x)).map(([, x]) => x).join(' ');
    return '';
}

export function parseAdvisors(advisors) {
    if (!advisors || typeof advisors !== 'object' || Array.isArray(advisors)) return null;
    const out = {};
    let found = 0;
    for (const [name, v] of Object.entries(advisors)) {
        const k = ALIAS[String(name).toLowerCase()];
        if (!k || out[k] || v === undefined || v === null) continue;
        const c = classText(v).toLowerCase();
        const flagged = typeof v === 'object' && (v.alert === true || v.alert === 1 || v.alert === '1');
        out[k] = { state: flagged || /alert/.test(c) ? 'alert' : /active/.test(c) ? 'active' : 'normal', premium: /premium/.test(c), raw: typeof v === 'string' ? v : JSON.stringify(v) };
        found++;
    }
    return found ? out : null;
}

export const ADVISOR_NAMES = { cities: 'Mayor', military: 'General', research: 'Scientist', diplomacy: 'Diplomat' };

// Advisor portrait of the game's CDN (used in desktop notifications).
const PICTURE = { cities: 'mayor', military: 'general_alert', research: 'scientist', diplomacy: 'diplomat' };
export const advisorPicture = (k) => `https://${location.hostname.split('.')[0]}.ikariam.gameforge.com/cdn/all/both/layout/advisors/${PICTURE[k] || 'mayor'}${k === 'military' ? '_premium' : ''}.png`;
