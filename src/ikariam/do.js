import { tnt } from '../core/tnt.js';
// do.js: the commands layer (restructure step 7). The only place that makes the game DO something
// (switch city, ...). Modules call tnt.ikariam.do.*; nothing else may talk to the game's own functions.
// Each command validates its input, returns true/false (never throws) and says what it did on the bus.

// Attempts to switch to the specified city using several fallback methods (moved unchanged from legacy-commands.js).
// Tries AJAX, dropdown, and direct URL navigation for maximum compatibility.
function switchToCity(cityId) {
        // tntConsole.log('[TNT] Utils switching to city:', cityId);

        // Try multiple methods to switch cities
        let switchSuccess = false;

        // Method 0: the same ajax call Ikariam's own city dropdown makes (recorded 2026-12-06): the page updates in
        // place, open dialogs stay open. The game adds actionRequest and ajax=1 itself.
        try {
            if (typeof ajaxHandlerCall === 'function') {
                const w = typeof window !== 'undefined' ? window : {};
                const px = (v, d) => `${Math.round(Number(v) || d)}px`;
                const view = (typeof ikariam !== 'undefined' && ikariam.backgroundView && ikariam.backgroundView.id) || 'city';
                const q = `?view=updateGlobalData&cityId=${cityId}&currentCityId=${cityId}&oldBackgroundView=${view}`
                    + `&containerWidth=${px(w.innerWidth, 1280)}&containerHeight=${px(w.innerHeight, 720)}`
                    + `&worldviewWidth=${px(w.innerWidth, 1280)}&worldviewHeight=${px(w.innerHeight, 720)}`
                    + `&backgroundView=${view}`;
                ajaxHandlerCall(q);
                return true;
            }
        } catch (e) {
            // fall through to the older methods
        }

        // Method 1: Direct ajaxHandlerCall (most reliable)
        try {
            if (typeof ajaxHandlerCall === 'function') {
                // console.log('[TNT] Utils using ajaxHandlerCall method');
                ajaxHandlerCall(`?view=city&cityId=${cityId}`);
                switchSuccess = true;
                return true;
            }
        } catch (e) {
            // console.log('[TNT] Utils ajaxHandlerCall failed:', e.message);
        }

        // Method 2: Try to find and trigger the city select dropdown change
        try {
            const $citySelect = $('#js_GlobalMenu_citySelect');
            if ($citySelect.length > 0) {
                // console.log('[TNT] Utils using city select dropdown method');
                $citySelect.val(cityId).trigger('change');
                switchSuccess = true;
                return true;
            }
        } catch (e) {
            // console.log('[TNT] Utils city select dropdown failed:', e.message);
        }

        // Method 3: Try the dropdown li click with more specific targeting
        try {
            const $cityOption = $(`#dropDown_js_citySelectContainer li[selectValue="${cityId}"]`);
            if ($cityOption.length > 0) {
                // console.log('[TNT] Utils using improved dropdown click method');

                // Get the select element that the dropdown controls
                const $select = $('#js_GlobalMenu_citySelect, #citySelect');
                if ($select.length > 0) {
                    // Update the select value first
                    $select.val(cityId);

                    // Then trigger the change event
                    $select.trigger('change');

                    // Also trigger a click on the option for good measure
                    $cityOption.trigger('click');

                    switchSuccess = true;
                    return true;
                }
            }
        } catch (e) {
            // console.log('[TNT] Utils improved dropdown method failed:', e.message);
        }

        // Method 4: Direct URL navigation (fallback)
        if (!switchSuccess) {
            // console.log('[TNT] Utils using URL navigation fallback');
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.set('cityId', cityId);
            currentUrl.searchParams.set('currentCityId', cityId);
            window.location.href = currentUrl.toString();
            return true;
        }

        return false;
    }

const issue = (name, payload) => tnt.core.bus.emit(`ikariam:command.${name}`, payload, 'ikariam');

tnt.ikariam = tnt.ikariam || {};
tnt.ikariam.do = {
    city: {
        // Switch the game to one of the player's cities. Returns true when a switch was started.
        switchTo(cityId) {
            const id = Number(cityId);
            if (!Number.isInteger(id) || id <= 0) { issue('rejected', { command: 'city.switchTo', reason: 'invalid-id' }); return false; }
            try {
                const ok = switchToCity(id) === true;
                issue(ok ? 'issued' : 'failed', { command: 'city.switchTo', cityId: id });
                return ok;
            } catch (e) {
                issue('failed', { command: 'city.switchTo', cityId: id });
                return false;
            }
        }
    }
};
