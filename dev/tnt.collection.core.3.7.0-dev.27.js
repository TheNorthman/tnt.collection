// TNT Collection core library 3.7.0-dev.27 (MIT, https://github.com/TheNorthman/tnt.collection). Loaded by the script with @require.
var tntCoreLib = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/library.js
  var library_exports = {};
  __export(library_exports, {
    files: () => files,
    version: () => version
  });

  // src/core/console.js
  var console_exports = {};
  __export(console_exports, {
    tntConsole: () => tntConsole
  });
  var tntConsole = Object.assign({}, window.console);

  // src/core/templates.js
  var templates_exports = {};
  __export(templates_exports, {
    TNT_STYLES: () => TNT_STYLES,
    template: () => template
  });
  var template = Object.freeze({
    resources: `
        <div id="tnt_info_resources">
            <div id="tnt_info_resources_content"></div>
            <div id="tnt_info_buildings_content" style="display:none;"></div>
            <div id="tnt_info_army_content" style="display:none;"></div>
            <div id="tnt_info_navy_content" style="display:none;"></div>
        </div>
    `
  });
  var TNT_STYLES = `
`;

  // src/core/tnt.js
  var tnt_exports = {};
  __export(tnt_exports, {
    tnt: () => tnt
  });
  var tnt = {
    version: GM_info.script.version,
    template,
    delay: (time) => new Promise((resolve) => setTimeout(resolve, time))
  };
  tnt.perf = { time: (name, fn) => fn(), quiet: (fn) => fn() };
  tnt.core = {};
  tnt.ui = {};
  tnt.utils = {};
  tnt.events = {};

  // src/core/settings.js
  var settings_exports = {};

  // src/ikariam/static/buildings.js
  var buildings_exports = {};
  __export(buildings_exports, {
    TNT_BUILDING_DEFINITIONS: () => TNT_BUILDING_DEFINITIONS,
    validBuildingTypes: () => validBuildingTypes
  });
  var TNT_BUILDING_DEFINITIONS = Object.freeze([
    // Government
    { key: "townHall", name: "Town Hall", viewName: "townHall", maxedLvl: 32, icon: "/cdn/all/both/img/city/townhall_l.png", buildingId: 0, helpId: 1, category: "government" },
    { key: "palace", name: "Palace", viewName: "palace", maxedLvl: 12, icon: "/cdn/all/both/img/city/palace_l.png", buildingId: 11, helpId: 1, category: "government" },
    { key: "palaceColony", name: "Governor's Residence", viewName: "palaceColony", maxedLvl: 12, icon: "/cdn/all/both/img/city/palaceColony_l.png", buildingId: 17, helpId: 1, category: "government" },
    { key: "embassy", name: "Embassy", viewName: "embassy", icon: "/cdn/all/both/img/city/embassy_l.png", buildingId: 12, helpId: 1, category: "government" },
    { key: "chronosForge", name: "Chronos' Forge", viewName: "chronosForge", maxedLvl: 4, icon: "/cdn/all/both/img/city/chronosForge_l.png", buildingId: 35, helpId: 1, category: "government" },
    // Resource storage
    { key: "warehouse", name: "Warehouse", viewName: "warehouse", maxedLvl: 24, icon: "/cdn/all/both/img/city/warehouse_l.png", buildingId: 7, helpId: 1, category: "trade" },
    { key: "dump", name: "Depot", viewName: "dump", maxedLvl: 24, icon: "/cdn/all/both/img/city/dump_l.png", buildingId: 29, helpId: 1, category: "trade" },
    // Trade & Diplomacy
    { key: "port", name: "Trading Port", viewName: "port", maxedLvl: 24, icon: "/cdn/all/both/img/city/port_l.png", buildingId: 3, helpId: 1, category: "trade" },
    { key: "dockyard", name: "Dockyard", viewName: "dockyard", maxedLvl: 3, icon: "/cdn/all/both/img/city/dockyard_l.png", buildingId: 33, helpId: 1, category: "trade" },
    { key: "marineChartArchive", name: "Sea Chart Archive", viewName: "marineChartArchive", maxedLvl: 18, icon: "/cdn/all/both/img/city/marinechartarchive_l.png", buildingId: 32, helpId: 1, category: "trade" },
    { key: "branchOffice", name: "Trading Post", viewName: "tradingPost", maxedLvl: 20, icon: "/cdn/all/both/img/city/branchoffice_l.png", buildingId: 13, helpId: 1, category: "trade" },
    // Culture & Research
    { key: "academy", name: "Academy", viewName: "academy", maxedLvl: 24, icon: "/cdn/all/both/img/city/academy_l.png", buildingId: 4, helpId: 1, category: "culture" },
    { key: "museum", name: "Museum", viewName: "museum", maxedLvl: 21, icon: "/cdn/all/both/img/city/museum_l.png", buildingId: 10, helpId: 1, category: "culture" },
    { key: "tavern", name: "Tavern", viewName: "tavern", maxedLvl: 32, icon: "/cdn/all/both/img/city/taverne_l.png", buildingId: 9, helpId: 1, category: "culture" },
    { key: "temple", name: "Temple", viewName: "temple", maxedLvl: 24, icon: "/cdn/all/both/img/city/temple_l.png", buildingId: 28, helpId: 1, category: "culture" },
    { key: "shrineOfOlympus", name: "Gods' Shrine", viewName: "shrineOfOlympus", maxedLvl: 20, icon: "/cdn/all/both/img/city/shrineOfOlympus_l.png", buildingId: 34, helpId: 1, category: "culture" },
    // Resource reducers
    { key: "carpentering", name: "Carpenter", viewName: "carpentering", maxedLvl: 50, icon: "/cdn/all/both/img/city/carpentering_l.png", buildingId: 23, helpId: 1, category: "resourceReducer" },
    { key: "architect", name: "Architect's Office", viewName: "architect", maxedLvl: 50, icon: "/cdn/all/both/img/city/architect_l.png", buildingId: 24, helpId: 1, category: "resourceReducer" },
    { key: "vineyard", name: "Wine Press", viewName: "vineyard", maxedLvl: 50, icon: "/cdn/all/both/img/city/vineyard_l.png", buildingId: 26, helpId: 1, category: "resourceReducer" },
    { key: "optician", name: "Optician", viewName: "optician", maxedLvl: 50, icon: "/cdn/all/both/img/city/optician_l.png", buildingId: 25, helpId: 1, category: "resourceReducer" },
    { key: "fireworker", name: "Firework Test Area", viewName: "fireworker", maxedLvl: 50, icon: "/cdn/all/both/img/city/fireworker_l.png", buildingId: 27, helpId: 1, category: "resourceReducer" },
    // Resource enhancers
    { key: "forester", name: "Forester's House", viewName: "forester", maxedLvl: 30, icon: "/cdn/all/both/img/city/forester_l.png", buildingId: 18, helpId: 1, category: "resourceEnhancer" },
    { key: "stonemason", name: "Stonemason", viewName: "stonemason", maxedLvl: 30, icon: "/cdn/all/both/img/city/stonemason_l.png", buildingId: 19, helpId: 1, category: "resourceEnhancer" },
    { key: "winegrower", name: "Winegrower", viewName: "winegrower", maxedLvl: 30, icon: "/cdn/all/both/img/city/winegrower_l.png", buildingId: 21, helpId: 1, category: "resourceEnhancer" },
    { key: "glassblowing", name: "Glassblower", viewName: "glassblowing", maxedLvl: 30, icon: "/cdn/all/both/img/city/glassblowing_l.png", buildingId: 20, helpId: 1, category: "resourceEnhancer" },
    { key: "alchemist", name: "Alchemist's Tower", viewName: "alchemist", maxedLvl: 30, icon: "/cdn/all/both/img/city/alchemist_l.png", buildingId: 22, helpId: 1, category: "resourceEnhancer" },
    // Military
    { key: "wall", name: "Wall", viewName: "wall", maxedLvl: 32, icon: "/cdn/all/both/img/city/wall.png", buildingId: 8, helpId: 1, category: "military" },
    { key: "barracks", name: "Barracks", viewName: "barracks", maxedLvl: 32, icon: "/cdn/all/both/img/city/barracks_l.png", buildingId: 6, helpId: 1, category: "military" },
    { key: "safehouse", name: "Hideout", viewName: "safehouse", maxedLvl: 42, icon: "/cdn/all/both/img/city/safehouse_l.png", buildingId: 16, helpId: 1, category: "military" },
    { key: "workshop", name: "Workshop", viewName: "workshop", maxedLvl: 32, icon: "/cdn/all/both/img/city/workshop_l.png", buildingId: 15, helpId: 1, category: "military" },
    { key: "shipyard", name: "Shipyard", viewName: "shipyard", maxedLvl: 32, icon: "/cdn/all/both/img/city/shipyard_l.png", buildingId: 5, helpId: 1, category: "military" },
    // Special buildings
    { key: "pirateFortress", name: "Pirate Fortress", viewName: "pirateFortress", icon: "/cdn/all/both/img/city/pirateFortress_l.png", buildingId: 30, helpId: 1, category: "special" },
    { key: "blackMarket", name: "Black Market", viewName: "blackMarket", icon: "/cdn/all/both/img/city/blackmarket_l.png", buildingId: 31, helpId: 1, category: "special" }
  ]);
  var validBuildingTypes = Object.freeze(TNT_BUILDING_DEFINITIONS.map((b) => b.key));

  // src/core/settings.js
  tnt.settings = {
    // Get setting with default value from new storage structure
    get(key, defaultValue = null) {
      return tnt.data.storage.settings?.[key] ?? defaultValue;
    },
    // True when a value has been stored for the key (get() cannot tell, it returns its default for a missing key)
    has(key) {
      return tnt.data.storage.settings?.[key] !== void 0;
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
      if (buildingType === "palaceOrColony") {
        if (!this.isMaxCustom("palaceOrColony")) return this.highestBuildingLevel(["palace", "palaceColony"]) || Math.max(this.getMaxedLvl("palace"), this.getMaxedLvl("palaceColony"));
        const p = this.getMaxedLvl("palace");
        const c = this.getMaxedLvl("palaceColony");
        return Math.max(p, c);
      }
      if (maxed && typeof maxed[buildingType] !== "undefined" && maxed[buildingType] !== null) {
        const parsed = parseInt(maxed[buildingType], 10);
        if (!isNaN(parsed) && parsed >= 0) return parsed;
      }
      if (!this.isMaxCustom(buildingType)) {
        const seen = this.highestBuildingLevel([buildingType]);
        if (seen > 0) return seen;
      }
      const def = TNT_BUILDING_DEFINITIONS.find((b) => b.key === buildingType);
      return def && def.maxedLvl ? def.maxedLvl : 0;
    },
    // Highest combined level (sum over the listed building types in one town) over all stored towns; 0 when none has it.
    highestBuildingLevel(types) {
      let best = 0;
      for (const c of Object.values(tnt.ikariam.get.city.own())) {
        const b = c && c.buildings;
        if (!b) continue;
        let sum3 = 0;
        for (const t of types) for (const x of Array.isArray(b[t]) ? b[t] : []) sum3 += parseInt(x.level, 10) || 0;
        if (sum3 > best) best = sum3;
      }
      return best;
    },
    // Red-background limit per resource (wood, wine, marble, crystal, sulfur): the cell turns red below this amount.
    defaultMinLimit(res) {
      return res === "wood" || res === "wine" ? 1e5 : 5e4;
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
      if (value === "" || isNaN(parsed) || parsed < 0 || parsed === this.defaultMinLimit(res)) delete limits[res];
      else limits[res] = parsed;
      tnt.core.storage.save();
    },
    // Config mode shows "Highest building level" (highest combined level of any town, no override) or "Custom" (own number) per column.
    // Custom is on while an override is stored, or while the user picked it (flag in maxedMode, so a custom value equal to the
    // default, which is stored as no override, still shows as Custom).
    isMaxCustom(buildingType) {
      const st = tnt.data.storage.settings || {};
      const keys = buildingType === "palaceOrColony" ? ["palace", "palaceColony"] : [buildingType];
      return keys.some((k) => (st.maxedMode || {})[k] === "custom" || (st.maxedLvl || {})[k] !== void 0);
    },
    setMaxMode(buildingType, mode) {
      if (!tnt.data.storage.settings) tnt.data.storage.settings = {};
      const st = tnt.data.storage.settings;
      const keys = buildingType === "palaceOrColony" ? ["palace", "palaceColony"] : [buildingType];
      st.maxedMode = st.maxedMode || {};
      if (mode === "custom") {
        const now = this.getMaxedLvl(buildingType);
        st.maxedLvl = st.maxedLvl || {};
        keys.forEach((k) => {
          st.maxedMode[k] = "custom";
          if (now > 0 && st.maxedLvl[k] === void 0) st.maxedLvl[k] = now;
        });
        tnt.core.storage.save();
        return;
      }
      keys.forEach((k) => {
        delete st.maxedMode[k];
      });
      this.resetMaxedLvl(buildingType);
    },
    resetMaxedLvl(buildingType) {
      if (!tnt.data.storage.settings || !tnt.data.storage.settings.maxedLvl) return;
      const maxed = tnt.data.storage.settings.maxedLvl;
      if (buildingType === "palaceOrColony") {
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
      if (value === "" || value === null || typeof value === "undefined") {
        this.resetMaxedLvl(buildingType);
        return;
      }
      const parsed = parseInt(value, 10);
      if (isNaN(parsed) || parsed < 0) {
        this.resetMaxedLvl(buildingType);
        return;
      }
      if (buildingType === "palaceOrColony") {
        this.setMaxedLvl("palace", parsed);
        this.setMaxedLvl("palaceColony", parsed);
        return;
      }
      const builtIn = TNT_BUILDING_DEFINITIONS.find((b) => b.key === buildingType);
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
        const layout = {
          citymap: {},
          mainbox: {},
          sidebar: {}
        };
        const cityTop = params.get("cityTop");
        const cityLeft = params.get("cityLeft");
        const cityWorldviewScale = params.get("cityWorldviewScale");
        if (cityTop) layout.citymap.top = parseInt(cityTop.replace("px", ""));
        if (cityLeft) layout.citymap.left = parseInt(cityLeft.replace("px", ""));
        if (cityWorldviewScale) layout.citymap.zoom = parseFloat(cityWorldviewScale);
        const mainboxX = params.get("mainbox_x");
        const mainboxY = params.get("mainbox_y");
        const mainboxZ = params.get("mainbox_z");
        if (mainboxX) layout.mainbox.x = parseInt(mainboxX);
        if (mainboxY) layout.mainbox.y = parseInt(mainboxY);
        if (mainboxZ) layout.mainbox.z = parseInt(mainboxZ);
        const sidebarX = params.get("sidebar_x");
        const sidebarY = params.get("sidebar_y");
        const sidebarZ = params.get("sidebar_z");
        if (sidebarX) layout.sidebar.x = parseInt(sidebarX);
        if (sidebarY) layout.sidebar.y = parseInt(sidebarY);
        if (sidebarZ) layout.sidebar.z = parseInt(sidebarZ);
        return layout;
      } catch (e) {
        tnt.core.debug.warn("TNT: Failed to parse layout URL: " + e.message, 3);
        return null;
      }
    },
    // Get all resource display settings
    getResourceDisplaySettings() {
      return {
        showResources: this.get("cityShowResources", true),
        // the views the tables show in (Ronny, 2027-01-01): town, island, world
        showInTown: this.get("tablesInTown", true),
        showInIsland: this.get("tablesInIsland", true),
        showInWorld: this.get("tablesInWorld", true),
        showTownHall: this.get("cityShowTownHall", true),
        showPalace: this.get("cityShowPalace", false),
        showPopulation: this.get("cityShowResourcesPorpulation", true),
        showCitizens: this.get("cityShowResourcesCitizens", true),
        showGold: this.get("cityShowResourcesGold", true),
        showScientists: this.get("cityShowScientists", true),
        showHappiness: this.get("cityShowHappiness", true),
        showSpecialty: this.get("cityShowSpecialty", true),
        specialtyPosition: (() => {
          const p = parseInt(this.get("cityShowSpecialtyPosition", 10), 10);
          return Number.isInteger(p) && p >= 0 && p <= 16 ? p : 10;
        })(),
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
        return urlObj.hostname.includes("ikariam") && urlObj.hostname.includes("gameforge.com");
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
      Object.entries(defaults).forEach(([key, defaultValue]) => {
        if (!this.has(key)) {
          this.set(key, defaultValue);
        }
      });
      if (!this.get("maxedLvl")) {
        this.set("maxedLvl", {});
      }
      this.set("version", tnt.version);
    }
  };

  // src/core/data.js
  var data_exports = {};
  tnt.data = {
    ikariam: {
      subDomain: location.hostname.split(".")[0],
      url: {
        notification: (() => {
          const sub = location.hostname.split(".")[0];
          const base = `https://${sub}.ikariam.gameforge.com/cdn/all/both/layout/advisors/`;
          return {
            defaultPicture: base + "mayor_premium.png",
            mayor: base + "mayor.png",
            mayor_premium: base + "mayor_premium.png",
            general: base + "general.png",
            general_premium: base + "general_premium.png",
            general_alert: base + "general_premium_alert.png",
            scientist: base + "scientist.png",
            scientist_premium: base + "scientist_premium.png",
            diplomat: base + "diplomat.png",
            diplomat_premium: base + "diplomat_premium.png"
          };
        })()
      }
    },
    storage: {
      // NEW STRUCTURE: Own cities (existing data)
      city: {},
      // NEW STRUCTURE: Foreign cities
      foreign: {},
      // NEW STRUCTURE: Cities with spies (subset of foreign)
      spy: {},
      // Islands by coordinates ("x:y"): mine levels shared by every city on the island
      island: {},
      // NEW STRUCTURE: Avatar/player data
      avatar: {
        ambrosia: 0,
        gold: 0
      },
      // NEW STRUCTURE: TNT settings (includes notification settings)
      settings: {
        notification: {
          city: false,
          military: false,
          militaryAlert: false,
          scientist: false,
          diplomat: false
        }
      }
    }
  };

  // src/core/bootstrap.js
  var bootstrap_exports = {};

  // src/core/publicApi.js
  var publicApi_exports = {};
  __export(publicApi_exports, {
    API_VERSION: () => API_VERSION,
    PUBLIC_NAME: () => PUBLIC_NAME,
    createPublicApi: () => createPublicApi,
    publish: () => publish
  });
  var API_VERSION = "1.0";
  var PUBLIC_NAME = "tntCollection";
  var EVENTS = ["ready", "view.changed", "city.changed", "city.refreshed", "island.refreshed", "data.changed"];
  var copy = (v) => v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v;
  function mirror(source) {
    const out = {};
    for (const [k, v] of Object.entries(source || {})) {
      if (typeof v === "function") out[k] = (...args) => copy(v(...args));
      else if (v && typeof v === "object") out[k] = mirror(v);
    }
    return Object.freeze(out);
  }
  function createPublicApi({ get, is, bus, version: version2, log = () => {
  } }) {
    const safe = (fn, ...args) => {
      try {
        fn(...args);
      } catch (e) {
        log(`an outside script's handler failed: ${e && e.message}`);
      }
    };
    const ready = () => is.ready() === true;
    return Object.freeze({
      apiVersion: API_VERSION,
      tntVersion: version2,
      get: mirror(get),
      ready,
      // runs fn once the first picture of the game has been read, at once when that already happened
      onReady(fn) {
        if (typeof fn !== "function") throw new TypeError("onReady(fn) needs a function");
        if (ready()) {
          safe(fn);
          return;
        }
        const un = bus.on("ikariam:ready", () => {
          un();
          safe(fn);
        });
      },
      // name without the "ikariam:" prefix, one of EVENTS; returns a function that unsubscribes
      on(name, fn) {
        if (!EVENTS.includes(name) || typeof fn !== "function") throw new Error(`on(name, fn): name is one of ${EVENTS.join(", ")}`);
        return bus.on(`ikariam:${name}`, (e) => safe(fn, copy(e.payload)));
      }
    });
  }
  function publish(page, doc, api) {
    page[PUBLIC_NAME] = api;
    doc.dispatchEvent(new page.CustomEvent(`${PUBLIC_NAME}:api`));
  }

  // src/core/bootstrap.js
  tnt.core.init = function() {
    document.body.dataset.tnt = "1";
    if (tnt.debug && typeof tnt.debug.init === "function") {
      tnt.debug.init();
    }
    if (tnt.perf && typeof tnt.perf.install === "function") tnt.perf.install();
    tnt.core.storage.init();
    if (tnt.debug && typeof tnt.debug.applySettings === "function") tnt.debug.applySettings();
    tnt.debug?.probe?.("modules", () => tnt.core.modules.list().map((m) => `${m.id}: ${m.enabled ? "on" : "off"}`).join("\n"));
    tnt.core.debug.log(`TNT Collection v${tnt.version} - Init...`, 3);
    tnt.core.events.init();
    tnt.ikariam.install();
    tnt.core.modules.startAll();
    tnt.plugins.startAll();
    tnt.core.notification.init();
    tnt.core.options.init();
    tnt.dataCollector.update();
    tnt.dataCollector.show();
    if (tnt.settings.get("publicApi", false) === true) {
      try {
        publish(typeof unsafeWindow !== "undefined" ? unsafeWindow : window, document, createPublicApi({ get: tnt.ikariam.get, is: tnt.ikariam.is, bus: tnt.core.bus, version: tnt.version, log: (m) => tnt.core.debug.log(m, 2) }));
      } catch (e) {
        tnt.core.debug.log(`The API for other scripts could not be offered: ${e && e.message}`, 1);
      }
    }
    tnt.ui.applyUIModifications();
    tnt.all();
    tnt.citySwitcher.checkAndContinue();
    switch ($("body").attr("id")) {
      case "island":
        tnt.island();
        break;
      case "city":
        tnt.city();
        break;
      case "worldmap_iso":
        tnt.world();
        break;
    }
  };
  tnt.core.notification = {
    init() {
      if (Notification && Notification.permission !== "granted") Notification.requestPermission();
    },
    notifyMe(title, message, picture) {
      return;
    },
    check() {
      return;
    }
  };
  tnt.core.options = {
    init() {
      if (tnt.settings.get("version") !== tnt.version) {
        tnt.settings.initDefaults();
      }
      tnt.ui.showOptionsDialog();
    }
  };

  // src/core/storage.js
  var storage_exports = {};

  // src/shared/townNames.js
  var townNames_exports = {};
  __export(townNames_exports, {
    townNames: () => townNames
  });
  var townNames = () => Object.fromEntries((tnt.ikariam?.get?.city?.list?.() || []).map((c) => [String(c.id), { name: c.name, coordinates: c.coords }]));

  // src/core/storage.js
  var useNewStore = false;
  tnt.core.storage = {
    init() {
      const scriptStartTime = performance.now();
      try {
        const migration = tnt.core.store.migrate({ scriptVersion: tnt.version });
        useNewStore = ["migrated", "already-migrated", "fresh"].includes(migration.status);
        tnt.core.debug.log(`[TNT] Storage: ${migration.status} (${useNewStore ? "new keys" : "old key"})`, 2);
        const storedData = useNewStore ? tnt.core.store.loadLegacyShape() : (() => {
          const raw2 = localStorage.getItem("tnt_storage");
          return raw2 ? JSON.parse(raw2) : null;
        })();
        if (storedData) {
          const parsedData = storedData;
          const storedVersion = parsedData.version;
          if (storedVersion === tnt.version) {
            tnt.data.storage = $.extend(true, {}, tnt.data.storage, parsedData);
          } else {
            const hasNewStructure = parsedData.city && parsedData.settings && typeof parsedData.settings === "object";
            if (hasNewStructure) {
              tnt.data.storage = $.extend(true, {}, tnt.data.storage, parsedData);
              tnt.data.storage.version = tnt.version;
              tnt.core.storage.save();
              tnt.core.debug.log(`[TNT Timing] Script start: ${scriptStartTime.toFixed(2)}ms`, 2);
              tnt.core.debug.log(`[TNT Timing] Storage parsed: ${(performance.now() - scriptStartTime).toFixed(2)}ms`, 2);
            } else {
              tnt.data.storage.version = tnt.version;
              tnt.core.storage.save();
              setTimeout(() => {
                const cityList = townNames();
                const cityCount = Object.keys(cityList).length;
                if (cityCount > 1) {
                  tnt.citySwitcher.start();
                } else if (cityCount === 1) {
                  tnt.dataCollector.update();
                }
              }, 200);
            }
          }
        } else {
          tnt.data.storage.version = tnt.version;
          tnt.core.storage.save();
          setTimeout(() => {
            const cityList = townNames();
            const cityCount = Object.keys(cityList).length;
            if (cityCount > 1) {
              tnt.citySwitcher.start();
            } else if (cityCount === 1) {
              tnt.dataCollector.update();
            }
          }, 200);
        }
      } catch (e) {
        tnt.core.debug.log("Error parsing tnt_storage: " + e.message, 1);
        tnt.data.storage.version = tnt.version;
        tnt.core.storage.save();
      }
    },
    // Get setting value from storage
    get(group, name) {
      if (!tnt.data.storage || !tnt.data.storage[group]) return void 0;
      return tnt.data.storage[group][name];
    },
    // Set setting value in storage
    set(group, name, value) {
      if (!tnt.data.storage) tnt.data.storage = {};
      if (!tnt.data.storage[group]) tnt.data.storage[group] = {};
      tnt.data.storage[group][name] = value;
      tnt.core.storage.save();
    },
    // Save data to storage
    save() {
      tnt.core.storage.saves = (tnt.core.storage.saves || 0) + 1;
      try {
        if (useNewStore) {
          if (!tnt.core.store.saveLegacyShape(tnt.data.storage)) tnt.core.debug.log("Error saving to the new storage keys", 1);
        } else {
          localStorage.setItem("tnt_storage", JSON.stringify(tnt.data.storage));
        }
      } catch (e) {
        tnt.core.debug.log("Error saving to localStorage: " + e.message, 1);
      }
    }
  };

  // src/core/debug-wrapper.js
  var debug_wrapper_exports = {};
  tnt.core.debug = {
    log(...args) {
      if (tnt.debug && typeof tnt.debug.log === "function") {
        return tnt.debug.log(...args);
      }
    },
    info(...args) {
      if (tnt.debug && typeof tnt.debug.info === "function") {
        return tnt.debug.info(...args);
      }
    },
    warn(...args) {
      if (tnt.debug && typeof tnt.debug.warn === "function") {
        return tnt.debug.warn(...args);
      }
    },
    error(...args) {
      if (tnt.debug && typeof tnt.debug.error === "function") {
        return tnt.debug.error(...args);
      }
    },
    dir(...args) {
      if (tnt.debug && typeof tnt.debug.dir === "function") {
        return tnt.debug.dir(...args);
      }
    },
    clear() {
      if (tnt.debug && typeof tnt.debug.clear === "function") {
        return tnt.debug.clear();
      }
    }
  };

  // src/core/registry.js
  var registry_exports = {};

  // src/core/plugins.js
  var plugins_exports = {};
  __export(plugins_exports, {
    createPluginHost: () => createPluginHost
  });
  function createPluginHost({ bus, getApi, debug = {} }) {
    const defs = /* @__PURE__ */ new Map();
    const running = /* @__PURE__ */ new Map();
    const log = (m) => {
      try {
        debug.log?.(m, 2);
      } catch {
      }
    };
    function start(id) {
      const def = defs.get(id);
      if (!def || running.has(id)) return false;
      const unsubs = [];
      const base = getApi() || {};
      const api = Object.freeze({
        get: base.get,
        is: base.is,
        on: (name, fn) => {
          if (typeof name !== "string" || !name.startsWith("ikariam:") || typeof fn !== "function") throw new Error("plugins may only subscribe to ikariam:* events");
          const un = bus.on(name, (e) => {
            try {
              fn(e);
            } catch (err) {
              bus.emit("core:plugin.failed", { id, phase: "event", message: String(err && err.message) }, "core");
            }
          });
          unsubs.push(un);
          return un;
        },
        log: (m) => log(`[TNT plugin ${id}] ${m}`)
      });
      try {
        def.init(api);
      } catch (err) {
        unsubs.splice(0).forEach((u) => u());
        bus.emit("core:plugin.failed", { id, phase: "init", message: String(err && err.message) }, "core");
        return false;
      }
      running.set(id, unsubs);
      bus.emit("core:plugin.started", { id }, "core");
      return true;
    }
    function stop(id) {
      const unsubs = running.get(id);
      if (!unsubs) return false;
      running.delete(id);
      try {
        defs.get(id).destroy?.();
      } catch (err) {
        bus.emit("core:plugin.failed", { id, phase: "destroy", message: String(err && err.message) }, "core");
      }
      unsubs.splice(0).forEach((u) => u());
      bus.emit("core:plugin.stopped", { id }, "core");
      return true;
    }
    return {
      register(def) {
        const id = def && (def.id || def.name);
        if (!id || typeof def.init !== "function") return false;
        if (defs.has(id)) return false;
        defs.set(id, { ...def, id });
        if (this.started) start(id);
        return true;
      },
      started: false,
      startAll() {
        this.started = true;
        for (const id of defs.keys()) start(id);
      },
      stopAll() {
        for (const id of [...running.keys()].reverse()) stop(id);
        this.started = false;
      },
      isRunning: (id) => running.has(id),
      list: () => [...defs.keys()].map((id) => ({ id, running: running.has(id) }))
    };
  }

  // src/core/registry.js
  tnt.plugins = createPluginHost({
    // lazy: bus.js and debug load after this file
    bus: { on: (...a) => tnt.core.bus.on(...a), emit: (...a) => tnt.core.bus.emit(...a) },
    getApi: () => ({ get: tnt.ikariam?.get, is: tnt.ikariam?.is }),
    debug: { log: (...a) => tnt.core.debug?.log?.(...a) }
  });
  tnt.registerPlugin = (plugin) => tnt.plugins.register(plugin);

  // src/core/options-ui.js
  var options_ui_exports = {};

  // src/shared/premiumBanner.js
  var premiumBanner_exports = {};
  __export(premiumBanner_exports, {
    findPremiumBanners: () => findPremiumBanners,
    hidePremiumBanners: () => hidePremiumBanners
  });
  function findPremiumBanners(root) {
    const out = [];
    for (const a of root.querySelectorAll('a[onclick*="view=premium"]')) {
      const wrap = a.parentElement;
      const onlyChild = wrap && wrap.children.length === 1;
      const centered = wrap && wrap.classList && wrap.classList.contains("center");
      out.push(onlyChild && centered ? wrap : a);
    }
    for (const a of root.querySelectorAll('div.center > a[onclick*="view=merchantNavy"]')) {
      const wrap = a.parentElement;
      const img = a.children && a.children.length === 1 ? a.children[0] : null;
      const tall = wrap && /height:\s*60px/.test(wrap.getAttribute && wrap.getAttribute("style") || wrap.style && wrap.style.cssText || "");
      const clickable = img && img.classList && img.classList.contains("clickable");
      if (wrap && wrap.children.length === 1 && tall && clickable && !out.includes(wrap)) out.push(wrap);
    }
    return out;
  }
  function hidePremiumBanners(root) {
    const els = findPremiumBanners(root);
    for (const el of els) el.style.display = "none";
    return els.length;
  }

  // src/modules/resourceOverview/groupOrder.js
  var groupOrder_exports = {};
  __export(groupOrder_exports, {
    applyGroupOrder: () => applyGroupOrder,
    moveGroup: () => moveGroup,
    sortColumnsByGroup: () => sortColumnsByGroup
  });
  function applyGroupOrder(defaultKeys, saved) {
    const result = [];
    if (Array.isArray(saved)) {
      for (const k of saved) if (defaultKeys.includes(k) && !result.includes(k)) result.push(k);
    }
    for (const k of defaultKeys) if (!result.includes(k)) result.push(k);
    return result;
  }
  function moveGroup(order, dragged, target) {
    const from = order.indexOf(dragged);
    const to = order.indexOf(target);
    if (from < 0 || to < 0 || from === to) return order.slice();
    const next = order.slice();
    next.splice(from, 1);
    next.splice(to, 0, dragged);
    return next;
  }
  function sortColumnsByGroup(columns, order, groupOf) {
    const rank = (c) => {
      const i = order.indexOf(groupOf(c));
      return i < 0 ? order.length : i;
    };
    return columns.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
  }

  // src/core/options-ui.js
  tnt.ui.showOptionsDialog = function() {
    if ($("#tntOptionsLink").length === 0) {
      $("li.serverTime").before(`
                <li>
                    <a id="tntOptionsLink" href="javascript:void(0);">TNT Options v${tnt.version}</a>
                </li>
            `);
      $("#tntOptionsLink").on("click", () => tnt.ui.openOptions(0));
    }
  };
  tnt.ui.openOptions = function(tabIndex = 0) {
    const html = this.buildOptionsHtml(tabIndex);
    if (tnt.ikariam.do.window.show("TNTCollection", html)) {
      if (!document.getElementById("tntOptNav")) {
        const m = /<div class="dynamic" id="tntOptNav">[\s\S]*?<div class="content">([\s\S]*?)<\/div><div class="footer">/.exec(html);
        const v = document.getElementById("tntOptionsView");
        if (m && v) {
          const bar2 = document.createElement("div");
          bar2.id = "tntOptNav";
          bar2.className = "tntOptNavBar";
          bar2.innerHTML = m[1];
          v.insertBefore(bar2, v.querySelector(".tntPane").parentElement);
        }
      }
      tnt.events.attachOptionsEventHandlers();
      $("#tntOptionsView table.table01 tr").not(":even").addClass("alt");
      const hideBanner = () => {
        hidePremiumBanners(document);
        tnt.ikariam.do.window.refit();
      };
      const unclip = () => {
        let el = document.getElementById("tntOptionsView");
        for (let i = 0; el && i < 30 && el !== document.body; i++, el = el.parentElement) {
          if (i > 0 || el.id === "mainview") {
            el.style.overflow = "visible";
            el.style.clipPath = "none";
            el.style.clip = "auto";
          }
        }
      };
      const placeCorner = () => {
        const badge = document.querySelector("#tntOptionsView .tntCornerIcon");
        const box = document.getElementById("TNTCollection");
        if (badge && box) box.appendChild(badge);
        if (tnt.debug && badge) {
          const d = (el) => {
            const b = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${typeof el.className === "string" && el.className ? "." + el.className.trim().replace(/\\s+/g, ".") : ""} ${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)} pos=${cs.position} z=${cs.zIndex}`;
          };
          const pseudo = (el, w) => {
            const cs = getComputedStyle(el, w);
            return cs.content !== "none" ? `${w} ${cs.width}x${cs.height} pos=${cs.position} z=${cs.zIndex} bg=${cs.backgroundImage.slice(0, 80)}` : null;
          };
          setTimeout(() => {
            const r = badge.getBoundingClientRect();
            badge.style.pointerEvents = "auto";
            const at = (x, y) => document.elementsFromPoint(x, y).slice(0, 10).map(d);
            const rep = { badge: d(badge), atBadgeCenter: at(r.left + 30, r.top + 30), atBadgeTopLeft: at(r.left + 6, r.top + 6), atLeftOfBadge: at(r.left - 10, r.top + 30), boxPseudo: [pseudo(box, "::before"), pseudo(box, "::after")], cPseudo: [pseudo(box.parentElement, "::before"), pseudo(box.parentElement, "::after")] };
            badge.style.pointerEvents = "none";
            tnt.debug.report("options corner", rep);
          }, 600);
        }
      };
      unclip();
      setTimeout(unclip, 300);
      placeCorner();
      hideBanner();
      setTimeout(hideBanner, 300);
      setTimeout(hideBanner, 1e3);
    }
  };
  tnt.ui.buildOptionsHtml = function(activeTab = 0) {
    const settings = tnt.settings.getFeatureSettings();
    const resourceSettings = tnt.settings.getResourceDisplaySettings();
    const layoutPrefs = tnt.settings.getLayoutPrefs();
    let layoutDataHtml = "";
    if (layoutPrefs.layout) {
      let fmt2 = function(obj) {
        if (!obj || typeof obj !== "object") return "";
        return Object.entries(obj).map(([k, v]) => `${k} <b>${v}</b>`).join(" &middot; ");
      };
      const line = (name, obj) => `<tr><td class="tntLayoutName">${name}</td><td>${fmt2(obj) || "-"}</td></tr>`;
      layoutDataHtml = `<table id="tntLayoutCurrentData"><tbody>
                ${line("City map", layoutPrefs.layout.citymap)}${line("Main box", layoutPrefs.layout.mainbox)}${line("Sidebar", layoutPrefs.layout.sidebar)}
            </tbody></table>`;
    }
    const dbg = tnt.settings.get("debug") || {};
    const cb = (id, checked) => `<input id="${id}" type="checkbox" class="notifications checkbox"${checked ? ' checked="checked"' : ""} />`;
    const esc4 = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    const help = (info) => info ? ` <span class="tntHelp" data-tip="${esc4(info)}">?</span>` : "";
    const row = (id, checked, name, info) => `<tr><td style="width:40px;">${cb(id, checked)}</td><td class="tntOpt">${name}${help(info)}</td></tr>`;
    const foldState = tnt.settings.get("optionsSections", {}) || {};
    const section = (title, rowsHtml, defaultOpen = true) => {
      const open = typeof foldState[title] === "boolean" ? foldState[title] : defaultOpen;
      return `
            <div class="tntBox">
                <h3${open ? "" : ' class="tntCollapsed"'} data-tnt-fold="${esc4(title)}">${title}</h3>
                <div class="content"${open ? "" : ' style="display:none;"'}><table class="table01"><tbody>${rowsHtml}</tbody></table></div>
            </div>`;
    };
    const cols = (left, right) => `<div class="tntMulti">${left}${right}</div>`;
    const rows2 = (list) => list.map((r) => row(r[0], r[1], r[2], r[3])).join("");
    const hasDebug = true;
    const aboutSection = (() => {
      return section(hasDebug ? "About &amp; dev tools" : "About", `
                    <tr><td colspan="2" class="tntOpt">TNT Collection ${tnt.version}</td></tr>
                    <tr><td colspan="2" class="tntOpt" id="tntUpdateLine">
                        <a id="tntColUpgradeLink" href="" style="display:none;color:blue;">Version <span id="tntColVersion"></span> is available. Click here to update now!</a>
                    </td></tr>
                    ${hasDebug ? row("tntDebugEnable", dbg.enable ?? true, "Dev report bar", "Show the bar that copies a diagnostic report for Claude (dev builds only)") : ""}`, false);
    })();
    const secNav = section("Navigation", rows2([
      ["tntAllRemoveFooterNavigation", settings.removeFooterNavigation, "Remove footer navigation", "Hide the navigation bar at the bottom"],
      ["tntAllChangeNavigationCoord", settings.changeNavigationCoord, "Number coord input", "Make the footer coordinate fields number inputs"]
    ]));
    const secFleet = section("Trade Fleet", rows2([
      ["tntMerchantNavyExpandAll", tnt.settings.get("merchantNavyExpandAll", true), "Expand all rows", "Open the Trade Fleet view with every transport row expanded"],
      ["tntFleetAutoRefresh", tnt.settings.get("fleetAutoRefresh", true) !== false, "Read transports in the background", "Read the Trade Fleet every few minutes (the same request the game makes when you open it) so the town and resource tooltips show goods on their way"]
    ]));
    const secShip = section("Shipping (drag a resource number onto the same resource of another town)", rows2([
      ["tntShippingShiftDrop", tnt.settings.get("shippingShiftDrop", true) !== false, "Shift-drop repeats the last amount", "Hold Shift while dropping to send the last amount of that route without the dialog"]
    ]));
    const secViews = section("Show the tables in", rows2([
      ["tntTablesInTown", resourceSettings.showInTown, "Town view", "Your own and foreign towns"],
      ["tntTablesInIsland", resourceSettings.showInIsland, "Island view", "The island view"],
      ["tntTablesInWorld", resourceSettings.showInWorld, "World view", "The world map"]
    ]));
    const tabGeneral = cols(
      secViews + section("Interface", rows2([
        ["tntAllRemovePremiumOffers", settings.removePremiumOffers, "Remove premium offers", "Hide the premium advertising banners"],
        ["tntNotificationAdvisors", settings.notificationAdvisors, "Advisor notifications", "Show notifications from your advisors"],
        ["tntNotificationSound", settings.notificationSound, "Notification sound", "Play a sound with advisor notifications"],
        ["tntAllMuteCinema", settings.muteCinema, "Mute Cinema videos", "Start YouTube videos in the Cinema muted. Click the speaker in the player to hear them"]
      ])) + secNav + secFleet + section("Other scripts", rows2([
        ["tntPublicApi", tnt.settings.get("publicApi", false) === true, "Let other scripts read TNT's data", "Other userscripts on this page can read what TNT has seen of your account (never send anything). The game's own page could read it too. Takes effect at the next page load"]
      ]), false) + section("Modules", tnt.core.modules.list().map((m) => row("tntModule_" + m.id, m.enabled, m.name, m.description || "")).join(""), false),
      section("Layout", `
                ${row("tntLayoutMaintain", layoutPrefs.maintainLayout, "Keep my layout", "Auto-save and restore the page layout")}
                <tr><td colspan="2"><div id="tntLayoutControls">
                    <div class="tntLayoutButtons">
                        <input id="tntLayoutCapture" type="button" class="button" value="Capture current layout" />
                        <input id="tntLayoutReset" type="button" class="button" value="Reset saved layout" />
                    </div>
                    ${layoutDataHtml ? `<div class="tntLayoutSaved"><div class="tntLayoutTitle">Saved layout</div>${layoutDataHtml}</div>` : ""}
                </div></td></tr>`) + aboutSection
    );
    const overviewRows = () => {
      const items = {
        cityInfo: [
          ["townHallHeader", "tntCityShowTownHall", resourceSettings.showTownHall, "Town Hall", "Town Hall level of each town"],
          ["palaceOrColony", "tntCityShowPalace", resourceSettings.showPalace, "Palace / Governor", "Palace or Governor's Residence level of each town"],
          ["population", "tntCityShowResourcesPorpulation", resourceSettings.showPopulation, "Population", ""],
          ["citizens", "tntCityShowResourcesCitizens", resourceSettings.showCitizens, "Citizens", ""],
          ["gold", "tntCityShowResourcesGold", resourceSettings.showGold, "Gold per hour", "Net gold of each town"],
          ["scientists", "tntCityShowScientists", resourceSettings.showScientists, "Scientists", "Scientists working in each town (from its Town Hall view)"],
          ["happiness", "tntCityShowHappiness", resourceSettings.showHappiness, "Happiness", "Satisfaction of each town (from its Town Hall view)"],
          ["specialty", "tntCityShowSpecialty", resourceSettings.showSpecialty, "Specialty", "The building in the chosen position of each town (click opens it). Default is position 10"]
        ],
        resources: [
          ["wood", "tntCityShowResourcesWoods", resourceSettings.showWood, "Wood", ""],
          ["wine", "tntCityShowResourcesWine", resourceSettings.showWine, "Wine", ""],
          ["marble", "tntCityShowResourcesMarble", resourceSettings.showMarble, "Marble", ""],
          ["crystal", "tntCityShowResourcesCrystal", resourceSettings.showCrystal, "Crystal", ""],
          ["sulfur", "tntCityShowResourcesSulfur", resourceSettings.showSulfur, "Sulfur", ""]
        ],
        military: [
          ["militaryUnits", "tntCityShowMilitaryUnits", resourceSettings.showMilitaryUnits, "Military units", "Show military units"],
          ["navy", "tntCityShowNavy", resourceSettings.showNavy, "Navy", "Show navy"]
        ],
        mines: [
          ["mines", "tntCityShowMines", resourceSettings.showMines, "Mines", "Show the wood and luxury mine levels"]
        ],
        transport: [
          ["transport", "tntCityShowTransport", resourceSettings.showTransport, "Transport", "Merchant ships and freighters on their way to each town (only while something is coming). Hover for the Transport frame"]
        ]
      };
      const labels = { cityInfo: "City info", resources: "Resources", military: "Military", mines: "Mines", transport: "Transport" };
      const savedCols = (tnt.settings.get("columnOrder") || {}).tnt_resources_table || {};
      const groups = applyGroupOrder(["cityInfo", "resources", "military", "mines", "transport"], tnt.settings.get("resourceGroupOrder"));
      let html = "";
      groups.forEach((g) => {
        html += `<tr class="tntOvHead" data-group="${g}"><td colspan="2" class="tntOpt">${labels[g]}</td></tr>`;
        const byKey = Object.fromEntries(items[g].map((i) => [i[0], i]));
        applyGroupOrder(items[g].map((i) => i[0]), savedCols[g]).forEach((k) => {
          const i = byKey[k];
          let r = row(i[1], i[2], i[3], i[4]).replace("<tr>", `<tr class="tntOvItem" data-group="${g}" data-col-key="${k}">`);
          if (k === "specialty") {
            const cur = resourceSettings.specialtyPosition;
            const opts = Array.from({ length: 17 }, (_, n2) => `<option value="${n2}"${n2 === cur ? ' selected="selected"' : ""}>${n2}</option>`).join("");
            r = r.replace("</td></tr>", ` <select id="tntSpecialtyPosition" class="tntSelect" title="Building position (slot) shown in the column">${opts}</select></td></tr>`);
          }
          html += r;
        });
      });
      return html;
    };
    const hideRow = (id, key, name, info) => row(id, tnt.settings.get(key, true) !== false, name, info).replace("<tr>", '<tr class="tntSubRow">');
    const featureRows = () => row("tntCityAutoHideGreen", tnt.settings.get("cityAutoHideGreen", false) === true, "Hide finished columns", "Leave a column out while every town shows it green. It comes back as soon as one town is not green. Only the ticked columns below are affected; all of them are dimmed while this is off") + hideRow("tntCityHideFinPopulation", "cityHideFinishedPopulation", "Population", "Hidden while every town has full housing") + hideRow("tntCityHideFinCitizens", "cityHideFinishedCitizens", "Citizens", "Hidden while no town has free citizens and open jobs") + hideRow("tntCityHideFinGold", "cityHideFinishedGold", "Gold per hour", "Hidden while every town has a positive income") + hideRow("tntCityHideFinScientists", "cityHideFinishedScientists", "Scientists", "Hidden while every town has a full Academy") + hideRow("tntCityHideFinHappiness", "cityHideFinishedHappiness", "Happiness", "Hidden while every town is full and above 0 and below 90") + row("tntCityTransportOnlyComing", tnt.settings.get("cityTransportOnlyWhenComing", true) !== false, "Transport only while something is coming", "Show the Transport columns (Resources and Buildings table) only while a town has ships on their way. Off = always shown");
    const on = (k) => tnt.settings.get(k, true) !== false;
    const tabCity = `<div class="tntPlain"><table class="table01"><tbody>${row("tntCityShowResources", resourceSettings.showResources, "Show TNT overview", "Show the TNT overview panel (the tables at the bottom of the screen). Off hides all of it")}</tbody></table></div>` + cols(
      section("Resource table", overviewRows()) + section("Resource table features", featureRows()) + section("Buildings table", row("tntCityShowTransportBuildings", resourceSettings.showTransportBuildings, "Transport columns", "Merchant ships and freighters on their way, as the last columns of the Buildings table") + row("tntBuildingsQueueOrder", on("buildingsQueueOrder"), "Queue order on the arrows", "A small number by each upgrade arrow: its place in the town's building queue (1 is next)")) + section("Army and Navy tables", row("tntCityShowTransportMilitary", resourceSettings.showTransportMilitary, "Transport column", 'Soldiers (Army table) and war ships (Navy table) on their way to each town, as the last column. Shown only while something is coming, unless "Transport only while something is coming" is off')),
      section("Towns abroad", rows2([
        ["tntAbroadShow", on("abroadShow"), "Abroad rows in the tables", "Occupied and other foreign towns on top of the Resources, Buildings, Army and Navy tables"],
        ["tntAbroadCompare", on("abroadCompare"), "Compare with the town's garrison", "Army and Navy tables: the owner's units in red under yours, with strength bars and comparison tooltips"],
        ["tntAbroadLoot", on("abroadLoot"), "Show what was pillaged", "Resources table: what you have pillaged from each town, from the stored combat reports"]
      ])) + section("Tables (all off = a quick list of your towns)", rows2([
        ["tntCityShowResourcesTable", resourceSettings.showResourcesTable, "Resources table", "The resource and city overview"],
        ["tntCityShowBuildingsTable", resourceSettings.showBuildingsTable, "Buildings table", "Building levels per town"],
        ["tntCityShowArmy", resourceSettings.showArmy, "Army table", "Army per unit type"],
        ["tntCityShowFleet", resourceSettings.showFleet, "Navy table", "Navy per ship type"]
      ])) + section("City view", rows2([
        ["tntCityRemoveFlyingShop", settings.removeFlyingShop, "Remove flying shop", "Hide the flying shop in the city view"],
        ["tntCityRemoveBirds", settings.removeBirds, "Remove bird animation", "Hide the flock of birds that flies across the city view"],
        ["tntCityRemoveFlagAnimations", settings.removeFlagAnimations, "Remove flag and building animations", "Stop the waving flags and other small animations on the buildings"],
        ["tntCityRemoveWaterAnimations", settings.removeWaterAnimations, "Remove water animation", "Hide the animated sea, river and well"],
        ["tntCityRemoveWalkers", settings.removeWalkers, "Remove walking citizens", "Hide the citizens walking around and on the beach. Their speech tooltips go with them"],
        ["tntCityRemoveSeaCreatures", settings.removeSeaCreatures, "Remove dolphins and sea monster", "Hide the dolphins and the sea monster in the city view"]
      ])) + section("Tooltips", rows2([
        ["tntTooltipShowProduction", tnt.settings.get("tooltipShowProduction", true) !== false, "Show Production", "List the producing towns in the tooltip of a resource the town does not produce itself"],
        ["tntTooltipShowIncome", tnt.settings.get("tooltipShowIncome", true) !== false, "Show Income", "List citizens, priests and scientists income in the Gold tooltip of a town"],
        ["tntTooltipCityOnlyAlone", tnt.settings.get("tooltipCityOnlyAlone", true) !== false, "No tooltip on the City column next to Town Hall / Palace", "When the Town Hall or Palace / Governor column is shown, the City column gets no tooltip (it would show the same as those columns)"],
        ["tntTooltipShowTransports", tnt.settings.get("tooltipShowTransports", true) !== false, "Show Transports", "List the goods on their way in the town and resource tooltips (the brown part of the warehouse bar stays)"]
      ]) + (() => {
        const cur = tnt.settings.get("tooltipProduceHours", 24);
        const opts = [1, 2, 4, 6, 8, 12, 24, 48, 72].map((n2) => `<option value="${n2}"${n2 === cur ? ' selected="selected"' : ""}>${n2}</option>`).join("");
        return `<tr><td colspan="2" class="tntOpt">Orange in cost bars: produced in <select id="tntTooltipProduceHours" class="tntSelect">${opts}</select> hours${help("In the Next level cost bar the orange part is what the town itself produces within this many hours of the missing amount")}</td></tr>`;
      })()) + secShip
    );
    const tabIsland = cols(section("Island view", rows2([
      ["tntIslandShowCityLvl", settings.showCityLvl, "Town levels on islands", "Show the town hall level of each town on the island"],
      ["tntIslandOwnerNames", on("islandOwnerNames"), "Player names on town labels", `Other players' towns read "player - town"; bold red for players marked enemy in the Intelligence Center`],
      ["tntIslandChipLabels", tnt.settings.get("islandChipLabels", false) === true, "Chip style town labels", "Town labels as chips, like on the world view: your towns green, others in their player's colours, a green dot on the towns you can open"],
      ["tntIslandArmyButtons", on("islandArmyButtons"), "Army and Navy buttons", "Buttons beside the towns where you have units. Drag one onto another town to move them"]
    ])), "");
    const tabWorld = cols(section("World map", rows2([
      ["tntWorldDimUninhabited", tnt.settings.get("worldDimUninhabited", true) !== false, "Dim uninhabited islands", "Show islands without any towns at half brightness on the world map"],
      ["tntWorldArmyButtons", on("worldArmyButtons"), "Army and Navy buttons", "Buttons above the islands where you have units. Drag one onto another island to move them"],
      ["tntWorldEnemyChips", on("worldEnemyChips"), "Enemy chips", "The name and towns of players marked enemy in the Intelligence Center, on the islands where they have towns"]
    ])), "");
    const tabIC = (tnt.playerTracker?.optionsHtml?.() || "") + cols(section("Reading data", rows2([
      ["tntIcAutoFollow", on("icAutoFollow"), "Follow players on my islands", "Follow every player who has a town on an island where you have a town"],
      ["tntIcAutoBattles", on("icAutoBattles"), "Read battle reports", "Read and store new combat reports in the background when the General alerts, and once a day (the game deletes old reports)"],
      ["tntIcAutoHighscore", on("icAutoHighscore"), "Read the highscore", "Read the highscore positions of the followed players in the background, one player every few minutes"],
      ["tntIcOnlineData", on("icOnlineData"), "Use online data", "Ask a public online service for town lists and score history of followed players (only public player names are sent)"]
    ])) + section("Left column", rows2([
      ["tntIcShowStatus", on("icShowStatus"), "Status box", "The Status box in the left column with the highscore and battle readings"]
    ])) + section("Island detail frames", rows2([
      ["tntIcIsl_wood", on("icIsl_wood"), "Saw Mill (wood)", ""],
      ["tntIcIsl_lux", on("icIsl_lux"), "Luxury mine", ""],
      ["tntIcIsl_players", on("icIsl_players"), "Players with towns on the island", ""]
    ])), section("Intelligence Center frames", rows2([
      ["tntIcShow_islands", on("icShow_islands"), "Islands", ""],
      ["tntIcShow_bad", on("icShow_bad"), "Weakest donors", ""],
      ["tntIcShow_battles", on("icShow_battles"), "Latest battles", ""],
      ["tntIcShow_spies", on("icShow_spies"), "Spies abroad", ""],
      ["tntIcShow_graph", on("icShow_graph"), "Graph", ""],
      ["tntIcShow_players", on("icShow_players"), "Players", ""]
    ])) + section("Player detail frames", rows2([
      ["tntIcPl_graph", on("icPl_graph"), "Graph (him and me)", ""],
      ["tntIcPl_status", on("icPl_status"), "Status and donor rating", ""],
      ["tntIcPl_battles", on("icPl_battles"), "Battles with this player", ""],
      ["tntIcPl_online", on("icPl_online"), "Online data", ""],
      ["tntIcPl_donations", on("icPl_donations"), "Donations in the mines", ""],
      ["tntIcPl_scores", on("icPl_scores"), "Points and scores", ""],
      ["tntIcPl_highscore", on("icPl_highscore"), "Highscore positions", ""],
      ["tntIcPl_towns", on("icPl_towns"), "Towns", ""],
      ["tntIcPl_buildings", on("icPl_buildings"), "Inside the towns (buildings)", ""],
      ["tntIcPl_log", on("icPl_log"), "Donated per day and changes", ""]
    ])));
    const I = (d) => `<svg viewBox="0 0 16 16" width="16" height="16" style="vertical-align:-3px;margin-right:7px" fill="none" stroke="#542C0F" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const pic = (bg) => `<span class="tntOptPic tntPicBack" style="background:${bg} center / auto 72% no-repeat, linear-gradient(#f9f5ee, #f5ebde 23%, #f2e5d5 34%, #f3e0c6 45%, #f1dbb8 57%, #ecd1a6 68%, #e8c897 79%, #e9c794);"></span>`;
    const ICONS = {
      general: pic("var(--tntCorner)"),
      city: '<span class="tntOptPic tntPicCity"></span>',
      island: '<span class="tntOptPic tntPicIsland"></span>',
      world: '<span class="tntOptPic tntPicWorld"></span>',
      intel: pic("url(/cdn/all/both/characters/spy_espionage.png)")
    };
    const tabs = [["General", tabGeneral, "general"], ["City", tabCity, "city"], ["Island", tabIsland, "island"], ["World", tabWorld, "world"], ["Intelligence Center", tabIC, "intel"]];
    const navBox = `<div class="dynamic" id="tntOptNav"><h3 class="header">Options</h3><div class="content">${tabs.map((t, i) => `<a class="button tntOptNavItem${i === activeTab ? " tntActive" : ""}" data-tnt-tab="${i}">${ICONS[t[2]]}${t[0]}</a>`).join("")}</div><div class="footer"></div></div>`;
    return `
            <div id="mainview">
              <div id="tntOptionsView">
                <div class="buildingDescription"><h1>TNT Collection Menu</h1></div>
                <div class="tntCornerIcon" title="TNT Collection"></div>
                <div>
                    ${tabs.map((t, i) => `<div class="tntPane" data-tnt-pane="${i}"${i === activeTab ? "" : ' style="display:none;"'}>${t[1]}</div>`).join("")}
                </div>
                <div class="contentBox01h" style="margin-top:-8px;"><div class="content centerButton" style="padding:6px 0;">
                    <input id="tntOptionsClose" type="button" class="button" value="Save" />
                </div><div class="footer"></div></div>
              </div>
            </div>
            ${navBox}
        `;
  };
  tnt.ui.createCheckbox = function(id, label, checked) {
    return `<input id="${id}" type="checkbox"${checked ? ' checked="checked"' : ""} /> ${label}<br/>`;
  };
  tnt.events.attachOptionsEventHandlers = function() {
    $("#tntOptionsView .tntBox > h3").on("click", function() {
      $(this).toggleClass("tntCollapsed").next(".content").toggle();
      const state = Object.assign({}, tnt.settings.get("optionsSections", {}) || {});
      state[$(this).attr("data-tnt-fold")] = !$(this).hasClass("tntCollapsed");
      tnt.settings.set("optionsSections", state);
      tnt.ikariam.do.window.refit();
    });
    $(document).off("click.tntOptNav").on("click.tntOptNav", "#tntOptNav [data-tnt-tab]", function() {
      const i = $(this).attr("data-tnt-tab");
      $("#tntOptNav [data-tnt-tab]").removeClass("tntActive");
      $(this).addClass("tntActive");
      $("#tntOptionsView .tntPane").hide();
      $(`#tntOptionsView .tntPane[data-tnt-pane="${i}"]`).show();
      tnt.ikariam.do.window.refit();
    });
    const syncHideChips = () => {
      const on = $("#tntCityAutoHideGreen").is(":checked");
      $("#tntOptionsView tr.tntSubRow").toggleClass("tntDim", !on).find("input").prop("disabled", !on);
    };
    $(document).off("click.tntHideSync").on("click.tntHideSync", "#tntOptionsView tr:has(#tntCityAutoHideGreen)", () => {
      setTimeout(syncHideChips, 0);
      setTimeout(syncHideChips, 150);
    });
    syncHideChips();
    const settingHandlers = {
      "tntAllRemovePremiumOffers": "allRemovePremiumOffers",
      "tntAllRemoveFooterNavigation": "allRemoveFooterNavigation",
      "tntAllChangeNavigationCoord": "allChangeNavigationCoord",
      "tntAllMuteCinema": "allMuteCinema",
      "tntIslandShowCityLvl": "islandShowCityLvl",
      "tntCityRemoveFlyingShop": "cityRemoveFlyingShop",
      "tntCityRemoveBirds": "cityRemoveBirds",
      "tntCityRemoveFlagAnimations": "cityRemoveFlagAnimations",
      "tntCityRemoveWaterAnimations": "cityRemoveWaterAnimations",
      "tntCityRemoveWalkers": "cityRemoveWalkers",
      "tntCityRemoveSeaCreatures": "cityRemoveSeaCreatures",
      "tntCityShowResources": "cityShowResources",
      "tntCityShowTownHall": "cityShowTownHall",
      "tntCityShowPalace": "cityShowPalace",
      "tntCityShowResourcesPorpulation": "cityShowResourcesPorpulation",
      "tntCityShowResourcesCitizens": "cityShowResourcesCitizens",
      "tntCityShowResourcesGold": "cityShowResourcesGold",
      "tntCityShowHappiness": "cityShowHappiness",
      "tntCityShowSpecialty": "cityShowSpecialty",
      "tntCityShowScientists": "cityShowScientists",
      "tntCityAutoHideGreen": "cityAutoHideGreen",
      "tntCityHideFinPopulation": "cityHideFinishedPopulation",
      "tntCityHideFinCitizens": "cityHideFinishedCitizens",
      "tntCityHideFinGold": "cityHideFinishedGold",
      "tntCityHideFinScientists": "cityHideFinishedScientists",
      "tntCityHideFinHappiness": "cityHideFinishedHappiness",
      "tntCityTransportOnlyComing": "cityTransportOnlyWhenComing",
      "tntCityShowResourcesWoods": "cityShowResourcesWoods",
      "tntCityShowResourcesWine": "cityShowResourcesWine",
      "tntCityShowResourcesMarble": "cityShowResourcesMarble",
      "tntCityShowResourcesCrystal": "cityShowResourcesCrystal",
      "tntCityShowResourcesSulfur": "cityShowResourcesSulfur",
      "tntCityShowMilitaryUnits": "cityShowMilitaryUnits",
      "tntCityShowNavy": "cityShowNavy",
      "tntTablesInTown": "tablesInTown",
      "tntTablesInIsland": "tablesInIsland",
      "tntTablesInWorld": "tablesInWorld",
      "tntCityShowResourcesTable": "cityShowResourcesTable",
      "tntCityShowBuildingsTable": "cityShowBuildingsTable",
      "tntCityShowArmy": "cityShowArmy",
      "tntCityShowFleet": "cityShowFleet",
      "tntCityShowMines": "cityShowMines",
      "tntCityShowTransport": "cityShowTransport",
      "tntCityShowTransportBuildings": "cityShowTransportBuildings",
      "tntCityShowTransportMilitary": "cityShowTransportMilitary",
      "tntNotificationAdvisors": "notificationAdvisors",
      "tntNotificationSound": "notificationSound",
      "tntMerchantNavyExpandAll": "merchantNavyExpandAll",
      "tntFleetAutoRefresh": "fleetAutoRefresh",
      "tntPublicApi": "publicApi",
      "tntTooltipShowIncome": "tooltipShowIncome",
      "tntTooltipCityOnlyAlone": "tooltipCityOnlyAlone",
      "tntIcAutoFollow": "icAutoFollow",
      "tntIcAutoBattles": "icAutoBattles",
      "tntIcAutoHighscore": "icAutoHighscore",
      "tntIcOnlineData": "icOnlineData",
      "tntIcShow_islands": "icShow_islands",
      "tntIcShow_bad": "icShow_bad",
      "tntIcShow_battles": "icShow_battles",
      "tntIcShow_spies": "icShow_spies",
      "tntIcShow_graph": "icShow_graph",
      "tntIcShow_players": "icShow_players",
      "tntIcShowStatus": "icShowStatus",
      "tntIcIsl_wood": "icIsl_wood",
      "tntIcIsl_lux": "icIsl_lux",
      "tntIcIsl_players": "icIsl_players",
      "tntIcPl_graph": "icPl_graph",
      "tntIcPl_status": "icPl_status",
      "tntIcPl_battles": "icPl_battles",
      "tntIcPl_online": "icPl_online",
      "tntIcPl_donations": "icPl_donations",
      "tntIcPl_scores": "icPl_scores",
      "tntIcPl_highscore": "icPl_highscore",
      "tntIcPl_towns": "icPl_towns",
      "tntIcPl_buildings": "icPl_buildings",
      "tntIcPl_log": "icPl_log",
      "tntTooltipShowTransports": "tooltipShowTransports",
      "tntTooltipShowProduction": "tooltipShowProduction",
      "tntWorldDimUninhabited": "worldDimUninhabited",
      "tntShippingShiftDrop": "shippingShiftDrop",
      "tntBuildingsQueueOrder": "buildingsQueueOrder",
      "tntAbroadShow": "abroadShow",
      "tntAbroadCompare": "abroadCompare",
      "tntAbroadLoot": "abroadLoot",
      "tntIslandArmyButtons": "islandArmyButtons",
      "tntIslandOwnerNames": "islandOwnerNames",
      "tntIslandChipLabels": "islandChipLabels",
      "tntWorldArmyButtons": "worldArmyButtons",
      "tntWorldEnemyChips": "worldEnemyChips"
    };
    $("#tntOptionsClose").on("click", () => {
      Object.entries(settingHandlers).forEach(([elementId, settingKey]) => {
        tnt.settings.set(settingKey, $(`#${elementId}`).is(":checked"));
      });
      const prodH = parseInt($("#tntTooltipProduceHours").val(), 10);
      if (Number.isInteger(prodH) && prodH > 0 && prodH <= 720) tnt.settings.set("tooltipProduceHours", prodH);
      const specPos = parseInt($("#tntSpecialtyPosition").val(), 10);
      if (Number.isInteger(specPos) && specPos >= 0 && specPos <= 16) tnt.settings.set("cityShowSpecialtyPosition", specPos);
      const layoutPrefs = tnt.settings.getLayoutPrefs();
      const wantLayout = $("#tntLayoutMaintain").is(":checked");
      if (wantLayout !== !!layoutPrefs.maintainLayout) {
        layoutPrefs.maintainLayout = wantLayout;
        if (wantLayout) {
          tnt.utils.persistCurrentLayout();
          tnt.utils.applyLayoutDirectly();
        } else {
          tnt.settings.clearLayoutPrefs();
        }
        tnt.settings.setLayoutPrefs(layoutPrefs);
      }
      tnt.core.modules.list().forEach((m) => {
        const on = $(`#tntModule_${m.id}`).is(":checked");
        if (on !== m.enabled) tnt.core.modules.setEnabled(m.id, on);
      });
      if ($("#tntDebugEnable").length) {
        tnt.settings.set("debug", { enable: $("#tntDebugEnable").is(":checked") });
      }
      location.reload();
    });
    $("#tntLayoutCapture").on("click", () => {
      const layoutPrefs = tnt.settings.getLayoutPrefs();
      layoutPrefs.maintainLayout = true;
      tnt.utils.persistCurrentLayout();
      tnt.utils.applyLayoutDirectly();
      tnt.settings.setLayoutPrefs(layoutPrefs);
      tnt.core.debug.log("[TNT] Layout captured", 2);
      tnt.ui.openOptions(0);
    });
    $("#tntLayoutReset").on("click", () => {
      tnt.settings.clearLayoutPrefs();
      $("#tntLayoutMaintain").prop("checked", false);
      tnt.core.debug.log("[TNT] Layout reset", 2);
      tnt.ui.openOptions(0);
    });
  };

  // src/core/bus.js
  var bus_exports = {};
  __export(bus_exports, {
    createBus: () => createBus
  });
  function createBus({ now = () => Date.now(), onError = () => {
  } } = {}) {
    const exact = /* @__PURE__ */ new Map();
    const prefix = /* @__PURE__ */ new Map();
    let seq = 0;
    const listFor = (name) => {
      if (name === "*") return [prefix, ""];
      if (name.endsWith(":*")) return [prefix, name.slice(0, -1)];
      return [exact, name];
    };
    function off(name, fn) {
      const [map, key] = listFor(name);
      const list = map.get(key);
      if (!list) return;
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
      if (!list.length) map.delete(key);
    }
    function on(name, fn) {
      if (typeof name !== "string" || typeof fn !== "function") throw new TypeError("bus.on(name, fn) needs a string and a function");
      const [map, key] = listFor(name);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(fn);
      return () => off(name, fn);
    }
    function once(name, fn) {
      const un = on(name, (evt) => {
        un();
        fn(evt);
      });
      return un;
    }
    function emit(name, payload = {}, source = "unknown") {
      const evt = Object.freeze({ name, seq: ++seq, ts: now(), source, payload });
      const targets = [...exact.get(name) || []];
      for (const [key, list] of prefix) if (name.startsWith(key)) targets.push(...list);
      for (const fn of targets) {
        try {
          fn(evt);
        } catch (e) {
          try {
            onError(e, evt);
          } catch {
          }
        }
      }
      return evt;
    }
    return { on, once, off, emit, get seq() {
      return seq;
    } };
  }
  tnt.core.bus = createBus({
    onError: (e, evt) => tnt.core.debug?.warn?.(`[TNT] Subscriber for ${evt.name} failed: ${e && e.message}`, 1)
  });

  // src/core/store.js
  var store_exports = {};
  __export(store_exports, {
    createStore: () => createStore
  });
  var SCHEMA = 1;
  var LEGACY_KEY = "tnt_storage";
  var LEGACY_BACKUP_KEY = "tnt_storage.bak";
  function createStore(backend, { onWarn = () => {
  } } = {}) {
    const fullKey = (name) => `tnt:${name}`;
    function read(name) {
      let raw2;
      try {
        raw2 = backend.getItem(fullKey(name));
      } catch (e) {
        onWarn(`storage read failed for ${name}: ${e.message}`);
        return { data: {}, damaged: false };
      }
      if (raw2 == null) return { data: {}, damaged: false };
      try {
        const parsed = JSON.parse(raw2);
        if (parsed && typeof parsed === "object" && parsed.data && typeof parsed.data === "object") return { data: parsed.data, damaged: false };
      } catch {
      }
      onWarn(`storage entry ${fullKey(name)} is damaged; reading it as empty`);
      return { data: {}, damaged: true, raw: raw2 };
    }
    function write(name, data) {
      const current = read(name);
      try {
        if (current.damaged) backend.setItem(`${fullKey(name)}.corrupt`, current.raw);
        backend.setItem(fullKey(name), JSON.stringify({ v: SCHEMA, data }));
        return true;
      } catch (e) {
        onWarn(`storage write failed for ${name}: ${e.message}`);
        return false;
      }
    }
    function ns(name) {
      return {
        get: (key, fallback = null) => {
          const d = read(name).data;
          return key in d ? d[key] : fallback;
        },
        set: (key, value) => {
          const d = read(name).data;
          d[key] = value;
          return write(name, d);
        },
        remove: (key) => {
          const d = read(name).data;
          delete d[key];
          return write(name, d);
        },
        all: () => ({ ...read(name).data }),
        replace: (data) => write(name, { ...data }),
        clear: () => write(name, {})
      };
    }
    function migrate({ scriptVersion = null } = {}) {
      let migrated;
      try {
        if (backend.getItem(fullKey("core")) != null) return { status: "already-migrated" };
        const raw2 = backend.getItem(LEGACY_KEY);
        if (raw2 == null) return { status: "fresh" };
        let old;
        try {
          old = JSON.parse(raw2);
        } catch {
          return { status: "legacy-unreadable" };
        }
        if (!old || typeof old !== "object" || Array.isArray(old)) return { status: "legacy-unreadable" };
        backend.setItem(LEGACY_BACKUP_KEY, raw2);
        const { version: version2, settings, city, foreign, spy, avatar, ...rest } = old;
        const ok = ns("settings").replace(settings && typeof settings === "object" ? settings : {}) && ns("ikariam").replace({ city: city || {}, foreign: foreign || {}, spy: spy || {}, avatar: avatar || {} }) && ns("core").replace({ schema: SCHEMA, migratedFromVersion: version2 ?? null, migratedByVersion: scriptVersion, legacyExtra: rest });
        if (!ok) throw new Error("could not write the new keys");
        migrated = { status: "migrated" };
      } catch (e) {
        onWarn(`storage migration failed: ${e.message}`);
        return { status: "failed", error: e.message };
      }
      return migrated;
    }
    function loadLegacyShape() {
      if (backend.getItem(fullKey("core")) == null) return null;
      const core = ns("core").all(), ik = ns("ikariam").all();
      return {
        ...core.legacyExtra || {},
        version: core.version ?? core.migratedFromVersion ?? core.migratedByVersion ?? null,
        settings: ns("settings").all(),
        city: ik.city || {},
        foreign: ik.foreign || {},
        spy: ik.spy || {},
        avatar: ik.avatar || {},
        ...ik.island ? { island: ik.island } : {}
      };
    }
    function saveLegacyShape(obj) {
      const { version: version2, settings, city, foreign, spy, avatar, island, ...rest } = obj || {};
      const core = ns("core").all();
      return ns("settings").replace(settings || {}) && ns("ikariam").replace({ city: city || {}, foreign: foreign || {}, spy: spy || {}, avatar: avatar || {}, ...island ? { island } : {} }) && ns("core").replace({ ...core, schema: SCHEMA, version: version2 ?? core.version ?? null, legacyExtra: rest });
    }
    return { ns, migrate, loadLegacyShape, saveLegacyShape };
  }
  tnt.core.store = createStore(globalThis.localStorage, {
    onWarn: (m) => tnt.core.debug?.warn?.(`[TNT] ${m}`, 1)
  });

  // src/core/modules.js
  var modules_exports = {};
  __export(modules_exports, {
    createModuleManager: () => createModuleManager
  });
  function createModuleManager({ bus, store, debug = {} }) {
    const log = (level, msg) => {
      try {
        (debug[level] || debug.log)?.call(debug, msg, 1);
      } catch {
      }
    };
    const defs = /* @__PURE__ */ new Map();
    const running = /* @__PURE__ */ new Map();
    const core = () => store.ns("core");
    const settingsNs = () => store.ns("settings");
    function isEnabled(id) {
      const flags = core().get("enabled", {});
      if (id in flags) return !!flags[id];
      return defs.get(id)?.defaultEnabled !== false;
    }
    function optionsOf(id) {
      const def = defs.get(id);
      const saved = settingsNs().get("modules", {})[id] || {};
      const out = {};
      for (const [k, spec] of Object.entries(def?.options || {})) out[k] = k in saved ? saved[k] : spec.default;
      return out;
    }
    function makeCtx(id) {
      const unsubs = [];
      const scopedBus = {
        on: (name, fn) => {
          const un = bus.on(name, fn);
          unsubs.push(un);
          return un;
        },
        once: (name, fn) => {
          const un = bus.once(name, fn);
          unsubs.push(un);
          return un;
        },
        emit: (name, payload) => bus.emit(name, payload, id)
      };
      const settings = {
        get: (key) => optionsOf(id)[key],
        all: () => optionsOf(id),
        set: (key, value) => {
          if (!(key in (defs.get(id).options || {}))) throw new Error(`module ${id} has no option "${key}"`);
          const all = settingsNs().get("modules", {});
          all[id] = { ...all[id] || {}, [key]: value };
          return settingsNs().set("modules", all);
        }
      };
      return { ctx: { id, bus: scopedBus, settings, storage: store.ns(`mod:${id}`), debug }, unsubs };
    }
    function start(id) {
      const def = defs.get(id);
      if (!def || running.has(id)) return false;
      const { ctx, unsubs } = makeCtx(id);
      try {
        def.init(ctx);
      } catch (e) {
        unsubs.splice(0).forEach((u) => u());
        log("error", `[TNT] Module ${id} failed to start: ${e && e.message}`);
        bus.emit("core:module.failed", { id, phase: "init", message: String(e && e.message) }, "core");
        return false;
      }
      running.set(id, { ctx, unsubs });
      bus.emit("core:module.started", { id }, "core");
      return true;
    }
    function stop(id) {
      const r = running.get(id);
      if (!r) return false;
      running.delete(id);
      try {
        defs.get(id).destroy?.();
      } catch (e) {
        log("error", `[TNT] Module ${id} failed to stop cleanly: ${e && e.message}`);
        bus.emit("core:module.failed", { id, phase: "destroy", message: String(e && e.message) }, "core");
      }
      r.unsubs.splice(0).forEach((u) => u());
      bus.emit("core:module.stopped", { id }, "core");
      return true;
    }
    return {
      register(def) {
        if (!def || typeof def.id !== "string" || !def.id || typeof def.init !== "function") throw new TypeError("a module needs a string id and an init function");
        if (defs.has(def.id)) throw new Error(`module "${def.id}" is already registered`);
        defs.set(def.id, def);
      },
      startAll() {
        for (const id of defs.keys()) if (isEnabled(id)) start(id);
      },
      stopAll() {
        for (const id of [...running.keys()].reverse()) stop(id);
      },
      setEnabled(id, on) {
        if (!defs.has(id)) throw new Error(`unknown module "${id}"`);
        const flags = core().get("enabled", {});
        flags[id] = !!on;
        core().set("enabled", flags);
        return on ? start(id) : stop(id);
      },
      isEnabled,
      isRunning: (id) => running.has(id),
      options: optionsOf,
      list: () => [...defs.values()].map((d) => ({ id: d.id, name: d.name || d.id, description: d.description || "", enabled: isEnabled(d.id), running: running.has(d.id) }))
    };
  }
  tnt.core.modules = createModuleManager({ bus: tnt.core.bus, store: tnt.core.store, debug: tnt.core.debug });

  // src/shared/util.js
  var util_exports = {};
  tnt.utils.safeGet = function(getter, defaultValue = null) {
    try {
      return getter();
    } catch (e) {
      tnt.core.debug.log(`Error in safeGet: ${e.message}`);
      return defaultValue;
    }
  };

  // src/ikariam/hook.js
  var hook_exports = {};
  tnt.core.events = {
    init() {
      tnt.core.debug.log("[TNT] Responder overrides are replaced by the parseResponse hook (see hook-observe.js)", 2);
    }
  };

  // src/ikariam/normalize.js
  var normalize_exports = {};
  __export(normalize_exports, {
    blockerOf: () => blockerOf,
    isIslandBackground: () => isIslandBackground,
    normalizeBackground: () => normalizeBackground,
    normalizeHeader: () => normalizeHeader,
    normalizeIsland: () => normalizeIsland,
    occupierOf: () => occupierOf
  });
  var num = (v) => {
    if (v === null || v === void 0 || v === "") return null;
    const n2 = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n2) ? n2 : null;
  };
  var str = (v) => v === null || v === void 0 ? null : String(v);
  var bool = (v) => v === null || v === void 0 ? null : !!Number(v) || v === true;
  var need = (v, what) => {
    if (!v || typeof v !== "object" || Array.isArray(v)) throw new TypeError(`${what} is not an object`);
    return v;
  };
  var RES = [["wood", "resource"], ["wine", 1], ["marble", 2], ["crystal", 3], ["sulfur", 4]];
  var perResource = (src) => Object.fromEntries(RES.map(([name, key]) => [name, num(src?.[key])]));
  function normalizeHeader(header) {
    const h = need(header, "headerData");
    return {
      player: {
        gold: num(h.gold),
        ambrosia: num(h.ambrosia),
        income: num(h.income),
        upkeep: num(h.upkeep),
        scientistsUpkeep: num(h.scientistsUpkeep),
        godGoldResult: num(h.godGoldResult)
      },
      resources: { ...perResource(h.currentResources), population: num(h.currentResources?.population), citizens: num(h.currentResources?.citizens) },
      capacity: perResource(h.maxResources),
      production: {
        wood: num(h.resourceProduction),
        tradegood: num(h.tradegoodProduction),
        tradegoodType: num(h.producedTradegood),
        wineSpendings: num(h.wineSpendings),
        // production bonuses of the CURRENT town, sent with every reply (headerData.activeResourceBonuses / activeTradegoodBonuses):
        // god = the town's worshipped god's bonus in %, adVideo = Cinetheatre bonus in %, premium = Premium bonus (e.g. the 24h paddle wheel, +20) in %. null = the reply did not carry them.
        bonus: {
          wood: { god: num(h.activeResourceBonuses?.activeGodBonus), adVideo: num(h.activeResourceBonuses?.activeAdVideoResourceBonus), premium: num(h.activeResourceBonuses?.activePremiumResourceBonus) },
          tradegood: { god: num(h.activeTradegoodBonuses?.activeGodBonus), adVideo: num(h.activeTradegoodBonuses?.activeAdVideoTradegoodBonus), premium: num(h.activeTradegoodBonuses?.activePremiumTradegoodBonus) }
        }
      },
      transporters: { free: num(h.freeTransporters), max: num(h.maxTransporters), freeFreighters: num(h.freeFreighters), maxFreighters: num(h.maxFreighters) },
      // city list as the dropdown reports it
      cities: normalizeCityList(h.cityDropdownMenu),
      selectedCityId: selectedCityId(h.cityDropdownMenu),
      // relatedCity.owncity is 1 when the header describes one of the player's own cities
      isOwnCity: h.relatedCity && typeof h.relatedCity === "object" ? !!Number(h.relatedCity.owncity) : null
    };
  }
  function selectedCityId(menu) {
    const sel = menu && typeof menu.selectedCity === "string" ? menu.selectedCity : null;
    const m = sel && /^city_(\d+)$/.exec(sel);
    return m ? Number(m[1]) : null;
  }
  function normalizeCityList(menu) {
    if (!menu || typeof menu !== "object") return null;
    const out = [];
    for (const [k, v] of Object.entries(menu)) {
      if (!/^city_\d+$/.test(k) || !v || typeof v !== "object") continue;
      out.push({ id: num(v.id), name: str(v.name), coords: str(v.coords), tradegood: num(v.tradegood), relationship: str(v.relationship) });
    }
    return out;
  }
  function isIslandBackground(b) {
    return !!b && typeof b === "object" && !Array.isArray(b.position) && Array.isArray(b.cities) && b.islandId !== void 0 && String(b.islandId) === String(b.id);
  }
  var infoPlayer = (o) => {
    if (!o || typeof o !== "object" || !num(o.id)) return null;
    let name = String(o.name || "").trim(), tag = "";
    const m = /^(.*?)\s*\[([^\]]*)\]\s*$/.exec(name);
    if (m) {
      name = m[1].trim();
      tag = m[2];
    }
    if (!tag) {
      const t = /\[([^\]]*)\]\s*$/.exec(String(o.tooltip || ""));
      if (t) tag = t[1];
    }
    return { id: num(o.id), name, allyTag: tag };
  };
  var blockerOf = (c) => c && c.infos && /block/i.test(String(c.infos.fleetAction?.color || "") + String(c.infos.fleetAction?.tooltip || "")) ? infoPlayer(c.infos.fleetAction) : null;
  function occupierOf(c) {
    if (!c || typeof c !== "object") return null;
    const real = infoPlayer(c.infos && c.infos.occupation);
    if (real) return real;
    let id = null, name = "", tag = "";
    for (const [k, v] of Object.entries(c)) {
      if (!/occup|blockad|besieg/i.test(k) || v === null || v === void 0 || v === "" || v === 0 || v === false) continue;
      if (v && typeof v === "object") {
        const i = num(v.id ?? v.ownerId ?? v.avatarId), n2 = str(v.name ?? v.ownerName ?? v.playerName);
        if (i) id = id ?? i;
        if (n2 && !name) name = n2;
      } else if (typeof v === "number" || /^\d+$/.test(String(v))) {
        if (/id$/i.test(k) || id === null) id = id ?? num(v);
      } else if (typeof v === "string" && !/^(true|false)$/i.test(v)) {
        if (/tag|ally/i.test(k)) tag = v;
        else if (!name) name = v;
      }
    }
    const m = /^(.*?)\s*\[([^\]]*)\]\s*$/.exec(name);
    if (m) {
      name = m[1].trim();
      tag = tag || m[2];
    }
    return id || name ? { id, name, allyTag: tag } : null;
  }
  function normalizeIsland(background) {
    const b = need(background, "backgroundData");
    return {
      id: num(b.islandId),
      name: str(b.name),
      type: num(b.type),
      // Coordinates identify the island for storage; levels are the island's shared mines (every city there uses the same ones).
      x: num(b.islandXCoord ?? b.xCoord),
      y: num(b.islandYCoord ?? b.yCoord),
      tradegoodType: num(b.tradegood),
      woodLevel: num(b.resourceLevel),
      tradegoodLevel: num(b.tradegoodLevel),
      woodUpgradeEnd: num(b.resourceEndUpgradeTime),
      tradegoodUpgradeEnd: num(b.tradegoodEndUpgradeTime),
      wonder: num(b.wonder),
      wonderLevel: num(b.wonderLevel),
      wonderName: str(b.wonderName),
      // free building plots arrive as entries with id -1 ("Building ground"); they are not cities
      cities: (Array.isArray(b.cities) ? b.cities : []).filter((c) => c && num(c.id) !== null && num(c.id) > 0).map((c) => ({
        id: num(c?.id),
        name: str(c?.name),
        ownerId: num(c?.ownerId),
        ownerName: str(c?.ownerName),
        level: num(c?.level),
        state: str(c?.state),
        // the owner's alliance as the island view sends it (id 0 = none, tag only present with an alliance) and the plague flag
        ownerAllyId: num(c?.ownerAllyId),
        ownerAllyTag: str(c?.ownerAllyTag),
        plague: c?.infestedByPlague === true,
        ...occupierOf(c) ? { occupier: occupierOf(c) } : {},
        ...blockerOf(c) ? { blocker: blockerOf(c) } : {}
      }))
    };
  }
  function normalizeBackground(background) {
    const b = need(background, "backgroundData");
    const buildings = [];
    const constructionSlot = num(b.underConstruction);
    (Array.isArray(b.position) ? b.position : []).forEach((p, slot) => {
      if (!p || typeof p.building !== "string" || p.building.startsWith("buildingGround")) return;
      const [type, ...classes] = p.building.split(/\s+/);
      buildings.push({
        slot,
        type,
        name: str(p.name),
        level: num(p.level),
        isBusy: bool(p.isBusy),
        canUpgrade: bool(p.canUpgrade),
        isMaxLevel: bool(p.isMaxLevel),
        underConstruction: classes.includes("constructionSite") || constructionSlot !== null && constructionSlot >= 0 && slot === constructionSlot,
        completedAt: num(p.completed)
      });
    });
    return {
      city: {
        id: num(b.id),
        name: str(b.name),
        ownerId: num(b.ownerId),
        ownerName: str(b.ownerName),
        isCapital: bool(b.isCapital),
        islandId: num(b.islandId),
        islandName: str(b.islandName),
        islandX: num(b.islandXCoord),
        islandY: num(b.islandYCoord),
        underConstruction: constructionSlot,
        upgradeStart: num(b.startUpgradeTime),
        upgradeEnd: num(b.endUpgradeTime)
      },
      buildings
    };
  }

  // src/ikariam/observer.js
  var observer_exports = {};
  __export(observer_exports, {
    createObserver: () => createObserver,
    parseAcademy: () => parseAcademy,
    parseGarrison: () => parseGarrison,
    parseTavern: () => parseTavern,
    parseTownHall: () => parseTownHall,
    parseTroops: () => parseTroops,
    partialTownHall: () => partialTownHall
  });

  // src/ikariam/fleetView.js
  var fleetView_exports = {};
  __export(fleetView_exports, {
    goodKey: () => goodKey,
    parseFleetView: () => parseFleetView,
    textSeconds: () => textSeconds
  });
  var GOODS = [["wood", /wood|building|timber|material/i], ["wine", /wine/i], ["marble", /marble/i], ["crystal", /crystal|glass/i], ["sulfur", /sul(?:f|ph)ur/i]];
  var goodKey = (name) => (GOODS.find(([, re]) => re.test(name)) || [null])[0];
  var decode = (s) => String(s ?? "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;|&#34;/g, '"').replace(/&#0?39;/g, "'").trim();
  var cityOf = (html, cls) => {
    const m = new RegExp(`<td class="${cls}">[\\s\\S]*?cityId=(\\d+)[^>]*>([^<]*)</a>`).exec(html);
    return m ? { id: Number(m[1]), name: decode(m[2]) } : null;
  };
  var nameOf = (html, cls) => {
    const m = new RegExp(`<td class="${cls}">([\\s\\S]*?)</td>`).exec(html);
    const t = m ? decode(m[1].replace(/<[^>]*>/g, " ").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ")) : "";
    return t ? { id: null, name: t } : null;
  };
  function textSeconds(text3) {
    if (!text3) return null;
    let sec = 0, found = false;
    for (const m of String(text3).matchAll(/(\d+)\s*([dhms])/g)) {
      found = true;
      sec += Number(m[1]) * { d: 86400, h: 3600, m: 60, s: 1 }[m[2]];
    }
    return found ? sec : null;
  }
  function parseFleetView(html) {
    if (typeof html !== "string" || !/class="eventRow"/.test(html)) return html && /id="mainview"/.test(html) && /Trade Fleet|merchantNavy|table01/.test(html) ? { fleets: [] } : null;
    const countdowns = {};
    for (const call of html.matchAll(/getCountdown\s*\(([^)]*)\)/g)) {
      const end = /enddate["']?\s*:\s*["']?(\d+)/.exec(call[1]), cur = /currentdate["']?\s*:\s*["']?(\d+)/.exec(call[1]), el = /\bel["']?\s*:\s*["']?(eta\d+)/.exec(call[1]);
      if (end && cur && el) countdowns[el[1]] = Number(end[1]) - Number(cur[1]);
    }
    const fleets = [];
    const headings = [...html.matchAll(/Troop transports|Goods transports/gi)].map((m) => ({ at: m.index, troops: /^troop/i.test(m[0]) }));
    let pos = 0;
    for (const chunk of html.split(/<tr class="eventRow">/).slice(1)) {
      pos = html.indexOf(chunk, pos);
      const before = headings.filter((h) => h.at < pos).pop();
      pos += 1;
      const troops = !!(before && before.troops);
      const ships = {};
      for (const m of chunk.matchAll(/ship_(transport|premium_transport|freighter) icon40"><\/span><\/td>\s*<td>(\d+)<\/td>/g)) ships[m[1] === "premium_transport" ? "premium" : m[1]] = Number(m[2]);
      const mission = /mission_icon (\w+)"\s*title="([^"]*)"/.exec(chunk);
      const from = cityOf(chunk, "source") || (troops ? nameOf(chunk, "source") : null), target = cityOf(chunk, "target") || (troops ? nameOf(chunk, "target") : null);
      if (!from || !target) continue;
      const owner = /<td class="target">[\s\S]*?receiverId=(\d+)[^>]*>\(([^)]*)\)/.exec(chunk);
      const etaId = (/\bid\s*=\s*["'](eta\d+)["']/.exec(chunk) || [])[1];
      const returning = /<td class="returning">/.test(chunk);
      const cargo = {}, seen = /* @__PURE__ */ new Set();
      let unknownGoods = 0;
      let units = null;
      if (troops) {
        const load = /([\d.,]+)\s*\/\s*([\d.,]+)/.exec(chunk.replace(/<[^>]*>/g, " "));
        const byUnit = {};
        for (const m of chunk.matchAll(/title="([\d.,]+) ([^"]+)"/g)) byUnit[decode(m[2])] = Number(m[1].replace(/[.,]/g, ""));
        const num16 = (x) => Number(String(x).replace(/[.,]/g, ""));
        units = { count: load ? num16(load[1]) : Object.values(byUnit).reduce((a, b) => a + b, 0), capacity: load ? num16(load[2]) : null, byUnit };
        const n2 = /<td[^>]*>\s*(\d+)\s*(?:<|\s)/.exec(chunk);
        if (n2 && !ships.transport && !ships.freighter && !ships.premium) ships.transport = Number(n2[1]);
      }
      const payload = troops ? null : /<div class="payload">([\s\S]*?)<\/div>/.exec(chunk);
      if (payload) for (const m of payload[1].matchAll(/title="([\d.,]+) ([^"]+)"/g)) {
        if (seen.has(m[0])) continue;
        seen.add(m[0]);
        const key = goodKey(decode(m[2])), n2 = Number(m[1].replace(/[.,]/g, ""));
        if (key) cargo[key] = (cargo[key] || 0) + n2;
        else unknownGoods += n2;
      }
      fleets.push({
        eventId: Number((/eventId=(\d+)/.exec(chunk) || [])[1] || (etaId || "").replace("eta", "")) || null,
        mission: mission ? mission[1] : null,
        missionTitle: mission ? decode(mission[2]) : "",
        troops,
        units,
        returning,
        loading: /\(loading\)/i.test(chunk) || /loading/i.test(mission ? mission[2] : ""),
        ships: { transport: ships.transport || 0, premium: ships.premium || 0, freighter: ships.freighter || 0 },
        from,
        to: returning ? from : target,
        other: returning ? target : from,
        owner: owner ? decode(owner[2]) : null,
        endsIn: etaId in countdowns ? countdowns[etaId] : textSeconds((new RegExp(`id\\s*=\\s*["']${etaId}["'][^>]*>([^<]*)<`).exec(chunk) || [])[1]),
        cargo,
        unknownGoods
      });
      if (troops) fleets[fleets.length - 1].raw = chunk.replace(/\s+/g, " ").slice(0, 900);
      if (fleets[fleets.length - 1].endsIn === null) {
        const i = chunk.indexOf("eta");
        fleets[fleets.length - 1].etaRaw = JSON.stringify(chunk.slice(Math.max(0, i - 60), i + 240));
      }
    }
    return { fleets };
  }

  // src/ikariam/upgradeCost.js
  var upgradeCost_exports = {};
  __export(upgradeCost_exports, {
    RESOURCES: () => RESOURCES,
    parseUpgradeCost: () => parseUpgradeCost
  });
  var RESOURCES = ["wood", "wine", "marble", "crystal", "sulfur"];
  var digits = (s) => {
    const d = String(s ?? "").replace(/\D/g, "");
    return d === "" ? null : Number(d);
  };
  function parseUpgradeCost(html) {
    if (typeof html !== "string") return null;
    const start = html.indexOf('id="buildingUpgrade"');
    if (start < 0) return null;
    const end = html.indexOf('id="informationSidebar"', start);
    const box = html.slice(start, end > start ? end : start + 6e3);
    const link = box.match(/cityId=(\d+)&(?:amp;)?position=(\d+)/);
    const head = box.match(/<h4>([^<]*)<\/h4>\s*<ul class="resources/);
    const level = head ? digits(head[1]) : null;
    if (!link || level === null) return null;
    const out = { cityId: Number(link[1]), position: Number(link[2]), level, wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0, time: null };
    for (const m of box.matchAll(/<li class="(wood|wine|marble|crystal|glass|sulfur)\b[^"]*"([^>]*)>\s*<span class="accesshint">[^<]*<\/span>([^<]*)</g)) {
      const title = m[2].match(/title="([^"]*)"/);
      const n2 = digits(title ? title[1].split(":").pop() : null) ?? (/[a-zA-Z]/.test(m[3]) ? null : digits(m[3]));
      if (n2 === null) return null;
      out[m[1] === "glass" ? "crystal" : m[1]] = n2;
    }
    const time = box.match(/<li class="time">\s*<span class="accesshint">[^<]*<\/span>\s*([^<]*)/);
    out.time = time ? time[1].trim() || null : null;
    return out;
  }

  // src/ikariam/mineView.js
  var mineView_exports = {};
  __export(mineView_exports, {
    parseMineView: () => parseMineView
  });
  var digits2 = (s) => {
    const t = String(s ?? "").trim();
    if (/[a-zA-Z]/.test(t)) return null;
    const d = t.replace(/\D/g, "");
    return d === "" ? null : Number(d);
  };
  var firstInt = (s) => {
    const m = /\d[\d,.]*/.exec(String(s ?? ""));
    return m ? Number(m[0].replace(/\D/g, "")) : null;
  };
  var text = (s) => String(s ?? "").replace(/<[^>]*>/g, "").replace(/&bull;|&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  var signed = (s) => {
    const m = /([+-])?\s*(\d+(?:\.\d+)?)\s*%/.exec(String(s ?? ""));
    return m ? (m[1] === "-" ? -1 : 1) * Math.round(Number(m[2]) * 100) / 100 + 0 : null;
  };
  function parseMineView(view, html, template2) {
    if (view !== "resource" && view !== "tradegood" || typeof html !== "string") return null;
    const tpl = template2 && typeof template2 === "object" ? template2 : {};
    const level = digits2((/<div class="center building_level">[\s\S]*?<p class="headline_huge bold">([^<]*)<\/p>/.exec(html) || [])[1]);
    const heads = [...html.matchAll(/<h4 class="bold center">([^<]*)<\/h4>\s*<ul class="resources">\s*<li class="[^"]*">([^<]*)<\/li>/g)];
    const required = heads[0] ? digits2(heads[0][2]) : null;
    const available = heads[1] ? digits2(heads[1][2]) : null;
    if (level === null) return null;
    const cb = tpl.js_ResourceSlider?.slider?.callback_data || {};
    const bonuses = [];
    const table = /<table class="breakdown_table">([\s\S]*?)<\/table>/.exec(html);
    if (table) {
      for (const r of table[1].matchAll(/<tr>\s*<td[^>]*>([^<]*)<\/td>\s*<td([^>]*)>([^<]*)<\/td>\s*<\/tr>/g)) {
        const pct2 = signed(r[3]);
        const id = (/id="js_resource_tooltip_([a-zA-Z_]+?)(?:_production)?_bonus"/.exec(r[2]) || [])[1];
        if (pct2 !== null) bonuses.push({ label: text(r[1]).replace(/:$/, "").trim(), pct: pct2, ...id ? { key: { god: "god", adVideo: "adVideo", helios_tower: "helios", premium: "premium", server: "server" }[id] || id } : {} });
      }
    }
    const cd = tpl.videoOfferCountdown?.countdown;
    const players = [];
    for (const r of String(tpl.donationTableContainer || "").matchAll(/<tr class="([^"]*avatar[^"]*)">([\s\S]*?)<\/tr>/g)) {
      const cell = (c) => (new RegExp(`<td class="${c}[^"]*">([\\s\\S]*?)</td>`).exec(r[2]) || [])[1];
      players.push({
        name: text((/<span class=['"]avatarName['"]>([^<]*)<\/span>/.exec(r[2]) || [])[1]),
        town: text(cell("cityName")),
        level: firstInt(text(cell("cityLevel"))),
        workers: firstInt(text(cell("cityWorkers"))),
        donated: firstInt(text(cell("ownerDonation"))),
        own: /\bown\b/.test(r[1]),
        avatarId: digits2((/avatarId=(\d+)/.exec(r[2]) || [])[1])
        // the player's id from the profile link
      });
    }
    const num16 = (v) => Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : null;
    return {
      kind: view === "resource" ? "wood" : "tradegood",
      level,
      required,
      available,
      cityId: digits2((/name="cityId" value="(\d+)"/.exec(html) || [])[1]) || digits2(tpl.cityIdFromUrl) || null,
      // the page-load HTML carries cityId 0
      // the most workers this mine takes at its level = the slider's top end (field names assumed, first one present wins)
      maxWorkers: (() => {
        const sl = tpl.js_ResourceSlider?.slider || {};
        for (const k of ["max_value", "maxValue", "upper_limit", "max"]) {
          const v = num16(sl[k]);
          if (v !== null && v > 0) return v;
        }
        return null;
      })(),
      workers: num16(tpl.valueWorkers),
      citizens: num16(tpl.valueCitizens),
      income: num16(tpl.valueWorkCosts),
      // a screen read from the page (not a reply) has no slider data: production = workers x (1 + the added bonuses)
      ratio: num16(cb.production_ratio) ?? (bonuses.length ? 1 + bonuses.reduce((a, b) => a + b.pct, 0) / 100 : null),
      basic: num16(tpl.js_resource_tooltip_basic_production?.text),
      total: num16(tpl.js_resource_tooltip_total_production?.text),
      bonuses,
      motivationEnd: num16(cd?.enddate),
      players
    };
  }

  // src/ikariam/researchView.js
  var researchView_exports = {};
  __export(researchView_exports, {
    parseResearchAdvisor: () => parseResearchAdvisor
  });
  var num2 = (v) => {
    const n2 = Number(String(v ?? "").replace(/,/g, ""));
    return String(v ?? "").trim() !== "" && Number.isFinite(n2) ? n2 : null;
  };
  function parseResearchAdvisor(t) {
    if (!t || typeof t !== "object" || !("js_researchAdvisorPoints" in t)) return null;
    const out = { points: num2(t.js_researchAdvisorPoints), perHour: num2(t.js_researchAdvisorTime), scientists: num2(t.js_researchAdvisorScientists), area: null, areas: [], list: [] };
    for (let i = 0; i < 12; i++) {
      const type = t[`js_researchAdvisorChangeResearchTypeTxt${i}`];
      if (typeof type !== "string") break;
      const pb = t[`js_researchAdvisorProgressbar${i}`]?.progressbar;
      const cost = t[`js_researchAdvisorNextResearchCost${i}`];
      out.areas.push({
        type,
        next: t[`js_researchAdvisorNextResearchName${i}`] ?? null,
        cost: num2(cost && typeof cost === "object" ? cost.text : cost),
        start: pb?.startdate ?? null,
        end: pb?.enddate ?? null,
        now: pb?.currentdate ?? null
      });
      if (t[`js_researchAdvisorChangeResearchType${i}`]?.class === "active") out.area = type;
    }
    if (!out.area && typeof t.js_researchAdvisorCurrResearchType === "string") out.area = t.js_researchAdvisorCurrResearchType || null;
    try {
      const raw2 = t.load_js?.params ?? t.new_js_params;
      const p = typeof raw2 === "string" ? JSON.parse(raw2) : raw2;
      for (const [name, v] of Object.entries(p?.currResearchType || {})) {
        const id = /researchId=(\d+)/.exec(v.aHref || "")?.[1];
        if (!id) continue;
        const cls = `${v.liClass || ""} ${v.aClass || ""}`;
        out.list.push({ id: Number(id), name, state: /explored/.test(cls) ? "done" : /gray/.test(cls) ? "locked" : "open" });
      }
    } catch {
    }
    return out;
  }

  // src/ikariam/advisorView.js
  var advisorView_exports = {};
  __export(advisorView_exports, {
    ADVISOR_NAMES: () => ADVISOR_NAMES,
    advisorPicture: () => advisorPicture,
    parseAdvisors: () => parseAdvisors
  });
  var ALIAS = { cities: "cities", city: "cities", mayor: "cities", tradeadvisor: "cities", military: "military", general: "military", militaryadvisor: "military", research: "research", scientist: "research", researchadvisor: "research", diplomacy: "diplomacy", diplomat: "diplomacy", diplomacyadvisor: "diplomacy" };
  function classText(v) {
    if (typeof v === "string") return v;
    if (v && typeof v === "object") return Object.entries(v).filter(([, x]) => typeof x === "string" && x.length < 80 && !/^(https?:)?\/\//.test(x)).map(([, x]) => x).join(" ");
    return "";
  }
  function parseAdvisors(advisors) {
    if (!advisors || typeof advisors !== "object" || Array.isArray(advisors)) return null;
    const out = {};
    let found = 0;
    for (const [name, v] of Object.entries(advisors)) {
      const k = ALIAS[String(name).toLowerCase()];
      if (!k || out[k] || v === void 0 || v === null) continue;
      const c = classText(v).toLowerCase();
      const flagged = typeof v === "object" && (v.alert === true || v.alert === 1 || v.alert === "1");
      out[k] = { state: flagged || /alert/.test(c) ? "alert" : /active/.test(c) ? "active" : "normal", premium: /premium/.test(c), raw: typeof v === "string" ? v : JSON.stringify(v) };
      found++;
    }
    return found ? out : null;
  }
  var ADVISOR_NAMES = { cities: "Mayor", military: "General", research: "Scientist", diplomacy: "Diplomat" };
  var PICTURE = { cities: "mayor", military: "general_alert", research: "scientist", diplomacy: "diplomat" };
  var advisorPicture = (k) => `https://${location.hostname.split(".")[0]}.ikariam.gameforge.com/cdn/all/both/layout/advisors/${PICTURE[k] || "mayor"}${k === "military" ? "_premium" : ""}.png`;

  // src/shared/buildingCosts.js
  var buildingCosts_exports = {};
  __export(buildingCosts_exports, {
    REDUCER: () => REDUCER,
    RESOURCES: () => RESOURCES2,
    costFor: () => costFor,
    learnWorldDiscount: () => learnWorldDiscount,
    nextLevel: () => nextLevel,
    pruneCosts: () => pruneCosts,
    reducerLevels: () => reducerLevels
  });
  var RESOURCES2 = ["wood", "wine", "marble", "crystal", "sulfur"];
  var REDUCER = { wood: "carpentering", wine: "vineyard", marble: "architect", crystal: "optician", sulfur: "fireworker" };
  var pct = (lvl) => Math.min(50, Math.max(0, Number(lvl) || 0)) / 100;
  function reducerLevels(buildings) {
    const out = {};
    const list = Array.isArray(buildings) ? buildings : Object.entries(buildings || {}).flatMap(([type, l]) => (Array.isArray(l) ? l : []).map((b) => ({ ...b, type })));
    for (const r of RESOURCES2) out[r] = list.filter((b) => b.type === REDUCER[r]).reduce((m, b) => Math.max(m, Number(b.level) || 0), 0);
    return out;
  }
  var nextLevel = (b) => (Number(b.level) || 0) + 1 + (b.underConstruction ? 1 : 0);
  function pruneCosts(costs, buildings) {
    const byPos = {};
    for (const [type, l] of Object.entries(buildings || {})) for (const b of Array.isArray(l) ? l : []) byPos[String(b.position)] = { ...b, type };
    const out = {};
    for (const [pos, e] of Object.entries(costs || {})) {
      const b = byPos[String(pos)];
      if (!b || b.type !== e.type) continue;
      if (nextLevel(b) - 1 >= e.level) continue;
      out[pos] = e;
    }
    return out;
  }
  function learnWorldDiscount(entries) {
    const found = [];
    for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i], b = entries[j];
      if (a.type !== b.type || a.level !== b.level) continue;
      for (const r of RESOURCES2) {
        const rA = pct(a.reducers?.[r]), rB = pct(b.reducers?.[r]);
        if (rA === rB || a[r] === b[r] || !a[r] || !b[r]) continue;
        const R = (a[r] * (1 - rB) - b[r] * (1 - rA)) / (a[r] - b[r]);
        if (Number.isFinite(R) && R >= 0 && R < 0.6) found.push(R);
      }
    }
    if (!found.length) return null;
    found.sort((x, y) => x - y);
    return found[Math.floor(found.length / 2)];
  }
  function costFor(target, entries, worldDiscount = null) {
    const same4 = entries.filter((e) => e.type === target.type && e.level === target.level);
    if (!same4.length) return null;
    const exact = same4.find((e) => RESOURCES2.every((r) => pct(e.reducers?.[r]) === pct(target.reducers?.[r])));
    const pickEntry = exact || same4[0];
    const out = { time: pickEntry.time ?? null, approx: false };
    for (const r of RESOURCES2) {
      const have = same4.find((e2) => pct(e2.reducers?.[r]) === pct(target.reducers?.[r]));
      if (have) {
        out[r] = have[r];
        continue;
      }
      if (worldDiscount === null) {
        out[r] = null;
        out.approx = true;
        continue;
      }
      const e = same4[0], den = 1 - worldDiscount - pct(e.reducers?.[r]);
      out[r] = den > 0 ? Math.round(e[r] / den * (1 - worldDiscount - pct(target.reducers?.[r]))) : null;
      out.approx = true;
    }
    return out;
  }

  // src/ikariam/observer.js
  var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  var isOwnId = (id, cities) => Array.isArray(cities) && cities.some((c) => c.id === Number(id) && c.relationship === "ownCity");
  var clone = (v) => v === void 0 ? void 0 : JSON.parse(JSON.stringify(v));
  var deepFreeze = (o) => {
    if (o && typeof o === "object") {
      Object.values(o).forEach(deepFreeze);
      Object.freeze(o);
    }
    return o;
  };
  var num3 = (v) => {
    const n2 = Number(typeof v === "object" && v !== null ? v.text : v);
    return Number.isFinite(n2) ? n2 : null;
  };
  function parseGarrison(t) {
    if (!t || typeof t !== "object") return null;
    const units = num3(t.js_GarrisonLand), ships = num3(t.js_GarrisonSea);
    if (units === null || ships === null) return null;
    return { units, ships, unitsLimit: num3(t.js_TownHallGarrisonLimitLand), shipsLimit: num3(t.js_TownHallGarrisonLimitSea) };
  }
  var numc = (v) => {
    const raw2 = typeof v === "object" && v !== null ? v.text ?? v.value ?? v.html ?? "" : v ?? "";
    const s = String(raw2).replace(/<[^>]*>/g, "").replace(/[,\s%]/g, "");
    if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
    return Number(s);
  };
  function htmlNumber(html, re) {
    if (typeof html !== "string") return null;
    for (const tag of html.match(/<input\b[^>]*>/gi) || []) {
      if (!re.test(tag)) continue;
      const m = /\bvalue="\s*([\d,.]+)\s*"/i.exec(tag);
      if (m) return numc(m[1]);
    }
    return null;
  }
  function parseAcademy(t) {
    const sl = t && typeof t === "object" ? t.js_AcademySlider : null;
    if (sl === null || sl === void 0) return null;
    const find = (o, depth = 0) => {
      if (!o || typeof o !== "object" || depth > 4) return null;
      for (const k of ["max_value", "maxValue", "upper_limit", "max"]) {
        const v = numc(o[k]);
        if (v !== null && v > 0) return v;
      }
      for (const v of Object.values(o)) {
        const r = find(v, depth + 1);
        if (r !== null) return r;
      }
      return null;
    };
    const max = find(sl);
    const cur = (o, depth = 0) => {
      if (!o || typeof o !== "object" || depth > 4) return null;
      for (const k of ["ini_value", "startScientists", "initialValue", "actualValue", "startValue", "start", "value", "current"]) {
        const v = numc(o[k]);
        if (v !== null && v >= 0) return v;
      }
      for (const v of Object.values(o)) {
        const r = cur(v, depth + 1);
        if (r !== null) return r;
      }
      return null;
    };
    let raw2 = null;
    try {
      raw2 = JSON.stringify(sl).slice(0, 400);
    } catch (e) {
    }
    const scientists = cur(sl);
    return max === null && scientists === null ? null : { maxScientists: max, scientists, raw: raw2 };
  }
  function parseTavern(html, t) {
    let growth = null;
    if (typeof html === "string") {
      const text3 = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
      const m = /Growth\s*:?\s*([+-]?\d[\d,]*(?:\.\d+)?)/i.exec(text3);
      if (m) growth = numc(m[1]);
    }
    if (growth === null && t && typeof t === "object") {
      for (const k of Object.keys(t)) if (/rowth/.test(k) && numc(t[k]) !== null) {
        growth = numc(t[k]);
        break;
      }
    }
    let satisfaction = null, mood = null;
    if (typeof html === "string") {
      const text3 = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
      const s = /([+-]?\d[\d,]*)\s*Satisfied\s+citizens/i.exec(text3);
      if (s) satisfaction = numc(s[1]);
      const f = /smilies\/(outraged|sad|neutral|happy|ecstatic)\.png/i.exec(html) || /class="[^"]*\b(outraged|sad|neutral|happy|ecstatic)\b[^"]*"/i.exec(html);
      if (f) mood = f[1].toLowerCase();
    }
    if (!mood && t && typeof t === "object" && t.citySatisfaction && typeof t.citySatisfaction === "object") {
      const f = /\b(outraged|sad|neutral|happy|ecstatic|euphoric)\b/i.exec(String(t.citySatisfaction.class || ""));
      if (f) mood = f[1].toLowerCase();
    }
    if (satisfaction === null && t && typeof t === "object" && numc(t.citySatisfaction) !== null) satisfaction = numc(t.citySatisfaction);
    if (growth === null && satisfaction === null && !mood) return null;
    return { ...growth === null ? {} : { growth }, ...satisfaction === null ? {} : { satisfiedCitizens: satisfaction }, ...mood ? { mood } : {} };
  }
  function parseTownHall(t, html) {
    if (!t || typeof t !== "object") return null;
    const g = (k) => numc(t["js_TownHall" + k]);
    const out = {
      housing: g("MaxInhabitants"),
      occupied: g("OccupiedSpace"),
      garrisonLand: g("GarrisonLimitLand"),
      garrisonSea: g("GarrisonLimitSea"),
      actionPoints: g("ActionPointsAvailable"),
      actionPointsMax: g("MaxActionPointsAvailable"),
      growth: g("PopulationGrowthValue"),
      netGold: g("IncomeGoldValue"),
      corruption: g("Corruption"),
      satisfaction: g("HappinessLargeValue"),
      wood: g("PopulationGraphWoodProduction"),
      tradegood: g("PopulationGraphTradeGoodProduction"),
      researchCost: g("PopulationGraphScientistsResearchCost"),
      research: g("PopulationGraphScientistsResearchProduction"),
      priestsGold: g("PopulationGraphPriestsGoldProduction"),
      citizensGold: g("PopulationGraphCitizensGoldProduction"),
      woodWorkers: g("PopulationGraphWoodWorkers"),
      specialWorkers: g("PopulationGraphSpecialWorkers"),
      scientists: g("PopulationGraphScientists"),
      priests: g("PopulationGraphPriests"),
      citizens: g("PopulationGraphCitizens"),
      bonus: { base: g("SatisfactionOverviewBaseBoniBaseBonusValue"), research: g("SatisfactionOverviewBaseBoniResearchBonusValue"), capital: g("SatisfactionOverviewBaseBoniCapitalBonusValue"), government: g("SatisfactionOverviewBaseBoniGovernmentBonusValue"), tavern: g("SatisfactionOverviewWineBoniTavernBonusValue"), wine: g("SatisfactionOverviewWineBoniServeBonusValue"), museum: g("SatisfactionOverviewCultureBoniMuseumBonusValue"), treaties: g("SatisfactionOverviewCultureBoniTreatyBonusValue") }
    };
    if (out.scientists === null) out.scientists = htmlNumber(html, /(id|name)="[^"]*cientists[^"]*"/);
    if (out.priests === null) out.priests = htmlNumber(html, /(id|name)="[^"]*riests[^"]*"/);
    if (out.scientists === null && t.js_TownHallPopulationGraphScientists !== void 0) out.scientistsRaw = JSON.stringify(t.js_TownHallPopulationGraphScientists).slice(0, 120);
    if (out.netGold === null && out.housing === null) return null;
    const label = t.js_TownHallHappinessLargeText;
    out.mood = label ? String(typeof label === "object" ? label.text : label).trim() : null;
    return out;
  }
  function partialTownHall(t) {
    const th = parseTownHall(t, null);
    return th ? { ...known(th), bonus: known(th.bonus), partial: true } : null;
  }
  var known = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null && v !== void 0));
  function parseTroops(html) {
    if (typeof html !== "string" || !html.includes("militaryList")) return null;
    const cut = html.indexOf('id="tabShips"');
    const parts = { army: cut >= 0 ? html.slice(0, cut) : html, fleet: cut >= 0 ? html.slice(cut) : "" };
    const out = { army: {}, fleet: {} };
    for (const kind of ["army", "fleet"]) {
      const box = parts[kind].split('<div class="contentBox01h"').find((b) => b.includes("militaryList"));
      if (!box) continue;
      for (const table of box.split("<table").slice(1)) {
        const heads = [...table.matchAll(new RegExp(`class="${kind} (s\\d+)"`, "g"))].map((m) => m[1]);
        const row = table.match(/<tr class="count">([\s\S]*?)<\/tr>/);
        if (!row || !heads.length) continue;
        const cells2 = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].slice(1).map((m) => m[1].replace(/<[^>]*>/g, "").trim());
        heads.forEach((code, i) => {
          const n2 = parseInt((cells2[i] || "").replace(/[^\d]/g, ""), 10);
          out[kind][code] = Number.isFinite(n2) ? n2 : 0;
        });
      }
    }
    return Object.keys(out.army).length || Object.keys(out.fleet).length ? out : null;
  }
  var withTroops = (garrison, html) => {
    if (!garrison) return null;
    const t = parseTroops(html);
    return t ? { ...garrison, army: t.army, fleet: t.fleet } : garrison;
  };
  function createObserver({ bus, now = () => Date.now() }) {
    const state = { view: null, cityId: null, player: null, resources: null, capacity: null, production: null, transporters: null, cities: null, cityInfo: null, buildings: null, island: null };
    const byCity = {};
    let ready = false;
    const observedAt = {};
    const emit = (name, payload) => bus.emit(`ikariam:${name}`, payload, "ikariam");
    function commit(domain, value) {
      observedAt[domain] = now();
      if (same(state[domain], value)) return false;
      state[domain] = clone(value);
      return true;
    }
    function pick(tuples) {
      const found = { global: null, background: null, view: null, template: null, html: null, upgrade: null, mineHtml: null };
      for (const t of tuples) {
        if (!Array.isArray(t)) continue;
        const [method, params] = t;
        if (method === "updateGlobalData" && params && typeof params === "object") found.global = params;
        else if (method === "updateBackgroundData" && params && typeof params === "object") found.background = params;
        else if (method === "updateTemplateData" && params && typeof params === "object") found.template = { ...found.template || {}, ...params };
        else if (method === "changeView" && Array.isArray(params) && typeof params[0] === "string") {
          found.view = params[0];
          if (params[0] === "merchantNavy" && typeof params[1] === "string") found.navyHtml = params[1];
          if (params[0] === "cityMilitary") found.html = params[1];
          if (params[0] === "townHall" && typeof params[1] === "string") found.thHtml = params[1];
          if (params[0] === "tavern") found.tavernHtml = typeof params[1] === "string" ? params[1] : "";
          if (params[0] === "resource" || params[0] === "tradegood") found.mineHtml = params[1];
          if (typeof params[1] === "string" && /Research \(\d+%\)/.test(params[1])) found.discount = [...params[1].matchAll(/Research \((\d+)%\)/g)].map((x) => parseInt(x[1], 10));
          if (typeof params[1] === "string" && params[1].includes('id="buildingUpgrade"')) found.upgrade = { type: params[0], html: params[1] };
        }
      }
      return found;
    }
    let advisorsReported = false;
    function advisorsUnread(raw2) {
      if (advisorsReported) return;
      advisorsReported = true;
      try {
        emit("advisors.unread", { raw: JSON.stringify(raw2).slice(0, 800) });
      } catch (e) {
      }
    }
    function observe(reply) {
      let tuples = reply;
      if (reply === void 0 || reply === null) return;
      const what = (v) => {
        try {
          return { type: typeof v, head: (typeof v === "string" ? v : JSON.stringify(v) || String(v)).slice(0, 120) };
        } catch {
          return { type: typeof v };
        }
      };
      if (typeof tuples === "string") {
        try {
          tuples = JSON.parse(tuples);
        } catch {
          emit("parse.failed", { domain: "reply", ...what(reply) });
          return;
        }
      }
      if (!Array.isArray(tuples)) {
        emit("parse.failed", { domain: "reply", ...what(reply) });
        return;
      }
      const found = pick(tuples);
      const headerRaw = found.global?.headerData ?? null;
      const backgroundRaw = found.global?.backgroundData ?? found.background ?? null;
      const research = parseResearchAdvisor(found.template);
      if (research) emit("research.seen", research);
      const advisors = parseAdvisors(headerRaw?.advisors);
      if (advisors) emit("advisors.seen", advisors);
      else if (headerRaw?.advisors !== void 0) advisorsUnread(headerRaw.advisors);
      if (found.navyHtml) {
        const fleet2 = parseFleetView(found.navyHtml);
        if (fleet2) emit("fleet.seen", { ...fleet2, source: "view" });
      }
      if (found.discount && found.discount.length >= 2) emit("finances.seen", { army: found.discount[0], fleet: found.discount[1] });
      applyData({
        headerRaw,
        backgroundRaw,
        view: found.view,
        viewRefreshed: found.view !== null,
        military: withTroops(parseGarrison(found.template), found.html),
        upgrade: found.upgrade,
        townHall: found.view === "townHall" ? parseTownHall(found.template, found.thHtml) : found.view === null && found.template?.js_TownHallMaxInhabitants !== void 0 ? partialTownHall(found.template) : null,
        tavern: found.view === "tavern" ? parseTavern(found.tavernHtml, found.template) : found.view === null && found.template && found.template.citySatisfaction ? parseTavern(null, found.template) : null,
        // the reply of Cheers! carries the new smiley as template data (citySatisfaction.class, recorded 2026-12-26)
        academy: found.view === "academy" || found.template?.js_AcademySlider ? parseAcademy(found.template) : null,
        mine: found.mineHtml ? parseMineView(found.view, found.mineHtml, found.template) : null
      });
    }
    function observeFleet(html) {
      const fleet2 = parseFleetView(html);
      if (fleet2) emit("fleet.seen", { ...fleet2, source: "refresh" });
      return !!fleet2;
    }
    function observeMineScreen(kind, html, template2, background) {
      const mine = parseMineView(kind, html, template2);
      if (!mine || !background || !isIslandBackground(background)) return false;
      applyData({ headerRaw: null, backgroundRaw: background, view: null, viewRefreshed: false, mine, source: "bootstrap" });
      return true;
    }
    function bootstrap(model, { view = null, background = null } = {}) {
      if (!model || typeof model !== "object") {
        emit("parse.failed", { domain: "bootstrap" });
        return;
      }
      const advisors = parseAdvisors(model.headerData?.advisors);
      if (advisors) emit("advisors.seen", advisors);
      else if (model.headerData?.advisors !== void 0) advisorsUnread(model.headerData.advisors);
      try {
        if (background && Array.isArray(background.position) && !isIslandBackground(background) && model.headerData && !bootstrapCityOk(background, model.headerData)) {
          const fv = normalizeBackground(background);
          const known4 = normalizeHeader(model.headerData).cities;
          if (fv.city.ownerName && fv.buildings.length && Array.isArray(known4) && !isOwnId(fv.city.id, known4)) emit("foreignCity.seen", { city: fv.city, buildings: fv.buildings });
        }
      } catch {
      }
      applyData({ headerRaw: model.headerData ?? null, backgroundRaw: background && (isIslandBackground(background) || bootstrapCityOk(background, model.headerData)) ? background : null, view: typeof view === "string" && view ? view : null, viewRefreshed: false, source: "bootstrap" });
    }
    function bootstrapCityOk(bg, headerRaw) {
      if (!bg || !Array.isArray(bg.position) || !headerRaw) return false;
      try {
        return isOwnId(Number(bg.id), normalizeHeader(headerRaw).cities);
      } catch {
        return false;
      }
    }
    function applyData({ headerRaw, backgroundRaw, view, viewRefreshed, source = "reply", military = null, upgrade = null, mine = null, townHall = null, tavern = null, academy = null }) {
      const changed = [];
      const failed = [];
      const prev = { view: state.view, cityId: state.cityId };
      let header = null, background = null;
      if (headerRaw) {
        try {
          header = normalizeHeader(headerRaw);
        } catch {
          failed.push("header");
        }
      }
      let island = null;
      if (backgroundRaw && isIslandBackground(backgroundRaw)) {
        try {
          island = normalizeIsland(backgroundRaw);
          if (mine) island.mine = mine;
        } catch {
          failed.push("background");
        }
      } else if (backgroundRaw) {
        try {
          background = normalizeBackground(backgroundRaw);
        } catch {
          failed.push("background");
        }
      }
      if (source === "bootstrap" && state.view !== null) view = null;
      const viewChanged = view !== null && view !== state.view;
      if (view !== null) state.view = view;
      const cityId = background?.city.id ?? header?.selectedCityId ?? state.cityId;
      const cityChanged = cityId !== null && cityId !== state.cityId;
      if (cityId !== null) state.cityId = cityId;
      if (header) {
        if (commit("player", header.player)) changed.push("player");
        const resChanged = commit("resources", header.resources);
        const capChanged = commit("capacity", header.capacity);
        if (resChanged || capChanged) changed.push("resources");
        if (commit("production", header.production)) changed.push("production");
        if (commit("transporters", header.transporters)) changed.push("transporters");
        if (header.cities && commit("cities", header.cities)) changed.push("cities");
      }
      if (background) {
        const infoChanged = commit("cityInfo", background.city);
        const bChanged = commit("buildings", background.buildings);
        if (bChanged) changed.push("buildings");
        if (infoChanged) changed.push("cityInfo");
      }
      const islandChanged = island ? commit("island", island) : false;
      const t = now();
      const slotFor = (id2) => byCity[id2] || (byCity[id2] = { observedAt: {} });
      const headerId = header ? header.selectedCityId ?? state.cityId : null;
      if (header && headerId !== null && header.isOwnCity !== false && (header.cities === null || header.cities === void 0 || isOwnId(headerId, header.cities) || header.selectedCityId === null)) {
        const slot = slotFor(headerId);
        for (const d of ["resources", "capacity", "production"]) {
          slot[d] = clone(header[d]);
          slot.observedAt[d] = t;
        }
      }
      if (background && background.city.id !== null && isOwnId(background.city.id, state.cities)) {
        const slot = slotFor(background.city.id);
        slot.buildings = clone(background.buildings);
        slot.cityInfo = clone(background.city);
        slot.observedAt.buildings = slot.observedAt.cityInfo = t;
      } else if (background && background.city.id !== null && background.city.ownerName && Array.isArray(state.cities) && background.buildings.length) {
        emit("foreignCity.seen", { city: clone(background.city), buildings: clone(background.buildings) });
      }
      let militaryCityId = null;
      if (military) {
        const mid = header?.selectedCityId ?? state.cityId;
        if (mid !== null && mid !== void 0 && isOwnId(mid, state.cities)) {
          const slot = slotFor(mid);
          if (!same(slot.military, military)) {
            militaryCityId = mid;
          }
          slot.military = clone(military);
          slot.observedAt.military = t;
        }
      }
      let townHallCityId = null, townHallSeen = null;
      const hallFigures = townHall;
      if (townHall) {
        const hid = header?.selectedCityId ?? state.cityId;
        if (hid !== null && hid !== void 0 && isOwnId(hid, state.cities)) {
          const slot = slotFor(hid);
          if (townHall.partial) townHall = { ...slot.townHall || {}, ...townHall, bonus: { ...slot.townHall?.bonus || {}, ...townHall.bonus } };
          if (!same(slot.townHall, townHall) || slot.tavern?.growthAt > slot.observedAt.townHall) townHallCityId = hid;
          slot.townHall = clone(townHall);
          slot.observedAt.townHall = t;
          townHallSeen = hid;
        }
      }
      if (tavern) {
        const vid = header?.selectedCityId ?? state.cityId;
        if (vid !== null && vid !== void 0 && isOwnId(vid, state.cities)) {
          const slot = slotFor(vid);
          slot.tavern = { ...slot.tavern || {}, ...clone(tavern), ...Number.isFinite(tavern.growth) ? { growthAt: t } : {}, ...tavern.mood ? { moodAt: t } : {} };
          slot.observedAt.tavern = t;
          emit("tavern.updated", { cityId: vid });
        }
      }
      if (academy) {
        const vid = header?.selectedCityId ?? state.cityId;
        if (vid !== null && vid !== void 0 && isOwnId(vid, state.cities)) {
          const slot = slotFor(vid);
          slot.academy = clone(academy);
          slot.observedAt.academy = t;
          emit("academy.updated", { cityId: vid });
        }
      }
      let costCity = null, costPosition = null;
      if (upgrade) {
        const cost = parseUpgradeCost(upgrade.html);
        if (cost && isOwnId(cost.cityId, state.cities)) {
          const slot = slotFor(cost.cityId);
          const { cityId: cid, position, ...rest } = cost;
          const entry = { type: upgrade.type, ...rest, reducers: reducerLevels((slot.buildings || []).map((b) => ({ type: b.type, level: b.level }))), seenAt: t };
          slot.upgradeCosts = { ...slot.upgradeCosts || {} };
          const strip3 = (e) => e && { ...e, seenAt: void 0 };
          if (!same(strip3(slot.upgradeCosts[position]), strip3(entry))) {
            costCity = cid;
            costPosition = position;
          }
          slot.upgradeCosts[position] = entry;
          slot.observedAt.upgradeCosts = t;
        }
      }
      failed.forEach((domain) => emit("parse.failed", { domain }));
      const firstReady = !ready && state.player !== null && state.cityInfo !== null && state.resources !== null && failed.length === 0;
      const initial = source === "bootstrap";
      if (viewChanged) emit("view.changed", { view: state.view, previous: prev.view, ...initial ? { initial: true } : {} });
      else if (viewRefreshed) emit("view.refreshed", { view: state.view });
      if (cityChanged) emit("city.changed", { cityId: state.cityId, previous: prev.cityId });
      const id = { cityId: state.cityId };
      if (changed.includes("player")) emit("player.updated", {});
      if (changed.includes("cities")) emit("city.list.changed", {});
      if (changed.includes("resources")) emit("resources.updated", id);
      if (changed.includes("production")) emit("production.updated", id);
      if (changed.includes("buildings")) emit("buildings.updated", id);
      if (changed.includes("transporters")) emit("military.transporters.updated", {});
      if (militaryCityId !== null) emit("military.updated", { cityId: militaryCityId });
      if (townHallSeen !== null) emit("townhall.seen", { cityId: townHallSeen, figures: clone(hallFigures) });
      if (townHallCityId !== null) emit("townhall.updated", { cityId: townHallCityId });
      if (costCity !== null) emit("buildings.costs.updated", { cityId: costCity, position: costPosition });
      const cityParts = changed.filter((c) => ["resources", "production", "buildings", "cityInfo"].includes(c));
      if (cityParts.length) emit("city.updated", { ...id, changed: cityParts });
      if (island) emit("island.refreshed", { islandId: island.id, ...islandChanged ? { changed: true } : {} });
      if (header || background) emit("city.refreshed", { ...id, parts: [header && "header", background && "background"].filter(Boolean), ...initial ? { initial: true } : {} });
      if (firstReady) {
        ready = true;
        emit("ready", {});
      }
    }
    return {
      observe,
      bootstrap,
      observeMineScreen,
      observeFleet,
      isReady: () => ready,
      cityData: (id) => byCity[id] ? deepFreeze(clone(byCity[id])) : null,
      ownCityIds: () => Object.keys(byCity).map(Number),
      cityId: () => state.cityId,
      // Read-only copy of everything observed so far. The getter layer (step 4) is built on this.
      snapshot: () => deepFreeze({ ...clone(state), observedAt: { ...observedAt } })
    };
  }

  // src/ikariam/hook-observe.js
  var hook_observe_exports = {};
  __export(hook_observe_exports, {
    armSendDetector: () => armSendDetector,
    missionForm: () => missionForm,
    readMineDialog: () => readMineDialog,
    takeSendReply: () => takeSendReply,
    transportFormOpen: () => transportFormOpen,
    wrapParseResponse: () => wrapParseResponse
  });

  // src/ikariam/troopStore.js
  var troopStore_exports = {};
  __export(troopStore_exports, {
    TROOP_FIELDS: () => TROOP_FIELDS,
    createTroopStore: () => createTroopStore
  });
  var TROOP_FIELDS = ["army", "fleet", "militaryUnits", "navy", "militaryAt", "ownedAt", "sentAt", "productionAt"];
  var copy2 = (v) => JSON.parse(JSON.stringify(v));
  function createTroopStore({ facts }) {
    const FIELD = "troops.counted";
    const of = (id) => {
      const f = facts.get(id, FIELD);
      return f ? copy2(f.value) : null;
    };
    function edit(ids, fn) {
      const before = Object.fromEntries(ids.map((id) => [id, of(id) || {}]));
      const towns = copy2(before);
      const result = fn(towns);
      for (const id of ids) if (JSON.stringify(towns[id]) !== JSON.stringify(before[id])) facts.put(id, { [FIELD]: towns[id] }, { source: "counted" });
      return result;
    }
    function seed(records) {
      let moved = false;
      for (const [id, record] of Object.entries(records || {})) {
        const had = TROOP_FIELDS.filter((k) => record?.[k] !== void 0);
        if (!had.length) continue;
        if (!facts.get(id, FIELD)) facts.put(id, { [FIELD]: Object.fromEntries(had.map((k) => [k, record[k]])) }, { source: "saved", at: record.lastUpdate || 0 });
        if (!facts.get(id, FIELD)) continue;
        for (const k of had) delete record[k];
        moved = true;
      }
      return moved;
    }
    return { of, edit, seed };
  }

  // src/ikariam/premiumView.js
  var premiumView_exports = {};
  __export(premiumView_exports, {
    parsePremiumCitizens: () => parsePremiumCitizens,
    parsePremiumWine: () => parsePremiumWine
  });
  var rows = (html) => String(html || "").split(/<tr\b/i).slice(1);
  var cells = (row) => [...row.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)].map((m) => ({ attrs: m[1], text: m[2].replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim() }));
  var num4 = (s) => {
    const n2 = Number(String(s ?? "").replace(/[^\d.\-]/g, ""));
    return Number.isFinite(n2) && /\d/.test(String(s ?? "")) ? n2 : null;
  };
  var pair = (s) => {
    const m = /(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)/.exec(String(s || ""));
    return m ? { n: num4(m[1].replace(/,/g, "")), max: num4(m[2].replace(/,/g, "")) } : null;
  };
  function parsePremiumCitizens(html) {
    const h = String(html || "");
    if (!/id="populationOverview"/i.test(h)) return null;
    const out = {};
    for (const r of rows(h)) {
      const id = /cityId=(\d+)/i.exec(r);
      if (!id) continue;
      const c = cells(r);
      if (c.length < 10) continue;
      const pop = pair(c[1].text), sat = num4(c[4].text);
      out[id[1]] = {
        population: pop ? pop.n : null,
        maxPopulation: pop ? pop.max : null,
        free: num4(c[2].text),
        growth: num4(c[3].text),
        satisfaction: sat,
        citizens: num4(c[5].text),
        wood: pair(c[6].text),
        trade: pair(c[7].text),
        scientists: pair(c[8].text),
        priests: pair(c[9].text)
      };
    }
    return Object.keys(out).length ? out : null;
  }
  function parsePremiumWine(html) {
    const h = String(html || "");
    if (!/id="resourceOverview"/i.test(h)) return null;
    const sel = /<option\b[^>]*value="([^"]*)"[^>]*selected="selected"/i.exec(h);
    if (!sel || sel[1] !== "1") return null;
    const towns = {};
    for (const m of h.matchAll(/id="js_city(\d+)_consumption"[^>]*>\s*([^<]*)</gi)) {
      const v = num4(m[2].replace(/,/g, ""));
      if (v !== null && /\/h/.test(m[2])) towns[m[1]] = { consumption: v };
    }
    return Object.keys(towns).length ? { type: "wine", towns } : null;
  }

  // src/ikariam/cityDetails.js
  var cityDetails_exports = {};
  __export(cityDetails_exports, {
    parseCityDetails: () => parseCityDetails
  });
  var strip = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&bull;/g, " ").replace(/\s+/g, " ").trim();
  var raw = (v) => {
    if (v == null) return "";
    if (typeof v === "string" || typeof v === "number") return strip(v);
    if (typeof v === "object") {
      for (const k of ["text", "html", "value", "innerHTML"]) if (v[k] != null) return strip(v[k]);
    }
    return "";
  };
  var digits3 = (s) => {
    const t = String(s);
    if (/[a-zA-Z]/.test(t) && !/^\s*[\d.,\s]+$/.test(t)) return null;
    const d = t.replace(/\D/g, "");
    return d === "" ? null : Number(d);
  };
  function parseCityDetails(tuples) {
    if (!Array.isArray(tuples)) return null;
    let has2 = false, tpl = null;
    for (const t of tuples) {
      if (!Array.isArray(t)) continue;
      if (t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "cityDetails") has2 = true;
      if (t[0] === "updateTemplateData" && t[1] && typeof t[1] === "object" && "js_selectedCityOwnerName" in t[1]) tpl = t[1];
    }
    if (!has2 || !tpl) return null;
    const g = (k) => raw(tpl[k]);
    const out = {
      name: g("js_selectedCityName") || null,
      level: digits3(g("js_selectedCityLevel")),
      ownerName: g("js_selectedCityOwnerName") || null,
      ownerTitle: g("js_selectedCityOwnerTitle") || null,
      allyName: g("js_selectedCityAllyName") || null,
      score: digits3(g("js_selectedCityScore")),
      builders: digits3(g("js_selectedCityScoreBuildings")),
      research: digits3(g("js_selectedCityScoreResearch")),
      army: digits3(g("js_selectedCityScoreArmy")),
      gold: digits3(g("js_selectedCityScoreGold")),
      noobMode: g("js_selectedCityNoobMode") || null,
      spies: digits3(g("js_selectedCityActiveSpies"))
    };
    return out.ownerName ? out : null;
  }

  // src/ikariam/highscoreView.js
  var highscoreView_exports = {};
  __export(highscoreView_exports, {
    parseHighscore: () => parseHighscore,
    parseHighscoreHtml: () => parseHighscoreHtml,
    parsePoints: () => parsePoints
  });
  var strip2 = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&bull;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  function parsePoints(text3) {
    const m = /^\s*([\d][\d,.\s]*?)\s*([kKmMbB])?\s*$/.exec(String(text3 ?? ""));
    if (!m) return null;
    const mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] || "").toLowerCase()] || 1;
    const n2 = m[2] ? Number(m[1].replace(/,/g, "")) : Number(m[1].replace(/[,.\s]/g, ""));
    return Number.isFinite(n2) ? Math.round(n2 * mult) : null;
  }
  function parseHighscore(tuples) {
    if (!Array.isArray(tuples)) return null;
    let html = null;
    for (const t of tuples) if (Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /highscore/i.test(String(t[1][0])) && typeof t[1][1] === "string") html = t[1][1];
    return html === null ? null : parseHighscoreHtml(html);
  }
  function parseHighscoreHtml(html) {
    let category = null, label = null;
    const sel = [...html.matchAll(/<select\b[^>]*>([\s\S]*?)<\/select>/gi)].map((m) => m[1]);
    for (const body of sel) {
      const opt = /<option\b[^>]*\bselected\b[^>]*>([\s\S]*?)<\/option>/i.exec(body);
      const full = /<option\b([^>]*\bselected\b[^>]*)>/i.exec(body);
      if (opt && full && /Total|score|point|builder|scien|military|gold|trader|resource|donat|pillag|capture|offens|defen|research|building/i.test(strip2(body))) {
        label = strip2(opt[1]);
        category = (/value="([^"]*)"/i.exec(full[1]) || [])[1] ?? label;
        break;
      }
    }
    const rows2 = [];
    for (const r of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const cells2 = [...r[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => strip2(c[1].replace(/<i\b[^>]*>[\s\S]*?<\/i>/gi, "")));
      if (cells2.length < 3 || !/^\d[\d,.]*$/.test(cells2[0])) continue;
      const rest = cells2.slice(1).filter(Boolean);
      if (rest.length < 2) continue;
      const pointsRaw = rest[rest.length - 1];
      const points = parsePoints(pointsRaw);
      if (points === null) continue;
      rows2.push({ pos: Number(cells2[0].replace(/\D/g, "")), name: rest[0], ally: rest.length >= 3 ? rest[1] : "", points, pointsRaw });
    }
    return rows2.length ? { category: category || "unknown", label: label || category || "unknown", rows: rows2 } : null;
  }

  // src/ikariam/battleView.js
  var battleView_exports = {};
  __export(battleView_exports, {
    extractBattlefield: () => extractBattlefield,
    parseBattleReply: () => parseBattleReply,
    parseCombatList: () => parseCombatList,
    parseCombatReport: () => parseCombatReport,
    parseDetailedRound: () => parseDetailedRound,
    parseGameDate: () => parseGameDate,
    splitName: () => splitName
  });

  // src/shared/battleGrid.js
  var battleGrid_exports = {};
  __export(battleGrid_exports, {
    gridHtml: () => gridHtml,
    packGrid: () => packGrid,
    parseGrid: () => parseGrid,
    unpackGrid: () => unpackGrid
  });
  var TOKEN = /<div style="width:(\d+)px"><\/div>|<div class="slot empty"><\/div>|<div (?:id="slot[\w]*" )?class="slot ([a-z_]+) ([a-z]+) (s\d+)">\s*<div class="hitpoints"><\/div>\s*<div class="loss" style="height:(\d+)px"><\/div>\s*(?:<div class="ammo"><\/div>\s*<div class="ammoLoss" style="height:(\d+)px"><\/div>\s*)?<div class="number center">\s*(\d[\d,.]*)\s*\(-(\d[\d,.]*)\)\s*<\/div>\s*<\/div>/g;
  var num5 = (s) => Number(String(s).replace(/[,.]/g, ""));
  function parseSide(h, side3, kinds) {
    const S = side3 === "a" ? "Attacker" : "Defender";
    const r0 = h.indexOf(`id="res${S}"`), f0 = h.indexOf(`id="field${S}"`);
    if (r0 < 0 || f0 < 0) return null;
    const fEnd = side3 === "a" ? h.indexOf('id="resDefender"') : h.length;
    const resHtml = h.slice(r0, f0), fieldHtml = h.slice(f0, fEnd < 0 ? h.length : fEnd);
    const res = [...resHtml.matchAll(/<li>\s*<div class="([a-z_]+) ([a-z]+) (s\d+)"><\/div>\s*(\d[\d,.]*)\s*<\/li>/g)].map((m) => {
      kinds.add(m[1]);
      return [m[3], num5(m[4])];
    });
    const loc = [];
    for (const part of fieldHtml.split('<div class="location ').slice(1)) {
      const name = /^([^"]*)"/.exec(part);
      if (!name) return null;
      const items = [];
      for (const m of part.matchAll(TOKEN)) {
        if (m[1] !== void 0) items.push(Number(m[1]));
        else if (m[4] === void 0) items.push(0);
        else {
          kinds.add(m[2]);
          items.push([m[4], num5(m[7]), num5(m[8]), Number(m[5]), m[6] === void 0 ? null : Number(m[6]), ...m[3] === "normal" ? [] : [m[3]]]);
        }
      }
      loc.push([name[1], ...items]);
    }
    return { res, loc };
  }
  function parseGrid(html) {
    const h = String(html || "");
    const bf = /<div id="battlefield" class="([^"]+)"/.exec(h);
    const uc = /<div class="(units[^"]*)"/.exec(h);
    const fc = /<div class="(field[^"]*)" id="fieldAttacker"/.exec(h);
    if (!bf || !fc) return null;
    const kinds = /* @__PURE__ */ new Set();
    const a = parseSide(h, "a", kinds), d = parseSide(h, "d", kinds);
    if (!a || !d || kinds.size !== 1 || !(a.loc.length || d.loc.length)) return null;
    return { v: 1, bf: bf[1], k: [...kinds][0], uc: uc ? uc[1] : "units", fc: fc[1], a, d };
  }
  var esc = (s) => String(s).replace(/[^\w ,.-]/g, "");
  function gridHtml(g) {
    if (!g || g.v !== 1) return "";
    const side3 = (key, S, short) => {
      const s = g[key], lis = s.res.map(([t, n2]) => `<li><div class="${g.k} normal ${esc(t)}"></div>${n2}</li>`).join("");
      const slot = (it) => it === 0 ? '<div class="slot empty"></div>' : typeof it === "number" ? `<div style="width:${it}px"></div>` : `<div class="slot ${g.k} ${esc(it[5] || "normal")} ${esc(it[0])}"><div class="hitpoints"></div><div class="loss" style="height:${it[3]}px"></div>${it[4] === null ? "" : `<div class="ammo"></div><div class="ammoLoss" style="height:${it[4]}px"></div>`}<div class="number center"> ${it[1]} (-${it[2]}) </div></div>`;
      return `<div id="res${S}"><div class="nav"><ul><li><a id="js_${short}Back" class="pointer">&lt;&lt;</a></li><li class="res">Reserve</li><li><a id="js_${short}Fore" class="pointer">&gt;&gt;</a></li></ul></div><div class="${esc(g.uc)}">${lis ? `<ul id="${key === "a" ? "attacker" : "defender"}Page1">${lis}</ul>` : ""}</div></div><div class="${esc(g.fc)}" id="field${S}">${s.loc.map((l) => `<div class="location ${esc(l[0])}">${l.slice(1).map(slot).join("")}</div>`).join("")}</div>`;
    };
    return `<div id="battlefield" class="${esc(g.bf)}">${side3("a", "Attacker", "att")}${side3("d", "Defender", "def")}</div>`;
  }
  var hash = (str2) => {
    let h = 5381;
    for (let i = 0; i < str2.length; i++) h = (h * 33 ^ str2.charCodeAt(i)) >>> 0;
    return h.toString(36);
  };
  var skeleton = (s) => ({ loc: s.loc.map((l) => l.map((it, i) => i > 0 && (it === 0 || Array.isArray(it)) ? "s" : it)) });
  var SCODE = (c) => String(c).replace(/^s/, "");
  var unitStr = (it) => `${SCODE(it[0])},${it[1]},${it[2]},${it[3]}${it[5] ? `,${it[4] === null ? "" : it[4]},${it[5]}` : it[4] === null ? "" : `,${it[4]}`}`;
  var unitArr = (t) => {
    const f = t.split(",");
    return ["s" + f[0], Number(f[1]), Number(f[2]), Number(f[3]), f[4] === void 0 || f[4] === "" ? null : Number(f[4]), ...f[5] ? [f[5]] : []];
  };
  function packGrid(g, layouts) {
    if (!g || g.v !== 1) return g;
    const lay = { bf: g.bf, k: g.k, uc: g.uc, fc: g.fc, a: skeleton(g.a), d: skeleton(g.d) };
    const id = hash(JSON.stringify(lay));
    if (!layouts[id]) layouts[id] = lay;
    const out = [];
    let run = 0;
    const flush = () => {
      if (run) out.push(run > 1 ? `-${run}` : "-");
      run = 0;
    };
    for (const s of [g.a, g.d]) for (const l of s.loc) for (const it of l.slice(1)) {
      if (it === 0) run++;
      else if (Array.isArray(it)) {
        flush();
        out.push(unitStr(it));
      }
    }
    flush();
    const res = (r) => r.map(([c, n2]) => `${SCODE(c)}:${n2}`).join(" ");
    return { v: 4, t: id, u: out.join(" "), r: `${res(g.a.res)}|${res(g.d.res)}` };
  }
  function unpackGrid(c, layouts) {
    if (!c || c.v === 1 || c.v === void 0) return c;
    const lay = layouts[c.t];
    if (!lay) return null;
    let slots, res;
    if (c.v === 4) {
      slots = [];
      for (const t of c.u.split(" ").filter(Boolean)) {
        if (t[0] === "-") {
          const n2 = t.length > 1 ? Number(t.slice(1)) : 1;
          for (let k = 0; k < n2; k++) slots.push(0);
        } else slots.push(unitArr(t));
      }
      res = c.r.split("|").map((x) => x.split(" ").filter(Boolean).map((y) => {
        const [a2, b] = y.split(":");
        return ["s" + a2, Number(b)];
      }));
    } else {
      slots = c.u;
      res = c.r;
    }
    const mark2 = c.v === 2 ? "u" : "s";
    let i = 0;
    const side3 = (sk, r) => ({ res: r, loc: sk.loc.map((l) => l.map((it, n2) => n2 > 0 && it === mark2 ? slots[i++] : it)) });
    const a = side3(lay.a, res[0]), d = side3(lay.d, res[1]);
    return { v: 1, bf: lay.bf, k: lay.k, uc: lay.uc, fc: lay.fc, a, d };
  }

  // src/ikariam/battleView.js
  var NL = "";
  var toText = (html) => String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<(br|\/p|\/div|\/tr|\/h\d|\/li|\/table|\/ul)\b[^>]*>/gi, NL).replace(/<\/t[dh]>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&bull;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/[ \t\r\f\v]+/g, " ");
  var lines = (html) => toText(html).split(NL).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  var DATE = /(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})/;
  var parseGameDate = (s) => {
    const m = DATE.exec(String(s || ""));
    return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +m[6]).getTime() : null;
  };
  var splitName = (s) => {
    const m = /^(.*?)\s*\[([^\]]*)\]\s*$/.exec(String(s || "").trim());
    return m ? { name: m[1].trim(), tag: m[2].trim() } : { name: String(s || "").trim(), tag: "" };
  };
  var side = (text3) => {
    const m = /^(.*?)\s+from\s+(.+)$/i.exec(text3.trim());
    return { ...splitName(m ? m[1] : text3), town: m ? m[2].trim() : "" };
  };
  var townFromTitle = (t) => {
    const m = /\b(?:near|for|at|in|of)\s+(.+?)\s*(?:\(|$)/i.exec(t);
    return m ? m[1].trim() : "";
  };
  function parseCombatList(html) {
    const rows2 = [];
    for (const r of String(html ?? "").matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
      const cells2 = [...r[2].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => lines(c[1]).join(" "));
      const di = cells2.findIndex((c) => DATE.test(c));
      if (di < 0) continue;
      const date = DATE.exec(cells2[di])[0], at = parseGameDate(date);
      const ti = cells2.findIndex((c) => /\[\s*\d+\s*:\s*\d+\s*\]/.test(c));
      if (ti < 0) continue;
      const rounds = cells2.slice(di + 1).map((c) => /^\d+$/.test(c) ? Number(c) : null).find((n2) => n2 != null) ?? null;
      const town = ti >= 0 ? cells2[ti] : "";
      const m = /^(.*?)\s*\[\s*(\d+)\s*:\s*(\d+)\s*\]/.exec(town);
      const owner = cells2.slice(ti >= 0 ? ti + 1 : di + 1).find((c) => c && !/^\d+$/.test(c)) || "";
      const icon2 = (/<img\b[^>]*\b(?:title|alt)="([^"]*)"/i.exec(r[2]) || [])[1] || "";
      rows2.push({ date, at, rounds, town: m ? m[1].trim() : town, x: m ? +m[2] : null, y: m ? +m[3] : null, owner: splitName(owner), type: icon2, color: (/\b(green|red)\b/i.exec(r[1]) || [])[1]?.toLowerCase() || "", id: (/combatId=(\d+)/.exec(r[0]) || [])[1] || "" });
    }
    return rows2;
  }
  var LOOT_NAMES = { "building material": "wood", wood: "wood", wine: "wine", marble: "marble", "crystal glass": "crystal", crystal: "crystal", glass: "crystal", sulfur: "sulfur", sulphur: "sulfur", gold: "gold" };
  function parseCombatReport(html) {
    const ls = lines(html);
    if (!ls.length) return null;
    const ti = ls.findIndex((l) => DATE.test(l) && /\b(battle|combat|fight|blockade|siege|attack)\b/i.test(l));
    if (ti < 0) return null;
    if (!townFromTitle(ls[ti])) return null;
    const title = ls[ti].replace(DATE, "").replace(/[()]/g, "").replace(/\s+/g, " ").trim();
    const date = DATE.exec(ls[ti])[0];
    const rep = { date, at: parseGameDate(date), title, town: townFromTitle(ls[ti]), kind: /\bsea\b/i.test(title) ? "sea" : /\bland\b/i.test(title) ? "land" : "", missing: ls.some((l) => /reported missing/i.test(l)), attacker: null, defender: null, winners: "", losers: "", result: [], rounds: 0, outcome: [] };
    const after = (re) => {
      const i = ls.findIndex((l) => re.test(l));
      if (i < 0) return "";
      const same4 = ls[i].replace(re, "").trim();
      return same4 || ls[i + 1] || "";
    };
    const a = after(/^Attacker:\s*/i), d = after(/^Defender:\s*/i);
    if (a) rep.attacker = side(a);
    if (d) rep.defender = side(d);
    rep.winners = splitName(after(/^Winners?:\s*/i)).name;
    rep.losers = splitName(after(/^Losers?:\s*/i)).name;
    const li = ls.findIndex((l) => /^Losers?:/i.test(l));
    if (li >= 0) rep.result = ls.slice(li + (/^Losers?:\s*\S/.test(ls[li]) ? 1 : 2)).filter((l) => !/^(Back|Combat report converter|Detailed battle report)$/i.test(l)).slice(0, 4);
    for (const l of ls) {
      const m = /Round\s*(\d+)\s*(?:\/\s*(\d+))?/i.exec(l);
      if (m && /outcome|round/i.test(l)) rep.rounds = Math.max(rep.rounds, +(m[2] || m[1]));
    }
    rep.id = (/(?:detailedCombatId|combatId)=(\d+)/.exec(html) || [])[1] || "";
    let round = 0;
    for (const t of String(html).split(/(?=Outcome of the Battle)/i).slice(1)) {
      round = +((/Round\s*(\d+)/i.exec(t) || [])[1] || round + 1);
      const body = t.split(/<div class="(?:clearfix|result)"/)[0];
      let types = [], group = 0;
      for (const r of body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
        const hd = [...r[1].matchAll(/<div class="(?:fleet|army|unit)[^"]*"[^>]*>\s*<div class="tooltip">([\s\S]*?)<\/div>/gi)].map((m) => lines(m[1]).join(" "));
        if (hd.length) {
          types = hd;
          group++;
          continue;
        }
        const first = /<td\b[^>]*class="[^"]*firstCol([^"]*)"[^>]*>([\s\S]*?)<\/td>/i.exec(r[1]);
        if (!first) continue;
        const cells2 = [];
        let cur = null;
        for (const c of r[1].matchAll(/<td\b[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/td>/gi)) {
          const cls = c[1], txt2 = lines(c[2]).join(" ");
          if (/\bfirstCol\b/.test(cls)) continue;
          if (/\bnumbers2\b/.test(cls)) {
            if (cur) {
              cur.lost = Number((/(\d[\d,.]*)/.exec(txt2) || [0, 0])[1].toString().replace(/[,.]/g, ""));
              cur = null;
            }
          } else if (/\bnumbers\b/.test(cls)) {
            cur = { units: Number(txt2.replace(/[^\d]/g, "")) || 0, lost: 0 };
            cells2.push(cur);
          } else if (/\bcenter\b/.test(cls)) cells2.push(null);
        }
        rep.outcome.push({ round, group, side: /attackerLine/.test(first[1]) ? "attacker" : /defenderLine/.test(first[1]) ? "defender" : "", name: lines(first[2]).join(" "), cells: cells2.map((c, i) => c ? { type: types[i] || `type ${i + 1}`, ...c } : null) });
      }
    }
    const res = (/<div class="result"[\s\S]*?(?=<div class="footer")/i.exec(html) || [""])[0];
    rep.loot = [];
    for (const m of res.matchAll(/<li\b[^>]*class="[^"]*value[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)) {
      const amount2 = Number(((/(\d[\d,.]*)/.exec(lines(m[1]).join(" ")) || [])[1] || "0").replace(/[,.]/g, ""));
      const name = ((/<img\b[^>]*\b(?:title|alt)="([^"]*)"/i.exec(m[1]) || [])[1] || "").trim();
      if (amount2 > 0) rep.loot.push({ amount: amount2, res: LOOT_NAMES[name.toLowerCase()] || name.toLowerCase(), hint: name });
    }
    if (!rep.rounds && rep.outcome.length) rep.rounds = Math.max(...rep.outcome.map((o) => o.round));
    return rep;
  }
  function extractBattlefield(html) {
    const h = String(html ?? ""), start = h.search(/<div\s+id="battlefield"/i);
    if (start < 0) return "";
    let depth = 0;
    for (const m of h.slice(start).matchAll(/<(\/?)div\b/gi)) {
      depth += m[1] ? -1 : 1;
      if (depth === 0) return h.slice(start, start + m.index + 6).replace(/\s+/g, " ").replace(/> </g, "><");
    }
    return "";
  }
  function parseDetailedRound(html) {
    const h = String(html ?? "");
    const id = (/detailedCombatId=(\d+)/.exec(h) || [])[1];
    const rd = /Round\s*(?:<br\s*\/?>)?\s*(\d+)\s*\/\s*(\d+)/i.exec(h);
    if (!id || !rd) return null;
    const sizes = [...h.matchAll(/class="militarySize"[^>]*>\s*(\d[\d,.]*)\s*\(\s*-?\s*(\d[\d,.]*)\s*\)/gi)], morales = [...h.matchAll(/class="morale[^"]*"[^>]*>\s*(\d+)\s*%/gi)], names2 = [...h.matchAll(/class="avatarName"[^>]*>([\s\S]*?)<\/td>/gi)];
    const un = sizes[0], mo = morales[0];
    const num16 = (x) => Number(String(x).replace(/[,.]/g, ""));
    return { id, round: +rd[1], rounds: +rd[2], at: parseGameDate((/\((\d{1,2}\.\d{1,2}\.\d{4}[^)]*)\)/.exec(toText(h)) || [])[1]), units: un ? num16(un[1]) : null, lost: un ? num16(un[2]) : null, morale: mo ? +mo[1] : null, def: sizes[1] ? { units: num16(sizes[1][1]), lost: num16(sizes[1][2]), morale: morales[1] ? +morales[1][1] : null } : null, grid: parseGrid(extractBattlefield(h)) };
  }
  function parseBattleReply(tuples) {
    if (!Array.isArray(tuples)) return null;
    let out = null;
    for (const t of tuples) {
      if (!(Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /military|combat|battle/i.test(String(t[1][0])) && typeof t[1][1] === "string")) continue;
      const html = t[1][1];
      if (/DetailedReport/i.test(String(t[1][0]))) {
        const d = parseDetailedRound(html);
        if (d) out = { view: String(t[1][0]), report: null, list: [], detail: d };
        continue;
      }
      const rep = parseCombatReport(html), list = parseCombatList(html);
      if (rep || list.length || /CombatList$/i.test(String(t[1][0]))) out = { view: String(t[1][0]), report: rep, list: rep ? [] : list };
    }
    return out;
  }

  // src/ikariam/spyView.js
  var spyView_exports = {};
  __export(spyView_exports, {
    mergeSpies: () => mergeSpies,
    parseHideout: () => parseHideout,
    parseMissionWindow: () => parseMissionWindow,
    parseSpyReply: () => parseSpyReply
  });
  var num6 = (s) => {
    const n2 = Number(String(s ?? "").replace(/[^\d]/g, ""));
    return Number.isFinite(n2) ? n2 : null;
  };
  var txt = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  function parseHideout(html) {
    const h = String(html ?? "");
    if (!/id="tabSafehouse"|Current Spy Missions|Spy on a mission/.test(h)) return null;
    const cityId = num6((/name="cityId"\s+value="(\d+)"/.exec(h) || [])[1]);
    if (!cityId) return null;
    const stat = (re) => {
      const m = re.exec(h);
      return m ? num6(m[1]) : null;
    };
    const out = {
      cityId,
      position: stat(/name="position"\s+value="(\d+)"/),
      capacity: stat(/You can train\s*(\d+)/i),
      waiting: stat(/(\d+)\s+are waiting on their training/i),
      home: stat(/(\d+)\s+are currently working in the defen[cs]e/i),
      abroad: stat(/(\d+)\s+are currently (?:in use|on a mission)(?=\s*<\/li>\s*<\/ul>\s*<\/div>\s*<\/div>\s*<\/div>)/i),
      missions: []
    };
    if (out.abroad == null) {
      const m = /spy_stats_content[\s\S]*?(\d+)\s+are currently (?:in use|on a mission)/i.exec(h);
      out.abroad = m ? num6(m[1]) : null;
    }
    const at = Math.max(h.indexOf("Current Spy Missions"), h.indexOf("Spy on a mission"));
    const block = at >= 0 ? h.slice(at) : "";
    for (const part of block.split('<div class="spyinfo">').slice(1)) {
      const owner = /<li class="user">\s*<a href="[^"]*avatarId=(\d+)"[^>]*>([^<]*)<\/a>(?:\s*\[<a href="[^"]*allyId=(\d+)"[^>]*>([^<]*)<\/a>\])?/i.exec(part);
      const city = /<li[^>]*class="city"[^>]*>\s*<a[^>]*title="([^"]*)"[^>]*href="[^"]*cityId=(\d+)"[^>]*>([^<]*)<\/a>/i.exec(part);
      const cnt = /(\d+)\s+are currently (?:in use|on a mission)/i.exec(part);
      const status = /class="status">([^<]*)</i.exec(part);
      if (!city) continue;
      const co = /\((\d+):(\d+)\)\s*$/.exec(city[3]);
      out.missions.push({ targetId: Number(city[2]), town: txt(city[1]), x: co ? +co[1] : null, y: co ? +co[2] : null, owner: owner ? txt(owner[2]) : "", ownerId: owner ? Number(owner[1]) : null, ally: owner && owner[4] ? txt(owner[4]) : "", count: cnt ? num6(cnt[1]) : null, status: status ? txt(status[1]) : "" });
    }
    return out;
  }
  function parseMissionWindow(html) {
    const h = String(html ?? "");
    const target = num6((/name="targetCity"\s+value="(\d+)"/.exec(h) || [])[1]);
    if (!target || !/js_spyCount_/.test(h)) return null;
    const town = txt((/Select mission for spies in\s*([^<]*)</i.exec(h) || [])[1]);
    const homes = [];
    for (const m of h.matchAll(/id="js_spyCount_(\d+)">\s*(\d+)\s*<\/span>[\s\S]*?<div class="city_name floatleft">([^<]*)<\/div>/g)) homes.push({ cityId: Number(m[1]), name: txt(m[3]), count: Number(m[2]) });
    return { targetId: target, town, homes };
  }
  function parseSpyReply(arr) {
    if (!Array.isArray(arr)) return null;
    const v = arr.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /^(safehouse|spyMissions)$/.test(String(t[1][0])) && typeof t[1][1] === "string");
    if (!v) return null;
    if (v[1][0] === "safehouse") {
      const r2 = parseHideout(v[1][1]);
      return r2 ? { kind: "hideout", ...r2 } : null;
    }
    const r = parseMissionWindow(v[1][1]);
    return r ? { kind: "mission", ...r } : null;
  }
  function mergeSpies(store, ev, now = Date.now()) {
    var _a, _b;
    const homes = store.homes || (store.homes = {});
    if (ev.kind === "hideout") {
      const o = homes[_a = ev.cityId] || (homes[_a] = { missions: [] });
      Object.assign(o, { at: now, capacity: ev.capacity, waiting: ev.waiting, home: ev.home, abroad: ev.abroad, missions: ev.missions.map((m) => ({ ...m, at: now })) });
      return true;
    }
    if (ev.kind === "mission") {
      for (const hm of ev.homes) {
        const o = homes[_b = hm.cityId] || (homes[_b] = { missions: [] });
        const prev = (o.missions || []).find((m) => m.targetId === ev.targetId) || {};
        o.missions = (o.missions || []).filter((m) => m.targetId !== ev.targetId);
        if (hm.count > 0) o.missions.push({ targetId: ev.targetId, town: ev.town || prev.town, x: prev.x ?? null, y: prev.y ?? null, owner: prev.owner || "", ownerId: prev.ownerId ?? null, ally: prev.ally || "", count: hm.count, status: "", at: now, fromMission: true });
        o.missionsAt = now;
      }
      return true;
    }
    return false;
  }

  // src/ikariam/museumView.js
  var museumView_exports = {};
  __export(museumView_exports, {
    parseMuseumMoods: () => parseMuseumMoods
  });
  var MOODS = "outraged|sad|neutral|happy|ecstatic|euphoric";
  var esc2 = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function parseMuseumMoods(reply, ownNames) {
    if (!Array.isArray(reply) || !Array.isArray(ownNames) || !ownNames.length) return null;
    let html = null;
    for (const t of reply) if (Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && typeof t[1][1] === "string" && /cultural goods/i.test(t[1][1])) {
      html = t[1][1];
      break;
    }
    if (!html) return null;
    const text3 = html.replace(/<input\b[^>]*\bvalue="(\d+)"[^>]*>/gi, " [[$1]] ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
    const names2 = [...ownNames].filter(Boolean).sort((a, b) => b.length - a.length);
    const events = [];
    const add = (re, kind, f) => {
      let m;
      while (m = re.exec(text3)) events.push({ pos: m.index, kind, v: f(m) });
    };
    add(new RegExp(`(?<![\\w])(${names2.map(esc2).join("|")})(?![\\w])`, "g"), "name", (m) => m[1]);
    add(new RegExp(`\\b(${MOODS})\\b`, "gi"), "mood", (m) => m[1].toLowerCase());
    add(/\[\[(\d+)\]\]/g, "num", (m) => Number(m[1]));
    add(/\(\s*max\s+(\d+)\s*\)/gi, "max", (m) => Number(m[1]));
    events.sort((a, b) => a.pos - b.pos);
    const rows2 = [], used = /* @__PURE__ */ new Set();
    let cur = null, lastNum = null;
    for (const e of events) {
      if (e.kind === "name") {
        cur = used.has(e.v) ? null : { town: e.v, mood: null, treaties: null, max: null };
        if (cur) {
          used.add(e.v);
          rows2.push(cur);
        }
        lastNum = null;
        continue;
      }
      if (!cur) continue;
      if (e.kind === "num") lastNum = e.v;
      else if (e.kind === "max" && cur.max === null) {
        cur.max = e.v;
        if (lastNum !== null && cur.treaties === null) cur.treaties = lastNum;
      } else if (e.kind === "mood" && cur.mood === null) cur.mood = e.v;
    }
    const towns = rows2.filter((r) => r.mood !== null || r.treaties !== null);
    const tm = /total of ([\d,]+) cultural goods/i.exec(text3);
    return towns.length ? { towns, total: tm ? Number(tm[1].replace(/,/g, "")) : null } : null;
  }

  // src/ikariam/troopView.js
  var troopView_exports = {};
  __export(troopView_exports, {
    estimateTroopJourney: () => estimateTroopJourney,
    parseTroopMovements: () => parseTroopMovements,
    troopsTo: () => troopsTo,
    unitCodeOf: () => unitCodeOf,
    unitIconUrl: () => unitIconUrl
  });

  // src/ikariam/static/units.js
  var units_exports = {};
  __export(units_exports, {
    TNT_ARMY_UNITS: () => TNT_ARMY_UNITS,
    TNT_FLEET_UNITS: () => TNT_FLEET_UNITS
  });
  var ARMY_SPRITE = "/cdn/all/both/characters/military/unitsprites_x34_y35_enhanced.png";
  var FLEET_SPRITE = "/cdn/all/both/characters/fleet/unitfleets_x34_y34_enhanced.png";
  var ARMY_ROW_Y = -36;
  var FLEET_ROW_Y = -35;
  var army = (code, key, name, file, x) => ({ code, key, name, kind: "army", icon: file ? `/cdn/all/both/characters/military/x60_y60/y60_${file}_faceright.png` : null, sprite: { url: ARMY_SPRITE, x, y: ARMY_ROW_Y, w: 34, h: 35 } });
  var fleet = (code, key, name, file, x) => ({ code, key, name, kind: "fleet", icon: `/cdn/all/both/characters/fleet/60x60/ship_${file}_faceright.png`, sprite: { url: FLEET_SPRITE, x, y: FLEET_ROW_Y, w: 34, h: 34 } });
  var TNT_ARMY_UNITS = [
    army("s303", "hoplite", "Hoplite", "phalanx", -72),
    army("s308", "steamGiant", "Steam Giant", "steamgiant", -252),
    army("s315", "spearman", "Spearman", "spearman", -540),
    army("s302", "swordsman", "Swordsman", "swordsman", -36),
    army("s301", "slinger", "Slinger", "slinger", 0),
    army("s313", "archer", "Archer", "archer", -108),
    army("s304", "marksman", "Sulphur Carabineer", "marksman", -144),
    army("s307", "ram", "Battering Ram", "ram", -432),
    army("s306", "catapult", "Catapult", "catapult", -360),
    army("s305", "mortar", "Mortar", "mortar", -395),
    army("s312", "gyrocopter", "Gyrocopter", "gyrocopter", -288),
    army("s309", "bombardier", "Balloon-Bombardier", "bombardier", -324),
    army("s310", "cook", "Cook", "cook", -216),
    army("s311", "medic", "Doctor", "medic", -180),
    army("s319", "spartan", "Spartan", null, -612)
  ];
  var TNT_FLEET_UNITS = [
    fleet("s211", "fireShip", "Fire Ship", "flamethrower", -108),
    fleet("s216", "steamRam", "Steam Ram", "steamboat", -180),
    fleet("s210", "ramShip", "Ram Ship", "ram", -36),
    fleet("s213", "ballistaShip", "Ballista Ship", "ballista", -72),
    fleet("s214", "catapultShip", "Catapult Ship", "catapult", -144),
    fleet("s215", "mortarShip", "Mortar Ship", "mortar", -216),
    fleet("s217", "rocketShip", "Rocket Ship", "rocketship", -396),
    fleet("s212", "divingBoat", "Diving Boat", "submarine", -252),
    fleet("s218", "paddleSpeedboat", "Paddle Speedboat", "paddlespeedship", -360),
    fleet("s219", "balloonCarrier", "Balloon Carrier", "ballooncarrier", -324),
    fleet("s220", "tender", "Tender", "tender", -288)
  ];

  // src/ikariam/troopView.js
  var n = (v) => {
    const x = Number(String(v ?? "").replace(/[^\d]/g, ""));
    return Number.isFinite(x) ? x : 0;
  };
  var side2 = (s) => s ? { id: Number(s.cityId) || null, name: s.name || null, owner: s.avatarName || null, ownerId: Number(s.avatarId) || null, islandId: Number(s.islandId) || null } : null;
  var TRANSPORT_SHIPS = /freighter|transport|merchant|ship_trade/i;
  function parseTroopMovements(arr) {
    if (!Array.isArray(arr)) return null;
    const view = arr.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /^militaryAdvisor$/i.test(String(t[1][0])) && t[1][2] && t[1][2].viewScriptParams);
    const p = view && view[1][2].viewScriptParams;
    if (!p || !Array.isArray(p.militaryAndFleetMovements)) return null;
    const now = Number(p.currentTime) || null;
    const events = p.militaryAndFleetMovements.map((m) => {
      const e = m.event || {};
      const units = (m.army?.units || []).map((u) => ({ css: u.cssClass, n: n(u.amount) })).filter((u) => u.n > 0);
      const ships = (m.fleet?.ships || []).map((u) => ({ css: u.cssClass, n: n(u.amount) })).filter((u) => u.n > 0);
      const warShips = ships.filter((s) => !TRANSPORT_SHIPS.test(s.css));
      const returning = !!(e.isReturning || e.isFleetReturning), back = returning && (units.length > 0 || warShips.length > 0);
      return {
        id: Number(e.id) || null,
        type: e.type === "fleet" ? "fleet" : "army",
        mission: String(e.missionIconClass || ""),
        text: String(e.missionText || ""),
        state: Number(e.missionState) || 0,
        loading: Number(e.missionState) === 1 || /\(loading\)/i.test(String(e.missionText || "")),
        // loading: eventTime is when loading ends (departure), not the arrival (Ronny's s62 report 2026-12-26)
        returning,
        hostile: !!m.isHostile,
        own: !!m.isOwnArmyOrFleet,
        fight: !!e.isInFight,
        inSec: now && Number.isFinite(Number(m.eventTime)) ? Math.max(0, Number(m.eventTime) - now) : null,
        units,
        ships,
        warShips: warShips.reduce((a, s) => a + s.n, 0),
        soldiers: units.reduce((a, u) => a + u.n, 0),
        resources: (m.resources || []).map((r) => ({ css: r.cssClass, n: n(r.amount) })),
        from: side2(back ? m.target : m.origin),
        to: side2(back ? m.origin : m.target)
      };
    });
    return { events, rawSample: p.militaryAndFleetMovements.slice(0, 2) };
  }
  function unitIconUrl(css) {
    const c = String(css || "").toLowerCase();
    const list = c.startsWith("ship_") ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const u = list.find((x) => x.icon && (x.icon.toLowerCase().includes(`_${c}_faceright`) || x.icon.toLowerCase().includes(`/${c}_faceright`))) || list.find((x) => String(x.key).toLowerCase() === c);
    return u?.icon || null;
  }
  function troopsTo(store, cityId, now = Date.now()) {
    if (!store || !Array.isArray(store.events)) return [];
    return store.events.filter((e) => e.own && !e.hostile && Number(e.to?.id) === Number(cityId) && Number.isFinite(e.arriveAt) && e.arriveAt > now && (e.soldiers > 0 || e.warShips > 0)).map((e) => ({ eventId: e.id, troops: true, returning: e.returning, arriveAt: e.arriveAt, startAt: e.startAt || null, loading: !!e.loading, loadEndsAt: e.loadEndsAt || null, firstSeen: e.firstSeen || null, journeyEst: !!e.journeyEst, startEst: !!e.startEst, soldiers: e.soldiers, warShips: e.warShips, units: { count: e.soldiers + e.warShips }, unitList: e.units.concat(e.ships.filter((x) => !TRANSPORT_SHIPS.test(x.css))), to: e.to, other: e.from, mission: e.mission, fromMoves: true })).sort((a, b) => a.arriveAt - b.arriveAt);
  }
  function unitCodeOf(css) {
    const c = String(css || "").toLowerCase();
    if (!c || TRANSPORT_SHIPS.test(c)) return null;
    const list = c.startsWith("ship_") ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const u = list.find((x) => x.icon && (x.icon.toLowerCase().includes(`_${c}_faceright`) || x.icon.toLowerCase().includes(`/${c}_faceright`))) || list.find((x) => String(x.key).toLowerCase() === c);
    return u?.code || null;
  }
  function estimateTroopJourney(routes, cities, fromId, toId, classes) {
    const xy3 = (id) => {
      const m = /(\d+)\s*:\s*(\d+)/.exec(String(cities?.[id]?.cityIslandCoords || ""));
      return m ? [Number(m[1]), Number(m[2])] : null;
    };
    const dist = (a, b) => {
      const p = xy3(a), q = xy3(b);
      return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : null;
    };
    const cl = [...new Set(classes || [])].sort();
    if (!cl.length) return null;
    const secOf = (rec) => rec[cl.join("+")] || (cl.every((c) => rec[c] > 0) ? Math.max(...cl.map((c) => rec[c])) : 0);
    const want = dist(fromId, toId);
    if (want === null) return null;
    const per = [], same4 = [];
    for (const [k, rec] of Object.entries(routes || {})) {
      if (!rec || typeof rec !== "object") continue;
      const [pair2] = k.split("|"), [a, b] = pair2.split(">"), sec = secOf(rec), d = dist(a, b);
      if (!(sec > 0) || d === null) continue;
      if (d > 0) per.push(sec / d);
      else same4.push(sec);
    }
    const median = (v) => {
      if (!v.length) return null;
      const s = v.slice().sort((x, y) => x - y);
      return s[Math.floor(s.length / 2)];
    };
    const est = want > 0 ? median(per) === null ? null : median(per) * want : median(same4);
    return est > 0 ? Math.round(est) : null;
  }

  // src/ikariam/abroadView.js
  var abroadView_exports = {};
  __export(abroadView_exports, {
    parseAbroad: () => parseAbroad
  });
  var num7 = (s) => {
    const n2 = Number(String(s ?? "").replace(/[^\d]/g, ""));
    return Number.isFinite(n2) ? n2 : 0;
  };
  var text2 = (s) => String(s ?? "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  var unitsIn = (html) => [...html.matchAll(/<div title="([^"]*)" class="(army|fleet)button ([a-z0-9_]+)[^"]*">\s*([\d.,]+)/g)].map((m) => ({ css: m[3], name: text2(m[1]), n: num7(m[4]) })).filter((u) => u.n > 0);
  var attr = (tag, name) => {
    const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
    return m ? m[1].replace(/&amp;/g, "&") : null;
  };
  function homeForm(tr) {
    const form = /<form\b[\s\S]*?<\/form>/.exec(tr)?.[0] || tr;
    const select = attr(/<select\b[^>]*>/.exec(form)?.[0] || "", "name");
    if (!select) return null;
    const action = attr(/<form\b[^>]*>/.exec(form)?.[0] || "", "action") || "";
    const fields = Object.fromEntries(new URLSearchParams(action.includes("?") ? action.slice(action.indexOf("?") + 1) : ""));
    for (const tag of form.match(/<input\b[^>]*>/g) || []) {
      const n2 = attr(tag, "name");
      if (n2 && !/type="(submit|button)"/.test(tag)) fields[n2] = attr(tag, "value") ?? "";
    }
    delete fields.actionRequest;
    const towns = (form.match(/<option\b[^>]*>/g) || []).map((o) => num7(attr(o, "value"))).filter(Boolean);
    return { fields, select, towns };
  }
  function parseAbroad(arr, fallbackId = null) {
    if (!Array.isArray(arr)) return null;
    const view = arr.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "relatedCities");
    const html = view && typeof view[1][1] === "string" ? view[1][1].replace(/\s+/g, " ") : "";
    if (!/class="contentBox01h"/.test(html)) return null;
    const rows2 = [];
    for (const chunk of html.split(/<tr\b/)) {
      const tr = chunk.split('class="contentBox01h"')[0];
      const form = /name="(armyId|fleetId)" value="(\d+)"/.exec(tr);
      if (!form) continue;
      const home = (tr.match(/<option\b[^>]*>/g) || []).find((o) => /\sselected\b/.test(o));
      const gold = /class="gold">\s*([\d.,]+)/.exec(tr);
      const units = unitsIn(tr);
      const back = /["']\??([^"']*function=abortFleetOperation[^"']*)["']/.exec(tr)?.[1];
      if (units.length) rows2.push({
        kind: form[1] === "armyId" ? "army" : "fleet",
        id: Number(form[2]),
        homeId: home ? num7((/value="(\d+)"/.exec(home) || [])[1]) : null,
        goldPerHour: gold ? num7(gold[1]) : null,
        units,
        withdraw: back ? back.replace(/&amp;/g, "&").replace(/^.*?\?/, "") : null,
        home: homeForm(tr)
      });
    }
    const retreat = /function=abortFleetOperation[^"]*?cityId=(\d+)/.exec(html);
    const town = /view=island&(?:amp;)?cityId=(\d+)"[^>]*>\s*([^<]*?)\s*<\/a>/.exec(html);
    const owner = /view=avatarProfile&(?:amp;)?avatarId=(\d+)"[^>]*>\s*([^<]*?)\s*<\/a>/.exec(html);
    const cityId = Number(retreat?.[1] || town?.[1] || fallbackId) || null;
    if (!cityId) return null;
    const garrison = town ? unitsIn(html.slice(html.lastIndexOf('class="contentBox01h"'))) : [];
    return { cityId, name: town ? text2(town[2]) : null, ownerId: owner ? Number(owner[1]) : null, owner: owner ? text2(owner[2]) : null, rows: rows2, garrison };
  }

  // src/ikariam/movementProbe.js
  var movementProbe_exports = {};
  __export(movementProbe_exports, {
    probeReply: () => probeReply,
    scanKeys: () => scanKeys
  });
  var KEY = /transport|movement|fleet|merchant|cargo|arriv|journey|shipping|trade(?!r)/i;
  function scanKeys(root, { maxDepth = 7, max = 600, limit = 40 } = {}) {
    const out = [], seen = /* @__PURE__ */ new WeakSet();
    const walk = (o, path, depth) => {
      if (!o || typeof o !== "object" || out.length >= limit || depth > maxDepth || seen.has(o)) return;
      seen.add(o);
      for (const k of Object.keys(o)) {
        let v;
        try {
          v = o[k];
        } catch {
          continue;
        }
        if (typeof v === "function") continue;
        if (KEY.test(k)) {
          let s;
          try {
            s = typeof v === "string" ? v : JSON.stringify(v);
          } catch {
            s = String(v);
          }
          out.push({ path: `${path}.${k}`, value: String(s).replace(/\s+/g, " ").slice(0, max) });
          if (out.length >= limit) return;
        } else walk(v, `${path}.${k}`, depth + 1);
      }
    };
    walk(root, "", 0);
    return out;
  }
  function probeReply(tuples, htmlMax = 2e4) {
    const found = { navyHtml: null, keys: [] };
    for (const t of Array.isArray(tuples) ? tuples : []) {
      if (!Array.isArray(t)) continue;
      const [method, params] = t;
      if (method === "changeView" && Array.isArray(params) && params[0] === "merchantNavy" && typeof params[1] === "string") found.navyHtml = params[1].replace(/\s+/g, " ").slice(0, htmlMax);
      else if ((method === "updateGlobalData" || method === "updateBackgroundData" || method === "updateTemplateData") && params && typeof params === "object") found.keys.push(...scanKeys(params).map((k) => ({ method, ...k })));
    }
    return found;
  }

  // src/ikariam/transport.js
  var transport_exports = {};
  __export(transport_exports, {
    CARGO_FIELD: () => CARGO_FIELD,
    DEFAULT_SHIP_CAPACITY: () => DEFAULT_SHIP_CAPACITY,
    FREIGHTER_CAPACITY: () => FREIGHTER_CAPACITY,
    FREIGHTER_SLOWDOWN: () => FREIGHTER_SLOWDOWN,
    buildTransportBody: () => buildTransportBody,
    journeySeconds: () => journeySeconds,
    parseSendReply: () => parseSendReply,
    parseTransportView: () => parseTransportView,
    replyToken: () => replyToken,
    viewUrl: () => viewUrl
  });
  var CARGO_FIELD = { wood: "cargo_resource", wine: "cargo_tradegood1", marble: "cargo_tradegood2", crystal: "cargo_tradegood3", sulfur: "cargo_tradegood4" };
  var DEFAULT_SHIP_CAPACITY = 500;
  var FREIGHTER_CAPACITY = 5e4;
  var FREIGHTER_SLOWDOWN = 20;
  var num8 = (m) => m ? Number(m[1]) : null;
  var cfgNum = (html, key) => num8(new RegExp(`'${key}'\\s*:\\s*(-?[\\d.]+)`).exec(html));
  function journeySeconds(c, freighter = false) {
    const need2 = ["distance", "fleetJourneyTime", "transporterSpeed", "worldBonus", "governmentBonus", "tritonInjectorLevel", "poseidonEffect", "marineChartArchiveBonus", "minimumJourneyDuration"];
    if (!c || need2.some((k) => !Number.isFinite(c[k]))) return null;
    const speed = Math.ceil(c.transporterSpeed * c.worldBonus * c.governmentBonus * (freighter ? 1 / FREIGHTER_SLOWDOWN : 1)) * (1 + c.tritonInjectorLevel + c.poseidonEffect);
    return Math.max(Math.ceil(c.distance * c.fleetJourneyTime / speed * c.marineChartArchiveBonus), c.minimumJourneyDuration);
  }
  function viewUrl({ srcId, dstId, token }) {
    const q = new URLSearchParams({ view: "transport", destinationCityId: String(dstId), position: "1", activeTab: "tabSendTransporter", backgroundView: "city", currentCityId: String(srcId), templateView: "port", actionRequest: String(token ?? ""), ajax: "1" });
    return `/?${q.toString()}`;
  }
  var journeySeconds_ = (cfg, fallback) => journeySeconds(cfg, true) ?? fallback * FREIGHTER_SLOWDOWN;
  function parseTransportView(reply) {
    let tuples = reply;
    if (typeof tuples === "string") {
      try {
        tuples = JSON.parse(tuples);
      } catch {
        return null;
      }
    }
    if (!Array.isArray(tuples)) return null;
    const view = tuples.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "transport");
    const html = view && typeof view[1][1] === "string" ? view[1][1] : null;
    if (!html) return null;
    const journeySeconds2 = num8(/'journeyDuration'\s*:\s*([\d.]+)/.exec(html));
    if (!Number.isFinite(journeySeconds2)) return null;
    const fields = {};
    for (const m of html.matchAll(/<input[^>]*\bname="(islandId|max_capacity|jetPropulsion)"[^>]*\bvalue="([^"]*)"/g)) fields[m[1]] = m[2];
    const cfg = {};
    ["distance", "fleetJourneyTime", "transporterSpeed", "worldBonus", "governmentBonus", "tritonInjectorLevel", "poseidonEffect", "marineChartArchiveBonus", "minimumJourneyDuration"].forEach((k) => {
      cfg[k] = cfgNum(html, k);
    });
    return {
      journeySeconds: journeySeconds2,
      freighterJourneySeconds: journeySeconds_(cfg, journeySeconds2),
      freeShips: num8(/'availableTransporters'\s*:\s*(\d+)/.exec(html)),
      shipCapacity: num8(/'maxCapacityPerTransport'\s*:\s*(\d+)/.exec(html)) || DEFAULT_SHIP_CAPACITY,
      loadingSpeed: num8(/'loadingSpeed'\s*:\s*([\d.]+)/.exec(html)),
      // large slow freighters (50,000 goods each, 20 times slower, see game-mechanics.md); the form only has their inputs when some are free
      freeFreighters: num8(/'freeFreighters'\s*:\s*(\d+)/.exec(html)) ?? 0,
      freighterCapacity: num8(/'freighterCapacity'\s*:\s*(\d+)/.exec(html)) || FREIGHTER_CAPACITY,
      hasFreighterInput: /name="usedFreightersShips"/.test(html),
      freighterInputs: [...html.matchAll(/<input[^>]*\b(?:name|id)="([^"]*[Ff]reighter[^"]*)"[^>]*>/g)].map((m) => m[0].replace(/\s+/g, " ")),
      fields
    };
  }
  function buildTransportBody({ srcId, dstId, cargo, ships, freighters, token, fields = {} }) {
    const q = new URLSearchParams();
    const put = (k, v) => q.append(k, String(v));
    put("action", "transportOperations");
    put("function", "loadTransportersWithFreight");
    put("destinationCityId", dstId);
    put("islandId", fields.islandId ?? "");
    ["oldView", "position", "avatar2Name", "city2Name", "type", "activeTab"].forEach((k) => put(k, ""));
    put("transportDisplayPrice", 0);
    put("premiumTransporter", 0);
    put("normalTransportersMax", ships);
    if (freighters !== void 0) put("usedFreightersShips", freighters);
    for (const [res, field] of Object.entries(CARGO_FIELD)) put(field, Math.max(0, Math.floor(Number(cargo?.[res]) || 0)));
    put("capacity", fields.max_capacity ?? 5);
    put("max_capacity", fields.max_capacity ?? 5);
    put("jetPropulsion", fields.jetPropulsion ?? 0);
    put("transporters", ships);
    put("backgroundView", "city");
    put("currentCityId", srcId);
    put("templateView", "transport");
    put("currentTab", "tabSendTransporter");
    put("actionRequest", token ?? "");
    put("ajax", 1);
    return q.toString();
  }
  function parseSendReply(reply) {
    let tuples = reply;
    if (typeof tuples === "string") {
      try {
        tuples = JSON.parse(tuples);
      } catch {
        return { ok: false, text: "unreadable reply" };
      }
    }
    if (!Array.isArray(tuples)) return { ok: false, text: "unreadable reply" };
    const fb = tuples.find((t) => Array.isArray(t) && t[0] === "provideFeedback");
    const list = fb && Array.isArray(fb[1]) ? fb[1] : [];
    const text3 = list.map((x) => x && x.text).filter(Boolean).join(" ");
    const key = list.map((x) => x && x.locakey).filter(Boolean).join(" ");
    const ok = list.length > 0 && list.every((x) => x && x.type === 10);
    const badToken = !ok && (/WRONG_REQUEST_ID/i.test(key) || list.length === 0);
    return { ok, text: text3 || "no answer from the game", key, badToken };
  }
  function replyToken(text3) {
    try {
      const a = JSON.parse(text3);
      const g = Array.isArray(a) && a.find((x) => Array.isArray(x) && x[0] === "updateGlobalData");
      const t = g && g[1] && g[1].actionRequest;
      return typeof t === "string" && t ? t : null;
    } catch (e) {
      return null;
    }
  }

  // src/ikariam/facts.js
  var facts_exports = {};
  __export(facts_exports, {
    createFacts: () => createFacts
  });
  var same2 = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  var known2 = (v) => v !== null && v !== void 0 && !(typeof v === "number" && !Number.isFinite(v));
  function createFacts({ ns, emit = () => {
  }, now = () => Date.now() }) {
    let towns = {};
    function flush() {
      const saved = ns.get("town", {}) || {};
      for (const [id, fields] of Object.entries(saved)) for (const [k, f] of Object.entries(fields || {})) {
        const mine = towns[id]?.[k];
        if (f && (!mine || f.at > mine.at)) (towns[id] || (towns[id] = {}))[k] = f;
      }
      return ns.set("town", towns);
    }
    function put(cityId, values, { source, at = now(), meta = null, batch = false } = {}) {
      const id = String(cityId ?? "");
      if (id !== "player" && !/^\d+$/.test(id)) return [];
      const town = towns[id] || (towns[id] = {}), changed = [];
      let touched = false;
      for (const [k, value] of Object.entries(values)) {
        const old = town[k];
        if (!known2(value) || old && old.at > at) continue;
        if (!old || !same2(old.value, value) || !same2(old.meta ?? null, meta)) changed.push(k);
        town[k] = { value, at, source, ...meta ? { meta } : {} };
        touched = true;
      }
      if (touched) flush();
      if (changed.length) emit("data.changed", { cityId: id === "player" ? null : Number(id), fields: changed, ...batch ? { batch: true } : {} });
      return changed;
    }
    return {
      load() {
        towns = JSON.parse(JSON.stringify(ns.get("town", {}) || {}));
      },
      put,
      get: (cityId, field) => {
        const f = towns[String(cityId)]?.[field];
        return f ? { ...f } : null;
      },
      has: (cityId) => !!towns[String(cityId)],
      all: (id) => JSON.parse(JSON.stringify(towns[String(id)] || {})),
      // every field of one town (or 'player')
      // forget whole entries (to bound what is kept); takes over newer sightings of other tabs first
      drop(ids) {
        flush();
        for (const id of ids) delete towns[String(id)];
        ns.set("town", towns);
      },
      towns: () => Object.keys(towns),
      dump: () => JSON.parse(JSON.stringify(towns))
    };
  }

  // src/ikariam/townFacts.js
  var townFacts_exports = {};
  __export(townFacts_exports, {
    TREATY_BONUS: () => TREATY_BONUS,
    createTownFacts: () => createTownFacts
  });

  // src/shared/growth.js
  var growth_exports = {};
  __export(growth_exports, {
    growthOf: () => growthOf
  });
  function growthOf(city) {
    if (Number.isFinite(city?.growthNow)) return city.growthNow;
    const th = city?.townHall, tv = city?.tavern;
    const hall = Number.isFinite(th?.growth), tavern = Number.isFinite(tv?.growth);
    if (hall && tavern) return (tv.growthAt ?? tv.seenAt ?? 0) > (th.seenAt ?? 0) ? tv.growth : th.growth;
    return tavern ? tv.growth : hall ? th.growth : null;
  }

  // src/ikariam/townFacts.js
  var TREATY_BONUS = 50;
  var known3 = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null && v !== void 0));
  function createTownFacts({ facts, academyLevel = () => null }) {
    const readWith = (id, wine = null) => ({ wineBonus: wine ?? facts.get(id, "wine.bonus")?.value ?? null, treatyBonus: facts.get(id, "culture.bonus")?.value ?? null });
    const w = {
      // The header may lag behind a change of the wine (unconfirmed), so an unchanged header never overrules a newer Tavern reading:
      // it counts only when its figure moved, agrees, or nothing else is known.
      header(id, figure2, at) {
        if (!Number.isFinite(figure2)) return;
        const before = facts.get(id, "wine.header"), cur = facts.get(id, "wine.perHour");
        const counts = !cur || !before || before.value !== figure2 || cur.value === figure2;
        facts.put(id, { "wine.header": figure2, ...counts ? { "wine.perHour": figure2 } : {} }, { source: "header", at });
      },
      // the Tavern's own figures: `source` 'tavern' (window) or 'order' (an accepted Cheers!)
      wine(id, { perHour = null, bonus = null, mood = null }, opts) {
        facts.put(id, { "wine.perHour": perHour, "wine.bonus": bonus, "happiness.mood": mood }, opts);
      },
      tavern(id, tv) {
        if (!tv) return;
        facts.put(id, { "growth.perHour": tv.growth }, { source: "tavern", at: tv.growthAt });
        facts.put(id, { "happiness.mood": tv.mood }, { source: "tavern", at: tv.moodAt });
      },
      townHall(id, th, at, batch = false) {
        if (!th) return;
        const wine = Number.isFinite(th.bonus?.wine) ? th.bonus.wine : null;
        const culture = Number.isFinite(th.bonus?.treaties) ? th.bonus.treaties : null;
        facts.put(id, { "culture.bonus": culture, "wine.bonus": wine, "happiness.mood": th.mood || null, "growth.perHour": th.growth }, { source: "townHall", at, batch });
        facts.put(id, { "happiness.satisfaction": th.satisfaction }, { source: "townHall", at, batch, meta: readWith(id, wine) });
        facts.put(id, { "scientists.count": th.scientists, "workers.wood": th.woodWorkers, "workers.luxury": th.specialWorkers, "workers.priests": th.priests }, { source: "townHall", at, batch });
        const had = facts.get(id, "townHall.figures")?.value, { bonus, partial, ...figures } = th;
        facts.put(id, { "townHall.figures": { ...had, ...known3(figures), bonus: { ...had?.bonus, ...known3(bonus) } } }, { source: "townHall", at, batch });
      },
      premiumCitizens(towns, own, at) {
        for (const [id, v] of Object.entries(towns || {})) if (own(id)) {
          facts.put(id, { "happiness.satisfaction": v.satisfaction }, { source: "premium", at, meta: readWith(id) });
          facts.put(id, { "growth.perHour": v.growth }, { source: "premium", at });
          w.scientists(id, { count: v.scientists?.n, max: v.scientists?.max }, { source: "premium", at });
        }
      },
      premiumWine(towns, own, at) {
        for (const [id, v] of Object.entries(towns || {})) if (own(id)) facts.put(id, { "wine.perHour": v.consumption }, { source: "premium", at });
      },
      // Museum > Distribute cultural goods (read, or a saved distribution): rows name the town by `id` or `town`
      moods(rows2, idOfName, at, total = null) {
        if (Number.isFinite(total)) facts.put("player", { "culture.total": total }, { source: "museum", at });
        for (const { id: known4, town, mood, treaties, max } of rows2 || []) {
          const id = known4 ?? idOfName(town);
          if (!id) continue;
          const places = Number.isFinite(max) ? max : facts.get(id, "culture.treaties")?.value?.max ?? null;
          facts.put(id, { "culture.bonus": Number.isFinite(treaties) ? treaties * TREATY_BONUS : null, "culture.treaties": Number.isFinite(treaties) ? { given: treaties, max: places } : null, "happiness.mood": mood }, { source: "museum", at });
        }
      },
      // `source` 'academy' (reply or window), 'order' (an accepted Confirm) or 'premium'
      scientists(id, { count = null, max = null }, opts) {
        const level = academyLevel(id);
        facts.put(id, { "scientists.count": count }, opts);
        facts.put(id, { "scientists.max": max }, { ...opts, meta: Number.isFinite(level) ? { level } : null });
      },
      // an accepted Save of the Town Hall
      workers(id, { wood = null, luxury = null, scientists = null, priests = null }, opts) {
        facts.put(id, { "workers.wood": wood, "workers.luxury": luxury, "workers.priests": priests }, opts);
        w.scientists(id, { count: scientists }, opts);
      },
      training(id, kind, batches, opts) {
        facts.put(id, { [`training.${kind}`]: batches }, { ...opts, batch: true });
      },
      units(id, kind, counts, opts) {
        facts.put(id, { [`units.${kind}`]: counts }, { ...opts, batch: true });
      },
      shrine(rows2, opts) {
        facts.put("player", { "shrine.worship": rows2 }, opts);
      },
      seedShrine(saved) {
        if (saved?.rows?.length && !facts.get("player", "shrine.worship")) w.shrine(saved.rows, { source: "saved", at: saved.seenAt || 0 });
      },
      news(lists, opts) {
        facts.put("player", Object.fromEntries(Object.entries(lists).map(([k, v]) => [`news.${k}`, v])), opts);
      },
      workshop(levels, opts) {
        facts.put("player", Object.fromEntries(Object.entries(levels).flatMap(([kind, list]) => Object.entries(list || {}).map(([code, n2]) => [`workshop.${kind}.${code}`, n2]))), opts);
      },
      seedWorkshop(saved) {
        if (saved && !Object.keys(facts.all("player")).some((k) => k.startsWith("workshop."))) w.workshop({ damage: saved.damage, armor: saved.armor, cargo: saved.cargo }, { source: "saved", at: saved.seenAt || 0 });
      },
      building(id, key, figures, opts) {
        facts.put(id, Object.fromEntries(Object.entries(figures).map(([k, v]) => [`view.${key}.${k}`, v])), opts);
      },
      upkeep({ army: army3, fleet: fleet2 } = {}, opts) {
        facts.put("player", { "upkeep.army": army3, "upkeep.fleet": fleet2 }, opts);
      },
      researchFlags(flags, opts) {
        facts.put("player", Object.fromEntries(Object.entries(flags).map(([id, has2]) => [`research.done.${id}`, !!has2])), opts);
      },
      // a Research Advisor reply
      research(r, opts) {
        w.researchFlags(Object.fromEntries((r.list || []).map((x) => [x.id, x.state === "done"])), opts);
        facts.put("player", {
          "research.points": r.points,
          "research.perHour": r.perHour,
          "research.scientists": r.scientists,
          ...Object.fromEntries((r.areas || []).map((a) => [`research.area.${a.type}`, { next: a.next, cost: a.cost, endsAt: a.end ? a.end * 1e3 : null }]))
        }, opts);
      },
      // the player's figures in the header; a figure the header lacks (null) leaves the stored one
      headerPlayer(player, transporters, at) {
        facts.put("player", Object.fromEntries([...Object.entries(player || {}).map(([k, v]) => [`finances.${k}`, v]), ...Object.entries(transporters || {}).map(([k, v]) => [`transporters.${k}`, v])]), { source: "header", at, batch: true });
      },
      // fleets: toMovements(...).fleets; troops: the events of parseTroopMovements (seconds left, turned into the arrival time here)
      fleets(fleets, at) {
        facts.put("player", { "movements.fleets": fleets }, { source: "tradeFleet", at });
      },
      troops(events, at) {
        facts.put("player", { "movements.troops": (events || []).map(({ inSec, ...e }) => ({ ...e, arriveAt: Number.isFinite(inSec) ? at + inSec * 1e3 : null })) }, { source: "troopMovements", at });
      },
      // the "Occupied Town" window of one foreign town (parseAbroad): our units there, and the garrison
      abroad({ cityId, ...seen }, at) {
        facts.put("player", { [`abroad.${cityId}`]: seen }, { source: "occupiedTown", at });
      },
      // the inside of a foreign town (city view of an occupied town, or through a spy): its buildings
      foreignTown({ city, buildings }, at) {
        if (!city?.id) return;
        facts.put("player", { [`foreign.${city.id}`]: { name: city.name ?? null, ownerId: city.ownerId ?? null, buildings: (buildings || []).map((b) => ({ type: b.type, slot: b.slot, level: b.level, underConstruction: !!b.underConstruction })) } }, { source: "foreignCity", at });
      },
      // TNT sent goods or ordered units from a town whose reply is not read: the stored stock is lowered until the game is seen again
      // (worked out by TNT, so its source is 'sent'; a town never seen stays unknown)
      spent(id, amounts, at) {
        const cur = facts.get(id, "city.resources");
        if (!cur) return;
        const next = { ...cur.value };
        for (const [k, v] of Object.entries(amounts || {})) if (Number.isFinite(next[k]) && v > 0) next[k] = Math.max(0, next[k] - Math.floor(v));
        facts.put(id, { "city.resources": next }, { source: "sent", at });
      },
      // a Town Hall view gives the town's population and free citizens as well
      population(id, th, at) {
        const cur = facts.get(id, "city.resources");
        if (!cur || !th) return;
        const next = { ...cur.value, ...Number.isFinite(th.occupied) ? { population: th.occupied } : {}, ...Number.isFinite(th.citizens) ? { citizens: th.citizens } : {} };
        facts.put(id, { "city.resources": next }, { source: "townHall", at, batch: true });
      },
      // take over the training queues earlier versions kept
      seedTraining(records) {
        for (const [id, byKind] of Object.entries(records || {})) for (const kind of ["army", "fleet"]) {
          const r = byKind?.[kind];
          if (Array.isArray(r?.batches) && !facts.get(id, `training.${kind}`)) w.training(id, kind, r.batches, { source: "saved", at: r.seenAt || 0 });
        }
      },
      // the "Needed for level N" box of one building slot (get.city.upgradeCosts); the other slots stay as seen
      upgradeCost(id, position, entry, at) {
        if (!entry) return;
        facts.put(id, { "build.costs": { ...facts.get(id, "build.costs")?.value, [position]: entry } }, { source: "window", at });
      },
      // TNT sent goods from a town: these building slots can no longer pay their next level (until the town is seen again)
      cleared(id, positions, at) {
        if (!positions?.length) return;
        facts.put(id, { "build.cleared": { ...facts.get(id, "build.cleared")?.value, ...Object.fromEntries(positions.map((p) => [p, at])) } }, { source: "sent", at });
      },
      queue(id, queue, opts) {
        facts.put(id, { "build.queue": queue }, opts);
      },
      seedCulture(museum) {
        if (Number.isFinite(museum?.totalTreaties) && !facts.get("player", "culture.total")) facts.put("player", { "culture.total": museum.totalTreaties }, { source: "saved", at: museum.seenAt || 0 });
      },
      // First start with the data store: take over what earlier versions kept in the town records. What is already in the store is left alone.
      seed(cities) {
        for (const [id, c] of Object.entries(cities || {})) {
          const isNew = !facts.has(id);
          if (Array.isArray(c?.buildQueue?.items) && !facts.get(id, "build.queue")) facts.put(id, { "build.queue": { count: c.buildQueue.items.length, items: c.buildQueue.items } }, { source: "saved", at: c.buildQueue.seenAt || 0 });
          if (!c) continue;
          const th = c.townHall || {}, tv = c.tavern || {}, last = c.lastUpdate || 0, hallAt = th.seenAt || 0;
          const put = (values, at, meta = null) => facts.put(id, values, { source: "saved", at: at || 0, meta });
          const costs = Object.values(c.buildingCosts || {});
          if (costs.length && !facts.get(id, "build.costs")) put({ "build.costs": c.buildingCosts }, Math.max(...costs.map((e) => e.seenAt || 0)));
          if (!facts.get(id, "townHall.figures") && hallAt && (Number.isFinite(th.netGold) || Number.isFinite(th.housing))) {
            const { seenAt, moodAt, premiumAt, estimated, ...figures } = th;
            put({ "townHall.figures": figures }, hallAt);
          }
          if (!facts.get(id, "scientists.count")) put({ "scientists.count": th.scientists ?? c.academy?.scientists }, Math.max(hallAt, c.academy?.seenAt || 0));
          if (!facts.get(id, "scientists.max")) put({ "scientists.max": c.academy?.maxScientists }, c.academy?.seenAt);
          const ct = c.culturalTreaties;
          if (Number.isFinite(ct?.given)) put({ "culture.bonus": ct.given * TREATY_BONUS }, ct.seenAt);
          if (Number.isFinite(ct?.given) && !facts.get(id, "culture.treaties")) put({ "culture.treaties": { given: ct.given, max: ct.max ?? null } }, ct.seenAt);
          if (!isNew) continue;
          put({ "wine.header": c.wineHeaderAtTavern, "wine.perHour": c.wineSpending }, last);
          put({ "wine.bonus": c.wineBonusNow ?? th.bonus?.wine }, c.wineBonusAt || hallAt);
          put({ "happiness.satisfaction": th.satisfaction }, Math.max(hallAt, th.premiumAt || 0), { wineBonus: th.bonus?.wine ?? null, treatyBonus: th.bonus?.treaties ?? null, ...th.estimated ? { estimated: true } : {} });
          put({ "happiness.mood": th.mood || null }, Math.max(hallAt, th.moodAt || 0));
          put({ "happiness.mood": c.moodSeen?.mood }, c.moodSeen?.seenAt);
          put({ "growth.perHour": growthOf(c) }, Math.max(hallAt, tv.growthAt || tv.seenAt || 0));
        }
      }
    };
    return w;
  }

  // src/ikariam/cityStore.js
  var cityStore_exports = {};
  __export(cityStore_exports, {
    createCityStore: () => createCityStore,
    stripFigures: () => stripFigures
  });
  var PARTS = { resources: "city.resources", capacity: "city.capacity", production: "city.production", cityInfo: "city.info", buildings: "city.buildings" };
  var has = (o) => !!o && Object.values(o).some((v) => v !== null && v !== void 0);
  var num9 = (v) => Number.isFinite(v) ? v : null;
  var OLD_FIGURES = ["population", "citizens", "max", "capacity", "wineSpending", "wood", "wine", "marble", "crystal", "sulfur", "townHall", "tavern", "productionBonus", "resourceProduction", "tradegoodProduction", "buildingCosts", "buildQueue"];
  function stripFigures(cities) {
    let changed = false;
    for (const c of Object.values(cities || {})) for (const k of OLD_FIGURES) if (c && k in c) {
      delete c[k];
      changed = true;
    }
    return changed;
  }
  function createCityStore({ facts }) {
    return {
      // slot: what the observer knows of the town ({ resources, ..., observedAt: { resources: ms } })
      record(id, slot) {
        for (const [part, field] of Object.entries(PARTS)) {
          const value = slot?.[part], at = slot?.observedAt?.[part];
          if (at && has(value)) facts.put(id, { [field]: value }, { source: "reply", at, batch: true });
        }
      },
      // The town as the getters see it: what was seen in this page, or the stored sighting where that is newer or all there is.
      // `saved` names the parts that come from the store.
      read(id, seen) {
        const out = { ...seen || {}, observedAt: { ...seen?.observedAt || {} }, saved: {} };
        for (const [part, field] of Object.entries(PARTS)) {
          const f = facts.get(id, field);
          if (!f || out[part] && !(f.at > out.observedAt[part])) continue;
          out[part] = f.value;
          out.observedAt[part] = f.at;
          out.saved[part] = true;
        }
        return out;
      },
      // First start: take over what earlier versions kept in the town records. Parts already stored are left alone.
      seed(cities) {
        for (const [id, c] of Object.entries(cities || {})) {
          const at = c?.lastUpdate;
          if (!at) continue;
          const put = (field, value) => {
            if (has(value) && !facts.get(id, field)) facts.put(id, { [field]: value }, { source: "saved", at, batch: true });
          };
          put("city.resources", { wood: num9(c.wood), wine: num9(c.wine), marble: num9(c.marble), crystal: num9(c.crystal), sulfur: num9(c.sulfur), population: num9(c.population), citizens: num9(c.citizens) });
          put("city.capacity", c.capacity);
          put("city.production", { wood: num9(c.resourceProduction), tradegood: num9(c.tradegoodProduction), tradegoodType: num9(c.producedTradegood), wineSpendings: num9(c.wineSpending) });
          const list = Object.entries(c.buildings || {}).flatMap(([type, all]) => (Array.isArray(all) ? all : []).map((b) => ({
            slot: Number(b.position),
            type,
            name: b.name ?? type,
            level: b.level,
            underConstruction: b.underConstruction === true,
            canUpgrade: b.upgradable === true,
            completedAt: null
          }))).sort((a, b) => a.slot - b.slot);
          if (list.length && !facts.get(id, "city.buildings")) facts.put(id, { "city.buildings": list }, { source: "saved", at, batch: true });
        }
      }
    };
  }

  // src/ikariam/tavernWatch.js
  var tavernWatch_exports = {};
  __export(tavernWatch_exports, {
    createTavernWatch: () => createTavernWatch
  });

  // src/ikariam/tavernView.js
  var tavernView_exports = {};
  __export(tavernView_exports, {
    isCheersClick: () => isCheersClick,
    readServedBonus: () => readServedBonus,
    readServedMood: () => readServedMood,
    readServedWine: () => readServedWine
  });
  function readServedWine(doc = document) {
    const sel = doc.getElementById("wineAmount");
    if (!sel || !sel.selectedOptions || !sel.selectedOptions[0]) return null;
    const m = /([\d.,]+)\s*Wine per hour/i.exec(sel.selectedOptions[0].textContent || "");
    if (!m) return /No wine/i.test(sel.selectedOptions[0].textContent || "") ? 0 : null;
    const n2 = Number(m[1].replace(/,/g, ""));
    return Number.isFinite(n2) ? n2 : null;
  }
  function isCheersClick(target) {
    const b = target && target.closest && target.closest("input,button,a,.button");
    return !!b && /cheers/i.test((b.value || "") + " " + (b.textContent || ""));
  }
  function readServedBonus(doc = document) {
    const el = doc.getElementById("bonus");
    if (!el) return null;
    const n2 = Number(String(el.textContent || "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(n2) && String(el.textContent || "").trim() !== "" ? n2 : null;
  }
  var MOODS2 = "outraged|sad|neutral|happy|ecstatic|euphoric";
  function readServedMood(doc = document) {
    const start = doc.getElementById("bonus");
    let root = start;
    for (let i = 0; root && i < 5; i++) {
      const hit = moodIn(root);
      if (hit) return hit;
      root = root.parentElement;
    }
    const main = doc.getElementById("mainview");
    return main ? moodIn(main) : null;
  }
  function moodIn(root) {
    const re = new RegExp("(?:^|[\\s_-])(" + MOODS2 + ")(?:$|[\\s_-])", "i");
    for (const el of [root, ...root.querySelectorAll("*")]) {
      const c = typeof el.className === "string" ? el.className : "";
      const m = re.exec(c);
      if (m) return m[1].toLowerCase();
      const src = el.getAttribute && el.getAttribute("src");
      const pm = src && new RegExp("smilies/(" + MOODS2 + ")\\.png", "i").exec(src);
      if (pm) return pm[1].toLowerCase();
    }
    return null;
  }

  // src/ikariam/wine.js
  var wine_exports = {};
  __export(wine_exports, {
    buildWineBody: () => buildWineBody,
    parseWineForm: () => parseWineForm,
    parseWineReply: () => parseWineReply,
    viewOf: () => viewOf,
    wineViewUrl: () => wineViewUrl
  });
  var tuplesOf = (reply) => {
    if (typeof reply !== "string") return Array.isArray(reply) ? reply : null;
    try {
      const t = JSON.parse(reply);
      return Array.isArray(t) ? t : null;
    } catch {
      return null;
    }
  };
  var templateOf = (tuples) => Object.assign({}, ...tuples.filter((t) => Array.isArray(t) && t[0] === "updateTemplateData" && t[1] && typeof t[1] === "object").map((t) => t[1]));
  function viewOf(reply, view) {
    const tuples = tuplesOf(reply);
    const hit = tuples?.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === view);
    return hit && typeof hit[1][1] === "string" ? { html: hit[1][1], template: templateOf(tuples) } : null;
  }
  function wineViewUrl({ view, cityId, position, token }) {
    const q = new URLSearchParams({ view, cityId: String(cityId), position: String(position), backgroundView: "city", currentCityId: String(cityId), templateView: view, actionRequest: String(token ?? ""), ajax: "1" });
    return `/?${q.toString()}`;
  }
  function parseWineForm(reply) {
    const v = viewOf(reply, "tavern");
    if (!v) return null;
    const select = (/<select[^>]*id="wineAmount"[\s\S]*?<\/select>/.exec(v.html) || [])[0];
    if (!select) return null;
    const perHour = [];
    for (const m of select.matchAll(/<option\s+value="(\d+)"[^>]*>([\s\S]*?)<\/option>/g)) {
      const n2 = /(\d[\d.,]*)\s*Wine per hour/i.exec(m[2]);
      perHour[Number(m[1])] = n2 ? Number(n2[1].replace(/[.,]/g, "")) : Number(m[1]) === 0 ? 0 : null;
    }
    let params = v.template.load_js?.params;
    if (typeof params === "string") {
      try {
        params = JSON.parse(params);
      } catch {
        params = null;
      }
    }
    const satPerWine = Array.isArray(params?.satPerWine) ? params.satPerWine.map(Number) : null;
    return perHour.length && satPerWine ? { perHour, max: perHour.length - 1, satPerWine } : null;
  }
  function buildWineBody({ cityId, position, level, token }) {
    return new URLSearchParams({ action: "CityScreen", function: "assignWinePerTick", cityId: String(cityId), position: String(position), amount: String(level), backgroundView: "city", currentCityId: String(cityId), templateView: "tavern", actionRequest: String(token ?? ""), ajax: "1" }).toString();
  }
  function parseWineReply(reply) {
    const tuples = tuplesOf(reply);
    if (!tuples) return { ok: false, text: "unreadable reply" };
    const fb = tuples.find((t) => Array.isArray(t) && t[0] === "provideFeedback");
    const list = fb && Array.isArray(fb[1]) ? fb[1] : [];
    const text3 = list.map((x) => x && x.text).filter(Boolean).join(" ");
    if (list.some((x) => /WRONG_REQUEST_ID/i.test(x?.locakey || ""))) return { ok: false, retry: true, text: text3 || "outdated request" };
    if (!list.length) return { ok: false, text: "the game did not confirm it" };
    return { ok: list.every((x) => x && x.type === 10), text: text3 };
  }

  // src/ikariam/tavernWatch.js
  var ORDER_MS = 2e4;
  function createTavernWatch({ doc, currentCity, known: known4, store, now = () => Date.now(), later = (fn, ms) => setTimeout(fn, ms), trace = () => {
  } }) {
    let win = null;
    let form = null;
    let pending2 = null;
    const levelOf = (el) => {
      const n2 = Number(el.selectedOptions?.[0]?.value);
      return Number.isInteger(n2) ? n2 : null;
    };
    function check() {
      const el = doc.getElementById("wineAmount");
      if (!el) {
        win = null;
        return;
      }
      const city = currentCity();
      if (!city) return;
      if (!win || win.el !== el) {
        win = { el, cityId: city, touched: false, last: null, form: form && form.cityId === city ? form : null };
        later(check, 1500);
      }
      if (win.touched || win.cityId !== city) return;
      const perHour = readServedWine(doc);
      if (perHour === null) return;
      if (perHour === 0 && known4(city) > 0) return;
      const level = levelOf(el), shown = readServedBonus(doc);
      const listed = win.form && level !== null ? win.form.satPerWine[level] ?? null : null;
      const bonus = listed ?? (shown !== null && shown > 0 === perHour > 0 ? shown : null);
      const mood = win.form ? null : readServedMood(doc);
      const key = JSON.stringify([perHour, bonus, mood]);
      if (win.last === key) return;
      win.last = key;
      trace("window read", { city, level, perHour, bonus, shown, mood });
      store(city, { perHour, bonus, mood }, { source: "tavern", at: now() });
    }
    function input() {
      if (win) win.touched = true;
    }
    function click(target) {
      const el = doc.getElementById("wineAmount"), city = currentCity();
      if (!el || !city || !isCheersClick(target)) return;
      const perHour = readServedWine(doc);
      trace("Cheers! clicked", { city, level: levelOf(el), perHour, shown: readServedBonus(doc) });
      pending2 = perHour === null ? null : { cityId: city, level: levelOf(el), perHour, at: now() };
    }
    function reply(tuples) {
      if (!Array.isArray(tuples)) return;
      const drawn = tuples.some((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "tavern");
      const ofTavern = drawn || tuples.some((t) => Array.isArray(t) && t[0] === "updateTemplateData" && t[1] && t[1].citySatisfaction);
      if (!ofTavern) return;
      const city = currentCity();
      if (drawn) {
        const f = parseWineForm(tuples);
        form = f && city ? { ...f, cityId: city } : null;
        win = null;
      }
      const answered = tuples.some((t) => Array.isArray(t) && t[0] === "provideFeedback"), ok = answered && parseWineReply(tuples).ok;
      trace("Tavern reply", { city, drawn, levels: form ? form.max : null, answered, ok, waiting: pending2 });
      if (ok) win = null;
      if (!pending2) return;
      const p = pending2;
      if (now() - p.at > ORDER_MS || p.cityId !== city) {
        pending2 = null;
        return;
      }
      if (!answered) return;
      pending2 = null;
      if (!ok) return;
      store(p.cityId, { perHour: p.perHour, bonus: form && p.level !== null ? form.satPerWine[p.level] ?? null : null }, { source: "order", at: now() });
      later(check, 0);
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
      for (const type of ["pointerdown", "keydown", "wheel"]) doc.addEventListener(type, input, { capture: true, passive: true });
      doc.addEventListener("click", (e) => click(e.target), true);
      check();
      return true;
    }
    return { start, check, input, click, reply };
  }

  // src/ikariam/academyWatch.js
  var academyWatch_exports = {};
  __export(academyWatch_exports, {
    createAcademyWatch: () => createAcademyWatch
  });
  var ORDER_MS2 = 2e4;
  var num10 = (v) => {
    const t = String(v ?? "").replace(/\D/g, "");
    return t === "" ? null : Number(t);
  };
  function createAcademyWatch({ doc, currentCity, known: known4, slider, store, now = () => Date.now(), later = (fn, ms) => setTimeout(fn, ms), trace = () => {
  } }) {
    let win = null;
    let byReply = false;
    let pending2 = null;
    const field = () => doc.getElementById("academy") ? doc.getElementById("inputScientists") : null;
    function check() {
      const el = field();
      if (!el) {
        win = null;
        return;
      }
      const city = currentCity();
      if (!city) return;
      if (!win || win.el !== el) {
        win = { el, cityId: city, touched: byReply, last: null };
        byReply = false;
        if (!win.touched) later(check, 1500);
      }
      if (win.touched || win.cityId !== city) return;
      const s = slider(), count = num10(doc.getElementById("valueWorkers")?.textContent) ?? num10(el.value);
      if (count === null || count === 0 && known4(city) > 0 && num10(s?.actualValue) !== 0) return;
      const max = num10(s?.maxValue), key = `${count}/${max}`;
      if (win.last === key || max !== null && count > max) return;
      win.last = key;
      trace("window read", { city, count, max });
      store(city, { count, max }, { source: "academy", at: now() });
    }
    function input() {
      if (win) win.touched = true;
    }
    function click(target) {
      const el = field(), city = currentCity(), b = target?.closest?.("input,button,a,.button");
      if (!el || !city || !b || !(b.id === "inputWorkersSubmit" || /confirm/i.test(`${b.value || ""} ${b.textContent || ""}`))) return;
      const count = num10(el.value);
      trace("Confirm clicked", { city, count });
      pending2 = count === null ? null : { cityId: city, count, at: now() };
    }
    function reply(tuples) {
      if (!Array.isArray(tuples)) return;
      const has2 = (m, f) => tuples.some((t) => Array.isArray(t) && t[0] === m && f(t[1]));
      const drawn = has2("changeView", (p2) => Array.isArray(p2) && p2[0] === "academy"), sliderSent = has2("updateTemplateData", (p2) => p2 && p2.js_AcademySlider);
      if (!drawn && !sliderSent) return;
      if (drawn) {
        byReply = true;
        const el = field();
        if (el && win?.el !== el) check();
      }
      const answered = has2("provideFeedback", () => true), ok = answered && parseWineReply(tuples).ok, p = pending2;
      trace("Academy reply", { drawn, sliderSent, answered, ok, waiting: p });
      if (!p) return;
      if (now() - p.at > ORDER_MS2 || p.cityId !== currentCity()) {
        pending2 = null;
        return;
      }
      if (!answered) return;
      pending2 = null;
      if (ok) store(p.cityId, { count: p.count }, { source: "order", at: now() });
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
      for (const type of ["pointerdown", "keydown", "wheel"]) doc.addEventListener(type, input, { capture: true, passive: true });
      doc.addEventListener("click", (e) => click(e.target), true);
      check();
      return true;
    }
    return { start, check, input, click, reply };
  }

  // src/ikariam/townHallWatch.js
  var townHallWatch_exports = {};
  __export(townHallWatch_exports, {
    createTownHallWatch: () => createTownHallWatch
  });
  var ORDER_MS3 = 2e4;
  var FIELDS = ["wood", "luxury", "scientists", "priests"];
  var num11 = (v) => {
    const t = String(v ?? "").replace(/\D/g, "");
    return t === "" ? null : Number(t);
  };
  function createTownHallWatch({ doc, currentCity, store, now = () => Date.now(), trace = () => {
  } }) {
    let pending2 = null;
    function read(form) {
      if (!doc.getElementById("townHall")) return null;
      const out = {};
      for (const k of FIELDS) out[k] = num11(form?.elements?.namedItem(k)?.value);
      out.scientists ?? (out.scientists = num11(doc.getElementById("inputScientists")?.value));
      return out.scientists === null ? null : out;
    }
    function submit(form) {
      const city = currentCity(), workers = city ? read(form) : null;
      if (!workers) return;
      trace("Save clicked", { city, ...workers });
      pending2 = { cityId: city, workers, at: now() };
    }
    function click(target) {
      const b = target?.closest?.("input,button");
      if (b && b.type === "submit") submit(b.form);
    }
    function reply(tuples) {
      if (!pending2 || !Array.isArray(tuples)) return;
      const figures = tuples.find((t) => Array.isArray(t) && t[0] === "updateTemplateData" && t[1]?.js_TownHallMaxInhabitants !== void 0);
      if (!figures || !tuples.some((t) => Array.isArray(t) && t[0] === "provideFeedback")) return;
      const p = pending2;
      pending2 = null;
      const ok = parseWineReply(tuples).ok;
      trace("Save reply", { ok, waiting: p.workers, template: JSON.stringify(Object.fromEntries(Object.entries(figures[1]).filter(([k]) => /Graph(Citizens|WoodWorkers|SpecialWorkers|Scientists|Priests)$/.test(k)))).slice(0, 600) });
      if (ok && now() - p.at <= ORDER_MS3 && p.cityId === currentCity()) store(p.cityId, p.workers, { source: "order", at: now() });
    }
    function start() {
      doc.addEventListener("click", (e) => click(e.target), true);
      doc.addEventListener("submit", (e) => submit(e.target), true);
      return true;
    }
    return { start, click, submit, reply };
  }

  // src/ikariam/museumWatch.js
  var museumWatch_exports = {};
  __export(museumWatch_exports, {
    createMuseumWatch: () => createMuseumWatch
  });
  var ORDER_MS4 = 2e4;
  function createMuseumWatch({ doc, isOwn, seen, now = () => Date.now(), trace = () => {
  } }) {
    let pending2 = null;
    function submit(form) {
      const towns = [];
      for (const el of Array.from(form?.elements || [])) {
        const id = /^goodscity_(\d+)$/.exec(el.name || "")?.[1];
        if (id && isOwn(id) && /^\d+$/.test(String(el.value).trim())) towns.push({ id, treaties: Number(el.value) });
      }
      if (!towns.length) return;
      trace("Save clicked", { towns });
      pending2 = { towns, at: now() };
    }
    function click(target) {
      const b = target?.closest?.("input,button");
      if (b && b.type === "submit") submit(b.form);
    }
    function reply(tuples) {
      if (!pending2 || !Array.isArray(tuples)) return;
      if (!tuples.some((t) => Array.isArray(t) && t[0] === "provideFeedback")) return;
      const p = pending2;
      pending2 = null;
      const ok = parseWineReply(tuples).ok;
      trace("Save reply", { ok });
      if (ok && now() - p.at <= ORDER_MS4) seen(p.towns);
    }
    function start() {
      doc.addEventListener("click", (e) => click(e.target), true);
      doc.addEventListener("submit", (e) => submit(e.target), true);
      return true;
    }
    return { start, click, submit, reply };
  }

  // src/ikariam/trainingWatch.js
  var trainingWatch_exports = {};
  __export(trainingWatch_exports, {
    createTrainingWatch: () => createTrainingWatch
  });

  // src/shared/trainingQueue.js
  var trainingQueue_exports = {};
  __export(trainingQueue_exports, {
    parseDuration: () => parseDuration,
    parseTrainingQueue: () => parseTrainingQueue,
    pendingUnits: () => pendingUnits,
    settleTraining: () => settleTraining,
    withTimes: () => withTimes
  });

  // src/shared/troopLedger.js
  var troopLedger_exports = {};
  __export(troopLedger_exports, {
    applyTransfer: () => applyTransfer,
    bookDepartures: () => bookDepartures,
    bookNews: () => bookNews,
    consumeBatches: () => consumeBatches,
    markProduced: () => markProduced,
    reapply: () => reapply,
    settleArrivals: () => settleArrivals,
    transferOf: () => transferOf,
    unbookEarly: () => unbookEarly
  });
  function transferOf(ev) {
    const out = { army: {}, fleet: {} };
    (ev.units || []).forEach((u) => {
      const c = unitCodeOf(u.css);
      if (c) out.army[c] = (out.army[c] || 0) + u.n;
    });
    (ev.ships || []).forEach((s) => {
      const c = unitCodeOf(s.css);
      if (c) out.fleet[c] = (out.fleet[c] || 0) + s.n;
    });
    return out;
  }
  var sum = (o) => Object.values(o).reduce((a, n2) => a + n2, 0);
  function applyTransfer(city, tr, sign) {
    if (!city) return false;
    let hit = false;
    for (const [kind, total] of [["army", "militaryUnits"], ["fleet", "navy"]]) {
      const delta = sum(tr[kind]);
      if (!delta || !city[kind] || typeof city[kind] !== "object") continue;
      const next = { ...city[kind] };
      for (const [code, n2] of Object.entries(tr[kind])) next[code] = Math.max(0, (next[code] || 0) + sign * n2);
      city[kind] = next;
      if (Number.isFinite(city[total])) city[total] = Math.max(0, city[total] + sign * delta);
      hit = true;
    }
    return hit;
  }
  var readAt = (city, tr) => Math.max(city.militaryAt || 0, ...["army", "fleet"].filter((k) => Object.keys(tr[k] || {}).length).map((k) => city.ownedAt?.[k] || 0));
  var leftBy = (city, tr) => Math.max(readAt(city, tr), city.sentAt || 0);
  function settleArrivals(store, ledger, cities, now = Date.now()) {
    if (!store || !Array.isArray(store.events)) return false;
    ledger.done || (ledger.done = {});
    ledger.entries || (ledger.entries = []);
    let changed = false;
    for (const ev of store.events) {
      if (!ev.own || ev.hostile || ev.loading || !ev.id || ledger.done[ev.id] || !Number.isFinite(ev.arriveAt) || ev.arriveAt > now) continue;
      ledger.done[ev.id] = now;
      const tr = transferOf(ev);
      if (!sum(tr.army) && !sum(tr.fleet)) continue;
      const to = cities[ev.to?.id], from = cities[ev.from?.id];
      if (to && to.army !== void 0 && readAt(to, tr) <= ev.arriveAt && applyTransfer(to, tr, 1)) {
        ledger.entries.push({ at: now, cityId: String(ev.to.id), sign: 1, tr, id: ev.id });
        changed = true;
      }
      if (from && !ev.returning && !ledger.dep?.[ev.id] && String(ev.from?.id) !== String(ev.to?.id) && leftBy(from, tr) <= (ev.firstSeen || now) && applyTransfer(from, tr, -1)) {
        ledger.entries.push({ at: now, cityId: String(ev.from.id), sign: -1, tr });
        changed = true;
      }
    }
    ledger.entries = ledger.entries.filter((e) => now - e.at < 6 * 3600 * 1e3).slice(-60);
    Object.keys(ledger.done).forEach((k) => {
      if (now - ledger.done[k] > 24 * 3600 * 1e3) delete ledger.done[k];
    });
    return changed;
  }
  function unbookEarly(store, ledger, cities, now = Date.now()) {
    const coming = new Set((store?.events || []).filter((e) => e.id && (e.loading || e.arriveAt > now + 5e3)).map((e) => e.id));
    const again = (b) => (store?.events || []).some((e) => e.own && !e.hostile && e.id !== b.id && e.arriveAt > now + 5e3 && String((e.returning ? e.from : e.to)?.id) === b.cityId && e.firstSeen >= b.at && e.firstSeen - b.at < 12e4 && JSON.stringify(transferOf(e)) === JSON.stringify(b.tr));
    let changed = false;
    ledger.entries = (ledger.entries || []).filter((b) => {
      if (b.sign !== 1 || !b.id || !(coming.has(b.id) || again(b))) return true;
      delete ledger.done?.[b.id];
      const city = cities[b.cityId];
      if (city && readAt(city, b.tr) <= b.at && applyTransfer(city, b.tr, -1)) changed = true;
      return false;
    });
    return changed;
  }
  function bookDepartures(events, ledger, cities, now = Date.now()) {
    ledger.dep || (ledger.dep = {});
    ledger.entries || (ledger.entries = []);
    let changed = false;
    for (const ev of events || []) {
      if (!ev.own || ev.hostile || ev.returning || !ev.id || ledger.dep[ev.id] || ledger.done?.[ev.id]) continue;
      ledger.dep[ev.id] = now;
      const tr = transferOf(ev);
      if (!sum(tr.army) && !sum(tr.fleet)) continue;
      const from = cities[ev.from?.id];
      if (from && String(ev.from?.id) !== String(ev.to?.id) && leftBy(from, tr) <= (ev.firstSeen || now) && applyTransfer(from, tr, -1)) {
        ledger.entries.push({ at: now, cityId: String(ev.from.id), sign: -1, tr });
        changed = true;
      }
    }
    Object.keys(ledger.dep).forEach((k) => {
      if (now - ledger.dep[k] > 24 * 3600 * 1e3) delete ledger.dep[k];
    });
    return changed;
  }
  function reapply(garrison, cityId, observedAt, ledger) {
    const out = { army: { ...garrison.army || {} }, fleet: { ...garrison.fleet || {} }, units: garrison.units, ships: garrison.ships };
    for (const e of ledger?.entries || []) {
      if (String(e.cityId) !== String(cityId) || e.at <= (observedAt || 0)) continue;
      const c = { army: out.army, fleet: out.fleet, militaryUnits: out.units, navy: out.ships };
      applyTransfer(c, e.tr, e.sign);
      out.army = c.army;
      out.fleet = c.fleet;
      out.units = c.militaryUnits;
      out.ships = c.navy;
    }
    return out;
  }
  function markProduced(city, tr, upTo) {
    const p = city.productionAt = { ...city.productionAt || {} };
    for (const k of ["army", "fleet"]) if (Object.keys(tr?.[k] || {}).length) p[k] = Math.max(p[k] || 0, upTo);
  }
  function consumeBatches(rec, units, at) {
    const counted = {};
    if (!rec || !Array.isArray(rec.batches) || (rec.seenAt || 0) >= at + 6e4) return counted;
    const left = { ...units };
    for (const b of [...rec.batches].sort((a, z) => a.endAt - z.endAt)) {
      if (b.startAt >= at - 3e4 || b.endAt < at - 36e5) continue;
      const rest = { ...b.units };
      for (const [c, n2] of Object.entries(rest)) {
        const k = Math.min(n2, left[c] || 0);
        if (!k) continue;
        left[c] -= k;
        rest[c] = n2 - k;
        if (b.endAt <= (rec.settledAt || 0)) counted[c] = (counted[c] || 0) + k;
        if (!rest[c]) delete rest[c];
      }
      b.units = rest;
    }
    rec.batches = rec.batches.filter((b) => Object.keys(b.units || {}).length);
    return counted;
  }
  function bookNews(items, ledger, cities, offsetMs, now = Date.now(), log = null, training = {}) {
    ledger.news || (ledger.news = {});
    ledger.cut || (ledger.cut = {});
    ledger.entries || (ledger.entries = []);
    let changed = false;
    for (const it of items) {
      const key = `${it.cityId}|${it.date}|${JSON.stringify(it.army)}|${JSON.stringify(it.fleet)}`;
      const at = Date.UTC(it.y, it.mo - 1, it.d, it.h, it.mi) - offsetMs, city = cities[it.cityId], counted = { army: {}, fleet: {} };
      if (!ledger.cut[key] && at <= now + 12e4) {
        ledger.cut[key] = now;
        for (const k of ["army", "fleet"]) {
          const rec = training?.[it.cityId]?.[k], before = JSON.stringify(rec?.batches);
          counted[k] = consumeBatches(rec, it[k] || {}, at);
          if (JSON.stringify(rec?.batches) !== before) changed = true;
        }
      }
      if (ledger.news[key]) {
        log?.push({ city: it.cityId, date: it.date, why: "already handled before" });
        continue;
      }
      ledger.news[key] = now;
      const covered = Math.max(city?.productionAt?.army && Object.keys(it.army || {}).length ? city.productionAt.army : 0, city?.productionAt?.fleet && Object.keys(it.fleet || {}).length ? city.productionAt.fleet : 0);
      if (city && covered >= at) {
        log?.push({ city: it.cityId, date: it.date, why: "already booked from the training queue" });
        continue;
      }
      if (!city || at > now + 12e4 || readAt(city, it) >= at) {
        log?.push({ city: it.cityId, date: it.date, why: !city ? "town unknown" : at > now + 12e4 ? "event in the future (zone offset?)" : `troops read after it (read ${Math.round((readAt(city, it) - at) / 6e4)} min after)` });
        continue;
      }
      const less = (k) => Object.fromEntries(Object.entries(it[k] || {}).map(([c, n2]) => [c, n2 - (counted[k][c] || 0)]).filter(([, n2]) => n2 > 0));
      const tr = { army: less("army"), fleet: less("fleet") };
      if (!Object.keys(tr.army).length && !Object.keys(tr.fleet).length) {
        markProduced(city, it, at + 6e4);
        log?.push({ city: it.cityId, date: it.date, why: "already booked from the training queue" });
        continue;
      }
      if (applyTransfer(city, tr, 1)) {
        ledger.entries.push({ at, cityId: String(it.cityId), sign: 1, tr });
        changed = true;
        markProduced(city, tr, at + 6e4);
        log?.push({ city: it.cityId, date: it.date, why: "booked" });
      } else log?.push({ city: it.cityId, date: it.date, why: "not booked: town has no stored count for that unit kind" });
    }
    for (const m of [ledger.news, ledger.cut]) Object.keys(m).forEach((k) => {
      if (now - m[k] > 3 * 24 * 3600 * 1e3) delete m[k];
    });
    return changed;
  }

  // src/shared/trainingQueue.js
  var unitsOf = (s) => {
    const units = {};
    for (const m of String(s).matchAll(/class="[^"]*\bs(\d{3})\b[^"]*"[^>]*>\s*<\/div>\s*<div class="unitcounttextlabel">\s*([\d,.]+)\s*</g)) units["s" + m[1]] = (units["s" + m[1]] || 0) + Number(m[2].replace(/[,.]/g, ""));
    return units;
  };
  function parseDuration(text3) {
    const t = String(text3 || "");
    let s = 0, hit = false;
    for (const m of t.matchAll(/(\d+)\s*([dDhHmMsS])/g)) {
      hit = true;
      s += Number(m[1]) * { d: 86400, h: 3600, m: 60, s: 1 }[m[2].toLowerCase()];
    }
    return hit ? s : null;
  }
  function parseTrainingQueue(html) {
    const out = [];
    for (const blk of String(html || "").split(/class="unitConstructionBlock"/).slice(1)) {
      const running = /\brunning\b/.test(blk);
      const secs = parseDuration(running ? (/id="unitBuildCountDown"[^>]*>([^<]*)</.exec(blk) || [])[1] : (/In Queue[\s\S]*?<span[^>]*>([^<]*)<\/span>/i.exec(blk) || [])[1]);
      const units = unitsOf(blk);
      const pm = running ? /id="unitBuildProgress"[^>]*style="[^"]*width:\s*([\d.]+)%/.exec(blk) : null;
      if (secs !== null && Object.keys(units).length) out.push({ units, secs, pct: pm ? Math.min(0.999, Number(pm[1]) / 100) : null });
    }
    return out;
  }
  function withTimes(parsed, now) {
    let prevEnd = null;
    return parsed.map((b) => {
      const endAt = now + b.secs * 1e3;
      const startAt = b.pct !== null && b.pct !== void 0 ? endAt - b.secs * 1e3 / (1 - b.pct) : prevEnd;
      prevEnd = endAt;
      return { units: b.units, endAt, ...startAt !== null && startAt !== void 0 ? { startAt: Math.round(startAt) } : {} };
    });
  }
  function pendingUnits(batches, now) {
    const units = {}, byCode = {};
    let next = null;
    for (const b of batches || []) {
      if (!(b.endAt > now)) continue;
      for (const [c, n2] of Object.entries(b.units || {})) {
        units[c] = (units[c] || 0) + n2;
        if (!byCode[c] || b.endAt < byCode[c].endAt) byCode[c] = b;
      }
      if (next === null || b.endAt < next) next = b.endAt;
    }
    return { units, next, byCode };
  }
  function settleTraining(storage, now = Date.now()) {
    let changed = false;
    for (const [id, byKind] of Object.entries(storage.training || {})) {
      const city = (storage.city || {})[id];
      if (!city) continue;
      for (const kind of ["army", "fleet"]) {
        const rec = byKind?.[kind];
        if (!rec || !Array.isArray(rec.batches) || !city[kind] || typeof city[kind] !== "object") continue;
        const from = Math.max(city.militaryAt || 0, rec.settledAt || 0, city.productionAt?.[kind] || 0);
        const done = rec.batches.filter((b) => b.endAt <= now && b.endAt > from);
        if (!done.length) continue;
        for (const b of done) applyTransfer(city, { army: kind === "army" ? b.units : {}, fleet: kind === "fleet" ? b.units : {} }, 1);
        city.productionAt = { ...city.productionAt || {}, [kind]: Math.max(city.productionAt?.[kind] || 0, ...done.map((b) => b.endAt)) };
        rec.settledAt = Math.max(...done.map((b) => b.endAt));
        changed = true;
      }
    }
    return changed;
  }

  // src/ikariam/unitsInTown.js
  var unitsInTown_exports = {};
  __export(unitsInTown_exports, {
    ownedFromPage: () => ownedFromPage,
    ownedFromTemplate: () => ownedFromTemplate
  });
  var SLOT = /^js_(\w+?)UnitUnitsAvailable(\d+)$/;
  var plain = (v) => String(v ?? "").replace(/<[^>]*>/g, "").trim();
  var figure = (v) => /^\d[\d.,]*$/.test(plain(v)) ? Number(plain(v).replace(/[.,]/g, "")) : null;
  var idIn = (v) => (/(?:unit|ship)Id=(\d{3})/.exec(String(v ?? "")) || [])[1];
  function ownedFromTemplate(tpl, html = "") {
    const out = {};
    const text3 = (v) => typeof v === "string" ? v : v && typeof v === "object" ? String(v.text ?? v.html ?? v.innerHTML ?? v.content ?? "") : typeof v === "number" ? String(v) : "";
    for (const [key, value] of Object.entries(tpl || {})) {
      const slot = SLOT.exec(key);
      if (!slot) continue;
      const [, p, n2] = slot, field = tpl[`js_${p}BuyTextfield${n2}`], help = tpl[`js_${p}UnitHelp${n2}`];
      const input = new RegExp(`<input\\b[^>]*id="js_${p}BuyTextfield${n2}"[^>]*>`).exec(html)?.[0] || "";
      const id = String(field?.name || (/\sname="(\d{3})"/.exec(input) || [])[1] || idIn(help?.href ?? text3(help)) || "");
      const count = figure(text3(value));
      if (/^\d{3}$/.test(id) && count !== null) out["s" + id] = count;
    }
    return out;
  }
  function ownedFromPage(doc = document) {
    const out = {};
    for (const el of doc.querySelectorAll('[id*="UnitUnitsAvailable"]')) {
      const slot = SLOT.exec(el.id);
      if (!slot) continue;
      const [, p, n2] = slot, help = doc.getElementById(`js_${p}UnitHelp${n2}`);
      const id = doc.getElementById(`js_${p}BuyTextfield${n2}`)?.getAttribute("name") || idIn(help?.getAttribute("href") || help?.querySelector("a")?.getAttribute("href")) || "";
      const count = figure(el.textContent);
      if (/^\d{3}$/.test(id) && count !== null) out["s" + id] = count;
    }
    return out;
  }

  // src/ikariam/trainingWatch.js
  var WINDOWS = { barracks: "army", shipyard: "fleet" };
  var sameQueue = (a, b) => !!a && a.length === b.length && a.every((x, i) => JSON.stringify(x.units) === JSON.stringify(b[i].units) && Math.abs(x.endAt - b[i].endAt) < 2e4 && !!x.startAt === !!b[i].startAt);
  function createTrainingWatch({ doc, currentCity, store, seen = () => {
  }, now = () => Date.now(), trace = () => {
  }, watch = () => {
  } }) {
    let win = null;
    function check() {
      const id = Object.keys(WINDOWS).find((k) => doc.getElementById(k));
      if (!id) {
        win = null;
        return;
      }
      const city = currentCity();
      if (!city) return;
      const kind = WINDOWS[id], node = doc.querySelector('[id*="UnitUnitsAvailable"]') || doc.getElementById(id);
      if (!win || win.node !== node || win.kind !== kind) win = { node, cityId: city, kind, queue: null, bars: "", counts: null, box: null };
      if (win.cityId !== city) return;
      const box = doc.getElementById("unitConstructionList"), counts = ownedFromPage(doc), at = now();
      const figures = Object.keys(counts).length > 0;
      if (box && win.box !== box) {
        win.box = box;
        watch(box, check);
      }
      const html = box ? box.outerHTML : "", parsed = parseTrainingQueue(html);
      const complete = box ? parsed.length === html.split(/class="unitConstructionBlock"/).length - 1 : figures;
      let news = false;
      if (complete) {
        const batches = withTimes(parsed, at);
        const bars = parsed.map((b) => b.pct).join();
        if (bars !== win.bars || !sameQueue(win.queue, batches)) {
          win.bars = bars;
          win.queue = batches;
          store.training(city, kind, batches, { source: "window", at });
          news = true;
        }
      }
      if (figures && JSON.stringify(counts) !== win.counts) {
        win.counts = JSON.stringify(counts);
        store.units(city, kind, counts, { source: "window", at });
        news = true;
      }
      if (!news) return;
      trace("window read", { city, kind, counts, batches: complete ? win.queue : "not complete" });
      seen(city, kind, at);
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      watch = (el, fn) => new MutationObserver(fn).observe(el, { subtree: true, attributes: true, attributeFilter: ["style"] });
      new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
      check();
      return true;
    }
    return { start, check };
  }

  // src/ikariam/shrineWatch.js
  var shrineWatch_exports = {};
  __export(shrineWatch_exports, {
    createShrineWatch: () => createShrineWatch
  });

  // src/shared/shrine.js
  var shrine_exports = {};
  __export(shrine_exports, {
    parseShrine: () => parseShrine
  });
  var clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
  var chosen = (li, sel) => {
    const s = li.querySelector(sel);
    if (!s || String(s.value) === "0" || !s.selectedOptions || !s.selectedOptions[0]) return "";
    return clean(s.selectedOptions[0].textContent);
  };
  function parseShrine(root) {
    if (!root || !root.querySelectorAll) return [];
    const rows2 = [];
    root.querySelectorAll("ul.gods.worshiping > li[data-number], #tabWorship ul.gods li[data-number]").forEach((li) => {
      const picked = li.querySelector("select.js_citySelect"), cityId = Number(picked?.value) || null;
      const city = chosen(li, "select.js_citySelect"), god = chosen(li, "select.js_godSelect");
      if (!city) return;
      const m = /Worshipping since:\s*([0-9.:\- ]{6,20})/i.exec(clean(li.textContent));
      rows2.push({ cityId, city, god, since: m ? clean(m[1]) : "" });
    });
    return rows2;
  }

  // src/ikariam/shrineWatch.js
  function createShrineWatch({ doc, stored = () => null, store, now = () => Date.now(), trace = () => {
  } }) {
    function check() {
      if (!doc.querySelector("select.js_godSelect")) return;
      const rows2 = parseShrine(doc);
      if (!rows2.length) return;
      if (JSON.stringify(rows2) === JSON.stringify(stored())) return;
      store(rows2, { source: "window", at: now() });
      trace("worship read", { rows: rows2 });
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
      doc.addEventListener("change", check, true);
      check();
      return true;
    }
    return { start, check };
  }

  // src/ikariam/townNewsWatch.js
  var townNewsWatch_exports = {};
  __export(townNewsWatch_exports, {
    createTownNewsWatch: () => createTownNewsWatch
  });

  // src/shared/townNews.js
  var townNews_exports = {};
  __export(townNews_exports, {
    parseBonusNews: () => parseBonusNews,
    parseOccupationNews: () => parseOccupationNews,
    parseUnitProduction: () => parseUnitProduction,
    serverOffsetMs: () => serverOffsetMs
  });
  var num12 = (s) => parseInt(String(s).replace(/[^\d]/g, ""), 10) || 0;
  function parseUnitProduction(html) {
    if (typeof html !== "string") return [];
    const out = [];
    for (const tr of html.split(/<tr\b/i).slice(1)) {
      if (!/Unit production has been completed/i.test(tr)) continue;
      const city = /cityId=(\d+)/.exec(tr), dt = /class="date"[^>]*>\s*(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/.exec(tr);
      if (!city || !dt) continue;
      const army3 = {}, fleet2 = {};
      for (const m of tr.matchAll(/class="(army|fleet)ListItem[^"]*?\b(s\d{3})\b[^"]*"[^>]*>\s*<div class="amount">([\d.,\s]+)</g)) {
        const into = m[1] === "army" ? army3 : fleet2;
        into[m[2]] = (into[m[2]] || 0) + num12(m[3]);
      }
      if (!Object.keys(army3).length && !Object.keys(fleet2).length) continue;
      out.push({ cityId: city[1], date: `${dt[1]}.${dt[2]}.${dt[3]} ${dt[4]}:${dt[5]}`, y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5], army: army3, fleet: fleet2 });
    }
    return out;
  }
  function serverOffsetMs(text3, now = Date.now()) {
    const m = /(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/.exec(String(text3 || ""));
    if (!m) return null;
    const wall = Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +m[6]);
    return Math.round((wall - now) / 18e5) * 18e5;
  }
  function parseBonusNews(html) {
    if (typeof html !== "string") return [];
    const out = [];
    for (const tr of html.split(/<tr\b/i).slice(1)) {
      if (!/activated a bonus in the Cinetheater/i.test(tr)) continue;
      const city = /cityId=(\d+)/.exec(tr), dt = /class="date"[^>]*>\s*(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/.exec(tr);
      const text3 = tr.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
      const b = /(Building material|Luxury)[^+]*\+\s*(\d+)\s*%\s*for\s*(\d+)\s*hrs?/i.exec(text3);
      if (!city || !dt || !b) continue;
      out.push({ cityId: city[1], kind: /^Building/i.test(b[1]) ? "wood" : "tradegood", pct: +b[2], hours: +b[3], y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5] });
    }
    return out;
  }
  function parseOccupationNews(html) {
    if (typeof html !== "string") return [];
    const out = [];
    for (const tr of html.split(/<tr\b/i).slice(1)) {
      if (!/has been occupied by/i.test(tr)) continue;
      const text3 = tr.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
      const m = /The (city|port of)\s+(.+?),\s+(?:that|which) is on your (?:own )?island,\s+has been occupied by (troops|a fleet) from\s+(.+?)\.(?:\s|$)/i.exec(text3);
      const dt = /(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/.exec(text3), city = /cityId=(\d+)/.exec(tr);
      if (!m || !dt) continue;
      out.push({ cityId: city ? city[1] : null, kind: /fleet/i.test(m[3]) || /port/i.test(m[1]) ? "sea" : "land", town: m[2].trim(), from: m[4].trim(), date: `${dt[1]}.${dt[2]}.${dt[3]} ${dt[4]}:${dt[5]}`, y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5] });
    }
    return out;
  }

  // src/ikariam/townNewsWatch.js
  function createTownNewsWatch({ doc, store, seen = () => {
  }, now = () => Date.now(), trace = () => {
  } }) {
    let shown = null, last = "";
    function check() {
      const root = doc.getElementById("tradeAdvisor");
      if (!root) {
        shown = null;
        return;
      }
      const html = root.innerHTML, at = now();
      const lists = { production: parseUnitProduction(html), bonuses: parseBonusNews(html), occupations: parseOccupationNews(html) };
      if (!Object.values(lists).some((l) => l.length)) return;
      const offset = serverOffsetMs(doc.getElementById("GF_toolbar")?.textContent || doc.body.textContent.slice(0, 4e3), at);
      const key = JSON.stringify([lists, offset]);
      if (root === shown && key === last) return;
      shown = root;
      last = key;
      store({ ...Object.fromEntries(Object.entries(lists).filter(([, l]) => l.length)), serverOffsetMs: offset }, { source: "window", at });
      trace("news read", { production: lists.production.length, bonuses: lists.bonuses.length, occupations: lists.occupations.length, serverOffsetMs: offset });
      seen(at);
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
      check();
      return true;
    }
    return { start, check };
  }

  // src/ikariam/workshopWatch.js
  var workshopWatch_exports = {};
  __export(workshopWatch_exports, {
    createWorkshopWatch: () => createWorkshopWatch
  });

  // src/shared/workshop.js
  var workshop_exports = {};
  __export(workshop_exports, {
    parseWorkshop: () => parseWorkshop
  });
  function parseWorkshop(html) {
    if (typeof html !== "string" || !html.includes("StartWorkshopUpgrade")) return null;
    const out = { damage: {}, armor: {} };
    for (const box of html.split('class="highlightbox').slice(1)) {
      const link = /(unitId|shipId)=(\d+)&(?:amp;)?upgradeType=(offensive|defensive|cargo)/.exec(box);
      const lvl = /(?:Damage|Armour|Armor|Cargo space)[\s\S]{0,60}?\+\s*(\d+)/.exec(box.replace(/<[^>]*>/g, " "));
      if (!link || !lvl) continue;
      if (link[3] === "cargo") (out.cargo || (out.cargo = {}))["s" + link[2]] = parseInt(lvl[1], 10);
      else out[link[3] === "offensive" ? "damage" : "armor"]["s" + link[2]] = parseInt(lvl[1], 10);
    }
    return Object.keys(out.damage).length || Object.keys(out.armor).length || out.cargo ? out : null;
  }

  // src/ikariam/workshopWatch.js
  function createWorkshopWatch({ doc, store, seen = () => {
  }, now = () => Date.now(), trace = () => {
  } }) {
    let shown = null, last = "";
    function check() {
      const link = doc.querySelector('a[href*="StartWorkshopUpgrade"]');
      if (!link) {
        shown = null;
        return;
      }
      const boxes = [...new Set([...doc.querySelectorAll('a[href*="StartWorkshopUpgrade"]')].map((a) => a.closest(".highlightbox")).filter(Boolean))];
      const levels = parseWorkshop(boxes.map((b) => b.outerHTML).join(""));
      if (!levels) {
        trace("links on screen, no level read", { sample: (boxes[0] || link).outerHTML.slice(0, 700) });
        return;
      }
      const key = JSON.stringify(levels);
      if (boxes[0] === shown && key === last) return;
      shown = boxes[0];
      last = key;
      store(levels, { source: "window", at: now() });
      trace("levels read", levels);
      seen();
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
      check();
      return true;
    }
    return { start, check };
  }

  // src/ikariam/viewFactsWatch.js
  var viewFactsWatch_exports = {};
  __export(viewFactsWatch_exports, {
    createViewFactsWatch: () => createViewFactsWatch
  });

  // src/shared/buildingFacts.js
  var buildingFacts_exports = {};
  __export(buildingFacts_exports, {
    parseBuildingText: () => parseBuildingText,
    parseOffers: () => parseOffers
  });
  var num13 = (s) => Number(String(s).replace(/,/g, ""));
  function parseBuildingText(view, text3) {
    const t = String(text3 || "").replace(/\s+/g, " ");
    const take = (re) => {
      const m = re.exec(t);
      return m ? m : null;
    };
    const out = {};
    if (view === "temple") {
      let m;
      if (m = take(/Island faith percentage is ([\d.]+)\s*%/)) out.islandFaith = num13(m[1]);
      if (m = take(/Conversion rate of your population:\s*([\d.]+)\s*%/)) out.conversion = num13(m[1]);
      if (m = take(/Faith Barometer\s*(\d+)/)) out.barometer = num13(m[1]);
    } else if (view === "blackMarket") {
      let m;
      if (m = take(/Tax break:\s*([\d.]+)\s*%/)) out.tax = num13(m[1]);
      if (m = take(/Offer units\s*(\d+)\s*\/\s*(\d+)/)) {
        out.offers = num13(m[1]);
        out.offerSlots = num13(m[2]);
      }
    } else if (view === "branchOffice") {
      const m = take(/Current storage capacity\s*:\s*([\d,]+)/);
      if (m) out.storage = num13(m[1]);
    } else if (view === "embassy") {
      const m = take(/Diplomacy Points\s*:\s*(\d+)/);
      if (m) out.diplomacyPoints = num13(m[1]);
    }
    return Object.keys(out).length ? out : null;
  }
  var ORDER = ["wood", "wine", "marble", "crystal", "sulfur"];
  function parseOffers(root, text3) {
    if (!root || !root.querySelectorAll) return null;
    const offers = [];
    root.querySelectorAll("tr").forEach((tr) => {
      const sel = tr.querySelector("select"), ins = tr.querySelectorAll("input");
      if (!sel || !ins || ins.length < 2) return;
      const img = tr.querySelector("img");
      const key = /(wood|wine|marble|crystal|glass|sulphur|sulfur)/i.exec(img?.getAttribute?.("src") || img?.src || tr.innerHTML?.slice(0, 600) || "");
      const resource = key ? /glass/i.test(key[1]) ? "crystal" : /sulphur/i.test(key[1]) ? "sulfur" : key[1].toLowerCase() : ORDER[offers.length];
      const range = /(\d+)\s*-\s*(\d+)\s*$/.exec(String(tr.textContent || "").replace(/\s+/g, " ").trim());
      const type = String(sel.selectedOptions?.[0]?.textContent || sel.value || "").trim();
      offers.push({ resource, type, amount: num13(ins[0].value), price: num13(ins[1].value), min: range ? num13(range[1]) : null, max: range ? num13(range[2]) : null });
    });
    if (!offers.length) return null;
    const g = /Reserved gold for acquisitions:\s*([\d,]+)/.exec(String(text3 || "").replace(/\s+/g, " "));
    return { offers, reservedGold: g ? num13(g[1]) : null };
  }

  // src/shared/unitAvailability.js
  var unitAvailability_exports = {};
  __export(unitAvailability_exports, {
    buildingLevel: () => buildingLevel,
    parseResearchFlags: () => parseResearchFlags,
    unitStatus: () => unitStatus
  });
  function parseResearchFlags(html) {
    const out = {};
    if (typeof html !== "string") return out;
    for (const m of html.matchAll(/<span class="(available|notAvailable)[^"]*">[^<]*<a[^>]*researchId=(\d+)/g)) out[m[2]] = m[1] === "available";
    return out;
  }
  function buildingLevel(city, key) {
    if (!city || !city.buildings || typeof city.buildings !== "object") return null;
    const list = city.buildings[key];
    return Array.isArray(list) ? list.reduce((a, b) => Math.max(a, parseInt(b.level) || 0), 0) : 0;
  }
  function unitStatus(req, city, research = {}, ownedAnywhere = false) {
    if (!req) return { building: null, research: null, ok: true };
    const key = req.building === 5 ? "shipyard" : "barracks";
    const have = buildingLevel(city, key);
    const b = { name: req.buildingName, need: req.level, have };
    const flag = req.research ? research?.[req.research.id] : void 0;
    const r = req.research ? { id: req.research.id, name: req.research.name, has: ownedAnywhere ? true : typeof flag === "boolean" ? flag : null } : null;
    const missing = have !== null && have < req.level || r && r.has === false;
    const unknown = have === null || r && r.has === null;
    return { building: b, research: r, ok: missing ? false : unknown ? null : true };
  }

  // src/ikariam/viewFactsWatch.js
  var ORDER_MS5 = 2e4;
  var BUILDINGS = ["temple", "blackMarket", "branchOffice", "embassy", "branchOfficeOwnOffers"];
  function createViewFactsWatch({ doc, currentCity, store, seen = () => {
  }, now = () => Date.now(), trace = () => {
  }, later = (fn) => setTimeout(fn, 300), cancel = (t) => clearTimeout(t) }) {
    let pending2 = null;
    let armed = null, timer = null, flagsKey = "";
    function open(view) {
      armed = BUILDINGS.includes(view) || view === "finances" ? { view, cityId: null, typed: false, key: "" } : null;
      changed();
    }
    function changed() {
      if (timer !== null) cancel(timer);
      timer = later(() => {
        timer = null;
        try {
          check();
        } catch (e) {
          trace("read failed", { error: e.message });
        }
      });
    }
    function priestsField() {
      const root = doc.getElementById("mainview") || doc;
      const confirms = (box) => !!box?.querySelector?.('input[type="submit"], button[type="submit"], input[value="Confirm"]') || /Confirm/i.test(box?.innerText || "");
      return root.querySelector('input[id*="riest" i], input[name*="riest" i]') || [...root.querySelectorAll('input[type="text"], input:not([type])')].find((i) => /^\d+$/.test(String(i.value).trim()) && confirms(i.form || i.closest("div")?.parentElement)) || null;
    }
    const numberIn = (inp) => inp && String(inp.value).trim() !== "" ? Number(String(inp.value).replace(/,/g, "")) : NaN;
    function click(target) {
      const b = target?.closest?.("input,button,a,.button");
      const view = armed?.view, city = currentCity();
      if (!b || !city || view !== "temple" && view !== "branchOfficeOwnOffers") return;
      if (!(b.type === "submit" || /confirm/i.test(`${b.value || ""} ${b.textContent || ""}`))) return;
      let value = null;
      if (view === "temple") {
        const inp = priestsField(), n2 = numberIn(inp);
        if (inp && (!inp.form || inp.form === b.form) && Number.isFinite(n2) && n2 >= 0) value = n2;
      } else value = parseOffers(doc, doc.body.innerText || "");
      if (value === null) return;
      trace("Confirm clicked", { city, view, value });
      pending2 = { cityId: city, view, value, at: now() };
    }
    function reply(tuples) {
      if (!pending2 || !Array.isArray(tuples) || !tuples.some((t) => Array.isArray(t) && t[0] === "provideFeedback")) return;
      const p = pending2;
      pending2 = null;
      const ok = parseWineReply(tuples).ok, at = now();
      trace("Confirm reply", { ok, waiting: p });
      if (!ok || at - p.at > ORDER_MS5 || p.cityId !== currentCity()) return;
      if (p.view === "temple") store.priests(p.cityId, p.value, { source: "order", at });
      else {
        store.building(p.cityId, "branchOffice", p.value, { source: "order", at });
        seen("building", { cityId: p.cityId, key: "branchOffice", at });
      }
      changed();
    }
    function building(at) {
      const city = currentCity();
      if (!city || armed.cityId && armed.cityId !== city) return;
      armed.cityId = city;
      const offers = armed.view === "branchOfficeOwnOffers", key = offers ? "branchOffice" : armed.view;
      const text3 = doc.body.innerText || "";
      if (armed.view === "temple" && !armed.typed) {
        const n2 = numberIn(priestsField());
        if (!Number.isFinite(n2)) trace("priests field not found", { inputs: [...doc.querySelectorAll("input")].slice(0, 12).map((i) => String(i.outerHTML).slice(0, 200)) });
        if (Number.isFinite(n2) && n2 >= 0) {
          armed.typed = true;
          store.priests(city, n2, { source: "temple", at });
          trace("priests read", { city, priests: n2 });
        }
      }
      if (offers && armed.typed) return;
      const figures = offers ? parseOffers(doc, text3) : parseBuildingText(armed.view, text3);
      if (!figures || JSON.stringify(figures) === armed.key) return;
      armed.key = JSON.stringify(figures);
      if (offers) armed.typed = true;
      store.building(city, key, figures, { source: "window", at });
      trace("building read", { city, key, figures });
      seen("building", { cityId: city, key, at });
    }
    function check() {
      const at = now();
      const help = doc.querySelector('.infoBoxContent a[href*="researchId="]') ? doc.querySelector(".infoBoxContent") : null;
      if (help) {
        const flags = parseResearchFlags(help.innerHTML), k = JSON.stringify(flags);
        if (Object.keys(flags).length && k !== flagsKey) {
          flagsKey = k;
          store.research(flags, { source: "unitHelp", at });
          seen("research", {});
        }
      }
      if (!armed) return;
      if (armed.view !== "finances") return building(at);
      const m = [...(doc.getElementById("mainview")?.textContent || "").matchAll(/Research \((\d+)%\)/g)].map((x) => Number(x[1]));
      if (m.length < 2 || `${m[0]},${m[1]}` === armed.key) return;
      armed.key = `${m[0]},${m[1]}`;
      store.upkeep({ army: m[0], fleet: m[1] }, { source: "finances", at });
      seen("upkeep", {});
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      new MutationObserver(changed).observe(doc.body, { childList: true, subtree: true });
      doc.addEventListener("click", (e) => click(e.target), true);
      changed();
      return true;
    }
    return { start, open, check, click, reply };
  }

  // src/shared/incoming.js
  var incoming_exports = {};
  __export(incoming_exports, {
    MOVEMENTS_VERSION: () => MOVEMENTS_VERSION,
    cargoTotals: () => cargoTotals,
    incomingTo: () => incomingTo,
    journeyProgress: () => journeyProgress,
    learnRoutes: () => learnRoutes,
    readyIn: () => readyIn,
    routeKey: () => routeKey,
    routesWithEstimates: () => routesWithEstimates,
    shipsTotals: () => shipsTotals,
    toMovements: () => toMovements,
    transportPlan: () => transportPlan,
    transportProgress: () => transportProgress
  });
  var MOVEMENTS_VERSION = 2;
  function incomingTo(movements, cityId, now = Date.now(), key = null, cityName = null) {
    if (!movements || movements.v !== MOVEMENTS_VERSION || !Array.isArray(movements.fleets)) return [];
    return movements.fleets.filter((f) => (Number(f.to?.id) === Number(cityId) || f.to?.id == null && cityName && f.to?.name === cityName) && Number.isFinite(f.arriveAt) && f.arriveAt > now && (f.troops ? !key && f.units?.count > 0 : Object.values(f.cargo || {}).some((n2) => n2 > 0) && (!key || f.cargo[key] > 0))).sort((a, b) => a.arriveAt - b.arriveAt);
  }
  function shipsTotals(fleets) {
    const t = { transporter: 0, freighter: 0 };
    (fleets || []).forEach((f) => {
      if (f.troops) return;
      t.transporter += (f.ships?.transport || 0) + (f.ships?.premium || 0);
      t.freighter += f.ships?.freighter || 0;
    });
    return t;
  }
  function transportProgress(f, routes, loadSeen, now = Date.now()) {
    return transportPlan(f, routes, loadSeen, now)?.P ?? null;
  }
  function transportPlan(f, routes, loadSeen, now = Date.now()) {
    if (!Number.isFinite(f.arriveAt)) return null;
    const jr = routes && routes[routeKey(f)];
    const lt = f.eventId && loadSeen && loadSeen[f.eventId] || 0;
    if (!jr) return null;
    const total = lt + jr;
    const left = Math.max(0, (f.arriveAt - now) / 1e3);
    const here = f.loading ? lt - left : lt + (journeyProgress(f, routes, now) ?? 0) * jr;
    return { L: Math.max(0, Math.min(1, lt / total)), P: Math.max(0, Math.min(1, here / total)) };
  }
  function cargoTotals(fleets) {
    const t = {};
    fleets.forEach((f) => Object.entries(f.cargo || {}).forEach(([k, n2]) => {
      t[k] = (t[k] || 0) + n2;
    }));
    return t;
  }
  function toMovements(parsed, now = Date.now()) {
    return { v: MOVEMENTS_VERSION, seenAt: now, fleets: parsed.fleets.map(({ endsIn, ...f }) => ({ ...f, arriveAt: Number.isFinite(endsIn) ? now + endsIn * 1e3 : null })) };
  }
  var routeKey = (f) => {
    const a = Number(f.from?.id), b = Number(f.returning ? f.other?.id : f.to?.id);
    return Number.isFinite(a) && Number.isFinite(b) ? `${Math.min(a, b)}-${Math.max(a, b)}` : null;
  };
  function routesWithEstimates(routes, fleets, cities) {
    const known4 = { ...routes || {} };
    const xy3 = (id) => {
      const m = /(\d+)\s*:\s*(\d+)/.exec(String(cities?.[id]?.cityIslandCoords || ""));
      return m ? [Number(m[1]), Number(m[2])] : null;
    };
    const dist = (a, b) => {
      const p = xy3(a), q = xy3(b);
      return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : null;
    };
    const ratios = [], same4 = [];
    for (const [k, sec] of Object.entries(known4)) {
      const [a, b] = k.split("-");
      const d = dist(a, b);
      if (d === null || !(sec > 0)) continue;
      if (d > 0) ratios.push(sec / d);
      else same4.push(sec);
    }
    const median = (v) => {
      if (!v.length) return null;
      const s = v.slice().sort((x, y) => x - y);
      return s[Math.floor(s.length / 2)];
    };
    const perUnit = median(ratios), sameSec = median(same4), estimated = [];
    for (const f of fleets || []) {
      const k = routeKey(f);
      if (!k || known4[k]) continue;
      const [a, b] = k.split("-");
      const d = dist(a, b);
      const est = d === null ? null : d > 0 ? perUnit === null ? null : perUnit * d : sameSec;
      if (est > 0) {
        known4[k] = Math.round(est);
        estimated.push(k);
      }
    }
    return { routes: known4, estimated };
  }
  function learnRoutes(store, fleets, justSent, prevFleets = [], now = Date.now()) {
    const routes = { ...store && store.routes }, known4 = new Set(store && store.known || []);
    const prev = new Map((prevFleets || []).filter((f) => f.eventId).map((f) => [f.eventId, f]));
    for (const f of fleets || []) {
      if (!f.eventId || f.loading || !(Number(f.endsIn) > 0)) continue;
      const k = routeKey(f);
      if (!k) continue;
      const before = prev.get(f.eventId);
      if (before && before.loading && Number.isFinite(before.arriveAt)) {
        const late = now - before.arriveAt;
        if (late >= -3e3 && late <= 45e3) routes[k] = Math.round(f.endsIn + Math.max(0, late) / 1e3);
      } else if (!known4.has(f.eventId) && justSent) routes[k] = Math.round(f.endsIn) + 1;
    }
    return { routes, known: (fleets || []).map((f) => f.eventId).filter(Boolean) };
  }
  function journeyProgress(f, routes, now = Date.now()) {
    if (f.loading || !Number.isFinite(f.arriveAt)) return null;
    const total = routes && routes[routeKey(f)];
    if (!total) return null;
    return Math.max(0, Math.min(1, 1 - (f.arriveAt - now) / 1e3 / total));
  }
  function readyIn(missing, ps, fleets, key, now = Date.now()) {
    if (!(missing > 0)) return { sec: 0, byTransport: false };
    const arr = (fleets || []).map((f) => ({ t: Math.max(0, (f.arriveAt - now) / 1e3), n: Number(f.cargo?.[key]) || 0 })).filter((a) => a.n > 0).sort((a, b) => a.t - b.t);
    let cum = 0, from = 0;
    for (const a of arr) {
      if (ps > 0 && cum + ps * (a.t - from) >= missing) return { sec: from + (missing - cum) / ps, byTransport: false };
      cum += ps > 0 ? ps * (a.t - from) : 0;
      from = a.t;
      cum += a.n;
      if (cum >= missing) return { sec: a.t, byTransport: true };
    }
    if (ps > 0) return { sec: from + (missing - cum) / ps, byTransport: false };
    return null;
  }

  // src/ikariam/islandStore.js
  var islandStore_exports = {};
  __export(islandStore_exports, {
    createIslandStore: () => createIslandStore
  });
  var copy3 = (v) => JSON.parse(JSON.stringify(v));
  function createIslandStore({ facts, isOwnCity = () => false, keep = 60 }) {
    const get = (id) => {
      const f = facts.get(id, "island");
      return f ? { ...copy3(f.value), observedAt: f.at } : null;
    };
    const all = () => facts.towns().map(get).filter(Boolean);
    function record(island, at) {
      if (!island || !Number.isFinite(island.id) || !Array.isArray(island.cities) || !island.cities.length) return;
      const { mine, ...seen } = island;
      facts.put(island.id, { island: seen }, { source: "island", at });
      const extra = all().filter((i) => !i.cities.some((c) => isOwnCity(c.id))).sort((a, b) => b.observedAt - a.observedAt).slice(keep);
      if (extra.length) facts.drop(extra.map((i) => i.id));
    }
    function players() {
      var _a;
      const out = {}, placed = /* @__PURE__ */ new Set();
      for (const isl of all().sort((a, b) => b.observedAt - a.observedAt)) for (const c of isl.cities) {
        if (!(c.ownerId > 0) || placed.has(c.id)) continue;
        placed.add(c.id);
        const p = out[_a = c.ownerId] || (out[_a] = { id: c.ownerId, name: c.ownerName, allyId: c.ownerAllyId, allyTag: c.ownerAllyTag, towns: [] });
        p.towns.push({ cityId: c.id, name: c.name, islandId: isl.id, x: isl.x, y: isl.y, level: c.level, state: c.state, observedAt: isl.observedAt });
      }
      return out;
    }
    return { record, get, list: all, players };
  }

  // src/ikariam/queueWatch.js
  var queueWatch_exports = {};
  __export(queueWatch_exports, {
    createQueueWatch: () => createQueueWatch
  });

  // src/ikariam/queueView.js
  var queueView_exports = {};
  __export(queueView_exports, {
    parseQueueBox: () => parseQueueBox,
    queueBox: () => queueBox,
    stillWaiting: () => stillWaiting
  });
  function parseQueueBox(html) {
    const h = String(html || ""), town = /[?&;]cityId=(\d+)/.exec(h);
    if (!town) return null;
    const items = [];
    for (const c of h.split(/<li\b/i).slice(1)) {
      if (!/\bbuildingImg\b/.test(c) || /\bcurrentUnit\b/.test(c)) continue;
      const pos = /[?&;]position=(\d+)/.exec(c), text3 = /class="[^"]*\bamount\b[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(c);
      const level = text3 ? text3[1].replace(/<[^>]*>|&#?\w+;/g, " ").match(/\d+/g)?.pop() : null;
      if (pos) items.push({ position: Number(pos[1]), level: level ? Number(level) : null });
    }
    return { cityId: Number(town[1]), count: items.length, items };
  }
  var queueBox = (doc = document) => doc.getElementById("constructionList");
  function stillWaiting(items, buildings, needed = {}) {
    const idle = !!buildings && buildings.length > 0 && !buildings.some((b) => b.underConstruction);
    const left = items.filter(({ position, level }) => {
      if (idle) return false;
      if (level === null) return true;
      const b = buildings?.find((x) => String(x.slot) === String(position)), n2 = needed[position];
      if (b && Number.isFinite(b.level) && level <= b.level + (b.underConstruction ? 1 : 0)) return false;
      return !(Number.isFinite(n2) && level >= n2);
    });
    return left.length === items.length ? items : left;
  }

  // src/ikariam/queueWatch.js
  function createQueueWatch({ doc, isOwn, stored, store, town, now = () => Date.now() }) {
    let last = null;
    function check() {
      const el = queueBox(doc);
      if (!el) {
        last = null;
        return null;
      }
      const q = parseQueueBox(el.outerHTML);
      if (!q || !isOwn(q.cityId)) return null;
      const { cityId, ...queue } = q, key = JSON.stringify(q);
      if (key !== last) {
        last = key;
        store(cityId, queue, { source: "list", at: now() });
      }
      return cityId;
    }
    function seen() {
      const onScreen = check(), t = town();
      if (!t || String(t.cityId) === String(onScreen)) return;
      const fact = stored(t.cityId);
      if (!fact || !fact.value.items.length) return;
      const fresh = (at) => at >= fact.at;
      const needed = Object.fromEntries(Object.entries(t.costs || {}).filter(([, c]) => fresh(c.seenAt)).map(([pos, c]) => [pos, c.level]));
      const items = stillWaiting(fact.value.items, fresh(t.buildingsAt) ? t.buildings : null, needed);
      if (items !== fact.value.items) store(t.cityId, { count: items.length, items }, { source: "reply", at: now() });
    }
    function start() {
      if (typeof MutationObserver === "undefined" || !doc.body) return false;
      new MutationObserver(check).observe(doc.body, { childList: true, subtree: true });
      check();
      return true;
    }
    return { start, check, seen };
  }

  // src/ikariam/hook-observe.js
  var SEND_ARM_MS = 2e4;
  var sendArmedAt = 0;
  var transportFormOpen = (doc) => !!(doc && doc.querySelector('input[name="cargo_resource"], input[name="transporters"], #transportForm'));
  function armSendDetector(doc, now = Date.now()) {
    if (transportFormOpen(doc)) sendArmedAt = now;
    return sendArmedAt;
  }
  var ORDER_VIEWS = /^(deployment|deploymentFleet|defendCity|defendPort)$/i;
  function takeSendReply(reply, now = Date.now()) {
    if (!sendArmedAt || now - sendArmedAt > SEND_ARM_MS) return false;
    let r = reply;
    if (typeof r === "string") {
      try {
        r = JSON.parse(r);
      } catch (e) {
        return false;
      }
    }
    if (!parseSendReply(r).ok) return false;
    sendArmedAt = 0;
    return true;
  }
  function missionForm(html, script) {
    const flat = (t) => String(t).replace(/\s+/g, " ").replace(/(name="actionRequest"[^>]*value=")[0-9a-f]+/gi, "$1***").replace(/("?actionRequest"?\s*[:=]\s*["'])[0-9a-f]{8,}/gi, "$1***");
    const all = (re, n2) => (flat(html).match(re) || []).slice(0, n2);
    return {
      forms: all(/<form\b[^>]*>/g, 4),
      fields: all(/<(?:input|select|option|button)\b[^>]*>/g, 80),
      sliders: all(/create_?[Ss]lider\(\{[^}]*\}/g, 30).map((s) => s.slice(0, 300)),
      script: flat(JSON.stringify(script ?? null)).slice(0, 3e3)
    };
  }
  function wrapParseResponse(target, onReply, seen = /* @__PURE__ */ new WeakSet()) {
    if (!target || typeof target.parseResponse !== "function" || target.parseResponse.__tntObserved) return false;
    const original = target.parseResponse;
    const wrapped = function(response) {
      const result = original.apply(this, arguments);
      try {
        if (response && typeof response === "object") {
          if (seen.has(response)) return result;
          seen.add(response);
        }
        tnt.perf.time("game reply hook (onReply)", () => onReply(response));
      } catch (e) {
      }
      return result;
    };
    wrapped.__tntObserved = true;
    target.parseResponse = wrapped;
    return true;
  }
  var state_view_from_body = () => typeof document !== "undefined" && document.body && document.body.id || null;
  tnt.ikariam = tnt.ikariam || {};
  tnt.ikariam.observer = createObserver({ bus: tnt.core.bus });
  tnt.ikariam.facts = createFacts({ ns: { get: (...a) => tnt.core.store.ns("facts").get(...a), set: (...a) => tnt.core.store.ns("facts").set(...a) }, emit: (name, payload) => tnt.core.bus.emit(`ikariam:${name}`, payload, "ikariam") });
  tnt.ikariam.townFacts = createTownFacts({ facts: tnt.ikariam.facts, academyLevel: (id) => (tnt.ikariam.observer.cityData(id)?.buildings?.find((b) => b.type === "academy") ?? tnt.ikariam.get?.city?.own(id)?.buildings?.academy?.[0])?.level ?? null });
  var islandFacts = createFacts({ ns: { get: (k, d) => tnt.core.store.ns("islands").get(k, d), set: (k, v) => tnt.core.store.ns("islands").set(k, v) } });
  tnt.ikariam.troopStore = createTroopStore({ facts: tnt.ikariam.facts });
  tnt.ikariam.islands = createIslandStore({ facts: islandFacts, isOwnCity: (id) => !!tnt.ikariam.get?.city?.own(id) });
  function startFacts() {
    const { facts, townFacts, observer: observer2 } = tnt.ikariam, bus = tnt.core.bus;
    facts.load();
    townFacts.seed(tnt.data?.storage?.city);
    townFacts.seedCulture(tnt.data?.storage?.museum);
    const cityStore = createCityStore({ facts });
    cityStore.seed(tnt.data?.storage?.city);
    const moved = tnt.ikariam.troopStore.seed(tnt.data?.storage?.city);
    if (stripFigures(tnt.data?.storage?.city) || moved) tnt.core.storage.save();
    const own = () => (observer2.snapshot().cities || []).filter((c) => c.relationship === "ownCity");
    const isOwn = (id) => own().some((c) => String(c.id) === String(id));
    bus.on("ikariam:city.refreshed", (e) => {
      if (e.payload.parts.includes("header")) for (const id of /* @__PURE__ */ new Set([e.payload.cityId, observer2.snapshot().cityId])) {
        const c = observer2.cityData(id);
        if (c?.production) townFacts.header(id, c.production.wineSpendings, c.observedAt.production);
      }
    });
    bus.on("ikariam:city.refreshed", (e) => {
      for (const id of /* @__PURE__ */ new Set([e.payload.cityId, observer2.snapshot().cityId])) if (isOwn(id)) cityStore.record(id, observer2.cityData(id));
    });
    bus.on("ikariam:tavern.updated", (e) => townFacts.tavern(e.payload.cityId, observer2.cityData(e.payload.cityId)?.tavern));
    bus.on("ikariam:buildings.costs.updated", (e) => {
      const c = observer2.cityData(e.payload.cityId), entry = c?.upgradeCosts?.[e.payload.position];
      if (isOwn(e.payload.cityId)) townFacts.upgradeCost(e.payload.cityId, e.payload.position, entry, entry?.seenAt);
    });
    bus.on("ikariam:townhall.seen", (e) => {
      const c = observer2.cityData(e.payload.cityId);
      townFacts.townHall(e.payload.cityId, e.payload.figures ?? c?.townHall, c?.observedAt.townHall);
    });
    bus.on("ikariam:academy.updated", (e) => {
      const c = observer2.cityData(e.payload.cityId);
      townFacts.scientists(e.payload.cityId, { count: c?.academy?.scientists, max: c?.academy?.maxScientists }, { source: "academy", at: c?.observedAt.academy });
    });
    bus.on("ikariam:premium.citizens", (e) => townFacts.premiumCitizens(e.payload.towns, isOwn, Date.now()));
    bus.on("ikariam:premium.wine", (e) => townFacts.premiumWine(e.payload.towns, isOwn, Date.now()));
    bus.on("ikariam:moods.seen", (e) => townFacts.moods(e.payload.towns, (name) => own().find((c) => c.name === name)?.id, Date.now(), e.payload.total));
    tnt.debug?.probe?.("data store: all values per town", () => Object.fromEntries(Object.entries(facts.dump()).map(([id, fields]) => [id, Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, k.startsWith("city.") ? `${f.source} ${new Date(f.at).toTimeString().slice(0, 8)}` : f]))])));
    if (typeof document === "undefined" || !document.getElementById) return null;
    const tracer = (name) => {
      const steps = [];
      tnt.debug?.probe?.(`${name}: what TNT saw (last 30 steps)`, () => steps);
      return (what, d) => {
        if (!tnt.debug?.probe) return;
        steps.push(`${(/* @__PURE__ */ new Date()).toTimeString().slice(0, 8)} ${what} ${JSON.stringify(d)}`);
        if (steps.length > 30) steps.shift();
      };
    };
    const currentCity = () => {
      const s = observer2.snapshot();
      return s.cityId !== null && isOwn(s.cityId) ? s.cityId : null;
    };
    const watch = createTavernWatch({
      trace: tracer("tavern"),
      currentCity,
      doc: document,
      store: townFacts.wine,
      known: (id) => facts.get(id, "wine.perHour")?.value ?? 0
    });
    watch.start();
    const academy = createAcademyWatch({
      trace: tracer("academy"),
      currentCity,
      doc: document,
      store: townFacts.scientists,
      known: (id) => facts.get(id, "scientists.count")?.value ?? 0,
      slider: () => {
        try {
          return ikariam.controller.sliders.slider_academy || null;
        } catch {
          return null;
        }
      }
    });
    academy.start();
    const hall = createTownHallWatch({ trace: tracer("town hall"), currentCity, doc: document, store: townFacts.workers });
    hall.start();
    const museum = createMuseumWatch({ trace: tracer("museum"), doc: document, isOwn, seen: (towns) => bus.emit("ikariam:moods.seen", { towns }, "ikariam") });
    museum.start();
    townFacts.seedShrine(tnt.data?.storage?.shrine);
    createShrineWatch({ doc: document, stored: () => facts.get("player", "shrine.worship")?.value ?? null, store: townFacts.shrine, trace: tracer("shrine") }).start();
    createTownNewsWatch({ doc: document, store: townFacts.news, trace: tracer("town news"), seen: (at) => bus.emit("ikariam:news.seen", { at }, "ikariam") }).start();
    townFacts.seedWorkshop(tnt.data?.storage?.workshop);
    createWorkshopWatch({ doc: document, store: townFacts.workshop, trace: tracer("workshop"), seen: () => bus.emit("ikariam:workshop.seen", {}, "ikariam") }).start();
    let viewsReply = () => {
    };
    const views = createViewFactsWatch({
      doc: document,
      currentCity,
      trace: tracer("building views, finances, unit help"),
      store: { building: townFacts.building, priests: (id, n2, opts) => townFacts.workers(id, { priests: n2 }, opts), upkeep: townFacts.upkeep, research: townFacts.researchFlags },
      seen: (what, data) => bus.emit(`ikariam:${what === "building" ? "viewFigures" : what === "research" ? "researchFlags" : "upkeep"}.seen`, data, "ikariam")
    });
    bus.on("ikariam:view.changed", (e) => views.open(e.payload.view));
    bus.on("ikariam:research.seen", (e) => townFacts.research(e.payload, { source: "advisor", at: Date.now() }));
    bus.on("ikariam:finances.seen", (e) => townFacts.upkeep(e.payload, { source: "finances", at: Date.now() }));
    views.start();
    viewsReply = views.reply;
    bus.on("ikariam:city.refreshed", (e) => {
      if (e.payload.parts.includes("header")) {
        const sn = observer2.snapshot();
        townFacts.headerPlayer(sn.player, sn.transporters, Date.now());
      }
    });
    bus.on("ikariam:fleet.seen", (e) => townFacts.fleets(toMovements(e.payload).fleets, Date.now()));
    bus.on("ikariam:troops.seen", (e) => townFacts.troops(e.payload.events, Date.now()));
    bus.on("ikariam:foreignCity.seen", (e) => townFacts.foreignTown(e.payload, Date.now()));
    bus.on("ikariam:abroad.seen", (e) => townFacts.abroad(e.payload, Date.now()));
    islandFacts.load();
    const keepIsland = () => tnt.ikariam.islands.record(observer2.snapshot().island, Date.now());
    bus.on("ikariam:island.refreshed", keepIsland);
    if (observer2.snapshot().island) keepIsland();
    townFacts.seedTraining(tnt.data?.storage?.training);
    createTrainingWatch({
      doc: document,
      currentCity,
      store: townFacts,
      trace: tracer("barracks and shipyard"),
      seen: (cityId, kind, at) => bus.emit("ikariam:training.seen", { cityId, kind, at }, "ikariam")
    }).start();
    const queue = createQueueWatch({
      doc: document,
      isOwn,
      stored: (id) => facts.get(id, "build.queue"),
      store: townFacts.queue,
      town: () => {
        const id = observer2.snapshot().cityId, c = id !== null && isOwn(id) ? observer2.cityData(id) : null;
        return c ? { cityId: id, buildings: c.buildings, buildingsAt: c.observedAt.buildings ?? 0, costs: c.upgradeCosts } : null;
      }
    });
    queue.start();
    bus.on("ikariam:city.refreshed", () => queue.seen());
    tnt.debug?.probe?.("building queue: fields in the town data", () => {
      const d = typeof ikariam !== "undefined" ? ikariam.backgroundView?.screen?.data : null;
      if (!d || !Array.isArray(d.position)) return "open the town view first";
      const top = Object.fromEntries(Object.entries(d).filter(([k]) => /construction|upgrade|queue/i.test(k)));
      return { cityId: d.id, top, slots: d.position.map((p, i) => ({ i, building: p?.building, level: p?.level, inConstructionList: p?.inConstructionList, isBusy: p?.isBusy, completed: p?.completed })).filter((p) => p.inConstructionList || p.completed || p.isBusy) };
    });
    return { reply: (r) => {
      for (const f of [watch.reply, academy.reply, hall.reply, museum.reply, viewsReply, queue.seen]) try {
        f(r);
      } catch {
      }
    } };
  }
  function readMineDialog(doc, search, observer2, background) {
    const kind = (/[?&]dialog=(resource|tradegood)\b/.exec(search || "") || [])[1];
    if (!kind || !doc) return false;
    if (!doc.querySelector(".building_level") || !doc.querySelector("table.breakdown_table")) return false;
    const html = doc.body ? doc.body.innerHTML : [...doc.querySelectorAll(".resUpgrade, .building_level, table.breakdown_table, form")].map((e) => e.outerHTML).join("\n");
    const txt2 = (id) => doc.getElementById(id)?.textContent?.trim() ?? null;
    const template2 = {
      cityIdFromUrl: (/[?&]cityId=(\d+)/.exec(search || "") || [])[1] ?? null,
      valueWorkers: (() => {
        const num16 = (v) => {
          const n2 = Number(String(v ?? "").replace(/[^\d.]/g, ""));
          return String(v ?? "").trim() !== "" && Number.isFinite(n2) ? n2 : null;
        };
        let sl = null;
        try {
          sl = Object.entries(ikariam.controller.sliders || {}).find(([k]) => /^slider_/.test(k))?.[1] ?? null;
        } catch {
        }
        return num16(txt2("valueWorkers")) ?? num16(sl?.actualValue) ?? num16(doc.getElementById("inputWorkers")?.value) ?? num16(doc.querySelector(".sliderinput")?.parentElement?.querySelector("input[type=text]")?.value);
      })(),
      valueCitizens: txt2("valueCitizens"),
      valueWorkCosts: txt2("valueWorkCosts"),
      js_resource_tooltip_basic_production: { text: txt2("js_resource_tooltip_basic_production") },
      js_resource_tooltip_total_production: { text: txt2("js_resource_tooltip_total_production") },
      // the slider object of the mine: maxValue = the most workers this mine takes at its level (ikariam.controller.sliders['slider_<mineId>'])
      js_ResourceSlider: { slider: { max_value: (() => {
        try {
          const sl = Object.entries(ikariam.controller.sliders || {}).find(([k]) => /^slider_/.test(k));
          return sl ? sl[1].maxValue : null;
        } catch {
          return null;
        }
      })() } },
      donationTableContainer: doc.querySelector("tr.avatar")?.closest("table")?.outerHTML || ""
    };
    return observer2.observeMineScreen(kind, html, template2, background);
  }
  tnt.ikariam.install = function() {
    const log = (m, l = 2) => tnt.core.debug?.log?.(m, l);
    try {
      tnt.core.bus.on("ikariam:*", (e) => tnt.debug?.trail?.(`${e.name} #${e.seq}${/^ikariam:(parse\.failed|command\.(failed|rejected))$/.test(e.name) ? " " + JSON.stringify(e.payload || {}) : ""}`));
      let watches = null;
      try {
        watches = startFacts();
      } catch (e) {
        log(`[TNT] Data store could not start: ${e && e.message}`, 1);
      }
      const seen = /* @__PURE__ */ new WeakSet();
      const rereadMoves = () => [800, 5e3].forEach((t) => setTimeout(() => {
        Promise.resolve(tnt.ikariam.do?.troops?.refresh?.()).catch(() => {
        });
      }, t));
      const movesUnderWay = () => (tnt.data?.storage?.troopMoves?.events || []).some((e) => e.own && e.arriveAt > Date.now());
      const onReply = (r) => {
        tnt.ikariam.observer.observe(r);
        try {
          watches?.reply(typeof r === "string" ? JSON.parse(r) : r);
        } catch {
        }
        try {
          const arr = typeof r === "string" ? JSON.parse(r) : r;
          const det = parseCityDetails(arr);
          if (det) tnt.core.bus.emit("ikariam:player.details.seen", det, "ikariam");
          const hs = parseHighscore(arr);
          if (hs) tnt.core.bus.emit("ikariam:highscore.seen", hs, "ikariam");
          const bt = parseBattleReply(arr);
          if (bt) tnt.core.bus.emit("ikariam:battle.seen", bt, "ikariam");
          const tm = parseTroopMovements(arr);
          if (tm) tnt.core.bus.emit("ikariam:troops.seen", tm, "ikariam");
          const ab = parseAbroad(arr);
          if (ab) tnt.core.bus.emit("ikariam:abroad.seen", ab, "ikariam");
          if (!tm && movesUnderWay() && arr.some((t) => Array.isArray(t) && t[0] === "provideFeedback" && Array.isArray(t[1]) && t[1].some((f) => f?.type === 10))) rereadMoves();
          const views = arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1])).map((t) => String(t[1][0]));
          if (views.some((v) => ORDER_VIEWS.test(v))) onReply.orderOpen = Date.now();
          else if (views.some((v) => v !== "cityDetails")) onReply.orderOpen = 0;
          if (onReply.orderOpen && Date.now() - onReply.orderOpen < 20 * 60 * 1e3 && arr.some((t) => Array.isArray(t) && t[0] === "provideFeedback" && /TXT_ACTION_SUCCESSFUL/.test(JSON.stringify(t[1])))) {
            onReply.orderOpen = 0;
            tnt.ikariam.do?.troops?.afterOrder?.();
          }
          if (tnt.debug?.report) {
            const tv = arr.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "tavern");
            if (tv) {
              const tpl = {};
              arr.filter((t) => Array.isArray(t) && t[0] === "updateTemplateData" && t[1] && typeof t[1] === "object").forEach((t) => Object.assign(tpl, t[1]));
              const html = typeof tv[1][1] === "string" ? tv[1][1].replace(/\s+/g, " ") : "", at = html.search(/Satisfied|smil|citySatisfaction|happy|ecstatic|neutral/i);
              const keep = Object.fromEntries(Object.entries(tpl).filter(([k]) => /rowth|atisfaction|avern|mood|smil/i.test(k)).map(([k, v]) => [k, JSON.stringify(v).slice(0, 300)]));
              tnt.debug.report("tavern: last view reply", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), templateFigures: keep, htmlLength: html.length, markupAroundSmiley: at >= 0 ? html.slice(Math.max(0, at - 400), at + 900) : "no smiley/satisfaction word found in the view html", feedback: JSON.stringify(arr.filter((t) => Array.isArray(t) && t[0] === "provideFeedback").map((t) => t[1])).slice(0, 200) });
              const mask = (t) => String(t).replace(/(actionRequest[^>]{0,40}?(?:value=|":)\s*"?)[0-9a-f]{8,}/gi, "$1***");
              tnt.debug.report("tavern: wine form", { wineOptions: mask((/<select[^>]*id="wineAmount"[\s\S]*?<\/select>/.exec(html) || [""])[0].slice(0, 2500)), inputs: (html.match(/<(?:input|form)\b[^>]*>/g) || []).slice(0, 14).map(mask), scriptData: mask(JSON.stringify(tv[1][2] ?? null).slice(0, 2500)), template: Object.fromEntries(Object.entries(tpl).map(([k, v]) => [k, mask(JSON.stringify(v)).slice(0, 500)]).slice(0, 30)) });
            }
          }
          if (tnt.debug?.report && Array.isArray(arr)) arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /premium/i.test(String(t[1][0]))).forEach((m) => tnt.debug.report(`premium view: ${m[1][0]}`, { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), htmlLength: String(m[1][1]).length, html: String(m[1][1]).replace(/\s+/g, " ").slice(0, 6e3) }));
          if (tnt.debug?.report && Array.isArray(arr)) arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /transportOperations/.test(String(t[1][1]))).forEach((m) => tnt.debug.report(`missions: form (${m[1][0]})`, missionForm(String(m[1][1]), m[1][2])));
          if (Array.isArray(arr)) arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /^premiumTradeAdvisor/.test(String(t[1][0]))).forEach((m) => {
            const html = String(m[1][1] || ""), cz = parsePremiumCitizens(html), pw = parsePremiumWine(html);
            if (cz) tnt.core.bus.emit("ikariam:premium.citizens", { towns: cz }, "ikariam");
            if (pw) tnt.core.bus.emit("ikariam:premium.wine", pw, "ikariam");
          });
          const mm = parseMuseumMoods(arr, Object.values(tnt.ikariam.get.city.own()).map((c) => c && c.name));
          if (mm) tnt.core.bus.emit("ikariam:moods.seen", mm, "ikariam");
          if (tnt.debug?.report && Array.isArray(arr)) arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /culturalPossessions_assign/.test(String(t[1][0]))).forEach((m) => {
            const html = String(m[1][1]).replace(/\s+/g, " "), at = html.indexOf("goodscity");
            tnt.debug.report("museum: distribution view", { read: mm, markup: html.slice(Math.max(0, at - 700), at + 1500), script: JSON.stringify(m[1][2] ?? null).slice(0, 1500) });
          });
          const sp = parseSpyReply(arr);
          if (sp) tnt.core.bus.emit("ikariam:spies.seen", sp, "ikariam");
          if (tnt.debug?.report && Array.isArray(arr)) {
            const m = arr.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /military|combat|battle/i.test(String(t[1][0])));
            if (m) {
              tnt.debug.report(`battles: reply html (${m[1][0]})`, String(m[1][1]).replace(/\s+/g, " ").slice(0, 15e3));
              const rs = /<div class="result"[\s\S]*?<div class="footer"/.exec(String(m[1][1]));
              if (rs) tnt.debug.report("battles: result block (winners, loot)", rs[0].replace(/\s+/g, " "));
            }
          }
          if (tnt.debug?.report && Array.isArray(arr)) {
            arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /deploy|defend|station|movements|cityMilitary|relatedCities|militaryAdvisor/i.test(String(t[1][0]))).forEach((m) => tnt.debug.report(`troops: reply html (${m[1][0]})`, String(m[1][1]).replace(/\s+/g, " ").slice(0, 9e3)));
          }
          if (tnt.debug?.report && Array.isArray(arr)) {
            arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][2] && typeof t[1][2] === "object" && /militaryAdvisor|deploy|cityMilitary/i.test(String(t[1][0]))).forEach((m) => tnt.debug.report(`troops: view script data (${m[1][0]})`, JSON.stringify(m[1][2]).slice(0, 9e3)));
          }
          if (tnt.debug?.report && Array.isArray(arr)) arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && (/occup|relatedCities|foreign|plunder|blockade/i.test(String(t[1][0])) || /Own Units|Garrison Units/.test(String(t[1][1])))).forEach((m) => tnt.debug.report(`abroad: view reply (${m[1][0]})`, { html: String(m[1][1]).replace(/\s+/g, " ").slice(0, 14e3), script: JSON.stringify(m[1][2] ?? null).slice(0, 3e3) }));
          if (tnt.debug?.report && Array.isArray(arr)) {
            arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /spy|spies|safehouse|espionage|hideout/i.test(String(t[1][0]))).forEach((m) => tnt.debug.report(`spies: reply html (${m[1][0]})`, String(m[1][1]).replace(/\s+/g, " ").slice(0, 15e3)));
          }
          if (tnt.debug?.report && Array.isArray(arr)) {
            const h = arr.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /highscore/i.test(String(t[1][0])));
            if (h) tnt.debug.report("highscore: reply html", String(h[1][1]).replace(/\s+/g, " ").slice(0, 15e3));
          }
        } catch {
        }
        if (tnt.debug?.probe) {
          try {
            const arr = typeof r === "string" ? JSON.parse(r) : r;
            (onReply.ring || (onReply.ring = [])).push((Array.isArray(arr) ? arr : []).map((t) => Array.isArray(t) ? [t[0], Array.isArray(t[1]) ? t[1].map((x) => typeof x === "string" ? x.replace(/\s+/g, " ").slice(0, 400) : x && typeof x === "object" ? Object.keys(x).slice(0, 25) : x) : t[1] && typeof t[1] === "object" ? Object.keys(t[1]).slice(0, 25) : t[1]] : t));
            if (onReply.ring.length > 8) onReply.ring.shift();
            const ROUTINE = /* @__PURE__ */ new Set(["updateGlobalData", "updateTemplateData", "popupData", "removeIngameCounterData", "ingameCounterData", "updateBacklink"]);
            const names2 = (Array.isArray(arr) ? arr : []).filter(Array.isArray).map((t) => t[0]);
            if (names2.some((n2) => !ROUTINE.has(n2))) {
              (onReply.notes || (onReply.notes = [])).push({ at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), methods: names2, views: arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1])).map((t) => t[1][0]), other: arr.filter((t) => Array.isArray(t) && !ROUTINE.has(t[0]) && t[0] !== "changeView" && t[0] !== "changeHTML").map((t) => `${t[0]} ${JSON.stringify(t[1]).slice(0, 600)}`) });
              if (onReply.notes.length > 14) onReply.notes.shift();
            }
          } catch {
          }
        }
        try {
          if (takeSendReply(r)) tnt.ikariam.do?.fleet?.afterSend?.();
        } catch (e) {
        }
        if (tnt.debug?.report) {
          try {
            const p = probeReply(typeof r === "string" ? JSON.parse(r) : r);
            if (p.navyHtml) tnt.debug.report("movements: Trade Fleet view html", p.navyHtml);
            if (p.keys.length) tnt.debug.report("movements: keys in last replies", p.keys.slice(0, 25));
          } catch {
          }
        }
      };
      try {
        document.addEventListener("click", (e) => {
          const el = e.target?.closest?.('[href*="function=abort"], [onclick*="function=abort"]');
          if (el) rereadMoves();
        }, true);
      } catch (e) {
      }
      try {
        document.addEventListener("click", () => armSendDetector(document), true);
      } catch (e) {
      }
      tnt.debug?.probe?.("island: raw town entries of other players", () => {
        const cities = typeof ikariam !== "undefined" && ikariam.backgroundView?.screen?.data?.cities || [];
        const mine = new Set(tnt.ikariam.get.city.ownIds().map(Number));
        const foreign = cities.filter((c) => c && Number(c.id) > 0 && !mine.has(Number(c.id)));
        return { ownIdsKnown: mine.size, total: cities.length, sample: foreign.slice(0, 2), allKeys: [...new Set(cities.flatMap((c) => c ? Object.keys(c) : []))] };
      });
      tnt.debug?.probe?.("spies: main view on screen (html, when a spy or hideout view is open)", () => typeof document !== "undefined" && /spy|safehouse|espionage|hideout/i.test(`${document.body && document.body.id} ${location.search}`) ? (document.querySelector("#mainview")?.innerHTML || "").replace(/\s+/g, " ").slice(0, 15e3) : "not open: open the Hideout (spy list) and a spy mission window, then copy the report");
      tnt.debug?.probe?.("abroad: moves tried", () => tnt.data.storage.moveLog || "none");
      tnt.debug?.probe?.("abroad: window on screen (open an Occupied Town window, then copy the report)", () => {
        const mv = typeof document !== "undefined" && document.querySelector("#mainview");
        if (!mv || !/Own Units|Garrison Units|Occupied (Town|Cities|Ports)/.test(mv.textContent || "")) return "not open";
        const box = mv.closest(".mainContentScroll, .mainContent, .contentBox01h") || mv;
        return { containerId: mv.parentElement?.closest("[id]")?.id || null, html: box.innerHTML.replace(/\s+/g, " ").slice(0, 14e3) };
      });
      tnt.debug?.probe?.("world map: islands on screen (open Show World, then copy the report)", () => {
        const map = typeof document !== "undefined" && (document.querySelector("#worldmap_iso") || document.querySelector("#worldmap"));
        if (!map || !document.querySelector('div[id^="tile_"]')) return "not open";
        const cut = (el) => el.outerHTML.replace(/\s+/g, " ").slice(0, 900);
        const tiles = [...document.querySelectorAll('div[id^="tile_"]')], islands = tiles.filter((el) => !el.classList.contains("oceanTile"));
        const marked = islands.filter((el) => [...el.querySelectorAll('[id^="marking_"], [id^="owner_"]')].some((x) => x.className.trim() || x.innerHTML));
        let screen = null;
        try {
          const sc = ikariam.getScreen();
          screen = { keys: Object.keys(sc).slice(0, 60), data: sc.data && Object.keys(sc.data).slice(0, 30), sample: sc.data ? JSON.stringify(sc.data).slice(0, 1500) : null };
        } catch (e) {
          screen = String(e && e.message);
        }
        const chain = [];
        for (let el = tiles[0].parentElement; el && chain.length < 5; el = el.parentElement) chain.push(`${el.tagName} #${el.id} .${el.className} style=${el.getAttribute("style")}`);
        return { tiles: tiles.length, islandTiles: islands.length, marked: marked.slice(0, 6).map(cut), unmarked: islands.filter((el) => !marked.includes(el)).slice(0, 3).map(cut), parents: chain, screen };
      });
      tnt.debug?.probe?.("replies: everything beyond routine updates (last 14: feedback, other methods, views)", () => onReply.notes || []);
      tnt.debug?.probe?.("replies: last 8 (what a click loads)", () => onReply.ring || []);
      tnt.debug?.probe?.("island: Info box of the selected town (html)", () => typeof document !== "undefined" ? (document.querySelector("#infocontainer")?.innerHTML || "not on screen: click a foreign town on the island view first").slice(0, 6e3) : null);
      tnt.debug?.probe?.("mine: players table header (html)", () => typeof document !== "undefined" ? [...document.querySelectorAll("tr.avatar")].slice(0, 1).map((r) => (r.closest("table").querySelector("tr") || {}).outerHTML) : null);
      tnt.debug?.probe?.("mine: players table row (html)", () => typeof document !== "undefined" ? [...document.querySelectorAll("tr.avatar")].filter((r) => !/\bown\b/.test(r.className)).slice(0, 2).map((r) => r.outerHTML.slice(0, 3e3)) : null);
      tnt.debug?.probe?.("mine: workers and slider (stored mines + live sliders)", () => {
        const isl = tnt.data?.storage?.island || {}, out = [];
        Object.keys(isl).forEach((k) => ["wood", "tradegood"].forEach((w) => {
          const m = isl[k]?.mines?.[w];
          if (m) out.push({ island: k, kind: w, level: m.level, maxWorkers: m.maxWorkers, workers: m.workers, citizens: m.citizens, towns: m.towns, players: (m.players || []).map((p) => [p.name, p.town, p.workers]), tooltipMax: tnt.tooltip?.mineMax?.(m) });
        }));
        const sl = typeof ikariam !== "undefined" ? ikariam.controller?.sliders : null;
        const live = {};
        if (sl) Object.keys(sl).forEach((n2) => {
          const o = sl[n2] || {};
          live[n2] = { min: o.minValue, max: o.maxValue, value: o.actualValue ?? o.value, keys: Object.keys(o).slice(0, 30) };
        });
        return { stored: out.slice(0, 6), liveSliders: live };
      });
      if (tnt.debug?.probe && typeof XMLHttpRequest !== "undefined" && !XMLHttpRequest.prototype.__tntSpy) {
        const ring = tnt.ikariam._requestRing = [], missions = tnt.ikariam._missionRing = [], mask = (t) => String(t == null ? "" : t).replace(/(actionRequest=)[0-9a-f]+/gi, "$1***").replace(/("actionRequest":")[0-9a-f]+/gi, "$1***");
        const open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.open = function(m, u) {
          try {
            this.__tnt = { m, u: mask(u) };
          } catch (e) {
          }
          return open.apply(this, arguments);
        };
        XMLHttpRequest.prototype.send = function(body) {
          try {
            const rec = this.__tnt;
            if (rec) {
              rec.at = (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8);
              rec.body = typeof body === "string" ? mask(body).slice(0, 1500) : body ? "[" + Object.prototype.toString.call(body) + "]" : null;
              ring.push(rec);
              if (ring.length > 12) ring.shift();
              if (/transportOperations|view=(plunder|occupy|blockade|defendCity|defendPort|deployment)/i.test(`${rec.u} ${rec.body}`)) {
                if (typeof body === "string") rec.body = mask(body).slice(0, 3e3);
                missions.push(rec);
                if (missions.length > 8) missions.shift();
              }
              this.addEventListener("load", () => {
                try {
                  rec.status = this.status;
                  rec.reply = mask(String(this.responseText || "").replace(/\s+/g, " ")).slice(0, 700);
                } catch (e) {
                }
              });
            }
          } catch (e) {
          }
          return send.apply(this, arguments);
        };
        XMLHttpRequest.prototype.__tntSpy = true;
      }
      tnt.debug?.probe?.("requests: the game's own XHR calls (last 12: url, form body, start of reply)", () => tnt.ikariam._requestRing || "not installed (XHR not reachable from the script?)");
      tnt.debug?.probe?.("missions: windows and orders the game sent (last 8)", () => tnt.ikariam._missionRing || "not installed");
      tnt.debug?.probe?.("training form: Barracks / Shipyard (open it first)", () => {
        if (typeof document === "undefined") return null;
        const view = document.querySelector("#barracks, #shipyard");
        if (!view) return "no Barracks or Shipyard window is open";
        const flat = (t) => String(t || "").replace(/\s+/g, " ").replace(/(actionRequest[^>]*value=")[0-9a-f]+/gi, "$1***");
        const form = view.querySelector("form") || document.querySelector("#mainview form");
        return {
          view: view.id,
          form: form ? { id: form.id, action: form.getAttribute("action"), fields: [...form.querySelectorAll("input, select")].map((i) => `${i.name || i.id}=${i.name === "actionRequest" ? "***" : i.value}`).slice(0, 60) } : null,
          html: flat((form || view).innerHTML).slice(0, 6e3)
        };
      });
      tnt.debug?.probe?.("academy: scientists slider and view (open the Academy first)", () => {
        if (typeof document === "undefined") return null;
        const sl = typeof ikariam !== "undefined" ? ikariam.controller?.sliders : null;
        const live = {};
        if (sl) Object.keys(sl).forEach((n2) => {
          const o = sl[n2] || {};
          live[n2] = { min: o.minValue, max: o.maxValue, value: o.actualValue ?? o.value };
        });
        return { stored: tnt.ikariam.get.city.scientists?.(tnt.ikariam.get.city.current?.()?.id) ?? null, sliders: live, ids: [...document.querySelectorAll('#academy [id], #mainview [id*="cientist"]')].slice(0, 40).map((e) => `${e.tagName}#${e.id}: ${(e.textContent || e.value || "").trim().slice(0, 40)}`) };
      });
      tnt.debug?.probe?.("production bonuses: header (live, current town)", () => {
        const h = typeof ikariam !== "undefined" ? ikariam.model?.headerData : null;
        if (!h) return null;
        const pick = {};
        Object.keys(h).filter((k) => /bonus|premium|boost|motivat|plus/i.test(k)).forEach((k) => {
          pick[k] = h[k];
        });
        return { activeResourceBonuses: h.activeResourceBonuses, activeTradegoodBonuses: h.activeTradegoodBonuses, other: pick };
      });
      tnt.debug?.probe?.("training queue: side box (Barracks/Shipyard)", () => {
        if (typeof document === "undefined") return null;
        const h = [...document.querySelectorAll("a.accordionTitle, .dynamic h3, .dynamic .header")].find((e) => /^\s*Construction queue\s*$/i.test(e.textContent || ""));
        if (!h) return "not on screen: open the Barracks or Shipyard of a town that is training units first";
        const box = h.closest("li.accordionItem") || h.closest(".dynamic") || h.parentElement;
        return { text: (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300), html: box.outerHTML.replace(/\s+/g, " ").slice(0, 2500) };
      });
      tnt.debug?.probe?.("sidebar boxes (html)", () => {
        if (typeof document === "undefined") return null;
        const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n2 = w.nextNode(); n2 && out.length < 3; n2 = w.nextNode()) {
          if (!/overview|construction list|^\s*vineyard|sawmill|saw mill|mine\s*$/i.test(n2.nodeValue) || n2.parentElement.closest("#TNTPlayers, #tntMapSidebox, script, style")) continue;
          const chain = [];
          let el = n2.parentElement;
          for (let k = 0; el && k < 7; k++, el = el.parentElement) chain.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""}`);
          let box = n2.parentElement;
          for (let k = 0; box.parentElement && k < 3; k++) box = box.parentElement;
          out.push({ text: n2.nodeValue.trim().slice(0, 40), chain, boxHtml: box.outerHTML.slice(0, 1500) });
        }
        return out;
      });
      tnt.debug?.probe?.("game code: how views pick main box or sidebar", () => {
        if (typeof ikariam === "undefined") return null;
        const r = ikariam.controller && ikariam.controller.ajaxResponder || typeof ajax !== "undefined" && ikariam.getClass(ajax.Responder);
        const src = (f) => {
          try {
            return String(f).slice(0, 3500);
          } catch (e) {
            return String(e);
          }
        };
        return {
          responderKeys: r ? Object.keys(Object.getPrototypeOf(r) || {}).concat(Object.keys(r)).filter((k) => /change|view|html|sidebar|main/i.test(k)).slice(0, 40) : null,
          changeHTML: r && src(r.changeHTML),
          changeView: r && src(r.changeView),
          templateViewKeys: ikariam.templateView ? Object.keys(ikariam.templateView).slice(0, 40) : null,
          sidebarKeys: ikariam.templateView && ikariam.templateView.sidebar ? Object.keys(ikariam.templateView.sidebar).slice(0, 40) : null,
          viewTypes: ikariam.viewTypes || ikariam.controller && ikariam.controller.viewTypes || null
        };
      });
      tnt.debug?.probe?.("movements: live model keys", () => ({ model: scanKeys(typeof ikariam !== "undefined" ? ikariam.model : null), background: scanKeys(typeof ikariam !== "undefined" ? ikariam.backgroundView?.screen?.data : null) }));
      const a = typeof ajax !== "undefined" && wrapParseResponse(ajax.Responder, onReply, seen);
      const b = typeof ikariam !== "undefined" && wrapParseResponse(ikariam.controller?.ajaxResponder, onReply, seen);
      log(`[TNT] Ikariam observer installed (ajax.Responder: ${a}, controller responder: ${b})`, 2);
      const tryBootstrap = () => {
        if (tnt.ikariam.observer.snapshot().player !== null) return "already-observed";
        if (typeof ikariam === "undefined" || !ikariam.model) return "no-model";
        if (!ikariam.model.headerData) return "model-without-headerData";
        const view = state_view_from_body();
        tnt.ikariam.observer.bootstrap(ikariam.model, { view, background: ikariam.backgroundView?.screen?.data ?? null });
        return "read-header";
      };
      const search = () => typeof location !== "undefined" && location.search || "";
      let mineTries = 0;
      const tryMine = () => {
        let ok = false;
        try {
          ok = readMineDialog(document, search(), tnt.ikariam.observer, ikariam.backgroundView?.screen?.data ?? null);
        } catch (e) {
        }
        if (!ok && ++mineTries < 40 && /[?&]dialog=(resource|tradegood)\b/.test(search())) setTimeout(tryMine, 500);
      };
      if (/[?&]dialog=(resource|tradegood)\b/.test(search())) setTimeout(tryMine, 500);
      let bootstrap = tryBootstrap();
      tnt.core.bus.emit("core:ikariam.installed", { responder: a, controllerResponder: b, bootstrap, hasAjax: typeof ajax !== "undefined" }, "ikariam");
      let tries = 0;
      const retry = () => {
        if (typeof ikariam !== "undefined") wrapParseResponse(ikariam.controller?.ajaxResponder, onReply, seen);
        const r = bootstrap === "read-header" || bootstrap === "already-observed" ? bootstrap : tryBootstrap();
        if (r !== bootstrap) {
          bootstrap = r;
          tnt.core.bus.emit("core:ikariam.bootstrap", { result: r, afterMs: tries * 100 }, "ikariam");
        }
        if (++tries < 100 && !(bootstrap === "read-header" || bootstrap === "already-observed")) setTimeout(retry, 100);
      };
      if (!(bootstrap === "read-header" || bootstrap === "already-observed")) setTimeout(retry, 100);
    } catch (e) {
      log(`[TNT] Ikariam observer could not be installed: ${e && e.message}`, 1);
    }
  };

  // src/ikariam/get.js
  var get_exports = {};
  __export(get_exports, {
    createGetters: () => createGetters
  });

  // src/shared/happiness.js
  var happiness_exports = {};
  __export(happiness_exports, {
    happinessOf: () => happinessOf
  });

  // src/shared/mood.js
  var mood_exports = {};
  __export(mood_exports, {
    MOOD_FACES: () => MOOD_FACES,
    empireMood: () => empireMood,
    faceImg: () => faceImg,
    moodFace: () => moodFace,
    moodForSatisfaction: () => moodForSatisfaction
  });
  var MOOD_FACES = ["outraged", "sad", "neutral", "happy", "ecstatic"];
  var moodFace = (mood) => {
    const m = String(mood || "").toLowerCase().match(/outraged|sad|neutral|happy|ecstatic|euphoric/);
    return m ? m[0] === "euphoric" ? "ecstatic" : m[0] : null;
  };
  var faceImg = (face, title) => `<img class="tnt_resource_icon" src="/cdn/all/both/smilies/${face}.png" alt="${face}"${title ? ` title="${title}"` : ""}>`;
  function empireMood(moods) {
    const counts = {};
    let sum3 = 0, n2 = 0;
    for (const m of moods) {
      const f = moodFace(m);
      if (f) {
        sum3 += MOOD_FACES.indexOf(f);
        n2++;
        counts[f] = (counts[f] || 0) + 1;
      }
    }
    return { face: n2 ? MOOD_FACES[Math.round(sum3 / n2)] : null, n: n2, counts };
  }
  function moodForSatisfaction(sat) {
    if (!Number.isFinite(sat)) return null;
    if (sat >= 300) return "euphoric";
    if (sat >= 50) return "happy";
    if (sat >= 0) return "neutral";
    return sat >= -50 ? "sad" : "outraged";
  }

  // src/shared/happiness.js
  var SAME_MOMENT_MS = 5e3;
  function happinessOf({ satisfaction: s, mood: m, bonus: b, culture: c, growth: g } = {}) {
    let value = s ? s.value : null, at = s ? s.at : 0, estimated = !!s?.meta?.estimated;
    const seen = s?.meta?.wineBonus;
    if (s && b && Number.isFinite(seen) && b.at > s.at && b.value !== seen) {
      value = s.value + b.value - seen;
      at = b.at;
      estimated = true;
    }
    const had = s?.meta?.treatyBonus;
    if (s && c && Number.isFinite(had) && c.at > s.at && c.value !== had) {
      value += c.value - had;
      at = Math.max(at, c.at);
      estimated = true;
    }
    let mood = m ? m.value : null, moodEstimated = false;
    if (value !== null && at > (m ? m.at : 0) + SAME_MOMENT_MS) {
      const word = moodForSatisfaction(value);
      if (moodFace(word) !== moodFace(mood)) {
        mood = word;
        moodEstimated = true;
      }
    }
    if (value === null && mood === null && !g) return null;
    return { satisfaction: value, estimated, mood, moodEstimated, growth: g ? g.value : null, treatyBonus: c ? c.value : null, observedAt: at || null, moodObservedAt: m ? m.at || null : null, growthObservedAt: g ? g.at || null : null, source: s ? s.source : null };
  }

  // src/shared/buildingList.js
  var buildingList_exports = {};
  __export(buildingList_exports, {
    buildingList: () => buildingList
  });
  function buildingList(byType, types) {
    const out = {};
    for (const type of types) out[type] = [];
    for (const [type, list] of Object.entries(byType || {})) for (const b of list) {
      if (!(b.underConstruction || (b.level ?? 0) > 0)) continue;
      (out[type] || (out[type] = [])).push({ position: String(b.position), level: b.level ?? 0, name: type, underConstruction: b.underConstruction === true, upgradable: b.upgradable === true });
    }
    return out;
  }

  // src/shared/construction.js
  var construction_exports = {};
  __export(construction_exports, {
    constructionOf: () => constructionOf
  });
  function constructionOf(core) {
    if (core?.underConstruction === null || core?.underConstruction === void 0) return {};
    const building = core.underConstruction >= 0 && core.upgradeEnd > 0;
    return { constructionEnd: building ? core.upgradeEnd * 1e3 : null, constructionStart: building && core.upgradeStart > 0 ? core.upgradeStart * 1e3 : null };
  }

  // src/ikariam/get.js
  var safeLive = (fn) => {
    try {
      const v = fn && fn();
      return v && typeof v === "object" ? v : null;
    } catch {
      return null;
    }
  };
  var TRADEGOOD = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  var freeze = (o) => {
    if (o && typeof o === "object") {
      Object.values(o).forEach(freeze);
      Object.freeze(o);
    }
    return o;
  };
  function createGetters(observer2, live = {}, facts = { get: () => null }, islands = { get: () => null, list: () => [], players: () => ({}) }) {
    const stored = createCityStore({ facts });
    const cur = () => observer2.snapshot().cityId;
    const resolve = (id) => id === void 0 || id === null ? cur() : Number(id);
    const stale = (id, snap) => id !== snap.cityId;
    const modelTowns = () => {
      try {
        const m = ikariam.model.relatedCityData;
        const towns = Object.keys(m).filter((k) => /^city_\d+$/.test(k)).map((k) => ({ id: Number(k.slice(5)), name: m[k].name, coords: m[k].coords, tradegood: m[k].tradegood, relationship: m[k].relationship }));
        return towns.length ? towns : null;
      } catch (e) {
        return null;
      }
    };
    const onScreen = () => observer2.cityId ? observer2.cityId() : observer2.snapshot().cityId;
    const withMeta = (id, domain, value) => {
      const snap = { cityId: onScreen() };
      const city = stored.read(id, observer2.cityData(id));
      if (!city[domain]) return null;
      const saved = !!city.saved[domain];
      return freeze({ ...JSON.parse(JSON.stringify(value(city, snap))), observedAt: city.observedAt[domain] ?? null, stale: saved || stale(id, snap), ...saved ? { saved } : {} });
    };
    const storedList = (field, key) => {
      const f = facts.get("player", field);
      return f ? freeze({ [key]: JSON.parse(JSON.stringify(f.value)), observedAt: f.at }) : null;
    };
    const storedGroup = (area) => {
      const out = {};
      let at = null;
      for (const [k, f] of Object.entries(facts.all?.("player") || {})) {
        const [a, name] = k.split(".");
        if (a === area) {
          out[name] = f.value;
          at = Math.max(at || 0, f.at);
        }
      }
      return at === null ? null : freeze({ ...out, observedAt: at, stale: true, saved: true });
    };
    let ids = null;
    const composed = /* @__PURE__ */ new Map();
    const forget = () => {
      ids = null;
      composed.clear();
    };
    tnt.core?.bus?.on("ikariam:data.changed", forget);
    const later = () => {
      if (ids === null && !composed.size) queueMicrotask(forget);
    };
    const records = () => tnt.data?.storage?.city || {};
    function ownIds() {
      if (!ids) {
        later();
        const seen = (facts.towns?.() || []).filter((id) => facts.get(id, "city.resources") || facts.get(id, "city.buildings"));
        const others = new Set((api.get.city.list() || []).filter((t) => t.own === false && t.relationship).map((t) => String(t.id)));
        ids = [.../* @__PURE__ */ new Set([...Object.keys(records()), ...seen])].filter((id) => !others.has(id));
      }
      return ids;
    }
    function seenOf(id) {
      let out = composed.get(id);
      if (out) return out;
      later();
      out = { isOwn: true };
      const at = facts.get(id, "city.resources")?.at;
      if (at) out.lastUpdate = at;
      const listed = (api.get.city.list() || []).find((t) => String(t.id) === id), core = api.get.city.core(Number(id)), b = api.get.city.buildings(Number(id));
      const name = listed?.name ?? core?.name, coords = listed?.coords?.trim(), good2 = parseInt(listed?.tradegood ?? facts.get(id, "city.production")?.value?.tradegoodType);
      if (name) out.name = name;
      if (coords) out.cityIslandCoords = coords;
      if (Number.isFinite(good2)) out.producedTradegood = good2;
      if (typeof core?.isCapital === "boolean") out.isCapital = core.isCapital;
      if (Number.isFinite(core?.islandId)) out.islandId = core.islandId;
      Object.assign(out, constructionOf(core));
      if (b) {
        out.buildings = buildingList(b.byType, TNT_BUILDING_DEFINITIONS.map((d) => d.key));
        out.hasConstruction = b.hasConstruction;
        const cleared = facts.get(id, "build.cleared")?.value || {};
        for (const x of Object.values(out.buildings).flat()) if (cleared[x.position] > b.observedAt) {
          x.upgradable = false;
          x.clearedAt = cleared[x.position];
        }
        const hall = out.buildings.townHall?.[0]?.level;
        if (Number.isFinite(hall)) out.cityLvl = hall;
      }
      composed.set(id, out);
      return out;
    }
    const ownTown = (id) => ({ buildings: {}, ...records()[id], ...seenOf(id) });
    const api = {
      is: { ready: () => observer2.isReady() },
      get: {
        view: { current: () => {
          const v = observer2.snapshot().view;
          return v === null ? null : freeze({ view: v });
        } },
        player: {
          // { done: { '2010': true }, areas: { <type>: { next, cost, endsAt } }, points, perHour, scientists, observedAt (the newest) } | null
          // Cultural goods treaties of the whole empire: { total, observedAt } | null
          culture: () => {
            const f = facts.get("player", "culture.total");
            return f ? freeze({ total: f.value, observedAt: f.at }) : null;
          },
          research: () => {
            const out = { done: {}, areas: {}, points: null, perHour: null, scientists: null, observedAt: null };
            for (const [k, f] of Object.entries(facts.all?.("player") || {})) {
              const [area, key, id] = k.split(".");
              if (area !== "research") continue;
              if (key === "done") out.done[id] = f.value;
              else if (key === "area") out.areas[id] = f.value;
              else out[key] = f.value;
              out.observedAt = Math.max(out.observedAt || 0, f.at);
            }
            return out.observedAt === null ? null : freeze(JSON.parse(JSON.stringify(out)));
          },
          // The research discount on unit upkeep in %, from the Finances screen: { army, fleet, observedAt } | null
          upkeepDiscount: () => {
            const a = facts.get("player", "upkeep.army"), f = facts.get("player", "upkeep.fleet");
            return a && f ? freeze({ army: a.value, fleet: f.value, observedAt: Math.min(a.at, f.at) }) : null;
          },
          // Upgrade levels the player has, as the Workshop showed them: { damage: { s303: 5 }, armor, cargo, observedAt (the newest) } | null
          workshop: () => {
            const out = { damage: {}, armor: {}, cargo: {}, observedAt: null };
            for (const [k, f] of Object.entries(facts.all?.("player") || {})) {
              const [area, kind, code] = k.split(".");
              if (area !== "workshop" || !out[kind]) continue;
              out[kind][code] = f.value;
              out.observedAt = Math.max(out.observedAt || 0, f.at);
            }
            return out.observedAt === null ? null : freeze(out);
          },
          // The Town News rows last seen: { production, bonuses, occupations: { items, observedAt } | null, serverOffsetMs } | null
          townNews: () => {
            const list = (k) => {
              const f = facts.get("player", `news.${k}`);
              return f ? { items: f.value, observedAt: f.at } : null;
            };
            const out = { production: list("production"), bonuses: list("bonuses"), occupations: list("occupations") };
            return Object.values(out).some(Boolean) ? freeze(JSON.parse(JSON.stringify({ ...out, serverOffsetMs: facts.get("player", "news.serverOffsetMs")?.value ?? null }))) : null;
          },
          // Who worships which deity, as the Gods' Shrine last showed it: { rows: [{ cityId, city, god, since }], observedAt } | null
          shrine: () => {
            const f = facts.get("player", "shrine.worship");
            return f ? freeze({ rows: JSON.parse(JSON.stringify(f.value)), observedAt: f.at }) : null;
          },
          // header figures of the player; after a page reload, before the game sent them again, the stored ones (stale: true)
          finances: () => {
            const p = observer2.snapshot().player;
            return p ? freeze({ ...p, observedAt: observer2.snapshot().observedAt.player }) : storedGroup("finances");
          }
        },
        city: {
          // the town the game's dropdown has selected, also a foreign one we are looking at (live model) | null
          selected: () => {
            try {
              const m = /^city_(\d+)$/.exec(String(typeof ikariam !== "undefined" ? ikariam.model?.relatedCityData?.selectedCity ?? "" : ""));
              return m ? Number(m[1]) : null;
            } catch (e) {
              return null;
            }
          },
          current: () => {
            const id = cur();
            return id === null ? null : freeze({ id, own: observer2.cityData(id) !== null });
          },
          // Our own towns as the data store knows them across page loads: who each one is (name, coordinates, luxury good,
          // island, construction) and its buildings; no figures. own() -> { id: town }, own(id) -> town | undefined. Copies
          // one level deep only (they are asked for on hover and in loops): read them, do not change what is inside.
          own: (id) => id === void 0 ? Object.fromEntries(ownIds().map((k) => [k, ownTown(k)])) : id !== null && ownIds().includes(String(id)) ? ownTown(String(id)) : void 0,
          ownIds: () => ownIds(),
          // The town dropdown of the game; before the first reply is read, the game's own list in the page answers
          list: () => {
            const c = observer2.snapshot().cities ?? modelTowns();
            return c ? freeze(c.map((x) => ({ id: x.id, name: x.name, coords: x.coords, tradegood: x.tradegood, own: x.relationship === "ownCity", relationship: x.relationship }))) : null;
          },
          // Own city ids in the order the game shows them (Options > Town Order). The model is re-sorted by the game
          // itself, while the header data of a reply comes in id order, so the live model is read here.
          order: () => {
            try {
              const m = typeof ikariam !== "undefined" ? ikariam.model?.relatedCityData : null;
              if (m && typeof m === "object") {
                const ids2 = Object.keys(m).filter((k) => /^city_\d+$/.test(k) && m[k] && m[k].relationship === "ownCity").map((k) => k.slice(5));
                if (ids2.length) return ids2;
              }
            } catch (e) {
            }
            const c = observer2.snapshot().cities;
            return c ? c.filter((x) => x.relationship === "ownCity").map((x) => String(x.id)) : null;
          },
          // Everything the Town Hall view said, as last seen (also after a reload): { housing, netGold, growth, corruption, research, bonus, …, observedAt, stale } | null
          townHall: (id) => {
            id = resolve(id);
            const f = facts.get(id, "townHall.figures");
            if (!f) return withMeta(id, "townHall", (c) => c.townHall);
            return freeze({ ...JSON.parse(JSON.stringify(f.value)), observedAt: f.at, stale: stale(id, { cityId: onScreen() }) || !observer2.cityData(id)?.townHall });
          },
          academy: (id) => {
            id = resolve(id);
            return withMeta(id, "academy", (c) => c.academy);
          },
          tavern: (id) => {
            id = resolve(id);
            return withMeta(id, "tavern", (c) => c.tavern);
          },
          // What the town serves: { perHour, bonus (satisfied citizens from it), observedAt, bonusObservedAt, source }
          wine: (id) => {
            id = resolve(id);
            const w = facts.get(id, "wine.perHour"), b = facts.get(id, "wine.bonus");
            return w || b ? freeze({ perHour: w ? w.value : null, bonus: b ? b.value : null, observedAt: w?.at || null, bonusObservedAt: b?.at || null, source: w ? w.source : null }) : null;
          },
          // { satisfaction, estimated, mood, moodEstimated, growth, observedAt, moodObservedAt, growthObservedAt, source }
          // Cultural goods treaties in this town's museum: { given, max, observedAt } | null
          culture: (id) => {
            const f = facts.get(resolve(id), "culture.treaties");
            return f ? freeze({ ...f.value, observedAt: f.at }) : null;
          },
          happiness: (id) => {
            id = resolve(id);
            let sat = facts.get(id, "happiness.satisfaction");
            const hall = facts.get(id, "townHall.figures");
            if (sat && !Number.isFinite(sat.meta?.treatyBonus) && hall && hall.at === sat.at) sat = { ...sat, meta: { ...sat.meta, treatyBonus: hall.value.bonus?.treaties } };
            const h = happinessOf({ satisfaction: sat, culture: facts.get(id, "culture.bonus"), mood: facts.get(id, "happiness.mood"), bonus: facts.get(id, "wine.bonus"), growth: facts.get(id, "growth.perHour") });
            return h ? freeze(h) : null;
          },
          // Scientists at work and the places in the Academy: { count, max, maxLevel (Academy level the places were seen at), observedAt, maxObservedAt, source }
          scientists: (id) => {
            id = resolve(id);
            const n2 = facts.get(id, "scientists.count"), m = facts.get(id, "scientists.max");
            return n2 || m ? freeze({ count: n2 ? n2.value : null, max: m ? m.value : null, maxLevel: m?.meta?.level ?? null, observedAt: n2?.at ?? null, maxObservedAt: m?.at ?? null, source: n2 ? n2.source : null }) : null;
          },
          // The other jobs set in the Town Hall: { wood, luxury, priests, observedAt }
          workers: (id) => {
            id = resolve(id);
            const all = ["wood", "luxury", "priests"].map((k) => facts.get(id, `workers.${k}`));
            return all.some(Boolean) ? freeze({ wood: all[0]?.value ?? null, luxury: all[1]?.value ?? null, priests: all[2]?.value ?? null, observedAt: Math.max(...all.map((f) => f?.at ?? 0)) }) : null;
          },
          // Units in training as the Barracks ('army') / Shipyard ('fleet') showed them: { army: { batches: [{ units, endAt, startAt }], observedAt } | null, fleet }
          training: (id) => {
            id = resolve(id);
            const [a, f] = ["army", "fleet"].map((k) => {
              const q = facts.get(id, `training.${k}`);
              return q ? { batches: q.value, observedAt: q.at } : null;
            });
            return a || f ? freeze(JSON.parse(JSON.stringify({ army: a, fleet: f }))) : null;
          },
          // What the Barracks / Shipyard showed under each unit (in the town): { army: { counts: { s302: 12 }, observedAt } | null, fleet }
          unitCounts: (id) => {
            id = resolve(id);
            const [a, f] = ["army", "fleet"].map((k) => {
              const q = facts.get(id, `units.${k}`);
              return q ? { counts: q.value, observedAt: q.at } : null;
            });
            return a || f ? freeze(JSON.parse(JSON.stringify({ army: a, fleet: f }))) : null;
          },
          // Figures of the Temple, Black Market, Trading Post (branchOffice) and Embassy views: { temple: { conversion, … , observedAt }, … } | null
          viewFigures: (id) => {
            id = resolve(id);
            const out = {};
            for (const [k, f] of Object.entries(facts.all?.(id) || {})) {
              const [area, key, name] = k.split(".");
              if (area !== "view") continue;
              const b = out[key] || (out[key] = { observedAt: 0 });
              b[name] = f.value;
              b.observedAt = Math.max(b.observedAt, f.at);
            }
            return Object.keys(out).length ? freeze(JSON.parse(JSON.stringify(out))) : null;
          },
          // Upgrades waiting in the premium building queue (not the running one): { count, items: [{ position, level }], observedAt, source }
          buildQueue: (id) => {
            const q = facts.get(resolve(id), "build.queue");
            return q ? freeze({ ...q.value, observedAt: q.at, source: q.source }) : null;
          },
          core: (id) => {
            id = resolve(id);
            return withMeta(id, "cityInfo", (c) => c.cityInfo);
          },
          resources: (id) => {
            id = resolve(id);
            return withMeta(id, "resources", (c, snap) => {
              const now = id === snap.cityId ? safeLive(live.resources) : null;
              return { ...c.resources, ...now || {}, max: c.capacity ?? null };
            });
          },
          production: (id) => {
            id = resolve(id);
            return withMeta(id, "production", (c) => ({
              wood: c.production.wood,
              tradegood: c.production.tradegood,
              tradegoodType: TRADEGOOD[c.production.tradegoodType] ?? null,
              wineSpending: c.production.wineSpendings,
              bonus: c.production.bonus ?? null
            }));
          },
          // One seen upgrade cost per building slot of an own city: { costs: { position: { type, level, wood.., time, reducers, seenAt } } }
          upgradeCosts: (id) => {
            id = resolve(id);
            const f = facts.get(id, "build.costs");
            if (!f) return withMeta(id, "upgradeCosts", (c) => ({ costs: c.upgradeCosts }));
            return freeze({ costs: JSON.parse(JSON.stringify(f.value)), observedAt: f.at, stale: stale(id, { cityId: onScreen() }) || !observer2.cityData(id)?.upgradeCosts });
          },
          buildings: (id, { types = null } = {}) => {
            id = resolve(id);
            return withMeta(id, "buildings", (c) => {
              var _a;
              const byType = {};
              for (const b of c.buildings) {
                if (types && !types.includes(b.type)) continue;
                (byType[_a = b.type] || (byType[_a] = [])).push({ position: b.slot, level: b.level, underConstruction: b.underConstruction, upgradable: b.canUpgrade, completedAt: b.completedAt });
              }
              return { byType, hasConstruction: c.buildings.some((b) => b.underConstruction === true) };
            });
          }
        },
        // Players seen on islands: { id, name, allyId, allyTag, towns: [{ cityId, name, islandId, x, y, level, state, observedAt }] }
        players: {
          get: (id) => {
            const p = islands.players()[Number(id)];
            return p ? freeze(p) : null;
          },
          list: () => freeze(Object.values(islands.players()))
        },
        island: {
          // Any island the game showed, as last seen (also after a reload): { id, name, x, y, cities: [...], observedAt } | null
          get: (id) => {
            const i = islands.get(Number(id));
            return i ? freeze(i) : null;
          },
          list: () => freeze(islands.list()),
          rawCities: () => {
            try {
              const cs = ikariam.backgroundView.screen.data.cities || [];
              const pick = (c) => {
                const o = {};
                Object.keys(c).filter((k) => /occup|blockad|besieg|owner|name|state|infos|^id$/i.test(k)).forEach((k) => {
                  o[k] = c[k];
                });
                return o;
              };
              return { flagged: cs.filter((c) => c && (c.infos || Object.keys(c).some((k) => /occup|blockad|besieg/i.test(k)))).map(pick), keys: Object.keys(cs.find((c) => c && c.id > 0) || {}) };
            } catch (e) {
              return { flagged: String(e), keys: [] };
            }
          },
          current: () => {
            const sn = observer2.snapshot();
            return sn.island ? freeze({ ...JSON.parse(JSON.stringify(sn.island)), observedAt: sn.observedAt.island }) : null;
          }
        },
        military: {
          // Transports on their way, as the Trade Fleet last showed them: { fleets: [...], observedAt } | null (arriveAt = time, may be past)
          fleets: () => storedList("movements.fleets", "fleets"),
          // Soldiers and war ships on their way, as the General's Troop movements last showed them: { events: [...], observedAt } | null
          troops: () => storedList("movements.troops", "events"),
          // Our units standing in foreign towns, as each "Occupied Town" window last showed them:
          // { <townId>: { name, ownerId, owner, rows: [{ kind, homeId, units, goldPerHour }], garrison, observedAt } }
          abroad: () => {
            const out = {};
            for (const [k, f] of Object.entries(facts.all?.("player") || {})) if (k.startsWith("abroad.")) out[k.slice(7)] = { ...f.value, observedAt: f.at };
            return freeze(JSON.parse(JSON.stringify(out)));
          },
          // The buildings of foreign towns seen from inside: { <townId>: { name, ownerId, buildings: [{ type, slot, level, underConstruction }], observedAt } }
          foreignTowns: () => {
            const out = {};
            for (const [k, f] of Object.entries(facts.all?.("player") || {})) if (k.startsWith("foreign.")) out[k.slice(8)] = { ...f.value, observedAt: f.at };
            return freeze(JSON.parse(JSON.stringify(out)));
          },
          city: (id) => {
            id = resolve(id);
            return withMeta(id, "military", (c) => c.military);
          },
          // The units and war ships an own town has, as TNT counts them (see troopStore.js): { army: { s302: 4 }, fleet, militaryUnits, navy,
          // militaryAt, ownedAt, sentAt, productionAt, observedAt } | null
          counts: (id) => {
            const f = facts.get(resolve(id), "troops.counted");
            return f ? freeze({ ...JSON.parse(JSON.stringify(f.value)), observedAt: f.at }) : null;
          },
          transporters: () => {
            const t = observer2.snapshot().transporters;
            if (!t) return storedGroup("transporters");
            return t ? freeze({ free: t.free, max: t.max, freeFreighters: t.freeFreighters, maxFreighters: t.maxFreighters, observedAt: observer2.snapshot().observedAt.transporters }) : null;
          }
        }
      }
    };
    return api;
  }
  tnt.ikariam = tnt.ikariam || {};
  var num14 = (v) => {
    const n2 = Number(v);
    return v === null || v === void 0 || v === "" || !Number.isFinite(n2) ? null : n2;
  };
  var liveResources = () => {
    const r = typeof ikariam !== "undefined" ? ikariam.model?.currentResources : null;
    if (!r) return null;
    const out = { wood: num14(r.resource), wine: num14(r[1]), marble: num14(r[2]), crystal: num14(r[3]), sulfur: num14(r[4]), population: num14(r.population), citizens: num14(r.citizens) };
    return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== null));
  };
  Object.assign(tnt.ikariam, createGetters(tnt.ikariam.observer || (tnt.ikariam.observer = createObserver({ bus: tnt.core.bus })), { resources: liveResources }, tnt.ikariam.facts, tnt.ikariam.islands));

  // src/ikariam/do.js
  var do_exports = {};

  // src/ikariam/mission.js
  var mission_exports = {};
  __export(mission_exports, {
    MISSIONS: () => MISSIONS,
    buildMissionBody: () => buildMissionBody,
    missionPicture: () => missionPicture,
    missionViewUrl: () => missionViewUrl,
    parseMissionView: () => parseMissionView,
    shipsNeeded: () => shipsNeeded
  });
  var missionPicture = (key) => `/cdn/all/both/actions/${{ plunder: "plunder", occupy: "occupy", defendCity: "defend", blockade: "blockade", defendPort: "defend_port" }[key]}.jpg`;
  var MISSIONS = {
    army: [
      { key: "plunder", label: "Pillage" },
      { key: "occupy", label: "Occupy town" },
      { key: "defendCity", label: "Defend town!" }
    ],
    fleet: [
      { key: "blockade", label: "Occupy port" },
      { key: "defendPort", label: "Defend port!" }
    ]
  };
  function missionViewUrl({ srcId, dstId, view, token }) {
    const q = new URLSearchParams({ view, isMission: "1", destinationCityId: String(dstId), backgroundView: "city", currentCityId: String(srcId), templateView: "cityDetails", actionRequest: String(token ?? ""), ajax: "1" });
    return `/?${q.toString()}`;
  }
  var attr2 = (tag, name) => {
    const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i").exec(tag);
    return m ? m[2] ?? m[3] : null;
  };
  var UNIT = /^cargo_(?:army|fleet)_(\d+)$/;
  function parseMissionView(reply, view) {
    let tuples = reply;
    if (typeof tuples === "string") {
      try {
        tuples = JSON.parse(tuples);
      } catch {
        return null;
      }
    }
    if (!Array.isArray(tuples)) return null;
    const hit = tuples.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && String(t[1][0]).toLowerCase() === String(view).toLowerCase());
    const html = hit && typeof hit[1][1] === "string" ? hit[1][1] : null;
    if (!html) return null;
    const form = (html.match(/<form\b[\s\S]*?<\/form>/g) || []).find((f) => /value\s*=\s*["']transportOperations["']/.test(f));
    if (!form) return null;
    const fields = [];
    for (const m of form.matchAll(/<input\b[^>]*>|<select\b[^>]*>[\s\S]*?<\/select>/g)) {
      const select = /^<select/i.test(m[0]), tag = select ? m[0].slice(0, m[0].indexOf(">") + 1) : m[0];
      const name = attr2(tag, "name"), type = (attr2(tag, "type") || "text").toLowerCase();
      if (!name || type === "submit" || type === "button") continue;
      if ((type === "radio" || type === "checkbox") && !/\schecked\b/i.test(tag)) continue;
      let value = attr2(tag, "value") ?? (type === "checkbox" ? "on" : "");
      if (select) {
        const options = m[0].match(/<option\b[^>]*>/g) || [];
        value = attr2(options.find((o) => /\sselected\b/i.test(o)) || options[0] || "", "value") ?? "";
      }
      fields.push({ name, value });
    }
    const units = {};
    for (const m of html.matchAll(/create_slider\(\{[^}]*?maxValue:\s*(\d+)[^}]*?textfield:\s*["']cargo_(?:army|fleet)_(\d+)["'][^}]*\}\)/g)) {
      const after = html.slice(m.index + m[0].length, m.index + m[0].length + 300).split("create_slider")[0];
      const weight = /\.weight\s*=\s*([\d.]+)/.exec(after);
      units[`s${m[2]}`] = { max: Number(m[1]), weight: weight ? Number(weight[1]) : 0 };
    }
    const c = /new\s+missionController\(\s*(\d+)\s*,\s*(\d+)[^)]*?,\s*(true|false)\s*\)/.exec(html);
    const get = (n2) => fields.find((f) => f.name === n2)?.value ?? null;
    return {
      fields,
      units,
      destinationCityId: Number(get("destinationCityId")),
      freeShips: c ? Number(c[1]) : 0,
      capacity: c ? Number(c[2]) : 0,
      foreignIsland: c ? c[3] === "true" : false,
      hasShips: fields.some((f) => f.name === "transporter")
    };
  }
  function shipsNeeded(units, info) {
    if (!info?.foreignIsland || !(info.capacity > 0)) return 0;
    const weight = Object.entries(units || {}).reduce((a, [code, n2]) => a + n2 * (info.units[code]?.weight || 0), 0);
    return Math.ceil(weight / info.capacity);
  }
  function buildMissionBody({ srcId, view, units, ships, info, token }) {
    const q = new URLSearchParams();
    for (const { name, value } of info.fields) {
      const unit = UNIT.exec(name);
      q.append(name, name === "actionRequest" ? token ?? "" : unit ? String(units[`s${unit[1]}`] || 0) : name === "transporter" ? String(ships || 0) : value);
    }
    for (const [k, v] of Object.entries({ backgroundView: "city", currentCityId: srcId, templateView: view, ajax: 1 })) q.append(k, String(v));
    return q.toString();
  }

  // src/ikariam/deploy.js
  var deploy_exports = {};
  __export(deploy_exports, {
    DEPLOY_KINDS: () => DEPLOY_KINDS,
    buildDeployBody: () => buildDeployBody,
    clampUnits: () => clampUnits,
    deployViewUrl: () => deployViewUrl,
    parseDeployView: () => parseDeployView
  });
  var DEPLOY_KINDS = { army: { type: "army", fn: "deployArmy", field: "cargo_army_" }, fleet: { type: "fleet", fn: "deployFleet", field: "cargo_fleet_" } };
  function deployViewUrl({ srcId, dstId, kind = "army", token }) {
    const q = new URLSearchParams({ view: "deployment", deploymentType: kind, destinationCityId: String(dstId), backgroundView: "city", currentCityId: String(srcId), templateView: "cityDetails", actionRequest: String(token ?? ""), ajax: "1" });
    return `/?${q.toString()}`;
  }
  function parseDeployView(reply, kind = "army") {
    let tuples = reply;
    if (typeof tuples === "string") {
      try {
        tuples = JSON.parse(tuples);
      } catch {
        return null;
      }
    }
    if (!Array.isArray(tuples)) return null;
    const view = tuples.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /^deployment(Fleet)?$/i.test(String(t[1][0])));
    const html = view && typeof view[1][1] === "string" ? view[1][1] : null;
    if (!html) return null;
    const island = /<input[^>]*\bname="islandId"[^>]*\bvalue="(\d+)"/.exec(html) || /<input[^>]*\bvalue="(\d+)"[^>]*\bname="islandId"/.exec(html);
    const prefix = DEPLOY_KINDS[kind].field;
    const units = {};
    for (const m of html.matchAll(/create_slider\(\{[^}]*?maxValue:\s*(\d+)[^}]*?textfield:\s*["']([a-z_]+)(\d+)["']/g)) {
      if (`${m[2]}` !== prefix) continue;
      units[(kind === "army" ? "s" : "s") + m[3]] = { max: Number(m[1]), upkeep: null };
    }
    for (const code of Object.keys(units)) {
      const name = `${prefix}${code.slice(1)}_upkeep`;
      const u = new RegExp(`<input[^>]*\\bname="${name}"[^>]*\\bvalue="([^"]*)"`).exec(html) || new RegExp(`<input[^>]*\\bvalue="([^"]*)"[^>]*\\bname="${name}"`).exec(html);
      if (u) units[code].upkeep = u[1];
    }
    return { islandId: island ? island[1] : null, units };
  }
  function buildDeployBody({ srcId, dstId, kind = "army", units, info, token }) {
    const k = DEPLOY_KINDS[kind];
    const q = new URLSearchParams();
    const put = (a, b) => q.append(a, String(b));
    put("action", "transportOperations");
    put("function", k.fn);
    put("actionRequest", token ?? "");
    put("islandId", info?.islandId ?? "");
    put("destinationCityId", dstId);
    for (const [code, n2] of Object.entries(units)) {
      const up = info?.units?.[code]?.upkeep;
      if (up !== null && up !== void 0) put(`${k.field}${code.slice(1)}_upkeep`, up);
      put(`${k.field}${code.slice(1)}`, n2);
    }
    put("deploymentType", k.type);
    put("backgroundView", "city");
    put("currentCityId", srcId);
    put("templateView", "deployment");
    put("ajax", 1);
    return q.toString();
  }
  function clampUnits(want, info) {
    const units = {}, short = {};
    let total = 0;
    for (const [code, n2] of Object.entries(want || {})) {
      const max = info?.units?.[code]?.max ?? 0, w = Math.floor(Number(n2) || 0);
      const v = Math.max(0, Math.min(w, max));
      if (v > 0) {
        units[code] = v;
        total += v;
      }
      if (w > max) short[code] = { want: w, max };
    }
    return { units, total, short };
  }

  // src/ikariam/training.js
  var training_exports = {};
  __export(training_exports, {
    TRAIN_VIEWS: () => TRAIN_VIEWS,
    buildTrainBody: () => buildTrainBody,
    parseOrderReply: () => parseOrderReply,
    parseTrainView: () => parseTrainView,
    trainFormOk: () => trainFormOk,
    trainSample: () => trainSample,
    trainViewUrl: () => trainViewUrl
  });
  var TRAIN_VIEWS = { army: "barracks", fleet: "shipyard" };
  function trainViewUrl({ cityId, position, kind, token }) {
    const view = TRAIN_VIEWS[kind];
    const q = new URLSearchParams({ view, cityId: String(cityId), position: String(position), backgroundView: "city", currentCityId: String(cityId), templateView: view, actionRequest: String(token ?? ""), ajax: "1" });
    return `/?${q.toString()}`;
  }
  var attr3 = (tag, name) => {
    const m = new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+?)(?=\\s|/?>))`).exec(tag);
    return m ? m[1] ?? m[2] ?? m[3] : void 0;
  };
  var amount = (t) => Number(String(t).replace(/[^\d]/g, "")) || 0;
  var templateOf2 = (tuples) => Object.assign({}, ...tuples.filter((t) => Array.isArray(t) && t[0] === "updateTemplateData" && t[1] && typeof t[1] === "object").map((t) => t[1]));
  var content = (v) => typeof v === "string" ? v : v && typeof v === "object" ? String(v.html ?? v.innerHTML ?? v.content ?? v.text ?? "") : "";
  function costsOf(list) {
    const m = /<ul[^>]*>([\s\S]*?)<\/ul>/.exec(list);
    const u = { cost: {}, citizens: 0, upkeep: 0, secs: null };
    let unknown = false;
    for (const li of (m ? m[1] : list).matchAll(/<li class="(\w+)[^"]*"[^>]*>([\s\S]*?)<\/li>/g)) {
      const value = li[2].replace(/<span class="accesshint">[\s\S]*?<\/span>/g, "").replace(/<[^>]*>/g, " ").trim();
      if (li[1] === "time") u.secs = parseDuration(value);
      else if (li[1] === "citizens") u.citizens = amount(value);
      else if (li[1] === "upkeep") u.upkeep = amount(value);
      else if (["wood", "wine", "marble", "crystal", "glass", "sulfur"].includes(li[1])) u.cost[li[1] === "glass" ? "crystal" : li[1]] = amount(value);
      else unknown = true;
    }
    return !unknown && Object.keys(u.cost).length ? u : null;
  }
  function parseTrainView(reply, kind) {
    let tuples = reply;
    if (typeof tuples === "string") {
      try {
        tuples = JSON.parse(tuples);
      } catch {
        return null;
      }
    }
    if (!Array.isArray(tuples)) return null;
    const view = tuples.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === TRAIN_VIEWS[kind]);
    const html = view && typeof view[1][1] === "string" ? view[1][1] : null;
    if (!html) return null;
    const tpl = templateOf2(tuples);
    const hidden = {}, fields = [], units = {};
    const inputs = [...html.matchAll(/<input\b[^>]*>/g)];
    for (const m of inputs) {
      const name = attr3(m[0], "name");
      if (attr3(m[0], "type") === "hidden" && name && name !== "actionRequest") hidden[name] = attr3(m[0], "value") ?? "";
    }
    const add = (id, list) => {
      if (!/^\d{3}$/.test(id || "") || fields.includes(id)) return;
      fields.push(id);
      const u = costsOf(list);
      if (u) units["s" + id] = u;
    };
    for (const [key, field] of Object.entries(tpl)) {
      const slot = /^js_(\w+?)BuyTextfield(\d+)$/.exec(key);
      if (!slot) continue;
      const [, p, n2] = slot, help = tpl[`js_${p}UnitHelp${n2}`];
      const input = inputs.find((m) => attr3(m[0], "id") === key);
      const id = String(field?.name || input && attr3(input[0], "name") || (/(?:unit|ship)Id=(\d{3})/.exec(help?.href ?? content(help)) || [])[1] || "");
      add(id, content(tpl[`js_${p}Costs${n2}`]));
    }
    const boxes = inputs.filter((m) => /^\d{3}$/.test(attr3(m[0], "name") || "") && attr3(m[0], "type") !== "hidden");
    boxes.forEach((m, i) => add(attr3(m[0], "name"), (/class="costs"[^>]*>\s*(<ul[\s\S]*?<\/ul>)/.exec(html.slice(m.index, boxes[i + 1]?.index ?? html.length)) || [])[1] || ""));
    return Object.keys(units).length ? { hidden, fields, units, owned: ownedFromTemplate(tpl, html) } : null;
  }
  function trainSample(reply) {
    let tuples = reply;
    if (typeof tuples === "string") {
      try {
        tuples = JSON.parse(tuples);
      } catch {
        return { unreadable: String(reply).slice(0, 500) };
      }
    }
    if (!Array.isArray(tuples)) return null;
    const tpl = templateOf2(tuples);
    const view = tuples.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]));
    return {
      methods: tuples.map((t) => t?.[0]),
      template: Object.fromEntries(Object.entries(tpl).filter(([k]) => /(Costs|BuyTextfield|UnitHelp|UnitClass|UnitUnitsAvailable|Slider)[12]$/.test(k)).map(([k, v]) => [k, JSON.stringify(v).slice(0, 700)])),
      inputs: (String(view?.[1]?.[1] || "").match(/<input\b[^>]*>/g) || []).slice(0, 12).map((x) => x.replace(/(name="actionRequest"[^>]*value=")[^"]*/, "$1***"))
    };
  }
  var trainFormOk = (info, cityId) => !!info && /^Build/.test(info.hidden.action || "") && String(info.hidden.cityId) === String(cityId);
  function buildTrainBody({ info, units, cityId, kind, token }) {
    const q = new URLSearchParams();
    for (const id of info.fields) q.append(id, String(units["s" + id] || 0));
    for (const [k, v] of Object.entries(info.hidden)) q.append(k, String(v));
    q.append("actionRequest", token ?? "");
    q.append("backgroundView", "city");
    q.append("currentCityId", String(cityId));
    q.append("templateView", TRAIN_VIEWS[kind]);
    q.append("ajax", "1");
    return q.toString();
  }
  function parseOrderReply(reply, kind) {
    let tuples = reply;
    if (typeof tuples === "string") {
      try {
        tuples = JSON.parse(tuples);
      } catch {
        return { ok: false, text: "unreadable reply" };
      }
    }
    if (!Array.isArray(tuples)) return { ok: false, text: "unreadable reply" };
    const fb = tuples.find((t) => Array.isArray(t) && t[0] === "provideFeedback");
    const list = fb && Array.isArray(fb[1]) ? fb[1] : [];
    const text3 = list.map((x) => x && x.text).filter(Boolean).join(" ");
    if (list.some((x) => /WRONG_REQUEST_ID/i.test(x?.locakey || ""))) return { ok: false, retry: true, text: text3 || "outdated request" };
    if (list.length) return { ok: list.every((x) => x && x.type === 10), text: text3 };
    const shown = tuples.some((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === TRAIN_VIEWS[kind]);
    return { ok: shown, text: shown ? "" : "the game did not confirm it; check the queue in that town" };
  }

  // src/shared/ownedUnits.js
  var ownedUnits_exports = {};
  __export(ownedUnits_exports, {
    storeOwned: () => storeOwned
  });
  function storeOwned(city, kind, counts, now = Date.now()) {
    if (!city || kind !== "army" && kind !== "fleet" || !counts || !Object.keys(counts).length) return false;
    const before = city[kind] || {};
    const changed = !city[kind] || Object.entries(counts).some(([c, n2]) => (before[c] || 0) !== n2);
    city[kind] = { ...before, ...counts };
    city[kind === "army" ? "militaryUnits" : "navy"] = Object.values(city[kind]).reduce((a, n2) => a + (Number(n2) || 0), 0);
    city.ownedAt = { ...city.ownedAt || {}, [kind]: now };
    city.productionAt = { ...city.productionAt || {}, [kind]: Math.max(city.productionAt?.[kind] || 0, now) };
    return changed;
  }

  // src/ikariam/do.js
  function switchToCity(cityId) {
    let switchSuccess = false;
    try {
      if (typeof ajaxHandlerCall === "function") {
        const view = typeof ikariam !== "undefined" && ikariam.backgroundView && ikariam.backgroundView.id || "city";
        ajaxHandlerCall(`?action=header&function=changeCurrentCity&oldView=${view}&cityId=${cityId}&islandX=0&islandY=0&backgroundView=${view}`);
        return true;
      }
    } catch (e) {
    }
    try {
      if (typeof ajaxHandlerCall === "function") {
        ajaxHandlerCall(`?view=city&cityId=${cityId}`);
        switchSuccess = true;
        return true;
      }
    } catch (e) {
    }
    try {
      const $citySelect = $("#js_GlobalMenu_citySelect");
      if ($citySelect.length > 0) {
        $citySelect.val(cityId).trigger("change");
        switchSuccess = true;
        return true;
      }
    } catch (e) {
    }
    try {
      const $cityOption = $(`#dropDown_js_citySelectContainer li[selectValue="${cityId}"]`);
      if ($cityOption.length > 0) {
        const $select = $("#js_GlobalMenu_citySelect, #citySelect");
        if ($select.length > 0) {
          $select.val(cityId);
          $select.trigger("change");
          $cityOption.trigger("click");
          switchSuccess = true;
          return true;
        }
      }
    } catch (e) {
    }
    if (!switchSuccess) {
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set("cityId", cityId);
      currentUrl.searchParams.set("currentCityId", cityId);
      window.location.href = currentUrl.toString();
      return true;
    }
    return false;
  }
  var issue = (name, payload) => tnt.core.bus.emit(`ikariam:command.${name}`, payload, "ikariam");
  function showBuilding(id, pos, view, tries = 0, patient = false) {
    const report = (name) => {
      issue(name, { command: "building.open", cityId: id, position: pos, view });
      return name === "issued";
    };
    try {
      const link = typeof document !== "undefined" ? document.querySelector(`#js_CityPosition${pos}Link`) : null;
      const named = link ? /[?&]cityId=(\d+)/.exec(String(link.href || link.getAttribute && link.getAttribute("href") || "")) : null;
      if (link && typeof link.click === "function" && !(named && Number(named[1]) !== id)) {
        link.click();
        return report("issued");
      }
      if (patient && tries < 50) {
        setTimeout(() => showBuilding(id, pos, view, tries + 1, true), 200);
        return true;
      }
      ajaxHandlerCall(`?view=${view}&cityId=${id}&position=${pos}&backgroundView=city`);
      return report("issued");
    } catch (e) {
      return report("failed");
    }
  }
  function loadMine(id, dialog) {
    try {
      const url = new URL(window.location.href);
      const from = url.searchParams.get("view") || "city";
      url.search = "";
      url.searchParams.set("view", "island");
      url.searchParams.set("dialog", dialog);
      url.searchParams.set("cityId", id);
      url.searchParams.set("currentCityId", id);
      url.searchParams.set("oldBackgroundView", from);
      for (const k of ["mainbox_x", "mainbox_y", "mainbox_z", "sidebar_x", "sidebar_y", "sidebar_z"]) {
        const v = typeof ikariam !== "undefined" ? ikariam[k] : void 0;
        if (Number.isFinite(v)) url.searchParams.set(k, v);
      }
      issue("issued", { command: "mine.open", cityId: id, dialog });
      window.location.href = url.toString();
      return true;
    } catch (e) {
      issue("failed", { command: "mine.open", cityId: id, dialog });
      return false;
    }
  }
  function loadIsland(islandId, cityId) {
    try {
      const url = new URL(window.location.href);
      const from = url.searchParams.get("view") || "city";
      url.search = "";
      url.searchParams.set("view", "island");
      url.searchParams.set("islandId", islandId);
      if (cityId) {
        url.searchParams.set("cityId", cityId);
        url.searchParams.set("currentCityId", cityId);
        url.searchParams.set("oldBackgroundView", from);
      }
      issue("issued", { command: "island.open", islandId, cityId: cityId || null });
      window.location.href = url.toString();
      return true;
    } catch (e) {
      issue("failed", { command: "island.open", islandId });
      return false;
    }
  }
  var PENDING = "tnt:pendingBuildingOpen";
  var pending = {
    save(v) {
      try {
        sessionStorage.setItem(PENDING, JSON.stringify({ ...v, at: Date.now() }));
      } catch (e) {
      }
    },
    clear() {
      try {
        sessionStorage.removeItem(PENDING);
      } catch (e) {
      }
    },
    take() {
      try {
        const v = JSON.parse(sessionStorage.getItem(PENDING) || "null");
        sessionStorage.removeItem(PENDING);
        return v;
      } catch (e) {
        return null;
      }
    }
  };
  tnt.core.bus.on("ikariam:ready", () => {
    const p = pending.take();
    if (!p || !(Date.now() - p.at < 3e4)) return;
    if ((tnt.ikariam.observer?.snapshot().cityId ?? null) !== p.cityId) return;
    if (p.mine) {
      setTimeout(() => loadMine(p.cityId, p.mine), 300);
      return;
    }
    if (p.island) {
      setTimeout(() => loadIsland(p.island, p.cityId), 300);
      return;
    }
    setTimeout(() => showBuilding(p.cityId, p.position, p.view, 0, true), 600);
  });
  function feedGame(text3) {
    try {
      const responder = ikariam.controller && ikariam.controller.ajaxResponder || ikariam.getClass(ajax.Responder);
      responder.parseResponse(text3);
      return true;
    } catch (e) {
      return false;
    }
  }
  var ownToken = null;
  var netChain = Promise.resolve();
  var unlessSwitching = (fn) => (...a) => tnt.citySwitcher?.busy?.() ? false : fn(...a);
  var serial = (fn) => (...a) => {
    const run = netChain.then(() => fn(...a));
    netChain = run.catch(() => {
    });
    return run;
  };
  var modelToken = () => (typeof ikariam !== "undefined" ? ikariam.model?.actionRequest : null) ?? null;
  function currentToken() {
    return ownToken && ownToken.seenModel === modelToken() ? ownToken.token : modelToken();
  }
  function keepToken(text3) {
    const t = replyToken(text3);
    if (!t) return;
    try {
      if (typeof ikariam !== "undefined" && ikariam.model) {
        ikariam.model.actionRequest = t;
        if (ikariam.model.actionRequest === t) {
          ownToken = null;
          return;
        }
      }
    } catch (e) {
    }
    ownToken = { token: t, seenModel: modelToken() };
  }
  async function prepareTransport(srcId, dstId) {
    const token = currentToken();
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
    let rtext;
    try {
      const res = await fetch(viewUrl({ srcId, dstId, token }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      rtext = await res.text();
    } catch (e) {
      throw new Error(e && e.name === "AbortError" ? "the game did not answer in 12 seconds" : e.message || "request failed");
    } finally {
      clearTimeout(timer);
    }
    keepToken(rtext);
    const info = parseTransportView(rtext);
    if (!info) throw new Error("transport view not readable");
    return info;
  }
  async function refreshFleet() {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId) return false;
    const q = new URLSearchParams({ view: "merchantNavy", backgroundView: "city", currentCityId: String(cityId), templateView: "merchantNavy", actionRequest: String(currentToken() ?? ""), ajax: "1" });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
    let text3;
    try {
      const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      text3 = await res.text();
    } catch (e) {
      return false;
    } finally {
      clearTimeout(timer);
    }
    keepToken(text3);
    let tuples;
    try {
      tuples = JSON.parse(text3);
    } catch (e) {
      return false;
    }
    const view = Array.isArray(tuples) && tuples.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "merchantNavy");
    return view && typeof view[1][1] === "string" ? tnt.ikariam.observer.observeFleet(view[1][1]) : false;
  }
  async function fetchBattle(kind, id) {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId) return false;
    const list = kind === "list";
    if (!list && !/^\d+(:\d+)?$/.test(String(id))) return false;
    const round = kind === "round";
    const view = list ? "militaryAdvisorCombatList" : round ? "militaryAdvisorDetailedReportView" : "militaryAdvisorReportView";
    const [cid, rnd] = round ? String(id).split(":") : [id];
    if (round && !/^\d+$/.test(String(rnd))) return false;
    const q = new URLSearchParams(list ? { view, activeTab: "combatReports" } : round ? { view, detailedCombatId: String(cid), combatRound: String(rnd), archivedReport: "0", activeTab: "combatReports" } : { view, combatId: String(id), activeTab: "combatReports" });
    q.set("backgroundView", "city");
    q.set("currentCityId", String(cityId));
    q.set("templateView", view);
    q.set("actionRequest", String(currentToken() ?? ""));
    q.set("ajax", "1");
    for (let attempt = 0; attempt < 2; attempt++) {
      q.set("actionRequest", String(currentToken() ?? ""));
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
      let text3;
      let status = 0;
      try {
        const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
        status = res.status;
        text3 = await res.text();
      } catch (e) {
        fetchBattle.last = { kind, error: e && e.message };
        return false;
      } finally {
        clearTimeout(timer);
      }
      keepToken(text3);
      let tuples;
      try {
        tuples = JSON.parse(text3);
      } catch (e) {
        fetchBattle.last = { kind, status, length: text3.length, head: text3.slice(0, 160), attempt };
        return false;
      }
      fetchBattle.last = { kind, status, length: text3.length, head: text3.slice(0, 160), attempt, views: Array.isArray(tuples) ? tuples.map((t) => Array.isArray(t) ? `${t[0]}${t[0] === "changeView" && Array.isArray(t[1]) ? ":" + t[1][0] : ""}` : "?") : [] };
      const bt = parseBattleReply(tuples);
      if (bt) {
        tnt.core.bus.emit("ikariam:battle.seen", bt, "ikariam");
        return true;
      }
      await new Promise((r) => setTimeout(r, 400));
    }
    return false;
  }
  async function searchHighscore(name, type) {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId || typeof name !== "string" || !/^[\w-]+$/.test(String(type))) return null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const q = new URLSearchParams({ view: "highscore", highscoreType: type, offset: "-1", searchUser: name, backgroundView: "city", currentCityId: String(cityId), templateView: "highscore", actionRequest: String(currentToken() ?? ""), ajax: "1" });
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
      let text3;
      let status = 0;
      try {
        const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
        status = res.status;
        text3 = await res.text();
      } catch (e) {
        searchHighscore.last = { error: e && e.message };
        return null;
      } finally {
        clearTimeout(timer);
      }
      keepToken(text3);
      searchHighscore.last = { status, length: text3.length, head: text3.slice(0, 160), attempt };
      try {
        searchHighscore.last.views = JSON.parse(text3).map((t) => Array.isArray(t) ? `${t[0]}${t[0] === "changeView" && Array.isArray(t[1]) ? ":" + t[1][0] : ""}` : "?");
      } catch (e) {
      }
      let tuples;
      try {
        tuples = JSON.parse(text3);
      } catch (e) {
        return null;
      }
      const view = Array.isArray(tuples) && tuples.find((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "highscore");
      if (view && typeof view[1][1] === "string") {
        const parsed = parseHighscoreHtml(view[1][1]);
        if (!parsed) searchHighscore.last.noRows = true;
        return parsed;
      }
      await new Promise((r) => setTimeout(r, 400));
    }
    return null;
  }
  async function refreshTroops() {
    const cityId = tnt.ikariam.observer.snapshot().cityId;
    if (!cityId) return false;
    const q = new URLSearchParams({ view: "militaryAdvisor", backgroundView: "city", currentCityId: String(cityId), templateView: "militaryAdvisor", actionRequest: String(currentToken() ?? ""), ajax: "1" });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
    let text3;
    try {
      const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      text3 = await res.text();
    } catch (e) {
      return false;
    } finally {
      clearTimeout(timer);
    }
    keepToken(text3);
    let arr;
    try {
      arr = JSON.parse(text3);
    } catch (e) {
      return false;
    }
    const tm = parseTroopMovements(arr);
    if (!tm) return false;
    tnt.core.bus.emit("ikariam:troops.seen", tm, "ikariam");
    return true;
  }
  var refreshTroopsQ = serial(unlessSwitching(refreshTroops));
  async function backToTown(foreignId) {
    const home = Number(tnt.ikariam.get?.city?.selected?.() ?? tnt.ikariam.observer?.snapshot().cityId);
    if (!home || home === Number(foreignId)) return;
    const q = new URLSearchParams({ action: "header", function: "changeCurrentCity", oldView: "city", cityId: String(home), islandX: "0", islandY: "0", backgroundView: "city", currentCityId: String(foreignId), templateView: "relatedCities", actionRequest: String(currentToken() ?? ""), ajax: "1" });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
    try {
      const res = await fetch(`/index.php?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      keepToken(await res.text());
    } catch (e) {
    } finally {
      clearTimeout(timer);
    }
  }
  async function readAbroad(townId) {
    return !!await fetchAbroad(townId);
  }
  async function fetchAbroad(townId) {
    if (!townId) return null;
    const q = new URLSearchParams({ view: "relatedCities", activeTab: "tabUnits", cityId: String(townId), currentCityId: String(townId), backgroundView: "city", templateView: "relatedCities", actionRequest: String(currentToken() ?? ""), ajax: "1" });
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
    let text3;
    try {
      const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      text3 = await res.text();
    } catch (e) {
      return null;
    } finally {
      clearTimeout(timer);
    }
    keepToken(text3);
    await backToTown(townId);
    let arr;
    try {
      arr = JSON.parse(text3);
    } catch (e) {
      return null;
    }
    const ab = parseAbroad(arr);
    tnt.debug?.report?.(`abroad: read by TNT (town ${townId})`, { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), length: text3.length, parsed: ab, html: String(arr.find((t) => Array.isArray(t) && t[0] === "changeView")?.[1]?.[1] ?? "").replace(/\s+/g, " ").slice(0, 5e3) });
    if (!ab || ab.cityId !== Number(townId)) return null;
    tnt.core.bus.emit("ikariam:abroad.seen", ab, "ikariam");
    return ab;
  }
  async function recallAbroad({ townId, rowId, kind, toId }) {
    const town = Number(townId), to = Number(toId);
    const find = (ab) => ab?.rows.find((r) => r.id === Number(rowId) && r.kind === kind);
    const note = (result) => {
      var _a;
      try {
        const log = (_a = tnt.data.storage).moveLog || (_a.moveLog = []);
        log.push({ at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 19), town, to, kind, row: Number(rowId), result });
        log.splice(0, log.length - 10);
        tnt.core.storage.save();
      } catch (e) {
      }
    };
    const fail = (text3, reason = text3) => {
      note(text3);
      issue("failed", { command: "troops.withdraw", srcId: town, dstId: to, reason });
      return { ok: false, text: text3 };
    };
    const call = async (url, init) => {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2e4);
      try {
        const res = await fetch(url, { credentials: "same-origin", signal: ctl.signal, ...init, headers: { "X-Requested-With": "XMLHttpRequest", ...init?.headers || {} } });
        const text3 = await res.text();
        keepToken(text3);
        return text3;
      } catch (e) {
        return null;
      } finally {
        clearTimeout(timer);
      }
    };
    const said = (text3) => {
      const r = parseSendReply(String(text3 || ""));
      return r.text ? ` The game says: ${r.text}` : "";
    };
    let row = find(await fetchAbroad(town));
    if (!row) return fail("those units are no longer in that town");
    if (!row.withdraw) return fail("no withdraw button found in the game's window");
    const common = () => ({ actionRequest: String(currentToken() ?? ""), currentCityId: String(town), backgroundView: "city", templateView: "relatedCities", ajax: "1" });
    if (row.homeId !== to) {
      if (!row.home || !row.home.towns.includes(to)) return fail("the game does not offer that town as their home town");
      const body = new URLSearchParams({ action: "transportOperations", function: "changeHomeCityOfMilitary", ...row.home.fields, [row.home.select]: String(to), ...common() }).toString();
      const reply2 = await call("/index.php", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" }, body });
      tnt.debug?.report?.("abroad: change home town", { town, to, sent: body.replace(/actionRequest=[^&]*/, "actionRequest=x"), reply: String(reply2).slice(0, 1500) });
      row = find(await fetchAbroad(town));
      if (row?.homeId !== to) return fail(`their home town was not changed, nothing was moved.${said(reply2)}`, "home not changed");
    }
    const query = new URLSearchParams(row.withdraw);
    for (const [k, v] of Object.entries(common())) query.set(k, v);
    const reply = await call(`/index.php?${query.toString()}`);
    tnt.debug?.report?.("abroad: withdraw", { town, to, sent: row.withdraw, reply: String(reply).slice(0, 1500) });
    const after = await fetchAbroad(town);
    if (after && find(after)) return fail(`the units are still there.${said(reply)}`, "still there");
    note(after ? "withdrawn" : "sent, the town could not be read back");
    issue("issued", { command: "troops.withdraw", srcId: town, dstId: to });
    afterOrder();
    return { ok: true, checked: !!after };
  }
  function afterOrder() {
    try {
      tnt.ikariam.lastOrderAt = Date.now();
    } catch (e) {
    }
    [800, 5e3].forEach((t) => setTimeout(() => {
      Promise.resolve(refreshTroopsQ()).catch(() => {
      });
    }, t));
    return true;
  }
  var refreshFleetQ = serial(unlessSwitching(refreshFleet));
  var fetchBattleQ = serial(fetchBattle);
  function afterSend(delayMs = 800) {
    try {
      tnt.ikariam.lastSendAt = Date.now();
    } catch (e) {
    }
    try {
      if (tnt.settings?.get("fleetAutoRefresh", true) === false) return false;
    } catch (e) {
    }
    [delayMs, 5e3, 15e3].forEach((t) => setTimeout(() => {
      Promise.resolve(refreshFleetQ()).catch(() => {
      });
    }, t));
    return true;
  }
  function closePortView() {
    try {
      const root = document.querySelector("#mainview, #js_mainview, #container") || document;
      const cands = [...root.querySelectorAll("a, span, div, button, img")].filter((el) => {
        const tag = `${el.id} ${typeof el.className === "string" ? el.className : ""} ${el.getAttribute("title") || ""} ${el.getAttribute("onclick") || ""}`;
        return /close/i.test(tag) && !/closePopup|accloading/i.test(tag) && el.offsetParent !== null;
      });
      tnt.core.debug?.log?.(`[TNT] shipping: close candidates: ${cands.slice(0, 5).map((e) => e.outerHTML.slice(0, 160)).join(" | ") || "none"}`, 2);
      if (cands[0]) {
        cands[0].click();
        return true;
      }
    } catch (e) {
    }
    return false;
  }
  async function sendTransport({ srcId, dstId, cargo, ships, freighters, fields }) {
    const s = Number(srcId), d = Number(dstId), n2 = Number(ships);
    const fr = freighters === void 0 ? void 0 : Number(freighters);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || !Number.isInteger(n2) || n2 < 0 || fr !== void 0 && (!Number.isInteger(fr) || fr < 0) || n2 + (fr || 0) <= 0) {
      issue("rejected", { command: "transport.send", reason: "invalid-input" });
      return { ok: false, text: "invalid order" };
    }
    let body = null, text3 = "", result = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      body = buildTransportBody({ srcId: s, dstId: d, cargo, ships: n2, freighters: fr, token: currentToken(), fields });
      try {
        try {
          const rc = new AbortController(), rt = setTimeout(() => rc.abort(), 12e3);
          try {
            const rr = await fetch(viewUrl({ srcId: s, dstId: d, token: currentToken() }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: rc.signal });
            keepToken(await rr.text());
          } finally {
            clearTimeout(rt);
          }
        } catch (e) {
        }
        body = buildTransportBody({ srcId: s, dstId: d, cargo, ships: n2, freighters: fr, token: currentToken(), fields });
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2e4);
        try {
          const res = await fetch("/index.php", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body, signal: ctl.signal });
          text3 = await res.text();
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        issue("failed", { command: "transport.send", srcId: s, dstId: d, ships: n2, reason: e && e.name === "AbortError" ? "timeout" : "request failed" });
        return { ok: false, text: e && e.name === "AbortError" ? "the game did not answer in 20 seconds" : "request failed" };
      }
      keepToken(text3);
      result = parseSendReply(text3);
      if (!result.ok && result.badToken && attempt === 0) continue;
      break;
    }
    try {
      if (result.ok) {
        const onScreen = (tnt.ikariam.observer?.snapshot().cityId ?? null) === s;
        if (onScreen) {
          if (feedGame(text3)) setTimeout(closePortView, 600);
          else {
            try {
              tnt.ikariam.observer.observe(text3);
            } catch (e) {
            }
          }
        }
        result.onScreen = onScreen;
        if (!onScreen) tnt.ikariam.townFacts?.spent(s, cargo, Date.now());
      }
      issue(result.ok ? "issued" : "failed", { command: "transport.send", srcId: s, dstId: d, ships: n2, ...result.ok ? {} : { reason: result.text, key: result.key || null, head: text3.slice(0, 200) } });
      if (result.ok) afterSend();
      return result;
    } catch (e) {
      issue("failed", { command: "transport.send", srcId: s, dstId: d, ships: n2 });
      return { ok: false, text: "request failed" };
    }
  }
  function selectedTownOf(reply) {
    const m = /"selectedCity"\s*:\s*"city_(\d+)"/.exec(String(reply));
    return m ? Number(m[1]) : null;
  }
  async function deployTroops({ srcId, dstId, kind = "army", units, abroad = false }) {
    const s = Number(srcId), d = Number(dstId);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || kind !== "army" && kind !== "fleet" || !units || typeof units !== "object") {
      issue("rejected", { command: "troops.deploy", reason: "invalid-input" });
      return { ok: false, text: "invalid order" };
    }
    let rtext = "", info = null;
    for (let attempt = 0; attempt < 3 && !(info && info.islandId); attempt++) {
      try {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
        try {
          const r = await fetch(deployViewUrl({ srcId: s, dstId: d, kind, token: currentToken() }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
          rtext = await r.text();
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        return { ok: false, text: "the game did not answer" };
      }
      keepToken(rtext);
      info = parseDeployView(rtext, kind);
      if (!info || !info.islandId) await new Promise((r) => setTimeout(r, 700));
    }
    if (!info || !info.islandId) {
      const fb = /"provideFeedback",\s*\[\s*\{[^}]*?"text"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(String(rtext)), why = fb ? fb[1].replace(/\\u([0-9a-f]{4})/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).slice(0, 160) : null;
      tnt.debug?.report?.("troops: deployment view not readable", { srcId: s, dstId: d, feedback: why, views: [...String(rtext).matchAll(/\["(changeView|changeHTML)",\s*\["([A-Za-z]+)"/g)].map((m) => m[2]), tail: String(rtext).slice(-500), head: String(rtext).slice(0, 300) });
      issue("failed", { command: "troops.deploy", srcId: s, dstId: d, reason: "deployment view not readable" });
      return { ok: false, text: why ? `the game says: ${why}` : "deployment view not readable (no form in the reply; maybe no units at home there, open its Troops in town to refresh the table)" };
    }
    if (abroad && selectedTownOf(rtext) !== s) {
      issue("failed", { command: "troops.deploy", srcId: s, dstId: d, reason: "town not selected" });
      tnt.debug?.report?.("troops: form not for the foreign town", { srcId: s, selected: selectedTownOf(rtext) });
      return { ok: false, text: "the game did not switch to that town, so nothing was sent" };
    }
    if (!Object.keys(info.units).length) tnt.debug?.report?.("troops: deployment form without sliders", { kind, srcId: s, dstId: d, sample: (String(rtext).match(/cargo_[a-z]+_?\d*[\s\S]{0,300}/) || [String(rtext).slice(0, 1500)])[0].slice(0, 1500) });
    const { units: send, total, short } = clampUnits(units, info);
    if (total <= 0) return { ok: false, text: "nothing to send (no units at home or not allowed)", info };
    let body = buildDeployBody({ srcId: s, dstId: d, kind, units: send, info, token: currentToken() });
    let text3 = "", result = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      body = buildDeployBody({ srcId: s, dstId: d, kind, units: send, info, token: currentToken() });
      try {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2e4);
        try {
          const res = await fetch("/index.php", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body, signal: ctl.signal });
          text3 = await res.text();
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        issue("failed", { command: "troops.deploy", srcId: s, dstId: d, total, reason: "request failed" });
        return { ok: false, text: "request failed" };
      }
      keepToken(text3);
      result = parseSendReply(text3);
      if (!result.ok && result.badToken && attempt === 0) continue;
      break;
    }
    issue(result.ok ? "issued" : "failed", { command: "troops.deploy", srcId: s, dstId: d, total, ...result.ok ? {} : { reason: result.text, key: result.key || null, head: text3.slice(0, 200) } });
    if (result.ok) {
      result.units = send;
      result.total = total;
      result.short = short;
      result.atHome = Object.fromEntries(Object.entries(info.units).map(([c, u]) => [c, u.max]));
      if (Object.keys(short).length) tnt.debug?.report?.("troops: game allowed fewer than the table said", { srcId: s, dstId: d, short });
      afterOrder();
    }
    return result;
  }
  async function readMission({ srcId, dstId, view }) {
    const s = Number(srcId), d = Number(dstId);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || !Object.values(MISSIONS).flat().some((m) => m.key === view)) return { ok: false, text: "invalid order" };
    let text3 = "", info = null;
    for (let attempt = 0; attempt < 2 && !info; attempt++) {
      try {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
        try {
          const r = await fetch(missionViewUrl({ srcId: s, dstId: d, view, token: currentToken() }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
          text3 = await r.text();
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        return { ok: false, text: "the game did not answer" };
      }
      keepToken(text3);
      info = parseMissionView(text3, view);
      if (!info) await new Promise((r) => setTimeout(r, 700));
    }
    if (!info || info.destinationCityId !== d || !Object.keys(info.units).length) {
      const why = parseSendReply(text3);
      tnt.debug?.report?.(`missions: ${view} not readable`, { srcId: s, dstId: d, feedback: why.text, views: [...String(text3).matchAll(/\["(changeView|changeHTML)",\s*\["([A-Za-z]+)"/g)].map((m) => m[2]), tail: String(text3).slice(-500) });
      return { ok: false, unavailable: true, text: why.key ? `the game says: ${why.text}` : "the game gave no form for this mission" };
    }
    if (selectedTownOf(text3) !== s) {
      tnt.debug?.report?.("missions: form not for the town", { srcId: s, selected: selectedTownOf(text3) });
      return { ok: false, text: "the game did not switch to that town, so nothing was sent" };
    }
    return { ok: true, info };
  }
  async function sendMission({ srcId, dstId, view, units, ships = 0 }) {
    let result = { ok: false, text: "not sent" }, sent = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const read = await readMission({ srcId, dstId, view });
      if (!read.ok) return read;
      const info = read.info, { units: send, total, short } = clampUnits(units, info);
      if (total <= 0) return { ok: false, text: "no units of these are at home in that town" };
      if (Object.keys(short).length) return { ok: false, text: "the town has fewer units than asked for, so nothing was sent; drop again to see the numbers", short };
      const needed = shipsNeeded(send, info);
      if (needed > info.freeShips) return { ok: false, text: `the units need ${needed} trade ships, ${info.freeShips} are free` };
      const extra = info.hasShips ? Math.max(0, Math.min(Math.floor(Number(ships) || 0), info.freeShips - needed)) : 0;
      const body = buildMissionBody({ srcId: Number(srcId), view, units: send, ships: extra, info, token: currentToken() });
      let text3 = "";
      try {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2e4);
        try {
          const res = await fetch("/index.php", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body, signal: ctl.signal });
          text3 = await res.text();
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        issue("failed", { command: "mission.send", srcId, dstId, reason: "request failed" });
        return { ok: false, text: "request failed (look in the Military window whether it went)" };
      }
      keepToken(text3);
      result = parseSendReply(text3);
      sent = { units: send, total, ships: extra + needed };
      tnt.debug?.report?.("missions: last order sent", { view, body: body.replace(/(actionRequest=)[^&]*/, "$1***"), ok: result.ok, feedback: result.text });
      if (!result.ok && result.badToken && /WRONG_REQUEST_ID/i.test(result.key || "") && attempt === 0) continue;
      break;
    }
    issue(result.ok ? "issued" : "failed", { command: "mission.send", srcId, dstId, view, ...result.ok ? {} : { reason: result.text, key: result.key || null } });
    if (result.ok) {
      Object.assign(result, sent);
      afterOrder();
    }
    return result;
  }
  async function readTraining({ cityId, position, kind }) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
    let text3 = "";
    try {
      const r = await fetch(trainViewUrl({ cityId, position, kind, token: currentToken() }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      text3 = await r.text();
    } catch (e) {
      return null;
    } finally {
      clearTimeout(timer);
    }
    keepToken(text3);
    const info = parseTrainView(text3, kind);
    const ok = trainFormOk(info, cityId);
    if (ok && tnt.ikariam.get.city.own(cityId) && tnt.ikariam.troopStore?.edit([String(cityId)], (towns) => storeOwned(towns[cityId], kind, info.owned))) {
      try {
        tnt.core.storage.save();
        tnt.dataCollector.show();
      } catch (e) {
      }
    }
    tnt.debug?.report?.(ok ? "training: last view read" : "training: view not readable", { cityId, kind, hidden: info?.hidden ?? null, units: info?.units ?? null, sample: trainSample(text3) });
    return ok ? info : null;
  }
  async function orderTraining({ cityId, position, kind = "army", units }) {
    const id = Number(cityId);
    if (!Number.isInteger(id) || id <= 0 || kind !== "army" && kind !== "fleet" || !units || !Object.values(units).some((n2) => n2 > 0)) return { ok: false, text: "invalid order" };
    let result = { ok: false, text: "not sent" }, text3 = "", offered = {};
    for (let attempt = 0; attempt < 2; attempt++) {
      const info = await readTraining({ cityId: id, position, kind });
      if (!info) return { ok: false, text: "the Barracks / Shipyard could not be read" };
      if (Object.entries(units).some(([code, n2]) => n2 > 0 && !info.units[code])) return { ok: false, text: "a unit is not offered there" };
      offered = info.units;
      const body = buildTrainBody({ info, units, cityId: id, kind, token: currentToken() });
      text3 = "";
      try {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2e4);
        try {
          const res = await fetch("/index.php", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body, signal: ctl.signal });
          text3 = await res.text();
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        return { ok: false, text: "no answer; open that town's queue to see whether it was taken" };
      }
      keepToken(text3);
      result = parseOrderReply(text3, kind);
      if (!result.retry) break;
    }
    if (result.ok) {
      const cost = {};
      for (const [code, n2] of Object.entries(units)) {
        const u = offered[code];
        for (const [k, v] of Object.entries({ ...u?.cost, citizens: u?.citizens })) if (n2 > 0 && v > 0) cost[k] = (cost[k] || 0) + v * n2;
      }
      tnt.ikariam.townFacts?.spent(id, cost, Date.now());
    }
    issue(result.ok ? "issued" : "failed", { command: "training.order", cityId: id, kind, units, ...result.ok ? {} : { reason: result.text } });
    tnt.debug?.report?.("training: order sent", { cityId: id, kind, units, ok: result.ok, text: result.text, ...result.ok ? {} : { reply: trainSample(text3) } });
    return result;
  }
  async function fetchView(view, cityId, position) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12e3);
    let text3 = "";
    try {
      const r = await fetch(wineViewUrl({ view, cityId, position, token: currentToken() }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      text3 = await r.text();
    } catch (e) {
      return "";
    } finally {
      clearTimeout(timer);
    }
    keepToken(text3);
    return text3;
  }
  var wineLevels = {};
  async function readTownHall(cityId, position) {
    const v = viewOf(await fetchView("townHall", cityId, position), "townHall");
    const th = v ? parseTownHall(v.template, v.html) : null;
    tnt.ikariam.townFacts?.townHall(cityId, th && { ...th, mood: th.mood || moodForSatisfaction(th.satisfaction) }, Date.now(), true);
    tnt.ikariam.townFacts?.population(cityId, th, Date.now());
    return th;
  }
  async function readWine({ cityId, townHallPosition = 0, tavernPosition }) {
    const townHall = await readTownHall(cityId, townHallPosition);
    const form = parseWineForm(await fetchView("tavern", cityId, tavernPosition));
    if (form) wineLevels[cityId] = form;
    tnt.debug?.report?.("wine: town read", { cityId, townHall: townHall && { satisfaction: townHall.satisfaction, wineBonus: townHall.bonus?.wine, housing: townHall.housing, occupied: townHall.occupied }, levels: form?.max ?? null });
    return { townHall, form };
  }
  async function setWine({ cityId, townHallPosition = 0, tavernPosition, level }) {
    const id = Number(cityId), slot = Number(tavernPosition);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(slot) || slot < 0 || !Number.isInteger(level) || level < 0) return { ok: false, text: "invalid order" };
    let result = { ok: false, text: "not sent" };
    for (let attempt = 0; attempt < 2; attempt++) {
      let text3 = "";
      try {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2e4);
        try {
          const res = await fetch("/index.php", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body: buildWineBody({ cityId: id, position: slot, level, token: currentToken() }), signal: ctl.signal });
          text3 = await res.text();
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        return { ok: false, text: "no answer; open that town's Tavern to see whether it was taken" };
      }
      keepToken(text3);
      result = parseWineReply(text3);
      if (!result.retry) break;
    }
    issue(result.ok ? "issued" : "failed", { command: "wine.set", cityId: id, level, ...result.ok ? {} : { reason: result.text } });
    const levels = wineLevels[id];
    if (result.ok) tnt.ikariam.townFacts?.wine(id, { perHour: levels?.perHour[level], bonus: levels?.satPerWine[level] }, { source: "order", at: Date.now(), batch: true });
    if (result.ok) result.townHall = await readTownHall(id, townHallPosition);
    tnt.debug?.report?.("wine: order sent", { cityId: id, level, ok: result.ok, text: result.text });
    return result;
  }
  tnt.ikariam = tnt.ikariam || {};
  function openGameWindow(id, html) {
    try {
      const responder = ikariam.controller && ikariam.controller.ajaxResponder || ikariam.getClass(ajax.Responder);
      responder.changeHTML([id, html], true);
      if (ikariam.controller && ikariam.controller.adjustSizes) setTimeout(ikariam.controller.adjustSizes, 500);
      return true;
    } catch (e) {
      return false;
    }
  }
  function skinGameControls() {
    try {
      ikariam.controller.replaceCheckboxes();
      ikariam.controller.replaceDropdownMenus();
    } catch (e) {
    }
  }
  function setHeaderFreeShips({ ships = null, freighters = null } = {}) {
    const put = (suffix, v) => {
      if (!Number.isFinite(v)) return false;
      const el = document.querySelector(`[id^="js_GlobalMenu_"][id$="${suffix}"]`);
      if (!el) return false;
      el.textContent = String(Math.max(0, Math.floor(v)));
      return true;
    };
    return { ships: put("freeTransporters", ships), freighters: put("freeFreighters", freighters) };
  }
  tnt.ikariam.do = {
    header: { setFreeShips: setHeaderFreeShips },
    transport: { prepare: serial(prepareTransport), send: serial(sendTransport) },
    fleet: { refresh: refreshFleetQ, afterSend },
    military: { readAbroad: serial(unlessSwitching(readAbroad)), recallAbroad: serial(recallAbroad) },
    troops: { refresh: refreshTroopsQ, afterOrder, deploy: serial(deployTroops) },
    // a mission read or order names the sending town: the server is told the town on screen again afterwards (never between read and order)
    mission: {
      read: serial(async (a) => {
        const r = await readMission(a);
        await backToTown(a.srcId);
        return r;
      }),
      send: serial(async (a) => {
        const r = await sendMission(a);
        await backToTown(a.srcId);
        return r;
      })
    },
    training: { read: serial(readTraining), order: serial(orderTraining) },
    wine: { read: serial(readWine), set: serial(setWine) },
    battles: { list: () => fetchBattleQ("list"), report: (id) => fetchBattleQ("report", id), round: (id, n2) => fetchBattleQ("round", `${id}:${n2}`), last: () => fetchBattle.last || null },
    highscore: { search: serial(searchHighscore), last: () => searchHighscore.last || null },
    window: {
      // Show a game window with the given mainview HTML. Command names go on the bus like the other commands.
      // Ask the game to resize its windows to their content (call after folding sections or switching tabs).
      refit() {
        try {
          ikariam.controller.adjustSizes();
          return true;
        } catch (e) {
          return false;
        }
      },
      show(id, html) {
        const ok = typeof id === "string" && id !== "" && typeof html === "string" && openGameWindow(id, html);
        if (ok) skinGameControls();
        issue(ok ? "issued" : "failed", { command: "window.show", id });
        return ok;
      }
    },
    building: {
      // Open a building's own dialog (the game call behind a click on the building in the city view). In another city the game
      // is switched there first and the dialog opens once that city is current. Returns true when it was started.
      open(cityId, position, view) {
        const id = Number(cityId), pos = Number(position);
        if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(pos) || pos < 0 || typeof view !== "string" || !/^[A-Za-z]+$/.test(view)) {
          issue("rejected", { command: "building.open", reason: "invalid-input" });
          return false;
        }
        const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
        if (current === null || current === id) return showBuilding(id, pos, view);
        pending.save({ cityId: id, position: pos, view });
        if (!tnt.ikariam.do.city.switchTo(id)) {
          pending.clear();
          return false;
        }
        let off = null, timer = null;
        const done = () => {
          if (off) off();
          if (timer) clearTimeout(timer);
          off = timer = null;
        };
        off = tnt.core.bus.on("ikariam:city.changed", (e) => {
          if (e.payload?.cityId !== id) return;
          done();
          pending.clear();
          setTimeout(() => showBuilding(id, pos, view, 0, true), 600);
        });
        timer = setTimeout(() => {
          done();
        }, 1e4);
        return true;
      }
    },
    mine: {
      // Open a mine screen: kind 'wood' (Saw Mill, dialog `resource`) or 'luxury' (dialog `tradegood`). In another city the game is
      // switched there first (request kept across the reload like the building dialog), then the island view page is loaded.
      open(cityId, kind) {
        const id = Number(cityId);
        const dialog = kind === "wood" ? "resource" : kind === "luxury" ? "tradegood" : null;
        if (!Number.isInteger(id) || id <= 0 || !dialog) {
          issue("rejected", { command: "mine.open", reason: "invalid-input" });
          return false;
        }
        const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
        if (current === id) return loadMine(id, dialog);
        pending.save({ cityId: id, mine: dialog });
        if (!tnt.ikariam.do.city.switchTo(id)) {
          pending.clear();
          return false;
        }
        let off = null, timer = null;
        const done = () => {
          if (off) off();
          if (timer) clearTimeout(timer);
          off = timer = null;
        };
        off = tnt.core.bus.on("ikariam:city.changed", (e) => {
          if (e.payload?.cityId !== id) return;
          done();
          pending.clear();
          setTimeout(() => loadMine(id, dialog), 300);
        });
        timer = setTimeout(done, 1e4);
        return true;
      }
    },
    island: {
      // Load an island view by island id (the game's own link form, works from any page; the page reloads). Returns true when started.
      // When the player has a town on that island and the current town is on another island, the game is switched to that town first
      // (like for a mine), so dialogs opened on the island afterwards belong to a town there.
      open(islandId) {
        const id = Number(islandId);
        if (!Number.isInteger(id) || id <= 0) {
          issue("rejected", { command: "island.open", reason: "invalid-id" });
          return false;
        }
        const cities = tnt.ikariam.get.city.own();
        const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
        const here = Object.keys(cities).find((k) => Number(cities[k]?.islandId) === id);
        const curOn = current !== null && Number(cities[current]?.islandId) === id;
        if (!here || curOn || current === null) return loadIsland(id, curOn ? current : null);
        const cid = Number(here);
        pending.save({ cityId: cid, island: id });
        if (!tnt.ikariam.do.city.switchTo(cid)) {
          pending.clear();
          return loadIsland(id, null);
        }
        let off = null, timer = null;
        const done = () => {
          if (off) off();
          if (timer) clearTimeout(timer);
          off = timer = null;
        };
        off = tnt.core.bus.on("ikariam:city.changed", (e) => {
          if (e.payload?.cityId !== cid) return;
          done();
          pending.clear();
          setTimeout(() => loadIsland(id, cid), 300);
        });
        timer = setTimeout(done, 1e4);
        return true;
      }
    },
    page: {
      // Load one of a small set of game pages by URL (the page reloads): the alliance page or the highscore. Returns true when started.
      open(view, params = {}) {
        const allowed = { allyPage: ["allyId"], highscore: [] };
        if (!Object.prototype.hasOwnProperty.call(allowed, view)) {
          issue("rejected", { command: "page.open", reason: "unknown-view" });
          return false;
        }
        try {
          const url = new URL(window.location.href);
          const from = url.searchParams.get("view") || document.body && document.body.id || "city";
          url.search = "";
          url.searchParams.set("view", view);
          url.searchParams.set("oldBackgroundView", from);
          for (const k of ["mainbox_x", "mainbox_y", "mainbox_z", "sidebar_x", "sidebar_y", "sidebar_z"]) {
            const v = typeof ikariam !== "undefined" ? ikariam[k] : void 0;
            if (Number.isFinite(v)) url.searchParams.set(k, v);
          }
          for (const k of allowed[view]) {
            const v = Number(params[k]);
            if (!Number.isInteger(v) || v <= 0) {
              issue("rejected", { command: "page.open", reason: "invalid-" + k });
              return false;
            }
            url.searchParams.set(k, v);
          }
          issue("issued", { command: "page.open", view });
          window.location.href = url.toString();
          return true;
        } catch (e) {
          issue("failed", { command: "page.open", view });
          return false;
        }
      }
    },
    city: {
      // Switch the game to one of the player's cities. Returns true when a switch was started.
      switchTo(cityId) {
        const id = Number(cityId);
        if (!Number.isInteger(id) || id <= 0) {
          issue("rejected", { command: "city.switchTo", reason: "invalid-id" });
          return false;
        }
        try {
          const ok = switchToCity(id) === true;
          issue(ok ? "issued" : "failed", { command: "city.switchTo", cityId: id });
          return ok;
        } catch (e) {
          issue("failed", { command: "city.switchTo", cityId: id });
          return false;
        }
      }
    }
  };

  // src/core/debug/perf.js
  var perf_exports = {};
  if (true) (function() {
    const now = () => performance.now();
    const t00 = now();
    const stats = /* @__PURE__ */ new Map();
    const sites = /* @__PURE__ */ new Map();
    const spans = [];
    const longTasks = [];
    const stalls = { n: 0, total: 0, max: 0, list: [] };
    const ltAgg = { n: 0, total: 0, max: 0, tntShare: 0 };
    const stack = [];
    let muted = 0;
    const SPAN_MIN = 5, SLOW_SITE = 3, MAX_SPANS = 400;
    const rec = (name, d, self, t0, chars, depth) => {
      let s = stats.get(name);
      if (!s) {
        s = { n: 0, total: 0, self: 0, max: 0, chars: 0, cur: 0, prev: 0, win: t0 };
        stats.set(name, s);
      }
      s.n++;
      s.total += d;
      s.self += self;
      s.chars += chars;
      if (d > s.max) s.max = d;
      if (t0 - s.win > 6e4) {
        s.prev = s.cur;
        s.cur = 0;
        s.win = t0;
      }
      s.cur++;
      if (d >= SPAN_MIN) {
        spans.push({ name, t0, d, depth });
        if (spans.length > MAX_SPANS) spans.shift();
      }
    };
    const recSite = (name, d, chars) => {
      let s = sites.get(name);
      if (!s) {
        s = { n: 0, total: 0, max: 0, chars: 0 };
        sites.set(name, s);
        if (sites.size > 300) sites.delete(sites.keys().next().value);
      }
      s.n++;
      s.total += d;
      s.chars += chars;
      if (d > s.max) s.max = d;
    };
    const clean3 = (fr) => (fr || "").trim().replace(/^at /, "").replace(/\s+/g, " ").slice(-120);
    const siteOf = (skip) => clean3((new Error().stack || "").split("\n")[skip + 1]);
    const JQ_FRAME = /^(\w{1,3}\.(each|fn\.|event\.)|\w{1,3} \()/i;
    const siteOfJq = () => {
      const fr = (new Error().stack || "").split("\n").slice(3);
      let i = 1;
      while (i < fr.length - 1 && JQ_FRAME.test(clean3(fr[i]))) i++;
      return clean3(fr[i]);
    };
    function measure(name, fn, self, args) {
      if (muted) return fn.apply(self, args);
      const f = { c: 0, j: 0 };
      const depth = stack.length;
      stack.push(f);
      const t0 = now();
      try {
        return fn.apply(self, args);
      } finally {
        const d = now() - t0;
        stack.pop();
        const p = stack[stack.length - 1];
        if (p) {
          p.c += d;
          p.j += f.j;
        }
        rec(name, d, d - f.c, t0, f.j, depth);
      }
    }
    const wrapNamed = (name, fn) => {
      const w = function() {
        return measure(name, fn, this, arguments);
      };
      Object.assign(w, fn);
      Object.defineProperty(w, "__tntp", { value: fn });
      return w;
    };
    const jsonParse = JSON.parse, jsonStringify = JSON.stringify;
    JSON.parse = function(text3) {
      if (muted) return jsonParse.apply(JSON, arguments);
      const t0 = now();
      try {
        return jsonParse.apply(JSON, arguments);
      } finally {
        const d = now() - t0, n2 = typeof text3 === "string" ? text3.length : 0;
        const p = stack[stack.length - 1];
        if (p) p.j += n2;
        rec("JSON.parse", d, d, t0, n2, stack.length);
        if (d >= SLOW_SITE) recSite(`JSON.parse @ ${siteOf(2)}`, d, n2);
      }
    };
    JSON.stringify = function() {
      if (muted) return jsonStringify.apply(JSON, arguments);
      const t0 = now();
      let out;
      try {
        out = jsonStringify.apply(JSON, arguments);
        return out;
      } finally {
        const d = now() - t0, n2 = typeof out === "string" ? out.length : 0;
        const p = stack[stack.length - 1];
        if (p) p.j += n2;
        rec("JSON.stringify", d, d, t0, n2, stack.length);
        if (d >= SLOW_SITE) recSite(`JSON.stringify @ ${siteOf(2)}`, d, n2);
      }
    };
    try {
      const sp = Storage.prototype, setI = sp.setItem, getI = sp.getItem;
      sp.setItem = function(k, v) {
        if (muted || !/^tnt/.test(String(k))) return setI.apply(this, arguments);
        const t0 = now();
        try {
          return setI.apply(this, arguments);
        } finally {
          const d = now() - t0;
          rec(`localStorage.setItem ${k}`, d, d, t0, String(v).length, stack.length);
        }
      };
      sp.getItem = function(k) {
        if (muted || !/^tnt/.test(String(k))) return getI.apply(this, arguments);
        const t0 = now();
        let v;
        try {
          v = getI.apply(this, arguments);
          return v;
        } finally {
          const d = now() - t0;
          rec(`localStorage.getItem ${k}`, d, d, t0, v ? v.length : 0, stack.length);
        }
      };
    } catch (e) {
    }
    const origTimeout = window.setTimeout, origInterval = window.setInterval;
    window.setTimeout = function(fn, ms, ...rest) {
      if (typeof fn !== "function") return origTimeout.call(window, fn, ms, ...rest);
      const name = `timeout @ ${siteOf(2)}`;
      return origTimeout.call(window, function() {
        return measure(name, fn, this, arguments);
      }, ms, ...rest);
    };
    window.setInterval = function(fn, ms, ...rest) {
      if (typeof fn !== "function") return origInterval.call(window, fn, ms, ...rest);
      const name = `interval ${ms}ms @ ${siteOf(2)}`;
      return origInterval.call(window, function() {
        return measure(name, fn, this, arguments);
      }, ms, ...rest);
    };
    if (typeof MutationObserver !== "undefined") {
      const MO = MutationObserver;
      const Wrapped = function(cb) {
        const name = `observer @ ${siteOf(2)}`;
        return new MO(function(muts) {
          const s = stats.get(name + " (mutation records)") || { n: 0, total: 0, self: 0, max: 0, chars: 0, cur: 0, prev: 0, win: now() };
          s.n += muts ? muts.length : 0;
          stats.set(name + " (mutation records)", s);
          return measure(name, cb, this, arguments);
        });
      };
      Wrapped.prototype = MO.prototype;
      window.MutationObserver = Wrapped;
    }
    function patchJQuery() {
      const $j = window.jQuery || window.$;
      if (!$j || !$j.fn || !$j.event || $j.fn.__tntp) return;
      $j.fn.__tntp = true;
      const add = $j.event.add;
      $j.event.add = function(elem, types, handler, data, selector) {
        if (typeof handler === "function" && !handler.__tntp && !muted) {
          const name = `handler ${String(types).trim()}${selector ? " " + selector : ""} @ ${siteOfJq()}`, orig = handler;
          const w = function() {
            return measure(name, orig, this, arguments);
          };
          w.guid = orig.guid || (orig.guid = $j.guid++);
          handler = w;
        }
        return add.call(this, elem, types, handler, data, selector);
      };
      ["html", "append", "prepend", "before", "after", "replaceWith", "empty", "remove", "text", "css", "show", "hide", "toggle", "find", "closest", "trigger", "offset", "width", "height", "toggleClass", "addClass", "removeClass"].forEach((m) => {
        const orig = $j.fn[m];
        if (typeof orig !== "function") return;
        $j.fn[m] = function() {
          if (muted) return orig.apply(this, arguments);
          const t0 = now();
          let out;
          try {
            out = orig.apply(this, arguments);
            return out;
          } finally {
            const d = now() - t0, kind = m === "html" ? arguments.length ? "html(set)" : "html(get)" : m;
            rec(`jq.${kind}`, d, d, t0, 0, stack.length);
            if (d >= SLOW_SITE) recSite(`jq.${kind} on ${this.length} elements @ ${siteOf(2)}`, d, 0);
          }
        };
      });
      const sizzle = $j.find;
      if (typeof sizzle === "function") {
        const w = function(sel) {
          if (muted) return sizzle.apply(this, arguments);
          const t0 = now();
          try {
            return sizzle.apply(this, arguments);
          } finally {
            const d = now() - t0;
            rec("jq.selector", d, d, t0, 0, stack.length);
            if (d >= 1) recSite(`selector ${typeof sel === "string" ? sel.slice(0, 100) : "(element)"}`, d, 0);
          }
        };
        Object.assign(w, sizzle);
        $j.find = w;
      }
    }
    patchJQuery();
    const SKIP = /* @__PURE__ */ new Set(["perf", "debug", "template", "delay", "data", "version"]);
    function walk(obj, path, depth, seen) {
      if (!obj || typeof obj !== "object" || depth > 4 || seen.has(obj)) return;
      seen.add(obj);
      for (const key of Object.keys(obj)) {
        if (depth === 0 && SKIP.has(key)) continue;
        if (key === "perf" || key === "debug" || key === "log" || key === "warn" || key === "error" || key === "info" || key === "dir") continue;
        let v;
        try {
          v = obj[key];
        } catch (e) {
          continue;
        }
        const p = path ? `${path}.${key}` : key;
        if (typeof v === "function") {
          if (v.__tntp || /^[A-Z]/.test(key) && v.prototype && Object.keys(v.prototype).length) continue;
          const desc = Object.getOwnPropertyDescriptor(obj, key);
          if (!desc || !desc.writable) continue;
          try {
            obj[key] = wrapNamed(`tnt.${p}`, v);
          } catch (e) {
          }
        } else if (v && typeof v === "object" && !Array.isArray(v)) {
          walk(v, p, depth + 1, seen);
        }
      }
    }
    const wrapAll = () => {
      try {
        walk(tnt, "", 0, /* @__PURE__ */ new WeakSet());
      } catch (e) {
      }
    };
    function patchBus() {
      const bus = tnt.core && tnt.core.bus;
      if (!bus || bus.__tntp) return;
      bus.__tntp = true;
      const on = bus.on;
      bus.on = function(name, fn) {
        if (typeof fn !== "function" || muted) return on.apply(this, arguments);
        const label = `bus ${name} -> @ ${siteOf(2)}`;
        const w = function(evt) {
          return measure(label, fn, this, arguments);
        };
        const un = on.call(this, name, w);
        return () => {
          un();
        };
      };
    }
    const clock = (perfTime) => new Date(Date.now() - (now() - perfTime)).toTimeString().slice(0, 8);
    function overlap2(t0, t1) {
      const hit = spans.filter((s) => s.t0 < t1 && s.t0 + s.d > t0);
      const top = hit.filter((s) => s.depth === 0).reduce((a, s) => a + Math.min(t1, s.t0 + s.d) - Math.max(t0, s.t0), 0);
      const names2 = hit.sort((a, b) => b.d - a.d).slice(0, 4).map((s) => `${Math.round(s.d)} ms ${s.name}`);
      return { share: Math.min(1, top / Math.max(1, t1 - t0)), names: names2 };
    }
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          const o = overlap2(e.startTime, e.startTime + e.duration);
          ltAgg.n++;
          ltAgg.total += e.duration;
          ltAgg.tntShare += e.duration * o.share;
          if (e.duration > ltAgg.max) ltAgg.max = e.duration;
          longTasks.push({ at: clock(e.startTime), d: e.duration, share: o.share, names: o.names });
          if (longTasks.length > 80) longTasks.splice(0, longTasks.length - 80);
        }
      }).observe({ entryTypes: ["longtask"] });
    } catch (e) {
      ltAgg.unsupported = true;
    }
    (function heartbeat() {
      let last = now();
      origInterval.call(window, () => {
        const t = now(), lag = t - last - 250;
        if (lag > 100) {
          const o = overlap2(last, t);
          stalls.n++;
          stalls.total += lag;
          if (lag > stalls.max) stalls.max = lag;
          stalls.list.push(`${clock(t)} ${Math.round(lag)} ms late, TNT ${Math.round(o.share * 100)}% ${o.names[0] || ""}`);
          if (stalls.list.length > 25) stalls.list.shift();
        }
        last = t;
      }, 250);
    })();
    const f1 = (x) => String(x >= 100 ? Math.round(x) : x.toFixed(x >= 10 ? 1 : 2));
    const kc = (n2) => n2 < 1e3 ? `${n2}` : n2 < 1e6 ? `${(n2 / 1e3).toFixed(0)}k` : `${(n2 / 1e6).toFixed(1)}M`;
    function table(rows2, sortBy, limit) {
      const out = rows2.sort((a, b) => b[sortBy] - a[sortBy]).slice(0, limit).map((s) => `${String(s.n).padStart(6)} ${f1(s.total).padStart(8)} ${f1(s.self).padStart(8)} ${f1(s.max).padStart(7)} ${f1(s.total / s.n).padStart(7)} ${String(s.prev || s.cur).padStart(5)} ${s.chars ? kc(s.chars).padStart(6) : "     -"}  ${s.name}`);
      return out;
    }
    function report() {
      muted++;
      try {
        const up = (now() - t00) / 1e3, rows2 = [...stats].map(([name, s]) => ({ name, ...s }));
        const head = "   calls  total ms  self ms  max ms  avg ms  /min chars  name";
        const out = [];
        const dom = document.getElementsByTagName("*").length;
        const mem = performance.memory ? `, JS heap ${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB of ${(performance.memory.jsHeapSizeLimit / 1048576).toFixed(0)} MB` : "";
        out.push(`measured for ${f1(up)} s since the page loaded, ${dom} DOM elements${mem}`);
        out.push("Columns: calls, total ms, self ms (without the TNT functions it called), max ms, average ms, calls per minute (last full minute), json characters processed, name. Page reloads (view switches) reset everything.");
        out.push(`
-- long tasks over 50 ms (browser freezes): ${ltAgg.unsupported ? "not supported by this browser" : `${ltAgg.n}, total ${f1(ltAgg.total)} ms, worst ${f1(ltAgg.max)} ms, TNT's share ${ltAgg.total ? Math.round(ltAgg.tntShare / ltAgg.total * 100) : 0}%`}`);
        longTasks.slice().sort((a, b) => b.d - a.d).slice(0, 15).forEach((l) => out.push(`${l.at} ${Math.round(l.d)} ms, TNT ${Math.round(l.share * 100)}%${l.names.length ? ": " + l.names.join(" | ") : ""}`));
        out.push(`
-- event loop stalls over 100 ms by the heartbeat: ${stalls.n}, total ${f1(stalls.total)} ms, worst ${f1(stalls.max)} ms`);
        stalls.list.slice(-12).forEach((l) => out.push(l));
        out.push(`
-- TNT functions by SELF time (where the time is really spent)
${head}`);
        out.push(...table(rows2.filter((s) => /^tnt\./.test(s.name)), "self", 25));
        out.push(`
-- TNT functions by calls (how often)
${head}`);
        out.push(...table(rows2.filter((s) => /^tnt\./.test(s.name)), "n", 12));
        out.push(`
-- timers, observers, event handlers, bus listeners by total time
${head}`);
        out.push(...table(rows2.filter((s) => /^(timeout|interval|observer|handler|bus) /.test(s.name) && !/mutation records/.test(s.name)), "total", 25));
        out.push("\n-- observer callbacks: mutation records delivered");
        rows2.filter((s) => /mutation records/.test(s.name)).sort((a, b) => b.n - a.n).slice(0, 8).forEach((s) => out.push(`${String(s.n).padStart(8)}  ${s.name}`));
        out.push(`
-- JSON, storage, jQuery by total time
${head}`);
        out.push(...table(rows2.filter((s) => /^(JSON|localStorage|jq)\./.test(s.name)), "total", 40));
        const sl = [...sites].map(([name, s]) => ({ name, ...s })).sort((a, b) => b.total - a.total).slice(0, 25);
        out.push("\n-- slow call sites (single calls over 3 ms; selectors over 1 ms): calls, total ms, max ms, chars");
        sl.forEach((s) => out.push(`${String(s.n).padStart(6)} ${f1(s.total).padStart(8)} ${f1(s.max).padStart(7)} ${s.chars ? kc(s.chars).padStart(6) : "     -"}  ${s.name}`));
        return out.join("\n");
      } finally {
        muted--;
      }
    }
    tnt.perf = {
      // time named work by hand (used where TNT has no function of its own to wrap, e.g. the reply hook)
      time(name, fn) {
        return measure(name, fn, null, []);
      },
      quiet(fn) {
        muted++;
        try {
          return fn();
        } finally {
          muted--;
        }
      },
      install() {
        patchJQuery();
        patchBus();
        wrapAll();
      },
      report,
      reset() {
        stats.clear();
        sites.clear();
        spans.length = 0;
        longTasks.length = 0;
        stalls.n = stalls.total = stalls.max = 0;
        stalls.list.length = 0;
        ltAgg.n = ltAgg.total = ltAgg.max = ltAgg.tntShare = 0;
      },
      slowTimers: () => spans.filter((s) => /^(timeout|interval) /.test(s.name) && s.d > 40).map((s) => `${clock(s.t0)} ${Math.round(s.d)} ms ${s.name}`).slice(-30),
      stats: () => stats
    };
    origInterval.call(window, wrapAll, 1e4);
  })();

  // src/ikariam/islandView.js
  var islandView_exports = {};
  __export(islandView_exports, {
    bareName: () => bareName,
    describeSpots: () => describeSpots,
    describeWonder: () => describeWonder,
    isIslandView: () => isIslandView,
    islandSpots: () => islandSpots,
    labelRects: () => labelRects,
    labelTowns: () => labelTowns,
    liftOverWonder: () => liftOverWonder,
    nearestSpot: () => nearestSpot,
    watchIsland: () => watchIsland
  });
  var isIslandView = (doc = document) => !!(doc.body && doc.body.id === "island");
  var screenCities = () => {
    try {
      return ikariam.backgroundView.screen.data.cities || [];
    } catch (e) {
      return [];
    }
  };
  function islandSpots(doc = document, cities = screenCities()) {
    const spots = [];
    cities.forEach((c, i) => {
      const el = c && Number(c.id) > 0 ? doc.getElementById(`cityLocation${i}`) : null;
      if (!el) return;
      const level = /\blevel(\d+)\b/.exec(el.className || "")?.[1];
      if (level !== void 0 && c.level !== void 0 && Number(level) !== Number(c.level)) return;
      spots.push({ el, id: Number(c.id), name: String(c.name || "") });
    });
    return spots;
  }
  function nearestSpot(x, y, reach = 70, spots = islandSpots()) {
    let best = null, near = reach;
    for (const spot of spots) {
      for (const el of [spot.el, spot.el.querySelector(":scope > .tnt_world")]) {
        const r = el?.getBoundingClientRect();
        if (!r) continue;
        const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (d < near) {
          near = d;
          best = spot;
        }
      }
    }
    return best;
  }
  var wonderParts = (doc) => [...doc.querySelectorAll('[id*="wonder" i], [class*="wonder" i]')].filter((el) => el !== doc.body && el !== doc.documentElement);
  var zOf = (el) => Number(el.ownerDocument.defaultView.getComputedStyle(el).zIndex) || 0;
  var overlap = (a, b) => a.width > 0 && b.width > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  function liftOverWonder(box, doc = document) {
    const rect = box.getBoundingClientRect();
    for (const part of wonderParts(doc)) {
      if (part.contains(box) || !overlap(rect, part.getBoundingClientRect())) continue;
      let common = box.parentElement;
      while (common && !common.contains(part)) common = common.parentElement;
      if (!common) continue;
      let ours = box, theirs = part, z = 0;
      while (ours.parentElement !== common) ours = ours.parentElement;
      while (theirs !== common) {
        z = Math.max(z, zOf(theirs));
        theirs = theirs.parentElement;
      }
      if (ours.dataset.tntZ !== void 0 && Number(ours.style.zIndex) > z) continue;
      if (ours.dataset.tntZ === void 0) ours.dataset.tntZ = ours.style.zIndex;
      if (doc.defaultView.getComputedStyle(ours).position === "static") ours.style.position = "relative";
      ours.style.zIndex = String(z + 1);
    }
  }
  var describeWonder = (doc = document) => wonderParts(doc).slice(0, 12).map((el) => {
    const r = el.getBoundingClientRect(), chain = [];
    for (let n2 = el; n2 && n2 !== doc.body; n2 = n2.parentElement) chain.push(`${n2.tagName}#${n2.id}.${n2.className} z=${zOf(n2)}`);
    return { chain, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] };
  });
  function watchIsland(draw, doc = document) {
    const root = doc.getElementById("cities") || doc.getElementById("cityLocation0")?.parentElement;
    if (!root || typeof MutationObserver === "undefined") return null;
    let timer = null;
    const ours = (n2) => n2.nodeType === 1 && (n2.classList.contains("tnt_world") || n2.classList.contains("tntLvl"));
    const observer2 = new MutationObserver((records) => {
      const game = records.some((r) => !r.target.closest?.(".tnt_world") && (r.type === "attributes" || [...r.addedNodes, ...r.removedNodes].some((n2) => !ours(n2))));
      if (!game || timer !== null) return;
      timer = setTimeout(() => {
        timer = null;
        draw();
      }, 150);
    });
    observer2.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    return observer2;
  }
  var describeSpots = (doc = document, cities = screenCities()) => cities.map((c, i) => {
    const el = doc.getElementById(`cityLocation${i}`), r = el?.getBoundingClientRect();
    return { i, id: c?.id, level: c?.level, name: c?.name, owner: c?.ownerName, cls: el?.className ?? null, html: el ? el.innerHTML.replace(/\s+/g, " ").slice(0, 600) : null, box: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, children: el ? [...el.children].map((x) => `${x.tagName}.${x.className}`).slice(0, 6) : [] };
  });
  var FLOATING = '.tnt_world:not(.tnt_world_chip), .tnt_tip_wide, [id^="tnt"], [class^="tnt_"]:not(.tnt_world_chip), script, style';
  var gameTips = () => {
    try {
      return [BubbleTips.infoNode, BubbleTips.bubbleNode].map((n2) => n2?.[0] || n2).filter((n2) => n2?.contains);
    } catch (e) {
      return [];
    }
  };
  function labelRects(doc = document) {
    const out = [];
    if (!doc.createTreeWalker || !doc.createRange) return out;
    const walker = doc.createTreeWalker(
      doc.body,
      4
      /* text */
    ), range = doc.createRange(), tips = gameTips();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text3 = node.nodeValue.trim(), parent = node.parentElement;
      if (!text3 || !parent || parent.closest(FLOATING) || tips.some((t) => t.contains(parent))) continue;
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect?.();
      if (r && r.width && r.height) out.push({ text: text3, left: r.left - 12, top: r.top - 5, right: r.right + 12, bottom: r.bottom + 5 });
    }
    return out;
  }
  var mark = (t) => / \([a-z]\)$/i.exec(t)?.[0] || "";
  var bareName = (t) => t.slice(0, t.length - mark(t).length);
  function nameNode(doc, el, i, name) {
    for (const root of [el, doc.getElementById(`js_cityLocation${i}TitleText`)]) {
      if (!root) continue;
      const walker = doc.createTreeWalker(
        root,
        4
        /* text */
      );
      for (let n2 = walker.nextNode(); n2; n2 = walker.nextNode()) {
        if (n2.parentElement.closest(".tnt_world")) continue;
        const t = n2.nodeValue.trim();
        if (t === name || bareName(t) === name || bareName(t).endsWith(` - ${name}`)) return n2;
      }
    }
    return null;
  }
  function setChip(banner, text3, look) {
    let chip2 = banner.querySelector(":scope > .tnt_world_chip");
    if (!look) {
      if (chip2) {
        chip2.remove();
        banner.style.visibility = "";
      }
      return;
    }
    const sig = [text3, look.c, look.bg, look.dot, look.bold].join("|");
    if (chip2?.dataset.sig === sig) return;
    chip2?.remove();
    const doc = banner.ownerDocument;
    chip2 = doc.createElement("div");
    chip2.className = "tnt_world tnt_world_chip";
    chip2.dataset.sig = sig;
    chip2.style.cssText = `visibility:visible;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:3px;padding:0 6px;border:1px solid ${look.c};border-radius:8px;background:${look.bg};color:${look.c};font:bold 11px/15px Arial,sans-serif;white-space:nowrap;box-shadow:1px 1px 3px rgba(0,0,0,.4);cursor:pointer;`;
    if (look.dot) {
      const dot = doc.createElement("span");
      dot.className = "tnt_world_dot";
      dot.style.cssText = "width:7px;height:7px;border-radius:50%;background:#35c41f;border:1px solid #1d5c10;flex:none;";
      chip2.appendChild(dot);
    }
    chip2.appendChild(doc.createTextNode(text3));
    if (banner.ownerDocument.defaultView.getComputedStyle(banner).position === "static") banner.style.position = "relative";
    banner.style.visibility = "hidden";
    banner.appendChild(chip2);
  }
  function labelTowns(look, doc = document, cities = screenCities()) {
    cities.forEach((c, i) => {
      const el = c && Number(c.id) > 0 ? doc.getElementById(`cityLocation${i}`) : null;
      const node = el && c.name ? nameNode(doc, el, i, String(c.name)) : null;
      if (!node) return;
      const shown = node.nodeValue.trim(), away = shown === String(c.name) ? "" : mark(shown);
      const want = look(c), text3 = (want?.owner ? `${want.owner} - ${c.name}` : String(c.name)) + away, label = node.parentElement;
      const banner = label.closest('[id$="TitleScroll"]') || (label.parentElement !== el ? label.parentElement : label);
      if (node.nodeValue.trim() !== text3) {
        banner.style.marginLeft = "";
        const mid = () => {
          const r = banner.getBoundingClientRect();
          return r.left + r.width / 2;
        };
        const before = mid();
        node.nodeValue = text3;
        label.style.whiteSpace = want?.owner ? "nowrap" : "";
        const k = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1, moved = (mid() - before) / (k || 1);
        if (want?.owner && Math.abs(moved) > 1) banner.style.marginLeft = `${(parseFloat(getComputedStyle(banner).marginLeft) || 0) - moved}px`;
      }
      for (const [prop, value] of [["color", want?.color], ["font-weight", want?.color && "bold"]]) {
        if (value) label.style.setProperty(prop, value, "important");
        else label.style.removeProperty(prop);
      }
      setChip(banner, text3, want?.chip);
    });
  }

  // src/ikariam/static/academy.js
  var academy_exports = {};
  __export(academy_exports, {
    ACADEMY_PLACES: () => ACADEMY_PLACES
  });
  var ACADEMY_PLACES = [0, 8, 12, 16, 22, 28, 35, 43, 51, 60, 69, 79, 89, 100, 111, 122, 134, 146, 159, 172, 185, 198, 212, 227, 241, 256, 271, 287, 302, 318, 335, 351, 368];

  // src/ikariam/static/research.js
  var research_exports = {};
  __export(research_exports, {
    TNT_RESEARCH: () => TNT_RESEARCH
  });
  var TNT_RESEARCH = {
    1010: { name: "Deck Weapons", area: "Seafaring", cost: null, req: [], eff: "" },
    1020: { name: "Ship maintenance", area: "Seafaring", cost: 32, req: [1170], eff: "2% less upkeep for ships" },
    1030: { name: "Expansion", area: "Seafaring", cost: 437, req: [1130, 2030], eff: "Building of palaces, founding of colonies, overseas trading" },
    1040: { name: "Foreign Cultures", area: "Seafaring", cost: 1342, req: [1030, 3030], eff: "Construction of Embassies" },
    1050: { name: "Pitch", area: "Seafaring", cost: 2907, req: [1040], eff: "4% less upkeep for ships" },
    1060: { name: "Greek Fire", area: "Seafaring", cost: 9126, req: [2070, 3040], eff: "Building of flame ships in the shipyard" },
    1070: { name: "Counterweight", area: "Seafaring", cost: 12917, req: [1060, 1120], eff: "Building of catapult-ships at the shipyard" },
    1080: { name: "Diplomacy", area: "Seafaring", cost: 22184, req: [1070, 4080], eff: "Garrison right" },
    1090: { name: "Sea maps", area: "Seafaring", cost: 33322, req: [1080], eff: "8% less upkeep for ships" },
    1100: { name: "Paddle Wheel Engine", area: "Seafaring", cost: 49920, req: [1090, 3060], eff: "Construction of paddle speedboats in the shipyard" },
    1110: { name: "Mortar Attachment", area: "Seafaring", cost: 121212, req: [1140, 3080], eff: "Building of mortar ships in the shipyard" },
    1120: { name: "Architecture", area: "Economy", cost: 4774, req: [2060, 3040], eff: "Building of an architect's office" },
    1130: { name: "Draught", area: "Seafaring", cost: 32, req: [1020], eff: "Quicker ships with a lighter load." },
    1140: { name: "Caulking", area: "Seafaring", cost: 68900, req: [1100], eff: "Construction of tenders in the shipyard" },
    1150: { name: "Massive Ram", area: "Seafaring", cost: 156e3, req: [1110], eff: "Construction of steam rams in the shipyard" },
    1160: { name: "Offshore Base", area: "Seafaring", cost: 617500, req: [1150, 3130], eff: "Construction of balloon carriers in the shipyard" },
    1170: { name: "Piracy", area: "Seafaring", cost: 24, req: [1010], eff: "construction of Pirate Fortresses, Capture Runs, Raids, participation in the Capture Points Highscores" },
    1999: { name: "Seafaring Future", area: "Seafaring", cost: null, req: [], eff: "" },
    2010: { name: "Conservation", area: "Economy", cost: 16, req: [], eff: "Building of warehouses" },
    2020: { name: "Pulley", area: "Economy", cost: 32, req: [2010], eff: "2% less building costs" },
    2030: { name: "Wealth", area: "Economy", cost: 73, req: [2020], eff: "Allows the production of luxury goods, the construction of trading posts and gives you 130 units of each luxury good." },
    2040: { name: "Wine culture", area: "Economy", cost: 286, req: [2030, 3010], eff: "Building of taverns" },
    2050: { name: "Culinary Specialities", area: "Economy", cost: 13994, req: [2170, 2070], eff: "Training of chefs in the barracks" },
    2060: { name: "Geometry", area: "Economy", cost: 2907, req: [2130], eff: "4% less building costs" },
    2070: { name: "Market", area: "Seafaring", cost: 4244, req: [1050, 2130], eff: "treaties, form of government: democracy." },
    2080: { name: "Relaxation holiday", area: "Economy", cost: 9360, req: [1120], eff: "Increases the satisfaction and maximum population in all towns" },
    2090: { name: "Helping hands", area: "Economy", cost: 25881, req: [2050, 3060], eff: "Overloading of resources" },
    2100: { name: "Spirit Level", area: "Economy", cost: 33322, req: [2090], eff: "8% less cost for the construction of buildings." },
    2110: { name: "Bureaucracy", area: "Economy", cost: 138528, req: [2180], eff: "An additional building space in the towns." },
    2120: { name: "Utopia", area: "Economy", cost: 313560, req: [2110, 1150, 3110, 4100], eff: "+200 housing space, +200 satisfaction in the capital" },
    2130: { name: "Improved resource gathering", area: "Economy", cost: 1287, req: [2040, 1030], eff: "Construction of Forester Houses, Stonemasons, Wineries, Glassblowers and Alchemists' Towers" },
    2140: { name: "Wine Press", area: "Economy", cost: 62400, req: [2100], eff: "Building of wine cellars" },
    2150: { name: "Carpentry", area: "Seafaring", cost: 11, req: [], eff: "Building of Carpentries" },
    2160: { name: "Depot", area: "Economy", cost: 62400, req: [2140], eff: "Allows you to build depots." },
    2170: { name: "Legislation", area: "Economy", cost: 10715, req: [2080, 3050], eff: "Form of government: Nomocracy" },
    2180: { name: "Soldier Exchange", area: "Economy", cost: 72800, req: [2160], eff: "building the Black Market" },
    2999: { name: "Economic Future", area: "Economy", cost: null, req: [], eff: "" },
    3010: { name: "Well construction", area: "Science", cost: 32, req: [], eff: "+50 housing space, +50 happiness in the capital" },
    3020: { name: "Paper", area: "Science", cost: 39, req: [3010], eff: "2% more research points" },
    3030: { name: "Espionage", area: "Science", cost: 546, req: [3020, 2030], eff: "Building of hideouts" },
    3040: { name: "Polytheism", area: "Science", cost: 1857, req: [3030, 1030, 4030], eff: "Temples and Miracles" },
    3050: { name: "Ink", area: "Science", cost: 3448, req: [3040], eff: "4% more research points" },
    3060: { name: "Cultural Exchange", area: "Science", cost: 11303, req: [3140], eff: "Building of museums, cultural goods treaties, Phoenician merchant ships, Phoenician freighters" },
    3070: { name: "Anatomy", area: "Science", cost: null, req: [], eff: "" },
    3080: { name: "Optics", area: "Science", cost: null, req: [], eff: "" },
    3081: { name: "Experiments", area: "Science", cost: null, req: [], eff: "" },
    3090: { name: "Mechanical Pen", area: "Science", cost: null, req: [], eff: "" },
    3100: { name: "Bird`s Flight", area: "Science", cost: null, req: [], eff: "" },
    3110: { name: "Letter Chute", area: "Science", cost: 188136, req: [3170, 1070, 2090, 4130], eff: "3 Gold upkeep cost less per scientist" },
    3120: { name: "Pressure Chamber", area: "Science", cost: 272844, req: [3160, 1100, 4110], eff: "Building of submersibles in the shipyard" },
    3130: { name: "The Archimedean Principle", area: "Science", cost: 577200, req: [3120], eff: "Building of bombardiers in the barracks" },
    3140: { name: "Invention", area: "Science", cost: 5616, req: [3150, 2130], eff: "Building of workshops" },
    3150: { name: "Government Formation", area: "Science", cost: 3687, req: [3050], eff: "Start of a revolution, forms of government: dictatorship and oligarchy" },
    3160: { name: "State Religion", area: "Science", cost: 262697, req: [3110], eff: "Form of government: theocracy" },
    3170: { name: "Archiving", area: "Science", cost: 127400, req: [3100, 1090], eff: "building a Sea Chart Archive" },
    3999: { name: "Scientific Future", area: "Science", cost: null, req: [], eff: "" },
    4010: { name: "Dry-Dock", area: "Military", cost: 11, req: [], eff: "Construction of a second trading port, shipyard" },
    4020: { name: "Maps", area: "Military", cost: 32, req: [4010], eff: "2% less upkeep for soldiers" },
    4030: { name: "Professional Army", area: "Military", cost: 437, req: [4020, 2030], eff: "Recruiting of swordsmen and hoplites at the barracks" },
    4040: { name: "Siege", area: "Military", cost: 1342, req: [4030, 3030], eff: "Building of battering rams in the barracks" },
    4050: { name: "Code of Honour", area: "Military", cost: 2907, req: [4040], eff: "4% less upkeep costs and allows the form of government: aristocracy" },
    4060: { name: "Ballistics", area: "Military", cost: 4244, req: [4050], eff: "Training of archers in the barracks" },
    4070: { name: "Law of the Lever", area: "Military", cost: 9126, req: [4060, 3140], eff: "Building of catapults in the barracks" },
    4080: { name: "Governor", area: "Military", cost: 15070, req: [4070, 2040], eff: "Occupation" },
    4090: { name: "Logistics", area: "Military", cost: 33322, req: [4130], eff: "8% less upkeep for soldiers" },
    4100: { name: "Gunpowder", area: "Military", cost: 49920, req: [4090, 3080], eff: "Construction of carabineers in the barracks and rocket ships in the shipyard" },
    4110: { name: "Robotics", area: "Military", cost: 138528, req: [4100], eff: "Building of steam giants in the barracks" },
    4120: { name: "Cannon Casting", area: "Military", cost: 271752, req: [4110], eff: "Building of mortars in the barracks" },
    4130: { name: "Pyrotechnics", area: "Military", cost: 25881, req: [4080, 2130], eff: "Building of firework test area" },
    4999: { name: "Militaristic Future", area: "Military", cost: null, req: [], eff: "" }
  };

  // src/ikariam/static/unitStats.js
  var unitStats_exports = {};
  __export(unitStats_exports, {
    TNT_UNIT_STATS: () => TNT_UNIT_STATS
  });
  var TNT_UNIT_STATS = {
    s301: { role: "Long-Range Fighter, Human", hp: 160, armor: 0, speed: 60, size: 1, weapons: [["Dagger", 40, 60], ["Sling", 60, 20]], cost: { wood: 20 }, citizens: 1, upkeep: 2, load: 3, req: { building: 6, buildingName: "Barracks", level: 2, research: null } },
    s302: { role: "Light Infantry, Human", hp: 360, armor: 0, speed: 60, size: 1, weapons: [["Sword", 200, 90]], cost: { wood: 30, sulfur: 30 }, citizens: 1, upkeep: 4, load: 3, req: { building: 6, buildingName: "Barracks", level: 6, research: { id: 4030, name: "Professional Army" } } },
    s303: { role: "Heavy Infantry, Human", hp: 1120, armor: 20, speed: 60, size: 1, weapons: [["Spear", 360, 90]], cost: { wood: 40, sulfur: 30 }, citizens: 1, upkeep: 3, load: 5, req: { building: 6, buildingName: "Barracks", level: 4, research: { id: 4030, name: "Professional Army" } } },
    s304: { role: "Long-Range Fighter, Human", hp: 240, armor: 0, speed: 60, size: 4, weapons: [["Bayonet", 60, 60], ["Harquebus", 580, 70]], cost: { wood: 50, sulfur: 150 }, citizens: 1, upkeep: 3, load: 5, req: { building: 6, buildingName: "Barracks", level: 13, research: { id: 4100, name: "Gunpowder" } } },
    s305: { role: "Artillery, Machine", hp: 640, armor: 0, speed: 40, size: 5, weapons: [["Dagger", 200, 20], ["Mortar shell", 5400, 10]], cost: { wood: 300, sulfur: 1250 }, citizens: 5, upkeep: 30, load: 30, req: { building: 6, buildingName: "Barracks", level: 14, research: { id: 4120, name: "Cannon Casting" } } },
    s306: { role: "Artillery, Machine", hp: 1080, armor: 0, speed: 40, size: 5, weapons: [["Dagger", 80, 20], ["Rock", 2660, 10]], cost: { wood: 260, sulfur: 300 }, citizens: 5, upkeep: 25, load: 30, req: { building: 6, buildingName: "Barracks", level: 8, research: { id: 4070, name: "Law of the Lever" } } },
    s307: { role: "Artillery, Machine", hp: 1760, armor: 20, speed: 40, size: 5, weapons: [["Shortsword", 240, 70], ["Ram", 1600, 10]], cost: { wood: 220 }, citizens: 5, upkeep: 15, load: 30, req: { building: 6, buildingName: "Barracks", level: 3, research: { id: 4040, name: "Siege" } } },
    s308: { role: "Heavy Infantry, Machine", hp: 3680, armor: 60, speed: 40, size: 3, weapons: [["Steam Lance", 840, 80]], cost: { wood: 130, sulfur: 180 }, citizens: 2, upkeep: 12, load: 15, req: { building: 6, buildingName: "Barracks", level: 12, research: { id: 4110, name: "Robotics" } } },
    s309: { role: "Bomber, Machine", hp: 800, armor: 0, speed: 20, size: 2, weapons: [["Bomb", 960, 20]], cost: { wood: 40, sulfur: 250 }, citizens: 5, upkeep: 45, load: 30, req: { building: 6, buildingName: "Barracks", level: 11, research: { id: 3130, name: "The Archimedean Principle" } } },
    s310: { role: "Support, Human", hp: 440, armor: 0, speed: 40, size: 2, weapons: [["Meat Cleaver", 400, 50]], cost: { wood: 50, wine: 150 }, citizens: 1, upkeep: 10, load: 20, req: { building: 6, buildingName: "Barracks", level: 5, research: { id: 2050, name: "Culinary Specialities" } } },
    s311: { role: "Support, Human", hp: 240, armor: 0, speed: 60, size: 1, weapons: [["Scalpel", 160, 30]], cost: { wood: 50, crystal: 450 }, citizens: 1, upkeep: 20, load: 10, req: { building: 6, buildingName: "Barracks", level: 9, research: { id: 3070, name: "Anatomy" } } },
    s312: { role: "Fighter Pilot, Machine", hp: 580, armor: 0, speed: 80, size: 1, weapons: [["Crossbow", 340, 80]], cost: { wood: 25, sulfur: 100 }, citizens: 3, upkeep: 15, load: 15, req: { building: 6, buildingName: "Barracks", level: 10, research: { id: 3100, name: "Bird's Flight" } } },
    s313: { role: "Long-Range Fighter, Human", hp: 320, armor: 0, speed: 60, size: 1, weapons: [["Shortsword", 100, 60], ["Bow", 100, 40]], cost: { wood: 30, sulfur: 25 }, citizens: 1, upkeep: 4, load: 5, req: { building: 6, buildingName: "Barracks", level: 7, research: { id: 4060, name: "Ballistics" } } },
    s315: { role: "Light Infantry, Human", hp: 260, armor: 0, speed: 60, size: 1, weapons: [["Spear", 80, 70]], cost: { wood: 30 }, citizens: 1, upkeep: 1, load: 3, req: { building: 6, buildingName: "Barracks", level: 1, research: null } },
    s316: { role: "Heavy Infantry, Human", hp: 1120, armor: 20, speed: 60, size: 1, weapons: [["Axe", 360, 90]], req: null },
    s319: { role: "Heavy Infantry, Human", hp: 1200, armor: 120, speed: 60, size: 1, weapons: [["Spear", 560, 100]], cost: { wood: 40, sulfur: 40 }, citizens: 1, upkeep: 0, load: 5, req: null },
    s210: { role: "Light Battleship, Machine", hp: 3080, armor: 180, speed: 40, size: 3, weapons: [["Ram Bow", 1500, 80]], cost: { wood: 250 }, citizens: 3, upkeep: 15, req: { building: 5, buildingName: "Shipyard", level: 1, research: null } },
    s211: { role: "Heavy Battleship, Machine", hp: 4380, armor: 160, speed: 40, size: 2, weapons: [["Flame Thrower", 1640, 50]], cost: { wood: 80, sulfur: 230 }, citizens: 4, upkeep: 25, req: { building: 5, buildingName: "Shipyard", level: 4, research: { id: 1060, name: "Greek Fire" } } },
    s212: { role: "First Strike, Machine", hp: 2200, armor: 120, speed: 40, size: 3, weapons: [["Reinforced Hull", 1800, 80], ["Floating Bomb", 2460, 80]], cost: { wood: 160, crystal: 750, sulfur: 100 }, citizens: 3, upkeep: 50, req: { building: 5, buildingName: "Shipyard", level: 19, research: { id: 3120, name: "Pressure Chamber" } } },
    s213: { role: "Long-Range Fighter, Machine", hp: 3080, armor: 280, speed: 40, size: 2, weapons: [["Reinforced Hull", 1020, 70], ["Ballista", 560, 50]], cost: { wood: 180, sulfur: 160 }, citizens: 6, upkeep: 20, req: { building: 5, buildingName: "Shipyard", level: 3, research: { id: 1010, name: "Deck Weapons" } } },
    s214: { role: "Long-Range Fighter, Machine", hp: 2960, armor: 200, speed: 40, size: 3, weapons: [["Hull", 620, 70], ["Oil Jug", 900, 30]], cost: { wood: 180, sulfur: 140 }, citizens: 5, upkeep: 35, req: { building: 5, buildingName: "Shipyard", level: 3, research: { id: 1070, name: "Counterweight" } } },
    s215: { role: "Long-Range Fighter, Machine", hp: 3080, armor: 120, speed: 30, size: 4, weapons: [["Hull", 740, 50], ["Projectile", 1380, 10]], cost: { wood: 220, sulfur: 900 }, citizens: 5, upkeep: 50, req: { building: 5, buildingName: "Shipyard", level: 17, research: { id: 1110, name: "Mortar Attachment" } } },
    s216: { role: "Heavy Battleship, Machine", hp: 11520, armor: 320, speed: 40, size: 5, weapons: [["Massive Ram", 3320, 90]], cost: { wood: 400, sulfur: 800 }, citizens: 2, upkeep: 45, req: { building: 5, buildingName: "Shipyard", level: 15, research: { id: 1150, name: "Massive Ram" } } },
    s217: { role: "First Strike, Machine", hp: 1300, armor: 120, speed: 30, size: 4, weapons: [["Hull", 400, 70], ["Rocket", 7600, 20]], cost: { wood: 200, sulfur: 1200 }, citizens: 2, upkeep: 55, req: { building: 5, buildingName: "Shipyard", level: 11, research: { id: 4100, name: "Gunpowder" } } },
    s218: { role: "Carrier Ship Evasion, Machine", hp: 400, armor: 0, speed: 60, size: 1, weapons: [["Ballista", 240, 90]], cost: { wood: 40, sulfur: 280 }, citizens: 1, upkeep: 5, req: { building: 5, buildingName: "Shipyard", level: 13, research: { id: 1100, name: "Paddle Wheel Engine" } } },
    s219: { role: "Carrier Ship, Machine", hp: 2800, armor: 0, speed: 20, size: 5, weapons: [["Balloon Attack", 2e3, 50]], cost: { wood: 700, sulfur: 700 }, citizens: 8, upkeep: 100, req: { building: 5, buildingName: "Shipyard", level: 7, research: { id: 1160, name: "Offshore Base" } } },
    s220: { role: "Support, Machine", hp: 2800, armor: 0, speed: 30, size: 6, weapons: [["Caulking Hammer", 300, 50]], cost: { wood: 300, crystal: 250, sulfur: 250 }, citizens: 7, upkeep: 100, req: { building: 5, buildingName: "Shipyard", level: 9, research: { id: 1140, name: "Caulking" } } }
  };

  // src/ikariam/worldView.js
  var worldView_exports = {};
  __export(worldView_exports, {
    isWorldView: () => isWorldView,
    watchWorld: () => watchWorld,
    worldTiles: () => worldTiles
  });
  function worldTiles(doc = document) {
    const map = doc.querySelector("#worldmap");
    if (!map) return [];
    return [...map.querySelectorAll("div.islandTile")].map((el) => {
      const m = /\[(\d+):(\d+)\]/.exec(el.getAttribute("title") || "");
      return m && el.style.display !== "none" ? { el, key: `${+m[1]}:${+m[2]}`, name: el.getAttribute("title") } : null;
    }).filter(Boolean);
  }
  var isWorldView = (doc = document) => !!(doc.body && doc.body.id === "worldmap_iso");
  function watchWorld(draw, doc = document) {
    const map = doc.querySelector("#worldmap");
    if (!map || typeof MutationObserver === "undefined") return null;
    let timer = null;
    const ours = (n2) => n2.nodeType === 1 && n2.classList.contains("tnt_world");
    const observer2 = new MutationObserver((records) => {
      const game = records.some((r) => r.type === "attributes" ? r.target.classList?.contains("islandTile") : [...r.addedNodes, ...r.removedNodes].some((n2) => !ours(n2)));
      if (!game || timer !== null) return;
      timer = setTimeout(() => {
        timer = null;
        draw();
      }, 150);
    });
    observer2.observe(map, { subtree: true, childList: true, attributes: true, attributeFilter: ["title", "style", "class"] });
    return observer2;
  }

  // src/shared/abroad.js
  var abroad_exports = {};
  __export(abroad_exports, {
    abroadTowns: () => abroadTowns,
    byResource: () => byResource,
    townsTouched: () => townsTouched
  });

  // src/shared/spyTarget.js
  var spyTarget_exports = {};
  __export(spyTarget_exports, {
    occupationKinds: () => occupationKinds,
    resolveSpyTarget: () => resolveSpyTarget
  });
  var MINE = /* @__PURE__ */ new Set(["ownCity"]);
  var xy = (s) => {
    const m = /(\d+)\s*:\s*(\d+)/.exec(String(s || ""));
    return m ? { x: +m[1], y: +m[2] } : null;
  };
  function resolveSpyTarget(m, { cities = [], island = null, records = [] } = {}) {
    const id = Number(m.targetId);
    const out = { town: m.town || "", x: m.x ?? null, y: m.y ?? null, owner: m.owner || "", ownerId: m.ownerId ?? null, ally: m.ally || "", mine: false, occupied: false, source: m.owner ? "reading" : "" };
    const self = records.find((r) => r && r.self);
    const c = (cities || []).find((k) => k && Number(k.id) === id);
    if (c) {
      out.town = out.town || c.name || "";
      const p = xy(c.coords);
      if (out.x == null && p) {
        out.x = p.x;
        out.y = p.y;
      }
      out.occupied = c.relationship === "occupiedCities";
      if (MINE.has(c.relationship) && self) {
        out.mine = true;
        if (!out.owner) {
          out.owner = self.name;
          out.ownerId = self.ownerId ?? null;
          out.ally = self.allyTag || out.ally;
          out.source = "header";
        }
      }
    }
    const ic = island && (island.cities || []).find((k) => k && Number(k.id) === id);
    if (ic) {
      out.town = out.town || ic.name || "";
      if (!out.owner && ic.ownerName) {
        out.owner = ic.ownerName;
        out.ownerId = ic.ownerId ?? null;
        out.ally = ic.ownerAllyTag || out.ally;
        out.source = "island";
      }
    }
    for (const r of records) {
      const t = r && r.towns && r.towns[id];
      if (!t) continue;
      out.town = out.town || t.name || "";
      if (out.x == null && t.x != null) {
        out.x = t.x;
        out.y = t.y;
      }
      if (!out.owner) {
        out.owner = r.name;
        out.ownerId = r.ownerId ?? null;
        out.ally = r.allyTag || out.ally;
        out.source = "record";
      }
      break;
    }
    return out;
  }
  function occupationKinds(battles) {
    const k = /* @__PURE__ */ new Set();
    for (const b of battles || []) {
      if (!b || !b.won) continue;
      if (b.kind === "sea") k.add("sea");
      else if (b.kind === "land" && !(b.loot > 0)) k.add("land");
    }
    return ["land", "sea"].filter((x) => k.has(x));
  }

  // src/shared/battles.js
  var battles_exports = {};
  __export(battles_exports, {
    battleKey: () => battleKey,
    cleanup: () => cleanup,
    lootFrom: () => lootFrom,
    lootSplit: () => lootSplit,
    lootTotal: () => lootTotal,
    mergeDetail: () => mergeDetail,
    mergeList: () => mergeList,
    mergeReport: () => mergeReport,
    mySide: () => mySide,
    opponent: () => opponent,
    outcomeOf: () => outcomeOf,
    prune: () => prune,
    sorted: () => sorted,
    tally: () => tally,
    withPlayer: () => withPlayer
  });
  var norm = (s) => String(s ?? "").trim().toLowerCase();
  var battleKey = (b) => `${b.at ?? b.date}|${norm(b.town)}`;
  var findByWhen = (store, r) => Object.values(store.battles).find((b) => b.at === r.at && norm(b.town) === norm(r.town));
  function mergeList(store, rows2, now = Date.now()) {
    let added = 0;
    for (const r of rows2) {
      const k = battleKey(r), old = store.battles[k] || findByWhen(store, r);
      const id = r.id || "", k2 = id ? `id${id}` : k, old2 = store.battles[k2] || old;
      const rec = { ...old2 || { key: k2, firstSeen: now }, key: k2, color: r.color || old2?.color || "", at: r.at, date: r.date, town: r.town || old?.town || "", x: r.x ?? old?.x ?? null, y: r.y ?? old?.y ?? null, rounds: r.rounds ?? old?.rounds ?? 0, owner: r.owner?.name ? r.owner : old?.owner, listType: r.type || old2?.listType || "", kind: old2?.kind || (/sea/i.test(r.type) ? "sea" : /ground|land/i.test(r.type) ? "land" : ""), id: id || old2?.id || "", listSeen: now };
      if (!old2) added++;
      if (old && old.key !== k2) delete store.battles[old.key];
      store.battles[k2] = rec;
    }
    return added;
  }
  function mergeReport(store, rep, now = Date.now()) {
    const old = rep.id && store.battles[`id${rep.id}`] || findByWhen(store, rep) || store.battles[battleKey(rep)], k = old ? old.key : rep.id ? `id${rep.id}` : battleKey(rep);
    store.battles[k] = { ...old || { key: k, firstSeen: now }, key: k, at: rep.at, date: rep.date, town: rep.town || old?.town || "", id: rep.id || old?.id || "", kind: rep.kind || old?.kind || "", title: rep.title, missing: rep.missing, attacker: rep.attacker || old?.attacker || null, defender: rep.defender || old?.defender || null, winners: rep.winners || old?.winners || "", losers: rep.losers || old?.losers || "", result: rep.result?.length ? rep.result : old?.result || [], rounds: rep.rounds || old?.rounds || 0, outcome: rep.outcome?.length ? rep.outcome : old?.outcome || [], loot: rep.loot?.length ? rep.loot : old?.loot || [], detailSeen: now };
    return !old;
  }
  function mySide(b, ownTowns = []) {
    const own = new Set(ownTowns.map(norm));
    if (b.attacker?.town && own.has(norm(b.attacker.town))) return "attacker";
    if (b.defender?.town && own.has(norm(b.defender.town))) return "defender";
    return null;
  }
  function outcomeOf(b, ownTowns = []) {
    if (b.missing) return "missing";
    const me = mySide(b, ownTowns), byColor = b.color === "green" ? "won" : b.color === "red" ? "lost" : "?";
    if (!b.winners && !b.losers) return byColor;
    if (!me) return byColor;
    const name = norm((me === "attacker" ? b.attacker : b.defender)?.name);
    if (b.winners && norm(b.winners) === name) return "won";
    if (b.losers && norm(b.losers) === name) return "lost";
    return byColor;
  }
  var opponent = (b, ownTowns = []) => {
    const me = mySide(b, ownTowns);
    const o = me === "attacker" ? b.defender : me === "defender" ? b.attacker : null;
    return o ? o.name : b.owner?.name || "";
  };
  var sorted = (store) => Object.values(store.battles).sort((a, b) => (b.at || 0) - (a.at || 0));
  var withPlayer = (store, name, ownTowns = []) => {
    const names2 = new Set([].concat(name).map(norm).filter(Boolean));
    return sorted(store).filter((b) => names2.has(norm(opponent(b, ownTowns))) || names2.has(norm(b.attacker?.name)) || names2.has(norm(b.defender?.name)) || names2.has(norm(b.owner?.name)));
  };
  function tally(list, ownTowns = []) {
    const t = { won: 0, lost: 0, draw: 0, missing: 0, "?": 0 };
    for (const b of list) t[outcomeOf(b, ownTowns)]++;
    return t;
  }
  function mergeDetail(store, d) {
    if (d.grid && d.grid.v === 1) d = { ...d, grid: packGrid(d.grid, store.layouts || (store.layouts = {})) };
    const b = store.battles[`id${d.id}`] || Object.values(store.battles).find((x) => x.id === d.id);
    if (!b) return false;
    b.detail = { ...b.detail || {}, [d.round]: { at: d.at, units: d.units, lost: d.lost, morale: d.morale, ...d.def ? { def: d.def } : b.detail?.[d.round]?.def ? { def: b.detail[d.round].def } : {}, ...d.grid ? { grid: d.grid } : b.detail?.[d.round]?.grid ? { grid: b.detail[d.round].grid } : {} } };
    b.rounds = Math.max(b.rounds || 0, d.rounds || 0);
    return true;
  }
  function prune(store, days, now = Date.now()) {
    if (!(days > 0)) return 0;
    let n2 = 0;
    for (const [k, b] of Object.entries(store.battles)) if (!b.keep && b.at && now - b.at > days * 864e5) {
      delete store.battles[k];
      n2++;
    }
    if (n2) cleanup(store);
    return n2;
  }
  function cleanup(store) {
    let n2 = 0;
    for (const [k, b] of Object.entries(store.battles)) {
      if (!b.town) {
        delete store.battles[k];
        n2++;
        continue;
      }
      for (const d of Object.values(b.detail || {})) {
        if (!d.grid || d.grid.v === 4) continue;
        const g = typeof d.grid === "string" ? parseGrid(d.grid) : unpackGrid(d.grid, store.layouts || {});
        if (g && g.v === 1) d.grid = packGrid(g, store.layouts || (store.layouts = {}));
        else delete d.grid;
        n2++;
      }
    }
    if (store.layouts) {
      const used = new Set(Object.values(store.battles).flatMap((b) => Object.values(b.detail || {}).map((d) => d.grid && d.grid.t)));
      for (const id of Object.keys(store.layouts)) if (!used.has(id)) {
        delete store.layouts[id];
        n2++;
      }
    }
    return n2;
  }
  var lootTotal = (b) => (b.loot || []).reduce((n2, l) => n2 + (l.amount || 0), 0);
  function lootFrom(list, town, ownTowns = []) {
    var _a;
    const out = {};
    for (const b of list) {
      if (norm(b.town) !== norm(town.name) || b.x != null && town.x != null && (Number(b.x) !== Number(town.x) || Number(b.y) !== Number(town.y)) || mySide(b, ownTowns) === "defender") continue;
      for (const l of b.loot || []) {
        const r = out[_a = l.res] || (out[_a] = { total: 0, times: 0, at: 0, last: "" });
        r.total += l.amount || 0;
        r.times++;
        if ((b.at || 0) >= r.at) {
          r.at = b.at || 0;
          r.last = b.date || "";
        }
      }
    }
    return out;
  }
  function lootSplit(list, ownTowns = []) {
    const out = { gained: {}, lost: {} };
    for (const b of list) {
      if (!(b.loot || []).length) continue;
      const side3 = mySide(b, ownTowns), to = side3 === "defender" ? out.lost : out.gained;
      for (const l of b.loot) to[l.res || "?"] = (to[l.res || "?"] || 0) + l.amount;
    }
    return out;
  }

  // src/shared/abroad.js
  function abroadTowns({ cities = [], island = null, records = [], battles = [], ownNames = [], moves = [], seen = {}, now = Date.now() } = {}) {
    return (cities || []).filter((c) => c && c.relationship && c.relationship !== "ownCity").map((c) => {
      const t = resolveSpyTarget({ targetId: c.id }, { cities, island, records });
      const occupied = c.relationship === "occupiedCities";
      const how = occupied ? occupationKinds(battles.filter((b) => b.town === (t.town || c.name)).map((b) => ({ kind: b.kind || b.listType, won: outcomeOf(b, ownNames) === "won", loot: lootTotal(b) }))) : [];
      const coming = (moves || []).filter((e) => e.own && !e.hostile && Number(e.to?.id) === Number(c.id) && e.arriveAt > now);
      return {
        id: Number(c.id),
        name: t.town || c.name || `town ${c.id}`,
        x: t.x,
        y: t.y,
        owner: t.owner || seen?.[c.id]?.owner || "",
        ally: t.ally,
        // a reading without rows and without the town's own link is not a reading (dev.76 stored such empties)
        rows: seen?.[c.id]?.rows || [],
        garrison: seen?.[c.id]?.garrison || [],
        readAt: seen?.[c.id] && (seen[c.id].rows?.length || seen[c.id].name) ? seen[c.id].observedAt : null,
        occupied,
        how,
        relationship: c.relationship,
        soldiers: coming.reduce((a, e) => a + (e.soldiers || 0), 0),
        warShips: coming.reduce((a, e) => a + (e.warShips || 0), 0)
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
  }
  function townsTouched(before = [], after = []) {
    const moving = (list) => new Map((list || []).filter((e) => e.own && !e.hostile && e.id && (e.soldiers > 0 || e.warShips > 0)).map((e) => [e.id, e]));
    const old = moving(before), now = moving(after), out = /* @__PURE__ */ new Set();
    const touch = (e) => [e.from?.id, e.to?.id].forEach((id) => {
      if (id) out.add(Number(id));
    });
    for (const [id, e] of now) if (!old.has(id) || !!old.get(id).returning !== !!e.returning) touch(e);
    for (const [id, e] of old) if (!now.has(id)) touch(e);
    return out;
  }
  function byResource(list, goodOf, ownGoods = []) {
    const order = [.../* @__PURE__ */ new Set([...ownGoods.map(Number), 1, 2, 3, 4])];
    const rank = (t) => {
      const i = order.indexOf(Number(goodOf(t)));
      return i < 0 ? order.length : i;
    };
    return [...list].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  }

  // src/shared/advisorAlerts.js
  var advisorAlerts_exports = {};
  __export(advisorAlerts_exports, {
    newAlerts: () => newAlerts
  });
  function newAlerts(prev, next) {
    if (!next) return [];
    return Object.keys(next).filter((k) => next[k].state === "alert" && (!prev || prev[k] !== "alert"));
  }

  // src/shared/armyMap.js
  var armyMap_exports = {};
  __export(armyMap_exports, {
    enemiesByIsland: () => enemiesByIsland,
    forcesByIsland: () => forcesByIsland,
    freeSpot: () => freeSpot
  });
  var xy2 = (s) => {
    const m = /(\d+)\s*:\s*(\d+)/.exec(String(s || ""));
    return m ? `${+m[1]}:${+m[2]}` : null;
  };
  var sum2 = (units) => Object.values(units).reduce((a, n2) => a + n2, 0);
  function forcesByIsland({ own = {}, abroad = [], codeOf = (c) => c } = {}) {
    const out = {};
    const add = (key, stack) => {
      if (key && stack.total > 0) (out[key] || (out[key] = [])).push(stack);
    };
    for (const [id, c] of Object.entries(own)) {
      for (const kind of ["army", "fleet"]) {
        const units = Object.fromEntries(Object.entries(c?.[kind] || {}).filter(([, n2]) => n2 > 0));
        add(xy2(c?.cityIslandCoords), { townId: Number(id), name: c?.cityName || c?.name || `town ${id}`, own: true, kind, units, total: sum2(units) });
      }
    }
    for (const t of abroad) {
      for (const kind of ["army", "fleet"]) {
        const units = {};
        for (const r of (t.rows || []).filter((x) => x.kind === kind)) for (const u of r.units) {
          const code = codeOf(u.css) || u.css;
          units[code] = (units[code] || 0) + u.n;
        }
        add(t.x != null ? `${t.x}:${t.y}` : null, { townId: t.id, name: t.name, own: false, kind, units, total: sum2(units) });
      }
    }
    return out;
  }
  function freeSpot(size, candidates, obstacles) {
    const covered = (c) => obstacles.reduce((a, o) => a + Math.max(0, Math.min(c.x + size.w, o.right) - Math.max(c.x, o.left)) * Math.max(0, Math.min(c.y + size.h, o.bottom) - Math.max(c.y, o.top)), 0);
    let best = candidates[0], least = Infinity;
    for (const c of candidates) {
      const n2 = covered(c);
      if (n2 < least) {
        best = c;
        least = n2;
      }
      if (!n2) break;
    }
    return best;
  }
  function enemiesByIsland(records = []) {
    const out = {};
    for (const rec of records) {
      if (rec?.state !== "enemy" || rec.self) continue;
      const towns = /* @__PURE__ */ new Map();
      const put = (key, town, level) => {
        if (key) towns.set(`${key}|${String(town).toLowerCase()}`, { key, town: { name: String(town), level: level || null } });
      };
      for (const t of rec.ikaMap?.towns || []) put(xy2(t.coords), t.name, t.level);
      for (const t of Object.values(rec.towns || {})) put(t.x != null ? `${t.x}:${t.y}` : null, t.name, t.level);
      for (const { key, town } of towns.values()) {
        const list = out[key] || (out[key] = []);
        let row = list.find((r) => r.name === rec.name);
        if (!row) list.push(row = { name: rec.name, towns: [] });
        row.towns.push(town);
      }
    }
    return out;
  }

  // src/shared/battleSim.js
  var battleSim_exports = {};
  __export(battleSim_exports, {
    deploy: () => deploy,
    predict: () => predict,
    sizeOfLevel: () => sizeOfLevel
  });
  var sizeOfLevel = (level) => {
    const l = Number(level) || 99;
    return l <= 4 ? 0 : l <= 9 ? 1 : l <= 16 ? 2 : l <= 24 ? 3 : 4;
  };
  var SLOTS = { front: [3, 5, 7, 7, 7], range: [3, 5, 7, 7, 7], flank: [0, 2, 4, 6, 6], artillery: [1, 2, 3, 4, 5], air: [1, 1, 1, 1, 1], bomber: [1, 1, 1, 1, 1] };
  var PER_SLOT = {
    s308: [10, 10, 10, 13, 16],
    s303: [30, 30, 30, 40, 50],
    s319: [30, 30, 30, 40, 50],
    s302: [30, 30, 30, 30, 40],
    s315: [30, 30, 30, 30, 40],
    s301: [30, 30, 30, 40, 50],
    s313: [30, 30, 30, 40, 50],
    s304: [7, 7, 7, 10, 12],
    s305: [6, 6, 6, 6, 6],
    s306: [6, 6, 6, 6, 6],
    s307: [6, 6, 6, 6, 6],
    s312: [10, 20, 30, 40, 60],
    s309: [5, 10, 15, 20, 30]
  };
  var LINE_UNITS = { front: ["s308", "s319", "s303"], range: ["s304", "s313", "s301"], flank: ["s302", "s315"], artillery: ["s305", "s306", "s307"], air: ["s312"], bomber: ["s309"] };
  var AMMO = { s301: 5, s313: 3, s304: 3, s306: 5, s305: 3, s312: 4, s309: 2 };
  var TARGETS = { bomber: ["artillery", "range", "front"], air: ["bomber", "air"], artillery: ["front", "flank", "range", "artillery"], range: ["front", "flank", "range", "artillery"], front: ["front", "flank", "range", "artillery"], flank: ["flank", "range", "front", "artillery"] };
  var ORDER2 = ["air", "bomber", "artillery", "range", "front", "flank"];
  var HUMAN = /* @__PURE__ */ new Set(["s301", "s302", "s303", "s304", "s310", "s311", "s313", "s315", "s319"]);
  var COOK = "s310";
  var DOCTOR = "s311";
  var HEAL = 200;
  var DROP = 10;
  var EXTRA = 15;
  var army2 = (counts) => {
    const hp = {}, ammo = {};
    for (const [c, n2] of Object.entries(counts || {})) {
      const s = TNT_UNIT_STATS[c], k = Math.floor(Number(n2)) || 0;
      if (!s || k <= 0) continue;
      hp[c] = k * s.hp;
      if (AMMO[c]) ammo[c] = k * AMMO[c];
    }
    return { hp, ammo, morale: 100 };
  };
  var alive = (a, c) => a.hp[c] > 0 ? Math.ceil(a.hp[c] / TNT_UNIT_STATS[c].hp) : 0;
  var fighters = (a) => Object.keys(a.hp).filter((c) => c !== COOK && c !== DOCTOR && a.hp[c] > 0);
  var totalHp = (a) => fighters(a).reduce((x, c) => x + a.hp[c], 0);
  function deploy(a, size) {
    const lines2 = {}, used = {};
    const place = (line, codes, free) => {
      for (const c of codes) {
        let left = alive(a, c) - (used[c] || 0);
        const per = PER_SLOT[c]?.[size];
        while (free > 0 && left > 0 && per) {
          const n2 = Math.min(per, left);
          lines2[line].push({ c, n: n2 });
          used[c] = (used[c] || 0) + n2;
          left -= n2;
          free--;
        }
      }
      return free;
    };
    for (const line of Object.keys(LINE_UNITS)) {
      lines2[line] = [];
      const free = place(line, LINE_UNITS[line], SLOTS[line][size]);
      if (line === "front" && free > 0) place("front", ["s302", "s315"], free);
    }
    return lines2;
  }
  function volley(me, mine, foe, theirs) {
    const dmg = {};
    for (const line of ORDER2) {
      const target = TARGETS[line].find((l) => theirs[l]?.length);
      if (!target) continue;
      const stacks = theirs[target], there = stacks.reduce((x, s) => x + s.n, 0);
      for (const { c, n: n2 } of mine[line] || []) {
        const s = TNT_UNIT_STATS[c];
        let weapon = s.weapons[s.weapons.length - 1], shooters = n2;
        if (AMMO[c]) {
          const shots = Math.min(n2, me.ammo[c] || 0);
          me.ammo[c] -= shots;
          if (!shots && s.weapons.length < 2) continue;
          if (!shots) weapon = s.weapons[0];
          else shooters = shots;
        }
        if (c === "s307") weapon = s.weapons[0];
        for (const t of stacks) {
          const hit = Math.max(1, weapon[1] - (TNT_UNIT_STATS[t.c]?.armor || 0));
          dmg[t.c] = (dmg[t.c] || 0) + shooters * (t.n / there) * (weapon[2] / 100) * hit;
        }
      }
    }
    return dmg;
  }
  function predict(ours, foes, level, { wall = false, maxRounds = 40 } = {}) {
    const size = sizeOfLevel(level), a = army2(ours), b = army2(foes), a0 = totalHp(a), b0 = totalHp(b);
    const left = (x) => Object.fromEntries(fighters(x).map((c) => [c, alive(x, c)]));
    const done = (x) => !fighters(x).length || x.morale <= 0;
    let rounds = 0;
    while (rounds < maxRounds && !done(a) && !done(b)) {
      rounds++;
      const la = deploy(a, size), lb = deploy(b, size);
      let seen = lb, firing = lb;
      if (wall && rounds <= 2) {
        seen = { ...lb, front: rounds === 1 ? [{ c: "wall", n: SLOTS.front[size] }] : [] };
        firing = { ...lb, front: [] };
      }
      const hitB = volley(a, la, b, seen), hitA = volley(b, firing, a, la);
      const onWall = hitB.wall || 0;
      delete hitB.wall;
      const hpA = totalHp(a), hpB = totalHp(b);
      for (const [x, hits] of [[a, hitA], [b, hitB]]) {
        for (const [c, d] of Object.entries(hits)) x.hp[c] = Math.max(0, x.hp[c] - d);
        let heal = (parseInt(x === a ? ours?.[DOCTOR] : foes?.[DOCTOR]) || 0) * HEAL;
        for (const c of fighters(x)) {
          if (!HUMAN.has(c) || heal <= 0) continue;
          const room = alive(x, c) * TNT_UNIT_STATS[c].hp - x.hp[c], h = Math.min(room, heal);
          x.hp[c] += h;
          heal -= h;
        }
      }
      const lostA = Math.max(0, hpA - totalHp(a)), lostB = Math.max(0, hpB - totalHp(b)) + onWall;
      for (const [x, src, own, other] of [[a, ours, lostA, lostB], [b, foes, lostB, lostA]]) {
        const extra = own > other ? EXTRA : 0;
        x.morale = Math.min(100, x.morale - DROP - extra + (parseInt(src?.[COOK]) || 0));
      }
    }
    const mine = a0 ? totalHp(a) / a0 : 0, theirs = b0 ? totalHp(b) / b0 : 0;
    const outcome = done(b) && !done(a) ? "win" : done(a) && !done(b) ? "lose" : "open";
    const fled = outcome === "win" && !!fighters(b).length || outcome === "lose" && !!fighters(a).length;
    return { outcome, fled, rounds, size, mine, theirs, mineLeft: left(a), theirsLeft: left(b) };
  }

  // src/shared/buildPlan.js
  var buildPlan_exports = {};
  __export(buildPlan_exports, {
    BUILD_RESOURCES: () => BUILD_RESOURCES,
    planBuild: () => planBuild,
    townsInScope: () => townsInScope,
    trainBuilding: () => trainBuilding
  });
  var BUILD_RESOURCES = ["wood", "wine", "marble", "crystal", "sulfur"];
  var trainBuilding = (stats) => stats.req.building === 5 ? "shipyard" : "barracks";
  function townsInScope(cities, cityId, scope) {
    const own = Object.entries(cities || {}).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id: String(id), city: c }));
    if (scope === "empire") return own;
    const here = cities?.[cityId];
    if (scope === "town" || !here) return own.filter((t) => t.id === String(cityId));
    const same4 = (c) => here.islandId && c.islandId ? String(here.islandId) === String(c.islandId) : !!here.cityIslandCoords && here.cityIslandCoords === c.cityIslandCoords;
    return own.filter((t) => t.id === String(cityId) || same4(t.city));
  }
  function planBuild({ wanted, towns, stats, by = "sulfur" }) {
    const state = (towns || []).map((t) => ({
      ...t,
      queueSecs: t.queueSecs || 0,
      done: t.queueSecs || 0,
      left: Object.fromEntries(BUILD_RESOURCES.map((r) => [r, Number.isFinite(t.city?.[r]) ? t.city[r] : 0])),
      citizensLeft: parseInt(t.city?.citizens) || 0,
      units: {},
      cost: {},
      citizens: 0
    }));
    const short = {};
    const codes = Object.keys(wanted || {}).filter((c) => wanted[c] > 0 && stats[c]).sort((a, b) => (stats[b].cost.sulfur || 0) - (stats[a].cost.sulfur || 0));
    for (const code of codes) {
      const req = stats[code].req;
      const eligible = state.filter((t) => t.offer?.[code]);
      let n2 = wanted[code];
      if (!eligible.length) {
        const high = state.some((t) => (buildingLevel(t.city, trainBuilding(stats[code])) || 0) >= req.level);
        short[code] = { n: n2, why: !high ? `needs ${req.buildingName} level ${req.level}` : `no ${req.buildingName} here offers it` };
        continue;
      }
      const of = (t) => t.offer[code];
      const canPay = (t) => t.citizensLeft >= of(t).citizens && Object.entries(of(t).cost).every(([r, v]) => t.left[r] >= v);
      const soonest = (a, b) => a.done + (of(a).secs || 1) - (b.done + (of(b).secs || 1));
      const cheapest = (a, b) => (of(a).cost.sulfur || 0) - (of(b).cost.sulfur || 0) || BUILD_RESOURCES.reduce((x, r) => x + (of(a).cost[r] || 0) - (of(b).cost[r] || 0), 0) || soonest(a, b);
      while (n2 > 0) {
        const t = eligible.filter(canPay).sort(by === "time" ? soonest : cheapest)[0];
        if (!t) break;
        t.units[code] = (t.units[code] || 0) + 1;
        for (const [r, v] of Object.entries(of(t).cost)) {
          t.left[r] -= v;
          t.cost[r] = (t.cost[r] || 0) + v;
        }
        t.citizensLeft -= of(t).citizens;
        t.citizens += of(t).citizens;
        t.done += of(t).secs || 1;
        n2--;
      }
      if (n2 > 0) short[code] = { n: n2, why: "not enough resources or free citizens" };
    }
    const orders = state.filter((t) => Object.keys(t.units).length).map(({ id, units, cost, citizens, queueSecs, done }) => ({ id, units, cost, citizens, queueSecs, doneSecs: done }));
    const total = {};
    for (const o of orders) for (const [r, v] of Object.entries(o.cost)) total[r] = (total[r] || 0) + v;
    return { orders, total, citizens: orders.reduce((a, o) => a + o.citizens, 0), short };
  }

  // src/shared/buildingInfo.js
  var buildingInfo_exports = {};
  __export(buildingInfo_exports, {
    TNT_BUILDING_INFO: () => TNT_BUILDING_INFO
  });
  var RED = (r) => `Cuts the ${r} part of every building cost by 1% per level (max 50%).`;
  var TNT_BUILDING_INFO = Object.freeze({
    townHall: "Houses your citizens: its level sets how many inhabitants the town holds.",
    palace: "Your capital (one per empire). The Governor's Residence does the same job in a colony.",
    palaceColony: "The colony counterpart of the Palace (corruption control of a colony).",
    embassy: "Diplomacy: needed for alliances; its level raises the alliance size.",
    warehouse: "Raises storage capacity and protects part of the goods from plundering.",
    dump: "Extra storage space for resources.",
    port: "Harbour: trade ships load and unload faster.",
    branchOffice: "Trading Post: buy and sell goods with other players.",
    academy: "Holds scientists, who produce research points.",
    museum: "Culture: cultural goods raise satisfaction in your towns.",
    tavern: "Serves wine to the citizens: raises satisfaction.",
    temple: "Priests of the temple raise satisfaction.",
    carpentering: RED("wood"),
    architect: RED("marble"),
    vineyard: RED("wine"),
    optician: RED("crystal glass"),
    fireworker: RED("sulphur"),
    forester: "Raises the wood production of the town.",
    stonemason: "Raises the marble production of the town.",
    winegrower: "Raises the wine production of the town.",
    glassblowing: "Raises the crystal glass production of the town.",
    alchemist: "Raises the sulphur production of the town.",
    wall: "Defence of the town against attacks.",
    barracks: "Trains land units; its level decides which units can be built.",
    safehouse: "Hides spies and defends against enemy spies.",
    workshop: "Upgrades the damage and armour of your units.",
    shipyard: "Builds warships; its level decides which ships can be built."
  });

  // src/shared/cityFacts.js
  var cityFacts_exports = {};
  __export(cityFacts_exports, {
    warehouseSafe: () => warehouseSafe,
    wineOutlook: () => wineOutlook
  });

  // src/shared/resourceInfo.js
  var resourceInfo_exports = {};
  __export(resourceInfo_exports, {
    RESOURCE_KEYS: () => RESOURCE_KEYS,
    TRADEGOOD_KEYS: () => TRADEGOOD_KEYS,
    formatDuration: () => formatDuration,
    groupProduction: () => groupProduction,
    productionPerSecond: () => productionPerSecond,
    resourceFacts: () => resourceFacts
  });
  var RESOURCE_KEYS = ["wood", "wine", "marble", "crystal", "sulfur"];
  var TRADEGOOD_KEYS = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  function productionPerSecond(city, key) {
    if (!city) return null;
    if (key === "wood") return Number.isFinite(city.resourceProduction) ? city.resourceProduction : null;
    if (!Number.isFinite(city.tradegoodProduction)) return null;
    return TRADEGOOD_KEYS[city.producedTradegood] === key ? city.tradegoodProduction : 0;
  }
  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "-";
    const m = Math.floor(seconds / 60);
    if (m < 1) return "<1m";
    const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${mm}m`;
    return `${mm}m`;
  }
  function resourceFacts(city, key, now = Date.now()) {
    const stock = Number.isFinite(city?.[key]) ? city[key] : null;
    const perSec = productionPerSecond(city, key);
    const capacity = Number.isFinite(city?.capacity?.[key]) ? city.capacity[key] : key === "wood" && Number.isFinite(city?.max) ? city.max : null;
    const seenAgo = Number.isFinite(city?.lastUpdate) ? Math.max(0, (now - city.lastUpdate) / 1e3) : null;
    let estimate = null, secondsToFull = null;
    if (stock !== null && perSec !== null && perSec > 0 && seenAgo !== null) {
      estimate = stock + perSec * seenAgo;
      if (capacity !== null) {
        estimate = Math.min(estimate, capacity);
        secondsToFull = Math.max(0, (capacity - estimate) / perSec);
      }
    }
    return {
      stock,
      capacity,
      seenAgo,
      estimate,
      secondsToFull,
      perHour: perSec === null ? null : Math.round(perSec * 3600),
      per24h: perSec === null ? null : Math.round(perSec * 86400),
      produced: perSec !== null && perSec > 0,
      wineSpending: key === "wine" && Number.isFinite(city?.wineSpending) ? city.wineSpending : null
    };
  }
  function groupProduction(entries, maxNames = 3) {
    const groups = [];
    for (const e of entries) {
      const g = groups.find((x) => x.perHour === e.perHour && x.per24h === e.per24h);
      if (g) g.names.push(e.name || "?");
      else groups.push({ names: [e.name || "?"], perHour: e.perHour, per24h: e.per24h });
    }
    const rows2 = groups.map((g) => {
      const shown = g.names.slice(0, maxNames).join(", ") + (g.names.length > maxNames ? " ..." : "");
      return { label: g.names.length > 1 ? `${shown} (x${g.names.length})` : shown, count: g.names.length, perHour: g.perHour, per24h: g.per24h };
    });
    const total = entries.length > 1 ? { perHour: entries.reduce((s, e) => s + (e.perHour || 0), 0), per24h: entries.reduce((s, e) => s + (e.per24h || 0), 0) } : null;
    return { rows: rows2, total };
  }

  // src/shared/cityFacts.js
  function warehouseSafe(city) {
    const list = city?.buildings?.warehouse;
    if (!Array.isArray(list) || !list.length) return null;
    return 100 + 480 * list.reduce((a, b) => a + (Number(b.level) || 0), 0);
  }
  function wineOutlook(city, now = Date.now(), incoming = 0) {
    const f = resourceFacts(city, "wine", now);
    if (!Number.isFinite(f.wineSpending) || f.wineSpending <= 0) return null;
    const prod = f.produced ? f.perHour : 0;
    const net = prod - f.wineSpending;
    const stock0 = f.estimate !== null ? f.estimate : f.stock;
    const stock = Number.isFinite(stock0) ? stock0 + (Number(incoming) || 0) : stock0;
    return { net, stock, use: f.wineSpending, coverHours: Number.isFinite(stock) ? Math.max(0, stock / f.wineSpending) : null, hoursLeft: net < 0 && Number.isFinite(stock) ? Math.max(0, stock / -net) : null };
  }

  // src/shared/cityOrder.js
  var cityOrder_exports = {};
  __export(cityOrder_exports, {
    cleanName: () => cleanName,
    matchCity: () => matchCity,
    mergeOrder: () => mergeOrder,
    moveId: () => moveId,
    ownTownsFirst: () => ownTownsFirst,
    planList: () => planList,
    sortByOrder: () => sortByOrder
  });
  function mergeOrder(saved, currentIds) {
    const current = (currentIds || []).map(String);
    const known4 = new Set(current);
    const out = [];
    for (const id of (Array.isArray(saved) ? saved : []).map(String)) if (known4.has(id) && !out.includes(id)) out.push(id);
    for (const id of current) if (!out.includes(id)) out.push(id);
    return out;
  }
  function sortByOrder(items, order, key = (x) => x) {
    const rank = new Map((order || []).map((id, i) => [String(id), i]));
    const r = (x) => rank.has(String(key(x))) ? rank.get(String(key(x))) : Infinity;
    return items.map((x, i) => [x, i]).sort((a, b) => r(a[0]) - r(b[0]) || a[1] - b[1] || 0).map((p) => p[0]);
  }
  function moveId(order, id, dir) {
    const o = order.map(String), i = o.indexOf(String(id));
    if (i < 0 || o.length < 2) return o;
    const [x] = o.splice(i, 1);
    const j = dir < 0 ? i === 0 ? o.length : i - 1 : i === o.length ? 0 : i + 1;
    o.splice(j, 0, x);
    return o;
  }
  var cleanName = (t) => String(t == null ? "" : t).replace(/\[\s*\d+\s*:\s*\d+\s*\]/g, "").replace(/\s+/g, " ").trim();
  function matchCity(probe, cities) {
    const ids = new Set(cities.map((c) => String(c.id)));
    for (const a of probe.attrs || []) {
      const m = /^(?:city[_-]?)?(\d+)$/i.exec(String(a).trim());
      if (m && ids.has(m[1])) return m[1];
    }
    for (const h of probe.hrefs || []) {
      const m = /(?:^|[?&'"(,\s])(?:cityId|currentCityId|destinationCityId|targetCityId)=(\d+)/i.exec(String(h));
      if (m && ids.has(m[1])) return m[1];
    }
    const byName = /* @__PURE__ */ new Map();
    for (const c of cities) {
      const n2 = cleanName(c.name);
      byName.set(n2, byName.has(n2) ? null : String(c.id));
    }
    for (const t of probe.texts || []) {
      const n2 = cleanName(t);
      if (n2 && byName.get(n2)) return byName.get(n2);
    }
    return null;
  }
  function planList(entryIds, order) {
    const slots = [];
    entryIds.forEach((id, i) => {
      if (id !== null) slots.push(i);
    });
    if (slots.length < 2) return null;
    const seen = new Set(slots.map((i) => entryIds[i]));
    if (seen.size !== slots.length) return null;
    const sorted2 = sortByOrder(slots, order, (i) => entryIds[i]);
    return sorted2.every((v, k) => v === slots[k]) ? null : { slots, sorted: sorted2 };
  }
  function ownTownsFirst(ids, list) {
    const foreign = new Set((list || []).filter((c) => c.relationship && c.relationship !== "ownCity").map((c) => String(c.id)));
    return [...ids.filter((id) => !foreign.has(String(id))), ...ids.filter((id) => foreign.has(String(id)))];
  }

  // src/shared/damage.js
  var damage_exports = {};
  __export(damage_exports, {
    groupMaxDamage: () => groupMaxDamage,
    groupTotals: () => groupTotals,
    unitMaxDamage: () => unitMaxDamage
  });
  var unitMaxDamage = (code) => {
    const s = TNT_UNIT_STATS[code];
    return s && s.weapons.length ? Math.max(...s.weapons.map((w) => w[1])) : 0;
  };
  function groupMaxDamage(counts) {
    const rows2 = Object.entries(counts || {}).map(([code, n2]) => ({ code, n: parseInt(n2) || 0, each: unitMaxDamage(code) })).filter((r) => r.n > 0).map((r) => ({ ...r, sum: r.n * r.each })).sort((a, b) => b.sum - a.sum);
    return { total: rows2.reduce((a, r) => a + r.sum, 0), rows: rows2 };
  }
  function groupTotals(counts) {
    const t = { units: 0, hp: 0, damage: 0, upkeep: 0, citizens: 0, load: 0, cost: {} };
    for (const [code, raw2] of Object.entries(counts || {})) {
      const n2 = parseInt(raw2) || 0, s = TNT_UNIT_STATS[code];
      if (!n2 || !s) continue;
      t.units += n2;
      t.hp += n2 * s.hp;
      t.damage += n2 * unitMaxDamage(code);
      t.upkeep += n2 * (s.upkeep || 0);
      t.citizens += n2 * (s.citizens || 0);
      t.load += n2 * (s.load || 0);
      for (const [res, v] of Object.entries(s.cost || {})) t.cost[res] = (t.cost[res] || 0) + n2 * v;
    }
    return t;
  }

  // src/shared/donationShare.js
  var donationShare_exports = {};
  __export(donationShare_exports, {
    donationShares: () => donationShares,
    formatShare: () => formatShare
  });
  function donationShares(rows2) {
    const total = rows2.reduce((a, r) => a + (Number.isFinite(r.donated) && r.donated > 0 ? r.donated : 0), 0);
    return rows2.map((r) => total > 0 && r.donated > 0 ? r.donated / total * 100 : 0);
  }
  function formatShare(pct2) {
    if (!(pct2 > 0)) return "0%";
    return pct2 < 10 ? `${pct2.toFixed(1)}%` : `${Math.round(pct2)}%`;
  }

  // src/shared/fullForce.js
  var fullForce_exports = {};
  __export(fullForce_exports, {
    BIG_FULL_ARMY: () => BIG_FULL_ARMY,
    BIG_FULL_NAVY: () => BIG_FULL_NAVY,
    FULL_FORCES: () => FULL_FORCES,
    HANDLE_PICTURE: () => HANDLE_PICTURE,
    boxColor: () => boxColor,
    fillFrom: () => fillFrom,
    forceBoxes: () => forceBoxes,
    fullSet: () => fullSet
  });
  var BIG_FULL_ARMY = {
    s308: 112,
    // Steam Giant
    s304: 84,
    // Sulphur Carabineer
    s302: 240,
    // Swordsman
    s305: 30,
    // Mortar
    s312: 60,
    // Gyrocopter
    s309: 30,
    // Balloon-Bombardier
    s310: 40,
    // Cook
    s311: 5
    // Doctor
  };
  var BIG_FULL_NAVY = {
    s216: 35,
    // Steam Ram
    s213: 84,
    // Ballista Ship
    s210: 36,
    // Ram Ship
    s212: 25,
    // Diving Boat
    s219: 6,
    // Balloon Carrier
    s218: 30,
    // Paddle Speedboat
    s220: 3
    // Tender
  };
  var FULL_FORCES = {
    army: { defaults: BIG_FULL_ARMY, setting: "fullArmy", name: "Big Full Army" },
    fleet: { defaults: BIG_FULL_NAVY, setting: "fullNavy", name: "Big Full Navy" }
  };
  function fullSet(own, defaults = BIG_FULL_ARMY) {
    const set = {};
    for (const [c, n2] of Object.entries({ ...defaults, ...own || {} })) if (Math.floor(Number(n2)) > 0) set[c] = Math.floor(Number(n2));
    return set;
  }
  function forceBoxes(counts, set = BIG_FULL_ARMY) {
    const codes = Object.keys(set).filter((c) => set[c] > 0);
    if (!codes.length) return [];
    const have = (c) => Math.max(0, Math.floor(Number(counts?.[c]) || 0));
    const size = codes.reduce((a, c) => a + set[c], 0);
    const full = Math.min(...codes.map((c) => Math.floor(have(c) / set[c])));
    const boxes = [];
    for (let i = 0; i < full; i++) boxes.push({ full: true, units: { ...set }, missing: {}, ratio: 1 });
    const units = {}, missing = {};
    let there = 0;
    for (const c of codes) {
      const n2 = Math.min(set[c], have(c) - full * set[c]);
      if (n2 > 0) {
        units[c] = n2;
        there += n2;
      }
      if (n2 < set[c]) missing[c] = set[c] - n2;
    }
    if (there) boxes.push({ full: false, units, missing, ratio: there / size });
    const extra = {};
    for (const c of Object.keys(counts || {})) {
      const n2 = have(c) - (set[c] > 0 ? full * set[c] + (units[c] || 0) : 0);
      if (n2 > 0) extra[c] = n2;
    }
    if (Object.keys(extra).length) boxes.push({ full: false, extra: true, units: extra, missing: {}, ratio: 0 });
    return boxes;
  }
  function fillFrom(missing, towns) {
    const need2 = Object.values(missing || {}).reduce((a, n3) => a + n3, 0);
    const take = (counts, want) => {
      const units = {};
      for (const [c, n3] of Object.entries(want)) {
        const k = Math.min(n3, Math.max(0, Math.floor(Number(counts?.[c]) || 0)));
        if (k) units[c] = k;
      }
      return units;
    };
    const sum3 = (u) => Object.values(u).reduce((a, n3) => a + n3, 0);
    const each = (towns || []).map((t) => {
      const units = take(t.counts, missing || {});
      return { id: t.id, units, n: sum3(units), counts: t.counts };
    }).filter((t) => t.n > 0).sort((a, b) => b.n - a.n);
    const left = { ...missing || {} }, bySrc = {};
    let n2 = 0;
    for (const t of each) {
      const units = take(t.counts, left);
      if (!sum3(units)) continue;
      bySrc[t.id] = units;
      n2 += sum3(units);
      for (const [c, k] of Object.entries(units)) left[c] -= k;
    }
    return { need: need2, each: each.map(({ id, units, n: n3 }) => ({ id, units, n: n3 })), several: { bySrc, n: n2 } };
  }
  function boxColor(box) {
    return box.full ? "#3fae3f" : box.extra ? "#d9362b" : "#f08c00";
  }
  var HANDLE_PICTURE = { army: "/cdn/all/both/minimized/militaryAdvisor.png) no-repeat center/20px 20px", fleet: "/cdn/all/both/characters/fleet/60x60/ship_ram_faceright.png) no-repeat center/22px 22px" };

  // src/shared/godBonus.js
  var godBonus_exports = {};
  __export(godBonus_exports, {
    liveGodBonus: () => liveGodBonus
  });
  function liveGodBonus(cities, shrine, cityId, kind) {
    const own = cities?.[cityId];
    if (!own) return null;
    const read = (c) => Number.isFinite(c?.productionBonus?.[kind]?.god) && Number.isFinite(c?.productionBonus?.seenAt) ? { pct: c.productionBonus[kind].god, seenAt: c.productionBonus.seenAt } : null;
    const mine = read(own);
    const godOf = (c) => (shrine?.rows || []).find((r) => r.city === c.name)?.god || null;
    const god = godOf(own);
    let best = mine ? { ...mine, own: true } : null;
    if (god) {
      for (const [id, c] of Object.entries(cities)) {
        if (String(id) === String(cityId) || !c || godOf(c) !== god) continue;
        const r = read(c);
        if (r && (!best || r.seenAt > best.seenAt)) best = { ...r, own: false };
      }
    }
    return best;
  }

  // src/shared/icons.js
  var icons_exports = {};
  __export(icons_exports, {
    TNT_ICONS: () => TNT_ICONS,
    cityLabel: () => cityLabel,
    icon: () => icon
  });
  var BASE = "/cdn/all/both/";
  var TNT_ICONS = {
    gold: { src: `${BASE}resources/icon_gold.png`, text: "gold" },
    upkeep: { src: `${BASE}resources/icon_upkeep.png`, text: "upkeep" },
    ambrosia: { src: `${BASE}resources/icon_ambrosia_small.png`, text: "ambrosia" },
    population: { src: `${BASE}resources/icon_population.png`, text: "pop" },
    citizen: { src: `${BASE}resources/icon_citizen.png`, text: "free" },
    scientist: { src: `${BASE}characters/scientist.png`, text: "scientists", h: 18 },
    // portrait like the priest (resources/icon_scientist.png exists but shows nothing useful)
    garrisonLand: { src: `${BASE}advisors/military/bang_soldier.png`, text: "land garrison", h: 18 },
    // from the game's CSS .garrisonLimit
    garrisonSea: { src: `${BASE}advisors/military/bang_ship.png`, text: "sea garrison", h: 18 },
    // .garrisonLimitSea
    priest: { src: `${BASE}characters/templer.png`, text: "priests", h: 18 },
    // portrait from the game's temple CSS (.priests)
    warehouse: { src: `${BASE}buildings/y100/warehouse.png`, text: "warehouse", h: 16 },
    // building picture, small
    safe: { src: "//gf2.geo.gfsrv.net/cdnd8/4ff1b6cc9c251b3b07385d7dba64bc.png", text: "safe", h: 16 },
    // "theft security" picture from the game (Ronny, 2026-12-20); a CDN path, not under /cdn/all/both/
    research: { src: `${BASE}resources/icon_research.png`, text: "research" },
    actionPoints: { src: `${BASE}resources/icon_actionpoints.png`, text: "action points" },
    time: { src: `${BASE}resources/icon_time.png`, text: "time" },
    ship: { src: "https://gf3.geo.gfsrv.net/cdne6/dae19f5400587672a3198c7094c05f.png", text: "transporters", h: 18 },
    // the game's own transporter picture (Ronny, 2026-12-22)
    freighter: { src: "https://gf3.geo.gfsrv.net/cdn81/01887ed2afbd67b07de9561b5e202d.png", text: "freighters", h: 18 },
    // no picture of the game known for satisfaction yet: a plain smiley character
    palm: { src: `${BASE}layout/icon-palm.png`, text: "vacation", h: 16 },
    // vacation marker of the island view (.city.vacation .city_state_icon, Ronny 2026-12-27)
    tavern: { src: `${BASE}buildings/y100/tavern.png`, text: "tavern", h: 16 },
    // building picture, checked 2026-12-23
    happy: { src: `${BASE}smilies/happy.png`, text: "satisfaction", h: 16 }
    // the game's own smiley (same pictures as the Happiness column)
  };
  var attr4 = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  function icon(name, title) {
    const d = TNT_ICONS[name];
    if (!d) return "";
    const t = attr4(title || d.text);
    if (d.char) return `<span title="${t}" style="font-size:13px;line-height:1;vertical-align:middle;">${d.char}</span>`;
    return `<img src="${d.src}" alt="${attr4(d.text)}" title="${t}" style="height:${d.h || 14}px;width:auto;max-width:100%;object-fit:contain;vertical-align:middle;" onerror="this.replaceWith(document.createTextNode(this.alt))">`;
  }
  var GOOD_FILE = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  function cityLabel(city, fallback = "?", plain2 = false) {
    const name = String(city && city.name || fallback);
    const good2 = GOOD_FILE[city && (city.producedTradegood ?? city.tradegood)];
    if (!good2 || plain2) return name;
    return `<img src="${BASE}resources/icon_${good2}.png" alt="" style="height:14px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">${name}`;
  }

  // src/shared/ikaMap.js
  var ikaMap_exports = {};
  __export(ikaMap_exports, {
    API: () => API,
    DEFAULT_LISTS: () => DEFAULT_LISTS,
    LISTS_URL: () => LISTS_URL,
    MULTI_MAX: () => MULTI_MAX,
    citiesMultiUrl: () => citiesMultiUrl,
    donateUrl: () => donateUrl,
    growthMultiUrl: () => growthMultiUrl,
    infoUrl: () => infoUrl,
    lookupHost: () => lookupHost,
    parseCitiesMulti: () => parseCitiesMulti,
    parseGrowth: () => parseGrowth,
    parseGrowthMulti: () => parseGrowthMulti,
    parseInfo: () => parseInfo,
    parseSiteLists: () => parseSiteLists,
    parseWorld: () => parseWorld,
    pointTime: () => pointTime,
    serverFromHost: () => serverFromHost,
    trend: () => trend,
    worldUrl: () => worldUrl
  });
  var DEFAULT_LISTS = {
    servers: { cz: 11, en: 2, us: 42, pl: 31, gr: 16, fr: 15, hu: 18, ae: 41, tr: 40, es: 37, bg: 8 },
    worlds: { cz: [53, 54, 55, 56, 57, 58], en: [68, 69, 70, 71, 72, 73, 74, 75, 301, 302, 303, 304, 305, 401, 402], us: [62, 63], pl: [], gr: [68, 70], fr: [], hu: [], ae: [68], tr: [73, 74, 75, 76], bg: [31, 32], es: [72] }
  };
  var API = "https://api.ika-map.com/v1";
  var LISTS_URL = "https://www.ika-map.com/globalFunctions.js";
  function parseSiteLists(text3) {
    const grab = (name) => {
      const m = new RegExp("export\\s+const\\s+" + name + "\\s*=\\s*\\{([^}]*)\\}").exec(String(text3 || ""));
      return m ? m[1] : null;
    };
    const sv = grab("server"), ww = grab("serverWorlds");
    if (sv == null || ww == null) return null;
    const servers = {}, worlds = {};
    for (const m of sv.matchAll(/['"]?([A-Za-z]+)['"]?\s*:\s*(\d+)/g)) servers[m[1].toLowerCase()] = Number(m[2]);
    for (const m of ww.matchAll(/['"]?([A-Za-z]+)['"]?\s*:\s*\[([^\]]*)\]/g)) worlds[m[1].toLowerCase()] = (m[2].match(/\d+/g) || []).map(Number);
    return Object.keys(servers).length ? { servers, worlds } : null;
  }
  function lookupHost(host, lists) {
    const L = lists || DEFAULT_LISTS;
    const m = /^s(\d+)-([a-z]+)\.ikariam\./i.exec(String(host || ""));
    if (!m) return { why: "host" };
    const code = m[2].toLowerCase(), world = Number(m[1]), server = L.servers[code];
    if (!server) return { why: "server", code, world };
    if (!(L.worlds[code] || []).includes(world)) return { why: "world", code, world };
    return { server, world };
  }
  var serverFromHost = (host, lists) => {
    const r = lookupHost(host, lists);
    return r.why ? null : r;
  };
  var infoUrl = (name, ctx) => `${API}/players/${encodeURIComponent(name)}/info?server=${ctx.server}&world=${ctx.world}`;
  var donateUrl = (name, ctx) => `${API}/players/growth-multiple?server=${ctx.server}&world=${ctx.world}&name=${encodeURIComponent(name)}&scoreType=donations`;
  var MULTI_MAX = 5;
  var names = (list) => list.map((n2) => `&name=${encodeURIComponent(n2)}`).join("");
  var growthMultiUrl = (list, ctx, type = "donations") => `${API}/players/growth-multiple?server=${ctx.server}&world=${ctx.world}${names(list)}&scoreType=${type}`;
  var citiesMultiUrl = (list, ctx) => `${API}/players/cities-multiple?server=${ctx.server}&world=${ctx.world}${names(list)}`;
  var num15 = (v) => Number.isFinite(Number(v)) ? Number(v) : null;
  function parseInfo(json) {
    const d = json && json.ok !== false ? json.data : null;
    if (!d || !Array.isArray(d.cities)) return null;
    return {
      towns: d.cities.map((c) => ({ name: String(c.cityName || ""), coords: String(c.coords || ""), level: num15(c.level), wood: num15(c.resourceLevel), lux: num15(c.tradegoodLevel), good: num15(c.tradegood), islandId: num15(c.islandID) })),
      alliances: (Array.isArray(d.alliances) ? d.alliances : []).map(String),
      nicknames: (Array.isArray(d.nicknames) ? d.nicknames : []).map(String)
    };
  }
  var pointTime = (p) => {
    const [h, mi] = String(p.d?.t || "0:0").split(":");
    return Date.UTC(Number(p.d?.y), Number(p.d?.m) - 1, Number(p.d?.d), Number(h) || 0, Number(mi) || 0);
  };
  function parseGrowth(json) {
    const row = json && json.ok !== false && Array.isArray(json.data) ? json.data[0] : null;
    if (!row || !Array.isArray(row.playerScore)) return null;
    return row.playerScore.map((s) => ({ t: pointTime(s), p: num15(s.p) })).filter((s) => s.p != null && Number.isFinite(s.t)).sort((a, b) => a.t - b.t);
  }
  function trend(points) {
    if (!points || !points.length) return null;
    const DAY = 864e5, last = points[points.length - 1];
    const at = (days) => {
      const t0 = last.t - days * DAY;
      const old = points.filter((s) => s.t <= t0 + DAY / 2);
      return old.length && points[0].t <= t0 + DAY / 2 ? old[old.length - 1] : null;
    };
    const gain = (days) => {
      const o = at(days);
      return o ? last.p - o.p : null;
    };
    let flatFrom = last.t;
    for (let i = points.length - 1; i > 0; i--) {
      if (points[i].p === points[i - 1].p) flatFrom = points[i - 1].t;
      else break;
    }
    return { last: last.p, d7: gain(7), d30: gain(30), flatDays: Math.round((last.t - flatFrom) / DAY), days: Math.round((last.t - points[0].t) / DAY) };
  }
  var worldUrl = (ctx) => `https://api.ika-map.com/v2/world/coords/?server=${ctx.server}&world=${ctx.world}`;
  function parseWorld(json, names2) {
    const data = json && json.ok !== false ? json.data : null;
    if (!data || typeof data !== "object") return null;
    const occupied = [], towns = [], islands = {};
    for (const [k, isl] of Object.entries(data)) {
      const m = /^(\d+):(\d+)$/.exec(k);
      if (!m || !isl || !Array.isArray(isl.d) || !isl.d.length) continue;
      const x = Number(m[1]), y = Number(m[2]);
      occupied.push(x * 100 + y);
      islands[x * 100 + y] = isl.d.map((t) => [String(t.pN || ""), String(t.cN || ""), num15(t.l), String(t.a || ""), String(t.s || "")]);
      const seen = /* @__PURE__ */ new Set();
      for (const t of isl.d) {
        const pn = String(t.pN || "").toLowerCase();
        const id = `${pn}|${t.cN}|${t.l}`;
        if (!names2.has(pn) || seen.has(id)) continue;
        seen.add(id);
        towns.push({ pn, x, y, cn: String(t.cN || ""), l: num15(t.l), a: String(t.a || "") });
      }
    }
    return { occupied, towns, islands };
  }
  function parseGrowthMulti(json) {
    const out = {};
    for (const row of json && json.ok !== false && Array.isArray(json.data) ? json.data : []) {
      if (!row || !Array.isArray(row.playerScore)) continue;
      out[String(row.playerName || "").toLowerCase()] = row.playerScore.map((s) => ({ t: pointTime(s), p: num15(s.p) })).filter((s) => s.p != null && Number.isFinite(s.t)).sort((a, b) => a.t - b.t);
    }
    return out;
  }
  function parseCitiesMulti(json) {
    const out = {};
    for (const row of json && json.ok !== false && Array.isArray(json.data) ? json.data : []) {
      if (!row || !Array.isArray(row.cities)) continue;
      out[String(row.playerName || "").toLowerCase()] = row.cities.map((c) => ({ name: String(c.cityName || ""), coords: String(c.coords || ""), level: num15(c.level), wood: num15(c.resourceLevel), lux: num15(c.tradegoodLevel), good: num15(c.tradegood), islandId: num15(c.islandID) }));
    }
    return out;
  }

  // src/shared/intel.js
  var intel_exports = {};
  __export(intel_exports, {
    STATES: () => STATES,
    donorRating: () => donorRating,
    islandSummary: () => islandSummary,
    mineRating: () => mineRating,
    mineShares: () => mineShares,
    nextState: () => nextState,
    ratingLabel: () => ratingLabel
  });
  var STATES = ["?", "friend", "neutral", "enemy"];
  var nextState = (s) => STATES[(STATES.indexOf(s) + 1) % STATES.length] || "?";
  function mineRating(d) {
    if (!d || !(d.total > 0) || !(d.totalWorkers > 0) || !Number.isFinite(d.workers) || !Number.isFinite(d.amount)) return null;
    const expected = d.total * (d.workers / d.totalWorkers);
    if (!(expected > 0)) return null;
    return { expected, actual: d.amount, ratio: d.amount / expected };
  }
  function ratingLabel(ratio, actual) {
    if (ratio == null) return { label: "unknown", kind: "none" };
    if (!(actual > 0)) return { label: "Freeloader", kind: "bad" };
    if (ratio < 0.35) return { label: "Poor", kind: "bad" };
    if (ratio < 0.8) return { label: "Low", kind: "warn" };
    if (ratio < 1.2) return { label: "Fair", kind: "ok" };
    return { label: "Generous", kind: "great" };
  }
  function donorRating(rec, islandIds = null) {
    const mines = [], unrated = [];
    for (const [key, d] of Object.entries(rec.donations || {})) {
      if (islandIds && !islandIds.has(d.islandId)) continue;
      const r = mineRating(d);
      if (r) mines.push({ key, d, ...r });
      else unrated.push({ key, d });
    }
    const expected = mines.reduce((a, m) => a + m.expected, 0), actual = mines.reduce((a, m) => a + m.actual, 0);
    const ratio = expected > 0 ? actual / expected : null;
    return { ratio, expected, actual, mines, unrated, seen: Object.keys(rec.donations || {}).length, ...ratingLabel(ratio, actual) };
  }
  function mineShares({ d, donors }) {
    const own = d.own ?? donors.find((x) => x.self)?.amount ?? 0;
    const others = donors.filter((x) => !x.self && !(x.seen < d.seen - 6e4));
    const rest = Math.max(0, (d.total || 0) - own - others.reduce((a, x) => a + x.amount, 0));
    return { own, others, rest };
  }
  function islandSummary(recs, islandId) {
    const mines = {};
    for (const kind of ["wood", "tradegood"]) {
      let meta = null;
      const donors = [];
      for (const r of recs) {
        const d = (r.donations || {})[`${islandId}:${kind}`];
        if (!d) continue;
        meta = meta && meta.seen > d.seen ? meta : d;
        const rt = mineRating(d);
        donors.push({ name: r.name, amount: d.amount || 0, workers: d.workers ?? null, self: !!r.self, seen: d.seen, ratio: rt ? rt.ratio : null, expected: rt ? rt.expected : null });
      }
      donors.sort((a, b) => b.amount - a.amount);
      mines[kind] = meta ? { d: meta, donors } : null;
    }
    const players = recs.filter((r) => Object.values(r.towns || {}).some((t) => t.islandId === islandId));
    return { mines, players };
  }

  // src/shared/mapBox.js
  var mapBox_exports = {};
  __export(mapBox_exports, {
    BOX_ORDER: () => BOX_ORDER,
    quarters: () => quarters
  });
  var BOX_ORDER = ["enemy", "friend", "neutral", "?"];
  function quarters(states) {
    const s = BOX_ORDER.filter((k) => states.includes(k));
    if (s.length < 2) return null;
    if (s.length === 2) return [s[0], s[1], s[1], s[0]];
    if (s.length === 3) return [s[0], s[1], s[2], s[0]];
    return s;
  }

  // src/shared/playerTrack.js
  var playerTrack_exports = {};
  __export(playerTrack_exports, {
    HS_MAX: () => HS_MAX,
    LOG_MAX: () => LOG_MAX,
    SCORE_FIELDS: () => SCORE_FIELDS,
    SCORE_MAX: () => SCORE_MAX,
    STATE_STYLE: () => STATE_STYLE,
    awayKind: () => awayKind,
    awayStatus: () => awayStatus,
    describe: () => describe,
    donationList: () => donationList,
    donationPerDay: () => donationPerDay,
    findRecord: () => findRecord,
    idOf: () => idOf,
    islandPlayerRefs: () => islandPlayerRefs,
    islandPlayers: () => islandPlayers,
    mergeRecords: () => mergeRecords,
    mineName: () => mineName,
    newRecord: () => newRecord,
    observeCityView: () => observeCityView,
    observeHighscore: () => observeHighscore,
    observeIsland: () => observeIsland,
    observeMine: () => observeMine,
    observeOccupation: () => observeOccupation,
    observeScores: () => observeScores,
    occupierRefs: () => occupierRefs,
    recKey: () => recKey,
    reconcileRenames: () => reconcileRenames,
    rekey: () => rekey,
    totalDonated: () => totalDonated,
    townList: () => townList,
    townOwnerByName: () => townOwnerByName
  });
  var LOG_MAX = 300;
  var same3 = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
  function newRecord(name, now = Date.now(), ownerId = null) {
    return { name: String(name), ownerId, since: now, towns: {}, donations: {}, log: [] };
  }
  function push(rec, ev) {
    rec.log.push(ev);
    if (rec.log.length > LOG_MAX) rec.log.splice(0, rec.log.length - LOG_MAX);
  }
  function observeIsland(rec, island, now = Date.now()) {
    if (!rec || !island || !Array.isArray(island.cities)) return 0;
    const mine = island.cities.filter((c) => rec.ownerId != null ? c.ownerId != null && String(c.ownerId) === String(rec.ownerId) : same3(c.ownerName, rec.name));
    if (rec.ownerId == null && mine.length && mine[0].ownerId != null) rec.ownerId = mine[0].ownerId;
    const baseline = !Object.keys(rec.towns).length && !rec.log.length;
    if (mine.length && (mine[0].ownerAllyTag !== void 0 || mine[0].ownerAllyId !== void 0)) {
      const tag = mine[0].ownerAllyTag || "", id = mine[0].ownerAllyId ?? 0;
      if (rec.allyId !== void 0 && (rec.allyTag || "") !== tag) {
        push(rec, { t: now, type: "ally", from: rec.allyTag || "", to: tag });
      } else if (rec.allyId === void 0 && tag) push(rec, { t: now, type: "ally", from: null, to: tag, baseline: true });
      rec.allyTag = tag;
      rec.allyId = id;
    }
    let n2 = 0;
    const b = (ev) => baseline ? { ...ev, baseline: true } : ev;
    const seen = /* @__PURE__ */ new Set();
    for (const c of mine) {
      seen.add(String(c.id));
      const old = rec.towns[c.id];
      const cur = { name: c.name, level: c.level, state: c.state || "", plague: !!c.plague, islandId: island.id, islandName: island.name || "", x: island.x ?? null, y: island.y ?? null, seen: now };
      if (!old) {
        push(rec, b({ t: now, type: "town-new", cityId: c.id, town: c.name, level: c.level, islandId: island.id, islandName: cur.islandName }));
        n2++;
      } else {
        if (old.level !== cur.level) {
          push(rec, { t: now, type: "town-level", cityId: c.id, town: c.name, from: old.level, to: cur.level });
          n2++;
        }
        if (!!old.plague !== cur.plague) {
          push(rec, { t: now, type: "town-plague", cityId: c.id, town: c.name, to: cur.plague });
          n2++;
        }
        if ((old.state || "") !== cur.state) {
          push(rec, { t: now, type: "town-state", cityId: c.id, town: c.name, from: old.state || "", to: cur.state });
          n2++;
        }
      }
      rec.towns[c.id] = { ...old, ...cur };
    }
    for (const [id, t] of Object.entries(rec.towns)) {
      if (t.islandId === island.id && !seen.has(id) && !t.lost) {
        push(rec, { t: now, type: "town-lost", cityId: Number(id), town: t.name, level: t.level, islandId: island.id });
        delete rec.towns[id];
        n2++;
      }
    }
    return n2;
  }
  function observeMine(rec, mine, island, now = Date.now()) {
    if (!rec || !mine || !Array.isArray(mine.players)) return 0;
    const ids = [rec.ownerId, rec.avatarId].filter((v) => v != null && v !== "").map(String);
    const isMe = (p) => p.avatarId && ids.length ? ids.includes(String(p.avatarId)) || rec.avatarId == null && same3(p.name, rec.name) : same3(p.name, rec.name);
    const rows2 = mine.players.filter((p) => isMe(p) && Number.isFinite(p.donated));
    if (!rows2.length) return 0;
    const row = rows2[0];
    if (row.avatarId) rec.avatarId = row.avatarId;
    let isWho = false, totalWorkers = 0, workers = 0;
    for (const p of mine.players) {
      if (String(p.name || "").trim() || p.avatarId) isWho = isMe(p);
      const w = Number.isFinite(p.workers) ? p.workers : 0;
      totalWorkers += w;
      if (isWho) workers += w;
    }
    const key = `${island?.id ?? 0}:${mine.kind}`;
    const old = rec.donations[key];
    const cur = {
      amount: row.donated,
      workers: workers || (row.workers ?? null),
      totalWorkers: totalWorkers || null,
      level: mine.level ?? null,
      islandId: island?.id ?? null,
      islandName: island?.name || "",
      x: island?.x ?? null,
      y: island?.y ?? null,
      good: island?.tradegoodType ?? null,
      kind: mine.kind,
      seen: now,
      // what the whole island put in, and what the viewing account itself donated: to compare (not logged as changes)
      total: mine.players.reduce((a, p) => a + (Number.isFinite(p.donated) ? p.donated : 0), 0),
      own: mine.players.filter((p) => p.own).reduce((a, p) => a + (Number.isFinite(p.donated) ? p.donated : 0), 0)
    };
    let n2 = 0;
    if (!old || old.amount !== cur.amount) {
      push(rec, { t: now, type: "donation", kind: mine.kind, islandId: cur.islandId, islandName: cur.islandName, from: old ? old.amount : null, to: cur.amount, ...old ? {} : { baseline: true } });
      n2++;
    }
    rec.donations[key] = cur;
    return n2;
  }
  function donationPerDay(rec) {
    const days = /* @__PURE__ */ new Map();
    for (const e of rec.log) {
      if (e.type !== "donation" || e.baseline || e.from == null) continue;
      const day = new Date(e.t).toISOString().slice(0, 10);
      days.set(day, (days.get(day) || 0) + (e.to - e.from));
    }
    return [...days].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([day, delta]) => ({ day, delta }));
  }
  function mineName(d) {
    return d.kind === "wood" ? "Saw Mill" : { 1: "Vineyard (wine)", 2: "Quarry (marble)", 3: "Crystal mine", 4: "Sulphur pit" }[d.good] || "Luxury mine";
  }
  function donationList(rec) {
    return Object.values(rec.donations).sort((a, b) => (b.amount || 0) - (a.amount || 0));
  }
  function totalDonated(rec) {
    return Object.values(rec.donations).reduce((a, d) => a + (d.amount || 0), 0);
  }
  function awayKind(state) {
    const s = String(state || "").toLowerCase();
    return /vac/.test(s) ? "vacation" : /inact/.test(s) ? "inactive" : null;
  }
  function awayStatus(rec) {
    const towns = Object.values(rec && rec.towns || {});
    if (!towns.length) return null;
    const seen = Math.max(...towns.map((t) => t.seen || 0));
    const fresh = towns.filter((t) => (t.seen || 0) === seen);
    const kinds = fresh.map((t) => awayKind(t.state)).filter(Boolean);
    if (!kinds.length) return null;
    const kind = kinds.includes("vacation") ? "vacation" : "inactive";
    const ev = (rec.log || []).filter((e) => e.type === "town-state").sort((x, y) => x.t - y.t);
    const lastNormal = ev.filter((e) => !awayKind(e.to)).pop();
    const run = ev.filter((e) => awayKind(e.to) && (!lastNormal || e.t > lastNormal.t));
    return { kind, towns: towns.length, of: towns.length, since: run.length ? run[0].t : null, seen };
  }
  function townList(rec) {
    return Object.entries(rec.towns).map(([id, t]) => ({ id: Number(id), ...t })).sort((a, b) => (b.level || 0) - (a.level || 0));
  }
  function observeCityView(rec, view, now = Date.now()) {
    var _a;
    if (!rec || !view || !view.city || !Array.isArray(view.buildings) || !view.buildings.length || !(view.city.ownerId != null && idOf(rec) ? String(view.city.ownerId) === idOf(rec) : same3(view.city.ownerName, rec.name))) return 0;
    const id = view.city.id;
    if (id == null) return 0;
    const t = (_a = rec.towns)[id] || (_a[id] = { name: view.city.name || "", level: null, state: "", islandId: view.city.islandId ?? null, islandName: view.city.islandName || "", x: view.city.islandX ?? null, y: view.city.islandY ?? null, seen: now });
    const prev = t.buildings || null;
    const cur = {};
    for (const b of view.buildings) if (b.type && Number.isFinite(b.level)) cur[b.type] = { name: b.name || b.type, level: Math.max(cur[b.type]?.level || 0, b.level) };
    let changed = 0;
    if (prev) for (const [type, c] of Object.entries(cur)) {
      const was = prev[type] ? prev[type].level : 0;
      if (c.level !== was) {
        push(rec, { t: now, type: "building", city: id, town: t.name, name: c.name, from: prev[type] ? was : null, to: c.level });
        changed++;
      }
    }
    t.buildings = cur;
    t.bseen = now;
    return changed + (prev ? 0 : 1);
  }
  function describe(e) {
    const num16 = (v) => v == null ? "?" : Number(v).toLocaleString("en-US");
    switch (e.type) {
      case "town-new":
        return `${e.baseline ? "Known town" : "New town"} ${e.town} (level ${e.level ?? "?"}) on ${e.islandName || "island " + e.islandId}`;
      case "town-lost":
        return `Town ${e.town} (level ${e.level ?? "?"}) is gone from ${"island " + e.islandId}`;
      case "town-level":
        return `${e.town}: level ${e.from ?? "?"} to ${e.to ?? "?"}`;
      case "town-state":
        return `${e.town}: status ${e.from || "normal"} to ${e.to || "normal"}`;
      case "donation":
        return e.baseline || e.from == null ? `Donated ${num16(e.to)} to the ${e.kind === "wood" ? "sawmill" : "luxury mine"} (first seen)` : `Donated +${num16(e.to - e.from)} to the ${e.kind === "wood" ? "sawmill" : "luxury mine"} (total ${num16(e.to)})`;
      case "score":
        return e.baseline || e.from == null ? `Points ${num16(e.to)} (first seen)` : `Points ${e.to >= e.from ? "+" : ""}${num16(e.to - e.from)} (now ${num16(e.to)})`;
      case "building":
        return e.from == null ? `${e.town}: ${e.name} built (level ${e.to})` : `${e.town}: ${e.name} level ${e.from} to ${e.to}`;
      case "ally":
        return e.from == null ? `Alliance ${e.to}` : `Alliance ${e.from || "none"} to ${e.to || "none"}`;
      case "rename":
        return `Changed name from ${e.from} to ${e.to}`;
      case "town-plague":
        return `${e.town}: plague ${e.to ? "broke out" : "is over"}`;
      default:
        return e.type;
    }
  }
  function islandPlayers(island, ownCityIds = []) {
    const own = new Set(ownCityIds.map(Number)), out = /* @__PURE__ */ new Map();
    const add = (n2) => {
      const name = String(n2 || "").trim();
      if (name) out.set(name.toLowerCase(), name);
    };
    for (const c of island?.cities || []) if (!own.has(Number(c.id))) add(c.ownerName);
    for (const p of island?.mine?.players || []) if (!p.own) add(p.name);
    return [...out.values()];
  }
  function islandPlayerRefs(island, ownCityIds = []) {
    const own = new Set(ownCityIds.map(Number)), out = [], seenId = /* @__PURE__ */ new Set(), seenName = /* @__PURE__ */ new Set();
    const add = (id, n2, kind) => {
      const name = String(n2 || "").trim();
      if (!name) return;
      const hasId = id != null && id !== "" && id !== 0 && id !== "0";
      if (hasId && seenId.has(String(id)) || seenName.has(lower(name))) return;
      if (hasId) seenId.add(String(id));
      seenName.add(lower(name));
      out.push({ id: hasId ? String(id) : null, name, kind });
    };
    for (const c of island?.cities || []) if (!own.has(Number(c.id))) add(c.ownerId, c.ownerName, "owner");
    for (const p of island?.mine?.players || []) if (!p.own) add(p.avatarId, p.name, "avatar");
    return out;
  }
  function occupierRefs(island) {
    const out = [];
    for (const c of island?.cities || []) {
      for (const [how, o] of [["occupation", c && c.occupier], ["blockade", c && c.blocker]]) {
        if (!o || !o.name && !o.id) continue;
        const hasId = o.id != null && o.id !== "" && o.id !== 0 && o.id !== "0";
        out.push({ id: hasId ? String(o.id) : null, name: String(o.name || "").trim(), kind: "occupier", how, town: c.name || "", townId: c.id, owner: c.ownerName || "", ownerId: c.ownerId ?? null, allyTag: o.allyTag || "" });
      }
    }
    return out;
  }
  function observeOccupation(rec, island, now = Date.now()) {
    if (!rec || !island) return 0;
    const map = rec.occupies || (rec.occupies = {}), mine = /* @__PURE__ */ new Set();
    let n2 = 0;
    for (const ref of occupierRefs(island)) {
      const same4 = ref.id && idOf(rec) ? ref.id === idOf(rec) : lower(ref.name) === lower(rec.name);
      if (!same4) continue;
      const k = (ref.how === "blockade" ? "b" : "") + ref.townId;
      mine.add(k);
      const old = map[k];
      if (!old || old.owner !== ref.owner) n2++;
      map[k] = { how: ref.how, town: ref.town, owner: ref.owner, ownerId: ref.ownerId, islandId: island.id, islandName: island.name, x: island.x, y: island.y, since: old ? old.since : now, seen: now };
    }
    for (const [tid, t] of Object.entries(map)) if (t.islandId === island.id && !mine.has(tid)) {
      delete map[tid];
      n2++;
    }
    if (!Object.keys(map).length) delete rec.occupies;
    return n2;
  }
  function townOwnerByName(records, island, townName) {
    const t = lower(townName);
    if (!t) return null;
    const found = /* @__PURE__ */ new Map();
    for (const c of island?.cities || []) if (lower(c.name) === t && c.ownerName) found.set(c.ownerId != null ? "i" + c.ownerId : "n" + lower(c.ownerName), { id: c.ownerId != null ? String(c.ownerId) : null, name: c.ownerName });
    if (!found.size) {
      for (const r of Object.values(records || {})) if (Object.values(r.towns || {}).some((x) => lower(x.name) === t)) found.set(idOf(r) ? "i" + idOf(r) : "n" + lower(r.name), { id: idOf(r), name: r.name });
    }
    return found.size === 1 ? [...found.values()][0] : null;
  }
  var SCORE_MAX = 120;
  function observeScores(rec, d, now = Date.now()) {
    if (!rec || !d || ![d.score, d.builders, d.research, d.army, d.gold].some((v) => Number.isFinite(v))) return 0;
    const cur = { t: now, score: d.score ?? null, builders: d.builders ?? null, research: d.research ?? null, army: d.army ?? null, gold: d.gold ?? null };
    const list = rec.scores || (rec.scores = []);
    const last = list[list.length - 1];
    if (d.allyName != null) rec.allyName = d.allyName;
    if (last && ["score", "builders", "research", "army", "gold"].every((k) => last[k] === cur[k])) {
      last.seen = now;
      return 0;
    }
    list.push(cur);
    if (list.length > SCORE_MAX) list.splice(0, list.length - SCORE_MAX);
    push(rec, { t: now, type: "score", from: last ? last.score : null, to: cur.score, ...last ? {} : { baseline: true } });
    return 1;
  }
  var SCORE_FIELDS = [["score", "Points"], ["builders", "Master builders"], ["research", "Scientists"], ["army", "Military"], ["gold", "Gold stock"]];
  var HS_MAX = 200;
  function observeHighscore(rec, d, now = Date.now()) {
    var _a, _b;
    if (!rec || !d || !Array.isArray(d.rows)) return 0;
    const row = d.rows.find((r) => same3(r.name, rec.name));
    if (!row) return 0;
    rec.highscore || (rec.highscore = {});
    rec.hsLabels || (rec.hsLabels = {});
    rec.hsLabels[d.category] = d.label;
    const list = (_a = rec.highscore)[_b = d.category] || (_a[_b] = []);
    const last = list[list.length - 1];
    if (row.ally && row.ally !== rec.allyTag && rec.allyId === void 0) rec.allyTag = rec.allyTag || row.ally;
    if (last && last.pos === row.pos && last.points === row.points) {
      last.seen = now;
      return 0;
    }
    list.push({ t: now, pos: row.pos, points: row.points });
    if (list.length > HS_MAX) list.splice(0, list.length - HS_MAX);
    return 1;
  }
  var lower = (n2) => String(n2 ?? "").trim().toLowerCase();
  var idOf = (rec) => {
    const v = rec && (rec.ownerId ?? rec.avatarId);
    return v == null || v === "" || v === 0 || v === "0" ? null : String(v);
  };
  var recKey = (rec) => {
    const id = idOf(rec);
    return id ? "id:" + id : "name:" + lower(rec && rec.name);
  };
  var hasName = (rec, n2) => lower(rec.name) === n2 || (rec.aliases || []).some((a) => lower(a) === n2);
  function findRecord(players, { id = null, name = null } = {}) {
    if (id != null && id !== "") {
      const sid = String(id);
      if (players["id:" + sid]) return players["id:" + sid];
      const r = Object.values(players).find((x) => String(x.ownerId ?? "") === sid || String(x.avatarId ?? "") === sid);
      if (r) return r;
    }
    const n2 = lower(name);
    if (!n2) return null;
    return players["name:" + n2] || Object.values(players).find((r) => hasName(r, n2)) || null;
  }
  var mergeLists = (a = [], b = [], max = 1e9) => {
    const m = /* @__PURE__ */ new Map();
    [...a, ...b].forEach((e) => {
      if (!m.has(e.t)) m.set(e.t, e);
    });
    return [...m.values()].sort((x, y) => x.t - y.t).slice(-max);
  };
  function mergeRecords(target, source) {
    target.since = Math.min(target.since ?? Infinity, source.since ?? Infinity);
    for (const [id, t] of Object.entries(source.towns || {})) {
      const have = target.towns[id];
      if (!have) {
        target.towns[id] = t;
        continue;
      }
      const town = (t.seen || 0) > (have.seen || 0) ? { ...have, ...t } : { ...t, ...have };
      const inside = (t.bseen || 0) > (have.bseen || 0) ? t : have;
      if (inside.buildings) {
        town.buildings = inside.buildings;
        town.bseen = inside.bseen;
      }
      target.towns[id] = town;
    }
    for (const [k, d] of Object.entries(source.donations || {})) if (!target.donations[k] || (d.seen || 0) > (target.donations[k].seen || 0)) target.donations[k] = d;
    target.log = mergeLists(target.log, source.log, LOG_MAX);
    if (source.scores || target.scores) target.scores = mergeLists(target.scores, source.scores, SCORE_MAX);
    if (source.highscore) {
      target.highscore || (target.highscore = {});
      target.hsLabels || (target.hsLabels = {});
      for (const [c, list] of Object.entries(source.highscore)) target.highscore[c] = mergeLists(target.highscore[c], list, HS_MAX);
      Object.assign(target.hsLabels, { ...source.hsLabels || {}, ...target.hsLabels });
    }
    for (const f of ["ownerId", "avatarId", "allyTag", "allyId"]) if (target[f] === void 0 || target[f] === null) {
      if (source[f] !== void 0) target[f] = source[f];
    }
    if (source.self) target.self = true;
    if (source.mapHidden) target.mapHidden = true;
    if (!source.auto) target.auto = false;
    if (!target.state && source.state) target.state = source.state;
    if (!target.ikaMap && source.ikaMap) target.ikaMap = source.ikaMap;
    target.aliases = [.../* @__PURE__ */ new Set([...target.aliases || [], ...source.aliases || [], source.name])].filter((n2) => n2 && n2 !== target.name);
    return target;
  }
  function rekey(players, now = Date.now()) {
    const groups = /* @__PURE__ */ new Map();
    for (const r of Object.values(players)) {
      const k = recKey(r);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    for (const [k, g] of [...groups]) {
      if (!k.startsWith("name:")) continue;
      const nm = k.slice(5), host = [...groups].find(([k2, g2]) => k2.startsWith("id:") && g2.some((r) => hasName(r, nm)));
      if (host) {
        host[1].push(...g);
        groups.delete(k);
      }
    }
    const out = {}, done = [];
    for (const [, g] of groups) {
      const list = [...g].sort((a, b) => (a.since || 0) - (b.since || 0)), target = list[0], oldName = target.name;
      if (list.length > 1) {
        const withId = list.filter(idOf), pick = [...withId.length ? withId : list].sort((a, b) => (b.since || 0) - (a.since || 0))[0];
        for (const r of list.slice(1)) mergeRecords(target, r);
        target.name = pick.name;
        if (lower(oldName) !== lower(pick.name)) {
          target.log.push({ t: now, type: "rename", from: oldName, to: pick.name });
          target.aliases = [.../* @__PURE__ */ new Set([...target.aliases || [], oldName])];
        }
        target.aliases = (target.aliases || []).filter((n2) => lower(n2) !== lower(target.name));
        done.push({ from: oldName, to: target.name, merged: list.length - 1 });
      }
      out[recKey(target)] = target;
    }
    for (const k of Object.keys(players)) delete players[k];
    Object.assign(players, out);
    return done;
  }
  function reconcileRenames(players, pairs, now = Date.now()) {
    const done = [];
    for (const [id, name, kind] of pairs || []) {
      const nk = lower(name);
      if (!id || !nk) continue;
      const field = kind === "avatar" ? "avatarId" : "ownerId", sid = String(id);
      let rec = findRecord(players, { id });
      if (rec && rec[field] == null) rec[field] = id;
      if (!rec) {
        rec = players["name:" + nk];
        if (rec) rec[field] = id;
      }
      if (!rec) continue;
      const dup = players["name:" + nk];
      if (dup && dup !== rec) {
        mergeRecords(rec, dup);
        delete players["name:" + nk];
        done.push({ from: dup.name, to: rec.name, merged: 1 });
      }
      if (lower(rec.name) !== nk) {
        const oldName = rec.name;
        rec.name = String(name).trim();
        rec.log.push({ t: now, type: "rename", from: oldName, to: rec.name });
        rec.aliases = [.../* @__PURE__ */ new Set([...rec.aliases || [], oldName])].filter((n2) => lower(n2) !== nk);
        done.push({ from: oldName, to: rec.name, merged: 0 });
      }
    }
    done.push(...rekey(players, now));
    return done;
  }
  var STATE_STYLE = { "?": { c: "#8a7a5a", bg: "#EFE6CC", t: "?" }, friend: { c: "#1d7a1d", bg: "#DDF0D0", t: "friend" }, neutral: { c: "#5d6670", bg: "#E4E7EA", t: "neutral" }, enemy: { c: "#b52a2a", bg: "#F6D6D2", t: "enemy" } };

  // src/shared/queueOrder.js
  var queueOrder_exports = {};
  __export(queueOrder_exports, {
    queuePlaces: () => queuePlaces
  });
  var queuePlaces = (items, buildings) => items.flatMap((q, i) => buildings.some((b) => String(q.position) === String(b.position) && (q.level == null || typeof b.level !== "number" || q.level > b.level + (b.underConstruction ? 1 : 0))) ? [i + 1] : []);

  // src/shared/researchPlan.js
  var researchPlan_exports = {};
  __export(researchPlan_exports, {
    researchPlan: () => researchPlan
  });
  function researchPlan(id, flags, tree, points = 0, perHour = 0) {
    const missing = [], seen = /* @__PURE__ */ new Set();
    let unknown = 0;
    const walk = (rid) => {
      if (seen.has(rid)) return;
      seen.add(rid);
      const r = tree[rid];
      if (!r) return;
      const f = flags?.[rid];
      if (f === true) return;
      if (f === void 0) {
        unknown++;
        return;
      }
      (r.req || []).forEach(walk);
      missing.push(Number(rid));
    };
    walk(String(id));
    const costs = missing.map((m) => tree[m]?.cost);
    const total = costs.reduce((a, c) => a + (c || 0), 0);
    const remaining = Math.max(0, total - (points || 0));
    return { missing, points: total, unknownCost: costs.some((c) => c === null || c === void 0), unknown, hours: perHour > 0 ? remaining / perHour : null };
  }

  // src/shared/savedMessages.js
  var savedMessages_exports = {};
  __export(savedMessages_exports, {
    addSaved: () => addSaved,
    formatMessages: () => formatMessages,
    messageKey: () => messageKey,
    normalizeMessage: () => normalizeMessage,
    removeSaved: () => removeSaved,
    savedKeys: () => savedKeys
  });
  var MAX_BODY = 5e3;
  var MAX_FIELD = 300;
  var MAX_ITEMS = 500;
  var clean2 = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
  function messageKey(m) {
    const s = [m.sender, m.subject, m.town, m.date].map((v) => clean2(v, MAX_FIELD).toLowerCase()).join("|");
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function normalizeMessage(m) {
    const body = String(m.body == null ? "" : m.body).replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_BODY);
    const out = { sender: clean2(m.sender, MAX_FIELD), subject: clean2(m.subject, MAX_FIELD), town: clean2(m.town, MAX_FIELD), date: clean2(m.date, MAX_FIELD), body };
    out.key = messageKey(out);
    return out;
  }
  function addSaved(list, msgs, now = Date.now()) {
    const out = Array.isArray(list) ? list.slice() : [];
    let added = 0;
    msgs.forEach((raw2) => {
      const m = normalizeMessage(raw2);
      if (!m.sender && !m.subject && !m.date) return;
      const i = out.findIndex((x) => x.key === m.key);
      if (i >= 0) {
        if (!out[i].body && m.body) out[i] = { ...out[i], body: m.body };
        return;
      }
      out.push({ ...m, savedAt: now });
      added++;
    });
    return { list: out.slice(-MAX_ITEMS), added };
  }
  var removeSaved = (list, key) => (Array.isArray(list) ? list : []).filter((x) => x.key !== key);
  var savedKeys = (list) => new Set((Array.isArray(list) ? list : []).map((x) => x.key));
  function formatMessages(list) {
    const line = "------------------------------------------------------------";
    return (Array.isArray(list) ? list : []).map((m) => [
      `From:    ${m.sender || "-"}`,
      `Subject: ${m.subject || "-"}`,
      `Town:    ${m.town || "-"}`,
      `Date:    ${m.date || "-"}`,
      "",
      m.body || "(no text)"
    ].join("\n")).join(`

${line}

`);
  }

  // src/shared/shipMath.js
  var shipMath_exports = {};
  __export(shipMath_exports, {
    checkCargo: () => checkCargo,
    fitShips: () => fitShips,
    leavesTooLittle: () => leavesTooLittle,
    loadingSeconds: () => loadingSeconds,
    planFleet: () => planFleet,
    planShipment: () => planShipment,
    reserveOf: () => reserveOf,
    roundShips: () => roundShips,
    trimMainToFleet: () => trimMainToFleet
  });
  function reserveOf(src, reserves) {
    const items = [];
    const r = reserves || {};
    if (r.fixed?.on) items.push({ key: "fixed", value: Math.max(0, Number(r.fixed.value) || 0) });
    if (r.pct?.on) items.push({ key: "pct", value: (Number(src.capacity) || 0) * Math.max(0, Number(r.pct.value) || 0) / 100 });
    if (r.hours?.on) items.push({ key: "hours", value: (Number(src.use) || 0) * Math.max(0, Number(r.hours.value) || 0) });
    if (r.queue?.on) items.push({ key: "queue", value: Math.max(0, Number(src.queue) || 0) });
    if (r.safe?.on) items.push({ key: "safe", value: Math.max(0, Number(src.safe) || 0) });
    let reserve = 0, bindKey = null;
    for (const it of items) if (it.value > reserve) {
      reserve = it.value;
      bindKey = it.key;
    }
    return { items, reserve: Math.min(reserve, Math.max(0, Number(src.stock) || 0)), bindKey };
  }
  function roundShips(ratio, rounding) {
    if (!(ratio > 0)) return 0;
    if (rounding === "up") return Math.ceil(ratio - 1e-9);
    if (rounding === "down") return Math.floor(ratio + 1e-9);
    return Math.round(ratio);
  }
  function planShipment({ mode, p = {}, rounding = "nearest", shipCap = 500, freeShips = 0, src, dst, reserves, extras = [] }) {
    const cap = shipCap > 0 ? shipCap : 500;
    const res = reserveOf(src, reserves);
    const stock = Math.max(0, Number(src.stock) || 0);
    const avail = Math.max(0, stock - res.reserve);
    const extraGoods = {};
    let extraTotal = 0;
    for (const e of extras) {
      const r = reserveOf(e.src, reserves);
      const can = Math.max(0, (Number(e.src.stock) || 0) - r.reserve);
      const v = Math.max(0, Math.min(Math.floor(Number(e.amount) || 0), Math.floor(can)));
      if (v > 0) {
        extraGoods[e.key] = v;
        extraTotal += v;
      }
    }
    const free = Math.max(0, Math.floor(freeShips) || 0);
    const maxByGoods = Math.floor((avail + extraTotal) / cap);
    const maxShips = Math.max(0, Math.min(free, maxByGoods));
    const space = Math.max(0, (Number(dst.capacity) || 0) - (Number(dst.stock) || 0));
    let want = 0;
    if (mode === "ships") want = Math.max(0, Math.floor(Number(p.ships) || 0)) * cap;
    else if (mode === "quick") want = p.quickPct === "last" ? Math.max(0, Number(p.lastShips) || 0) * cap : maxShips * cap * (Number(p.quickPct) || 0) / 100;
    else if (mode === "all") want = maxShips * cap;
    else if (mode === "fill") want = space;
    else if (mode === "keep") want = Math.max(0, stock - Math.max(0, Number(p.keep) || 0));
    const additive = mode === "ships" || mode === "fill" || mode === "keep";
    const wantTotal = additive ? want + extraTotal : want;
    const ratio = wantTotal / cap;
    let n2 = mode === "ships" ? extraTotal > 0 ? Math.ceil(ratio - 1e-9) : Math.floor(ratio + 1e-9) : roundShips(ratio, rounding);
    n2 = Math.max(n2, Math.ceil(extraTotal / cap - 1e-9));
    let cappedBy = null;
    if (n2 > maxShips) {
      cappedBy = free < maxByGoods ? "free ships" : "reserve / stock";
      n2 = maxShips;
    }
    n2 = Math.max(0, n2);
    const mainGoods = Math.max(0, Math.min(Math.floor(avail), n2 * cap - extraTotal, mode === "ships" ? want : Infinity));
    const carried = mainGoods + extraTotal;
    return {
      ...res,
      avail,
      maxByGoods,
      maxShips,
      space,
      want,
      wantTotal,
      ratio,
      n: n2,
      cappedBy,
      goods: carried,
      mainGoods,
      extraGoods,
      extraTotal,
      room: Math.max(0, n2 * cap - carried),
      fits: extraTotal <= n2 * cap,
      srcAfter: stock - mainGoods,
      dstAfter: (Number(dst.stock) || 0) + mainGoods,
      wasted: Math.max(0, mainGoods - space),
      leftover: n2 * cap - wantTotal
    };
  }
  function leavesTooLittle(srcAfter, usePerHour, hours = 1) {
    return usePerHour > 0 && srcAfter / usePerHour < hours;
  }
  function fitShips({ total, freighters = 0, shipCap = 500, freighterCap = 5e4, rounding = "nearest" }) {
    return roundShips(Math.max(0, total - freighters * freighterCap) / (shipCap > 0 ? shipCap : 500), rounding);
  }
  function planFleet({ total, freeShips = 0, freeFreighters = 0, shipCap = 500, freighterCap = 5e4, rounding = "nearest", onlyFull = false }) {
    const t = Math.max(0, total);
    const F = freighterCap > 0 ? Math.min(freeFreighters, Math.floor(t / freighterCap + 1e-9)) : 0;
    if (onlyFull && freeFreighters > 0 && t > 0) return { S: 0, F: Math.max(1, F) };
    let S = roundShips(Math.max(0, t - F * freighterCap) / (shipCap > 0 ? shipCap : 500), rounding);
    let f = F;
    if (S > freeShips && f < freeFreighters) {
      f++;
      S = roundShips(Math.max(0, t - f * freighterCap) / shipCap, rounding);
    }
    return { S: Math.min(S, freeShips), F: f };
  }
  function checkCargo({ cargo, facts, reserves, ships = 0, freighters = 0, shipCap = 500, freighterCap = 5e4, freeShips = 0, freeFreighters = 0 }) {
    const items = [];
    let total = 0;
    for (const [key, typedRaw] of Object.entries(cargo || {})) {
      const f = facts[key];
      if (!f) continue;
      const typed = Math.max(0, Math.floor(Number(typedRaw) || 0));
      const can = Math.max(0, Math.floor((Number(f.src.stock) || 0) - reserveOf(f.src, reserves).reserve));
      const amount2 = Math.min(typed, can);
      const space = Math.max(0, (Number(f.dst.capacity) || 0) - (Number(f.dst.stock) || 0));
      items.push({ key, typed, amount: amount2, can, space, dstAfter: (Number(f.dst.stock) || 0) + amount2, wasted: Math.max(0, amount2 - space) });
      total += amount2;
    }
    const capacity = ships * shipCap + freighters * freighterCap;
    return { items, total, capacity, room: Math.max(0, capacity - total), over: Math.max(0, total - capacity), tooManyShips: ships > freeShips || freighters > freeFreighters };
  }
  function loadingSeconds(total, speed) {
    return speed > 0 && total > 0 ? Math.ceil(total / speed - 1e-6) : 0;
  }
  function trimMainToFleet({ main, others = 0, capacity }) {
    return Math.max(0, Math.min(main, capacity - others));
  }

  // src/shared/tipFormat.js
  var tipFormat_exports = {};
  __export(tipFormat_exports, {
    TIP_COLORS: () => TIP_COLORS,
    bar: () => bar,
    chip: () => chip,
    fmt: () => fmt,
    frame: () => frame,
    housingBar: () => housingBar,
    housingPct: () => housingPct,
    iconBar: () => iconBar,
    segBar: () => segBar,
    storageKind: () => storageKind,
    tip: () => tip,
    zoneBar: () => zoneBar
  });
  var TIP_COLORS = { ink: "#000", mute: "#6b5d3c", line: "#b9a36a", red: "#b3261e", green: "#2f7d32", amber: "#a86a00", blue: "#1f5f99" };
  var C = TIP_COLORS;
  var KIND_COLOR = { good: C.green, bad: C.red, est: C.amber, info: C.blue, gold: "#7a4e00" };
  var chipStyle = (kind) => {
    const col = KIND_COLOR[kind];
    if (kind === "gold") return "display:inline-block;margin:0 4px 3px 0;padding:0 6px;border:1px solid #c9971c;border-radius:10px;background:linear-gradient(#fff1b8,#f2c744);box-shadow:0 0 3px rgba(201,151,28,.8);white-space:nowrap;line-height:1.5;";
    const bg = kind === "bad" ? "rgba(179,38,30,.10)" : kind === "good" ? "rgba(47,125,50,.10)" : kind === "info" ? "rgba(31,95,153,.10)" : "rgba(255,255,255,.35)";
    return `display:inline-block;margin:0 4px 3px 0;padding:0 6px;border:1px ${kind === "est" ? "dashed" : "solid"} ${col || C.line};border-radius:10px;background:${bg};white-space:nowrap;line-height:1.5;`;
  };
  function chip({ label, value, unit, kind } = {}) {
    const lab = label ? `<span style="font-size:10px;color:${C.mute};">${label}</span> ` : "";
    const val = `<b style="color:${KIND_COLOR[kind] || C.ink} !important;font-size:12px;">${value}</b>`;
    const un = unit ? ` <span style="font-size:10px;color:${C.mute};">${unit}</span>` : "";
    return `<span style="${chipStyle(kind)}">${lab}${val}${un}</span>`;
  }
  function bar({ pct: pct2, label = "", right = "", kind = "ok", thin = false, glow = false }) {
    const fill = { ok: "#7cc47c", warn: "#f2c744", bad: "#ea6b62", info: "#8fb8e0" }[kind] || "#7cc47c";
    const p = Math.max(0, Math.min(100, Number.isFinite(pct2) ? pct2 : 0));
    const text3 = thin ? "" : `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:${thin ? 7 : 14}px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:${thin ? 7 : 15}px;border:1px solid ${glow ? "#2e8b2e" : "rgba(0,0,0,.35)"};border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;${glow ? "box-shadow:0 0 0 1px #2e8b2e,0 0 6px 2px rgba(60,200,60,.75);" : ""}"><span style="position:absolute;left:0;top:0;bottom:0;width:${p}%;background:${fill};"></span>${text3}</div>`;
  }
  function zoneBar({ pct: pct2, zones, label = "", right = "" }) {
    const p = Math.max(0, Math.min(100, Number.isFinite(pct2) ? pct2 : 0));
    let from = 0;
    const parts = zones.map((z) => {
      const w = z.to - from, filled = Math.max(0, Math.min(w, p - from));
      const html = `<span style="position:absolute;left:${from}%;width:${w}%;top:0;bottom:0;background:${z.color};opacity:.28;"></span><span style="position:absolute;left:${from}%;width:${filled}%;top:0;bottom:0;background:${z.color};"></span>`;
      from = z.to;
      return html;
    }).join("");
    const marker = `<span style="position:absolute;left:${p}%;top:0;bottom:0;width:2px;margin-left:-1px;background:#000;opacity:.7;"></span>`;
    const text3 = `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:14px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:15px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;">${parts}${marker}${text3}</div>`;
  }
  function segBar({ segs, label = "", right = "" }) {
    const total = segs.reduce((a, g) => a + (g.n > 0 ? g.n : 0), 0) || 1;
    const parts = segs.filter((g) => g.n > 0).map((g) => `<span title="${String(g.title || "").replace(/"/g, "&quot;")}" style="display:block;float:left;height:100%;width:${(Math.floor(g.n / total * 1e4) / 100).toFixed(2)}%;background:${g.strip ? "rgba(120,120,120,.55)" : g.color};${g.strip ? `box-shadow:inset 0 -4px 0 ${g.color};` : ""}"></span>`).join("");
    const text3 = `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:14px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:15px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;">${parts}${text3}</div>`;
  }
  var esc3 = (s) => String(s ?? "");
  function tip({ minWidth = 230, title, tag, tagKind, topLines = [], bar: b, extraBars = [], lowerBars = [], chipLines = [], notes = [], footer, titleSub, age } = {}) {
    const head = `<div style="display:block;overflow:hidden;padding:3px 8px;background:rgba(120,90,30,.14);border-bottom:1px solid ${C.line};white-space:nowrap;"><b style="color:#000 !important;">${esc3(title)}</b>${titleSub ? `<span style="font-size:10.5px;color:${C.mute};margin-left:6px;">${titleSub}</span>` : ""}${tag !== void 0 && tag !== null && tag !== "" ? `<span style="float:right;margin-left:14px;font-size:11px;color:${KIND_COLOR[tagKind] || C.mute};${tagKind ? "font-weight:bold;" : ""}">${tag}</span>` : ""}</div>`;
    const toLines = (ls) => ls.map((l) => l.filter(Boolean).join("")).filter(Boolean).map((l) => `<div style="font-size:12px;">${l}</div>`).join("");
    const top = toLines(topLines), lines2 = toLines(chipLines);
    const nts = notes.filter(Boolean).map((n2) => `<div style="font-size:10.5px;color:${C.mute};white-space:normal;max-width:300px;">${n2}</div>`).join("");
    const body = top + extraBars.join("") + (b ? b.iconHtml ? iconBar(b.iconHtml, bar(b)) : bar(b) : "") + lowerBars.join("") + lines2 + nts;
    const foot = footer ? `<div style="padding:0 8px 3px;font-size:10px;color:${C.mute};">${footer}</div>` : "";
    const strip3 = Number.isFinite(age) ? `<div title="data age" style="height:2px;background:rgba(179,38,30,${Math.min(1, Math.max(0, age / 3600)).toFixed(2)});"></div>` : "";
    return `<div class="tnt_tip_wide" style="min-width:${minWidth}px;font-size:12px;line-height:1.35;">${head}<div style="padding:4px 8px 1px;">${body}</div>${foot}${strip3}</div>`;
  }
  var fmt = (v) => Number(v).toLocaleString("en-US");
  var storageKind = (pct2) => pct2 >= 90 ? "bad" : pct2 >= 70 ? "warn" : "ok";
  function iconBar(iconHtml, barHtml) {
    return `<div style="display:flex;align-items:center;gap:4px;"><span style="flex:none;display:block;width:24px;text-align:center;line-height:0;">${iconHtml}</span><div style="flex:1;min-width:0;">${barHtml}</div></div>`;
  }
  function frame(label, innerHtml) {
    return `<div style="margin:5px 0 4px;padding:2px 6px 2px;border:1px solid ${C.line};border-radius:4px;background:rgba(255,255,255,.18);"><div style="font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:${C.mute};">${label}</div>${innerHtml}</div>`;
  }
  function housingPct(used, max) {
    const raw2 = used / max * 100;
    return raw2 >= 100 ? "100" : raw2 > 99 ? Math.min(99.9, Math.floor(raw2 * 10) / 10).toFixed(1) : String(Math.round(raw2));
  }
  function housingBar(used, max, iconHtml) {
    const raw2 = used / max * 100, hp = Math.min(100, Math.round(raw2)), label = housingPct(used, max), hue = Math.max(0, Math.min(120, Math.round((hp - 80) / 20 * 120)));
    return iconBar(iconHtml, `<div title="Unused housing space means lost growth and gold"><div style="position:relative;height:17px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;"><span style="position:absolute;left:0;top:0;bottom:0;width:${hp}%;background:hsl(${hue},62%,58%);"></span><span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 6px;font-size:12px;font-weight:bold;line-height:16px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">Housing ${label}% full</span><span style="float:right;">${Number(used).toLocaleString("en-US")} / ${Number(max).toLocaleString("en-US")}</span></span></div></div>`);
  }

  // src/shared/tipPosition.js
  var tipPosition_exports = {};
  __export(tipPosition_exports, {
    placeTip: () => placeTip
  });
  function placeTip({ x, y, w, h, vw, vh, prev = null, gap = 15, margin = 10 }) {
    const fitsAbove = y - gap - h >= margin;
    const fitsBelow = y + gap + h + margin <= vh;
    let side3;
    if (prev === "below" && fitsBelow) side3 = "below";
    else if (prev === "above" && fitsAbove) side3 = "above";
    else if (fitsAbove) side3 = "above";
    else if (fitsBelow) side3 = "below";
    else side3 = y > vh / 2 ? "above" : "below";
    let top = side3 === "above" ? y - gap - h : y + gap;
    top = Math.max(margin, Math.min(top, vh - h - margin));
    let left = x + 15;
    if (left + w - 20 > vw) left = x - w + 20;
    if (left < 20) left = 20;
    return { left, top, side: side3 };
  }

  // src/shared/townGood.js
  var townGood_exports = {};
  __export(townGood_exports, {
    goodFile: () => goodFile,
    goodOfCoords: () => goodOfCoords,
    goodOfIslandId: () => goodOfIslandId,
    goodOfTown: () => goodOfTown,
    goodOfTownId: () => goodOfTownId,
    knownTownGoods: () => knownTownGoods
  });
  var GOODS2 = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  var good = (t) => GOODS2[Number(t)] ? Number(t) : null;
  var goodFile = (t) => GOODS2[Number(t)] || null;
  function goodOfCoords(storage, x, y) {
    const i = (storage?.island || {})[`${Number(x)}:${Number(y)}`];
    return good(i && i.tradegoodType);
  }
  function goodOfIslandId(storage, islandId) {
    if (islandId == null) return null;
    const i = Object.values(storage?.island || {}).find((v) => v && String(v.islandId) === String(islandId));
    return good(i && i.tradegoodType);
  }
  function goodOfTown(storage, side3) {
    if (!side3) return null;
    const own = side3.id != null ? (storage?.city || {})[side3.id] : null;
    if (own && good(own.producedTradegood)) return good(own.producedTradegood);
    return goodOfIslandId(storage, side3.islandId);
  }
  function goodOfTownId(storage, side3) {
    const g = goodOfTown(storage, side3);
    if (g || !side3 || side3.id == null) return g;
    for (const e of storage?.troopMoves?.events || []) for (const x of [e.from, e.to]) if (x && x.id === side3.id) {
      const v = goodOfTown(storage, x);
      if (v) return v;
    }
    return null;
  }
  function knownTownGoods(storage, listed = []) {
    const map = /* @__PURE__ */ new Map(), bad = /* @__PURE__ */ new Set();
    const put = (name, g) => {
      const k = String(name || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!k || !g) return;
      if (map.has(k) && map.get(k) !== g) bad.add(k);
      else map.set(k, g);
    };
    for (const c of listed) put(c.name, good(c.tradegood));
    for (const c of Object.values(storage?.city || {})) if (c) put(c.cityName || c.name, good(c.producedTradegood));
    for (const e of storage?.troopMoves?.events || []) {
      put(e.from?.name, goodOfTown(storage, e.from));
      put(e.to?.name, goodOfTown(storage, e.to));
    }
    for (const r of Object.values(storage?.playerTracker?.players || {})) for (const t of Object.values(r?.towns || {})) put(t.name, t.x != null ? goodOfCoords(storage, t.x, t.y) : goodOfIslandId(storage, t.islandId));
    bad.forEach((k) => map.delete(k));
    return map;
  }

  // src/shared/wineLevel.js
  var wineLevel_exports = {};
  __export(wineLevel_exports, {
    currentLevel: () => currentLevel,
    planWine: () => planWine
  });
  function currentLevel(satPerWine, wineBonus, max) {
    let best = 0;
    for (let i = 1; i <= max; i++) if (Math.abs(satPerWine[i] - wineBonus) < Math.abs(satPerWine[best] - wineBonus)) best = i;
    return best;
  }
  function planWine({ mode, satisfaction, wineBonus, housing, population, satPerWine, max }) {
    if (![satisfaction, wineBonus, housing, population, max].every(Number.isFinite) || !Array.isArray(satPerWine)) return null;
    const top = Math.min(Math.floor(max), satPerWine.length - 1);
    if (top < 0 || !satPerWine.slice(0, top + 1).every(Number.isFinite)) return null;
    const rest = satisfaction - wineBonus, need2 = Math.max(0, housing - population) + 1;
    const full = Math.round(population) >= housing;
    let level = top;
    if (mode !== "max" && full) {
      for (let i = 0; i <= top; i++) if (rest + satPerWine[i] >= need2) {
        level = i;
        break;
      }
    }
    const after = rest + satPerWine[level];
    return { from: currentLevel(satPerWine, wineBonus, top), level, after, full, fits: after >= need2 };
  }

  // src/shared/withFacts.js
  var withFacts_exports = {};
  __export(withFacts_exports, {
    withFacts: () => withFacts
  });
  function withFacts(city, wine, happiness, queue = null, scientists = null, workers = null) {
    if (queue) city.buildQueue = { count: queue.count, items: queue.items, seenAt: queue.observedAt };
    if (Number.isFinite(wine?.perHour)) city.wineSpending = wine.perHour;
    if (happiness) {
      const th = { ...city.townHall || {} };
      if (happiness.satisfaction !== null) {
        th.satisfaction = happiness.satisfaction;
        th.estimated = happiness.estimated;
      }
      if (happiness.mood) th.mood = happiness.mood;
      if (th.bonus && Number.isFinite(wine?.bonus)) th.bonus = { ...th.bonus, wine: wine.bonus };
      if (th.bonus && Number.isFinite(happiness.treatyBonus)) th.bonus = { ...th.bonus, treaties: happiness.treatyBonus };
      if (happiness.satisfaction !== null || happiness.mood) city.townHall = th;
      if (Number.isFinite(happiness.growth)) city.growthNow = happiness.growth;
    }
    if (scientists) {
      const level = city.buildings?.academy?.[0]?.level, old = Number.isFinite(level) && Number.isFinite(scientists.maxLevel) && level !== scientists.maxLevel;
      city.academy = { scientists: scientists.count, maxScientists: old ? null : scientists.max, seenAt: scientists.observedAt };
      if (scientists.count !== null) city.townHall = { ...city.townHall || {}, scientists: scientists.count };
    }
    const places = ACADEMY_PLACES[city.buildings?.academy?.[0]?.level];
    if (places && !Number.isFinite(city.academy?.maxScientists)) city.academy = { ...city.academy || {}, maxScientists: places };
    for (const [from, to] of [["wood", "woodWorkers"], ["luxury", "specialWorkers"], ["priests", "priests"]]) if (Number.isFinite(workers?.[from])) city.townHall = { ...city.townHall || {}, [to]: workers[from] };
    return city;
  }

  // src/shared/youtubeMute.js
  var youtubeMute_exports = {};
  __export(youtubeMute_exports, {
    muteYoutubeEmbeds: () => muteYoutubeEmbeds,
    mutedEmbedUrl: () => mutedEmbedUrl,
    watchYoutubeEmbeds: () => watchYoutubeEmbeds
  });
  var YT = /^https?:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//i;
  function mutedEmbedUrl(src) {
    if (!src || !YT.test(src)) return null;
    let u;
    try {
      u = new URL(src);
    } catch (e) {
      return null;
    }
    if (u.searchParams.get("mute") === "1") return null;
    u.searchParams.set("mute", "1");
    return u.toString();
  }
  function muteYoutubeEmbeds(root) {
    let n2 = 0;
    for (const f of root.querySelectorAll('iframe[src*="youtube"]')) {
      const next = mutedEmbedUrl(f.getAttribute("src"));
      if (next) {
        f.setAttribute("src", next);
        n2++;
      }
    }
    return n2;
  }
  var observer = null;
  function watchYoutubeEmbeds(on) {
    if (on && !observer) {
      observer = new MutationObserver(() => muteYoutubeEmbeds(document));
      observer.observe(document.documentElement, { childList: true, subtree: true });
      muteYoutubeEmbeds(document);
    } else if (!on && observer) {
      observer.disconnect();
      observer = null;
    }
  }

  // src/library.js
  var version = "3.7.0-dev.27";
  var files = { "core/bootstrap.js": bootstrap_exports, "core/bus.js": bus_exports, "core/console.js": console_exports, "core/data.js": data_exports, "core/debug-wrapper.js": debug_wrapper_exports, "core/debug/perf.js": perf_exports, "core/modules.js": modules_exports, "core/options-ui.js": options_ui_exports, "core/plugins.js": plugins_exports, "core/publicApi.js": publicApi_exports, "core/registry.js": registry_exports, "core/settings.js": settings_exports, "core/storage.js": storage_exports, "core/store.js": store_exports, "core/templates.js": templates_exports, "core/tnt.js": tnt_exports, "ikariam/abroadView.js": abroadView_exports, "ikariam/academyWatch.js": academyWatch_exports, "ikariam/advisorView.js": advisorView_exports, "ikariam/battleView.js": battleView_exports, "ikariam/cityDetails.js": cityDetails_exports, "ikariam/cityStore.js": cityStore_exports, "ikariam/deploy.js": deploy_exports, "ikariam/do.js": do_exports, "ikariam/facts.js": facts_exports, "ikariam/fleetView.js": fleetView_exports, "ikariam/get.js": get_exports, "ikariam/highscoreView.js": highscoreView_exports, "ikariam/hook-observe.js": hook_observe_exports, "ikariam/hook.js": hook_exports, "ikariam/islandStore.js": islandStore_exports, "ikariam/islandView.js": islandView_exports, "ikariam/mineView.js": mineView_exports, "ikariam/mission.js": mission_exports, "ikariam/movementProbe.js": movementProbe_exports, "ikariam/museumView.js": museumView_exports, "ikariam/museumWatch.js": museumWatch_exports, "ikariam/normalize.js": normalize_exports, "ikariam/observer.js": observer_exports, "ikariam/premiumView.js": premiumView_exports, "ikariam/queueView.js": queueView_exports, "ikariam/queueWatch.js": queueWatch_exports, "ikariam/researchView.js": researchView_exports, "ikariam/shrineWatch.js": shrineWatch_exports, "ikariam/spyView.js": spyView_exports, "ikariam/static/academy.js": academy_exports, "ikariam/static/buildings.js": buildings_exports, "ikariam/static/research.js": research_exports, "ikariam/static/unitStats.js": unitStats_exports, "ikariam/static/units.js": units_exports, "ikariam/tavernView.js": tavernView_exports, "ikariam/tavernWatch.js": tavernWatch_exports, "ikariam/townFacts.js": townFacts_exports, "ikariam/townHallWatch.js": townHallWatch_exports, "ikariam/townNewsWatch.js": townNewsWatch_exports, "ikariam/training.js": training_exports, "ikariam/trainingWatch.js": trainingWatch_exports, "ikariam/transport.js": transport_exports, "ikariam/troopStore.js": troopStore_exports, "ikariam/troopView.js": troopView_exports, "ikariam/unitsInTown.js": unitsInTown_exports, "ikariam/upgradeCost.js": upgradeCost_exports, "ikariam/viewFactsWatch.js": viewFactsWatch_exports, "ikariam/wine.js": wine_exports, "ikariam/workshopWatch.js": workshopWatch_exports, "ikariam/worldView.js": worldView_exports, "modules/resourceOverview/groupOrder.js": groupOrder_exports, "shared/abroad.js": abroad_exports, "shared/advisorAlerts.js": advisorAlerts_exports, "shared/armyMap.js": armyMap_exports, "shared/battleGrid.js": battleGrid_exports, "shared/battleSim.js": battleSim_exports, "shared/battles.js": battles_exports, "shared/buildPlan.js": buildPlan_exports, "shared/buildingCosts.js": buildingCosts_exports, "shared/buildingFacts.js": buildingFacts_exports, "shared/buildingInfo.js": buildingInfo_exports, "shared/buildingList.js": buildingList_exports, "shared/cityFacts.js": cityFacts_exports, "shared/cityOrder.js": cityOrder_exports, "shared/construction.js": construction_exports, "shared/damage.js": damage_exports, "shared/donationShare.js": donationShare_exports, "shared/fullForce.js": fullForce_exports, "shared/godBonus.js": godBonus_exports, "shared/growth.js": growth_exports, "shared/happiness.js": happiness_exports, "shared/icons.js": icons_exports, "shared/ikaMap.js": ikaMap_exports, "shared/incoming.js": incoming_exports, "shared/intel.js": intel_exports, "shared/mapBox.js": mapBox_exports, "shared/mood.js": mood_exports, "shared/ownedUnits.js": ownedUnits_exports, "shared/playerTrack.js": playerTrack_exports, "shared/premiumBanner.js": premiumBanner_exports, "shared/queueOrder.js": queueOrder_exports, "shared/researchPlan.js": researchPlan_exports, "shared/resourceInfo.js": resourceInfo_exports, "shared/savedMessages.js": savedMessages_exports, "shared/shipMath.js": shipMath_exports, "shared/shrine.js": shrine_exports, "shared/spyTarget.js": spyTarget_exports, "shared/tipFormat.js": tipFormat_exports, "shared/tipPosition.js": tipPosition_exports, "shared/townGood.js": townGood_exports, "shared/townNames.js": townNames_exports, "shared/townNews.js": townNews_exports, "shared/trainingQueue.js": trainingQueue_exports, "shared/troopLedger.js": troopLedger_exports, "shared/unitAvailability.js": unitAvailability_exports, "shared/util.js": util_exports, "shared/wineLevel.js": wineLevel_exports, "shared/withFacts.js": withFacts_exports, "shared/workshop.js": workshop_exports, "shared/youtubeMute.js": youtubeMute_exports };
  return __toCommonJS(library_exports);
})();
GM_addStyle(`
/* Show level styles - using table background color */
body[data-tnt] .tntLvl {
    position: absolute;
    top: 32px;
    left: 44px;
    color: #000 !important;
    line-height: 16px;
    background-color: #DBBE8C !important;
    font-size: 9px;
    font-weight: bold;
    text-align: center;
    vertical-align: middle;
    height: 16px;
    width: 16px;
    border-radius: 50%;
    border: 1px solid #000 !important;
    display: inline-block;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    z-index: 1000 !important;
    pointer-events: none !important;
}

body[data-tnt] .tntLvl:hover {
    background-color: #faeac6 !important;
    transform: scale(1.05) !important;
    transition: all 0.2s ease !important;
}

/* TNT table styles with higher specificity - override Ikariam's .table01 styles */
body[data-tnt] #tnt_info_resources #tnt_resources_table,
body[data-tnt] #tnt_info_buildings_content #tnt_buildings_table,
body[data-tnt] #tnt_info_army_content #tnt_army_table,
body[data-tnt] #tnt_info_navy_content #tnt_navy_table {
    border-collapse: collapse;
    font: 12px Arial, Helvetica, sans-serif;
    background-color: #fdf7dd !important;
    table-layout: fixed;
}

/* Category header cells - CLEAN and SIMPLE with no internal elements */
body[data-tnt] #tnt_info_resources #tnt_resources_table th.tnt_category_header,
body[data-tnt] #tnt_info_buildings_content #tnt_buildings_table th.tnt_category_header,
body[data-tnt] #tnt_info_army_content #tnt_army_table th.tnt_category_header,
body[data-tnt] #tnt_info_navy_content #tnt_navy_table th.tnt_category_header {
    height: 25px !important;
    max-height: 25px !important;
    min-height: 25px !important;
    background-color: #DBBE8C !important;
    border: 1px solid #8B4513 !important;
    padding: 4px !important;
    font-weight: bold !important;
    text-align: center !important;
    box-sizing: border-box !important;
    line-height: 17px !important;
    font-size: 12px !important;
    vertical-align: middle !important;
}

/* External control buttons container - positioned OUTSIDE table, overlaying */
body[data-tnt] .tnt_external_controls {
    position: absolute;
    top: 2px;
    left: 2px;
    width: auto;
    height: 18px;
    z-index: 1000 !important;
    pointer-events: none !important;
    display: flex;
    justify-content: flex-start;
    gap: 2px;
    align-items: center;
    padding: 0;
    box-sizing: border-box;
}

/* Left buttons container (Min/Max) */
body[data-tnt] .tnt_left_buttons {
    display: flex;
    align-items: center;
    gap: 0px;
    pointer-events: none !important;
    flex-shrink: 0;
}

/* The minimize button sits in the row of buttons (the older stand-alone rule below positions it absolutely) */
body[data-tnt] .tnt_external_controls .tnt_left_buttons .tnt_panel_minimize_btn {
    position: relative !important;
    left: auto !important;
    top: auto !important;
}

/* Right buttons container (Refresh, one button per table) */
body[data-tnt] .tnt_right_buttons {
    margin-top: 0;
    display: flex;
    align-items: center;
    gap: 2px;
    pointer-events: none !important;
    flex-shrink: 0;
    height: 18px;
}

/* Individual control buttons - perfectly sized and aligned */
body[data-tnt] .tnt_left_buttons span,
body[data-tnt] .tnt_right_buttons span,
body[data-tnt] .tnt_view_buttons span,
body[data-tnt] span.tnt_gear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 18px;
    width: 18px;
    min-height: 18px;
    min-width: 18px;
    max-height: 18px;
    max-width: 18px;
    border: 1px solid #8B4513 !important;
    background: linear-gradient(135deg, #E6D3A3 0%, #D2B48C 50%, #C4A47C 100%) !important;
    border-radius: 3px;
    cursor: pointer;
    flex-shrink: 0;
    pointer-events: auto !important;
    position: relative;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 0;
    line-height: 1;
    padding: 0;
    margin: 0;
    box-sizing: border-box;
}

body[data-tnt] .tnt_left_buttons span:hover,
body[data-tnt] .tnt_right_buttons span:hover,
body[data-tnt] .tnt_view_buttons span:hover,
body[data-tnt] span.tnt_gear:hover {
    background: linear-gradient(135deg, #F0E4B6 0%, #E6D3A3 50%, #D2B48C 100%);
    transform: translateY(-1px) scale(1.05);
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.4);
    border-color: #654321;
}

body[data-tnt] .tnt_left_buttons span:active,
body[data-tnt] .tnt_right_buttons span:active,
body[data-tnt] .tnt_view_buttons span:active,
body[data-tnt] span.tnt_gear:active {
    transform: translateY(0px) scale(1.02);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

/* Minimize button icons - properly centered triangles */
body[data-tnt] .tnt_left_buttons .tnt_panel_minimize_btn.tnt_back:after {
    content: "";
    display: block;
    width: 0;
    height: 0;
    border: 3px solid transparent;
    border-right: 5px solid #333;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

body[data-tnt] .tnt_left_buttons .tnt_panel_minimize_btn.tnt_back:hover:after {
    border-right-color: #000;
}

body[data-tnt] .tnt_left_buttons .tnt_panel_minimize_btn.tnt_foreward:after {
    content: "";
    display: block;
    width: 0;
    height: 0;
    border: 3px solid transparent;
    border-left: 5px solid #333;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

body[data-tnt] .tnt_left_buttons .tnt_panel_minimize_btn.tnt_foreward:hover:after {
    border-left-color: #000;
}

/* The "City" header text stays vertically centered, left aligned (the button block floats right) */
body[data-tnt] #tnt_info_resources tr.tnt_subcategory_header th:first-child,
body[data-tnt] #tnt_info_resources tr.tnt_subcategory_header th:first-child div,
body[data-tnt] #tnt_info_resources tr.tnt_subcategory_header th:first-child span {
    text-align: left !important;
}

/* Indent the text by the width of a city's resource icon (18px) plus the space after it, so it starts above the city names */
body[data-tnt] #tnt_info_resources tr.tnt_subcategory_header th:first-child div {
    margin-left: 21px !important;
    min-width: 99px !important;   /* 21px indent + 99px = the 120px the column had before */
}

/* The four table buttons: a 2x2 block floated right in the City cell (resources, buildings / army, navy) */
body[data-tnt] .tnt_view_buttons {
    position: absolute;
    z-index: 1000 !important;
    pointer-events: none !important;
    display: grid;
    grid-template-columns: repeat(2, 19px);
    grid-auto-rows: 19px;
    gap: 2px;
    justify-content: end;
    align-content: center;
    padding-right: 3px;
    box-sizing: border-box;
}

body[data-tnt] .tnt_view_buttons span {
    height: 19px;
    width: 19px;
    min-height: 19px;
    min-width: 19px;
    max-height: 19px;
    max-width: 19px;
}

/* The four buttons stay visible when the panel is minimized or a table is switched off (that one is dimmed) */
body[data-tnt] .tnt_view_buttons .tnt_view_btn.tnt_view_off {
    opacity: 0.35;
}

/* View buttons: one per table (resources, buildings, army, navy), the game's own small icons; the shown table is green */
body[data-tnt] .tnt_view_buttons .tnt_view_btn:before {
    content: "";
    position: absolute;
    top: 1px;
    left: 1px;
    right: 1px;
    bottom: 1px;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
}

body[data-tnt] .tnt_view_buttons .tnt_view_resources:before { background-image: url(/cdn/all/both/resources/icon_wood.png); }
body[data-tnt] .tnt_view_buttons .tnt_view_buildings:before { background-image: url(/cdn/all/both/img/city/townhall_l.png); }
body[data-tnt] .tnt_view_buttons .tnt_view_army:before { background-image: url(/cdn/all/both/ikipedia/helm.png); background-size: contain; background-position: center; mix-blend-mode: multiply; }
body[data-tnt] .tnt_view_buttons .tnt_view_navy:before { background-image: url(/cdn/all/both/img/city/shipyard_l.png); }
/* The two building pictures are pale and mostly transparent at this size (saturation 0.4 against 0.7 for the wood icon): boost them so they match the others */
body[data-tnt] .tnt_view_buttons .tnt_view_buildings:before,
body[data-tnt] .tnt_view_buttons .tnt_view_navy:before { filter: saturate(1.7) contrast(1.25) brightness(0.92); }

body[data-tnt] .tnt_view_buttons .tnt_view_btn.active {
    border-color: #006600 !important;
    box-shadow: 0 0 0 1px #006600, 0 1px 3px rgba(0, 0, 0, 0.3);
}

/* Refresh button icon - perfectly centered */
body[data-tnt] .tnt_right_buttons .tnt_refresh_btn:before {
    content: "⟳";
    color: #333;
    font-size: 13px;
    font-weight: bold;
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.7);
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    line-height: 1;
    width: 13px;
    height: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
}

body[data-tnt] .tnt_right_buttons .tnt_refresh_btn:hover:before {
    color: #000;
    font-weight: 900;
}

/* Remove old control button styles that are no longer needed */
body[data-tnt] .tnt_control_buttons {
    display: none !important;
}

/* Minimize button icons */
body[data-tnt] .tnt_control_buttons .tnt_panel_minimize_btn.tnt_back:after {
    content: "";
    display: block;
    width: 0;
    height: 0;
    border: 3px solid transparent;
    border-right: 5px solid #333;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

body[data-tnt] .tnt_control_buttons .tnt_panel_minimize_btn.tnt_back:hover:after {
    border-right-color: #000;
}

body[data-tnt] .tnt_control_buttons .tnt_panel_minimize_btn.tnt_foreward:after {
    content: "";
    display: block;
    width: 0;
    height: 0;
    border: 3px solid transparent;
    border-left: 5px solid #333;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

body[data-tnt] .tnt_control_buttons .tnt_panel_minimize_btn.tnt_foreward:hover:after {
    border-left-color: #000;
}

/* Toggle button icon */
body[data-tnt] .tnt_control_buttons .tnt_table_toggle_btn:after {
    content: "";
    display: block;
    width: 6px;
    height: 1px;
    background: #333;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    box-shadow:
        0 -2px 0 #333,
        0 2px 0 #333;
}

body[data-tnt] .tnt_control_buttons .tnt_table_toggle_btn:hover:after {
    background: #000;
    box-shadow:
        0 -2px 0 #000,
        0 2px 0 #000;
}

body[data-tnt] .tnt_control_buttons .tnt_table_toggle_btn.active:after {
    background: #006600;
    box-shadow:
        0 -2px 0 #006600,
        0 2px 0 #006600;
}

/* Refresh button icon */
body[data-tnt] .tnt_control_buttons .tnt_refresh_btn:before {
    content: "⟳";
    color: #333;
    font-size: 14px;
    font-weight: bold;
    text-shadow: 0 1px 1px rgba(255, 255, 255, 0.5);
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    line-height: 1;
}

body[data-tnt] .tnt_control_buttons .tnt_refresh_btn:hover:before {
    color: #000;
    font-weight: 900;
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

/* Remove all old button styles that conflict with new structure */
/* .tnt_table_toggle_btn:not(.tnt_control_buttons *), // Should always be visible */
body[data-tnt] #tnt_info_resources .tnt_back,
body[data-tnt] #tnt_info_resources .tnt_foreward,
body[data-tnt] #tnt_info_updateCities,
body[data-tnt] .tnt_panel_minimize_btn:not(.tnt_control_buttons *) {
    display: none !important;
}

body[data-tnt] .tnt_city .tnt_panel_minimize_btn {
    display: none !important;
}

/* Construction status styling applies to the first cell in any row across all tables */
body[data-tnt] .tnt_construction {
    background-color: #80404050 !important;
    border-left: 2px solid #804040 !important;
}

/* Visual progress indicators */
body[data-tnt] .tnt_progress_visited {
    background-color: #90EE9050 !important;
    border-left: 2px solid #32CD32 !important;
}

/* Ensure progress indicators work with selected state */
/* body[data-tnt] #tnt_info_resources .tnt_selected .tnt_progress_visited,
body[data-tnt] #tnt_info_buildings_content .tnt_selected .tnt_progress_visited,
body[data-tnt] #tnt_info_army_content .tnt_selected .tnt_progress_visited,
body[data-tnt] #tnt_info_navy_content .tnt_selected .tnt_progress_visited {
    background-color: #90EE9050 !important;
    border-left: 2px solid #32CD32 !important;
} */

/* Progress indicator takes precedence over construction during active switching */
body[data-tnt] .tnt_progress_visited.tnt_construction {
    background-color: #d4edda !important;
    color: #155724 !important;
}

/* === RESOURCE STORAGE INDICATORS (FIX FOR ISSUE #002) === */

/* Storage danger - high storage warning (RED text, no borders) */
body[data-tnt] .tnt_storage_danger {
    /*//background-color: #ffaaaa !important;*/
    color: #ff0000 !important;
}

/* Storage minimum - low resource warning (YELLOW background, no borders) */
body[data-tnt] .tnt_storage_min {
    background-color: #ffaaaa !important;
}

body[data-tnt] #tnt_info_resources .tnt_storage_min,
body[data-tnt] #tnt_info_buildings_content .tnt_storage_min,
body[data-tnt] #tnt_info_army_content .tnt_storage_min,
body[data-tnt] #tnt_info_navy_content .tnt_storage_min {
    background-color: #ffaaaa !important;
}

body[data-tnt] #tnt_info_resources .tnt_selected .tnt_storage_min,
body[data-tnt] #tnt_info_buildings_content .tnt_selected .tnt_storage_min,
body[data-tnt] #tnt_info_army_content .tnt_selected .tnt_storage_min,
body[data-tnt] #tnt_info_navy_content .tnt_selected .tnt_storage_min {
    background-color: #ffaaaa !important;
}

body[data-tnt] .tnt_storage_min.tnt_construction {
    background-color: #ffaaaa !important;
}

/* Remove old category spacer styles that are no longer needed */
body[data-tnt] .tnt_category_spacer {
    display: none !important;
}

/* Current city highlighting with 2px selection border matching theme */
body[data-tnt] #tnt_info_resources .tnt_selected,
body[data-tnt] #tnt_info_buildings_content .tnt_selected,
body[data-tnt] #tnt_info_army_content .tnt_selected,
body[data-tnt] #tnt_info_navy_content .tnt_selected {
    border: 2px solid #000000 !important;
}

body[data-tnt] #tnt_info_resources .tnt_selected td,
body[data-tnt] #tnt_info_buildings_content .tnt_selected td,
body[data-tnt] #tnt_info_army_content .tnt_selected td,
body[data-tnt] #tnt_info_navy_content .tnt_selected td {
    border-top: 2px solid #000000 !important;
    border-bottom: 2px solid #000000 !important;
    /* color: #000 !important; */
}

body[data-tnt] #tnt_info_resources .tnt_selected td:first-child,
body[data-tnt] #tnt_info_buildings_content .tnt_selected td:first-child,
body[data-tnt] #tnt_info_army_content .tnt_selected td:first-child,
body[data-tnt] #tnt_info_navy_content .tnt_selected td:first-child {
    border-left: 2px solid #000000 !important;
}

body[data-tnt] #tnt_info_resources .tnt_selected td:last-child,
body[data-tnt] #tnt_info_buildings_content .tnt_selected td:last-child,
body[data-tnt] #tnt_info_army_content .tnt_selected td:last-child,
body[data-tnt] #tnt_info_navy_content .tnt_selected td:last-child {
    border-right: 2px solid #000000 !important;
}

/* Make tradegood production more visible with dark grey text color */
body[data-tnt] #tnt_info_resources .tnt_bold,
body[data-tnt] #tnt_info_buildings_content .tnt_bold,
body[data-tnt] #tnt_info_army_content .tnt_bold,
body[data-tnt] #tnt_info_navy_content .tnt_bold {
    color: #333333 !important;
    font-weight: bold !important;
}

body[data-tnt] .tnt_resource_icon {
    vertical-align: middle !important;
    width: 18px !important;
    height: 16px !important;
    display: inline-block !important;
}

/* Units header icon: the game's helm picture (17x34, a tall single image), shown whole at half size */
body[data-tnt] .tnt_units_icon {
    display: inline-block;
    vertical-align: middle;
    width: 9px;
    height: 18px;
    background: url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;
    background-size: 9px 18px;
    mix-blend-mode: multiply; /* the picture has a white background: multiply makes the white see-through */
}

body[data-tnt] .tnt_building_icon {
    width: 36px !important;
    height: 32px !important;
}

/* Unit and ship icons of the Army and Navy tables: same height as the building icons, width follows the picture's own aspect ratio */
body[data-tnt] .tnt_unit_icon {
    width: auto !important;
    height: 32px !important;
}

body[data-tnt] img[src*='/city/wall.png'].tnt_building_icon {
    transform: scale(0.8) !important;
    transform-origin: 0 0;
    margin-right: -8px;
}

body[data-tnt] #tnt_info_resources .tnt_population {
    text-align: right !important;
}

body[data-tnt] #tnt_info_resources .tnt_citizens {
    text-align: right !important;
}

body[data-tnt] #tnt_info_resources .tnt_wood {
    text-align: right !important;
}

body[data-tnt] #tnt_info_resources .tnt_marble {
    text-align: right !important;
}

body[data-tnt] #tnt_info_resources .tnt_wine {
    text-align: right !important;
}

body[data-tnt] #tnt_info_resources .tnt_crystal {
    text-align: right !important;
}

body[data-tnt] #tnt_info_resources .tnt_sulfur {
    text-align: right !important;
}

body[data-tnt] #tnt_info_resources .tnt_city {
    text-align: left !important;
}

body[data-tnt] #tnt_info_buildings_content .tnt_city,
body[data-tnt] #tnt_info_army_content .tnt_city,
body[data-tnt] #tnt_info_navy_content .tnt_city {
    text-align: left !important;
}

body[data-tnt] #tnt_info_buildings_content .tnt_building_level,
body[data-tnt] #tnt_info_army_content .tnt_building_level,
body[data-tnt] #tnt_info_navy_content .tnt_building_level {
    text-align: center !important;
}

/* Override Ikariam's container table styles specifically for our TNT tables */
body[data-tnt] #container body #tnt_info_resources #tnt_resources_table,
body[data-tnt] #container body #tnt_info_buildings_content #tnt_buildings_table,
body[data-tnt] #container body #tnt_info_army_content #tnt_army_table,
body[data-tnt] #container body #tnt_info_navy_content #tnt_navy_table {
    border: none !important;
    margin: 0px !important;
    background-color: #fdf7dd !important;
    border-bottom: none !important;
    text-align: center !important;
    width: auto !important;
}

body[data-tnt] #container body #tnt_info_resources #tnt_resources_table td,
body[data-tnt] #container body #tnt_info_buildings_content #tnt_buildings_table td,
body[data-tnt] #container body #tnt_info_army_content #tnt_army_table td,
body[data-tnt] #container body #tnt_info_navy_content #tnt_navy_table td {
    text-align: center !important;
    vertical-align: middle !important;
    padding: 4px !important;
    border: 1px #8B4513 solid !important;
}

body[data-tnt] #container body #tnt_info_resources #tnt_resources_table th,
body[data-tnt] #container body #tnt_info_buildings_content #tnt_buildings_table th,
body[data-tnt] #container body #tnt_info_army_content #tnt_army_table th,
body[data-tnt] #container body #tnt_info_navy_content #tnt_navy_table th {
    background-color: #faeac6 !important;
    text-align: center !important;
    height: auto !important;
    padding: 4px !important;
    font-weight: bold !important;
    border: 1px #8B4513 solid !important;
}

#mainview a:hover {
    text-decoration: none;
}

#tntOptionsView .centerButton { text-align: center; }
#tntOptionsView .table01 th { text-align: left; }
/* Sections flow into two columns; the pane is inset to line up with the tab strip */
#tntOptionsView .tntMulti { column-count: 2; column-gap: 6px; margin-top: 4px; }
#tntOptionsView .tntPane { margin: 0 15px 0 3px; }
#tntOptionsView .tntMulti > .tntBox { break-inside: avoid; }
#tntOptionsView .tntWide { column-span: all; }
#tntOptionsView #tntLayoutControls { padding: 2px 4px 4px; }
#tntOptionsView #tntLayoutControls .tntLayoutButtons { text-align: center; }
#tntOptionsView #tntLayoutControls .tntLayoutButtons input.button { display: inline-block; margin: 2px 3px; }
#tntOptionsView #tntLayoutControls .tntLayoutSaved { margin: 4px 2px 0; padding: 3px 6px; border: 1px solid #E4C98F; border-radius: 3px; background: rgba(255,255,255,.45); }
#tntOptionsView #tntLayoutControls .tntLayoutTitle { font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: .5px; color: #8b6b2d; margin-bottom: 1px; }
#tntOptionsView #tntLayoutCurrentData { width: 100%; border-collapse: collapse; font-size: 10px; color: #666; line-height: 1.5; }
#tntOptionsView #tntLayoutCurrentData td { padding: 0 3px 0 0; text-align: left; vertical-align: top; }
#tntOptionsView #tntLayoutCurrentData td.tntLayoutName { white-space: nowrap; font-weight: bold; color: #542c0f; width: 1%; }
#tntOptionsView td.tntOpt { text-align: left; }
#tntOptionsView .tntBox { margin: 0 0 4px 0; border: 1px solid #D9A55B; background: #FDF7DD; }
#tntOptionsView .tntBox > h3 {
    margin: 0; padding: 2px 8px; font-size: 11px; line-height: 16px; font-weight: bold; text-align: center; color: #542C0F;
    background: linear-gradient(#FBEBC0, #E7BF7B); border-bottom: 1px solid #D9A55B;
    cursor: pointer; user-select: none;
}
#tntOptionsView .tntBox > h3::before { content: "\\25BE  "; }
#tntOptionsView .tntBox > h3.tntCollapsed { border-bottom: none; }
#tntOptionsView .tntBox > h3.tntCollapsed::before { content: "\\25B8  "; }
#tntOptionsView .tntBox .table01 { width: 100%; margin: 0; }
#tntOptionsView .tntBox .table01 td { padding: 1px 6px; line-height: 18px; height: auto; }
#tntOptionsView .tntBox .table01 td:first-child { width: 1% !important; white-space: nowrap; }
#tntOptionsView .tntBox .table01 td.tntOpt { padding-left: 2px; }
#tntOptionsView .tntBox .table01 .checkbox, #tntOptionsView .tntBox .table01 .checkbox + * { vertical-align: middle; }
#tntOptionsView .buildingDescription { display: none; }
/* Corner badge of the options window (dynamite bundle, picked by Ronny 2026-12-18); sits over the game's empty corner square */
#tntOptionsView, #TNTCollection, #tntOptNav { --tntCorner: url("data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Crect%20x=%2213%22%20y=%2226%22%20width=%2212%22%20height=%2230%22%20rx=%222%22%20fill=%22%23b83a22%22%20stroke=%22%234a2e12%22%20stroke-width=%221.6%22/%3E%3Crect%20x=%2226%22%20y=%2226%22%20width=%2212%22%20height=%2230%22%20rx=%222%22%20fill=%22%23b83a22%22%20stroke=%22%234a2e12%22%20stroke-width=%221.6%22/%3E%3Crect%20x=%2239%22%20y=%2226%22%20width=%2212%22%20height=%2230%22%20rx=%222%22%20fill=%22%23b83a22%22%20stroke=%22%234a2e12%22%20stroke-width=%221.6%22/%3E%3Crect%20x=%2210%22%20y=%2236%22%20width=%2244%22%20height=%2211%22%20fill=%22%23fbf0c9%22%20stroke=%22%234a2e12%22%20stroke-width=%221.6%22/%3E%3Ctext%20x=%2232%22%20y=%2245%22%20text-anchor=%22middle%22%20font-family=%22Georgia,serif%22%20font-weight=%22bold%22%20font-size=%2210%22%20fill=%22%234a2e12%22%3ETNT%3C/text%3E%3Cpath%20d=%22M32%2026%20q-3%20-8%204%20-13%22%20fill=%22none%22%20stroke=%22%234a2e12%22%20stroke-width=%222.4%22%20stroke-linecap=%22round%22/%3E%3Cpolygon%20points=%2237.0,3.0%2038.5,7.4%2043.1,6.5%2040.0,10.0%2043.1,13.5%2038.5,12.6%2037.0,17.0%2035.5,12.6%2030.9,13.5%2034.0,10.0%2030.9,6.5%2035.5,7.4%22%20fill=%22%23ffe27a%22%20stroke=%22%23b83a22%22%20stroke-width=%221%22/%3E%3C/svg%3E"); }
#TNTCollection { position: relative; }
/* The game draws a blank 50x50 corner square as ::after of the window; ours replaces it */
#TNTCollection_c::after { display: none !important; }
#tntOptionsView .tntCornerIcon, #TNTCollection > .tntCornerIcon {
    position: absolute; left: 10px; top: -16px; width: 50px; height: 50px; box-sizing: border-box; z-index: 100; pointer-events: none;
    background: var(--tntCorner) center / 44px 44px no-repeat, linear-gradient(#FBEEC2, #E9CF8A);
    border: 2px solid #C9A35A; box-shadow: 1px 1px 2px rgba(0,0,0,.35);
}
#tntOptionsView ul.tabmenu { margin-top: 0; }
#tntOptionsView .centerButton input.button { margin: 0; }
#tntOptionsView .tntHelp {
    position: relative; display: inline-block; width: 14px; height: 14px; line-height: 14px;
    text-align: center; font-size: 10px; font-weight: bold; color: #542C0F;
    border: 1px solid #8B6B3D; border-radius: 50%; background: #F8E7B3; cursor: help; margin-left: 4px;
}
#tntOptionsView .tntHelp:hover::after {
    content: attr(data-tip); position: absolute; left: -90px; top: 18px; z-index: 100000;
    width: 200px; padding: 5px 7px; white-space: normal; text-align: left; font-weight: normal; font-size: 11px;
    color: #542C0F; background: #FDF7DD; border: 1px solid #8B6B3D; box-shadow: 1px 2px 4px rgba(0,0,0,.35);
}

body[data-tnt] .tntHide,
body[data-tnt] #infocontainer .tntLvl,
body[data-tnt] #actioncontainer .tntLvl {
    display: none;
}

body[data-tnt] #tntInfoWidget {
    position: fixed;
    bottom: 0px;
    left: 0px;
    width: 716px;
    background-color: #DBBE8C;
    z-index: 100000000;
}

body[data-tnt] #tntInfoWidget .accordionTitle {

    background: url(/cdn/all/both/layout/bg_maincontentbox_header.jpg) no-repeat;
    padding: 6px 0 0;
    width: 728px;
}

body[data-tnt] #tntInfoWidget .accordionContent {
    background: url(/cdn/all/both/layout/bg_maincontentbox_left.png) left center repeat-y #FAF3D7;
    overflow: hidden;
    padding: 0;
    position: relative;
    width: 725px;
}

body[data-tnt] #tntInfoWidget .scroll_disabled {
    background: url(/cdn/all/both/layout/bg_maincontentbox_left.png) repeat-y scroll left center transparent;
    width: 9px;
}

body[data-tnt] #tntInfoWidget .scroll_area {
    background: url(/cdn/all/both/interface/scroll_bg.png) right top repeat-y transparent;
    display: block;
    height: 100%;
    overflow: hidden;
    position: absolute;
    right: -3px;
    width: 24px;
    z-index: 100000;
}

.txtCenter {
    text-align: center;
}

body[data-tnt] .tnt_center {
    text-align: center !important;
    white-space: nowrap;
}

body[data-tnt] .tnt_right {
    text-align: right !important;
    white-space: nowrap;
}

body[data-tnt] .tnt_left {
    text-align: left !important;
    white-space: nowrap;
}

body[data-tnt] #tnt_info_resources {
    position: fixed;
    bottom: 20px;
    left: 0px;
    width: auto;
    height: auto;
    background-color: #DBBE8C;
    z-index: 100000000;
}

body[data-tnt] #tnt_info_resources .tnt_back,
body[data-tnt] #tnt_info_resources .tnt_foreward {
    cursor: pointer;
    display: block !important;
    height: 18px;
    width: 18px;
    border: 1px solid #8B4513;
    background: #D2B48C;
    border-radius: 2px;
    text-align: center;
    line-height: 16px;
    font-size: 12px;
    min-width: 18px;
    min-height: 18px;
}

body[data-tnt] #tnt_info_resources .tnt_back {
    left: 2px;
    position: absolute;
    top: 2px;
}

body[data-tnt] #tnt_info_resources .tnt_back:before {
    content: "◀";
    color: #333;
    display: inline-block;
    width: 100%;
    height: 100%;
}

body[data-tnt] #tnt_info_resources .tnt_back:hover {
    background: #DDD;
}

body[data-tnt] #tnt_info_resources .tnt_back:hover:before {
    color: #000;
}

body[data-tnt] #tnt_info_resources .tnt_foreward {
    left: 2px;
    position: absolute;
    top: 3px;
}

body[data-tnt] #tnt_info_resources .tnt_foreward:before {
    content: "▶";
    color: #333;
    display: inline-block;
    width: 100%;
    height: 100%;
}

body[data-tnt] #tnt_info_resources .tnt_foreward:hover {
    background: #DDD;
}

body[data-tnt] #tnt_info_resources .tnt_foreward:hover:before {
    color: #000;
}

body[data-tnt] #tnt_info_updateCities {
    position: fixed;
    bottom: 20px;
    right: 0px;
    width: auto;
    height: auto;
    background-color: #DBBE8C;
    z-index: 100000000;
}

body[data-tnt] .tnt_panel_minimize_btn {
    cursor: pointer;
    display: block !important;
    height: 18px;
    width: 18px;
    position: absolute;
    left: 2px;
    top: 2px;
    z-index: 10;
    border: 1px solid #8B4513;
    background: #D2B48C;
    border-radius: 2px;
    text-align: center;
    line-height: 16px;
    font-size: 12px;
    min-width: 18px;
    min-height: 18px;
    box-sizing: border-box;
    overflow: hidden;
}

body[data-tnt] .tnt_panel_minimize_btn.tnt_back:before {
    content: "◀";
    color: #333;
    display: inline-block;
    width: 100%;
    height: 100%;
    line-height: 16px;
    text-align: center;
    font-size: 10px;
    vertical-align: middle;
}

body[data-tnt] .tnt_panel_minimize_btn.tnt_back:hover {
    background: #DDD;
}

body[data-tnt] .tnt_panel_minimize_btn.tnt_back:hover:before {
    color: #000;
}

body[data-tnt] .tnt_panel_minimize_btn.tnt_foreward {
    top: 3px;
}

body[data-tnt] .tnt_panel_minimize_btn.tnt_foreward:before {
    content: "▶";
    color: #333;
    display: inline-block;
    width: 100%;
    height: 100%;
    line-height: 16px;
    text-align: center;
    font-size: 10px;
    vertical-align: middle;
}

body[data-tnt] .tnt_panel_minimize_btn.tnt_foreward:hover {
    background: #DDD;
}

body[data-tnt] .tnt_panel_minimize_btn.tnt_foreward:hover:before {
    color: #000;
}

body[data-tnt] .tnt_table_toggle_btn {
    cursor: pointer;
    display: block;
    height: 18px;
    width: 18px;
    float: right;
    margin-left: 6px;
    border: 1px solid #8B4513;
    background: #D2B48C;
    border-radius: 2px;
    text-align: center;
    line-height: 16px;
    font-size: 12px;
    min-width: 18px;
    min-height: 18px;
    box-sizing: border-box;
    overflow: hidden;
}

body[data-tnt] .tnt_table_toggle_btn:before {
    content: "⇄";
    color: #333;
    display: inline-block;
    width: 100%;
    height: 100%;
    line-height: 16px;
    text-align: center;
    font-size: 10px;
    vertical-align: middle;
}

body[data-tnt] .tnt_table_toggle_btn:hover {
    background: #DDD;
}

body[data-tnt] .tnt_table_toggle_btn:hover:before {
    color: #000;
}

body[data-tnt] .tnt_table_toggle_btn.active:before {
    content: "⇄";
    color: #006600;
    font-weight: bold;
}

/* Remove duplicate old button styles - keep only this section */
body[data-tnt] .tnt_city .tnt_panel_minimize_btn {
    display: none !important;
}

/* Change the minimized state to show the first cell completely for both tables */
body[data-tnt] #tnt_info_resources.minimized,
body[data-tnt] #tnt_info_buildings.minimized {
    width: auto !important;
    min-width: auto !important;
    max-width: none !important;
    overflow: hidden !important;
}

/* Simple minimized state - just hide columns */
body[data-tnt] #tnt_info_resources.minimized table tr td:not(:first-child),
body[data-tnt] #tnt_info_resources.minimized table tr th:not(:first-child),
body[data-tnt] #tnt_info_buildings.minimized table tr td:not(:first-child),
body[data-tnt] #tnt_info_buildings.minimized table tr th:not(:first-child) {
    display: none !important;
}

/* towns abroad, tinted town by town: red = we occupy it, blue = we only have units there (Ronny, 2027-01-01) */
body[data-tnt] #tnt_info_resources tr.tnt_abroad_occupied > td {
    border-color: #a81414 !important;
    background-color: #fce8d6 !important;
}
body[data-tnt] #tnt_info_resources tr.tnt_abroad_occupied.tnt_selected,
body[data-tnt] #tnt_info_resources tr.tnt_abroad_occupied.tnt_selected > td:nth-child(n) {
    border-color: #a81414 !important;
}
body[data-tnt] #tnt_info_resources tr.tnt_abroad_guest > td {
    border-color: #1f4e8c !important;
    background-color: #e4eef6 !important;
}
body[data-tnt] #tnt_info_resources tr.tnt_abroad_guest.tnt_selected,
body[data-tnt] #tnt_info_resources tr.tnt_abroad_guest.tnt_selected > td:nth-child(n) {
    border-color: #1f4e8c !important;
}
/* building under way in a town abroad: the brown shade lies over the tint */
body[data-tnt] #tnt_info_resources tr.tnt_abroad_row > td.tnt_construction,
body[data-tnt] #tnt_info_resources tr.tnt_abroad_row > td.tnt_abroad_busy {
    box-shadow: inset 0 0 0 100px rgba(128, 64, 64, 0.3);
}

/* Show only the first cell when minimized - keep as table-cell */
body[data-tnt] #tnt_info_resources.minimized table tr th:first-child,
body[data-tnt] #tnt_info_resources.minimized table tr td:first-child,
body[data-tnt] #tnt_info_buildings.minimized table tr th:first-child,
body[data-tnt] #tnt_info_buildings.minimized table tr td:first-child {
    display: table-cell !important;
    width: auto !important;
    min-width: 60px !important;
}

/* Special handling for the header row when minimized */
body[data-tnt] #tnt_info_resources.minimized table thead tr,
body[data-tnt] #tnt_info_buildings.minimized table thead tr {
    display: table-row !important;
}

body[data-tnt] #tnt_info_resources.minimized table thead tr th:first-child,
body[data-tnt] #tnt_info_buildings.minimized table thead tr th:first-child {
    display: table-cell !important;
    width: auto !important;
}

/* Ensure the tables maintain proper structure when minimized */
body[data-tnt] #tnt_info_resources.minimized table,
body[data-tnt] #tnt_info_buildings.minimized table {
    width: auto !important;
}

/* FORCE exact same heights in minimized state - now completely independent */
body[data-tnt] #tnt_info_resources.minimized table tr.tnt_category_header,
body[data-tnt] #tnt_info_buildings.minimized table tr.tnt_category_header {
    height: 25px !important;
    max-height: 25px !important;
    display: table-row !important;
}

body[data-tnt] #tnt_info_resources.minimized table tr.tnt_category_header th,
body[data-tnt] #tnt_info_buildings.minimized table tr.tnt_category_header th {
    height: 25px !important;
    max-height: 25px !important;
    padding: 4px !important;
    vertical-align: middle !important;
    box-sizing: border-box !important;
    line-height: 17px !important;
    overflow: hidden !important;
}

/* Remove all conflicting minimized button positioning - buttons are now external */
/* 
body[data-tnt] #tnt_info_resources.minimized .tnt_control_buttons,
body[data-tnt] #tnt_info_buildings.minimized .tnt_control_buttons {
    // REMOVED - buttons are external now
}

body[data-tnt] #tnt_info_resources.minimized .tnt_control_buttons span,
body[data-tnt] #tnt_info_buildings.minimized .tnt_control_buttons span {
    // REMOVED - buttons are external now  
}
*/

/* FORCE exact same subcategory header height in minimized state */
body[data-tnt] #tnt_info_resources.minimized table tr.tnt_subcategory_header,
body[data-tnt] #tnt_info_buildings.minimized table tr.tnt_subcategory_header {
    height: 41px !important;
    min-height: 41px !important;
    max-height: 41px !important;
    display: table-row !important;
}

body[data-tnt] #tnt_info_resources.minimized table tr.tnt_subcategory_header th:first-child,
body[data-tnt] #tnt_info_buildings.minimized table tr.tnt_subcategory_header th:first-child {
    display: table-cell !important;
    height: 41px !important;
    min-height: 41px !important;
    max-height: 41px !important;
    line-height: 1.2 !important;
    vertical-align: middle !important;
    box-sizing: border-box !important;
    padding: 4px !important;
}

/* Override any conflicting styles for subcategory header cells in minimized state */
body[data-tnt] #tnt_info_resources.minimized table tr.tnt_subcategory_header th,
body[data-tnt] #tnt_info_buildings.minimized table tr.tnt_subcategory_header th {
    height: 41px !important;
    min-height: 41px !important;
    max-height: 41px !important;
    line-height: 1.2 !important;
    vertical-align: middle !important;
    box-sizing: border-box !important;
    padding: 4px !important;
}

body[data-tnt] #tnt_info_resources .tnt_building_maxed {
    background-color: #d4edda !important;
}
/* column headers can be dragged to reorder the columns inside their group */
body[data-tnt] #tnt_info_resources th[data-col-key] {
    cursor: move;
}

/* Config mode (gear button in the City header of the tables) */
/* Config mode (gear button at the right end of the first top header cell). Same box as the other panel buttons; the drawn gear follows the eye
   (cream with a dark outline, brown centre). On = green frame like the shown table's view button, pressed in, green centre. */
body[data-tnt] th.tnt_gear_cell:not(#_):not(#_):not(#_):not(#_) { position: relative; }
body[data-tnt] span.tnt_gear { position: absolute; right: 3px; top: 50%; margin-top: -9px; box-sizing: border-box; display: block; pointer-events: auto; }
body[data-tnt] span.tnt_gear:before, body[data-tnt] .tnt_gear_ico { content: ""; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M10 1.5h4l.6 3 1.4.6 2.6-1.7 2.8 2.8-1.7 2.6.6 1.4 3 .6v4l-3 .6-.6 1.4 1.7 2.6-2.8 2.8-2.6-1.7-1.4.6-.6 3h-4l-.6-3-1.4-.6-2.6 1.7-2.8-2.8 1.7-2.6-.6-1.4-3-.6v-4l3-.6.6-1.4-1.7-2.6 2.8-2.8 2.6 1.7 1.4-.6z' fill='%23fff8dc' stroke='%23333' stroke-width='1.6' stroke-linejoin='round'/%3E%3Ccircle cx='12' cy='12' r='3.8' fill='%23542c0f' stroke='%23333' stroke-width='1.2'/%3E%3C/svg%3E") center / contain no-repeat; }
body[data-tnt] span.tnt_gear:before { position: absolute; top: 1px; left: 1px; right: 1px; bottom: 1px; }
body[data-tnt] .tnt_gear_ico { display: inline-block; width: 14px; height: 14px; vertical-align: -3px; }
body[data-tnt] span.tnt_gear.tnt_gear_on { border-color: #006600 !important; background: linear-gradient(135deg, #B89B6A 0%, #D2B48C 100%) !important; box-shadow: 0 0 0 1px #006600, inset 0 1px 3px rgba(0, 0, 0, 0.45); }
body[data-tnt] span.tnt_gear.tnt_gear_on:before { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M10 1.5h4l.6 3 1.4.6 2.6-1.7 2.8 2.8-1.7 2.6.6 1.4 3 .6v4l-3 .6-.6 1.4 1.7 2.6-2.8 2.8-2.6-1.7-1.4.6-.6 3h-4l-.6-3-1.4-.6-2.6 1.7-2.8-2.8 1.7-2.6-.6-1.4-3-.6v-4l3-.6.6-1.4-1.7-2.6 2.8-2.8 2.6 1.7 1.4-.6z' fill='%23fff8dc' stroke='%23333' stroke-width='1.6' stroke-linejoin='round'/%3E%3Ccircle cx='12' cy='12' r='3.8' fill='%231f9a1f' stroke='%23333' stroke-width='1.2'/%3E%3C/svg%3E") center / contain no-repeat; }
body[data-tnt] .tnt_cfg_rel { position: relative; }
body[data-tnt] .tnt_cfg_over { position: absolute; left: 0; top: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: center; }
body[data-tnt] .tnt_cfg_input { width: 100%; height: 16px; box-sizing: border-box; margin: 0; padding: 0 2px; border: 1px solid #999; font-size: 11px; line-height: 14px; text-align: center; }
/* While typing the box grows past the cell so long numbers stay readable */
body[data-tnt] .tnt_cfg_select { width: 100%; height: 16px; box-sizing: border-box; margin: 0 0 1px 0; padding: 0; border: 1px solid #999; font-size: 10px; line-height: 14px; }
body[data-tnt] .tnt_cfg_input:focus { position: absolute; left: 50%; width: 100px; margin-left: -50px; z-index: 1000; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.4); }
body[data-tnt] .tnt_cfg_hide { margin: 0; }
/* Config mode: borders are kept in the background colour (and the current town's 2px frame too) so the table size does not change */
body[data-tnt] #tnt_info_resources tr.tnt_cfg_sel td, body[data-tnt] #tnt_info_buildings_content tr.tnt_cfg_sel td { border-top: 2px solid #fdf7dd !important; border-bottom: 2px solid #fdf7dd !important; }
body[data-tnt] #tnt_info_resources tr.tnt_cfg_sel td:first-child, body[data-tnt] #tnt_info_buildings_content tr.tnt_cfg_sel td:first-child { border-left: 2px solid #fdf7dd !important; }
body[data-tnt] #tnt_info_resources tr.tnt_cfg_sel td:last-child, body[data-tnt] #tnt_info_buildings_content tr.tnt_cfg_sel td:last-child { border-right: 2px solid #fdf7dd !important; }
body[data-tnt] #container body #tnt_info_army_content #tnt_army_table tr.tnt_cfg_sel td, body[data-tnt] #container body #tnt_info_navy_content #tnt_navy_table tr.tnt_cfg_sel td { border-top: 2px solid #fdf7dd !important; border-bottom: 2px solid #fdf7dd !important; }
body[data-tnt] #container body #tnt_info_army_content #tnt_army_table tr.tnt_cfg_sel td:first-child, body[data-tnt] #container body #tnt_info_navy_content #tnt_navy_table tr.tnt_cfg_sel td:first-child { border-left: 2px solid #fdf7dd !important; }
body[data-tnt] #container body #tnt_info_army_content #tnt_army_table tr.tnt_cfg_sel td:last-child, body[data-tnt] #container body #tnt_info_navy_content #tnt_navy_table tr.tnt_cfg_sel td:last-child { border-right: 2px solid #fdf7dd !important; }
/* the footer keeps the normal black border */
body[data-tnt] #tnt_info_resources td.tnt_config_footer, body[data-tnt] #tnt_info_buildings_content td.tnt_config_footer { border: 1px solid #000 !important; }
#tntOptionsView tr.tntOvHead td { background: #F2DFA6; font-weight: bold; border-top: 1px solid #D9A55B; }
body[data-tnt] #tnt_info_resources.tnt_jumponly .tnt_view_buttons { display: none !important; }
#tntOptionsView select.tntSelect { margin-left: 6px; font-size: 11px; }

/* Spy button: opens the tracked players dialog (a small eye, drawn inline; the spy picture is used for the window's corner badge only) */
body[data-tnt] .tnt_right_buttons .tnt_spy_btn:before {
    content: ""; position: absolute; top: 2px; left: 2px; right: 2px; bottom: 2px;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M1 12 C5 5 19 5 23 12 C19 19 5 19 1 12Z' fill='%23fff8dc' stroke='%23333' stroke-width='1.6'/%3E%3Ccircle cx='12' cy='12' r='4.2' fill='%23542c0f'/%3E%3Ccircle cx='12' cy='12' r='1.6' fill='%23000'/%3E%3C/svg%3E") center / contain no-repeat;
}
/* Corner badge of the tracked players window: the spy picture on the game's empty corner square (same placement as the options badge) */
#TNTPlayers { position: relative; }
#TNTPlayers_c::after { display: none !important; }
#TNTPlayers > .tntCornerIcon, #tntOptionsView .tntSpyCorner {
    position: absolute; left: 10px; top: -16px; width: 50px; height: 50px; box-sizing: border-box; z-index: 100; pointer-events: none;
    background: url(/cdn/all/both/characters/spy_espionage.png) center 2px / auto 44px no-repeat, linear-gradient(#FBEEC2, #E9CF8A);
    border: 2px solid #C9A35A; box-shadow: 1px 1px 2px rgba(0,0,0,.35);
}

/* Options navigation: a left side box (or, when the game builds none, a bar above the content) */
#tntOptNav .tntOptNavItem { cursor: pointer; display: block; box-sizing: border-box; width: 100%; margin: 3px 0; text-align: left; padding-left: 12px; }
#tntOptNav .tntOptNavItem.tntActive { filter: brightness(.88); font-weight: bold; box-shadow: inset 0 0 0 1px #8b6b3a; }
#tntOptNav.tntOptNavBar { display: flex; flex-wrap: wrap; gap: 4px; margin: 4px 15px 6px 3px; }
#tntOptNav.tntOptNavBar .tntOptNavItem { width: auto; margin: 0; }
#tntOptNav .tntOptPic { display: inline-block; width: 28px; height: 28px; vertical-align: middle; margin: -4px 8px -4px -4px; overflow: hidden; position: relative; }
#tntOptNav .tntOptNavItem { padding-top: 4px; padding-bottom: 4px; }
#tntOptNav .tntOptNavItem .tntOptPic { min-width: 28px; }
/* the game's three-state button strips (normal / hover / pressed), shown at half size */
#tntOptNav .tntOptPic.tntPicWorld, #tntOptNav .tntOptPic.tntPicIsland, #tntOptNav .tntOptPic.tntPicCity { width: 42px; min-width: 42px; margin-left: -8px; background-size: 42px auto; background-repeat: no-repeat; background-position: 0 0; }
#tntOptNav .tntPicWorld { height: 27px; background-image: url(/cdn/all/both/layout/btn_world.jpg); }
#tntOptNav .tntPicIsland { height: 27px; background-image: url(/cdn/all/both/layout/btn_island.jpg); }
#tntOptNav .tntPicCity { height: 29px; background-image: url(/cdn/all/both/layout/btn_city.png); }
#tntOptNav .tntOptNavItem:hover .tntPicWorld, #tntOptNav .tntOptNavItem:hover .tntPicIsland { background-position: 0 -27px; }
#tntOptNav .tntOptNavItem:hover .tntPicCity { background-position: 0 -29px; }
#tntOptNav .tntOptNavItem.tntActive .tntPicWorld, #tntOptNav .tntOptNavItem.tntActive .tntPicIsland { background-position: 0 -54px; }
#tntOptNav .tntOptNavItem.tntActive .tntPicCity { background-position: 0 -58px; }
/* TNT badge and spy get the same cream box the game's button strips have */
#tntOptNav .tntOptPic.tntPicBack { width: 42px; min-width: 42px; height: 27px; margin-left: -8px; }
#tntOptNav .tntOptPic { top: 1px; }
#tntOptionsView .tntPlain { margin: 0 0 8px 0; }
#tntOptionsView tr.tntSubRow td:first-child { padding-left: 22px; }
#tntOptionsView tr.tntSubRow.tntDim { opacity: 0.4; }
/* TNT dev report bar (dev builds only) */
body[data-tnt] .tnt_debug_bar {
    position: fixed !important;
    bottom: 8px;
    right: 8px;
    z-index: 1100 !important;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 8px;
    font: 11px Arial, Helvetica, sans-serif;
    color: #fff;
    background: rgba(0, 0, 0, 0.75);
    border: 1px solid #8B4513;
    border-radius: 4px;
    cursor: pointer;
    user-select: none;
}
body[data-tnt] .tnt_debug_bar.tnt_debug_bad { background: rgba(120, 0, 0, 0.85); }
body[data-tnt] .tnt_debug_bar.tnt_debug_flash { background: rgba(0, 110, 0, 0.9); }
body[data-tnt] .tnt_debug_bar .tnt_debug_clear {
    font-size: 10px;
    padding: 1px 6px;
    cursor: pointer;
}
body[data-tnt] .tnt_debug_storage {
    position: fixed !important;
    bottom: 40px;
    right: 8px;
    z-index: 1100 !important;
    max-height: 45vh;
    overflow: auto;
    padding: 4px 8px;
    font: 11px Arial, Helvetica, sans-serif;
    color: #fff;
    background: rgba(0, 0, 0, 0.75);
    border: 1px solid #8B4513;
    border-radius: 4px;
    cursor: pointer;
}
body[data-tnt] .tnt_debug_storage table { border-collapse: collapse; margin-top: 3px; }
body[data-tnt] .tnt_debug_storage td { padding: 0 6px 0 0; color: #fff; }
body[data-tnt] .tnt_debug_storage td.r { text-align: right; }
body[data-tnt] .tnt_debug_storage i { display: block; height: 6px; background: #d9a34a; }
body[data-tnt] .tnt_debug_storage .tnt_debug_small { color: #bbb; font-size: 10px; }
body[data-tnt] .tnt_debug_storage .tnt_debug_link { color: #ffd37a; text-decoration: underline; margin-left: 6px; }
body[data-tnt] .tnt_debug_tree {
    position: fixed !important; z-index: 1200 !important; left: 8%; top: 6%; width: 84%; height: 86%;
    display: none; overflow: hidden; box-sizing: border-box;
    font: 12px Arial, Helvetica, sans-serif; color: #fff; background: rgba(15, 12, 8, 0.96); border: 2px solid #8B4513; border-radius: 6px;
}
body[data-tnt] .tnt_debug_tree .tnt_tr_head { display: flex; align-items: center; gap: 10px; padding: 6px 10px; border-bottom: 1px solid #8B4513; background: rgba(139, 69, 19, 0.35); }
body[data-tnt] .tnt_debug_tree .tnt_tr_tab { padding: 3px 12px; border: 1px solid #8B4513; border-radius: 4px; cursor: pointer; }
body[data-tnt] .tnt_debug_tree .tnt_tr_tab.on { background: #8B4513; font-weight: bold; }
body[data-tnt] .tnt_debug_tree .tnt_tr_total { flex: 1; color: #ddd; }
body[data-tnt] .tnt_debug_tree .tnt_tr_btn { padding: 3px 10px; border: 1px solid #aaa; border-radius: 4px; cursor: pointer; }
body[data-tnt] .tnt_debug_tree .tnt_tr_body { height: calc(100% - 38px); overflow: auto; padding: 6px 10px; }
body[data-tnt] .tnt_debug_tree summary { cursor: pointer; padding: 1px 0; }
body[data-tnt] .tnt_debug_tree .tnt_tr_kids { margin-left: 18px; border-left: 1px dotted #6b4a2a; padding-left: 8px; }
body[data-tnt] .tnt_debug_tree .tnt_tr_leaf { padding: 1px 0 1px 14px; }
body[data-tnt] .tnt_debug_tree .tnt_tr_name { font-weight: bold; color: #f3e2b8; }
body[data-tnt] .tnt_debug_tree .tnt_tr_size { display: inline-block; min-width: 62px; text-align: right; color: #ffd37a; }
body[data-tnt] .tnt_debug_tree .tnt_tr_kind { color: #9ab; font-size: 11px; }
body[data-tnt] .tnt_debug_tree .tnt_tr_val { color: #9c9; font-family: Consolas, monospace; font-size: 11px; }
body[data-tnt] .tnt_debug_bar .tnt_debug_stbtn { font-size: 10px; padding: 1px 6px; cursor: pointer; }
body[data-tnt] .tnt_debug_bar .tnt_debug_stbtn.on { background: #8B4513; color: #fff; }`);
