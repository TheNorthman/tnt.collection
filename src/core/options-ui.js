import { tnt } from './tnt.js';
import { hidePremiumBanners } from '../shared/premiumBanner.js';
import { applyGroupOrder } from '../modules/resourceOverview/groupOrder.js';
// options-ui.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// UI module - handle all DOM manipulation and event binding
// Create and show the options dialog
tnt.ui.showOptionsDialog = function () {
        if ($('#tntOptionsLink').length === 0) {
            $('li.serverTime').before(`
                <li>
                    <a id="tntOptionsLink" href="javascript:void(0);">TNT Options v${tnt.version}</a>
                </li>
            `);
            $('#tntOptionsLink').on('click', () => tnt.ui.openOptions(0));
        }
    };

// Open the options as one of the game's own windows (same look as IkaTweaks' menu)
tnt.ui.openOptions = function (tabIndex = 0) {
        const html = this.buildOptionsHtml(tabIndex);
        if (tnt.ikariam.do.window.show('TNTCollection', html)) {
            // the game did not build the navigation side box: the same buttons go on top of the content instead
            if (!document.getElementById('tntOptNav')) { const m = /<div class="dynamic" id="tntOptNav">[\s\S]*?<div class="content">([\s\S]*?)<\/div><div class="footer">/.exec(html); const v = document.getElementById('tntOptionsView'); if (m && v) { const bar = document.createElement('div'); bar.id = 'tntOptNav'; bar.className = 'tntOptNavBar'; bar.innerHTML = m[1]; v.insertBefore(bar, v.querySelector('.tntPane').parentElement); } }
            tnt.events.attachOptionsEventHandlers();
            $('#tntOptionsView table.table01 tr').not(':even').addClass('alt');
            // The game puts its premium banner into every window; hide it here too
            const hideBanner = () => { hidePremiumBanners(document); tnt.ikariam.do.window.refit(); };
            // The corner badge hangs out of the content box: let the game's wrappers show it (they clip by default)
            const unclip = () => {
                let el = document.getElementById('tntOptionsView');
                for (let i = 0; el && i < 30 && el !== document.body; i++, el = el.parentElement) {
                    if (i > 0 || el.id === 'mainview') { el.style.overflow = 'visible'; el.style.clipPath = 'none'; el.style.clip = 'auto'; }
                }
            };
            // The game paints its blank corner square above anything inside the content, so the badge is moved up to the window box itself
            const placeCorner = () => {
                const badge = document.querySelector('#tntOptionsView .tntCornerIcon');
                const box = document.getElementById('TNTCollection');
                if (badge && box) box.appendChild(badge);
                if (__TNT_DEBUG__ && tnt.debug && badge) {
                    const d = (el) => { const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().replace(/\\s+/g, '.') : ''} ${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)} pos=${cs.position} z=${cs.zIndex}`; };
                    const pseudo = (el, w) => { const cs = getComputedStyle(el, w); return cs.content !== 'none' ? `${w} ${cs.width}x${cs.height} pos=${cs.position} z=${cs.zIndex} bg=${cs.backgroundImage.slice(0, 80)}` : null; };
                    setTimeout(() => {
                        const r = badge.getBoundingClientRect();
                        badge.style.pointerEvents = 'auto';
                        const at = (x, y) => document.elementsFromPoint(x, y).slice(0, 10).map(d);
                        const rep = { badge: d(badge), atBadgeCenter: at(r.left + 30, r.top + 30), atBadgeTopLeft: at(r.left + 6, r.top + 6), atLeftOfBadge: at(r.left - 10, r.top + 30), boxPseudo: [pseudo(box, '::before'), pseudo(box, '::after')], cPseudo: [pseudo(box.parentElement, '::before'), pseudo(box.parentElement, '::after')] };
                        badge.style.pointerEvents = 'none';
                        tnt.debug.report('options corner', rep);
                    }, 600);
                }
            };
            unclip();
            setTimeout(unclip, 300);
            placeCorner();
            hideBanner();
            setTimeout(hideBanner, 300);
            setTimeout(hideBanner, 1000);
        }
    };

tnt.ui.buildOptionsHtml = function (activeTab = 0) {
        const settings = tnt.settings.getFeatureSettings();
        const resourceSettings = tnt.settings.getResourceDisplaySettings();
        const layoutPrefs = tnt.settings.getLayoutPrefs();

        // Prepare extracted layout data display
        let layoutDataHtml = '';
        if (layoutPrefs.layout) {
            // Helper to flatten and format an object as key1:val1, key2:val2
            function fmt(obj) {
                if (!obj || typeof obj !== 'object') return '';
                return Object.entries(obj).map(([k, v]) => `${k} <b>${v}</b>`).join(' &middot; ');
            }
            const line = (name, obj) => `<tr><td class="tntLayoutName">${name}</td><td>${fmt(obj) || '-'}</td></tr>`;
            layoutDataHtml = `<table id="tntLayoutCurrentData"><tbody>
                ${line('City map', layoutPrefs.layout.citymap)}${line('Main box', layoutPrefs.layout.mainbox)}${line('Sidebar', layoutPrefs.layout.sidebar)}
            </tbody></table>`;
        }

        const dbg = tnt.settings.get('debug') || {};
        const cb = (id, checked) => `<input id="${id}" type="checkbox" class="notifications checkbox"${checked ? ' checked="checked"' : ''} />`;
        const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
        // Small "?" with the help text shown on hover (CSS tooltip, see core.global.css)
        const help = (info) => info ? ` <span class="tntHelp" data-tip="${esc(info)}">?</span>` : '';
        const row = (id, checked, name, info) =>
            `<tr><td style="width:40px;">${cb(id, checked)}</td><td class="tntOpt">${name}${help(info)}</td></tr>`;
        // Collapsible section: click the header bar to fold it
        // The fold state is remembered per section title (setting optionsSections: { title: true|false }), stored at once on click
        const foldState = tnt.settings.get('optionsSections', {}) || {};
        const section = (title, rowsHtml, defaultOpen = true) => { const open = typeof foldState[title] === 'boolean' ? foldState[title] : defaultOpen; return `
            <div class="tntBox">
                <h3${open ? '' : ' class="tntCollapsed"'} data-tnt-fold="${esc(title)}">${title}</h3>
                <div class="content"${open ? '' : ' style="display:none;"'}><table class="table01"><tbody>${rowsHtml}</tbody></table></div>
            </div>`; };
        // Two columns side by side (each argument is the HTML of one or more sections)
        const cols = (left, right) => `<div class="tntMulti">${left}${right}</div>`;
        const rows = (list) => list.map(r => row(r[0], r[1], r[2], r[3])).join('');

        const hasDebug = __TNT_DEBUG__;
        const aboutSection = (() => {
            return section(hasDebug ? 'About &amp; dev tools' : 'About', `
                    <tr><td colspan="2" class="tntOpt">TNT Collection ${tnt.version}</td></tr>
                    <tr><td colspan="2" class="tntOpt" id="tntUpdateLine">
                        <a id="tntColUpgradeLink" href="" style="display:none;color:blue;">Version <span id="tntColVersion"></span> is available. Click here to update now!</a>
                    </td></tr>
                    ${hasDebug ? row('tntDebugEnable', dbg.enable ?? true, 'Dev report bar', 'Show the bar that copies a diagnostic report for Claude (dev builds only)') : ''}`, false);
        })();
        const secNav = section('Navigation', rows([
            ['tntAllRemoveFooterNavigation', settings.removeFooterNavigation, 'Remove footer navigation', 'Hide the navigation bar at the bottom'],
            ['tntAllChangeNavigationCoord', settings.changeNavigationCoord, 'Number coord input', 'Make the footer coordinate fields number inputs']
        ]));
        const secFleet = section('Trade Fleet', rows([
            ['tntMerchantNavyExpandAll', tnt.settings.get('merchantNavyExpandAll', true), 'Expand all rows', 'Open the Trade Fleet view with every transport row expanded'],
            ['tntFleetAutoRefresh', tnt.settings.get('fleetAutoRefresh', true) !== false, 'Read transports in the background', 'Read the Trade Fleet every few minutes (the same request the game makes when you open it) so the town and resource tooltips show goods on their way']
        ]));
        const secShip = section('Shipping (drag a resource number onto the same resource of another town)', rows([
            ['tntShippingDryRun', tnt.settings.get('shippingDryRun', true) !== false, 'Dry run', 'Show everything but do not really send ships. Switch off to send for real.'],
            ['tntShippingShiftDrop', tnt.settings.get('shippingShiftDrop', true) !== false, 'Shift-drop repeats the last amount', 'Hold Shift while dropping to send the last amount of that route without the dialog']
        ]));

        const tabGeneral = cols(
            section('Interface', rows([
                ['tntAllRemovePremiumOffers', settings.removePremiumOffers, 'Remove premium offers', 'Hide the premium advertising banners'],
                ['tntNotificationAdvisors', settings.notificationAdvisors, 'Advisor notifications', 'Show notifications from your advisors'],
                ['tntNotificationSound', settings.notificationSound, 'Notification sound', 'Play a sound with advisor notifications'],
                ['tntAllMuteCinema', settings.muteCinema, 'Mute Cinema videos', 'Start YouTube videos in the Cinema muted. Click the speaker in the player to hear them']
            ])) +
            secNav + secFleet +
            section('Modules', tnt.core.modules.list().map(m =>
                row('tntModule_' + m.id, m.enabled, m.name, m.description || '')).join(''), false),
            section('Layout', `
                ${row('tntLayoutMaintain', layoutPrefs.maintainLayout, 'Keep my layout', 'Auto-save and restore the page layout')}
                <tr><td colspan="2"><div id="tntLayoutControls">
                    <div class="tntLayoutButtons">
                        <input id="tntLayoutCapture" type="button" class="button" value="Capture current layout" />
                        <input id="tntLayoutReset" type="button" class="button" value="Reset saved layout" />
                    </div>
                    ${layoutDataHtml ? `<div class="tntLayoutSaved"><div class="tntLayoutTitle">Saved layout</div>${layoutDataHtml}</div>` : ''}
                </div></td></tr>`) + aboutSection);

        // The Overview panel list: master switch, then the column groups in the order the table shows them, each with its columns in
        // the table's order. Rows can be dragged (a column inside its group, a whole group by its header); Save stores the order.
        const overviewRows = () => {
            const items = {
                cityInfo: [
                    ['townHallHeader', 'tntCityShowTownHall', resourceSettings.showTownHall, 'Town Hall', 'Town Hall level of each town'],
                    ['palaceOrColony', 'tntCityShowPalace', resourceSettings.showPalace, 'Palace / Governor', "Palace or Governor's Residence level of each town"],
                    ['population', 'tntCityShowResourcesPorpulation', resourceSettings.showPopulation, 'Population', ''],
                    ['citizens', 'tntCityShowResourcesCitizens', resourceSettings.showCitizens, 'Citizens', ''],
                    ['gold', 'tntCityShowResourcesGold', resourceSettings.showGold, 'Gold per hour', 'Net gold of each town'],
                    ['happiness', 'tntCityShowHappiness', resourceSettings.showHappiness, 'Happiness', 'Satisfaction of each town (from its Town Hall view)'],
                    ['specialty', 'tntCityShowSpecialty', resourceSettings.showSpecialty, 'Specialty', 'The building in the chosen position of each town (click opens it). Default is position 10']
                ],
                resources: [
                    ['wood', 'tntCityShowResourcesWoods', resourceSettings.showWood, 'Wood', ''],
                    ['wine', 'tntCityShowResourcesWine', resourceSettings.showWine, 'Wine', ''],
                    ['marble', 'tntCityShowResourcesMarble', resourceSettings.showMarble, 'Marble', ''],
                    ['crystal', 'tntCityShowResourcesCrystal', resourceSettings.showCrystal, 'Crystal', ''],
                    ['sulfur', 'tntCityShowResourcesSulfur', resourceSettings.showSulfur, 'Sulfur', '']
                ],
                military: [
                    ['militaryUnits', 'tntCityShowMilitaryUnits', resourceSettings.showMilitaryUnits, 'Military units', 'Show military units'],
                    ['navy', 'tntCityShowNavy', resourceSettings.showNavy, 'Navy', 'Show navy']
                ],
                mines: [
                    ['mines', 'tntCityShowMines', resourceSettings.showMines, 'Mines', 'Show the wood and luxury mine levels']
                ]
            };
            const labels = { cityInfo: 'City info', resources: 'Resources', military: 'Military', mines: 'Mines' };
            const savedCols = (tnt.settings.get('columnOrder') || {}).tnt_resources_table || {};
            const groups = applyGroupOrder(['cityInfo', 'resources', 'military', 'mines'], tnt.settings.get('resourceGroupOrder'));
            let html = row('tntCityShowResources', resourceSettings.showResources, 'Show TNT overview', 'Show the TNT overview panel (the tables at the bottom of the screen). Off hides all of it');
            groups.forEach(g => {
                html += `<tr class="tntOvHead" draggable="true" data-group="${g}"><td colspan="2" class="tntOpt">&#8942;&#8942; ${labels[g]}</td></tr>`;
                const byKey = Object.fromEntries(items[g].map(i => [i[0], i]));
                applyGroupOrder(items[g].map(i => i[0]), savedCols[g]).forEach(k => {
                    const i = byKey[k];
                    let r = row(i[1], i[2], i[3], i[4]).replace('<tr>', `<tr class="tntOvItem" draggable="true" data-group="${g}" data-col-key="${k}">`);
                    if (k === 'specialty') {
                        const cur = resourceSettings.specialtyPosition;
                        const opts = Array.from({ length: 17 }, (_, n) => `<option value="${n}"${n === cur ? ' selected="selected"' : ''}>${n}</option>`).join('');
                        r = r.replace('</td></tr>', ` <select id="tntSpecialtyPosition" class="tntSelect" title="Building position (slot) shown in the column">${opts}</select></td></tr>`);
                    }
                    html += r;
                });
            });
            return html;
        };

        const tabCity = cols(
            section('Overview panel (drag the rows to reorder the columns)', overviewRows()),
            section('Tables (all off = a quick list of your towns)', rows([
                ['tntCityShowResourcesTable', resourceSettings.showResourcesTable, 'Resources table', 'The resource and city overview'],
                ['tntCityShowBuildingsTable', resourceSettings.showBuildingsTable, 'Buildings table', 'Building levels per town'],
                ['tntCityShowArmy', resourceSettings.showArmy, 'Army table', 'Army per unit type'],
                ['tntCityShowFleet', resourceSettings.showFleet, 'Navy table', 'Navy per ship type']
            ])) +
            section('City view', rows([
                ['tntCityRemoveFlyingShop', settings.removeFlyingShop, 'Remove flying shop', 'Hide the flying shop in the city view'],
                ['tntCityRemoveBirds', settings.removeBirds, 'Remove bird animation', 'Hide the flock of birds that flies across the city view'],
                ['tntCityRemoveFlagAnimations', settings.removeFlagAnimations, 'Remove flag and building animations', 'Stop the waving flags and other small animations on the buildings'],
                ['tntCityRemoveWaterAnimations', settings.removeWaterAnimations, 'Remove water animation', 'Hide the animated sea, river and well'],
                ['tntCityRemoveWalkers', settings.removeWalkers, 'Remove walking citizens', 'Hide the citizens walking around and on the beach. Their speech tooltips go with them'],
                ['tntCityRemoveSeaCreatures', settings.removeSeaCreatures, 'Remove dolphins and sea monster', 'Hide the dolphins and the sea monster in the city view']
            ])) +
            section('Tooltips', rows([
                ['tntTooltipShowProduction', tnt.settings.get('tooltipShowProduction', true) !== false, 'Show Production', 'List the producing towns in the tooltip of a resource the town does not produce itself'],
                ['tntTooltipShowIncome', tnt.settings.get('tooltipShowIncome', true) !== false, 'Show Income', 'List citizens, priests and scientists income in the Gold tooltip of a town'],
                ['tntTooltipShowTransports', tnt.settings.get('tooltipShowTransports', true) !== false, 'Show Transports', 'List the goods on their way in the town and resource tooltips (the brown part of the warehouse bar stays)']
            ])) + secShip);

        const tabIsland = cols(section('Island view', rows([
            ['tntIslandShowCityLvl', settings.showCityLvl, 'Town levels on islands', 'Show the town hall level of each town on the island']
        ])), '');

        const tabWorld = cols(section('World map', rows([
            ['tntWorldDimUninhabited', tnt.settings.get('worldDimUninhabited', true) !== false, 'Dim uninhabited islands', 'Show islands without any towns at half brightness on the world map']
        ])), '');

        // Intelligence Center: switches, a few numbers, what the dashboard shows and the graph defaults (read by the playerTracker module)
        const icCh = tnt.playerTracker?.optionChoices?.() || { metrics: [], ranges: [], secs: [] };
        const selRow = (id, label, info, choices, cur) => `<tr><td style="width:40px;"></td><td class="tntOpt">${label}${help(info)} <select id="${id}" class="tntSelect">${choices.map(([v, t]) => `<option value="${v}"${String(v) === String(cur) ? ' selected="selected"' : ''}>${t}</option>`).join('')}</select></td></tr>`;
        const pick = (key, d, list) => { const v = tnt.settings.get(key, d); return list.some(c => String(c[0]) === String(v)) ? v : d; };
        const HS_GAPS = [[1, '1 minute'], [3, '3 minutes'], [5, '5 minutes'], [10, '10 minutes'], [30, '30 minutes']];
        const HS_REREADS = [[3, '3 hours'], [6, '6 hours'], [12, '12 hours'], [24, '24 hours']];
        const BT_MAXES = [[6, '6'], [12, '12'], [24, '24'], [48, '48']];
        const LINES = [[10, '10'], [20, '20'], [40, '40'], [60, '60']];
        const tabIC = cols(
            section('Background reading (the game\'s own pages, a few requests, never shown)', rows([
                ['tntIcAutoHighscore', tnt.settings.get('icAutoHighscore', true) !== false, 'Read highscores', 'Look up each followed player in the highscore lists. This feeds the graphs'],
                ['tntIcAutoBattles', tnt.settings.get('icAutoBattles', true) !== false, 'Read battle reports', 'Store new combat reports after the General shows an alert (the game deletes reports after about 14 days)'],
                ['tntIcOnlineData', tnt.settings.get('icOnlineData', true) !== false, 'Online player data', 'Fetch town lists and score history of followed players from a public data service (only the player names are sent). Off keeps everything local']
            ]) + selRow('tntIcHsGapMin', 'One player every', 'Time between two highscore players (13 lookups, 3 seconds apart, per player)', HS_GAPS, pick('icHsGapMin', 3, HS_GAPS))
              + selRow('tntIcHsRereadH', 'Read a player again after', 'How old a highscore reading must be before the player is read again. A graph line needs several readings', HS_REREADS, pick('icHsRereadH', 6, HS_REREADS))
              + selRow('tntIcBattleMax', 'Battle reports per run', 'Most reports read in one automatic run (15 seconds apart)', BT_MAXES, pick('icBattleMax', 12, BT_MAXES))) +
            section('Players', selRow('tntIcRuleBase', 'Donation rule: compared with', 'The donation score of a player is shown as a share of this score, in a red to green chip on his frame', [['score', 'Total score'], ['builders', 'Master builders']], pick('icRuleBase', 'score', [['score'], ['builders']])) + selRow('tntIcRulePct', 'Donation rule: should be at least', 'The share of that score a player should have donated (green at or above it)', [[10, '10%'], [15, '15%'], [20, '20%'], [25, '25%'], [30, '30%']], pick('icRulePct', 20, [[10], [15], [20], [25], [30]])) + rows([
                ['tntIcAutoFollow', tnt.settings.get('icAutoFollow', true) !== false, 'Follow players on my islands', 'Follow every other player on an island where you have a town. Off: only players you pick yourself']
            ])) +
            section('Graph defaults', selRow('tntIcGraphMetric', 'Statistic', 'The statistic the graph opens with', icCh.metrics, pick('icGraphMetric', 'donations', icCh.metrics))
              + selRow('tntIcGraphDays', 'Period', 'The period the graph opens with (a choice made in the graph is kept as before)', icCh.ranges, pick('icGraphDays', 30, icCh.ranges))
              + selRow('tntIcGraphLines', 'Lines in the dashboard graph', 'Most players drawn in the graph (the biggest changes first)', LINES, pick('icGraphLines', 60, LINES))),
            (tnt.playerTracker?.optionsHtml?.() || '') +
            section('Dashboard frames', rows(icCh.secs.map(([k, l]) => ['tntIcShow_' + k, tnt.settings.get('icShow_' + k, true) !== false, l, 'Show the ' + l.toLowerCase() + ' frame on the dashboard. Order and folding stay as dragged'])) +
              rows([['tntIcShowStatus', tnt.settings.get('icShowStatus', true) !== false, 'Status box', 'The Status box under Navigation (last highscore and battle reads)']])));
        // [label, pane, icon]: the navigation is a game side box (the changeHTML trick, see playerTracker): the mainbox holds the content of the chosen area
        const I = (d) => `<svg viewBox="0 0 16 16" width="16" height="16" style="vertical-align:-3px;margin-right:7px" fill="none" stroke="#542C0F" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
        // The pictures are the game's own header button strips (btn_world.jpg, btn_island.jpg, btn_city.png: three states under each other, normal / hover / pressed,
        // see core.global.css), the TNT badge of the window corner and the spy of the Intelligence Center
        const pic = (bg) => `<span class="tntOptPic tntPicBack" style="background:${bg} center / auto 72% no-repeat, linear-gradient(#f9f5ee, #f5ebde 23%, #f2e5d5 34%, #f3e0c6 45%, #f1dbb8 57%, #ecd1a6 68%, #e8c897 79%, #e9c794);"></span>`;
        const ICONS = {
            general: pic('var(--tntCorner)'),
            city: '<span class="tntOptPic tntPicCity"></span>',
            island: '<span class="tntOptPic tntPicIsland"></span>',
            world: '<span class="tntOptPic tntPicWorld"></span>',
            intel: pic('url(/cdn/all/both/characters/spy_espionage.png)')
        };
        const tabs = [['General', tabGeneral, 'general'], ['City', tabCity, 'city'], ['Island', tabIsland, 'island'], ['World', tabWorld, 'world'], ['Intelligence Center', tabIC, 'intel']];
        const navBox = `<div class="dynamic" id="tntOptNav"><h3 class="header">Options</h3><div class="content">${tabs.map((t, i) => `<a class="button tntOptNavItem${i === activeTab ? ' tntActive' : ''}" data-tnt-tab="${i}">${ICONS[t[2]]}${t[0]}</a>`).join('')}</div><div class="footer"></div></div>`;
        return `
            <div id="mainview">
              <div id="tntOptionsView">
                <div class="buildingDescription"><h1>TNT Collection Menu</h1></div>
                <div class="tntCornerIcon" title="TNT Collection"></div>
                <div>
                    ${tabs.map((t, i) => `<div class="tntPane" data-tnt-pane="${i}"${i === activeTab ? '' : ' style="display:none;"'}>${t[1]}</div>`).join('')}
                </div>
                <div class="contentBox01h" style="margin-top:-8px;"><div class="content centerButton" style="padding:6px 0;">
                    <input id="tntOptionsClose" type="button" class="button" value="Save" />
                </div><div class="footer"></div></div>
              </div>
            </div>
            ${navBox}
        `;
    };

tnt.ui.createCheckbox = function (id, label, checked) {
        return `<input id="${id}" type="checkbox"${checked ? ' checked="checked"' : ''} /> ${label}<br/>`;
    };

// Attach event handlers for options dialog
tnt.events.attachOptionsEventHandlers = function () {
        // Collapsible sections: click a header bar to fold or unfold it
        $("#tntOptionsView .tntBox > h3").on("click", function () {
            $(this).toggleClass('tntCollapsed').next('.content').toggle();
            const state = Object.assign({}, tnt.settings.get('optionsSections', {}) || {});
            state[$(this).attr('data-tnt-fold')] = !$(this).hasClass('tntCollapsed');
            tnt.settings.set('optionsSections', state);
            tnt.ikariam.do.window.refit();
        });

        // Tab switching
        $(document).off('click.tntOptNav').on('click.tntOptNav', '#tntOptNav [data-tnt-tab]', function () {
            const i = $(this).attr('data-tnt-tab');
            $('#tntOptNav [data-tnt-tab]').removeClass('tntActive');
            $(this).addClass('tntActive');
            $("#tntOptionsView .tntPane").hide();
            $(`#tntOptionsView .tntPane[data-tnt-pane="${i}"]`).show();
            tnt.ikariam.do.window.refit();
        });


        // Overview panel: drag a column row inside its group, or a group header to move the whole group (stored on Save)
        let ovDrag = null;
        const ovRows = (g) => $(`#tntOptionsView tr.tntOvItem[data-group="${g}"]`);
        $('#tntOptionsView').off('.tntOv')
            .on('dragstart.tntOv', 'tr.tntOvItem, tr.tntOvHead', function (e) {
                ovDrag = this;
                const dt = e.originalEvent && e.originalEvent.dataTransfer;
                if (dt) { dt.effectAllowed = 'move'; dt.setData('text/plain', 'tnt'); }
            })
            .on('dragover.tntOv', 'tr.tntOvItem, tr.tntOvHead', function (e) {
                if (!ovDrag || ovDrag === this) return;
                const sameKind = $(ovDrag).hasClass('tntOvHead') ? $(this).hasClass('tntOvHead') : ($(this).hasClass('tntOvItem') && this.getAttribute('data-group') === ovDrag.getAttribute('data-group'));
                if (sameKind) e.preventDefault();
            })
            .on('drop.tntOv', 'tr.tntOvItem, tr.tntOvHead', function (e) {
                e.preventDefault();
                const from = ovDrag; ovDrag = null;
                if (!from || from === this) return;
                const after = ($(from).index() < $(this).index());
                if ($(from).hasClass('tntOvHead')) {
                    const block = $(from).add(ovRows(from.getAttribute('data-group')));
                    const target = $(this).add(ovRows(this.getAttribute('data-group')));
                    if (after) target.last().after(block); else $(this).before(block);
                } else if (after) $(this).after(from); else $(this).before(from);
            })
            .on('dragend.tntOv', function () { ovDrag = null; });

        // order shown now, to store it on Save only when it was changed
        const ovOrder = () => ({
            groups: $('#tntOptionsView tr.tntOvHead').map(function () { return this.getAttribute('data-group'); }).get(),
            cols: Object.fromEntries(['cityInfo', 'resources', 'military'].map(g => [g, ovRows(g).map(function () { return this.getAttribute('data-col-key'); }).get()]))
        });
        const ovInitial = JSON.stringify(ovOrder());

        const settingHandlers = {
            'tntAllRemovePremiumOffers': 'allRemovePremiumOffers',
            'tntAllRemoveFooterNavigation': 'allRemoveFooterNavigation',
            'tntAllChangeNavigationCoord': 'allChangeNavigationCoord',
            'tntAllMuteCinema': 'allMuteCinema',
            'tntIslandShowCityLvl': 'islandShowCityLvl',
            'tntCityRemoveFlyingShop': 'cityRemoveFlyingShop',
            'tntCityRemoveBirds': 'cityRemoveBirds',
            'tntCityRemoveFlagAnimations': 'cityRemoveFlagAnimations',
            'tntCityRemoveWaterAnimations': 'cityRemoveWaterAnimations',
            'tntCityRemoveWalkers': 'cityRemoveWalkers',
            'tntCityRemoveSeaCreatures': 'cityRemoveSeaCreatures',
            'tntCityShowResources': 'cityShowResources',
            'tntCityShowTownHall': 'cityShowTownHall',
            'tntCityShowPalace': 'cityShowPalace',
            'tntCityShowResourcesPorpulation': 'cityShowResourcesPorpulation',
            'tntCityShowResourcesCitizens': 'cityShowResourcesCitizens',
            'tntCityShowResourcesGold': 'cityShowResourcesGold',
            'tntCityShowHappiness': 'cityShowHappiness',
            'tntCityShowSpecialty': 'cityShowSpecialty',
            'tntCityShowResourcesWoods': 'cityShowResourcesWoods',
            'tntCityShowResourcesWine': 'cityShowResourcesWine',
            'tntCityShowResourcesMarble': 'cityShowResourcesMarble',
            'tntCityShowResourcesCrystal': 'cityShowResourcesCrystal',
            'tntCityShowResourcesSulfur': 'cityShowResourcesSulfur',
            'tntCityShowMilitaryUnits': 'cityShowMilitaryUnits',
            'tntCityShowNavy': 'cityShowNavy',
            'tntCityShowResourcesTable': 'cityShowResourcesTable',
            'tntCityShowBuildingsTable': 'cityShowBuildingsTable',
            'tntCityShowArmy': 'cityShowArmy',
            'tntCityShowFleet': 'cityShowFleet',
            'tntCityShowMines': 'cityShowMines',
            'tntNotificationAdvisors': 'notificationAdvisors',
            'tntNotificationSound': 'notificationSound',
            'tntMerchantNavyExpandAll': 'merchantNavyExpandAll',
            'tntFleetAutoRefresh': 'fleetAutoRefresh',
            'tntTooltipShowIncome': 'tooltipShowIncome',
            'tntTooltipShowTransports': 'tooltipShowTransports',
            'tntTooltipShowProduction': 'tooltipShowProduction',
            'tntWorldDimUninhabited': 'worldDimUninhabited',
            'tntIcAutoHighscore': 'icAutoHighscore',
            'tntIcAutoBattles': 'icAutoBattles',
            'tntIcOnlineData': 'icOnlineData',
            'tntIcAutoFollow': 'icAutoFollow',
            'tntIcShowStatus': 'icShowStatus',
            'tntShippingDryRun': 'shippingDryRun',
            'tntShippingShiftDrop': 'shippingShiftDrop'
        };

        // The game restyles checkboxes, so nothing listens for changes: Save reads every control and stores it.
        $("#tntOptionsClose").on("click", () => {
            Object.entries(settingHandlers).forEach(([elementId, settingKey]) => {
                tnt.settings.set(settingKey, $(`#${elementId}`).is(':checked'));
            });

            // Intelligence Center: the dashboard frames and the drop-downs
            $('[id^="tntIcShow_"]').each(function () { tnt.settings.set('icShow_' + this.id.slice('tntIcShow_'.length), $(this).is(':checked')); });
            [['tntIcHsGapMin', 'icHsGapMin', 1], ['tntIcHsRereadH', 'icHsRereadH', 1], ['tntIcBattleMax', 'icBattleMax', 1], ['tntIcGraphDays', 'icGraphDays', 1], ['tntIcGraphLines', 'icGraphLines', 1], ['tntIcGraphMetric', 'icGraphMetric', 0], ['tntIcRulePct', 'icRulePct', 1], ['tntIcRuleBase', 'icRuleBase', 0]].forEach(([id, k, num]) => {
                const v = $(`#${id}`).val();
                if (v != null && v !== '') tnt.settings.set(k, num ? Number(v) : v);
            });

            // Specialty column: which building position it shows
            const specPos = parseInt($('#tntSpecialtyPosition').val(), 10);
            if (Number.isInteger(specPos) && specPos >= 0 && specPos <= 16) tnt.settings.set('cityShowSpecialtyPosition', specPos);

            // Overview panel order (only when it was dragged)
            const ovNow = ovOrder();
            if (JSON.stringify(ovNow) !== ovInitial) {
                tnt.settings.set('resourceGroupOrder', ovNow.groups);
                const all = tnt.settings.get('columnOrder') || {};
                tnt.settings.set('columnOrder', { ...all, tnt_resources_table: { ...(all.tnt_resources_table || {}), ...ovNow.cols } });
            }

            // Layout keeping: same on/off logic as before
            const layoutPrefs = tnt.settings.getLayoutPrefs();
            const wantLayout = $("#tntLayoutMaintain").is(':checked');
            if (wantLayout !== !!layoutPrefs.maintainLayout) {
                layoutPrefs.maintainLayout = wantLayout;
                if (wantLayout) {
                    tnt.utils.persistCurrentLayout();
                    tnt.utils.applyLayoutDirectly();
                } else {
                    tnt.settings.clearLayoutPrefs();
                }
                tnt.settings.setLayoutPrefs(layoutPrefs);
            }

            // Modules on/off
            tnt.core.modules.list().forEach(m => {
                const on = $(`#tntModule_${m.id}`).is(':checked');
                if (on !== m.enabled) tnt.core.modules.setEnabled(m.id, on);
            });

            // Debug
            if ($('#tntDebugEnable').length) {
                tnt.settings.set('debug', { enable: $('#tntDebugEnable').is(':checked') });
            }

            location.reload();
        });

        // Capture and reset buttons
        $("#tntLayoutCapture").on("click", () => {
            const layoutPrefs = tnt.settings.getLayoutPrefs();
            layoutPrefs.maintainLayout = true;
            tnt.utils.persistCurrentLayout();
            tnt.utils.applyLayoutDirectly();
            tnt.settings.setLayoutPrefs(layoutPrefs);
            tnt.core.debug.log('[TNT] Layout captured', 2);
            tnt.ui.openOptions(0);
        });

        $("#tntLayoutReset").on("click", () => {
            tnt.settings.clearLayoutPrefs();
            $("#tntLayoutMaintain").prop('checked', false);
            tnt.core.debug.log('[TNT] Layout reset', 2);
            tnt.ui.openOptions(0);
        });
    };
