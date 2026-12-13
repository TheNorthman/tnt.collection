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

        // One button per table: resources, buildings, army, navy
        $('.tnt_view_btn').off('click').on('click', function () {
            tnt.events.showView($(this).data('view'));
        });
        tnt.events.syncViewButtons();

        // Attach event handlers for refresh button. citySwitcher.start() will handle the refresh logic
        $('.tnt_refresh_btn').off('click').on('click', function () {
            tnt.citySwitcher.start();
        });
    };

// Show one of the tables (resources, buildings, army, navy) and mark its button.
tnt.events.showView = function (view) {
    ['resources', 'buildings', 'army', 'navy'].forEach(v => $(`#tnt_info_${v}_content`).toggle(v === view));
    tnt.events.syncViewButtons();
};

// Mark the button of the visible table; a table that is switched off (empty panel) loses its button.
tnt.events.syncViewButtons = function () {
    const views = ['resources', 'buildings', 'army', 'navy'];
    // own display value, not :visible: a minimized panel hides every table but the chosen one must stay chosen
    let current = views.find(v => $(`#tnt_info_${v}_content`).css('display') !== 'none') || 'resources';
    if ($(`#tnt_info_${current}_content`).html() === '') { current = 'resources'; tnt.events.showViewQuiet(current); }
    views.forEach(v => {
        const empty = v !== 'resources' && $(`#tnt_info_${v}_content`).html() === '';
        $(`.tnt_view_${v}`).toggle(!empty).toggleClass('active', v === current);
    });
    tnt.events.alignControls();
};

// The buttons live in the corner cell of the table: put the button row on the same top and height as the table's first
// (category) row so they are centered vertically in that cell, whatever height the row has.
tnt.events.alignControls = function () {
    const $controls = $('.tnt_external_controls');
    const $row = $('#tnt_info_resources table:visible tr.tnt_category_header').first();
    if (!$controls.length || !$row.length) return;
    const parent = $controls.offsetParent().offset();
    const top = $row.offset().top - (parent ? parent.top : 0);
    const height = $row.outerHeight();
    if (height > 0) $controls.css({ top: `${top}px`, height: `${height}px` });
};
tnt.events.showViewQuiet = function (view) {
    ['resources', 'buildings', 'army', 'navy'].forEach(v => $(`#tnt_info_${v}_content`).toggle(v === view));
};
