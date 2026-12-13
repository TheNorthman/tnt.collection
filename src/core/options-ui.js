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

        return `
            <div id="tntUpdateLine" align="center" style="padding-bottom:5px;">
                <a id="tntColUpgradeLink" href="" style="display:none;color:blue;font-size:12px;">
                    Version <span id="tntColVersion"></span> is available. Click here to update now!
                </a>
            </div>
            <div>
                <div class="tnt_left" style="float:left;width:50%;">
                    <legend>All:</legend>
                    ${this.createCheckbox('tntAllRemovePremiumOffers', 'Remove Premium Offers', settings.removePremiumOffers)}
                    ${this.createCheckbox('tntAllRemoveFooterNavigation', 'Remove footer navigation', settings.removeFooterNavigation)}
                    ${this.createCheckbox('tntAllChangeNavigationCoord', 'Make footer navigation coord input a number', settings.changeNavigationCoord)}
                </div>
                <div class="tnt_left" style="float:left;width:50%;">
                    <legend>Debug:</legend>
                    ${this.createCheckbox('tntDebugEnable', 'Enable debug logging', tnt.settings.get('debug')?.enable ?? true)}
                    <label for="tntDebugLevel" style="font-size:11px;">Log level:</label>
                    <select id="tntDebugLevel" style="font-size:11px;">
                        <option value="1"${tnt.settings.get('debug')?.level === 1 ? ' selected' : ''}>1 - Errors only</option>
                        <option value="2"${tnt.settings.get('debug')?.level === 2 ? ' selected' : ''}>2 - Important</option>
                        <option value="3"${tnt.settings.get('debug')?.level === 3 ? ' selected' : ''}>3 - Warnings</option>
                        <option value="4"${tnt.settings.get('debug')?.level === 4 ? ' selected' : ''}>4 - Verbose</option>
                    </select>
                </div>
                <div class="tnt_left" style="float:left;width:50%;">
                    <legend>Notifications:</legend>
                    ${this.createCheckbox('tntNotificationAdvisors', 'Show notifications from Advisors', settings.notificationAdvisors)}
                    ${this.createCheckbox('tntNotificationSound', 'Play sound with notifications from Advisors', settings.notificationSound)}
                </div>
                <div class="tnt_left" style="float:left;width:50%;">
                    <legend>Islands:</legend>
                    ${this.createCheckbox('tntIslandShowCityLvl', 'Show Town Levels on Islands', settings.showCityLvl)}
                </div>
                <div class="tnt_left" style="float:left;width:50%;">
                    <legend>City:</legend>
                    ${this.createCheckbox('tntCityRemoveFlyingShop', 'Remove flying shop', settings.removeFlyingShop)}
                    ${this.createCheckbox('tntCityShowResources', 'Show resources', resourceSettings.showResources)}
                    <div class="tnt_left" style="padding-left:20px;">
                        ${this.createCheckbox('tntCityShowResourcesPorpulation', 'Show population', resourceSettings.showPopulation)}
                        ${this.createCheckbox('tntCityShowResourcesCitizens', 'Show citizens', resourceSettings.showCitizens)}
                        ${this.createCheckbox('tntCityShowResourcesWoods', 'Show wood', resourceSettings.showWood)}
                        ${this.createCheckbox('tntCityShowResourcesWine', 'Show Wine', resourceSettings.showWine)}
                        ${this.createCheckbox('tntCityShowResourcesMarble', 'Show Marble', resourceSettings.showMarble)}
                        ${this.createCheckbox('tntCityShowResourcesCrystal', 'Show Crystal', resourceSettings.showCrystal)}
                        ${this.createCheckbox('tntCityShowResourcesSulfur', 'Show Sulfur', resourceSettings.showSulfur)}
                        ${this.createCheckbox('tntCityShowMilitaryUnits', 'Show military units', resourceSettings.showMilitaryUnits)}
                        ${this.createCheckbox('tntCityShowNavy', 'Show navy', resourceSettings.showNavy)}
                        ${this.createCheckbox('tntCityShowArmy', 'Show Army table (per unit type)', resourceSettings.showArmy)}
                        ${this.createCheckbox('tntCityShowFleet', 'Show Navy table (per ship type)', resourceSettings.showFleet)}
                        ${this.createCheckbox('tntCityShowMines', 'Show mines', resourceSettings.showMines)}
                    </div>
                </div>
                <div class="tnt_left" style="float:left;width:50%;">
                    <legend>World Map:</legend>
                </div>
                <div class="tnt_left" style="float:left;width:50%;">
                    <legend>Layout:</legend>
                    ${this.createCheckbox('tntLayoutMaintain', 'Auto-save and restore layout', layoutPrefs.maintainLayout)}
                    <div id="tntLayoutControls" style="padding-left:20px;${layoutPrefs.maintainLayout ? '' : 'display:none;'}">
                        <button id="tntLayoutCapture" class="button" style="margin:2px 0;font-size:11px;">Capture current layout</button><br/>
                        <button id="tntLayoutReset" class="button" style="margin:2px 0;font-size:11px;">Reset saved layout</button>
                        ${layoutDataHtml}
                    </div>
                </div>
            </div>
            <div class="tnt_left" style="clear:both;float:left;width:100%;">
                <legend>Modules:</legend>
                ${tnt.core.modules.list().map(m => this.createCheckbox('tntModule_' + m.id, m.name, m.enabled)).join('')}
            </div>
            <div align="center" style="clear:both;">
                <input id="tntOptionsClose" type="button" class="button" value="Close and refresh" />
            </div>
        `;
    };

tnt.ui.createCheckbox = function (id, label, checked) {
        return `<input id="${id}" type="checkbox"${checked ? ' checked="checked"' : ''} /> ${label}<br/>`;
    };

// Attach event handlers for options dialog
tnt.events.attachOptionsEventHandlers = function () {
        // Open/close dialog
        $("#tntOptionsLink").on("click", () => $("#tntOptions").slideToggle());
        $("#tntOptionsClose").on("click", () => {
            $("#tntOptions").slideToggle();
            location.reload();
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
