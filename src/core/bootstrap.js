import { createPublicApi, publish } from './publicApi.js';
import { tnt } from './tnt.js';
// bootstrap.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

tnt.core.init = function () {
            // Set a data attribute on the body to indicate TNT is active, which can be used for CSS styling or other purposes
            document.body.dataset.tnt = "1";

            // Initialize our debug system first so any debug logs from storage initialization are captured
            if (tnt.debug && typeof tnt.debug.init === 'function') {
                tnt.debug.init();
            }
            // dev builds: start the profiler (wraps the tnt functions, jQuery and the bus); a no-op in release builds
            if (tnt.perf && typeof tnt.perf.install === 'function') tnt.perf.install();

            // We need to init the storage before anything else, so tnt.core.debug has its settings available
            tnt.core.storage.init();

            // Settings are available now: apply the saved debug on/off and level (debug.init ran before storage was loaded)
            if (tnt.debug && typeof tnt.debug.applySettings === 'function') tnt.debug.applySettings();
            // Dev report: live module state (probes are run when the report is copied; dev builds only)
            tnt.debug?.probe?.('modules', () => tnt.core.modules.list().map(m => `${m.id}: ${m.enabled ? 'on' : 'off'}`).join('\n'));

            // Log the initialization
            tnt.core.debug.log(`TNT Collection v${tnt.version} - Init...`, 3);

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

            // other userscripts, when switched on in Options (core/publicApi.js)
            if (tnt.settings.get('publicApi', false) === true) {
                try { publish(typeof unsafeWindow !== 'undefined' ? unsafeWindow : window, document, createPublicApi({ get: tnt.ikariam.get, is: tnt.ikariam.is, bus: tnt.core.bus, version: tnt.version, log: (m) => tnt.core.debug.log(m, 2) })); }
                catch (e) { tnt.core.debug.log(`The API for other scripts could not be offered: ${e && e.message}`, 1); }
            }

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
