import { tnt } from './tnt.js';
import { TNT_BUILDING_DEFINITIONS } from '../ikariam/static/buildings.js';
// settings.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Settings module - manage user settings
tnt.settings = {
        // Get setting with default value from new storage structure
        get(key, defaultValue = null) {
            return tnt.data.storage.settings?.[key] ?? defaultValue;
        },

        // True when a value has been stored for the key (get() cannot tell, it returns its default for a missing key)
        has(key) {
            return tnt.data.storage.settings?.[key] !== undefined;
        },

        // Default for the simple on/off settings (see initDefaults)
        defaultFor(key) {
            return this.defaults()[key];
        },

        // Set setting value in new storage structure
        set(key, value) {
            if (!tnt.data.storage.settings) {
                tnt.data.storage.settings = {};
            }
            tnt.data.storage.settings[key] = value;
            tnt.core.storage.save();
        },

        // Toggle boolean setting
        toggle(key) {
            const current = this.get(key, this.defaultFor(key) ?? false);
            this.set(key, !current);
            return !current;
        },

        // Get persistent per-building max-level (editable by user)
        getMaxedLvl(buildingType) {
            if (!tnt.data.storage.settings) return 0;
            const maxed = tnt.data.storage.settings.maxedLvl || {};
            if (buildingType === 'palaceOrColony') {
                // derived from the two real buildings (an old stored palaceOrColony value is ignored)
                if (!this.isMaxCustom('palaceOrColony')) return this.highestBuildingLevel(['palace', 'palaceColony']) || Math.max(this.getMaxedLvl('palace'), this.getMaxedLvl('palaceColony'));
                const p = this.getMaxedLvl('palace');
                const c = this.getMaxedLvl('palaceColony');
                return Math.max(p, c);
            }

            if (maxed && typeof maxed[buildingType] !== 'undefined' && maxed[buildingType] !== null) {
                const parsed = parseInt(maxed[buildingType], 10);
                if (!isNaN(parsed) && parsed >= 0) return parsed;
            }

            // No own number: "Highest building level" = the highest combined level any of the towns has reached (what a town of this
            // account can be brought to); the game's own highest level only while no town has been seen with the building.
            if (!this.isMaxCustom(buildingType)) {
                const seen = this.highestBuildingLevel([buildingType]);
                if (seen > 0) return seen;
            }
            const def = TNT_BUILDING_DEFINITIONS.find(b => b.key === buildingType);
            return def && def.maxedLvl ? def.maxedLvl : 0;
        },

        // Highest combined level (sum over the listed building types in one town) over all stored towns; 0 when none has it.
        highestBuildingLevel(types) {
            let best = 0;
            for (const c of Object.values(tnt.data.storage.city || {})) {
                const b = c && c.buildings;
                if (!b) continue;
                let sum = 0;
                for (const t of types) for (const x of (Array.isArray(b[t]) ? b[t] : [])) sum += parseInt(x.level, 10) || 0;
                if (sum > best) best = sum;
            }
            return best;
        },

        // Red-background limit per resource (wood, wine, marble, crystal, sulfur): the cell turns red below this amount.
        defaultMinLimit(res) {
            return res === 'wood' || res === 'wine' ? 100000 : 50000;
        },

        getMinLimit(res) {
            const v = parseInt(tnt.data.storage.settings?.minLimits?.[res], 10);
            return !isNaN(v) && v >= 0 ? v : this.defaultMinLimit(res);
        },

        // empty or default value removes the override
        setMinLimit(res, value) {
            if (!tnt.data.storage.settings) tnt.data.storage.settings = {};
            const limits = tnt.data.storage.settings.minLimits || (tnt.data.storage.settings.minLimits = {});
            const parsed = parseInt(value, 10);
            if (value === '' || isNaN(parsed) || parsed < 0 || parsed === this.defaultMinLimit(res)) delete limits[res];
            else limits[res] = parsed;
            tnt.core.storage.save();
        },

        // Config mode shows "Highest building level" (highest combined level of any town, no override) or "Custom" (own number) per column.
        // Custom is on while an override is stored, or while the user picked it (flag in maxedMode, so a custom value equal to the
        // default, which is stored as no override, still shows as Custom).
        isMaxCustom(buildingType) {
            const st = tnt.data.storage.settings || {};
            const keys = buildingType === 'palaceOrColony' ? ['palace', 'palaceColony'] : [buildingType];
            return keys.some(k => (st.maxedMode || {})[k] === 'custom' || (st.maxedLvl || {})[k] !== undefined);
        },
        setMaxMode(buildingType, mode) {
            if (!tnt.data.storage.settings) tnt.data.storage.settings = {};
            const st = tnt.data.storage.settings;
            const keys = buildingType === 'palaceOrColony' ? ['palace', 'palaceColony'] : [buildingType];
            st.maxedMode = st.maxedMode || {};
            if (mode === 'custom') {
                // start from the number the column uses now, stored even when it equals the game's own level
                const now = this.getMaxedLvl(buildingType);
                st.maxedLvl = st.maxedLvl || {};
                keys.forEach(k => { st.maxedMode[k] = 'custom'; if (now > 0 && st.maxedLvl[k] === undefined) st.maxedLvl[k] = now; });
                tnt.core.storage.save();
                return;
            }
            keys.forEach(k => { delete st.maxedMode[k]; });
            this.resetMaxedLvl(buildingType);   // saves
        },

        resetMaxedLvl(buildingType) {
            if (!tnt.data.storage.settings || !tnt.data.storage.settings.maxedLvl) return;
            const maxed = tnt.data.storage.settings.maxedLvl;
            if (buildingType === 'palaceOrColony') {
                delete maxed.palace;
                delete maxed.palaceColony;
                delete maxed.palaceOrColony;
            } else {
                delete maxed[buildingType];
            }
            tnt.core.storage.save();
        },

        setMaxedLvl(buildingType, value) {
            if (!tnt.data.storage.settings) {
                tnt.data.storage.settings = {};
            }
            if (!tnt.data.storage.settings.maxedLvl) {
                tnt.data.storage.settings.maxedLvl = {};
            }

            // empty means reset to default
            if (value === '' || value === null || typeof value === 'undefined') {
                this.resetMaxedLvl(buildingType);
                return;
            }

            const parsed = parseInt(value, 10);
            if (isNaN(parsed) || parsed < 0) {
                this.resetMaxedLvl(buildingType);
                return;
            }
            // The merged palace column sets both real buildings; it has no value of its own.
            if (buildingType === 'palaceOrColony') {
                this.setMaxedLvl('palace', parsed);
                this.setMaxedLvl('palaceColony', parsed);
                return;
            }
            // Remove the override only when it equals the built-in default (not the current value)
            const builtIn = TNT_BUILDING_DEFINITIONS.find(b => b.key === buildingType);
            if (parsed === (builtIn && builtIn.maxedLvl ? builtIn.maxedLvl : 0)) {
                this.resetMaxedLvl(buildingType);
                return;
            }
            tnt.data.storage.settings.maxedLvl[buildingType] = parsed;
            tnt.core.storage.save();
        },

        // Get layout preferences
        getLayoutPrefs() {
            return this.get("layoutPrefs", {
                maintainLayout: false,
                url: "",
                layout: null
            });
        },

        // Set layout preferences
        setLayoutPrefs(prefs) {
            this.set("layoutPrefs", prefs);
        },

        // Clear layout preferences
        clearLayoutPrefs() {
            this.set("layoutPrefs", {
                maintainLayout: false,
                url: "",
                layout: null
            });
        },

        // Parse Ikariam URL and extract layout parameters
        parseLayoutFromUrl(url) {
            try {
                const urlObj = new URL(url);
                const params = urlObj.searchParams;

                // Extract layout parameters
                const layout = {
                    citymap: {},
                    mainbox: {},
                    sidebar: {}
                };

                // City map (offsets and zoom)
                const cityTop = params.get('cityTop');
                const cityLeft = params.get('cityLeft');
                const cityWorldviewScale = params.get('cityWorldviewScale');
                if (cityTop) layout.citymap.top = parseInt(cityTop.replace('px', ''));
                if (cityLeft) layout.citymap.left = parseInt(cityLeft.replace('px', ''));
                if (cityWorldviewScale) layout.citymap.zoom = parseFloat(cityWorldviewScale);

                // Mainbox parameters
                const mainboxX = params.get('mainbox_x');
                const mainboxY = params.get('mainbox_y');
                const mainboxZ = params.get('mainbox_z');
                if (mainboxX) layout.mainbox.x = parseInt(mainboxX);
                if (mainboxY) layout.mainbox.y = parseInt(mainboxY);
                if (mainboxZ) layout.mainbox.z = parseInt(mainboxZ);

                // Sidebar parameters
                const sidebarX = params.get('sidebar_x');
                const sidebarY = params.get('sidebar_y');
                const sidebarZ = params.get('sidebar_z');
                if (sidebarX) layout.sidebar.x = parseInt(sidebarX);
                if (sidebarY) layout.sidebar.y = parseInt(sidebarY);
                if (sidebarZ) layout.sidebar.z = parseInt(sidebarZ);

                return layout;
            } catch (e) {
                tnt.core.debug.warn('TNT: Failed to parse layout URL: ' + e.message, 3);
                return null;
            }
        },

        // Get all resource display settings
        getResourceDisplaySettings() {
            return {
                showResources: this.get("cityShowResources", true),
                // the views the tables show in (Ronny, 2027-01-01): town, island, world
                showInTown: this.get("tablesInTown", true),
                showInIsland: this.get("tablesInIsland", false),
                showInWorld: this.get("tablesInWorld", false),
                showTownHall: this.get("cityShowTownHall", true),
                showPalace: this.get("cityShowPalace", false),
                showPopulation: this.get("cityShowResourcesPorpulation", true),
                showCitizens: this.get("cityShowResourcesCitizens", true),
                showGold: this.get("cityShowResourcesGold", true),
                showScientists: this.get("cityShowScientists", true),
                showHappiness: this.get("cityShowHappiness", true),
                showSpecialty: this.get("cityShowSpecialty", true),
                specialtyPosition: (() => { const p = parseInt(this.get("cityShowSpecialtyPosition", 10), 10); return Number.isInteger(p) && p >= 0 && p <= 16 ? p : 10; })(),
                showWood: this.get("cityShowResourcesWoods", true),
                showWine: this.get("cityShowResourcesWine", true),
                showMarble: this.get("cityShowResourcesMarble", true),
                showCrystal: this.get("cityShowResourcesCrystal", true),
                showSulfur: this.get("cityShowResourcesSulfur", true),
                showMilitaryUnits: this.get("cityShowMilitaryUnits", true),
                showNavy: this.get("cityShowNavy", true),
                showResourcesTable: this.get("cityShowResourcesTable", true),
                showBuildingsTable: this.get("cityShowBuildingsTable", true),
                showArmy: this.get("cityShowArmy", true),
                showFleet: this.get("cityShowFleet", true),
                showMines: this.get("cityShowMines", true),
                showTransport: this.get("cityShowTransport", true),
                showTransportBuildings: this.get("cityShowTransportBuildings", true),
                showTransportMilitary: this.get("cityShowTransportMilitary", true)
            };
        },

        // Get all feature settings
        getFeatureSettings() {
            return {
                removePremiumOffers: this.get("allRemovePremiumOffers", true),
                removeFooterNavigation: this.get("allRemoveFooterNavigation", true),
                changeNavigationCoord: this.get("allChangeNavigationCoord", true),
                showCityLvl: this.get("islandShowCityLvl", true),
                removeFlyingShop: this.get("cityRemoveFlyingShop", true),
                removeBirds: this.get("cityRemoveBirds", true),
                removeFlagAnimations: this.get("cityRemoveFlagAnimations", false),
                removeWaterAnimations: this.get("cityRemoveWaterAnimations", false),
                removeWalkers: this.get("cityRemoveWalkers", false),
                removeSeaCreatures: this.get("cityRemoveSeaCreatures", false),
                muteCinema: this.get("allMuteCinema", true),
                notificationAdvisors: this.get("notificationAdvisors", true),
                notificationSound: this.get("notificationSound", true)
            };
        },

        // Validate if URL is a valid Ikariam URL
        isValidIkariamUrl(url) {
            try {
                const urlObj = new URL(url);
                return urlObj.hostname.includes('ikariam') &&
                    urlObj.hostname.includes('gameforge.com');
            } catch (e) {
                return false;
            }
        },

        defaults() {
            return {
                "allRemovePremiumOffers": true,
                "allRemoveFooterNavigation": true,
                "allChangeNavigationCoord": true,
                "allMuteCinema": true,
                "islandShowCityLvl": true,
                "cityRemoveFlyingShop": true,
                "cityRemoveBirds": true,
                "cityRemoveFlagAnimations": false,
                "cityRemoveWaterAnimations": false,
                "cityRemoveWalkers": false,
                "cityRemoveSeaCreatures": false,
                "cityShowResources": true,
                "cityShowResourcesPorpulation": true,
                "cityShowResourcesCitizens": true,
                "cityShowResourcesGold": true,
                "cityShowScientists": true,
                "cityShowHappiness": true,
                "cityShowSpecialty": true,
                "cityShowSpecialtyPosition": 10,
                "cityShowResourcesWoods": true,
                "cityShowResourcesWine": true,
                "cityShowResourcesMarble": true,
                "cityShowResourcesCrystal": true,
                "cityShowResourcesSulfur": true,
                "cityShowMilitaryUnits": true,
                "cityShowNavy": true,
                "cityShowArmy": true,
                "cityShowFleet": true,
                "cityShowMines": true,
                "cityShowTransport": true,
                "cityShowTransportBuildings": true,
                "cityShowTransportMilitary": true,
                "notificationAdvisors": true,
                "notificationSound": true,
                "citySwitcherActive": false,
                "citySwitcherStartCity": null,
                "citySwitcherVisited": [],
                "debugEnabled": true,
                "layoutPrefs": {
                    maintainLayout: false,
                    url: "",
                    layout: null
                }
            };
        },

        // Initialize default settings - simplified without migration
        initDefaults() {
            const defaults = this.defaults();

            // Initialize defaults for any missing settings (get() returns null for a missing key, so use has())
            Object.entries(defaults).forEach(([key, defaultValue]) => {
                if (!this.has(key)) {
                    this.set(key, defaultValue);
                }
            });

            // Ensure maxedLvl mapping exists
            if (!this.get("maxedLvl")) {
                this.set("maxedLvl", {});
            }

            this.set("version", tnt.version);
        }
    };
