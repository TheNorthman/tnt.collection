import { tnt } from '../../core/tnt.js';
import { hidePremiumBanners } from '../../shared/premiumBanner.js';
import { newRecord, observeIsland, observeMine, donationPerDay, donationList, mineName, totalDonated, townList, describe } from '../../shared/playerTrack.js';
// playerTracker: follow other players and see how they change over time (a leech who barely donates, a rival growing).
//  - pick: a star next to the player's name in the mine dialog's "Other players on this island" table
//  - record: passive. Every time an island view or mine dialog comes through (no extra game requests) the tracked player's towns on that
//    island and the donation shown in the mine dialog are compared with the last values; only differences are stored
//  - see: the "Players" tab of the TNT options (towns with levels, donations per day, change log, copy as text)
// Only public in-game values are stored, per player in tnt.data.storage.playerTracker = { players: { <lowercase name>: record } }.
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const key = (name) => String(name || '').trim().toLowerCase();
const db = () => (tnt.data.storage.playerTracker ||= { players: {} }).players;
const save = () => tnt.core.storage.save();
const fmt = (n) => (n == null ? '?' : Number(n).toLocaleString('en-US'));
const when = (t) => new Date(t).toISOString().slice(0, 16).replace('T', ' ');

export function isTracked(name) { return !!db()[key(name)]; }

function observeNow() {
    const recs = Object.values(db());
    if (!recs.length) return;
    const island = tnt.ikariam.get.island.current();
    if (!island) return;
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
    save();
    observeNow();      // the island on screen is the first sighting
    return true;
}
export function untrack(name) { const had = delete db()[key(name)]; save(); return had; }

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
function box(rec) {
    const towns = townList(rec);
    const days = donationPerDay(rec).slice(-7).reverse();
    const log = rec.log.slice(-40).reverse();
    return `<div class="tntBox" style="width:100%;box-sizing:border-box" data-tnt-player="${esc(rec.name)}">
      <h3 data-tnt-fold="player-${esc(rec.name)}">${esc(rec.name)}</h3>
      <div class="content" style="padding:4px 8px;">
        <div>Tracked since ${when(rec.since)}. Towns known: ${towns.length}. Donated in total: ${fmt(totalDonated(rec))}.
          <input type="button" class="button tntPtCopy" value="Copy as text" /> <input type="button" class="button tntPtRemove" value="Stop tracking" /></div>
        ${towns.length ? `<table class="table01" style="margin-top:4px"><tr><th>Town</th><th>Level</th><th>Island</th><th>Status</th><th>Seen</th></tr>${towns.map(t => `<tr><td>${esc(t.name)}</td><td>${fmt(t.level)}</td><td>${esc(t.islandName)} ${t.x != null ? `[${t.x}:${t.y}]` : ''}</td><td>${esc(t.state || '')}</td><td>${when(t.seen)}</td></tr>`).join('')}</table>` : '<div>No town seen yet. Visit the island the player lives on.</div>'}
        ${donationList(rec).length ? `<table class="table01" style="margin-top:6px"><tr><th>Mine</th><th>Island</th><th>Mine level</th><th>Workers</th><th>Donated</th><th>Seen</th></tr>${donationList(rec).map(d => `<tr><td>${esc(mineName(d))}</td><td>${esc(d.islandName)} ${d.x != null ? `[${d.x}:${d.y}]` : ''}</td><td>${fmt(d.level)}</td><td>${fmt(d.workers)}</td><td style="text-align:right">${fmt(d.amount)}</td><td>${when(d.seen)}</td></tr>`).join('')}<tr><td colspan="4"><b>Total</b></td><td style="text-align:right"><b>${fmt(totalDonated(rec))}</b></td><td></td></tr></table>` : ''}
        ${days.length ? `<div style="margin-top:4px"><b>Donated per day</b>: ${days.map(d => `${d.day} +${fmt(d.delta)}`).join(', ')}</div>` : ''}
        <div style="margin-top:4px"><b>Changes</b> (newest first)</div>
        <div style="max-height:260px;overflow:auto;">${log.length ? log.map(e => `<div>${when(e.t)} ${esc(describe(e))}</div>`).join('') : 'Nothing yet.'}</div>
      </div></div>`;
}
export function panelHtml() {
    const recs = Object.values(db());
    return `<div class="tntPlayers" style="width:100%">${recs.length ? recs.map(box).join('') : '<div class="tntBox"><div class="content" style="padding:6px 8px;">No player is tracked yet. Open a mine dialog (Saw Mill or luxury mine) and click the star next to a player in the list of other players on the island.</div></div>'}</div>`;
}
export function asText(rec) {
    const lines = [`${rec.name}: tracked since ${when(rec.since)}, donated in total ${fmt(totalDonated(rec))}`];
    townList(rec).forEach(t => lines.push(`  town ${t.name} level ${fmt(t.level)} on ${t.islandName}`));
    rec.log.forEach(e => lines.push(`${when(e.t)} ${describe(e)}`));
    return lines.join('\n');
}

// the dialog opened by the Spy button next to the refresh button of the overview panel
export function openDialog() {
    const html = `<div id="mainview"><div id="tntOptionsView"><div class="buildingDescription"><h1>Tracked players</h1></div>
        <div class="tntPane" style="margin:6px 15px 6px 3px;">${panelHtml()}</div></div></div>`;
    if (tnt.ikariam.do.window.show('TNTPlayers', html)) { try { hidePremiumBanners(document); } catch (e) { /* ignore */ } tnt.ikariam.do.window.refit(); return true; }
    return false;
}

let observer = null, timer = null;
export const playerTrackerModule = {
    id: 'playerTracker',
    name: 'Player tracker',
    description: 'Follow other players: their towns, levels and mine donations over time',
    init(ctx) {
        ctx.bus.on('ikariam:island.refreshed', () => { try { observeNow(); } catch (e) { tnt.core.debug.warn(`[TNT] playerTracker failed: ${e && e.message}`, 1); } });
        document.addEventListener('click', onClick, true);
        if (typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(() => { if (timer) return; timer = setTimeout(() => { timer = null; try { decorateStars(); } catch (e) { /* ignore */ } }, 100); });
            observer.observe(document.body, { childList: true, subtree: true });
        }
        tnt.playerTracker = { track, untrack, isTracked, panelHtml, openDialog };
    },
    destroy() { document.removeEventListener('click', onClick, true); if (observer) observer.disconnect(); observer = null; delete tnt.playerTracker; }
};
function onClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.tnt_spy_btn')) { e.preventDefault(); openDialog(); return; }
    const star = t.closest('.tntTrackStar');
    if (star) { e.preventDefault(); e.stopPropagation(); const n = star.dataset.tntPlayer; isTracked(n) ? untrack(n) : track(n); decorateStars(); return; }
    const boxEl = t.closest('[data-tnt-player]');
    if (!boxEl) return;
    const name = boxEl.getAttribute('data-tnt-player');
    if (t.closest('.tntPtRemove')) { untrack(name); boxEl.remove(); }
    else if (t.closest('.tntPtCopy')) {
        const rec = db()[key(name)];
        if (rec && navigator.clipboard) navigator.clipboard.writeText(asText(rec)).then(() => { t.value = 'Copied'; }, () => { t.value = 'Copy failed'; });
    }
}
tnt.core.modules.register(playerTrackerModule);
