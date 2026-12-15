import { template } from '../../core/templates.js';
import { tnt } from '../../core/tnt.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';
import { TNT_TOOLTIP_TEMPLATES } from './templates.js';
import { RESOURCE_KEYS, TRADEGOOD_KEYS, formatDuration, groupProduction, resourceFacts } from '../../shared/resourceInfo.js';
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
        $(BubbleTips.bubbleNode).css('pointer-events', 'none');
        $(BubbleTips.infoNode).css('pointer-events', 'none');

        // Patch BubbleTips hover tooltip position to auto-flip above cursor when near viewport bottom
        if (!BubbleTips._tntTooltipAutoFlip) {
            const originalBindBubbleTip = BubbleTips.bindBubbleTip.bind(BubbleTips);
            BubbleTips.bindBubbleTip = function (location, type, html, n, target, minSize) {
                const result = originalBindBubbleTip(location, type, html, n, target, minSize);

                if (type === 13 && target) {
                    const $target = $(target);

                    // Remove the original BubbleTips mousemove for this target and use our own logic
                    $target.off('mousemove');
                    $target.off('mousemove.tnt_tooltip_auto_flip');

                    $target.on('mousemove.tnt_tooltip_auto_flip', function (event) {
                        if (!BubbleTips.infotip || !BubbleTips.infoNode) return;

                        const $tip = $(BubbleTips.infotip);
                        const tooltipWidth = $tip.outerWidth();
                        const tooltipHeight = $tip.outerHeight();
                        const scrollLeft = $(document).scrollLeft();
                        const scrollTop = $(window).scrollTop();
                        const winWidth = $(window).width();
                        const winHeight = $(window).height();

                        const pageX = event.pageX || event.clientX + scrollLeft;
                        const pageY = event.pageY || event.clientY + scrollTop;

                        const xOffset = Number(BubbleTips.offsetLeft || 0);
                        const yOffset = Number(BubbleTips.offsetTop || 0) + (window.isIE ? 10 : 0);
                        const aboveGap = 15; // keep a small gap when flipped above cursor

                        let left = pageX + xOffset;
                        let top = pageY + yOffset;

                        if (left + tooltipWidth - 20 > winWidth + scrollLeft) {
                            left = pageX - tooltipWidth + 20;
                        }
                        if (left < scrollLeft + 20) {
                            left = scrollLeft + 20;
                        }

                        if (top + tooltipHeight + 10 > winHeight + scrollTop) {
                            top = pageY - tooltipHeight - aboveGap;
                        }
                        if (top < scrollTop + 10) {
                            top = scrollTop + 10;
                        }

                        $(BubbleTips.infoNode).css({ top: top + 'px', left: left + 'px' });
                    });
                }

                return result;
            };

            BubbleTips._tntTooltipAutoFlip = true;
        }

        tnt.core.debug.log('[TNT] BubbleTips system is available and initialized');
        return true;
    },

    formatTemplateTooltip({ title, body }, wide = false) {
        const titleHtml = title ? `<div style="font-weight:bold !important;color:#000 !important;font-size:12px;line-height:1.2;">${title}</div><div style="height:0.5px;min-height:0.5px;background:#000;margin:2px 0;line-height:0;overflow:hidden;"></div>` : '';
        const bodyHtml = body ? `<div style="font-size:12px;line-height:1.4;">${body}</div>` : '';
        return `<div${wide ? ' class="tnt_tip_wide" style="white-space:nowrap;min-width:230px;padding-right:8px;"' : ''}>${titleHtml}${bodyHtml}</div>`;
    },

    // numbers and units in the TNT tooltips: bold black
    bold(text) { return `<b style="color:#000 !important;">${text}</b>`; },

    // Lines of a resource number tooltip (one own city, one resource): stock, production, capacity, time to full.
    // The stock is what was seen last; "Estimated now" adds the production since then.
    resourceLines(city, key) {
        const f = resourceFacts(city, key);
        const num = (v) => Number(v).toLocaleString('en-US');
        const B = (t) => tnt.tooltip.bold(t);
        // table, like the mine tooltip: label | value, production as two columns (/h and /24h), padding on the right of each column
        const td = (t, right, span) => `<td${span ? ` colspan="${span}"` : ''} style="padding:0 14px 0 0;${right ? 'text-align:right;' : ''}">${t}</td>`;
        const row = (label, value) => `<tr>${td(label)}${td(B(value), true, 2)}</tr>`;
        let out = '<table style="border-collapse:collapse;">';
        if (f.perHour === null) {
            out += `<tr>${td('Production not seen yet', false, 3)}</tr>`;
        } else if (!f.produced) {
            out += `<tr>${td('Not produced in this city', false, 3)}</tr>`;
        } else {
            out += `<tr>${td('Production')}${td(B(num(f.perHour) + '/h'), true)}${td(B(num(f.per24h) + '/24h'), true)}</tr>`;
        }
        if (f.wineSpending) out += row('Wine used', num(f.wineSpending) + '/h');
        if (f.capacity !== null) out += row('Storage capacity', num(f.capacity));
        if (f.secondsToFull !== null) out += row('Full in', f.secondsToFull <= 0 ? 'full' : `~${formatDuration(f.secondsToFull)}`);
        // the stock itself is under the cursor; only an estimate that differs from it is worth a line
        if (f.estimate !== null && f.seenAgo > 120) out += row('Estimated now', `~${num(Math.round(f.estimate))}`);
        out += '</table>';
        if (f.seenAgo !== null) out += `<span style="font-size:10px;color:#666;">Last seen ${formatDuration(f.seenAgo)} ago</span>`;
        return out;
    },

    // Title and lines of a mine tooltip: the island's mine of this city (levels and upgrade end are island data seen in island view).
    mineInfo(cityId, which) {
        const city = tnt.data.storage.city?.[cityId];
        const isl = tnt.dataCollector.islandOfCity(cityId);
        if (!city || !isl) return null;
        const wood = which === 'wood';
        const resKey = wood ? 'wood' : TRADEGOOD_KEYS[isl.tradegoodType];
        const names = { wood: 'Saw mill (wood)', wine: 'Vineyard (wine)', marble: 'Quarry (marble)', crystal: 'Crystal mine', sulfur: 'Sulfur pit' };
        const level = wood ? isl.woodLevel : isl.tradegoodLevel;
        const end = wood ? isl.woodUpgradeEnd : isl.tradegoodUpgradeEnd;
        const num = (v) => Number(v).toLocaleString('en-US');
        const B = (t) => tnt.tooltip.bold(t);
        let out = '';
        out += `Island: ${B(isl.name || '?')} ${city.cityIslandCoords ? city.cityIslandCoords.trim() : ''}<br>`;
        out += `Level: ${B(level === null || level === undefined ? '-' : level)}<br>`;
        // end of an upgrade in progress (island data); the game sends seconds since 1970, 0 or -1 when nothing is being upgraded
        const endMs = Number.isFinite(end) && end > 0 ? (end > 1e12 ? end : end * 1000) : 0;
        if (endMs > Date.now() && Number.isFinite(level)) out += `Being upgraded to level ${B(level + 1)}, ready in ${B(formatDuration((endMs - Date.now()) / 1000))}<br>`;
        // Next level: building material needed and already donated (island pool), from the mine screen; only while it is still this level
        const mine = isl.mines?.[wood ? 'wood' : 'tradegood'];
        if (mine && mine.level === level && mine.required !== null && mine.required !== undefined) {
            const have = Number.isFinite(mine.available) ? mine.available : 0;
            out += `Next level needs: ${B(num(mine.required))} building material<br>`;
            out += `Donated so far: ${B(num(have))} (${B(Math.min(100, Math.round(have / mine.required * 100)) + '%')})<br>`;
            out += `Still needed: ${B(num(Math.max(0, mine.required - have)))}<br>`;
        }
        if (mine && mine.level === level) {
            const own = (mine.players || []).filter(p => p.own && Number.isFinite(p.workers));
            if (own.length) out += `Workers: ${own.map(p => `${p.town} ${B(num(p.workers))}`).join(', ')}<br>`;
            const bonus = (mine.bonuses || []).filter(b => b.pct);
            if (Number.isFinite(mine.ratio)) out += `Production bonus: ${B((mine.ratio >= 1 ? '+' : '') + Math.round((mine.ratio - 1) * 100) + '%')}${bonus.length ? ' (' + bonus.map(b => `${b.label} ${B((b.pct > 0 ? '+' : '') + Math.round(b.pct * 100) / 100 + '%')}`).join(', ') + ')' : ''}<br>`;
            if (Number.isFinite(mine.seenAt)) out += `<span style="font-size:10px;color:#666;">Mine screen seen ${formatDuration((Date.now() - mine.seenAt) / 1000)} ago</span><br>`;
        }
        // what the player's own cities on this island make from this mine
        if (resKey) {
            const key = `${(/(\d+)\s*:\s*(\d+)/.exec(city.cityIslandCoords || '') || []).slice(1).join(':')}`;
            const lines = Object.values(tnt.data.storage.city || {}).filter(c => c && c.isOwn !== false && (/(\d+)\s*:\s*(\d+)/.exec(c.cityIslandCoords || '') || []).slice(1).join(':') === key)
                .map(c => ({ c, f: resourceFacts(c, resKey) })).filter(x => x.f.perHour !== null && (wood || x.f.produced));
            if (lines.length) {
                // table: town | per hour | per 24 h, a little padding on the right of every column
                const td = (t, right) => `<td style="padding:0 14px 0 0;${right ? 'text-align:right;' : ''}">${t}</td>`;
                out += 'Own production here:<br><table style="border-collapse:collapse;margin:2px 0 0 10px;">';
                const grouped = groupProduction(lines.map(({ c, f }) => ({ name: c.name, perHour: f.perHour, per24h: f.per24h })));
                const row = (label, h, d, style = '') => `<tr${style}>${td(label)}${td(B(num(h) + '/h'), true)}${td(B(num(d) + '/24h'), true)}</tr>`;
                grouped.rows.forEach(r => { out += row(r.label, r.perHour, r.per24h); });
                if (grouped.total) out += row('Total', grouped.total.perHour, grouped.total.per24h, ' style="border-top:1px solid #999;"');
                out += '</table>';
            }
        }
        return { title: `${names[resKey] || (wood ? 'Saw mill (wood)' : 'Luxury mine')}`, lines: out };
    },

    // Bind a tooltip HTML to an element
    // wide: no line breaking inside the lines (resource and mine tooltips)
    bindToElement($el, html, wide = false) {
        if (!$el || $el.length === 0 || !html) return;

        $el.off('mouseover.tnt mouseout.tnt');

        const showTooltip = (element) => {
            try {
                BubbleTips.clear?.();
                BubbleTips.init?.();
                $(BubbleTips.infoNode).css({ 'z-index': '100000001', 'display': 'block' });
                // undo an earlier widening, then (wide) let the box and every wrapper around our content size to the content
                $('.tnt_wide_fix').css({ 'max-width': '', 'width': '', 'min-width': '' }).removeClass('tnt_wide_fix');
                BubbleTips.bindBubbleTip(6, 13, html, null, element, false);
                if (wide) {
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

        const hideTooltip = () => BubbleTips.clear?.();

        $el.on('mouseover.tnt', function (event) {
            const related = event.relatedTarget;
            if (related && $(related).closest($el).length) return;
            showTooltip(this);
        });

        $el.on('mouseout.tnt', function (event) {
            const related = event.relatedTarget;
            if (related && $(related).closest($el).length) return;
            hideTooltip();
        });
    },

    // Bind a template tooltip to an element, filling in calculated values for resources/buildings
    bindTemplateTooltip($el, section, key, context = 'header') {
        if (!$el || $el.length === 0) return;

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

        if (section === 'resource') {
            const $row = $el.closest('tr');
            const cityId = $el.data('city-id') || ($row.length ? $row.data('city-id') : null);
            if (!cityId) return;

            const storeCity = tnt.data.storage.city?.[cityId];
            const storeForeignCity = tnt.data.storage.foreign?.[cityId];
            const allCities = tnt.get.player.list.cities() || {};
            const cityName = storeCity?.name || storeCity?.cityName || storeForeignCity?.name || allCities?.[cityId]?.name || allCities?.[cityId]?.cityName || `City ${cityId}`;

            const names = { wood: 'Wood', wine: 'Wine', marble: 'Marble', crystal: 'Crystal Glass', sulfur: 'Sulfur' };
            let display;
            if (context === 'cell' && RESOURCE_KEYS.includes(key) && storeCity) {
                display = fillTemplate(template, { cityName, resourceName: names[key], lines: tnt.tooltip.resourceLines(storeCity, key) });
            } else {
                const prod1h = tnt.utils.calculateProduction(cityId, 1);
                const prod24h = tnt.utils.calculateProduction(cityId, 24);
                display = fillTemplate(template, {
                    '1hwood': prod1h.wood, '24hwood': prod24h.wood, '1hwine': prod1h.wine, '24hwine': prod24h.wine,
                    '1hmarble': prod1h.marble, '24hmarble': prod24h.marble, '1hcrystal': prod1h.crystal, '24hcrystal': prod24h.crystal,
                    '1hsulfur': prod1h.sulfur, '24hsulfur': prod24h.sulfur,
                    'cityName': cityName,
                    'value': String(storeCity?.[key] ?? storeForeignCity?.[key] ?? '')
                });
            }
            tnt.tooltip.bindToElement($el, tnt.tooltip.formatTemplateTooltip(display, true), true);
            return;
        }

        if (section === 'mine') {
            const cityId = $el.data('city-id') || $el.closest('tr').data('city-id');
            const info = tnt.tooltip.mineInfo(cityId, key);
            if (!info) return;
            const display = fillTemplate(template, { mineName: info.title, lines: info.lines });
            tnt.tooltip.bindToElement($el, tnt.tooltip.formatTemplateTooltip(display, true), true);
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
            const cityName = city.name || city.cityName || allCities?.[cityId]?.name || allCities?.[cityId]?.cityName || `City ${cityId}`;

            let levelSum = 0;
            let statusText = '-';
            let buildingLines = '';
            let levelText = '';
            if (context === 'cell') {
                let levels = [];
                if (key === 'palaceOrColony') {
                    levels = (city.buildings?.palace || []).concat(city.buildings?.palaceColony || []);
                } else {
                    levels = city.buildings?.[key] || [];
                }
                levelSum = levels.reduce((sum, b) => sum + (b.level || 0), 0);
                // Next-level cost of one building: "Next lvl N" on its own line, then the resources with the game's icons and the time.
                // A "~" marks a cost scaled from another city.
                const costHtml = (b) => {
                    const c = tnt.tableBuilder.nextCostInfo(cityId, b);
                    if (!c) return '';
                    const icons = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
                    // red when the city has less than needed (its stored stock: live for the current city, last seen for the others)
                    const parts = c.items.map(i => {
                        const text = `${tnt.dataCollector.getIcon(icons[i.resource])}\u00a0${i.value === null ? '?' : Number(i.value).toLocaleString('en-US')}`;
                        const short = i.value !== null && Number.isFinite(city[i.resource]) && city[i.resource] < i.value;
                        // one nowrap span per resource: icon and number never split across lines
                        return short ? `<span class="red" style="white-space:nowrap"><b>${text}</b></span>` : `<span style="white-space:nowrap">${text}</span>`;
                    });
                    return `<br>Next lvl ${c.level}${c.time ? ` - ${c.time}` : ''}<br>${c.approx ? '~ ' : ''}${parts.join(' ')}`;
                };
                const lvlOf = (b) => (typeof b.level === 'number' ? b.level : 0);
                const upgrading = (b) => (b.underConstruction ? ` (Upgrading to ${lvlOf(b) + 1})` : '');
                if (levels.length === 1) {
                    // one building: "lvl 5" in the bold header, the body only has the cost
                    levelText = ` - lvl ${lvlOf(levels[0])}${upgrading(levels[0])}`;
                    buildingLines = costHtml(levels[0]);
                } else if (levels.length > 1) {
                    // several: "lvl 6 (2/2/2)" in the header; one cost block per distinct next level (buildings of one level share it)
                    levelText = ` - lvl ${levelSum} (${levels.map(lvlOf).join('/')})`;
                    const groups = new Map();
                    levels.forEach(b => { const n = (lvlOf(b) + 1 + (b.underConstruction ? 1 : 0)); if (!groups.has(n)) groups.set(n, []); groups.get(n).push(b); });
                    buildingLines = [...groups.entries()].sort((x, y) => x[0] - y[0]).map(([, list]) => list.map(costHtml).find(h => h) || '').join('');
                }
                statusText = levels.some(b => b.underConstruction) ? '<span class="red">Under construction</span>' : levels.some(b => b.upgradable) ? '<span class="green">Upgradable</span>' : '-';
            }

            const replacements = {
                cityName,
                buildingName: key === 'palaceOrColony' ? "Palace / Governor's Residence" : (def.name || key),
                levelSum: String(levelSum),
                statusText,
                buildingLines,
                levelText,
                totalLevel: String(totalLevel),
                maxedLvl: String(maxedLvl),
                defaultMaxedLvl: String(defaultMaxedLvl)
            };

            const display = fillTemplate(template, replacements);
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
            const key = $container.data('resource') || $container.data('building-type') || $container.data('mine');
            if (!section || !key) return;

            // For building header cells, also bind tooltip to inner link/image nodes so hovering them triggers the same tooltip.
            // Resource and mine cells: icons inside the cell must not catch the mouse themselves, so the whole cell (icon and number) is one hover area.
            const isCell = section === 'resource' || section === 'mine';
            if (isCell) $container.find('img').css('pointer-events', 'none');
            const $bindTargets = isCell ? $container : $container.add($container.find('a, img'));
            tnt.tooltip.bindTemplateTooltip($bindTargets, section, key, context);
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
