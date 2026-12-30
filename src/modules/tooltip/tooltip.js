import { liveGodBonus } from '../../shared/godBonus.js';
import { template } from '../../core/templates.js';
import { tnt } from '../../core/tnt.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';
import { TNT_TOOLTIP_TEMPLATES } from './templates.js';
import { placeTip } from '../../shared/tipPosition.js';
import { icon, cityLabel } from '../../shared/icons.js';
import { incomingTo, cargoTotals, readyIn, routeKey, routesWithEstimates } from '../../shared/incoming.js';
import { moodFace, faceImg } from '../../shared/mood.js';
import { wineOutlook } from '../../shared/cityFacts.js';
import { tip, chip, bar, segBar, iconBar, frame, housingBar, fmt, storageKind, TIP_COLORS } from '../../shared/tipFormat.js';
import { RESOURCE_KEYS, TRADEGOOD_KEYS, formatDuration, productionPerSecond, groupProduction, resourceFacts } from '../../shared/resourceInfo.js';
// Tooltip/Bubbletip Testing Module
tnt.tooltip = {
    // Initialize the tooltip system (ensure BubbleTips is ready)
    init() {
        if (typeof BubbleTips === 'undefined' || typeof BubbleTips.bindBubbleTip !== 'function') {
            tnt.core.debug.log('[TNT] BubbleTips system is not available');
            return false;
        }

        if (!BubbleTips.bubbleNode || !BubbleTips.infoNode) {
            BubbleTips.init?.();
        }

        // Ensure hover/info bubbles are non-interactive so they do not steal mouse events and cause flicker
        // (only while a hover tip shows; the game's own confirmation bubbles (Yes/Cancel) use the same node and must stay clickable)
        $(BubbleTips.bubbleNode).css('pointer-events', '');
        $(BubbleTips.infoNode).css('pointer-events', '');

        // Patch BubbleTips hover tooltip position to prefer above the cursor, below only when there is no room above
        if (!BubbleTips._tntTooltipAutoFlip) {
            const originalBindBubbleTip = BubbleTips.bindBubbleTip.bind(BubbleTips);
            BubbleTips.bindBubbleTip = function (location, type, html, n, target, minSize) {
                const result = originalBindBubbleTip(location, type, html, n, target, minSize);
                // hover tips (13) ignore the mouse; any other bubble (confirmation with buttons) stays clickable
                $(BubbleTips.bubbleNode).css('pointer-events', type === 13 ? 'none' : '');
                $(BubbleTips.infoNode).css('pointer-events', type === 13 ? 'none' : '');

                if (type === 13 && target) {
                    const $target = $(target);

                    // Remove the original BubbleTips mousemove for this target and use our own logic
                    $target.off('mousemove');
                    $target.off('mousemove.tnt_tooltip_auto_flip');

                    let prevSide = null;
                    $target.on('mouseenter.tnt_tooltip_auto_flip', () => { prevSide = null; });
                    $target.on('mousemove.tnt_tooltip_auto_flip', function (event) {
                        if (!BubbleTips.infotip || !BubbleTips.infoNode) return;
                        const $tip = $(BubbleTips.infotip);
                        const scrollLeft = $(document).scrollLeft();
                        const scrollTop = $(window).scrollTop();
                        const pos = placeTip({
                            x: event.clientX, y: event.clientY,
                            w: $tip.outerWidth(), h: $tip.outerHeight(),
                            vw: $(window).width(), vh: $(window).height(),
                            prev: prevSide
                        });
                        prevSide = pos.side;
                        $(BubbleTips.infoNode).css({ top: (pos.top + scrollTop) + 'px', left: (pos.left + scrollLeft) + 'px' });
                    });
                }

                return result;
            };

            BubbleTips._tntTooltipAutoFlip = true;
        }

        tnt.core.debug.log('[TNT] BubbleTips system is available and initialized');
        return true;
    },

    // Static texts (building header, population header): the common layout with the text as a note.
    formatTemplateTooltip({ title, body }) {
        return tip({ title, notes: body ? [body] : [] });
    },

    // numbers and units in the TNT tooltips: bold black
    bold(text) { return `<b style="color:#000 !important;">${text}</b>`; },

    // Header tooltip of a resource icon: what all own towns produce of it. One bar split into one colour per town,
    // and a legend (colour, town, per hour, per 24 h) in the same colours. No help text.
    productionTip(key) {
        const names = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal Glass', sulfur: 'Sulfur' };
        const prod = Object.values(tnt.data.storage.city || {}).filter(c => c && c.isOwn !== false)
            .map(c => ({ c, f: resourceFacts(c, key) })).filter(x => x.f.perHour !== null && x.f.produced)
            .sort((a, b) => b.f.perHour - a.f.perHour);
        if (key === 'wine') return tnt.tooltip.wineTip(names[key]);
        if (!prod.length) return tip({ title: `${names[key]} - no production seen yet` });
        const totalH = prod.reduce((a, x) => a + x.f.perHour, 0), total24 = prod.reduce((a, x) => a + x.f.per24h, 0);
        const color = (i) => `hsl(${Math.round(i * 360 / prod.length + 200) % 360},55%,68%)`;
        const bold = (t) => `<b style="color:#000 !important;">${t}</b>`;
        const segs = prod.map(({ c, f }, i) => ({ n: f.perHour, color: color(i), title: `${c.name}: ${fmt(f.perHour)}/h` }));
        const tbl = tnt.tooltip.legendTable(['City', '/h', '/24h'], [
            ...prod.map(({ c, f }, i) => ({ sw: color(i), cells: [cityLabel(c), bold(fmt(f.perHour)), bold(fmt(f.per24h))] })),
            { sw: 'transparent', total: true, cells: [bold('Total'), bold(fmt(totalH)), bold(fmt(total24))] }]);
        return tip({ minWidth: 300, title: `${names[key]} - ${prod.length} ${prod.length === 1 ? 'city' : 'cities'}`, tag: `${bold(`+${fmt(totalH)}/h`)}`, extraBars: [segBar({ segs })], chipLines: [[tbl]] });
    },

    // Legend table of the production tooltips: first column left (swatch + name), the number columns right aligned so the figures line up.
    // head: column titles; rows: [{ cells: [html,...], sw: colour, total: bool }]
    // aligns (optional): per column 'left' or 'right' to override the default (first column left, the rest right)
    // stretch (optional): index of the column that takes all the free width (its progress bar then fills the space)
    legendTable(head, rows, aligns = [], stretch = -1) {
        const al = (i) => aligns[i] || (i ? 'right' : 'left');
        const td = (h, i) => `<td style="padding:1px 0 1px ${i ? 14 : 0}px;text-align:${al(i)};white-space:nowrap;font-variant-numeric:tabular-nums;${i === stretch ? 'width:100%;' : ''}">${h}</td>`;
        const th = head.map((h, i) => `<td style="padding:0 0 1px ${i ? 14 : 0}px;text-align:${al(i)};font-size:10px;color:${TIP_COLORS.mute};white-space:nowrap;">${h}</td>`).join('');
        const sw = (c) => `<span style="display:inline-block;width:10px;height:10px;margin-right:6px;border:1px solid rgba(0,0,0,.4);border-radius:2px;vertical-align:-1px;background:${c};"></span>`;
        const body = rows.map(r => `<tr${r.total ? ` style="border-top:1px solid ${TIP_COLORS.line};"` : ''}>${r.cells.map((c, i) => td(i ? c : (r.sw === null ? '' : sw(r.sw)) + c, i)).join('')}</tr>`).join('');
        return `<table style="border-collapse:collapse;width:100%;margin-top:2px;"><tr>${th}</tr>${body}</table>`;
    },

    // Wine header tooltip: production AND consumption (tavern wine spending, every own town uses wine whether it makes any or not).
    // Bar 1: production per town (colours), bar 2: what is consumed of it (red) and what is left (green); a deficit fills the bar red.
    // Rows: production, consumption (red), net per hour and per 24 h.
    wineTip(name) {
        const rows = Object.values(tnt.data.storage.city || {}).filter(c => c && c.isOwn !== false).map(c => {
            const f = resourceFacts(c, 'wine');
            const prod = f.produced ? f.perHour : 0, cons = Number.isFinite(f.wineSpending) ? f.wineSpending : 0;
            const w = wineOutlook(c, Date.now(), (() => { try { const id = Object.keys(tnt.data.storage.city || {}).find(k => tnt.data.storage.city[k] === c); return id ? (cargoTotals(incomingTo(tnt.data.storage.movements, id, Date.now(), 'wine')).wine || 0) : 0; } catch (e) { return 0; } })());
            return { c, prod, cons, net: prod - cons, hours: w ? w.coverHours : null };
        }).filter(r => r.prod > 0 || r.cons > 0).sort((a, b) => b.prod - a.prod || b.cons - a.cons);
        if (!rows.length) return tip({ title: `${name} - nothing seen yet` });
        const bold = (t, col) => `<b style="color:${col || '#000'} !important;">${t}</b>`;
        const sgn = (v) => (v < 0 ? '-' : '+') + fmt(Math.abs(v));
        const netCol = (v) => (v < 0 ? TIP_COLORS.red : TIP_COLORS.green);
        const producers = rows.filter(r => r.prod > 0);
        const color = (i) => `hsl(${Math.round(i * 360 / producers.length + 200) % 360},55%,68%)`;
        const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
        const P = sum('prod'), C = sum('cons'), N = P - C;
        const u = (t) => `<span style="font-size:10px;color:${TIP_COLORS.mute};">${t}</span>`;
        // how long the stock lasts: red under 1 day, orange to 7 days, green over 7 days (same zones as the runway bar); "-" when production covers the use
        const lasts = (r) => r.hours === undefined ? '' : r.hours === null ? u('-') : bold(`~${formatDuration(r.hours * 3600)}`, r.hours < 24 ? TIP_COLORS.red : r.hours <= 168 ? TIP_COLORS.amber : TIP_COLORS.green);
        const cells = (r, strong) => [strong ? bold(r.label) : r.label, r.prod ? bold('+' + fmt(r.prod)) : u('-'), r.cons ? bold('-' + fmt(r.cons), TIP_COLORS.red) : u('0'), bold(sgn(r.net), netCol(r.net)), bold(sgn(r.net * 24), netCol(r.net)), lasts(r)];
        const prodBar = segBar({ segs: producers.map((r, i) => ({ n: r.prod, color: color(i), title: `${r.c.name}: ${fmt(r.prod)}/h` })), label: 'Production', right: `+${fmt(P)}/h` });
        const useBar = segBar({ segs: C >= P ? [{ n: 1, color: '#ea6b62', title: 'consumption' }] : [{ n: C, color: '#ea6b62', title: `consumed ${fmt(C)}/h` }, { n: P - C, color: '#7cc47c', title: `left ${fmt(P - C)}/h` }],
            label: `Used -${fmt(C)}/h`, right: `Net ${sgn(N)}/h` });
        const tbl = tnt.tooltip.legendTable(['City', 'prod /h', 'used /h', 'net /h', 'net /24h', 'lasts'], [
            ...rows.map(r => ({ sw: producers.includes(r) ? color(producers.indexOf(r)) : 'rgba(120,120,120,.35)', cells: cells({ ...r, label: cityLabel(r.c) }) })),
            { sw: 'transparent', total: true, cells: cells({ prod: P, cons: C, net: N, label: 'Total' }, true) }]);
        return tip({ minWidth: 470, title: `${name} - ${rows.length} ${rows.length === 1 ? 'city' : 'cities'}`, tag: bold(`${sgn(N)}/h net`, netCol(N)), extraBars: [prodBar, useBar], chipLines: [[tbl]] });
    },

    // Tooltip of one resource number (one own city, one resource): stock against capacity as a bar, production, time to full.
    // The stock is what was seen last; "est" adds the production since then.
    resourceTip(city, key, cityName, resName, cityId) {
        const f = resourceFacts(city, key);
        const pct = f.stock !== null && f.capacity ? Math.round(f.stock / f.capacity * 100) : null;
        // production is the figure that matters most: its own line above the bar
        const top = [];
        const lines = [[]];
        if (f.perHour === null) top.push(chip({ value: 'production not seen yet', kind: 'est' }));
        else if (!f.produced) { /* no text: the producer towns are listed lower in the tooltip */ }
        else {
            if (f.secondsToFull !== null && f.secondsToFull < 14 * 86400) lines[0].push(f.secondsToFull <= 0 ? chip({ label: 'storage', value: 'full', kind: 'bad' }) : chip({ label: icon('time', 'full in'), value: `~${formatDuration(f.secondsToFull)}`, kind: 'est' }));
        }
        if (f.wineSpending && !(key === 'wine' && cityId && wineOutlook(city)?.coverHours != null)) lines[0].push(chip({ label: 'wine used', value: `-${fmt(f.wineSpending)}`, unit: '/h', kind: 'bad' }));
        const ex = tnt.tooltip.resourceExtras(city, key, f, cityId);
        // goods on their way (Trade Fleet view) are added to the warehouse bar in light brown, so the end result is visible
        const incSum = cityId ? (cargoTotals(incomingTo(tnt.data.storage.movements, cityId, Date.now(), key))[key] || 0) : 0;
        // warehouse picture in front of the bar. Parts: last known stock (green/amber/red by fullness), made since then (orange, red when
        // used) when the estimate differs, goods on the way (brown). Text "Full xx%"; right: (~now) -> with incoming / capacity
        let storeBar = null;
        if (pct !== null) {
            const fill = { ok: '#7cc47c', warn: '#f2c744', bad: '#ea6b62', info: '#8fb8e0' }[storageKind(pct)] || '#7cc47c';
            const known = f.stock, est = f.estimate !== null && f.seenAgo > 120 ? Math.round(f.estimate) : null;
            const base = est !== null ? est : known, tilde = est !== null ? '~' : '';
            const since = est !== null ? est - known : 0;
            // a part below 2% of the scale would be invisible (a mine town's 3% of a huge warehouse), so each part is drawn at least 2% wide
            const minW = f.capacity * 0.02, w = (n) => (n > 0 ? Math.max(n, minW) : 0);
            const room = Math.max(0, f.capacity - Math.max(base, known)), inc = Math.min(incSum, room);
            const parts = [{ n: w(Math.min(known, base, f.capacity)), color: fill, title: `last known ${fmt(known)}` }];
            if (since !== 0) parts.push({ n: w(Math.abs(since)), color: since > 0 ? '#f2a23c' : '#ea6b62', title: since > 0 ? `made since: +${fmt(since)}` : `used since: ${fmt(since)}` });
            if (inc > 0) parts.push({ n: w(inc), color: '#b98a50', title: `on its way ${fmt(incSum)}` });
            const used = parts.reduce((a, g) => a + g.n, 0);
            parts.push({ n: Math.max(0, f.capacity - used), color: 'rgba(0,0,0,0)' });
            const right = incSum > 0 ? `${tilde}${fmt(base)} → ${fmt(base + incSum)} / ${fmt(f.capacity)}` : `${tilde}${fmt(base)} / ${fmt(f.capacity)}`;
            storeBar = iconBar(icon('warehouse', 'warehouse'), segBar({ segs: parts, label: `Full ${pct}%`, right }));
        }
        // production of this town, in the last line: the figures big, and how the town does against the other producers of the resource
        let prodFoot = '';
        if (f.produced && f.perHour !== null) {
            const peers = Object.entries(tnt.data.storage.city || {}).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id: String(id), h: resourceFacts(c, key) })).filter(x => x.h.produced && x.h.perHour !== null).sort((a, b) => b.h.perHour - a.h.perHour);
            const n = peers.length, me = peers.findIndex(x => x.id === String(cityId));
            const sum = peers.reduce((a, x) => a + x.h.perHour, 0), avg = n ? sum / n : 0;
            const diff = avg ? Math.round((f.perHour / avg - 1) * 100) : 0;
            const max = Math.max(1, ...peers.map(x => x.h.perHour));
            const ord = (i) => `${i}${['th', 'st', 'nd', 'rd'][(i % 100 > 10 && i % 100 < 14) ? 0 : Math.min(i % 10, 4) % 4] || 'th'}`;
            const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? '+' : ''}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : '';
            prodFoot = `<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">+${fmt(f.perHour)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> /h</span> &nbsp;<span style="font-size:13px;">${fmt(f.per24h)}</span><span style="font-size:10px;color:${TIP_COLORS.mute};"> /24h</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
        }
        return tip({
            minWidth: 340,   // the warehouse bar text holds three numbers
            title: `${resName} · ${cityName}`,
            tag: f.stock !== null && pct === null ? fmt(f.stock) : '',
            // from the top: header, Transport, Production, bars, chips, the town's own production figures, age strip. The tooltip opens above the
            // cursor, so what matters most (bars, figures) sits at the bottom, next to the number being hovered.
            topLines: [...ex.frames, top],
            extraBars: storeBar || ex.safeBar ? [frame('Warehouse', (storeBar || '') + (ex.safeBar || ''))] : [],
            lowerBars: ex.lowerBars.filter(Boolean),
            chipLines: [...lines, ...ex.chipLines],
            footer: prodFoot,
            age: f.seenAgo !== null ? f.seenAgo : undefined
        });
    },

    // The mine's capacity (places). The slider maximum is lower than it when people are short (203 inhabitants -> 203). With overload allowed
    // it is 1.5 x the capacity (Pak Chong saw mill: slider 1,498, capacity 999) and other players may run 1,498 workers there, so the
    // players' maximum is no proof of capacity. Overload shows when slider / 1.5 equals what players on the island work; else the
    // larger of the slider and the players' maximum.
    mineMax(mine) {
        const counts = (mine.players || []).map(p => (Number.isFinite(p.workers) ? Math.round(p.workers) : 0));
        const playersMax = Math.max(0, ...counts);
        const slider = mine.maxWorkers;
        const base = Math.round(slider / 1.5);
        const near = (c, v) => c > 0 && Math.abs(c - v) <= 1;
        // 1) slider is 1.5 x capacity and players work the capacity; 2) a player runs 1.5 x the slider (overloading the capacity = slider);
        // 3) otherwise the larger of the slider and the players' maximum
        // Ronny 2026-12-22 (test account, saw mill 16: slider 313 = 313 workers + 17 free, Piraten shows 324): other players may overload
        // after research, so their counts prove nothing. When the slider is below workers + free citizens it is cut by the mine itself
        // and is the capacity; when it equals workers + free citizens it is only cut by the people (a lower bound).
        const own = Number.isFinite(mine.workers) && Number.isFinite(mine.citizens) ? mine.workers + mine.citizens : null;
        const capped = own !== null && slider < own - 2;
        return !Number.isFinite(slider) ? playersMax
            : capped ? slider
            : counts.some(c => near(c, base)) ? base
            : slider;
    },

    // Tooltip of a mine cell: the island's mine of this city (levels and upgrade end are island data seen in island view).
    // Returns { html } or null.
    mineInfo(cityId, which) {
        const city = tnt.data.storage.city?.[cityId];
        const isl = tnt.dataCollector.islandOfCity(cityId);
        if (!city || !isl) return null;
        const wood = which === 'wood';
        const resKey = wood ? 'wood' : TRADEGOOD_KEYS[isl.tradegoodType];
        const names = { wood: 'Saw mill', wine: 'Vineyard', marble: 'Quarry', crystal: 'Crystal mine', sulfur: 'Sulfur pit' };
        const level = wood ? isl.woodLevel : isl.tradegoodLevel;
        const end = wood ? isl.woodUpgradeEnd : isl.tradegoodUpgradeEnd;
        const lvlKnown = Number.isFinite(level);
        const lines = [];
        let barSpec = null, footer = '', age;
        // end of an upgrade in progress (island data); the game sends seconds since 1970, 0 or -1 when nothing is being upgraded
        const endMs = Number.isFinite(end) && end > 0 ? (end > 1e12 ? end : end * 1000) : 0;
        const upgrading = endMs > Date.now() && lvlKnown;
        const upFrame = [];
        if (upgrading) upFrame.push(`<div style="font-size:12px;margin:2px 0;"><b>Upgrading to ${level + 1}</b> <span style="color:#6b5d3c;">· ${formatDuration((endMs - Date.now()) / 1000)} left</span></div>`);
        // Next level: building material needed and already donated (island pool), from the mine screen; only while it is still this level
        const mine = isl.mines?.[wood ? 'wood' : 'tradegood'];
        const cur = mine && mine.level === level;
        if (cur && mine.required !== null && mine.required !== undefined && mine.required > 0) {
            const have = Number.isFinite(mine.available) ? mine.available : 0;
            const pct = Math.min(100, Math.round(have / mine.required * 100));
            barSpec = { pct, kind: 'info', label: `Next lvl ${pct}%`, right: `${fmt(have)} / ${fmt(mine.required)}` };
            // this town's wood (estimate when the stock is old) covers what is still missing: the bar glows green and says so
            const missingMat = mine.required - have;
            const wf = resourceFacts(city, 'wood');
            const woodNow = wf.estimate !== null && wf.seenAgo > 120 ? Math.round(wf.estimate) : wf.stock;
            if (missingMat > 0 && Number.isFinite(woodNow) && woodNow >= missingMat) {
                barSpec = { ...barSpec, kind: 'ok', glow: true, label: `Next lvl ${pct}% · wood enough` };
                upFrame.push(`<div style="font-size:12px;margin:2px 0;color:#2a7a2a;font-weight:bold;">Donate ${fmt(missingMat)} of your ${fmt(woodNow)} wood to finish</div>`);
            }
        }
        const extraBars = [], lowerBars = [];
        // The mine's maximum belongs to the mine (shared by every town on the island). Workers and free citizens belong to this town:
        // its own row of the donation table and the live citizens of the city record (the screen may have been opened from another town).
        const ownRow = cur ? (mine.players || []).find(p => p.own && p.town === city.name && Number.isFinite(p.workers)) : null;
        // the screen's own figure (valueWorkers) when it was opened for this town, else this town's row of the donation table
        const rawWorkers = (cur ? mine.towns?.[cityId]?.workers : null) ?? (cur && String(mine.cityId) === String(cityId) && Number.isFinite(mine.workers) ? mine.workers : (ownRow ? ownRow.workers : null));
        const workersHere = Number.isFinite(rawWorkers) ? Math.round(rawWorkers) : null;
        // the game keeps fractions of citizens (277.169) and shows the whole number
        const freeHere = Number.isFinite(Number(city.citizens)) && city.citizens !== null ? Math.floor(Number(city.citizens)) : null;
        const missing = cur ? [['workers', workersHere], ['free citizens', freeHere], ['max workers', mine.maxWorkers]].filter(([, v]) => !Number.isFinite(v)).map(([n]) => n) : [];
        const sameCity = true;
        if (cur && sameCity && !missing.length) {
            // all inhabitants that can work: employed here (green at the mine's maximum, red below it), open places up to the maximum
            // that free citizens could fill (yellow), the other free citizens (grey)
            const emp = workersHere, free = freeHere;
            const max = tnt.tooltip.mineMax(mine);
            const open = Math.max(0, Math.min(free, max - emp));
            // the bar is the whole mine (max places), or all our people when there are more than places (the surplus is grey). Employed: green when the mine is full, yellow when all our people work (none free),
            // red when free people are left; the free people that could fill places are yellow; the places nobody can fill are grey.
            // Light colours so the black text stays readable.
            const empColor = emp >= max - 1 ? '#7cc47c' : free <= 0 ? '#f2c744' : '#ea6b62';
            extraBars.push(iconBar(icon('citizen', 'workers'), segBar({ segs: [{ n: emp, color: empColor }, { n: open, color: '#f2c744' }, { n: Math.max(max, emp + free) - emp - open, color: 'rgba(120,120,120,.35)' }],
                label: `Workers ${fmt(emp)} / max ${fmt(max)}`, right: `${fmt(free)} free${max > emp + free ? ` · ${fmt(max - emp - free)} short` : ''}` })));
        }
        if (cur) {
            const r2 = (v) => Math.round(v * 100) / 100;
            // how our donations compare with the other players on the island (the table gives one total per player, all levels so far)
            const donors = (mine.players || []).filter(p => Number.isFinite(p.donated)).sort((a, b) => b.donated - a.donated);
            const total = donors.reduce((a, p) => a + p.donated, 0);
            const mineDon = donors.filter(p => p.own).reduce((a, p) => a + p.donated, 0);
            if (total > 0 && donors.some(p => p.own)) {
                const rank = donors.findIndex(p => p.own) + 1, share = Math.round(mineDon / total * 100);
                const reds = ['#ea6b62', '#f2a09a'];
                // our own donation first (green), then the other players, alternating two reds
                const ordered = [...donors.filter(p => p.own), ...donors.filter(p => !p.own)];
                extraBars.push(iconBar(icon('gold', 'donated building material'), segBar({ segs: ordered.map((p, i) => ({ n: p.donated, color: p.own ? '#7cc47c' : reds[(i - 1 + 2) % 2], title: `${p.name}: ${fmt(p.donated)}` })),
                    label: `Donations: ${share}% of the island · #${rank} of ${donors.length}`, right: `${fmt(mineDon)} / ${fmt(total)}` })));
            }
            // the bonus parts side by side
            // The mine screen's bonus list is as old as the last visit of the screen. The god bonus of this town is in the header of every reply
            // (city.productionBonus; towns on the same god share it, see shared/godBonus.js), so a newer live value replaces the screen's one (and the ratio follows); screen time stays the fallback.
            const live = liveGodBonus(tnt.data.storage.city, tnt.data.storage.shrine, cityId, wood ? 'wood' : 'tradegood');
            const liveGod = live?.pct;
            let bonusList = (mine.bonuses || []).map(b => ({ ...b })), ratio = mine.ratio;
            if (Number.isFinite(liveGod) && (live.seenAt > (mine.seenAt || 0) || String(mine.cityId) !== String(cityId))) {
                const g = bonusList.find(b => b.key === 'god' || /^gods?\b/i.test(b.label));
                const old = g ? g.pct : 0;
                if (g) g.pct = liveGod; else if (liveGod > 0) bonusList.push({ label: 'Gods', pct: liveGod, key: 'god' });
                if (Number.isFinite(ratio)) ratio += (liveGod - old) / 100;
            }
            // Premium and Cinetheatre bonus of this town from the live header too (a 24h Premium bonus started after the last mine visit)
            const rec = tnt.data.storage.city?.[cityId], pb = rec?.productionBonus;
            if (pb && Number.isFinite(pb.seenAt) && (pb.seenAt > (mine.seenAt || 0) || String(mine.cityId) !== String(cityId))) {
                [['premium', 'Premium Bonus'], ['adVideo', 'Cinetheater']].forEach(([k, label]) => {
                    const v = pb[wood ? 'wood' : 'tradegood']?.[k];
                    if (!Number.isFinite(v)) return;
                    const b = bonusList.find(x => x.key === k);
                    const old = b ? b.pct : 0;
                    if (b) b.pct = v; else if (v > 0) bonusList.push({ label, pct: v, key: k });
                    if (Number.isFinite(ratio)) ratio += (v - old) / 100;
                });
            }
            // the Cinetheatre motivation runs out (mine screen: videoOfferCountdown.enddate): say when
            const motEnd = Number(tnt.data.storage.adVideo?.[wood ? 'wood' : 'tradegood']?.endAt) / 1000 || Number(mine.motivationEnd), motLeft = motEnd - Date.now() / 1000;
            if (Number.isFinite(motLeft) && motLeft > 0) { const cb = bonusList.find(x => x.key === 'adVideo' && x.pct > 0); if (cb) cb.label = `${cb.label} (ends in ${formatDuration(motLeft)})`; }
            // The game's whole list is always shown (zeros muted) so the rows do not jump around. World and Event are a BASE multiplier: the game folds them into
            // "Basic Production" (902 workers x 1.85 = 1,668.7, proven 2026-12-25), the other bonuses are added together and multiply that.
            const isBase = (x) => /^(world|event)\b/i.test(x.label);
            const known = [['World', null, 0], ['Event bonus', null, 0], ['Premium Bonus', 'premium', 1], ['Cinetheater', 'adVideo', 1], ['Helios Tower', 'helios', 1], ['Gods', 'god', 3]];
            for (const [label, key] of known) {
                const re = new RegExp('^' + label.split(' ')[0], 'i');
                if (!bonusList.some(x => (key && x.key === key) || re.test(x.label))) bonusList.push({ label, pct: 0, ...(key ? { key } : {}) });
            }
            const rank = (x) => isBase(x) ? (/^world/i.test(x.label) ? 0 : 1) : x.key === 'premium' ? 2 : x.key === 'adVideo' ? 3 : x.key === 'helios' ? 4 : x.key === 'god' ? 6 : 5;   // the building's own bonus sits before Gods
            bonusList.sort((x, y) => rank(x) - rank(y));
            const baseMul = 1 + bonusList.filter(isBase).reduce((n, x) => n + x.pct, 0) / 100, addMul = 1 + bonusList.filter(x => !isBase(x)).reduce((n, x) => n + x.pct, 0) / 100;
            if (bonusList.some(x => x.pct > 0)) ratio = baseMul * addMul;
            const parts = bonusList.filter(b => b.pct > 0);
            if (parts.length) {
                const pal = ['#8fb8e0', '#e0b77a', '#a6d49a', '#d9a0c8', '#e6d27a', '#9ed0cf'];
                lowerBars.push(iconBar('', segBar({ segs: parts.map((b, i) => ({ n: b.pct, color: pal[i % pal.length], title: `${b.label} +${r2(b.pct)}%` })),
                    label: 'Bonus' , right: Number.isFinite(ratio) ? `+${r2((ratio - 1) * 100)}%` : '' })));
                const row = (x) => `<span style="${x.pct > 0 ? '' : 'color:#999;'}">${x.label} +${r2(x.pct)}%</span>`;
                if (Number.isFinite(ratio)) footer = `<div style="overflow:hidden;color:#000;"><div style="float:right;text-align:right;font-size:11px;line-height:1.35;">${bonusList.filter(isBase).map(row).join('<br>')}<br><span style="color:#666;border-top:1px solid #c9b68a;display:inline-block;">Base ×${r2(baseMul)} · then added:</span><br>${bonusList.filter(x => !isBase(x)).map(row).join('<br>')}</div><div style="font-size:17px;font-weight:bold;line-height:26px;color:${ratio >= 1.5 ? '#2a7a2a' : '#000'};">+${r2((ratio - 1) * 100)}%<span style="font-size:11px;font-weight:normal;"> production bonus</span></div></div>`;
            }
            if (Number.isFinite(mine.seenAt)) age = (Date.now() - mine.seenAt) / 1000;
            if (!extraBars.length) footer += `${footer ? ' · ' : ''}workers bar needs: ${!sameCity ? 'the screen of this city' : missing.join(', ')}`;
        } else if (lvlKnown) footer = 'mine screen not seen at this level yet';
        return {
            html: tip({
                title: `${names[resKey] || (wood ? 'Saw mill' : 'Luxury mine')} · ${lvlKnown ? `Lv ${level}` : 'level ?'}`,
                tag: `${isl.name || '?'} ${city.cityIslandCoords ? city.cityIslandCoords.trim() : ''}`,
                topLines: barSpec || upFrame.length ? [...(tnt.tooltip.incomingHtml(cityId) ? [[tnt.tooltip.incomingHtml(cityId)]] : []), [frame(`Next level${Number.isFinite(level) ? ' ' + (level + 1) : ''}`, upFrame.join('') + (barSpec ? bar(barSpec) : ''))]] : [],
                extraBars, lowerBars, chipLines: lines, footer, age, minWidth: 300
            })
        };
    },

    // Show a tooltip for an element at once (for markup that is redrawn often): bind it, then fire the mouse entry the user just made
    showFor(el, html, ev) {
        if (!el || !html) return;
        const $el = $(el);
        if (el.__tntTipHtml === html) return;
        el.__tntTipHtml = html;
        tnt.tooltip.bindToElement($el, html, true);
        $el.trigger($.Event('mouseover', { clientX: ev && ev.clientX, clientY: ev && ev.clientY }));
    },

    // Close the open hover tooltip (for an element that is about to be redrawn)
    hide() { if (typeof BubbleTips !== 'undefined') BubbleTips.clear?.(); },

    // Bind a tooltip HTML to an element
    // wide: no line breaking inside the lines (resource and mine tooltips)
    bindToElement($el, html, wide = false) {
        if (!$el || $el.length === 0 || !html) return;

        $el.off('mouseover.tnt mouseout.tnt');

        const showTooltip = (element, ev) => {
            try {
                if (typeof html === 'function') { const h = html(); if (!h) return; return typeof h === 'object' ? showHtml(element, ev, h.html, h.wide) : showHtml(element, ev, h); }   // built when hovered (the movement tooltips: their bars must show the time of the hover)
                return showHtml(element, ev, html);
            } catch (err) {
                tnt.core.debug.warn('TNT: Tooltip bind failed: ' + err, 2);
            }
        };
        const showHtml = (element, ev, html, wideNow = wide) => {
            try {
                BubbleTips.clear?.();
                BubbleTips.init?.();
                $(BubbleTips.infoNode).css({ 'z-index': '100000001', 'display': 'block', 'pointer-events': 'none' });
                $(BubbleTips.bubbleNode).css('pointer-events', 'none');
                // undo an earlier widening, then (wide) let the box and every wrapper around our content size to the content
                $('.tnt_wide_fix').css({ 'max-width': '', 'width': '', 'min-width': '' }).removeClass('tnt_wide_fix');
                BubbleTips.bindBubbleTip(6, 13, html, null, element, false);
                // place the box at once from the entry point, so it never sits under the cursor before the first mouse move
                if (ev && BubbleTips.infotip && BubbleTips.infoNode) {
                    const $tip = $(BubbleTips.infotip);
                    const pos = placeTip({ x: ev.clientX, y: ev.clientY, w: $tip.outerWidth(), h: $tip.outerHeight(), vw: $(window).width(), vh: $(window).height(), prev: null });
                    $(BubbleTips.infoNode).css({ top: (pos.top + $(window).scrollTop()) + 'px', left: (pos.left + $(document).scrollLeft()) + 'px' });
                }
                if (wideNow) {
                    const widen = () => {
                        const $w = $(BubbleTips.infoNode).find('.tnt_tip_wide');
                        if (!$w.length) return;
                        $w.parentsUntil($(BubbleTips.infoNode).parent()).addClass('tnt_wide_fix').css({ 'max-width': 'none', 'width': 'auto', 'min-width': '0' });
                    };
                    widen();
                    setTimeout(widen, 0);
                }
            } catch (err) {
                tnt.core.debug.warn('TNT: Tooltip bind failed: ' + err, 2);
            }
        };

        const hideTooltip = () => {
            BubbleTips.clear?.();
            $(BubbleTips.bubbleNode).css('pointer-events', '');
            $(BubbleTips.infoNode).css('pointer-events', '');
        };

        $el.on('mouseover.tnt', function (event) {
            const related = event.relatedTarget;
            if (related && $(related).closest($el).length) return;
            showTooltip(this, event);
        });

        $el.on('mouseout.tnt', function (event) {
            const related = event.relatedTarget;
            if (related && $(related).closest($el).length) return;
            hideTooltip();
        });
    },

    // The "Next level" frame (cost, have, missing, wait) of one building of one town; { html } or null. Used by the building cell tooltip and the header tooltip.
    nextCostFrame(cityId, b) {
        const city = tnt.data.storage.city?.[cityId] || tnt.data.storage.foreign?.[cityId] || {};
        const icons = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
            const c = tnt.tableBuilder.nextCostInfo(cityId, b);
            if (!c) return null;
            const mute = '#6b5d3c', red = TIP_COLORS.red;
            let missingKnown = [], needsMove = false, maxWait = 0;
            const td = (v, st = '') => `<td style="text-align:right;white-space:nowrap;padding:0 0 0 12px;${st}">${v}</td>`;
            const th2 = (v) => `<td style="text-align:right;white-space:nowrap;padding:0 0 1px 12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:${mute};">${v}</td>`;
            const rows = c.items.map(i => {
                const have = Number.isFinite(city[i.resource]) ? city[i.resource] : null;
                const need = i.value;
                const miss = need !== null && have !== null ? Math.max(0, need - have) : 0;
                let waitCell = '', haveCell;
                // One bar for Have and Missing, scaled to the cost: green = have, brown = on its way, red = still missing
                const bar = (gp, bp, left, right, title, op = 0) => `<span title="${title}" style="position:relative;display:inline-block;width:130px;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#ea6b62;overflow:hidden;vertical-align:middle;"><span style="position:absolute;left:0;top:0;bottom:0;width:${gp}%;background:#7cc47c;"></span><span style="position:absolute;left:${gp}%;top:0;bottom:0;width:${bp}%;background:#b98a4e;"></span><span style="position:absolute;left:${gp + bp}%;top:0;bottom:0;width:${op}%;background:#f0a030;"></span><span style="position:absolute;left:4px;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${left}</span><span style="position:absolute;right:4px;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${right}</span></span>`;
                if (need === null || have === null) haveCell = `<span style="color:${mute};">${have === null ? '?' : fmt(have)}</span>`;
                else if (miss <= 0) haveCell = bar(100, 0, fmt(have), 'ok', 'Have enough');
                else {
                    const ps = productionPerSecond(city, i.resource);
                    const coming = cargoTotals(incomingTo(tnt.data.storage.movements, cityId, Date.now(), i.resource))[i.resource] || 0;
                    const gp = Math.round(have / need * 100), bp = Math.min(100 - gp, Math.round(Math.min(coming, miss) / need * 100));
                    // orange: what the town itself produces within the chosen number of hours, of the part that is still missing
                    const hrs = tnt.settings.get('tooltipProduceHours', 24);
                    const made = ps > 0 ? Math.min(ps * hrs * 3600, miss - Math.min(coming, miss)) : 0;
                    const op = Math.min(100 - gp - bp, Math.round(made / need * 100));
                    haveCell = bar(gp, bp, fmt(have), `-${fmt(miss)}`, `Green: have ${fmt(have)}. Brown: ${fmt(coming)} on its way. Orange: ${fmt(made)} produced in ${hrs}h. Red: the rest, still missing`, op);
                    // time until it is all there: the town's own production and the transports on their way together
                    // a transport still loading arrives (time seen) = end of loading, then the journey of its route; the journey is unknown until the route was learned once
                    const routes = routesWithEstimates(tnt.data.storage.fleetRoutes?.routes, tnt.data.storage.movements?.fleets, tnt.data.storage.city).routes;
                    let guess = false;
                    const onWay = incomingTo(tnt.data.storage.movements, cityId, Date.now(), i.resource).map(f => {
                        if (!f.loading) return f;
                        const jr = routes && routes[routeKey(f)];
                        if (!jr) { guess = true; return f; }
                        return { ...f, arriveAt: f.arriveAt + jr * 1000 };
                    });
                    const rdy = readyIn(miss, ps, onWay, i.resource);
                    if (rdy) { maxWait = Math.max(maxWait, rdy.sec); waitCell = (rdy.byTransport ? icon('ship', 'by transport') + ' ' : '') + (guess && rdy.byTransport ? '&ge; ' : '') + formatDuration(rdy.sec); }
                    else needsMove = true;
                    missingKnown.push(i.resource);
                }
                return `<tr><td style="padding:0;width:20px;">${tnt.dataCollector.getIcon(icons[i.resource])}</td>${td(need === null ? '?' : fmt(need), 'font-weight:bold;')}${td(haveCell)}${td(waitCell, `color:${mute};`)}</tr>`;
            }).join('');
            // legend in the column head: green = have, brown = on its way (transporter), orange = made by the town's workers, red = still missing
            const lb = (c, inner, t) => `<span title="${t}" style="display:inline-block;margin-left:5px;white-space:nowrap;"><span style="display:inline-block;width:9px;height:9px;background:${c};border:1px solid rgba(0,0,0,.4);vertical-align:middle;margin-right:2px;"></span>${inner}</span>`;
            const legend = lb('#7cc47c', '<span style="color:#2a7a2a;font-weight:bold;">&#10003;</span>', 'Have') + lb('#b98a4e', icon('ship', 'on its way'), 'On its way (transporters)') + lb('#f0a030', icon('citizen', 'produced'), 'Produced by the town within the hours set in Options') + lb('#ea6b62', '<b>?</b>', 'Still missing');
            const head = `<tr><td></td>${th2('Cost')}${th2(legend)}${th2('Wait')}</tr>`;
            const sum = !missingKnown.length ? `<span style="color:#2a7a2a;font-weight:bold;">Affordable now</span>`
                : needsMove ? `<span style="color:${red};font-weight:bold;">Needs goods from other towns</span>`
                : `<span style="color:#b06a00;font-weight:bold;">Affordable in ~${formatDuration(maxWait)}</span>`;
            const html = frame(`Next level ${c.level}${c.time ? ` · ${c.time}` : ''}`, `<table style="border-collapse:collapse;font-size:12px;width:100%;">${head}${rows}</table><div style="font-size:11px;margin-top:3px;">${sum}${c.approx ? `<span style="color:${mute};"> · ~ cost scaled from another city</span>` : ''}</div>`);
            return { html };
    },

    // Bind a template tooltip to an element, filling in calculated values for resources/buildings
    bindTemplateTooltip($el, section, key, context = 'header') {
        if (!$el || $el.length === 0) return;

        // Cells without a text template (city, population, citizens, army, navy, total row) and the group header icons
        if (section === 'cityinfo') {
            const html = tnt.tooltip.cityInfoTip($el);
            if (html) tnt.tooltip.bindToElement($el, html, true);
            return;
        }
        if (section === 'resource' && context === 'header' && ['population', 'citizens', 'militaryUnits', 'navy'].includes(key)) {
            const html = tnt.tooltip.groupTip(key);
            if (html) tnt.tooltip.bindToElement($el, html, true);
            return;
        }

        if (section === 'mine' && context === 'header') {
            const html = tnt.tooltip.minesHeaderTip(key);
            if (html) tnt.tooltip.bindToElement($el, html, true);
            return;
        }

        if (section === 'building' && context === 'header') {
            const html = tnt.tooltip.buildingHeaderTip(key);
            if (html) tnt.tooltip.bindToElement($el, html, true);
            return;
        }

        // Helpers
        const replaceAll = (template, replacements) => {
            let out = template;
            Object.entries(replacements).forEach(([k, v]) => {
                out = out.split(`{${k}}`).join(v || '');
            });
            return out;
        };

        // Lookup template
        const template =
            TNT_TOOLTIP_TEMPLATES?.[section]?.[context]?.[key] ||
            TNT_TOOLTIP_TEMPLATES?.[section]?.[context]?.default ||
            TNT_TOOLTIP_TEMPLATES?.[section]?.[key] ||
            TNT_TOOLTIP_TEMPLATES?.[key];

        if (!template) {
            tnt.core.debug.log(`[TNT] No tooltip template found for section="${section}", context="${context}", key="${key}"`, 2);
            return;
        }

        const fillTemplate = (tpl, replacements = {}) => {
            const titleText = tpl.title ? replaceAll(tpl.title, replacements) : '';
            const bodyText = tpl.body ? replaceAll(tpl.body, replacements) : '';
            return { title: titleText, body: bodyText };
        };

        if (section === 'resource' && context === 'header' && RESOURCE_KEYS.includes(key)) {
            const html = tnt.tooltip.productionTip(key);
            if (html) tnt.tooltip.bindToElement($el, html, true);
            return;
        }

        if (section === 'resource') {
            const $row = $el.closest('tr');
            const cityId = $el.data('city-id') || ($row.length ? $row.data('city-id') : null);
            if (!cityId) return;

            const storeCity = tnt.data.storage.city?.[cityId];
            const storeForeignCity = tnt.data.storage.foreign?.[cityId];
            const allCities = tnt.get.player.list.cities() || {};
            const cityName = cityLabel(storeCity || storeForeignCity || allCities?.[cityId] || {}, storeCity?.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`);

            const names = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal Glass', sulfur: 'Sulfur' };
            let html;
            if (context === 'cell' && RESOURCE_KEYS.includes(key) && storeCity) {
                html = tnt.tooltip.resourceTip(storeCity, key, key === 'wood' ? tnt.dataCollector.getIcon(0) + ' ' + cityLabel(storeCity || {}, storeCity?.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`, true) : cityName, names[key], cityId);
            } else if (RESOURCE_KEYS.includes(key)) {
                // header icon: this city's production and what the resource is for
                const p1 = tnt.utils.calculateProduction(cityId, 1)[key], p24 = tnt.utils.calculateProduction(cityId, 24)[key];
                html = tip({ title: `${names[key]} · ${cityName}`, chipLines: [[chip({ label: 'prod', value: `+${p1}`, unit: '/h' }), chip({ label: '24h', value: p24 })]], notes: [template.body] });
            } else {
                const value = storeCity?.[key] ?? storeForeignCity?.[key];
                html = tip({ title: `${template.title ? replaceAll(template.title, {}) : key}${context === 'cell' ? ` · ${cityName}` : ''}`, tag: context === 'cell' && value !== undefined ? fmt(value) : '', notes: context === 'cell' ? [] : [template.body] });
            }
            tnt.tooltip.bindToElement($el, html, true);
            return;
        }

        if (section === 'mine') {
            const cityId = $el.data('city-id') || $el.closest('tr').data('city-id');
            const info = tnt.tooltip.mineInfo(cityId, key);
            if (!info) return;
            tnt.tooltip.bindToElement($el, info.html, true);
            return;
        }

        if (section === 'building') {
            const cityId = $el.data('city-id') || $el.closest('tr').data('city-id');
            const def = TNT_BUILDING_DEFINITIONS.find(d => d.key === key) || { name: key };
            const maxedLvl = tnt.settings.getMaxedLvl(key);
            const defaultMaxedLvl = def.maxedLvl || 0;

            let totalLevel = 0;
            Object.values(tnt.data.storage.city || {}).forEach(city => {
                if (!city.buildings) return;
                if (key === 'palaceOrColony') {
                    const palace = city.buildings.palace || [];
                    const colony = city.buildings.palaceColony || [];
                    totalLevel += palace.reduce((sum, b) => sum + (b.level || 0), 0);
                    totalLevel += colony.reduce((sum, b) => sum + (b.level || 0), 0);
                } else {
                    const arr = city.buildings[key] || [];
                    totalLevel += arr.reduce((sum, b) => sum + (b.level || 0), 0);
                }
            });

            const allCities = tnt.get.player.list.cities() || {};
            const city = tnt.data.storage.city?.[cityId] || tnt.data.storage.foreign?.[cityId] || {};
            const cityName = cityLabel(city.name ? city : (allCities?.[cityId] || city), city.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`);

            let levelSum = 0;
            let levelText = '', levelNote = '', status = null, cellBlocks = [], thBars = [], thTop = [], thFoot = '';
            if (context === 'cell') {
                let levels = [];
                if (key === 'palaceOrColony') {
                    levels = (city.buildings?.palace || []).concat(city.buildings?.palaceColony || []);
                } else {
                    levels = city.buildings?.[key] || [];
                }
                levelSum = levels.reduce((sum, b) => sum + (b.level || 0), 0);
                // Next-level cost of one building: a note "Next lvl N - time", then one chip per resource with the game's icon.
                // A "~" marks a cost scaled from another city; a chip is red (with the missing amount) when the city has less than needed
                // (its stored stock: live for the current city, last seen for the others).
                const costBlock = (b) => tnt.tooltip.nextCostFrame(cityId, b);
                const lvlOf = (b) => (typeof b.level === 'number' ? b.level : 0);
                const blocks = [];
                if (levels.length === 1) {
                    levelText = ` · lvl ${lvlOf(levels[0])}`;
                    blocks.push(costBlock(levels[0]));
                } else if (levels.length > 1) {
                    // several: "lvl 6" and the single levels (2/2/2) in the header; one cost block per distinct next level
                    levelText = ` ×${levels.length} · lvl ${levelSum}`;
                    levelNote = `levels ${levels.map(lvlOf).join(' / ')}`;
                    const groups = new Map();
                    levels.forEach(b => { const n = (lvlOf(b) + 1 + (b.underConstruction ? 1 : 0)); if (!groups.has(n)) groups.set(n, []); groups.get(n).push(b); });
                    [...groups.entries()].sort((x, y) => x[0] - y[0]).forEach(([, list]) => blocks.push(list.map(costBlock).find(Boolean) || null));
                }
                cellBlocks = blocks.filter(Boolean);
                // No cost known for a building (its upgrade view was never opened and no other town has one of that type and level): say why the tooltip is short,
                // and mention a level waiting in the premium building queue (city.buildQueue); the queued level's own cost is not shown by the game.
                const bqItems = Array.isArray(city.buildQueue?.items) ? city.buildQueue.items : [];
                levels.filter(b => !b.underConstruction && !tnt.tooltip.nextCostFrame(cityId, b)).forEach(b => {
                    const q = bqItems.filter(x => String(x.position) === String(b.position) && (x.level == null || x.level > lvlOf(b))).map(x => x.level).filter(n => n != null).sort((x, y) => y - x)[0];
                    const inQueue = bqItems.some(x => String(x.position) === String(b.position) && (x.level == null || x.level > lvlOf(b)));
                    const msg = (inQueue ? `Waiting in the building queue${q ? ` (to level ${q})` : ''}. ` : '') + `Cost of level ${(q || lvlOf(b)) + 1} not seen yet: open this building once in the game.`;
                    cellBlocks.push({ html: frame(levels.length > 1 ? `Next level #${b.position}` : 'Next level', `<div style="font-size:11px;color:#6b5d3c;">${msg}</div>`) });
                });
                // Upgrading frame: one per building under construction (replaces the "upgrading to N" tag). The game gives only the end time,
                // so the start is the city's startUpgradeTime (city.constructionStart); when that is missing, the moment TNT first saw the construction (storage.upgradeSeen).
                const upFrames = levels.filter(b => b.underConstruction).map(b => {
                    const to = lvlOf(b) + 1, now = Date.now();
                    const end = Number.isFinite(b.completedAt) && b.completedAt > 0 ? (b.completedAt > 1e12 ? b.completedAt : b.completedAt * 1000) : (city.constructionEnd > 0 ? city.constructionEnd : 0);   // the city's own end time (one construction per city)
                    const sk = `${cityId}:${b.position}:${to}`, seen = (tnt.data.storage.upgradeSeen ||= {});
                    if (end && !seen[sk]) { seen[sk] = { first: now, end }; for (const k of Object.keys(seen)) if (seen[k].end < now - 864e5) delete seen[k]; }
                    const first = city.constructionStart > 0 && city.constructionStart < end ? city.constructionStart : (seen[sk]?.first || now), total = end > first ? end - first : 0, left = end > now ? (end - now) / 1000 : 0;
                    const label = `To level ${to}`;
                    const body = end
                        ? segBar({ segs: [{ n: Math.max(0, total - (end - now)) || 0.001, color: '#b98a4e', title: 'done' }, { n: Math.max(0, end - now), color: 'rgba(0,0,0,0)', title: 'left' }], label, right: left > 0 ? `${formatDuration(left)} left` : 'done' })
                          + `<div style="font-size:10.5px;color:#6b5d3c;">ready ${new Date(end).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</div>`
                        : segBar({ segs: [{ n: 1, color: '#b98a4e', title: 'under construction' }], label, right: 'time unknown' });
                    return { up: true, html: frame(levels.length > 1 ? `Upgrading #${b.position}` : 'Upgrading', body) };
                });
                // Queue frame: levels waiting in the premium building queue behind the running upgrade (city.buildQueue)
                const queueFrames = levels.map(b => {
                    const lv = lvlOf(b) + (b.underConstruction ? 1 : 0);
                    const waiting = bqItems.filter(x => String(x.position) === String(b.position) && Number.isFinite(x.level) && x.level > lvlOf(b)).map(x => x.level).filter((n, i, a) => a.indexOf(n) === i).sort((x, y) => x - y);
                    if (!waiting.length) return null;
                    const top = waiting[waiting.length - 1];
                    return { up: true, html: frame(levels.length > 1 ? `In queue #${b.position}` : 'In queue', `<div style="font-size:11.5px;">Level ${waiting.join(', ')} <span style="color:#6b5d3c;">(${waiting.length} waiting)</span></div><div style="font-size:10.5px;color:#6b5d3c;">${lvlOf(b)}${b.underConstruction ? ` \u2192 ${lv} (building)` : ''} \u2192 ${top} when the queue is done</div>`) };
                }).filter(Boolean);
                cellBlocks = [...upFrames, ...queueFrames, ...cellBlocks];
                // Town Hall cell: what the Town Hall view told us about this town (needs that view opened once).
                const th = key === 'townHall' ? (city.townHall || (Number.isFinite(city.tavern?.growth) ? {} : null)) : null;
                // the Town frame is the same one the town name tooltip shows
                if ((key === 'townHall' && th) || key === 'palaceOrColony') { const tb = tnt.tooltip.townFrameBody(cityId); if (tb) thTop.push([frame('Town', tb)]); }
                const upgr = levels.find(b => b.underConstruction);
                status = upgr ? null : levels.some(b => b.upgradable) ? { text: 'upgradable', kind: 'good' } : null;
            }

            const replacements = {
                cityName,
                buildingName: key === 'palaceOrColony' ? "Palace / Governor's Residence" : (def.name || key),
                levelSum: String(levelSum),
                levelText,
                totalLevel: String(totalLevel),
                maxedLvl: String(maxedLvl),
                defaultMaxedLvl: String(defaultMaxedLvl)
            };

            const display = fillTemplate(template, replacements);
            if (context === 'cell') {
                const html = tip({
                    title: `${replacements.buildingName}${levelText}`, tag: status ? status.text : '', tagKind: status ? status.kind : undefined,
                    notes: [levelNote],
                    // the specialty frame of the building (worship, facts, workshop, transports) goes LOWEST: the lower, the closer to the pointer and the more important
                    topLines: [...cellBlocks.filter(bl => bl.up).map(bl => [bl.html]), ...((cellBlocks.length || key === 'townHall' || key === 'palaceOrColony') && tnt.tooltip.incomingHtml(cityId) ? [[tnt.tooltip.incomingHtml(cityId)]] : []), ...cellBlocks.filter(bl => !bl.up).map(bl => [bl.html]), ...thTop, ...(['temple', 'blackMarket', 'branchOffice', 'embassy'].includes(key) ? [[tnt.tooltip.factsHtml(cityId, key)]] : []), ...(key === 'shrineOfOlympus' ? [[tnt.tooltip.shrineHtml(cityId)]] : []), ...(key === 'workshop' ? [[tnt.tooltip.workshopHtml()]] : []), ...(key === 'tavern' ? [[tnt.tooltip.tavernHtml(cityId)]] : []), ...(key === 'museum' ? [[tnt.tooltip.museumHtml(cityId)]] : []), ...(key === 'warehouse' ? [[tnt.tooltip.warehouseHtml(cityId)]] : []), ...(key === 'academy' ? [[tnt.tooltip.academyHtml(cityId)]] : []), ...(key === 'barracks' || key === 'shipyard' ? [[tnt.tooltip.productionHtml(cityId, key === 'shipyard' ? 'fleet' : 'army')]] : [])], extraBars: thBars, footer: thFoot, minWidth: thTop.length || cellBlocks.length ? 300 : 230,
                    chipLines: []
                });
                tnt.tooltip.bindToElement($el, html, true);
                return;
            }
            tnt.tooltip.bindToElement($el, tnt.tooltip.formatTemplateTooltip(display));
            return;
        }

        const display = tnt.tooltip.formatTemplateTooltip(template);
        tnt.tooltip.bindToElement($el, display);
    },

    // Attach tooltips to elements with class 'tnt_tooltip_target'
    attachTooltips() {
        if (!tnt.tooltip.init()) {
            tnt.core.debug.log('TNT: BubbleTips not available', 2);
            return;
        }

        if (BubbleTips.bubbleNode) {
            $(BubbleTips.bubbleNode).css('z-index', '100000001');
        }
        if (BubbleTips.infoNode) {
            $(BubbleTips.infoNode).css('z-index', '100000001');
        }

        const $containers = $('.tnt_tooltip_target');
        tnt.core.debug.log(`[TNT] Adding tooltips to ${$containers.length} elements`, 3);

        $containers.each(function () {
            const $container = $(this);
            const section = $container.data('tooltip-section') || ($container.data('resource') ? 'resource' : ($container.data('building-type') ? 'building' : null));
            const context = $container.data('tooltip-context') || 'header';
            const key = $container.data('resource') || $container.data('building-type') || $container.data('mine') || $container.data('cityinfo');
            if (!section || !key) return;

            // For building header cells, also bind tooltip to inner link/image nodes so hovering them triggers the same tooltip.
            // Resource and mine cells: icons inside the cell must not catch the mouse themselves, so the whole cell (icon and number) is one hover area.
            const isCell = section === 'resource' || section === 'mine' || section === 'cityinfo';
            if (isCell) $container.find('img, b, span').css('pointer-events', 'none');
            const $bindTargets = isCell ? $container : $container.add($container.find('a, img'));
            // Tooltips are built when hovered, not on every redraw of the tables (profiler, dev.135 big empire: 5880 tooltips per 10 redraws,
            // 6.8 s). bindTemplateTooltip runs at hover time with bindToElement swapped for a catcher, so its html and wide flag come back here.
            $bindTargets.each(function () {
                const $one = $(this);
                tnt.tooltip.bindToElement($one, () => {
                    let got = null;
                    const real = tnt.tooltip.bindToElement;
                    tnt.tooltip.bindToElement = (el, h, w = false) => { got = { html: h, wide: w }; };
                    try { tnt.tooltip.bindTemplateTooltip($one, section, key, context); } finally { tnt.tooltip.bindToElement = real; }
                    if (!got || !got.html) return null;
                    const html = typeof got.html === 'function' ? got.html() : got.html;
                    return html ? { html, wide: got.wide } : null;
                }, true);
            });
        });
    },

    // NOT USED: Create a simple tooltip on an element - Kept for now
    // Types: 10 = success (green), 11 = info (yellow), 12 = error (red), 13 = hover tooltip
    create(element, text, type = 13) {
        if (!this.init()) {
            tnt.core.debug.warn('TNT: BubbleTips not available, cannot create tooltip', 3);
            return false;
        }

        try {
            // Type 13 = hover tooltip that follows mouse
            // Parameters: location(6=custom element), type(13=tooltip), text, null, element, minSize
            BubbleTips.bindBubbleTip(6, type, text, null, element, false);
            return true;
        } catch (e) {
            tnt.core.debug.error('TNT: Error creating tooltip: ' + e.message, 1);
            return false;
        }
    }
};
