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

// Minimize and city switcher live in the corner cell: put that button row on the same top and height as the table's first
// (category) row so it is centered vertically. The four table buttons go into the "City" cell of the second row, floated right.
tnt.events.alignControls = function () {
    const $controls = $('.tnt_external_controls');
    const $views = $('.tnt_view_buttons');
    const $table = $('#tnt_info_resources table:visible').first();
    if (!$controls.length || !$table.length) return;
    const parent = $controls.offsetParent().offset() || { top: 0, left: 0 };
    const $row = $table.find('tr.tnt_category_header').first();
    if ($row.outerHeight() > 0) $controls.css({ top: `${$row.offset().top - parent.top}px`, height: `${$row.outerHeight()}px` });
    const $city = $table.find('tr.tnt_subcategory_header th').first();
    if ($views.length && $city.outerHeight() > 0) {
        $views.css({ top: `${$city.offset().top - parent.top}px`, left: `${$city.offset().left - parent.left}px`, width: `${$city.outerWidth()}px`, height: `${$city.outerHeight()}px` });
    }
};

tnt.events.showViewQuiet(current); }
    views.forEach(v => {
        const empty = v !== 'resources' && $(`#tnt_info_${v}_content`).html() === '';
        $(`.tnt_view_${v}`).toggle(!empty).toggleClass('active', v === current);
    });
    tnt.events.alignControls();
};

// Minimize and city switcher live in the corner cell: put that button row on the same top and height as the table's first
// (category) row so it is centered vertically. The four table buttons go into the "City" cell of the second row, floated right.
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
