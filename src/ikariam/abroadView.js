// abroadView.js: the game's "Occupied Town" window (view "relatedCities"): our own units standing in a foreign town and the units
// of its garrison. Pure, no game access. Real markup recorded 2027-01-01 (game-mechanics.md "Occupied Town window").
// Read by structure (class names, form fields, links), never by the words on screen.
const num = (s) => { const n = Number(String(s ?? '').replace(/[^\d]/g, '')); return Number.isFinite(n) ? n : 0; };
const text = (s) => String(s ?? '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const unitsIn = (html) => [...html.matchAll(/<div title="([^"]*)" class="(army|fleet)button ([a-z0-9_]+)[^"]*">\s*([\d.,]+)/g)].map(m => ({ css: m[3], name: text(m[1]), n: num(m[4]) })).filter(u => u.n > 0);

// fallbackId: the town TNT asked for, when the reply names none. Returns null when the reply holds no such window.
export function parseAbroad(arr, fallbackId = null) {
    if (!Array.isArray(arr)) return null;
    const view = arr.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && t[1][0] === 'relatedCities');
    // the game's page has line breaks inside the tags; every run of white space is one space before it is read
    const html = view && typeof view[1][1] === 'string' ? view[1][1].replace(/\s+/g, ' ') : '';
    if (!/class="contentBox01h"/.test(html)) return null;
    const rows = [];
    for (const tr of html.split(/<tr\b/)) {
        const form = /name="(armyId|fleetId)" value="(\d+)"/.exec(tr);
        if (!form) continue;
        const home = (tr.match(/<option\b[^>]*>/g) || []).find(o => /\sselected\b/.test(o));
        const gold = /class="gold">\s*([\d.,]+)/.exec(tr);
        const units = unitsIn(tr);
        if (units.length) rows.push({ kind: form[1] === 'armyId' ? 'army' : 'fleet', id: Number(form[2]), homeId: home ? num((/value="(\d+)"/.exec(home) || [])[1]) : null, goldPerHour: gold ? num(gold[1]) : null, units });
    }
    const retreat = /function=abortFleetOperation[^"]*?cityId=(\d+)/.exec(html);
    const town = /view=island&(?:amp;)?cityId=(\d+)"[^>]*>\s*([^<]*?)\s*<\/a>/.exec(html);
    const owner = /view=avatarProfile&(?:amp;)?avatarId=(\d+)"[^>]*>\s*([^<]*?)\s*<\/a>/.exec(html);
    const cityId = Number(retreat?.[1] || town?.[1] || fallbackId) || null;
    if (!cityId) return null;
    const garrison = town ? unitsIn(html.slice(html.lastIndexOf('class="contentBox01h"'))) : [];
    return { cityId, name: town ? text(town[2]) : null, ownerId: owner ? Number(owner[1]) : null, owner: owner ? text(owner[2]) : null, rows, garrison };
}
