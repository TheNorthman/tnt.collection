import { tnt } from '../../core/tnt.js';
import { parseHighscoreHtml } from '../../ikariam/highscoreView.js';
import { bar, segBar, zoneBar, tip, frame } from '../../shared/tipFormat.js';
import { donorRating, islandSummary, mineRating, ratingLabel, nextState } from '../../shared/intel.js';
import { growthMultiUrl, citiesMultiUrl, parseGrowthMulti, parseCitiesMulti, MULTI_MAX, lookupHost, parseSiteLists, DEFAULT_LISTS, LISTS_URL, infoUrl, donateUrl, worldUrl, parseWorld, parseInfo, parseGrowth, trend } from '../../shared/ikaMap.js';
import { quarters, BOX_ORDER } from '../../shared/mapBox.js';
import { mergeList, mergeReport, mergeDetail, cleanup as cleanBattles, outcomeOf, opponent, lootTotal, lootSplit, sorted as sortedBattles, withPlayer, tally, prune as pruneBattles } from '../../shared/battles.js';
import { resolveSpyTarget, occupationKinds } from '../../shared/spyTarget.js';
import { removeSaved, formatMessages } from '../../shared/savedMessages.js';
import { icon } from '../../shared/icons.js';
import { gridHtml, unpackGrid } from '../../shared/battleGrid.js';
import { hidePremiumBanners } from '../../shared/premiumBanner.js';
import { mergeSpies } from '../../ikariam/spyView.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';
import { TNT_ARMY_UNITS, TNT_FLEET_UNITS } from '../../ikariam/static/units.js';
import { TNT_BUILDING_INFO } from '../../shared/buildingInfo.js';
import { newRecord, observeCityView, observeIsland, observeMine, donationPerDay, donationList, mineName, totalDonated, townList, awayStatus, describe, islandPlayerRefs, occupierRefs, townOwnerByName, observeOccupation, observeScores, SCORE_FIELDS, observeHighscore, reconcileRenames, rekey, recKey, findRecord, idOf, STATE_STYLE } from '../../shared/playerTrack.js';
// playerTracker: follow other players and see how they change over time (a leech who barely donates, a rival growing).
//  - pick: a star next to the player's name in the mine dialog's "Other players on this island" table
//  - record: passive. Every time an island view or mine dialog comes through (no extra game requests) the tracked player's towns on that
//    island and the donation shown in the mine dialog are compared with the last values; only differences are stored
//  - see: the "Players" tab of the TNT options (towns with levels, donations per day, change log, copy as text)
// Only public in-game values are stored, per player in tnt.data.storage.playerTracker = { players: { 'id:<player id>': record } } (a record has the key 'name:<lowercase name>' only until his id is known; see recKey in shared/playerTrack.js).
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const key = (name) => String(name || '').trim().toLowerCase();
// snapshots made before dev.61 could pair a new category with the old table: dropped once
const HS_VERSION = 2;
function hsReset() { const root = (tnt.data.storage.playerTracker ||= { players: {} }); if (root.hsVersion === HS_VERSION) return; Object.values(root.players || {}).forEach(r => { delete r.highscore; delete r.hsLabels; }); root.hsVersion = HS_VERSION; save(); }
const opt = (k, d) => { const v = tnt.settings.get(k, d); return v == null ? d : v; };
const db = () => (tnt.data.storage.playerTracker ||= { players: {} }).players ||= {};
const save = () => tnt.core.storage.save();
// Players are identified by id: a record's key is rk(rec) ('id:<id>'). A name is only a label: find(name) looks a record up by a name he has or had
// (for places where the game gives no id, e.g. battle reports); recOf(token) takes a key (what the links carry) or such a name.
const rk = (rec) => recKey(rec);
const find = (name) => findRecord(db(), { name });
const recOf = (token) => (token != null && db()[token]) || find(token);
const numId = (id) => (id != null && /^\d+$/.test(String(id)) ? Number(id) : id);
const refKey = (ref) => (ref.id ? 'id:' + ref.id : 'name:' + key(ref.name));
// the record keys follow the ids: a record that has learned an id moves to it (and records that turn out to be one player are merged)
function fixKeys() {
    const d = db();
    if (!Object.entries(d).some(([k, r]) => k !== rk(r))) return [];
    const done = rekey(d);
    done.forEach(x => { if (nav.v === 'player' && !db()[nav.pk]) { const r = find(nav.name || x.to); if (r) nav.pk = rk(r); } });
    return done;
}
const navRec = () => { let r = db()[nav.pk]; if (!r && nav.name) { r = find(nav.name); if (r) nav.pk = rk(r); } return r; };
const fmt = (n) => (n == null ? '?' : Number(n).toLocaleString('en-US'));
const when = (t) => new Date(t).toISOString().slice(0, 16).replace('T', ' ');

export function isTracked(name) { return !!find(name); }

// records still under a name key, or sharing a player id (a rename seen before ids were the keys): put under their ids and merged
function mergeSameIds() {
    try { const moved = Object.entries(db()).filter(([k, r]) => k !== rk(r)).length; if (!moved) return; fixKeys(); save(); tnt.core.bus.emit('playerTracker:changed', { events: moved }, 'playerTracker'); } catch (e) { /* ignore */ }
}
// Occupation rows of the Town News name the town the attackers came from. The owner of that town is looked up (island on screen, towns on the records);
// that player is followed and gets rec.occupies['n:<town>']. Unresolved rows stay in pt.occNews and are tried again at every island view.
function resolveOccNews(island, incoming) {
    const pt = tnt.data.storage.playerTracker, list = (pt.occNews ||= []);
    for (const it of incoming || []) { const id = `${it.date}|${it.town}|${it.from}`; if (!list.some(x => x.id === id)) list.push({ id, kind: it.kind, town: it.town, from: it.from, date: it.date }); }
    if (list.length > 60) list.splice(0, list.length - 60);
    const ignored = (pt.ignored ||= {}); let n = 0;
    for (const it of list) {
        if (it.by) continue;
        const who = townOwnerByName(db(), island, it.from); if (!who) continue;
        const me = Object.values(db()).find(r => r.self);
        if (me && (who.id && idOf(me) ? who.id === idOf(me) : key(who.name) === key(me.name))) { it.by = { me: true }; n++; continue; }
        const ref = { id: who.id, name: who.name };
        let rec = findRecord(db(), ref);
        if (!rec) {
            if (ignored[refKey(ref)] || ignored[key(ref.name)]) { it.by = { ignored: true }; continue; }
            rec = Object.assign(newRecord(who.name, Date.now(), who.id ? numId(who.id) : null), { auto: true, viaOccupation: true }); db()[rk(rec)] = rec;
        }
        (rec.occupies ||= {})['n:' + it.town] = { town: it.town, kind: it.kind, from: it.from, news: it.date, source: 'news', seen: Date.now() };
        it.by = { id: who.id, name: who.name }; n++;
    }
    if (n) { save(); tnt.core.bus.emit('playerTracker:changed', { events: n }, 'playerTracker'); }
}
function observeNow() {
    ensureIkaLists();
    setTimeout(() => { hsAuto().catch(() => { /* ignore */ }); }, 20000);
    mergeSameIds();
    const island = tnt.ikariam.get.island.current();
    try { if ((tnt.data.storage.playerTracker.occNews || []).some(x => !x.by)) resolveOccNews(island, null); } catch (e) { /* ignore */ }
    if (!island) return;
    // a player who renamed himself keeps his record: the game's player id (island town owner, mine table profile link) finds him again
    try {
        const pairs = [...(island.cities || []).filter(c => c && c.ownerId != null && c.ownerName).map(c => [c.ownerId, c.ownerName, 'owner']),
            ...((island.mine && island.mine.players) || []).filter(q => q && q.avatarId && q.name).map(q => [q.avatarId, q.name, 'avatar'])];
        const done = reconcileRenames(db(), pairs);
        if (done.length) {
            fixKeys();
            save(); tnt.core.bus.emit('playerTracker:changed', { events: done.length }, 'playerTracker');
        }
    } catch (e) { /* ignore */ }
    // our own player name: the owner of one of our towns on the island on screen (used to draw ourselves in the graph)
    try {
        const ownIds = Object.keys(tnt.data.storage.city || {});
        const mine = (island.cities || []).find(c => c && c.ownerName && ownIds.includes(String(c.id)));
        const ownRow = island.mine && (island.mine.players || []).find(p => p && p.own && p.name);   // the mine table marks our own row
        const myName = mine ? mine.ownerName : (ownRow ? ownRow.name : null);
        if (myName) {
            // we are followed like any other player (flag self), so there is something to compare with
            const pt = tnt.data.storage.playerTracker, myId = mine ? mine.ownerId : (ownRow ? ownRow.avatarId : null);
            let me = findRecord(db(), { id: myId, name: myName });
            Object.values(db()).forEach(r => { if (r.self && r !== me) delete r.self; });
            if (!me) { me = Object.assign(newRecord(myName, Date.now(), numId(myId)), { auto: true, self: true, state: 'friend' }); db()[rk(me)] = me; pt.ikaAutoTry = 0; save(); setTimeout(() => { ikaAuto().catch(() => { /* ignore */ }); }, 3000); }
            else if (!me.self) { me.self = true; save(); }
            if (pt.me) { if (pt.me.ikaMap && !me.ikaMap) me.ikaMap = pt.me.ikaMap; delete pt.me; save(); }
        }
    } catch (e) { /* ignore */ }
    // every other player on an island where the viewer has a town is followed automatically (stopping a player puts the name on the ignore list)
    if (opt('icAutoFollow', true) !== false && ownIslandIds().has(island.id)) {
        const ignored = (tnt.data.storage.playerTracker.ignored ||= {});
        for (const ref of islandPlayerRefs(island, Object.keys(tnt.data.storage.city || {}))) {
            if (findRecord(db(), ref) || ignored[refKey(ref)] || ignored[key(ref.name)]) continue;
            const rec = Object.assign(newRecord(ref.name, Date.now(), ref.kind === 'avatar' ? null : numId(ref.id)), { auto: true });
            if (ref.kind === 'avatar') rec.avatarId = ref.id;
            db()[rk(rec)] = rec;
        }
    }
    // whoever occupies a town on this island is followed, on any island (an occupier is often a stranger), unless he is us or was stopped on purpose
    let occChanged = 0;
    try {
        const ignored = (tnt.data.storage.playerTracker.ignored ||= {});
        for (const ref of occupierRefs(island)) {
            const me = Object.values(db()).find(r => r.self);
            if (me && (ref.id && idOf(me) ? ref.id === idOf(me) : key(ref.name) === key(me.name))) continue;
            if (findRecord(db(), ref) || ignored[refKey(ref)] || ignored[key(ref.name)]) continue;
            if (!ref.id && !ref.name) continue;
            const rec = Object.assign(newRecord(ref.name || ('#' + ref.id), Date.now(), ref.id ? numId(ref.id) : null), { auto: true, viaOccupation: true });
            if (ref.allyTag) rec.allyTag = ref.allyTag;
            db()[rk(rec)] = rec; occChanged++;
        }
    } catch (e) { tnt.core.debug.warn(`[TNT] playerTracker occupiers failed: ${e && e.message}`, 1); }
    const recs = Object.values(db());
    if (!recs.length) return;
    let changed = occChanged;
    for (const rec of recs) {
        try { changed += observeOccupation(rec, island); } catch (e) { /* ignore */ }
        changed += observeIsland(rec, island);
        if (island.mine) changed += observeMine(rec, island.mine, island);
    }
    if (fixKeys().length || Object.entries(db()).some(([k, r]) => k !== rk(r))) changed++;
    if (changed) { save(); tnt.core.bus.emit('playerTracker:changed', { events: changed }, 'playerTracker'); }
}

export function track(name) {
    const k = key(name);
    if (!k || find(name)) return false;
    const rec = newRecord(String(name).trim());
    db()[rk(rec)] = rec;
    const ig = tnt.data.storage.playerTracker.ignored || {};
    delete ig[k]; delete ig['name:' + k];
    save();
    observeNow();      // the island on screen is the first sighting
    return true;
}
export function untrack(name) {
    const rec = recOf(name); if (!rec) return false;
    delete db()[rk(rec)];
    const ig = (tnt.data.storage.playerTracker.ignored ||= {});
    ig[rk(rec)] = true; ig[key(rec.name)] = true;   // by id, and by name for a player whose id we have not seen
    save(); return true;
}

// ---- star in the mine dialog ----
// every player on our islands is followed automatically, so the mine table gets no marker any more (a marker left by an older version is removed)
function decorateStars(root = document) {
    root.querySelectorAll('.tntTrackStar').forEach(x => x.remove());
}

// ---- the Players tab ----
const GOODS = { 1: 'wine', 2: 'marble', 3: 'crystal', 4: 'sulfur' };
const goodIcon = (d) => { const f = d.kind === 'wood' ? 'wood' : GOODS[d.good]; return f ? `<img src="/cdn/all/both/resources/icon_${f}.png" alt="" style="height:16px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">` : ''; };
const ago = (t, now = Date.now()) => { const m = Math.max(0, Math.round((now - t) / 60000)); if (m < 60) return `${m}m`; const h = Math.round(m / 60); if (h < 48) return `${h}h`; const d = Math.round(h / 24); if (d < 14) return `${d}d`; return `${Math.round(d / 7)}w`; };
// own town on an island (stored cities carry islandId): the mine dialog and the island view only open from there
const ownCityOn = (islandId) => { const c = tnt.data.storage.city || {}; const id = Object.keys(c).find(k => c[k] && c[k].islandId === islandId); return id ? Number(id) : null; };
const allyLink = (rec) => (rec.allyTag ? (rec.allyId ? `<a class="tntPtGo" data-go-ally="${rec.allyId}" title="Open the alliance page">${esc(rec.allyTag)}</a>` : esc(rec.allyTag)) : `<span style="color:${COLOR.dim}">-</span>`);
const nameLink = (name) => `<a class="tntPtGo" data-go-highscore="${esc(name)}" title="Find ${esc(name)} in the highscore">${esc(name)}</a>`;
const islandLink = (name, d) => d.islandId ? `<a class="tntPtGo" data-go-island="${d.islandId}" title="Open this island">${esc(name)}</a>` : esc(name);
const mineLink = (d) => { const own = d.islandId ? ownCityOn(d.islandId) : null; const label = goodIcon(d) || esc(mineName(d)); return own ? `<a class="tntPtGo" data-go-mine="${own}:${d.kind === 'wood' ? 'wood' : 'luxury'}" title="${esc(mineName(d))}: open this mine (from your town on the island)">${label}</a>` : `<span title="${esc(mineName(d))} (needs one of your own towns on this island to open)">${label}</span>`; };
// a log line with the important parts in colour, the age first
const COLOR = { up: '#1d7a1d', down: '#b52a2a', info: '#1f5f99', warn: '#b8650b', dim: '#8a7a5a' };
const hi = (t, c) => `<b style="color:${COLOR[c]}">${t}</b>`;
function logLine(e, rec) {
    const age = `<span style="display:inline-block;width:34px;color:${COLOR.dim}" title="${when(e.t)}">${ago(e.t)}</span>`;
    // where: the island of the event, or (older events) the island the player's town of that id is on now
    const tw = rec && rec.towns ? rec.towns[e.cityId ?? e.city] : null;
    const where = e.islandId ? { id: e.islandId, name: e.islandName } : (tw && tw.islandId ? { id: tw.islandId, name: tw.islandName } : null);
    let xy = '';
    if (where && rec) { const src = [...Object.values(rec.towns || {}), ...Object.values(rec.donations || {})].find(o => o.islandId === where.id && o.x != null); if (src) xy = ` [${src.x}:${src.y}]`; }
    const isl = where ? ` <span style="color:${COLOR.dim}">on ${esc(where.name || 'island ' + where.id)}${xy}</span>` : '';
    const kind = e.kind === 'wood' ? 'sawmill' : 'luxury mine';
    let body;
    switch (e.type) {
        case 'donation': body = e.baseline || e.from == null ? `${hi(fmt(e.to), 'info')} donated to the ${kind}, first seen${isl}` : `${hi('+' + fmt(e.to - e.from), 'up')} donated to the ${kind} (total ${fmt(e.to)})${isl}`; break;
        case 'town-new': body = `${e.baseline ? 'Known town' : hi('New town', 'info')} ${hi(esc(e.town), 'info')} level ${hi(fmt(e.level), 'info')}${isl}`; break;
        case 'town-lost': body = `${hi('Town gone', 'down')} ${hi(esc(e.town), 'down')} (level ${fmt(e.level)})${isl}`; break;
        case 'town-level': body = `Town ${esc(e.town)} level ${fmt(e.from)} ${hi('\u2192 ' + fmt(e.to), (e.to || 0) >= (e.from || 0) ? 'up' : 'down')}${isl}`; break;
        case 'town-state': body = `Town ${esc(e.town)} status ${esc(e.from || 'normal')} ${hi('\u2192 ' + esc(e.to || 'normal'), 'warn')}${isl}`; break;
        case 'score': body = e.baseline || e.from == null ? `Total score ${hi(fmt(e.to), 'info')}, first seen` : `Total score ${hi((e.to >= e.from ? '+' : '') + fmt(e.to - e.from), e.to >= e.from ? 'up' : 'down')} (now ${fmt(e.to)})`; break;
        case 'ally': body = e.from == null ? `Alliance ${hi(esc(e.to || 'none'), 'warn')}, first seen` : `Alliance changed ${hi(esc(e.from || 'none'), 'dim')} \u2192 ${hi(esc(e.to || 'none'), 'warn')}`; break;
        case 'town-plague': body = `Town ${esc(e.town)}: ${hi(e.to ? 'plague' : 'plague over', e.to ? 'down' : 'up')}${isl}`; break;
        case 'building': body = e.from == null ? `Town ${esc(e.town)}: ${hi(esc(e.name), 'info')} built, level ${hi(fmt(e.to), 'up')}${isl}` : `Town ${esc(e.town)}: ${esc(e.name)} level ${fmt(e.from)} ${hi('\u2192 ' + fmt(e.to), (e.to || 0) >= (e.from || 0) ? 'up' : 'down')}${isl}`; break;
        case 'rename': body = `Changed name from ${hi(esc(e.from), 'dim')} \u2192 ${hi(esc(e.to), 'info')}`; break;
        default: body = esc(describe(e));
    }
    return `<div style="${e.baseline ? 'opacity:.7;' : ''}">${age}${body}</div>`;
}
const pct = (n, t) => (t > 0 ? Math.min(100, (n / t) * 100) : 0);
const pctText = (v) => (v > 0 ? (v < 10 ? v.toFixed(1) : String(Math.round(v))) + '%' : '0%');
const STYLE = `<style>
  .tntPage { display: inline-block; height: 24px; width: 24px; vertical-align: middle; }   /* the game's own page_prev / page_next buttons */
  .tntPagePrev { background-image: url(/cdn/all/both/interface/btn_min.png); }
  .tntPageNext { background-image: url(/cdn/all/both/interface/btn_max.png); }
  .tntGameGrid .nav a { visibility: hidden; }   /* the game pages its reserve with its own script: not available here */
.tntPt table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:6px}
.tntPt table.tntFlex{table-layout:auto}
.tntPt table.tntFlex td,.tntPt table.tntFlex th{overflow:visible;text-overflow:clip}
.tntPt th{background:#E7BF7B;color:#542C0F;font-weight:bold;padding:3px 4px;border:1px solid #D9A55B;text-align:left;white-space:normal;font-size:11px;vertical-align:bottom}
.tntPt td{padding:3px 6px;border:1px solid #E8CF9C;vertical-align:middle;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tntPt .r{text-align:right}
.tntPt tr.tot td{background:#F5E6B8;font-weight:bold}
.tntPt h4{margin:8px 0 2px;font-size:12px;color:#542C0F}
.tntPt a.tntPtGo{cursor:pointer;color:#1f5f99;text-decoration:underline}.tntPt a.tntPtGo:hover{color:#b52a2a}
.tntStats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:2px 0 4px}
.tntStat{display:flex;gap:8px;align-items:center;padding:5px 8px;border:1px solid #D9C98F;border-radius:4px;background:linear-gradient(#FFF9E0,#F4E7B8)}
.tntStatIcon{flex:none;min-width:30px;text-align:center}
.tntStatBig{font-size:19px;font-weight:bold;color:#542C0F;line-height:1.1}
.tntStatLabel{font-size:11px;color:#542C0F}
.tntStatSub{font-size:10px;color:#8a7a5a}
.tntIcGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px;margin-top:4px}
.tntIcWide{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.tntIcIsl{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.tntIcFrame{border:1px solid #D9A55B;border-radius:4px;background:#FBF3D5;padding:5px 7px;cursor:pointer;box-shadow:0 1px 2px #0003;min-width:0}
.tntIcFrame:hover{background:#FFF8DC;border-color:#B8860B}
.tntToggle{display:inline-block;font-size:10.5px;line-height:15px;padding:0 7px;margin:0 2px 2px 0;border:1px solid #b8860b;border-radius:9px;background:#F5EBC8;color:#542C0F;cursor:pointer;user-select:none}.tntToggle:hover{background:#EBD99A}.tntToggle.on{background:#b8860b;color:#fff;font-weight:bold}
.tntIcFrame.tntDragOver,.tntFold.tntDragOver{outline:2px dashed #b8860b}
.tntIcMine{font-size:11px;white-space:nowrap}
.tntIcState{display:inline-block;padding:0 5px;border:1px solid;border-radius:8px;font-size:10px;line-height:14px;cursor:pointer;white-space:nowrap}
.tntPt .legend span{display:inline-block;width:10px;height:10px;border:1px solid #0005;margin:0 3px 0 10px;vertical-align:middle}
</style>`;
// him and me as two bars, each as the share of everything donated to that mine on the island
const shareBars = (d) => d.total == null ? '<span title="Open this mine again to compare">open the mine again</span>' : bar({ pct: pct(d.amount, d.total), label: `him ${pctText(pct(d.amount, d.total))}`, right: fmt(d.amount), kind: 'info' }) + bar({ pct: pct(d.own, d.total), label: `me ${pctText(pct(d.own, d.total))}`, right: fmt(d.own), kind: 'ok' });
function highscoreTable(rec) {
    const cats = Object.entries(rec.highscore || {}).filter(([, l]) => l.length);
    if (!cats.length) return '<h4>Highscore positions</h4><div style="color:' + COLOR.dim + '">Not read yet: search for him in the highscore (click his name above) in the categories you want.</div>';
    const chg = (v, plain) => `<span style="color:${v > 0 ? COLOR.up : v < 0 ? COLOR.down : COLOR.dim}">${v > 0 ? '+' : ''}${plain ? v : fmt(v)}</span>`;
    return `<h4>Highscore positions <span style="font-weight:normal;color:${COLOR.dim}">(changes count from the first read of each category)</span></h4><table><colgroup><col style="width:26%"><col style="width:12%"><col style="width:17%"><col style="width:17%"><col style="width:12%"><col style="width:16%"></colgroup>
      <tr><th>Category</th><th class="r">Position</th><th class="r">Points</th><th class="r">Points change</th><th class="r">Places</th><th>Read</th></tr>
      ${cats.map(([k, l]) => { const last = l[l.length - 1], first = l[0];
        return `<tr><td>${esc((rec.hsLabels || {})[k] || k)}</td><td class="r">${fmt(last.pos)}</td><td class="r">${fmt(last.points)}</td><td class="r">${chg(last.points - first.points)}</td><td class="r">${chg(first.pos - last.pos, true)}</td><td title="${when(last.t)}">${ago(last.t)} ago</td></tr>`; }).join('')}</table>`;
}
function scoreTable(rec) {
    const list = rec.scores || [];
    if (!list.length) return '<h4>Points and scores</h4><div style="color:' + COLOR.dim + '">Not read yet: click one of his towns on the island view and the figures are stored.</div>';
    const first = list[0], last = list[list.length - 1], prev = list[list.length - 2] || null;
    const delta = (a, b) => (a == null || b == null || a === b ? `<span style="color:${COLOR.dim}">0</span>` : `<span style="color:${b > a ? COLOR.up : COLOR.down}">${b > a ? '+' : ''}${fmt(b - a)}</span>`);
    return `<h4>Points and scores <span style="font-weight:normal;color:${COLOR.dim}">(read ${ago(last.t)} ago, ${list.length} snapshot${list.length === 1 ? '' : 's'})</span></h4>
      <table><colgroup><col style="width:28%"><col style="width:18%"><col style="width:27%"><col style="width:27%"></colgroup>
      <tr><th>Figure</th><th class="r">Now</th><th class="r">Since previous read</th><th class="r">Since first read (${ago(first.t)} ago)</th></tr>
      ${SCORE_FIELDS.map(([k, label]) => `<tr><td>${label}</td><td class="r">${fmt(last[k])}</td><td class="r">${delta((prev || last)[k], last[k])}</td><td class="r">${delta(first[k], last[k])}</td></tr>`).join('')}</table>`;
}
function box(rec) {
    const towns = townList(rec);
    const days = donationPerDay(rec).slice(-7).reverse();
    const log = rec.log.slice(-40).reverse();
    const dons = donationList(rec);
    const mineTotal = dons.reduce((a, d) => a + (d.amount || 0), 0), ownTotal = dons.reduce((a, d) => a + (d.own || 0), 0), top = Math.max(mineTotal, ownTotal, 1);
    const rel = ownTotal > 0 ? ` (${mineTotal >= ownTotal ? (mineTotal / ownTotal).toFixed(1) + ' times mine' : Math.round((mineTotal / ownTotal) * 100) + '% of mine'})` : '';
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box" data-tnt-player="${esc(rk(rec))}">
      <h3 data-tnt-fold="player-${esc(rk(rec))}" style="color:${nameColor(rec)}">${awayPre(rec)}${esc(rec.name)}${awayChip(rec)}</h3>
      <div class="content" style="padding:4px 8px;">
        <div>Tracked since ${when(rec.since)}. Towns known: ${towns.length}.${rec.allyTag ? ` Alliance: ${allyLink(rec)}.` : ''} ${nameLink(rec.name)} in the highscore.
          </div>
        ${dons.length && frameOn('icPl_donations') ? `<h4>Donations in the ${dons.length} mine${dons.length === 1 ? '' : 's'} seen <span class="legend"><span style="background:#8fb8e0"></span>${esc(rec.name)}<span style="background:#7cc47c"></span>me</span></h4>
          ${bar({ pct: pct(mineTotal, top), label: `${esc(rec.name)}: ${fmt(mineTotal)}${rel}`, kind: 'info' })}${bar({ pct: pct(ownTotal, top), label: `Me (same mines): ${fmt(ownTotal)}`, kind: 'ok' })}
          <table><colgroup><col style="width:15%"><col style="width:16%"><col style="width:6%"><col style="width:8%"><col style="width:11%"><col style="width:11%"><col style="width:11%"><col style="width:12%"><col style="width:10%"></colgroup>
          <tr><th>Mine</th><th>Island</th><th class="r">Level</th><th class="r">Workers</th><th class="r">Him</th><th class="r">Me</th><th class="r">Island total</th><th>Share (him / me)</th><th>Seen</th></tr>
          ${dons.map(d => `<tr><td>${mineLink(d)}</td><td>${luxOfIsl(d)}${islandLink(d.islandName || 'island ' + d.islandId, d)}${d.x != null ? ` [${d.x}:${d.y}]` : ''}</td><td class="r">${fmt(d.level)}</td><td class="r">${fmt(d.workers)}</td><td class="r">${fmt(d.amount)}</td><td class="r">${d.total == null ? '?' : fmt(d.own)}</td><td class="r">${d.total == null ? '?' : fmt(d.total)}</td><td>${shareBars(d)}</td><td title="${when(d.seen)}">${ago(d.seen)} ago</td></tr>`).join('')}
          <tr class="tot"><td colspan="4">Total</td><td class="r">${fmt(mineTotal)}</td><td class="r">${fmt(ownTotal)}</td><td class="r">${fmt(dons.reduce((a, d) => a + (d.total || 0), 0))}</td><td colspan="2"></td></tr></table>` : ''}
        ${frameOn('icPl_scores') ? scoreTable(rec) : ''}
        ${frameOn('icPl_highscore') ? highscoreTable(rec) : ''}
        ${frameOn('icPl_towns') ? `<h4>Towns</h4>
        ${towns.length ? `<table><colgroup><col style="width:25%"><col style="width:10%"><col style="width:30%"><col style="width:15%"><col style="width:20%"></colgroup><tr><th>Town</th><th class="r">Level</th><th>Island</th><th>Status</th><th>Seen</th></tr>${towns.map(t => `<tr><td>${luxOfIsl(t)}${esc(t.name)}${spyTag(t.id)}</td><td class="r">${fmt(t.level)}</td><td>${luxOfIsl(t)}${islandLink(t.islandName || 'island ' + t.islandId, t)}${t.x != null ? ` [${t.x}:${t.y}]` : ''}</td><td>${esc(t.state || 'normal')}</td><td title="${when(t.seen)}">${ago(t.seen)} ago</td></tr>`).join('')}</table>` : '<div>No town seen yet. Visit the island the player lives on.</div>'}` : ''}
        ${frameOn('icPl_buildings') ? buildingsBlock(towns) : ''}
        ${days.length && frameOn('icPl_log') ? `<h4>Donated per day</h4><div>${days.map(d => `${d.day} +${fmt(d.delta)}`).join(', ')}</div>` : ''}
        ${frameOn('icPl_log') ? `<h4>Changes (newest first, age: m minutes, h hours, d days, w weeks)</h4>
        <div style="max-height:260px;overflow:auto;">${log.length ? log.map(e => logLine(e, rec)).join('') : 'Nothing yet.'}</div>` : ''}
      </div></div>`;
}
// ---- Intelligence Center: dashboard of island frames and player frames, island dashboard, player detail ----
let nav = { v: 'dash' };   // { v: 'dash' } | { v: 'messages' } | { v: 'island', id } | { v: 'player', name } | { v: 'battles' } | { v: 'battle', key }
const ownIslandIds = () => new Set(Object.values(tnt.data.storage.city || {}).map(c => c && c.islandId).filter(Boolean));
const PALETTE = ['#8fb8e0', '#f2c744', '#c79ee0', '#ea9b6b', '#7fd0cf', '#e0a0b8', '#b5c97a', '#a5a5d8'];
// vacation / inactive badge from the island view's town status (shown next to the name; the frame is dimmed a little)
const awayTip = (rec) => { const a = awayStatus(rec); if (!a) return '';
    return esc(`On ${a.kind} (the whole account, seen on one of his towns). ${a.since ? 'Seen changing to this ' + ago(a.since) + ' ago' : 'Already so when first seen'}; last seen ${ago(a.seen)} ago.`); };
// vacation = the game's palm picture in front of the name, inactive = chip with a big I in the same spot
const awayPre = (rec) => { const a = awayStatus(rec); if (!a) return '';
    if (a.kind === 'vacation') return `${icon('palm', awayTip(rec))} `;
    return `<span class="tntIcAway" title="${awayTip(rec)}" style="font-weight:bold;font-size:13px;line-height:14px;padding:0 5px;border:1px solid #7a6a4a;border-radius:8px;color:#7a6a4a;background:#E8E0CC">I</span> `; };
const awayChip = () => '';
const awaySummary = (recs) => { const n = { vacation: 0, inactive: 0 }; recs.forEach(r => { const a = awayStatus(r); if (a) n[a.kind]++; }); return n.vacation + n.inactive ? ` &middot; ${n.vacation ? n.vacation + ' on vacation' : ''}${n.vacation && n.inactive ? ', ' : ''}${n.inactive ? n.inactive + ' inactive' : ''}` : ''; };
const awayDim = (rec) => (awayStatus(rec) ? 'opacity:.72;' : '');
const stateOf = (rec) => (STATE_STYLE[rec.state] ? rec.state : '?');
const stateChip = (rec) => { if (rec.self) return `<span class="tntIcState" title="This is you" style="color:#1d7a1d;background:#DDF0D0;border-color:#1d7a1d">me</span>`;
    const st = STATE_STYLE[stateOf(rec)]; return `<span class="tntIcState" data-state-name="${esc(rk(rec))}" title="Click to change: ? / friend / neutral / enemy" style="color:${st.c};background:${st.bg};border-color:${st.c}">${st.t}</span>`; };
// the player's name takes the colour of his state (friend green, enemy red, neutral grey-blue, you green, unknown stays brown)
const nameColor = (rec) => rec.self ? '#1d7a1d' : (stateOf(rec) === '?' ? '#542C0F' : STATE_STYLE[stateOf(rec)].c);
// frame background: a dimmed tint of the state colour for players that are not '?' (you get the friend green)
const frameBg = (rec) => rec.self ? STATE_STYLE.friend.bg : (stateOf(rec) === '?' ? '' : STATE_STYLE[stateOf(rec)].bg);
const KIND_COLOR = { bad: '#ea6b62', warn: '#f2c744', ok: '#7cc47c', great: '#4aa3df', none: '#c8c0a8' };
// the donor gauge: the scale runs 0..2x of the fair share, zones: poor, low, fair, generous
const gauge = (rt, compact) => {
    if (rt.ratio == null && rt.seen) return zoneBar({ pct: 0, zones: [{ to: 100, color: KIND_COLOR.none }], label: 'No workers 0.00x', right: compact ? '' : '0 of 0' });
    if (rt.ratio == null) return `<div style="color:${COLOR.dim};font-size:10.5px">donor rating: not enough data (open his mines)</div>`;
    return zoneBar({ pct: Math.min(100, rt.ratio / 2 * 100), zones: [{ to: 17.5, color: KIND_COLOR.bad }, { to: 40, color: KIND_COLOR.warn }, { to: 60, color: KIND_COLOR.ok }, { to: 100, color: KIND_COLOR.great }], label: `${rt.label} ${rt.ratio.toFixed(rt.ratio < 1 ? 2 : 1)}x`, right: compact ? '' : `${fmt(Math.round(rt.actual))} of ${fmt(Math.round(rt.expected))}` });
};
// cumulative donations over time as a tiny line (from the logged changes)
// the inside of a town as it was last seen in the city view (an occupied port, a blockade...): every building with its level, biggest first
// My own average level per building type: over my towns that have the building (the highest one when a town has several), from the stored town data.
// "palaceOrColony" = the Palace or the Governor's Residence, whichever the town has (one merged column in the building table).
function myBuildingAverages() {
    const out = {};
    const add = (type, lv) => { if (lv > 0) { const o = (out[type] ||= { sum: 0, n: 0, best: 0 }); o.sum += lv; o.n++; o.best = Math.max(o.best, lv); } };
    try {
        const g = tnt.ikariam.get.city, ids = (g.list() || []).filter(c => c.own).map(c => c.id);
        for (const id of ids) {
            const bs = (g.buildings(id) || {}).byType || {};
            const lvl = (arr) => Math.max(0, ...(arr || []).map(x => x.level || 0));
            for (const [type, arr] of Object.entries(bs)) add(type, lvl(arr));
            add('palaceOrColony', Math.max(lvl(bs.palace), lvl(bs.palaceColony)));
        }
    } catch (e) { /* own data not available */ }
    return out;
}
// the building columns in the order of my building table (the columns as I arranged and showed them), else the definition order
function buildingColumnOrder() {
    let html = '';
    try { html = tnt.tableBuilder.buildTable('buildings') || ''; } catch (e) { /* table not available */ }
    const seen = [...new Set([...html.matchAll(/data-building-type="([^"]+)"/g)].map(m => m[1]))];
    return seen.length ? seen : TNT_BUILDING_DEFINITIONS.map(d => d.key);
}
// the inside of the towns as last seen in the city view: ONE compact table, a row per town (his levels, red = ahead of my average, green =
// behind), then a thick line and my average level of the same buildings in my empire. Columns are the buildings in my building table's order.
function buildingsBlock(towns) {
    const seen = towns.filter(t => t.buildings && Object.keys(t.buildings).length);
    if (!seen.length) return '';
    const mine = myBuildingAverages();
    const cell = 'padding:0 5px;line-height:1.4;white-space:nowrap;text-align:center';
    const defOf = (type) => TNT_BUILDING_DEFINITIONS.find(d => d.key === (type === 'palaceOrColony' ? 'palace' : type)) || {};
    const lvOf = (t, type) => type === 'palaceOrColony' ? Math.max(0, ...['palace', 'palaceColony'].map(k => (t.buildings[k] || {}).level || 0)) || null : ((t.buildings[type] || {}).level ?? null);
    const nameOf = (t, type) => type === 'palaceOrColony' ? "Palace / Governor's Residence" : ((t.buildings[type] || {}).name || defOf(type).name || type);
    const order = buildingColumnOrder();
    const have = new Set(seen.flatMap(t => order.filter(k => lvOf(t, k) != null)));
    const cols = order.filter(k => have.has(k));
    const myAvg = (k) => mine[k] ? mine[k].sum / mine[k].n : null;
    const tipData = (k, lv) => { let max = 0; try { max = tnt.settings.getMaxedLvl(k) || 0; } catch (e) { /* unknown */ } const m = mine[k]; return encodeURIComponent(JSON.stringify({ type: k === 'palaceOrColony' ? 'palace' : k, name: nameOf(seen[0], k), lv, max, myN: m ? m.n : 0, myAvg: m ? m.sum / m.n : 0, myBest: m ? m.best : 0 })); };
    const hd = (k) => { const top = Math.max(...seen.map(t => lvOf(t, k) || 0)); const d = defOf(k); return `<th style="${cell}" data-btip="${tipData(k, top)}">${d.icon ? `<img src="${d.icon}" alt="${esc(nameOf(seen[0], k))}" style="width:26px;height:22px;object-fit:contain;vertical-align:middle" onerror="this.replaceWith(document.createTextNode('${esc(nameOf(seen[0], k)).replace(/'/g, '')}'))">` : esc(nameOf(seen[0], k))}</th>`; };
    const col = (lv, my) => lv == null ? '' : my == null ? '' : lv - my > 0.05 ? 'color:#b52a2a' : lv - my < -0.05 ? `color:${COLOR.up}` : '';
    const rowOf = (t) => {
        const shared = cols.filter(k => lvOf(t, k) != null && myAvg(k) != null);
        const his = shared.reduce((a, k) => a + lvOf(t, k), 0) / (shared.length || 1);
        return `<tr><td style="${cell};text-align:left"><b>${esc(t.name)}</b> <span style="color:${COLOR.dim};font-size:10px" title="Last seen in the city view">${ago(t.bseen)}</span></td>${cols.map(k => { const lv = lvOf(t, k); return `<td style="${cell};${col(lv, myAvg(k))}" ${lv == null ? '' : `data-btip="${tipData(k, lv)}"`}>${lv == null ? '<span style="color:' + COLOR.dim + '">-</span>' : `<b>${lv}</b>`}</td>`; }).join('')}<td style="${cell};border-left:1px solid #c8a96a"><b>${shared.length ? his.toFixed(1) : '-'}</b></td></tr>`;
    };
    const sharedAll = cols.filter(k => myAvg(k) != null);
    const meAvg = sharedAll.length ? sharedAll.reduce((a, k) => a + myAvg(k), 0) / sharedAll.length : null;
    const mineRow = `<tr style="border-top:3px solid #8b6b3a"><td style="${cell};text-align:left;color:#542C0F"><b>My avg</b> <span style="color:${COLOR.dim};font-size:10px">my empire</span></td>${cols.map(k => `<td style="${cell};color:${COLOR.dim}">${myAvg(k) == null ? '-' : myAvg(k).toFixed(1)}</td>`).join('')}<td style="${cell};border-left:1px solid #c8a96a;color:${COLOR.dim}">${meAvg == null ? '-' : meAvg.toFixed(1)}</td></tr>`;
    return `<h4>Inside the towns <span style="font-weight:normal;color:${COLOR.dim}">(hover a building; my avg = my towns that have it, in the order of my building table; red = he is ahead of my average, green = behind)</span></h4><div style="overflow-x:auto"><table class="tntFlex" style="font-size:10.5px;border-collapse:collapse;width:auto"><tr><th style="${cell}"></th>${cols.map(hd).join('')}<th style="${cell};border-left:1px solid #c8a96a;color:${COLOR.dim}" title="Average level over the buildings that I have too">Avg</th></tr>${seen.map(rowOf).join('')}${mineRow}</table></div>`;
}
const sparkMetric = () => sortKey();
function spark(rec) {
    // the last 30 days of the selected metric (graph data) when there is one; for donations the old log-based method is the fallback
    const mk = sparkMetric(), mDef = METRICS.find(m => m[0] === mk) || METRICS[0];
    const from = Date.now() - 30 * 86400000, hist = seriesOf(rec, mk).filter(x => x[0] >= from);
    if (hist.length >= 2) {
        // scaled between the lowest and the highest value, so a fall below the starting value stays inside the picture
        const t0 = hist[0][0], t1 = hist[hist.length - 1][0], lo = Math.min(...hist.map(x => x[1])), hi = Math.max(...hist.map(x => x[1])), span = hi - lo;
        const d = hist.map(([t, v]) => `${((t - t0) / Math.max(1, t1 - t0) * 100).toFixed(1)},${(span > 0 ? 18 - (v - lo) / span * 16 : 18).toFixed(1)}`).join(' ');
        return `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:20px;display:block" title="${esc(mDef[1])}, last 30 days"><polyline points="${d}" fill="none" stroke="${hist[hist.length - 1][1] < hist[0][1] ? COLOR.down : '#4a8f3a'}" stroke-width="1.6"/></svg>`;   // red when the line ends below where it started
    }
    if (mk !== 'donations') return '';
    const ev = rec.log.filter(e => e.type === 'donation' && !e.baseline && e.from != null);
    if (ev.length < 2) return '';
    let acc = 0; const pts = [[rec.since, 0], ...ev.map(e => [e.t, (acc += e.to - e.from)])];
    const t0 = pts[0][0], t1 = pts[pts.length - 1][0] || t0 + 1, max = Math.max(1, acc);
    const d = pts.map(([t, v]) => `${((t - t0) / Math.max(1, t1 - t0) * 100).toFixed(1)},${(18 - v / max * 16).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:20px;display:block" title="donations since tracking started"><polyline points="${d}" fill="none" stroke="#4a8f3a" stroke-width="1.6"/></svg>`;
}
const crumbs = (...parts) => `<div class="tntPt" style="margin:0 0 4px;position:relative;display:flex;align-items:center;min-height:28px"><input type="button" class="button tntPtBack" style="position:relative;z-index:1" value="\u25C0 Intelligence Center" />${parts.length ? `<b style="position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:15px;color:#542C0F;pointer-events:none">${parts.join(' &rsaquo; ')}</b>` : ''}</div>`;

function ownIslandList(recs) {
    const city = tnt.data.storage.city || {}, map = new Map();
    Object.values(city).forEach(c => { if (c && c.islandId) { const o = map.get(c.islandId) || { id: c.islandId, towns: [] }; o.towns.push(c.name || ''); map.set(c.islandId, o); } });
    return [...map.values()].map(o => { const sum = islandSummary(recs, o.id); const meta = (sum.mines.wood || sum.mines.tradegood || {}).d || null; return { ...o, sum, meta }; });
}
const islandTitle = (isl) => (isl.meta ? `${esc(isl.meta.islandName || 'island ' + isl.id)}${isl.meta.x != null ? ` [${isl.meta.x}:${isl.meta.y}]` : ''}` : `island ${isl.id}`);
// the island's luxury good in front of its name (every island has wood, so only the luxury tells islands apart)
const luxIcon = (good) => goodIcon({ kind: 'tradegood', good }).replace('margin-right:4px;', 'margin-right:2px;').replace('height:16px', 'height:14px');
const islandIcons = (isl) => { const m = (isl.sum && isl.sum.mines) || {}; const d = m.tradegood && m.tradegood.d; return d ? luxIcon(d.good) : ''; };
// the luxury good of an island by its coordinates (stored once per island, also for islands where only a battle happened)
const luxOfCity = (cityId) => { const c = (tnt.data.storage.city || {})[cityId], m = c && /(\d+)\s*:\s*(\d+)/.exec(c.cityIslandCoords || ''); return m ? luxOfCoords(m[1], m[2]) : ''; };
const luxOfCoords = (x, y) => { const isl = (tnt.data.storage.island || {})[`${x}:${y}`]; return isl && isl.tradegoodType ? luxIcon(isl.tradegoodType) : ''; };
// luxury icon of a place given by coords (x, y) and/or island id (the record of one of our island/town/mine entries)
const luxOfIsl = (d) => { if (!d) return ''; if (d.x != null) { const i = luxOfCoords(d.x, d.y); if (i) return i; } const isl = d.islandId ? Object.values(tnt.data.storage.island || {}).find(i => i && String(i.id) === String(d.islandId)) : null; return isl && isl.tradegoodType ? luxIcon(isl.tradegoodType) : ''; };
// luxury icon of a town known only by name: one of our towns, else a town of a tracked player
const luxOfTownName = (name) => { const n = String(name || '').trim().toLowerCase(); if (!n) return ''; const own = Object.entries(tnt.data.storage.city || {}).find(([, c]) => c && String(c.name || '').toLowerCase() === n); if (own) return luxOfCity(own[0]); for (const r of Object.values(db())) { const t = Object.values(r.towns || {}).find(t => String(t.name || '').toLowerCase() === n); if (t) return luxOfIsl(t); } return ''; };
const weakOn = (recs, id) => recs.filter(r => { const rt = donorRating(r, new Set([id])); return rt.kind === 'bad'; });

// the island frames in the order the user dragged them (storage playerTracker.islandOrder, island ids); new islands go last
function orderedIslands(list) {
    const order = ((tnt.data.storage.playerTracker || {}).islandOrder || []).map(String);
    const rank = (i) => { const k = order.indexOf(String(i.id)); return k < 0 ? 9999 : k; };
    return list.map((i, n) => ({ i, n })).sort((a, b) => (rank(a.i) - rank(b.i)) || (a.n - b.n)).map(x => x.i);
}
function islandFrame(isl, recs) {
    const mines = ['wood', 'tradegood'].map(kind => {
        const m = isl.sum.mines[kind];
        if (!m) return `<div class="tntIcMine" style="color:${COLOR.dim}">${kind === 'wood' ? goodIcon({ kind: 'wood' }) : ''}not seen yet</div>`;
        const d = m.d, total = d.total;
        const segs = total != null ? [{ n: d.own || 0, color: '#7cc47c', title: 'me' }, ...m.donors.map((x, i) => ({ n: x.amount, color: PALETTE[i % PALETTE.length], title: x.name })), { n: Math.max(0, total - (d.own || 0) - m.donors.reduce((a, x) => a + x.amount, 0)), color: '#d8cfb4', title: 'others' }] : [];
        return `<div class="tntIcMine"><span style="width:20px;display:inline-block">${goodIcon(d)}</span><span style="width:34px;display:inline-block;color:#542C0F">Lv ${fmt(d.level)}</span><span style="display:inline-block;width:calc(100% - 58px);vertical-align:middle">${total == null ? '<span style="color:' + COLOR.dim + '">open again</span>' : segBar({ segs, label: `me ${pctText(pct(d.own || 0, total))}`, right: fmt(total) })}</span></div>`;
    }).join('');
    const weak = weakOn(recs, isl.id);
    return `<div class="tntIcFrame" data-go-idash="${isl.id}" data-isl-order="${isl.id}" draggable="true" title="Open the island dashboard (drag to move this frame)">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;white-space:nowrap"><span style="font-weight:bold;color:#542C0F;overflow:hidden;text-overflow:ellipsis">${islandIcons(isl)} ${islandTitle(isl)} <a class="tntPtGo" data-go-island="${isl.id}" title="Open this island in the game">&#8599;</a></span><span style="color:${COLOR.dim};font-size:10.5px">${isl.towns.length} own town${isl.towns.length === 1 ? '' : 's'} &middot; ${isl.sum.players.length} players</span></div>
      ${mines}
      <div style="font-size:10.5px;margin-top:2px">${weak.length ? `<b style="color:${COLOR.down}">${weak.length} weak donor${weak.length === 1 ? '' : 's'}</b>: ${esc(weak.slice(0, 2).map(r => r.name).join(', '))}${weak.length > 2 ? '...' : ''}` : `<span style="color:${COLOR.dim}">no weak donors seen</span>`}</div>
    </div>`;
}

function orderedPlayers(recs) {
    const root = (tnt.data.storage.playerTracker ||= { players: {} });
    const order = root.order || [], idx = (r) => { const i = Math.max(order.indexOf(rk(r)), order.indexOf(key(r.name))); return i < 0 ? 1e6 : i; };
    const own = ownIslandIds();
    const donated = (r) => donationList(r).filter(d => own.has(d.islandId)).reduce((a, d) => a + (d.amount || 0), 0);
    const mode = sortKey();
    const byName = (a, b) => a.name.localeCompare(b.name);
    // the latest reading of the selected metric (highscore data); players without data come last
    const val = (r) => { if (mode === 'donations') { const d = donated(r); if (d > 0) return d; } const sr = seriesOf(r, mode); return sr.length ? sr[sr.length - 1][1] : -1; };
    return recs.slice().sort((a, b) => (val(b) - val(a)) || byName(a, b));
}
// the sort chips are the highscore categories we hold data for; the chosen one also drives the small graphs
const sortKey = () => { const k = (tnt.data.storage.playerTracker || {}).sortMode; if (METRICS.some(m => m[0] === k)) return k; const d = opt('icGraphMetric', 'donations'); return METRICS.some(m => m[0] === d) ? d : 'donations'; };
const sortBar = () => {
    const cur = sortKey(), recs = Object.values(db());
    const has = (k) => k === 'donations' || recs.some(r => seriesOf(r, k).length > 0);
    return `<div style="margin:2px 0"><span style="font-size:10.5px">Show:</span> ${METRICS.filter(m => has(m[0]) || m[0] === cur).map(([k, l]) => `<span class="tntToggle${cur === k ? ' on' : ''}" data-sort-mode="${k}">${l}</span>`).join(' ')}</div>`;
};
// refresh icon after a player's name: scans that player's highscore categories now and shows the progress (n/13) until done
let hsNow = null;   // { name, n, total }
const refreshIcon = (rec) => hsNow && hsNow.name === rec.name
    ? `<span style="font-weight:normal;font-size:10.5px;color:${COLOR.dim}" title="Reading the highscore lists">&#8635; ${hsNow.n}/${hsNow.total}</span>`
    : `<span class="tntPtGo" data-hs-refresh="${esc(rk(rec))}" style="cursor:pointer;font-weight:bold;color:#542C0F" title="Read this player's highscore lists now">&#8635;</span>`;
// the frame of a player for a highscore category other than donations: only that category's figures
function metricFrame(rec, mk) {
    const m = METRICS.find(x => x[0] === mk) || METRICS[0], st = STATE_STYLE[stateOf(rec)];
    const sr = seriesOf(rec, mk), last = sr[sr.length - 1], pos = (((rec.highscore || {})[m[3]] || []).slice(-1)[0] || {}).pos;
    const delta = (days) => { if (!last) return null; const from = Date.now() - days * 86400000; const base = sr.filter(x => x[0] <= from).slice(-1)[0] || sr[0]; return sr.length >= 2 ? last[1] - base[1] : null; };
    const chg = (d, l) => d === null ? `<span style="color:${COLOR.dim}">${l} ?</span>` : `<span style="color:${d > 0 ? COLOR.up : d < 0 ? COLOR.down : COLOR.dim}">${l} ${d > 0 ? '+' : ''}${fmt(d)}</span>`;
    const lastChange = [...sr].reverse().find((x, i, arr) => arr[i + 1] && arr[i + 1][1] !== x[1]);
    const lastStep = lastChange ? (() => { const i = sr.indexOf(lastChange); const dv = lastChange[1] - sr[i - 1][1]; return `changed ${ago(lastChange[0])} ago <span style="color:${dv < 0 ? COLOR.down : COLOR.dim}">${dv > 0 ? '+' : ''}${fmt(dv)}</span>`; })() : 'no change yet';
    const readAt = (rec.hsCat || {})[m[3]] || rec.hsScanAt || (last && last[0]), readTxt = readAt ? `read ${ago(readAt)} ago · ` : '';
    return `<div class="tntIcFrame tntIcPlayer" data-go-player="${esc(rk(rec))}" data-order-name="${esc(rk(rec))}" style="border-left:4px solid ${st.c};${awayDim(rec)}${frameBg(rec) ? `background:${frameBg(rec)};` : ''}" title="Click for the details">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="color:${nameColor(rec)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${awayPre(rec)}${esc(rec.name)}${rec.allyTag ? ` <span style="font-weight:normal;color:${COLOR.dim}">[${esc(rec.allyTag)}]</span>` : ''} ${refreshIcon(rec)}${awayChip(rec)}</b>${stateChip(rec)}</div>
      <div style="font-size:10.5px;color:${COLOR.dim}">${esc(m[1])}${pos ? ` &middot; place ${fmt(pos)}` : ''}</div>
      <div style="font-size:15px;font-weight:bold;color:#542C0F;line-height:1.3">${last ? fmt(last[1]) : '?'}</div>
      <div style="font-size:10.5px">${chg(delta(7), '7 days')} &middot; ${chg(delta(30), '30 days')}</div>
      ${spark(rec)}
      <div style="font-size:10px;color:${COLOR.dim};white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="When the list was read last, and when this figure last changed">${readTxt}${lastStep}</div>
    </div>`;
}
function playerFrame(rec, own) {
    if (sortKey() !== 'donations') return metricFrame(rec, sortKey());
    const towns = townList(rec), rt = donorRating(rec), pts = (rec.scores || []).slice(-1)[0]?.score ?? null;
    const dons = donationList(rec).filter(d => own.has(d.islandId)), him = dons.reduce((a, d) => a + (d.amount || 0), 0);
    const week = Date.now() - 7 * 86400000, wk = rec.log.filter(e => e.type === 'donation' && !e.baseline && e.from != null && e.t >= week).reduce((a, e) => a + (e.to - e.from), 0);
    const last = rec.log.filter(e => !e.baseline).slice(-1)[0], st = STATE_STYLE[stateOf(rec)];
    return `<div class="tntIcFrame tntIcPlayer" data-go-player="${esc(rk(rec))}" data-order-name="${esc(rk(rec))}" style="border-left:4px solid ${st.c};${awayDim(rec)}${frameBg(rec) ? `background:${frameBg(rec)};` : ''}" title="Click for the details">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="color:${nameColor(rec)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${awayPre(rec)}${esc(rec.name)}${rec.allyTag ? ` <span style="font-weight:normal;color:${COLOR.dim}">[${esc(rec.allyTag)}]</span>` : ''} ${refreshIcon(rec)}${awayChip(rec)}</b>${stateChip(rec)}</div>
      <div style="font-size:10.5px;color:${COLOR.dim}">${towns.length} town${towns.length === 1 ? '' : 's'} &middot; levels ${fmt(towns.reduce((a, t) => a + (t.level || 0), 0))} &middot; ${pts == null ? 'points ?' : fmt(pts) + ' pts'}</div>
      ${gauge(rt, true)}
      <div style="font-size:10.5px">donated <b>${fmt(him)}</b> <span style="color:${wk > 0 ? COLOR.up : COLOR.dim}">${wk > 0 ? '+' + fmt(wk) + ' / 7d' : 'no gifts / 7d'}</span></div>
      ${spark(rec)}
      <div style="font-size:10px;color:${COLOR.dim};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last ? `${ago(last.t)} ago: ${esc(describe(last))}` : 'no change yet'}</div>
    </div>`;
}

const RES_ICON = (f) => `<img src="/cdn/all/both/resources/icon_${f}.png" alt="" style="height:26px;width:auto" onerror="this.remove()">`;
const statTile = (icon, big, label, sub) => `<div class="tntStat"><div class="tntStatIcon">${icon}</div><div><div class="tntStatBig">${big}</div><div class="tntStatLabel">${label}</div><div class="tntStatSub">${sub}</div></div></div>`;
// donation score gained over the last 30 days for several players in one graph (ika-map history), weakest first
// the biggest lines get strong, well separated colours (best first); the rest are thin and grey so they do not drown the picture
const GRAPH_COLORS = ['#d62728', '#1f77b4', '#2ca02c', '#ff7f0e', '#9467bd', '#17becf', '#8c564b', '#e377c2', '#bcbd22'];
const GRAPH_GREY = '#b8b09a';
// graph views: 'abs' = points gained, 'pct' = growth in % of the player's own start score (a small player is as visible as a big one),
// 'shape' = every line scaled to its own highest value. A click on a name in the legend hides that line (the others then fill the graph).
let graphMode = 'exact';   // 'exact' = the real scores (default since dev.142)
const graphHidden = new Set();
let graphSort = { k: 'gain', dir: -1 };   // legend order of the graph page: key (name, total, gain, pct), dir -1 = biggest first
// what the graph draws: [key, label, ika-map scoreType]. Donations come with the daily update, the others are fetched when picked (once a day per player).
const METRICS = [['score', 'Total score', 'score', 'score'], ['builders', 'Master builders', null, 'building_score_main'], ['buildings', 'Building levels', null, 'building_score_secondary'], ['research', 'Scientists', null, 'research_score_main'], ['researchLv', 'Levels of research', null, 'research_score_secondary'], ['army', 'Military', 'army_score_main', 'army_score_main'], ['ships', 'Gold stock', 'trader_score_secondary', 'trader_score_secondary'], ['offense', 'Offensive points', 'offense', 'offense'], ['defense', 'Defence points', 'defense', 'defense'], ['trade', 'Trader', 'trade', 'trade'], ['resources', 'Resources', 'resources', 'resources'], ['donations', 'Donations', 'donations', 'donations'], ['pillaging', 'Pillaging', 'pillaging', 'pillaging']];   // [key, label, ika-map scoreType, TNT highscore category]
const graphMetric = () => { const k = (tnt.data.storage.playerTracker || {}).graphMetric; return METRICS.some(m => m[0] === k) ? k : 'donations'; };
// TNT's own history: the highscore reader keeps {t, points} when a figure changed and refreshes `seen` when it did not, so a flat stretch is closed with a last point
const localSeries = (r, cat) => { const l = (r.highscore || {})[cat] || []; const out = l.map(e => [e.t, e.points]); const last = l[l.length - 1]; if (last && last.seen && last.seen > last.t) out.push([last.seen, last.points]); return out; };
// ika-map's history when it has one for the player, otherwise our own highscore readings
// the donations seen in the mine dialogs as a running total over time (one point per logged change), for a player the online data has no history for
const donationSeries = (r) => {
    const cur = new Map(), out = [];
    for (const e of (r.log || []).filter(x => x.type === 'donation' && Number.isFinite(x.to)).sort((a, b) => a.t - b.t)) {
        cur.set(`${e.islandId}:${e.kind}`, e.to);
        const sum = [...cur.values()].reduce((a, v) => a + v, 0);
        if (out.length && out[out.length - 1][0] === e.t) out[out.length - 1][1] = sum; else out.push([e.t, sum]);
    }
    return out;
};
const seriesOf = (r, k) => {
    const ika = (k === 'donations' ? (r.ikaMap && r.ikaMap.donate) : (((r.ikaMap || {}).series || {})[k] || {}).pts) || [];
    const m = METRICS.find(x => x[0] === k);
    if (ika.length >= 2) {   // highscore readings of TNT win over the online data: the online points only fill the time before our first reading
        const own = m && m[3] && k !== 'donations' ? localSeries(r, m[3]) : [];
        if (!own.length) return ika;
        const before = ika.filter(x => x[0] < own[0][0]);
        const all = before.concat(own);
        return all.length >= 2 ? all : ika;
    }
    const local = !m || !m[3] ? ika : localSeries(r, m[3]);
    if (local.length >= 2 || k !== 'donations') return local;
    const don = donationSeries(r);
    return don.length >= 2 ? don : local;
};
let metricBusy = null;
let graphCtl = '';   // the controls of the graph page, drawn in a side box
async function ensureMetric(k) {
    const pt = tnt.data.storage.playerTracker;
    const m = METRICS.find(x => x[0] === k);
    if (!pt || !m || !m[2] || k === 'donations' || metricBusy || !ikaOn()) return;
    const recs = Object.values(db()).filter(r => { const x = ((r.ikaMap || {}).series || {})[k]; return !x || Date.now() - x.at > IKA_DAY; });
    if (!recs.length || Date.now() - ((pt.metricTry || {})[k] || 0) < 10 * 60 * 1000) return;
    pt.metricTry = { ...(pt.metricTry || {}), [k]: Date.now() };
    const ctx = await ikaCtx(); if (ctx.error) return;
    metricBusy = k; try { rerender(); } catch (e) { /* ignore */ }
    try {
        for (let i = 0; i < recs.length; i += MULTI_MAX) {
            const part = recs.slice(i, i + MULTI_MAX);
            let hist = {};
            try { hist = parseGrowthMulti(await ikaGet(growthMultiUrl(part.map(r => r.name), ctx, m[2]))); } catch (e) { pt.ikaAutoErr = `${k}: ${e && e.message}`; break; }
            for (const r of part) { const h = hist[r.name.toLowerCase()]; r.ikaMap = r.ikaMap || { at: Date.now(), towns: [], donate: [] }; (r.ikaMap.series ||= {})[k] = { at: Date.now(), pts: (h || []).map(x => [x.t, x.p]).slice(-120) }; }
            save(); try { rerender(); } catch (e) { /* ignore */ }
            await new Promise(res => setTimeout(res, 1200));
        }
    } finally { metricBusy = null; try { rerender(); } catch (e) { /* ignore */ } }
}
// graph time range in days (0 = everything we have); one setting for the graph page and the dashboard graph
const RANGES = [[7, '7 days'], [14, '14 days'], [30, '30 days'], [90, '90 days'], [0, 'All']];
const graphDays = () => { const d = (tnt.data.storage.playerTracker || {}).graphRange; if (RANGES.some(r => r[0] === d)) return d; const dd = Number(opt('icGraphDays', 30)); return RANGES.some(r => r[0] === dd) ? dd : 30; };
const fmtShort = (v) => { const a = Math.abs(v); return a >= 1e9 ? (v / 1e9).toFixed(1) + 'G' : a >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : a >= 1e3 ? (v / 1e3).toFixed(a >= 1e4 ? 0 : 1) + 'k' : String(Math.round(v)); };
// focus = a player's name: the graph on that player's page. It starts with only him and me drawn; a click on a name in the legend adds or removes a line (pgShown, kept while this player's page stays open).
let pgFocus = '', pgShown = new Set();
function donationGraph(recs, full = false, focus = '') {
    if (focus !== pgFocus) { pgFocus = focus; pgShown = new Set(); }
    if (full) graphCtl = '';
    { const pt0 = tnt.data.storage.playerTracker || {}; graphMode = pt0.graphModeV === 2 && ['exact', 'abs', 'pct', 'shape'].includes(pt0.graphMode) ? pt0.graphMode : 'exact'; graphHidden.clear(); (pt0.graphHide || []).forEach(n => graphHidden.add(n)); }
        const now = Date.now(), days = graphDays(), from = days ? now - days * 86400000 : 0;
    const dayText = days ? `last ${days} days` : 'all we have';
    const mk = graphMetric(), mDef = METRICS.find(m => m[0] === mk);
    if (mDef[2] && mk !== 'donations' && !metricBusy) setTimeout(() => { ensureMetric(mk).catch(() => { /* ignore */ }); }, 50);
    const all = recs.filter(r => !r.self).map(r => {
        const pts = seriesOf(r, mk).map(([t, p]) => ({ t, p })).filter(x => x.t >= from);
        return pts.length >= 2 ? { name: r.name, pts, gain: pts[pts.length - 1].p - pts[0].p, pct: pts[0].p > 0 ? (pts[pts.length - 1].p - pts[0].p) / pts[0].p * 100 : 0 } : null;
    }).filter(Boolean).sort((a, b) => a.gain - b.gain).slice(0, Math.max(5, Number(opt('icGraphLines', 60)) || 60));   // the dashboard draws the same lines as the graph page
    const chip = (attr, k, label, on) => `<span class="tntToggle${on ? ' on' : ''}" ${attr}="${k}">${label}</span>`;
    const ctlHead = (t) => `<div style="margin:7px 0 2px;padding-top:4px;border-top:1px solid ${COLOR.dim};font-size:10.5px;font-weight:bold;letter-spacing:.4px;text-transform:uppercase;color:#542C0F">${t}</div>`;
    const metricBar = `${full ? ctlHead('Statistic').replace('margin:7px 0 2px;padding-top:4px;border-top:1px solid ' + COLOR.dim + ';', 'margin:0 0 2px;') : ''}<div style="margin:2px 0">${METRICS.map(([k, l]) => chip('data-graph-metric', k, l, mk === k)).join('')}</div>`;
    const rangeBar = full ? `${ctlHead('Period')}<div style="margin:2px 0">${RANGES.map(([d, l]) => chip('data-graph-range', d, l, days === d)).join('')}</div>` : '';
    // the dashboard graph has the same period buttons (one row, same setting as the graph page)
    const rangeRow = '';
    const rangeRight = full ? '' : `<span style="float:right"><span style="font-size:10.5px">Period:</span> ${RANGES.map(([d, l]) => chip('data-graph-range', d, l, days === d)).join('')}</span>`;
    const title = `${mDef[1]}, ${dayText}`;
    // on the graph page the controls go to a side box (graphCtl), the page itself only holds the chart
    const wrap = (body, extra = '') => { if (full) { graphCtl = `${metricBar}${rangeBar}${extra}`; return body; } return foldBox(focus ? 'pgraph' : 'graph', title, `(<a class="tntPtGo" data-go-graphs="1" style="color:#542C0F">open the graph page</a>)`, `${metricBar}${rangeRow}${extra}${body}`); };
    if (all.length < 2) return mk === 'donations' && !full && ikaOn() ? '' : wrap(`<div style="color:${COLOR.dim};padding:4px 2px">${metricBusy === mk ? 'Loading ...' : ikaOn() && mDef[2] ? 'No history yet for this. It is fetched once a day for the players you follow.' : 'No history yet. TNT reads the highscore of every followed player every few hours; a line needs two readings, so it appears after the second one.'}</div>${full ? `<div style="font-size:10.5px;color:${COLOR.dim};padding:2px">Tracked: ${recs.filter(r => !r.self).map(r => esc(r.name)).join(', ') || 'nobody yet'}</div>` : ''}`);
    // our own player is always in the graph, last, in black, so the others can be compared with us
    const me = recs.find(r => r.self);
    const mePts = me && seriesOf(me, mk).map(([t, p]) => ({ t, p })).filter(x => x.t >= from);
    if (mePts && mePts.length >= 2) all.push({ name: me.name, me: true, pts: mePts, gain: mePts[mePts.length - 1].p - mePts[0].p, pct: mePts[0].p > 0 ? (mePts[mePts.length - 1].p - mePts[0].p) / mePts[0].p * 100 : 0 });
    const rankOf = (l) => all.filter(x => !x.me && x.gain > l.gain).length;   // 0 = the biggest gain
    const colorOf = (l) => (l.me ? '#222' : rankOf(l) < GRAPH_COLORS.length ? GRAPH_COLORS[rankOf(l)] : GRAPH_GREY);
    // the chosen preset (saved) hides lines on top of the lines hidden by hand
    const sel = (tnt.data.storage.playerTracker || {}).graphSel || 'all';
    const others = all.filter(l => !l.me).sort((a, b) => a.gain - b.gain);   // smallest gain first
    const presetOut = focus ? new Set(others.filter(l => l.name !== focus && !pgShown.has(l.name)).map(l => l.name)) : new Set(sel === 'me' ? others.map(l => l.name) : sel === 'top5' ? others.slice(0, Math.max(0, others.length - 5)).map(l => l.name) : sel === 'small5' ? others.slice(5).map(l => l.name) : []);
    const isOff = (l) => (focus ? presetOut.has(l.name) : graphHidden.has(l.name) || presetOut.has(l.name));
    const lines = all.filter(l => !isOff(l));
    const val = (l, x) => (graphMode === 'exact' ? x.p : graphMode === 'pct' ? (l.pts[0].p > 0 ? (x.p - l.pts[0].p) / l.pts[0].p * 100 : 0) : x.p - l.pts[0].p);
    // falls are drawn too: the scale runs from the lowest to the highest value (always including 0); shape view scales a line by its biggest move up or down
    const shape = graphMode === 'shape';
    const peak = (l) => Math.max(1e-9, ...l.pts.map(x => Math.abs(val(l, x))));
    const norm = (l, x) => (shape ? val(l, x) / peak(l) : val(l, x));
    const W = 600, H = full ? 300 : 120;
    let svg = `<div style="color:${COLOR.dim};padding:8px">All lines are hidden. Click a name below to show it.</div>`;
    if (lines.length) {
        const allV = lines.flatMap(l => l.pts.map(x => norm(l, x)));
        let lo = Math.min(0, ...allV), hi = Math.max(0, ...allV);
        if (graphMode === 'exact') { const mx = Math.max(...allV); lo = Math.min(0, ...allV); hi = mx + Math.max(1e-9, (mx - lo) * 0.03); }   // the real scores, the scale starts at 0
        if (hi - lo < 1e-9) hi = lo + 1;
        const t0 = Math.min(...lines.map(l => l.pts[0].t)), t1 = Math.max(...lines.map(l => l.pts[l.pts.length - 1].t));
        const X = (t) => 4 + (t - t0) / Math.max(1, t1 - t0) * (W - 8), Y = (v) => H - 6 - (v - lo) / Math.max(1e-9, hi - lo) * (H - 14);
        const tickFr = full ? [0, 1 / 8, 2 / 8, 3 / 8, 4 / 8, 5 / 8, 6 / 8, 7 / 8, 1] : [0, 0.25, 0.5, 0.75, 1];
        const ticks = tickFr.map(f => lo + (hi - lo) * f);
        const yText = (v) => (shape ? `${Math.round(v * 100)}%` : graphMode === 'pct' ? `${v.toFixed(v < 10 ? 1 : 0)}%` : fmtShort(v));
        const grid = full ? ticks.map(v => `<line x1="4" x2="${W - 4}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e5d9ab" vector-effect="non-scaling-stroke"/>`).join('') : `<line x1="4" x2="${W - 4}" y1="${H - 6}" y2="${H - 6}" stroke="#bbb"/>`;
        const zero = lo < 0 ? `<line x1="4" x2="${W - 4}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#8a7a5a" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>` : '';
        const strong = (l) => l.me || rankOf(l) < GRAPH_COLORS.length;
        const poly = zero + lines.slice().sort((a, b) => (strong(a) - strong(b)) || (a.me ? 1 : 0) - (b.me ? 1 : 0)).map(l => { return `<polyline fill="none" stroke="${colorOf(l)}" stroke-width="${l.me ? 3 : strong(l) ? 2.2 : 1}" ${l.me ? 'stroke-dasharray="6 3" ' : ''}${strong(l) ? '' : 'opacity="0.8" '}vector-effect="non-scaling-stroke" points="${l.pts.map(x => `${X(x.t).toFixed(1)},${Y(norm(l, x)).toFixed(1)}`).join(' ')}"><title>${esc(l.me ? 'Me' : l.name)}</title></polyline>`; }).join('');
        const chart = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block;background:#fbf4dc;border:1px solid #d9c98f">${grid}${poly}</svg>`;
        if (full) {
            const dts = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1].map(f => new Date(t0 + (t1 - t0) * f)).map(d => `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`);
            svg = `<div style="display:flex;gap:4px"><div style="position:relative;width:46px;height:${H}px;font-size:10px;color:${COLOR.dim};flex:none">${ticks.map(v => `<div style="position:absolute;right:2px;top:${(Y(v) / H * 100).toFixed(1)}%;transform:translateY(-50%)">${yText(v)}</div>`).join('')}</div><div style="flex:1;min-width:0">${chart}<div style="display:flex;justify-content:space-between;font-size:10px;color:${COLOR.dim}">${dts.map(d => `<span>${d}</span>`).join('')}</div></div></div>`;
        } else svg = chart;
    }
    const modeBtn = (k, label) => chip('data-graph-mode', k, label, graphMode === k);
    const presets = full ? `${ctlHead('Players shown')}<div style="margin:2px 0">${chip('data-graph-sel', 'all', 'All', sel === 'all')}${chip('data-graph-sel', 'top5', 'Biggest 5', sel === 'top5')}${chip('data-graph-sel', 'small5', 'Smallest 5', sel === 'small5')}${chip('data-graph-sel', 'me', 'Only me', sel === 'me')}</div>` : '';
    const note = { exact: 'the real value of each player at every reading', abs: 'points gained per player', pct: 'growth in % of each player\'s own score', shape: 'each line scaled to its own highest value' }[graphMode];
    const sortVal = { name: (l) => String(l.me ? 'Me' : l.name).toLowerCase(), total: (l) => l.pts[l.pts.length - 1].p, gain: (l) => l.gain, pct: (l) => l.pct || 0 }[graphSort.k] || ((l) => l.gain);
    const byBig = all.slice().sort((a, b) => { const x = sortVal(a), y = sortVal(b); return (x < y ? -1 : x > y ? 1 : 0) * graphSort.dir || b.gain - a.gain; });   // biggest gain first, you in your place like anybody else
    const shown = full ? byBig : byBig.filter((l, i) => i < 12 || l.me || (focus && l.name === focus));   // the compact graph lists only you and the biggest in its legend, the page lists everybody
    const legItem = (l) => { const off = isOff(l); return `<a class="tntPtGo" ${focus ? 'data-pg-line' : 'data-graph-hide'}="${esc(l.name)}"${!focus && presetOut.has(l.name) ? ' data-preset-off="1"' : ''} title="Click to ${off ? 'show' : 'hide'} this line" style="display:flex;align-items:center;gap:5px;white-space:nowrap;cursor:pointer;text-decoration:none;color:#542C0F;padding:1px 3px;border-bottom:1px dotted #e2d6a8;${off ? 'opacity:.4;text-decoration:line-through' : ''}"><b style="color:${colorOf(l)};flex:none;width:12px;text-align:center">${l.me ? '\u2509' : '\u25A0'}</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;${l.me ? 'font-weight:bold' : ''}">${l.me ? 'Me' : esc(l.name)}</span><span title="Latest reading" style="flex:none;width:84px;text-align:right;font-variant-numeric:tabular-nums">${fmt(l.pts[l.pts.length - 1].p)}</span><span style="flex:none;width:76px;text-align:right;font-variant-numeric:tabular-nums">${l.gain > 0 ? '+' : ''}${fmt(l.gain)}</span><span style="flex:none;width:46px;text-align:right;color:${COLOR.dim};font-variant-numeric:tabular-nums">${l.pct ? `${l.pct > 0 ? '+' : ''}${l.pct.toFixed(l.pct < 10 ? 1 : 0)}%` : ''}</span></a>`; };
    const legHead = (() => { const th = (k, label, w, left) => `<a class="tntPtGo" data-graph-sort="${k}" title="Click to sort by ${label}" style="cursor:pointer;text-decoration:none;color:#542C0F;${left ? 'flex:1' : `flex:none;width:${w}px;text-align:right`}">${label}${graphSort.k === k ? (graphSort.dir < 0 ? ' \u25BC' : ' \u25B2') : ''}</a>`; return `<div style="display:flex;gap:5px;padding:1px 3px;border-bottom:1px solid ${COLOR.dim};font-weight:bold;color:#542C0F"><span style="flex:none;width:12px"></span>${th('name', 'Player', 0, true)}${th('total', 'Total', 84)}${th('gain', 'Gain', 76)}${th('pct', '%', 46)}</div>`; })();
    const dFmt = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const dStart = Math.min(...all.map(l => l.pts[0].t)), dEnd = Math.max(...all.map(l => l.pts[l.pts.length - 1].t));
    // tracked players without a line yet (fewer than two readings in the period) are listed too, last, so nobody tracked is missing
    const waiting = recs.filter(r => !r.self).map(r => ({ name: r.name, n: seriesOf(r, mk).filter(x => x[0] >= from).length })).filter(x => x.n < 2).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
    const waitItem = (w) => `<div title="A line needs two readings; the next highscore read adds it" style="display:flex;align-items:center;gap:5px;white-space:nowrap;color:${COLOR.dim};padding:1px 3px;border-bottom:1px dotted #e2d6a8"><b style="flex:none;width:12px;text-align:center;color:#c8c0a8">\u25A1</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(w.name)}</span><span style="flex:none;text-align:right;font-style:italic">${w.n ? '1 reading' : 'no reading yet'}</span></div>`;
    const lackNote = '';
    const dateLine = Number.isFinite(dStart) && Number.isFinite(dEnd) ? `<div style="font-size:10.5px;color:${COLOR.dim};margin-top:4px">From <b>${dFmt(dStart)}</b> to <b>${dFmt(dEnd)}</b> (${Math.max(1, Math.round((dEnd - dStart) / 86400000))} days). Gain = change over this period.</div>${lackNote}` : lackNote;
    const rowsAll = full ? [...shown.map(legItem), ...waiting.map(waitItem)] : [];
    const half = Math.ceil(rowsAll.length / 2);
    const legend = full
        ? `${dateLine}<div style="font-size:10.5px;margin-top:3px;display:grid;grid-template-columns:1fr 1fr;gap:0 14px"><div>${legHead}${rowsAll.slice(0, half).join('')}</div><div>${rowsAll.length > 1 ? legHead : ''}${rowsAll.slice(half).join('')}</div></div>`
        : (() => {   // like the graph page: two columns, the first one holds the biggest players
            const items = shown.map(legItem), h = Math.ceil(items.length / 2);
            return `<div style="font-size:10.5px;margin-top:4px">${shown.length < all.length ? `<div style="color:${COLOR.dim}">${all.length - shown.length} more not listed, <a class="tntPtGo" data-go-graphs="1" style="color:#542C0F">see all</a></div>` : ''}<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 14px"><div>${legHead}${items.slice(0, h).join('')}</div><div>${items.length > 1 ? legHead : ''}${items.slice(h).join('')}</div></div></div>`;
        })();
    return wrap(`${svg}${legend}`, `${full ? ctlHead('Scale') : ''}<div style="margin:2px 0">${rangeRight}${full ? '' : '<span style="font-size:10.5px">View:</span> '}${modeBtn('exact', 'Exact')}${modeBtn('abs', 'Points gained')}${modeBtn('pct', '% growth')}${modeBtn('shape', 'Shape only')}<div style="font-size:10.5px;color:${COLOR.dim};margin-top:2px">${note}, biggest first${metricBusy === mk ? ', loading more ...' : ''}</div></div>${presets}`);
}
function graphsView() {
    const recs = Object.values(db());
    return `${crumbs('Graphs')}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Graphs</h3><div class="content" style="padding:4px 8px;">${donationGraph(recs, true)}</div></div>`;
}
function dashboard(recs) {
    const own = ownIslandIds(), islands = ownIslandList(recs);
    let allTotal = 0, myTotal = 0, seenMines = 0;
    islands.forEach(i => ['wood', 'tradegood'].forEach(k => { const m = i.sum.mines[k]; if (m && m.d.total != null) { allTotal += m.d.total; myTotal += m.d.own || 0; seenMines++; } }));
    const rated = recs.filter(r => !r.self).map(r => ({ r, rt: donorRating(r) })).filter(x => x.rt.ratio != null).sort((a, b) => a.rt.ratio - b.rt.ratio);
    const weakest = rated.slice(0, 5);
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Intelligence Center</h3><div class="content" style="padding:4px 8px;">
      <div class="tntStats">
        ${statTile('<span style="display:inline-block;height:30px;overflow:hidden;border-radius:4px;line-height:0"><img src="/cdn/all/both/layout/btn_island.jpg" alt="" style="height:90px;width:auto;display:block"></span>', islands.length, `island${islands.length === 1 ? '' : 's'} of yours`, `${islands.length * 2} mines, ${seenMines} seen`)}
        ${statTile(RES_ICON('wood'), fmt(allTotal), 'donated by everyone', 'in the mines we have seen')}
        ${statTile(RES_ICON('wood'), `<span style="color:${COLOR.up}">${fmt(myTotal)}</span>`, 'donated by you', `${pctText(pct(myTotal, allTotal))} of all`)}
        ${statTile(RES_ICON('population'), recs.length, `player${recs.length === 1 ? '' : 's'} followed`, `${weakest.length} rated`)}
      </div>
      ${orderSecs([foldBox('islands', 'Islands', '(click a frame for the island dashboard)', `<div class="tntIcGrid tntIcIsl">${orderedIslands(islands).map(i => islandFrame(i, recs)).join('') || '<div>No island of yours is known yet.</div>'}</div>`),
        weakest.length ? foldBox('bad', 'Weakest donors', '(his donations against the share his workers ask for; 1.0x = fair)', `<div class="tntIcGrid tntIcWide">${weakest.map(x => `<div class="tntIcFrame" data-go-player="${esc(x.r.name)}" style="padding:3px 6px"><div style="display:flex;justify-content:space-between"><b>${esc(x.r.name)}</b>${stateChip(x.r)}</div>${gauge(x.rt, false)}</div>`).join('')}</div>`) : '',
        dashBattles(),
        dashSpies(),
        donationGraph(recs),
        foldBox('players', 'Players', `(click for the details, click the tag to set friend / neutral / enemy${awaySummary(recs)})`, `${sortBar()}<div class="tntIcGrid" id="tntIcPlayers">${orderedPlayers(recs).map(r => playerFrame(r, own)).join('') || '<div>No players yet. Visit your islands and open the mines.</div>'}</div>`)])}
    </div></div>`;
}

function islandDashboard(recs, id) {
    const isl = ownIslandList(recs).find(i => i.id === id) || { id, towns: [], sum: islandSummary(recs, id), meta: null };
    if (!isl.meta) isl.meta = (isl.sum.mines.wood || isl.sum.mines.tradegood || {}).d || null;
    const mineSection = (kind) => {
        const m = isl.sum.mines[kind];
        if (!m) return `<h4>${kind === 'wood' ? 'Saw Mill' : 'Luxury mine'}</h4><div style="color:${COLOR.dim}">Not seen yet: open the mine once.</div>`;
        const d = m.d, total = d.total;
        const maxAmt = Math.max(1, d.own || 0, ...m.donors.map(x => x.amount));
        const row = (name, amount, workers, rating, color, link, st) => `<tr><td>${link}${st || ''}</td><td class="r">${fmt(workers)}</td><td class="r">${fmt(amount)}</td><td>${bar({ pct: pct(amount, maxAmt), label: total ? pctText(pct(amount, total)) : '', kind: color })}</td><td>${rating}</td></tr>`;
        return `<h4>${mineLink(d)} ${esc(mineName(d))} level ${fmt(d.level)} <span style="font-weight:normal;color:${COLOR.dim}">${total == null ? '' : `all donated ${fmt(total)}, ${fmt(d.totalWorkers)} workers`} &middot; seen ${ago(d.seen)} ago</span></h4>
        <table><colgroup><col style="width:28%"><col style="width:10%"><col style="width:14%"><col style="width:24%"><col style="width:24%"></colgroup>
        <tr><th>Player</th><th class="r" title="Workers">${icon('citizen', 'Workers')}</th><th class="r" title="Donated">${goodIcon({ kind: 'wood' })} Donated</th><th>Share of donations</th><th>Donor rating (fair share asks ${'workers share'})</th></tr>
        ${total == null || m.donors.some(x => find(x.name)?.self) ? '' : row('me', d.own || 0, null, '', 'ok', '<b style="color:' + COLOR.up + '">Me</b>')}
        ${m.donors.map(x => { const rt = x.ratio == null ? { ratio: null } : { ratio: x.ratio, ...ratingLabel(x.ratio, x.amount), actual: x.amount, expected: x.expected }; const rec = find(x.name);
          return row(x.name, x.amount, x.workers, gauge(rt.ratio == null ? rt : rt, true), 'info', `<a class="tntPtGo" data-go-player="${esc(rec ? rk(rec) : x.name)}">${esc(x.name)}</a>`, rec ? ' ' + stateChip(rec) : ''); }).join('')}</table>`;
    };
    const players = isl.sum.players;
    return `${crumbs(islandIcons(isl) + ' ' + islandTitle(isl))}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>${islandIcons(isl)} ${islandTitle(isl)}</h3><div class="content" style="padding:4px 8px;">
      <div>Your towns here: <b>${esc(isl.towns.join(', ') || 'none')}</b> <a class="tntPtGo" data-go-island="${id}">open the island in the game</a></div>
      ${frameOn('icIsl_wood') ? mineSection('wood') : ''}${frameOn('icIsl_lux') ? mineSection('tradegood') : ''}
      ${frameOn('icIsl_players') ? `<h4>Players with towns on this island (${players.length})</h4>
      <table><colgroup><col style="width:22%"><col style="width:10%"><col style="width:10%"><col style="width:34%"><col style="width:24%"></colgroup>
      <tr><th>Player</th><th>Alliance</th><th>Status</th><th>Towns here</th><th>Donor rating here</th></tr>
      ${players.map(r => `<tr><td><a class="tntPtGo" data-go-player="${esc(rk(r))}">${esc(r.name)}</a></td><td>${allyLink(r)}</td><td>${stateChip(r)}</td><td style="white-space:normal">${Object.values(r.towns).filter(t => t.islandId === id).map(t => `${esc(t.name)} <span style="color:${COLOR.dim}">L${fmt(t.level)}${t.state ? ' ' + esc(t.state) : ''}${t.plague ? ' plague' : ''}</span>`).join(', ')}</td><td>${gauge(donorRating(r, new Set([id])), true)}</td></tr>`).join('') || '<tr><td colspan="5" style="color:' + COLOR.dim + '">No other player seen here.</td></tr>'}
      </table>` : ''}</div></div>`;
}

// Saved Diplomatic Advisor messages (made by the diplomacyInbox module, kept in tnt.data.storage.savedMessages).
const savedMsgs = () => tnt.data.storage.savedMessages || [];
const msgPicked = new Set(), msgOpen = new Set();
let msgText = null, msgArmed = false;
function messagesView() {
    const all = savedMsgs().slice().reverse();
    for (const k of [...msgPicked]) if (!all.some(m => m.key === k)) msgPicked.delete(k);
    const rows = all.map(m => `<div class="tntMsgRow" style="border-bottom:1px solid #d9c98f;padding:3px 0"><div class="tntMsgLine" data-msg-open="${esc(m.key)}" style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" class="tntMsgTick" data-msg-key="${esc(m.key)}" ${msgPicked.has(m.key) ? 'checked' : ''} style="margin:0;width:18px" /><span style="width:110px;font-weight:bold">${esc(m.sender || '-')}</span><span style="flex:1">${esc(m.subject || '-')}</span><span style="width:130px">${esc(m.town || '-')}</span><span style="width:120px;color:${COLOR.dim}">${esc(m.date || '-')}</span></div>${msgOpen.has(m.key) ? `<div style="white-space:pre-wrap;margin:4px 0 2px 28px;padding:6px 8px;background:#fff9;border-radius:3px">${esc(m.body || '(no text saved)')}</div>` : ''}</div>`).join('');
    return `${crumbs('Diplomacy messages')}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Saved diplomacy messages (${all.length})</h3><div class="content" style="padding:4px 8px;">
      <div style="margin:4px 0"><input type="button" class="button tntMsgAll" value="Select all" /> <input type="button" class="button tntMsgNone" value="Select none" /> <input type="button" class="button tntMsgGen" value="Generate text" /> <input type="button" class="button tntMsgDel" value="${msgArmed ? 'Click again to delete ' + msgPicked.size : 'Delete selected'}" /></div>
      ${all.length ? rows : 'Nothing saved yet. Tick messages in the Diplomatic Advisor inbox and press Save to TNT.'}
      ${msgText != null ? `<div style="margin-top:8px"><b>Text</b> <input type="button" class="button tntMsgCopy" value="Copy text" /> <input type="button" class="button tntMsgClose" value="Close text" /><textarea readonly class="tntMsgTa" style="width:98%;height:220px;font:12px monospace;box-sizing:border-box;display:block;margin-top:4px">${esc(msgText)}</textarea></div>` : ''}
    </div></div>`;
}
function onMsgClick(t) {
    const chosen = () => savedMsgs().filter(m => msgPicked.has(m.key));
    if (t.closest('.tntMsgAll')) savedMsgs().forEach(m => msgPicked.add(m.key));
    else if (t.closest('.tntMsgNone')) msgPicked.clear();
    else if (t.closest('.tntMsgGen')) { const sel = chosen(); msgText = sel.length ? formatMessages(sel) : 'Tick messages first.'; }
    else if (t.closest('.tntMsgClose')) msgText = null;
    else if (t.closest('.tntMsgCopy')) {
        const ta = document.querySelector('.tntMsgTa');
        if (ta && navigator.clipboard) navigator.clipboard.writeText(ta.value).then(() => { t.value = 'Copied'; }, () => { t.value = 'Press Ctrl+C'; });
        return true;
    } else if (t.closest('.tntMsgDel')) {
        const sel = chosen();
        if (!sel.length) return true;
        if (!msgArmed) { msgArmed = true; setTimeout(() => { if (msgArmed) { msgArmed = false; rerender(); } }, 3000); }
        else { msgArmed = false; let l = savedMsgs(); sel.forEach(m => { l = removeSaved(l, m.key); msgPicked.delete(m.key); }); tnt.data.storage.savedMessages = l; save(); }
    } else if (t.closest('.tntMsgTick')) {
        const k = t.closest('.tntMsgTick').getAttribute('data-msg-key');
        if (msgPicked.has(k)) msgPicked.delete(k); else msgPicked.add(k);
        return true;
    } else { const line = t.closest('[data-msg-open]'); if (!line) return false; const k = line.getAttribute('data-msg-open'); if (msgOpen.has(k)) msgOpen.delete(k); else msgOpen.add(k); }
    rerender();
    return true;
}

// ika-map.com (third party): towns and the Donate score history of a player. Only on the button, never by itself; the result is kept on the record.
async function ikaGet(url) {
    try { const r = await fetch(url, { credentials: 'omit' }); if (r.ok) return await r.json(); } catch (e) { /* CORS or page rules: try the userscript request below */ }
    if (typeof GM_xmlhttpRequest !== 'function') throw new Error('online data not reachable');
    return new Promise((res, rej) => GM_xmlhttpRequest({ method: 'GET', url, timeout: 20000, onload: (r) => { try { res(JSON.parse(r.responseText)); } catch (e) { rej(e); } }, onerror: () => rej(new Error('request failed')), ontimeout: () => rej(new Error('timeout')) }));
}
async function ikaGetText(url) {
    try { const r = await fetch(url, { credentials: 'omit' }); if (r.ok) return await r.text(); } catch (e) { /* CORS or page rules: try the userscript request below */ }
    if (typeof GM_xmlhttpRequest !== 'function') throw new Error('online data not reachable');
    return new Promise((res, rej) => GM_xmlhttpRequest({ method: 'GET', url, timeout: 20000, onload: (r) => res(r.responseText), onerror: () => rej(new Error('request failed')), ontimeout: () => rej(new Error('timeout')) }));
}
const IKA_LISTS_STALE = 7 * 24 * 3600 * 1000, IKA_LISTS_RETRY = 3 * 3600 * 1000;
// Which servers and worlds ika-map follows is read from ika-map's own site script (no list endpoint exists) and cached for 7 days.
async function refreshIkaLists() {
    const pt = tnt.data.storage.playerTracker; if (!pt) return;
    pt.ikaListsTry = Date.now();
    try { const l = parseSiteLists(await ikaGetText(LISTS_URL)); if (l) pt.ikaLists = { at: Date.now(), servers: l.servers, worlds: l.worlds }; } catch (e) { /* keep what we have */ }
    tnt.core.storage.save();
}
// Called when players are followed: asks ika-map for the list when we have none or it is 7 days old (failed tries wait 3 hours), then redraws.
let ikaListsBusy = false;
function ensureIkaLists() {
    const pt = tnt.data.storage.playerTracker; if (!pt || ikaListsBusy || tnt.settings.get('icOnlineData', true) === false || typeof location === 'undefined' || lookupHost(location.hostname, DEFAULT_LISTS).why === 'host') return;
    const age = Date.now() - ((pt.ikaLists && pt.ikaLists.at) || 0);
    if (pt.ikaLists && age < IKA_LISTS_STALE) { ikaAuto(); return; }
    if (Date.now() - (pt.ikaListsTry || 0) < IKA_LISTS_RETRY) return;
    ikaListsBusy = true;
    refreshIkaLists().finally(() => { ikaListsBusy = false; try { rerender(); } catch (e) { /* ignore */ } ikaAuto(); });
}
// ika-map features are shown only when its own list says this server and world are supported (nothing shown while the list is unknown).
const ikaOn = () => { const pt = tnt.data.storage.playerTracker || {}; return !!pt.ikaLists && !lookupHost(typeof location !== 'undefined' ? location.hostname : '', pt.ikaLists).why; };
async function ikaCtx() {
    const r = lookupHost(typeof location !== 'undefined' ? location.hostname : '', (tnt.data.storage.playerTracker || {}).ikaLists);
    return r.why ? { error: 'No online data for this world.' } : r;
}
// Once a day, on supported servers, ika-map is asked for all followed players, 5 names per call, and the world map is reloaded with it.
const IKA_DAY = 24 * 3600 * 1000;
let ikaAutoBusy = false;
async function ikaAuto() {
    const pt = tnt.data.storage.playerTracker;
    if (!pt || ikaAutoBusy || !ikaOn() || tnt.settings.get('icOnlineData', true) === false) return;
    // the world map is loaded the first time and then once a day
    if ((!pt.world || Date.now() - pt.world.at >= IKA_DAY) && Date.now() - (pt.ikaWorldTry || 0) >= 10 * 60 * 1000) { pt.ikaWorldTry = Date.now(); try { await loadWorldMap(); } catch (e) { /* ignore */ } }
    const all = Object.values(db());
    // a day after the last good run everybody is updated; in between only players that were never read (new players)
    const dayDue = !pt.ikaAutoOk || Date.now() - pt.ikaAutoOk >= IKA_DAY;
    const recs = dayDue ? all : all.filter(r => !r.ikaMap);
    if (!recs.length || Date.now() - (pt.ikaAutoTry || 0) < 10 * 60 * 1000) return;   // a failed run is tried again after 10 minutes
    const ctx = await ikaCtx(); if (ctx.error) { pt.ikaAutoErr = ctx.error; return; }
    ikaAutoBusy = true; pt.ikaAutoTry = Date.now(); pt.ikaAutoErr = null;
    let saved = 0;
    try {
        for (let i = 0; i < recs.length; i += MULTI_MAX) {
            const part = recs.slice(i, i + MULTI_MAX), list = part.map(r => r.name);
            let hist = {}, towns = {};
            try { hist = parseGrowthMulti(await ikaGet(growthMultiUrl(list, ctx))); } catch (e) { pt.ikaAutoErr = `growth: ${e && e.message}`; }
            try { towns = parseCitiesMulti(await ikaGet(citiesMultiUrl(list, ctx))); } catch (e) { pt.ikaAutoErr = `cities: ${e && e.message}`; }
            for (const r of part) {
                const k = r.name.toLowerCase(), h = hist[k], t = towns[k];
                if (!h && !t) { r.ikaMap = r.ikaMap || { at: Date.now(), towns: [], donate: [] }; continue; }   // not on ika-map: not asked again before the next day
                r.ikaMap = { ...(r.ikaMap || {}), at: Date.now(), ...(t ? { towns: t } : {}), ...(h ? { donate: h.map(x => [x.t, x.p]).slice(-120) } : {}) };
                saved++;
            }
            save();
            await new Promise(res => setTimeout(res, 1500));
        }
        if (!pt.ikaAutoErr) { if (dayDue) pt.ikaAutoOk = Date.now(); save(); }
    } catch (e) { pt.ikaAutoErr = `run: ${e && e.message}`; }
    ikaAutoBusy = false; try { rerender(); } catch (e) { /* ignore */ }
}
// Every 6 hours (or when the list is long, as fast as the gap allows) every followed player is searched in each highscore category, in the background (the game's own request, never shown).
const HS_TYPES = ['score', 'building_score_main', 'building_score_secondary', 'research_score_main', 'research_score_secondary', 'army_score_main', 'trader_score_secondary', 'offense', 'defense', 'trade', 'resources', 'donations', 'pillaging'];
let hsAutoBusy = false, hsAutoTimer = null;
// one player (13 searches, 3 s apart) every N minutes (default 3); a player is read again after N hours (default 6): a graph line needs several readings
const hsGap = () => Math.max(1, Number(opt('icHsGapMin', 3)) || 3) * 60 * 1000;      // Options > Intelligence Center
const HS_SKIP = 10 * 60 * 1000;   // a player whose lists failed twice waits this long before the next try
const hsReread = () => Math.max(1, Number(opt('icHsRereadH', 6)) || 6) * 3600 * 1000;   // one player (13 searches, 3 s apart) every 3 minutes
const hsLog = (pt, text) => { (pt.hsAutoLog ||= []).push(`${new Date().toTimeString().slice(0, 8)} ${text}`); if (pt.hsAutoLog.length > 30) pt.hsAutoLog.splice(0, pt.hsAutoLog.length - 30); };
// The scan is resumable: every category read is stamped on the player (hsCat), so a page reload in the middle (the game reloads the whole page on
// many clicks) only costs the lists not yet read. A run that never ended (pt.hsRun older than 15 s) is picked up again at once.
async function hsAuto() {
    const pt = tnt.data.storage.playerTracker;
    if (!pt || hsAutoBusy || tnt.settings.get('icAutoHighscore', true) === false || typeof tnt.ikariam?.do?.highscore?.search !== 'function' || !tnt.ikariam.observer.snapshot().cityId) return;
    const now = Date.now();
    const stale = !!(pt.hsRun && now - pt.hsRun.at > 15000);   // a run stamps itself every few seconds; this page is not running one (hsAutoBusy), so an older stamp is a dead run
    if (pt.hsRun && !stale) { clearTimeout(hsAutoTimer); hsAutoTimer = setTimeout(() => { hsAuto().catch(() => { /* ignore */ }); }, 20000); return; }
    const dueOf = (r) => HS_TYPES.filter(t => now - ((r.hsCat || {})[t] ?? r.hsScanAt ?? 0) >= hsReread());
    // a player whose categories are all read but whose run never ended (the page reloaded or the run stopped at the last list) never gets his
    // scan stamp, so the Status box counted him as waiting for ever: stamp him with the time of his newest list
    for (const r of Object.values(db())) { const last = Math.max(0, ...Object.values(r.hsCat || {})); if (last && !dueOf(r).length && (!r.hsScanAt || now - r.hsScanAt >= hsReread())) r.hsScanAt = last; }
    let rec = stale ? (db()[pt.hsRun.pk] || find(pt.hsRun.name)) : null;
    if (rec && !dueOf(rec).length) rec = null;
    if (!rec) rec = Object.values(db()).find(r => dueOf(r).length && (!r.hsTryAt || now - r.hsTryAt >= HS_SKIP));
    if (!rec || (!stale && now - (pt.hsAutoTry || 0) < hsGap() - 5000)) return;
    hsAutoBusy = true; pt.hsAutoTry = now; pt.hsAutoErr = null; pt.hsRun = { name: rec.name, pk: rk(rec), at: now };
    let ok = 0, bad = 0, retryNow = false;
    try {
        for (const type of dueOf(rec)) {
            const d = await tnt.ikariam.do.highscore.search(rec.name, type);
            if (d) { ok++; bad = 0; pt.hsAutoN = (pt.hsAutoN || 0) + 1; tnt.core.bus.emit('ikariam:highscore.seen', d, 'playerTracker'); }
            else if (tnt.ikariam.do.highscore.last()?.noRows) { bad = 0; hsLog(pt, `${rec.name} ${type}: not on this list`); }   // answered, the player just has no rank here: not a failure
            else { bad++; hsLog(pt, `${rec.name} ${type}: no list ${JSON.stringify(tnt.ikariam.do.highscore.last())}`); if (bad >= 3) throw new Error('the game did not return a highscore list (3 in a row)'); }
            (rec.hsCat ||= {})[type] = Date.now();   // tried: a category the player is not on is asked again only after the next interval
            pt.hsRun = { name: rec.name, pk: rk(rec), at: Date.now() }; save();
            await new Promise(r => setTimeout(r, 3000));
        }
        rec.hsScanAt = Date.now(); rec.hsRetried = false; hsLog(pt, `${rec.name}: ${ok} lists`);
    } catch (e) {
        // a failed player gets one more try a minute later; if that fails too he waits 10 minutes and the next player goes first
        pt.hsAutoErr = e && e.message; retryNow = !rec.hsRetried; if (retryNow) rec.hsRetried = true; else { rec.hsRetried = false; rec.hsTryAt = Date.now(); }
        hsLog(pt, `${rec.name}: stopped, ${pt.hsAutoErr}${retryNow ? ' (trying again in a minute)' : ''}`);
    }
    pt.hsRun = null; save();
    hsAutoBusy = false; try { rerender(); } catch (e) { /* ignore */ }
    // the next player in 3 minutes; after a first failure the same player again in one minute
    clearTimeout(hsAutoTimer); hsAutoTimer = setTimeout(() => { if (retryNow) pt.hsAutoTry = 0; hsAuto().catch(() => { /* ignore */ }); }, retryNow ? 60000 : hsGap());
}
// the refresh icon: read every highscore category of one player now (all 13, 3 s apart), whatever their age
async function hsScanNow(name) {
    const pt = tnt.data.storage.playerTracker, rec = pt && recOf(name);
    if (!rec || hsAutoBusy || hsNow || typeof tnt.ikariam?.do?.highscore?.search !== 'function') return;
    hsAutoBusy = true; hsNow = { name: rec.name, n: 0, total: HS_TYPES.length }; pt.hsRun = { name: rec.name, pk: rk(rec), at: Date.now() }; rerender();
    let ok = 0;
    try {
        for (const type of HS_TYPES) {
            const d = await tnt.ikariam.do.highscore.search(rec.name, type);
            if (d) { ok++; tnt.core.bus.emit('ikariam:highscore.seen', d, 'playerTracker'); }
            (rec.hsCat ||= {})[type] = Date.now(); hsNow.n++; pt.hsRun = { name: rec.name, pk: rk(rec), at: Date.now() }; save(); try { rerender(); } catch (e) { /* ignore */ }
            await new Promise(r => setTimeout(r, 3000));
        }
        rec.hsScanAt = Date.now(); rec.hsRetried = false; rec.hsTryAt = 0; hsLog(pt, `${rec.name}: ${ok} lists (refresh icon)`);
    } catch (e) { hsLog(pt, `${rec.name}: refresh stopped, ${e && e.message}`); }
    pt.hsRun = null; hsNow = null; hsAutoBusy = false; save(); try { rerender(); } catch (e) { /* ignore */ }
}
let ikaBusy = null, ikaMsg = '';
const IKA_WAIT = 3 * 3600 * 1000;   // ika-map is a third party: no refresh more often than every 3 hours
const waitText = (ms) => { const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; };
async function fetchIkaMap(rec) {
    const ctx = await ikaCtx();
    if (ctx.error) { ikaMsg = ctx.error; rerender(); return; }
    const left = rec.ikaMap ? IKA_WAIT - (Date.now() - rec.ikaMap.at) : 0;
    if (left > 0) { ikaMsg = `Online data was fetched ${ago(rec.ikaMap.at)} ago: next update in ${waitText(left)}.`; rerender(); return; }
    ikaBusy = rec.name; ikaMsg = ''; rerender();
    try {
        const info = parseInfo(await ikaGet(infoUrl(rec.name, ctx)));
        const hist = parseGrowth(await ikaGet(donateUrl(rec.name, ctx)));
        if (!info && !hist) ikaMsg = 'No online data for this name.';
        else { rec.ikaMap = { at: Date.now(), ...(info || {}), donate: (hist || []).map(x => [x.t, x.p]).slice(-120) }; save(); }
    } catch (e) { ikaMsg = `Online data failed: ${e && e.message}`; }
    ikaBusy = null; rerender();
}
function ikaBox(rec) {
    if (!ikaOn()) return '';
    const m = rec.ikaMap, busy = ikaBusy === rec.name;

    const btn = `<span style="color:${COLOR.dim}">${busy ? 'Updating online data...' : m && m.at ? `Online data read ${ago(m.at)} ago` : 'Online data not read yet'}</span>`;
    let body = '';
    if (m) {
        const donate = '';
        const towns = (m.towns || []).length ? `<h4>Towns: ${m.towns.length}</h4><table><tr><th>Town</th><th>Coords</th><th>Level</th><th>Wood</th><th>Luxury</th></tr>${m.towns.map(t => `<tr><td>${esc(t.name)}</td><td>${esc(t.coords)}</td><td>${fmt(t.level)}</td><td>${fmt(t.wood)}</td><td>${GOODS[t.good] ? `<img src="/cdn/all/both/resources/icon_${GOODS[t.good]}.png" alt="" style="height:14px;vertical-align:middle" onerror="this.remove()"> ` : ''}${fmt(t.lux)}</td></tr>`).join('')}</table>
          <div>Total town levels <b>${fmt(m.towns.reduce((a, t) => a + (t.level || 0), 0))}</b>${(m.alliances || []).length ? `. Alliance history: ${m.alliances.map(esc).join(', ')}` : ''}</div>` : '';
        body = `${donate}${towns}<div style="font-size:10.5px;color:${COLOR.dim}">Fetched ${ago(m.at)} ago from an online source (data may lag the game).</div>`;
    }
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>Online data</h3><div class="content" style="padding:4px 8px;">
      <div>${btn} <span style="color:${COLOR.dim};font-size:10.5px">Updated automatically once a day (5 players per call).</span></div>${ikaMsg ? `<div style="color:#c0392b">${esc(ikaMsg)}</div>` : ''}${body}
    </div></div>`;
}

// World map (own drawing from the ika-map world list): occupied islands, our towns and the followed players' towns by status. Loaded by button (about 2 MB).
let mapBusy = false, mapMsg = '';
let mapIslands = null, mapSel = null, mapDownAt = null;   // all towns per island (memory only, about 2 MB), the selected island (x*100+y)
const MAP_FULL = 100 * 7 + 8;
let mapVb = { x: -4, y: -4, w: MAP_FULL };   // visible part of the map (svg viewBox), kept between redraws
const mapVbText = () => `${mapVb.x} ${mapVb.y} ${mapVb.w} ${mapVb.w}`;
async function loadWorldMap() {
    const ctx = await ikaCtx();
    if (ctx.error) { mapMsg = ctx.error; rerender(); return; }
    const wl = (tnt.data.storage.playerTracker || {}).world;
    if (wl && Date.now() - wl.at < IKA_WAIT) { mapMsg = `World data was loaded ${ago(wl.at)} ago: next update in ${waitText(IKA_WAIT - (Date.now() - wl.at))}.`; rerender(); return; }
    mapBusy = true; mapMsg = ''; rerender();
    try {
        const names = new Set(Object.values(db()).map(r => r.name.toLowerCase()));
        const w = parseWorld(await ikaGet(worldUrl(ctx)), names);
        if (!w) mapMsg = 'No online world data.';
        else { mapIslands = w.islands; const root = (tnt.data.storage.playerTracker ||= { players: {} }); root.world = { at: Date.now(), occupied: w.occupied, towns: w.towns }; save(); }
    } catch (e) { mapMsg = `Online data failed: ${e && e.message}`; }
    mapBusy = false; rerender();
}
// zoom and pan the world map by changing the svg viewBox (no redraw)
function mapSetView(svg, nx, ny, nw) {
    nw = Math.max(40, Math.min(MAP_FULL, nw));
    nx = Math.max(-4, Math.min(-4 + MAP_FULL - nw, nx)); ny = Math.max(-4, Math.min(-4 + MAP_FULL - nw, ny));
    mapVb = { x: nx, y: ny, w: nw };
    svg.setAttribute('viewBox', mapVbText());
}
function mapZoomAt(svg, factor, fx = 0.5, fy = 0.5) {
    const nw = Math.max(40, Math.min(MAP_FULL, mapVb.w / factor));
    mapSetView(svg, mapVb.x + (mapVb.w - nw) * fx, mapVb.y + (mapVb.w - nw) * fy, nw);
}
let mapDrag = null;
function onMapWheel(e) {
    const svg = e.target && e.target.closest && e.target.closest('.tntMapSvg');
    if (!svg || !e.ctrlKey) return;   // a plain wheel scrolls the dialog, Ctrl + wheel zooms
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    mapZoomAt(svg, e.deltaY < 0 ? 1.25 : 0.8, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
}
function onMapMouse(e) {
    if (e.type === 'mousedown') {
        const svg = e.target && e.target.closest && e.target.closest('.tntMapSvg');
        if (!svg || e.button !== 0) return;
        e.preventDefault();
        mapDrag = { svg, x: e.clientX, y: e.clientY, vb: { ...mapVb } }; mapDownAt = { x: e.clientX, y: e.clientY };
    } else if (e.type === 'mousemove' && mapDrag) {
        const r = mapDrag.svg.getBoundingClientRect(), k = mapDrag.vb.w / r.width;
        mapSetView(mapDrag.svg, mapDrag.vb.x - (e.clientX - mapDrag.x) * k, mapDrag.vb.y - (e.clientY - mapDrag.y) * k, mapDrag.vb.w);
    } else if (e.type === 'mouseup') mapDrag = null;
}

// the followed players' towns the map draws: a player unticked in the legend (rec.mapHidden) is left out
const mapShown = (w) => w.towns.filter(t => !find(t.pn)?.mapHidden);
function mapLegend(w, own, recs) {
    const sw = (css, text, extra = '') => `<div style="display:flex;align-items:center;gap:6px;margin:2px 0"><span style="display:inline-block;flex:none;width:11px;height:11px;box-sizing:border-box;${css}"></span><span>${text}${extra}</span></div>`;
    const byState = {};
    mapShown(w).forEach(t => { const r = find(t.pn), st = r ? stateOf(r) : '?'; byState[st] = (byState[st] || 0) + 1; });
    const rows = Object.values(recs).map(r => ({ r, n: w.towns.filter(t => t.pn === r.name.toLowerCase()).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
    return `<b>Legend</b>
      ${sw('background:#bcd9f2', 'Island with players')}${sw('border:2px solid #19c519', `Island with your towns (${own.length})`)}
      <div style="margin-top:4px;color:${COLOR.dim}">Followed players' towns</div>
      ${['friend', 'neutral', 'enemy', '?'].map(k => sw(`background:${STATE_STYLE[k].c};border:1px solid #000`, k === '?' ? 'status not set' : STATE_STYLE[k].t, ` <span style="color:${COLOR.dim}">${byState[k] || 0}</span>`)).join('')}
      <div style="color:${COLOR.dim}">A box split in four: players with different statuses on that island.</div>
      ${rows.length ? `<div style="margin-top:4px;color:${COLOR.dim}">Players on the map (untick to hide)</div>${rows.map(({ r, n }) => `<div style="display:flex;align-items:center;gap:4px;${r.mapHidden ? 'opacity:.5;' : ''}"><input type="checkbox" class="tntMapShow" data-show-name="${esc(rk(r))}" title="Show this player on the map" style="margin:0;flex:none"${r.mapHidden ? '' : ' checked'} />${sw(`background:${STATE_STYLE[stateOf(r)].c};border:1px solid #000`, `<a class="tntPtGo" data-go-player="${esc(rk(r))}">${esc(r.name)}</a>${r.allyTag ? ` <span style="color:${COLOR.dim}">[${esc(r.allyTag)}]</span>` : ''}`, ` <span style="color:${COLOR.dim}">${n}</span>`)}</div>`).join('')}` : ''}
      <div style="margin-top:6px;color:${COLOR.dim}">World data loaded ${ago(w.at)} ago (may lag the game). Click an island for its players. Change a player's status in the player view to recolour.</div>`;
}
// the side panel for a clicked island: every player and town there (from the world data kept in memory), ours and followed players marked
function mapIsland(n, w, own, recs) {
    const x = Math.floor(n / 100), y = n % 100;
    const mine = own.filter(o => o.x === x && o.y === y);
    const full = mapIslands && mapIslands[n];
    const fromSaved = w.towns.filter(t => t.x === x && t.y === y).map(t => [t.pn, t.cn, t.l, t.a, '']);
    const list = full || fromSaved;
    const byPlayer = new Map();
    list.forEach(([pn, cn, l, a, st]) => { const k = pn.toLowerCase(); const o = byPlayer.get(k) || { pn, a, towns: [] }; o.towns.push({ cn, l }); byPlayer.set(k, o); });
    const ownCity = Object.values(tnt.data.storage.city || {}).find(c => c && c.islandId && mine.length && new RegExp(`\\[?${x}\\s*:\\s*${y}\\]?`).test(String(c.cityIslandCoords || '')));
    const players = [...byPlayer.values()].sort((a, b) => b.towns.length - a.towns.length);
    return `<div style="display:flex;justify-content:space-between;align-items:center"><b>Island [${x}:${y}]</b><input type="button" class="button tntMapClear" value="Legend" /></div>
      ${mine.length ? `<div style="color:#1b8f1b">Your towns here: ${mine.map(o => esc(o.name)).join(', ')}${ownCity ? ` <a class="tntPtGo" data-go-idash="${ownCity.islandId}">island dashboard</a>` : ''}</div>` : ''}
      ${!full && w ? `<div style="color:${COLOR.dim};margin:2px 0">${mapIslands ? '' : 'Only followed players shown: press "Reload world data" to see everyone on the island.'}</div>` : ''}
      ${players.length ? players.map(p => { const r = find(p.pn); const c = r ? STATE_STYLE[stateOf(r)].c : '#999'; return `<div style="margin:3px 0;padding-left:6px;border-left:4px solid ${c}"><b>${r ? `<a class="tntPtGo" data-go-player="${esc(rk(r))}">${esc(r.name)}</a>` : esc(p.pn)}</b>${p.a ? ` <span style="color:${COLOR.dim}">[${esc(p.a)}]</span>` : ''}${r ? ` <span style="color:${c}">${STATE_STYLE[stateOf(r)].t}</span>` : ''}<div style="color:${COLOR.dim}">${p.towns.map(t => `${esc(t.cn)} L${t.l ?? '?'}`).join(', ')}</div></div>`; }).join('') : '<div style="color:' + COLOR.dim + '">Nobody known on this island.</div>'}`;
}

// the tooltip of an island box on the world map: every followed player there, grouped and coloured by status, plus your towns
function mapTip(n) {
    const root = tnt.data.storage.playerTracker || {}, w = root.world;
    if (!w) return '';
    const x = Math.floor(n / 100), y = n % 100;
    const here = mapShown(w).filter(t => t.x === x && t.y === y);
    const hidden = w.towns.filter(t => t.x === x && t.y === y).length - here.length;
    const mine = Object.values(tnt.data.storage.city || {}).filter(c => { const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || '')); return m && +m[1] === x && +m[2] === y; });
    const players = new Map();
    here.forEach(t => { const r = find(t.pn), k = r ? rk(r) : t.pn; const o = players.get(k) || { r, name: r ? r.name : t.pn, ally: (r && r.allyTag) || t.a, towns: [] }; o.towns.push(t); players.set(k, o); });
    const st = (p) => (p.r ? stateOf(p.r) : '?');
    const sum = (list) => list.reduce((a, p) => a + p.towns.length, 0);
    const groups = BOX_ORDER.map(k => ({ k, list: [...players.values()].filter(p => st(p) === k).sort((a, b) => b.towns.length - a.towns.length) })).filter(g => g.list.length);
    const frames = groups.map(({ k, list }) => frame(`<span style="color:${STATE_STYLE[k].c}">&#9632; ${k === '?' ? 'status not set' : STATE_STYLE[k].t} &middot; ${sum(list)} town${sum(list) === 1 ? '' : 's'}</span>`,
        list.map(p => `<div style="margin:1px 0 3px;padding-left:6px;border-left:4px solid ${STATE_STYLE[k].c};white-space:normal;">${p.r ? awayPre(p.r) : ''}<b style="color:${STATE_STYLE[k].c} !important">${esc(p.name)}</b>${p.ally ? ` <span style="color:${COLOR.dim}">[${esc(p.ally)}]</span>` : ''}<div style="font-size:11px">${p.towns.sort((a, b) => (b.l || 0) - (a.l || 0)).map(t => `<span style="white-space:nowrap">${esc(t.cn)} <b>${t.l ?? '?'}</b></span>`).join(', ')}</div></div>`).join('')));
    const others = mapIslands && mapIslands[n] ? mapIslands[n].filter(([pn]) => !find(pn)).length : 0;
    const isl = (tnt.data.storage.island || {})[`${x}:${y}`];
    return tip({
        minWidth: 280, title: `Island [${x}:${y}]`, titleSub: `${luxOfCoords(x, y)}${esc((isl && isl.name) || '')}`,
        tag: `${here.length} followed town${here.length === 1 ? '' : 's'}`,
        extraBars: groups.length > 1 ? [segBar({ segs: groups.map(g => ({ n: sum(g.list), color: STATE_STYLE[g.k].c })) })] : [],
        chipLines: frames.map(f => [f]),
        notes: [mine.length ? `<span style="color:#1b8f1b">Your towns here: ${mine.map(c => esc(c.name)).join(', ')}</span>` : '', others ? `${others} more town${others === 1 ? '' : 's'} of players you do not follow.` : '', hidden ? `${hidden} town${hidden === 1 ? '' : 's'} of players hidden on the map.` : '', 'Click for the full list.'],
        footer: `World data ${ago(w.at)} old`
    });
}

function mapView() {
    const root = tnt.data.storage.playerTracker || {}, w = root.world, recs = db();
    const own = [];
    Object.values(tnt.data.storage.city || {}).forEach(c => { const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || '')); if (m) own.push({ x: +m[1], y: +m[2], name: c.name || '' }); });
    const C = 7;
    let svg = '';
    if (w) {
        const occ = w.occupied.map(n => `<rect x="${Math.floor(n / 100) * C}" y="${(n % 100) * C}" width="${C - 1}" height="${C - 1}" fill="#bcd9f2"/>`).join('');
        const axis = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(n => `<text x="${n * C}" y="-1" font-size="6" fill="#8a7a5a" text-anchor="middle">${n}</text><text x="-1" y="${n * C + 2}" font-size="6" fill="#8a7a5a" text-anchor="end">${n}</text>`).join('');
        const sel = mapSel != null ? `<rect x="${Math.floor(mapSel / 100) * C - 1.5}" y="${(mapSel % 100) * C - 1.5}" width="${C + 2}" height="${C + 2}" fill="none" stroke="#e08a00" stroke-width="1.6"/>` : '';
        // one box per island; players with different statuses split it into four coloured quarters
        const isl = new Map();
        mapShown(w).forEach(t => { const k = t.x * 100 + t.y; if (!isl.has(k)) isl.set(k, []); isl.get(k).push(t); });
        const dots = [...isl.values()].map(towns => {
            const list = towns.map(t => { const r = find(t.pn); return { t, r, st: r ? stateOf(r) : '?' }; });
            const x = towns[0].x * C - 1, y = towns[0].y * C - 1, S = C + 1, h = S / 2;
            const q = quarters(list.map(e => e.st));
            const fill = q ? q.map((k, i) => `<rect x="${x + (i % 2) * h}" y="${y + Math.floor(i / 2) * h}" width="${h}" height="${h}" fill="${STATE_STYLE[k].c}"/>`).join('') : '';
            return `<g data-misl="${towns[0].x * 100 + towns[0].y}">${fill}<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${q ? 'transparent' : STATE_STYLE[list[0].st].c}" stroke="#000" stroke-width=".6"/></g>`;
        }).join('');
        // islands with a town of ours: a green border on the island's square (drawn over the boxes, so a neighbour cannot hide it)
        const mine = [...new Set(own.map(o => o.x * 100 + o.y))].map(n => `<rect x="${Math.floor(n / 100) * C - 1}" y="${(n % 100) * C - 1}" width="${C + 1}" height="${C + 1}" fill="none" stroke="#19c519" stroke-width="1.8" data-misl="${n}"/>`).join('');
        svg = `<svg class="tntMapSvg" viewBox="${mapVbText()}" style="width:min(100%,calc(100vh - 215px));aspect-ratio:1/1;background:#f3ead0;border:1px solid #d9c98f;display:block;margin:2px auto;cursor:grab;touch-action:none">${occ}${axis}${dots}${mine}${sel}</svg>
          `;
    }
    const wait = w && Date.now() - w.at < IKA_WAIT;
    const tools = `<span style="color:${COLOR.dim};font-size:10.5px">${mapBusy ? 'Loading world data...' : w ? `World data ${ago(w.at)} old (updated automatically once a day)` : 'World data has not been read yet: it is loaded automatically.'}</span>${w ? ` <input type="button" class="button tntMapZoom" data-zoom="1.6" value="+" title="Zoom in (or Ctrl + mouse wheel)" /> <input type="button" class="button tntMapZoom" data-zoom="0.625" value="-" title="Zoom out" /> <input type="button" class="button tntMapZoom" data-zoom="0" value="Reset" /> <span style="color:${COLOR.dim};font-size:10.5px" title="Ctrl + wheel zooms at the cursor, drag moves the map, click an island for its players">Ctrl+wheel zoom, drag, click island</span>` : ''}`;
    return `<div class="tntPt" style="margin:0 0 3px;display:flex;flex-wrap:nowrap;gap:6px;align-items:center"><input type="button" class="button tntPtBack" value="\u25C0 Intelligence Center" />${tools}</div>${mapMsg ? `<div style="color:#c0392b">${esc(mapMsg)}</div>` : ''}${w && !sideBroken ? svg : w ? `<div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1;min-width:0">${svg}</div><div style="width:240px;flex:none;box-sizing:border-box;font-size:11px;padding:6px 8px;border:1px solid #d9c98f;background:#fff9">${mapSel != null ? mapIsland(mapSel, w, own, recs) : mapLegend(w, own, recs)}</div></div>` : ''}`;
}

function playerDetail(rec) {
    const rt = donorRating(rec), st = stateOf(rec);
    // the same chips as elsewhere (tntIcState look); the chosen one is filled with its colour, the others are pale
    const stateBtns = ['?', 'friend', 'neutral', 'enemy'].map(k => { const c = STATE_STYLE[k], on = st === k; return `<span class="tntIcSetState" data-set-state="${k}" data-state-name="${esc(rk(rec))}" title="${on ? 'Selected: ' : 'Set to '}${c.t}" style="display:inline-block;padding:0 8px;border:1px solid ${c.c};border-radius:8px;font-size:11px;line-height:16px;cursor:pointer;white-space:nowrap;color:${on ? '#fff' : c.c};background:${on ? c.c : c.bg};font-weight:${on ? 'bold' : 'normal'};opacity:${on ? 1 : 0.6};${on ? 'box-shadow:0 0 0 1px #fff inset;' : ''}">${on ? '&#10003; ' : ''}${c.t}</span>`; }).join(' ');
    const why = rt.mines.length ? rt.mines.map(m => { const l = ratingLabel(m.ratio, m.actual); return `<div style="display:flex;gap:6px;align-items:center"><span style="width:22px">${goodIcon(m.d)}</span><span style="width:190px;white-space:nowrap">${m.d.islandId ? `<a class="tntPtGo" data-go-idash="${m.d.islandId}" title="Open the island page">${esc(m.d.islandName || 'island ' + m.d.islandId)}</a>` : esc(m.d.islandName || 'island ' + m.d.islandId)}${m.d.x != null ? ` <span style="color:${COLOR.dim}">[${m.d.x}:${m.d.y}]</span>` : ''}</span><span style="flex:1">${gauge({ ratio: m.ratio, actual: m.actual, expected: m.expected, ...l }, false)}</span></div>`; }).join('') : '';
    const none = rt.unrated.map(m => {
        const amt = m.d.amount || 0;
        const bar = m.d.workers ? `<span style="color:${COLOR.dim}">not rated yet (open the mine again)</span>`
            : zoneBar({ pct: m.d.total > 0 ? Math.min(100, amt / m.d.total * 100) : 0, zones: [{ to: 100, color: amt > 0 ? KIND_COLOR.great : KIND_COLOR.none }], label: `Donated ${fmt(amt)}`, right: `of ${fmt(m.d.total || 0)} on the island` });
        return `<div style="display:flex;gap:6px;align-items:center"><span style="width:22px">${goodIcon(m.d)}</span><span style="width:190px;white-space:nowrap">${m.d.islandId ? `<a class="tntPtGo" data-go-idash="${m.d.islandId}" title="Open the island page">${esc(m.d.islandName || 'island ' + m.d.islandId)}</a>` : esc(m.d.islandName || 'island ' + m.d.islandId)}${m.d.x != null ? ` <span style="color:${COLOR.dim}">[${m.d.x}:${m.d.y}]</span>` : ''}</span><span style="flex:1">${bar}</span></div>`;
    }).join('');
    return `${crumbs(esc(rec.name))}${frameOn('icPl_graph') ? donationGraph(Object.values(db()), false, rec.name) : ''}${!frameOn('icPl_status') ? '' : `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>Status and donor rating</h3><div class="content" style="padding:4px 8px;">
      <div>Status: ${stateBtns}</div>
      <h4>Donor rating <span style="font-weight:normal;color:${COLOR.dim}">(donated against the share his workers ask for)</span></h4>${why}${none}${rt.mines.length > 1 ? `<div style="border-top:1px solid ${COLOR.dim};margin:5px 0 3px;padding-top:3px"><div style="font-size:10.5px;font-weight:bold;color:#542C0F">Total, all islands</div>${gauge(rt, false)}</div>` : gauge(rt, false)}
      <div style="font-size:10.5px;color:${COLOR.dim}">Each mine's donations are shared out by workers: a player with 20% of the workers is expected to give about 20% of what is donated. The rating is what he gave divided by that, over all mines seen. Below 0.35x is poor, below 0.8x low, up to 1.2x fair, above that generous. Worker numbers are the ones shown when we last saw the mine.</div>
    </div></div>`}${frameOn('icPl_battles') ? battleBoxFor(withPlayer(bstore(), [rec.name, ...(rec.aliases || [])], ownTownNames()), 'Battles with this player') : ''}${frameOn('icPl_online') ? ikaBox(rec) : ''}${box(rec)}`;
}


// ---- Battles: combat reports stored from the Military window (list and report pages are read when the game shows them) ----
const bstore = () => { const r = (tnt.data.storage.battles ||= { battles: {} }); r.battles ||= {}; let n = cleanBattles(r); n += pruneBattles(r, Number(opt('icBattleKeepDays', 365))); if (n) save(); return r; };
const ownTownNames = () => Object.values(tnt.data.storage.city || {}).map(c => c && c.name).filter(Boolean);
const OUT_STYLE = { won: ['Won', '#1d7a1d'], lost: ['Lost', '#b52a2a'], draw: ['Draw', '#5d6670'], missing: ['Missing', '#b52a2a'], '?': ['?', '#8a7a5a'] };
const outChip = (b) => { const o = OUT_STYLE[outcomeOf(b, ownTownNames())]; return `<b style="color:${o[1]}">${o[0]}</b>`; };
const playerLinkName = (name) => (name && find(name) ? `<a class="tntPtGo" data-go-player="${esc(rk(find(name)))}" style="color:#542C0F;font-weight:bold">${esc(name)}</a>` : esc(name || '?'));
const battleRow = (b) => `<tr class="tntBtRow" data-go-battle="${esc(b.key)}" style="cursor:pointer"><td title="${when(b.at)}">${esc(b.date || '')}</td><td>${esc(b.kind || b.listType || '')}</td><td>${b.x != null ? luxOfCoords(b.x, b.y) : ''}${esc(b.town)}${b.x != null ? ` [${b.x}:${b.y}]` : ''}</td><td>${playerLinkName(opponent(b, ownTownNames()))}</td><td class="r">${b.rounds || ''}</td><td>${outChip(b)}</td><td class="r">${lootTotal(b) ? fmt(lootTotal(b)) : ''}</td></tr>`;
const battleTable = (list) => `<table><colgroup><col style="width:20%"><col style="width:9%"><col style="width:20%"><col style="width:20%"><col style="width:8%"><col style="width:13%"><col style="width:10%"></colgroup><tr><th>Date</th><th>Type</th><th>Town</th><th>Against</th><th class="r">Rounds</th><th>Result</th><th class="r">Loot</th></tr>${list.map(battleRow).join('')}</table>`;
const tallyText = (t) => `<b style="color:#1d7a1d">Won ${t.won}</b> &nbsp; <b style="color:#b52a2a">Lost ${t.lost}</b> &nbsp; <b style="color:#5d6670">Draw ${t.draw}</b> &nbsp; <b style="color:#b52a2a">Missing ${t.missing}</b>${t['?'] ? ` &nbsp; <span style="color:${COLOR.dim}">${t['?']} not yet read in detail</span>` : ''}`;
let battleFilter = 'all';
function battlesView() {
    const all = sortedBattles(bstore()), own = ownTownNames();
    const list = battleFilter === 'all' ? all : all.filter(b => outcomeOf(b, own) === battleFilter);
    const chips = ['all', 'won', 'lost', 'draw', 'missing'].map(f => `<input type="button" class="button tntBtFilter" data-bt-filter="${f}" value="${f === 'all' ? 'All' : OUT_STYLE[f][0]}" style="${battleFilter === f ? 'outline:2px solid #b8860b' : ''}" />`).join(' ');
    return `${crumbs('Battles')}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Battles</h3><div class="content" style="padding:4px 8px;">
      <div>${tallyText(tally(all, own))}</div>${lootLine(all)}<div style="margin:4px 0">${chips}</div>
      ${list.length ? `<div style="max-height:420px;overflow:auto">${battleTable(list)}</div>` : '<div>No battle stored yet. Open the Military window (Combat reports tab) and the list is stored. Open a report to store its details.</div>'}
      <div style="font-size:10.5px;color:${COLOR.dim};margin-top:4px">Stored when the game shows the Combat reports list or a report: no extra requests. The game keeps only a limited number of reports, TNT keeps ours.</div>
    </div></div>`;
}
// A battle as the game draws it, as far as we have the data: one block per round (sea or land colours), each side a row of unit pictures with
// "units (-lost)" under each. The positions of the units on the game's grid are NOT stored (only the counts per type), so the units sit in a plain row.
const unitKey = (n) => String(n || '').toLowerCase().replace(/\bs\d{3}\b/g, '').replace(/[^a-z]/g, '');
const unitOf = (name) => { const k = unitKey(name); return k ? [...TNT_FLEET_UNITS, ...TNT_ARMY_UNITS].find(u => unitKey(u.name) === k || unitKey(u.key) === k) : null; };
const battleRound = {};   // battle key -> round shown
function battleField(b, key) {
    const sea = b.kind !== 'land', bg = sea ? 'linear-gradient(#5fb4d9,#3f95c6)' : 'linear-gradient(#a9c77a,#7fa457)';
    // rounds with outcome rows, and rounds we only have the stored grid of
    const rounds = [...new Set([...(b.outcome || []).map(o => o.round), ...Object.entries(b.detail || {}).filter(([, d]) => d && d.grid).map(([r]) => Number(r))])].sort((x, y) => x - y);
    const cur = rounds.includes(battleRound[key]) ? battleRound[key] : rounds[rounds.length - 1];
    const ix = rounds.indexOf(cur);
    const arrow = (r, ch) => `<a ${r === undefined ? 'style="opacity:.35;cursor:default"' : `class="tntPtGo" data-bt-round="${r}" title="Round ${r}" style="cursor:pointer"`}><span class="tntPage ${ch === 'prev' ? 'tntPagePrev' : 'tntPageNext'}"></span></a>`;
    const head = (rd) => `<h4>${rounds.length > 1 ? arrow(rounds[ix - 1], 'prev') : ''} Round ${rd}${b.rounds ? ` / ${b.rounds}` : ''} ${rounds.length > 1 ? arrow(rounds[ix + 1], 'next') : ''}</h4>`;
    return rounds.filter(rd => rd === cur).map(rd => {
        const rows = b.outcome.filter(o => o.round === rd);
        const sideRow = (o) => {
            const tiles = (o.cells || []).map(c => {
                if (!c) return '';
                const u = unitOf(c.type), pic = u && u.icon ? `<img src="${u.icon}" alt="" title="${esc(c.type)}" style="height:36px;width:auto;display:block;margin:0 auto" onerror="this.replaceWith(document.createTextNode('${esc(c.type).replace(/'/g, '')}'))">` : `<div style="font-size:10px;height:36px;line-height:12px;overflow:hidden">${esc(c.type)}</div>`;
                return `<div style="min-width:56px;text-align:center;margin:0 3px;padding:2px;border-radius:4px;background:rgba(255,255,255,.28)">${pic}<div style="font-size:11px;font-weight:bold;color:#000">${fmt(c.units)} <span style="color:${c.lost ? '#b52a2a' : '#355'}">(-${fmt(c.lost)})</span></div></div>`;
            }).join('');
            return `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;min-height:56px;padding:4px 0">${tiles || '<span style="color:#fff">no units</span>'}</div>`;
        };
        const group = (side) => rows.filter(o => o.side === side).map(sideRow).join('');
        // the game's own grid of this round, when it was stored: drawn by the game's CSS (wrapper ids make its selectors match)
        const dr = b.detail && b.detail[rd];
        const gr = dr && dr.grid ? unpackGrid(dr.grid, bstore().layouts || {}) : null;
        if (gr) return `${head(rd)}<div id="militaryAdvisorDetailedReportView" class="tntGameGrid" style="display:inline-block">${gridHtml(gr)}</div>`;
        return `${head(rd)}<div style="border:1px solid #6a8fa5;border-radius:4px;overflow:hidden;background:${bg}">`
            + `<div style="padding:1px 8px;font-size:11px;font-weight:bold;color:#fff;background:rgba(0,0,0,.28)">Attacker ${esc(((b.attacker || {}).name) || '')}</div>${group('attacker')}`
            + `<div style="height:2px;background:rgba(255,255,255,.6)"></div>`
            + `${group('defender')}<div style="padding:1px 8px;font-size:11px;font-weight:bold;color:#fff;background:rgba(0,0,0,.28)">Defender ${esc(((b.defender || {}).name) || '')}</div></div>`;
    }).join('');
}
function battleDetail(k) {
    const b = bstore().battles[k], own = ownTownNames();
    if (!b) return battlesView();
    const sd = (s) => (s ? `${playerLinkName(s.name)}${s.tag ? ` [${esc(s.tag)}]` : ''}${s.town ? ` from ${luxOfTownName(s.town)}${esc(s.town)}` : ''}` : '?');
    const rounds = [...new Set((b.outcome || []).map(o => o.round))];
    const out = rounds.map(rd => [...new Set(b.outcome.filter(o => o.round === rd).map(o => o.group || 0))].map((g, gi) => { const rows = b.outcome.filter(o => o.round === rd && (o.group || 0) === g); const types = rows.reduce((m, o) => ((o.cells || []).forEach((c, i) => { if (c && !m[i]) m[i] = c.type; }), m), []);
        return `${gi === 0 ? `<h4>Outcome of round ${rd} <span style="font-weight:normal;color:${COLOR.dim}">(units, lost in brackets)</span></h4>` : ''}<table><tr><th>Side</th>${types.map(t => `<th class="r">${esc(t || '')}</th>`).join('')}</tr>${rows.map(o => `<tr><td>${esc(o.name)}</td>${types.map((_, i) => { const c = (o.cells || [])[i]; return `<td class="r">${c ? `${fmt(c.units)} <span style="color:${c.lost ? '#b52a2a' : COLOR.dim}">(-${fmt(c.lost)})</span>` : '-'}</td>`; }).join('')}</tr>`).join('')}</table>`; }).join('')).join('');
    const loot = (b.loot || []).length ? `<h4>Loot</h4><div>${b.loot.map(l => `<b>${fmt(l.amount)}</b> ${esc(l.res || '(resource not recognised)')}`).join(' &nbsp; ')}</div>` : '';
    return `${crumbs('<a class="tntPtGo" data-go-battles="1" style="color:#542C0F">Battles</a>', esc(b.title || `Battle at ${b.town}`))}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>${esc(b.title || 'Battle at ' + b.town)}</h3><div class="content" style="padding:4px 8px;">
      <div style="float:right"><label style="cursor:pointer" title="Battles older than the keep time (365 days) are removed by TNT, unless kept"><input type="checkbox" data-bt-keep="${esc(k)}"${b.keep ? ' checked' : ''}> Keep this battle</label></div>
      <div>${outChip(b)} &nbsp; ${esc(b.date)} ${b.rounds ? `&middot; ${b.rounds} round${b.rounds === 1 ? '' : 's'}` : ''} ${b.kind ? `&middot; ${esc(b.kind)} battle` : ''} &middot; ${b.x != null ? luxOfCoords(b.x, b.y) : ''}${esc(b.town)}${b.x != null ? ` [${b.x}:${b.y}]` : ''}</div>
      ${b.missing ? '<div style="color:#b52a2a;margin-top:4px">Your troops have been reported missing. The game gives no detail.</div>' : ''}
      ${b.attacker || b.defender ? `<div style="margin-top:4px">Attacker: ${sd(b.attacker)}<br>Defender: ${sd(b.defender)}</div>` : ''}
      ${b.winners || b.losers ? `<div style="margin-top:4px"><b style="color:#1d7a1d">Winners:</b> ${esc(b.winners)} &nbsp; <b style="color:#b52a2a">Losers:</b> ${esc(b.losers)}</div>` : ''}
      ${(b.result || []).length ? `<div style="margin-top:4px;color:${COLOR.dim}">${b.result.map(esc).join('<br>')}</div>` : ''}
      ${(b.outcome || []).length || Object.values(b.detail || {}).some(d => d && d.grid) ? battleField(b, k) : ''}
      <details open style="margin-top:6px"><summary style="cursor:pointer;color:#542C0F">Numbers as tables</summary>${out}</details>
      ${loot}
      ${b.detail ? `<h4>Rounds <span style="font-weight:normal;color:${COLOR.dim}">(units, losses and morale of both sides, from the detailed report)</span></h4>${Object.entries(b.detail).map(([r, d]) => `<div style="margin-bottom:6px"><b>Round ${r}</b>${d.at ? ` <span style="color:${COLOR.dim}">${esc(new Date(d.at).toLocaleTimeString('en-GB'))}</span>` : ''}${[['Attacker', b.attacker, d], ['Defender', b.defender, d.def]].map(([lab, sd_, x]) => !x || x.units == null ? '' : `<div style="display:flex;gap:6px;align-items:center"><span style="width:150px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis" title="${lab}">${esc(sd_ ? sd_.name : lab)}</span><span style="width:110px">${fmt(x.units)} <span style="color:#b52a2a">(-${fmt(x.lost)})</span></span><span style="flex:1">${x.morale != null ? bar({ pct: x.morale, label: `Morale ${x.morale}%`, kind: x.morale >= 70 ? 'ok' : x.morale >= 40 ? 'warn' : 'bad' }) : ''}</span></div>`).join('')}</div>`).join('')}` : ''}
      ${!b.detailSeen && !b.missing ? `<div style="margin-top:4px;color:${COLOR.dim}">Only the list row is stored. Open this report in the Military window to store its details.</div>` : ''}
    </div></div>`;
}

// Automatic battle reading: when the General (military advisor) turns to alert (a new report, an attack) or once a day, the Combat reports list is read
// in the background and every stored report without detail is opened, one every 15 s, at most 12 per run. Nothing is shown in the game.
let battleBusy = false, lastMilitary = null;
const BT_GAP = 15000, BT_MIN_RUN = 5 * 60000, BT_DAY = 24 * 3600000;
async function battleAuto(why) {
    const st = bstore();
    if (battleBusy || tnt.settings.get('icAutoBattles', true) === false || Date.now() - (st.autoAt || 0) < BT_MIN_RUN) return;
    const api = tnt.ikariam.do && tnt.ikariam.do.battles;
    if (!api) return;
    battleBusy = true; st.autoAt = Date.now();
    const log = (m) => { (st.autoLog ||= []).push(`${new Date().toTimeString().slice(0, 8)} ${m}`); if (st.autoLog.length > 14) st.autoLog.shift(); };
    try {
        const ok = await api.list();
        const todo = sortedBattles(st).filter(b => b.id && !b.detailSeen).slice(0, Math.max(1, Number(opt('icBattleMax', 12)) || 12));
        log(`${why}: list ${ok ? 'read' : 'FAILED'}, ${todo.length} report${todo.length === 1 ? '' : 's'} to read`);
        if (!ok) { try { log(`reply: ${JSON.stringify(api.last && api.last()).slice(0, 400)}`); } catch (e) { /* ignore */ } }
        let n = 0;
        for (const b of todo) { await new Promise(r => setTimeout(r, BT_GAP)); if (await api.report(b.id)) n++; }
        if (todo.length) log(`read ${n} of ${todo.length}`);
        // the game's own grid of every round (the detailed report page of each round), so a battle can be drawn like the game draws it
        if (api.round) {
            const need = sortedBattles(st).filter(b => b.id && !b.missing && b.rounds > 0).flatMap(b => Array.from({ length: Math.min(b.rounds, 12) }, (_, i) => [b.id, i + 1]).filter(([, r]) => !b.detail?.[r]?.grid)).slice(0, 12);
            let g = 0;
            for (const [id, r] of need) { await new Promise(res => setTimeout(res, BT_GAP)); if (await api.round(id, r)) g++; }
            if (need.length) log(`grids: read ${g} of ${need.length} rounds`);
        }
        if (ok) st.autoOkAt = Date.now();   // a failed list is tried again on the next page load
    } catch (e) { log(`error ${e && e.message}`); }
    finally { battleBusy = false; save(); }
}
// Opening a battle: the rounds without a stored grid are read now (a few seconds apart), so the round buttons fill up without waiting for the auto reader
let roundBusy = false;
async function fetchRoundsOf(key) {
    const b = bstore().battles[key], api = tnt.ikariam.do && tnt.ikariam.do.battles;
    if (roundBusy || !b || !b.id || b.missing || !(b.rounds > 0) || !api || !api.round) return;
    const need = Array.from({ length: Math.min(b.rounds, 12) }, (_, i) => i + 1).filter(r => !b.detail?.[r]?.grid);
    if (!need.length) return;
    roundBusy = true;
    try {
        for (const r of need) { if (await api.round(b.id, r)) { save(); if (nav.v === 'battle' && nav.key === key) rerender(); } await new Promise(res => setTimeout(res, 3000)); }
    } catch (e) { /* ignore */ } finally { roundBusy = false; }
}
const LOOT_ICON = { wood: 'wood', wine: 'wine', marble: 'marble', crystal: 'glass', sulfur: 'sulfur', gold: 'gold' };
const lootChips = (m) => Object.entries(m).map(([r, n]) => `<span style="white-space:nowrap;margin-right:8px"><img src="/cdn/all/both/resources/icon_${LOOT_ICON[r] || r}.png" alt="" title="${esc(r)}" style="height:16px;vertical-align:middle" onerror="this.remove()"> <b>${fmt(n)}</b> ${esc(r)}</span>`).join('');
const lootLine = (list) => { const t = lootSplit(list, ownTownNames()), g = Object.keys(t.gained).length, l = Object.keys(t.lost).length; return g || l ? `<div style="margin:3px 0">${g ? `<b style="color:#1d7a1d">Looted:</b> ${lootChips(t.gained)}` : ''}${l ? ` &nbsp; <b style="color:#b52a2a">Lost to them:</b> ${lootChips(t.lost)}` : ''}</div>` : ''; };
const battleBoxFor = (list, title) => (list.length ? `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>${title}</h3><div class="content" style="padding:4px 8px;"><div>${tallyText(tally(list, ownTownNames()))}</div>${lootLine(list)}<div style="max-height:200px;overflow:auto">${battleTable(list.slice(0, 20))}</div></div></div>` : '');
// Spies: where mine are (from the Hideout and the spy mission window, as last seen) and how many are left at home
const sstore = () => (tnt.data.storage.spies ||= { homes: {} });
const spiesAt = (townId) => Object.values(sstore().homes || {}).reduce((a, h) => a + ((((h.missions || []).find(m => m.targetId === Number(townId)) || {}).count) || 0), 0);
const spyTag = (townId) => { const n = spiesAt(townId); return n ? ` <span style="color:#1d6a9a;font-weight:normal" title="Your spies in this town (last seen in the Hideout or spy mission window)">spies ${n}</span>` : ''; };
let spyResolved = null;
const dashSpies = () => {
    const st = sstore(), ids = Object.keys(st.homes || {}).filter(id => st.homes[id].at || (st.homes[id].missions || []).length);
    if (!ids.length) return foldBox('spies', 'Spies', '', `<div style="color:${COLOR.dim}">Open the Hideout of one of your towns (and the spy mission window of a town) once, and TNT keeps where your spies are.</div>`);
    const names = {}; let ownCount = 0, cityList = []; try { cityList = tnt.ikariam.get.city.list() || []; cityList.forEach(c => { names[c.id] = c.name; if (c.own) ownCount++; }); } catch (e) { /* names unknown */ }
    let isl = null; try { isl = tnt.ikariam.get.island.current(); } catch (e) { /* no island on screen */ }
    const sum = (k) => ids.reduce((a, id) => a + (Number(st.homes[id][k]) || 0), 0);
    // the enemy towns with spies in them, and from which of my towns they were sent
    const targets = {};
    for (const id of ids) for (const m of (st.homes[id].missions || [])) {
        const t = (targets[m.targetId] ||= { id: m.targetId, town: m.town, x: m.x, y: m.y, owner: '', ally: '', from: [], total: 0, at: 0 });
        t.town = t.town || m.town; if (m.x != null) { t.x = m.x; t.y = m.y; } if (m.owner) { t.owner = m.owner; t.ally = m.ally || t.ally; }
        t.from.push({ id, name: names[id] || `town ${id}`, n: m.count || 0 }); t.total += m.count || 0; t.at = Math.max(t.at, m.at || 0);
    }
    // owner, coordinates and name of each target town by its id (an occupied town of ours has no owner in the Hideout list)
    Object.values(targets).forEach(t => {
        const r = resolveSpyTarget({ targetId: t.id, town: t.town, x: t.x, y: t.y, owner: t.owner, ally: t.ally }, { cities: cityList, island: isl, records: Object.values(db()) });
        // still no owner (the island with the town was never opened): the opponent in the battles at that town
        if (!r.owner && r.occupied) { const b = sortedBattles(bstore()).find(x => x.town === (r.town || t.town) && opponent(x, ownTownNames())); const nm = b && opponent(b, ownTownNames()); const rec = nm && find(nm); if (nm) { r.owner = nm; r.ownerId = rec ? rec.ownerId : null; r.ally = rec && rec.allyTag || r.ally; } }
        if (r.occupied) { const own = ownTownNames(); r.how = occupationKinds(sortedBattles(bstore()).filter(b => b.town === (r.town || t.town)).map(b => ({ kind: b.kind || b.listType, won: outcomeOf(b, own) === 'won', loot: lootTotal(b) }))); }
        t.how = r.how || [];
        Object.assign(t, { town: r.town || t.town, x: r.x, y: r.y, owner: r.owner, ally: r.ally, ownerId: r.ownerId, mine: r.mine, occupied: r.occupied });
    });
    spyResolved = Object.values(targets).map(t => `${t.id} ${t.town} owner="${t.owner || ''}" xy=${t.x}:${t.y}${t.occupied ? ' occupied ' + (t.how || []).join('+') : ''}`);
    const list = Object.values(targets).sort((a, b) => b.total - a.total || String(a.town).localeCompare(String(b.town)));
    const rows = list.map(t => `<tr><td>${t.x != null ? luxOfCoords(t.x, t.y) : ''}<b>${esc(t.town)}</b>${t.x != null ? ` <span style="color:${COLOR.dim}">[${t.x}:${t.y}]</span>` : ''}${t.occupied ? ` <span style="color:#b52a2a" title="A town you occupy; it still belongs to its owner. Land or sea is read from your won battles there (a pillage does not occupy); the game's Military window has the exact tables.">occupied by you${t.how && t.how.length ? ` (${t.how.join(' + ')})` : ''}</span>` : ''}</td><td>${t.owner ? (find(t.owner) ? `<a class="tntPtGo" data-go-player="${esc(rk(find(t.owner)))}">${esc(t.owner)}</a>` : esc(t.owner)) : '<span style="color:' + COLOR.dim + '">?</span>'}${t.ally ? ` <span style="color:${COLOR.dim}">[${esc(t.ally)}]</span>` : ''}</td><td class="r"><b>${fmt(t.total)}</b></td><td>${t.from.sort((a, b) => b.n - a.n).map(f => `${luxOfCity(f.id)}${esc(f.name)} <b>${f.n}</b>`).join('<br>')}</td><td style="color:${COLOR.dim}">${ago(t.at)} ago</td></tr>`).join('');
    const body = list.length
        ? `<table class="tntFlex"><tr><th>Town</th><th>Owner</th><th class="r">Spies</th><th>Sent from</th><th>Seen</th></tr>${rows}</table>`
        : `<div style="color:${COLOR.dim}">None of your spies are in a foreign town (as last seen).</div>`;
    const oldest = Math.min(...ids.map(id => st.homes[id].at || Date.now()));
    return foldBox('spies', 'Spies abroad', `(${fmt(list.length)} town${list.length === 1 ? '' : 's'}, ${fmt(sum('abroad'))} spies; at home ${fmt(sum('home'))} of ${fmt(sum('capacity'))})`, `${body}<div style="margin-top:3px;font-size:10.5px;color:${COLOR.dim}">Hideouts read: ${ids.length} of ${ownCount || '?'} towns, oldest ${ago(oldest)} ago. Open a Hideout or a mission window to refresh.</div>`);
};
const dashBattles = () => { const all = sortedBattles(bstore()); return all.length ? foldBox('battles', 'Latest battles', '(click a row for the report, <a class="tntPtGo" data-go-battles="1" style="color:#542C0F">all battles</a>)', `<div>${tallyText(tally(all, ownTownNames()))}</div>${lootLine(all)}${battleTable(all.slice(0, 5))}`) : ''; };

export function panelHtml() {
    const recs = Object.values(db());
    if (nav.v === 'map' && ikaOn()) return `${STYLE}${mapView()}`;
    if (nav.v === 'messages') return `${STYLE}${messagesView()}`;
    if (nav.v === 'graphs') return `${STYLE}${graphsView()}`;
    if (nav.v === 'battles') return `${STYLE}${battlesView()}`;
    if (nav.v === 'battle') return `${STYLE}${battleDetail(nav.key)}`;
    if (nav.v === 'island') return `${STYLE}${islandDashboard(recs, nav.id)}`;
    if (nav.v === 'player') { const rec = navRec(); if (rec) return `${STYLE}<div class="tntPlayers" style="width:100%">${playerDetail(rec)}</div>`; nav = { v: 'dash' }; }
    return `${STYLE}${dashboard(recs)}`;
}
export function optionsHtml() {
    return `<div class="tntBox"><div class="content" style="padding:6px 8px;">The player tracker, spy and donation data are in the <a class="tntPtGo" data-open-ic="1">Intelligence Center</a> (the eye button next to Refresh in the TNT panel).</div></div>`;
}
// The map's side panel (legend, island details) is a real game side box. The game's own handler (changeHTML, see the report "game code") turns every
// div.dynamic in the HTML of a view into a box of the left side list, titled by its h3.header, next to the #mainview of the same view. So the dialog's HTML
// carries a div.dynamic#tntMapSide; later changes (an island click) only rewrite that box's content in place.
let sideBroken = false;   // set when the game did not make the box: the panel then stays inside the window
const mapOwn = () => { const own = []; Object.values(tnt.data.storage.city || {}).forEach(c => { const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || '')); if (m) own.push({ x: +m[1], y: +m[2], name: c.name || '' }); }); return own; };
const sideKind = () => (nav.v === 'map' && !!(tnt.data.storage.playerTracker || {}).world ? 'map' : nav.v === 'graphs' ? 'graphs' : 'nav');
const sideWanted = () => !sideBroken;
// a dashboard area in its own frame that folds in and out; the state is remembered (storage playerTracker.fold)
// the dashboard frames in the order the user dragged them (storage playerTracker.secOrder); a frame without a name goes last
// Options > Intelligence Center: frames of the island and player detail views can be switched off (settings icIsl_<key>, icPl_<key>, default on)
const frameOn = (k) => opt(k, true) !== false;
const SEC_KEYS = ['islands', 'bad', 'battles', 'spies', 'graph', 'players'];
function orderSecs(list) {
    const order = (tnt.data.storage.playerTracker || {}).secOrder || SEC_KEYS;
    const keyOf = (h) => ((/data-sec="([^"]+)"/.exec(h) || [])[1]);
    list = list.filter(h => !h || opt('icShow_' + keyOf(h), true) !== false);
    const rank = (h) => { const i = order.indexOf(keyOf(h)); return i < 0 ? 99 : i; };
    return `<div id="tntSecs">${list.filter(Boolean).map((h, n) => ({ h, n })).sort((a, b) => (rank(a.h) - rank(b.h)) || (a.n - b.n)).map(x => x.h).join('')}</div>`;
}
const folded = (k) => !!((tnt.data.storage.playerTracker || {}).fold || {})[k];
const foldBox = (k, title, hint, body) => `<div class="tntFold" data-sec="${k}" style="border:1px solid #d9c98f;margin:6px 0;background:#fffdf5"><div data-fold="${k}" draggable="true" title="Click to ${folded(k) ? 'open' : 'fold'}, drag to move this frame" style="cursor:pointer;padding:3px 6px;background:#F0E3B8;font-weight:bold;color:#542C0F;user-select:none">${folded(k) ? '\u25B8' : '\u25BE'} ${title}${hint ? ` <span style="font-weight:normal;color:${COLOR.dim}">${hint}</span>` : ''}</div>${folded(k) ? '' : `<div style="padding:2px 6px 6px">${body}</div>`}</div>`;
// the navigation box: which dashboard sections to show, and the other views
function navButtons() {
    const I = (d) => `<svg viewBox="0 0 16 16" width="14" height="14" style="vertical-align:-2px;margin-right:6px" fill="none" stroke="#542C0F" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const gameImg = (n) => `<img src="/cdn/all/both/minimized/${n}.png" alt="" style="height:24px;width:24px;vertical-align:middle;margin:-4px 5px -4px -2px" onerror="this.remove()">`;
    const ICON = {
        back: '<span style="margin-right:6px">\u25C0</span>',   // the same triangle as the button at the top of each screen
        // the game's own pictures: the World button of the header (top state of its strip), the advisor and highscore icons of the minimized boxes
        world: '<span style="display:inline-block;width:34px;height:22px;margin:-4px 5px -4px -4px;vertical-align:middle;background:url(/cdn/all/both/layout/btn_world.jpg) 0 0 / 34px auto no-repeat"></span>',
        graphs: gameImg('highscore'),
        battles: gameImg('militaryAdvisor'),
        mail: gameImg('diplomacy'),
        copy: I('<rect x="5" y="2" width="9" height="11" rx="1"/><path d="M3 5v9h8"/>')
    };
    const btn = (attrs, label, icon) => `<a class="button" ${attrs} style="cursor:pointer;display:block;box-sizing:border-box;width:100%;margin:3px 0;text-align:left;padding-left:12px">${ICON[icon] || ''}${label}</a>`;
    return `${nav.v !== 'dash' ? btn('data-back-dash="1"', 'Intelligence Center', 'back') : ''}
      ${ikaOn() ? btn('data-go-map="1"', 'World view', 'world') : ''}${btn('data-go-graphs="1"', 'Graphs', 'graphs')}${btn('data-go-battles="1"', `Battles (${Object.keys(bstore().battles).length})`, 'battles')}${btn('data-go-messages="1"', `Diplomacy messages (${savedMsgs().length})`, 'mail')}${btn('data-copy-all="1"', 'Copy all as text', 'copy')}`;
}
// what the automatic readers are doing, so "nothing happens" can be seen at a glance
function autoStatus() {
    const pt = tnt.data.storage.playerTracker || {}, recs = Object.values(db()), now = Date.now();
    const done = recs.filter(r => r.hsScanAt && now - r.hsScanAt < hsReread()), last = done.sort((a, b) => b.hsScanAt - a.hsScanAt)[0];
    const next = Math.max(0, Math.round(((pt.hsAutoTry || 0) + hsGap() - now) / 60000));
    const bs = bstore();
    const upToDate = done.length >= recs.length;
    // who is still waiting and why: a player whose lists failed twice is skipped for an hour (hsTryAt), which looked like "nothing happens"
    const waiting = recs.filter(r => !done.includes(r)).map(r => { const left = r.hsTryAt ? Math.ceil((r.hsTryAt + HS_SKIP - now) / 60000) : 0; return `${esc(r.name)} (${left > 0 ? `lists failed, tries again in ${left} min` : r.hsScanAt ? `last read ${ago(r.hsScanAt)} ago, due` : 'not read yet'})`; });
    const row = (label, big, dot, sub) => `<div style="display:flex;align-items:center;gap:6px;padding:3px 4px;border-bottom:1px solid #e2d6a8"><span style="width:8px;height:8px;border-radius:50%;background:${dot};flex:none"></span><div style="min-width:0;flex:1"><div style="display:flex;justify-content:space-between;gap:6px"><b>${label}</b><span>${big}</span></div><div style="font-size:10px;color:${COLOR.dim};line-height:12px">${sub}</div></div></div>`;
    return `<div style="margin:2px 0 6px;font-size:11px;color:#542C0F;background:#fbf4dc;border:1px solid #d9c98f;border-radius:3px">
      ${row('Highscore', `${done.length} / ${recs.length}`, upToDate ? '#4aa84a' : '#e0a020', `${last ? `last ${esc(last.name)}, ${ago(last.hsScanAt)} ago` : 'nothing read yet'}<br>${upToDate ? 'all up to date' : `${waiting.length ? `waiting: ${waiting.slice(0, 3).join(', ')}${waiting.length > 3 ? ' ...' : ''}<br>` : ''}next in about ${next} min`}`)}
      ${row('Battles', Object.keys(bs.battles).length, bs.autoOkAt ? '#4aa84a' : '#b0a888', bs.autoOkAt ? `read ${ago(bs.autoOkAt)} ago` : 'not read yet')}
    </div>`;
}
// the side column stacks several game boxes (every div.dynamic of the view's HTML becomes one): the first keeps the id tntMapSide
function sideBoxes() {
    const k = sideKind(), w = (tnt.data.storage.playerTracker || {}).world;
    const nav1 = { title: 'Navigation', html: navButtons() };
    const status = { title: 'Status', html: autoStatus() };
    if (k === 'map') return [{ title: 'World map', html: mapSel != null ? mapIsland(mapSel, w, mapOwn(), db()) : mapLegend(w, mapOwn(), db()) }, nav1];
    if (k === 'graphs') return [nav1, { title: 'Graph settings', html: graphCtl || '<div style="color:#8a7a5a">Nothing to set here.</div>' }, ...(opt('icShowStatus', true) === false ? [] : [status])];
    return opt('icShowStatus', true) === false ? [nav1] : [nav1, status];
}
const boxInner = (b) => `${STYLE}<div class="tntPt" style="font-size:11px;text-align:left;white-space:normal">${b.html}</div>`;
const sideHtml = () => (sideWanted() ? sideBoxes().map((b, n) => `<div class="dynamic" id="${n ? 'tntSide' + n : 'tntMapSide'}" data-kind="${sideKind()}"><h3 class="header">${b.title}</h3><div class="content">${boxInner(b)}</div><div class="footer"></div></div>`).join('') : '');
function updateSide() {
    sideBoxes().forEach((b, n) => {
        const box = document.getElementById(n ? 'tntSide' + n : 'tntMapSide');
        const c = box && box.querySelector('.content');
        if (c) c.innerHTML = boxInner(b);
    });
}

// Sortable columns for the plain tables of the Intelligence Center: click a header to sort, click again to reverse. Done on the
// finished DOM (rows are moved, nothing is rebuilt) and remembered per view and table until the view is left. Tables with
// merged cells (colspan/rowspan) are left alone.
const tableSorts = {};
let sortNavKey = '';
const SORT_NUM = /^(?:Poor|Low|Fair|Generous|Freeloader)?\s*-?[\d,]+(?:\.\d+)?\s*[%x]?$/;
const navSortKey = () => [nav.v, nav.id, nav.pk, nav.key].filter(x => x != null).join('|');
function applyTableSorts(root) {
    if (!root) return;
    const nk = navSortKey(); if (nk !== sortNavKey) { for (const k in tableSorts) delete tableSorts[k]; sortNavKey = nk; }
    root.querySelectorAll('table').forEach((tb, ti) => {
        if (tb.querySelector('[colspan],[rowspan]')) return;
        const first = tb.querySelector('tr'); const ths = first ? first.querySelectorAll(':scope > th') : [];
        if (!ths.length) return;
        const st = tableSorts[ti];
        tb.setAttribute('data-sort-table', ti);
        ths.forEach((th, ci) => {
            th.style.cursor = 'pointer'; th.setAttribute('data-sort-col', ci);
            th.title = 'Click to sort, click again to reverse';
            const old = th.querySelector('.tntSortArrow'); if (old) old.remove();
            if (st && st.col === ci) th.insertAdjacentHTML('beforeend', `<span class="tntSortArrow"> ${st.dir > 0 ? '&#9650;' : '&#9660;'}</span>`);
        });
        if (!st) return;
        const rows = Array.from(tb.querySelectorAll('tr')).filter(r => !r.querySelector('th'));
        const txt = (r) => { const c = r.children[st.col]; return c ? c.textContent.replace(/\s+/g, ' ').trim() : ''; };
        const vals = rows.map(txt), real = vals.filter(v => v && v !== '?');
        const numeric = real.length > 0 && real.every(v => SORT_NUM.test(v));
        const val = (v) => !v || v === '?' ? null : numeric ? parseFloat(v.replace(/[^\d.\-]/g, '')) : v.toLowerCase();
        const parent = rows[0] && rows[0].parentNode; if (!parent) return;
        rows.map((r, i) => ({ r, i, v: val(vals[i]) })).sort((a, b) => {
            if (a.v == null || b.v == null) return a.v == null && b.v == null ? a.i - b.i : a.v == null ? 1 : -1;
            const c = numeric ? a.v - b.v : a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
            return c ? c * st.dir : a.i - b.i;
        }).forEach(x => parent.appendChild(x.r));
    });
}
function clickTableSort(th) {
    const tb = th.closest('table[data-sort-table]'); if (!tb) return false;
    const ti = Number(tb.getAttribute('data-sort-table')), ci = Number(th.getAttribute('data-sort-col')), cur = tableSorts[ti];
    tableSorts[ti] = cur && cur.col === ci ? { col: ci, dir: -cur.dir } : { col: ci, dir: ci === 0 ? 1 : -1 };
    applyTableSorts(th.closest('.tntPane')); return true;
}
let lastDrawError = null, renderedKey = '', clickedSec = null;
const viewScroll = {}, viewSec = {};
// the element that scrolls the pane: the nearest ancestor with a vertical scrollbar
function scrollerOf(el) {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
        const o = getComputedStyle(n).overflowY;
        if ((o === 'auto' || o === 'scroll' || (o === 'hidden' && /mainContentScroll/.test(n.className))) && n.scrollHeight > n.clientHeight) return n;   // the game's own dialog body is overflow:hidden with a custom scrollbar
    }
    return null;
}
// Where the user was in a view is remembered when it is left and restored when it comes back, whichever way the new view is drawn
// (rerender in place, or openDialog building the window again): the frame last clicked in is scrolled into view, else the scroll position.
function rememberLeaving() {
    const root = document.querySelector('#TNTPlayers .tntPane'), prevKey = renderedKey, nowKey = navSortKey();
    if (!root || !prevKey) return prevKey;
    const sc = scrollerOf(root);
    if (sc) viewScroll[prevKey] = sc.scrollTop;
    if (prevKey !== nowKey && clickedSec) viewSec[prevKey] = clickedSec;
    return prevKey;
}
// the game's battle grids are about 815 px wide: each is zoomed down to the width of the window (never up)
function fitGrids(root) {
    root.querySelectorAll('.tntGameGrid').forEach(el => {
        el.style.zoom = '1';
        const avail = el.parentElement ? el.parentElement.clientWidth : 0, nat = el.offsetWidth;
        if (avail > 0 && nat > avail) el.style.zoom = String(Math.max(0.5, Math.floor(avail / nat * 100) / 100));
    });
}
let restoreLog = null;
function restoreEntering(root, prevKey) {
    try { fitGrids(root); } catch (err) { /* ignore */ }
    const nowKey = navSortKey(), sc = scrollerOf(root);
    if (__TNT_DEBUG__) {
        const lg = restoreLog = { from: prevKey, to: nowKey, wantedSec: viewSec[nowKey] || null, savedScroll: viewScroll[nowKey] ?? null, inner: sc ? [...sc.children].map(c => `${c.tagName.toLowerCase()}${c.id ? '#' + c.id : ''}.${String(c.className).trim().split(/\s+/).join('.')} style=${c.getAttribute('style') || ''} top=${Math.round(c.getBoundingClientRect().top - sc.getBoundingClientRect().top)}`) : null, scStyle: sc ? sc.getAttribute('style') : null, around: sc && sc.parentElement ? [...sc.parentElement.children].map(c => `${c.tagName.toLowerCase()}${c.id ? '#' + c.id : ''}.${String(c.className).trim().split(/\s+/).join('.')}`) : null, scroller: sc ? `${sc.tagName.toLowerCase()}${sc.id ? '#' + sc.id : ''}.${String(sc.className).trim().split(/\s+/).join('.')} sh=${sc.scrollHeight} ch=${sc.clientHeight}` : null, secsOnPage: [...root.querySelectorAll('[data-sec]')].map(e => e.getAttribute('data-sec')), top: {} };
        for (const ms of [0, 100, 300, 700, 1500]) setTimeout(() => { lg.top[ms] = sc ? Math.round(sc.scrollTop) : null; }, ms);
    }
    renderedKey = nowKey;
    const poke = () => { if (sc) sc.dispatchEvent(new Event('scroll')); };
    // every change to a different view (also back to the Dashboard): the pane glides to the top. The game's own dialog scrolls by the `top` style of its .mainContent (dev.146 report:
    // mainContent top:-506px, scrollTop stays 0, wheel turns did not move it), so that style is animated to 0 and the game's scroll handle is put back with it.
    if (sc && prevKey && nowKey !== prevKey) {
        const mc = [...sc.children].find(c => /mainContent/.test(c.className)), handle = sc.querySelector('.scroll_area .scroller');
        const from = mc ? parseFloat(mc.style.top) || 0 : 0;
        if (mc && from < -2) {
            const t0 = performance.now(), dur = 350;
            const stepTop = (now) => {
                const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);   // ease out
                mc.style.top = `${(from * (1 - e)).toFixed(1)}px`;
                if (handle) handle.style.top = `${(parseFloat(handle.style.top) || 0) * (1 - e)}px`;
                if (k < 1) requestAnimationFrame(stepTop); else { mc.style.top = '0px'; if (handle) handle.style.top = '0px'; poke(); }
            };
            requestAnimationFrame(stepTop);
        } else if (sc.scrollTop > 0) sc.scrollTop = 0;
        return;
    }
    if (prevKey && nowKey !== prevKey && viewSec[nowKey]) {
        const fr = root.querySelector(`[data-sec="${viewSec[nowKey]}"]`);
        if (fr) {
            // the frame's top is put at the top of the scrolling pane; repeated while the page settles (pictures, the game resizing its window)
            // The game's own custom scrollbar keeps the position (dev.104 report: scrollTop is put back to 0 and the frame sits 132 px above the top, i.e. the game's own
            // position is at the bottom). So the pane is moved the way the user does it: wheel turns on the pane, measured and repeated until the frame is at the top.
            const want = () => fr.getBoundingClientRect().top - sc.getBoundingClientRect().top;
            const wheel = (dy) => { sc.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, deltaMode: 0, bubbles: true, cancelable: true })); };
            let n = 0;
            const step = () => {
                try {
                    if (!sc) { fr.scrollIntoView({ block: 'start' }); return; }
                    const d = want();
                    if (__TNT_DEBUG__ && restoreLog) (restoreLog.go ||= []).push(`${n}: delta ${Math.round(d)}, scrollTop ${Math.round(sc.scrollTop)}`);
                    if (Math.abs(d) > 3 && n < 12) { n++; wheel(d); setTimeout(step, 60); }
                } catch (err) { /* ignore */ }
            };
            step();
            return;
        }
    }
    if (sc) { const y = (nowKey === prevKey ? viewScroll[nowKey] : viewScroll[nowKey]) || 0; sc.scrollTop = y; poke(); requestAnimationFrame(() => { sc.scrollTop = y; }); }
}
function rerender() {
    const root = document.querySelector('#TNTPlayers .tntPane');
    if (root) {
        { const sb = document.getElementById('tntMapSide'); if (sideWanted() && (!sb || sb.getAttribute('data-kind') !== sideKind())) return openDialog(); }   // the side box must appear or go: the game builds it from the view's HTML
        const prevKey = rememberLeaving();
        // a view that cannot be drawn must never leave the user stuck: show the error and a way back, and keep it for the dev report
        try { root.innerHTML = panelHtml(); } catch (err) {
            lastDrawError = { view: navSortKey(), message: String(err && err.message || err), stack: String(err && err.stack || '').split('\n').slice(0, 4).join(' | ') };
            renderedKey = navSortKey();
            root.innerHTML = `<div class="tntPt"><input type="button" class="button tntPtBack" value="\u25C0 Intelligence Center" /><div style="color:#b52a2a;margin-top:6px">This view could not be drawn: ${esc(lastDrawError.message)}</div></div>`;
            return true;
        }
        try { applyTableSorts(root); } catch (err) { lastDrawError = { view: navSortKey(), message: 'sorting: ' + String(err && err.message || err) }; }
        updateSide(); tnt.ikariam.do.window.refit();
        restoreEntering(root, prevKey);
        return true;
    }
    return false;
}
// The detail view as plain text (to paste into a chat or a note): everything the screen shows, aligned in columns
const padR = (v, n) => String(v ?? '').padEnd(n);
const padL = (v, n) => String(v ?? '').padStart(n);
const pc = (n, t) => pctText(pct(n, t));
const signed = (v) => (v > 0 ? '+' : '') + fmt(v);
export function asText(rec, now = Date.now()) {
    const L = [];
    const towns = townList(rec), dons = donationList(rec);
    L.push(`${rec.name}${rec.allyTag ? ` [${rec.allyTag}]` : ''}${rec.allyName ? ` (${rec.allyName})` : ''}`);
    L.push(`Tracked since ${when(rec.since)}, report ${when(now)}${rec.ownerId ? `, player id ${rec.ownerId}` : ''}`);
    L.push('', `TOWNS (${towns.length}, levels together ${fmt(towns.reduce((a, t) => a + (t.level || 0), 0))})`);
    towns.forEach(t => L.push(`  ${padR(t.name, 18)} level ${padL(fmt(t.level), 3)}  ${padR(t.islandName + (t.x != null ? ` [${t.x}:${t.y}]` : ''), 22)} ${t.state || 'normal'}${t.plague ? ' PLAGUE' : ''}  seen ${ago(t.seen, now)} ago`));
    if (dons.length) {
        const him = dons.reduce((a, d) => a + (d.amount || 0), 0), me = dons.reduce((a, d) => a + (d.own || 0), 0), all = dons.reduce((a, d) => a + (d.total || 0), 0);
        L.push('', `DONATIONS (${dons.length} mines seen): him ${fmt(him)}, me in the same mines ${fmt(me)}, all donated there ${fmt(all)}`);
        L.push(`  ${padR('Mine', 14)} ${padR('Island', 22)} ${padL('Level', 5)} ${padL('Workers', 8)} ${padL('Him', 12)} ${padL('Me', 12)} ${padL('Island total', 13)} ${padL('Him %', 7)} ${padL('Me %', 7)}  Seen`);
        dons.forEach(d => L.push(`  ${padR(mineName(d), 14)} ${padR((d.islandName || 'island ' + d.islandId) + (d.x != null ? ` [${d.x}:${d.y}]` : ''), 22)} ${padL(fmt(d.level), 5)} ${padL(fmt(d.workers), 8)} ${padL(fmt(d.amount), 12)} ${padL(d.total == null ? '?' : fmt(d.own), 12)} ${padL(d.total == null ? '?' : fmt(d.total), 13)} ${padL(d.total == null ? '?' : pc(d.amount, d.total), 7)} ${padL(d.total == null ? '?' : pc(d.own, d.total), 7)}  ${ago(d.seen, now)} ago`));
        const days = donationPerDay(rec).slice(-7).reverse();
        if (days.length) L.push(`  Donated per day: ${days.map(d => `${d.day} ${signed(d.delta)}`).join(', ')}`);
    }
    const sc = rec.scores || [];
    if (sc.length) {
        const first = sc[0], last = sc[sc.length - 1];
        L.push('', `POINTS AND SCORES (read ${ago(last.t, now)} ago, ${sc.length} snapshot${sc.length === 1 ? '' : 's'}; change counts from the first read ${ago(first.t, now)} ago)`);
        SCORE_FIELDS.forEach(([k, label]) => L.push(`  ${padR(label, 16)} ${padL(fmt(last[k]), 14)}  ${padL(last[k] == null || first[k] == null ? '' : signed(last[k] - first[k]), 12)}`));
    }
    const hs = Object.entries(rec.highscore || {}).filter(([, l]) => l.length);
    if (hs.length) {
        L.push('', 'HIGHSCORE (change counts from the first read of each category)');
        L.push(`  ${padR('Category', 26)} ${padL('Position', 8)} ${padL('Points', 12)} ${padL('Change', 10)} ${padL('Places', 7)}  Read`);
        hs.forEach(([k, l]) => { const last = l[l.length - 1], first = l[0]; L.push(`  ${padR((rec.hsLabels || {})[k] || k, 26)} ${padL(fmt(last.pos), 8)} ${padL(fmt(last.points), 12)} ${padL(signed(last.points - first.points), 10)} ${padL(signed(first.pos - last.pos), 7)}  ${ago(last.t, now)} ago`); });
    }
    L.push('', `CHANGES (newest first, ${rec.log.length} logged)`);
    rec.log.slice().reverse().forEach(e => L.push(`  ${padL(ago(e.t, now), 4)}  ${when(e.t)}  ${describe(e)}`));
    return L.join('\n');
}
// the overview as plain text: your islands and mines, then the players
// the text of whatever view is open: the dashboard and a player have their own long reports, every other view is read from the screen
// (headings, tables row by row with " | " between the cells)
function domText(root) {
    const out = [];
    let line = '';
    const flush = () => { const l = line.replace(/[ \t\u00a0]+/g, ' ').trim(); if (l) out.push(l); line = ''; };
    const walk = (n) => {
        if (n.nodeType === 3) { line += n.nodeValue; return; }
        if (n.nodeType !== 1) return;
        const tag = n.tagName.toLowerCase();
        if (['script', 'style', 'svg', 'input', 'select', 'textarea', 'img'].includes(tag) || n.classList.contains('button') || n.classList.contains('tntToggle')) return;
        if (tag === 'tr') { flush(); const cells = [...n.children].map(c => c.textContent.replace(/\s+/g, ' ').trim()); const t = cells.join(' | ').replace(/^[ |]+$/, ''); if (t) out.push(t); return; }
        const head = /^h[1-6]$/.test(tag);
        const block = head || ['div', 'p', 'ul', 'ol', 'li', 'table', 'section', 'br'].includes(tag);
        if (head) { flush(); out.push(''); }
        else if (block) flush();
        [...n.childNodes].forEach(walk);
        if (block) flush();
    };
    walk(root);
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
export function copyTextForView(now = Date.now()) {
    if (nav.v === 'dash') return overviewText(now);
    if (nav.v === 'player') { const rec = navRec(); if (rec) return asText(rec, now); }
    const first = typeof document !== 'undefined' && document.querySelector('.tntPt');
    const root = first && first.parentElement;
    const name = { map: 'World view', graphs: 'Graphs', messages: 'Diplomacy messages', battles: 'Battles', battle: 'Battle', island: 'Island dashboard' }[nav.v] || nav.v;
    return `TNT ${name}, ${when(now)}\n\n${root ? domText(root) : '(nothing on screen)'}`;
}
export function overviewText(now = Date.now()) {
    const recs = Object.values(db()), L = [];
    const city = tnt.data.storage.city || {}, own = ownIslandIds();
    L.push(`TNT player overview, ${when(now)}`, '', `YOUR ISLANDS (${own.size})`);
    for (const id of own) {
        const mines = ['wood', 'tradegood'].map(kind => { for (const r of recs) { const d = r.donations[`${id}:${kind}`]; if (d) return d; } return null; });
        const meta = mines.find(Boolean);
        L.push(`  ${meta ? (meta.islandName || 'island ' + id) + (meta.x != null ? ` [${meta.x}:${meta.y}]` : '') : 'island ' + id}: ${Object.values(city).filter(c => c && c.islandId === id).map(c => c.name).join(', ')}`);
        mines.forEach((d, i) => {
            if (!d) { L.push(`    ${i ? 'Luxury mine' : 'Saw Mill'}: not seen yet`); return; }
            const donors = recs.map(r => ({ n: r.name, a: (r.donations[`${id}:${d.kind}`] || {}).amount || 0 })).filter(x => x.a > 0).sort((x, y) => y.a - x.a).slice(0, 4);
            L.push(`    ${padR(mineName(d), 14)} level ${padL(fmt(d.level), 3)}  all ${padL(d.total == null ? '?' : fmt(d.total), 12)}  me ${padL(d.total == null ? '?' : fmt(d.own) + ' (' + pc(d.own, d.total) + ')', 22)}  top: ${donors.map(x => `${x.n} ${d.total ? pc(x.a, d.total) : fmt(x.a)}`).join(', ')}`);
        });
    }
    L.push('', `PLAYERS (${recs.length})`, `  ${padR('Player', 20)} ${padR('Ally', 8)} ${padL('Towns', 5)} ${padL('Levels', 6)} ${padL('Points', 12)} ${padL('Donated here', 13)} ${padL('7 days', 9)}  Last change`);
    const week = now - 7 * 86400000;
    recs.map(rec => ({ rec, him: donationList(rec).filter(d => own.has(d.islandId)).reduce((a, d) => a + (d.amount || 0), 0) })).sort((x, y) => y.him - x.him).forEach(({ rec, him }) => {
        const towns = townList(rec), last = rec.log.filter(e => !e.baseline).slice(-1)[0];
        const wk = rec.log.filter(e => e.type === 'donation' && !e.baseline && e.from != null && e.t >= week).reduce((a, e) => a + (e.to - e.from), 0);
        L.push(`  ${padR(rec.name, 20)} ${padR(rec.allyTag || '-', 8)} ${padL(towns.length, 5)} ${padL(fmt(towns.reduce((a, t) => a + (t.level || 0), 0)), 6)} ${padL(((rec.scores || []).slice(-1)[0] || {}).score == null ? '?' : fmt(rec.scores[rec.scores.length - 1].score), 12)} ${padL(fmt(him), 13)} ${padL(wk > 0 ? '+' + fmt(wk) : '0', 9)}  ${last ? `${ago(last.t, now)} ago: ${describe(last)}` : 'no change yet'}`);
    });
    return L.join('\n');
}

// the dialog opened by the Spy button next to the refresh button of the overview panel
export function openDialog() {
    const html = `<div id="mainview"><div id="tntOptionsView"><div class="buildingDescription"><h1>Intelligence Center</h1></div><div class="tntCornerIcon tntSpyCorner"></div>
        <div class="tntPane" style="margin:6px 15px 6px 3px;">${panelHtml()}</div></div></div>${sideHtml()}`;
    const prevKeyD = rememberLeaving();
    if (tnt.ikariam.do.window.show('TNTPlayers', html)) {
        renderedKey = navSortKey();   // the view now on screen (so leaving it is remembered)
        if (sideWanted() && !document.getElementById('tntMapSide')) { sideBroken = true; const pane = document.querySelector('#TNTPlayers .tntPane'); if (pane) { pane.innerHTML = panelHtml(); applyTableSorts(pane); } }
        try { applyTableSorts(document.querySelector('#TNTPlayers .tntPane')); } catch (e) { /* ignore */ }
        try { restoreEntering(document.querySelector('#TNTPlayers .tntPane'), prevKeyD); } catch (e) { /* ignore */ }
        try { hidePremiumBanners(document); } catch (e) { /* ignore */ }
        // the game paints its blank corner square above anything inside the content: the badge moves up to the window box (like the options badge)
        try { const badge = document.querySelector('#tntOptionsView .tntSpyCorner'), box = document.getElementById('TNTPlayers'); if (badge && box) box.appendChild(badge); } catch (e) { /* ignore */ } tnt.ikariam.do.window.refit(); return true; }
    return false;
}

// Opening the highscore: first the game's own menu link is clicked (the game then opens the window over the current view, nothing reloads);
// only when no such link is found the page is loaded the old way. The highscore categories are then read one by one for that player.
let hsOpenUntil = 0, hsScanWanted = false, hsWaiter = null, hsBackTo = null;
const hsLink = () => [...document.querySelectorAll('a[href*="view=highscore"], a[onclick*="highscore"]')].find(a => !a.closest('#TNTPlayers, #tntOptionsView') && !/option|player|ally/i.test(a.getAttribute('href') || '')) || null;
function openHighscoreFor(name) {
    try { sessionStorage.setItem('tntHighscoreName', name); } catch (err) { /* no storage */ }
    const link = hsLink();
    if (!link) { tnt.ikariam.do.page.open('highscore'); return; }
    // the game's highscore changes once an hour: the category scan for a player is not repeated within an hour (the window still opens and searches)
    const rec = recOf(name), fresh = rec && rec.hsScanAt && Date.now() - rec.hsScanAt < 3600 * 1000 && Object.keys(rec.highscore || {}).length >= 4;   // a scan that saved nothing does not count
    hsOpenUntil = Date.now() + 15000; hsScanWanted = !fresh; hsBackTo = fresh ? null : (rec ? rk(rec) : name);
    if (!fresh && rec) { rec.hsScanAt = Date.now(); save(); }
    link.click();
    setTimeout(() => { try { fillHighscore(); } catch (e) { /* ignore */ } }, 600);
}
// every category of the highscore select, one request each (we wait for each reply), then the first one again
async function scanCategories() {
    // the game replaces the whole window after every request, so the select is looked up again each time (id js_highscoreType, name highscoreType)
    const find = () => document.getElementById('js_highscoreType') || document.querySelector('select[name="highscoreType"]');
    const first = find();
    if (!first) return;
    const values = [...first.options].map(o => o.value), start = first.value;
    const pick = async (v) => {
        const sel = find(); if (!sel) return false;
        sel.value = v;
        await new Promise((res) => { hsWaiter = res; setTimeout(res, 4000); sel.dispatchEvent(new Event('change', { bubbles: true })); });
        await new Promise(r => setTimeout(r, 500));
        return true;
    };
    for (const v of values) { if (v === start) continue; if (!(await pick(v))) break; }
    hsWaiter = null;
    await pick(start);
    hsWaiter = null;
    // done: back to the Intelligence Center, on that player (its window replaces the highscore window)
    if (hsBackTo) { const n = hsBackTo; hsBackTo = null; await new Promise(r => setTimeout(r, 600)); { const r = recOf(n); nav = r ? { v: 'player', pk: rk(r), name: r.name } : { v: 'dash' }; } openDialog(); }
}
// The highscore page was opened from a player name: put the name into its search field (markup not recorded yet: the field is found by shape)
function fillHighscore() {
    let name = null;
    try { name = sessionStorage.getItem('tntHighscoreName'); } catch (e) { /* no storage */ }
    // the highscore is a window over the map: body id is the map's, so the address says what was asked for
    if (!name || !(/[?&]view=highscore\b/.test(window.location.search) || hsOpenUntil > Date.now())) return;
    let tries = 0;
    const attempt = () => {
        // the search form: a text input in the main window next to the score selects and a Submit button
        const input = [...document.querySelectorAll('input[type="text"], input:not([type])')].find(i => !i.closest('#tntOptionsView, #chatWindow, #GF_toolbar') && i.closest('form, .content, .contentBox01h') && i.closest('form, .content, .contentBox01h').querySelector('select'));
        if (input) {
            try { sessionStorage.removeItem('tntHighscoreName'); } catch (e) { /* ignore */ }
            input.focus();
            input.value = name;
            ['input', 'change'].forEach(ev => input.dispatchEvent(new Event(ev, { bubbles: true })));
            const scope = input.closest('form') || input.closest('.content') || input.closest('.contentBox01h');
            const go = scope && (scope.querySelector('input[type="submit"]') || scope.querySelector('input.button, button'));
            if (go) go.click();
            if (hsScanWanted) { hsScanWanted = false; setTimeout(() => { scanCategories().catch(() => { /* ignore */ }); }, 2500); }
            return;
        }
        if (++tries < 40) setTimeout(attempt, 300);
    };
    attempt();
}
// the highscore window as it is on screen (page load, search, category change): its selected category and result rows
let hsKey = '';
let hsDomDone = false, hsReplySeen = false;
function scanHighscoreDom() {
    // only the list the page was loaded with has no reply; later the select can change before the table does (a mismatch), so replies are used then
    if (hsDomDone || hsReplySeen) return;
    const sel = [...document.querySelectorAll('select')].find(x => !x.closest('#tntOptionsView') && /Total|score|builder|Donate/i.test(x.textContent) && x.options.length >= 5 && x.closest('form, .content, .contentBox01h'));
    if (!sel) return;
    const box = sel.closest('.mainContentScroll, .mainContent, #mainview, .contentBox01h') || sel.closest('form');
    if (!box) return;
    const clone = box.cloneNode(true);
    clone.querySelectorAll('select').forEach((cs, i) => { const live = box.querySelectorAll('select')[i]; [...cs.options].forEach((o, j) => { if (live.options[j] && live.options[j].selected) o.setAttribute('selected', 'selected'); else o.removeAttribute('selected'); }); });
    const d = parseHighscoreHtml(`<div>${clone.innerHTML}</div>`);
    if (!d) return;
    const k = `${d.category}|${d.rows.length}|${d.rows[0].name}|${d.rows[0].points}`;
    if (k === hsKey) return;
    hsKey = k; hsDomDone = true;
    tnt.core.bus.emit('ikariam:highscore.seen', d, 'playerTracker');
}
let observer = null, timer = null, lastForeign = null;
export const playerTrackerModule = {
    id: 'playerTracker',
    name: 'Intelligence Center',
    description: 'Islands, players, donations and spies in one place: who gives, who does not, how things change',
    init(ctx) {
        try { hsReset(); } catch (e) { /* ignore */ }
        try { ensureIkaLists(); } catch (e) { /* ignore */ }
        setTimeout(() => { hsAuto().catch(() => { /* ignore */ }); }, 40000);
        ctx.bus.on('townNews:occupations', (e) => { try { resolveOccNews(tnt.ikariam.get.island.current(), e.payload.items); } catch (err) { /* ignore */ } });
        ctx.bus.on('ikariam:foreignCity.seen', (e) => {
            try {
                const v = e.payload; lastForeign = { town: v.city && v.city.name, owner: v.city && v.city.ownerName, buildings: (v.buildings || []).length, at: Date.now() };
                const rec = v && v.city && findRecord(db(), { id: v.city.ownerId, name: v.city.ownerName });
                if (rec && observeCityView(rec, v)) { lastForeign.stored = true; save(); tnt.core.bus.emit('playerTracker:changed', { events: 1 }, 'playerTracker'); }
            } catch (err) { tnt.core.debug.warn(`[TNT] playerTracker city view failed: ${err && err.message}`, 1); }
        });
        tnt.debug?.probe?.('spies: towns by relationship', () => { const l = tnt.ikariam.get.city.list() || []; return l.filter(c => !c.own).map(c => `${c.id} ${c.name} ${c.coords} ${c.relationship}`); });
        tnt.debug?.probe?.('spies: table as shown (after lookup)', () => spyResolved || 'Spies abroad frame not drawn yet: open the Intelligence Center');
        tnt.debug?.probe?.('spies: battles at occupied towns', () => (tnt.ikariam.get.city.list() || []).filter(c => c.relationship === 'occupiedCities').map(c => `${c.name}: ` + sortedBattles(bstore()).filter(b => b.town === c.name).map(b => `${b.date} att=${b.attacker && b.attacker.name} def=${b.defender && b.defender.name} owner=${b.owner && b.owner.name}`).join(' | ')));
        tnt.debug?.probe?.('spies: targets', () => Object.values(sstore().homes || {}).flatMap(h => (h.missions || []).map(m => `${m.targetId} ${m.town} owner="${m.owner || ''}" xy=${m.x}:${m.y} count=${m.count}${m.fromMission ? ' (mission window)' : ''}`)));
        tnt.debug?.probe?.('foreign city view: last seen', () => lastForeign || 'none yet (open a foreign town, for example an occupied port)');
        setTimeout(mergeSameIds, 2500);
        // the island of a freshly loaded page is announced before this module listens: look at it once now
        setTimeout(() => { try { observeNow(); } catch (e) { tnt.core.debug.warn(`[TNT] playerTracker first look failed: ${e && e.message}`, 1); } }, 1500);
        ctx.bus.on('ikariam:island.refreshed', () => { try { observeNow(); } catch (e) { tnt.core.debug.warn(`[TNT] playerTracker failed: ${e && e.message}`, 1); } });
        ctx.bus.on('ikariam:player.details.seen', (e) => {
            try { const rec = findRecord(db(), { id: e.payload.ownerId, name: e.payload.ownerName }); if (rec && observeScores(rec, e.payload)) { save(); tnt.core.bus.emit('playerTracker:changed', { events: 1 }, 'playerTracker'); } }
            catch (err) { tnt.core.debug.warn(`[TNT] playerTracker scores failed: ${err && err.message}`, 1); }
        });
        const takeHighscore = (d) => {
            try { let n = 0; for (const rec of Object.values(db())) n += observeHighscore(rec, d); if (n) { save(); tnt.core.bus.emit('playerTracker:changed', { events: n }, 'playerTracker'); } }
            catch (err) { tnt.core.debug.warn(`[TNT] playerTracker highscore failed: ${err && err.message}`, 1); }
        };
        ctx.bus.on('ikariam:advisors.seen', (e) => {   // the General turned to alert: new report or an attack
            try { const m = e.payload && e.payload.military && e.payload.military.state; if (m === 'alert' && lastMilitary !== 'alert') setTimeout(() => battleAuto('General alert').catch(() => { /* ignore */ }), 4000); lastMilitary = m || lastMilitary; }
            catch (err) { /* never break the game */ }
        });
        setTimeout(() => { try { if (Date.now() - (bstore().autoOkAt || 0) > BT_DAY) battleAuto('daily').catch(() => { /* ignore */ }); } catch (err) { /* ignore */ } }, 75000);
        tnt.debug?.probe?.('intelligence center: last restore of the view', () => restoreLog || 'no view change yet');
        tnt.debug?.probe?.('intelligence center: scroller', () => { const r = document.querySelector('#TNTPlayers .tntPane'); if (!r) return 'pane not open: open the Intelligence Center first'; const chain = []; for (let n = r; n && n !== document.body; n = n.parentElement) chain.push(`${n.tagName.toLowerCase()}${n.id ? '#' + n.id : ''}${n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).join('.') : ''} overflowY=${getComputedStyle(n).overflowY} top=${n.scrollTop} sh=${n.scrollHeight} ch=${n.clientHeight}`); return { chain, saved: viewScroll, secs: viewSec }; });
        tnt.debug?.probe?.('battle report: detailed grid (open a Detailed battle report of one round, then copy the report)', () => { const mv = document.getElementById('mainview'); if (!mv || !/Reserve/.test(mv.innerText || '')) return 'not open'; const html = mv.innerHTML.replace(/\s+/g, ' '); const i = Math.max(0, html.search(/Reserve/i) - 1500); return { length: html.length, html: html.slice(i, i + 9000) }; });
        tnt.debug?.probe?.('intelligence center: last draw error', () => lastDrawError || 'none');
        tnt.debug?.probe?.('battles: storage size (bytes of the saved text)', () => {
            const st = bstore(), len = (v) => JSON.stringify(v === undefined ? null : v).length, bs = Object.values(st.battles);
            const grids = bs.flatMap(b => Object.values(b.detail || {}).map(d => d && d.grid).filter(Boolean));
            return { battles: bs.length, allBattles: len(st.battles), layouts: len(st.layouts || {}), layoutCount: Object.keys(st.layouts || {}).length, rounds: grids.length, gridsTotal: grids.reduce((a, g) => a + len(g), 0), avgPerRoundGrid: grids.length ? Math.round(grids.reduce((a, g) => a + len(g), 0) / grids.length) : 0, avgPerBattleAll: bs.length ? Math.round(len(st.battles) / bs.length) : 0, oldFormatLeft: grids.filter(g => g.v !== 4).length };
        });
        // every stored battle as short lines, to check the battle prediction against what really happened
        tnt.debug?.probe?.('battles: all stored (units, losses, morale per round)', () => {
            const st = bstore(), sd = (x) => (x ? `${x.name || '?'} (${x.town || '?'})` : '?');
            return sortedBattles(st).map(b => {
                const rounds = {};
                for (const o of b.outcome || []) (rounds[o.round] ||= []).push(`${o.side || o.name}: ${(o.cells || []).filter(Boolean).map(c => `${c.type} ${c.units}-${c.lost}`).join(', ')}`);
                const detail = Object.entries(b.detail || {}).map(([r, d]) => `${r}: A ${d.units}-${d.lost} ${d.morale}% | D ${d.def ? `${d.def.units}-${d.def.lost} ${d.def.morale}%` : '?'}`);
                const field = [...new Set(Object.values(b.detail || {}).map(d => d.grid && st.layouts?.[d.grid.t]?.bf).filter(Boolean))].join(' ');
                // land battles also get each round's grid: location, then "unit code x count"
                const grids = b.kind === 'land' ? Object.entries(b.detail || {}).filter(([, d]) => d.grid).map(([r, d]) => { const g = unpackGrid(d.grid, st.layouts || {}); return g && `${r}: ${['a', 'd'].map(k => `${k === 'a' ? 'A' : 'D'} ${(g[k]?.loc || []).map(l => { const u = l.slice(1).filter(Array.isArray).map(x => `${x[0]}x${x[1]}`); return u.length ? `${l[0]}[${u.join(' ')}]` : ''; }).join(' ')}`).join(' | ')}`; }).filter(Boolean) : [];
                return { grids, battle: `${b.kind || '?'} ${b.date} ${b.town} rounds ${b.rounds}${b.missing ? ' missing' : ''}${(b.loot || []).length ? ' loot' : ''}`, field, attacker: sd(b.attacker), defender: sd(b.defender), winners: b.winners, outcome: rounds, detail };
            });
        });
        tnt.debug?.probe?.('battles: auto reader', () => ({ stored: Object.keys(bstore().battles).length, withDetail: Object.values(bstore().battles).filter(b => b.detailSeen).length, lastRun: bstore().autoAt ? `${Math.round((Date.now() - bstore().autoAt) / 60000)} min ago` : null, log: bstore().autoLog || [], lastFetch: tnt.ikariam.do?.battles?.last?.() || null }));
        ctx.bus.on('ikariam:spies.seen', (e) => {   // Hideout and spy mission window: where the spies are
            try { if (mergeSpies(sstore(), e.payload)) { save(); if (document.querySelector('#TNTPlayers .tntPane') && (nav.v === 'dash' || nav.v === 'player')) rerender(); } } catch (err) { tnt.core.debug.warn(`[TNT] spies failed: ${err && err.message}`, 1); }
        });
        ctx.bus.on('ikariam:battle.seen', (e) => {   // Military window: list rows and report pages are stored as the game shows them
            try {
                const bt = e.payload, st = bstore();
                let n = 0;
                if (bt.report) n += mergeReport(st, bt.report) ? 1 : 0;
                if (bt.detail) mergeDetail(st, bt.detail);
                if (bt.list && bt.list.length) n += mergeList(st, bt.list);
                save();
                if (document.querySelector('#TNTPlayers .tntPane') && (nav.v === 'battles' || nav.v === 'battle' || nav.v === 'dash' || nav.v === 'player')) rerender();
            } catch (err) { tnt.core.debug.warn(`[TNT] battles failed: ${err && err.message}`, 1); }
        });
        ctx.bus.on('ikariam:highscore.seen', (e) => { if (e.source === 'ikariam') { hsReplySeen = true; if (hsWaiter) { const w = hsWaiter; hsWaiter = null; w(); } } takeHighscore(e.payload); });
        document.addEventListener('click', onClick, true);
        // opening or closing a folded part (details) changes the height: the game resizes its window and its own scrollbar to the new content
        document.addEventListener('toggle', (e) => { try { if (e.target && e.target.closest && e.target.closest('#TNTPlayers')) { tnt.ikariam.do.window.refit(); const sc = scrollerOf(e.target); if (sc) sc.dispatchEvent(new Event('scroll')); } } catch (err) { /* ignore */ } }, true);
        document.addEventListener('mouseover', (e) => { const el = e.target && e.target.closest && e.target.closest('[data-btip]'); if (!el) return; try { tnt.tooltip.showFor(el, tnt.tooltip.foreignBuildingTip(JSON.parse(decodeURIComponent(el.getAttribute('data-btip')))), e); } catch (err) { /* no tooltip */ } }, true);
        document.addEventListener('mouseover', (e) => { const el = e.target && e.target.closest && e.target.closest('[data-misl]'); if (!el) return; try { tnt.tooltip.showFor(el, mapTip(Number(el.getAttribute('data-misl'))), e); } catch (err) { tnt.core.debug.warn(`[TNT] map tooltip failed: ${err && err.message}`, 1); } }, true);
        document.addEventListener('wheel', onMapWheel, { capture: true, passive: false });
        ['mousedown', 'mousemove', 'mouseup'].forEach(n => document.addEventListener(n, onMapMouse, true));
        document.addEventListener('dragstart', onDrag, true); document.addEventListener('dragover', onDrag, true); document.addEventListener('drop', onDrag, true); document.addEventListener('dragend', onDrag, true);
        try { fillHighscore(); } catch (e) { /* ignore */ }
        tnt.debug?.probe?.('me: name detection', () => {
            const island = tnt.ikariam.get.island.current(), ownIds = Object.keys(tnt.data.storage.city || {});
            const recs = Object.values(db());
            return {
                island: island ? { id: island.id, name: island.name, cities: (island.cities || []).map(c => ({ id: c.id, name: c.name, owner: c.ownerName, own: ownIds.includes(String(c.id)) })) } : null,
                ownCityIds: ownIds,
                mineRows: island && island.mine ? (island.mine.players || []).map(p => ({ name: p.name, own: !!p.own })).slice(0, 12) : null,
                selfRecords: recs.filter(r => r.self).map(r => r.name), followed: recs.map(r => r.name)
            };
        });
        tnt.debug?.probe?.('me: graph series', () => { const me = Object.values(db()).find(r => r.self); return me ? Object.fromEntries(['donations', 'score'].map(k => [k, { points: seriesOf(me, k).length, first: seriesOf(me, k)[0] || null, last: seriesOf(me, k).slice(-1)[0] || null }])) : null; });
        tnt.debug?.probe?.('players: record keys', () => { const e = Object.entries(db()); return { records: e.length, keyedById: e.filter(([k]) => k.startsWith('id:')).length, waitingForId: e.filter(([k]) => k.startsWith('name:')).map(([, r]) => r.name), keyMismatch: e.filter(([k, r]) => k !== rk(r)).length, renamed: e.filter(([, r]) => (r.aliases || []).length).map(([k, r]) => `${k}: ${(r.aliases || []).join(', ')} -> ${r.name}`) }; });
        tnt.debug?.probe?.('me: own player', () => { const me = Object.values(db()).find(r => r.self); return me ? { name: me.name, towns: Object.keys(me.towns || {}).length, ikaPoints: me.ikaMap ? (me.ikaMap.donate || []).length : null } : null; });
        tnt.debug?.probe?.('highscore: per player', () => Object.values(db()).map(r => { const m = (x) => (x ? `${Math.round((Date.now() - x) / 60000)} min ago` : null); return { name: r.name, self: !!r.self, scan: m(r.hsScanAt), tryAt: m(r.hsTryAt), retried: !!r.hsRetried, dueCats: HS_TYPES.filter(t => Date.now() - ((r.hsCat || {})[t] ?? r.hsScanAt ?? 0) >= hsReread()).length, cats: Object.keys(r.highscore || {}).length }; }));
        tnt.debug?.probe?.('islands: occupied towns', () => { const isl = tnt.ikariam.get.island.current(); const rawIsl = tnt.ikariam.get.island.rawCities(); return { island: isl && isl.name, parsedOccupiers: (isl && isl.cities || []).filter(c => c.occupier).map(c => ({ town: c.name, owner: c.ownerName, occupier: c.occupier })), rawEntriesWithOccup: rawIsl.flagged, cityKeys: rawIsl.keys, ignored: Object.keys(tnt.data.storage.playerTracker.ignored || {}), news: (tnt.data.storage.playerTracker.occNews || []), tracked: Object.values(db()).filter(r => r.occupies).map(r => ({ name: r.name, id: idOf(r), occupies: r.occupies })) }; });
        tnt.debug?.probe?.('players: town status', () => { const c = {}; let away = 0; Object.values(db()).forEach(r => { Object.values(r.towns || {}).forEach(t => { c[t.state || '(normal)'] = (c[t.state || '(normal)'] || 0) + 1; }); if (awayStatus(r)) away++; }); return { townStates: c, playersAway: away }; });
        tnt.debug?.probe?.('online data: state', () => { const pt = tnt.data.storage.playerTracker || {}, t = (x) => (x ? `${Math.round((Date.now() - x) / 60000)} min ago` : null); return { host: location.hostname, listRead: t(pt.ikaLists && pt.ikaLists.at), listTried: t(pt.ikaListsTry), supported: ikaOn(), players: Object.keys(db()).length, autoDone: t(pt.ikaAutoOk), autoTried: t(pt.ikaAutoTry), autoError: pt.ikaAutoErr || null, highscoreAuto: { lists: pt.hsAutoN || 0, error: pt.hsAutoErr || null, tried: t(pt.hsAutoTry), playersDone: Object.values(db()).filter(r => r.hsScanAt && Date.now() - r.hsScanAt < IKA_DAY).length, log: pt.hsAutoLog || [] }, worldLoaded: t(pt.world && pt.world.at), withIkaData: Object.values(db()).filter(r => r.ikaMap).length }; });
        tnt.debug?.probe?.('highscore: menu link', () => { const a = hsLink(); return a ? a.outerHTML.slice(0, 500) : 'no link found'; });
        tnt.debug?.probe?.('highscore: inputs and forms', () => (/[?&]view=highscore\b/.test(window.location.search) ? { bodyId: document.body.id, windows: [...document.querySelectorAll('[id$="_c"], .mainContentBox')].map(e => e.id || e.className).slice(0, 12), pending: (() => { try { return sessionStorage.getItem('tntHighscoreName'); } catch (e) { return null; } })(), inputs: [...document.querySelectorAll('input[type="text"], form')].slice(0, 12).map(e => e.outerHTML.slice(0, 400)) } : 'not on the highscore page'));
        if (typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(() => { if (timer) return; timer = setTimeout(() => { timer = null; try { decorateStars(); } catch (e) { /* ignore */ } try { scanHighscoreDom(); } catch (e) { /* ignore */ } }, 100); });
            observer.observe(document.body, { childList: true, subtree: true });
        }
        tnt.playerTracker = { track, untrack, isTracked, panelHtml, optionsHtml, openDialog };
    },
    destroy() { document.removeEventListener('click', onClick, true); if (observer) observer.disconnect(); observer = null; delete tnt.playerTracker; }
};
// rearranging the player frames: the order is kept in storage (lowercase names)
let dragEl = null;
let dragSec = null;
function onDragSec(e) {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return false;
    const sec = t.closest('.tntFold');
    if (e.type === 'dragstart') { const h = t.closest('[data-fold]'); if (!h || !sec) return false; dragSec = sec; try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', sec.getAttribute('data-sec')); } catch (err) { /* ignore */ } return true; }
    if (!dragSec) return false;
    if (e.type === 'dragover') { if (sec && sec !== dragSec) { e.preventDefault(); document.querySelectorAll('.tntFold.tntDragOver').forEach(x => x.classList.remove('tntDragOver')); sec.classList.add('tntDragOver'); } return true; }
    if (e.type === 'dragend') { document.querySelectorAll('.tntFold.tntDragOver').forEach(x => x.classList.remove('tntDragOver')); dragSec = null; return true; }
    if (e.type === 'drop') {
        if (sec && sec !== dragSec && sec.parentElement === dragSec.parentElement) {
            e.preventDefault();
            const kids = [...sec.parentElement.children];
            if (kids.indexOf(dragSec) < kids.indexOf(sec)) sec.after(dragSec); else sec.before(dragSec);
            const root = (tnt.data.storage.playerTracker ||= { players: {} });
            root.secOrder = [...sec.parentElement.querySelectorAll(':scope > .tntFold')].map(x => x.getAttribute('data-sec'));
            save();
        }
        document.querySelectorAll('.tntFold.tntDragOver').forEach(x => x.classList.remove('tntDragOver')); dragSec = null; return true;
    }
    return false;
}
let dragIsl = null;
function onDragIsland(e) {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return false;
    const fr = t.closest('[data-isl-order]');
    if (e.type === 'dragstart') { if (!fr) return false; dragIsl = fr; try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', fr.getAttribute('data-isl-order')); } catch (err) { /* ignore */ } return true; }
    if (!dragIsl) return false;
    const clear = () => document.querySelectorAll('[data-isl-order].tntDragOver').forEach(x => x.classList.remove('tntDragOver'));
    if (e.type === 'dragover') { if (fr && fr !== dragIsl && fr.parentElement === dragIsl.parentElement) { e.preventDefault(); clear(); fr.classList.add('tntDragOver'); } return true; }
    if (e.type === 'dragend') { clear(); dragIsl = null; return true; }
    if (e.type === 'drop') {
        if (fr && fr !== dragIsl && fr.parentElement === dragIsl.parentElement) {
            e.preventDefault();
            const kids = [...fr.parentElement.children];
            if (kids.indexOf(dragIsl) < kids.indexOf(fr)) fr.after(dragIsl); else fr.before(dragIsl);
            const root = (tnt.data.storage.playerTracker ||= { players: {} });
            root.islandOrder = [...fr.parentElement.querySelectorAll(':scope > [data-isl-order]')].map(x => x.getAttribute('data-isl-order'));
            save();
        }
        clear(); dragIsl = null; return true;
    }
    return false;
}
function onDrag(e) {
    if (onDragSec(e)) return;
    if (onDragIsland(e)) return;
    const fr = e.target && e.target.closest && e.target.closest('.tntIcPlayer');
    if (e.type === 'dragstart') { if (!fr) return; dragEl = fr; try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', fr.getAttribute('data-order-name')); } catch (err) { /* ignore */ } return; }
    if (!dragEl) return;
    if (e.type === 'dragover') { if (fr && fr !== dragEl) { e.preventDefault(); document.querySelectorAll('.tntDragOver').forEach(x => x.classList.remove('tntDragOver')); fr.classList.add('tntDragOver'); } return; }
    if (e.type === 'dragend') { document.querySelectorAll('.tntDragOver').forEach(x => x.classList.remove('tntDragOver')); dragEl = null; return; }
    if (e.type === 'drop' && fr && fr !== dragEl) {
        e.preventDefault();
        const kids = [...fr.parentElement.children], from = kids.indexOf(dragEl), to = kids.indexOf(fr);
        if (from < to) fr.after(dragEl); else fr.before(dragEl);
        const root = (tnt.data.storage.playerTracker ||= { players: {} });
        root.order = [...fr.parentElement.querySelectorAll('.tntIcPlayer')].map(x => x.getAttribute('data-order-name'));
        const wasSorted = root.sortMode && root.sortMode !== 'custom';
        root.sortMode = 'custom';
        save(); dragEl = null;
        if (wasSorted) rerender();
    }
}
function onClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    { const fr = t.closest('[data-sec]'); clickedSec = fr ? fr.getAttribute('data-sec') : null; if (fr && nav.v === 'dash' && renderedKey === 'dash') viewSec.dash = clickedSec; }   // the frame the user is working in (to come back to it); on the dashboard it is kept at once, so later clicks in other views cannot replace it
    if (t.closest('.tnt_spy_btn') || t.closest('[data-open-ic]')) { e.preventDefault(); nav = { v: 'dash' }; openDialog(); return; }
    const fd = t.closest('[data-fold]');
    if (fd && !t.closest('a')) { const root = (tnt.data.storage.playerTracker ||= { players: {} }), k = fd.getAttribute('data-fold'); root.fold = { ...(root.fold || {}), [k]: !folded(k) }; save(); rerender(); return; }
    if (t.closest('[data-go-map]')) { nav = { v: 'map' }; if (!rerender()) openDialog(); return; }
    const mapSvg = t.closest('.tntMapSvg');
    if (mapSvg) {
        e.preventDefault();
        tnt.tooltip.hide();   // the box under the cursor is redrawn, so no mouseout would close its tooltip
        if (mapDownAt && Math.abs(e.clientX - mapDownAt.x) + Math.abs(e.clientY - mapDownAt.y) > 5) return;   // it was a drag
        const r = mapSvg.getBoundingClientRect();
        const gx = Math.floor((mapVb.x + (e.clientX - r.left) / r.width * mapVb.w) / 7), gy = Math.floor((mapVb.y + (e.clientY - r.top) / r.height * mapVb.w) / 7);
        mapSel = gx >= 0 && gy >= 0 && gx <= 100 && gy <= 100 ? gx * 100 + gy : null;
        rerender();
        return;
    }
    const show = t.closest('.tntMapShow');
    if (show) { const r = recOf(show.getAttribute('data-show-name')); if (r) { if (show.checked) delete r.mapHidden; else r.mapHidden = true; save(); rerender(); } return; }
    if (t.closest('.tntMapClear')) { e.preventDefault(); mapSel = null; rerender(); return; }
    const zoomBtn = t.closest('.tntMapZoom');
    if (zoomBtn) { e.preventDefault(); const sv = document.querySelector('.tntMapSvg'); if (sv) { const f = Number(zoomBtn.getAttribute('data-zoom')); if (f) mapZoomAt(sv, f); else mapSetView(sv, -4, -4, MAP_FULL); } return; }
    const mapBtn = t.closest('.tntMapLoad');
    if (mapBtn) { e.preventDefault(); if (!mapBusy) loadWorldMap(); return; }
    const sth = t.closest('th[data-sort-col]');
    if (sth && clickTableSort(sth)) { e.preventDefault(); return; }
    const pl = t.closest('[data-pg-line]');
    if (pl) { const n = pl.getAttribute('data-pg-line'); if (pgShown.has(n)) pgShown.delete(n); else pgShown.add(n); rerender(); return; }
    const sm = t.closest('[data-sort-mode]');
    if (sm) { (tnt.data.storage.playerTracker ||= { players: {} }).sortMode = sm.getAttribute('data-sort-mode'); save(); rerender(); return; }
    const gme = t.closest('[data-graph-metric]');
    if (gme) { (tnt.data.storage.playerTracker ||= { players: {} }).graphMetric = gme.getAttribute('data-graph-metric'); save(); rerender(); return; }
    const gm = t.closest('[data-graph-mode]');
    if (gm) { graphMode = gm.getAttribute('data-graph-mode'); (tnt.data.storage.playerTracker ||= { players: {} }).graphMode = graphMode; tnt.data.storage.playerTracker.graphModeV = 2; save(); rerender(); return; }
    const gs = t.closest('[data-graph-sort]');
    if (gs) { const k = gs.getAttribute('data-graph-sort'); graphSort = graphSort.k === k ? { k, dir: -graphSort.dir } : { k, dir: k === 'name' ? 1 : -1 }; rerender(); return; }
    const gh = t.closest('[data-graph-hide]');
    if (gh) {
        const n = gh.getAttribute('data-graph-hide'), pt = (tnt.data.storage.playerTracker ||= { players: {} });
        if (gh.getAttribute('data-preset-off') === '1') { pt.graphSel = 'all'; graphHidden.clear(); } else if (graphHidden.has(n)) graphHidden.delete(n); else graphHidden.add(n);
        pt.graphHide = [...graphHidden]; save(); rerender(); return;
    }
    if (t.closest('[data-go-graphs]')) { e.preventDefault(); nav = { v: 'graphs' }; if (!rerender()) openDialog(); return; }
    const grg = t.closest('[data-graph-range]');
    if (grg) { (tnt.data.storage.playerTracker ||= { players: {} }).graphRange = Number(grg.getAttribute('data-graph-range')); save(); rerender(); return; }
    const gsel = t.closest('[data-graph-sel]');
    if (gsel) { const pt = (tnt.data.storage.playerTracker ||= { players: {} }); pt.graphSel = gsel.getAttribute('data-graph-sel'); pt.graphHide = []; graphHidden.clear(); save(); rerender(); return; }
    if (t.closest('[data-go-battles]')) { nav = { v: 'battles' }; if (!rerender()) openDialog(); return; }
    const goB = t.closest('[data-go-battle]');
    if (goB && !t.closest('[data-go-player]')) { nav = { v: 'battle', key: goB.getAttribute('data-go-battle') }; if (!rerender()) openDialog(); fetchRoundsOf(nav.key); return; }
    const kp = t.closest('[data-bt-keep]');
    if (kp) { const bb = bstore().battles[kp.getAttribute('data-bt-keep')]; if (bb) { if (kp.checked) bb.keep = true; else delete bb.keep; save(); } return; }
    const brd = t.closest('[data-bt-round]');
    if (brd && nav.v === 'battle') { battleRound[nav.key] = Number(brd.getAttribute('data-bt-round')); rerender(); return; }
    const bf = t.closest('[data-bt-filter]');
    if (bf) { battleFilter = bf.getAttribute('data-bt-filter'); rerender(); return; }
    if (t.closest('[data-go-messages]')) { nav = { v: 'messages' }; if (!rerender()) openDialog(); return; }
    if (nav.v === 'messages' && onMsgClick(t)) return;
    const goH = t.closest('[data-go-highscore]'), goA = t.closest('[data-go-ally]');
    if (goA) { e.preventDefault(); e.stopPropagation(); tnt.ikariam.do.page.open('allyPage', { allyId: Number(goA.getAttribute('data-go-ally')) }); return; }
    if (goH) { e.preventDefault(); e.stopPropagation(); openHighscoreFor(goH.getAttribute('data-go-highscore')); return; }
    const chip = t.closest('.tntIcState'), setBtn = t.closest('.tntIcSetState');
    if (chip || setBtn) {
        e.preventDefault(); e.stopPropagation();
        const rec = recOf((chip || setBtn).getAttribute('data-state-name'));
        if (rec) { rec.state = setBtn ? setBtn.getAttribute('data-set-state') : nextState(stateOf(rec)); save(); tnt.core.bus.emit('playerTracker:changed', { events: 1 }, 'playerTracker'); rerender(); }
        return;
    }
    const hsR = t.closest('[data-hs-refresh]');
    if (hsR) { hsScanNow(hsR.getAttribute('data-hs-refresh')).catch(() => { /* ignore */ }); return; }
    const goP = t.closest('[data-go-player]'), goD = t.closest('[data-go-idash]');
    if (goP && !t.closest('[data-go-island],[data-go-mine],[data-go-ally],[data-go-highscore]')) { { const rec = recOf(goP.getAttribute('data-go-player')); nav = rec ? { v: 'player', pk: rk(rec), name: rec.name } : { v: 'dash' }; } if (!rerender()) openDialog(); return; }
    if (goD && !t.closest('[data-go-island],[data-go-mine]')) { nav = { v: 'island', id: Number(goD.getAttribute('data-go-idash')) }; if (!rerender()) openDialog(); return; }
    if (t.closest('.tntPtBack') || t.closest('[data-back-dash]')) { nav = { v: 'dash' }; if (!rerender()) openDialog(); return; }
    const goI = t.closest('[data-go-island]'), goM = t.closest('[data-go-mine]');
    if (goM) { e.preventDefault(); const [c, k] = goM.getAttribute('data-go-mine').split(':'); tnt.ikariam.do.mine.open(Number(c), k); return; }
    if (goI) { e.preventDefault(); tnt.ikariam.do.island.open(Number(goI.getAttribute('data-go-island'))); return; }
    const ikaBtn = t.closest('.tntIkaFetch');
    if (ikaBtn) { e.preventDefault(); const r = recOf(ikaBtn.getAttribute('data-ika-name')); if (r && !ikaBusy) fetchIkaMap(r); return; }
    const star = t.closest('.tntTrackStar');
    if (star) { e.preventDefault(); e.stopPropagation(); const n = star.dataset.tntPlayer; isTracked(n) ? untrack(n) : track(n); decorateStars(); return; }
    const allBtn = t.closest('.tntPtCopyAll, [data-copy-all]');
    if (allBtn) { e.preventDefault(); if (navigator.clipboard) navigator.clipboard.writeText(copyTextForView()).then(() => { allBtn.value = 'Copied'; allBtn.textContent = 'Copied'; }, () => { allBtn.value = 'Copy failed'; allBtn.textContent = 'Copy failed'; }); return; }
    const boxEl = t.closest('[data-tnt-player]');
    if (!boxEl) return;
    const name = boxEl.getAttribute('data-tnt-player');
    if (t.closest('.tntPtRemove')) { untrack(name); nav = { v: 'dash' }; rerender(); }
    else if (t.closest('.tntPtCopy')) {
        const rec = recOf(name);
        if (rec && navigator.clipboard) navigator.clipboard.writeText(asText(rec)).then(() => { t.value = 'Copied'; }, () => { t.value = 'Copy failed'; });
    }
}
tnt.core.modules.register(playerTrackerModule);
