import { tnt } from '../../core/tnt.js';
// layoutKeeper.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Gets the current layout from Ikariam model + DOM.
tnt.utils.getCurrentLayout = function () {
        const safeNum = (value) => {
            if (typeof value === 'string' && value.endsWith('px')) {
                value = value.slice(0, -2);
            }
            const parsed = Number.parseFloat(value);
            return Number.isFinite(parsed) ? parsed : null;
        };

        const layout = {
            citymap: {
                top: safeNum($('#worldmap').css('top')), 
                left: safeNum($('#worldmap').css('left')),
                zoom: Number.isFinite(ikariam?.worldview_scale_city) ? ikariam.worldview_scale_city : null
            },
            mainbox: {
                x: Number.isFinite(ikariam?.mainbox_x) ? ikariam.mainbox_x : null,
                y: Number.isFinite(ikariam?.mainbox_y) ? ikariam.mainbox_y : null,
                z: Number.isFinite(ikariam?.mainbox_z) ? ikariam.mainbox_z : null
            },
            sidebar: {
                x: Number.isFinite(ikariam?.sidebar_x) ? ikariam.sidebar_x : null,
                y: Number.isFinite(ikariam?.sidebar_y) ? ikariam.sidebar_y : null,
                z: Number.isFinite(ikariam?.sidebar_z) ? ikariam.sidebar_z : null
            }
        };

        // Prefer templateView if available and values are not auto.
        if (ikariam?.templateView?.mainbox?.boxRoot) {
            const mainRoot = ikariam.templateView.mainbox.boxRoot[0] || ikariam.templateView.mainbox.boxRoot;
            if (mainRoot?.style) {
                layout.mainbox.x = safeNum(mainRoot.style.left) ?? layout.mainbox.x;
                layout.mainbox.y = safeNum(mainRoot.style.right) ?? layout.mainbox.y;
                layout.mainbox.z = safeNum(mainRoot.style.top) ?? layout.mainbox.z;
            }
        }

        if (ikariam?.templateView?.sidebar?.boxRoot) {
            const sidebarRoot = (ikariam.templateView.sidebar.boxRoot[0] || ikariam.templateView.sidebar.boxRoot);
            if (sidebarRoot?.style) {
                layout.sidebar.x = safeNum(sidebarRoot.style.left) ?? layout.sidebar.x;
                layout.sidebar.y = safeNum(sidebarRoot.style.right) ?? layout.sidebar.y;
                layout.sidebar.z = safeNum(sidebarRoot.style.top) ?? layout.sidebar.z;
            }
        }

        // Ensure x/y/z are numeric or null
        const coerce = (obj) => ({
            x: Number.isFinite(obj.x) ? obj.x : null,
            y: Number.isFinite(obj.y) ? obj.y : null,
            z: Number.isFinite(obj.z) ? obj.z : null
        });
        layout.mainbox = coerce(layout.mainbox);
        layout.sidebar = coerce(layout.sidebar);

        return layout;
    };

tnt.utils.persistCurrentLayout = function () {
        const layoutPrefs = tnt.settings.getLayoutPrefs();
        if (!layoutPrefs || !layoutPrefs.maintainLayout) return;

        const layout = this.getCurrentLayout();
        layoutPrefs.layout = layout;
        layoutPrefs.url = window.location.href;
        tnt.settings.setLayoutPrefs(layoutPrefs);
    };

// Applies user-defined layout preferences to the city view using inline styles.
    // Only applies if layout maintenance is enabled and layout data is available.
tnt.utils.applyLayoutDirectly = function () {
        const layoutPrefs = tnt.settings.getLayoutPrefs();
        const layout = layoutPrefs.layout;

        if (!layoutPrefs || !layoutPrefs.maintainLayout || !layout) return;

        // City map coordinates + transform
        if (layout.citymap) {
            const { top, left, zoom } = layout.citymap;
            $('#worldmap').css({
                top: Number.isFinite(top) ? `${top}px` : $('#worldmap').css('top'),
                left: Number.isFinite(left) ? `${left}px` : $('#worldmap').css('left'),
                transform: `scale(${Number.isFinite(zoom) ? zoom : (ikariam.worldview_scale_city || 1)})`
            });

            if (Number.isFinite(layout.citymap.top)) ikariam.worldview_scroll_top_city = layout.citymap.top;
            if (Number.isFinite(layout.citymap.left)) ikariam.worldview_scroll_left_city = layout.citymap.left;
            if (Number.isFinite(layout.citymap.zoom)) ikariam.worldview_scale_city = layout.citymap.zoom;
        }

        // Mainbox layout
        if (layout.mainbox) {
            const m = layout.mainbox;
            if (Number.isFinite(m.x)) ikariam.mainbox_x = m.x;
            if (Number.isFinite(m.y)) ikariam.mainbox_y = m.y;
            if (Number.isFinite(m.z)) ikariam.mainbox_z = m.z;

            if (ikariam.templateView?.mainbox?.boxRoot) {
                const root = ikariam.templateView.mainbox.boxRoot[0] || ikariam.templateView.mainbox.boxRoot;
                if (root && root.style) {
                    if (Number.isFinite(m.x)) root.style.left = `${m.x}px`;
                    root.style.right = Number.isFinite(m.y) ? `${m.y}px` : 'auto';
                    if (Number.isFinite(m.z)) root.style.top = `${m.z}px`;
                }
            }
        }

        // Sidebar layout
        if (layout.sidebar) {
            const s = layout.sidebar;
            if (Number.isFinite(s.x)) ikariam.sidebar_x = s.x;
            if (Number.isFinite(s.y)) ikariam.sidebar_y = s.y;
            if (Number.isFinite(s.z)) ikariam.sidebar_z = s.z;

            if (ikariam.templateView?.sidebar?.boxRoot) {
                const root = ikariam.templateView.sidebar.boxRoot[0] || ikariam.templateView.sidebar.boxRoot;
                if (root && root.style) {
                    if (Number.isFinite(s.x)) root.style.left = `${s.x}px`;
                    root.style.right = 'auto';
                    if (Number.isFinite(s.z)) root.style.top = `${s.z}px`;
                }
            }        }

        tnt.utils.persistCurrentLayout();
    };
