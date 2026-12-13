import { tnt } from './tnt.js';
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
            tnt.events.attachOptionsEventHandlers();
            $('#tntOptionsView table.table01 tr').not(':even').addClass('alt');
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
                return Object.entries(obj)
                    .map(([k, v]) => `${k}:${v}`)
                    .join(', ');
            }
            const citymap = fmt(layoutPrefs.layout.citymap);
            const mainbox = fmt(layoutPrefs.layout.mainbox);
            const sidebar = fmt(layoutPrefs.layout.sidebar);
            layoutDataHtml = `<div id="tntLayoutCurrentData" style="margin-top:5px;font-size:10px;color:#666;word-break:break-all;line-height:1.4;">
                <span><b>citymap</b>: ${citymap || '-'}</span><br/>
                <span><b>mainbox</b>: ${mainbox || '-'}</span><br/>
                <span><b>sidebar</b>: ${sidebar || '-'}</span>
            </div>`;
        }

        const dbg = tnt.settings.get('debug') || {};
        const cb = (id, checked) => `<input id="${id}" type="checkbox" class="notifications checkbox"${checked ? ' checked="checked"' : ''} />`;
        // One table row per option: checkbox, name, description (IkaTweaks style)
        const row = (id, checked, name, info, cls = '') =>
            `<tr class="${cls}"><td>${cb(id, checked)}</td><td>${name}</td><td>${info}</td></tr>`;
        const head = '<tr><th style="width:60px;">Enabled</th><th style="width:200px;">Name</th><th>Description</th></tr>';
        const box = (title, rows) => `
            <div class="contentBox01h" style="z-index:101;">
                <h3 class="header">${title}</h3>
                <div class="content"><table class="table01"><tbody>${head}${rows}</tbody></table></div>
                <div class="footer"></div>
            </div>`;
        const alt = () => '';
        const rows = (list) => list.map((r, i) => row(r[0], r[1], r[2], r[3], alt(i))).join('');

        const tabGeneral = box('General', rows([
            ['tntAllRemovePremiumOffers', settings.removePremiumOffers, 'Remove premium offers', 'Hide the premium advertising'],
            ['tntAllRemoveFooterNavigation', settings.removeFooterNavigation, 'Remove footer navigation', 'Hide the navigation bar at the bottom'],
            ['tntAllChangeNavigationCoord', settings.changeNavigationCoord, 'Number coord input', 'Make the footer coordinate fields number inputs'],
            ['tntCityRemoveFlyingShop', settings.removeFlyingShop, 'Remove flying shop', 'Hide the flying shop in the city view'],
            ['tntIslandShowCityLvl', settings.showCityLvl, 'Town levels on islands', 'Show the town hall level of each town on the island'],
            ['tntNotificationAdvisors', settings.notificationAdvisors, 'Advisor notifications', 'Show notifications from your advisors'],
            ['tntNotificationSound', settings.notificationSound, 'Notification sound', 'Play a sound with advisor notifications']
        ]));

        const tabCity = box('City overview panel', rows([
            ['tntCityShowResources', resourceSettings.showResources, 'Show resources', 'The overview of all your cities'],
            ['tntCityShowResourcesPorpulation', resourceSettings.showPopulation, 'Population', 'Show population'],
            ['tntCityShowResourcesCitizens', resourceSettings.showCitizens, 'Citizens', 'Show citizens'],
            ['tntCityShowResourcesWoods', resourceSettings.showWood, 'Wood', 'Show wood'],
            ['tntCityShowResourcesWine', resourceSettings.showWine, 'Wine', 'Show wine'],
            ['tntCityShowResourcesMarble', resourceSettings.showMarble, 'Marble', 'Show marble'],
            ['tntCityShowResourcesCrystal', resourceSettings.showCrystal, 'Crystal', 'Show crystal'],
            ['tntCityShowResourcesSulfur', resourceSettings.showSulfur, 'Sulfur', 'Show sulfur'],
            ['tntCityShowMines', resourceSettings.showMines, 'Mines', 'Show mines']
        ])) + box('Military', rows([
            ['tntCityShowMilitaryUnits', resourceSettings.showMilitaryUnits, 'Military units', 'Show military units'],
            ['tntCityShowNavy', resourceSettings.showNavy, 'Navy', 'Show navy'],
            ['tntCityShowArmy', resourceSettings.showArmy, 'Army table', 'Army per unit type'],
            ['tntCityShowFleet', resourceSettings.showFleet, 'Navy table', 'Navy per ship type']
        ]));

        const tabLayout = `
            <div class="contentBox01h" style="z-index:101;">
                <h3 class="header">Layout</h3>
                <div class="content"><table class="table01"><tbody>${head}
                    ${row('tntLayoutMaintain', layoutPrefs.maintainLayout, 'Keep my layout', 'Auto-save and restore the page layout')}
                    <tr><td colspan="3">
                        <div id="tntLayoutControls">
                            <input id="tntLayoutCapture" type="button" class="button" value="Capture current layout" />
                            <input id="tntLayoutReset" type="button" class="button" value="Reset saved layout" />
                            ${layoutDataHtml}
                        </div>
                    </td></tr>
                </tbody></table></div>
                <div class="footer"></div>
            </div>`;

        const modRows = tnt.core.modules.list().map((m, i) =>
            row('tntModule_' + m.id, m.enabled, m.name, m.description || '', alt(i))).join('');
        const tabModules = box('Modules', modRows);

        const lvl = (n, t) => `<option value="${n}"${dbg.level === n ? ' selected' : ''}>${n} - ${t}</option>`;
        const tabAbout = `
            <div class="contentBox01h" style="z-index:101;">
                <h3 class="header">About &amp; Debug</h3>
                <div class="content"><table class="table01"><tbody>
                    <tr><td >Version</td><td colspan="2">TNT Collection ${tnt.version}</td></tr>
                    <tr class="alt"><td >Update</td><td colspan="2" id="tntUpdateLine">
                        <a id="tntColUpgradeLink" href="" style="display:none;color:blue;">Version <span id="tntColVersion"></span> is available. Click here to update now!</a>
                    </td></tr>
                    ${row('tntDebugEnable', dbg.enable ?? true, 'Debug logging', 'Write TNT messages to the browser console')}
                    <tr class="alt"><td></td><td >Log level</td><td ><select id="tntDebugLevel">${lvl(1, 'Errors only')}${lvl(2, 'Important')}${lvl(3, 'Warnings')}${lvl(4, 'Verbose')}</select></td></tr>
                </tbody></table></div>
                <div class="footer"></div>
            </div>`;

        const tabCities = tnt.cityOrder ? tnt.cityOrder.editorHtml() : box('City order', '<tr><td colspan="3">The "City order" module is switched off (Modules tab).</td></tr>');

        const tabs = [['General', tabGeneral + tabLayout], ['City', tabCity], ['Cities', tabCities], ['Modules', tabModules], ['About', tabAbout]];
        return `
            <div id="mainview">
              <div id="tntOptionsView">
                <div class="buildingDescription"><h1>TNT Collection Menu</h1></div>
                <ul class="tabmenu">
                    ${tabs.map((t, i) => `<li class="tab${i === activeTab ? ' selected' : ''}" data-tnt-tab="${i}"><b>${t[0]}</b></li>`).join('')}
                </ul>
                <div>
                    ${tabs.map((t, i) => `<div class="tntPane" data-tnt-pane="${i}"${i === activeTab ? '' : ' style="display:none;"'}>${t[1]}</div>`).join('')}
                </div>
                <div class="contentBox01h" style="margin-top:-8px;"><div class="content centerButton" style="padding:6px 0;">
                    <input id="tntOptionsClose" type="button" class="button" value="Save" />
                </div><div class="footer"></div></div>
              </div>
            </div>
        `;
    };

tnt.ui.createCheckbox = function (id, label, checked) {
        return `<input id="${id}" type="checkbox"${checked ? ' checked="checked"' : ''} /> ${label}<br/>`;
    };

// Attach event handlers for options dialog
tnt.events.attachOptionsEventHandlers = function () {
        // Tab switching
        $("#tntOptionsView .tabmenu .tab").on("click", function () {
            const i = $(this).attr('data-tnt-tab');
            $("#tntOptionsView .tabmenu .tab").removeClass('selected');
            $(this).addClass('selected');
            $("#tntOptionsView .tntPane").hide();
            $(`#tntOptionsView .tntPane[data-tnt-pane="${i}"]`).show();
        });

        if (tnt.cityOrder) tnt.cityOrder.attachEditor();

        const settingHandlers = {
            'tntAllRemovePremiumOffers': 'allRemovePremiumOffers',
            'tntAllRemoveFooterNavigation': 'allRemoveFooterNavigation',
            'tntAllChangeNavigationCoord': 'allChangeNavigationCoord',
            'tntIslandShowCityLvl': 'islandShowCityLvl',
            'tntCityRemoveFlyingShop': 'cityRemoveFlyingShop',
            'tntCityShowResources': 'cityShowResources',
            'tntCityShowResourcesPorpulation': 'cityShowResourcesPorpulation',
            'tntCityShowResourcesCitizens': 'cityShowResourcesCitizens',
            'tntCityShowResourcesWoods': 'cityShowResourcesWoods',
            'tntCityShowResourcesWine': 'cityShowResourcesWine',
            'tntCityShowResourcesMarble': 'cityShowResourcesMarble',
            'tntCityShowResourcesCrystal': 'cityShowResourcesCrystal',
            'tntCityShowResourcesSulfur': 'cityShowResourcesSulfur',
            'tntCityShowMilitaryUnits': 'cityShowMilitaryUnits',
            'tntCityShowNavy': 'cityShowNavy',
            'tntCityShowArmy': 'cityShowArmy',
            'tntCityShowFleet': 'cityShowFleet',
            'tntCityShowMines': 'cityShowMines',
            'tntNotificationAdvisors': 'notificationAdvisors',
            'tntNotificationSound': 'notificationSound'
        };

        // The game restyles checkboxes, so nothing listens for changes: Save reads every control and stores it.
        $("#tntOptionsClose").on("click", () => {
            Object.entries(settingHandlers).forEach(([elementId, settingKey]) => {
                tnt.settings.set(settingKey, $(`#${elementId}`).is(':checked'));
            });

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

            // City order (before the modules, so the order is kept even if the module is switched off now)
            if (tnt.cityOrder) tnt.cityOrder.saveFromEditor();

            // Modules on/off
            tnt.core.modules.list().forEach(m => {
                const on = $(`#tntModule_${m.id}`).is(':checked');
                if (on !== m.enabled) tnt.core.modules.setEnabled(m.id, on);
            });

            // Debug
            const debug = tnt.settings.get('debug', { enable: true, level: 3 });
            debug.enable = $('#tntDebugEnable').is(':checked');
            debug.level = parseInt($('#tntDebugLevel').val(), 10) || debug.level;
            tnt.settings.set('debug', debug);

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
