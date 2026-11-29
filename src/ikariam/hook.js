import { tnt } from '../core/tnt.js';
// hook.js: the old ajax.Responder overrides (updateGlobalData, updateBackgroundData, changeView) are gone (restructure step 6).
// What they did now lives in modules/viewTweaks, driven by ikariam:* events from hook-observe.js (one parseResponse hook).
// `tnt.core.events.init()` stays as an empty call until step 9 removes it from bootstrap.js.
tnt.core.events = {
    init() {
        tnt.core.debug.log('[TNT] Responder overrides are replaced by the parseResponse hook (see hook-observe.js)', 2);
    }
};
