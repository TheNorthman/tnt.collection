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
            ['tntShippingShiftDrop', tnt.settings.get('shippingShiftDrop', true) !== false, 'Shift-drop repeats the last amount', 'Hold Shift while dropping to send the last amount of that route without the dialog']
        ]));

        const secViews = section('Show the tables in', rows([
            ['tntTablesInTown', resourceSettings.showInTown, 'Town view', 'Your own and foreign towns'],
            ['tntTablesInIsland', resourceSettings.showInIsland, 'Island view', 'The island view'],
            ['tntTablesInWorld', resourceSettings.showInWorld, 'World view', 'The world map']
        ]));
        const tabGeneral = cols(
            secViews +
            section('Interface', rows([
                ['tntAllRemovePremiumOffers', settings.removePremiumOffers, 'Remove premium offers', 'Hide the premium advertising banners'],
                ['tntNotificationAdvisors', settings.notificationAdvisors, 'Advisor notifications', 'Show notifications from your advisors'],
                ['tntNotificationSound', settings.notificationSound, 'Notification sound', 'Play a sound with advisor notifications'],
                ['tntAllMuteCinema', settings.muteCinema, 'Mute Cinema videos', 'Start YouTube videos in the Cinema muted. Click the speaker in the player to hear them']
            ])) +
            secNav + secFleet +
            section('Other scripts', rows([
                ['tntPublicApi', tnt.settings.get('publicApi', false) === true, 'Let other scripts read TNT\'s data', 'Other userscripts on this page can read what TNT has seen of your account (never send anything). The game\'s own page could read it too. Takes effect at the next page load']
            ]), false) +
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
        // the table's order. The order itself is changed by dragging the headers in the table.
        const overviewRows = () => {
            const items = {
                cityInfo: [
                    ['townHallHeader', 'tntCityShowTownHall', resourceSettings.showTownHall, 'Town Hall', 'Town Hall level of each town'],
                    ['palaceOrColony', 'tntCityShowPalace', resourceSettings.showPalace, 'Palace / Governor', "Palace or Governor's Residence level of each town"],
                    ['population', 'tntCityShowResourcesPorpulation', resourceSettings.showPopulation, 'Population', ''],
                    ['citizens', 'tntCityShowResourcesCitizens', resourceSettings.showCitizens, 'Citizens', ''],
                    ['gold', 'tntCityShowResourcesGold', resourceSettings.showGold, 'Gold per hour', 'Net gold of each town'],
                    ['scientists', 'tntCityShowScientists', resourceSettings.showScientists, 'Scientists', 'Scientists working in each town (from its Town Hall view)'],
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
                ],
                transport: [
                    ['transport', 'tntCityShowTransport', resourceSettings.showTransport, 'Transport', 'Merchant ships and freighters on their way to each town (only while something is coming). Hover for the Transport frame']
                ]
            };
            const labels = { cityInfo: 'City info', resources: 'Resources', military: 'Military', mines: 'Mines', transport: 'Transport' };
            const savedCols = (tnt.settings.get('columnOrder') || {}).tnt_resources_table || {};
            const groups = applyGroupOrder(['cityInfo', 'resources', 'military', 'mines', 'transport'], tnt.settings.get('resourceGroupOrder'));
            let html = '';
            groups.forEach(g => {
                html += `<tr class="tntOvHead" data-group="${g}"><td colspan="2" class="tntOpt">${labels[g]}</td></tr>`;
                const byKey = Object.fromEntries(items[g].map(i => [i[0], i]));
                applyGroupOrder(items[g].map(i => i[0]), savedCols[g]).forEach(k => {
                    const i = byKey[k];
                    let r = row(i[1], i[2], i[3], i[4]).replace('<tr>', `<tr class="tntOvItem" data-group="${g}" data-col-key="${k}">`);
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

        // Resource table features: columns that leave the table while they have nothing to show, each with its own tick box
        // sub option: same row as the others, the tick box indented under the master box
        const hideRow = (id, key, name, info) => row(id, tnt.settings.get(key, true) !== false, name, info).replace('<tr>', '<tr class="tntSubRow">');
        const featureRows = () =>
            row('tntCityAutoHideGreen', tnt.settings.get('cityAutoHideGreen', false) === true, 'Hide finished columns', 'Leave a column out while every town shows it green. It comes back as soon as one town is not green. Only the ticked columns below are affected; all of them are dimmed while this is off') +
            hideRow('tntCityHideFinPopulation', 'cityHideFinishedPopulation', 'Population', 'Hidden while every town has full housing') +
            hideRow('tntCityHideFinCitizens', 'cityHideFinishedCitizens', 'Citizens', 'Hidden while no town has free citizens and open jobs') +
            hideRow('tntCityHideFinGold', 'cityHideFinishedGold', 'Gold per hour', 'Hidden while every town has a positive income') +
            hideRow('tntCityHideFinScientists', 'cityHideFinishedScientists', 'Scientists', 'Hidden while every town has a full Academy') +
            hideRow('tntCityHideFinHappiness', 'cityHideFinishedHappiness', 'Happiness', 'Hidden while every town is full and above 0 and below 90') +
            row('tntCityTransportOnlyComing', tnt.settings.get('cityTransportOnlyWhenComing', true) !== false, 'Transport only while something is coming', 'Show the Transport columns (Resources and Buildings table) only while a town has ships on their way. Off = always shown');
        // "Show TNT overview" is the master switch: a line across the whole dialog, above the two columns
        const on = (k) => tnt.settings.get(k, true) !== false;
        const tabCity = `<div class="tntPlain"><table class="table01"><tbody>${row('tntCityShowResources', resourceSettings.showResources, 'Show TNT overview', 'Show the TNT overview panel (the tables at the bottom of the screen). Off hides all of it')}</tbody></table></div>` + cols(
            section('Resource table', overviewRows()) +
            section('Resource table features', featureRows()) +
            section('Buildings table', row('tntCityShowTransportBuildings', resourceSettings.showTransportBuildings, 'Transport columns', 'Merchant ships and freighters on their way, as the last columns of the Buildings table') +
                row('tntBuildingsQueueOrder', on('buildingsQueueOrder'), 'Queue order on the arrows', 'A small number by each upgrade arrow: its place in the town\'s building queue (1 is next)')) +
            section('Army and Navy tables', row('tntCityShowTransportMilitary', resourceSettings.showTransportMilitary, 'Transport column', 'Soldiers (Army table) and war ships (Navy table) on their way to each town, as the last column. Shown only while something is coming, unless "Transport only while something is coming" is off')),
            section('Towns abroad', rows([
                ['tntAbroadShow', on('abroadShow'), 'Abroad rows in the tables', 'Occupied and other foreign towns on top of the Resources, Buildings, Army and Navy tables'],
                ['tntAbroadCompare', on('abroadCompare'), "Compare with the town's garrison", "Army and Navy tables: the owner's units in red under yours, with strength bars and comparison tooltips"],
                ['tntAbroadLoot', on('abroadLoot'), 'Show what was pillaged', 'Resources table: what you have pillaged from each town, from the stored combat reports']
            ])) +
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
                ['tntTooltipCityOnlyAlone', tnt.settings.get('tooltipCityOnlyAlone', true) !== false, 'No tooltip on the City column next to Town Hall / Palace', 'When the Town Hall or Palace / Governor column is shown, the City column gets no tooltip (it would show the same as those columns)'],
                ['tntTooltipShowTransports', tnt.settings.get('tooltipShowTransports', true) !== false, 'Show Transports', 'List the goods on their way in the town and resource tooltips (the brown part of the warehouse bar stays)']
            ]) + (() => {
                const cur = tnt.settings.get('tooltipProduceHours', 24);
                const opts = [1, 2, 4, 6, 8, 12, 24, 48, 72].map(n => `<option value="${n}"${n === cur ? ' selected="selected"' : ''}>${n}</option>`).join('');
                return `<tr><td colspan="2" class="tntOpt">Orange in cost bars: produced in <select id="tntTooltipProduceHours" class="tntSelect">${opts}</select> hours${help('In the Next level cost bar the orange part is what the town itself produces within this many hours of the missing amount')}</td></tr>`;
            })()) + secShip);

        const tabIsland = cols(section('Island view', rows([
            ['tntIslandShowCityLvl', settings.showCityLvl, 'Town levels on islands', 'Show the town hall level of each town on the island'],
            ['tntIslandOwnerNames', on('islandOwnerNames'), 'Player names on town labels', 'Other players\' towns read "player - town"; bold red for players marked enemy in the Intelligence Center'],
            ['tntIslandChipLabels', tnt.settings.get('islandChipLabels', false) === true, 'Chip style town labels', 'Town labels as chips, like on the world view: your towns green, others in their player\'s colours, a green dot on the towns you can open'],
            ['tntIslandArmyButtons', on('islandArmyButtons'), 'Army and Navy buttons', 'Buttons beside the towns where you have units. Drag one onto another town to move them']
        ])), '');

        const tabWorld = cols(section('World map', rows([
            ['tntWorldDimUninhabited', tnt.settings.get('worldDimUninhabited', true) !== false, 'Dim uninhabited islands', 'Show islands without any towns at half brightness on the world map'],
            ['tntWorldArmyButtons', on('worldArmyButtons'), 'Army and Navy buttons', 'Buttons above the islands where you have units. Drag one onto another island to move them'],
            ['tntWorldEnemyChips', on('worldEnemyChips'), 'Enemy chips', 'The name and towns of players marked enemy in the Intelligence Center, on the islands where they have towns']
        ])), '');

        const tabIC = (tnt.playerTracker?.optionsHtml?.() || '') + cols(section('Reading data', rows([
            ['tntIcAutoFollow', on('icAutoFollow'), 'Follow players on my islands', 'Follow every player who has a town on an island where you have a town'],
            ['tntIcAutoBattles', on('icAutoBattles'), 'Read battle reports', 'Read and store new combat reports in the background when the General alerts, and once a day (the game deletes old reports)'],
            ['tntIcAutoHighscore', on('icAutoHighscore'), 'Read the highscore', 'Read the highscore positions of the followed players in the background, one player every few minutes'],
            ['tntIcOnlineData', on('icOnlineData'), 'Use online data', 'Ask a public online service for town lists and score history of followed players (only public player names are sent)']
        ])) + section('Left column', rows([
            ['tntIcShowStatus', on('icShowStatus'), 'Status box', 'The Status box in the left column with the highscore and battle readings']
        ])) + section('Island detail frames', rows([
            ['tntIcIsl_wood', on('icIsl_wood'), 'Saw Mill (wood)', ''],
            ['tntIcIsl_lux', on('icIsl_lux'), 'Luxury mine', ''],
            ['tntIcIsl_players', on('icIsl_players'), 'Players with towns on the island', '']
        ])), section('Intelligence Center frames', rows([
            ['tntIcShow_islands', on('icShow_islands'), 'Islands', ''],
            ['tntIcShow_bad', on('icShow_bad'), 'Weakest donors', ''],
            ['tntIcShow_battles', on('icShow_battles'), 'Latest battles', ''],
            ['tntIcShow_spies', on('icShow_spies'), 'Spies abroad', ''],
            ['tntIcShow_graph', on('icShow_graph'), 'Graph', ''],
            ['tntIcShow_players', on('icShow_players'), 'Players', '']
        ])) + section('Player detail frames', rows([
            ['tntIcPl_graph', on('icPl_graph'), 'Graph (him and me)', ''],
            ['tntIcPl_status', on('icPl_status'), 'Status and donor rating', ''],
            ['tntIcPl_battles', on('icPl_battles'), 'Battles with this player', ''],
            ['tntIcPl_online', on('icPl_online'), 'Online data', ''],
            ['tntIcPl_donations', on('icPl_donations'), 'Donations in the mines', ''],
            ['tntIcPl_scores', on('icPl_scores'), 'Points and scores', ''],
            ['tntIcPl_highscore', on('icPl_highscore'), 'Highscore positions', ''],
            ['tntIcPl_towns', on('icPl_towns'), 'Towns', ''],
            ['tntIcPl_buildings', on('icPl_buildings'), 'Inside the towns (buildings)', ''],
            ['tntIcPl_log', on('icPl_log'), 'Donated per day and changes', '']
        ])));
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


        // the column ticks of "Hide finished columns" are dimmed and locked while the master box is off (the game restyles checkboxes, so listen to clicks near it)
        const syncHideChips = () => { const on = $('#tntCityAutoHideGreen').is(':checked'); $('#tntOptionsView tr.tntSubRow').toggleClass('tntDim', !on).find('input').prop('disabled', !on); };
        $(document).off('click.tntHideSync').on('click.tntHideSync', '#tntOptionsView tr:has(#tntCityAutoHideGreen)', () => { setTimeout(syncHideChips, 0); setTimeout(syncHideChips, 150); });
        syncHideChips();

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
            'tntCityShowScientists': 'cityShowScientists',
            'tntCityAutoHideGreen': 'cityAutoHideGreen',
            'tntCityHideFinPopulation': 'cityHideFinishedPopulation',
            'tntCityHideFinCitizens': 'cityHideFinishedCitizens',
            'tntCityHideFinGold': 'cityHideFinishedGold',
            'tntCityHideFinScientists': 'cityHideFinishedScientists',
            'tntCityHideFinHappiness': 'cityHideFinishedHappiness',
            'tntCityTransportOnlyComing': 'cityTransportOnlyWhenComing',
            'tntCityShowResourcesWoods': 'cityShowResourcesWoods',
            'tntCityShowResourcesWine': 'cityShowResourcesWine',
            'tntCityShowResourcesMarble': 'cityShowResourcesMarble',
            'tntCityShowResourcesCrystal': 'cityShowResourcesCrystal',
            'tntCityShowResourcesSulfur': 'cityShowResourcesSulfur',
            'tntCityShowMilitaryUnits': 'cityShowMilitaryUnits',
            'tntCityShowNavy': 'cityShowNavy',
            'tntTablesInTown': 'tablesInTown', 'tntTablesInIsland': 'tablesInIsland', 'tntTablesInWorld': 'tablesInWorld',
            'tntCityShowResourcesTable': 'cityShowResourcesTable',
            'tntCityShowBuildingsTable': 'cityShowBuildingsTable',
            'tntCityShowArmy': 'cityShowArmy',
            'tntCityShowFleet': 'cityShowFleet',
            'tntCityShowMines': 'cityShowMines',
            'tntCityShowTransport': 'cityShowTransport',
            'tntCityShowTransportBuildings': 'cityShowTransportBuildings',
            'tntCityShowTransportMilitary': 'cityShowTransportMilitary',
            'tntNotificationAdvisors': 'notificationAdvisors',
            'tntNotificationSound': 'notificationSound',
            'tntMerchantNavyExpandAll': 'merchantNavyExpandAll',
            'tntFleetAutoRefresh': 'fleetAutoRefresh',
            'tntPublicApi': 'publicApi',
            'tntTooltipShowIncome': 'tooltipShowIncome',
            'tntTooltipCityOnlyAlone': 'tooltipCityOnlyAlone',
            'tntIcAutoFollow': 'icAutoFollow', 'tntIcAutoBattles': 'icAutoBattles', 'tntIcAutoHighscore': 'icAutoHighscore', 'tntIcOnlineData': 'icOnlineData',
            'tntIcShow_islands': 'icShow_islands', 'tntIcShow_bad': 'icShow_bad', 'tntIcShow_battles': 'icShow_battles', 'tntIcShow_spies': 'icShow_spies',
            'tntIcShow_graph': 'icShow_graph', 'tntIcShow_players': 'icShow_players', 'tntIcShowStatus': 'icShowStatus',
            'tntIcIsl_wood': 'icIsl_wood', 'tntIcIsl_lux': 'icIsl_lux', 'tntIcIsl_players': 'icIsl_players',
            'tntIcPl_graph': 'icPl_graph', 'tntIcPl_status': 'icPl_status', 'tntIcPl_battles': 'icPl_battles', 'tntIcPl_online': 'icPl_online', 'tntIcPl_donations': 'icPl_donations', 'tntIcPl_scores': 'icPl_scores',
            'tntIcPl_highscore': 'icPl_highscore', 'tntIcPl_towns': 'icPl_towns', 'tntIcPl_buildings': 'icPl_buildings', 'tntIcPl_log': 'icPl_log',
            'tntTooltipShowTransports': 'tooltipShowTransports',
            'tntTooltipShowProduction': 'tooltipShowProduction',
            'tntWorldDimUninhabited': 'worldDimUninhabited',
            'tntShippingShiftDrop': 'shippingShiftDrop',
            'tntBuildingsQueueOrder': 'buildingsQueueOrder', 'tntAbroadShow': 'abroadShow', 'tntAbroadCompare': 'abroadCompare', 'tntAbroadLoot': 'abroadLoot',
            'tntIslandArmyButtons': 'islandArmyButtons', 'tntIslandOwnerNames': 'islandOwnerNames', 'tntIslandChipLabels': 'islandChipLabels', 'tntWorldArmyButtons': 'worldArmyButtons', 'tntWorldEnemyChips': 'worldEnemyChips'
        };

        // The game restyles checkboxes, so nothing listens for changes: Save reads every control and stores it.
        $("#tntOptionsClose").on("click", () => {
            Object.entries(settingHandlers).forEach(([elementId, settingKey]) => {
                tnt.settings.set(settingKey, $(`#${elementId}`).is(':checked'));
            });

            // Specialty column: which building position it shows
            const prodH = parseInt($('#tntTooltipProduceHours').val(), 10);
            if (Number.isInteger(prodH) && prodH > 0 && prodH <= 720) tnt.settings.set('tooltipProduceHours', prodH);
            const specPos = parseInt($('#tntSpecialtyPosition').val(), 10);
            if (Number.isInteger(specPos) && specPos >= 0 && specPos <= 16) tnt.settings.set('cityShowSpecialtyPosition', specPos);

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
