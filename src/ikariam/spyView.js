// spyView.js: the Hideout (view "safehouse") and the spy mission window (view "spyMissions"). Pure, no game access. Markup recorded 2026-12-22.
// Hideout: hidden inputs cityId / position (the town the Hideout stands in), "You can train N" with a list "N are waiting on their training",
// "N are currently working in the defense" (= at home), "N are currently in use" (= abroad), and a "Current Spy Missions" block with one
// div.spyinfo per target town (owner, town link with cityId, "N are currently in use", status text).
// Mission window: hidden input targetCity, header "Select mission for spies in <town>", and per own town a js_spyCount_<cityId> value
// (the agents that town has in the target town) followed by div.city_name.
const num = (s) => { const n = Number(String(s ?? '').replace(/[^\d]/g, '')); return Number.isFinite(n) ? n : null; };
const txt = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export function parseHideout(html) {
    const h = String(html ?? '');
    if (!/id="tabSafehouse"|Current Spy Missions|Spy on a mission/.test(h)) return null;
    const cityId = num((/name="cityId"\s+value="(\d+)"/.exec(h) || [])[1]);
    if (!cityId) return null;
    const stat = (re) => { const m = re.exec(h); return m ? num(m[1]) : null; };
    const out = {
        cityId, position: stat(/name="position"\s+value="(\d+)"/),
        capacity: stat(/You can train\s*(\d+)/i),
        waiting: stat(/(\d+)\s+are waiting on their training/i),
        home: stat(/(\d+)\s+are currently working in the defen[cs]e/i),
        abroad: stat(/(\d+)\s+are currently (?:in use|on a mission)(?=\s*<\/li>\s*<\/ul>\s*<\/div>\s*<\/div>\s*<\/div>)/i),
        missions: []
    };
    if (out.abroad == null) { const m = /spy_stats_content[\s\S]*?(\d+)\s+are currently (?:in use|on a mission)/i.exec(h); out.abroad = m ? num(m[1]) : null; }
    const at = Math.max(h.indexOf('Current Spy Missions'), h.indexOf('Spy on a mission'));
    const block = at >= 0 ? h.slice(at) : '';
    for (const part of block.split('<div class="spyinfo">').slice(1)) {
        const owner = /<li class="user">\s*<a href="[^"]*avatarId=(\d+)"[^>]*>([^<]*)<\/a>(?:\s*\[<a href="[^"]*allyId=(\d+)"[^>]*>([^<]*)<\/a>\])?/i.exec(part);
        const city = /<li[^>]*class="city"[^>]*>\s*<a[^>]*title="([^"]*)"[^>]*href="[^"]*cityId=(\d+)"[^>]*>([^<]*)<\/a>/i.exec(part);
        const cnt = /(\d+)\s+are currently (?:in use|on a mission)/i.exec(part);
        const status = /class="status">([^<]*)</i.exec(part);
        if (!city) continue;
        const co = /\((\d+):(\d+)\)\s*$/.exec(city[3]);
        out.missions.push({ targetId: Number(city[2]), town: txt(city[1]), x: co ? +co[1] : null, y: co ? +co[2] : null, owner: owner ? txt(owner[2]) : '', ownerId: owner ? Number(owner[1]) : null, ally: owner && owner[4] ? txt(owner[4]) : '', count: cnt ? num(cnt[1]) : null, status: status ? txt(status[1]) : '' });
    }
    return out;
}

export function parseMissionWindow(html) {
    const h = String(html ?? '');
    const target = num((/name="targetCity"\s+value="(\d+)"/.exec(h) || [])[1]);
    if (!target || !/js_spyCount_/.test(h)) return null;
    const town = txt((/Select mission for spies in\s*([^<]*)</i.exec(h) || [])[1]);
    const homes = [];
    for (const m of h.matchAll(/id="js_spyCount_(\d+)">\s*(\d+)\s*<\/span>[\s\S]*?<div class="city_name floatleft">([^<]*)<\/div>/g)) homes.push({ cityId: Number(m[1]), name: txt(m[3]), count: Number(m[2]) });
    return { targetId: target, town, homes };
}

// the whole reply: [[method, params], ...] -> { kind: 'hideout', ...} | { kind: 'mission', ...} | null
export function parseSpyReply(arr) {
    if (!Array.isArray(arr)) return null;
    const v = arr.find(t => Array.isArray(t) && t[0] === 'changeView' && Array.isArray(t[1]) && /^(safehouse|spyMissions)$/.test(String(t[1][0])) && typeof t[1][1] === 'string');
    if (!v) return null;
    if (v[1][0] === 'safehouse') { const r = parseHideout(v[1][1]); return r ? { kind: 'hideout', ...r } : null; }
    const r = parseMissionWindow(v[1][1]);
    return r ? { kind: 'mission', ...r } : null;
}

// Merge a spy reading into the stored state: { homes: { [cityId]: { at, capacity, waiting, home, abroad, missions: [...] } } }
export function mergeSpies(store, ev, now = Date.now()) {
    const homes = (store.homes ||= {});
    if (ev.kind === 'hideout') {
        const o = (homes[ev.cityId] ||= { missions: [] });
        Object.assign(o, { at: now, capacity: ev.capacity, waiting: ev.waiting, home: ev.home, abroad: ev.abroad, missions: ev.missions.map(m => ({ ...m, at: now })) });
        return true;
    }
    if (ev.kind === 'mission') {
        for (const hm of ev.homes) {
            const o = (homes[hm.cityId] ||= { missions: [] });
            // what an earlier reading (the Hideout) told about this town stays: the mission window only knows the name
            const prev = (o.missions || []).find(m => m.targetId === ev.targetId) || {};
            o.missions = (o.missions || []).filter(m => m.targetId !== ev.targetId);
            if (hm.count > 0) o.missions.push({ targetId: ev.targetId, town: ev.town || prev.town, x: prev.x ?? null, y: prev.y ?? null, owner: prev.owner || '', ownerId: prev.ownerId ?? null, ally: prev.ally || '', count: hm.count, status: '', at: now, fromMission: true });
            o.missionsAt = now;
        }
        return true;
    }
    return false;
}
