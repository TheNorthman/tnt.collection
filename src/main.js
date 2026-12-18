// Entry point. The import order below is the load order of the old concatenated build.
// Each file attaches itself to `tnt`; nothing runs until start.js calls tnt.core.init().

// core
import './core/console.js';
import './core/templates.js';
import './core/tnt.js';
import './core/settings.js';
import './core/data.js';
import './core/bootstrap.js';
import './core/storage.js';
import './core/debug-wrapper.js';
import './core/registry.js';
import './core/options-ui.js';
import './core/bus.js';
import './core/store.js';
import './core/modules.js';
// shared
import './shared/util.js';
// ikariam
import './ikariam/static/buildings.js';
import './ikariam/hook.js';
import './ikariam/normalize.js';
import './ikariam/observer.js';
import './ikariam/hook-observe.js';
import './ikariam/get.js';
import './ikariam/legacy-api.js';
import './ikariam/legacy-scan.js';
import './ikariam/do.js';
import './ikariam/legacy-commands.js';
// modules
import './modules/uiTweaks/uiTweaks.js';
import './modules/viewTweaks/viewTweaks.js';
import './modules/islandInfo/islandInfo.js';
import './modules/layoutKeeper/layoutKeeper.js';
import './modules/resourceOverview/dataCollector.js';
import './modules/resourceOverview/utils.js';
import './modules/resourceOverview/events.js';
import './modules/resourceOverview/tableBuilder.js';
import './modules/cityOrder/cityOrder.js';
import './modules/shipping/shipping.js';
import './modules/citySwitcher/citySwitcher.js';
import './modules/tooltip/templates.js';
import './modules/tooltip/tooltip.js';
import './modules/tooltip/cellTips.js';
// debug (always included, as in the old build) and start
import './core/debug/debug.js';
import './core/start/start.js';
