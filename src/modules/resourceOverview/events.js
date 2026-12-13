import { tnt } from '../../core/tnt.js';
// events.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Event module - handles all event bindings and interactions
tnt.events.attachButtonEvents = function () {
        // Attach event handlers for minimize/maximize
        $('.tnt_panel_minimize_btn').off('click').on('click', function () {
            const $panel = $('#tnt_info_resources');
            const $btn = $(this);

            if ($panel.hasClass('minimized')) {
                $panel.removeClass('minimized');
                $btn.removeClass('tnt_foreward').addClass('tnt_back');
            } else {
                $panel.addClass('minimized');
                $btn.removeClass('tnt_back').addClass('tnt_foreward');
            }
        });

        // The toggle button cycles through the panels: resources, buildings, army, navy (a panel switched off in the options is skipped)
        $('.tnt_table_toggle_btn').off('click').on('click', function () {
            const ids = ['#tnt_info_resources_content', '#tnt_info_buildings_content', '#tnt_info_army_content', '#tnt_info_navy_content']
                .filter(id => $(id).length && $(id).html() !== '');
            const at = ids.findIndex(id => $(id).is(':visible'));
            const next = ids[(at + 1) % ids.length];
            ids.forEach(id => $(id).toggle(id === next));
            $(this).toggleClass('active', next !== ids[0]);
        });

        // Attach event handlers for refresh button. citySwitcher.start() will handle the refresh logic
        $('.tnt_refresh_btn').off('click').on('click', function () {
            tnt.citySwitcher.start();
        });
    };
