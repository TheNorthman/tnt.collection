import { tnt } from './tnt.js';
// bootstrap.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

tnt.core.init = function () {
            // Set a data attribute on the body to indicate TNT is active, which can be used for CSS styling or other purposes
            document.body.dataset.tnt = "1";

            // Initialize our debug system first so any debug logs from storage initialization are captured
            if (tnt.debug && typeof tnt.debug.init === 'function') {
                tnt.debug.init();
            }

            // We need to init the storage before anything else, so tnt.core.debug has its settings available
            tnt.core.storage.init();

            // Log the initialization
            tnt.core.debug.log(`TNT Collection v${tnt.version} - Init...`, 1);

            // We run events.init() first to overwrite the default Ikariam events as early as possible
            tnt.core.events.init();

            // Observe game replies and emit ikariam:* events (observation only, nothing consumes them yet)
            tnt.ikariam.install();

            // Start the registered modules (they react to ikariam:* events)
            tnt.core.modules.startAll();
            tnt.plugins.startAll();

            // Initialize all core components
            tnt.core.notification.init();
            tnt.core.options.init();

            // Collect city data
            tnt.dataCollector.update();
            tnt.dataCollector.show();

            // Apply UI modifications
            tnt.ui.applyUIModifications();

            // Apply global styles
            tnt.all();

            // Check if city switcher is active, and continue if so.
            tnt.citySwitcher.checkAndContinue();

            switch ($("body").attr("id")) {
                case "island": tnt.island(); break;
                case "city": tnt.city(); break;
                case "worldmap_iso": tnt.world(); break;
            }
        };

// AJAX helper - Not used at the moment, but can be used for future AJAX requests
tnt.core.ajax = {
            send(data, url = tnt.url.update, callback = null) {
                // Remove noisy debug logging
                tnt.core.debug.log('[TNT] Ajax call data length: ' + JSON.stringify(data).length, 3);
                GM_xmlhttpRequest({
                    url, method: 'POST',
                    data: "data=" + encodeURIComponent(JSON.stringify(data)),
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    onload: resp => {
                        if (callback) callback();
                    },
                    onerror: (error) => {
                        // Keep error logging but make it cleaner
                        tnt.core.debug.error("[TNT] AJAX Error: " + error.message, 1);
                    }
                });
            }
        };

tnt.core.notification = {
            init() { if (Notification && Notification.permission !== "granted") Notification.requestPermission(); },
            notifyMe(title, message, picture) {
                // Disabled for now
                return;
            },
            check() {
                // Disable notifications for now
                return;
            }
        };

tnt.core.options = {
            init() {
                if (tnt.settings.get("version") !== tnt.version) {
                    tnt.settings.initDefaults();
                }
                tnt.ui.showOptionsDialog();
            }
        };
