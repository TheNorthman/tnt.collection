import { tnt } from '../../core/tnt.js';
import { parseHighscoreHtml } from '../../ikariam/highscoreView.js';
import { bar, segBar } from '../../shared/tipFormat.js';
import { hidePremiumBanners } from '../../shared/premiumBanner.js';
import { newRecord, observeIsland, observeMine, donationPerDay, donationList, mineName, totalDonated, townList, describe, islandPlayers, observeScores, SCORE_FIELDS, observeHighscore } from '../../shared/playerTrack.js';
// playerTracker: follow other players and see how they change over time (a leech who barely donates, a rival growing).
//  - pick: a star next to the player's name in the mine dialog's "Other players on this island" table
//  - record: passive. Every time an island view or mine dialog comes through (no extra game requests) the tracked player's towns on that
//    island and the donation shown in the mine dialog are compared with the last values; only differences are stored
//  - see: the "Players" tab of the TNT options (towns with levels, donations per day, change log, copy as text)
// Only public in-game values are stored, per player in tnt.data.storage.playerTracker = { players: { <lowercase name>: record } }.
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const key = (name) => String(name || '').trim().toLowerCase();
// snapshots made before dev.61 could pair a new category with the old table: dropped once
const HS_VERSION = 2;
function hsReset() { const root = (tnt.data.storage.playerTracker ||= { players: {} }); if (root.hsVersion === HS_VERSION) return; Object.values(root.players || {}).forEach(r => { delete r.highscore; delete r.hsLabels; }); root.hsVersion = HS_VERSION; save(); }
const db = () => (tnt.data.storage.playerTracker ||= { players: {} }).players ||= {};
const save = () => tnt.core.storage.save();
const fmt = (n) => (n == null ? '?' : Number(n).toLocaleString('en-US'));
const when = (t) => new Date(t).toISOString().slice(0, 16).replace('T', ' ');

export function isTracked(name) { return !!db()[key(name)]; }

function observeNow() {
    const island = tnt.ikariam.get.island.current();
    if (!island) return;
    // every other player on an island where the viewer has a town is followed automatically (stopping a player puts the name on the ignore list)
    if (ownIslandIds().has(island.id)) {
        const ignored = (tnt.data.storage.playerTracker.ignored ||= {});
        for (const name of islandPlayers(island, Object.keys(tnt.data.storage.city || {}))) {
            if (!db()[key(name)] && !ignored[key(name)]) db()[key(name)] = Object.assign(newRecord(name), { auto: true });
        }
    }
    const recs = Object.values(db());
    if (!recs.length) return;
    let changed = 0;
    for (const rec of recs) {
        changed += observeIsland(rec, island);
        if (island.mine) changed += observeMine(rec, island.mine, island);
    }
    if (changed) { save(); tnt.core.bus.emit('playerTracker:changed', { events: changed }, 'playerTracker'); }
}

export function track(name) {
    const k = key(name);
    if (!k || db()[k]) return false;
    db()[k] = newRecord(String(name).trim());
    delete (tnt.data.storage.playerTracker.ignored || {})[k];
    save();
    observeNow();      // the island on screen is the first sighting
    return true;
}
export function untrack(name) { const had = delete db()[key(name)]; (tnt.data.storage.playerTracker.ignored ||= {})[key(name)] = true; save(); return had; }

// ---- star in the mine dialog ----
function decorateStars(root = document) {
    root.querySelectorAll('tr.avatar').forEach(tr => {
        if (/\bown\b/.test(tr.className)) return;
        const nameEl = tr.querySelector('.avatarName');
        const name = nameEl && nameEl.textContent.trim();
        if (!name) return;
        let star = tr.querySelector('.tntTrackStar');
        if (!star) {
            star = document.createElement('span');
            star.className = 'tntTrackStar';
            star.style.cssText = 'cursor:pointer;margin-left:6px;padding:0 4px;vertical-align:middle;font-size:11px;line-height:16px;display:inline-block;border:1px solid #8B6B3D;border-radius:3px;background:#F8E7B3;white-space:nowrap;';
            const anchor = nameEl.closest('a') || nameEl;   // after the name, the game's flag sits in front of it
            anchor.parentNode.insertBefore(star, anchor.nextSibling);
        }
        const on = isTracked(name), want = on ? '\u2605 Tracked' : '\u2606 Track';
        if (star.textContent !== want) { star.textContent = want; star.style.color = on ? '#8a5a00' : '#542C0F'; star.style.background = on ? '#F3D27A' : '#F8E7B3'; }
        star.title = on ? 'Tracked by TNT (click to stop, history in TNT options > Players)' : 'Track this player with TNT';
        star.dataset.tntPlayer = name;
    });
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
function logLine(e) {
    const age = `<span style="display:inline-block;width:34px;color:${COLOR.dim}" title="${when(e.t)}">${ago(e.t)}</span>`;
    const isl = e.islandId ? ` <span style="color:${COLOR.dim}">${esc(e.islandName || 'island ' + e.islandId)}</span>` : '';
    const kind = e.kind === 'wood' ? 'sawmill' : 'luxury mine';
    let body;
    switch (e.type) {
        case 'donation': body = e.baseline || e.from == null ? `${hi(fmt(e.to), 'info')} donated to the ${kind}, first seen${isl}` : `${hi('+' + fmt(e.to - e.from), 'up')} donated to the ${kind} (total ${fmt(e.to)})${isl}`; break;
        case 'town-new': body = `${e.baseline ? 'Known town' : hi('New town', 'info')} ${hi(esc(e.town), 'info')} level ${hi(fmt(e.level), 'info')}${isl}`; break;
        case 'town-lost': body = `${hi('Town gone', 'down')} ${hi(esc(e.town), 'down')} (level ${fmt(e.level)})`; break;
        case 'town-level': body = `${esc(e.town)} level ${fmt(e.from)} ${hi('\u2192 ' + fmt(e.to), (e.to || 0) >= (e.from || 0) ? 'up' : 'down')}`; break;
        case 'town-state': body = `${esc(e.town)} status ${esc(e.from || 'normal')} ${hi('\u2192 ' + esc(e.to || 'normal'), 'warn')}`; break;
        case 'score': body = e.baseline || e.from == null ? `${hi(fmt(e.to), 'info')} points, first seen` : `${hi((e.to >= e.from ? '+' : '') + fmt(e.to - e.from), e.to >= e.from ? 'up' : 'down')} points (now ${fmt(e.to)})`; break;
        case 'ally': body = `Alliance ${e.from == null ? '' : hi(esc(e.from || 'none'), 'dim') + ' \u2192 '}${hi(esc(e.to || 'none'), 'warn')}`; break;
        case 'town-plague': body = `${esc(e.town)}: ${hi(e.to ? 'plague' : 'plague over', e.to ? 'down' : 'up')}`; break;
        default: body = esc(describe(e));
    }
    return `<div style="${e.baseline ? 'opacity:.7;' : ''}">${age}${body}</div>`;
}
const pct = (n, t) => (t > 0 ? Math.min(100, (n / t) * 100) : 0);
const pctText = (v) => (v > 0 ? (v < 10 ? v.toFixed(1) : String(Math.round(v))) + '%' : '0%');
const STYLE = `<style>
.tntPt table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:6px}
.tntPt th{background:#E7BF7B;color:#542C0F;font-weight:bold;padding:3px 4px;border:1px solid #D9A55B;text-align:left;white-space:normal;font-size:11px;vertical-align:bottom}
.tntPt td{padding:3px 6px;border:1px solid #E8CF9C;vertical-align:middle;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tntPt .r{text-align:right}
.tntPt tr.tot td{background:#F5E6B8;font-weight:bold}
.tntPt h4{margin:8px 0 2px;font-size:12px;color:#542C0F}
.tntPt a.tntPtGo{cursor:pointer;color:#1f5f99;text-decoration:underline}.tntPt a.tntPtGo:hover{color:#b52a2a}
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
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box" data-tnt-player="${esc(rec.name)}">
      <h3 data-tnt-fold="player-${esc(rec.name)}">${esc(rec.name)}</h3>
      <div class="content" style="padding:4px 8px;">
        <div>Tracked since ${when(rec.since)}. Towns known: ${towns.length}.${rec.allyTag ? ` Alliance: ${allyLink(rec)}.` : ''} ${nameLink(rec.name)} in the highscore.
          <input type="button" class="button tntPtCopy" value="Copy as text" /> <input type="button" class="button tntPtRemove" value="Stop tracking" /></div>
        ${dons.length ? `<h4>Donations in the ${dons.length} mine${dons.length === 1 ? '' : 's'} seen <span class="legend"><span style="background:#8fb8e0"></span>${esc(rec.name)}<span style="background:#7cc47c"></span>me</span></h4>
          ${bar({ pct: pct(mineTotal, top), label: `${esc(rec.name)}: ${fmt(mineTotal)}${rel}`, kind: 'info' })}${bar({ pct: pct(ownTotal, top), label: `Me (same mines): ${fmt(ownTotal)}`, kind: 'ok' })}
          <table><colgroup><col style="width:15%"><col style="width:16%"><col style="width:6%"><col style="width:8%"><col style="width:11%"><col style="width:11%"><col style="width:11%"><col style="width:12%"><col style="width:10%"></colgroup>
          <tr><th>Mine</th><th>Island</th><th class="r">Level</th><th class="r">Workers</th><th class="r">Him</th><th class="r">Me</th><th class="r">Island total</th><th>Share (him / me)</th><th>Seen</th></tr>
          ${dons.map(d => `<tr><td>${mineLink(d)}</td><td>${islandLink(d.islandName || 'island ' + d.islandId, d)}${d.x != null ? ` [${d.x}:${d.y}]` : ''}</td><td class="r">${fmt(d.level)}</td><td class="r">${fmt(d.workers)}</td><td class="r">${fmt(d.amount)}</td><td class="r">${d.total == null ? '?' : fmt(d.own)}</td><td class="r">${d.total == null ? '?' : fmt(d.total)}</td><td>${shareBars(d)}</td><td title="${when(d.seen)}">${ago(d.seen)} ago</td></tr>`).join('')}
          <tr class="tot"><td colspan="4">Total</td><td class="r">${fmt(mineTotal)}</td><td class="r">${fmt(ownTotal)}</td><td class="r">${fmt(dons.reduce((a, d) => a + (d.total || 0), 0))}</td><td colspan="2"></td></tr></table>` : ''}
        ${scoreTable(rec)}
        ${highscoreTable(rec)}
        <h4>Towns</h4>
        ${towns.length ? `<table><colgroup><col style="width:25%"><col style="width:10%"><col style="width:30%"><col style="width:15%"><col style="width:20%"></colgroup><tr><th>Town</th><th class="r">Level</th><th>Island</th><th>Status</th><th>Seen</th></tr>${towns.map(t => `<tr><td>${esc(t.name)}</td><td class="r">${fmt(t.level)}</td><td>${islandLink(t.islandName || 'island ' + t.islandId, t)}${t.x != null ? ` [${t.x}:${t.y}]` : ''}</td><td>${esc(t.state || 'normal')}</td><td title="${when(t.seen)}">${ago(t.seen)} ago</td></tr>`).join('')}</table>` : '<div>No town seen yet. Visit the island the player lives on.</div>'}
        ${days.length ? `<h4>Donated per day</h4><div>${days.map(d => `${d.day} +${fmt(d.delta)}`).join(', ')}</div>` : ''}
        <h4>Changes (newest first, age: m minutes, h hours, d days, w weeks)</h4>
        <div style="max-height:260px;overflow:auto;">${log.length ? log.map(logLine).join('') : 'Nothing yet.'}</div>
      </div></div>`;
}
let selected = null;   // name of the player whose detail is shown, null = the overview
const ownIslandIds = () => new Set(Object.values(tnt.data.storage.city || {}).map(c => c && c.islandId).filter(Boolean));
const PALETTE = ['#8fb8e0', '#f2c744', '#c79ee0', '#ea9b6b', '#7fd0cf', '#e0a0b8', '#b5c97a', '#a5a5d8'];
// the islands the viewer lives on, each with its two mines (donations of everybody seen), then a compact list of all players
function overview(recs) {
    const city = tnt.data.storage.city || {};
    const ownIslands = new Map();   // islandId -> { id, towns: [own city names] }
    Object.values(city).forEach(c => { if (c && c.islandId) { const o = ownIslands.get(c.islandId) || { id: c.islandId, towns: [] }; o.towns.push(c.name || ''); ownIslands.set(c.islandId, o); } });
    const mineRecord = (islandId, kind) => { for (const r of recs) { const d = r.donations[`${islandId}:${kind}`]; if (d) return d; } return null; };
    const playersOn = (islandId) => recs.filter(r => Object.values(r.towns).some(t => t.islandId === islandId));
    const week = Date.now() - 7 * 86400000;
    let allTotal = 0, myTotal = 0, seenMines = 0;
    const islandCards = [...ownIslands.values()].map(isl => {
        const mines = ['wood', 'tradegood'].map(kind => {
            const d = mineRecord(isl.id, kind);
            if (!d) return { kind, d: null };
            const donors = recs.map(r => ({ name: r.name, amount: (r.donations[`${isl.id}:${kind}`] || {}).amount || 0 })).filter(x => x.amount > 0).sort((x, y) => y.amount - x.amount);
            if (d.total != null) { allTotal += d.total; myTotal += d.own || 0; seenMines++; }
            return { kind, d, donors };
        });
        const meta = mines.find(m => m.d)?.d;
        const players = playersOn(isl.id);
        const mineRow = (m) => {
            if (!m.d) return `<tr><td colspan="6" style="color:${COLOR.dim}">${m.kind === 'wood' ? 'Saw Mill' : 'Luxury mine'}: not seen yet. Open the mine once.</td></tr>`;
            const d = m.d, total = d.total;
            const segs = total != null ? [{ n: d.own || 0, color: '#7cc47c', title: 'me' }, ...m.donors.map((x, i) => ({ n: x.amount, color: PALETTE[i % PALETTE.length], title: x.name })), { n: Math.max(0, total - (d.own || 0) - m.donors.reduce((a, x) => a + x.amount, 0)), color: '#d8cfb4', title: 'other players' }] : [];
            const chips = m.donors.slice(0, 4).map((x, i) => `<span style="white-space:nowrap"><span style="display:inline-block;width:9px;height:9px;background:${PALETTE[i % PALETTE.length]};border:1px solid #0005;margin-right:3px"></span>${esc(x.name)} ${pctText(pct(x.amount, total))}</span>`).join(' &nbsp; ');
            return `<tr><td>${mineLink(d)}</td><td class="r">${fmt(d.level)}</td><td class="r">${total == null ? '?' : fmt(total)}</td><td class="r" style="color:${COLOR.up}">${total == null ? '?' : fmt(d.own)}</td><td>${total == null ? '<span title="Open the mine again">open again</span>' : segBar({ segs, label: pctText(pct(d.own || 0, total)), right: '' })}</td><td style="white-space:normal">${chips || '<span style="color:' + COLOR.dim + '">no donors</span>'}</td></tr>`;
        };
        const title = meta ? `${islandLink(meta.islandName || 'island ' + isl.id, meta)}${meta.x != null ? ` [${meta.x}:${meta.y}]` : ''}` : `island ${isl.id}`;
        return `<div style="margin-top:8px"><div style="font-weight:bold;color:#542C0F">${title} <span style="font-weight:normal;color:${COLOR.dim}">${isl.towns.length} of your towns (${esc(isl.towns.join(', '))}), ${players.length} other player${players.length === 1 ? '' : 's'} with towns seen</span></div>
          <table><colgroup><col style="width:17%"><col style="width:7%"><col style="width:13%"><col style="width:13%"><col style="width:20%"><col style="width:30%"></colgroup>
          <tr><th>Mine</th><th class="r">Level</th><th class="r">All donated</th><th class="r">Me</th><th>My share</th><th>Biggest donors</th></tr>${mines.map(mineRow).join('')}</table></div>`;
    }).join('');
    const rows = recs.map(rec => {
        const dons = donationList(rec).filter(d => ownIslands.has(d.islandId)), him = dons.reduce((a, d) => a + (d.amount || 0), 0);
        const towns = townList(rec), last = rec.log.filter(e => !e.baseline).slice(-1)[0];
        const wk = rec.log.filter(e => e.type === 'donation' && !e.baseline && e.from != null && e.t >= week).reduce((a, e) => a + (e.to - e.from), 0);
        const pts = (rec.scores || []).slice(-1)[0]?.score ?? null;
        return { rec, towns, pts, levels: towns.reduce((a, t) => a + (t.level || 0), 0), him, wk, last };
    }).sort((x, y) => y.him - x.him);
    const topHim = Math.max(1, ...rows.map(r => r.him));
    const lastText = (e) => (e ? `<span style="color:${COLOR.dim}">${ago(e.t)}</span> ${esc(describe(e))}` : `<span style="color:${COLOR.dim}">no change yet</span>`);
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Your islands (${ownIslands.size})</h3><div class="content" style="padding:4px 8px;"><div style="text-align:right"><input type="button" class="button tntPtCopyAll" value="Copy all as text" /></div>
      <div>${ownIslands.size * 2} mines on your islands, ${seenMines} seen. All donations seen: <b>${fmt(allTotal)}</b>, yours <b style="color:${COLOR.up}">${fmt(myTotal)}</b> (${pctText(pct(myTotal, allTotal))}).
        <span class="legend"><span style="background:#7cc47c"></span>me<span style="background:#8fb8e0"></span>other players (by size)<span style="background:#d8cfb4"></span>not seen</span></div>
      ${islandCards || '<div>No island of yours is known yet.</div>'}
      <h4 style="margin-top:10px">Players (${recs.length}), click for details</h4>
      <table style="font-size:11px"><colgroup><col style="width:15%"><col style="width:8%"><col style="width:7%"><col style="width:8%"><col style="width:11%"><col style="width:11%"><col style="width:14%"><col style="width:7%"><col style="width:19%"></colgroup>
      <tr><th>Player</th><th>Alliance</th><th class="r">Towns</th><th class="r">Levels</th><th class="r">Points</th><th class="r">Donated here</th><th>Share of all</th><th class="r">7 days</th><th>Last change</th></tr>
      ${rows.map(r => `<tr style="cursor:pointer" data-go-player="${esc(r.rec.name)}" title="Show the details"><td>${nameLink(r.rec.name)}</td><td>${allyLink(r.rec)}</td><td class="r">${r.towns.length}</td><td class="r">${fmt(r.levels)}</td><td class="r">${r.pts == null ? '?' : fmt(r.pts)}</td><td class="r">${fmt(r.him)}</td><td>${bar({ pct: pct(r.him, topHim), label: pctText(pct(r.him, allTotal)), kind: 'info' })}</td><td class="r" style="color:${r.wk > 0 ? COLOR.up : COLOR.dim}">${r.wk > 0 ? '+' + fmt(r.wk) : '0'}</td><td style="white-space:normal">${lastText(r.last)}</td></tr>`).join('')}
      </table></div></div>`;
}
export function panelHtml() {
    const recs = Object.values(db());
    if (!recs.length) return `${STYLE}<div class="tntBox"><div class="content" style="padding:6px 8px;">No player is tracked yet. Open a mine dialog (Saw Mill or luxury mine) and click Track next to a player in the list of other players on the island.</div></div>`;
    const rec = selected && db()[key(selected)];
    if (rec) return `${STYLE}<div class="tntPt" style="margin-bottom:4px"><input type="button" class="button tntPtBack" value="\u25C0 All tracked players" /></div><div class="tntPlayers" style="width:100%">${box(rec)}</div>`;
    selected = null;
    return `${STYLE}<div class="tntPlayers" style="width:100%">${overview(recs)}</div>`;
}
function rerender() {
    const root = document.querySelector('#TNTPlayers .tntPane');
    if (root) { root.innerHTML = panelHtml(); tnt.ikariam.do.window.refit(); return true; }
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
    const html = `<div id="mainview"><div id="tntOptionsView"><div class="buildingDescription"><h1>Tracked players</h1></div><div class="tntCornerIcon tntSpyCorner"></div>
        <div class="tntPane" style="margin:6px 15px 6px 3px;">${panelHtml()}</div></div></div>`;
    if (tnt.ikariam.do.window.show('TNTPlayers', html)) {
        try { hidePremiumBanners(document); } catch (e) { /* ignore */ }
        // the game paints its blank corner square above anything inside the content: the badge moves up to the window box (like the options badge)
        try { const badge = document.querySelector('#tntOptionsView .tntSpyCorner'), box = document.getElementById('TNTPlayers'); if (badge && box) box.appendChild(badge); } catch (e) { /* ignore */ } tnt.ikariam.do.window.refit(); return true; }
    return false;
}

// The highscore page was opened from a player name: put the name into its search field (markup not recorded yet: the field is found by shape)
function fillHighscore() {
    let name = null;
    try { name = sessionStorage.getItem('tntHighscoreName'); } catch (e) { /* no storage */ }
    // the highscore is a window over the map: body id is the map's, so the address says what was asked for
    if (!name || !/[?&]view=highscore\b/.test(window.location.search)) return;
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
let observer = null, timer = null;
export const playerTrackerModule = {
    id: 'playerTracker',
    name: 'Player tracker',
    description: 'Follow other players: their towns, levels and mine donations over time',
    init(ctx) {
        try { hsReset(); } catch (e) { /* ignore */ }
        ctx.bus.on('ikariam:island.refreshed', () => { try { observeNow(); } catch (e) { tnt.core.debug.warn(`[TNT] playerTracker failed: ${e && e.message}`, 1); } });
        ctx.bus.on('ikariam:player.details.seen', (e) => {
            try { const rec = db()[key(e.payload.ownerName)]; if (rec && observeScores(rec, e.payload)) { save(); tnt.core.bus.emit('playerTracker:changed', { events: 1 }, 'playerTracker'); } }
            catch (err) { tnt.core.debug.warn(`[TNT] playerTracker scores failed: ${err && err.message}`, 1); }
        });
        const takeHighscore = (d) => {
            try { let n = 0; for (const rec of Object.values(db())) n += observeHighscore(rec, d); if (n) { save(); tnt.core.bus.emit('playerTracker:changed', { events: n }, 'playerTracker'); } }
            catch (err) { tnt.core.debug.warn(`[TNT] playerTracker highscore failed: ${err && err.message}`, 1); }
        };
        ctx.bus.on('ikariam:highscore.seen', (e) => { if (e.source === 'ikariam') hsReplySeen = true; takeHighscore(e.payload); });
        document.addEventListener('click', onClick, true);
        try { fillHighscore(); } catch (e) { /* ignore */ }
        tnt.debug?.probe?.('highscore: inputs and forms', () => (/[?&]view=highscore\b/.test(window.location.search) ? { bodyId: document.body.id, windows: [...document.querySelectorAll('[id$="_c"], .mainContentBox')].map(e => e.id || e.className).slice(0, 12), pending: (() => { try { return sessionStorage.getItem('tntHighscoreName'); } catch (e) { return null; } })(), inputs: [...document.querySelectorAll('input[type="text"], form')].slice(0, 12).map(e => e.outerHTML.slice(0, 400)) } : 'not on the highscore page'));
        if (typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(() => { if (timer) return; timer = setTimeout(() => { timer = null; try { decorateStars(); } catch (e) { /* ignore */ } try { scanHighscoreDom(); } catch (e) { /* ignore */ } }, 100); });
            observer.observe(document.body, { childList: true, subtree: true });
        }
        tnt.playerTracker = { track, untrack, isTracked, panelHtml, openDialog };
    },
    destroy() { document.removeEventListener('click', onClick, true); if (observer) observer.disconnect(); observer = null; delete tnt.playerTracker; }
};
function onClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.tnt_spy_btn')) { e.preventDefault(); selected = null; openDialog(); return; }
    const goH = t.closest('[data-go-highscore]'), goA = t.closest('[data-go-ally]');
    if (goA) { e.preventDefault(); e.stopPropagation(); tnt.ikariam.do.page.open('allyPage', { allyId: Number(goA.getAttribute('data-go-ally')) }); return; }
    if (goH) { e.preventDefault(); e.stopPropagation(); try { sessionStorage.setItem('tntHighscoreName', goH.getAttribute('data-go-highscore')); } catch (err) { /* no storage */ } tnt.ikariam.do.page.open('highscore'); return; }
    const goP = t.closest('[data-go-player]');
    if (goP && !t.closest('[data-go-island],[data-go-mine],[data-go-ally],[data-go-highscore]')) { selected = goP.getAttribute('data-go-player'); if (!rerender()) openDialog(); return; }
    if (t.closest('.tntPtBack')) { selected = null; if (!rerender()) openDialog(); return; }
    const goI = t.closest('[data-go-island]'), goM = t.closest('[data-go-mine]');
    if (goM) { e.preventDefault(); const [c, k] = goM.getAttribute('data-go-mine').split(':'); tnt.ikariam.do.mine.open(Number(c), k); return; }
    if (goI) { e.preventDefault(); tnt.ikariam.do.island.open(Number(goI.getAttribute('data-go-island'))); return; }
    const star = t.closest('.tntTrackStar');
    if (star) { e.preventDefault(); e.stopPropagation(); const n = star.dataset.tntPlayer; isTracked(n) ? untrack(n) : track(n); decorateStars(); return; }
    const allBtn = t.closest('.tntPtCopyAll');
    if (allBtn) { e.preventDefault(); if (navigator.clipboard) navigator.clipboard.writeText(overviewText()).then(() => { allBtn.value = 'Copied'; }, () => { allBtn.value = 'Copy failed'; }); return; }
    const boxEl = t.closest('[data-tnt-player]');
    if (!boxEl) return;
    const name = boxEl.getAttribute('data-tnt-player');
    if (t.closest('.tntPtRemove')) { untrack(name); selected = null; rerender(); }
    else if (t.closest('.tntPtCopy')) {
        const rec = db()[key(name)];
        if (rec && navigator.clipboard) navigator.clipboard.writeText(asText(rec)).then(() => { t.value = 'Copied'; }, () => { t.value = 'Copy failed'; });
    }
}
tnt.core.modules.register(playerTrackerModule);
