import { tnt } from '../../core/tnt.js';
// events.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Event module - handles all event bindings and interactions
const CLOSE_MARGIN = 100;   // px right of the panel's handles where a minimized panel stays open
tnt.events.attachButtonEvents = function () {
        // Attach event handlers for minimize/maximize
        // The button class is the truth: tnt_foreward = minimized (even while hover-expanded), tnt_back = maximized.
        $('.tnt_panel_minimize_btn').off('click').on('click', function () {
            const $panel = $('#tnt_info_resources');
            const $btn = $(this);
            clearTimeout(tnt.events._hoverTimer);

            if ($btn.hasClass('tnt_foreward')) {
                $panel.removeClass('minimized');
                $btn.removeClass('tnt_foreward').addClass('tnt_back');
            } else {
                $panel.addClass('minimized');
                $btn.removeClass('tnt_back').addClass('tnt_foreward');
            }
            tnt.settings.set('panelMinimized', $btn.hasClass('tnt_foreward'));
            tnt.events.alignControls();
        });

        // Minimized: hovering a City cell (first column of any of the four tables) expands the whole panel until the
        // mouse has left the panel (and its buttons) altogether.
        const isMin = () => $('.tnt_panel_minimize_btn').first().hasClass('tnt_foreward');
        // native matches(':hover'): the bundled jQuery 1.12 (Sizzle) does not know :hover and throws
        const inside = () => $('#tnt_info_resources, .tnt_external_controls, .tnt_view_buttons').toArray().some(el => el.matches(':hover'));
        $(document).off('mouseover.tntHover').on('mouseover.tntHover', '#tnt_info_resources table td:first-child, #tnt_info_resources table th:first-child', function () {
            if (!isMin()) return;
            clearTimeout(tnt.events._hoverTimer);
            $('#tnt_info_resources').removeClass('minimized');
            tnt.events.alignControls();
        });
        // The view buttons and the other controls count as the panel too: hovering them expands it, so the previewed table shows.
        $(document).off('mouseover.tntHoverBtn').on('mouseover.tntHoverBtn', '.tnt_external_controls, .tnt_view_buttons, .tnt_view_btn', function () {
            if (!isMin()) return;
            clearTimeout(tnt.events._hoverTimer);
            if ($('#tnt_info_resources').hasClass('minimized')) {
                $('#tnt_info_resources').removeClass('minimized');
                tnt.events.alignControls();
            }
        });
        // just past the panel and its handles still counts (Ronny, 2027-01-01: overshooting an army button closed the list)
        const near = () => {
            const p = tnt.events._pointer;
            if (!p) return false;
            const boxes = $('#tnt_info_resources, .tnt_fullstrip').toArray().map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
            if (!boxes.length) return false;
            const left = Math.min(...boxes.map(r => r.left)), right = Math.max(...boxes.map(r => r.right));
            const top = Math.min(...boxes.map(r => r.top)), bottom = Math.max(...boxes.map(r => r.bottom));
            return p.x >= left && p.x <= right + CLOSE_MARGIN && p.y >= top - 20 && p.y <= bottom + 20;
        };
        $(document).off('mouseleave.tntHover').on('mouseleave.tntHover', '#tnt_info_resources, .tnt_external_controls, .tnt_view_buttons', function () {
            if (!isMin()) return;
            clearTimeout(tnt.events._hoverTimer);
            tnt.events._hoverTimer = setTimeout(function wait() {
                if (!isMin() || inside()) return; // still inside (moved between table and buttons)
                // a right click menu of the panel is open (it lives outside the panel): stay until it is gone
                if (document.querySelector('.tnt_troopmenu') || near()) { tnt.events._hoverTimer = setTimeout(wait, 250); return; }
                $('#tnt_info_resources').addClass('minimized');
                tnt.events.alignControls();
            }, 250);
        });

        // After a page reload the browser sends no mouseover for a mouse that rests on the panel. So the last pointer position is
        // kept (sessionStorage, written on mouse move and on pagehide) and, when the panel starts minimized, tested right at init.
        if (!tnt.events._pointerTracked) {
            tnt.events._pointerTracked = true;
            const savePos = () => { const p = tnt.events._pointer; if (p) { try { sessionStorage.setItem('tnt_pointer', JSON.stringify(p)); } catch (e) { /* ignore */ } } };
            $(document).on('pointermove.tntPointer', function (ev) { tnt.events._pointer = { x: ev.clientX, y: ev.clientY }; });
            $(window).on('pagehide.tntPointer', savePos);
        }
        tnt.events.expandIfPointerOver = function () {
            if (!isMin() || !$('#tnt_info_resources').hasClass('minimized')) return;
            let p = tnt.events._pointer;
            if (!p) { try { p = JSON.parse(sessionStorage.getItem('tnt_pointer') || 'null'); } catch (e) { p = null; } }
            if (!p) return;
            const el = document.elementFromPoint(p.x, p.y);
            if (el && $(el).closest('#tnt_info_resources table td:first-child, #tnt_info_resources table th:first-child, #tnt_info_resources, .tnt_external_controls, .tnt_view_buttons').length) {
                $('#tnt_info_resources').removeClass('minimized');
                tnt.events.alignControls();
            }
        };
        // layout may still be settling: test now and again shortly after
        tnt.events.expandIfPointerOver();
        [300, 1000].forEach(ms => setTimeout(tnt.events.expandIfPointerOver, ms));

        // One button per table: resources, buildings, army, navy
        $('.tnt_view_btn').off('click').on('click', function () {
            if ($(this).hasClass('tnt_view_off')) return; // that table is switched off
            tnt.events.showView($(this).data('view'));
        });
        // Quick view: hovering a button shows that table, leaving it goes back to the chosen (saved) one
        $('.tnt_view_btn').off('mouseenter.tntPreview mouseleave.tntPreview')
            .on('mouseenter.tntPreview', function () {
                const v = $(this).data('view');
                if ($(`#tnt_info_${v}_content`).html() === '') return;
                tnt.events._preview = true;
                $('#tnt_info_resources').removeClass('minimized');
                tnt.events.showViewQuiet(v);
                tnt.events.alignControls();
            })
            .on('mouseleave.tntPreview', function () {
                tnt.events._preview = false;
                tnt.events.showViewQuiet(tnt.settings.get('activeView', 'resources'));
                tnt.events.syncViewButtons();
            });
        tnt.events.syncViewButtons();

        // Attach event handlers for refresh button. citySwitcher.start() will handle the refresh logic
        $('.tnt_refresh_btn').off('click').on('click', function () {
            tnt.citySwitcher.start();
        });
    };

// Show one of the tables (resources, buildings, army, navy) and mark its button.
tnt.events.showView = function (view) {
    tnt.settings.set('activeView', view); // remembered over page reloads
    ['resources', 'buildings', 'army', 'navy'].forEach(v => $(`#tnt_info_${v}_content`).toggle(v === view));
    tnt.events.syncViewButtons();
};

// Mark the button of the visible table; a table that is switched off (empty panel) keeps its button, dimmed.
tnt.events.syncViewButtons = function () {
    const views = ['resources', 'buildings', 'army', 'navy'];
    // restore the saved table (after a reload or when its content arrives later), unless a hover quick view is showing
    const saved = tnt.settings.get('activeView', 'resources');
    if (!tnt.events._preview && views.includes(saved) && $(`#tnt_info_${saved}_content`).html() !== '' && $(`#tnt_info_${saved}_content`).css('display') === 'none') {
        tnt.events.showViewQuiet(saved);
    }
    // own display value, not :visible: a minimized panel hides every table but the chosen one must stay chosen
    const filled = views.filter(v => $(`#tnt_info_${v}_content`).html() !== '');
    let current = views.find(v => $(`#tnt_info_${v}_content`).css('display') !== 'none') || 'resources';
    if ($(`#tnt_info_${current}_content`).html() === '' && filled.length) { current = filled[0]; tnt.events.showViewQuiet(current); }
    if (tnt.events._preview) current = saved; // the button mark follows the chosen table, not the quick view
    // quick jump list only (all tables off): no view buttons at all, there is nothing to switch between
    $('#tnt_info_resources').toggleClass('tnt_jumponly', $('#tnt_jump_table').length > 0);
    views.forEach(v => {
        const empty = $(`#tnt_info_${v}_content`).html() === '';
        $(`.tnt_view_${v}`).show().toggleClass('tnt_view_off', empty).toggleClass('active', v === current && !empty);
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

tnt.events.showViewQuiet = function (view) {
    ['resources', 'buildings', 'army', 'navy'].forEach(v => $(`#tnt_info_${v}_content`).toggle(v === view));
};
