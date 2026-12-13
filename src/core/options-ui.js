import { tnt } from './tnt.js';
// options-ui.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// UI module - handle all DOM manipulation and event binding
// Create and show the options dialog
tnt.ui.showOptionsDialog = function () {
        const optionsHtml = this.buildOptionsHtml();

        if ($('#tntOptions').length === 0) {
            $('li.serverTime').before(`
                <li>
                    <a id="tntOptionsLink" href="javascript:void(0);">TNT Options v${tnt.version}</a>
                    <div id="tntOptions" class="tntBox" style="display:none;">
                        ${optionsHtml}
                    </div>
                </li>
            `);
            tnt.events.attachOptionsEventHandlers();
        }
    };

tnt.ui.buildOptionsHtml = function () {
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
        const cb = (id, checked) => `<input id="${id}" type="checkbox" class="checkbox"${checked ? ' checked="checked"' : ''} />`;
        // One table row per option: checkbox, name, description (IkaTweaks style)
        const row = (id, checked, name, info, cls = '') =>
            `<tr class="${cls}"><td>${cb(id, checked)}</td><td class="tntName">${name}</td><td class="tntInfo">${info}</td></tr>`;
        const head = '<tr><th style="width:50px;">On</th><th style="width:230px;">Name</th><th>Description</th></tr>';
        const box = (title, rows) => `
            <div class="contentBox01h" style="z-index:101;">
                <h3 class="header">${title}</h3>
                <div class="content"><table class="table01"><tbody>${head}${rows}</tbody></table></div>
                <div class="footer"></div>
            </div>`;
        const alt = (i) => (i % 2 ? 'alt' : '');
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
                        <div id="tntLayoutControls" style="${layoutPrefs.maintainLayout ? '' : 'display:none;'}">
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
                    <tr><td class="tntName">Version</td><td colspan="2">TNT Collection ${tnt.version}</td></tr>
                    <tr class="alt"><td class="tntName">Update</td><td colspan="2" id="tntUpdateLine">
                        <a id="tntColUpgradeLink" href="" style="display:none;color:blue;">Version <span id="tntColVersion"></span> is available. Click here to update now!</a>
                    </td></tr>
                    ${row('tntDebugEnable', dbg.enable ?? true, 'Debug logging', 'Write TNT messages to the browser console')}
                    <tr class="alt"><td></td><td class="tntName">Log level</td><td class="tntInfo"><select id="tntDebugLevel">${lvl(1, 'Errors only')}${lvl(2, 'Important')}${lvl(3, 'Warnings')}${lvl(4, 'Verbose')}</select></td></tr>
                </tbody></table></div>
                <div class="footer"></div>
            </div>`;

        const tabs = [['General', tabGeneral], ['City', tabCity], ['Layout', tabLayout], ['Modules', tabModules], ['About', tabAbout]];
        return `
            <div class="tntTitle"><span>TNT Collection Menu</span>
                <a id="tntOptionsX" href="javascript:void(0);" class="tntX" title="Close">X</a></div>
            <div class="tntBody">
                <ul class="tabmenu">
                    ${tabs.map((t, i) => `<li class="tab${i === 0 ? ' selected' : ''}" data-tnt-tab="${i}"><b>${t[0]}</b></li>`).join('')}
                </ul>
                ${tabs.map((t, i) => `<div class="tntPane" data-tnt-pane="${i}"${i === 0 ? '' : ' style="display:none;"'}>${t[1]}</div>`).join('')}
                <div class="centerButton" style="padding:8px 0;">
                    <input id="tntOptionsClose" type="button" class="button" value="Save" />
                </div>
            </div>
        `;
    };

tnt.ui.createCheckbox = function (id, label, checked) {
        return `<input id="${id}" type="checkbox"${checked ? ' checked="checked"' : ''} /> ${label}<br/>`;
    };

// Attach event handlers for options dialog
tnt.events.attachOptionsEventHandlers = function () {
        // Open/close dialog
        $("#tntOptionsLink").on("click", () => $("#tntOptions").fadeToggle(150));
        $("#tntOptionsClose").on("click", () => {
            $("#tntOptions").hide();
            location.reload();
        });
        $("#tntOptionsX").on("click", () => $("#tntOptions").fadeOut(150));
        // Tab switching
        $("#tntOptions .tabmenu .tab").on("click", function () {
            const i = $(this).attr('data-tnt-tab');
            $("#tntOptions .tabmenu .tab").removeClass('selected');
            $(this).addClass('selected');
            $("#tntOptions .tntPane").hide();
            $(`#tntOptions .tntPane[data-tnt-pane="${i}"]`).show();
        });

        // Setting change handlers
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
            'tntNotificationAdvisors': 'notificationAdvisors'
        };

        Object.entries(settingHandlers).forEach(([elementId, settingKey]) => {
            // Store what the checkbox shows (a blind toggle flips the wrong way for a key that was never stored)
            $(`#${elementId}`).on("change", function () { tnt.settings.set(settingKey, $(this).is(':checked')); });
        });

        // Special handler for notification sound (different toggle logic)
        $("#tntNotificationSound").on("change", () => {
            tnt.settings.set("notificationSound", !tnt.settings.get("notificationSound"));
        });

        // Layout maintenance checkbox handler
        $("#tntLayoutMaintain").on("change", () => {
            const isChecked = $("#tntLayoutMaintain").is(':checked');
            const layoutPrefs = tnt.settings.getLayoutPrefs();
            layoutPrefs.maintainLayout = isChecked;

            if (isChecked) {
                $("#tntLayoutControls").show();
                tnt.utils.persistCurrentLayout();
                tnt.utils.applyLayoutDirectly();
            } else {
                tnt.settings.clearLayoutPrefs();
                $("#tntLayoutControls").hide();
            }

            tnt.settings.setLayoutPrefs(layoutPrefs);
        });

        // Capture and reset buttons
        $("#tntLayoutCapture").on("click", () => {
            const layoutPrefs = tnt.settings.getLayoutPrefs();
            layoutPrefs.maintainLayout = true;
            tnt.utils.persistCurrentLayout();
            tnt.utils.applyLayoutDirectly();
            tnt.settings.setLayoutPrefs(layoutPrefs);
            tnt.core.debug.log('[TNT] Layout captured', 2);
            tnt.ui.showOptionsDialog();
        });

        $("#tntLayoutReset").on("click", () => {
            tnt.settings.clearLayoutPrefs();
            $("#tntLayoutMaintain").prop('checked', false);
            $("#tntLayoutControls").hide();
            tnt.core.debug.log('[TNT] Layout reset', 2);
            tnt.ui.showOptionsDialog();
        });

        // Module on/off (applies at once; the dialog's Close button reloads the page anyway)
        tnt.core.modules.list().forEach(m => {
            $(`#tntModule_${m.id}`).on('change', function () { tnt.core.modules.setEnabled(m.id, $(this).is(':checked')); });
        });

        // Debug toggle
        $('#tntDebugEnable').on('change', () => {
            const debug = tnt.settings.get('debug', { enable: true, level: 3 });
            debug.enable = $('#tntDebugEnable').is(':checked');
            tnt.settings.set('debug', debug);
            if (tnt.debug) tnt.debug.setEnabled(debug.enable);
        });

        // Debug level change
        $('#tntDebugLevel').on('change', () => {
            const debug = tnt.settings.get('debug', { enable: true, level: 3 });
            debug.level = parseInt($('#tntDebugLevel').val(), 10);
            tnt.settings.set('debug', debug);
            if (tnt.debug) tnt.debug.setLevel(debug.level);
        });
    };
