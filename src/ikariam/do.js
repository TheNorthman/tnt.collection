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

        // Method 0: the call Ikariam's own city dropdown makes (recorded 2026-12-07):
        // action=header&function=changeCurrentCity&cityId=<target>&oldView=<view>&islandX=0&islandY=0&backgroundView=<view>.
        // ajaxHandlerCall adds actionRequest, currentCityId (the city we are in), templateView and ajax=1 itself,
        // so the page and open dialogs update in place.
        try {
            if (typeof ajaxHandlerCall === 'function') {
                const view = (typeof ikariam !== 'undefined' && ikariam.backgroundView && ikariam.backgroundView.id) || 'city';
                ajaxHandlerCall(`?action=header&function=changeCurrentCity&oldView=${view}&cityId=${cityId}&islandX=0&islandY=0&backgroundView=${view}`);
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
// Open (or refresh) one of the game's own floating windows with our HTML (the way IkaTweaks does).
// `id` becomes the window id (#<id>_c); `html` is the mainview content. Returns true when it was shown.
function openGameWindow(id, html) {
    try {
        const responder = (ikariam.controller && ikariam.controller.ajaxResponder) || ikariam.getClass(ajax.Responder);
        responder.changeHTML([id, html], true);
        if (ikariam.controller && ikariam.controller.adjustSizes) setTimeout(ikariam.controller.adjustSizes, 500);
        return true;
    } catch (e) {
        return false;
    }
}

// Let the game restyle plain checkboxes and drop-downs inside a window we just opened.
function skinGameControls() {
    try {
        ikariam.controller.replaceCheckboxes();
        ikariam.controller.replaceDropdownMenus();
    } catch (e) { /* plain controls still work */ }
}

tnt.ikariam.do = {
    window: {
        // Show a game window with the given mainview HTML. Command names go on the bus like the other commands.
        // Ask the game to resize its windows to their content (call after folding sections or switching tabs).
        refit() {
            try { ikariam.controller.adjustSizes(); return true; } catch (e) { return false; }
        },
        show(id, html) {
            const ok = typeof id === 'string' && id !== '' && typeof html === 'string' && openGameWindow(id, html);
            if (ok) skinGameControls();
            issue(ok ? 'issued' : 'failed', { command: 'window.show', id });
            return ok;
        }
    },
    building: {
        // Open a building's own dialog (the game call behind a click on the building in the city view). In another city the game
        // is switched there first and the dialog opens once that city is current. Returns true when it was started.
        open(cityId, position, view) {
            const id = Number(cityId), pos = Number(position);
            if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(pos) || pos < 0 || typeof view !== 'string' || !/^[A-Za-z]+$/.test(view)) {
                issue('rejected', { command: 'building.open', reason: 'invalid-input' });
                return false;
            }
            const done_ = (name) => { issue(name, { command: 'building.open', cityId: id, position: pos, view }); return name === 'issued'; };
            // The building's own link in the city view (its click makes the exact call the game makes for a real click, with the window
            // layout it needs when no dialog is open). After a city switch the page redraws first: wait until the link shows and does
            // not name another city, then click it. Only when it never shows, fall back to the plain call.
            const findLink = () => {
                const link = typeof document !== 'undefined' ? document.querySelector(`#js_CityPosition${pos}Link`) : null;
                if (!link || typeof link.click !== 'function') return null;
                const named = /[?&]cityId=(\d+)/.exec(String(link.href || (link.getAttribute && link.getAttribute('href')) || ''));
                return named && Number(named[1]) !== id ? null : link;
            };
            const show = (tries = 0, patient = false) => {
                try {
                    const link = findLink();
                    if (link) { link.click(); return done_('issued'); }
                    if (patient && tries < 25) { setTimeout(() => show(tries + 1, true), 200); return true; }
                    ajaxHandlerCall(`?view=${view}&cityId=${id}&position=${pos}&backgroundView=city`);
                    return done_('issued');
                } catch (e) { return done_('failed'); }
            };
            const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
            if (current === null || current === id) return show();
            if (!tnt.ikariam.do.city.switchTo(id)) return false;
            let off = null, timer = null;
            const done = () => { if (off) off(); if (timer) clearTimeout(timer); off = timer = null; };
            off = tnt.core.bus.on('ikariam:city.changed', (e) => {
                if (e.payload?.cityId !== id) return;
                done();
                setTimeout(() => show(0, true), 600);     // let the game start drawing the new city first
            });
            timer = setTimeout(done, 10000);  // the switch never arrived: give up quietly
            return true;
        }
    },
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
