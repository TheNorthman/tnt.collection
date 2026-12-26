// ==UserScript==
// @name         TNT Collection (dev)
// @version      3.5.0-dev.115
// @namespace    https://github.com/TheNorthman/tnt.collection/claude
// @author       Ronny
// @description  TNT Collection Tools for Ikariam
// @license      MIT
// @include      http*s*.ikariam.*/*
// @exclude      http*support*.ikariam.*/*
// @require      https://code.jquery.com/jquery-1.12.4.min.js
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_log
// @grant        GM_xmlhttpRequest
// @connect      api.ika-map.com
// @connect      www.ika-map.com
// @downloadURL  https://raw.githubusercontent.com/TheNorthman/tnt.collection/claude.ai/dist/tnt.collection.user.js
// @updateURL    https://raw.githubusercontent.com/TheNorthman/tnt.collection/claude.ai/dist/tnt.collection.user.js
// @homepageURL  https://github.com/TheNorthman/tnt.collection
// @supportURL   https://github.com/TheNorthman/tnt.collection/issues
// ==/UserScript==


(() => {
  // src/core/console.js
  var tntConsole = Object.assign({}, window.console);

  // src/core/templates.js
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

  // src/core/tnt.js
  var tnt = {
    version: GM_info.script.version,
    template,
    delay: (time) => new Promise((resolve) => setTimeout(resolve, time))
  };
  tnt.core = {};
  tnt.ui = {};
  tnt.utils = {};
  tnt.events = {};

  // src/ikariam/static/buildings.js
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
    get(key2, defaultValue = null) {
      return tnt.data.storage.settings?.[key2] ?? defaultValue;
    },
    // True when a value has been stored for the key (get() cannot tell, it returns its default for a missing key)
    has(key2) {
      return tnt.data.storage.settings?.[key2] !== void 0;
    },
    // Default for the simple on/off settings (see initDefaults)
    defaultFor(key2) {
      return this.defaults()[key2];
    },
    // Set setting value in new storage structure
    set(key2, value) {
      if (!tnt.data.storage.settings) {
        tnt.data.storage.settings = {};
      }
      tnt.data.storage.settings[key2] = value;
      tnt.core.storage.save();
    },
    // Toggle boolean setting
    toggle(key2) {
      const current = this.get(key2, this.defaultFor(key2) ?? false);
      this.set(key2, !current);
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
      for (const c of Object.values(tnt.data.storage.city || {})) {
        const b = c && c.buildings;
        if (!b) continue;
        let sum2 = 0;
        for (const t of types) for (const x of Array.isArray(b[t]) ? b[t] : []) sum2 += parseInt(x.level, 10) || 0;
        if (sum2 > best) best = sum2;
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
    setLayoutPrefs(prefs2) {
      this.set("layoutPrefs", prefs2);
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
      Object.entries(defaults).forEach(([key2, defaultValue]) => {
        if (!this.has(key2)) {
          this.set(key2, defaultValue);
        }
      });
      if (!this.get("maxedLvl")) {
        this.set("maxedLvl", {});
      }
      this.set("version", tnt.version);
    }
  };

  // src/core/data.js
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
  tnt.core.init = function() {
    document.body.dataset.tnt = "1";
    if (tnt.debug && typeof tnt.debug.init === "function") {
      tnt.debug.init();
    }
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
                const cityList3 = tnt.get.player.list.cities();
                const cityCount = Object.keys(cityList3).length;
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
            const cityList3 = tnt.get.player.list.cities();
            const cityCount = Object.keys(cityList3).length;
            if (cityCount > 1) {
              tnt.citySwitcher.start();
            } else if (cityCount === 1) {
              tnt.dataCollector.update();
            }
          }, 200);
        }
        const cityList2 = tnt.get.player.list.cities();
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

  // src/core/plugins.js
  function createPluginHost({ bus, getApi, debug: debug2 = {} }) {
    const defs = /* @__PURE__ */ new Map();
    const running = /* @__PURE__ */ new Map();
    const log = (m) => {
      try {
        debug2.log?.(m, 2);
      } catch {
      }
    };
    function start(id) {
      const def = defs.get(id);
      if (!def || running.has(id)) return false;
      const unsubs = [];
      const base = getApi() || {};
      const api2 = Object.freeze({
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
        def.init(api2);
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

  // src/shared/premiumBanner.js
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
  function applyGroupOrder(defaultKeys, saved2) {
    const result = [];
    if (Array.isArray(saved2)) {
      for (const k of saved2) if (defaultKeys.includes(k) && !result.includes(k)) result.push(k);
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
          const bar3 = document.createElement("div");
          bar3.id = "tntOptNav";
          bar3.className = "tntOptNavBar";
          bar3.innerHTML = m[1];
          v.insertBefore(bar3, v.querySelector(".tntPane").parentElement);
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
        const box2 = document.getElementById("TNTCollection");
        if (badge && box2) box2.appendChild(badge);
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
            const rep = { badge: d(badge), atBadgeCenter: at(r.left + 30, r.top + 30), atBadgeTopLeft: at(r.left + 6, r.top + 6), atLeftOfBadge: at(r.left - 10, r.top + 30), boxPseudo: [pseudo(box2, "::before"), pseudo(box2, "::after")], cPseudo: [pseudo(box2.parentElement, "::before"), pseudo(box2.parentElement, "::after")] };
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
      let fmt4 = function(obj) {
        if (!obj || typeof obj !== "object") return "";
        return Object.entries(obj).map(([k, v]) => `${k} <b>${v}</b>`).join(" &middot; ");
      };
      const line = (name, obj) => `<tr><td class="tntLayoutName">${name}</td><td>${fmt4(obj) || "-"}</td></tr>`;
      layoutDataHtml = `<table id="tntLayoutCurrentData"><tbody>
                ${line("City map", layoutPrefs.layout.citymap)}${line("Main box", layoutPrefs.layout.mainbox)}${line("Sidebar", layoutPrefs.layout.sidebar)}
            </tbody></table>`;
    }
    const dbg = tnt.settings.get("debug") || {};
    const cb = (id, checked) => `<input id="${id}" type="checkbox" class="notifications checkbox"${checked ? ' checked="checked"' : ""} />`;
    const esc7 = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    const help = (info) => info ? ` <span class="tntHelp" data-tip="${esc7(info)}">?</span>` : "";
    const row = (id, checked, name, info) => `<tr><td style="width:40px;">${cb(id, checked)}</td><td class="tntOpt">${name}${help(info)}</td></tr>`;
    const foldState = tnt.settings.get("optionsSections", {}) || {};
    const section = (title, rowsHtml, defaultOpen = true) => {
      const open = typeof foldState[title] === "boolean" ? foldState[title] : defaultOpen;
      return `
            <div class="tntBox">
                <h3${open ? "" : ' class="tntCollapsed"'} data-tnt-fold="${esc7(title)}">${title}</h3>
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
      ["tntShippingDryRun", tnt.settings.get("shippingDryRun", true) !== false, "Dry run", "Show everything but do not really send ships. Switch off to send for real."],
      ["tntTroopsDryRun", tnt.settings.get("troopsDryRun", true) !== false, "Troop quick send: dry run", "Army and Navy tables: select units, click a town to deploy them there. Dry run shows what would be sent without sending. Switch off to send for real."],
      ["tntShippingShiftDrop", tnt.settings.get("shippingShiftDrop", true) !== false, "Shift-drop repeats the last amount", "Hold Shift while dropping to send the last amount of that route without the dialog"]
    ]));
    const tabGeneral = cols(
      section("Interface", rows2([
        ["tntAllRemovePremiumOffers", settings.removePremiumOffers, "Remove premium offers", "Hide the premium advertising banners"],
        ["tntNotificationAdvisors", settings.notificationAdvisors, "Advisor notifications", "Show notifications from your advisors"],
        ["tntNotificationSound", settings.notificationSound, "Notification sound", "Play a sound with advisor notifications"],
        ["tntAllMuteCinema", settings.muteCinema, "Mute Cinema videos", "Start YouTube videos in the Cinema muted. Click the speaker in the player to hear them"]
      ])) + secNav + secFleet + section("Modules", tnt.core.modules.list().map((m) => row("tntModule_" + m.id, m.enabled, m.name, m.description || "")).join(""), false),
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
    const hideRow = (id, key2, name, info) => row(id, tnt.settings.get(key2, true) !== false, name, info).replace("<tr>", '<tr class="tntSubRow">');
    const featureRows = () => row("tntCityAutoHideGreen", tnt.settings.get("cityAutoHideGreen", false) === true, "Hide finished columns", "Leave a column out while every town shows it green. It comes back as soon as one town is not green. Only the ticked columns below are affected; all of them are dimmed while this is off") + hideRow("tntCityHideFinPopulation", "cityHideFinishedPopulation", "Population", "Hidden while every town has full housing") + hideRow("tntCityHideFinCitizens", "cityHideFinishedCitizens", "Citizens", "Hidden while no town has free citizens and open jobs") + hideRow("tntCityHideFinGold", "cityHideFinishedGold", "Gold per hour", "Hidden while every town has a positive income") + hideRow("tntCityHideFinScientists", "cityHideFinishedScientists", "Scientists", "Hidden while every town has a full Academy") + hideRow("tntCityHideFinHappiness", "cityHideFinishedHappiness", "Happiness", "Hidden while every town is above 0 and below 90") + row("tntCityTransportOnlyComing", tnt.settings.get("cityTransportOnlyWhenComing", true) !== false, "Transport only while something is coming", "Show the Transport columns (Resources and Buildings table) only while a town has ships on their way. Off = always shown");
    const tabCity = `<div class="tntPlain"><table class="table01"><tbody>${row("tntCityShowResources", resourceSettings.showResources, "Show TNT overview", "Show the TNT overview panel (the tables at the bottom of the screen). Off hides all of it")}</tbody></table></div>` + cols(
      section("Resource table", overviewRows()) + section("Resource table features", featureRows()) + section("Buildings table", row("tntCityShowTransportBuildings", resourceSettings.showTransportBuildings, "Transport columns", "Merchant ships and freighters on their way, as the last columns of the Buildings table")) + section("Army and Navy tables", row("tntCityShowTransportMilitary", resourceSettings.showTransportMilitary, "Transport column", 'Soldiers (Army table) and war ships (Navy table) on their way to each town, as the last column. Shown only while something is coming, unless "Transport only while something is coming" is off')),
      section("Tables (all off = a quick list of your towns)", rows2([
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
      ["tntIslandShowCityLvl", settings.showCityLvl, "Town levels on islands", "Show the town hall level of each town on the island"]
    ])), "");
    const tabWorld = cols(section("World map", rows2([
      ["tntWorldDimUninhabited", tnt.settings.get("worldDimUninhabited", true) !== false, "Dim uninhabited islands", "Show islands without any towns at half brightness on the world map"]
    ])), "");
    const on = (k) => tnt.settings.get(k, true) !== false;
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
      const state3 = Object.assign({}, tnt.settings.get("optionsSections", {}) || {});
      state3[$(this).attr("data-tnt-fold")] = !$(this).hasClass("tntCollapsed");
      tnt.settings.set("optionsSections", state3);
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
      "tntShippingDryRun": "shippingDryRun",
      "tntTroopsDryRun": "troopsDryRun",
      "tntShippingShiftDrop": "shippingShiftDrop"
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
      const [map, key2] = listFor(name);
      const list = map.get(key2);
      if (!list) return;
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
      if (!list.length) map.delete(key2);
    }
    function on(name, fn) {
      if (typeof name !== "string" || typeof fn !== "function") throw new TypeError("bus.on(name, fn) needs a string and a function");
      const [map, key2] = listFor(name);
      if (!map.has(key2)) map.set(key2, []);
      map.get(key2).push(fn);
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
      for (const [key2, list] of prefix) if (name.startsWith(key2)) targets.push(...list);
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
        get: (key2, fallback = null) => {
          const d = read(name).data;
          return key2 in d ? d[key2] : fallback;
        },
        set: (key2, value) => {
          const d = read(name).data;
          d[key2] = value;
          return write(name, d);
        },
        remove: (key2) => {
          const d = read(name).data;
          delete d[key2];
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
        const { version, settings, city, foreign, spy, avatar, ...rest } = old;
        const ok = ns("settings").replace(settings && typeof settings === "object" ? settings : {}) && ns("ikariam").replace({ city: city || {}, foreign: foreign || {}, spy: spy || {}, avatar: avatar || {} }) && ns("core").replace({ schema: SCHEMA, migratedFromVersion: version ?? null, migratedByVersion: scriptVersion, legacyExtra: rest });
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
      const { version, settings, city, foreign, spy, avatar, island, ...rest } = obj || {};
      const core = ns("core").all();
      return ns("settings").replace(settings || {}) && ns("ikariam").replace({ city: city || {}, foreign: foreign || {}, spy: spy || {}, avatar: avatar || {}, ...island ? { island } : {} }) && ns("core").replace({ ...core, schema: SCHEMA, version: version ?? core.version ?? null, legacyExtra: rest });
    }
    return { ns, migrate, loadLegacyShape, saveLegacyShape };
  }
  tnt.core.store = createStore(globalThis.localStorage, {
    onWarn: (m) => tnt.core.debug?.warn?.(`[TNT] ${m}`, 1)
  });

  // src/core/modules.js
  function createModuleManager({ bus, store: store2, debug: debug2 = {} }) {
    const log = (level, msg) => {
      try {
        (debug2[level] || debug2.log)?.call(debug2, msg, 1);
      } catch {
      }
    };
    const defs = /* @__PURE__ */ new Map();
    const running = /* @__PURE__ */ new Map();
    const core = () => store2.ns("core");
    const settingsNs = () => store2.ns("settings");
    function isEnabled(id) {
      const flags = core().get("enabled", {});
      if (id in flags) return !!flags[id];
      return defs.get(id)?.defaultEnabled !== false;
    }
    function optionsOf(id) {
      const def = defs.get(id);
      const saved2 = settingsNs().get("modules", {})[id] || {};
      const out = {};
      for (const [k, spec] of Object.entries(def?.options || {})) out[k] = k in saved2 ? saved2[k] : spec.default;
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
        get: (key2) => optionsOf(id)[key2],
        all: () => optionsOf(id),
        set: (key2, value) => {
          if (!(key2 in (defs.get(id).options || {}))) throw new Error(`module ${id} has no option "${key2}"`);
          const all = settingsNs().get("modules", {});
          all[id] = { ...all[id] || {}, [key2]: value };
          return settingsNs().set("modules", all);
        }
      };
      return { ctx: { id, bus: scopedBus, settings, storage: store2.ns(`mod:${id}`), debug: debug2 }, unsubs };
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
  tnt.utils.safeGet = function(getter, defaultValue = null) {
    try {
      return getter();
    } catch (e) {
      tnt.core.debug.log(`Error in safeGet: ${e.message}`);
      return defaultValue;
    }
  };

  // src/ikariam/hook.js
  tnt.core.events = {
    init() {
      tnt.core.debug.log("[TNT] Responder overrides are replaced by the parseResponse hook (see hook-observe.js)", 2);
    }
  };

  // src/ikariam/normalize.js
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
  var perResource = (src) => Object.fromEntries(RES.map(([name, key2]) => [name, num(src?.[key2])]));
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
  function selectedCityId(menu2) {
    const sel2 = menu2 && typeof menu2.selectedCity === "string" ? menu2.selectedCity : null;
    const m = sel2 && /^city_(\d+)$/.exec(sel2);
    return m ? Number(m[1]) : null;
  }
  function normalizeCityList(menu2) {
    if (!menu2 || typeof menu2 !== "object") return null;
    const out = [];
    for (const [k, v] of Object.entries(menu2)) {
      if (!/^city_\d+$/.test(k) || !v || typeof v !== "object") continue;
      out.push({ id: num(v.id), name: str(v.name), coords: str(v.coords), tradegood: num(v.tradegood), relationship: str(v.relationship) });
    }
    return out;
  }
  function isIslandBackground(b) {
    return !!b && typeof b === "object" && !Array.isArray(b.position) && Array.isArray(b.cities) && b.islandId !== void 0 && String(b.islandId) === String(b.id);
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
        plague: c?.infestedByPlague === true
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

  // src/ikariam/fleetView.js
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
  function textSeconds(text2) {
    if (!text2) return null;
    let sec = 0, found = false;
    for (const m of String(text2).matchAll(/(\d+)\s*([dhms])/g)) {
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
        const num12 = (x) => Number(String(x).replace(/[.,]/g, ""));
        units = { count: load ? num12(load[1]) : Object.values(byUnit).reduce((a, b) => a + b, 0), capacity: load ? num12(load[2]) : null, byUnit };
        const n2 = /<td[^>]*>\s*(\d+)\s*(?:<|\s)/.exec(chunk);
        if (n2 && !ships.transport && !ships.freighter && !ships.premium) ships.transport = Number(n2[1]);
      }
      const payload = troops ? null : /<div class="payload">([\s\S]*?)<\/div>/.exec(chunk);
      if (payload) for (const m of payload[1].matchAll(/title="([\d.,]+) ([^"]+)"/g)) {
        if (seen.has(m[0])) continue;
        seen.add(m[0]);
        const key2 = goodKey(decode(m[2])), n2 = Number(m[1].replace(/[.,]/g, ""));
        if (key2) cargo[key2] = (cargo[key2] || 0) + n2;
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
  var digits = (s) => {
    const d = String(s ?? "").replace(/\D/g, "");
    return d === "" ? null : Number(d);
  };
  function parseUpgradeCost(html) {
    if (typeof html !== "string") return null;
    const start = html.indexOf('id="buildingUpgrade"');
    if (start < 0) return null;
    const end = html.indexOf('id="informationSidebar"', start);
    const box2 = html.slice(start, end > start ? end : start + 6e3);
    const link = box2.match(/cityId=(\d+)&(?:amp;)?position=(\d+)/);
    const head = box2.match(/<h4>([^<]*)<\/h4>\s*<ul class="resources/);
    const level = head ? digits(head[1]) : null;
    if (!link || level === null) return null;
    const out = { cityId: Number(link[1]), position: Number(link[2]), level, wood: 0, wine: 0, marble: 0, crystal: 0, sulfur: 0, time: null };
    for (const m of box2.matchAll(/<li class="(wood|wine|marble|crystal|sulfur)\b[^"]*"([^>]*)>\s*<span class="accesshint">[^<]*<\/span>([^<]*)</g)) {
      const title = m[2].match(/title="([^"]*)"/);
      const n2 = digits(title ? title[1].split(":").pop() : null) ?? (/[a-zA-Z]/.test(m[3]) ? null : digits(m[3]));
      if (n2 === null) return null;
      out[m[1]] = n2;
    }
    const time = box2.match(/<li class="time">\s*<span class="accesshint">[^<]*<\/span>\s*([^<]*)/);
    out.time = time ? time[1].trim() || null : null;
    return out;
  }

  // src/ikariam/mineView.js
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
        const pct3 = signed(r[3]);
        const id = (/id="js_resource_tooltip_([a-zA-Z_]+?)(?:_production)?_bonus"/.exec(r[2]) || [])[1];
        if (pct3 !== null) bonuses.push({ label: text(r[1]).replace(/:$/, "").trim(), pct: pct3, ...id ? { key: { god: "god", adVideo: "adVideo", helios_tower: "helios", premium: "premium", server: "server" }[id] || id } : {} });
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
    const num12 = (v) => Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : null;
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
          const v = num12(sl[k]);
          if (v !== null && v > 0) return v;
        }
        return null;
      })(),
      workers: num12(tpl.valueWorkers),
      citizens: num12(tpl.valueCitizens),
      income: num12(tpl.valueWorkCosts),
      // a screen read from the page (not a reply) has no slider data: production = workers x (1 + the added bonuses)
      ratio: num12(cb.production_ratio) ?? (bonuses.length ? 1 + bonuses.reduce((a, b) => a + b.pct, 0) / 100 : null),
      basic: num12(tpl.js_resource_tooltip_basic_production?.text),
      total: num12(tpl.js_resource_tooltip_total_production?.text),
      bonuses,
      motivationEnd: num12(cd?.enddate),
      players
    };
  }

  // src/ikariam/researchView.js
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
  var RESOURCES = ["wood", "wine", "marble", "crystal", "sulfur"];
  var REDUCER = { wood: "carpentering", wine: "vineyard", marble: "architect", crystal: "optician", sulfur: "fireworker" };
  var pct = (lvl) => Math.min(50, Math.max(0, Number(lvl) || 0)) / 100;
  function reducerLevels(buildings) {
    const out = {};
    const list = Array.isArray(buildings) ? buildings : Object.entries(buildings || {}).flatMap(([type, l]) => (Array.isArray(l) ? l : []).map((b) => ({ ...b, type })));
    for (const r of RESOURCES) out[r] = list.filter((b) => b.type === REDUCER[r]).reduce((m, b) => Math.max(m, Number(b.level) || 0), 0);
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
      for (const r of RESOURCES) {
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
    const same3 = entries.filter((e) => e.type === target.type && e.level === target.level);
    if (!same3.length) return null;
    const exact = same3.find((e) => RESOURCES.every((r) => pct(e.reducers?.[r]) === pct(target.reducers?.[r])));
    const pickEntry = exact || same3[0];
    const out = { time: pickEntry.time ?? null, approx: false };
    for (const r of RESOURCES) {
      const have = same3.find((e2) => pct(e2.reducers?.[r]) === pct(target.reducers?.[r]));
      if (have) {
        out[r] = have[r];
        continue;
      }
      if (worldDiscount === null) {
        out[r] = null;
        out.approx = true;
        continue;
      }
      const e = same3[0], den = 1 - worldDiscount - pct(e.reducers?.[r]);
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
    const find2 = (o, depth = 0) => {
      if (!o || typeof o !== "object" || depth > 4) return null;
      for (const k of ["max_value", "maxValue", "upper_limit", "max"]) {
        const v = numc(o[k]);
        if (v !== null && v > 0) return v;
      }
      for (const v of Object.values(o)) {
        const r = find2(v, depth + 1);
        if (r !== null) return r;
      }
      return null;
    };
    const max = find2(sl);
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
      const text2 = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
      const m = /Growth\s*:?\s*([+-]?\d[\d,]*(?:\.\d+)?)/i.exec(text2);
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
      const text2 = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
      const s = /([+-]?\d[\d,]*)\s*Satisfied\s+citizens/i.exec(text2);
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
  function parseTroops(html) {
    if (typeof html !== "string" || !html.includes("militaryList")) return null;
    const cut = html.indexOf('id="tabShips"');
    const parts = { army: cut >= 0 ? html.slice(0, cut) : html, fleet: cut >= 0 ? html.slice(cut) : "" };
    const out = { army: {}, fleet: {} };
    for (const kind of ["army", "fleet"]) {
      const box2 = parts[kind].split('<div class="contentBox01h"').find((b) => b.includes("militaryList"));
      if (!box2) continue;
      for (const table of box2.split("<table").slice(1)) {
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
    const state3 = { view: null, cityId: null, player: null, resources: null, capacity: null, production: null, transporters: null, cities: null, cityInfo: null, buildings: null, island: null };
    const byCity = {};
    let ready = false;
    const observedAt = {};
    const emit = (name, payload) => bus.emit(`ikariam:${name}`, payload, "ikariam");
    function commit(domain, value) {
      observedAt[domain] = now();
      if (same(state3[domain], value)) return false;
      state3[domain] = clone(value);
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
        townHall: found.view === "townHall" ? parseTownHall(found.template, found.thHtml) : null,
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
          const known = normalizeHeader(model.headerData).cities;
          if (fv.city.ownerName && fv.buildings.length && Array.isArray(known) && !isOwnId(fv.city.id, known)) emit("foreignCity.seen", { city: fv.city, buildings: fv.buildings });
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
      const prev = { view: state3.view, cityId: state3.cityId };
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
      if (source === "bootstrap" && state3.view !== null) view = null;
      const viewChanged = view !== null && view !== state3.view;
      if (view !== null) state3.view = view;
      const cityId = background?.city.id ?? header?.selectedCityId ?? state3.cityId;
      const cityChanged = cityId !== null && cityId !== state3.cityId;
      if (cityId !== null) state3.cityId = cityId;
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
      const headerId = header ? header.selectedCityId ?? state3.cityId : null;
      if (header && headerId !== null && header.isOwnCity !== false && (header.cities === null || header.cities === void 0 || isOwnId(headerId, header.cities) || header.selectedCityId === null)) {
        const slot = slotFor(headerId);
        for (const d of ["resources", "capacity", "production"]) {
          slot[d] = clone(header[d]);
          slot.observedAt[d] = t;
        }
      }
      if (background && background.city.id !== null && isOwnId(background.city.id, state3.cities)) {
        const slot = slotFor(background.city.id);
        slot.buildings = clone(background.buildings);
        slot.cityInfo = clone(background.city);
        slot.observedAt.buildings = slot.observedAt.cityInfo = t;
      } else if (background && background.city.id !== null && background.city.ownerName && Array.isArray(state3.cities) && background.buildings.length) {
        emit("foreignCity.seen", { city: clone(background.city), buildings: clone(background.buildings) });
      }
      let militaryCityId = null;
      if (military) {
        const mid = header?.selectedCityId ?? state3.cityId;
        if (mid !== null && mid !== void 0 && isOwnId(mid, state3.cities)) {
          const slot = slotFor(mid);
          if (!same(slot.military, military)) {
            militaryCityId = mid;
          }
          slot.military = clone(military);
          slot.observedAt.military = t;
        }
      }
      let townHallCityId = null;
      if (townHall) {
        const hid = header?.selectedCityId ?? state3.cityId;
        if (hid !== null && hid !== void 0 && isOwnId(hid, state3.cities)) {
          const slot = slotFor(hid);
          if (!same(slot.townHall, townHall)) townHallCityId = hid;
          slot.townHall = clone(townHall);
          slot.observedAt.townHall = t;
        }
      }
      if (tavern) {
        const vid = header?.selectedCityId ?? state3.cityId;
        if (vid !== null && vid !== void 0 && isOwnId(vid, state3.cities)) {
          const slot = slotFor(vid);
          slot.tavern = { ...slot.tavern || {}, ...clone(tavern) };
          slot.observedAt.tavern = t;
          emit("tavern.updated", { cityId: vid });
        }
      }
      if (academy) {
        const vid = header?.selectedCityId ?? state3.cityId;
        if (vid !== null && vid !== void 0 && isOwnId(vid, state3.cities)) {
          const slot = slotFor(vid);
          slot.academy = clone(academy);
          slot.observedAt.academy = t;
          emit("academy.updated", { cityId: vid });
        }
      }
      let costCity = null, costPosition = null;
      if (upgrade) {
        const cost = parseUpgradeCost(upgrade.html);
        if (cost && isOwnId(cost.cityId, state3.cities)) {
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
      const firstReady = !ready && state3.player !== null && state3.cityInfo !== null && state3.resources !== null && failed.length === 0;
      const initial = source === "bootstrap";
      if (viewChanged) emit("view.changed", { view: state3.view, previous: prev.view, ...initial ? { initial: true } : {} });
      else if (viewRefreshed) emit("view.refreshed", { view: state3.view });
      if (cityChanged) emit("city.changed", { cityId: state3.cityId, previous: prev.cityId });
      const id = { cityId: state3.cityId };
      if (changed.includes("player")) emit("player.updated", {});
      if (changed.includes("cities")) emit("city.list.changed", {});
      if (changed.includes("resources")) emit("resources.updated", id);
      if (changed.includes("production")) emit("production.updated", id);
      if (changed.includes("buildings")) emit("buildings.updated", id);
      if (changed.includes("transporters")) emit("military.transporters.updated", {});
      if (militaryCityId !== null) emit("military.updated", { cityId: militaryCityId });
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
      // Read-only copy of everything observed so far. The getter layer (step 4) is built on this.
      snapshot: () => deepFreeze({ ...clone(state3), observedAt: { ...observedAt } })
    };
  }

  // src/ikariam/premiumView.js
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
    const sel2 = /<option\b[^>]*value="([^"]*)"[^>]*selected="selected"/i.exec(h);
    if (!sel2 || sel2[1] !== "1") return null;
    const towns = {};
    for (const m of h.matchAll(/id="js_city(\d+)_consumption"[^>]*>\s*([^<]*)</gi)) {
      const v = num4(m[2].replace(/,/g, ""));
      if (v !== null && /\/h/.test(m[2])) towns[m[1]] = { consumption: v };
    }
    return Object.keys(towns).length ? { type: "wine", towns } : null;
  }

  // src/ikariam/cityDetails.js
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
    let has = false, tpl = null;
    for (const t of tuples) {
      if (!Array.isArray(t)) continue;
      if (t[0] === "changeView" && Array.isArray(t[1]) && t[1][0] === "cityDetails") has = true;
      if (t[0] === "updateTemplateData" && t[1] && typeof t[1] === "object" && "js_selectedCityOwnerName" in t[1]) tpl = t[1];
    }
    if (!has || !tpl) return null;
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
  var strip2 = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&bull;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  function parsePoints(text2) {
    const m = /^\s*([\d][\d,.\s]*?)\s*([kKmMbB])?\s*$/.exec(String(text2 ?? ""));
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
    const sel2 = [...html.matchAll(/<select\b[^>]*>([\s\S]*?)<\/select>/gi)].map((m) => m[1]);
    for (const body of sel2) {
      const opt2 = /<option\b[^>]*\bselected\b[^>]*>([\s\S]*?)<\/option>/i.exec(body);
      const full = /<option\b([^>]*\bselected\b[^>]*)>/i.exec(body);
      if (opt2 && full && /Total|score|point|builder|scien|military|gold|trader|resource|donat|pillag|capture|offens|defen|research|building/i.test(strip2(body))) {
        label = strip2(opt2[1]);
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

  // src/shared/battleGrid.js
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
    const side3 = (key2, S, short) => {
      const s = g[key2], lis = s.res.map(([t, n2]) => `<li><div class="${g.k} normal ${esc(t)}"></div>${n2}</li>`).join("");
      const slot = (it) => it === 0 ? '<div class="slot empty"></div>' : typeof it === "number" ? `<div style="width:${it}px"></div>` : `<div class="slot ${g.k} ${esc(it[5] || "normal")} ${esc(it[0])}"><div class="hitpoints"></div><div class="loss" style="height:${it[3]}px"></div>${it[4] === null ? "" : `<div class="ammo"></div><div class="ammoLoss" style="height:${it[4]}px"></div>`}<div class="number center"> ${it[1]} (-${it[2]}) </div></div>`;
      return `<div id="res${S}"><div class="nav"><ul><li><a id="js_${short}Back" class="pointer">&lt;&lt;</a></li><li class="res">Reserve</li><li><a id="js_${short}Fore" class="pointer">&gt;&gt;</a></li></ul></div><div class="${esc(g.uc)}">${lis ? `<ul id="${key2 === "a" ? "attacker" : "defender"}Page1">${lis}</ul>` : ""}</div></div><div class="${esc(g.fc)}" id="field${S}">${s.loc.map((l) => `<div class="location ${esc(l[0])}">${l.slice(1).map(slot).join("")}</div>`).join("")}</div>`;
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
    const mark = c.v === 2 ? "u" : "s";
    let i = 0;
    const side3 = (sk, r) => ({ res: r, loc: sk.loc.map((l) => l.map((it, n2) => n2 > 0 && it === mark ? slots[i++] : it)) });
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
  var side = (text2) => {
    const m = /^(.*?)\s+from\s+(.+)$/i.exec(text2.trim());
    return { ...splitName(m ? m[1] : text2), town: m ? m[2].trim() : "" };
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
      const same3 = ls[i].replace(re, "").trim();
      return same3 || ls[i + 1] || "";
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
          const cls = c[1], txt3 = lines(c[2]).join(" ");
          if (/\bfirstCol\b/.test(cls)) continue;
          if (/\bnumbers2\b/.test(cls)) {
            if (cur) {
              cur.lost = Number((/(\d[\d,.]*)/.exec(txt3) || [0, 0])[1].toString().replace(/[,.]/g, ""));
              cur = null;
            }
          } else if (/\bnumbers\b/.test(cls)) {
            cur = { units: Number(txt3.replace(/[^\d]/g, "")) || 0, lost: 0 };
            cells2.push(cur);
          } else if (/\bcenter\b/.test(cls)) cells2.push(null);
        }
        rep.outcome.push({ round, group, side: /attackerLine/.test(first[1]) ? "attacker" : /defenderLine/.test(first[1]) ? "defender" : "", name: lines(first[2]).join(" "), cells: cells2.map((c, i) => c ? { type: types[i] || `type ${i + 1}`, ...c } : null) });
      }
    }
    const res = (/<div class="result"[\s\S]*?(?=<div class="footer")/i.exec(html) || [""])[0];
    rep.loot = [];
    for (const m of res.matchAll(/<li\b[^>]*class="[^"]*value[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)) {
      const amount = Number(((/(\d[\d,.]*)/.exec(lines(m[1]).join(" ")) || [])[1] || "0").replace(/[,.]/g, ""));
      const name = ((/<img\b[^>]*\b(?:title|alt)="([^"]*)"/i.exec(m[1]) || [])[1] || "").trim();
      if (amount > 0) rep.loot.push({ amount, res: LOOT_NAMES[name.toLowerCase()] || name.toLowerCase(), hint: name });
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
    const num12 = (x) => Number(String(x).replace(/[,.]/g, ""));
    return { id, round: +rd[1], rounds: +rd[2], at: parseGameDate((/\((\d{1,2}\.\d{1,2}\.\d{4}[^)]*)\)/.exec(toText(h)) || [])[1]), units: un ? num12(un[1]) : null, lost: un ? num12(un[2]) : null, morale: mo ? +mo[1] : null, def: sizes[1] ? { units: num12(sizes[1][1]), lost: num12(sizes[1][2]), morale: morales[1] ? +morales[1][1] : null } : null, grid: parseGrid(extractBattlefield(h)) };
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
  function mergeSpies(store2, ev, now = Date.now()) {
    var _a, _b;
    const homes = store2.homes || (store2.homes = {});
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
    const text2 = html.replace(/<input\b[^>]*\bvalue="(\d+)"[^>]*>/gi, " [[$1]] ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
    const names2 = [...ownNames].filter(Boolean).sort((a, b) => b.length - a.length);
    const events = [];
    const add = (re, kind, f) => {
      let m;
      while (m = re.exec(text2)) events.push({ pos: m.index, kind, v: f(m) });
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
    const tm = /total of ([\d,]+) cultural goods/i.exec(text2);
    return towns.length ? { towns, total: tm ? Number(tm[1].replace(/,/g, "")) : null } : null;
  }

  // src/ikariam/static/units.js
  var ARMY_SPRITE = "/cdn/all/both/characters/military/unitsprites_x34_y35_enhanced.png";
  var FLEET_SPRITE = "/cdn/all/both/characters/fleet/unitfleets_x34_y34_enhanced.png";
  var ARMY_ROW_Y = -36;
  var FLEET_ROW_Y = -35;
  var army = (code, key2, name, file, x) => ({ code, key: key2, name, kind: "army", icon: file ? `/cdn/all/both/characters/military/x60_y60/y60_${file}_faceright.png` : null, sprite: { url: ARMY_SPRITE, x, y: ARMY_ROW_Y, w: 34, h: 35 } });
  var fleet = (code, key2, name, file, x) => ({ code, key: key2, name, kind: "fleet", icon: `/cdn/all/both/characters/fleet/60x60/ship_${file}_faceright.png`, sprite: { url: FLEET_SPRITE, x, y: FLEET_ROW_Y, w: 34, h: 34 } });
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
      return {
        id: Number(e.id) || null,
        type: e.type === "fleet" ? "fleet" : "army",
        mission: String(e.missionIconClass || ""),
        text: String(e.missionText || ""),
        state: Number(e.missionState) || 0,
        loading: Number(e.missionState) === 1 || /\(loading\)/i.test(String(e.missionText || "")),
        // loading: eventTime is when loading ends (departure), not the arrival (Ronny's s62 report 2026-12-26)
        returning: !!(e.isReturning || e.isFleetReturning),
        hostile: !!m.isHostile,
        own: !!m.isOwnArmyOrFleet,
        fight: !!e.isInFight,
        inSec: now && Number.isFinite(Number(m.eventTime)) ? Math.max(0, Number(m.eventTime) - now) : null,
        units,
        ships,
        warShips: warShips.reduce((a, s) => a + s.n, 0),
        soldiers: units.reduce((a, u) => a + u.n, 0),
        resources: (m.resources || []).map((r) => ({ css: r.cssClass, n: n(r.amount) })),
        from: side2(m.origin),
        to: side2(m.target)
      };
    });
    return { events, rawSample: p.militaryAndFleetMovements.slice(0, 2) };
  }
  function unitIconUrl(css2) {
    const c = String(css2 || "").toLowerCase();
    const list = c.startsWith("ship_") ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const u = list.find((x) => x.icon && (x.icon.toLowerCase().includes(`_${c}_faceright`) || x.icon.toLowerCase().includes(`/${c}_faceright`))) || list.find((x) => String(x.key).toLowerCase() === c);
    return u?.icon || null;
  }
  function troopsTo(store2, cityId, now = Date.now()) {
    if (!store2 || !Array.isArray(store2.events)) return [];
    return store2.events.filter((e) => e.own && !e.hostile && Number(e.to?.id) === Number(cityId) && Number.isFinite(e.arriveAt) && e.arriveAt > now && (e.soldiers > 0 || e.warShips > 0)).map((e) => ({ eventId: e.id, troops: true, returning: e.returning, arriveAt: e.arriveAt, startAt: e.startAt || null, loading: !!e.loading, loadEndsAt: e.loadEndsAt || null, firstSeen: e.firstSeen || null, journeyEst: !!e.journeyEst, startEst: !!e.startEst, soldiers: e.soldiers, warShips: e.warShips, units: { count: e.soldiers + e.warShips }, unitList: e.units.concat(e.ships.filter((x) => !TRANSPORT_SHIPS.test(x.css))), to: e.to, other: e.from, mission: e.mission, fromMoves: true })).sort((a, b) => a.arriveAt - b.arriveAt);
  }
  function unitCodeOf(css2) {
    const c = String(css2 || "").toLowerCase();
    if (!c || TRANSPORT_SHIPS.test(c)) return null;
    const list = c.startsWith("ship_") ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const u = list.find((x) => x.icon && (x.icon.toLowerCase().includes(`_${c}_faceright`) || x.icon.toLowerCase().includes(`/${c}_faceright`))) || list.find((x) => String(x.key).toLowerCase() === c);
    return u?.code || null;
  }
  function estimateTroopJourney(routes, cities, fromId, toId, classes) {
    const xy2 = (id) => {
      const m = /(\d+)\s*:\s*(\d+)/.exec(String(cities?.[id]?.cityIslandCoords || ""));
      return m ? [Number(m[1]), Number(m[2])] : null;
    };
    const dist = (a, b) => {
      const p = xy2(a), q = xy2(b);
      return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : null;
    };
    const cl = [...new Set(classes || [])].sort();
    if (!cl.length) return null;
    const secOf = (rec) => rec[cl.join("+")] || (cl.every((c) => rec[c] > 0) ? Math.max(...cl.map((c) => rec[c])) : 0);
    const want = dist(fromId, toId);
    if (want === null) return null;
    const per = [], same3 = [];
    for (const [k, rec] of Object.entries(routes || {})) {
      if (!rec || typeof rec !== "object") continue;
      const [pair2] = k.split("|"), [a, b] = pair2.split(">"), sec = secOf(rec), d = dist(a, b);
      if (!(sec > 0) || d === null) continue;
      if (d > 0) per.push(sec / d);
      else same3.push(sec);
    }
    const median = (v) => {
      if (!v.length) return null;
      const s = v.slice().sort((x, y) => x - y);
      return s[Math.floor(s.length / 2)];
    };
    const est = want > 0 ? median(per) === null ? null : median(per) * want : median(same3);
    return est > 0 ? Math.round(est) : null;
  }

  // src/ikariam/movementProbe.js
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
  var CARGO_FIELD = { wood: "cargo_resource", wine: "cargo_tradegood1", marble: "cargo_tradegood2", crystal: "cargo_tradegood3", sulfur: "cargo_tradegood4" };
  var DEFAULT_SHIP_CAPACITY = 500;
  var FREIGHTER_CAPACITY = 5e4;
  var FREIGHTER_SLOWDOWN = 20;
  var num7 = (m) => m ? Number(m[1]) : null;
  var cfgNum = (html, key2) => num7(new RegExp(`'${key2}'\\s*:\\s*(-?[\\d.]+)`).exec(html));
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
    const journeySeconds2 = num7(/'journeyDuration'\s*:\s*([\d.]+)/.exec(html));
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
      freeShips: num7(/'availableTransporters'\s*:\s*(\d+)/.exec(html)),
      shipCapacity: num7(/'maxCapacityPerTransport'\s*:\s*(\d+)/.exec(html)) || DEFAULT_SHIP_CAPACITY,
      loadingSpeed: num7(/'loadingSpeed'\s*:\s*([\d.]+)/.exec(html)),
      // large slow freighters (50,000 goods each, 20 times slower, see game-mechanics.md); the form only has their inputs when some are free
      freeFreighters: num7(/'freeFreighters'\s*:\s*(\d+)/.exec(html)) ?? 0,
      freighterCapacity: num7(/'freighterCapacity'\s*:\s*(\d+)/.exec(html)) || FREIGHTER_CAPACITY,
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
    const text2 = list.map((x) => x && x.text).filter(Boolean).join(" ");
    const key2 = list.map((x) => x && x.locakey).filter(Boolean).join(" ");
    const ok = list.length > 0 && list.every((x) => x && x.type === 10);
    const badToken = !ok && (/WRONG_REQUEST_ID/i.test(key2) || list.length === 0);
    return { ok, text: text2 || "no answer from the game", key: key2, badToken };
  }
  function replyToken(text2) {
    try {
      const a = JSON.parse(text2);
      const g = Array.isArray(a) && a.find((x) => Array.isArray(x) && x[0] === "updateGlobalData");
      const t = g && g[1] && g[1].actionRequest;
      return typeof t === "string" && t ? t : null;
    } catch (e) {
      return null;
    }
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
        onReply(response);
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
  function readMineDialog(doc, search, observer4, background) {
    const kind = (/[?&]dialog=(resource|tradegood)\b/.exec(search || "") || [])[1];
    if (!kind || !doc) return false;
    if (!doc.querySelector(".building_level") || !doc.querySelector("table.breakdown_table")) return false;
    const html = doc.body ? doc.body.innerHTML : [...doc.querySelectorAll(".resUpgrade, .building_level, table.breakdown_table, form")].map((e) => e.outerHTML).join("\n");
    const txt3 = (id) => doc.getElementById(id)?.textContent?.trim() ?? null;
    const template2 = {
      cityIdFromUrl: (/[?&]cityId=(\d+)/.exec(search || "") || [])[1] ?? null,
      valueWorkers: (() => {
        const num12 = (v) => {
          const n2 = Number(String(v ?? "").replace(/[^\d.]/g, ""));
          return String(v ?? "").trim() !== "" && Number.isFinite(n2) ? n2 : null;
        };
        let sl = null;
        try {
          sl = Object.entries(ikariam.controller.sliders || {}).find(([k]) => /^slider_/.test(k))?.[1] ?? null;
        } catch {
        }
        return num12(txt3("valueWorkers")) ?? num12(sl?.actualValue) ?? num12(doc.getElementById("inputWorkers")?.value) ?? num12(doc.querySelector(".sliderinput")?.parentElement?.querySelector("input[type=text]")?.value);
      })(),
      valueCitizens: txt3("valueCitizens"),
      valueWorkCosts: txt3("valueWorkCosts"),
      js_resource_tooltip_basic_production: { text: txt3("js_resource_tooltip_basic_production") },
      js_resource_tooltip_total_production: { text: txt3("js_resource_tooltip_total_production") },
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
    return observer4.observeMineScreen(kind, html, template2, background);
  }
  tnt.ikariam.install = function() {
    const log = (m, l = 2) => tnt.core.debug?.log?.(m, l);
    try {
      tnt.core.bus.on("ikariam:*", (e) => tnt.debug?.trail?.(`${e.name} #${e.seq}${/^ikariam:(parse\.failed|command\.(failed|rejected))$/.test(e.name) ? " " + JSON.stringify(e.payload || {}) : ""}`));
      const seen = /* @__PURE__ */ new WeakSet();
      const onReply = (r) => {
        tnt.ikariam.observer.observe(r);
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
            }
          }
          if (tnt.debug?.report && Array.isArray(arr)) arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /premium/i.test(String(t[1][0]))).forEach((m) => tnt.debug.report(`premium view: ${m[1][0]}`, { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), htmlLength: String(m[1][1]).length, html: String(m[1][1]).replace(/\s+/g, " ").slice(0, 6e3) }));
          if (Array.isArray(arr)) arr.filter((t) => Array.isArray(t) && t[0] === "changeView" && Array.isArray(t[1]) && /^premiumTradeAdvisor/.test(String(t[1][0]))).forEach((m) => {
            const html = String(m[1][1] || ""), cz = parsePremiumCitizens(html), pw = parsePremiumWine(html);
            if (cz) tnt.core.bus.emit("ikariam:premium.citizens", { towns: cz }, "ikariam");
            if (pw) tnt.core.bus.emit("ikariam:premium.wine", pw, "ikariam");
          });
          const mm = parseMuseumMoods(arr, Object.values(tnt.data?.storage?.city || {}).map((c) => c && c.name));
          if (mm) tnt.core.bus.emit("ikariam:moods.seen", mm, "ikariam");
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
        document.addEventListener("click", () => armSendDetector(document), true);
      } catch (e) {
      }
      tnt.debug?.probe?.("island: raw town entries of other players", () => {
        const cities = typeof ikariam !== "undefined" && ikariam.backgroundView?.screen?.data?.cities || [];
        const mine = new Set(Object.keys(tnt.data?.storage?.city || {}).map(Number));
        const foreign = cities.filter((c) => c && Number(c.id) > 0 && !mine.has(Number(c.id)));
        return { ownIdsKnown: mine.size, total: cities.length, sample: foreign.slice(0, 2), allKeys: [...new Set(cities.flatMap((c) => c ? Object.keys(c) : []))] };
      });
      tnt.debug?.probe?.("spies: main view on screen (html, when a spy or hideout view is open)", () => typeof document !== "undefined" && /spy|safehouse|espionage|hideout/i.test(`${document.body && document.body.id} ${location.search}`) ? (document.querySelector("#mainview")?.innerHTML || "").replace(/\s+/g, " ").slice(0, 15e3) : "not open: open the Hideout (spy list) and a spy mission window, then copy the report");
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
        const ring = tnt.ikariam._requestRing = [], mask = (t) => String(t == null ? "" : t).replace(/(actionRequest=)[0-9a-f]+/gi, "$1***").replace(/("actionRequest":")[0-9a-f]+/gi, "$1***");
        const open = XMLHttpRequest.prototype.open, send2 = XMLHttpRequest.prototype.send;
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
              rec.body = typeof body === "string" ? mask(body).slice(0, 600) : body ? "[" + Object.prototype.toString.call(body) + "]" : null;
              ring.push(rec);
              if (ring.length > 12) ring.shift();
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
          return send2.apply(this, arguments);
        };
        XMLHttpRequest.prototype.__tntSpy = true;
      }
      tnt.debug?.probe?.("requests: the game's own XHR calls (last 12: url, form body, start of reply)", () => tnt.ikariam._requestRing || "not installed (XHR not reachable from the script?)");
      tnt.debug?.probe?.("academy: scientists slider and view (open the Academy first)", () => {
        if (typeof document === "undefined") return null;
        const sl = typeof ikariam !== "undefined" ? ikariam.controller?.sliders : null;
        const live = {};
        if (sl) Object.keys(sl).forEach((n2) => {
          const o = sl[n2] || {};
          live[n2] = { min: o.minValue, max: o.maxValue, value: o.actualValue ?? o.value };
        });
        return { stored: (() => {
          const c = tnt.data?.storage?.city?.[tnt.ikariam.get.city.current?.()?.id];
          return c ? { academy: c.academy, thScientists: c.townHall?.scientists } : null;
        })(), sliders: live, ids: [...document.querySelectorAll('#academy [id], #mainview [id*="cientist"]')].slice(0, 40).map((e) => `${e.tagName}#${e.id}: ${(e.textContent || e.value || "").trim().slice(0, 40)}`) };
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
        const box2 = h.closest("li.accordionItem") || h.closest(".dynamic") || h.parentElement;
        return { text: (box2.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300), html: box2.outerHTML.replace(/\s+/g, " ").slice(0, 2500) };
      });
      tnt.debug?.probe?.("sidebar boxes (html)", () => {
        if (typeof document === "undefined") return null;
        const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n2 = w.nextNode(); n2 && out.length < 3; n2 = w.nextNode()) {
          if (!/overview|construction list|^\s*vineyard|sawmill|saw mill|mine\s*$/i.test(n2.nodeValue) || n2.parentElement.closest("#TNTPlayers, #tntMapSidebox, script, style")) continue;
          const chain = [];
          let el = n2.parentElement;
          for (let k = 0; el && k < 7; k++, el = el.parentElement) chain.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""}`);
          let box2 = n2.parentElement;
          for (let k = 0; box2.parentElement && k < 3; k++) box2 = box2.parentElement;
          out.push({ text: n2.nodeValue.trim().slice(0, 40), chain, boxHtml: box2.outerHTML.slice(0, 1500) });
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
  function createGetters(observer4, live = {}) {
    const cur = () => observer4.snapshot().cityId;
    const resolve = (id) => id === void 0 || id === null ? cur() : Number(id);
    const stale = (id, snap) => id !== snap.cityId;
    const withMeta = (id, domain, value) => {
      const snap = observer4.snapshot();
      const city = observer4.cityData(id);
      if (!city || !city[domain]) return null;
      return freeze({ ...JSON.parse(JSON.stringify(value(city, snap))), observedAt: city.observedAt[domain] ?? null, stale: stale(id, snap) });
    };
    return {
      is: { ready: () => observer4.isReady() },
      get: {
        view: { current: () => {
          const v = observer4.snapshot().view;
          return v === null ? null : freeze({ view: v });
        } },
        player: {
          finances: () => {
            const p = observer4.snapshot().player;
            return p ? freeze({ ...p, observedAt: observer4.snapshot().observedAt.player }) : null;
          }
        },
        city: {
          current: () => {
            const id = cur();
            return id === null ? null : freeze({ id, own: observer4.cityData(id) !== null });
          },
          list: () => {
            const c = observer4.snapshot().cities;
            return c ? freeze(c.map((x) => ({ id: x.id, name: x.name, coords: x.coords, tradegood: x.tradegood, own: x.relationship === "ownCity", relationship: x.relationship }))) : null;
          },
          // Own city ids in the order the game shows them (Options > Town Order). The model is re-sorted by the game
          // itself, while the header data of a reply comes in id order, so the live model is read here.
          order: () => {
            try {
              const m = typeof ikariam !== "undefined" ? ikariam.model?.relatedCityData : null;
              if (m && typeof m === "object") {
                const ids = Object.keys(m).filter((k) => /^city_\d+$/.test(k) && m[k] && m[k].relationship === "ownCity").map((k) => k.slice(5));
                if (ids.length) return ids;
              }
            } catch (e) {
            }
            const c = observer4.snapshot().cities;
            return c ? c.filter((x) => x.relationship === "ownCity").map((x) => String(x.id)) : null;
          },
          townHall: (id) => {
            id = resolve(id);
            return withMeta(id, "townHall", (c) => c.townHall);
          },
          academy: (id) => {
            id = resolve(id);
            return withMeta(id, "academy", (c) => c.academy);
          },
          tavern: (id) => {
            id = resolve(id);
            return withMeta(id, "tavern", (c) => c.tavern);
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
            return withMeta(id, "upgradeCosts", (c) => ({ costs: c.upgradeCosts }));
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
        island: { current: () => {
          const sn = observer4.snapshot();
          return sn.island ? freeze({ ...JSON.parse(JSON.stringify(sn.island)), observedAt: sn.observedAt.island }) : null;
        } },
        military: { city: (id) => {
          id = resolve(id);
          return withMeta(id, "military", (c) => c.military);
        }, transporters: () => {
          const t = observer4.snapshot().transporters;
          return t ? freeze({ free: t.free, max: t.max, freeFreighters: t.freeFreighters, maxFreighters: t.maxFreighters, observedAt: observer4.snapshot().observedAt.transporters }) : null;
        } }
      }
    };
  }
  tnt.ikariam = tnt.ikariam || {};
  var num8 = (v) => {
    const n2 = Number(v);
    return v === null || v === void 0 || v === "" || !Number.isFinite(n2) ? null : n2;
  };
  var liveResources = () => {
    const r = typeof ikariam !== "undefined" ? ikariam.model?.currentResources : null;
    if (!r) return null;
    const out = { wood: num8(r.resource), wine: num8(r[1]), marble: num8(r[2]), crystal: num8(r[3]), sulfur: num8(r[4]), population: num8(r.population), citizens: num8(r.citizens) };
    return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== null));
  };
  Object.assign(tnt.ikariam, createGetters(tnt.ikariam.observer || (tnt.ikariam.observer = createObserver({ bus: tnt.core.bus })), { resources: liveResources }));

  // src/ikariam/legacy-api.js
  tnt.get = {
    // Player data
    player: {
      id: () => tnt.utils.safeGet(() => parseInt(ikariam.model.avatarId), 0),
      alliance: {
        id: () => tnt.utils.safeGet(() => parseInt(ikariam.model.avatarAllyId), 0),
        hasAlly: () => tnt.utils.safeGet(() => ikariam.model.hasAlly, false)
      },
      economy: {
        gold: () => tnt.utils.safeGet(() => parseInt(ikariam.model.gold), 0),
        ambrosia: () => tnt.utils.safeGet(() => ikariam.model.ambrosia, 0),
        income: () => tnt.utils.safeGet(() => ikariam.model.income, 0),
        upkeep: () => tnt.utils.safeGet(() => ikariam.model.upkeep, 0),
        scientistsUpkeep: () => tnt.utils.safeGet(() => ikariam.model.sciencetistsUpkeep, 0),
        godGoldResult: () => tnt.utils.safeGet(() => ikariam.model.godGoldResult, 0)
      },
      list: {
        // Step 5c: taken from the Ikariam module's city list when it has one (same content as the model's list,
        // verified in a real game); the old model read is the fallback.
        cities: () => tnt.utils.safeGet(() => {
          const fromModule = tnt.ikariam?.get?.city?.list?.();
          if (fromModule && fromModule.length) {
            return Object.fromEntries(fromModule.map((c) => [String(c.id), { name: c.name, coordinates: c.coords }]));
          }
          const cityList2 = {};
          for (const key2 in ikariam.model.relatedCityData) {
            if (key2.startsWith("city_")) {
              const cityId = key2.replace("city_", "");
              cityList2[cityId] = {
                name: ikariam.model.relatedCityData[key2].name,
                coordinates: ikariam.model.relatedCityData[key2].coords
              };
            }
          }
          return cityList2;
        }, {})
      }
    },
    // City data
    city: {
      id: () => {
        const urlParams = new URLSearchParams(window.location.search);
        const urlCityId = urlParams.get("cityId") || urlParams.get("currentCityId");
        if (urlCityId && urlCityId !== "undefined") return urlCityId;
        try {
          const modelCityId = ikariam.model.relatedCityData.selectedCity.replace(/[^\d-]+/g, "");
          if (modelCityId && modelCityId !== "undefined") return modelCityId;
        } catch (e) {
        }
        const menuCityId = $("#js_GlobalMenu_citySelect").attr("name");
        if (menuCityId && menuCityId !== "undefined") return menuCityId;
        const cities = tnt.get.player.list.cities();
        const cityIds = Object.keys(cities);
        if (cityIds.length > 0) return cityIds[0];
        tnt.core.debug.warn("TNT: No valid city ID found", 3);
        return null;
      },
      name: (id) => tnt.utils.safeGet(() => {
        if (id) return ikariam.model.relatedCityData["city_" + id].name;
        return $("#citySelect option:selected").text().split("] ")[1];
      }, "Unknown City"),
      coords: () => $("#js_islandBreadCoords").text(),
      tradegood: () => tnt.utils.safeGet(() => ikariam.model.producedTradegood, 0),
      level: () => $("#js_CityPosition0Level").text(),
      resources: {
        wood: () => tnt.utils.safeGet(() => ikariam.model.currentResources.resource, 0),
        wine: () => tnt.utils.safeGet(() => ikariam.model.currentResources[1], 0),
        marble: () => tnt.utils.safeGet(() => ikariam.model.currentResources[2], 0),
        crystal: () => tnt.utils.safeGet(() => ikariam.model.currentResources[3], 0),
        sulfur: () => tnt.utils.safeGet(() => ikariam.model.currentResources[4], 0),
        population: () => tnt.utils.safeGet(() => ikariam.model.currentResources.population, 0),
        citizens: () => tnt.utils.safeGet(() => ikariam.model.currentResources.citizens, 0),
        max: () => tnt.utils.safeGet(() => ikariam.model.maxResources.resource, 0),
        wineSpending: () => tnt.utils.safeGet(() => ikariam.model.wineSpending, 0)
      },
      production: {
        resource: () => tnt.utils.safeGet(() => ikariam.model.resourceProduction, 0),
        tradegood: () => tnt.utils.safeGet(() => ikariam.model.tradegoodProduction, 0)
      }
    },
    // Military data
    military: {
      transporters: {
        free: () => tnt.utils.safeGet(() => ikariam.model.freeTransporters, 0),
        max: () => tnt.utils.safeGet(() => ikariam.model.maxTransporters, 0)
      },
      units: {
        total: () => tnt.utils.safeGet(() => {
          const army2 = ikariam.model.army;
          if (!army2 || typeof army2 !== "object") return null;
          return Object.values(army2).reduce((sum2, count) => sum2 + (parseInt(count) || 0), 0);
        }, null)
      },
      navy: {
        total: () => tnt.utils.safeGet(() => {
          const fleet2 = ikariam.model.fleet;
          if (!fleet2 || typeof fleet2 !== "object") return null;
          return Object.values(fleet2).reduce((sum2, count) => sum2 + (parseInt(count) || 0), 0);
        }, null)
      }
    }
  };
  tnt.is = {
    // Check if the current city is the player's own city
    ownCity: () => tnt.utils.safeGet(() => ikariam.model.isOwnCity, false)
  };
  tnt.has = {
    construction: () => tnt.utils.hasConstruction()
  };

  // src/ikariam/legacy-scan.js
  tnt.utils.hasConstruction = function() {
    return $(".constructionSite").length > 0;
  };
  tnt.utils.extractPositionFromElement = function($element) {
    const posId = $element.attr("id");
    if (!posId) return null;
    const match = posId.match(/\d+$/);
    return match ? match[0] : null;
  };
  tnt.utils.detectBuildingType = function($element) {
    const classes = ($element.attr("class") || "").split(/\s+/);
    return classes.find((c) => validBuildingTypes.includes(c)) || null;
  };
  tnt.utils.isUnderConstruction = function($element) {
    return $element.hasClass("constructionSite");
  };
  tnt.utils.extractBuildingLevel = function($element) {
    let level = 0;
    let position = $element.data("position");
    if (typeof position === "undefined") {
      position = $element.data("id");
      if (typeof position === "undefined") {
        const idAttr = $element.attr("id");
        const match = idAttr && idAttr.match(/(\d+)$/);
        if (match) position = match[1];
      }
    }
    const underConstruction = $element.hasClass("constructionSite");
    let usedDirectLevel = false;
    if (typeof position !== "undefined") {
      const $levelSpan = $("#js_CityPosition" + position + "Level");
      if ($levelSpan.length) {
        const txt3 = $levelSpan.text().trim();
        if (/^\d+$/.test(txt3)) {
          level = parseInt(txt3, 10);
          usedDirectLevel = true;
        }
      }
    }
    if (!usedDirectLevel) {
      const $level = $element.find(".level");
      if ($level.length > 0) {
        const match = $level.text().match(/\d+/);
        if (match) level = parseInt(match[0], 10);
      } else {
        const classes = ($element.attr("class") || "").split(/\s+/);
        const levelClass = classes.find((c) => c.startsWith("level"));
        if (levelClass) {
          const match = levelClass.match(/\d+$/);
          if (match) level = parseInt(match[0], 10);
        }
      }
    }
    if (underConstruction && level <= 0 && typeof position !== "undefined") {
      const $link = $("#js_CityPosition" + position + "Link");
      if ($link.length) {
        const m = $link.attr("title") && $link.attr("title").match(/\((\d+)\)/);
        if (m) level = parseInt(m[1], 10);
      }
    }
    let upgradable = false;
    if (typeof position !== "undefined") {
      const $scrollName = $("#js_CityPosition" + position + "ScrollName");
      if ($scrollName.length && $scrollName.hasClass("green")) {
        upgradable = true;
      }
    }
    if (!upgradable && $element.find(".green").length > 0) {
      upgradable = true;
    }
    return {
      level,
      underConstruction,
      upgradable
    };
  };
  tnt.utils.createBuildingData = function(position, buildingType, levelInfo) {
    return {
      position,
      level: levelInfo.level,
      name: buildingType,
      underConstruction: levelInfo.underConstruction,
      upgradable: levelInfo.upgradable
      // Store upgradable state
    };
  };
  tnt.utils.addBuildingToCollection = function(collection, buildingData) {
    const buildingType = buildingData.name;
    collection[buildingType] = collection[buildingType] || [];
    const existingIndex = collection[buildingType].findIndex((b) => b.position === buildingData.position);
    if (existingIndex >= 0) {
      collection[buildingType][existingIndex] = buildingData;
    } else {
      collection[buildingType].push(buildingData);
    }
  };
  tnt.utils.scanAllBuildings = function() {
    const $positions = $('div[id^="position"].building, div[id^="js_CityPosition"].building');
    if (!$positions.length) return { buildings: {}, hasConstruction: false };
    const foundBuildings = {};
    const hasAnyConstruction = this.hasConstruction();
    $positions.each((index, element) => {
      const $pos = $(element);
      const position = this.extractPositionFromElement($pos);
      if (!position) return;
      if (position == 0) {
        let level = 0;
        let underConstruction = $pos.hasClass("constructionSite");
        let upgradable = false;
        if (underConstruction) {
          const $link = $("#js_CityPosition0Link");
          if ($link.length) {
            const m = $link.attr("title") && $link.attr("title").match(/\((\d+)\)/);
            if (m) level = parseInt(m[1], 10);
          }
        } else {
          const $levelSpan = $("#js_CityPosition0Level");
          if ($levelSpan.length) {
            const txt3 = $levelSpan.text().trim();
            if (/^\d+$/.test(txt3)) level = parseInt(txt3, 10);
          }
          const $scrollName = $("#js_CityPosition0ScrollName");
          if ($scrollName.length && $scrollName.hasClass("green")) upgradable = true;
        }
        if (level > 0 || underConstruction) {
          const buildingData = {
            position: 0,
            level,
            name: "townHall",
            underConstruction,
            upgradable
          };
          this.addBuildingToCollection(foundBuildings, buildingData);
        }
        return;
      }
      let buildingType = this.detectBuildingType($pos);
      if (buildingType === "townHall") return;
      const isUnderConstruction = $pos.hasClass("constructionSite");
      if (!buildingType && isUnderConstruction) {
        const $a = $pos.find('a[href*="view="]');
        if ($a.length > 0) {
          const href = $a.attr("href");
          const match = href && href.match(/view=([a-zA-Z]+)/);
          if (match && match[1]) {
            const viewName = match[1];
            const def = (typeof TNT_BUILDING_DEFINITIONS !== "undefined" ? TNT_BUILDING_DEFINITIONS : window.TNT_BUILDING_DEFINITIONS || []).find((b) => b.viewName === viewName);
            buildingType = def ? def.key : null;
          }
        }
      }
      if (!buildingType) return;
      const levelInfo = this.extractBuildingLevel($pos);
      if (isUnderConstruction || levelInfo.level > 0) {
        if (isUnderConstruction && levelInfo.level <= 0) {
          levelInfo.level = 0;
        }
        const buildingData = this.createBuildingData(position, buildingType, levelInfo);
        buildingData.underConstruction = isUnderConstruction;
        this.addBuildingToCollection(foundBuildings, buildingData);
      } else if (levelInfo.level <= 0 && !isUnderConstruction) {
        return;
      }
    });
    const buildingDefs = TNT_BUILDING_DEFINITIONS || [];
    buildingDefs.forEach((def) => {
      if (!foundBuildings.hasOwnProperty(def.key)) {
        foundBuildings[def.key] = [];
      }
    });
    return {
      buildings: foundBuildings,
      hasConstruction: hasAnyConstruction
    };
  };
  tnt.utils.buildingsFromGetters = function(cityId) {
    const r = tnt.ikariam.get.city.buildings(cityId);
    if (!r || r.stale !== false) return null;
    const buildings = {};
    for (const def of TNT_BUILDING_DEFINITIONS) buildings[def.key] = [];
    for (const [type, list] of Object.entries(r.byType)) {
      for (const b of list) {
        if (!(b.underConstruction || (b.level ?? 0) > 0)) continue;
        (buildings[type] || (buildings[type] = [])).push({
          position: String(b.position),
          level: b.level ?? 0,
          name: type,
          underConstruction: b.underConstruction === true,
          upgradable: b.upgradable === true
        });
      }
    }
    return { buildings, hasConstruction: r.hasConstruction };
  };

  // src/ikariam/deploy.js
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
    const units = {};
    let total = 0;
    for (const [code, n2] of Object.entries(want || {})) {
      const max = info?.units?.[code]?.max ?? 0;
      const v = Math.max(0, Math.min(Math.floor(Number(n2) || 0), max));
      if (v > 0) {
        units[code] = v;
        total += v;
      }
    }
    return { units, total };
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
  function loadMine(id, dialog2) {
    try {
      const url = new URL(window.location.href);
      const from = url.searchParams.get("view") || "city";
      url.search = "";
      url.searchParams.set("view", "island");
      url.searchParams.set("dialog", dialog2);
      url.searchParams.set("cityId", id);
      url.searchParams.set("currentCityId", id);
      url.searchParams.set("oldBackgroundView", from);
      for (const k of ["mainbox_x", "mainbox_y", "mainbox_z", "sidebar_x", "sidebar_y", "sidebar_z"]) {
        const v = typeof ikariam !== "undefined" ? ikariam[k] : void 0;
        if (Number.isFinite(v)) url.searchParams.set(k, v);
      }
      issue("issued", { command: "mine.open", cityId: id, dialog: dialog2 });
      window.location.href = url.toString();
      return true;
    } catch (e) {
      issue("failed", { command: "mine.open", cityId: id, dialog: dialog2 });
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
  function feedGame(text2) {
    try {
      const responder = ikariam.controller && ikariam.controller.ajaxResponder || ikariam.getClass(ajax.Responder);
      responder.parseResponse(text2);
      return true;
    } catch (e) {
      return false;
    }
  }
  var ownToken = null;
  var netChain = Promise.resolve();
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
  function keepToken(text2) {
    const t = replyToken(text2);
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
    const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 12e3);
    let rtext;
    try {
      const res = await fetch(viewUrl({ srcId, dstId, token }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      rtext = await res.text();
    } catch (e) {
      throw new Error(e && e.name === "AbortError" ? "the game did not answer in 12 seconds" : e.message || "request failed");
    } finally {
      clearTimeout(timer2);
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
    const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 12e3);
    let text2;
    try {
      const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      text2 = await res.text();
    } catch (e) {
      return false;
    } finally {
      clearTimeout(timer2);
    }
    keepToken(text2);
    let tuples;
    try {
      tuples = JSON.parse(text2);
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
      const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 12e3);
      let text2;
      let status = 0;
      try {
        const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
        status = res.status;
        text2 = await res.text();
      } catch (e) {
        fetchBattle.last = { kind, error: e && e.message };
        return false;
      } finally {
        clearTimeout(timer2);
      }
      keepToken(text2);
      let tuples;
      try {
        tuples = JSON.parse(text2);
      } catch (e) {
        fetchBattle.last = { kind, status, length: text2.length, head: text2.slice(0, 160), attempt };
        return false;
      }
      fetchBattle.last = { kind, status, length: text2.length, head: text2.slice(0, 160), attempt, views: Array.isArray(tuples) ? tuples.map((t) => Array.isArray(t) ? `${t[0]}${t[0] === "changeView" && Array.isArray(t[1]) ? ":" + t[1][0] : ""}` : "?") : [] };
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
      const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 12e3);
      let text2;
      let status = 0;
      try {
        const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
        status = res.status;
        text2 = await res.text();
      } catch (e) {
        searchHighscore.last = { error: e && e.message };
        return null;
      } finally {
        clearTimeout(timer2);
      }
      keepToken(text2);
      searchHighscore.last = { status, length: text2.length, head: text2.slice(0, 160), attempt };
      try {
        searchHighscore.last.views = JSON.parse(text2).map((t) => Array.isArray(t) ? `${t[0]}${t[0] === "changeView" && Array.isArray(t[1]) ? ":" + t[1][0] : ""}` : "?");
      } catch (e) {
      }
      let tuples;
      try {
        tuples = JSON.parse(text2);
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
    const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 12e3);
    let text2;
    try {
      const res = await fetch(`/?${q.toString()}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
      text2 = await res.text();
    } catch (e) {
      return false;
    } finally {
      clearTimeout(timer2);
    }
    keepToken(text2);
    let arr;
    try {
      arr = JSON.parse(text2);
    } catch (e) {
      return false;
    }
    const tm = parseTroopMovements(arr);
    if (!tm) return false;
    tnt.core.bus.emit("ikariam:troops.seen", tm, "ikariam");
    return true;
  }
  var refreshTroopsQ = serial(refreshTroops);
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
  var refreshFleetQ = serial(refreshFleet);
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
  async function sendTransport({ srcId, dstId, cargo, ships, freighters, fields, dryRun = true }) {
    const s = Number(srcId), d = Number(dstId), n2 = Number(ships);
    const fr = freighters === void 0 ? void 0 : Number(freighters);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || !Number.isInteger(n2) || n2 < 0 || fr !== void 0 && (!Number.isInteger(fr) || fr < 0) || n2 + (fr || 0) <= 0) {
      issue("rejected", { command: "transport.send", reason: "invalid-input" });
      return { ok: false, text: "invalid order" };
    }
    let body = null, text2 = "", result = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      body = buildTransportBody({ srcId: s, dstId: d, cargo, ships: n2, freighters: fr, token: currentToken(), fields });
      if (dryRun !== false) {
        issue("issued", { command: "transport.send", srcId: s, dstId: d, ships: n2, dryRun: true });
        return { ok: true, dryRun: true, text: "dry run, nothing sent", body };
      }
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
        const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 2e4);
        try {
          const res = await fetch("/index.php", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body, signal: ctl.signal });
          text2 = await res.text();
        } finally {
          clearTimeout(timer2);
        }
      } catch (e) {
        issue("failed", { command: "transport.send", srcId: s, dstId: d, ships: n2, reason: e && e.name === "AbortError" ? "timeout" : "request failed" });
        return { ok: false, text: e && e.name === "AbortError" ? "the game did not answer in 20 seconds" : "request failed" };
      }
      keepToken(text2);
      result = parseSendReply(text2);
      if (!result.ok && result.badToken && attempt === 0) continue;
      break;
    }
    try {
      if (result.ok) {
        const onScreen = (tnt.ikariam.observer?.snapshot().cityId ?? null) === s;
        if (onScreen) {
          if (feedGame(text2)) setTimeout(closePortView, 600);
          else {
            try {
              tnt.ikariam.observer.observe(text2);
            } catch (e) {
            }
          }
        }
        result.onScreen = onScreen;
      }
      issue(result.ok ? "issued" : "failed", { command: "transport.send", srcId: s, dstId: d, ships: n2, ...result.ok ? {} : { reason: result.text, key: result.key || null, head: text2.slice(0, 200) } });
      if (result.ok) afterSend();
      return result;
    } catch (e) {
      issue("failed", { command: "transport.send", srcId: s, dstId: d, ships: n2 });
      return { ok: false, text: "request failed" };
    }
  }
  async function deployTroops({ srcId, dstId, kind = "army", units, dryRun = true }) {
    const s = Number(srcId), d = Number(dstId);
    if (!Number.isInteger(s) || s <= 0 || !Number.isInteger(d) || d <= 0 || s === d || kind !== "army" && kind !== "fleet" || !units || typeof units !== "object") {
      issue("rejected", { command: "troops.deploy", reason: "invalid-input" });
      return { ok: false, text: "invalid order" };
    }
    let rtext = "", info = null;
    for (let attempt = 0; attempt < 3 && !(info && info.islandId); attempt++) {
      try {
        const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 12e3);
        try {
          const r = await fetch(deployViewUrl({ srcId: s, dstId: d, kind, token: currentToken() }), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" }, signal: ctl.signal });
          rtext = await r.text();
        } finally {
          clearTimeout(timer2);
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
    if (!Object.keys(info.units).length) tnt.debug?.report?.("troops: deployment form without sliders", { kind, srcId: s, dstId: d, sample: (String(rtext).match(/cargo_[a-z]+_?\d*[\s\S]{0,300}/) || [String(rtext).slice(0, 1500)])[0].slice(0, 1500) });
    const { units: send2, total } = clampUnits(units, info);
    if (total <= 0) return { ok: false, text: "nothing to send (no units at home or not allowed)", info };
    let body = buildDeployBody({ srcId: s, dstId: d, kind, units: send2, info, token: currentToken() });
    if (dryRun !== false) {
      issue("issued", { command: "troops.deploy", srcId: s, dstId: d, total, dryRun: true });
      return { ok: true, dryRun: true, text: "dry run, nothing sent", body, units: send2, total };
    }
    let text2 = "", result = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      body = buildDeployBody({ srcId: s, dstId: d, kind, units: send2, info, token: currentToken() });
      try {
        const ctl = new AbortController(), timer2 = setTimeout(() => ctl.abort(), 2e4);
        try {
          const res = await fetch("/index.php", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body, signal: ctl.signal });
          text2 = await res.text();
        } finally {
          clearTimeout(timer2);
        }
      } catch (e) {
        issue("failed", { command: "troops.deploy", srcId: s, dstId: d, total, reason: "request failed" });
        return { ok: false, text: "request failed" };
      }
      keepToken(text2);
      result = parseSendReply(text2);
      if (!result.ok && result.badToken && attempt === 0) continue;
      break;
    }
    issue(result.ok ? "issued" : "failed", { command: "troops.deploy", srcId: s, dstId: d, total, ...result.ok ? {} : { reason: result.text, key: result.key || null, head: text2.slice(0, 200) } });
    if (result.ok) {
      result.units = send2;
      result.total = total;
      afterOrder();
    }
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
    troops: { refresh: refreshTroopsQ, afterOrder, deploy: serial(deployTroops) },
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
        let off = null, timer2 = null;
        const done = () => {
          if (off) off();
          if (timer2) clearTimeout(timer2);
          off = timer2 = null;
        };
        off = tnt.core.bus.on("ikariam:city.changed", (e) => {
          if (e.payload?.cityId !== id) return;
          done();
          pending.clear();
          setTimeout(() => showBuilding(id, pos, view, 0, true), 600);
        });
        timer2 = setTimeout(() => {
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
        const dialog2 = kind === "wood" ? "resource" : kind === "luxury" ? "tradegood" : null;
        if (!Number.isInteger(id) || id <= 0 || !dialog2) {
          issue("rejected", { command: "mine.open", reason: "invalid-input" });
          return false;
        }
        const current = tnt.ikariam.observer?.snapshot().cityId ?? null;
        if (current === id) return loadMine(id, dialog2);
        pending.save({ cityId: id, mine: dialog2 });
        if (!tnt.ikariam.do.city.switchTo(id)) {
          pending.clear();
          return false;
        }
        let off = null, timer2 = null;
        const done = () => {
          if (off) off();
          if (timer2) clearTimeout(timer2);
          off = timer2 = null;
        };
        off = tnt.core.bus.on("ikariam:city.changed", (e) => {
          if (e.payload?.cityId !== id) return;
          done();
          pending.clear();
          setTimeout(() => loadMine(id, dialog2), 300);
        });
        timer2 = setTimeout(done, 1e4);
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
        const cities = tnt.data.storage.city || {};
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
        let off = null, timer2 = null;
        const done = () => {
          if (off) off();
          if (timer2) clearTimeout(timer2);
          off = timer2 = null;
        };
        off = tnt.core.bus.on("ikariam:city.changed", (e) => {
          if (e.payload?.cityId !== cid) return;
          done();
          pending.clear();
          setTimeout(() => loadIsland(id, cid), 300);
        });
        timer2 = setTimeout(done, 1e4);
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

  // src/ikariam/legacy-commands.js
  tnt.utils.switchToCity = function(cityId) {
    return tnt.ikariam.do.city.switchTo(cityId);
  };

  // src/shared/youtubeMute.js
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

  // src/modules/uiTweaks/uiTweaks.js
  tnt.all = function() {
    const settings = this.settings.getFeatureSettings();
    const animationRules = [
      ["tntHideFlyingShop", settings.removeFlyingShop, "#cityFlyingShopContainer"],
      ["tntHideBirds", settings.removeBirds, "#walkers .bird"],
      ["tntHideFlagAnimations", settings.removeFlagAnimations, "#locations .buildingimg .animation"],
      ["tntHideWaterAnimations", settings.removeWaterAnimations, "#worldmap .animatedWell, #worldmap .animatedRiverPart1, #worldmap .animatedRiverPart2, #worldmap .animatedRiverPart3, #worldmap .animatedSea1, #worldmap .animatedSea2"],
      ["tntHideWalkers", settings.removeWalkers, "#walkers > div:not(.bird), #js_city_feature_beachboys .animation"],
      ["tntHideSeaCreatures", settings.removeSeaCreatures, "#worldmap .dolphin, #seaMonster"]
    ];
    animationRules.forEach(([id, on, selector]) => {
      const el = document.getElementById(id);
      if (on && !el) {
        const st = document.createElement("style");
        st.id = id;
        st.textContent = selector + " { display: none !important; }";
        document.head.appendChild(st);
      } else if (!on && el) {
        el.remove();
      }
    });
    watchYoutubeEmbeds(settings.muteCinema);
    if (settings.removePremiumOffers) {
      $(".premiumOfferBox").hide();
      hidePremiumBanners(document);
    }
  };
  tnt.city = function() {
    tnt.ui.applyUIModifications();
    tnt.utils.applyLayoutDirectly();
  };
  tnt.ui.applyUIModifications = function() {
    const settings = tnt.settings.getFeatureSettings();
    setTimeout(() => {
      if (settings.removeFooterNavigation) {
        $("div#footer").hide();
      }
      if (settings.removeFlyingShop && $("body").attr("id") === "city") {
        $(".premiumOfferBox").hide();
        $("#leftMenu .expandable.resourceShop, #leftMenu .expandable.slot1, #leftMenu .expandable.slot2").remove();
        $("#js_viewCityMenu").css({
          "top": "195px"
        });
      }
    }, 200);
  };

  // src/ikariam/queueView.js
  function parseQueueHtml(html) {
    const h = String(html || "");
    const at = h.search(/In Queue/i);
    if (at < 0) return null;
    const rest = h.slice(at);
    const chunks = rest.split(/<li\b/i).slice(1);
    const parts = chunks.length ? chunks : [rest];
    const items = [];
    let count = 0;
    for (const c of parts) {
      const lv = /Level\s*(?:<[^>]*>|\s|&nbsp;)*(\d+)/i.exec(c), pos = /position=(\d+)/i.exec(c);
      if (!lv && !pos) continue;
      count++;
      if (pos) items.push({ position: Number(pos[1]), level: lv ? Number(lv[1]) : null });
    }
    return { count, items };
  }
  function readQueueFromPage(doc = document) {
    const boxes = [...doc.querySelectorAll("#leftMenu, .accordionContent, #sidebar, #js_viewCityMenu")];
    for (const b of boxes) {
      const t = b.textContent || "";
      if (/In Queue/i.test(t)) return { html: b.outerHTML, parsed: parseQueueHtml(b.outerHTML) };
    }
    const any = [...doc.querySelectorAll("#leftMenu, .accordionContent, #sidebar")].find((b) => /Under construction/i.test(b.textContent || ""));
    return any ? { html: any.outerHTML, parsed: { count: 0, items: [] } } : null;
  }

  // src/ikariam/tavernView.js
  function readServedWine(doc = document) {
    const sel2 = doc.getElementById("wineAmount");
    if (!sel2 || !sel2.selectedOptions || !sel2.selectedOptions[0]) return null;
    const m = /([\d.,]+)\s*Wine per hour/i.exec(sel2.selectedOptions[0].textContent || "");
    if (!m) return /No wine/i.test(sel2.selectedOptions[0].textContent || "") ? 0 : null;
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

  // src/shared/workshop.js
  function parseWorkshop(html) {
    if (typeof html !== "string" || !html.includes("StartWorkshopUpgrade")) return null;
    const out = { damage: {}, armor: {} };
    for (const box2 of html.split('class="highlightbox').slice(1)) {
      const link = /(unitId|shipId)=(\d+)&(?:amp;)?upgradeType=(offensive|defensive|cargo)/.exec(box2);
      const lvl = /(?:Damage|Armour|Armor|Cargo space)[\s\S]{0,60}?\+\s*(\d+)/.exec(box2.replace(/<[^>]*>/g, " "));
      if (!link || !lvl) continue;
      if (link[3] === "cargo") (out.cargo || (out.cargo = {}))["s" + link[2]] = parseInt(lvl[1], 10);
      else out[link[3] === "offensive" ? "damage" : "armor"]["s" + link[2]] = parseInt(lvl[1], 10);
    }
    return Object.keys(out.damage).length || Object.keys(out.armor).length || out.cargo ? out : null;
  }

  // src/shared/shrine.js
  var clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
  var chosen = (li, sel2) => {
    const s = li.querySelector(sel2);
    if (!s || String(s.value) === "0" || !s.selectedOptions || !s.selectedOptions[0]) return "";
    return clean(s.selectedOptions[0].textContent);
  };
  function parseShrine(root) {
    if (!root || !root.querySelectorAll) return [];
    const rows2 = [];
    root.querySelectorAll("ul.gods.worshiping > li[data-number], #tabWorship ul.gods li[data-number]").forEach((li) => {
      const city = chosen(li, "select.js_citySelect"), god = chosen(li, "select.js_godSelect");
      if (!city) return;
      const m = /Worshipping since:\s*([0-9.:\- ]{6,20})/i.exec(clean(li.textContent));
      rows2.push({ city, god, since: m ? clean(m[1]) : "" });
    });
    return rows2;
  }

  // src/shared/buildingFacts.js
  var num9 = (s) => Number(String(s).replace(/,/g, ""));
  function parseBuildingText(view, text2) {
    const t = String(text2 || "").replace(/\s+/g, " ");
    const take = (re) => {
      const m = re.exec(t);
      return m ? m : null;
    };
    const out = {};
    if (view === "temple") {
      let m;
      if (m = take(/Island faith percentage is ([\d.]+)\s*%/)) out.islandFaith = num9(m[1]);
      if (m = take(/Conversion rate of your population:\s*([\d.]+)\s*%/)) out.conversion = num9(m[1]);
      if (m = take(/Faith Barometer\s*(\d+)/)) out.barometer = num9(m[1]);
    } else if (view === "blackMarket") {
      let m;
      if (m = take(/Tax break:\s*([\d.]+)\s*%/)) out.tax = num9(m[1]);
      if (m = take(/Offer units\s*(\d+)\s*\/\s*(\d+)/)) {
        out.offers = num9(m[1]);
        out.offerSlots = num9(m[2]);
      }
    } else if (view === "branchOffice") {
      const m = take(/Current storage capacity\s*:\s*([\d,]+)/);
      if (m) out.storage = num9(m[1]);
    } else if (view === "embassy") {
      const m = take(/Diplomacy Points\s*:\s*(\d+)/);
      if (m) out.diplomacyPoints = num9(m[1]);
    }
    return Object.keys(out).length ? out : null;
  }
  var ORDER = ["wood", "wine", "marble", "crystal", "sulfur"];
  function parseOffers(root, text2) {
    if (!root || !root.querySelectorAll) return null;
    const offers = [];
    root.querySelectorAll("tr").forEach((tr) => {
      const sel2 = tr.querySelector("select"), ins = tr.querySelectorAll("input");
      if (!sel2 || !ins || ins.length < 2) return;
      const img = tr.querySelector("img");
      const key2 = /(wood|wine|marble|crystal|glass|sulphur|sulfur)/i.exec(img?.getAttribute?.("src") || img?.src || tr.innerHTML?.slice(0, 600) || "");
      const resource = key2 ? /glass/i.test(key2[1]) ? "crystal" : /sulphur/i.test(key2[1]) ? "sulfur" : key2[1].toLowerCase() : ORDER[offers.length];
      const range = /(\d+)\s*-\s*(\d+)\s*$/.exec(String(tr.textContent || "").replace(/\s+/g, " ").trim());
      const type = String(sel2.selectedOptions?.[0]?.textContent || sel2.value || "").trim();
      offers.push({ resource, type, amount: num9(ins[0].value), price: num9(ins[1].value), min: range ? num9(range[1]) : null, max: range ? num9(range[2]) : null });
    });
    if (!offers.length) return null;
    const g = /Reserved gold for acquisitions:\s*([\d,]+)/.exec(String(text2 || "").replace(/\s+/g, " "));
    return { offers, reservedGold: g ? num9(g[1]) : null };
  }

  // src/shared/incoming.js
  var MOVEMENTS_VERSION = 2;
  var MOVEMENT_MAX_AGE = 6 * 3600 * 1e3;
  function incomingTo(movements, cityId, now = Date.now(), key2 = null, cityName2 = null) {
    if (!movements || movements.v !== MOVEMENTS_VERSION || !Array.isArray(movements.fleets)) return [];
    return movements.fleets.filter((f) => (Number(f.to?.id) === Number(cityId) || f.to?.id == null && cityName2 && f.to?.name === cityName2) && Number.isFinite(f.arriveAt) && f.arriveAt > now && (f.troops ? !key2 && f.units?.count > 0 : Object.values(f.cargo || {}).some((n2) => n2 > 0) && (!key2 || f.cargo[key2] > 0))).sort((a, b) => a.arriveAt - b.arriveAt);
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
    const known = { ...routes || {} };
    const xy2 = (id) => {
      const m = /(\d+)\s*:\s*(\d+)/.exec(String(cities?.[id]?.cityIslandCoords || ""));
      return m ? [Number(m[1]), Number(m[2])] : null;
    };
    const dist = (a, b) => {
      const p = xy2(a), q = xy2(b);
      return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : null;
    };
    const ratios = [], same3 = [];
    for (const [k, sec] of Object.entries(known)) {
      const [a, b] = k.split("-");
      const d = dist(a, b);
      if (d === null || !(sec > 0)) continue;
      if (d > 0) ratios.push(sec / d);
      else same3.push(sec);
    }
    const median = (v) => {
      if (!v.length) return null;
      const s = v.slice().sort((x, y) => x - y);
      return s[Math.floor(s.length / 2)];
    };
    const perUnit = median(ratios), sameSec = median(same3), estimated = [];
    for (const f of fleets || []) {
      const k = routeKey(f);
      if (!k || known[k]) continue;
      const [a, b] = k.split("-");
      const d = dist(a, b);
      const est = d === null ? null : d > 0 ? perUnit === null ? null : perUnit * d : sameSec;
      if (est > 0) {
        known[k] = Math.round(est);
        estimated.push(k);
      }
    }
    return { routes: known, estimated };
  }
  function learnRoutes(store2, fleets, justSent, prevFleets = [], now = Date.now()) {
    const routes = { ...store2 && store2.routes }, known = new Set(store2 && store2.known || []);
    const prev = new Map((prevFleets || []).filter((f) => f.eventId).map((f) => [f.eventId, f]));
    for (const f of fleets || []) {
      if (!f.eventId || f.loading || !(Number(f.endsIn) > 0)) continue;
      const k = routeKey(f);
      if (!k) continue;
      const before = prev.get(f.eventId);
      if (before && before.loading && Number.isFinite(before.arriveAt)) {
        const late = now - before.arriveAt;
        if (late >= -3e3 && late <= 45e3) routes[k] = Math.round(f.endsIn + Math.max(0, late) / 1e3);
      } else if (!known.has(f.eventId) && justSent) routes[k] = Math.round(f.endsIn) + 1;
    }
    return { routes, known: (fleets || []).map((f) => f.eventId).filter(Boolean) };
  }
  function journeyProgress(f, routes, now = Date.now()) {
    if (f.loading || !Number.isFinite(f.arriveAt)) return null;
    const total = routes && routes[routeKey(f)];
    if (!total) return null;
    return Math.max(0, Math.min(1, 1 - (f.arriveAt - now) / 1e3 / total));
  }
  function readyIn(missing, ps, fleets, key2, now = Date.now()) {
    if (!(missing > 0)) return { sec: 0, byTransport: false };
    const arr = (fleets || []).map((f) => ({ t: Math.max(0, (f.arriveAt - now) / 1e3), n: Number(f.cargo?.[key2]) || 0 })).filter((a) => a.n > 0).sort((a, b) => a.t - b.t);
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

  // src/shared/unitAvailability.js
  function parseResearchFlags(html) {
    const out = {};
    if (typeof html !== "string") return out;
    for (const m of html.matchAll(/<span class="(available|notAvailable)[^"]*">[^<]*<a[^>]*researchId=(\d+)/g)) out[m[2]] = m[1] === "available";
    return out;
  }
  function buildingLevel(city, key2) {
    if (!city || !city.buildings || typeof city.buildings !== "object") return null;
    const list = city.buildings[key2];
    return Array.isArray(list) ? list.reduce((a, b) => Math.max(a, parseInt(b.level) || 0), 0) : 0;
  }
  function unitStatus(req, city, research = {}, ownedAnywhere = false) {
    if (!req) return { building: null, research: null, ok: true };
    const key2 = req.building === 5 ? "shipyard" : "barracks";
    const have = buildingLevel(city, key2);
    const b = { name: req.buildingName, need: req.level, have };
    const flag = req.research ? research?.[req.research.id] : void 0;
    const r = req.research ? { id: req.research.id, name: req.research.name, has: ownedAnywhere ? true : typeof flag === "boolean" ? flag : null } : null;
    const missing = have !== null && have < req.level || r && r.has === false;
    const unknown = have === null || r && r.has === null;
    return { building: b, research: r, ok: missing ? false : unknown ? null : true };
  }

  // src/shared/troopLedger.js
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
  function settleArrivals(store2, ledger2, cities, now = Date.now()) {
    if (!store2 || !Array.isArray(store2.events)) return false;
    ledger2.done || (ledger2.done = {});
    ledger2.entries || (ledger2.entries = []);
    let changed = false;
    for (const ev of store2.events) {
      if (!ev.own || ev.hostile || ev.loading || !ev.id || ledger2.done[ev.id] || !Number.isFinite(ev.arriveAt) || ev.arriveAt > now) continue;
      ledger2.done[ev.id] = now;
      const tr = transferOf(ev);
      if (!sum(tr.army) && !sum(tr.fleet)) continue;
      const to = cities[ev.to?.id], from = cities[ev.from?.id];
      if (to && to.army !== void 0 && (to.militaryAt || 0) <= ev.arriveAt && applyTransfer(to, tr, 1)) {
        ledger2.entries.push({ at: now, cityId: String(ev.to.id), sign: 1, tr });
        changed = true;
      }
      if (from && !ledger2.dep?.[ev.id] && String(ev.from?.id) !== String(ev.to?.id) && (from.militaryAt || 0) <= (ev.firstSeen || now) && applyTransfer(from, tr, -1)) {
        ledger2.entries.push({ at: now, cityId: String(ev.from.id), sign: -1, tr });
        changed = true;
      }
    }
    ledger2.entries = ledger2.entries.filter((e) => now - e.at < 6 * 3600 * 1e3).slice(-60);
    Object.keys(ledger2.done).forEach((k) => {
      if (now - ledger2.done[k] > 24 * 3600 * 1e3) delete ledger2.done[k];
    });
    return changed;
  }
  function bookDepartures(events, ledger2, cities, now = Date.now()) {
    ledger2.dep || (ledger2.dep = {});
    ledger2.entries || (ledger2.entries = []);
    let changed = false;
    for (const ev of events || []) {
      if (!ev.own || ev.hostile || !ev.id || ledger2.dep[ev.id] || ledger2.done?.[ev.id]) continue;
      ledger2.dep[ev.id] = now;
      const tr = transferOf(ev);
      if (!sum(tr.army) && !sum(tr.fleet)) continue;
      const from = cities[ev.from?.id];
      if (from && String(ev.from?.id) !== String(ev.to?.id) && (from.militaryAt || 0) <= (ev.firstSeen || now) && applyTransfer(from, tr, -1)) {
        ledger2.entries.push({ at: now, cityId: String(ev.from.id), sign: -1, tr });
        changed = true;
      }
    }
    Object.keys(ledger2.dep).forEach((k) => {
      if (now - ledger2.dep[k] > 24 * 3600 * 1e3) delete ledger2.dep[k];
    });
    return changed;
  }
  function reapply(garrison, cityId, observedAt, ledger2) {
    const out = { army: { ...garrison.army || {} }, fleet: { ...garrison.fleet || {} }, units: garrison.units, ships: garrison.ships };
    for (const e of ledger2?.entries || []) {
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
  function bookNews(items, ledger2, cities, offsetMs, now = Date.now(), log = null) {
    ledger2.news || (ledger2.news = {});
    ledger2.entries || (ledger2.entries = []);
    let changed = false;
    for (const it of items) {
      const key2 = `${it.cityId}|${it.date}|${JSON.stringify(it.army)}|${JSON.stringify(it.fleet)}`;
      if (ledger2.news[key2]) {
        log?.push({ city: it.cityId, date: it.date, why: "already handled before" });
        continue;
      }
      ledger2.news[key2] = now;
      const at = Date.UTC(it.y, it.mo - 1, it.d, it.h, it.mi) - offsetMs, city = cities[it.cityId];
      const covered = Math.max(city?.productionAt?.army && Object.keys(it.army || {}).length ? city.productionAt.army : 0, city?.productionAt?.fleet && Object.keys(it.fleet || {}).length ? city.productionAt.fleet : 0);
      if (city && covered >= at) {
        log?.push({ city: it.cityId, date: it.date, why: "already booked from the training queue" });
        continue;
      }
      if (!city || at > now + 12e4 || (city.militaryAt || 0) >= at) {
        log?.push({ city: it.cityId, date: it.date, why: !city ? "town unknown" : at > now + 12e4 ? "event in the future (zone offset?)" : `troops read after it (read ${Math.round(((city.militaryAt || 0) - at) / 6e4)} min after)` });
        continue;
      }
      const tr = { army: it.army, fleet: it.fleet };
      if (applyTransfer(city, tr, 1)) {
        ledger2.entries.push({ at, cityId: String(it.cityId), sign: 1, tr });
        changed = true;
        markProduced(city, tr, at + 6e4);
        log?.push({ city: it.cityId, date: it.date, why: "booked" });
      } else log?.push({ city: it.cityId, date: it.date, why: "not booked: town has no stored count for that unit kind" });
    }
    Object.keys(ledger2.news).forEach((k) => {
      if (now - ledger2.news[k] > 3 * 24 * 3600 * 1e3) delete ledger2.news[k];
    });
    return changed;
  }

  // src/shared/trainingQueue.js
  var unitsOf = (s) => {
    const units = {};
    for (const m of String(s).matchAll(/class="[^"]*\bs(\d{3})\b[^"]*"[^>]*>\s*<\/div>\s*<div class="unitcounttextlabel">\s*([\d,.]+)\s*</g)) units["s" + m[1]] = (units["s" + m[1]] || 0) + Number(m[2].replace(/[,.]/g, ""));
    return units;
  };
  function parseDuration(text2) {
    const t = String(text2 || "");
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

  // src/shared/townNews.js
  var num10 = (s) => parseInt(String(s).replace(/[^\d]/g, ""), 10) || 0;
  function parseUnitProduction(html) {
    if (typeof html !== "string") return [];
    const out = [];
    for (const tr of html.split(/<tr\b/i).slice(1)) {
      if (!/Unit production has been completed/i.test(tr)) continue;
      const city = /cityId=(\d+)/.exec(tr), dt = /class="date"[^>]*>\s*(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/.exec(tr);
      if (!city || !dt) continue;
      const army2 = {}, fleet2 = {};
      for (const m of tr.matchAll(/class="(army|fleet)ListItem[^"]*?\b(s\d{3})\b[^"]*"[^>]*>\s*<div class="amount">([\d.,\s]+)</g)) {
        const into = m[1] === "army" ? army2 : fleet2;
        into[m[2]] = (into[m[2]] || 0) + num10(m[3]);
      }
      if (!Object.keys(army2).length && !Object.keys(fleet2).length) continue;
      out.push({ cityId: city[1], date: `${dt[1]}.${dt[2]}.${dt[3]} ${dt[4]}:${dt[5]}`, y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5], army: army2, fleet: fleet2 });
    }
    return out;
  }
  function serverOffsetMs(text2, now = Date.now()) {
    const m = /(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/.exec(String(text2 || ""));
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
      const text2 = tr.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
      const b = /(Building material|Luxury)[^+]*\+\s*(\d+)\s*%\s*for\s*(\d+)\s*hrs?/i.exec(text2);
      if (!city || !dt || !b) continue;
      out.push({ cityId: city[1], kind: /^Building/i.test(b[1]) ? "wood" : "tradegood", pct: +b[2], hours: +b[3], y: +dt[3], mo: +dt[2], d: +dt[1], h: +dt[4], mi: +dt[5] });
    }
    return out;
  }

  // src/shared/donationShare.js
  function donationShares(rows2) {
    const total = rows2.reduce((a, r) => a + (Number.isFinite(r.donated) && r.donated > 0 ? r.donated : 0), 0);
    return rows2.map((r) => total > 0 && r.donated > 0 ? r.donated / total * 100 : 0);
  }
  function formatShare(pct3) {
    if (!(pct3 > 0)) return "0%";
    return pct3 < 10 ? `${pct3.toFixed(1)}%` : `${Math.round(pct3)}%`;
  }

  // src/modules/viewTweaks/donationBars.js
  var observer2 = null;
  function decorateDonations(root = document) {
    const cells2 = [...root.querySelectorAll("tr.avatar td.ownerDonation")];
    if (!cells2.length) return;
    const rows2 = cells2.map((td) => ({ td, donated: Number(String(td.firstChild?.textContent ?? td.textContent).replace(/\D/g, "")) || 0, own: /\bown\b/.test(td.parentElement.className) }));
    const shares = donationShares(rows2);
    rows2.forEach((r, i) => {
      const tr = r.td.parentElement, tds = [...tr.children].filter((c) => c.tagName === "TD");
      const act = tds.length >= 5 && tds[tds.length - 1] !== r.td ? tds[tds.length - 1] : null;
      if (!act) return;
      const nameTd = (tr.querySelector(".avatarName") || {}).closest ? tr.querySelector(".avatarName").closest("td") : null;
      const msg = act.querySelector("a");
      if (nameTd && nameTd !== act && !nameTd.querySelector(".tntMsgSlot")) {
        const slot = document.createElement("span");
        slot.className = "tntMsgSlot";
        slot.style.cssText = "display:inline-block;width:17px;vertical-align:middle;text-align:center;";
        if (msg) {
          msg.classList.add("tntMsgMoved");
          msg.style.cssText += ";display:inline-block;vertical-align:middle;zoom:0.65;";
          slot.appendChild(msg);
        }
        nameTd.insertBefore(slot, nameTd.firstChild);
        const flag = [...nameTd.querySelectorAll("img")].find((im) => !im.closest(".tntMsgSlot"));
        if (!flag) {
          const sp = document.createElement("span");
          sp.style.cssText = "display:inline-block;width:22px;";
          slot.after(sp);
        }
      }
      act.style.width = "68px";
      const old = r.td.querySelector(".tntDonationShare");
      if (old) old.remove();
      const key2 = `${r.donated}/${shares[i].toFixed(2)}`;
      let box2 = act.querySelector(".tntDonationShare");
      if (box2 && box2.dataset.key === key2) return;
      if (!box2) {
        box2 = document.createElement("div");
        box2.className = "tntDonationShare";
        act.appendChild(box2);
      }
      box2.dataset.key = key2;
      const pc2 = Math.max(0, Math.min(100, shares[i])), col = r.own ? "#7cc47c" : "#8fb8e0";
      box2.style.cssText = `width:100%;box-sizing:border-box;height:15px;line-height:13px;margin:2px 0 0;border:1px solid #8B6B3D;border-radius:2px;font-size:10px;text-align:center;color:#2b1d0e;overflow:hidden;white-space:nowrap;background:linear-gradient(90deg,${col} ${pc2}%,#f3ead0 ${pc2}%);`;
      box2.title = `${formatShare(shares[i])} of all donations on this island`;
      box2.textContent = formatShare(shares[i]);
    });
    [...new Set(rows2.map((r) => r.td.closest("table")).filter(Boolean))].forEach((table) => {
      const th = [...table.querySelectorAll("th")].find((h) => /action/i.test(h.textContent));
      if (th && !th.dataset.tntRenamed) {
        th.dataset.tntRenamed = "1";
        th.textContent = "Share";
        th.title = "Share of all donations on this island (TNT)";
        th.style.width = "68px";
      }
    });
  }
  function watchDonations() {
    if (observer2 || typeof MutationObserver === "undefined" || typeof document === "undefined") return;
    let timer2 = null;
    observer2 = new MutationObserver(() => {
      if (timer2) return;
      timer2 = setTimeout(() => {
        timer2 = null;
        try {
          decorateDonations();
        } catch (e) {
          tnt.core.debug.warn(`[TNT] donation bars failed: ${e.message}`, 1);
        }
      }, 80);
    });
    observer2.observe(document.body, { childList: true, subtree: true });
  }

  // src/modules/viewTweaks/viewTweaks.js
  var debug = (msg, level) => tnt.core.debug.log(msg, level);
  var expandObserver = null;
  function expandIfPresent() {
    const link = document.querySelector('a[onclick*="pulldownAll"]');
    if (!link || link.dataset.tntExpanded) return;
    link.dataset.tntExpanded = "1";
    setTimeout(() => {
      try {
        link.click();
        debug(`Trade Fleet: Expand all clicked (page pulldownAll visible: ${typeof pulldownAll === "function"}, rows: ${document.querySelectorAll(".pulldown").length})`, 3);
      } catch (e) {
        debug(`Trade Fleet expand failed: ${e && e.message}`, 1);
      }
    }, 300);
  }
  function watchTradeFleet() {
    if (expandObserver || typeof MutationObserver === "undefined" || typeof document === "undefined") return;
    expandObserver = new MutationObserver(() => {
      if (tnt.settings.get("merchantNavyExpandAll", true)) expandIfPresent();
    });
    expandObserver.observe(document.body, { childList: true, subtree: true });
  }
  var TRADEGOOD_ICON = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  var DEITY_ICON = { Pan: "wood", Dionysus: "wine", Tyche: "marble", Plutus: "gold", Theia: "crystal", Hephaestus: "sulfur" };
  var shrineObserver = null;
  function decorateShrine() {
    const root = document.getElementById("shrineOfOlympus") || document.getElementById("mainview");
    if (!root) return;
    const byName = {};
    (tnt.ikariam.get.city.list() || []).filter((c) => c.own).forEach((c) => {
      if (TRADEGOOD_ICON[c.tradegood]) byName[c.name] = TRADEGOOD_ICON[c.tradegood];
    });
    const mark = (a) => {
      const name = a.textContent.trim();
      const good = byName[name] || DEITY_ICON[name];
      if (!good || a.querySelector(".tntCityIcon")) return;
      const img = document.createElement("img");
      img.className = "tntCityIcon";
      img.src = `/cdn/all/both/resources/icon_${good}.png`;
      img.style.cssText = "height:14px;width:auto;vertical-align:middle;margin-right:4px;";
      a.insertBefore(img, a.firstChild);
    };
    root.querySelectorAll(".select_container").forEach((box2) => {
      box2.querySelectorAll(".dropDownButton a").forEach(mark);
      const list = box2.id ? document.getElementById(`dropDown_${box2.id}`) : null;
      if (list) list.querySelectorAll("li a").forEach(mark);
    });
  }
  function readShrine() {
    if (shrineReadAt && Date.now() - shrineReadAt < 1500) return;
    shrineReadAt = Date.now();
    const root = document.getElementById("shrineOfOlympus") || document.getElementById("mainview");
    const rows2 = parseShrine(root);
    if (!rows2.length) return;
    const prev = tnt.data.storage.shrine;
    if (prev && JSON.stringify(prev.rows) === JSON.stringify(rows2)) return;
    tnt.data.storage.shrine = { rows: rows2, seenAt: Date.now() };
    tnt.core.storage.save();
    tnt.dataCollector.show();
  }
  var shrineReadAt = 0;
  function watchShrine() {
    decorateShrine();
    setTimeout(() => {
      try {
        readShrine();
      } catch (e) {
        debug(`shrine read failed: ${e.message}`, 1);
      }
    }, 500);
    if (shrineObserver || typeof MutationObserver === "undefined") return;
    let timer2 = null;
    shrineObserver = new MutationObserver(() => {
      if (timer2) return;
      timer2 = setTimeout(() => {
        timer2 = null;
        try {
          decorateShrine();
          readShrine();
        } catch (e) {
          debug(`shrine icons failed: ${e.message}`, 1);
        }
      }, 80);
    });
    shrineObserver.observe(document.body, { childList: true, subtree: true });
  }
  function unwatchShrine() {
    if (shrineObserver) {
      shrineObserver.disconnect();
      shrineObserver = null;
    }
  }
  function readWorkshop() {
    var _a;
    let html = document.getElementById("mainview")?.innerHTML;
    if (!html || !html.includes("StartWorkshopUpgrade")) {
      const link = document.querySelector('a[href*="StartWorkshopUpgrade"]');
      html = (link ? link.closest(".contentBox01h")?.parentElement || link.closest("[id]") || document.body : document.body).innerHTML;
    }
    const w = parseWorkshop(html);
    tnt.debug?.report?.("workshop: view read", { mainview: !!html, hasUpgradeLinks: !!html && html.includes("StartWorkshopUpgrade"), parsed: w ? { damage: Object.keys(w.damage).length, armor: Object.keys(w.armor).length } : null, sample: html ? html.slice(html.indexOf("highlightbox"), html.indexOf("highlightbox") + 700) : null });
    if (w) {
      const st = (_a = tnt.data.storage).workshop || (_a.workshop = { damage: {}, armor: {} });
      Object.assign(st.damage, w.damage);
      Object.assign(st.armor, w.armor);
      if (w.cargo) Object.assign(st.cargo || (st.cargo = {}), w.cargo);
      st.seenAt = Date.now();
      tnt.core.storage.save();
      tnt.dataCollector.show();
    }
  }
  var PROBE_VIEWS = ["tradingPost", "branchOffice", "branchOfficeOwnOffers", "temple", "blackMarket", "embassy", "cinema", "barracks", "shipyard"];
  function readTownNews(tryNo = 1) {
    var _a;
    const rep = (o) => tnt.debug?.report?.("troops: town news read", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), tryNo, ...o });
    try {
      const root = document.getElementById("tradeAdvisor") || document.getElementById("mainview");
      if (!root) {
        rep({ note: "no #tradeAdvisor / #mainview on screen" });
        return;
      }
      const bonuses = parseBonusNews(root.innerHTML), offB = bonuses.length ? serverOffsetMs(document.getElementById("GF_toolbar")?.textContent || document.body.textContent.slice(0, 4e3)) : null;
      if (bonuses.length && offB !== null) {
        let saved2 = false;
        const ad = (_a = tnt.data.storage).adVideo || (_a.adVideo = {});
        for (const b of bonuses) {
          const startAt = Date.UTC(b.y, b.mo - 1, b.d, b.h, b.mi) - offB, cur = ad[b.kind];
          if (cur && cur.startAt >= startAt) continue;
          ad[b.kind] = { pct: b.pct, startAt, endAt: startAt + b.hours * 36e5, town: b.cityId };
          saved2 = true;
        }
        if (saved2) {
          tnt.core.storage.save();
          try {
            tnt.dataCollector.show();
          } catch (err) {
          }
        }
        tnt.debug?.report?.("cinetheatre: bonuses from town news", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), rows: bonuses.length, stored: tnt.data.storage.adVideo });
      }
      const items = parseUnitProduction(root.innerHTML);
      if (!items.length) {
        rep({ note: "no unit production rows parsed", trRows: root.querySelectorAll("tr").length, hasText: /Unit production has been completed/i.test(root.textContent) });
        if (tryNo < 3) setTimeout(() => readTownNews(tryNo + 1), 1500);
        return;
      }
      const off = serverOffsetMs(document.getElementById("GF_toolbar")?.textContent || document.body.textContent.slice(0, 4e3));
      if (off === null) {
        rep({ items: items.length, note: "server clock not found, nothing booked" });
        return;
      }
      const st = tnt.data.storage, ledger2 = st.troopLedger || (st.troopLedger = { done: {}, entries: [] });
      const log = [];
      const did = bookNews(items, ledger2, st.city || {}, off, Date.now(), log);
      rep({ offsetH: off / 36e5, rows: items.length, decisions: log });
      if (did) {
        tnt.core.storage.save();
        try {
          tnt.dataCollector.show();
        } catch (err) {
        }
        tnt.debug?.report?.("troops: town news booked", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), offsetH: off / 36e5, entries: ledger2.entries.slice(-6) });
      }
    } catch (e) {
      rep({ error: String(e && e.stack || e).slice(0, 400) });
    }
  }
  function applyViewTweaks(view) {
    debug(`view tweaks for ${view}`, 3);
    tnt.debug?.report?.("views: last view tweaks", { view, at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8) });
    if (["temple", "blackMarket", "branchOffice", "embassy", "branchOfficeOwnOffers"].includes(view)) setTimeout(() => {
      try {
        const own = view === "branchOfficeOwnOffers";
        const f = own ? parseOffers(document, document.body?.innerText) : parseBuildingText(view, document.body?.innerText);
        if (own) view = "branchOffice";
        const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        const city = id && tnt.data.storage.city?.[id];
        if (!city || !f && view !== "temple") return;
        if (view === "temple") {
          const root = document.getElementById("mainview") || document;
          const inp = root.querySelector('input[id*="riest" i], input[name*="riest" i]') || [...root.querySelectorAll('input[type="text"], input:not([type])')].find((i) => /^\d+$/.test(String(i.value).trim()) && i.closest("div") && /Confirm/i.test(i.closest("div").parentElement?.innerText || ""));
          const pr = inp ? Number(String(inp.value).replace(/,/g, "")) : NaN;
          if (Number.isFinite(pr) && pr >= 0) {
            const th = city.townHall || (city.townHall = {});
            if (th.priests !== pr) {
              th.priests = pr;
              tnt.core.storage.save();
              tnt.dataCollector.show();
            }
            tnt.debug?.report?.("temple: priests read", { priests: pr, input: inp.outerHTML.slice(0, 200) });
          }
        }
        if (!f) return;
        const vf = city.viewFacts || (city.viewFacts = {});
        if (JSON.stringify({ ...vf[view], seenAt: 0 }) === JSON.stringify({ ...vf[view], ...f, seenAt: 0 })) return;
        vf[view] = { ...vf[view], ...f, seenAt: Date.now() };
        tnt.core.storage.save();
        tnt.dataCollector.show();
      } catch (e) {
        debug(`building view read failed: ${e.message}`, 1);
      }
    }, 700);
    if (view === "barracks" || view === "shipyard") for (const wait of [900, 3500]) setTimeout(() => {
      var _a, _b;
      try {
        const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        if (!id) return;
        const el = document.getElementById("unitConstructionList"), now = Date.now(), kind = view === "barracks" ? "army" : "fleet";
        const batches = withTimes(parseTrainingQueue(el ? el.outerHTML : ""), now);
        settleTraining(tnt.data.storage, now);
        const rec = (_b = (_a = tnt.data.storage).training || (_a.training = {}))[id] || (_b[id] = {});
        const sig = (l) => JSON.stringify((l || []).map((b) => [b.units, Math.round(b.endAt / 2e4), !!b.startAt]));
        if (sig(rec[kind]?.batches) === sig(batches)) return;
        rec[kind] = { seenAt: now, batches, ...rec[kind]?.settledAt ? { settledAt: rec[kind].settledAt } : {} };
        tnt.core.storage.save();
        try {
          tnt.dataCollector.show();
        } catch (err) {
        }
        tnt.debug?.report?.("training: queue read", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), view, city: id, batches });
      } catch (e) {
        debug(`training queue read failed: ${e.message}`, 1);
      }
    }, wait);
    if (tnt.debug?.report && PROBE_VIEWS.includes(view)) setTimeout(() => {
      const box2 = document.getElementById("mainview") || document.querySelector(".dialog, #container");
      const text2 = (box2?.innerText || "").replace(/\s+/g, " ").trim();
      tnt.debug.report(`view: ${view}`, { text: text2.slice(0, 1500), html: (box2?.innerHTML || "").replace(/\s+/g, " ").slice(0, 2500) });
    }, 600);
    if (view === "shrineOfOlympus") watchShrine();
    else unwatchShrine();
    switch (view) {
      case "workshop":
        setTimeout(readWorkshop, 400);
        break;
      // opened as a dialog: the view HTML is in the page a moment after the event
      case "townHall":
        if (tnt.ikariam.get.city.core()?.isCapital === false && $("#sidebarWidget .indicator").length > 1) {
          $("#sidebarWidget .indicator").last().trigger("click");
        }
        break;
      case "finances": {
        const m = [...(document.getElementById("mainview")?.textContent || "").matchAll(/Research \((\d+)%\)/g)].map((x) => parseInt(x[1], 10));
        if (m.length >= 2) {
          tnt.data.storage.upkeepDiscount = { army: m[0], fleet: m[1], seenAt: Date.now() };
          tnt.core.storage.save();
        }
        break;
      }
      case "tradeAdvisor":
        $("#tradeAdvisor").children("div.contentBox01h").eq(1).hide();
        setTimeout(readTownNews, 600);
        break;
      case "militaryAdvisor":
        $("#militaryAdvisor").find("div.contentBox01h").eq(0).hide();
        break;
      case "researchAdvisor":
        $("#researchAdvisor").find("div.contentBox01h").eq(1).hide();
        break;
      case "diplomacyAdvisor":
        $("#tab_diplomacyAdvisor").find("div.contentBox01h").eq(2).hide();
        break;
      case "transport":
        $("#setPremiumJetPropulsion").hide().prev().hide();
        break;
      case "resource":
        $("#sidebarWidget .indicator").eq(1).trigger("click");
        break;
      case "merchantNavy":
        break;
      case "plunder":
      case "deployment":
      case "plunderFleet":
        setTimeout(() => {
          $("#selectArmy .assignUnits .setMax").trigger("click");
          $("#fleetDeploymentForm .setMax").trigger("click");
          const freeTransporters = tnt.ikariam.get.military.transporters()?.free ?? 0;
          $("#extraTransporter").val(freeTransporters);
          $("#selectArmy .assignUnits .setMin").on("click", function() {
            if (parseInt($("#extraTransporter").val()) === 0) $("#extraTransporter").val(freeTransporters);
          });
        }, 1200);
        break;
    }
  }
  function applyBackgroundTweaks(view) {
    var _a;
    if (view === "city") tnt.ui.applyUIModifications();
    switch (view) {
      case "worldmap_iso":
        break;
      case "plunder":
      case "deploymentFleet":
      case "deployment":
      case "plunderFleet":
        setTimeout(() => {
          $("#selectArmy .setMax").trigger("click");
          $("#fleetDeploymentForm .setMax").trigger("click");
          const freeTransporters = tnt.ikariam.get.military.transporters()?.free ?? 0;
          $("#extraTransporter").val(freeTransporters);
        }, 1500);
        break;
      case "unitdescription": {
        const flags = parseResearchFlags(document.querySelector(".infoBoxContent")?.innerHTML);
        if (Object.keys(flags).length) {
          const st = (_a = tnt.data.storage).research || (_a.research = {});
          Object.entries(flags).forEach(([id, has]) => {
            st[id] = has;
          });
          tnt.core.storage.save();
          tnt.dataCollector.show();
        }
        break;
      }
      case "workshop":
        readWorkshop();
        break;
      case "tradeAdvisor":
        debug("tradeAdvisor", 3);
        break;
    }
  }
  tnt.debug?.probe?.("workshop: stored", () => ({ stored: tnt.data.storage.workshop || null, mainviewHasLinks: !!document.getElementById("mainview")?.innerHTML.includes("StartWorkshopUpgrade") }));
  var viewTweaksModule = {
    id: "viewTweaks",
    name: "View tweaks",
    init(ctx) {
      watchTradeFleet();
      watchDonations();
      const guard = (what, fn) => {
        try {
          fn();
        } catch (e) {
          tnt.core.debug.warn(`[TNT] viewTweaks ${what} failed: ${e && e.message}`, 1);
        }
      };
      const onView = (e) => {
        if (e.payload.initial) return;
        debug(`changeView (view: ${e.payload.view})`, 3);
        guard("layout", () => {
          if (e.payload.view === "city") tnt.utils.applyLayoutDirectly();
        });
        tnt.core.notification.check();
        guard("view tweaks", () => applyViewTweaks(e.payload.view));
        guard("tnt.all", () => tnt.all());
        ctx.bus.emit("viewTweaks:applied", { view: e.payload.view });
      };
      ctx.bus.on("ikariam:finances.seen", (e) => {
        const d = e && e.payload;
        if (!d || !Number.isFinite(d.army) || !Number.isFinite(d.fleet)) return;
        tnt.data.storage.upkeepDiscount = { army: d.army, fleet: d.fleet, seenAt: Date.now() };
        tnt.core.storage.save();
      });
      const loadEndReads = /* @__PURE__ */ new Set();
      ctx.bus.on("ikariam:fleet.seen", (e) => guard("fleet", () => {
        const prevMv = tnt.data.storage.movements;
        tnt.data.storage.fleetRoutes = learnRoutes(tnt.data.storage.fleetRoutes, e.payload.fleets, Date.now() - (tnt.ikariam?.lastSendAt || 0) < 2e4, prevMv && prevMv.v === MOVEMENTS_VERSION ? prevMv.fleets : []);
        e.payload.fleets.forEach((f) => {
          if (!f.loading || !f.eventId || !(f.endsIn > 0) || f.endsIn > 3600 || loadEndReads.has(f.eventId)) return;
          loadEndReads.add(f.eventId);
          setTimeout(() => {
            Promise.resolve(tnt.ikariam?.do?.fleet?.refresh?.()).catch(() => false);
          }, (f.endsIn + 3) * 1e3);
        });
        tnt.data.storage.movements = toMovements(e.payload);
        tnt.core.storage.save();
        try {
          tnt.dataCollector.show();
        } catch (err) {
        }
        tnt.debug?.report?.("movements: last fleet.seen", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), source: e.payload.source, fleets: e.payload.fleets.length, first: e.payload.fleets[0] || null, troopSample: e.payload.fleets.find((f) => f.troops) || null });
      }));
      const troopLoadReads = /* @__PURE__ */ new Set();
      const routeKey2 = (ev) => `${ev.from?.id}>${ev.to?.id}|${ev.type}`;
      const classesOf = (ev) => [...new Set([...ev.units || [], ...ev.ships || []].map((x) => x.css).filter(Boolean))].sort();
      const startOf = (ev, prev, now) => {
        var _a, _b;
        if (prev?.startAt) return prev.startAt;
        if (ev.loading) return null;
        if (prev?.loading && Number.isFinite(prev.loadEndsAt)) {
          const cl0 = classesOf(ev), arrive0 = Number.isFinite(ev.inSec) ? now + ev.inSec * 1e3 : null;
          if (cl0.length && arrive0 && arrive0 > prev.loadEndsAt && now - prev.loadEndsAt < 45e3) {
            const routes0 = (_a = tnt.data.storage).troopRoutes || (_a.troopRoutes = {}), rk0 = routeKey2(ev);
            const rec0 = routes0[rk0] && typeof routes0[rk0] === "object" ? routes0[rk0] : routes0[rk0] = {};
            rec0[cl0.join("+")] = Math.round((arrive0 - prev.loadEndsAt) / 1e3);
            return prev.loadEndsAt;
          }
        }
        const arrive = Number.isFinite(ev.inSec) ? now + ev.inSec * 1e3 : null, routes = (_b = tnt.data.storage).troopRoutes || (_b.troopRoutes = {});
        const cl = classesOf(ev), rk2 = routeKey2(ev), rec = routes[rk2] && typeof routes[rk2] === "object" ? routes[rk2] : routes[rk2] = {};
        const o = Number(tnt.ikariam?.lastOrderAt) || 0;
        if (!cl.length) return null;
        if (!prev && o && now - o < 2e4) {
          if (arrive && arrive > o) rec[cl.join("+")] = Math.round((arrive - o) / 1e3);
          return o;
        }
        let j = rec[cl.join("+")];
        if (!j && cl.every((c) => rec[c] > 0)) j = Math.max(...cl.map((c) => rec[c]));
        return arrive && j ? arrive - j * 1e3 : null;
      };
      ctx.bus.on("ikariam:troops.seen", (e) => guard("troops", () => {
        const now = Date.now();
        settleTroops();
        tnt.debug?.report?.("troops: raw movement entries (start time? progress?)", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), sample: e.payload.rawSample || null });
        const old = new Map((tnt.data.storage.troopMoves?.events || []).map((ev) => [ev.id, ev]));
        const journeyOf = (ev) => {
          const rec = tnt.data.storage.troopRoutes?.[routeKey2(ev)], cl = classesOf(ev);
          if (!rec || typeof rec !== "object" || !cl.length) return 0;
          return rec[cl.join("+")] || (cl.every((c) => rec[c] > 0) ? Math.max(...cl.map((c) => rec[c])) : 0);
        };
        const estimateOf = (ev) => estimateTroopJourney(tnt.data.storage.troopRoutes, tnt.data.storage.city, ev.from?.id, ev.to?.id, classesOf(ev));
        tnt.data.storage.troopMoves = { v: 1, seenAt: now, events: e.payload.events.map((ev) => {
          const prev = old.get(ev.id), jr = journeyOf(ev), est = !jr && ev.loading ? estimateOf(ev) : 0;
          const out = { ...ev, ...ev.loading && Number.isFinite(ev.inSec) ? { loadEndsAt: now + ev.inSec * 1e3 } : {}, arriveAt: Number.isFinite(ev.inSec) ? now + ev.inSec * 1e3 + (ev.loading ? (jr || est || 0) * 1e3 : 0) : null, firstSeen: prev?.firstSeen || now, ...est ? { journeyEst: true } : {} };
          const st0 = startOf(ev, prev, now);
          if (st0) {
            out.startAt = st0;
            if (prev?.startEst && prev.startAt === st0) out.startEst = true;
          } else if (!ev.loading && out.arriveAt) {
            const e2 = estimateOf(ev);
            if (e2 > 0) {
              out.startAt = out.arriveAt - e2 * 1e3;
              out.startEst = true;
            }
          }
          return out;
        }) };
        tnt.core.storage.save();
        for (const ev of tnt.data.storage.troopMoves.events) {
          if (!ev.loading || !ev.id || !(ev.inSec > 0) || ev.inSec > 3600 || troopLoadReads.has(ev.id)) continue;
          troopLoadReads.add(ev.id);
          setTimeout(() => {
            Promise.resolve(tnt.ikariam?.do?.troops?.refresh?.()).catch(() => false);
          }, (ev.inSec + 3) * 1e3);
        }
        const st = tnt.data.storage, ledger2 = st.troopLedger || (st.troopLedger = { done: {}, entries: [] });
        try {
          tnt.dataCollector.show();
        } catch (err) {
        }
        if (bookDepartures(st.troopMoves.events, ledger2, st.city || {}, now)) {
          tnt.core.storage.save();
          try {
            tnt.dataCollector.show();
          } catch (err) {
          }
          tnt.debug?.report?.("troops: departures booked", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), entries: ledger2.entries.slice(-6) });
        }
      }));
      const settleTroops = () => {
        const st = tnt.data?.storage;
        if (!st?.troopMoves) return;
        const ledger2 = st.troopLedger || (st.troopLedger = { done: {}, entries: [] });
        if (settleArrivals(st.troopMoves, ledger2, st.city || {})) {
          tnt.core.storage.save();
          try {
            tnt.dataCollector.show();
          } catch (err) {
          }
          tnt.debug?.report?.("troops: arrivals booked", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), entries: ledger2.entries.slice(-6) });
        }
      };
      tnt.debug?.probe?.("troops: tooltip row order", () => {
        const st = tnt.data.storage, ids = [...new Set((st.troopMoves?.events || []).filter((e) => e.own && e.to?.id).map((e) => e.to.id))], out = {};
        for (const id of ids) for (const k of ["army", "fleet"]) {
          const h = String(tnt.tooltip.transportTip(id, k) || "");
          out[`${id} ${k}`] = { from: [...h.matchAll(/color:#6b5d3c;">([^<]+)<\/span><\/td>/g)].map((m) => m[1]).join(" > "), lines: (h.match(/<tr style="border-top/g) || []).length, title: /Troop movements/.test(h) };
        }
        return { lastBuilt: tnt.tooltip.lastTroopTip || "none yet (hover a troop movement cell)", ev: (st.troopMoves?.events || []).filter((e) => e.own).map((e) => ({ id: e.id, to: e.to?.name, from: e.from?.name, soldiers: e.soldiers, warShips: e.warShips })), out };
      });
      tnt.debug?.probe?.("troops: moves and ledger", () => {
        const st = tnt.data.storage, now = Date.now(), L = st.troopLedger || {};
        return {
          listSeenAgoSec: st.troopMoves ? Math.round((now - st.troopMoves.seenAt) / 1e3) : null,
          events: (st.troopMoves?.events || []).map((ev) => ({ id: ev.id, from: ev.from?.name, to: ev.to?.name, own: ev.own, hostile: ev.hostile, loading: !!ev.loading, units: transferOf(ev).army, inSec: Number.isFinite(ev.arriveAt) ? Math.round((ev.arriveAt - now) / 1e3) : null, sinceFirstSeenSec: Math.round((now - (ev.firstSeen || now)) / 1e3), done: !!(L.done || {})[ev.id] })),
          doneCount: Object.keys(L.done || {}).length,
          odense: Object.entries(st.city || {}).filter(([, c]) => c.name === "Odense").map(([id, c]) => ({ id, army: c.army, militaryUnits: c.militaryUnits, readAgoMin: c.militaryAt ? Math.round((now - c.militaryAt) / 6e4) : null }))
        };
      });
      const settleTimer = setInterval(settleTroops, 1e4);
      settleTimer?.unref?.();
      tnt.debug?.probe?.("wine: header vs tavern", () => Object.fromEntries(Object.entries(tnt.data.storage.city || {}).map(([id, c]) => [c.name || id, { wineSpending: c.wineSpending, headerAtTavern: c.wineHeaderAtTavern, tavernWine: c.tavern?.wine }])));
      tnt.debug?.probe?.("building queue: stored per city", () => Object.entries(tnt.data.storage.city || {}).map(([id, c]) => ({ id, name: c.name, seenMin: c.buildQueue ? Math.round((Date.now() - c.buildQueue.seenAt) / 6e4) : null, queue: c.buildQueue ? c.buildQueue.items : null, count: c.buildQueue ? c.buildQueue.count : null, levels: c.buildQueue ? c.buildQueue.items.map((q) => {
        const b = Object.values(c.buildings || {}).flat().find((x) => x && String(x.position) === String(q.position));
        return b ? `${b.name || ""} pos ${q.position} now ${b.level} -> ${q.level}` : `pos ${q.position} ?`;
      }) : null })));
      tnt.debug?.probe?.("mayor: town news rows", () => {
        const rows2 = [...document.querySelectorAll("#mainview tr, #tradeAdvisor tr")].filter((r) => /production has been completed|has arrived|expanded to level/i.test(r.textContent));
        if (!rows2.length) return "Town News not on screen: open the Mayor (Town News) first, then copy the report";
        const pick = (re) => rows2.filter((r) => re.test(r.textContent)).slice(0, 2).map((r) => r.outerHTML.replace(/\s+/g, " ").slice(0, 1800));
        return { rows: rows2.length, unitProduction: pick(/Unit production/i), other: pick(/arrived|expanded/i).slice(0, 1) };
      });
      tnt.debug?.probe?.("building queue: sidebar box", () => {
        const q = readQueueFromPage();
        return q ? { parsed: q.parsed, html: q.html.replace(/\s+/g, " ").slice(0, 3e3) } : "the Building Construction List box is not open (premium accounts only)";
      });
      tnt.debug?.probe?.("movements: stored and per own town", () => {
        const mv = tnt.data.storage.movements, now = Date.now();
        return {
          seenAgoSec: mv ? Math.round((now - mv.seenAt) / 1e3) : null,
          fleets: (mv?.fleets || []).map((f) => ({ to: f.to?.id, other: f.other?.name, returning: f.returning, inSec: Math.round((f.arriveAt - now) / 1e3), cargo: f.cargo })),
          incoming: Object.keys(tnt.data.storage.city || {}).map((id) => [id, incomingTo(mv, id, now).length]).filter((x) => x[1])
        };
      });
      let fleetBusy = false;
      const refreshFleet2 = () => {
        const mvs = tnt.data?.storage?.movements, seen = mvs && mvs.v === MOVEMENTS_VERSION ? mvs.seenAt || 0 : 0;
        if (!tnt.ikariam?.do?.fleet || fleetBusy || Date.now() - seen < 4 * 60 * 1e3 || tnt.settings.get("fleetAutoRefresh", true) === false) return;
        fleetBusy = true;
        Promise.resolve(tnt.ikariam.do.fleet.refresh()).catch(() => false).finally(() => {
          fleetBusy = false;
        });
      };
      ctx.bus.on("ikariam:city.refreshed", () => guard("fleet refresh", () => setTimeout(refreshFleet2, 1500)));
      ctx.bus.on("ikariam:research.seen", (e) => guard("research", () => {
        var _a, _b;
        const r = e.payload, now = Date.now();
        const flags = (_a = tnt.data.storage).research || (_a.research = {});
        r.list.forEach((x) => {
          flags[x.id] = x.state === "done";
        });
        const info = (_b = tnt.data.storage).researchInfo || (_b.researchInfo = { areas: {} });
        Object.assign(info, { points: r.points, perHour: r.perHour, scientists: r.scientists, seenAt: now });
        r.areas.forEach((a) => {
          info.areas[a.type] = { next: a.next, cost: a.cost, endsAt: a.end ? a.end * 1e3 : null, seenAt: now };
        });
        tnt.core.storage.save();
        tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:premium.citizens", (e) => guard("premium citizens", () => {
        const cities = tnt.data.storage.city || {}, now = Date.now();
        for (const [id, v] of Object.entries(e.payload && e.payload.towns || {})) if (cities[id]) cities[id].premiumCitizens = { ...v, seenAt: now };
        tnt.core.storage.save();
        tnt.dataCollector.update();
        tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:premium.wine", (e) => guard("premium wine", () => {
        const cities = tnt.data.storage.city || {};
        for (const [id, v] of Object.entries(e.payload && e.payload.towns || {})) if (cities[id]) cities[id].wineServed = v.consumption;
        tnt.core.storage.save();
        tnt.dataCollector.update();
        tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:view.changed", onView);
      ctx.bus.on("ikariam:view.refreshed", onView);
      ctx.bus.on("ikariam:moods.seen", (e) => guard("museum moods", () => {
        const cities = tnt.data.storage.city || {}, now = Date.now();
        for (const { town, mood, treaties, max } of e.payload && e.payload.towns || []) {
          const hit = Object.values(cities).find((c) => c && c.name === town);
          if (!hit) continue;
          if (mood) hit.moodSeen = { mood, seenAt: now, source: "museum" };
          if (Number.isFinite(treaties)) hit.culturalTreaties = { given: treaties, max: Number.isFinite(max) ? max : null, seenAt: now };
        }
        if (e.payload && Number.isFinite(e.payload.total)) tnt.data.storage.museum = { totalTreaties: e.payload.total, seenAt: now };
        tnt.core.storage.save();
        tnt.dataCollector.show();
      }));
      const readWine = (want, afterCheers) => guard("tavern wine", () => {
        const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(), city = id && tnt.data.storage.city?.[id], w = readServedWine();
        if (!city || w === null) return;
        if (want && want !== id) return;
        if (w === 0 && !afterCheers && Number(city.wineHeaderAtTavern) > 0) return;
        let changed = false;
        if (!(city.wineServed === w && city.wineHeaderAtTavern === city.wineSpending)) {
          city.wineServed = w;
          city.wineSpending = w;
          changed = true;
        }
        const b = readServedBonus();
        if (b !== null && city.wineBonusNow !== b) {
          city.wineBonusNow = b;
          city.wineBonusAt = Date.now();
          changed = true;
        }
        const mood = readServedMood();
        if (mood && (city.moodSeen?.mood !== mood || afterCheers)) {
          city.moodSeen = { mood, seenAt: Date.now(), source: "tavern" };
          changed = true;
        }
        tnt.debug?.report?.("tavern: smiley after wine change", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), city: id, mood, bonus: b, afterCheers: !!afterCheers, html: (document.getElementById("bonus")?.parentElement?.parentElement?.outerHTML || "").slice(0, 900) });
        if (!changed) return;
        tnt.core.storage.save();
        tnt.dataCollector.update();
        tnt.dataCollector.show();
      });
      ctx.bus.on("ikariam:tavern.updated", () => {
        const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        [1200, 3500].forEach((ms) => setTimeout(() => readWine(want, false), ms));
      });
      if (typeof document !== "undefined") document.addEventListener("click", (e) => {
        if (isCheersClick(e.target)) {
          const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
          [1500, 4e3].forEach((ms) => setTimeout(() => readWine(want, true), ms));
        }
      }, true);
      const readScientists = (want, tag) => guard("academy scientists", () => {
        const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(), city = id && tnt.data.storage.city?.[id];
        const el = document.getElementById("inputScientists"), wk = document.getElementById("valueWorkers");
        const num12 = (v) => {
          const t = String(v == null ? "" : v).replace(/[^\d]/g, "");
          return t === "" ? null : Number(t);
        };
        const n2 = num12(wk && wk.textContent) ?? num12(el && el.value), max = city && city.academy?.maxScientists;
        tnt.debug?.report?.("academy: confirm read", { tag, at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), id, want, hasCity: !!city, field: el ? el.value : null, workers: wk ? wk.textContent : null, n: n2, max });
        if (!city || n2 === null || want && want !== id) return;
        if (Number.isFinite(max) && n2 > max) return;
        if (city.academy?.scientists === n2 && city.townHall?.scientists === n2) return;
        city.academy = { ...city.academy || {}, scientists: n2, seenAt: Date.now() };
        tnt.core.storage.save();
        tnt.dataCollector.update();
        tnt.dataCollector.show();
      });
      if (typeof document !== "undefined") document.addEventListener("click", (e) => {
        const b = e.target && e.target.closest && e.target.closest("input,button,a,.button");
        if (!b || !document.getElementById("inputScientists") || !/confirm/i.test((b.value || "") + " " + (b.textContent || ""))) return;
        const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        tnt.debug?.report?.("academy: confirm click", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), want });
        [800, 2500].forEach((ms) => setTimeout(() => readScientists(want, ms), ms));
      }, true);
      ctx.bus.on("ikariam:academy.updated", () => {
        const want = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
        [400, 1500].forEach((ms) => setTimeout(() => readScientists(want, "reply " + ms), ms));
      });
      ctx.bus.on("ikariam:tavern.updated", () => guard("collect tavern", () => {
        tnt.dataCollector.update();
        tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:island.refreshed", () => guard("collect island", () => tnt.dataCollector.collectIsland()));
      ctx.bus.on("ikariam:city.refreshed", (e) => {
        if (e.payload.initial) return;
        const bodyView = $("body").attr("id");
        if (e.payload.parts.includes("header")) {
          tnt.core.notification.check();
          guard("collect", () => {
            tnt.dataCollector.update();
            tnt.dataCollector.show();
          });
          guard("tnt.all", () => tnt.all());
        } else if (e.payload.parts.includes("background")) {
          guard("collect", () => {
            tnt.dataCollector.update();
            tnt.dataCollector.show();
          });
        }
        guard("building queue", () => [1500, 5e3, 12e3].forEach((ms) => setTimeout(() => {
          try {
            const id = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString(), city = id && tnt.data.storage.city?.[id], q = readQueueFromPage();
            if (!city || !q || !q.parsed) return;
            const next = { count: q.parsed.count, items: q.parsed.items, seenAt: Date.now() };
            if (JSON.stringify({ ...city.buildQueue, seenAt: 0 }) === JSON.stringify({ ...next, seenAt: 0 })) return;
            city.buildQueue = next;
            tnt.core.storage.save();
            tnt.dataCollector.show();
          } catch (err) {
          }
        }, ms)));
        if (e.payload.parts.includes("background")) {
          tnt.core.notification.check();
          guard("background tweaks", () => applyBackgroundTweaks(bodyView));
        }
      });
    }
  };
  tnt.core.modules.register(viewTweaksModule);

  // src/shared/advisorAlerts.js
  function newAlerts(prev, next) {
    if (!next) return [];
    return Object.keys(next).filter((k) => next[k].state === "alert" && (!prev || prev[k] !== "alert"));
  }

  // src/modules/advisorAlerts/advisorAlerts.js
  var MESSAGES = { cities: "Your Mayor has news about your towns", military: "Your General reports a military alert", research: "Your Scientist: research needs attention", diplomacy: "Your Diplomat has new messages" };
  function toast(text2) {
    const box2 = document.getElementById("tntAdvisorToasts") || Object.assign(document.body.appendChild(document.createElement("div")), { id: "tntAdvisorToasts" });
    box2.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:100000;display:flex;flex-direction:column;gap:6px";
    const el = document.createElement("div");
    el.textContent = text2;
    el.style.cssText = "background:#fdf7dd;border:1px solid #b8860b;border-radius:4px;padding:8px 12px;font:13px sans-serif;color:#542c0f;box-shadow:0 2px 8px #0006;cursor:pointer";
    el.addEventListener("click", () => el.remove());
    box2.appendChild(el);
    setTimeout(() => el.remove(), 15e3);
  }
  var audio = null;
  function audioCtx() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audio = new AC();
    }
    return audio;
  }
  function unlock() {
    try {
      const ac = audioCtx();
      if (ac && ac.state === "suspended") ac.resume();
    } catch (e) {
    }
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "default") Notification.requestPermission();
    } catch (e) {
    }
  }
  function beep() {
    try {
      const ac = audioCtx();
      if (!ac) return;
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime;
      [880, 1175].forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = f;
        g.gain.setValueAtTime(0.15, t + i * 0.18);
        g.gain.exponentialRampToValueAtTime(1e-3, t + i * 0.18 + 0.16);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t + i * 0.18);
        o.stop(t + i * 0.18 + 0.17);
      });
      tnt.debug?.report?.("advisor alert beep", `audio state ${ac.state}`);
    } catch (e) {
    }
  }
  var advisorAlertsModule = {
    id: "advisorAlerts",
    name: "Advisor alerts",
    init(ctx) {
      ["click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { once: true, capture: true }));
      tnt.debug?.probe?.("advisor alerts", () => ({ stored: tnt.data.storage.advisors || null, notification: typeof Notification !== "undefined" ? Notification.permission : "n/a", audio: audio ? audio.state : "not created", notificationAdvisors: tnt.settings.get("notificationAdvisors", true), notificationSound: tnt.settings.get("notificationSound", true) }));
      ctx.bus.on("ikariam:advisors.unread", (e) => {
        tnt.debug?.report?.("advisors: unknown header shape", e.payload?.raw);
      });
      ctx.bus.on("ikariam:advisors.seen", (e) => {
        tnt.debug?.report?.("advisors.seen", JSON.stringify(Object.fromEntries(Object.entries(e.payload || {}).map(([k, v]) => [k, v.raw]))));
      });
      ctx.bus.on("ikariam:advisors.seen", (e) => {
        var _a;
        try {
          const next = e.payload;
          const store2 = (_a = tnt.data.storage).advisors || (_a.advisors = {});
          const fresh = newAlerts(store2.state || null, next);
          store2.state = Object.fromEntries(Object.keys(next).map((k) => [k, next[k].state]));
          store2.seenAt = Date.now();
          tnt.core.storage.save();
          if (!fresh.length || !tnt.settings.get("notificationAdvisors", true)) return;
          fresh.forEach((k) => {
            const text2 = MESSAGES[k] || `${ADVISOR_NAMES[k]} alert`;
            toast(text2);
            if (typeof Notification !== "undefined" && Notification.permission === "granted") {
              try {
                new Notification("Ikariam", { body: text2, icon: advisorPicture(k) });
              } catch (err) {
              }
            }
          });
          if (tnt.settings.get("notificationSound", true)) beep();
        } catch (err) {
          tnt.core.debug.warn(`[TNT] advisorAlerts failed: ${err && err.message}`, 1);
        }
      });
    }
  };
  tnt.core.modules.register(advisorAlertsModule);

  // src/shared/savedMessages.js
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
  var removeSaved = (list, key2) => (Array.isArray(list) ? list : []).filter((x) => x.key !== key2);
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

  // src/modules/diplomacyInbox/diplomacyInbox.js
  var ROOT = "#tab_diplomacyAdvisor, #diplomacyAdvisor, #mainview";
  var COLS = { sender: /^sender$/i, subject: /^subject$/i, town: /^town$/i, date: /^date$/i };
  var txt2 = (el) => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  var saved = () => tnt.data.storage.savedMessages || [];
  var store = (list) => {
    tnt.data.storage.savedMessages = list;
    tnt.core.storage.save();
  };
  function inbox() {
    const root = document.querySelector(ROOT);
    if (!root) return null;
    const rows2 = [...root.querySelectorAll("tr")];
    const entries = rows2.filter((r) => r.querySelector('input[type="checkbox"]') && r.children.length >= 4 && !r.closest("#tntSavedMessages"));
    if (!entries.length) return null;
    const table = entries[0].closest("table");
    const header = [...table.querySelectorAll("tr")].find((r) => r !== entries[0] && /sender/i.test(txt2(r)) && /subject/i.test(txt2(r)));
    const idx = { sender: 2, subject: 3, town: 4, date: 5 };
    if (header) {
      let at = 0;
      [...header.children].forEach((c) => {
        for (const k in COLS) if (COLS[k].test(txt2(c))) idx[k] = at;
        at += parseInt(c.getAttribute("colspan"), 10) || 1;
      });
    }
    return { root, table, header, entries, idx };
  }
  var bodyRowOf = (row) => {
    const n2 = row.nextElementSibling;
    return n2 && n2.classList.contains("text") && n2.querySelector(".msgText") ? n2 : null;
  };
  function bodyText(row) {
    const td = row && row.querySelector(".msgText");
    if (!td) return "";
    const c = td.cloneNode(true);
    c.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    return c.textContent;
  }
  function cellAt(row, col) {
    let at = 0;
    for (const c of row.children) {
      if (at === col) return c;
      at += parseInt(c.getAttribute("colspan"), 10) || 1;
    }
    return null;
  }
  function readRow(ib, row) {
    const cell = (k) => txt2(cellAt(row, ib.idx[k]));
    return { sender: cell("sender"), subject: cell("subject"), town: cell("town"), date: cell("date"), body: bodyText(bodyRowOf(row)) };
  }
  function markColumn(ib) {
    const keys = savedKeys(saved());
    ib.entries.forEach((row) => {
      const first = row.children[0];
      if (!first) return;
      let star = first.querySelector(":scope > .tntSavedStar");
      if (!star) {
        star = document.createElement("span");
        star.className = "tntSavedStar";
        star.style.cssText = "display:inline-block;width:12px;margin-right:2px;color:#b8860b;text-align:center;";
        first.insertBefore(star, first.firstChild);
      }
      const on = keys.has(normalizeMessage(readRow(ib, row)).key), want = on ? "\u2605" : "";
      if (star.textContent !== want) {
        star.textContent = want;
        star.title = on ? "Saved to TNT" : "";
      }
    });
  }
  var buttons = (root) => [...root.querySelectorAll('a, button, input[type="button"], input[type="submit"], .button, [role="button"], span, div, td')].filter((e) => !e.closest("#tntSavedMessages, .tntSaveBar") && !e.querySelector("a, button, input, div, td, tr"));
  var labelOf = (e) => (e.tagName === "INPUT" ? e.value : txt2(e)) || "";
  function bulkAnchor(root, table) {
    const all = buttons(root), last = (re) => all.filter((e) => re.test(labelOf(e).trim())).pop() || null;
    const del = last(/^delete$/i);
    if (del) return { el: del, kind: "delete" };
    const read = last(/^marked as read$/i);
    if (read) return { el: read, kind: "read" };
    return table ? { el: table, kind: "table" } : null;
  }
  var setLabel = (el, t) => {
    if (el.tagName === "INPUT") el.value = t;
    else el.textContent = t;
  };
  function makeButton(from, label, onClick3) {
    const b = from.cloneNode(true);
    ["id", "onclick", "href", "name", "target", "title"].forEach((a) => b.removeAttribute(a));
    if (b.tagName === "INPUT") b.type = "button";
    b.classList.add("tntSaveBtn");
    setLabel(b, label);
    b.style.marginLeft = "8px";
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick3(b);
    });
    return b;
  }
  function flash(btn, text2, back) {
    setLabel(btn, text2);
    setTimeout(() => setLabel(btn, back), 2500);
  }
  function saveSelected(ib, btn) {
    const rows2 = ib.entries.filter((r2) => r2.querySelector('input[type="checkbox"]:checked'));
    if (!rows2.length) return flash(btn, "Tick messages first", "Save to TNT");
    const r = addSaved(saved(), rows2.map((row) => readRow(ib, row)));
    store(r.list);
    refresh();
    flash(btn, r.added ? `Saved ${r.added}` : "Already saved", "Save to TNT");
  }
  var VIEW = "tntSavedMessages";
  var hostOf = (ib) => document.getElementById("tab_diplomacyAdvisor") || (ib.table.closest(".contentBox01h") || ib.table).parentElement || ib.root;
  function hideOthers(host) {
    [...host.children].forEach((el) => {
      if (el.id !== VIEW && el.dataset.tntHid == null) {
        el.dataset.tntHid = el.style.display || "";
        el.style.display = "none";
      }
    });
  }
  function closeView() {
    const v = document.getElementById(VIEW);
    if (!v) return;
    const host = v.parentElement;
    v.remove();
    if (host) [...host.children].forEach((el) => {
      if (el.dataset.tntHid != null) {
        el.style.display = el.dataset.tntHid;
        delete el.dataset.tntHid;
      }
    });
  }
  var mk = (tag, css2, text2) => {
    const e = document.createElement(tag);
    if (css2) e.style.cssText = css2;
    if (text2 != null) e.textContent = text2;
    return e;
  };
  function gameButton(label, onClick3) {
    const b = mk("a", "margin-right:6px;cursor:pointer;", label);
    b.className = "button";
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick3(b);
    });
    return b;
  }
  function openView() {
    const ib = inbox();
    if (!ib) return;
    closeView();
    const host = hostOf(ib);
    const v = mk("div", "padding:10px 12px;background:#fdf7dd;border:1px solid #d9c98f;color:#542c0f;font:13px sans-serif;");
    v.id = VIEW;
    const top = mk("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px");
    const title = mk("b", "font-size:15px");
    top.append(title, gameButton("Back to Diplomatic Advisor", closeView));
    const bar3 = mk("div", "margin:6px 0;display:flex;flex-wrap:wrap;gap:4px 0;align-items:center");
    const list = mk("div");
    const out = mk("div", "display:none;margin-top:8px");
    v.append(top, bar3, list, out);
    host.appendChild(v);
    hideOthers(host);
    const picked = /* @__PURE__ */ new Set();
    const items = () => saved().slice().reverse();
    const draw = () => {
      const all = items();
      for (const k of [...picked]) if (!all.some((m) => m.key === k)) picked.delete(k);
      title.textContent = `TNT saved messages (${all.length})`;
      list.textContent = "";
      if (!all.length) {
        list.textContent = "Nothing saved yet. Tick messages in the inbox and press Save to TNT.";
        return;
      }
      const head = mk("div", "display:flex;gap:10px;font-weight:bold;padding:4px 0;border-bottom:1px solid #b8860b");
      head.append(mk("span", "width:18px"), mk("span", "width:110px", "Sender"), mk("span", "flex:1", "Subject"), mk("span", "width:140px", "Town"), mk("span", "width:130px", "Date"));
      list.appendChild(head);
      all.forEach((m) => {
        const box2 = mk("div", "border-bottom:1px solid #d9c98f;padding:4px 0");
        const line = mk("div", "display:flex;gap:10px;align-items:center;cursor:pointer");
        const cb = mk("input");
        cb.type = "checkbox";
        cb.checked = picked.has(m.key);
        cb.style.cssText = "margin:0;width:18px";
        cb.addEventListener("click", (e) => {
          e.stopPropagation();
          if (cb.checked) picked.add(m.key);
          else picked.delete(m.key);
        });
        line.append(cb, mk("span", "width:110px;font-weight:bold", m.sender || "-"), mk("span", "flex:1", m.subject || "-"), mk("span", "width:140px", m.town || "-"), mk("span", "width:130px;opacity:.75", m.date || "-"));
        const body = mk("div", "display:none;white-space:pre-wrap;margin:6px 0 2px 28px;padding:6px 8px;background:#fff9;border-radius:3px", m.body || "(no text saved)");
        line.addEventListener("click", () => {
          body.style.display = body.style.display === "none" ? "" : "none";
        });
        box2.append(line, body);
        list.appendChild(box2);
      });
    };
    const chosen2 = () => items().filter((m) => picked.has(m.key));
    const setAll = (on) => {
      items().forEach((m) => on ? picked.add(m.key) : picked.delete(m.key));
      draw();
    };
    let armed = null;
    bar3.append(
      gameButton("Select all", () => setAll(true)),
      gameButton("Select none", () => setAll(false)),
      gameButton("Generate text", (b) => {
        const sel2 = chosen2();
        if (!sel2.length) return flash(b, "Tick messages first", "Generate text");
        out.textContent = "";
        const ta = mk("textarea", "width:98%;height:240px;font:12px monospace;box-sizing:border-box;");
        ta.readOnly = true;
        ta.value = formatMessages(sel2);
        const row = mk("div", "margin-top:4px");
        row.append(
          gameButton("Copy text", (c) => {
            ta.select();
            try {
              navigator.clipboard.writeText(ta.value);
              flash(c, "Copied", "Copy text");
            } catch (e) {
              flash(c, "Press Ctrl+C", "Copy text");
            }
          }),
          gameButton("Close text", () => {
            out.style.display = "none";
            out.textContent = "";
          })
        );
        out.append(mk("b", "", `Text of ${sel2.length} message${sel2.length > 1 ? "s" : ""}`), mk("br"), ta, row);
        out.style.display = "";
      }),
      gameButton("Delete selected", (b) => {
        const sel2 = chosen2();
        if (!sel2.length) return flash(b, "Tick messages first", "Delete selected");
        if (armed !== b) {
          armed = b;
          setLabel(b, `Click again: delete ${sel2.length}`);
          setTimeout(() => {
            if (armed === b) {
              armed = null;
              setLabel(b, "Delete selected");
            }
          }, 3e3);
          return;
        }
        armed = null;
        setLabel(b, "Delete selected");
        sel2.forEach((m) => store(removeSaved(saved(), m.key)));
        draw();
        refresh();
      })
    );
    draw();
  }
  function refresh() {
    const ib = inbox();
    if (!ib) return;
    const open = document.getElementById(VIEW);
    if (open) hideOthers(open.parentElement);
    if (saved().some((m) => !m.sender)) store(saved().filter((m) => m.sender));
    markColumn(ib);
    const anchor = bulkAnchor(ib.root, ib.table);
    if (!anchor) return;
    const del = anchor.el;
    const n2 = saved().length;
    let save2 = del.nextElementSibling;
    if (!save2 || !save2.classList.contains("tntSaveBtn")) {
      const proto = anchor.kind === "table" ? Object.assign(document.createElement("a"), { className: "button" }) : del;
      save2 = makeButton(proto, "Save to TNT", (b) => saveSelected(inbox() || ib, b));
      const list = makeButton(proto, `TNT saved (${n2})`, openView);
      list.classList.add("tntSavedListBtn");
      del.after(save2);
      save2.after(list);
    }
    const lb = save2.nextElementSibling, want = `TNT saved (${n2})`;
    if (lb && lb.classList.contains("tntSavedListBtn") && labelOf(lb) !== want) setLabel(lb, want);
  }
  var diplomacyInboxModule = {
    id: "diplomacyInbox",
    name: "Diplomacy inbox: Save to TNT",
    init() {
      let timer2 = null;
      const later = () => {
        clearTimeout(timer2);
        timer2 = setTimeout(() => {
          try {
            refresh();
          } catch (e) {
            tnt.core.debug.warn(`[TNT] diplomacyInbox failed: ${e && e.message}`, 1);
          }
        }, 150);
      };
      if (typeof MutationObserver !== "undefined") new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
      tnt.debug?.probe?.("diplomacy inbox markup", () => {
        const ib = inbox();
        return ib ? { rows: ib.entries.length, idx: ib.idx, hasHeader: !!ib.header, anchor: (() => {
          const a = bulkAnchor(ib.root, ib.table);
          return a ? { kind: a.kind, html: a.el.outerHTML.slice(0, 300), parent: a.el.parentElement?.outerHTML?.slice(0, 600) } : null;
        })(), tableHtml: ib.table.outerHTML.slice(0, 4e3) } : "inbox not open";
      });
      later();
    }
  };
  tnt.core.modules.register(diplomacyInboxModule);

  // src/modules/islandInfo/islandInfo.js
  tnt.island = function() {
    tnt.core.debug.log("[TNT] Island view loaded");
    if (tnt.settings.get("islandShowCityLvl", true)) {
      tnt.utils.displayCityLevels();
    }
  };
  tnt.world = function() {
    tnt.core.debug.log("[TNT] World map loaded");
    const dim = tnt.settings.get("worldDimUninhabited", true) !== false;
    $(".cities").each(function() {
      if (dim && this.innerText === "0") {
        $(this).parent().css("opacity", 0.5);
      } else {
        $(this).parent().css("opacity", 1);
      }
    });
    $(".own, .ally").css("filter", "drop-shadow(0px 10px 4px #000)");
    $(".piracyInRange").css("opacity", 0.75);
  };
  tnt.utils.extractLevelFromElement = function($element) {
    const classes = $element.attr("class") || "";
    const levelMatch = classes.match(/level(\d+)/);
    return levelMatch ? levelMatch[1] : "?";
  };
  tnt.utils.createLevelIndicator = function(level) {
    return $('<div class="tntLvl">' + level + "</div>");
  };
  tnt.utils.isIslandView = function() {
    return $("body").attr("id") === "island";
  };
  tnt.utils.validateCityElement = function($element) {
    if ($element.length === 0) return false;
    if ($element.find(".tntLvl").length > 0) return false;
    if (!$element.hasClass("city")) return false;
    return true;
  };
  tnt.utils.iterateCityPositions = function(callback) {
    for (let i = 0; i <= 16; i++) {
      const $cityLocation = $(`#cityLocation${i}`);
      callback($cityLocation, i);
    }
  };
  tnt.utils.displayCityLevels = function() {
    if (!this.isIslandView()) return;
    this.iterateCityPositions(($cityLocation, position) => {
      if (!this.validateCityElement($cityLocation)) return;
      const level = this.extractLevelFromElement($cityLocation);
      const $levelIndicator = this.createLevelIndicator(level);
      $cityLocation.append($levelIndicator);
    });
  };

  // src/shared/tipFormat.js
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
    const val2 = `<b style="color:${KIND_COLOR[kind] || C.ink} !important;font-size:12px;">${value}</b>`;
    const un = unit ? ` <span style="font-size:10px;color:${C.mute};">${unit}</span>` : "";
    return `<span style="${chipStyle(kind)}">${lab}${val2}${un}</span>`;
  }
  function bar({ pct: pct3, label = "", right = "", kind = "ok", thin = false, glow = false }) {
    const fill = { ok: "#7cc47c", warn: "#f2c744", bad: "#ea6b62", info: "#8fb8e0" }[kind] || "#7cc47c";
    const p = Math.max(0, Math.min(100, Number.isFinite(pct3) ? pct3 : 0));
    const text2 = thin ? "" : `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:${thin ? 7 : 14}px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:${thin ? 7 : 15}px;border:1px solid ${glow ? "#2e8b2e" : "rgba(0,0,0,.35)"};border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;${glow ? "box-shadow:0 0 0 1px #2e8b2e,0 0 6px 2px rgba(60,200,60,.75);" : ""}"><span style="position:absolute;left:0;top:0;bottom:0;width:${p}%;background:${fill};"></span>${text2}</div>`;
  }
  function zoneBar({ pct: pct3, zones, label = "", right = "" }) {
    const p = Math.max(0, Math.min(100, Number.isFinite(pct3) ? pct3 : 0));
    let from = 0;
    const parts = zones.map((z) => {
      const w = z.to - from, filled = Math.max(0, Math.min(w, p - from));
      const html = `<span style="position:absolute;left:${from}%;width:${w}%;top:0;bottom:0;background:${z.color};opacity:.28;"></span><span style="position:absolute;left:${from}%;width:${filled}%;top:0;bottom:0;background:${z.color};"></span>`;
      from = z.to;
      return html;
    }).join("");
    const marker = `<span style="position:absolute;left:${p}%;top:0;bottom:0;width:2px;margin-left:-1px;background:#000;opacity:.7;"></span>`;
    const text2 = `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:14px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:15px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;">${parts}${marker}${text2}</div>`;
  }
  function segBar({ segs, label = "", right = "" }) {
    const total = segs.reduce((a, g) => a + (g.n > 0 ? g.n : 0), 0) || 1;
    const parts = segs.filter((g) => g.n > 0).map((g) => `<span title="${String(g.title || "").replace(/"/g, "&quot;")}" style="display:block;float:left;height:100%;width:${(Math.floor(g.n / total * 1e4) / 100).toFixed(2)}%;background:${g.strip ? "rgba(120,120,120,.55)" : g.color};${g.strip ? `box-shadow:inset 0 -4px 0 ${g.color};` : ""}"></span>`).join("");
    const text2 = `<span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 5px;font-size:10.5px;font-weight:bold;line-height:14px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">${label}</span><span style="float:right;">${right}</span></span>`;
    return `<div style="position:relative;height:15px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;">${parts}${text2}</div>`;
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
  var storageKind = (pct3) => pct3 >= 90 ? "bad" : pct3 >= 70 ? "warn" : "ok";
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

  // src/shared/intel.js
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
    for (const [key2, d] of Object.entries(rec.donations || {})) {
      if (islandIds && !islandIds.has(d.islandId)) continue;
      const r = mineRating(d);
      if (r) mines.push({ key: key2, d, ...r });
      else unrated.push({ key: key2, d });
    }
    const expected = mines.reduce((a, m) => a + m.expected, 0), actual = mines.reduce((a, m) => a + m.actual, 0);
    const ratio = expected > 0 ? actual / expected : null;
    return { ratio, expected, actual, mines, unrated, seen: Object.keys(rec.donations || {}).length, ...ratingLabel(ratio, actual) };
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
        donors.push({ name: r.name, amount: d.amount || 0, workers: d.workers ?? null, ratio: rt ? rt.ratio : null, expected: rt ? rt.expected : null });
      }
      donors.sort((a, b) => b.amount - a.amount);
      mines[kind] = meta ? { d: meta, donors } : null;
    }
    const players = recs.filter((r) => Object.values(r.towns || {}).some((t) => t.islandId === islandId));
    return { mines, players };
  }

  // src/shared/ikaMap.js
  var DEFAULT_LISTS = {
    servers: { cz: 11, en: 2, us: 42, pl: 31, gr: 16, fr: 15, hu: 18, ae: 41, tr: 40, es: 37, bg: 8 },
    worlds: { cz: [53, 54, 55, 56, 57, 58], en: [68, 69, 70, 71, 72, 73, 74, 75, 301, 302, 303, 304, 305, 401, 402], us: [62, 63], pl: [], gr: [68, 70], fr: [], hu: [], ae: [68], tr: [73, 74, 75, 76], bg: [31, 32], es: [72] }
  };
  var API = "https://api.ika-map.com/v1";
  var LISTS_URL = "https://www.ika-map.com/globalFunctions.js";
  function parseSiteLists(text2) {
    const grab = (name) => {
      const m = new RegExp("export\\s+const\\s+" + name + "\\s*=\\s*\\{([^}]*)\\}").exec(String(text2 || ""));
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
  var infoUrl = (name, ctx) => `${API}/players/${encodeURIComponent(name)}/info?server=${ctx.server}&world=${ctx.world}`;
  var donateUrl = (name, ctx) => `${API}/players/growth-multiple?server=${ctx.server}&world=${ctx.world}&name=${encodeURIComponent(name)}&scoreType=donations`;
  var MULTI_MAX = 5;
  var names = (list) => list.map((n2) => `&name=${encodeURIComponent(n2)}`).join("");
  var growthMultiUrl = (list, ctx, type = "donations") => `${API}/players/growth-multiple?server=${ctx.server}&world=${ctx.world}${names(list)}&scoreType=${type}`;
  var citiesMultiUrl = (list, ctx) => `${API}/players/cities-multiple?server=${ctx.server}&world=${ctx.world}${names(list)}`;
  var num11 = (v) => Number.isFinite(Number(v)) ? Number(v) : null;
  function parseInfo(json) {
    const d = json && json.ok !== false ? json.data : null;
    if (!d || !Array.isArray(d.cities)) return null;
    return {
      towns: d.cities.map((c) => ({ name: String(c.cityName || ""), coords: String(c.coords || ""), level: num11(c.level), wood: num11(c.resourceLevel), lux: num11(c.tradegoodLevel), good: num11(c.tradegood), islandId: num11(c.islandID) })),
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
    return row.playerScore.map((s) => ({ t: pointTime(s), p: num11(s.p) })).filter((s) => s.p != null && Number.isFinite(s.t)).sort((a, b) => a.t - b.t);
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
      islands[x * 100 + y] = isl.d.map((t) => [String(t.pN || ""), String(t.cN || ""), num11(t.l), String(t.a || ""), String(t.s || "")]);
      const seen = /* @__PURE__ */ new Set();
      for (const t of isl.d) {
        const pn = String(t.pN || "").toLowerCase();
        const id = `${pn}|${t.cN}|${t.l}`;
        if (!names2.has(pn) || seen.has(id)) continue;
        seen.add(id);
        towns.push({ pn, x, y, cn: String(t.cN || ""), l: num11(t.l), a: String(t.a || "") });
      }
    }
    return { occupied, towns, islands };
  }
  function parseGrowthMulti(json) {
    const out = {};
    for (const row of json && json.ok !== false && Array.isArray(json.data) ? json.data : []) {
      if (!row || !Array.isArray(row.playerScore)) continue;
      out[String(row.playerName || "").toLowerCase()] = row.playerScore.map((s) => ({ t: pointTime(s), p: num11(s.p) })).filter((s) => s.p != null && Number.isFinite(s.t)).sort((a, b) => a.t - b.t);
    }
    return out;
  }
  function parseCitiesMulti(json) {
    const out = {};
    for (const row of json && json.ok !== false && Array.isArray(json.data) ? json.data : []) {
      if (!row || !Array.isArray(row.cities)) continue;
      out[String(row.playerName || "").toLowerCase()] = row.cities.map((c) => ({ name: String(c.cityName || ""), coords: String(c.coords || ""), level: num11(c.level), wood: num11(c.resourceLevel), lux: num11(c.tradegoodLevel), good: num11(c.tradegood), islandId: num11(c.islandID) }));
    }
    return out;
  }

  // src/shared/battles.js
  var norm = (s) => String(s ?? "").trim().toLowerCase();
  var battleKey = (b) => `${b.at ?? b.date}|${norm(b.town)}`;
  var findByWhen = (store2, r) => Object.values(store2.battles).find((b) => b.at === r.at && norm(b.town) === norm(r.town));
  function mergeList(store2, rows2, now = Date.now()) {
    let added = 0;
    for (const r of rows2) {
      const k = battleKey(r), old = store2.battles[k] || findByWhen(store2, r);
      const id = r.id || "", k2 = id ? `id${id}` : k, old2 = store2.battles[k2] || old;
      const rec = { ...old2 || { key: k2, firstSeen: now }, key: k2, color: r.color || old2?.color || "", at: r.at, date: r.date, town: r.town || old?.town || "", x: r.x ?? old?.x ?? null, y: r.y ?? old?.y ?? null, rounds: r.rounds ?? old?.rounds ?? 0, owner: r.owner?.name ? r.owner : old?.owner, listType: r.type || old2?.listType || "", kind: old2?.kind || (/sea/i.test(r.type) ? "sea" : /ground|land/i.test(r.type) ? "land" : ""), id: id || old2?.id || "", listSeen: now };
      if (!old2) added++;
      if (old && old.key !== k2) delete store2.battles[old.key];
      store2.battles[k2] = rec;
    }
    return added;
  }
  function mergeReport(store2, rep, now = Date.now()) {
    const old = rep.id && store2.battles[`id${rep.id}`] || findByWhen(store2, rep) || store2.battles[battleKey(rep)], k = old ? old.key : rep.id ? `id${rep.id}` : battleKey(rep);
    store2.battles[k] = { ...old || { key: k, firstSeen: now }, key: k, at: rep.at, date: rep.date, town: rep.town || old?.town || "", id: rep.id || old?.id || "", kind: rep.kind || old?.kind || "", title: rep.title, missing: rep.missing, attacker: rep.attacker || old?.attacker || null, defender: rep.defender || old?.defender || null, winners: rep.winners || old?.winners || "", losers: rep.losers || old?.losers || "", result: rep.result?.length ? rep.result : old?.result || [], rounds: rep.rounds || old?.rounds || 0, outcome: rep.outcome?.length ? rep.outcome : old?.outcome || [], loot: rep.loot?.length ? rep.loot : old?.loot || [], detailSeen: now };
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
  var sorted = (store2) => Object.values(store2.battles).sort((a, b) => (b.at || 0) - (a.at || 0));
  var withPlayer = (store2, name, ownTowns = []) => {
    const names2 = new Set([].concat(name).map(norm).filter(Boolean));
    return sorted(store2).filter((b) => names2.has(norm(opponent(b, ownTowns))) || names2.has(norm(b.attacker?.name)) || names2.has(norm(b.defender?.name)) || names2.has(norm(b.owner?.name)));
  };
  function tally(list, ownTowns = []) {
    const t = { won: 0, lost: 0, draw: 0, missing: 0, "?": 0 };
    for (const b of list) t[outcomeOf(b, ownTowns)]++;
    return t;
  }
  function mergeDetail(store2, d) {
    if (d.grid && d.grid.v === 1) d = { ...d, grid: packGrid(d.grid, store2.layouts || (store2.layouts = {})) };
    const b = store2.battles[`id${d.id}`] || Object.values(store2.battles).find((x) => x.id === d.id);
    if (!b) return false;
    b.detail = { ...b.detail || {}, [d.round]: { at: d.at, units: d.units, lost: d.lost, morale: d.morale, ...d.def ? { def: d.def } : b.detail?.[d.round]?.def ? { def: b.detail[d.round].def } : {}, ...d.grid ? { grid: d.grid } : b.detail?.[d.round]?.grid ? { grid: b.detail[d.round].grid } : {} } };
    b.rounds = Math.max(b.rounds || 0, d.rounds || 0);
    return true;
  }
  function prune(store2, days, now = Date.now()) {
    if (!(days > 0)) return 0;
    let n2 = 0;
    for (const [k, b] of Object.entries(store2.battles)) if (!b.keep && b.at && now - b.at > days * 864e5) {
      delete store2.battles[k];
      n2++;
    }
    if (n2) cleanup(store2);
    return n2;
  }
  function cleanup(store2) {
    let n2 = 0;
    for (const [k, b] of Object.entries(store2.battles)) {
      if (!b.town) {
        delete store2.battles[k];
        n2++;
        continue;
      }
      for (const d of Object.values(b.detail || {})) {
        if (!d.grid || d.grid.v === 4) continue;
        const g = typeof d.grid === "string" ? parseGrid(d.grid) : unpackGrid(d.grid, store2.layouts || {});
        if (g && g.v === 1) d.grid = packGrid(g, store2.layouts || (store2.layouts = {}));
        else delete d.grid;
        n2++;
      }
    }
    if (store2.layouts) {
      const used = new Set(Object.values(store2.battles).flatMap((b) => Object.values(b.detail || {}).map((d) => d.grid && d.grid.t)));
      for (const id of Object.keys(store2.layouts)) if (!used.has(id)) {
        delete store2.layouts[id];
        n2++;
      }
    }
    return n2;
  }
  var lootTotal = (b) => (b.loot || []).reduce((n2, l) => n2 + (l.amount || 0), 0);
  function lootSplit(list, ownTowns = []) {
    const out = { gained: {}, lost: {} };
    for (const b of list) {
      if (!(b.loot || []).length) continue;
      const side3 = mySide(b, ownTowns), to = side3 === "defender" ? out.lost : out.gained;
      for (const l of b.loot) to[l.res || "?"] = (to[l.res || "?"] || 0) + l.amount;
    }
    return out;
  }

  // src/shared/spyTarget.js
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
    const ic2 = island && (island.cities || []).find((k) => k && Number(k.id) === id);
    if (ic2) {
      out.town = out.town || ic2.name || "";
      if (!out.owner && ic2.ownerName) {
        out.owner = ic2.ownerName;
        out.ownerId = ic2.ownerId ?? null;
        out.ally = ic2.ownerAllyTag || out.ally;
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

  // src/shared/icons.js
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
    tavern: { src: `${BASE}buildings/y100/tavern.png`, text: "tavern", h: 16 },
    // building picture, checked 2026-12-23
    happy: { src: `${BASE}smilies/happy.png`, text: "satisfaction", h: 16 }
    // the game's own smiley (same pictures as the Happiness column)
  };
  var attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  function icon(name, title) {
    const d = TNT_ICONS[name];
    if (!d) return "";
    const t = attr(title || d.text);
    if (d.char) return `<span title="${t}" style="font-size:13px;line-height:1;vertical-align:middle;">${d.char}</span>`;
    return `<img src="${d.src}" alt="${attr(d.text)}" title="${t}" style="height:${d.h || 14}px;width:auto;max-width:100%;object-fit:contain;vertical-align:middle;" onerror="this.replaceWith(document.createTextNode(this.alt))">`;
  }
  var GOOD_FILE = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  function cityLabel(city, fallback = "?", plain = false) {
    const name = String(city && city.name || fallback);
    const good = GOOD_FILE[city && (city.producedTradegood ?? city.tradegood)];
    if (!good || plain) return name;
    return `<img src="${BASE}resources/icon_${good}.png" alt="" style="height:14px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">${name}`;
  }

  // src/shared/buildingInfo.js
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

  // src/shared/playerTrack.js
  var LOG_MAX = 300;
  var same2 = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
  function newRecord(name, now = Date.now(), ownerId = null) {
    return { name: String(name), ownerId, since: now, towns: {}, donations: {}, log: [] };
  }
  function push(rec, ev) {
    rec.log.push(ev);
    if (rec.log.length > LOG_MAX) rec.log.splice(0, rec.log.length - LOG_MAX);
  }
  function observeIsland(rec, island, now = Date.now()) {
    if (!rec || !island || !Array.isArray(island.cities)) return 0;
    const mine = island.cities.filter((c) => rec.ownerId != null ? c.ownerId != null && String(c.ownerId) === String(rec.ownerId) : same2(c.ownerName, rec.name));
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
      rec.towns[c.id] = cur;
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
    const isMe = (p) => p.avatarId && ids.length ? ids.includes(String(p.avatarId)) || rec.avatarId == null && same2(p.name, rec.name) : same2(p.name, rec.name);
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
    const key2 = `${island?.id ?? 0}:${mine.kind}`;
    const old = rec.donations[key2];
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
    rec.donations[key2] = cur;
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
  function townList(rec) {
    return Object.entries(rec.towns).map(([id, t]) => ({ id: Number(id), ...t })).sort((a, b) => (b.level || 0) - (a.level || 0));
  }
  function observeCityView(rec, view, now = Date.now()) {
    var _a;
    if (!rec || !view || !view.city || !Array.isArray(view.buildings) || !view.buildings.length || !(view.city.ownerId != null && idOf(rec) ? String(view.city.ownerId) === idOf(rec) : same2(view.city.ownerName, rec.name))) return 0;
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
    const num12 = (v) => v == null ? "?" : Number(v).toLocaleString("en-US");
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
        return e.baseline || e.from == null ? `Donated ${num12(e.to)} to the ${e.kind === "wood" ? "sawmill" : "luxury mine"} (first seen)` : `Donated +${num12(e.to - e.from)} to the ${e.kind === "wood" ? "sawmill" : "luxury mine"} (total ${num12(e.to)})`;
      case "score":
        return e.baseline || e.from == null ? `Points ${num12(e.to)} (first seen)` : `Points ${e.to >= e.from ? "+" : ""}${num12(e.to - e.from)} (now ${num12(e.to)})`;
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
    const row = d.rows.find((r) => same2(r.name, rec.name));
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
    for (const [id, t] of Object.entries(source.towns || {})) if (!target.towns[id] || (t.seen || 0) > (target.towns[id].seen || 0)) target.towns[id] = t;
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

  // src/modules/playerTracker/playerTracker.js
  var esc4 = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  var key = (name) => String(name || "").trim().toLowerCase();
  var HS_VERSION = 2;
  function hsReset() {
    var _a;
    const root = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
    if (root.hsVersion === HS_VERSION) return;
    Object.values(root.players || {}).forEach((r) => {
      delete r.highscore;
      delete r.hsLabels;
    });
    root.hsVersion = HS_VERSION;
    save();
  }
  var opt = (k, d) => {
    const v = tnt.settings.get(k, d);
    return v == null ? d : v;
  };
  var db = () => {
    var _a, _b;
    return (_b = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} })).players || (_b.players = {});
  };
  var save = () => tnt.core.storage.save();
  var rk = (rec) => recKey(rec);
  var find = (name) => findRecord(db(), { name });
  var recOf = (token) => token != null && db()[token] || find(token);
  var numId = (id) => id != null && /^\d+$/.test(String(id)) ? Number(id) : id;
  var refKey = (ref) => ref.id ? "id:" + ref.id : "name:" + key(ref.name);
  function fixKeys() {
    const d = db();
    if (!Object.entries(d).some(([k, r]) => k !== rk(r))) return [];
    const done = rekey(d);
    done.forEach((x) => {
      if (nav.v === "player" && !db()[nav.pk]) {
        const r = find(nav.name || x.to);
        if (r) nav.pk = rk(r);
      }
    });
    return done;
  }
  var navRec = () => {
    let r = db()[nav.pk];
    if (!r && nav.name) {
      r = find(nav.name);
      if (r) nav.pk = rk(r);
    }
    return r;
  };
  var fmt2 = (n2) => n2 == null ? "?" : Number(n2).toLocaleString("en-US");
  var when = (t) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
  function isTracked(name) {
    return !!find(name);
  }
  function mergeSameIds() {
    try {
      const moved = Object.entries(db()).filter(([k, r]) => k !== rk(r)).length;
      if (!moved) return;
      fixKeys();
      save();
      tnt.core.bus.emit("playerTracker:changed", { events: moved }, "playerTracker");
    } catch (e) {
    }
  }
  function observeNow() {
    var _a;
    ensureIkaLists();
    setTimeout(() => {
      hsAuto().catch(() => {
      });
    }, 2e4);
    mergeSameIds();
    const island = tnt.ikariam.get.island.current();
    if (!island) return;
    try {
      const pairs = [
        ...(island.cities || []).filter((c) => c && c.ownerId != null && c.ownerName).map((c) => [c.ownerId, c.ownerName, "owner"]),
        ...(island.mine && island.mine.players || []).filter((q) => q && q.avatarId && q.name).map((q) => [q.avatarId, q.name, "avatar"])
      ];
      const done = reconcileRenames(db(), pairs);
      if (done.length) {
        fixKeys();
        save();
        tnt.core.bus.emit("playerTracker:changed", { events: done.length }, "playerTracker");
      }
    } catch (e) {
    }
    try {
      const ownIds = Object.keys(tnt.data.storage.city || {});
      const mine = (island.cities || []).find((c) => c && c.ownerName && ownIds.includes(String(c.id)));
      const ownRow = island.mine && (island.mine.players || []).find((p) => p && p.own && p.name);
      const myName = mine ? mine.ownerName : ownRow ? ownRow.name : null;
      if (myName) {
        const pt = tnt.data.storage.playerTracker, myId = mine ? mine.ownerId : ownRow ? ownRow.avatarId : null;
        let me = findRecord(db(), { id: myId, name: myName });
        Object.values(db()).forEach((r) => {
          if (r.self && r !== me) delete r.self;
        });
        if (!me) {
          me = Object.assign(newRecord(myName, Date.now(), numId(myId)), { auto: true, self: true, state: "friend" });
          db()[rk(me)] = me;
          pt.ikaAutoTry = 0;
          save();
          setTimeout(() => {
            ikaAuto().catch(() => {
            });
          }, 3e3);
        } else if (!me.self) {
          me.self = true;
          save();
        }
        if (pt.me) {
          if (pt.me.ikaMap && !me.ikaMap) me.ikaMap = pt.me.ikaMap;
          delete pt.me;
          save();
        }
      }
    } catch (e) {
    }
    if (opt("icAutoFollow", true) !== false && ownIslandIds().has(island.id)) {
      const ignored = (_a = tnt.data.storage.playerTracker).ignored || (_a.ignored = {});
      for (const ref of islandPlayerRefs(island, Object.keys(tnt.data.storage.city || {}))) {
        if (findRecord(db(), ref) || ignored[refKey(ref)] || ignored[key(ref.name)]) continue;
        const rec = Object.assign(newRecord(ref.name, Date.now(), ref.kind === "avatar" ? null : numId(ref.id)), { auto: true });
        if (ref.kind === "avatar") rec.avatarId = ref.id;
        db()[rk(rec)] = rec;
      }
    }
    const recs = Object.values(db());
    if (!recs.length) return;
    let changed = 0;
    for (const rec of recs) {
      changed += observeIsland(rec, island);
      if (island.mine) changed += observeMine(rec, island.mine, island);
    }
    if (fixKeys().length || Object.entries(db()).some(([k, r]) => k !== rk(r))) changed++;
    if (changed) {
      save();
      tnt.core.bus.emit("playerTracker:changed", { events: changed }, "playerTracker");
    }
  }
  function track(name) {
    const k = key(name);
    if (!k || find(name)) return false;
    const rec = newRecord(String(name).trim());
    db()[rk(rec)] = rec;
    const ig = tnt.data.storage.playerTracker.ignored || {};
    delete ig[k];
    delete ig["name:" + k];
    save();
    observeNow();
    return true;
  }
  function untrack(name) {
    var _a;
    const rec = recOf(name);
    if (!rec) return false;
    delete db()[rk(rec)];
    const ig = (_a = tnt.data.storage.playerTracker).ignored || (_a.ignored = {});
    ig[rk(rec)] = true;
    ig[key(rec.name)] = true;
    save();
    return true;
  }
  function decorateStars(root = document) {
    root.querySelectorAll(".tntTrackStar").forEach((x) => x.remove());
  }
  var GOODS2 = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  var goodIcon = (d) => {
    const f = d.kind === "wood" ? "wood" : GOODS2[d.good];
    return f ? `<img src="/cdn/all/both/resources/icon_${f}.png" alt="" style="height:16px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">` : "";
  };
  var ago = (t, now = Date.now()) => {
    const m = Math.max(0, Math.round((now - t) / 6e4));
    if (m < 60) return `${m}m`;
    const h = Math.round(m / 60);
    if (h < 48) return `${h}h`;
    const d = Math.round(h / 24);
    if (d < 14) return `${d}d`;
    return `${Math.round(d / 7)}w`;
  };
  var ownCityOn = (islandId) => {
    const c = tnt.data.storage.city || {};
    const id = Object.keys(c).find((k) => c[k] && c[k].islandId === islandId);
    return id ? Number(id) : null;
  };
  var allyLink = (rec) => rec.allyTag ? rec.allyId ? `<a class="tntPtGo" data-go-ally="${rec.allyId}" title="Open the alliance page">${esc4(rec.allyTag)}</a>` : esc4(rec.allyTag) : `<span style="color:${COLOR.dim}">-</span>`;
  var nameLink = (name) => `<a class="tntPtGo" data-go-highscore="${esc4(name)}" title="Find ${esc4(name)} in the highscore">${esc4(name)}</a>`;
  var islandLink = (name, d) => d.islandId ? `<a class="tntPtGo" data-go-island="${d.islandId}" title="Open this island">${esc4(name)}</a>` : esc4(name);
  var mineLink = (d) => {
    const own = d.islandId ? ownCityOn(d.islandId) : null;
    const label = goodIcon(d) || esc4(mineName(d));
    return own ? `<a class="tntPtGo" data-go-mine="${own}:${d.kind === "wood" ? "wood" : "luxury"}" title="${esc4(mineName(d))}: open this mine (from your town on the island)">${label}</a>` : `<span title="${esc4(mineName(d))} (needs one of your own towns on this island to open)">${label}</span>`;
  };
  var COLOR = { up: "#1d7a1d", down: "#b52a2a", info: "#1f5f99", warn: "#b8650b", dim: "#8a7a5a" };
  var hi = (t, c) => `<b style="color:${COLOR[c]}">${t}</b>`;
  function logLine(e, rec) {
    const age = `<span style="display:inline-block;width:34px;color:${COLOR.dim}" title="${when(e.t)}">${ago(e.t)}</span>`;
    const tw = rec && rec.towns ? rec.towns[e.cityId ?? e.city] : null;
    const where = e.islandId ? { id: e.islandId, name: e.islandName } : tw && tw.islandId ? { id: tw.islandId, name: tw.islandName } : null;
    const isl = where ? ` <span style="color:${COLOR.dim}">on ${esc4(where.name || "island " + where.id)}</span>` : "";
    const kind = e.kind === "wood" ? "sawmill" : "luxury mine";
    let body;
    switch (e.type) {
      case "donation":
        body = e.baseline || e.from == null ? `${hi(fmt2(e.to), "info")} donated to the ${kind}, first seen${isl}` : `${hi("+" + fmt2(e.to - e.from), "up")} donated to the ${kind} (total ${fmt2(e.to)})${isl}`;
        break;
      case "town-new":
        body = `${e.baseline ? "Known town" : hi("New town", "info")} ${hi(esc4(e.town), "info")} level ${hi(fmt2(e.level), "info")}${isl}`;
        break;
      case "town-lost":
        body = `${hi("Town gone", "down")} ${hi(esc4(e.town), "down")} (level ${fmt2(e.level)})${isl}`;
        break;
      case "town-level":
        body = `Town ${esc4(e.town)} level ${fmt2(e.from)} ${hi("\u2192 " + fmt2(e.to), (e.to || 0) >= (e.from || 0) ? "up" : "down")}${isl}`;
        break;
      case "town-state":
        body = `Town ${esc4(e.town)} status ${esc4(e.from || "normal")} ${hi("\u2192 " + esc4(e.to || "normal"), "warn")}${isl}`;
        break;
      case "score":
        body = e.baseline || e.from == null ? `Total score ${hi(fmt2(e.to), "info")}, first seen` : `Total score ${hi((e.to >= e.from ? "+" : "") + fmt2(e.to - e.from), e.to >= e.from ? "up" : "down")} (now ${fmt2(e.to)})`;
        break;
      case "ally":
        body = e.from == null ? `Alliance ${hi(esc4(e.to || "none"), "warn")}, first seen` : `Alliance changed ${hi(esc4(e.from || "none"), "dim")} \u2192 ${hi(esc4(e.to || "none"), "warn")}`;
        break;
      case "town-plague":
        body = `Town ${esc4(e.town)}: ${hi(e.to ? "plague" : "plague over", e.to ? "down" : "up")}${isl}`;
        break;
      case "building":
        body = e.from == null ? `Town ${esc4(e.town)}: ${hi(esc4(e.name), "info")} built, level ${hi(fmt2(e.to), "up")}${isl}` : `Town ${esc4(e.town)}: ${esc4(e.name)} level ${fmt2(e.from)} ${hi("\u2192 " + fmt2(e.to), (e.to || 0) >= (e.from || 0) ? "up" : "down")}${isl}`;
        break;
      case "rename":
        body = `Changed name from ${hi(esc4(e.from), "dim")} \u2192 ${hi(esc4(e.to), "info")}`;
        break;
      default:
        body = esc4(describe(e));
    }
    return `<div style="${e.baseline ? "opacity:.7;" : ""}">${age}${body}</div>`;
  }
  var pct2 = (n2, t) => t > 0 ? Math.min(100, n2 / t * 100) : 0;
  var pctText = (v) => v > 0 ? (v < 10 ? v.toFixed(1) : String(Math.round(v))) + "%" : "0%";
  var STYLE = `<style>
  .tntPage { display: inline-block; height: 24px; width: 24px; vertical-align: middle; }   /* the game's own page_prev / page_next buttons */
  .tntPagePrev { background-image: url(/cdn/all/both/interface/btn_min.png); }
  .tntPageNext { background-image: url(/cdn/all/both/interface/btn_max.png); }
  .tntGameGrid .nav a { visibility: hidden; }   /* the game pages its reserve with its own script: not available here */
.tntPt table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:6px}
.tntPt table.tntFlex{table-layout:auto}
.tntPt table.tntFlex td,.tntPt table.tntFlex th{overflow:visible;text-overflow:clip}
.tntPt th{background:#E7BF7B;color:#542C0F;font-weight:bold;padding:3px 4px;border:1px solid #D9A55B;text-align:left;white-space:normal;font-size:11px;vertical-align:bottom}
.tntPt td{padding:3px 6px;border:1px solid #E8CF9C;vertical-align:middle;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tntPt .r{text-align:right}
.tntPt tr.tot td{background:#F5E6B8;font-weight:bold}
.tntPt h4{margin:8px 0 2px;font-size:12px;color:#542C0F}
.tntPt a.tntPtGo{cursor:pointer;color:#1f5f99;text-decoration:underline}.tntPt a.tntPtGo:hover{color:#b52a2a}
.tntStats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:2px 0 4px}
.tntStat{display:flex;gap:8px;align-items:center;padding:5px 8px;border:1px solid #D9C98F;border-radius:4px;background:linear-gradient(#FFF9E0,#F4E7B8)}
.tntStatIcon{flex:none;min-width:30px;text-align:center}
.tntStatBig{font-size:19px;font-weight:bold;color:#542C0F;line-height:1.1}
.tntStatLabel{font-size:11px;color:#542C0F}
.tntStatSub{font-size:10px;color:#8a7a5a}
.tntIcGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px;margin-top:4px}
.tntIcWide{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.tntIcIsl{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.tntIcFrame{border:1px solid #D9A55B;border-radius:4px;background:#FBF3D5;padding:5px 7px;cursor:pointer;box-shadow:0 1px 2px #0003;min-width:0}
.tntIcFrame:hover{background:#FFF8DC;border-color:#B8860B}
.tntToggle{display:inline-block;font-size:10.5px;line-height:15px;padding:0 7px;margin:0 2px 2px 0;border:1px solid #b8860b;border-radius:9px;background:#F5EBC8;color:#542C0F;cursor:pointer;user-select:none}.tntToggle:hover{background:#EBD99A}.tntToggle.on{background:#b8860b;color:#fff;font-weight:bold}
.tntIcFrame.tntDragOver,.tntFold.tntDragOver{outline:2px dashed #b8860b}
.tntIcMine{font-size:11px;white-space:nowrap}
.tntIcState{display:inline-block;padding:0 5px;border:1px solid;border-radius:8px;font-size:10px;line-height:14px;cursor:pointer;white-space:nowrap}
.tntPt .legend span{display:inline-block;width:10px;height:10px;border:1px solid #0005;margin:0 3px 0 10px;vertical-align:middle}
</style>`;
  var shareBars = (d) => d.total == null ? '<span title="Open this mine again to compare">open the mine again</span>' : bar({ pct: pct2(d.amount, d.total), label: `him ${pctText(pct2(d.amount, d.total))}`, right: fmt2(d.amount), kind: "info" }) + bar({ pct: pct2(d.own, d.total), label: `me ${pctText(pct2(d.own, d.total))}`, right: fmt2(d.own), kind: "ok" });
  function highscoreTable(rec) {
    const cats = Object.entries(rec.highscore || {}).filter(([, l]) => l.length);
    if (!cats.length) return '<h4>Highscore positions</h4><div style="color:' + COLOR.dim + '">Not read yet: search for him in the highscore (click his name above) in the categories you want.</div>';
    const chg = (v, plain) => `<span style="color:${v > 0 ? COLOR.up : v < 0 ? COLOR.down : COLOR.dim}">${v > 0 ? "+" : ""}${plain ? v : fmt2(v)}</span>`;
    return `<h4>Highscore positions <span style="font-weight:normal;color:${COLOR.dim}">(changes count from the first read of each category)</span></h4><table><colgroup><col style="width:26%"><col style="width:12%"><col style="width:17%"><col style="width:17%"><col style="width:12%"><col style="width:16%"></colgroup>
      <tr><th>Category</th><th class="r">Position</th><th class="r">Points</th><th class="r">Points change</th><th class="r">Places</th><th>Read</th></tr>
      ${cats.map(([k, l]) => {
      const last = l[l.length - 1], first = l[0];
      return `<tr><td>${esc4((rec.hsLabels || {})[k] || k)}</td><td class="r">${fmt2(last.pos)}</td><td class="r">${fmt2(last.points)}</td><td class="r">${chg(last.points - first.points)}</td><td class="r">${chg(first.pos - last.pos, true)}</td><td title="${when(last.t)}">${ago(last.t)} ago</td></tr>`;
    }).join("")}</table>`;
  }
  function scoreTable(rec) {
    const list = rec.scores || [];
    if (!list.length) return '<h4>Points and scores</h4><div style="color:' + COLOR.dim + '">Not read yet: click one of his towns on the island view and the figures are stored.</div>';
    const first = list[0], last = list[list.length - 1], prev = list[list.length - 2] || null;
    const delta = (a, b) => a == null || b == null || a === b ? `<span style="color:${COLOR.dim}">0</span>` : `<span style="color:${b > a ? COLOR.up : COLOR.down}">${b > a ? "+" : ""}${fmt2(b - a)}</span>`;
    return `<h4>Points and scores <span style="font-weight:normal;color:${COLOR.dim}">(read ${ago(last.t)} ago, ${list.length} snapshot${list.length === 1 ? "" : "s"})</span></h4>
      <table><colgroup><col style="width:28%"><col style="width:18%"><col style="width:27%"><col style="width:27%"></colgroup>
      <tr><th>Figure</th><th class="r">Now</th><th class="r">Since previous read</th><th class="r">Since first read (${ago(first.t)} ago)</th></tr>
      ${SCORE_FIELDS.map(([k, label]) => `<tr><td>${label}</td><td class="r">${fmt2(last[k])}</td><td class="r">${delta((prev || last)[k], last[k])}</td><td class="r">${delta(first[k], last[k])}</td></tr>`).join("")}</table>`;
  }
  function box(rec) {
    const towns = townList(rec);
    const days = donationPerDay(rec).slice(-7).reverse();
    const log = rec.log.slice(-40).reverse();
    const dons = donationList(rec);
    const mineTotal = dons.reduce((a, d) => a + (d.amount || 0), 0), ownTotal = dons.reduce((a, d) => a + (d.own || 0), 0), top = Math.max(mineTotal, ownTotal, 1);
    const rel = ownTotal > 0 ? ` (${mineTotal >= ownTotal ? (mineTotal / ownTotal).toFixed(1) + " times mine" : Math.round(mineTotal / ownTotal * 100) + "% of mine"})` : "";
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box" data-tnt-player="${esc4(rk(rec))}">
      <h3 data-tnt-fold="player-${esc4(rk(rec))}" style="color:${nameColor(rec)}">${esc4(rec.name)}</h3>
      <div class="content" style="padding:4px 8px;">
        <div>Tracked since ${when(rec.since)}. Towns known: ${towns.length}.${rec.allyTag ? ` Alliance: ${allyLink(rec)}.` : ""} ${nameLink(rec.name)} in the highscore.
          </div>
        ${dons.length && frameOn("icPl_donations") ? `<h4>Donations in the ${dons.length} mine${dons.length === 1 ? "" : "s"} seen <span class="legend"><span style="background:#8fb8e0"></span>${esc4(rec.name)}<span style="background:#7cc47c"></span>me</span></h4>
          ${bar({ pct: pct2(mineTotal, top), label: `${esc4(rec.name)}: ${fmt2(mineTotal)}${rel}`, kind: "info" })}${bar({ pct: pct2(ownTotal, top), label: `Me (same mines): ${fmt2(ownTotal)}`, kind: "ok" })}
          <table><colgroup><col style="width:15%"><col style="width:16%"><col style="width:6%"><col style="width:8%"><col style="width:11%"><col style="width:11%"><col style="width:11%"><col style="width:12%"><col style="width:10%"></colgroup>
          <tr><th>Mine</th><th>Island</th><th class="r">Level</th><th class="r">Workers</th><th class="r">Him</th><th class="r">Me</th><th class="r">Island total</th><th>Share (him / me)</th><th>Seen</th></tr>
          ${dons.map((d) => `<tr><td>${mineLink(d)}</td><td>${luxOfIsl(d)}${islandLink(d.islandName || "island " + d.islandId, d)}${d.x != null ? ` [${d.x}:${d.y}]` : ""}</td><td class="r">${fmt2(d.level)}</td><td class="r">${fmt2(d.workers)}</td><td class="r">${fmt2(d.amount)}</td><td class="r">${d.total == null ? "?" : fmt2(d.own)}</td><td class="r">${d.total == null ? "?" : fmt2(d.total)}</td><td>${shareBars(d)}</td><td title="${when(d.seen)}">${ago(d.seen)} ago</td></tr>`).join("")}
          <tr class="tot"><td colspan="4">Total</td><td class="r">${fmt2(mineTotal)}</td><td class="r">${fmt2(ownTotal)}</td><td class="r">${fmt2(dons.reduce((a, d) => a + (d.total || 0), 0))}</td><td colspan="2"></td></tr></table>` : ""}
        ${frameOn("icPl_scores") ? scoreTable(rec) : ""}
        ${frameOn("icPl_highscore") ? highscoreTable(rec) : ""}
        ${frameOn("icPl_towns") ? `<h4>Towns</h4>
        ${towns.length ? `<table><colgroup><col style="width:25%"><col style="width:10%"><col style="width:30%"><col style="width:15%"><col style="width:20%"></colgroup><tr><th>Town</th><th class="r">Level</th><th>Island</th><th>Status</th><th>Seen</th></tr>${towns.map((t) => `<tr><td>${luxOfIsl(t)}${esc4(t.name)}${spyTag(t.id)}</td><td class="r">${fmt2(t.level)}</td><td>${luxOfIsl(t)}${islandLink(t.islandName || "island " + t.islandId, t)}${t.x != null ? ` [${t.x}:${t.y}]` : ""}</td><td>${esc4(t.state || "normal")}</td><td title="${when(t.seen)}">${ago(t.seen)} ago</td></tr>`).join("")}</table>` : "<div>No town seen yet. Visit the island the player lives on.</div>"}` : ""}
        ${frameOn("icPl_buildings") ? buildingsBlock(towns) : ""}
        ${days.length && frameOn("icPl_log") ? `<h4>Donated per day</h4><div>${days.map((d) => `${d.day} +${fmt2(d.delta)}`).join(", ")}</div>` : ""}
        ${frameOn("icPl_log") ? `<h4>Changes (newest first, age: m minutes, h hours, d days, w weeks)</h4>
        <div style="max-height:260px;overflow:auto;">${log.length ? log.map((e) => logLine(e, rec)).join("") : "Nothing yet."}</div>` : ""}
      </div></div>`;
  }
  var nav = { v: "dash" };
  var ownIslandIds = () => new Set(Object.values(tnt.data.storage.city || {}).map((c) => c && c.islandId).filter(Boolean));
  var PALETTE = ["#8fb8e0", "#f2c744", "#c79ee0", "#ea9b6b", "#7fd0cf", "#e0a0b8", "#b5c97a", "#a5a5d8"];
  var STATE_STYLE = { "?": { c: "#8a7a5a", bg: "#EFE6CC", t: "?" }, friend: { c: "#1d7a1d", bg: "#DDF0D0", t: "friend" }, neutral: { c: "#5d6670", bg: "#E4E7EA", t: "neutral" }, enemy: { c: "#b52a2a", bg: "#F6D6D2", t: "enemy" } };
  var stateOf = (rec) => STATE_STYLE[rec.state] ? rec.state : "?";
  var stateChip = (rec) => {
    if (rec.self) return `<span class="tntIcState" title="This is you" style="color:#1d7a1d;background:#DDF0D0;border-color:#1d7a1d">me</span>`;
    const st = STATE_STYLE[stateOf(rec)];
    return `<span class="tntIcState" data-state-name="${esc4(rk(rec))}" title="Click to change: ? / friend / neutral / enemy" style="color:${st.c};background:${st.bg};border-color:${st.c}">${st.t}</span>`;
  };
  var nameColor = (rec) => rec.self ? "#1d7a1d" : stateOf(rec) === "?" ? "#542C0F" : STATE_STYLE[stateOf(rec)].c;
  var frameBg = (rec) => rec.self ? STATE_STYLE.friend.bg : stateOf(rec) === "?" ? "" : STATE_STYLE[stateOf(rec)].bg;
  var KIND_COLOR2 = { bad: "#ea6b62", warn: "#f2c744", ok: "#7cc47c", great: "#4aa3df", none: "#c8c0a8" };
  var gauge = (rt, compact) => {
    if (rt.ratio == null && rt.seen) return zoneBar({ pct: 0, zones: [{ to: 100, color: KIND_COLOR2.none }], label: "No workers 0.00x", right: compact ? "" : "0 of 0" });
    if (rt.ratio == null) return `<div style="color:${COLOR.dim};font-size:10.5px">donor rating: not enough data (open his mines)</div>`;
    return zoneBar({ pct: Math.min(100, rt.ratio / 2 * 100), zones: [{ to: 17.5, color: KIND_COLOR2.bad }, { to: 40, color: KIND_COLOR2.warn }, { to: 60, color: KIND_COLOR2.ok }, { to: 100, color: KIND_COLOR2.great }], label: `${rt.label} ${rt.ratio.toFixed(rt.ratio < 1 ? 2 : 1)}x`, right: compact ? "" : `${fmt2(Math.round(rt.actual))} of ${fmt2(Math.round(rt.expected))}` });
  };
  function myBuildingAverages() {
    const out = {};
    const add = (type, lv) => {
      if (lv > 0) {
        const o = out[type] || (out[type] = { sum: 0, n: 0, best: 0 });
        o.sum += lv;
        o.n++;
        o.best = Math.max(o.best, lv);
      }
    };
    try {
      const g = tnt.ikariam.get.city, ids = (g.list() || []).filter((c) => c.own).map((c) => c.id);
      for (const id of ids) {
        const bs = (g.buildings(id) || {}).byType || {};
        const lvl = (arr) => Math.max(0, ...(arr || []).map((x) => x.level || 0));
        for (const [type, arr] of Object.entries(bs)) add(type, lvl(arr));
        add("palaceOrColony", Math.max(lvl(bs.palace), lvl(bs.palaceColony)));
      }
    } catch (e) {
    }
    return out;
  }
  function buildingColumnOrder() {
    let html = "";
    try {
      html = tnt.tableBuilder.buildTable("buildings") || "";
    } catch (e) {
    }
    const seen = [...new Set([...html.matchAll(/data-building-type="([^"]+)"/g)].map((m) => m[1]))];
    return seen.length ? seen : TNT_BUILDING_DEFINITIONS.map((d) => d.key);
  }
  function buildingsBlock(towns) {
    const seen = towns.filter((t) => t.buildings && Object.keys(t.buildings).length);
    if (!seen.length) return "";
    const mine = myBuildingAverages();
    const cell = "padding:0 5px;line-height:1.4;white-space:nowrap;text-align:center";
    const defOf = (type) => TNT_BUILDING_DEFINITIONS.find((d) => d.key === (type === "palaceOrColony" ? "palace" : type)) || {};
    const lvOf = (t, type) => type === "palaceOrColony" ? Math.max(0, ...["palace", "palaceColony"].map((k) => (t.buildings[k] || {}).level || 0)) || null : (t.buildings[type] || {}).level ?? null;
    const nameOf2 = (t, type) => type === "palaceOrColony" ? "Palace / Governor's Residence" : (t.buildings[type] || {}).name || defOf(type).name || type;
    const order = buildingColumnOrder();
    const have = new Set(seen.flatMap((t) => order.filter((k) => lvOf(t, k) != null)));
    const cols = order.filter((k) => have.has(k));
    const myAvg = (k) => mine[k] ? mine[k].sum / mine[k].n : null;
    const tipData = (k, lv) => {
      let max = 0;
      try {
        max = tnt.settings.getMaxedLvl(k) || 0;
      } catch (e) {
      }
      const m = mine[k];
      return encodeURIComponent(JSON.stringify({ type: k === "palaceOrColony" ? "palace" : k, name: nameOf2(seen[0], k), lv, max, myN: m ? m.n : 0, myAvg: m ? m.sum / m.n : 0, myBest: m ? m.best : 0 }));
    };
    const hd = (k) => {
      const top = Math.max(...seen.map((t) => lvOf(t, k) || 0));
      const d = defOf(k);
      return `<th style="${cell}" data-btip="${tipData(k, top)}">${d.icon ? `<img src="${d.icon}" alt="${esc4(nameOf2(seen[0], k))}" style="width:26px;height:22px;object-fit:contain;vertical-align:middle" onerror="this.replaceWith(document.createTextNode('${esc4(nameOf2(seen[0], k)).replace(/'/g, "")}'))">` : esc4(nameOf2(seen[0], k))}</th>`;
    };
    const col = (lv, my) => lv == null ? "" : my == null ? "" : lv - my > 0.05 ? "color:#b52a2a" : lv - my < -0.05 ? `color:${COLOR.up}` : "";
    const rowOf = (t) => {
      const shared = cols.filter((k) => lvOf(t, k) != null && myAvg(k) != null);
      const his = shared.reduce((a, k) => a + lvOf(t, k), 0) / (shared.length || 1);
      return `<tr><td style="${cell};text-align:left"><b>${esc4(t.name)}</b> <span style="color:${COLOR.dim};font-size:10px" title="Last seen in the city view">${ago(t.bseen)}</span></td>${cols.map((k) => {
        const lv = lvOf(t, k);
        return `<td style="${cell};${col(lv, myAvg(k))}" ${lv == null ? "" : `data-btip="${tipData(k, lv)}"`}>${lv == null ? '<span style="color:' + COLOR.dim + '">-</span>' : `<b>${lv}</b>`}</td>`;
      }).join("")}<td style="${cell};border-left:1px solid #c8a96a"><b>${shared.length ? his.toFixed(1) : "-"}</b></td></tr>`;
    };
    const sharedAll = cols.filter((k) => myAvg(k) != null);
    const meAvg = sharedAll.length ? sharedAll.reduce((a, k) => a + myAvg(k), 0) / sharedAll.length : null;
    const mineRow = `<tr style="border-top:3px solid #8b6b3a"><td style="${cell};text-align:left;color:#542C0F"><b>My avg</b> <span style="color:${COLOR.dim};font-size:10px">my empire</span></td>${cols.map((k) => `<td style="${cell};color:${COLOR.dim}">${myAvg(k) == null ? "-" : myAvg(k).toFixed(1)}</td>`).join("")}<td style="${cell};border-left:1px solid #c8a96a;color:${COLOR.dim}">${meAvg == null ? "-" : meAvg.toFixed(1)}</td></tr>`;
    return `<h4>Inside the towns <span style="font-weight:normal;color:${COLOR.dim}">(hover a building; my avg = my towns that have it, in the order of my building table; red = he is ahead of my average, green = behind)</span></h4><div style="overflow-x:auto"><table class="tntFlex" style="font-size:10.5px;border-collapse:collapse;width:auto"><tr><th style="${cell}"></th>${cols.map(hd).join("")}<th style="${cell};border-left:1px solid #c8a96a;color:${COLOR.dim}" title="Average level over the buildings that I have too">Avg</th></tr>${seen.map(rowOf).join("")}${mineRow}</table></div>`;
  }
  var sparkMetric = () => sortKey();
  function spark(rec) {
    const mk2 = sparkMetric(), mDef = METRICS.find((m) => m[0] === mk2) || METRICS[0];
    const from = Date.now() - 30 * 864e5, hist = seriesOf(rec, mk2).filter((x) => x[0] >= from);
    if (hist.length >= 2) {
      const t02 = hist[0][0], t12 = hist[hist.length - 1][0], lo = Math.min(...hist.map((x) => x[1])), hi2 = Math.max(...hist.map((x) => x[1])), span = hi2 - lo;
      const d2 = hist.map(([t, v]) => `${((t - t02) / Math.max(1, t12 - t02) * 100).toFixed(1)},${(span > 0 ? 18 - (v - lo) / span * 16 : 18).toFixed(1)}`).join(" ");
      return `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:20px;display:block" title="${esc4(mDef[1])}, last 30 days"><polyline points="${d2}" fill="none" stroke="${hist[hist.length - 1][1] < hist[0][1] ? COLOR.down : "#4a8f3a"}" stroke-width="1.6"/></svg>`;
    }
    if (mk2 !== "donations") return "";
    const ev = rec.log.filter((e) => e.type === "donation" && !e.baseline && e.from != null);
    if (ev.length < 2) return "";
    let acc = 0;
    const pts = [[rec.since, 0], ...ev.map((e) => [e.t, acc += e.to - e.from])];
    const t0 = pts[0][0], t1 = pts[pts.length - 1][0] || t0 + 1, max = Math.max(1, acc);
    const d = pts.map(([t, v]) => `${((t - t0) / Math.max(1, t1 - t0) * 100).toFixed(1)},${(18 - v / max * 16).toFixed(1)}`).join(" ");
    return `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:20px;display:block" title="donations since tracking started"><polyline points="${d}" fill="none" stroke="#4a8f3a" stroke-width="1.6"/></svg>`;
  }
  var crumbs = (...parts) => `<div class="tntPt" style="margin:0 0 4px;position:relative;display:flex;align-items:center;min-height:28px"><input type="button" class="button tntPtBack" style="position:relative;z-index:1" value="\u25C0 Intelligence Center" />${parts.length ? `<b style="position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:15px;color:#542C0F;pointer-events:none">${parts.join(" &rsaquo; ")}</b>` : ""}</div>`;
  function ownIslandList(recs) {
    const city = tnt.data.storage.city || {}, map = /* @__PURE__ */ new Map();
    Object.values(city).forEach((c) => {
      if (c && c.islandId) {
        const o = map.get(c.islandId) || { id: c.islandId, towns: [] };
        o.towns.push(c.name || "");
        map.set(c.islandId, o);
      }
    });
    return [...map.values()].map((o) => {
      const sum2 = islandSummary(recs, o.id);
      const meta = (sum2.mines.wood || sum2.mines.tradegood || {}).d || null;
      return { ...o, sum: sum2, meta };
    });
  }
  var islandTitle = (isl) => isl.meta ? `${esc4(isl.meta.islandName || "island " + isl.id)}${isl.meta.x != null ? ` [${isl.meta.x}:${isl.meta.y}]` : ""}` : `island ${isl.id}`;
  var luxIcon = (good) => goodIcon({ kind: "tradegood", good }).replace("margin-right:4px;", "margin-right:2px;").replace("height:16px", "height:14px");
  var islandIcons = (isl) => {
    const m = isl.sum && isl.sum.mines || {};
    const d = m.tradegood && m.tradegood.d;
    return d ? luxIcon(d.good) : "";
  };
  var luxOfCity = (cityId) => {
    const c = (tnt.data.storage.city || {})[cityId], m = c && /(\d+)\s*:\s*(\d+)/.exec(c.cityIslandCoords || "");
    return m ? luxOfCoords(m[1], m[2]) : "";
  };
  var luxOfCoords = (x, y) => {
    const isl = (tnt.data.storage.island || {})[`${x}:${y}`];
    return isl && isl.tradegoodType ? luxIcon(isl.tradegoodType) : "";
  };
  var luxOfIsl = (d) => {
    if (!d) return "";
    if (d.x != null) {
      const i = luxOfCoords(d.x, d.y);
      if (i) return i;
    }
    const isl = d.islandId ? Object.values(tnt.data.storage.island || {}).find((i) => i && String(i.id) === String(d.islandId)) : null;
    return isl && isl.tradegoodType ? luxIcon(isl.tradegoodType) : "";
  };
  var luxOfTownName = (name) => {
    const n2 = String(name || "").trim().toLowerCase();
    if (!n2) return "";
    const own = Object.entries(tnt.data.storage.city || {}).find(([, c]) => c && String(c.name || "").toLowerCase() === n2);
    if (own) return luxOfCity(own[0]);
    for (const r of Object.values(db())) {
      const t = Object.values(r.towns || {}).find((t2) => String(t2.name || "").toLowerCase() === n2);
      if (t) return luxOfIsl(t);
    }
    return "";
  };
  var weakOn = (recs, id) => recs.filter((r) => {
    const rt = donorRating(r, /* @__PURE__ */ new Set([id]));
    return rt.kind === "bad";
  });
  function orderedIslands(list) {
    const order = ((tnt.data.storage.playerTracker || {}).islandOrder || []).map(String);
    const rank = (i) => {
      const k = order.indexOf(String(i.id));
      return k < 0 ? 9999 : k;
    };
    return list.map((i, n2) => ({ i, n: n2 })).sort((a, b) => rank(a.i) - rank(b.i) || a.n - b.n).map((x) => x.i);
  }
  function islandFrame(isl, recs) {
    const mines = ["wood", "tradegood"].map((kind) => {
      const m = isl.sum.mines[kind];
      if (!m) return `<div class="tntIcMine" style="color:${COLOR.dim}">${kind === "wood" ? goodIcon({ kind: "wood" }) : ""}not seen yet</div>`;
      const d = m.d, total = d.total;
      const segs = total != null ? [{ n: d.own || 0, color: "#7cc47c", title: "me" }, ...m.donors.map((x, i) => ({ n: x.amount, color: PALETTE[i % PALETTE.length], title: x.name })), { n: Math.max(0, total - (d.own || 0) - m.donors.reduce((a, x) => a + x.amount, 0)), color: "#d8cfb4", title: "others" }] : [];
      return `<div class="tntIcMine"><span style="width:20px;display:inline-block">${goodIcon(d)}</span><span style="width:34px;display:inline-block;color:#542C0F">Lv ${fmt2(d.level)}</span><span style="display:inline-block;width:calc(100% - 58px);vertical-align:middle">${total == null ? '<span style="color:' + COLOR.dim + '">open again</span>' : segBar({ segs, label: `me ${pctText(pct2(d.own || 0, total))}`, right: fmt2(total) })}</span></div>`;
    }).join("");
    const weak = weakOn(recs, isl.id);
    return `<div class="tntIcFrame" data-go-idash="${isl.id}" data-isl-order="${isl.id}" draggable="true" title="Open the island dashboard (drag to move this frame)">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;white-space:nowrap"><span style="font-weight:bold;color:#542C0F;overflow:hidden;text-overflow:ellipsis">${islandIcons(isl)} ${islandTitle(isl)} <a class="tntPtGo" data-go-island="${isl.id}" title="Open this island in the game">&#8599;</a></span><span style="color:${COLOR.dim};font-size:10.5px">${isl.towns.length} own town${isl.towns.length === 1 ? "" : "s"} &middot; ${isl.sum.players.length} players</span></div>
      ${mines}
      <div style="font-size:10.5px;margin-top:2px">${weak.length ? `<b style="color:${COLOR.down}">${weak.length} weak donor${weak.length === 1 ? "" : "s"}</b>: ${esc4(weak.slice(0, 2).map((r) => r.name).join(", "))}${weak.length > 2 ? "..." : ""}` : `<span style="color:${COLOR.dim}">no weak donors seen</span>`}</div>
    </div>`;
  }
  function orderedPlayers(recs) {
    var _a;
    const root = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
    const order = root.order || [], idx = (r) => {
      const i = Math.max(order.indexOf(rk(r)), order.indexOf(key(r.name)));
      return i < 0 ? 1e6 : i;
    };
    const own = ownIslandIds();
    const donated = (r) => donationList(r).filter((d) => own.has(d.islandId)).reduce((a, d) => a + (d.amount || 0), 0);
    const mode = sortKey();
    const byName = (a, b) => a.name.localeCompare(b.name);
    const val2 = (r) => {
      if (mode === "donations") {
        const d = donated(r);
        if (d > 0) return d;
      }
      const sr = seriesOf(r, mode);
      return sr.length ? sr[sr.length - 1][1] : -1;
    };
    return recs.slice().sort((a, b) => val2(b) - val2(a) || byName(a, b));
  }
  var sortKey = () => {
    const k = (tnt.data.storage.playerTracker || {}).sortMode;
    if (METRICS.some((m) => m[0] === k)) return k;
    const d = opt("icGraphMetric", "donations");
    return METRICS.some((m) => m[0] === d) ? d : "donations";
  };
  var sortBar = () => {
    const cur = sortKey(), recs = Object.values(db());
    const has = (k) => k === "donations" || recs.some((r) => seriesOf(r, k).length > 0);
    return `<div style="margin:2px 0"><span style="font-size:10.5px">Show:</span> ${METRICS.filter((m) => has(m[0]) || m[0] === cur).map(([k, l]) => `<span class="tntToggle${cur === k ? " on" : ""}" data-sort-mode="${k}">${l}</span>`).join(" ")}</div>`;
  };
  var hsNow = null;
  var refreshIcon = (rec) => hsNow && hsNow.name === rec.name ? `<span style="font-weight:normal;font-size:10.5px;color:${COLOR.dim}" title="Reading the highscore lists">&#8635; ${hsNow.n}/${hsNow.total}</span>` : `<span class="tntPtGo" data-hs-refresh="${esc4(rk(rec))}" style="cursor:pointer;font-weight:bold;color:#542C0F" title="Read this player's highscore lists now">&#8635;</span>`;
  function metricFrame(rec, mk2) {
    const m = METRICS.find((x) => x[0] === mk2) || METRICS[0], st = STATE_STYLE[stateOf(rec)];
    const sr = seriesOf(rec, mk2), last = sr[sr.length - 1], pos = (((rec.highscore || {})[m[3]] || []).slice(-1)[0] || {}).pos;
    const delta = (days) => {
      if (!last) return null;
      const from = Date.now() - days * 864e5;
      const base = sr.filter((x) => x[0] <= from).slice(-1)[0] || sr[0];
      return sr.length >= 2 ? last[1] - base[1] : null;
    };
    const chg = (d, l) => d === null ? `<span style="color:${COLOR.dim}">${l} ?</span>` : `<span style="color:${d > 0 ? COLOR.up : d < 0 ? COLOR.down : COLOR.dim}">${l} ${d > 0 ? "+" : ""}${fmt2(d)}</span>`;
    const lastChange = [...sr].reverse().find((x, i, arr) => arr[i + 1] && arr[i + 1][1] !== x[1]);
    const lastStep = lastChange ? (() => {
      const i = sr.indexOf(lastChange);
      const dv = lastChange[1] - sr[i - 1][1];
      return `changed ${ago(lastChange[0])} ago <span style="color:${dv < 0 ? COLOR.down : COLOR.dim}">${dv > 0 ? "+" : ""}${fmt2(dv)}</span>`;
    })() : "no change yet";
    const readAt = (rec.hsCat || {})[m[3]] || rec.hsScanAt || last && last[0], readTxt = readAt ? `read ${ago(readAt)} ago \xB7 ` : "";
    return `<div class="tntIcFrame tntIcPlayer" data-go-player="${esc4(rk(rec))}" data-order-name="${esc4(rk(rec))}" style="border-left:4px solid ${st.c};${frameBg(rec) ? `background:${frameBg(rec)};` : ""}" title="Click for the details">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="color:${nameColor(rec)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc4(rec.name)}${rec.allyTag ? ` <span style="font-weight:normal;color:${COLOR.dim}">[${esc4(rec.allyTag)}]</span>` : ""} ${refreshIcon(rec)}</b>${stateChip(rec)}</div>
      <div style="font-size:10.5px;color:${COLOR.dim}">${esc4(m[1])}${pos ? ` &middot; place ${fmt2(pos)}` : ""}</div>
      <div style="font-size:15px;font-weight:bold;color:#542C0F;line-height:1.3">${last ? fmt2(last[1]) : "?"}</div>
      <div style="font-size:10.5px">${chg(delta(7), "7 days")} &middot; ${chg(delta(30), "30 days")}</div>
      ${spark(rec)}
      <div style="font-size:10px;color:${COLOR.dim};white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="When the list was read last, and when this figure last changed">${readTxt}${lastStep}</div>
    </div>`;
  }
  function playerFrame(rec, own) {
    if (sortKey() !== "donations") return metricFrame(rec, sortKey());
    const towns = townList(rec), rt = donorRating(rec), pts = (rec.scores || []).slice(-1)[0]?.score ?? null;
    const dons = donationList(rec).filter((d) => own.has(d.islandId)), him = dons.reduce((a, d) => a + (d.amount || 0), 0);
    const week = Date.now() - 7 * 864e5, wk = rec.log.filter((e) => e.type === "donation" && !e.baseline && e.from != null && e.t >= week).reduce((a, e) => a + (e.to - e.from), 0);
    const last = rec.log.filter((e) => !e.baseline).slice(-1)[0], st = STATE_STYLE[stateOf(rec)];
    return `<div class="tntIcFrame tntIcPlayer" data-go-player="${esc4(rk(rec))}" data-order-name="${esc4(rk(rec))}" style="border-left:4px solid ${st.c};${frameBg(rec) ? `background:${frameBg(rec)};` : ""}" title="Click for the details">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="color:${nameColor(rec)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc4(rec.name)}${rec.allyTag ? ` <span style="font-weight:normal;color:${COLOR.dim}">[${esc4(rec.allyTag)}]</span>` : ""} ${refreshIcon(rec)}</b>${stateChip(rec)}</div>
      <div style="font-size:10.5px;color:${COLOR.dim}">${towns.length} town${towns.length === 1 ? "" : "s"} &middot; levels ${fmt2(towns.reduce((a, t) => a + (t.level || 0), 0))} &middot; ${pts == null ? "points ?" : fmt2(pts) + " pts"}</div>
      ${gauge(rt, true)}
      <div style="font-size:10.5px">donated <b>${fmt2(him)}</b> <span style="color:${wk > 0 ? COLOR.up : COLOR.dim}">${wk > 0 ? "+" + fmt2(wk) + " / 7d" : "no gifts / 7d"}</span></div>
      ${spark(rec)}
      <div style="font-size:10px;color:${COLOR.dim};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last ? `${ago(last.t)} ago: ${esc4(describe(last))}` : "no change yet"}</div>
    </div>`;
  }
  var RES_ICON = (f) => `<img src="/cdn/all/both/resources/icon_${f}.png" alt="" style="height:26px;width:auto" onerror="this.remove()">`;
  var statTile = (icon2, big, label, sub) => `<div class="tntStat"><div class="tntStatIcon">${icon2}</div><div><div class="tntStatBig">${big}</div><div class="tntStatLabel">${label}</div><div class="tntStatSub">${sub}</div></div></div>`;
  var GRAPH_COLORS = ["#d62728", "#1f77b4", "#2ca02c", "#ff7f0e", "#9467bd", "#17becf", "#8c564b", "#e377c2", "#bcbd22"];
  var GRAPH_GREY = "#b8b09a";
  var graphMode = "exact";
  var graphHidden = /* @__PURE__ */ new Set();
  var graphSort = { k: "gain", dir: -1 };
  var METRICS = [["score", "Total score", "score", "score"], ["builders", "Master builders", null, "building_score_main"], ["buildings", "Building levels", null, "building_score_secondary"], ["research", "Scientists", null, "research_score_main"], ["researchLv", "Levels of research", null, "research_score_secondary"], ["army", "Military", "army_score_main", "army_score_main"], ["ships", "Gold stock", "trader_score_secondary", "trader_score_secondary"], ["offense", "Offensive points", "offense", "offense"], ["defense", "Defence points", "defense", "defense"], ["trade", "Trader", "trade", "trade"], ["resources", "Resources", "resources", "resources"], ["donations", "Donations", "donations", "donations"], ["pillaging", "Pillaging", "pillaging", "pillaging"]];
  var graphMetric = () => {
    const k = (tnt.data.storage.playerTracker || {}).graphMetric;
    return METRICS.some((m) => m[0] === k) ? k : "donations";
  };
  var localSeries = (r, cat) => {
    const l = (r.highscore || {})[cat] || [];
    const out = l.map((e) => [e.t, e.points]);
    const last = l[l.length - 1];
    if (last && last.seen && last.seen > last.t) out.push([last.seen, last.points]);
    return out;
  };
  var donationSeries = (r) => {
    const cur = /* @__PURE__ */ new Map(), out = [];
    for (const e of (r.log || []).filter((x) => x.type === "donation" && Number.isFinite(x.to)).sort((a, b) => a.t - b.t)) {
      cur.set(`${e.islandId}:${e.kind}`, e.to);
      const sum2 = [...cur.values()].reduce((a, v) => a + v, 0);
      if (out.length && out[out.length - 1][0] === e.t) out[out.length - 1][1] = sum2;
      else out.push([e.t, sum2]);
    }
    return out;
  };
  var seriesOf = (r, k) => {
    const ika = (k === "donations" ? r.ikaMap && r.ikaMap.donate : (((r.ikaMap || {}).series || {})[k] || {}).pts) || [];
    const m = METRICS.find((x) => x[0] === k);
    if (ika.length >= 2) {
      const own = m && m[3] && k !== "donations" ? localSeries(r, m[3]) : [];
      if (!own.length) return ika;
      const before = ika.filter((x) => x[0] < own[0][0]);
      const all = before.concat(own);
      return all.length >= 2 ? all : ika;
    }
    const local = !m || !m[3] ? ika : localSeries(r, m[3]);
    if (local.length >= 2 || k !== "donations") return local;
    const don = donationSeries(r);
    return don.length >= 2 ? don : local;
  };
  var metricBusy = null;
  var graphCtl = "";
  async function ensureMetric(k) {
    var _a;
    const pt = tnt.data.storage.playerTracker;
    const m = METRICS.find((x) => x[0] === k);
    if (!pt || !m || !m[2] || k === "donations" || metricBusy || !ikaOn()) return;
    const recs = Object.values(db()).filter((r) => {
      const x = ((r.ikaMap || {}).series || {})[k];
      return !x || Date.now() - x.at > IKA_DAY;
    });
    if (!recs.length || Date.now() - ((pt.metricTry || {})[k] || 0) < 10 * 60 * 1e3) return;
    pt.metricTry = { ...pt.metricTry || {}, [k]: Date.now() };
    const ctx = await ikaCtx();
    if (ctx.error) return;
    metricBusy = k;
    try {
      rerender();
    } catch (e) {
    }
    try {
      for (let i = 0; i < recs.length; i += MULTI_MAX) {
        const part = recs.slice(i, i + MULTI_MAX);
        let hist = {};
        try {
          hist = parseGrowthMulti(await ikaGet(growthMultiUrl(part.map((r) => r.name), ctx, m[2])));
        } catch (e) {
          pt.ikaAutoErr = `${k}: ${e && e.message}`;
          break;
        }
        for (const r of part) {
          const h = hist[r.name.toLowerCase()];
          r.ikaMap = r.ikaMap || { at: Date.now(), towns: [], donate: [] };
          ((_a = r.ikaMap).series || (_a.series = {}))[k] = { at: Date.now(), pts: (h || []).map((x) => [x.t, x.p]).slice(-120) };
        }
        save();
        try {
          rerender();
        } catch (e) {
        }
        await new Promise((res) => setTimeout(res, 1200));
      }
    } finally {
      metricBusy = null;
      try {
        rerender();
      } catch (e) {
      }
    }
  }
  var RANGES = [[7, "7 days"], [14, "14 days"], [30, "30 days"], [90, "90 days"], [0, "All"]];
  var graphDays = () => {
    const d = (tnt.data.storage.playerTracker || {}).graphRange;
    if (RANGES.some((r) => r[0] === d)) return d;
    const dd = Number(opt("icGraphDays", 30));
    return RANGES.some((r) => r[0] === dd) ? dd : 30;
  };
  var fmtShort = (v) => {
    const a = Math.abs(v);
    return a >= 1e9 ? (v / 1e9).toFixed(1) + "G" : a >= 1e6 ? (v / 1e6).toFixed(1) + "M" : a >= 1e3 ? (v / 1e3).toFixed(a >= 1e4 ? 0 : 1) + "k" : String(Math.round(v));
  };
  var pgFocus = "";
  var pgShown = /* @__PURE__ */ new Set();
  function donationGraph(recs, full = false, focus = "") {
    if (focus !== pgFocus) {
      pgFocus = focus;
      pgShown = /* @__PURE__ */ new Set();
    }
    if (full) graphCtl = "";
    {
      const pt0 = tnt.data.storage.playerTracker || {};
      graphMode = pt0.graphModeV === 2 && ["exact", "abs", "pct", "shape"].includes(pt0.graphMode) ? pt0.graphMode : "exact";
      graphHidden.clear();
      (pt0.graphHide || []).forEach((n2) => graphHidden.add(n2));
    }
    const now = Date.now(), days = graphDays(), from = days ? now - days * 864e5 : 0;
    const dayText = days ? `last ${days} days` : "all we have";
    const mk2 = graphMetric(), mDef = METRICS.find((m) => m[0] === mk2);
    if (mDef[2] && mk2 !== "donations" && !metricBusy) setTimeout(() => {
      ensureMetric(mk2).catch(() => {
      });
    }, 50);
    const all = recs.filter((r) => !r.self).map((r) => {
      const pts = seriesOf(r, mk2).map(([t, p]) => ({ t, p })).filter((x) => x.t >= from);
      return pts.length >= 2 ? { name: r.name, pts, gain: pts[pts.length - 1].p - pts[0].p, pct: pts[0].p > 0 ? (pts[pts.length - 1].p - pts[0].p) / pts[0].p * 100 : 0 } : null;
    }).filter(Boolean).sort((a, b) => a.gain - b.gain).slice(0, Math.max(5, Number(opt("icGraphLines", 60)) || 60));
    const chip2 = (attr2, k, label, on) => `<span class="tntToggle${on ? " on" : ""}" ${attr2}="${k}">${label}</span>`;
    const ctlHead = (t) => `<div style="margin:7px 0 2px;padding-top:4px;border-top:1px solid ${COLOR.dim};font-size:10.5px;font-weight:bold;letter-spacing:.4px;text-transform:uppercase;color:#542C0F">${t}</div>`;
    const metricBar = `${full ? ctlHead("Statistic").replace("margin:7px 0 2px;padding-top:4px;border-top:1px solid " + COLOR.dim + ";", "margin:0 0 2px;") : ""}<div style="margin:2px 0">${METRICS.map(([k, l]) => chip2("data-graph-metric", k, l, mk2 === k)).join("")}</div>`;
    const rangeBar = full ? `${ctlHead("Period")}<div style="margin:2px 0">${RANGES.map(([d, l]) => chip2("data-graph-range", d, l, days === d)).join("")}</div>` : "";
    const rangeRow = "";
    const rangeRight = full ? "" : `<span style="float:right"><span style="font-size:10.5px">Period:</span> ${RANGES.map(([d, l]) => chip2("data-graph-range", d, l, days === d)).join("")}</span>`;
    const title = `${mDef[1]}, ${dayText}`;
    const wrap = (body, extra = "") => {
      if (full) {
        graphCtl = `${metricBar}${rangeBar}${extra}`;
        return body;
      }
      return foldBox(focus ? "pgraph" : "graph", title, `(<a class="tntPtGo" data-go-graphs="1" style="color:#542C0F">open the graph page</a>)`, `${metricBar}${rangeRow}${extra}${body}`);
    };
    if (all.length < 2) return mk2 === "donations" && !full && ikaOn() ? "" : wrap(`<div style="color:${COLOR.dim};padding:4px 2px">${metricBusy === mk2 ? "Loading ..." : ikaOn() && mDef[2] ? "No history yet for this. It is fetched once a day for the players you follow." : "No history yet. TNT reads the highscore of every followed player every few hours; a line needs two readings, so it appears after the second one."}</div>${full ? `<div style="font-size:10.5px;color:${COLOR.dim};padding:2px">Tracked: ${recs.filter((r) => !r.self).map((r) => esc4(r.name)).join(", ") || "nobody yet"}</div>` : ""}`);
    const me = recs.find((r) => r.self);
    const mePts = me && seriesOf(me, mk2).map(([t, p]) => ({ t, p })).filter((x) => x.t >= from);
    if (mePts && mePts.length >= 2) all.push({ name: me.name, me: true, pts: mePts, gain: mePts[mePts.length - 1].p - mePts[0].p, pct: mePts[0].p > 0 ? (mePts[mePts.length - 1].p - mePts[0].p) / mePts[0].p * 100 : 0 });
    const rankOf = (l) => all.filter((x) => !x.me && x.gain > l.gain).length;
    const colorOf = (l) => l.me ? "#222" : rankOf(l) < GRAPH_COLORS.length ? GRAPH_COLORS[rankOf(l)] : GRAPH_GREY;
    const sel2 = (tnt.data.storage.playerTracker || {}).graphSel || "all";
    const others = all.filter((l) => !l.me).sort((a, b) => a.gain - b.gain);
    const presetOut = focus ? new Set(others.filter((l) => l.name !== focus && !pgShown.has(l.name)).map((l) => l.name)) : new Set(sel2 === "me" ? others.map((l) => l.name) : sel2 === "top5" ? others.slice(0, Math.max(0, others.length - 5)).map((l) => l.name) : sel2 === "small5" ? others.slice(5).map((l) => l.name) : []);
    const isOff = (l) => focus ? presetOut.has(l.name) : graphHidden.has(l.name) || presetOut.has(l.name);
    const lines2 = all.filter((l) => !isOff(l));
    const val2 = (l, x) => graphMode === "exact" ? x.p : graphMode === "pct" ? l.pts[0].p > 0 ? (x.p - l.pts[0].p) / l.pts[0].p * 100 : 0 : x.p - l.pts[0].p;
    const shape = graphMode === "shape";
    const peak = (l) => Math.max(1e-9, ...l.pts.map((x) => Math.abs(val2(l, x))));
    const norm2 = (l, x) => shape ? val2(l, x) / peak(l) : val2(l, x);
    const W = 600, H = full ? 300 : 120;
    let svg = `<div style="color:${COLOR.dim};padding:8px">All lines are hidden. Click a name below to show it.</div>`;
    if (lines2.length) {
      const allV = lines2.flatMap((l) => l.pts.map((x) => norm2(l, x)));
      let lo = Math.min(0, ...allV), hi2 = Math.max(0, ...allV);
      if (graphMode === "exact") {
        const mx = Math.max(...allV);
        lo = Math.min(0, ...allV);
        hi2 = mx + Math.max(1e-9, (mx - lo) * 0.03);
      }
      if (hi2 - lo < 1e-9) hi2 = lo + 1;
      const t0 = Math.min(...lines2.map((l) => l.pts[0].t)), t1 = Math.max(...lines2.map((l) => l.pts[l.pts.length - 1].t));
      const X = (t) => 4 + (t - t0) / Math.max(1, t1 - t0) * (W - 8), Y = (v) => H - 6 - (v - lo) / Math.max(1e-9, hi2 - lo) * (H - 14);
      const tickFr = full ? [0, 1 / 8, 2 / 8, 3 / 8, 4 / 8, 5 / 8, 6 / 8, 7 / 8, 1] : [0, 0.25, 0.5, 0.75, 1];
      const ticks = tickFr.map((f) => lo + (hi2 - lo) * f);
      const yText = (v) => shape ? `${Math.round(v * 100)}%` : graphMode === "pct" ? `${v.toFixed(v < 10 ? 1 : 0)}%` : fmtShort(v);
      const grid = full ? ticks.map((v) => `<line x1="4" x2="${W - 4}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e5d9ab" vector-effect="non-scaling-stroke"/>`).join("") : `<line x1="4" x2="${W - 4}" y1="${H - 6}" y2="${H - 6}" stroke="#bbb"/>`;
      const zero = lo < 0 ? `<line x1="4" x2="${W - 4}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#8a7a5a" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>` : "";
      const strong = (l) => l.me || rankOf(l) < GRAPH_COLORS.length;
      const poly = zero + lines2.slice().sort((a, b) => strong(a) - strong(b) || (a.me ? 1 : 0) - (b.me ? 1 : 0)).map((l) => {
        return `<polyline fill="none" stroke="${colorOf(l)}" stroke-width="${l.me ? 3 : strong(l) ? 2.2 : 1}" ${l.me ? 'stroke-dasharray="6 3" ' : ""}${strong(l) ? "" : 'opacity="0.8" '}vector-effect="non-scaling-stroke" points="${l.pts.map((x) => `${X(x.t).toFixed(1)},${Y(norm2(l, x)).toFixed(1)}`).join(" ")}"><title>${esc4(l.me ? "Me" : l.name)}</title></polyline>`;
      }).join("");
      const chart = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block;background:#fbf4dc;border:1px solid #d9c98f">${grid}${poly}</svg>`;
      if (full) {
        const dts = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1].map((f) => new Date(t0 + (t1 - t0) * f)).map((d) => `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`);
        svg = `<div style="display:flex;gap:4px"><div style="position:relative;width:46px;height:${H}px;font-size:10px;color:${COLOR.dim};flex:none">${ticks.map((v) => `<div style="position:absolute;right:2px;top:${(Y(v) / H * 100).toFixed(1)}%;transform:translateY(-50%)">${yText(v)}</div>`).join("")}</div><div style="flex:1;min-width:0">${chart}<div style="display:flex;justify-content:space-between;font-size:10px;color:${COLOR.dim}">${dts.map((d) => `<span>${d}</span>`).join("")}</div></div></div>`;
      } else svg = chart;
    }
    const modeBtn = (k, label) => chip2("data-graph-mode", k, label, graphMode === k);
    const presets = full ? `${ctlHead("Players shown")}<div style="margin:2px 0">${chip2("data-graph-sel", "all", "All", sel2 === "all")}${chip2("data-graph-sel", "top5", "Biggest 5", sel2 === "top5")}${chip2("data-graph-sel", "small5", "Smallest 5", sel2 === "small5")}${chip2("data-graph-sel", "me", "Only me", sel2 === "me")}</div>` : "";
    const note = { exact: "the real value of each player at every reading", abs: "points gained per player", pct: "growth in % of each player's own score", shape: "each line scaled to its own highest value" }[graphMode];
    const sortVal = { name: (l) => String(l.me ? "Me" : l.name).toLowerCase(), total: (l) => l.pts[l.pts.length - 1].p, gain: (l) => l.gain, pct: (l) => l.pct || 0 }[graphSort.k] || ((l) => l.gain);
    const byBig = all.slice().sort((a, b) => {
      const x = sortVal(a), y = sortVal(b);
      return (x < y ? -1 : x > y ? 1 : 0) * graphSort.dir || b.gain - a.gain;
    });
    const shown = full ? byBig : byBig.filter((l, i) => i < 12 || l.me || focus && l.name === focus);
    const legItem = (l) => {
      const off = isOff(l);
      return `<a class="tntPtGo" ${focus ? "data-pg-line" : "data-graph-hide"}="${esc4(l.name)}"${!focus && presetOut.has(l.name) ? ' data-preset-off="1"' : ""} title="Click to ${off ? "show" : "hide"} this line" style="display:flex;align-items:center;gap:5px;white-space:nowrap;cursor:pointer;text-decoration:none;color:#542C0F;padding:1px 3px;border-bottom:1px dotted #e2d6a8;${off ? "opacity:.4;text-decoration:line-through" : ""}"><b style="color:${colorOf(l)};flex:none;width:12px;text-align:center">${l.me ? "\u2509" : "\u25A0"}</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;${l.me ? "font-weight:bold" : ""}">${l.me ? "Me" : esc4(l.name)}</span><span title="Latest reading" style="flex:none;width:84px;text-align:right;font-variant-numeric:tabular-nums">${fmt2(l.pts[l.pts.length - 1].p)}</span><span style="flex:none;width:76px;text-align:right;font-variant-numeric:tabular-nums">${l.gain > 0 ? "+" : ""}${fmt2(l.gain)}</span><span style="flex:none;width:46px;text-align:right;color:${COLOR.dim};font-variant-numeric:tabular-nums">${l.pct ? `${l.pct > 0 ? "+" : ""}${l.pct.toFixed(l.pct < 10 ? 1 : 0)}%` : ""}</span></a>`;
    };
    const legHead = (() => {
      const th = (k, label, w, left) => `<a class="tntPtGo" data-graph-sort="${k}" title="Click to sort by ${label}" style="cursor:pointer;text-decoration:none;color:#542C0F;${left ? "flex:1" : `flex:none;width:${w}px;text-align:right`}">${label}${graphSort.k === k ? graphSort.dir < 0 ? " \u25BC" : " \u25B2" : ""}</a>`;
      return `<div style="display:flex;gap:5px;padding:1px 3px;border-bottom:1px solid ${COLOR.dim};font-weight:bold;color:#542C0F"><span style="flex:none;width:12px"></span>${th("name", "Player", 0, true)}${th("total", "Total", 84)}${th("gain", "Gain", 76)}${th("pct", "%", 46)}</div>`;
    })();
    const dFmt = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const dStart = Math.min(...all.map((l) => l.pts[0].t)), dEnd = Math.max(...all.map((l) => l.pts[l.pts.length - 1].t));
    const waiting = recs.filter((r) => !r.self).map((r) => ({ name: r.name, n: seriesOf(r, mk2).filter((x) => x[0] >= from).length })).filter((x) => x.n < 2).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
    const waitItem = (w) => `<div title="A line needs two readings; the next highscore read adds it" style="display:flex;align-items:center;gap:5px;white-space:nowrap;color:${COLOR.dim};padding:1px 3px;border-bottom:1px dotted #e2d6a8"><b style="flex:none;width:12px;text-align:center;color:#c8c0a8">\u25A1</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc4(w.name)}</span><span style="flex:none;text-align:right;font-style:italic">${w.n ? "1 reading" : "no reading yet"}</span></div>`;
    const lackNote = "";
    const dateLine = Number.isFinite(dStart) && Number.isFinite(dEnd) ? `<div style="font-size:10.5px;color:${COLOR.dim};margin-top:4px">From <b>${dFmt(dStart)}</b> to <b>${dFmt(dEnd)}</b> (${Math.max(1, Math.round((dEnd - dStart) / 864e5))} days). Gain = change over this period.</div>${lackNote}` : lackNote;
    const rowsAll = full ? [...shown.map(legItem), ...waiting.map(waitItem)] : [];
    const half = Math.ceil(rowsAll.length / 2);
    const legend = full ? `${dateLine}<div style="font-size:10.5px;margin-top:3px;display:grid;grid-template-columns:1fr 1fr;gap:0 14px"><div>${legHead}${rowsAll.slice(0, half).join("")}</div><div>${rowsAll.length > 1 ? legHead : ""}${rowsAll.slice(half).join("")}</div></div>` : (() => {
      const items = shown.map(legItem), h = Math.ceil(items.length / 2);
      return `<div style="font-size:10.5px;margin-top:4px">${shown.length < all.length ? `<div style="color:${COLOR.dim}">${all.length - shown.length} more not listed, <a class="tntPtGo" data-go-graphs="1" style="color:#542C0F">see all</a></div>` : ""}<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 14px"><div>${legHead}${items.slice(0, h).join("")}</div><div>${items.length > 1 ? legHead : ""}${items.slice(h).join("")}</div></div></div>`;
    })();
    return wrap(`${svg}${legend}`, `${full ? ctlHead("Scale") : ""}<div style="margin:2px 0">${rangeRight}${full ? "" : '<span style="font-size:10.5px">View:</span> '}${modeBtn("exact", "Exact")}${modeBtn("abs", "Points gained")}${modeBtn("pct", "% growth")}${modeBtn("shape", "Shape only")}<div style="font-size:10.5px;color:${COLOR.dim};margin-top:2px">${note}, biggest first${metricBusy === mk2 ? ", loading more ..." : ""}</div></div>${presets}`);
  }
  function graphsView() {
    const recs = Object.values(db());
    return `${crumbs("Graphs")}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Graphs</h3><div class="content" style="padding:4px 8px;">${donationGraph(recs, true)}</div></div>`;
  }
  function dashboard(recs) {
    const own = ownIslandIds(), islands = ownIslandList(recs);
    let allTotal = 0, myTotal = 0, seenMines = 0;
    islands.forEach((i) => ["wood", "tradegood"].forEach((k) => {
      const m = i.sum.mines[k];
      if (m && m.d.total != null) {
        allTotal += m.d.total;
        myTotal += m.d.own || 0;
        seenMines++;
      }
    }));
    const rated = recs.filter((r) => !r.self).map((r) => ({ r, rt: donorRating(r) })).filter((x) => x.rt.ratio != null).sort((a, b) => a.rt.ratio - b.rt.ratio);
    const weakest = rated.slice(0, 5);
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Intelligence Center</h3><div class="content" style="padding:4px 8px;">
      <div class="tntStats">
        ${statTile('<span style="display:inline-block;height:30px;overflow:hidden;border-radius:4px;line-height:0"><img src="/cdn/all/both/layout/btn_island.jpg" alt="" style="height:90px;width:auto;display:block"></span>', islands.length, `island${islands.length === 1 ? "" : "s"} of yours`, `${islands.length * 2} mines, ${seenMines} seen`)}
        ${statTile(RES_ICON("wood"), fmt2(allTotal), "donated by everyone", "in the mines we have seen")}
        ${statTile(RES_ICON("wood"), `<span style="color:${COLOR.up}">${fmt2(myTotal)}</span>`, "donated by you", `${pctText(pct2(myTotal, allTotal))} of all`)}
        ${statTile(RES_ICON("population"), recs.length, `player${recs.length === 1 ? "" : "s"} followed`, `${weakest.length} rated`)}
      </div>
      ${orderSecs([
      foldBox("islands", "Islands", "(click a frame for the island dashboard)", `<div class="tntIcGrid tntIcIsl">${orderedIslands(islands).map((i) => islandFrame(i, recs)).join("") || "<div>No island of yours is known yet.</div>"}</div>`),
      weakest.length ? foldBox("bad", "Weakest donors", "(his donations against the share his workers ask for; 1.0x = fair)", `<div class="tntIcGrid tntIcWide">${weakest.map((x) => `<div class="tntIcFrame" data-go-player="${esc4(x.r.name)}" style="padding:3px 6px"><div style="display:flex;justify-content:space-between"><b>${esc4(x.r.name)}</b>${stateChip(x.r)}</div>${gauge(x.rt, false)}</div>`).join("")}</div>`) : "",
      dashBattles(),
      dashSpies(),
      donationGraph(recs),
      foldBox("players", "Players", "(click for the details, click the tag to set friend / neutral / enemy)", `${sortBar()}<div class="tntIcGrid" id="tntIcPlayers">${orderedPlayers(recs).map((r) => playerFrame(r, own)).join("") || "<div>No players yet. Visit your islands and open the mines.</div>"}</div>`)
    ])}
    </div></div>`;
  }
  function islandDashboard(recs, id) {
    const isl = ownIslandList(recs).find((i) => i.id === id) || { id, towns: [], sum: islandSummary(recs, id), meta: null };
    if (!isl.meta) isl.meta = (isl.sum.mines.wood || isl.sum.mines.tradegood || {}).d || null;
    const mineSection = (kind) => {
      const m = isl.sum.mines[kind];
      if (!m) return `<h4>${kind === "wood" ? "Saw Mill" : "Luxury mine"}</h4><div style="color:${COLOR.dim}">Not seen yet: open the mine once.</div>`;
      const d = m.d, total = d.total;
      const maxAmt = Math.max(1, d.own || 0, ...m.donors.map((x) => x.amount));
      const row = (name, amount, workers, rating, color2, link, st) => `<tr><td>${link}${st || ""}</td><td class="r">${fmt2(workers)}</td><td class="r">${fmt2(amount)}</td><td>${bar({ pct: pct2(amount, maxAmt), label: total ? pctText(pct2(amount, total)) : "", kind: color2 })}</td><td>${rating}</td></tr>`;
      return `<h4>${mineLink(d)} ${esc4(mineName(d))} level ${fmt2(d.level)} <span style="font-weight:normal;color:${COLOR.dim}">${total == null ? "" : `all donated ${fmt2(total)}, ${fmt2(d.totalWorkers)} workers`} &middot; seen ${ago(d.seen)} ago</span></h4>
        <table><colgroup><col style="width:28%"><col style="width:10%"><col style="width:14%"><col style="width:24%"><col style="width:24%"></colgroup>
        <tr><th>Player</th><th class="r" title="Workers">${icon("citizen", "Workers")}</th><th class="r" title="Donated">${goodIcon({ kind: "wood" })} Donated</th><th>Share of donations</th><th>Donor rating (fair share asks ${"workers share"})</th></tr>
        ${total == null || m.donors.some((x) => find(x.name)?.self) ? "" : row("me", d.own || 0, null, "", "ok", '<b style="color:' + COLOR.up + '">Me</b>')}
        ${m.donors.map((x) => {
        const rt = x.ratio == null ? { ratio: null } : { ratio: x.ratio, ...ratingLabel(x.ratio, x.amount), actual: x.amount, expected: x.expected };
        const rec = find(x.name);
        return row(x.name, x.amount, x.workers, gauge(rt.ratio == null ? rt : rt, true), "info", `<a class="tntPtGo" data-go-player="${esc4(rec ? rk(rec) : x.name)}">${esc4(x.name)}</a>`, rec ? " " + stateChip(rec) : "");
      }).join("")}</table>`;
    };
    const players = isl.sum.players;
    return `${crumbs(islandIcons(isl) + " " + islandTitle(isl))}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>${islandIcons(isl)} ${islandTitle(isl)}</h3><div class="content" style="padding:4px 8px;">
      <div>Your towns here: <b>${esc4(isl.towns.join(", ") || "none")}</b> <a class="tntPtGo" data-go-island="${id}">open the island in the game</a></div>
      ${frameOn("icIsl_wood") ? mineSection("wood") : ""}${frameOn("icIsl_lux") ? mineSection("tradegood") : ""}
      ${frameOn("icIsl_players") ? `<h4>Players with towns on this island (${players.length})</h4>
      <table><colgroup><col style="width:22%"><col style="width:10%"><col style="width:10%"><col style="width:34%"><col style="width:24%"></colgroup>
      <tr><th>Player</th><th>Alliance</th><th>Status</th><th>Towns here</th><th>Donor rating here</th></tr>
      ${players.map((r) => `<tr><td><a class="tntPtGo" data-go-player="${esc4(rk(r))}">${esc4(r.name)}</a></td><td>${allyLink(r)}</td><td>${stateChip(r)}</td><td style="white-space:normal">${Object.values(r.towns).filter((t) => t.islandId === id).map((t) => `${esc4(t.name)} <span style="color:${COLOR.dim}">L${fmt2(t.level)}${t.state ? " " + esc4(t.state) : ""}${t.plague ? " plague" : ""}</span>`).join(", ")}</td><td>${gauge(donorRating(r, /* @__PURE__ */ new Set([id])), true)}</td></tr>`).join("") || '<tr><td colspan="5" style="color:' + COLOR.dim + '">No other player seen here.</td></tr>'}
      </table>` : ""}</div></div>`;
  }
  var savedMsgs = () => tnt.data.storage.savedMessages || [];
  var msgPicked = /* @__PURE__ */ new Set();
  var msgOpen = /* @__PURE__ */ new Set();
  var msgText = null;
  var msgArmed = false;
  function messagesView() {
    const all = savedMsgs().slice().reverse();
    for (const k of [...msgPicked]) if (!all.some((m) => m.key === k)) msgPicked.delete(k);
    const rows2 = all.map((m) => `<div class="tntMsgRow" style="border-bottom:1px solid #d9c98f;padding:3px 0"><div class="tntMsgLine" data-msg-open="${esc4(m.key)}" style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" class="tntMsgTick" data-msg-key="${esc4(m.key)}" ${msgPicked.has(m.key) ? "checked" : ""} style="margin:0;width:18px" /><span style="width:110px;font-weight:bold">${esc4(m.sender || "-")}</span><span style="flex:1">${esc4(m.subject || "-")}</span><span style="width:130px">${esc4(m.town || "-")}</span><span style="width:120px;color:${COLOR.dim}">${esc4(m.date || "-")}</span></div>${msgOpen.has(m.key) ? `<div style="white-space:pre-wrap;margin:4px 0 2px 28px;padding:6px 8px;background:#fff9;border-radius:3px">${esc4(m.body || "(no text saved)")}</div>` : ""}</div>`).join("");
    return `${crumbs("Diplomacy messages")}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Saved diplomacy messages (${all.length})</h3><div class="content" style="padding:4px 8px;">
      <div style="margin:4px 0"><input type="button" class="button tntMsgAll" value="Select all" /> <input type="button" class="button tntMsgNone" value="Select none" /> <input type="button" class="button tntMsgGen" value="Generate text" /> <input type="button" class="button tntMsgDel" value="${msgArmed ? "Click again to delete " + msgPicked.size : "Delete selected"}" /></div>
      ${all.length ? rows2 : "Nothing saved yet. Tick messages in the Diplomatic Advisor inbox and press Save to TNT."}
      ${msgText != null ? `<div style="margin-top:8px"><b>Text</b> <input type="button" class="button tntMsgCopy" value="Copy text" /> <input type="button" class="button tntMsgClose" value="Close text" /><textarea readonly class="tntMsgTa" style="width:98%;height:220px;font:12px monospace;box-sizing:border-box;display:block;margin-top:4px">${esc4(msgText)}</textarea></div>` : ""}
    </div></div>`;
  }
  function onMsgClick(t) {
    const chosen2 = () => savedMsgs().filter((m) => msgPicked.has(m.key));
    if (t.closest(".tntMsgAll")) savedMsgs().forEach((m) => msgPicked.add(m.key));
    else if (t.closest(".tntMsgNone")) msgPicked.clear();
    else if (t.closest(".tntMsgGen")) {
      const sel2 = chosen2();
      msgText = sel2.length ? formatMessages(sel2) : "Tick messages first.";
    } else if (t.closest(".tntMsgClose")) msgText = null;
    else if (t.closest(".tntMsgCopy")) {
      const ta = document.querySelector(".tntMsgTa");
      if (ta && navigator.clipboard) navigator.clipboard.writeText(ta.value).then(() => {
        t.value = "Copied";
      }, () => {
        t.value = "Press Ctrl+C";
      });
      return true;
    } else if (t.closest(".tntMsgDel")) {
      const sel2 = chosen2();
      if (!sel2.length) return true;
      if (!msgArmed) {
        msgArmed = true;
        setTimeout(() => {
          if (msgArmed) {
            msgArmed = false;
            rerender();
          }
        }, 3e3);
      } else {
        msgArmed = false;
        let l = savedMsgs();
        sel2.forEach((m) => {
          l = removeSaved(l, m.key);
          msgPicked.delete(m.key);
        });
        tnt.data.storage.savedMessages = l;
        save();
      }
    } else if (t.closest(".tntMsgTick")) {
      const k = t.closest(".tntMsgTick").getAttribute("data-msg-key");
      if (msgPicked.has(k)) msgPicked.delete(k);
      else msgPicked.add(k);
      return true;
    } else {
      const line = t.closest("[data-msg-open]");
      if (!line) return false;
      const k = line.getAttribute("data-msg-open");
      if (msgOpen.has(k)) msgOpen.delete(k);
      else msgOpen.add(k);
    }
    rerender();
    return true;
  }
  async function ikaGet(url) {
    try {
      const r = await fetch(url, { credentials: "omit" });
      if (r.ok) return await r.json();
    } catch (e) {
    }
    if (typeof GM_xmlhttpRequest !== "function") throw new Error("online data not reachable");
    return new Promise((res, rej) => GM_xmlhttpRequest({ method: "GET", url, timeout: 2e4, onload: (r) => {
      try {
        res(JSON.parse(r.responseText));
      } catch (e) {
        rej(e);
      }
    }, onerror: () => rej(new Error("request failed")), ontimeout: () => rej(new Error("timeout")) }));
  }
  async function ikaGetText(url) {
    try {
      const r = await fetch(url, { credentials: "omit" });
      if (r.ok) return await r.text();
    } catch (e) {
    }
    if (typeof GM_xmlhttpRequest !== "function") throw new Error("online data not reachable");
    return new Promise((res, rej) => GM_xmlhttpRequest({ method: "GET", url, timeout: 2e4, onload: (r) => res(r.responseText), onerror: () => rej(new Error("request failed")), ontimeout: () => rej(new Error("timeout")) }));
  }
  var IKA_LISTS_STALE = 7 * 24 * 3600 * 1e3;
  var IKA_LISTS_RETRY = 3 * 3600 * 1e3;
  async function refreshIkaLists() {
    const pt = tnt.data.storage.playerTracker;
    if (!pt) return;
    pt.ikaListsTry = Date.now();
    try {
      const l = parseSiteLists(await ikaGetText(LISTS_URL));
      if (l) pt.ikaLists = { at: Date.now(), servers: l.servers, worlds: l.worlds };
    } catch (e) {
    }
    tnt.core.storage.save();
  }
  var ikaListsBusy = false;
  function ensureIkaLists() {
    const pt = tnt.data.storage.playerTracker;
    if (!pt || ikaListsBusy || tnt.settings.get("icOnlineData", true) === false || typeof location === "undefined" || lookupHost(location.hostname, DEFAULT_LISTS).why === "host") return;
    const age = Date.now() - (pt.ikaLists && pt.ikaLists.at || 0);
    if (pt.ikaLists && age < IKA_LISTS_STALE) {
      ikaAuto();
      return;
    }
    if (Date.now() - (pt.ikaListsTry || 0) < IKA_LISTS_RETRY) return;
    ikaListsBusy = true;
    refreshIkaLists().finally(() => {
      ikaListsBusy = false;
      try {
        rerender();
      } catch (e) {
      }
      ikaAuto();
    });
  }
  var ikaOn = () => {
    const pt = tnt.data.storage.playerTracker || {};
    return !!pt.ikaLists && !lookupHost(typeof location !== "undefined" ? location.hostname : "", pt.ikaLists).why;
  };
  async function ikaCtx() {
    const r = lookupHost(typeof location !== "undefined" ? location.hostname : "", (tnt.data.storage.playerTracker || {}).ikaLists);
    return r.why ? { error: "No online data for this world." } : r;
  }
  var IKA_DAY = 24 * 3600 * 1e3;
  var ikaAutoBusy = false;
  async function ikaAuto() {
    const pt = tnt.data.storage.playerTracker;
    if (!pt || ikaAutoBusy || !ikaOn() || tnt.settings.get("icOnlineData", true) === false) return;
    if ((!pt.world || Date.now() - pt.world.at >= IKA_DAY) && Date.now() - (pt.ikaWorldTry || 0) >= 10 * 60 * 1e3) {
      pt.ikaWorldTry = Date.now();
      try {
        await loadWorldMap();
      } catch (e) {
      }
    }
    const all = Object.values(db());
    const dayDue = !pt.ikaAutoOk || Date.now() - pt.ikaAutoOk >= IKA_DAY;
    const recs = dayDue ? all : all.filter((r) => !r.ikaMap);
    if (!recs.length || Date.now() - (pt.ikaAutoTry || 0) < 10 * 60 * 1e3) return;
    const ctx = await ikaCtx();
    if (ctx.error) {
      pt.ikaAutoErr = ctx.error;
      return;
    }
    ikaAutoBusy = true;
    pt.ikaAutoTry = Date.now();
    pt.ikaAutoErr = null;
    let saved2 = 0;
    try {
      for (let i = 0; i < recs.length; i += MULTI_MAX) {
        const part = recs.slice(i, i + MULTI_MAX), list = part.map((r) => r.name);
        let hist = {}, towns = {};
        try {
          hist = parseGrowthMulti(await ikaGet(growthMultiUrl(list, ctx)));
        } catch (e) {
          pt.ikaAutoErr = `growth: ${e && e.message}`;
        }
        try {
          towns = parseCitiesMulti(await ikaGet(citiesMultiUrl(list, ctx)));
        } catch (e) {
          pt.ikaAutoErr = `cities: ${e && e.message}`;
        }
        for (const r of part) {
          const k = r.name.toLowerCase(), h = hist[k], t = towns[k];
          if (!h && !t) {
            r.ikaMap = r.ikaMap || { at: Date.now(), towns: [], donate: [] };
            continue;
          }
          r.ikaMap = { ...r.ikaMap || {}, at: Date.now(), ...t ? { towns: t } : {}, ...h ? { donate: h.map((x) => [x.t, x.p]).slice(-120) } : {} };
          saved2++;
        }
        save();
        await new Promise((res) => setTimeout(res, 1500));
      }
      if (!pt.ikaAutoErr) {
        if (dayDue) pt.ikaAutoOk = Date.now();
        save();
      }
    } catch (e) {
      pt.ikaAutoErr = `run: ${e && e.message}`;
    }
    ikaAutoBusy = false;
    try {
      rerender();
    } catch (e) {
    }
  }
  var HS_TYPES = ["score", "building_score_main", "building_score_secondary", "research_score_main", "research_score_secondary", "army_score_main", "trader_score_secondary", "offense", "defense", "trade", "resources", "donations", "pillaging"];
  var hsAutoBusy = false;
  var hsAutoTimer = null;
  var hsGap = () => Math.max(1, Number(opt("icHsGapMin", 3)) || 3) * 60 * 1e3;
  var HS_SKIP = 10 * 60 * 1e3;
  var hsReread = () => Math.max(1, Number(opt("icHsRereadH", 6)) || 6) * 3600 * 1e3;
  var hsLog = (pt, text2) => {
    (pt.hsAutoLog || (pt.hsAutoLog = [])).push(`${(/* @__PURE__ */ new Date()).toTimeString().slice(0, 8)} ${text2}`);
    if (pt.hsAutoLog.length > 30) pt.hsAutoLog.splice(0, pt.hsAutoLog.length - 30);
  };
  async function hsAuto() {
    const pt = tnt.data.storage.playerTracker;
    if (!pt || hsAutoBusy || tnt.settings.get("icAutoHighscore", true) === false || typeof tnt.ikariam?.do?.highscore?.search !== "function" || !tnt.ikariam.observer.snapshot().cityId) return;
    const now = Date.now();
    const stale = !!(pt.hsRun && now - pt.hsRun.at > 15e3);
    if (pt.hsRun && !stale) {
      clearTimeout(hsAutoTimer);
      hsAutoTimer = setTimeout(() => {
        hsAuto().catch(() => {
        });
      }, 2e4);
      return;
    }
    const dueOf = (r) => HS_TYPES.filter((t) => now - ((r.hsCat || {})[t] ?? r.hsScanAt ?? 0) >= hsReread());
    for (const r of Object.values(db())) {
      const last = Math.max(0, ...Object.values(r.hsCat || {}));
      if (last && !dueOf(r).length && (!r.hsScanAt || now - r.hsScanAt >= hsReread())) r.hsScanAt = last;
    }
    let rec = stale ? db()[pt.hsRun.pk] || find(pt.hsRun.name) : null;
    if (rec && !dueOf(rec).length) rec = null;
    if (!rec) rec = Object.values(db()).find((r) => dueOf(r).length && (!r.hsTryAt || now - r.hsTryAt >= HS_SKIP));
    if (!rec || !stale && now - (pt.hsAutoTry || 0) < hsGap() - 5e3) return;
    hsAutoBusy = true;
    pt.hsAutoTry = now;
    pt.hsAutoErr = null;
    pt.hsRun = { name: rec.name, pk: rk(rec), at: now };
    let ok = 0, bad = 0, retryNow = false;
    try {
      for (const type of dueOf(rec)) {
        const d = await tnt.ikariam.do.highscore.search(rec.name, type);
        if (d) {
          ok++;
          bad = 0;
          pt.hsAutoN = (pt.hsAutoN || 0) + 1;
          tnt.core.bus.emit("ikariam:highscore.seen", d, "playerTracker");
        } else if (tnt.ikariam.do.highscore.last()?.noRows) {
          bad = 0;
          hsLog(pt, `${rec.name} ${type}: not on this list`);
        } else {
          bad++;
          hsLog(pt, `${rec.name} ${type}: no list ${JSON.stringify(tnt.ikariam.do.highscore.last())}`);
          if (bad >= 3) throw new Error("the game did not return a highscore list (3 in a row)");
        }
        (rec.hsCat || (rec.hsCat = {}))[type] = Date.now();
        pt.hsRun = { name: rec.name, pk: rk(rec), at: Date.now() };
        save();
        await new Promise((r) => setTimeout(r, 3e3));
      }
      rec.hsScanAt = Date.now();
      rec.hsRetried = false;
      hsLog(pt, `${rec.name}: ${ok} lists`);
    } catch (e) {
      pt.hsAutoErr = e && e.message;
      retryNow = !rec.hsRetried;
      if (retryNow) rec.hsRetried = true;
      else {
        rec.hsRetried = false;
        rec.hsTryAt = Date.now();
      }
      hsLog(pt, `${rec.name}: stopped, ${pt.hsAutoErr}${retryNow ? " (trying again in a minute)" : ""}`);
    }
    pt.hsRun = null;
    save();
    hsAutoBusy = false;
    try {
      rerender();
    } catch (e) {
    }
    clearTimeout(hsAutoTimer);
    hsAutoTimer = setTimeout(() => {
      if (retryNow) pt.hsAutoTry = 0;
      hsAuto().catch(() => {
      });
    }, retryNow ? 6e4 : hsGap());
  }
  async function hsScanNow(name) {
    const pt = tnt.data.storage.playerTracker, rec = pt && recOf(name);
    if (!rec || hsAutoBusy || hsNow || typeof tnt.ikariam?.do?.highscore?.search !== "function") return;
    hsAutoBusy = true;
    hsNow = { name: rec.name, n: 0, total: HS_TYPES.length };
    pt.hsRun = { name: rec.name, pk: rk(rec), at: Date.now() };
    rerender();
    let ok = 0;
    try {
      for (const type of HS_TYPES) {
        const d = await tnt.ikariam.do.highscore.search(rec.name, type);
        if (d) {
          ok++;
          tnt.core.bus.emit("ikariam:highscore.seen", d, "playerTracker");
        }
        (rec.hsCat || (rec.hsCat = {}))[type] = Date.now();
        hsNow.n++;
        pt.hsRun = { name: rec.name, pk: rk(rec), at: Date.now() };
        save();
        try {
          rerender();
        } catch (e) {
        }
        await new Promise((r) => setTimeout(r, 3e3));
      }
      rec.hsScanAt = Date.now();
      rec.hsRetried = false;
      rec.hsTryAt = 0;
      hsLog(pt, `${rec.name}: ${ok} lists (refresh icon)`);
    } catch (e) {
      hsLog(pt, `${rec.name}: refresh stopped, ${e && e.message}`);
    }
    pt.hsRun = null;
    hsNow = null;
    hsAutoBusy = false;
    save();
    try {
      rerender();
    } catch (e) {
    }
  }
  var ikaBusy = null;
  var ikaMsg = "";
  var IKA_WAIT = 3 * 3600 * 1e3;
  var waitText = (ms) => {
    const m = Math.ceil(ms / 6e4);
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
  };
  async function fetchIkaMap(rec) {
    const ctx = await ikaCtx();
    if (ctx.error) {
      ikaMsg = ctx.error;
      rerender();
      return;
    }
    const left = rec.ikaMap ? IKA_WAIT - (Date.now() - rec.ikaMap.at) : 0;
    if (left > 0) {
      ikaMsg = `Online data was fetched ${ago(rec.ikaMap.at)} ago: next update in ${waitText(left)}.`;
      rerender();
      return;
    }
    ikaBusy = rec.name;
    ikaMsg = "";
    rerender();
    try {
      const info = parseInfo(await ikaGet(infoUrl(rec.name, ctx)));
      const hist = parseGrowth(await ikaGet(donateUrl(rec.name, ctx)));
      if (!info && !hist) ikaMsg = "No online data for this name.";
      else {
        rec.ikaMap = { at: Date.now(), ...info || {}, donate: (hist || []).map((x) => [x.t, x.p]).slice(-120) };
        save();
      }
    } catch (e) {
      ikaMsg = `Online data failed: ${e && e.message}`;
    }
    ikaBusy = null;
    rerender();
  }
  function ikaBox(rec) {
    if (!ikaOn()) return "";
    const m = rec.ikaMap, busy = ikaBusy === rec.name;
    const btn = `<span style="color:${COLOR.dim}">${busy ? "Updating online data..." : m && m.at ? `Online data read ${ago(m.at)} ago` : "Online data not read yet"}</span>`;
    let body = "";
    if (m) {
      const donate = "";
      const towns = (m.towns || []).length ? `<h4>Towns: ${m.towns.length}</h4><table><tr><th>Town</th><th>Coords</th><th>Level</th><th>Wood</th><th>Luxury</th></tr>${m.towns.map((t) => `<tr><td>${esc4(t.name)}</td><td>${esc4(t.coords)}</td><td>${fmt2(t.level)}</td><td>${fmt2(t.wood)}</td><td>${GOODS2[t.good] ? `<img src="/cdn/all/both/resources/icon_${GOODS2[t.good]}.png" alt="" style="height:14px;vertical-align:middle" onerror="this.remove()"> ` : ""}${fmt2(t.lux)}</td></tr>`).join("")}</table>
          <div>Total town levels <b>${fmt2(m.towns.reduce((a, t) => a + (t.level || 0), 0))}</b>${(m.alliances || []).length ? `. Alliance history: ${m.alliances.map(esc4).join(", ")}` : ""}</div>` : "";
      body = `${donate}${towns}<div style="font-size:10.5px;color:${COLOR.dim}">Fetched ${ago(m.at)} ago from an online source (data may lag the game).</div>`;
    }
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>Online data</h3><div class="content" style="padding:4px 8px;">
      <div>${btn} <span style="color:${COLOR.dim};font-size:10.5px">Updated automatically once a day (5 players per call).</span></div>${ikaMsg ? `<div style="color:#c0392b">${esc4(ikaMsg)}</div>` : ""}${body}
    </div></div>`;
  }
  var mapBusy = false;
  var mapMsg = "";
  var mapIslands = null;
  var mapSel = null;
  var mapDownAt = null;
  var MAP_FULL = 100 * 7 + 8;
  var mapVb = { x: -4, y: -4, w: MAP_FULL };
  var mapVbText = () => `${mapVb.x} ${mapVb.y} ${mapVb.w} ${mapVb.w}`;
  async function loadWorldMap() {
    var _a;
    const ctx = await ikaCtx();
    if (ctx.error) {
      mapMsg = ctx.error;
      rerender();
      return;
    }
    const wl = (tnt.data.storage.playerTracker || {}).world;
    if (wl && Date.now() - wl.at < IKA_WAIT) {
      mapMsg = `World data was loaded ${ago(wl.at)} ago: next update in ${waitText(IKA_WAIT - (Date.now() - wl.at))}.`;
      rerender();
      return;
    }
    mapBusy = true;
    mapMsg = "";
    rerender();
    try {
      const names2 = new Set(Object.values(db()).map((r) => r.name.toLowerCase()));
      const w = parseWorld(await ikaGet(worldUrl(ctx)), names2);
      if (!w) mapMsg = "No online world data.";
      else {
        mapIslands = w.islands;
        const root = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
        root.world = { at: Date.now(), occupied: w.occupied, towns: w.towns };
        save();
      }
    } catch (e) {
      mapMsg = `Online data failed: ${e && e.message}`;
    }
    mapBusy = false;
    rerender();
  }
  function mapSetView(svg, nx, ny, nw) {
    nw = Math.max(40, Math.min(MAP_FULL, nw));
    nx = Math.max(-4, Math.min(-4 + MAP_FULL - nw, nx));
    ny = Math.max(-4, Math.min(-4 + MAP_FULL - nw, ny));
    mapVb = { x: nx, y: ny, w: nw };
    svg.setAttribute("viewBox", mapVbText());
  }
  function mapZoomAt(svg, factor, fx = 0.5, fy = 0.5) {
    const nw = Math.max(40, Math.min(MAP_FULL, mapVb.w / factor));
    mapSetView(svg, mapVb.x + (mapVb.w - nw) * fx, mapVb.y + (mapVb.w - nw) * fy, nw);
  }
  var mapDrag = null;
  function onMapWheel(e) {
    const svg = e.target && e.target.closest && e.target.closest(".tntMapSvg");
    if (!svg || !e.ctrlKey) return;
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    mapZoomAt(svg, e.deltaY < 0 ? 1.25 : 0.8, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }
  function onMapMouse(e) {
    if (e.type === "mousedown") {
      const svg = e.target && e.target.closest && e.target.closest(".tntMapSvg");
      if (!svg || e.button !== 0) return;
      e.preventDefault();
      mapDrag = { svg, x: e.clientX, y: e.clientY, vb: { ...mapVb } };
      mapDownAt = { x: e.clientX, y: e.clientY };
    } else if (e.type === "mousemove" && mapDrag) {
      const r = mapDrag.svg.getBoundingClientRect(), k = mapDrag.vb.w / r.width;
      mapSetView(mapDrag.svg, mapDrag.vb.x - (e.clientX - mapDrag.x) * k, mapDrag.vb.y - (e.clientY - mapDrag.y) * k, mapDrag.vb.w);
    } else if (e.type === "mouseup") mapDrag = null;
  }
  function mapLegend(w, own, recs) {
    const sw = (css2, text2, extra = "") => `<div style="display:flex;align-items:center;gap:6px;margin:2px 0"><span style="display:inline-block;flex:none;width:11px;height:11px;box-sizing:border-box;${css2}"></span><span>${text2}${extra}</span></div>`;
    const byState = {};
    w.towns.forEach((t) => {
      const r = find(t.pn), st = r ? stateOf(r) : "?";
      byState[st] = (byState[st] || 0) + 1;
    });
    const rows2 = Object.values(recs).map((r) => ({ r, n: w.towns.filter((t) => t.pn === r.name.toLowerCase()).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
    return `<b>Legend</b>
      ${sw("background:#bcd9f2", "Island with players")}${sw("border:2px solid #1b8f1b;border-radius:50%", `Your towns (${own.length})`)}
      <div style="margin-top:4px;color:${COLOR.dim}">Followed players' towns</div>
      ${["friend", "neutral", "enemy", "?"].map((k) => sw(`background:${STATE_STYLE[k].c};border:1px solid #000`, k === "?" ? "status not set" : STATE_STYLE[k].t, ` <span style="color:${COLOR.dim}">${byState[k] || 0}</span>`)).join("")}
      ${rows2.length ? `<div style="margin-top:4px;color:${COLOR.dim}">Players on the map</div>${rows2.map(({ r, n: n2 }) => sw(`background:${STATE_STYLE[stateOf(r)].c};border:1px solid #000`, `<a class="tntPtGo" data-go-player="${esc4(rk(r))}">${esc4(r.name)}</a>${r.allyTag ? ` <span style="color:${COLOR.dim}">[${esc4(r.allyTag)}]</span>` : ""}`, ` <span style="color:${COLOR.dim}">${n2}</span>`)).join("")}` : ""}
      <div style="margin-top:6px;color:${COLOR.dim}">World data loaded ${ago(w.at)} ago (may lag the game). Click an island for its players. Change a player's status in the player view to recolour.</div>`;
  }
  function mapIsland(n2, w, own, recs) {
    const x = Math.floor(n2 / 100), y = n2 % 100;
    const mine = own.filter((o) => o.x === x && o.y === y);
    const full = mapIslands && mapIslands[n2];
    const fromSaved = w.towns.filter((t) => t.x === x && t.y === y).map((t) => [t.pn, t.cn, t.l, t.a, ""]);
    const list = full || fromSaved;
    const byPlayer = /* @__PURE__ */ new Map();
    list.forEach(([pn, cn, l, a, st]) => {
      const k = pn.toLowerCase();
      const o = byPlayer.get(k) || { pn, a, towns: [] };
      o.towns.push({ cn, l });
      byPlayer.set(k, o);
    });
    const ownCity = Object.values(tnt.data.storage.city || {}).find((c) => c && c.islandId && mine.length && new RegExp(`\\[?${x}\\s*:\\s*${y}\\]?`).test(String(c.cityIslandCoords || "")));
    const players = [...byPlayer.values()].sort((a, b) => b.towns.length - a.towns.length);
    return `<div style="display:flex;justify-content:space-between;align-items:center"><b>Island [${x}:${y}]</b><input type="button" class="button tntMapClear" value="Legend" /></div>
      ${mine.length ? `<div style="color:#1b8f1b">Your towns here: ${mine.map((o) => esc4(o.name)).join(", ")}${ownCity ? ` <a class="tntPtGo" data-go-idash="${ownCity.islandId}">island dashboard</a>` : ""}</div>` : ""}
      ${!full && w ? `<div style="color:${COLOR.dim};margin:2px 0">${mapIslands ? "" : 'Only followed players shown: press "Reload world data" to see everyone on the island.'}</div>` : ""}
      ${players.length ? players.map((p) => {
      const r = find(p.pn);
      const c = r ? STATE_STYLE[stateOf(r)].c : "#999";
      return `<div style="margin:3px 0;padding-left:6px;border-left:4px solid ${c}"><b>${r ? `<a class="tntPtGo" data-go-player="${esc4(rk(r))}">${esc4(r.name)}</a>` : esc4(p.pn)}</b>${p.a ? ` <span style="color:${COLOR.dim}">[${esc4(p.a)}]</span>` : ""}${r ? ` <span style="color:${c}">${STATE_STYLE[stateOf(r)].t}</span>` : ""}<div style="color:${COLOR.dim}">${p.towns.map((t) => `${esc4(t.cn)} L${t.l ?? "?"}`).join(", ")}</div></div>`;
    }).join("") : '<div style="color:' + COLOR.dim + '">Nobody known on this island.</div>'}`;
  }
  function mapView() {
    const root = tnt.data.storage.playerTracker || {}, w = root.world, recs = db();
    const own = [];
    Object.values(tnt.data.storage.city || {}).forEach((c) => {
      const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || ""));
      if (m) own.push({ x: +m[1], y: +m[2], name: c.name || "" });
    });
    const C2 = 7;
    let svg = "";
    if (w) {
      const occ = w.occupied.map((n2) => `<rect x="${Math.floor(n2 / 100) * C2}" y="${n2 % 100 * C2}" width="${C2 - 1}" height="${C2 - 1}" fill="#bcd9f2"/>`).join("");
      const axis = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((n2) => `<text x="${n2 * C2}" y="-1" font-size="6" fill="#8a7a5a" text-anchor="middle">${n2}</text><text x="-1" y="${n2 * C2 + 2}" font-size="6" fill="#8a7a5a" text-anchor="end">${n2}</text>`).join("");
      const sel2 = mapSel != null ? `<rect x="${Math.floor(mapSel / 100) * C2 - 1.5}" y="${mapSel % 100 * C2 - 1.5}" width="${C2 + 2}" height="${C2 + 2}" fill="none" stroke="#e08a00" stroke-width="1.6"/>` : "";
      const col = (r) => r ? STATE_STYLE[stateOf(r)].c : "#888";
      const dots = w.towns.map((t) => {
        const r = find(t.pn);
        return `<rect x="${t.x * C2 - 1}" y="${t.y * C2 - 1}" width="${C2 + 1}" height="${C2 + 1}" fill="${col(r)}" stroke="#000" stroke-width=".6"><title>${esc4(r ? r.name : t.pn)}: ${esc4(t.cn)} L${t.l ?? "?"} [${t.x}:${t.y}]${t.a ? " " + esc4(t.a) : ""}</title></rect>`;
      }).join("");
      const mine = own.map((o) => `<circle cx="${o.x * C2 + C2 / 2}" cy="${o.y * C2 + C2 / 2}" r="${C2}" fill="none" stroke="#1b8f1b" stroke-width="1.6"><title>Your town ${esc4(o.name)} [${o.x}:${o.y}]</title></circle>`).join("");
      svg = `<svg class="tntMapSvg" viewBox="${mapVbText()}" style="width:min(100%,calc(100vh - 215px));aspect-ratio:1/1;background:#f3ead0;border:1px solid #d9c98f;display:block;margin:2px auto;cursor:grab;touch-action:none">${occ}${axis}${sel2}${mine}${dots}</svg>
          `;
    }
    const wait = w && Date.now() - w.at < IKA_WAIT;
    const tools = `<span style="color:${COLOR.dim};font-size:10.5px">${mapBusy ? "Loading world data..." : w ? `World data ${ago(w.at)} old (updated automatically once a day)` : "World data has not been read yet: it is loaded automatically."}</span>${w ? ` <input type="button" class="button tntMapZoom" data-zoom="1.6" value="+" title="Zoom in (or Ctrl + mouse wheel)" /> <input type="button" class="button tntMapZoom" data-zoom="0.625" value="-" title="Zoom out" /> <input type="button" class="button tntMapZoom" data-zoom="0" value="Reset" /> <span style="color:${COLOR.dim};font-size:10.5px" title="Ctrl + wheel zooms at the cursor, drag moves the map, click an island for its players">Ctrl+wheel zoom, drag, click island</span>` : ""}`;
    return `<div class="tntPt" style="margin:0 0 3px;display:flex;flex-wrap:nowrap;gap:6px;align-items:center"><input type="button" class="button tntPtBack" value="\u25C0 Intelligence Center" />${tools}</div>${mapMsg ? `<div style="color:#c0392b">${esc4(mapMsg)}</div>` : ""}${w && !sideBroken ? svg : w ? `<div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1;min-width:0">${svg}</div><div style="width:240px;flex:none;box-sizing:border-box;font-size:11px;padding:6px 8px;border:1px solid #d9c98f;background:#fff9">${mapSel != null ? mapIsland(mapSel, w, own, recs) : mapLegend(w, own, recs)}</div></div>` : ""}`;
  }
  function playerDetail(rec) {
    const rt = donorRating(rec), st = stateOf(rec);
    const stateBtns = ["?", "friend", "neutral", "enemy"].map((k) => {
      const c = STATE_STYLE[k], on = st === k;
      return `<span class="tntIcSetState" data-set-state="${k}" data-state-name="${esc4(rk(rec))}" title="${on ? "Selected: " : "Set to "}${c.t}" style="display:inline-block;padding:0 8px;border:1px solid ${c.c};border-radius:8px;font-size:11px;line-height:16px;cursor:pointer;white-space:nowrap;color:${on ? "#fff" : c.c};background:${on ? c.c : c.bg};font-weight:${on ? "bold" : "normal"};opacity:${on ? 1 : 0.6};${on ? "box-shadow:0 0 0 1px #fff inset;" : ""}">${on ? "&#10003; " : ""}${c.t}</span>`;
    }).join(" ");
    const why = rt.mines.length ? rt.mines.map((m) => {
      const l = ratingLabel(m.ratio, m.actual);
      return `<div style="display:flex;gap:6px;align-items:center"><span style="width:22px">${goodIcon(m.d)}</span><span style="width:150px;white-space:nowrap">${m.d.islandId ? `<a class="tntPtGo" data-go-idash="${m.d.islandId}" title="Open the island page">${esc4(m.d.islandName || "island " + m.d.islandId)}</a>` : esc4(m.d.islandName || "island " + m.d.islandId)}</span><span style="flex:1">${gauge({ ratio: m.ratio, actual: m.actual, expected: m.expected, ...l }, false)}</span></div>`;
    }).join("") : "";
    const none = rt.unrated.map((m) => {
      const amt = m.d.amount || 0;
      const bar3 = m.d.workers ? `<span style="color:${COLOR.dim}">not rated yet (open the mine again)</span>` : zoneBar({ pct: m.d.total > 0 ? Math.min(100, amt / m.d.total * 100) : 0, zones: [{ to: 100, color: amt > 0 ? KIND_COLOR2.great : KIND_COLOR2.none }], label: `Donated ${fmt2(amt)}`, right: `of ${fmt2(m.d.total || 0)} on the island` });
      return `<div style="display:flex;gap:6px;align-items:center"><span style="width:22px">${goodIcon(m.d)}</span><span style="width:150px;white-space:nowrap">${m.d.islandId ? `<a class="tntPtGo" data-go-idash="${m.d.islandId}" title="Open the island page">${esc4(m.d.islandName || "island " + m.d.islandId)}</a>` : esc4(m.d.islandName || "island " + m.d.islandId)}</span><span style="flex:1">${bar3}</span></div>`;
    }).join("");
    return `${crumbs(esc4(rec.name))}${frameOn("icPl_graph") ? donationGraph(Object.values(db()), false, rec.name) : ""}${!frameOn("icPl_status") ? "" : `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>Status and donor rating</h3><div class="content" style="padding:4px 8px;">
      <div>Status: ${stateBtns}</div>
      <h4>Donor rating <span style="font-weight:normal;color:${COLOR.dim}">(donated against the share his workers ask for)</span></h4>${why}${none}${rt.mines.length > 1 ? `<div style="border-top:1px solid ${COLOR.dim};margin:5px 0 3px;padding-top:3px"><div style="font-size:10.5px;font-weight:bold;color:#542C0F">Total, all islands</div>${gauge(rt, false)}</div>` : gauge(rt, false)}
      <div style="font-size:10.5px;color:${COLOR.dim}">Each mine's donations are shared out by workers: a player with 20% of the workers is expected to give about 20% of what is donated. The rating is what he gave divided by that, over all mines seen. Below 0.35x is poor, below 0.8x low, up to 1.2x fair, above that generous. Worker numbers are the ones shown when we last saw the mine.</div>
    </div></div>`}${frameOn("icPl_battles") ? battleBoxFor(withPlayer(bstore(), [rec.name, ...rec.aliases || []], ownTownNames()), "Battles with this player") : ""}${frameOn("icPl_online") ? ikaBox(rec) : ""}${box(rec)}`;
  }
  var bstore = () => {
    var _a;
    const r = (_a = tnt.data.storage).battles || (_a.battles = { battles: {} });
    r.battles || (r.battles = {});
    let n2 = cleanup(r);
    n2 += prune(r, Number(opt("icBattleKeepDays", 365)));
    if (n2) save();
    return r;
  };
  var ownTownNames = () => Object.values(tnt.data.storage.city || {}).map((c) => c && c.name).filter(Boolean);
  var OUT_STYLE = { won: ["Won", "#1d7a1d"], lost: ["Lost", "#b52a2a"], draw: ["Draw", "#5d6670"], missing: ["Missing", "#b52a2a"], "?": ["?", "#8a7a5a"] };
  var outChip = (b) => {
    const o = OUT_STYLE[outcomeOf(b, ownTownNames())];
    return `<b style="color:${o[1]}">${o[0]}</b>`;
  };
  var playerLinkName = (name) => name && find(name) ? `<a class="tntPtGo" data-go-player="${esc4(rk(find(name)))}" style="color:#542C0F;font-weight:bold">${esc4(name)}</a>` : esc4(name || "?");
  var battleRow = (b) => `<tr class="tntBtRow" data-go-battle="${esc4(b.key)}" style="cursor:pointer"><td title="${when(b.at)}">${esc4(b.date || "")}</td><td>${esc4(b.kind || b.listType || "")}</td><td>${b.x != null ? luxOfCoords(b.x, b.y) : ""}${esc4(b.town)}${b.x != null ? ` [${b.x}:${b.y}]` : ""}</td><td>${playerLinkName(opponent(b, ownTownNames()))}</td><td class="r">${b.rounds || ""}</td><td>${outChip(b)}</td><td class="r">${lootTotal(b) ? fmt2(lootTotal(b)) : ""}</td></tr>`;
  var battleTable = (list) => `<table><colgroup><col style="width:20%"><col style="width:9%"><col style="width:20%"><col style="width:20%"><col style="width:8%"><col style="width:13%"><col style="width:10%"></colgroup><tr><th>Date</th><th>Type</th><th>Town</th><th>Against</th><th class="r">Rounds</th><th>Result</th><th class="r">Loot</th></tr>${list.map(battleRow).join("")}</table>`;
  var tallyText = (t) => `<b style="color:#1d7a1d">Won ${t.won}</b> &nbsp; <b style="color:#b52a2a">Lost ${t.lost}</b> &nbsp; <b style="color:#5d6670">Draw ${t.draw}</b> &nbsp; <b style="color:#b52a2a">Missing ${t.missing}</b>${t["?"] ? ` &nbsp; <span style="color:${COLOR.dim}">${t["?"]} not yet read in detail</span>` : ""}`;
  var battleFilter = "all";
  function battlesView() {
    const all = sorted(bstore()), own = ownTownNames();
    const list = battleFilter === "all" ? all : all.filter((b) => outcomeOf(b, own) === battleFilter);
    const chips = ["all", "won", "lost", "draw", "missing"].map((f) => `<input type="button" class="button tntBtFilter" data-bt-filter="${f}" value="${f === "all" ? "All" : OUT_STYLE[f][0]}" style="${battleFilter === f ? "outline:2px solid #b8860b" : ""}" />`).join(" ");
    return `${crumbs("Battles")}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Battles</h3><div class="content" style="padding:4px 8px;">
      <div>${tallyText(tally(all, own))}</div>${lootLine(all)}<div style="margin:4px 0">${chips}</div>
      ${list.length ? `<div style="max-height:420px;overflow:auto">${battleTable(list)}</div>` : "<div>No battle stored yet. Open the Military window (Combat reports tab) and the list is stored. Open a report to store its details.</div>"}
      <div style="font-size:10.5px;color:${COLOR.dim};margin-top:4px">Stored when the game shows the Combat reports list or a report: no extra requests. The game keeps only a limited number of reports, TNT keeps ours.</div>
    </div></div>`;
  }
  var unitKey = (n2) => String(n2 || "").toLowerCase().replace(/\bs\d{3}\b/g, "").replace(/[^a-z]/g, "");
  var unitOf = (name) => {
    const k = unitKey(name);
    return k ? [...TNT_FLEET_UNITS, ...TNT_ARMY_UNITS].find((u) => unitKey(u.name) === k || unitKey(u.key) === k) : null;
  };
  var battleRound = {};
  function battleField(b, key2) {
    const sea = b.kind !== "land", bg = sea ? "linear-gradient(#5fb4d9,#3f95c6)" : "linear-gradient(#a9c77a,#7fa457)";
    const rounds = [.../* @__PURE__ */ new Set([...(b.outcome || []).map((o) => o.round), ...Object.entries(b.detail || {}).filter(([, d]) => d && d.grid).map(([r]) => Number(r))])].sort((x, y) => x - y);
    const cur = rounds.includes(battleRound[key2]) ? battleRound[key2] : rounds[rounds.length - 1];
    const ix = rounds.indexOf(cur);
    const arrow = (r, ch) => `<a ${r === void 0 ? 'style="opacity:.35;cursor:default"' : `class="tntPtGo" data-bt-round="${r}" title="Round ${r}" style="cursor:pointer"`}><span class="tntPage ${ch === "prev" ? "tntPagePrev" : "tntPageNext"}"></span></a>`;
    const head = (rd) => `<h4>${rounds.length > 1 ? arrow(rounds[ix - 1], "prev") : ""} Round ${rd}${b.rounds ? ` / ${b.rounds}` : ""} ${rounds.length > 1 ? arrow(rounds[ix + 1], "next") : ""}</h4>`;
    return rounds.filter((rd) => rd === cur).map((rd) => {
      const rows2 = b.outcome.filter((o) => o.round === rd);
      const sideRow = (o) => {
        const tiles = (o.cells || []).map((c) => {
          if (!c) return "";
          const u = unitOf(c.type), pic = u && u.icon ? `<img src="${u.icon}" alt="" title="${esc4(c.type)}" style="height:36px;width:auto;display:block;margin:0 auto" onerror="this.replaceWith(document.createTextNode('${esc4(c.type).replace(/'/g, "")}'))">` : `<div style="font-size:10px;height:36px;line-height:12px;overflow:hidden">${esc4(c.type)}</div>`;
          return `<div style="min-width:56px;text-align:center;margin:0 3px;padding:2px;border-radius:4px;background:rgba(255,255,255,.28)">${pic}<div style="font-size:11px;font-weight:bold;color:#000">${fmt2(c.units)} <span style="color:${c.lost ? "#b52a2a" : "#355"}">(-${fmt2(c.lost)})</span></div></div>`;
        }).join("");
        return `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;min-height:56px;padding:4px 0">${tiles || '<span style="color:#fff">no units</span>'}</div>`;
      };
      const group = (side3) => rows2.filter((o) => o.side === side3).map(sideRow).join("");
      const dr = b.detail && b.detail[rd];
      const gr = dr && dr.grid ? unpackGrid(dr.grid, bstore().layouts || {}) : null;
      if (gr) return `${head(rd)}<div id="militaryAdvisorDetailedReportView" class="tntGameGrid" style="display:inline-block">${gridHtml(gr)}</div>`;
      return `${head(rd)}<div style="border:1px solid #6a8fa5;border-radius:4px;overflow:hidden;background:${bg}"><div style="padding:1px 8px;font-size:11px;font-weight:bold;color:#fff;background:rgba(0,0,0,.28)">Attacker ${esc4((b.attacker || {}).name || "")}</div>${group("attacker")}<div style="height:2px;background:rgba(255,255,255,.6)"></div>${group("defender")}<div style="padding:1px 8px;font-size:11px;font-weight:bold;color:#fff;background:rgba(0,0,0,.28)">Defender ${esc4((b.defender || {}).name || "")}</div></div>`;
    }).join("");
  }
  function battleDetail(k) {
    const b = bstore().battles[k], own = ownTownNames();
    if (!b) return battlesView();
    const sd = (s) => s ? `${playerLinkName(s.name)}${s.tag ? ` [${esc4(s.tag)}]` : ""}${s.town ? ` from ${luxOfTownName(s.town)}${esc4(s.town)}` : ""}` : "?";
    const rounds = [...new Set((b.outcome || []).map((o) => o.round))];
    const out = rounds.map((rd) => [...new Set(b.outcome.filter((o) => o.round === rd).map((o) => o.group || 0))].map((g, gi) => {
      const rows2 = b.outcome.filter((o) => o.round === rd && (o.group || 0) === g);
      const types = rows2.reduce((m, o) => ((o.cells || []).forEach((c, i) => {
        if (c && !m[i]) m[i] = c.type;
      }), m), []);
      return `${gi === 0 ? `<h4>Outcome of round ${rd} <span style="font-weight:normal;color:${COLOR.dim}">(units, lost in brackets)</span></h4>` : ""}<table><tr><th>Side</th>${types.map((t) => `<th class="r">${esc4(t || "")}</th>`).join("")}</tr>${rows2.map((o) => `<tr><td>${esc4(o.name)}</td>${types.map((_, i) => {
        const c = (o.cells || [])[i];
        return `<td class="r">${c ? `${fmt2(c.units)} <span style="color:${c.lost ? "#b52a2a" : COLOR.dim}">(-${fmt2(c.lost)})</span>` : "-"}</td>`;
      }).join("")}</tr>`).join("")}</table>`;
    }).join("")).join("");
    const loot = (b.loot || []).length ? `<h4>Loot</h4><div>${b.loot.map((l) => `<b>${fmt2(l.amount)}</b> ${esc4(l.res || "(resource not recognised)")}`).join(" &nbsp; ")}</div>` : "";
    return `${crumbs('<a class="tntPtGo" data-go-battles="1" style="color:#542C0F">Battles</a>', esc4(b.title || `Battle at ${b.town}`))}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>${esc4(b.title || "Battle at " + b.town)}</h3><div class="content" style="padding:4px 8px;">
      <div style="float:right"><label style="cursor:pointer" title="Battles older than the keep time (365 days) are removed by TNT, unless kept"><input type="checkbox" data-bt-keep="${esc4(k)}"${b.keep ? " checked" : ""}> Keep this battle</label></div>
      <div>${outChip(b)} &nbsp; ${esc4(b.date)} ${b.rounds ? `&middot; ${b.rounds} round${b.rounds === 1 ? "" : "s"}` : ""} ${b.kind ? `&middot; ${esc4(b.kind)} battle` : ""} &middot; ${b.x != null ? luxOfCoords(b.x, b.y) : ""}${esc4(b.town)}${b.x != null ? ` [${b.x}:${b.y}]` : ""}</div>
      ${b.missing ? '<div style="color:#b52a2a;margin-top:4px">Your troops have been reported missing. The game gives no detail.</div>' : ""}
      ${b.attacker || b.defender ? `<div style="margin-top:4px">Attacker: ${sd(b.attacker)}<br>Defender: ${sd(b.defender)}</div>` : ""}
      ${b.winners || b.losers ? `<div style="margin-top:4px"><b style="color:#1d7a1d">Winners:</b> ${esc4(b.winners)} &nbsp; <b style="color:#b52a2a">Losers:</b> ${esc4(b.losers)}</div>` : ""}
      ${(b.result || []).length ? `<div style="margin-top:4px;color:${COLOR.dim}">${b.result.map(esc4).join("<br>")}</div>` : ""}
      ${(b.outcome || []).length || Object.values(b.detail || {}).some((d) => d && d.grid) ? battleField(b, k) : ""}
      <details open style="margin-top:6px"><summary style="cursor:pointer;color:#542C0F">Numbers as tables</summary>${out}</details>
      ${loot}
      ${b.detail ? `<h4>Rounds <span style="font-weight:normal;color:${COLOR.dim}">(units, losses and morale of both sides, from the detailed report)</span></h4>${Object.entries(b.detail).map(([r, d]) => `<div style="margin-bottom:6px"><b>Round ${r}</b>${d.at ? ` <span style="color:${COLOR.dim}">${esc4(new Date(d.at).toLocaleTimeString("en-GB"))}</span>` : ""}${[["Attacker", b.attacker, d], ["Defender", b.defender, d.def]].map(([lab, sd_, x]) => !x || x.units == null ? "" : `<div style="display:flex;gap:6px;align-items:center"><span style="width:150px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis" title="${lab}">${esc4(sd_ ? sd_.name : lab)}</span><span style="width:110px">${fmt2(x.units)} <span style="color:#b52a2a">(-${fmt2(x.lost)})</span></span><span style="flex:1">${x.morale != null ? bar({ pct: x.morale, label: `Morale ${x.morale}%`, kind: x.morale >= 70 ? "ok" : x.morale >= 40 ? "warn" : "bad" }) : ""}</span></div>`).join("")}</div>`).join("")}` : ""}
      ${!b.detailSeen && !b.missing ? `<div style="margin-top:4px;color:${COLOR.dim}">Only the list row is stored. Open this report in the Military window to store its details.</div>` : ""}
    </div></div>`;
  }
  var battleBusy = false;
  var lastMilitary = null;
  var BT_GAP = 15e3;
  var BT_MIN_RUN = 5 * 6e4;
  var BT_DAY = 24 * 36e5;
  async function battleAuto(why) {
    const st = bstore();
    if (battleBusy || tnt.settings.get("icAutoBattles", true) === false || Date.now() - (st.autoAt || 0) < BT_MIN_RUN) return;
    const api2 = tnt.ikariam.do && tnt.ikariam.do.battles;
    if (!api2) return;
    battleBusy = true;
    st.autoAt = Date.now();
    const log = (m) => {
      (st.autoLog || (st.autoLog = [])).push(`${(/* @__PURE__ */ new Date()).toTimeString().slice(0, 8)} ${m}`);
      if (st.autoLog.length > 14) st.autoLog.shift();
    };
    try {
      const ok = await api2.list();
      const todo = sorted(st).filter((b) => b.id && !b.detailSeen).slice(0, Math.max(1, Number(opt("icBattleMax", 12)) || 12));
      log(`${why}: list ${ok ? "read" : "FAILED"}, ${todo.length} report${todo.length === 1 ? "" : "s"} to read`);
      if (!ok) {
        try {
          log(`reply: ${JSON.stringify(api2.last && api2.last()).slice(0, 400)}`);
        } catch (e) {
        }
      }
      let n2 = 0;
      for (const b of todo) {
        await new Promise((r) => setTimeout(r, BT_GAP));
        if (await api2.report(b.id)) n2++;
      }
      if (todo.length) log(`read ${n2} of ${todo.length}`);
      if (api2.round) {
        const need2 = sorted(st).filter((b) => b.id && !b.missing && b.rounds > 0).flatMap((b) => Array.from({ length: Math.min(b.rounds, 12) }, (_, i) => [b.id, i + 1]).filter(([, r]) => !b.detail?.[r]?.grid)).slice(0, 12);
        let g = 0;
        for (const [id, r] of need2) {
          await new Promise((res) => setTimeout(res, BT_GAP));
          if (await api2.round(id, r)) g++;
        }
        if (need2.length) log(`grids: read ${g} of ${need2.length} rounds`);
      }
      if (ok) st.autoOkAt = Date.now();
    } catch (e) {
      log(`error ${e && e.message}`);
    } finally {
      battleBusy = false;
      save();
    }
  }
  var roundBusy = false;
  async function fetchRoundsOf(key2) {
    const b = bstore().battles[key2], api2 = tnt.ikariam.do && tnt.ikariam.do.battles;
    if (roundBusy || !b || !b.id || b.missing || !(b.rounds > 0) || !api2 || !api2.round) return;
    const need2 = Array.from({ length: Math.min(b.rounds, 12) }, (_, i) => i + 1).filter((r) => !b.detail?.[r]?.grid);
    if (!need2.length) return;
    roundBusy = true;
    try {
      for (const r of need2) {
        if (await api2.round(b.id, r)) {
          save();
          if (nav.v === "battle" && nav.key === key2) rerender();
        }
        await new Promise((res) => setTimeout(res, 3e3));
      }
    } catch (e) {
    } finally {
      roundBusy = false;
    }
  }
  var LOOT_ICON = { wood: "wood", wine: "wine", marble: "marble", crystal: "glass", sulfur: "sulfur", gold: "gold" };
  var lootChips = (m) => Object.entries(m).map(([r, n2]) => `<span style="white-space:nowrap;margin-right:8px"><img src="/cdn/all/both/resources/icon_${LOOT_ICON[r] || r}.png" alt="" title="${esc4(r)}" style="height:16px;vertical-align:middle" onerror="this.remove()"> <b>${fmt2(n2)}</b> ${esc4(r)}</span>`).join("");
  var lootLine = (list) => {
    const t = lootSplit(list, ownTownNames()), g = Object.keys(t.gained).length, l = Object.keys(t.lost).length;
    return g || l ? `<div style="margin:3px 0">${g ? `<b style="color:#1d7a1d">Looted:</b> ${lootChips(t.gained)}` : ""}${l ? ` &nbsp; <b style="color:#b52a2a">Lost to them:</b> ${lootChips(t.lost)}` : ""}</div>` : "";
  };
  var battleBoxFor = (list, title) => list.length ? `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>${title}</h3><div class="content" style="padding:4px 8px;"><div>${tallyText(tally(list, ownTownNames()))}</div>${lootLine(list)}<div style="max-height:200px;overflow:auto">${battleTable(list.slice(0, 20))}</div></div></div>` : "";
  var sstore = () => {
    var _a;
    return (_a = tnt.data.storage).spies || (_a.spies = { homes: {} });
  };
  var spiesAt = (townId) => Object.values(sstore().homes || {}).reduce((a, h) => a + (((h.missions || []).find((m) => m.targetId === Number(townId)) || {}).count || 0), 0);
  var spyTag = (townId) => {
    const n2 = spiesAt(townId);
    return n2 ? ` <span style="color:#1d6a9a;font-weight:normal" title="Your spies in this town (last seen in the Hideout or spy mission window)">spies ${n2}</span>` : "";
  };
  var spyResolved = null;
  var dashSpies = () => {
    var _a;
    const st = sstore(), ids = Object.keys(st.homes || {}).filter((id) => st.homes[id].at || (st.homes[id].missions || []).length);
    if (!ids.length) return foldBox("spies", "Spies", "", `<div style="color:${COLOR.dim}">Open the Hideout of one of your towns (and the spy mission window of a town) once, and TNT keeps where your spies are.</div>`);
    const names2 = {};
    let ownCount = 0, cityList2 = [];
    try {
      cityList2 = tnt.ikariam.get.city.list() || [];
      cityList2.forEach((c) => {
        names2[c.id] = c.name;
        if (c.own) ownCount++;
      });
    } catch (e) {
    }
    let isl = null;
    try {
      isl = tnt.ikariam.get.island.current();
    } catch (e) {
    }
    const sum2 = (k) => ids.reduce((a, id) => a + (Number(st.homes[id][k]) || 0), 0);
    const targets = {};
    for (const id of ids) for (const m of st.homes[id].missions || []) {
      const t = targets[_a = m.targetId] || (targets[_a] = { id: m.targetId, town: m.town, x: m.x, y: m.y, owner: "", ally: "", status: "", from: [], total: 0, at: 0 });
      t.town = t.town || m.town;
      if (m.x != null) {
        t.x = m.x;
        t.y = m.y;
      }
      if (m.owner) {
        t.owner = m.owner;
        t.ally = m.ally || t.ally;
      }
      if (m.status && m.at >= t.at) t.status = m.status;
      t.from.push({ id, name: names2[id] || `town ${id}`, n: m.count || 0 });
      t.total += m.count || 0;
      t.at = Math.max(t.at, m.at || 0);
    }
    Object.values(targets).forEach((t) => {
      const r = resolveSpyTarget({ targetId: t.id, town: t.town, x: t.x, y: t.y, owner: t.owner, ally: t.ally }, { cities: cityList2, island: isl, records: Object.values(db()) });
      if (!r.owner && r.occupied) {
        const b = sorted(bstore()).find((x) => x.town === (r.town || t.town) && opponent(x, ownTownNames()));
        const nm = b && opponent(b, ownTownNames());
        const rec = nm && find(nm);
        if (nm) {
          r.owner = nm;
          r.ownerId = rec ? rec.ownerId : null;
          r.ally = rec && rec.allyTag || r.ally;
        }
      }
      Object.assign(t, { town: r.town || t.town, x: r.x, y: r.y, owner: r.owner, ally: r.ally, ownerId: r.ownerId, mine: r.mine, occupied: r.occupied });
    });
    spyResolved = Object.values(targets).map((t) => `${t.id} ${t.town} owner="${t.owner || ""}" xy=${t.x}:${t.y}${t.occupied ? " occupied" : ""}`);
    const list = Object.values(targets).sort((a, b) => b.total - a.total || String(a.town).localeCompare(String(b.town)));
    const rows2 = list.map((t) => `<tr><td>${t.x != null ? luxOfCoords(t.x, t.y) : ""}<b>${esc4(t.town)}</b>${t.x != null ? ` <span style="color:${COLOR.dim}">[${t.x}:${t.y}]</span>` : ""}${t.occupied ? ` <span style="color:#b52a2a" title="A town you occupy; it still belongs to its owner">occupied by you</span>` : ""}</td><td>${t.owner ? find(t.owner) ? `<a class="tntPtGo" data-go-player="${esc4(rk(find(t.owner)))}">${esc4(t.owner)}</a>` : esc4(t.owner) : '<span style="color:' + COLOR.dim + '">?</span>'}${t.ally ? ` <span style="color:${COLOR.dim}">[${esc4(t.ally)}]</span>` : ""}</td><td class="r"><b>${fmt2(t.total)}</b></td><td>${t.from.sort((a, b) => b.n - a.n).map((f) => `${luxOfCity(f.id)}${esc4(f.name)} <b>${f.n}</b>`).join("<br>")}</td><td style="color:${COLOR.dim};white-space:normal">${esc4(t.status || "")}</td><td style="color:${COLOR.dim}">${ago(t.at)} ago</td></tr>`).join("");
    const body = list.length ? `<table class="tntFlex"><tr><th>Town</th><th>Owner</th><th class="r">Spies</th><th>Sent from</th><th>Status</th><th>Seen</th></tr>${rows2}</table>` : `<div style="color:${COLOR.dim}">None of your spies are in a foreign town (as last seen).</div>`;
    const oldest = Math.min(...ids.map((id) => st.homes[id].at || Date.now()));
    return foldBox("spies", "Spies abroad", `(${fmt2(list.length)} town${list.length === 1 ? "" : "s"}, ${fmt2(sum2("abroad"))} spies; at home ${fmt2(sum2("home"))} of ${fmt2(sum2("capacity"))})`, `${body}<div style="margin-top:3px;font-size:10.5px;color:${COLOR.dim}">Hideouts read: ${ids.length} of ${ownCount || "?"} towns, oldest ${ago(oldest)} ago. Open a Hideout or a mission window to refresh.</div>`);
  };
  var dashBattles = () => {
    const all = sorted(bstore());
    return all.length ? foldBox("battles", "Latest battles", '(click a row for the report, <a class="tntPtGo" data-go-battles="1" style="color:#542C0F">all battles</a>)', `<div>${tallyText(tally(all, ownTownNames()))}</div>${lootLine(all)}${battleTable(all.slice(0, 5))}`) : "";
  };
  function panelHtml() {
    const recs = Object.values(db());
    if (nav.v === "map" && ikaOn()) return `${STYLE}${mapView()}`;
    if (nav.v === "messages") return `${STYLE}${messagesView()}`;
    if (nav.v === "graphs") return `${STYLE}${graphsView()}`;
    if (nav.v === "battles") return `${STYLE}${battlesView()}`;
    if (nav.v === "battle") return `${STYLE}${battleDetail(nav.key)}`;
    if (nav.v === "island") return `${STYLE}${islandDashboard(recs, nav.id)}`;
    if (nav.v === "player") {
      const rec = navRec();
      if (rec) return `${STYLE}<div class="tntPlayers" style="width:100%">${playerDetail(rec)}</div>`;
      nav = { v: "dash" };
    }
    return `${STYLE}${dashboard(recs)}`;
  }
  function optionsHtml() {
    return `<div class="tntBox"><div class="content" style="padding:6px 8px;">The player tracker, spy and donation data are in the <a class="tntPtGo" data-open-ic="1">Intelligence Center</a> (the eye button next to Refresh in the TNT panel).</div></div>`;
  }
  var sideBroken = false;
  var mapOwn = () => {
    const own = [];
    Object.values(tnt.data.storage.city || {}).forEach((c) => {
      const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || ""));
      if (m) own.push({ x: +m[1], y: +m[2], name: c.name || "" });
    });
    return own;
  };
  var sideKind = () => nav.v === "map" && !!(tnt.data.storage.playerTracker || {}).world ? "map" : nav.v === "graphs" ? "graphs" : "nav";
  var sideWanted = () => !sideBroken;
  var frameOn = (k) => opt(k, true) !== false;
  var SEC_KEYS = ["islands", "bad", "battles", "spies", "graph", "players"];
  function orderSecs(list) {
    const order = (tnt.data.storage.playerTracker || {}).secOrder || SEC_KEYS;
    const keyOf = (h) => (/data-sec="([^"]+)"/.exec(h) || [])[1];
    list = list.filter((h) => !h || opt("icShow_" + keyOf(h), true) !== false);
    const rank = (h) => {
      const i = order.indexOf(keyOf(h));
      return i < 0 ? 99 : i;
    };
    return `<div id="tntSecs">${list.filter(Boolean).map((h, n2) => ({ h, n: n2 })).sort((a, b) => rank(a.h) - rank(b.h) || a.n - b.n).map((x) => x.h).join("")}</div>`;
  }
  var folded = (k) => !!((tnt.data.storage.playerTracker || {}).fold || {})[k];
  var foldBox = (k, title, hint, body) => `<div class="tntFold" data-sec="${k}" style="border:1px solid #d9c98f;margin:6px 0;background:#fffdf5"><div data-fold="${k}" draggable="true" title="Click to ${folded(k) ? "open" : "fold"}, drag to move this frame" style="cursor:pointer;padding:3px 6px;background:#F0E3B8;font-weight:bold;color:#542C0F;user-select:none">${folded(k) ? "\u25B8" : "\u25BE"} ${title}${hint ? ` <span style="font-weight:normal;color:${COLOR.dim}">${hint}</span>` : ""}</div>${folded(k) ? "" : `<div style="padding:2px 6px 6px">${body}</div>`}</div>`;
  function navButtons() {
    const I = (d) => `<svg viewBox="0 0 16 16" width="14" height="14" style="vertical-align:-2px;margin-right:6px" fill="none" stroke="#542C0F" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const gameImg = (n2) => `<img src="/cdn/all/both/minimized/${n2}.png" alt="" style="height:24px;width:24px;vertical-align:middle;margin:-4px 5px -4px -2px" onerror="this.remove()">`;
    const ICON = {
      back: '<span style="margin-right:6px">\u25C0</span>',
      // the same triangle as the button at the top of each screen
      // the game's own pictures: the World button of the header (top state of its strip), the advisor and highscore icons of the minimized boxes
      world: '<span style="display:inline-block;width:34px;height:22px;margin:-4px 5px -4px -4px;vertical-align:middle;background:url(/cdn/all/both/layout/btn_world.jpg) 0 0 / 34px auto no-repeat"></span>',
      graphs: gameImg("highscore"),
      battles: gameImg("militaryAdvisor"),
      mail: gameImg("diplomacy"),
      copy: I('<rect x="5" y="2" width="9" height="11" rx="1"/><path d="M3 5v9h8"/>')
    };
    const btn = (attrs, label, icon2) => `<a class="button" ${attrs} style="cursor:pointer;display:block;box-sizing:border-box;width:100%;margin:3px 0;text-align:left;padding-left:12px">${ICON[icon2] || ""}${label}</a>`;
    return `${nav.v !== "dash" ? btn('data-back-dash="1"', "Intelligence Center", "back") : ""}
      ${ikaOn() ? btn('data-go-map="1"', "World view", "world") : ""}${btn('data-go-graphs="1"', "Graphs", "graphs")}${btn('data-go-battles="1"', `Battles (${Object.keys(bstore().battles).length})`, "battles")}${btn('data-go-messages="1"', `Diplomacy messages (${savedMsgs().length})`, "mail")}${btn('data-copy-all="1"', "Copy all as text", "copy")}`;
  }
  function autoStatus() {
    const pt = tnt.data.storage.playerTracker || {}, recs = Object.values(db()), now = Date.now();
    const done = recs.filter((r) => r.hsScanAt && now - r.hsScanAt < hsReread()), last = done.sort((a, b) => b.hsScanAt - a.hsScanAt)[0];
    const next = Math.max(0, Math.round(((pt.hsAutoTry || 0) + hsGap() - now) / 6e4));
    const bs = bstore();
    const upToDate = done.length >= recs.length;
    const waiting = recs.filter((r) => !done.includes(r)).map((r) => {
      const left = r.hsTryAt ? Math.ceil((r.hsTryAt + HS_SKIP - now) / 6e4) : 0;
      return `${esc4(r.name)} (${left > 0 ? `lists failed, tries again in ${left} min` : r.hsScanAt ? `last read ${ago(r.hsScanAt)} ago, due` : "not read yet"})`;
    });
    const row = (label, big, dot, sub) => `<div style="display:flex;align-items:center;gap:6px;padding:3px 4px;border-bottom:1px solid #e2d6a8"><span style="width:8px;height:8px;border-radius:50%;background:${dot};flex:none"></span><div style="min-width:0;flex:1"><div style="display:flex;justify-content:space-between;gap:6px"><b>${label}</b><span>${big}</span></div><div style="font-size:10px;color:${COLOR.dim};line-height:12px">${sub}</div></div></div>`;
    return `<div style="margin:2px 0 6px;font-size:11px;color:#542C0F;background:#fbf4dc;border:1px solid #d9c98f;border-radius:3px">
      ${row("Highscore", `${done.length} / ${recs.length}`, upToDate ? "#4aa84a" : "#e0a020", `${last ? `last ${esc4(last.name)}, ${ago(last.hsScanAt)} ago` : "nothing read yet"}<br>${upToDate ? "all up to date" : `${waiting.length ? `waiting: ${waiting.slice(0, 3).join(", ")}${waiting.length > 3 ? " ..." : ""}<br>` : ""}next in about ${next} min`}`)}
      ${row("Battles", Object.keys(bs.battles).length, bs.autoOkAt ? "#4aa84a" : "#b0a888", bs.autoOkAt ? `read ${ago(bs.autoOkAt)} ago` : "not read yet")}
    </div>`;
  }
  function sideBoxes() {
    const k = sideKind(), w = (tnt.data.storage.playerTracker || {}).world;
    const nav1 = { title: "Navigation", html: navButtons() };
    const status = { title: "Status", html: autoStatus() };
    if (k === "map") return [{ title: "World map", html: mapSel != null ? mapIsland(mapSel, w, mapOwn(), db()) : mapLegend(w, mapOwn(), db()) }, nav1];
    if (k === "graphs") return [nav1, { title: "Graph settings", html: graphCtl || '<div style="color:#8a7a5a">Nothing to set here.</div>' }, ...opt("icShowStatus", true) === false ? [] : [status]];
    return opt("icShowStatus", true) === false ? [nav1] : [nav1, status];
  }
  var boxInner = (b) => `${STYLE}<div class="tntPt" style="font-size:11px;text-align:left;white-space:normal">${b.html}</div>`;
  var sideHtml = () => sideWanted() ? sideBoxes().map((b, n2) => `<div class="dynamic" id="${n2 ? "tntSide" + n2 : "tntMapSide"}" data-kind="${sideKind()}"><h3 class="header">${b.title}</h3><div class="content">${boxInner(b)}</div><div class="footer"></div></div>`).join("") : "";
  function updateSide() {
    sideBoxes().forEach((b, n2) => {
      const box2 = document.getElementById(n2 ? "tntSide" + n2 : "tntMapSide");
      const c = box2 && box2.querySelector(".content");
      if (c) c.innerHTML = boxInner(b);
    });
  }
  var tableSorts = {};
  var sortNavKey = "";
  var SORT_NUM = /^(?:Poor|Low|Fair|Generous|Freeloader)?\s*-?[\d,]+(?:\.\d+)?\s*[%x]?$/;
  var navSortKey = () => [nav.v, nav.id, nav.pk, nav.key].filter((x) => x != null).join("|");
  function applyTableSorts(root) {
    if (!root) return;
    const nk = navSortKey();
    if (nk !== sortNavKey) {
      for (const k in tableSorts) delete tableSorts[k];
      sortNavKey = nk;
    }
    root.querySelectorAll("table").forEach((tb, ti) => {
      if (tb.querySelector("[colspan],[rowspan]")) return;
      const first = tb.querySelector("tr");
      const ths = first ? first.querySelectorAll(":scope > th") : [];
      if (!ths.length) return;
      const st = tableSorts[ti];
      tb.setAttribute("data-sort-table", ti);
      ths.forEach((th, ci) => {
        th.style.cursor = "pointer";
        th.setAttribute("data-sort-col", ci);
        th.title = "Click to sort, click again to reverse";
        const old = th.querySelector(".tntSortArrow");
        if (old) old.remove();
        if (st && st.col === ci) th.insertAdjacentHTML("beforeend", `<span class="tntSortArrow"> ${st.dir > 0 ? "&#9650;" : "&#9660;"}</span>`);
      });
      if (!st) return;
      const rows2 = Array.from(tb.querySelectorAll("tr")).filter((r) => !r.querySelector("th"));
      const txt3 = (r) => {
        const c = r.children[st.col];
        return c ? c.textContent.replace(/\s+/g, " ").trim() : "";
      };
      const vals = rows2.map(txt3), real = vals.filter((v) => v && v !== "?");
      const numeric = real.length > 0 && real.every((v) => SORT_NUM.test(v));
      const val2 = (v) => !v || v === "?" ? null : numeric ? parseFloat(v.replace(/[^\d.\-]/g, "")) : v.toLowerCase();
      const parent = rows2[0] && rows2[0].parentNode;
      if (!parent) return;
      rows2.map((r, i) => ({ r, i, v: val2(vals[i]) })).sort((a, b) => {
        if (a.v == null || b.v == null) return a.v == null && b.v == null ? a.i - b.i : a.v == null ? 1 : -1;
        const c = numeric ? a.v - b.v : a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
        return c ? c * st.dir : a.i - b.i;
      }).forEach((x) => parent.appendChild(x.r));
    });
  }
  function clickTableSort(th) {
    const tb = th.closest("table[data-sort-table]");
    if (!tb) return false;
    const ti = Number(tb.getAttribute("data-sort-table")), ci = Number(th.getAttribute("data-sort-col")), cur = tableSorts[ti];
    tableSorts[ti] = cur && cur.col === ci ? { col: ci, dir: -cur.dir } : { col: ci, dir: ci === 0 ? 1 : -1 };
    applyTableSorts(th.closest(".tntPane"));
    return true;
  }
  var lastDrawError = null;
  var renderedKey = "";
  var clickedSec = null;
  var viewScroll = {};
  var viewSec = {};
  function scrollerOf(el) {
    for (let n2 = el; n2 && n2 !== document.body; n2 = n2.parentElement) {
      const o = getComputedStyle(n2).overflowY;
      if ((o === "auto" || o === "scroll" || o === "hidden" && /mainContentScroll/.test(n2.className)) && n2.scrollHeight > n2.clientHeight) return n2;
    }
    return null;
  }
  function rememberLeaving() {
    const root = document.querySelector("#TNTPlayers .tntPane"), prevKey = renderedKey, nowKey = navSortKey();
    if (!root || !prevKey) return prevKey;
    const sc = scrollerOf(root);
    if (sc) viewScroll[prevKey] = sc.scrollTop;
    if (prevKey !== nowKey && clickedSec) viewSec[prevKey] = clickedSec;
    return prevKey;
  }
  function fitGrids(root) {
    root.querySelectorAll(".tntGameGrid").forEach((el) => {
      el.style.zoom = "1";
      const avail = el.parentElement ? el.parentElement.clientWidth : 0, nat = el.offsetWidth;
      if (avail > 0 && nat > avail) el.style.zoom = String(Math.max(0.5, Math.floor(avail / nat * 100) / 100));
    });
  }
  var restoreLog = null;
  function restoreEntering(root, prevKey) {
    try {
      fitGrids(root);
    } catch (err) {
    }
    const nowKey = navSortKey(), sc = scrollerOf(root);
    if (true) {
      const lg = restoreLog = { from: prevKey, to: nowKey, wantedSec: viewSec[nowKey] || null, savedScroll: viewScroll[nowKey] ?? null, inner: sc ? [...sc.children].map((c) => `${c.tagName.toLowerCase()}${c.id ? "#" + c.id : ""}.${String(c.className).trim().split(/\s+/).join(".")} style=${c.getAttribute("style") || ""} top=${Math.round(c.getBoundingClientRect().top - sc.getBoundingClientRect().top)}`) : null, scStyle: sc ? sc.getAttribute("style") : null, around: sc && sc.parentElement ? [...sc.parentElement.children].map((c) => `${c.tagName.toLowerCase()}${c.id ? "#" + c.id : ""}.${String(c.className).trim().split(/\s+/).join(".")}`) : null, scroller: sc ? `${sc.tagName.toLowerCase()}${sc.id ? "#" + sc.id : ""}.${String(sc.className).trim().split(/\s+/).join(".")} sh=${sc.scrollHeight} ch=${sc.clientHeight}` : null, secsOnPage: [...root.querySelectorAll("[data-sec]")].map((e) => e.getAttribute("data-sec")), top: {} };
      for (const ms of [0, 100, 300, 700, 1500]) setTimeout(() => {
        lg.top[ms] = sc ? Math.round(sc.scrollTop) : null;
      }, ms);
    }
    renderedKey = nowKey;
    const poke = () => {
      if (sc) sc.dispatchEvent(new Event("scroll"));
    };
    if (sc && prevKey && nowKey !== prevKey) {
      const mc = [...sc.children].find((c) => /mainContent/.test(c.className)), handle = sc.querySelector(".scroll_area .scroller");
      const from = mc ? parseFloat(mc.style.top) || 0 : 0;
      if (mc && from < -2) {
        const t0 = performance.now(), dur = 350;
        const stepTop = (now) => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          mc.style.top = `${(from * (1 - e)).toFixed(1)}px`;
          if (handle) handle.style.top = `${(parseFloat(handle.style.top) || 0) * (1 - e)}px`;
          if (k < 1) requestAnimationFrame(stepTop);
          else {
            mc.style.top = "0px";
            if (handle) handle.style.top = "0px";
            poke();
          }
        };
        requestAnimationFrame(stepTop);
      } else if (sc.scrollTop > 0) sc.scrollTop = 0;
      return;
    }
    if (prevKey && nowKey !== prevKey && viewSec[nowKey]) {
      const fr = root.querySelector(`[data-sec="${viewSec[nowKey]}"]`);
      if (fr) {
        const want = () => fr.getBoundingClientRect().top - sc.getBoundingClientRect().top;
        const wheel = (dy) => {
          sc.dispatchEvent(new WheelEvent("wheel", { deltaY: dy, deltaMode: 0, bubbles: true, cancelable: true }));
        };
        let n2 = 0;
        const step = () => {
          try {
            if (!sc) {
              fr.scrollIntoView({ block: "start" });
              return;
            }
            const d = want();
            if (restoreLog) (restoreLog.go || (restoreLog.go = [])).push(`${n2}: delta ${Math.round(d)}, scrollTop ${Math.round(sc.scrollTop)}`);
            if (Math.abs(d) > 3 && n2 < 12) {
              n2++;
              wheel(d);
              setTimeout(step, 60);
            }
          } catch (err) {
          }
        };
        step();
        return;
      }
    }
    if (sc) {
      const y = (nowKey === prevKey ? viewScroll[nowKey] : viewScroll[nowKey]) || 0;
      sc.scrollTop = y;
      poke();
      requestAnimationFrame(() => {
        sc.scrollTop = y;
      });
    }
  }
  function rerender() {
    const root = document.querySelector("#TNTPlayers .tntPane");
    if (root) {
      {
        const sb = document.getElementById("tntMapSide");
        if (sideWanted() && (!sb || sb.getAttribute("data-kind") !== sideKind())) return openDialog();
      }
      const prevKey = rememberLeaving();
      try {
        root.innerHTML = panelHtml();
      } catch (err) {
        lastDrawError = { view: navSortKey(), message: String(err && err.message || err), stack: String(err && err.stack || "").split("\n").slice(0, 4).join(" | ") };
        renderedKey = navSortKey();
        root.innerHTML = `<div class="tntPt"><input type="button" class="button tntPtBack" value="\u25C0 Intelligence Center" /><div style="color:#b52a2a;margin-top:6px">This view could not be drawn: ${esc4(lastDrawError.message)}</div></div>`;
        return true;
      }
      try {
        applyTableSorts(root);
      } catch (err) {
        lastDrawError = { view: navSortKey(), message: "sorting: " + String(err && err.message || err) };
      }
      updateSide();
      tnt.ikariam.do.window.refit();
      restoreEntering(root, prevKey);
      return true;
    }
    return false;
  }
  var padR = (v, n2) => String(v ?? "").padEnd(n2);
  var padL = (v, n2) => String(v ?? "").padStart(n2);
  var pc = (n2, t) => pctText(pct2(n2, t));
  var signed2 = (v) => (v > 0 ? "+" : "") + fmt2(v);
  function asText(rec, now = Date.now()) {
    const L = [];
    const towns = townList(rec), dons = donationList(rec);
    L.push(`${rec.name}${rec.allyTag ? ` [${rec.allyTag}]` : ""}${rec.allyName ? ` (${rec.allyName})` : ""}`);
    L.push(`Tracked since ${when(rec.since)}, report ${when(now)}${rec.ownerId ? `, player id ${rec.ownerId}` : ""}`);
    L.push("", `TOWNS (${towns.length}, levels together ${fmt2(towns.reduce((a, t) => a + (t.level || 0), 0))})`);
    towns.forEach((t) => L.push(`  ${padR(t.name, 18)} level ${padL(fmt2(t.level), 3)}  ${padR(t.islandName + (t.x != null ? ` [${t.x}:${t.y}]` : ""), 22)} ${t.state || "normal"}${t.plague ? " PLAGUE" : ""}  seen ${ago(t.seen, now)} ago`));
    if (dons.length) {
      const him = dons.reduce((a, d) => a + (d.amount || 0), 0), me = dons.reduce((a, d) => a + (d.own || 0), 0), all = dons.reduce((a, d) => a + (d.total || 0), 0);
      L.push("", `DONATIONS (${dons.length} mines seen): him ${fmt2(him)}, me in the same mines ${fmt2(me)}, all donated there ${fmt2(all)}`);
      L.push(`  ${padR("Mine", 14)} ${padR("Island", 22)} ${padL("Level", 5)} ${padL("Workers", 8)} ${padL("Him", 12)} ${padL("Me", 12)} ${padL("Island total", 13)} ${padL("Him %", 7)} ${padL("Me %", 7)}  Seen`);
      dons.forEach((d) => L.push(`  ${padR(mineName(d), 14)} ${padR((d.islandName || "island " + d.islandId) + (d.x != null ? ` [${d.x}:${d.y}]` : ""), 22)} ${padL(fmt2(d.level), 5)} ${padL(fmt2(d.workers), 8)} ${padL(fmt2(d.amount), 12)} ${padL(d.total == null ? "?" : fmt2(d.own), 12)} ${padL(d.total == null ? "?" : fmt2(d.total), 13)} ${padL(d.total == null ? "?" : pc(d.amount, d.total), 7)} ${padL(d.total == null ? "?" : pc(d.own, d.total), 7)}  ${ago(d.seen, now)} ago`));
      const days = donationPerDay(rec).slice(-7).reverse();
      if (days.length) L.push(`  Donated per day: ${days.map((d) => `${d.day} ${signed2(d.delta)}`).join(", ")}`);
    }
    const sc = rec.scores || [];
    if (sc.length) {
      const first = sc[0], last = sc[sc.length - 1];
      L.push("", `POINTS AND SCORES (read ${ago(last.t, now)} ago, ${sc.length} snapshot${sc.length === 1 ? "" : "s"}; change counts from the first read ${ago(first.t, now)} ago)`);
      SCORE_FIELDS.forEach(([k, label]) => L.push(`  ${padR(label, 16)} ${padL(fmt2(last[k]), 14)}  ${padL(last[k] == null || first[k] == null ? "" : signed2(last[k] - first[k]), 12)}`));
    }
    const hs = Object.entries(rec.highscore || {}).filter(([, l]) => l.length);
    if (hs.length) {
      L.push("", "HIGHSCORE (change counts from the first read of each category)");
      L.push(`  ${padR("Category", 26)} ${padL("Position", 8)} ${padL("Points", 12)} ${padL("Change", 10)} ${padL("Places", 7)}  Read`);
      hs.forEach(([k, l]) => {
        const last = l[l.length - 1], first = l[0];
        L.push(`  ${padR((rec.hsLabels || {})[k] || k, 26)} ${padL(fmt2(last.pos), 8)} ${padL(fmt2(last.points), 12)} ${padL(signed2(last.points - first.points), 10)} ${padL(signed2(first.pos - last.pos), 7)}  ${ago(last.t, now)} ago`);
      });
    }
    L.push("", `CHANGES (newest first, ${rec.log.length} logged)`);
    rec.log.slice().reverse().forEach((e) => L.push(`  ${padL(ago(e.t, now), 4)}  ${when(e.t)}  ${describe(e)}`));
    return L.join("\n");
  }
  function domText(root) {
    const out = [];
    let line = "";
    const flush = () => {
      const l = line.replace(/[ \t\u00a0]+/g, " ").trim();
      if (l) out.push(l);
      line = "";
    };
    const walk = (n2) => {
      if (n2.nodeType === 3) {
        line += n2.nodeValue;
        return;
      }
      if (n2.nodeType !== 1) return;
      const tag = n2.tagName.toLowerCase();
      if (["script", "style", "svg", "input", "select", "textarea", "img"].includes(tag) || n2.classList.contains("button") || n2.classList.contains("tntToggle")) return;
      if (tag === "tr") {
        flush();
        const cells2 = [...n2.children].map((c) => c.textContent.replace(/\s+/g, " ").trim());
        const t = cells2.join(" | ").replace(/^[ |]+$/, "");
        if (t) out.push(t);
        return;
      }
      const head = /^h[1-6]$/.test(tag);
      const block = head || ["div", "p", "ul", "ol", "li", "table", "section", "br"].includes(tag);
      if (head) {
        flush();
        out.push("");
      } else if (block) flush();
      [...n2.childNodes].forEach(walk);
      if (block) flush();
    };
    walk(root);
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function copyTextForView(now = Date.now()) {
    if (nav.v === "dash") return overviewText(now);
    if (nav.v === "player") {
      const rec = navRec();
      if (rec) return asText(rec, now);
    }
    const first = typeof document !== "undefined" && document.querySelector(".tntPt");
    const root = first && first.parentElement;
    const name = { map: "World view", graphs: "Graphs", messages: "Diplomacy messages", battles: "Battles", battle: "Battle", island: "Island dashboard" }[nav.v] || nav.v;
    return `TNT ${name}, ${when(now)}

${root ? domText(root) : "(nothing on screen)"}`;
  }
  function overviewText(now = Date.now()) {
    const recs = Object.values(db()), L = [];
    const city = tnt.data.storage.city || {}, own = ownIslandIds();
    L.push(`TNT player overview, ${when(now)}`, "", `YOUR ISLANDS (${own.size})`);
    for (const id of own) {
      const mines = ["wood", "tradegood"].map((kind) => {
        for (const r of recs) {
          const d = r.donations[`${id}:${kind}`];
          if (d) return d;
        }
        return null;
      });
      const meta = mines.find(Boolean);
      L.push(`  ${meta ? (meta.islandName || "island " + id) + (meta.x != null ? ` [${meta.x}:${meta.y}]` : "") : "island " + id}: ${Object.values(city).filter((c) => c && c.islandId === id).map((c) => c.name).join(", ")}`);
      mines.forEach((d, i) => {
        if (!d) {
          L.push(`    ${i ? "Luxury mine" : "Saw Mill"}: not seen yet`);
          return;
        }
        const donors = recs.map((r) => ({ n: r.name, a: (r.donations[`${id}:${d.kind}`] || {}).amount || 0 })).filter((x) => x.a > 0).sort((x, y) => y.a - x.a).slice(0, 4);
        L.push(`    ${padR(mineName(d), 14)} level ${padL(fmt2(d.level), 3)}  all ${padL(d.total == null ? "?" : fmt2(d.total), 12)}  me ${padL(d.total == null ? "?" : fmt2(d.own) + " (" + pc(d.own, d.total) + ")", 22)}  top: ${donors.map((x) => `${x.n} ${d.total ? pc(x.a, d.total) : fmt2(x.a)}`).join(", ")}`);
      });
    }
    L.push("", `PLAYERS (${recs.length})`, `  ${padR("Player", 20)} ${padR("Ally", 8)} ${padL("Towns", 5)} ${padL("Levels", 6)} ${padL("Points", 12)} ${padL("Donated here", 13)} ${padL("7 days", 9)}  Last change`);
    const week = now - 7 * 864e5;
    recs.map((rec) => ({ rec, him: donationList(rec).filter((d) => own.has(d.islandId)).reduce((a, d) => a + (d.amount || 0), 0) })).sort((x, y) => y.him - x.him).forEach(({ rec, him }) => {
      const towns = townList(rec), last = rec.log.filter((e) => !e.baseline).slice(-1)[0];
      const wk = rec.log.filter((e) => e.type === "donation" && !e.baseline && e.from != null && e.t >= week).reduce((a, e) => a + (e.to - e.from), 0);
      L.push(`  ${padR(rec.name, 20)} ${padR(rec.allyTag || "-", 8)} ${padL(towns.length, 5)} ${padL(fmt2(towns.reduce((a, t) => a + (t.level || 0), 0)), 6)} ${padL(((rec.scores || []).slice(-1)[0] || {}).score == null ? "?" : fmt2(rec.scores[rec.scores.length - 1].score), 12)} ${padL(fmt2(him), 13)} ${padL(wk > 0 ? "+" + fmt2(wk) : "0", 9)}  ${last ? `${ago(last.t, now)} ago: ${describe(last)}` : "no change yet"}`);
    });
    return L.join("\n");
  }
  function openDialog() {
    const html = `<div id="mainview"><div id="tntOptionsView"><div class="buildingDescription"><h1>Intelligence Center</h1></div><div class="tntCornerIcon tntSpyCorner"></div>
        <div class="tntPane" style="margin:6px 15px 6px 3px;">${panelHtml()}</div></div></div>${sideHtml()}`;
    const prevKeyD = rememberLeaving();
    if (tnt.ikariam.do.window.show("TNTPlayers", html)) {
      renderedKey = navSortKey();
      if (sideWanted() && !document.getElementById("tntMapSide")) {
        sideBroken = true;
        const pane = document.querySelector("#TNTPlayers .tntPane");
        if (pane) {
          pane.innerHTML = panelHtml();
          applyTableSorts(pane);
        }
      }
      try {
        applyTableSorts(document.querySelector("#TNTPlayers .tntPane"));
      } catch (e) {
      }
      try {
        restoreEntering(document.querySelector("#TNTPlayers .tntPane"), prevKeyD);
      } catch (e) {
      }
      try {
        hidePremiumBanners(document);
      } catch (e) {
      }
      try {
        const badge = document.querySelector("#tntOptionsView .tntSpyCorner"), box2 = document.getElementById("TNTPlayers");
        if (badge && box2) box2.appendChild(badge);
      } catch (e) {
      }
      tnt.ikariam.do.window.refit();
      return true;
    }
    return false;
  }
  var hsOpenUntil = 0;
  var hsScanWanted = false;
  var hsWaiter = null;
  var hsBackTo = null;
  var hsLink = () => [...document.querySelectorAll('a[href*="view=highscore"], a[onclick*="highscore"]')].find((a) => !a.closest("#TNTPlayers, #tntOptionsView") && !/option|player|ally/i.test(a.getAttribute("href") || "")) || null;
  function openHighscoreFor(name) {
    try {
      sessionStorage.setItem("tntHighscoreName", name);
    } catch (err) {
    }
    const link = hsLink();
    if (!link) {
      tnt.ikariam.do.page.open("highscore");
      return;
    }
    const rec = recOf(name), fresh = rec && rec.hsScanAt && Date.now() - rec.hsScanAt < 3600 * 1e3 && Object.keys(rec.highscore || {}).length >= 4;
    hsOpenUntil = Date.now() + 15e3;
    hsScanWanted = !fresh;
    hsBackTo = fresh ? null : rec ? rk(rec) : name;
    if (!fresh && rec) {
      rec.hsScanAt = Date.now();
      save();
    }
    link.click();
    setTimeout(() => {
      try {
        fillHighscore();
      } catch (e) {
      }
    }, 600);
  }
  async function scanCategories() {
    const find2 = () => document.getElementById("js_highscoreType") || document.querySelector('select[name="highscoreType"]');
    const first = find2();
    if (!first) return;
    const values = [...first.options].map((o) => o.value), start = first.value;
    const pick = async (v) => {
      const sel2 = find2();
      if (!sel2) return false;
      sel2.value = v;
      await new Promise((res) => {
        hsWaiter = res;
        setTimeout(res, 4e3);
        sel2.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await new Promise((r) => setTimeout(r, 500));
      return true;
    };
    for (const v of values) {
      if (v === start) continue;
      if (!await pick(v)) break;
    }
    hsWaiter = null;
    await pick(start);
    hsWaiter = null;
    if (hsBackTo) {
      const n2 = hsBackTo;
      hsBackTo = null;
      await new Promise((r) => setTimeout(r, 600));
      {
        const r = recOf(n2);
        nav = r ? { v: "player", pk: rk(r), name: r.name } : { v: "dash" };
      }
      openDialog();
    }
  }
  function fillHighscore() {
    let name = null;
    try {
      name = sessionStorage.getItem("tntHighscoreName");
    } catch (e) {
    }
    if (!name || !(/[?&]view=highscore\b/.test(window.location.search) || hsOpenUntil > Date.now())) return;
    let tries = 0;
    const attempt = () => {
      const input = [...document.querySelectorAll('input[type="text"], input:not([type])')].find((i) => !i.closest("#tntOptionsView, #chatWindow, #GF_toolbar") && i.closest("form, .content, .contentBox01h") && i.closest("form, .content, .contentBox01h").querySelector("select"));
      if (input) {
        try {
          sessionStorage.removeItem("tntHighscoreName");
        } catch (e) {
        }
        input.focus();
        input.value = name;
        ["input", "change"].forEach((ev) => input.dispatchEvent(new Event(ev, { bubbles: true })));
        const scope = input.closest("form") || input.closest(".content") || input.closest(".contentBox01h");
        const go = scope && (scope.querySelector('input[type="submit"]') || scope.querySelector("input.button, button"));
        if (go) go.click();
        if (hsScanWanted) {
          hsScanWanted = false;
          setTimeout(() => {
            scanCategories().catch(() => {
            });
          }, 2500);
        }
        return;
      }
      if (++tries < 40) setTimeout(attempt, 300);
    };
    attempt();
  }
  var hsKey = "";
  var hsDomDone = false;
  var hsReplySeen = false;
  function scanHighscoreDom() {
    if (hsDomDone || hsReplySeen) return;
    const sel2 = [...document.querySelectorAll("select")].find((x) => !x.closest("#tntOptionsView") && /Total|score|builder|Donate/i.test(x.textContent) && x.options.length >= 5 && x.closest("form, .content, .contentBox01h"));
    if (!sel2) return;
    const box2 = sel2.closest(".mainContentScroll, .mainContent, #mainview, .contentBox01h") || sel2.closest("form");
    if (!box2) return;
    const clone2 = box2.cloneNode(true);
    clone2.querySelectorAll("select").forEach((cs, i) => {
      const live = box2.querySelectorAll("select")[i];
      [...cs.options].forEach((o, j) => {
        if (live.options[j] && live.options[j].selected) o.setAttribute("selected", "selected");
        else o.removeAttribute("selected");
      });
    });
    const d = parseHighscoreHtml(`<div>${clone2.innerHTML}</div>`);
    if (!d) return;
    const k = `${d.category}|${d.rows.length}|${d.rows[0].name}|${d.rows[0].points}`;
    if (k === hsKey) return;
    hsKey = k;
    hsDomDone = true;
    tnt.core.bus.emit("ikariam:highscore.seen", d, "playerTracker");
  }
  var observer3 = null;
  var timer = null;
  var lastForeign = null;
  var playerTrackerModule = {
    id: "playerTracker",
    name: "Intelligence Center",
    description: "Islands, players, donations and spies in one place: who gives, who does not, how things change",
    init(ctx) {
      try {
        hsReset();
      } catch (e) {
      }
      try {
        ensureIkaLists();
      } catch (e) {
      }
      setTimeout(() => {
        hsAuto().catch(() => {
        });
      }, 4e4);
      ctx.bus.on("ikariam:foreignCity.seen", (e) => {
        try {
          const v = e.payload;
          lastForeign = { town: v.city && v.city.name, owner: v.city && v.city.ownerName, buildings: (v.buildings || []).length, at: Date.now() };
          const rec = v && v.city && findRecord(db(), { id: v.city.ownerId, name: v.city.ownerName });
          if (rec && observeCityView(rec, v)) {
            lastForeign.stored = true;
            save();
            tnt.core.bus.emit("playerTracker:changed", { events: 1 }, "playerTracker");
          }
        } catch (err) {
          tnt.core.debug.warn(`[TNT] playerTracker city view failed: ${err && err.message}`, 1);
        }
      });
      tnt.debug?.probe?.("spies: towns by relationship", () => {
        const l = tnt.ikariam.get.city.list() || [];
        return l.filter((c) => !c.own).map((c) => `${c.id} ${c.name} ${c.coords} ${c.relationship}`);
      });
      tnt.debug?.probe?.("spies: table as shown (after lookup)", () => spyResolved || "Spies abroad frame not drawn yet: open the Intelligence Center");
      tnt.debug?.probe?.("spies: battles at occupied towns", () => (tnt.ikariam.get.city.list() || []).filter((c) => c.relationship === "occupiedCities").map((c) => `${c.name}: ` + sorted(bstore()).filter((b) => b.town === c.name).map((b) => `${b.date} att=${b.attacker && b.attacker.name} def=${b.defender && b.defender.name} owner=${b.owner && b.owner.name}`).join(" | ")));
      tnt.debug?.probe?.("spies: targets", () => Object.values(sstore().homes || {}).flatMap((h) => (h.missions || []).map((m) => `${m.targetId} ${m.town} owner="${m.owner || ""}" xy=${m.x}:${m.y} count=${m.count}${m.fromMission ? " (mission window)" : ""}`)));
      tnt.debug?.probe?.("foreign city view: last seen", () => lastForeign || "none yet (open a foreign town, for example an occupied port)");
      setTimeout(mergeSameIds, 2500);
      ctx.bus.on("ikariam:island.refreshed", () => {
        try {
          observeNow();
        } catch (e) {
          tnt.core.debug.warn(`[TNT] playerTracker failed: ${e && e.message}`, 1);
        }
      });
      ctx.bus.on("ikariam:player.details.seen", (e) => {
        try {
          const rec = findRecord(db(), { id: e.payload.ownerId, name: e.payload.ownerName });
          if (rec && observeScores(rec, e.payload)) {
            save();
            tnt.core.bus.emit("playerTracker:changed", { events: 1 }, "playerTracker");
          }
        } catch (err) {
          tnt.core.debug.warn(`[TNT] playerTracker scores failed: ${err && err.message}`, 1);
        }
      });
      const takeHighscore = (d) => {
        try {
          let n2 = 0;
          for (const rec of Object.values(db())) n2 += observeHighscore(rec, d);
          if (n2) {
            save();
            tnt.core.bus.emit("playerTracker:changed", { events: n2 }, "playerTracker");
          }
        } catch (err) {
          tnt.core.debug.warn(`[TNT] playerTracker highscore failed: ${err && err.message}`, 1);
        }
      };
      ctx.bus.on("ikariam:advisors.seen", (e) => {
        try {
          const m = e.payload && e.payload.military && e.payload.military.state;
          if (m === "alert" && lastMilitary !== "alert") setTimeout(() => battleAuto("General alert").catch(() => {
          }), 4e3);
          lastMilitary = m || lastMilitary;
        } catch (err) {
        }
      });
      setTimeout(() => {
        try {
          if (Date.now() - (bstore().autoOkAt || 0) > BT_DAY) battleAuto("daily").catch(() => {
          });
        } catch (err) {
        }
      }, 75e3);
      tnt.debug?.probe?.("intelligence center: last restore of the view", () => restoreLog || "no view change yet");
      tnt.debug?.probe?.("intelligence center: scroller", () => {
        const r = document.querySelector("#TNTPlayers .tntPane");
        if (!r) return "pane not open: open the Intelligence Center first";
        const chain = [];
        for (let n2 = r; n2 && n2 !== document.body; n2 = n2.parentElement) chain.push(`${n2.tagName.toLowerCase()}${n2.id ? "#" + n2.id : ""}${n2.className && typeof n2.className === "string" ? "." + n2.className.trim().split(/\s+/).join(".") : ""} overflowY=${getComputedStyle(n2).overflowY} top=${n2.scrollTop} sh=${n2.scrollHeight} ch=${n2.clientHeight}`);
        return { chain, saved: viewScroll, secs: viewSec };
      });
      tnt.debug?.probe?.("battle report: detailed grid (open a Detailed battle report of one round, then copy the report)", () => {
        const mv = document.getElementById("mainview");
        if (!mv || !/Reserve/.test(mv.innerText || "")) return "not open";
        const html = mv.innerHTML.replace(/\s+/g, " ");
        const i = Math.max(0, html.search(/Reserve/i) - 1500);
        return { length: html.length, html: html.slice(i, i + 9e3) };
      });
      tnt.debug?.probe?.("intelligence center: last draw error", () => lastDrawError || "none");
      tnt.debug?.probe?.("battles: storage size (bytes of the saved text)", () => {
        const st = bstore(), len = (v) => JSON.stringify(v === void 0 ? null : v).length, bs = Object.values(st.battles);
        const grids = bs.flatMap((b) => Object.values(b.detail || {}).map((d) => d && d.grid).filter(Boolean));
        return { battles: bs.length, allBattles: len(st.battles), layouts: len(st.layouts || {}), layoutCount: Object.keys(st.layouts || {}).length, rounds: grids.length, gridsTotal: grids.reduce((a, g) => a + len(g), 0), avgPerRoundGrid: grids.length ? Math.round(grids.reduce((a, g) => a + len(g), 0) / grids.length) : 0, avgPerBattleAll: bs.length ? Math.round(len(st.battles) / bs.length) : 0, oldFormatLeft: grids.filter((g) => g.v !== 4).length };
      });
      tnt.debug?.probe?.("battles: auto reader", () => ({ stored: Object.keys(bstore().battles).length, withDetail: Object.values(bstore().battles).filter((b) => b.detailSeen).length, lastRun: bstore().autoAt ? `${Math.round((Date.now() - bstore().autoAt) / 6e4)} min ago` : null, log: bstore().autoLog || [], lastFetch: tnt.ikariam.do?.battles?.last?.() || null }));
      ctx.bus.on("ikariam:spies.seen", (e) => {
        try {
          if (mergeSpies(sstore(), e.payload)) {
            save();
            if (document.querySelector("#TNTPlayers .tntPane") && (nav.v === "dash" || nav.v === "player")) rerender();
          }
        } catch (err) {
          tnt.core.debug.warn(`[TNT] spies failed: ${err && err.message}`, 1);
        }
      });
      ctx.bus.on("ikariam:battle.seen", (e) => {
        try {
          const bt = e.payload, st = bstore();
          let n2 = 0;
          if (bt.report) n2 += mergeReport(st, bt.report) ? 1 : 0;
          if (bt.detail) mergeDetail(st, bt.detail);
          if (bt.list && bt.list.length) n2 += mergeList(st, bt.list);
          save();
          if (document.querySelector("#TNTPlayers .tntPane") && (nav.v === "battles" || nav.v === "battle" || nav.v === "dash" || nav.v === "player")) rerender();
        } catch (err) {
          tnt.core.debug.warn(`[TNT] battles failed: ${err && err.message}`, 1);
        }
      });
      ctx.bus.on("ikariam:highscore.seen", (e) => {
        if (e.source === "ikariam") {
          hsReplySeen = true;
          if (hsWaiter) {
            const w = hsWaiter;
            hsWaiter = null;
            w();
          }
        }
        takeHighscore(e.payload);
      });
      document.addEventListener("click", onClick, true);
      document.addEventListener("toggle", (e) => {
        try {
          if (e.target && e.target.closest && e.target.closest("#TNTPlayers")) {
            tnt.ikariam.do.window.refit();
            const sc = scrollerOf(e.target);
            if (sc) sc.dispatchEvent(new Event("scroll"));
          }
        } catch (err) {
        }
      }, true);
      document.addEventListener("mouseover", (e) => {
        const el = e.target && e.target.closest && e.target.closest("[data-btip]");
        if (!el) return;
        try {
          tnt.tooltip.showFor(el, tnt.tooltip.foreignBuildingTip(JSON.parse(decodeURIComponent(el.getAttribute("data-btip")))), e);
        } catch (err) {
        }
      }, true);
      document.addEventListener("wheel", onMapWheel, { capture: true, passive: false });
      ["mousedown", "mousemove", "mouseup"].forEach((n2) => document.addEventListener(n2, onMapMouse, true));
      document.addEventListener("dragstart", onDrag, true);
      document.addEventListener("dragover", onDrag, true);
      document.addEventListener("drop", onDrag, true);
      document.addEventListener("dragend", onDrag, true);
      try {
        fillHighscore();
      } catch (e) {
      }
      tnt.debug?.probe?.("me: name detection", () => {
        const island = tnt.ikariam.get.island.current(), ownIds = Object.keys(tnt.data.storage.city || {});
        const recs = Object.values(db());
        return {
          island: island ? { id: island.id, name: island.name, cities: (island.cities || []).map((c) => ({ id: c.id, name: c.name, owner: c.ownerName, own: ownIds.includes(String(c.id)) })) } : null,
          ownCityIds: ownIds,
          mineRows: island && island.mine ? (island.mine.players || []).map((p) => ({ name: p.name, own: !!p.own })).slice(0, 12) : null,
          selfRecords: recs.filter((r) => r.self).map((r) => r.name),
          followed: recs.map((r) => r.name)
        };
      });
      tnt.debug?.probe?.("me: graph series", () => {
        const me = Object.values(db()).find((r) => r.self);
        return me ? Object.fromEntries(["donations", "score"].map((k) => [k, { points: seriesOf(me, k).length, first: seriesOf(me, k)[0] || null, last: seriesOf(me, k).slice(-1)[0] || null }])) : null;
      });
      tnt.debug?.probe?.("players: record keys", () => {
        const e = Object.entries(db());
        return { records: e.length, keyedById: e.filter(([k]) => k.startsWith("id:")).length, waitingForId: e.filter(([k]) => k.startsWith("name:")).map(([, r]) => r.name), keyMismatch: e.filter(([k, r]) => k !== rk(r)).length, renamed: e.filter(([, r]) => (r.aliases || []).length).map(([k, r]) => `${k}: ${(r.aliases || []).join(", ")} -> ${r.name}`) };
      });
      tnt.debug?.probe?.("me: own player", () => {
        const me = Object.values(db()).find((r) => r.self);
        return me ? { name: me.name, towns: Object.keys(me.towns || {}).length, ikaPoints: me.ikaMap ? (me.ikaMap.donate || []).length : null } : null;
      });
      tnt.debug?.probe?.("highscore: per player", () => Object.values(db()).map((r) => {
        const m = (x) => x ? `${Math.round((Date.now() - x) / 6e4)} min ago` : null;
        return { name: r.name, self: !!r.self, scan: m(r.hsScanAt), tryAt: m(r.hsTryAt), retried: !!r.hsRetried, dueCats: HS_TYPES.filter((t) => Date.now() - ((r.hsCat || {})[t] ?? r.hsScanAt ?? 0) >= hsReread()).length, cats: Object.keys(r.highscore || {}).length };
      }));
      tnt.debug?.probe?.("online data: state", () => {
        const pt = tnt.data.storage.playerTracker || {}, t = (x) => x ? `${Math.round((Date.now() - x) / 6e4)} min ago` : null;
        return { host: location.hostname, listRead: t(pt.ikaLists && pt.ikaLists.at), listTried: t(pt.ikaListsTry), supported: ikaOn(), players: Object.keys(db()).length, autoDone: t(pt.ikaAutoOk), autoTried: t(pt.ikaAutoTry), autoError: pt.ikaAutoErr || null, highscoreAuto: { lists: pt.hsAutoN || 0, error: pt.hsAutoErr || null, tried: t(pt.hsAutoTry), playersDone: Object.values(db()).filter((r) => r.hsScanAt && Date.now() - r.hsScanAt < IKA_DAY).length, log: pt.hsAutoLog || [] }, worldLoaded: t(pt.world && pt.world.at), withIkaData: Object.values(db()).filter((r) => r.ikaMap).length };
      });
      tnt.debug?.probe?.("highscore: menu link", () => {
        const a = hsLink();
        return a ? a.outerHTML.slice(0, 500) : "no link found";
      });
      tnt.debug?.probe?.("highscore: inputs and forms", () => /[?&]view=highscore\b/.test(window.location.search) ? { bodyId: document.body.id, windows: [...document.querySelectorAll('[id$="_c"], .mainContentBox')].map((e) => e.id || e.className).slice(0, 12), pending: (() => {
        try {
          return sessionStorage.getItem("tntHighscoreName");
        } catch (e) {
          return null;
        }
      })(), inputs: [...document.querySelectorAll('input[type="text"], form')].slice(0, 12).map((e) => e.outerHTML.slice(0, 400)) } : "not on the highscore page");
      if (typeof MutationObserver !== "undefined") {
        observer3 = new MutationObserver(() => {
          if (timer) return;
          timer = setTimeout(() => {
            timer = null;
            try {
              decorateStars();
            } catch (e) {
            }
            try {
              scanHighscoreDom();
            } catch (e) {
            }
          }, 100);
        });
        observer3.observe(document.body, { childList: true, subtree: true });
      }
      tnt.playerTracker = { track, untrack, isTracked, panelHtml, optionsHtml, openDialog };
    },
    destroy() {
      document.removeEventListener("click", onClick, true);
      if (observer3) observer3.disconnect();
      observer3 = null;
      delete tnt.playerTracker;
    }
  };
  var dragEl = null;
  var dragSec = null;
  function onDragSec(e) {
    var _a;
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return false;
    const sec = t.closest(".tntFold");
    if (e.type === "dragstart") {
      const h = t.closest("[data-fold]");
      if (!h || !sec) return false;
      dragSec = sec;
      try {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", sec.getAttribute("data-sec"));
      } catch (err) {
      }
      return true;
    }
    if (!dragSec) return false;
    if (e.type === "dragover") {
      if (sec && sec !== dragSec) {
        e.preventDefault();
        document.querySelectorAll(".tntFold.tntDragOver").forEach((x) => x.classList.remove("tntDragOver"));
        sec.classList.add("tntDragOver");
      }
      return true;
    }
    if (e.type === "dragend") {
      document.querySelectorAll(".tntFold.tntDragOver").forEach((x) => x.classList.remove("tntDragOver"));
      dragSec = null;
      return true;
    }
    if (e.type === "drop") {
      if (sec && sec !== dragSec && sec.parentElement === dragSec.parentElement) {
        e.preventDefault();
        const kids = [...sec.parentElement.children];
        if (kids.indexOf(dragSec) < kids.indexOf(sec)) sec.after(dragSec);
        else sec.before(dragSec);
        const root = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
        root.secOrder = [...sec.parentElement.querySelectorAll(":scope > .tntFold")].map((x) => x.getAttribute("data-sec"));
        save();
      }
      document.querySelectorAll(".tntFold.tntDragOver").forEach((x) => x.classList.remove("tntDragOver"));
      dragSec = null;
      return true;
    }
    return false;
  }
  var dragIsl = null;
  function onDragIsland(e) {
    var _a;
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return false;
    const fr = t.closest("[data-isl-order]");
    if (e.type === "dragstart") {
      if (!fr) return false;
      dragIsl = fr;
      try {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", fr.getAttribute("data-isl-order"));
      } catch (err) {
      }
      return true;
    }
    if (!dragIsl) return false;
    const clear2 = () => document.querySelectorAll("[data-isl-order].tntDragOver").forEach((x) => x.classList.remove("tntDragOver"));
    if (e.type === "dragover") {
      if (fr && fr !== dragIsl && fr.parentElement === dragIsl.parentElement) {
        e.preventDefault();
        clear2();
        fr.classList.add("tntDragOver");
      }
      return true;
    }
    if (e.type === "dragend") {
      clear2();
      dragIsl = null;
      return true;
    }
    if (e.type === "drop") {
      if (fr && fr !== dragIsl && fr.parentElement === dragIsl.parentElement) {
        e.preventDefault();
        const kids = [...fr.parentElement.children];
        if (kids.indexOf(dragIsl) < kids.indexOf(fr)) fr.after(dragIsl);
        else fr.before(dragIsl);
        const root = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
        root.islandOrder = [...fr.parentElement.querySelectorAll(":scope > [data-isl-order]")].map((x) => x.getAttribute("data-isl-order"));
        save();
      }
      clear2();
      dragIsl = null;
      return true;
    }
    return false;
  }
  function onDrag(e) {
    var _a;
    if (onDragSec(e)) return;
    if (onDragIsland(e)) return;
    const fr = e.target && e.target.closest && e.target.closest(".tntIcPlayer");
    if (e.type === "dragstart") {
      if (!fr) return;
      dragEl = fr;
      try {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", fr.getAttribute("data-order-name"));
      } catch (err) {
      }
      return;
    }
    if (!dragEl) return;
    if (e.type === "dragover") {
      if (fr && fr !== dragEl) {
        e.preventDefault();
        document.querySelectorAll(".tntDragOver").forEach((x) => x.classList.remove("tntDragOver"));
        fr.classList.add("tntDragOver");
      }
      return;
    }
    if (e.type === "dragend") {
      document.querySelectorAll(".tntDragOver").forEach((x) => x.classList.remove("tntDragOver"));
      dragEl = null;
      return;
    }
    if (e.type === "drop" && fr && fr !== dragEl) {
      e.preventDefault();
      const kids = [...fr.parentElement.children], from = kids.indexOf(dragEl), to = kids.indexOf(fr);
      if (from < to) fr.after(dragEl);
      else fr.before(dragEl);
      const root = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
      root.order = [...fr.parentElement.querySelectorAll(".tntIcPlayer")].map((x) => x.getAttribute("data-order-name"));
      const wasSorted = root.sortMode && root.sortMode !== "custom";
      root.sortMode = "custom";
      save();
      dragEl = null;
      if (wasSorted) rerender();
    }
  }
  function onClick(e) {
    var _a, _b, _c, _d, _e, _f, _g;
    const t = e.target;
    if (!t || !t.closest) return;
    {
      const fr = t.closest("[data-sec]");
      clickedSec = fr ? fr.getAttribute("data-sec") : null;
      if (fr && nav.v === "dash" && renderedKey === "dash") viewSec.dash = clickedSec;
    }
    if (t.closest(".tnt_spy_btn") || t.closest("[data-open-ic]")) {
      e.preventDefault();
      nav = { v: "dash" };
      openDialog();
      return;
    }
    const fd = t.closest("[data-fold]");
    if (fd && !t.closest("a")) {
      const root = (_a = tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} }), k = fd.getAttribute("data-fold");
      root.fold = { ...root.fold || {}, [k]: !folded(k) };
      save();
      rerender();
      return;
    }
    if (t.closest("[data-go-map]")) {
      nav = { v: "map" };
      if (!rerender()) openDialog();
      return;
    }
    const mapSvg = t.closest(".tntMapSvg");
    if (mapSvg) {
      e.preventDefault();
      if (mapDownAt && Math.abs(e.clientX - mapDownAt.x) + Math.abs(e.clientY - mapDownAt.y) > 5) return;
      const r = mapSvg.getBoundingClientRect();
      const gx = Math.floor((mapVb.x + (e.clientX - r.left) / r.width * mapVb.w) / 7), gy = Math.floor((mapVb.y + (e.clientY - r.top) / r.height * mapVb.w) / 7);
      mapSel = gx >= 0 && gy >= 0 && gx <= 100 && gy <= 100 ? gx * 100 + gy : null;
      rerender();
      return;
    }
    if (t.closest(".tntMapClear")) {
      e.preventDefault();
      mapSel = null;
      rerender();
      return;
    }
    const zoomBtn = t.closest(".tntMapZoom");
    if (zoomBtn) {
      e.preventDefault();
      const sv = document.querySelector(".tntMapSvg");
      if (sv) {
        const f = Number(zoomBtn.getAttribute("data-zoom"));
        if (f) mapZoomAt(sv, f);
        else mapSetView(sv, -4, -4, MAP_FULL);
      }
      return;
    }
    const mapBtn = t.closest(".tntMapLoad");
    if (mapBtn) {
      e.preventDefault();
      if (!mapBusy) loadWorldMap();
      return;
    }
    const sth = t.closest("th[data-sort-col]");
    if (sth && clickTableSort(sth)) {
      e.preventDefault();
      return;
    }
    const pl = t.closest("[data-pg-line]");
    if (pl) {
      const n2 = pl.getAttribute("data-pg-line");
      if (pgShown.has(n2)) pgShown.delete(n2);
      else pgShown.add(n2);
      rerender();
      return;
    }
    const sm = t.closest("[data-sort-mode]");
    if (sm) {
      ((_b = tnt.data.storage).playerTracker || (_b.playerTracker = { players: {} })).sortMode = sm.getAttribute("data-sort-mode");
      save();
      rerender();
      return;
    }
    const gme = t.closest("[data-graph-metric]");
    if (gme) {
      ((_c = tnt.data.storage).playerTracker || (_c.playerTracker = { players: {} })).graphMetric = gme.getAttribute("data-graph-metric");
      save();
      rerender();
      return;
    }
    const gm = t.closest("[data-graph-mode]");
    if (gm) {
      graphMode = gm.getAttribute("data-graph-mode");
      ((_d = tnt.data.storage).playerTracker || (_d.playerTracker = { players: {} })).graphMode = graphMode;
      tnt.data.storage.playerTracker.graphModeV = 2;
      save();
      rerender();
      return;
    }
    const gs = t.closest("[data-graph-sort]");
    if (gs) {
      const k = gs.getAttribute("data-graph-sort");
      graphSort = graphSort.k === k ? { k, dir: -graphSort.dir } : { k, dir: k === "name" ? 1 : -1 };
      rerender();
      return;
    }
    const gh = t.closest("[data-graph-hide]");
    if (gh) {
      const n2 = gh.getAttribute("data-graph-hide"), pt = (_e = tnt.data.storage).playerTracker || (_e.playerTracker = { players: {} });
      if (gh.getAttribute("data-preset-off") === "1") {
        pt.graphSel = "all";
        graphHidden.clear();
      } else if (graphHidden.has(n2)) graphHidden.delete(n2);
      else graphHidden.add(n2);
      pt.graphHide = [...graphHidden];
      save();
      rerender();
      return;
    }
    if (t.closest("[data-go-graphs]")) {
      e.preventDefault();
      nav = { v: "graphs" };
      if (!rerender()) openDialog();
      return;
    }
    const grg = t.closest("[data-graph-range]");
    if (grg) {
      ((_f = tnt.data.storage).playerTracker || (_f.playerTracker = { players: {} })).graphRange = Number(grg.getAttribute("data-graph-range"));
      save();
      rerender();
      return;
    }
    const gsel = t.closest("[data-graph-sel]");
    if (gsel) {
      const pt = (_g = tnt.data.storage).playerTracker || (_g.playerTracker = { players: {} });
      pt.graphSel = gsel.getAttribute("data-graph-sel");
      pt.graphHide = [];
      graphHidden.clear();
      save();
      rerender();
      return;
    }
    if (t.closest("[data-go-battles]")) {
      nav = { v: "battles" };
      if (!rerender()) openDialog();
      return;
    }
    const goB = t.closest("[data-go-battle]");
    if (goB && !t.closest("[data-go-player]")) {
      nav = { v: "battle", key: goB.getAttribute("data-go-battle") };
      if (!rerender()) openDialog();
      fetchRoundsOf(nav.key);
      return;
    }
    const kp = t.closest("[data-bt-keep]");
    if (kp) {
      const bb = bstore().battles[kp.getAttribute("data-bt-keep")];
      if (bb) {
        if (kp.checked) bb.keep = true;
        else delete bb.keep;
        save();
      }
      return;
    }
    const brd = t.closest("[data-bt-round]");
    if (brd && nav.v === "battle") {
      battleRound[nav.key] = Number(brd.getAttribute("data-bt-round"));
      rerender();
      return;
    }
    const bf = t.closest("[data-bt-filter]");
    if (bf) {
      battleFilter = bf.getAttribute("data-bt-filter");
      rerender();
      return;
    }
    if (t.closest("[data-go-messages]")) {
      nav = { v: "messages" };
      if (!rerender()) openDialog();
      return;
    }
    if (nav.v === "messages" && onMsgClick(t)) return;
    const goH = t.closest("[data-go-highscore]"), goA = t.closest("[data-go-ally]");
    if (goA) {
      e.preventDefault();
      e.stopPropagation();
      tnt.ikariam.do.page.open("allyPage", { allyId: Number(goA.getAttribute("data-go-ally")) });
      return;
    }
    if (goH) {
      e.preventDefault();
      e.stopPropagation();
      openHighscoreFor(goH.getAttribute("data-go-highscore"));
      return;
    }
    const chip2 = t.closest(".tntIcState"), setBtn = t.closest(".tntIcSetState");
    if (chip2 || setBtn) {
      e.preventDefault();
      e.stopPropagation();
      const rec = recOf((chip2 || setBtn).getAttribute("data-state-name"));
      if (rec) {
        rec.state = setBtn ? setBtn.getAttribute("data-set-state") : nextState(stateOf(rec));
        save();
        rerender();
      }
      return;
    }
    const hsR = t.closest("[data-hs-refresh]");
    if (hsR) {
      hsScanNow(hsR.getAttribute("data-hs-refresh")).catch(() => {
      });
      return;
    }
    const goP = t.closest("[data-go-player]"), goD = t.closest("[data-go-idash]");
    if (goP && !t.closest("[data-go-island],[data-go-mine],[data-go-ally],[data-go-highscore]")) {
      {
        const rec = recOf(goP.getAttribute("data-go-player"));
        nav = rec ? { v: "player", pk: rk(rec), name: rec.name } : { v: "dash" };
      }
      if (!rerender()) openDialog();
      return;
    }
    if (goD && !t.closest("[data-go-island],[data-go-mine]")) {
      nav = { v: "island", id: Number(goD.getAttribute("data-go-idash")) };
      if (!rerender()) openDialog();
      return;
    }
    if (t.closest(".tntPtBack") || t.closest("[data-back-dash]")) {
      nav = { v: "dash" };
      if (!rerender()) openDialog();
      return;
    }
    const goI = t.closest("[data-go-island]"), goM = t.closest("[data-go-mine]");
    if (goM) {
      e.preventDefault();
      const [c, k] = goM.getAttribute("data-go-mine").split(":");
      tnt.ikariam.do.mine.open(Number(c), k);
      return;
    }
    if (goI) {
      e.preventDefault();
      tnt.ikariam.do.island.open(Number(goI.getAttribute("data-go-island")));
      return;
    }
    const ikaBtn = t.closest(".tntIkaFetch");
    if (ikaBtn) {
      e.preventDefault();
      const r = recOf(ikaBtn.getAttribute("data-ika-name"));
      if (r && !ikaBusy) fetchIkaMap(r);
      return;
    }
    const star = t.closest(".tntTrackStar");
    if (star) {
      e.preventDefault();
      e.stopPropagation();
      const n2 = star.dataset.tntPlayer;
      isTracked(n2) ? untrack(n2) : track(n2);
      decorateStars();
      return;
    }
    const allBtn = t.closest(".tntPtCopyAll, [data-copy-all]");
    if (allBtn) {
      e.preventDefault();
      if (navigator.clipboard) navigator.clipboard.writeText(copyTextForView()).then(() => {
        allBtn.value = "Copied";
        allBtn.textContent = "Copied";
      }, () => {
        allBtn.value = "Copy failed";
        allBtn.textContent = "Copy failed";
      });
      return;
    }
    const boxEl = t.closest("[data-tnt-player]");
    if (!boxEl) return;
    const name = boxEl.getAttribute("data-tnt-player");
    if (t.closest(".tntPtRemove")) {
      untrack(name);
      nav = { v: "dash" };
      rerender();
    } else if (t.closest(".tntPtCopy")) {
      const rec = recOf(name);
      if (rec && navigator.clipboard) navigator.clipboard.writeText(asText(rec)).then(() => {
        t.value = "Copied";
      }, () => {
        t.value = "Copy failed";
      });
    }
  }
  tnt.core.modules.register(playerTrackerModule);

  // src/modules/layoutKeeper/layoutKeeper.js
  tnt.utils.getCurrentLayout = function() {
    const safeNum = (value) => {
      if (typeof value === "string" && value.endsWith("px")) {
        value = value.slice(0, -2);
      }
      const parsed = Number.parseFloat(value);
      return Number.isFinite(parsed) ? parsed : null;
    };
    const layout = {
      citymap: {
        top: safeNum($("#worldmap").css("top")),
        left: safeNum($("#worldmap").css("left")),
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
    if (ikariam?.templateView?.mainbox?.boxRoot) {
      const mainRoot = ikariam.templateView.mainbox.boxRoot[0] || ikariam.templateView.mainbox.boxRoot;
      if (mainRoot?.style) {
        layout.mainbox.x = safeNum(mainRoot.style.left) ?? layout.mainbox.x;
        layout.mainbox.y = safeNum(mainRoot.style.right) ?? layout.mainbox.y;
        layout.mainbox.z = safeNum(mainRoot.style.top) ?? layout.mainbox.z;
      }
    }
    if (ikariam?.templateView?.sidebar?.boxRoot) {
      const sidebarRoot = ikariam.templateView.sidebar.boxRoot[0] || ikariam.templateView.sidebar.boxRoot;
      if (sidebarRoot?.style) {
        layout.sidebar.x = safeNum(sidebarRoot.style.left) ?? layout.sidebar.x;
        layout.sidebar.y = safeNum(sidebarRoot.style.right) ?? layout.sidebar.y;
        layout.sidebar.z = safeNum(sidebarRoot.style.top) ?? layout.sidebar.z;
      }
    }
    const coerce = (obj) => ({
      x: Number.isFinite(obj.x) ? obj.x : null,
      y: Number.isFinite(obj.y) ? obj.y : null,
      z: Number.isFinite(obj.z) ? obj.z : null
    });
    layout.mainbox = coerce(layout.mainbox);
    layout.sidebar = coerce(layout.sidebar);
    return layout;
  };
  tnt.utils.persistCurrentLayout = function() {
    const layoutPrefs = tnt.settings.getLayoutPrefs();
    if (!layoutPrefs || !layoutPrefs.maintainLayout) return;
    const layout = this.getCurrentLayout();
    layoutPrefs.layout = layout;
    layoutPrefs.url = window.location.href;
    tnt.settings.setLayoutPrefs(layoutPrefs);
  };
  tnt.utils.applyLayoutDirectly = function() {
    const layoutPrefs = tnt.settings.getLayoutPrefs();
    const layout = layoutPrefs.layout;
    if (!layoutPrefs || !layoutPrefs.maintainLayout || !layout) return;
    if (layout.citymap) {
      const { top, left, zoom } = layout.citymap;
      $("#worldmap").css({
        top: Number.isFinite(top) ? `${top}px` : $("#worldmap").css("top"),
        left: Number.isFinite(left) ? `${left}px` : $("#worldmap").css("left"),
        transform: `scale(${Number.isFinite(zoom) ? zoom : ikariam.worldview_scale_city || 1})`
      });
      if (Number.isFinite(layout.citymap.top)) ikariam.worldview_scroll_top_city = layout.citymap.top;
      if (Number.isFinite(layout.citymap.left)) ikariam.worldview_scroll_left_city = layout.citymap.left;
      if (Number.isFinite(layout.citymap.zoom)) ikariam.worldview_scale_city = layout.citymap.zoom;
    }
    if (layout.mainbox) {
      const m = layout.mainbox;
      if (Number.isFinite(m.x)) ikariam.mainbox_x = m.x;
      if (Number.isFinite(m.y)) ikariam.mainbox_y = m.y;
      if (Number.isFinite(m.z)) ikariam.mainbox_z = m.z;
      if (ikariam.templateView?.mainbox?.boxRoot) {
        const root = ikariam.templateView.mainbox.boxRoot[0] || ikariam.templateView.mainbox.boxRoot;
        if (root && root.style) {
          if (Number.isFinite(m.x)) root.style.left = `${m.x}px`;
          root.style.right = Number.isFinite(m.y) ? `${m.y}px` : "auto";
          if (Number.isFinite(m.z)) root.style.top = `${m.z}px`;
        }
      }
    }
    if (layout.sidebar) {
      const s = layout.sidebar;
      if (Number.isFinite(s.x)) ikariam.sidebar_x = s.x;
      if (Number.isFinite(s.y)) ikariam.sidebar_y = s.y;
      if (Number.isFinite(s.z)) ikariam.sidebar_z = s.z;
      if (ikariam.templateView?.sidebar?.boxRoot) {
        const root = ikariam.templateView.sidebar.boxRoot[0] || ikariam.templateView.sidebar.boxRoot;
        if (root && root.style) {
          if (Number.isFinite(s.x)) root.style.left = `${s.x}px`;
          root.style.right = "auto";
          if (Number.isFinite(s.z)) root.style.top = `${s.z}px`;
        }
      }
    }
    tnt.utils.persistCurrentLayout();
  };

  // src/shared/mood.js
  var MOOD_FACES = ["outraged", "sad", "neutral", "happy", "ecstatic"];
  var moodFace = (mood) => {
    const m = String(mood || "").toLowerCase().match(/outraged|sad|neutral|happy|ecstatic|euphoric/);
    return m ? m[0] === "euphoric" ? "ecstatic" : m[0] : null;
  };
  function withMoods(townHall, candidates) {
    let best = townHall && moodFace(townHall.mood) ? { mood: townHall.mood, seenAt: Math.max(Number.isFinite(townHall.seenAt) ? townHall.seenAt : 0, Number.isFinite(townHall.moodAt) ? townHall.moodAt : 0) } : null;
    for (const c of candidates || []) {
      if (!c || !moodFace(c.mood)) continue;
      const at = Number.isFinite(c.seenAt) ? c.seenAt : 0;
      if (!best || at > best.seenAt) best = { mood: c.mood, seenAt: at };
    }
    if (!best || townHall && best.mood === townHall.mood) return townHall;
    return { ...townHall || {}, mood: best.mood };
  }
  var faceImg = (face, title) => `<img class="tnt_resource_icon" src="/cdn/all/both/smilies/${face}.png" alt="${face}"${title ? ` title="${title}"` : ""}>`;
  function empireMood(moods) {
    const counts = {};
    let sum2 = 0, n2 = 0;
    for (const m of moods) {
      const f = moodFace(m);
      if (f) {
        sum2 += MOOD_FACES.indexOf(f);
        n2++;
        counts[f] = (counts[f] || 0) + 1;
      }
    }
    return { face: n2 ? MOOD_FACES[Math.round(sum2 / n2)] : null, n: n2, counts };
  }
  function moodForSatisfaction(sat, towns) {
    if (!Number.isFinite(sat)) return null;
    let best = null;
    for (const t of towns || []) {
      if (!t || !Number.isFinite(t.satisfaction) || !moodFace(t.mood)) continue;
      const d = Math.abs(t.satisfaction - sat);
      if (!best || d < best.d) best = { d, mood: t.mood };
    }
    return best ? best.mood : null;
  }

  // src/modules/resourceOverview/dataCollector.js
  tnt.dataCollector = {
    // Island mine levels, stored once per island under its coordinates "x:y" and shared by all cities there. The island
    // page (first load or a view reply) carries them in backgroundData; nothing is stored when they are unknown.
    collectIsland() {
      var _a;
      const isl = tnt.ikariam.get.island.current();
      if (!isl || isl.x === null || isl.x === void 0 || isl.y === null || isl.y === void 0) return;
      const store2 = (_a = tnt.data.storage).island || (_a.island = {});
      const key2 = `${isl.x}:${isl.y}`;
      const prev = store2[key2] || {};
      const keep = (v, old) => v !== null && v !== void 0 ? v : old ?? null;
      const next = {
        islandId: keep(isl.id, prev.islandId),
        name: keep(isl.name, prev.name),
        tradegoodType: keep(isl.tradegoodType, prev.tradegoodType),
        woodLevel: keep(isl.woodLevel, prev.woodLevel),
        tradegoodLevel: keep(isl.tradegoodLevel, prev.tradegoodLevel),
        woodUpgradeEnd: keep(isl.woodUpgradeEnd, prev.woodUpgradeEnd),
        tradegoodUpgradeEnd: keep(isl.tradegoodUpgradeEnd, prev.tradegoodUpgradeEnd),
        wonder: keep(isl.wonder, prev.wonder),
        wonderLevel: keep(isl.wonderLevel, prev.wonderLevel)
      };
      const mergeMine = (m) => {
        const old = prev.mines?.[m.kind];
        const same3 = old && old.level === m.level;
        const maxes = [m.maxWorkers, same3 ? old.maxWorkers : null].filter(Number.isFinite);
        const towns = { ...same3 ? old.towns : null };
        if (m.cityId && Number.isFinite(m.workers)) towns[m.cityId] = { workers: m.workers, income: Number.isFinite(m.income) ? m.income : same3 ? old.towns?.[m.cityId]?.income ?? null : null, seenAt: Date.now() };
        return { ...m, maxWorkers: maxes.length ? Math.max(...maxes) : null, towns, seenAt: Date.now() };
      };
      const mines = isl.mine ? { ...prev.mines || {}, [isl.mine.kind]: mergeMine(isl.mine) } : prev.mines;
      if (mines) next.mines = mines;
      if (JSON.stringify(next) === JSON.stringify({ ...prev, lastUpdate: void 0 })) return;
      store2[key2] = { ...next, lastUpdate: Date.now() };
      tnt.core.storage.save();
    },
    // Island record of a stored own city (its coordinates are "[x:y]"), or null.
    // Net gold per hour of one town: from its Town Hall view, else the mine screen's town income; null = not seen yet
    cityNetGold(cityId) {
      const c = tnt.data.storage.city?.[cityId];
      if (Number.isFinite(c?.townHall?.netGold)) return c.townHall.netGold;
      const isl = this.islandOfCity(cityId);
      const seen = ["wood", "tradegood"].map((k) => isl?.mines?.[k]?.towns?.[cityId]).filter((t) => t && Number.isFinite(t.income)).sort((a, b) => b.seenAt - a.seenAt)[0];
      return seen ? seen.income : null;
    },
    islandOfCity(cityId) {
      const m = /(\d+)\s*:\s*(\d+)/.exec(tnt.data.storage.city?.[cityId]?.cityIslandCoords || "");
      return m ? tnt.data.storage.island?.[`${m[1]}:${m[2]}`] ?? null : null;
    },
    update() {
      this.collectIsland();
      const currentCityId = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
      if (!currentCityId || currentCityId === "undefined") {
        return;
      }
      const cur = tnt.ikariam.get.city.current();
      const isOwnCity = cur?.own === true || tnt.is.ownCity();
      if (isOwnCity) {
        this.collectOwnCityData(currentCityId);
        this.syncCityList();
      } else {
        this.collectForeignCityData(currentCityId);
      }
      if (tnt.citySwitcher.isActive) {
        setTimeout(() => {
          tnt.citySwitcher.updateVisualProgress();
        }, 500);
      }
    },
    collectOwnCityData(currentCityId) {
      const prev = $.extend(true, {}, tnt.data.storage.city[currentCityId] || {});
      const garrison = tnt.ikariam.get.military.city(currentCityId);
      const adj0 = garrison?.army ? reapply(garrison, currentCityId, garrison.observedAt, tnt.data.storage.troopLedger) : null;
      const militaryUnits = adj0 ? adj0.units : garrison?.units ?? null;
      const navy = adj0 ? adj0.ships : garrison?.ships ?? null;
      const adj = garrison?.army ? reapply(garrison, currentCityId, garrison.observedAt, tnt.data.storage.troopLedger) : null;
      const army2 = adj ? adj.army : garrison?.army ?? null;
      const fleet2 = adj ? adj.fleet : garrison?.fleet ?? null;
      const townHall = tnt.ikariam.get.city.townHall(currentCityId);
      const tavern = tnt.ikariam.get.city.tavern?.(currentCityId);
      const academy = tnt.ikariam.get.city.academy?.(currentCityId);
      const fresh = (x) => x && x.stale === false ? x : null;
      const res = fresh(tnt.ikariam.get.city.resources(currentCityId));
      const prod = fresh(tnt.ikariam.get.city.production(currentCityId));
      const info = fresh(tnt.ikariam.get.city.core(currentCityId));
      const pick = (fromGetter, legacy) => fromGetter !== null && fromGetter !== void 0 ? fromGetter : legacy();
      const listed = (tnt.ikariam.get.city.list() || []).find((c) => String(c.id) === String(currentCityId));
      const cityData = {
        ...prev,
        name: pick(info?.name ?? listed?.name, () => tnt.get.city.name(currentCityId)),
        // keep stored buildings: they are only rescanned in city view (island/world view must not wipe them)
        buildings: prev.buildings || {},
        // coordinates: the dropdown list has "[12:97] " (the old DOM read gave the same text); trade good from the list
        cityIslandCoords: pick(listed?.coords?.trim(), () => tnt.get.city.coords()),
        producedTradegood: parseInt(pick(listed?.tradegood, () => tnt.get.city.tradegood())),
        population: pick(res?.population, () => tnt.get.city.resources.population()),
        citizens: pick(res?.citizens, () => tnt.get.city.resources.citizens()),
        max: pick(res?.max?.wood, () => tnt.get.city.resources.max()),
        // storage capacity per resource (the game reports one per resource) and wine used per hour (header `wineSpendings`)
        capacity: res?.max && typeof res.max === "object" ? { ...prev.capacity || {}, ...Object.fromEntries(Object.entries(res.max).filter(([, v]) => Number.isFinite(v))) } : prev.capacity || void 0,
        // The wine served per hour is read from the Tavern window after a change (the header may not follow at once); that figure wins until the header's own figure changes
        wineSpending: (() => {
          const hv = Number.isFinite(prod?.wineSpending) ? prod.wineSpending : null, tw = Number.isFinite(prev.wineServed) ? prev.wineServed : null;
          if (tw !== null && (hv === null || hv === (prev.wineHeaderAtTavern ?? hv))) return tw;
          return hv !== null ? hv : prev.wineSpending ?? void 0;
        })(),
        wineHeaderAtTavern: Number.isFinite(prod?.wineSpending) ? prod.wineSpending : prev.wineHeaderAtTavern ?? void 0,
        wineServed: prev.wineServed ?? void 0,
        wood: pick(res?.wood, () => tnt.get.city.resources.wood()),
        wine: pick(res?.wine, () => tnt.get.city.resources.wine()),
        marble: pick(res?.marble, () => tnt.get.city.resources.marble()),
        crystal: pick(res?.crystal, () => tnt.get.city.resources.crystal()),
        sulfur: pick(res?.sulfur, () => tnt.get.city.resources.sulfur()),
        // Town Hall figures (net gold, growth, satisfaction, ...) from the Town Hall view; stays until that view is seen again
        townHall: townHall ? (({ observedAt, stale, ...th }) => ({ ...th, seenAt: observedAt }))(townHall) : prev.townHall ?? void 0,
        academy: academy ? (({ observedAt, stale, ...a }) => ({ ...a, seenAt: observedAt }))(academy) : prev.academy ?? void 0,
        tavern: tavern ? (({ observedAt, stale, ...tv }) => ({ ...tv, seenAt: observedAt }))(tavern) : prev.tavern ?? void 0,
        // (satisfaction and mood from it are merged into townHall below)
        hasConstruction: false,
        // City level = Town Hall level. The old read of the page's level label was empty in a real game.
        cityLvl: pick(fresh(tnt.ikariam.get.city.buildings(currentCityId))?.byType?.townHall?.[0]?.level, () => prev.cityLvl ? prev.cityLvl : tnt.get.city.level()),
        // live production bonuses of this town (header of every reply), so a Shrine upgrade shows without opening a mine screen
        productionBonus: prod?.bonus && [prod.bonus.wood?.god, prod.bonus.tradegood?.god].some(Number.isFinite) ? { ...prod.bonus, seenAt: Date.now() } : prev.productionBonus ?? void 0,
        resourceProduction: pick(prod?.wood, () => tnt.get.city.production.resource()),
        tradegoodProduction: pick(prod?.tradegood, () => tnt.get.city.production.tradegood()),
        militaryAt: garrison?.army ? garrison.observedAt ?? Date.now() : prev.militaryAt ?? 0,
        militaryUnits: militaryUnits !== null ? militaryUnits : prev.militaryUnits ?? null,
        navy: navy !== null ? navy : prev.navy ?? null,
        army: army2 !== null ? army2 : prev.army ?? null,
        fleet: fleet2 !== null ? fleet2 : prev.fleet ?? null,
        lastUpdate: Date.now(),
        isOwn: true
      };
      if (cityData.moodSeen === void 0 && prev.moodSeen) cityData.moodSeen = prev.moodSeen;
      if (cityData.townHall || cityData.tavern || cityData.moodSeen) cityData.townHall = withMoods(cityData.townHall, [cityData.tavern, cityData.moodSeen]);
      if (Number.isFinite(cityData.academy?.scientists) && (!Number.isFinite(cityData.townHall?.scientists) || !(cityData.townHall?.seenAt > cityData.academy.seenAt))) cityData.townHall = { ...cityData.townHall || {}, scientists: cityData.academy.scientists };
      cityData.wineBonusNow = prev.wineBonusNow ?? void 0;
      cityData.wineBonusAt = prev.wineBonusAt ?? void 0;
      {
        const th = cityData.townHall;
        if (th && Number.isFinite(th.bonus?.wine) && Number.isFinite(th.satisfaction) && Number.isFinite(prev.wineBonusNow) && (prev.wineBonusAt || 0) > (th.seenAt || 0) && prev.wineBonusNow !== th.bonus.wine) {
          const sat = th.satisfaction + prev.wineBonusNow - th.bonus.wine;
          const known2 = Object.entries(tnt.data.storage.city || {}).filter(([id, c]) => String(id) !== String(currentCityId) && c?.townHall && !c.townHall.estimated).map(([, c]) => c.townHall);
          const fresh2 = [cityData.moodSeen, cityData.tavern].filter((c) => c && moodFace(c.mood) && (c.seenAt || 0) > (th.seenAt || 0)).sort((x, y) => (y.seenAt || 0) - (x.seenAt || 0))[0], mood = fresh2 ? fresh2.mood : moodForSatisfaction(sat, known2);
          cityData.townHall = { ...th, satisfaction: sat, bonus: { ...th.bonus, wine: prev.wineBonusNow }, estimated: true, ...mood ? { mood, moodAt: Date.now() } : {} };
        }
      }
      cityData.premiumCitizens = prev.premiumCitizens ?? void 0;
      {
        const pc2 = cityData.premiumCitizens, th = cityData.townHall;
        if (pc2 && Number.isFinite(pc2.satisfaction) && (!th || (pc2.seenAt || 0) > (th.seenAt || 0)) && (pc2.seenAt || 0) >= (prev.wineBonusAt || 0) && (!th || th.satisfaction !== pc2.satisfaction))
          cityData.townHall = { ...th || {}, satisfaction: pc2.satisfaction, premiumAt: pc2.seenAt, estimated: false };
      }
      const fromReply = tnt.utils.buildingsFromGetters(currentCityId);
      if (fromReply) {
        cityData.buildings = fromReply.buildings;
        cityData.hasConstruction = fromReply.hasConstruction;
      } else if ($("body").attr("id") === "city") {
        const scanned = tnt.utils.scanAllBuildings();
        cityData.buildings = scanned.buildings;
        cityData.hasConstruction = scanned.hasConstruction;
      } else {
        cityData.hasConstruction = prev.hasConstruction || false;
      }
      const known = (v) => v !== null && v !== void 0;
      if (info) {
        if (known(info.isCapital)) cityData.isCapital = info.isCapital;
        if (known(info.islandId)) cityData.islandId = info.islandId;
        if (known(info.underConstruction)) {
          const building = info.underConstruction >= 0 && known(info.upgradeEnd) && info.upgradeEnd > 0;
          cityData.constructionEnd = building ? info.upgradeEnd * 1e3 : null;
          cityData.constructionStart = building && known(info.upgradeStart) && info.upgradeStart > 0 ? info.upgradeStart * 1e3 : null;
        }
      }
      const costs = tnt.ikariam.get.city.upgradeCosts(currentCityId)?.costs;
      const mergedCosts = pruneCosts({ ...prev.buildingCosts || {}, ...costs || {} }, cityData.buildings);
      if (Object.keys(mergedCosts).length) cityData.buildingCosts = mergedCosts;
      else delete cityData.buildingCosts;
      tnt.data.storage.city[currentCityId] = cityData;
      tnt.core.storage.save();
    },
    // The header's city dropdown names every own city (name, coordinates, trade good), so a city that is not the current
    // one can be kept up to date from any reply. Only cities that already have a stored record are touched.
    syncCityList() {
      const list = tnt.ikariam.get.city.list() || [];
      let changed = false;
      for (const c of list) {
        if (!c.own) continue;
        const rec = tnt.data.storage.city[c.id];
        if (!rec) continue;
        const next = {
          name: c.name ?? rec.name,
          cityIslandCoords: c.coords ? c.coords.trim() : rec.cityIslandCoords,
          producedTradegood: c.tradegood !== null && c.tradegood !== void 0 ? c.tradegood : rec.producedTradegood
        };
        for (const k of Object.keys(next)) if (rec[k] !== next[k]) {
          rec[k] = next[k];
          changed = true;
        }
      }
      if (changed) tnt.core.storage.save();
    },
    collectForeignCityData(currentCityId) {
      const hasSpyAccess = $(".spy_warning").length > 0 || $("#js_spiesInsideText").length > 0;
      const ownerName = tnt.utils.safeGet(() => ikariam.backgroundView.screen.data.ownerName, "Unknown");
      const ownerId = tnt.utils.safeGet(() => ikariam.backgroundView.screen.data.ownerId, 0);
      const foreignCityData = {
        cityId: currentCityId,
        name: tnt.utils.safeGet(() => ikariam.backgroundView.screen.data.name, "Unknown City"),
        ownerName,
        ownerId: parseInt(ownerId),
        cityIslandCoords: tnt.get.city.coords(),
        cityLvl: tnt.get.city.level(),
        producedTradegood: parseInt(tnt.get.city.tradegood()),
        hasSpyAccess,
        buildings: {},
        lastUpdate: Date.now(),
        isOwn: false
      };
      if ($("body").attr("id") === "city") {
        const buildingData = tnt.utils.scanAllBuildings();
        foreignCityData.buildings = buildingData.buildings;
        foreignCityData.hasConstruction = buildingData.hasConstruction;
      }
      tnt.data.storage.foreign[currentCityId] = foreignCityData;
      if (hasSpyAccess) {
        tnt.data.storage.spy[currentCityId] = foreignCityData;
      }
      tnt.core.storage.save();
    },
    show() {
      if (tnt.settings.getResourceDisplaySettings().showResources && $("body").attr("id") == "city" && tnt.is.ownCity()) {
        if ($("#tnt_info_resources").length === 0) {
          $("body").append(tnt.template.resources);
        }
        const resourceTable = tnt.tableBuilder.buildTable("resources");
        $("#tnt_info_resources_content").html(resourceTable);
        const buildingTable = tnt.tableBuilder.buildTable("buildings");
        $("#tnt_info_buildings_content").html(buildingTable);
        tnt.tableBuilder.fillMilitaryTables();
        this.createExternalControls();
        tnt.tableBuilder.attachEventHandlers();
      }
    },
    createExternalControls() {
      if ($(".tnt_external_controls").length === 0) {
        const $externalControls = $('<div class="tnt_external_controls"></div>');
        const $leftButtons = $('<div class="tnt_left_buttons"></div>');
        $leftButtons.append('<span class="tnt_panel_minimize_btn tnt_back" title="Minimize/Maximize panel"></span>');
        const $rightButtons = $('<div class="tnt_right_buttons"></div>');
        $rightButtons.append('<span class="tnt_refresh_btn" title="Refresh all cities"></span>');
        $rightButtons.append('<span class="tnt_spy_btn" title="Intelligence Center: islands, players, donations"></span>');
        const $viewButtons = $('<div class="tnt_view_buttons"></div>');
        [["resources", "Show resources"], ["buildings", "Show buildings"], ["army", "Show army"], ["navy", "Show navy"]].forEach(([view, title]) => {
          $viewButtons.append(`<span class="tnt_view_btn tnt_view_${view}" data-view="${view}" title="${title}"></span>`);
        });
        $externalControls.append($leftButtons);
        $externalControls.append($rightButtons);
        $("#tnt_info_resources").prepend($viewButtons).prepend($externalControls);
        if (tnt.settings.get("panelMinimized", false)) {
          $("#tnt_info_resources").addClass("minimized");
          $leftButtons.find(".tnt_panel_minimize_btn").removeClass("tnt_back").addClass("tnt_foreward");
        }
        tnt.events.attachButtonEvents();
      }
    },
    // NEW: Calculate totals across all cities
    calculateTotals() {
      let total = {
        population: 0,
        citizens: 0,
        wood: 0,
        wine: 0,
        marble: 0,
        crystal: 0,
        sulfur: 0,
        netGold: null,
        scientists: null,
        militaryUnits: null,
        navy: null,
        army: {},
        fleet: {}
      };
      $.each(tnt.data.storage.city, function(cityID, cityData) {
        total.population += parseInt(cityData.population) || 0;
        total.citizens += parseInt(cityData.citizens) || 0;
        total.wood += cityData.wood || 0;
        total.wine += cityData.wine || 0;
        total.marble += cityData.marble || 0;
        total.crystal += cityData.crystal || 0;
        total.sulfur += cityData.sulfur || 0;
        const ng = tnt.dataCollector.cityNetGold(cityID);
        if (ng !== null) total.netGold = (total.netGold || 0) + ng;
        if (Number.isFinite(cityData.townHall?.scientists)) total.scientists = (total.scientists || 0) + cityData.townHall.scientists;
        if (cityData.militaryUnits !== null && cityData.militaryUnits !== void 0) {
          if (total.militaryUnits === null) total.militaryUnits = 0;
          total.militaryUnits += cityData.militaryUnits;
        }
        if (cityData.navy !== null && cityData.navy !== void 0) {
          if (total.navy === null) total.navy = 0;
          total.navy += cityData.navy;
        }
        ["army", "fleet"].forEach((kind) => {
          Object.entries(cityData[kind] || {}).forEach(([code, n2]) => {
            total[kind][code] = (total[kind][code] || 0) + (parseInt(n2) || 0);
          });
        });
      });
      return total;
    },
    getMergedBuildingColumns(buildingColumns) {
      const usedColumns = buildingColumns.filter(function(col) {
        const cities = Object.values(tnt.data.storage.city);
        if (col.key === "palace" || col.key === "palaceColony") {
          return cities.some(
            (city) => city.buildings?.["palace"]?.length > 0 || city.buildings?.["palaceColony"]?.length > 0
          );
        }
        return cities.some((city) => city.buildings?.[col.key]?.length > 0);
      });
      const mergedColumns = [];
      let seenPalace = false;
      usedColumns.forEach(function(col) {
        if ((col.key === "palace" || col.key === "palaceColony") && !seenPalace) {
          mergedColumns.push({
            key: "palaceOrColony",
            name: "Palace / Governor's Residence",
            icon: "/cdn/all/both/img/city/palace_l.png",
            icon2: "/cdn/all/both/img/city/palaceColony_l.png",
            buildingId: 11,
            helpId: 1
          });
          seenPalace = true;
        } else if (col.key !== "palace" && col.key !== "palaceColony") {
          mergedColumns.push(col);
        }
      });
      return mergedColumns;
    },
    calculateCategorySpans(mergedColumns) {
      const buildingCategories = TNT_BUILDING_DEFINITIONS.reduce((acc, b) => {
        if (!acc[b.category]) acc[b.category] = [];
        acc[b.category].push(b.key);
        return acc;
      }, {});
      const categorySpans = {};
      mergedColumns.forEach((col) => {
        for (let [category, buildings] of Object.entries(buildingCategories)) {
          if (buildings.includes(col.key) || col.key === "palaceOrColony" && (buildings.includes("palace") || buildings.includes("palaceColony"))) {
            categorySpans[category] = (categorySpans[category] || 0) + 1;
          }
        }
      });
      return categorySpans;
    },
    // PHASE 1: Add calculateBuildingTotals helper
    calculateBuildingTotals(mergedColumns) {
      const totals = {};
      mergedColumns.forEach((col) => {
        let total = 0;
        Object.values(tnt.data.storage.city || {}).forEach((city) => {
          if (!city.buildings) return;
          if (col.key === "palaceOrColony") {
            const palace = city.buildings.palace || [];
            const colony = city.buildings.palaceColony || [];
            total += palace.reduce((sum2, b) => sum2 + (b.level || 0), 0);
            total += colony.reduce((sum2, b) => sum2 + (b.level || 0), 0);
          } else {
            const arr = city.buildings[col.key] || [];
            total += arr.reduce((sum2, b) => sum2 + (b.level || 0), 0);
          }
        });
        totals[col.key] = total;
      });
      return totals;
    },
    sortCities() {
      var list = {};
      var cities = tnt.data.storage.city || {};
      $.each(cities, (cityID, value) => {
        if (value && typeof value.producedTradegood !== "undefined") {
          list[cityID] = value.producedTradegood;
        }
      });
      const gameOrder = tnt.ikariam?.get?.city?.order?.() || [];
      const known = Object.keys(list);
      const first = gameOrder.filter((id) => known.includes(id));
      return first.concat(known.filter((id) => !first.includes(id)));
    },
    checkMinMax(city, resource) {
      if (!tnt.settings.getResourceDisplaySettings().showResources || !city || !city.max) return "";
      var max = city.max, txt3 = "";
      switch (resource) {
        case 0:
          if (city.wood > max * 0.8) txt3 += " tnt_storage_danger";
          if (city.wood < tnt.settings.getMinLimit("wood")) txt3 += " tnt_storage_min";
          break;
        case 1:
          if (city.wine > max * 0.8) txt3 += " tnt_storage_danger";
          if (city.wine < tnt.settings.getMinLimit("wine")) txt3 += " tnt_storage_min";
          break;
        case 2:
          if (city.marble > max * 0.8) txt3 += " tnt_storage_danger";
          if (city.marble < tnt.settings.getMinLimit("marble")) txt3 += " tnt_storage_min";
          break;
        case 3:
          if (city.crystal > max * 0.8) txt3 += " tnt_storage_danger";
          if (city.crystal < tnt.settings.getMinLimit("crystal")) txt3 += " tnt_storage_min";
          break;
        case 4:
          if (city.sulfur > max * 0.8) txt3 += " tnt_storage_danger";
          if (city.sulfur < tnt.settings.getMinLimit("sulfur")) txt3 += " tnt_storage_min";
          break;
      }
      return txt3;
    },
    getIcon(resource) {
      switch (resource) {
        case 0:
          return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_wood.png">';
        case 1:
          return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_wine.png">';
        case 2:
          return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_marble.png">';
        case 3:
          return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_crystal.png">';
        case 4:
          return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_sulfur.png">';
        case "population":
          return '<img class="tnt_resource_icon tnt_icon_po" src="//gf3.geo.gfsrv.net/cdn2f/6d077d68d9ae22f9095515f282a112.png" style="width: 10px !important;">';
        case "citizens":
          return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_population.png">';
        case "militaryUnits":
          return '<span class="tnt_units_icon"></span>';
        case "navy":
          return '<img class="tnt_resource_icon" src="/cdn/all/both/img/city/shipyard_l.png" style="height:15px;width:auto;">';
        default:
          return "";
      }
    }
  };

  // src/modules/resourceOverview/utils.js
  tnt.utils.calculateProduction = function(cityID, hours) {
    const city = tnt.data.storage.city[cityID];
    if (city && city.hasOwnProperty("resourceProduction") && city.hasOwnProperty("tradegoodProduction")) {
      return {
        wood: parseInt(city.resourceProduction * hours * 3600).toLocaleString(),
        wine: city.producedTradegood == 1 ? parseInt(city.tradegoodProduction * hours * 3600).toLocaleString() : "0",
        marble: city.producedTradegood == 2 ? parseInt(city.tradegoodProduction * hours * 3600).toLocaleString() : "0",
        crystal: city.producedTradegood == 3 ? parseInt(city.tradegoodProduction * hours * 3600).toLocaleString() : "0",
        sulfur: city.producedTradegood == 4 ? parseInt(city.tradegoodProduction * hours * 3600).toLocaleString() : "0"
      };
    }
    if (!city) {
      tnt.core.debug.log(`City ID ${cityID} not found in storage`);
    } else {
      tnt.core.debug.log(`City ID ${cityID} missing production data (resourceProduction: ${city.resourceProduction}, tradegoodProduction: ${city.tradegoodProduction})`);
    }
    return { wood: "0", wine: "0", marble: "0", crystal: "0", sulfur: "0" };
  };
  tnt.utils.buildingExistsInAnyCity = function(buildingKey, cities) {
    return Object.values(cities).some(
      (city) => city.buildings && Array.isArray(city.buildings[buildingKey]) && city.buildings[buildingKey].length > 0
    );
  };

  // src/modules/resourceOverview/events.js
  tnt.events.attachButtonEvents = function() {
    $(".tnt_panel_minimize_btn").off("click").on("click", function() {
      const $panel = $("#tnt_info_resources");
      const $btn = $(this);
      clearTimeout(tnt.events._hoverTimer);
      if ($btn.hasClass("tnt_foreward")) {
        $panel.removeClass("minimized");
        $btn.removeClass("tnt_foreward").addClass("tnt_back");
      } else {
        $panel.addClass("minimized");
        $btn.removeClass("tnt_back").addClass("tnt_foreward");
      }
      tnt.settings.set("panelMinimized", $btn.hasClass("tnt_foreward"));
      tnt.events.alignControls();
    });
    const isMin = () => $(".tnt_panel_minimize_btn").first().hasClass("tnt_foreward");
    const inside = () => $("#tnt_info_resources, .tnt_external_controls, .tnt_view_buttons").toArray().some((el) => el.matches(":hover"));
    $(document).off("mouseover.tntHover").on("mouseover.tntHover", "#tnt_info_resources table td:first-child, #tnt_info_resources table th:first-child", function() {
      if (!isMin()) return;
      clearTimeout(tnt.events._hoverTimer);
      $("#tnt_info_resources").removeClass("minimized");
      tnt.events.alignControls();
    });
    $(document).off("mouseover.tntHoverBtn").on("mouseover.tntHoverBtn", ".tnt_external_controls, .tnt_view_buttons, .tnt_view_btn", function() {
      if (!isMin()) return;
      clearTimeout(tnt.events._hoverTimer);
      if ($("#tnt_info_resources").hasClass("minimized")) {
        $("#tnt_info_resources").removeClass("minimized");
        tnt.events.alignControls();
      }
    });
    $(document).off("mouseleave.tntHover").on("mouseleave.tntHover", "#tnt_info_resources, .tnt_external_controls, .tnt_view_buttons", function() {
      if (!isMin()) return;
      clearTimeout(tnt.events._hoverTimer);
      tnt.events._hoverTimer = setTimeout(function() {
        if (!isMin() || inside()) return;
        $("#tnt_info_resources").addClass("minimized");
        tnt.events.alignControls();
      }, 250);
    });
    if (!tnt.events._pointerTracked) {
      tnt.events._pointerTracked = true;
      const savePos = () => {
        const p = tnt.events._pointer;
        if (p) {
          try {
            sessionStorage.setItem("tnt_pointer", JSON.stringify(p));
          } catch (e) {
          }
        }
      };
      $(document).on("mousemove.tntPointer", function(ev) {
        tnt.events._pointer = { x: ev.clientX, y: ev.clientY };
      });
      $(window).on("pagehide.tntPointer", savePos);
    }
    tnt.events.expandIfPointerOver = function() {
      if (!isMin() || !$("#tnt_info_resources").hasClass("minimized")) return;
      let p = tnt.events._pointer;
      if (!p) {
        try {
          p = JSON.parse(sessionStorage.getItem("tnt_pointer") || "null");
        } catch (e) {
          p = null;
        }
      }
      if (!p) return;
      const el = document.elementFromPoint(p.x, p.y);
      if (el && $(el).closest("#tnt_info_resources table td:first-child, #tnt_info_resources table th:first-child, #tnt_info_resources, .tnt_external_controls, .tnt_view_buttons").length) {
        $("#tnt_info_resources").removeClass("minimized");
        tnt.events.alignControls();
      }
    };
    tnt.events.expandIfPointerOver();
    [300, 1e3].forEach((ms) => setTimeout(tnt.events.expandIfPointerOver, ms));
    $(".tnt_view_btn").off("click").on("click", function() {
      if ($(this).hasClass("tnt_view_off")) return;
      tnt.events.showView($(this).data("view"));
    });
    $(".tnt_view_btn").off("mouseenter.tntPreview mouseleave.tntPreview").on("mouseenter.tntPreview", function() {
      const v = $(this).data("view");
      if ($(`#tnt_info_${v}_content`).html() === "") return;
      tnt.events._preview = true;
      $("#tnt_info_resources").removeClass("minimized");
      tnt.events.showViewQuiet(v);
      tnt.events.alignControls();
    }).on("mouseleave.tntPreview", function() {
      tnt.events._preview = false;
      tnt.events.showViewQuiet(tnt.settings.get("activeView", "resources"));
      tnt.events.syncViewButtons();
    });
    tnt.events.syncViewButtons();
    $(".tnt_refresh_btn").off("click").on("click", function() {
      tnt.citySwitcher.start();
    });
  };
  tnt.events.showView = function(view) {
    tnt.settings.set("activeView", view);
    ["resources", "buildings", "army", "navy"].forEach((v) => $(`#tnt_info_${v}_content`).toggle(v === view));
    tnt.events.syncViewButtons();
  };
  tnt.events.syncViewButtons = function() {
    const views = ["resources", "buildings", "army", "navy"];
    const saved2 = tnt.settings.get("activeView", "resources");
    if (!tnt.events._preview && views.includes(saved2) && $(`#tnt_info_${saved2}_content`).html() !== "" && $(`#tnt_info_${saved2}_content`).css("display") === "none") {
      tnt.events.showViewQuiet(saved2);
    }
    const filled = views.filter((v) => $(`#tnt_info_${v}_content`).html() !== "");
    let current = views.find((v) => $(`#tnt_info_${v}_content`).css("display") !== "none") || "resources";
    if ($(`#tnt_info_${current}_content`).html() === "" && filled.length) {
      current = filled[0];
      tnt.events.showViewQuiet(current);
    }
    if (tnt.events._preview) current = saved2;
    $("#tnt_info_resources").toggleClass("tnt_jumponly", $("#tnt_jump_table").length > 0);
    views.forEach((v) => {
      const empty = $(`#tnt_info_${v}_content`).html() === "";
      $(`.tnt_view_${v}`).show().toggleClass("tnt_view_off", empty).toggleClass("active", v === current && !empty);
    });
    tnt.events.alignControls();
  };
  tnt.events.alignControls = function() {
    const $controls = $(".tnt_external_controls");
    const $views = $(".tnt_view_buttons");
    const $table = $("#tnt_info_resources table:visible").first();
    if (!$controls.length || !$table.length) return;
    const parent = $controls.offsetParent().offset() || { top: 0, left: 0 };
    const $row = $table.find("tr.tnt_category_header").first();
    if ($row.outerHeight() > 0) $controls.css({ top: `${$row.offset().top - parent.top}px`, height: `${$row.outerHeight()}px` });
    const $city = $table.find("tr.tnt_subcategory_header th").first();
    if ($views.length && $city.outerHeight() > 0) {
      $views.css({ top: `${$city.offset().top - parent.top}px`, left: `${$city.offset().left - parent.left}px`, width: `${$city.outerWidth()}px`, height: `${$city.outerHeight()}px` });
    }
  };
  tnt.events.showViewQuiet = function(view) {
    ["resources", "buildings", "army", "navy"].forEach((v) => $(`#tnt_info_${v}_content`).toggle(v === view));
  };

  // src/ikariam/static/unitStats.js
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

  // src/shared/damage.js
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

  // src/shared/resourceInfo.js
  var RESOURCE_KEYS = ["wood", "wine", "marble", "crystal", "sulfur"];
  var TRADEGOOD_KEYS = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  function productionPerSecond(city, key2) {
    if (!city) return null;
    if (key2 === "wood") return Number.isFinite(city.resourceProduction) ? city.resourceProduction : null;
    if (!Number.isFinite(city.tradegoodProduction)) return null;
    return TRADEGOOD_KEYS[city.producedTradegood] === key2 ? city.tradegoodProduction : 0;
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
  function resourceFacts(city, key2, now = Date.now()) {
    const stock = Number.isFinite(city?.[key2]) ? city[key2] : null;
    const perSec = productionPerSecond(city, key2);
    const capacity = Number.isFinite(city?.capacity?.[key2]) ? city.capacity[key2] : key2 === "wood" && Number.isFinite(city?.max) ? city.max : null;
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
      wineSpending: key2 === "wine" && Number.isFinite(city?.wineSpending) ? city.wineSpending : null
    };
  }

  // src/modules/resourceOverview/columnOrder.js
  var ROW = /<tr\b[^>]*>[\s\S]*?<\/tr>/g;
  var CELL = /<(td|th)\b[^>]*>[\s\S]*?<\/\1>/g;
  var KEY2 = /data-(?:building-type|resource|mine)="([^"]+)"|data-cityinfo="(unit:[^"]+|townHallHeader)"/;
  function columnKey(cellHtml) {
    const m = KEY2.exec(cellHtml);
    return m ? m[1] || m[2] : null;
  }
  function columnGroups(categoryRow, count) {
    const groups = [];
    (categoryRow.match(CELL) || []).slice(1).forEach((c) => {
      const g = (/data-group="([^"]+)"/.exec(c) || [])[1] || "units";
      const span = parseInt((/colspan="(\d+)"/.exec(c) || [])[1], 10) || 1;
      for (let i = 0; i < span; i++) groups.push(g);
    });
    return groups.length === count ? groups : null;
  }
  function orderTableColumns(html, saved2 = {}) {
    if (typeof html !== "string" || !html.includes("tnt_subcategory_header")) return html;
    const rows2 = [...html.matchAll(ROW)].map((m) => ({ start: m.index, end: m.index + m[0].length, html: m[0] }));
    if (rows2.length < 3) return html;
    const cellsOf = rows2.map((r) => r.html.match(CELL) || []);
    const open = rows2.map((r) => /^<tr\b[^>]*>/.exec(r.html)[0]);
    const n2 = cellsOf[1].length - 1;
    const groups = columnGroups(rows2[0].html, n2);
    if (n2 < 2 || !groups || cellsOf.slice(1).some((c) => c.length !== n2 + 1)) return html;
    const byGroup = {};
    cellsOf[1].slice(1).forEach((c, i) => {
      var _a;
      const k = columnKey(c);
      if (k) (byGroup[_a = groups[i]] || (byGroup[_a] = [])).push({ col: i + 1, key: k });
    });
    const target = /* @__PURE__ */ new Map();
    for (const [g, cols] of Object.entries(byGroup)) {
      const desired = applyGroupOrder(cols.map((c) => c.key), saved2[g]);
      desired.forEach((key2, i) => target.set(cols[i].col, cols.find((c) => c.key === key2).col));
    }
    const colGroup = (col) => groups[col - 1];
    let out = "", pos = 0;
    rows2.forEach((r, ri) => {
      out += html.slice(pos, r.start);
      pos = r.end;
      if (ri === 0) {
        out += r.html;
        return;
      }
      const cells2 = cellsOf[ri].slice();
      const moved = cells2.map((c, col) => col > 0 && target.has(col) ? cellsOf[ri][target.get(col)] : c);
      if (ri === 1) moved.forEach((c, col) => {
        const k = col > 0 ? columnKey(c) : null;
        if (k) moved[col] = c.replace(/^<th\b/, `<th draggable="true" data-col-key="${k}" data-col-group="${colGroup(col)}"`);
      });
      out += open[ri] + moved.join("") + "</tr>";
    });
    return out + html.slice(pos);
  }
  function moveColumn(current, dragged, target, previouslySaved = []) {
    const next = moveGroup(current, dragged, target);
    return next.concat(previouslySaved.filter((k) => !next.includes(k)));
  }

  // src/modules/resourceOverview/configMode.js
  var ROW2 = /<tr\b[^>]*>[\s\S]*?<\/tr>/g;
  var CELL2 = /<(td|th)\b[^>]*>[\s\S]*?<\/\1>/g;
  var BG = "#fdf7dd";
  var INVIS = `border:1px solid ${BG};background-color:${BG};`;
  var HIDE_OPTION = {
    "cityInfo:townHallHeader": "cityShowTownHall",
    "cityInfo:palaceOrColony": "cityShowPalace",
    "cityInfo:population": "cityShowResourcesPorpulation",
    "cityInfo:citizens": "cityShowResourcesCitizens",
    "cityInfo:gold": "cityShowResourcesGold",
    "cityInfo:scientists": "cityShowScientists",
    "cityInfo:happiness": "cityShowHappiness",
    "cityInfo:specialty": "cityShowSpecialty",
    "resources:wood": "cityShowResourcesWoods",
    "resources:wine": "cityShowResourcesWine",
    "resources:marble": "cityShowResourcesMarble",
    "resources:crystal": "cityShowResourcesCrystal",
    "resources:sulfur": "cityShowResourcesSulfur",
    "military:militaryUnits": "cityShowMilitaryUnits",
    "military:navy": "cityShowNavy",
    "mines:wood": "cityShowMines",
    "mines:luxury": "cityShowMines",
    "transport:transporter": "cityShowTransport",
    "transport:freighter": "cityShowTransport"
  };
  var RESOURCES2 = ["wood", "wine", "marble", "crystal", "sulfur"];
  var esc5 = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  var innerOf = (cell) => /<t[dh]\b[^>]*>([\s\S]*)<\/t[dh]>/.exec(cell)?.[1] ?? "";
  var DROP_CLASS = /^(tnt_storage_min|tnt_storage_danger|green|tnt_building_maxed|tnt_construction|tnt_tooltip_target|tnt_progress_visited)$/;
  var cfgCell = (orig, over, extra = "") => {
    const open = /^<t[dh]\b([^>]*)>/.exec(orig)?.[1] || "";
    const cls = ((/class="([^"]*)"/.exec(open) || [])[1] || "").split(/\s+/).filter((c) => c && !DROP_CLASS.test(c)).concat("tnt_config_cell").join(" ");
    const style = ((/style="([^"]*)"/.exec(open) || [])[1] || "padding:4px;").replace(/(^|;)\s*(background-color|border|color)\s*:[^;]*/g, "$1");
    return `<td class="${cls}" style="${style};border:1px solid ${BG} !important;background-color:${BG} !important;${extra}"><div class="tnt_cfg_rel"><span style="visibility:hidden">${innerOf(orig)}</span>${over ? `<div class="tnt_cfg_over">${over}</div>` : ""}</div></td>`;
  };
  var textInput = (attr2, value, title) => `<input type="text" class="tnt_cfg_input" ${attr2} value="${esc5(value)}" title="${esc5(title)}">`;
  var qkGroup = (qk) => qk.split(":")[0];
  function optionLines(tableId, o) {
    const hide = {
      label: "Hide column",
      cell: (key2, qk) => `<input type="checkbox" class="tnt_cfg_hide" data-hide-col="${esc5(qk)}"${o.hidden.includes(qk) ? " checked" : ""} title="Hide this column (it stays visible here so it can be shown again)${HIDE_OPTION[qk] ? ". Same setting as in the Options window." : ""}">`
    };
    const maxLevel = {
      label: "Max level",
      cell: (key2, qk) => {
        const b = tableId === "tnt_buildings_table" ? key2 : qkGroup(qk) === "cityInfo" && key2 === "townHallHeader" ? "townHall" : qkGroup(qk) === "cityInfo" && key2 === "palaceOrColony" ? "palaceOrColony" : null;
        if (!b) return null;
        const v = o.maxOf(b);
        if (typeof o.maxCustom === "function") {
          const custom = o.maxCustom(b);
          const sel2 = `<select class="tnt_cfg_select" data-limit-mode="${esc5(b)}" title="Highest building level = the highest combined level any of your towns has${v ? " (now " + v + ")" : ""}. Custom = your own number."><option value="highest"${custom ? "" : " selected"}>Highest building level</option><option value="custom"${custom ? " selected" : ""}>Custom</option></select>`;
          return custom ? sel2 + textInput(`data-limit-building="${esc5(b)}"`, v || "", "Max level for the combined number shown in this column") : sel2;
        }
        return textInput(`data-limit-building="${esc5(b)}"`, v || "", "Max level for the combined number shown in this column (empty = default)");
      }
    };
    const low = {
      label: "Low warning",
      cell: (key2, qk) => qkGroup(qk) === "resources" && RESOURCES2.includes(key2) ? textInput(`data-limit-res="${key2}"`, o.minOf(key2), `Red background when below this amount (empty = default ${o.defaultMin(key2).toLocaleString()})`) : null
    };
    return tableId === "tnt_resources_table" ? [hide, maxLevel, low] : [hide, maxLevel];
  }
  function optionRow(open, def, keys, qkeys, orig) {
    const cells2 = keys.map((k, i) => i === 0 || !k ? null : def.cell(k, qkeys[i]));
    const first = cells2.findIndex((c, i) => i > 0 && c);
    const labelCss = "font-weight:bold;white-space:nowrap;";
    const label = (text2, align) => `<span style="${labelCss}width:100%;text-align:${align};">${text2}</span>`;
    let html;
    if (first < 2) html = cfgCell(orig[0], label(def.label, "left"), "text-align:left;");
    else {
      html = cfgCell(orig[0], "");
      html += `<td class="tnt_config_label" colspan="${first - 1}" style="padding:4px;${INVIS}text-align:right;${labelCss}">${def.label}</td>`;
    }
    const from = first < 2 ? 1 : first;
    for (let i = from; i < keys.length; i++) html += cfgCell(orig[i], cells2[i]);
    return open + html + "</tr>";
  }
  function groupOfColumns(row0Cells) {
    const map = [];
    row0Cells.slice(1).forEach((c, gi) => {
      const span = parseInt((/colspan="(\d+)"/.exec(c) || [])[1], 10) || 1;
      for (let i = 0; i < span; i++) map.push(gi);
    });
    return map;
  }
  function applyConfigMode(html, o) {
    if (typeof html !== "string" || !html.includes("tnt_subcategory_header")) return html;
    const rows2 = [...html.matchAll(ROW2)].map((m) => ({ start: m.index, end: m.index + m[0].length, html: m[0] }));
    if (rows2.length < 3) return html;
    const cellsOf = rows2.map((r) => r.html.match(CELL2) || []);
    const n2 = cellsOf[1].length;
    if (cellsOf.some((c) => c.length !== n2 && c !== cellsOf[0])) return html;
    const keys = cellsOf[1].map((c, i) => i === 0 ? null : columnKey(c));
    const open = rows2.map((r) => /^<tr\b[^>]*>/.exec(r.html)[0]);
    const colGroup = [null, ...groupOfColumns(cellsOf[0]).map((gi) => (/data-group="([^"]+)"/.exec(cellsOf[0][gi + 1]) || [])[1] || "units")];
    const qkeys = keys.map((k, i) => k ? `${colGroup[i]}:${k}` : null);
    const hiddenIdx = new Set(qkeys.map((k, i) => k && o.hidden.includes(k) ? i : -1).filter((i) => i > 0));
    if (!o.config) {
      if (!hiddenIdx.size) return html;
      const groups = groupOfColumns(cellsOf[0]);
      const keep = (i) => !hiddenIdx.has(i);
      const spanLeft = {};
      groups.forEach((g, ci) => {
        if (keep(ci + 1)) spanLeft[g] = (spanLeft[g] || 0) + 1;
      });
      let out2 = "", pos2 = 0;
      rows2.forEach((r, ri) => {
        out2 += html.slice(pos2, r.start);
        pos2 = r.end;
        let cells2;
        if (ri === 0) {
          cells2 = cellsOf[0].map((c, ci) => ci === 0 ? c : spanLeft[ci - 1] ? c.replace(/colspan="\d+"/, `colspan="${spanLeft[ci - 1]}"`) : "");
        } else cells2 = cellsOf[ri].filter((c, i) => i === 0 || keep(i));
        out2 += open[ri] + cells2.join("") + "</tr>";
      });
      return out2 + html.slice(pos2);
    }
    const lines2 = optionLines(o.tableId, o);
    const last = rows2.length - 1;
    let out = "", pos = 0;
    rows2.forEach((r, ri) => {
      out += html.slice(pos, r.start);
      pos = r.end;
      if (ri === 0) {
        out += r.html;
        return;
      }
      if (ri === 1) {
        const cells2 = cellsOf[1].map((c, i) => hiddenIdx.has(i) ? c.replace(/^<th\b/, '<th style="opacity:.35"') : c);
        out += open[1] + cells2.join("") + "</tr>";
        return;
      }
      if (ri === last) {
        out += `<tr>${`<td class="tnt_config_footer tnt_left" colspan="${n2}" style="padding:4px;border:1px solid #000;background-color:#faeac6;font-size:12px;color:#542C0F;">Click &#9881; to leave config mode</td>`}</tr>`;
        return;
      }
      const line = ri - 2;
      const tr = open[ri].replace("tnt_selected", "tnt_cfg_sel");
      if (line < lines2.length) {
        out += optionRow(tr, lines2[line], keys, qkeys, cellsOf[ri]);
        return;
      }
      out += tr + cellsOf[ri].map((c) => cfgCell(c, "")).join("") + "</tr>";
    });
    return out + html.slice(pos);
  }

  // src/modules/resourceOverview/troopSend.js
  var sel = /* @__PURE__ */ new Set();
  var selKind = null;
  var bound = false;
  var TABLES = "#tnt_army_table, #tnt_navy_table";
  var isDry = () => tnt.settings.get("troopsDryRun", true) !== false;
  var cityName = (id) => tnt.data.storage.city?.[id]?.name || String(id);
  function toast2(msg) {
    let t = document.getElementById("tntShipToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "tntShipToast";
      t.style.cssText = "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2b2418;color:#f3e6bd;padding:8px 14px;border-radius:6px;z-index:100001;font:13px Arial,sans-serif;max-width:80vw";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(toast2._t);
    toast2._t = setTimeout(() => {
      t.style.display = "none";
    }, 6e3);
  }
  function paint() {
    document.querySelectorAll(`${TABLES.split(", ").map((t) => t + " td.tnt_unit[data-unit]").join(", ")}`).forEach((td) => {
      const on = sel.has(`${td.closest("tr").dataset.cityId}|${td.dataset.unit}`);
      td.style.outline = on ? "2px solid #2e7d32" : "";
      td.style.outlineOffset = on ? "-2px" : "";
      td.style.backgroundColor = on ? "#d9efc9" : "";
    });
    document.querySelectorAll(TABLES.split(", ").map((t) => t + " td[data-sumcell]").join(", ")).forEach((td) => {
      const cityId = td.closest("tr").dataset.cityId, kind = td.closest("table").id === "tnt_army_table" ? "army" : "fleet";
      const codes = Object.keys(tnt.data.storage.city?.[cityId]?.[kind] || {}).filter((c) => atHome(cityId, c, kind) > 0);
      const on = codes.length > 0 && selKind === kind && codes.every((c) => sel.has(`${cityId}|${c}`));
      td.style.outline = on ? "2px solid #2e7d32" : "";
      td.style.outlineOffset = on ? "-2px" : "";
      td.style.backgroundColor = on ? "#d9efc9" : "";
    });
  }
  function clear() {
    sel.clear();
    selKind = null;
    paint();
  }
  var atHome = (cityId, code, kind) => tnt.data.storage.city?.[cityId]?.[kind]?.[code] || 0;
  function toggle(cityId, code, kind, add) {
    if (selKind && selKind !== kind) {
      sel.clear();
    }
    selKind = kind;
    const key2 = `${cityId}|${code}`;
    if (!add) {
      const only = sel.size === 1 && sel.has(key2);
      sel.clear();
      if (!only) sel.add(key2);
    } else if (sel.has(key2)) sel.delete(key2);
    else sel.add(key2);
    if (!sel.size) selKind = null;
    paint();
  }
  function toggleTown(cityId, kind, add) {
    if (selKind && selKind !== kind) sel.clear();
    selKind = kind;
    const codes = Object.keys(tnt.data.storage.city?.[cityId]?.[kind] || {}).filter((c) => atHome(cityId, c, kind) > 0);
    const all = codes.length > 0 && codes.every((c) => sel.has(`${cityId}|${c}`));
    if (!add) sel.clear();
    codes.forEach((c) => {
      if (all) sel.delete(`${cityId}|${c}`);
      else sel.add(`${cityId}|${c}`);
    });
    if (!sel.size) selKind = null;
    paint();
  }
  function plan(dstId, wanted) {
    const bySrc = {};
    for (const key2 of sel) {
      const [src, code] = key2.split("|");
      if (String(src) === String(dstId)) continue;
      const n2 = wanted(src, code);
      if (n2 > 0) (bySrc[src] || (bySrc[src] = {}))[code] = n2;
    }
    return bySrc;
  }
  async function send(dstId, wanted = (src, code) => atHome(src, code, selKind)) {
    const kind = selKind;
    const bySrc = plan(dstId, wanted);
    const srcs = Object.keys(bySrc);
    if (!srcs.length) {
      toast2("TNT: nothing to send there (the selected units are already in that town or none are at home).");
      return;
    }
    const dry = isDry();
    const lines2 = [];
    for (const src of srcs) {
      const r = await tnt.ikariam.do.troops.deploy({ srcId: src, dstId, kind, units: bySrc[src], dryRun: dry });
      if (!r.ok) {
        lines2.push(`${cityName(src)}: not sent. ${r.text}`);
        continue;
      }
      lines2.push(`${cityName(src)} \u2192 ${cityName(dstId)}: ${r.total} unit${r.total > 1 ? "s" : ""}`);
      if (!dry) {
        const city = tnt.data.storage.city?.[src];
        if (city) {
          applyTransfer(city, { army: kind === "army" ? r.units : {}, fleet: kind === "fleet" ? r.units : {} }, -1);
          city.militaryAt = Date.now() + 12e4;
        }
      }
    }
    if (!dry) {
      try {
        tnt.core.storage.save();
        tnt.dataCollector.show();
      } catch (e) {
      }
    }
    toast2(`${dry ? "TNT dry run, nothing was sent. Would deploy " : "Deployed "}${lines2.join("; ")}`);
    clear();
  }
  function closeMenu() {
    document.getElementById("tntTroopMenu")?.remove();
  }
  function menu(x, y, items) {
    closeMenu();
    const m = document.createElement("div");
    m.id = "tntTroopMenu";
    m.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:100002;background:#fdf7dd;border:1px solid #542c0f;box-shadow:2px 2px 6px rgba(0,0,0,.4);font:12px Arial,sans-serif;min-width:200px;padding:2px 0`;
    items.forEach((it) => {
      if (!it) {
        const hr = document.createElement("div");
        hr.style.cssText = "border-top:1px solid #d9c79a;margin:2px 0";
        m.appendChild(hr);
        return;
      }
      const d = document.createElement("div");
      d.textContent = it.label;
      d.style.cssText = `padding:4px 12px;${it.off ? "color:#9a9078;" : "cursor:pointer;"}`;
      if (!it.off) {
        d.onmouseenter = () => {
          d.style.background = "#e9d9a8";
        };
        d.onmouseleave = () => {
          d.style.background = "";
        };
        d.onclick = () => {
          closeMenu();
          it.run();
        };
      }
      m.appendChild(d);
    });
    document.body.appendChild(m);
  }
  function dialog(dstId) {
    const rows2 = [...sel].map((k) => {
      const [src, code] = k.split("|");
      return { src, code, max: atHome(src, code, selKind) };
    }).filter((r) => r.max > 0 && String(r.src) !== String(dstId));
    if (!rows2.length) {
      toast2("TNT: select units that are at home in another town first.");
      return;
    }
    document.getElementById("tntTroopDlg")?.remove();
    const d = document.createElement("div");
    d.id = "tntTroopDlg";
    d.style.cssText = "position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:100003;background:#fdf7dd;border:2px solid #542c0f;padding:10px 14px;font:12px Arial,sans-serif;box-shadow:3px 3px 10px rgba(0,0,0,.5)";
    const unitName = (c) => (selKind === "army" ? TNT_ARMY_UNITS : TNT_FLEET_UNITS).find((u) => u.code === c)?.name || c;
    d.innerHTML = `<div style="font-weight:bold;margin-bottom:6px">Deploy to ${cityName(dstId)}${isDry() ? " (dry run)" : ""}</div>` + rows2.map((r, i) => `<div style="margin:3px 0"><span style="display:inline-block;width:150px">${cityName(r.src)}, ${unitName(r.code)}</span><input type="number" min="0" max="${r.max}" value="${r.max}" data-i="${i}" style="width:70px"> of ${r.max}</div>`).join("") + '<div style="margin-top:8px;text-align:right"><button data-a="go">Deploy</button> <button data-a="no">Cancel</button></div>';
    document.body.appendChild(d);
    d.onclick = (e) => {
      const a = e.target.dataset?.a;
      if (!a) return;
      if (a === "no") return d.remove();
      const amounts = {};
      d.querySelectorAll("input").forEach((inp) => {
        const r = rows2[Number(inp.dataset.i)];
        amounts[`${r.src}|${r.code}`] = Math.max(0, Math.min(r.max, Math.floor(Number(inp.value) || 0)));
      });
      d.remove();
      send(dstId, (src, code) => amounts[`${src}|${code}`] || 0);
    };
  }
  function onContext(e) {
    const td = e.target.closest?.(`${TABLES.split(", ").map((t) => t + " td").join(", ")}`);
    if (!td) return;
    const table = td.closest("table"), kind = table.id === "tnt_army_table" ? "army" : "fleet";
    const tr = td.closest("tr"), cityId = tr?.dataset.cityId;
    if (!cityId) return;
    const unitCell = td.matches("td.tnt_unit[data-unit]");
    const cityCell = td.matches("td.tnt_city");
    if (!unitCell && !cityCell) return;
    e.preventDefault();
    const items = [];
    if (unitCell) {
      const code = td.dataset.unit;
      items.push({ label: "Select this cell", run: () => toggle(cityId, code, kind, true) });
      items.push({ label: "Select this unit in every town", run: () => {
        if (selKind !== kind) sel.clear();
        selKind = kind;
        Object.keys(tnt.data.storage.city || {}).forEach((id) => {
          if (atHome(id, code, kind) > 0) sel.add(`${id}|${code}`);
        });
        paint();
      } });
      items.push({ label: "Select everything in this town", run: () => {
        if (selKind !== kind) sel.clear();
        selKind = kind;
        Object.keys(tnt.data.storage.city?.[cityId]?.[kind] || {}).forEach((c) => {
          if (atHome(cityId, c, kind) > 0) sel.add(`${cityId}|${c}`);
        });
        paint();
      } });
    }
    if (cityCell) {
      const ok = sel.size > 0 && selKind === kind;
      items.push({ label: ok ? `Deploy selection to ${cityName(cityId)} (all)` : "Deploy selection here (select units first)", off: !ok, run: () => send(cityId) });
      items.push({ label: "Deploy half of the selection here", off: !ok, run: () => send(cityId, (s, c) => Math.floor(atHome(s, c, kind) / 2)) });
      items.push({ label: "Choose amounts and deploy\u2026", off: !ok, run: () => dialog(cityId) });
    }
    items.push(null, { label: "Clear selection", off: !sel.size, run: clear });
    menu(e.clientX, e.clientY, items);
  }
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener("click", (e) => {
      if (!e.target.closest) return;
      const cell = e.target.closest(`${TABLES.split(", ").map((t) => t + " td").join(", ")}`);
      const menuEl = e.target.closest("#tntTroopMenu");
      if (!menuEl) closeMenu();
      if (!cell) return;
      const table = cell.closest("table"), kind = table.id === "tnt_army_table" ? "army" : "fleet";
      const cityId = cell.closest("tr")?.dataset.cityId;
      if (cell.matches("td.tnt_unit[data-unit]")) {
        if (!cityId) return;
        e.preventDefault();
        e.stopPropagation();
        toggle(cityId, cell.dataset.unit, kind, e.ctrlKey || e.metaKey);
        return;
      }
      if (cell.matches("td[data-sumcell]")) {
        if (!cityId) return;
        e.preventDefault();
        e.stopPropagation();
        toggleTown(cityId, kind, e.ctrlKey || e.metaKey);
        return;
      }
      if (cell.matches("td.tnt_city") && sel.size && selKind === kind && cityId) {
        e.preventDefault();
        e.stopImmediatePropagation();
        send(cityId);
      }
    }, true);
    document.addEventListener("contextmenu", onContext);
  }

  // src/modules/resourceOverview/tableBuilder.js
  var stripsHtml = (progs) => {
    if (!progs || !progs.length) return "";
    const rows2 = progs.map((p, i) => p === null || p === void 0 ? `<span style="position:absolute;left:0;right:0;bottom:${i * 3}px;height:3px;background:#d8d2bc;"></span>` : `<span style="position:absolute;left:0;right:0;bottom:${i * 3}px;height:3px;"><span style="position:absolute;left:0;width:${(p * 100).toFixed(1)}%;top:0;bottom:0;background:#7cc47c;"></span><span style="position:absolute;left:${(p * 100).toFixed(1)}%;width:1px;top:0;bottom:0;background:#555;"></span></span>`).join("");
    return `<span style="position:absolute;left:0;right:0;bottom:0;height:${progs.length * 3}px;pointer-events:none;">${rows2}</span>`;
  };
  var capitalMark = (city) => city && city.isCapital ? '<img class="tnt_capital" src="//gf1.geo.gfsrv.net/cdn6c/25dc11c13d58746265b98c96fed611.png" alt="Capital" title="Capital" style="float:right;height:16px;width:auto;margin-left:4px">' : "";
  var RESOURCE_GROUPS = ["cityInfo", "resources", "military", "mines", "transport"];
  var GOODS_COLOR = { wood: "#8b5a2b", wine: "#8e44ad", marble: "#9a9a9a", crystal: "#4a90d9", sulfur: "#e8cf1c" };
  var GROUP_TH_STYLE = "background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;cursor:move;";
  var groupTh = (group, span, label) => `<th colspan="${span}" class="tnt_category_header tnt_group_header" draggable="true" data-group="${group}" title="Drag to reorder" style="${GROUP_TH_STYLE}">${label}</th>`;
  var unitTags = (come, train, titleCome, titleTrain) => come || train ? `<span style="float:left;font-size:9px;line-height:14px;font-weight:normal;">${come ? `<span style="color:#2a7a2a;" title="${titleCome}">+${come.toLocaleString()}</span>` : ""}${come && train ? " " : ""}${train ? `<span style="color:#c0392b;" title="${titleTrain}">+${train.toLocaleString()}</span>` : ""}</span>` : "";
  var unitExtras = (kind, cityId) => {
    const now = Date.now(), sum2 = (o) => Object.values(o).reduce((a, n2) => a + n2, 0);
    let come = 0, train = 0;
    for (const e of tnt.data.storage.troopMoves?.events || []) {
      if (!e.own || e.hostile || !Number.isFinite(e.arriveAt) || !(e.arriveAt > now)) continue;
      if (cityId !== null && String(e.to?.id) !== String(cityId)) continue;
      come += sum2(transferOf(e)[kind]);
    }
    for (const [id, rec] of Object.entries(tnt.data.storage.training || {})) {
      if (cityId !== null && String(id) !== String(cityId)) continue;
      train += sum2(pendingUnits(rec?.[kind]?.batches, now).units);
    }
    return { come, train };
  };
  tnt.tableBuilder = {
    // Config mode per table (gear button in the City header), see configMode.js
    configMode: { resources: false, buildings: false },
    // Hidden columns of a table as 'group:key'. In config mode the columns switched off by an Options setting are included (they are
    // drawn, dimmed, so they can be switched on again).
    hiddenColumnsFor(tableId, type) {
      const list = ((tnt.settings.get("hiddenColumns") || {})[tableId] || []).slice();
      if (type === "resources" && this.configMode.resources) {
        const real = this.realDisplaySettings();
        Object.entries(HIDE_OPTION).forEach(([qk, opt2]) => {
          if (!tnt.settings.get(opt2, true) || qk.startsWith("resources:") && !real.showResources) list.push(qk);
        });
      }
      return list;
    },
    // The display settings the way the Options window has them; the Resources table in config mode shows every column.
    realDisplaySettings() {
      return tnt.settings.getResourceDisplaySettings();
    },
    // Quick jump list: with all four tables switched off the panel only keeps a list of the towns (click = go to that town)
    buildJumpList() {
      const cities = tnt.data.storage.city || {};
      const ids = tnt.dataCollector.sortCities();
      if (!ids.length) return "";
      const currentCityId = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
      const th = "padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;";
      let html = '<table id="tnt_jump_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>';
      html += '<tr class="tnt_category_header"><th class="tnt_category_header" style="background-color:#DBBE8C;border:1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th></tr>';
      html += `<tr class="tnt_subcategory_header"><th class="tnt_center tnt_bold" style="position:relative;${th}"><div style="position:relative; min-width:120px; text-align:center;"><span style="display:inline-block; text-align:center; min-width:60px;">City</span></div></th></tr>`;
      ids.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const sel2 = cityId == currentCityId ? ' class="tnt_selected"' : "";
        html += `<tr data-city-id="${cityId}"${sel2}><td class="tnt_city tnt_left" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;"><a href="#" class="tnt_city_link" data-city-id="${cityId}">${capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood)} ${tnt.get.city.name(cityId)}</a></td></tr>`;
      });
      return html + "</tbody></table>";
    },
    buildTable(type) {
      const shown = tnt.settings.getResourceDisplaySettings();
      if (type === "resources" && !shown.showResourcesTable) return !shown.showBuildingsTable && !shown.showArmy && !shown.showFleet ? this.buildJumpList() : "";
      if (type === "buildings" && !shown.showBuildingsTable) return "";
      let html = "";
      if (type === "resources") html = this.buildResourceTable();
      else if (type === "buildings") html = this.buildBuildingTable();
      else if (type === "army" || type === "navy") html = this.buildMilitaryTable(type);
      const saved2 = tnt.settings.get("columnOrder") || {};
      const id = { resources: "tnt_resources_table", buildings: "tnt_buildings_table", army: "tnt_army_table", navy: "tnt_navy_table" }[type];
      const ordered = id ? orderTableColumns(html, saved2[id] || {}) : html;
      if (type !== "resources" && type !== "buildings") return ordered;
      return applyConfigMode(ordered, {
        tableId: id,
        config: !!this.configMode[type],
        hidden: this.hiddenColumnsFor(id, type),
        maxOf: (b) => tnt.settings.getMaxedLvl(b),
        maxCustom: (b) => tnt.settings.isMaxCustom(b),
        minOf: (r) => tnt.settings.getMinLimit(r),
        defaultMin: (r) => tnt.settings.defaultMinLimit(r)
      });
    },
    // Ships on their way to each town (Trade Fleet view): per town counts, progress strips and next arrival, and the kinds that have a column.
    // A kind only gets a column while some town has ships of it coming (`always` = config mode: both).
    transportInfo(cities, sortedCityIds, always) {
      const shipsIn = {};
      const allRoutes = routesWithEstimates(tnt.data.storage.fleetRoutes?.routes, tnt.data.storage.movements?.fleets, cities).routes;
      sortedCityIds.forEach((id) => {
        const c = cities[id] || {};
        const now = Date.now(), fl = incomingTo(tnt.data.storage.movements, id, now, null, c.cityName || c.name || null);
        shipsIn[id] = shipsTotals(fl);
        const prog = (f) => f ? transportPlan(f, allRoutes, tnt.data.storage.fleetLoad, now) : null;
        const main = (f) => Object.entries(f.cargo || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
        const progs = (test) => fl.filter((f) => !f.troops && test(f)).slice(0, 5).map((f) => ({ v: prog(f), key: main(f) }));
        shipsIn[id].pctTransporter = progs((f) => f.ships?.transport || f.ships?.premium);
        shipsIn[id].pctFreighter = progs((f) => f.ships?.freighter);
        const routes = allRoutes;
        const eta = (test) => {
          const f = fl.find((x) => !x.troops && test(x));
          return f ? (f.arriveAt - now) / 1e3 + (f.loading && routes?.[routeKey(f)] ? routes[routeKey(f)] : 0) : null;
        };
        shipsIn[id].etaTransporter = eta((f) => f.ships?.transport || f.ships?.premium);
        shipsIn[id].etaFreighter = eta((f) => f.ships?.freighter);
      });
      const tKinds = ["transporter", "freighter"].filter((k) => always || sortedCityIds.some((id) => shipsIn[id][k] > 0));
      return { shipsIn, tKinds };
    },
    // The td cells of the Transport columns of one town (one per kind in tKinds)
    transportCells(shipsIn, tKinds, cityId) {
      let html = "";
      const s = shipsIn[cityId];
      tKinds.forEach((k) => {
        const n2 = s[k], pct3 = s[k === "transporter" ? "pctTransporter" : "pctFreighter"];
        const bg = "background-color:#fdf7dd;";
        let strips = "";
        if (pct3 && pct3.length) {
          const seg = (l, w2, bgc, i) => w2 > 1e-4 ? `<span style="position:absolute;left:${(l * 100).toFixed(2)}%;width:${(w2 * 100).toFixed(2)}%;top:${i * 20}%;height:20%;background:${bgc};"></span>` : "";
          strips = pct3.map(({ v, key: key2 }, i) => {
            const c = GOODS_COLOR[key2] || "#7cc47c";
            if (v === null) return seg(0, 1, `${c}66`, i);
            const { L, P } = v;
            const at = Math.max(0, Math.min(1, P));
            return seg(0, L, "#ea6b62", i) + seg(L, 1 - L, c, i) + `<span style="position:absolute;left:${(at * 100).toFixed(2)}%;margin-left:${at >= 1 ? -2 : at <= 0 ? 0 : -1}px;width:2px;top:${i * 20}%;height:20%;background:#000;"></span>`;
          }).join("");
          strips = `<span style="position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;">${strips}</span>`;
        }
        const w = "width:70px;min-width:70px;";
        const txt3 = "color:#000;";
        const eta = s[k === "transporter" ? "etaTransporter" : "etaFreighter"];
        const etaHtml = eta !== null && eta !== void 0 ? `<span title="next arrival" style="position:relative;float:left;font-size:10px;font-weight:bold;margin-top:2px;color:#000;">${formatDuration(eta)}</span>` : "";
        html += n2 > 0 ? `<td class="tnt_transport tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;position:relative;${bg}${w}font-weight:bold;${txt3}">${strips}${etaHtml}<span style="position:relative;">${n2.toLocaleString()}</span></td>` : `<td class="tnt_transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${w}"></td>`;
      });
      return html;
    },
    buildResourceTable() {
      const cities = tnt.data.storage.city || {};
      const sortedCityIds = tnt.dataCollector.sortCities();
      const settings = tnt.settings.getResourceDisplaySettings();
      if (this.configMode.resources) {
        for (const k of Object.keys(settings)) if (k.startsWith("show")) settings[k] = true;
      }
      const currentCityId = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
      if (!this.configMode.resources && tnt.settings.get("cityAutoHideGreen", false) === true && sortedCityIds.length) {
        const all = (fn) => sortedCityIds.every((id) => {
          try {
            return fn(id, cities[id] || {}) === true;
          } catch {
            return false;
          }
        });
        const on = (k) => tnt.settings.get("cityHideFinished" + k, true) !== false;
        if (on("Population") && all((id, c) => Number.isFinite(c.townHall?.housing) && c.townHall.housing > 0 && Math.round(c.population) >= c.townHall.housing)) settings.showPopulation = false;
        if (on("Citizens") && all((id, c) => {
          const open = tnt.tooltip?.openJobs ? tnt.tooltip.openJobs(id) : null;
          return open !== null && Number.isFinite(c.citizens) && Math.min(Math.floor(c.citizens), open) < 1;
        })) settings.showCitizens = false;
        if (on("Gold") && all((id) => {
          const g = tnt.dataCollector.cityNetGold(id);
          return g !== null && g >= 0;
        })) settings.showGold = false;
        if (on("Scientists") && all((id, c) => Number.isFinite(c.townHall?.scientists) && Number.isFinite(c.academy?.maxScientists) && c.townHall.scientists >= c.academy.maxScientists)) settings.showScientists = false;
      }
      if (sortedCityIds.length === 0) {
        return "<div>No city data available</div>";
      }
      const { shipsIn, tKinds } = this.transportInfo(cities, sortedCityIds, this.configMode.resources || tnt.settings.get("cityTransportOnlyWhenComing", true) === false);
      if (!tKinds.length) settings.showTransport = false;
      if (settings.showHappiness && !this.configMode.resources && tnt.settings.get("cityAutoHideGreen", false) === true && tnt.settings.get("cityHideFinishedHappiness", true) !== false) {
        const sats = sortedCityIds.map((id) => tnt.data?.storage?.city?.[id]?.townHall?.satisfaction);
        if (sats.length && sats.every((v) => Number.isFinite(v) && v > 0 && v < 90)) settings.showHappiness = false;
      }
      let cityColspan = 0;
      if (settings.showTownHall) cityColspan++;
      if (settings.showPalace) cityColspan++;
      if (settings.showPopulation) cityColspan++;
      if (settings.showCitizens) cityColspan++;
      if (settings.showGold) cityColspan++;
      if (settings.showScientists) cityColspan++;
      if (settings.showHappiness) cityColspan++;
      if (settings.showSpecialty) cityColspan++;
      let resourcesSpan = 0;
      if (settings.showWood) resourcesSpan++;
      if (settings.showWine) resourcesSpan++;
      if (settings.showMarble) resourcesSpan++;
      if (settings.showCrystal) resourcesSpan++;
      if (settings.showSulfur) resourcesSpan++;
      let militarySpan = 0;
      if (settings.showMilitaryUnits) militarySpan++;
      if (settings.showNavy) militarySpan++;
      const transportSpan = settings.showTransport ? tKinds.length : 0;
      const minesSpan = settings.showMines ? 2 : 0;
      let html = '<table id="tnt_resources_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>';
      const seg = (fn) => {
        const saved2 = html;
        html = "";
        fn();
        const out = html;
        html = saved2;
        return out;
      };
      const order = applyGroupOrder(RESOURCE_GROUPS, tnt.settings.get("resourceGroupOrder"));
      const join = (parts) => order.map((k) => parts[k] || "").join("");
      html += '<tr class="tnt_category_header">';
      html += '<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th>';
      html += join({
        cityInfo: cityColspan > 0 ? groupTh("cityInfo", cityColspan, "City Info") : "",
        resources: resourcesSpan > 0 ? groupTh("resources", resourcesSpan, "Resources") : "",
        military: militarySpan > 0 ? groupTh("military", militarySpan, "Military") : "",
        mines: minesSpan > 0 ? groupTh("mines", minesSpan, "Mines") : "",
        transport: transportSpan > 0 ? groupTh("transport", transportSpan, "Transport") : ""
      });
      html += "</tr>";
      html += '<tr class="tnt_subcategory_header">';
      html += '<th class="tnt_center tnt_bold" style="position:relative;text-align:center;padding:4px;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
      html += '<div style="position:relative; min-width:120px; text-align:center;">';
      html += '<span class="tnt_gear' + (tnt.tableBuilder.configMode.resources ? " tnt_gear_on" : "") + '" data-config-table="resources" title="Configure the table (click again to leave)">&#9881;</span>';
      html += '<span style="display:inline-block; text-align:center; min-width:60px;">City</span>';
      html += "</div></th>";
      const hp = {};
      hp.cityInfo = seg(() => {
        if (settings.showTownHall) {
          html += '<th class="tnt_center tnt_bold" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="townHallHeader" style="display:inline-block;line-height:0;">';
          html += `<a href="#" style="display:inline-block;line-height:0;" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=0&helpId=1');return false;">`;
          html += '<img class="tnt_resource_icon tnt_building_icon" src="/cdn/all/both/img/city/townhall_l.png">';
          html += "</a></span></th>";
        }
        if (settings.showPalace) {
          html += '<th class="tnt_center tnt_bold tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="header" data-building-type="palaceOrColony" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += `<a href="#" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=11&helpId=1');return false;"><img class="tnt_resource_icon tnt_building_icon tnt_tooltip_target" src="/cdn/all/both/img/city/palace_l.png" alt="Palace" data-tooltip-section="building" data-tooltip-context="header" data-building-type="palaceOrColony"></a>`;
          html += "</th>";
        }
        if (settings.showPopulation) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="population">' + tnt.dataCollector.getIcon("population") + "</span></th>";
        }
        if (settings.showCitizens) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="citizens">' + tnt.dataCollector.getIcon("citizens") + "</span></th>";
        }
        if (settings.showGold) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="gold" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="goldHeader" style="display:inline-block;">' + icon("gold", "") + "</span></th>";
        }
        if (settings.showScientists) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span data-resource="scientists" title="Scientists" style="display:inline-block;">' + icon("scientist", "") + "</span></th>";
        }
        if (settings.showHappiness) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          const empire = empireMood(sortedCityIds.map((id) => cities[id]?.townHall?.mood)).face || "happy";
          html += `<span class="tnt_tooltip_target" data-resource="happiness" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="happinessHeader" style="display:inline-block;line-height:0;"><img class="tnt_resource_icon" src="/cdn/all/both/smilies/${empire}.png" alt="Happiness"></span></th>`;
        }
        if (settings.showSpecialty) {
          html += `<th class="tnt_center" title="Specialty: the building in position ${settings.specialtyPosition} of each town" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
          html += '<span data-resource="specialty" style="font-size:15px;line-height:15px;">&#9733;</span></th>';
        }
      });
      hp.resources = seg(() => {
        if (settings.showWood) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="wood">' + tnt.dataCollector.getIcon(0) + "</span></th>";
        }
        if (settings.showWine) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="wine">' + tnt.dataCollector.getIcon(1) + "</span></th>";
        }
        if (settings.showMarble) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="marble">' + tnt.dataCollector.getIcon(2) + "</span></th>";
        }
        if (settings.showCrystal) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="crystal">' + tnt.dataCollector.getIcon(3) + "</span></th>";
        }
        if (settings.showSulfur) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="sulfur">' + tnt.dataCollector.getIcon(4) + "</span></th>";
        }
      });
      hp.military = seg(() => {
        if (settings.showMilitaryUnits) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="militaryUnits">' + tnt.dataCollector.getIcon("militaryUnits") + "</span></th>";
        }
        if (settings.showNavy) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="navy">' + tnt.dataCollector.getIcon("navy") + "</span></th>";
        }
      });
      hp.mines = seg(() => {
        if (settings.showMines) html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;"><span class="tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="header" data-mine="wood">' + tnt.dataCollector.getIcon(0) + "</span></th>";
        if (settings.showMines) html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;"><span class="tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="header" data-mine="luxury"><img class="tnt_resource_icon" alt="Resources" src="//gf2.geo.gfsrv.net/cdn77/71de7ac5a3d6db694906cf6d28d913.png"></span></th>';
      });
      hp.transport = seg(() => {
        if (settings.showTransport) {
          const th = "padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;width:70px;min-width:70px;";
          if (tKinds.includes("transporter")) html += `<th class="tnt_center" style="${th}"><span data-resource="transporter" title="Merchant ships on their way" style="display:inline-block;">${icon("ship", "merchant ship")}</span></th>`;
          if (tKinds.includes("freighter")) html += `<th class="tnt_center" style="${th}"><span data-resource="freighter" title="Freighters on their way" style="display:inline-block;">${icon("freighter", "freighter")}</span></th>`;
        }
      });
      html += join(hp);
      html += "</tr>";
      sortedCityIds.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const isCurrentCity = cityId == currentCityId;
        const hasConstruction = city.hasConstruction;
        const isVisited = tnt.citySwitcher.isActive && tnt.citySwitcher.visitedCities.includes(cityId);
        const progressClass = this.getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited);
        const rowClass = isCurrentCity ? ' class="tnt_selected"' : "";
        if (tnt.citySwitcher.isActive) {
        }
        html += `<tr data-city-id="${cityId}"${rowClass}>`;
        const cityTip = !((settings.showTownHall || settings.showPalace) && tnt.settings.get("tooltipCityOnlyAlone", true) !== false);
        html += `<td class="tnt_city tnt_left${progressClass}${cityTip ? " tnt_tooltip_target" : ""}"${cityTip ? ' data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="city"' : ""} data-city-id="${cityId}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;">`;
        html += `<a href="#" class="tnt_city_link" data-city-id="${cityId}">`;
        html += capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood) + " " + tnt.get.city.name(cityId);
        html += "</a></td>";
        const p = {};
        p.cityInfo = seg(() => {
          let townHallLevel = "-";
          let townHallGreen = false;
          if (city.buildings && Array.isArray(city.buildings["townHall"]) && city.buildings["townHall"].length > 0) {
            const arr = city.buildings["townHall"];
            townHallLevel = arr.reduce((acc, b) => acc + (parseInt(b.level) || 0), 0);
            if (arr.some((b) => b.upgradable)) townHallGreen = true;
          }
          const thFirst = city.buildings && Array.isArray(city.buildings["townHall"]) ? city.buildings["townHall"][0] : null;
          const thOpen = thFirst && thFirst.position !== void 0 ? ` data-open-view="townHall" data-open-position="${thFirst.position}"` : "";
          const thBuilding = city.buildings && Array.isArray(city.buildings["townHall"]) ? city.buildings["townHall"] : [];
          const thBuilding_cons = thBuilding.some((b) => b.underConstruction);
          const thMax = tnt.settings.getMaxedLvl("townHall");
          const thMaxed = thMax && !thBuilding_cons && typeof townHallLevel === "number" && townHallLevel >= thMax;
          if (settings.showTownHall) html += `<td class="tnt_building_level${townHallGreen ? " green" : ""}${thMaxed ? " tnt_building_maxed" : ""} tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="townHall" data-city-id="${cityId}"${thOpen} style="padding:4px;text-align:center;border:1px solid #000;background-color:${thBuilding_cons ? "#80404050" : "#fdf7dd"};${thOpen ? "cursor:pointer;" : ""}">${townHallLevel}</td>`;
          if (settings.showPalace) {
            const merged = (city.buildings?.palace || []).concat(city.buildings?.palaceColony || []);
            html += tnt.tableBuilder.renderBuildingLevelCell(merged, "palaceOrColony", cityId);
          }
          if (settings.showPopulation) {
            const val2 = parseInt(Math.round(city.population)).toLocaleString();
            const popFull = Number.isFinite(city.townHall?.housing) && city.townHall.housing > 0 && Math.round(city.population) >= city.townHall.housing;
            html += `<td class="tnt_population tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="population" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${popFull ? "color:#060;font-weight:bold;" : ""}">${val2}</td>`;
          }
          if (settings.showCitizens) {
            const val2 = parseInt(Math.round(city.citizens)).toLocaleString();
            const pop = Math.round(city.population);
            let cCol = "";
            const open = tnt.tooltip?.openJobs ? tnt.tooltip.openJobs(cityId) : null;
            if (Number.isFinite(city.citizens) && Number.isFinite(pop) && pop > 0 && open !== null) {
              const could = Math.min(Math.floor(city.citizens), open);
              const share = Math.min(1, could / pop / 0.25);
              cCol = `color:hsl(${Math.round(120 * (1 - share))},75%,28%);${could < 1 ? "font-weight:bold;" : ""}`;
            }
            html += `<td class="tnt_citizens tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="citizens" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${cCol}">${val2}</td>`;
          }
          if (settings.showGold) {
            const g = tnt.dataCollector.cityNetGold(cityId);
            const gTxt = g === null ? "?" : `${g < 0 ? "-" : "+"}${Math.abs(Math.round(g)).toLocaleString()}`;
            const gCol = g === null ? "" : g < 0 ? "color:#b00;" : "color:#060;";
            html += `<td class="tnt_gold tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="gold" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${gCol}">${gTxt}</td>`;
          }
          if (settings.showScientists) {
            const sc = city.townHall?.scientists;
            const mx = city.academy?.maxScientists;
            const sTxt = Number.isFinite(sc) ? Math.round(sc).toLocaleString() : "?";
            const full = Number.isFinite(sc) && Number.isFinite(mx) && sc >= mx;
            html += `<td class="tnt_scientists" data-city-id="${cityId}" title="${Number.isFinite(mx) ? `Academy takes ${mx}` : "Academy capacity not seen yet (open the Academy)"}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${full ? "color:#060;font-weight:bold;" : ""}">${sTxt}</td>`;
          }
          if (settings.showHappiness) {
            const th = city.townHall;
            const sat = Number.isFinite(th?.satisfaction) ? th.satisfaction : null;
            const tvFirst = Array.isArray(city.buildings?.tavern) ? city.buildings.tavern[0] : null;
            const tavernOpen = tvFirst && tvFirst.position !== void 0 ? ` data-open-view="tavern" data-open-position="${tvFirst.position}"` : "";
            const state3 = moodFace(th?.mood);
            const face = state3 ? `<img class="tnt_resource_icon" src="/cdn/all/both/smilies/${state3}.png" alt="${state3}"> ` : "";
            html += `<td class="tnt_happiness tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="happiness" data-city-id="${cityId}"${tavernOpen} style="cursor:pointer;padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${sat !== null && sat < 0 ? "color:#b00;" : ""}">${face}${sat === null ? "?" : Math.round(sat).toLocaleString()}</td>`;
          }
          if (settings.showSpecialty) {
            let spec = null;
            for (const [type, list] of Object.entries(city.buildings || {})) {
              const hit = Array.isArray(list) ? list.find((b) => String(b.position) === String(settings.specialtyPosition)) : null;
              if (hit) {
                spec = { type, level: hit.level };
                break;
              }
            }
            const def = spec ? TNT_BUILDING_DEFINITIONS.find((d) => d.key === spec.type) : null;
            if (spec && def) {
              html += `<td class="tnt_specialty tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="${spec.type}" data-city-id="${cityId}" data-open-view="${def.viewName || def.key}" data-open-position="${settings.specialtyPosition}" style="padding:4px;text-align:center;border:1px solid #000;background-color:#fdf7dd;cursor:pointer;"><img class="tnt_resource_icon" src="${def.icon}" alt="${def.name}" style="pointer-events:none;"></td>`;
            } else {
              html += `<td class="tnt_specialty" data-city-id="${cityId}" style="padding:4px;text-align:center;border:1px solid #000;background-color:#fdf7dd;"></td>`;
            }
          }
        });
        p.resources = seg(() => {
          if (settings.showWood) {
            const cssClass = tnt.dataCollector.checkMinMax(city, 0);
            html += `<td class="tnt_wood${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="wood" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;color:black;">${city.wood.toLocaleString()}</td>`;
          }
          if (settings.showWine) {
            const cssClass = tnt.dataCollector.checkMinMax(city, 1);
            const fontWeight = city.producedTradegood == 1 ? "font-weight:bold;color:black;" : "";
            html += `<td class="tnt_wine${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="wine" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.wine.toLocaleString()}</td>`;
          }
          if (settings.showMarble) {
            const cssClass = tnt.dataCollector.checkMinMax(city, 2);
            const fontWeight = city.producedTradegood == 2 ? "font-weight:bold;color:black;" : "";
            html += `<td class="tnt_marble${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="marble" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.marble.toLocaleString()}</td>`;
          }
          if (settings.showCrystal) {
            const cssClass = tnt.dataCollector.checkMinMax(city, 3);
            const fontWeight = city.producedTradegood == 3 ? "font-weight:bold;color:black;" : "";
            html += `<td class="tnt_crystal${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="crystal" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.crystal.toLocaleString()}</td>`;
          }
          if (settings.showSulfur) {
            const cssClass = tnt.dataCollector.checkMinMax(city, 4);
            const fontWeight = city.producedTradegood == 4 ? "font-weight:bold;color:black;" : "";
            html += `<td class="tnt_sulfur${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="sulfur" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.sulfur.toLocaleString()}</td>`;
          }
        });
        p.military = seg(() => {
          if (settings.showMilitaryUnits) {
            const militaryUnitsDisplay = city.militaryUnits !== null && city.militaryUnits !== void 0 ? city.militaryUnits.toLocaleString() : "-";
            html += `<td class="tnt_military_units tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="army" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;">${(() => {
              const x = unitExtras("army", cityId);
              return unitTags(x.come, x.train, "soldiers on their way to this town", "soldiers in training");
            })()}${militaryUnitsDisplay}</td>`;
          }
          if (settings.showNavy) {
            const navyDisplay = city.navy !== null && city.navy !== void 0 ? city.navy.toLocaleString() : "-";
            html += `<td class="tnt_navy tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="navy" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;">${(() => {
              const x = unitExtras("fleet", cityId);
              return unitTags(x.come, x.train, "war ships on their way to this town", "war ships in training");
            })()}${navyDisplay}</td>`;
          }
        });
        p.mines = seg(() => {
          if (settings.showMines) {
            const isl = tnt.dataCollector.islandOfCity(cityId);
            const lvl = (v) => v !== null && v !== void 0 ? v : "-";
            const upgrading = (end, level) => {
              const ms = Number.isFinite(end) && end > 0 ? end > 1e12 ? end : end * 1e3 : 0;
              return ms > Date.now() && Number.isFinite(level);
            };
            const woodBg = upgrading(isl?.woodUpgradeEnd, isl?.woodLevel) ? "#80404050" : "#fdf7dd";
            const luxBg = upgrading(isl?.tradegoodUpgradeEnd, isl?.tradegoodLevel) ? "#80404050" : "#fdf7dd";
            const city0 = tnt.data.storage.city?.[cityId] || {};
            const canUp = (kind, end, level) => {
              const m = isl?.mines?.[kind];
              if (!m || upgrading(end, level) || m.level !== level || !(m.required > 0)) return false;
              const miss = m.required - (Number.isFinite(m.available) ? m.available : 0);
              return miss > 0 && Number.isFinite(city0.wood) && city0.wood >= miss;
            };
            const lvlUp = (kind, end, level) => canUp(kind, end, level) ? `<b style="color:#1d7a1d;">${lvl(level)}</b>` : lvl(level);
            const luxIcon2 = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? tnt.dataCollector.getIcon(isl.tradegoodType) : "";
            html += `<td class="tnt_mine_wood tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="cell" data-mine="wood" data-city-id="${cityId}" style="cursor:pointer;padding:4px;text-align:center;border:1px solid #000;background-color:${woodBg};">${lvlUp("wood", isl?.woodUpgradeEnd, isl?.woodLevel)}</td>`;
            html += `<td class="tnt_mine_luxury tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="cell" data-mine="luxury" data-city-id="${cityId}" style="cursor:pointer;padding:4px;text-align:center;border:1px solid #000;background-color:${luxBg};">${luxIcon2}${lvlUp("tradegood", isl?.tradegoodUpgradeEnd, isl?.tradegoodLevel)}</td>`;
          }
        });
        p.transport = seg(() => {
          if (settings.showTransport) {
            const s = shipsIn[cityId];
            html += this.transportCells(shipsIn, tKinds, cityId);
          }
        });
        html += join(p);
        html += "</tr>";
      });
      const totals = tnt.dataCollector.calculateTotals();
      html += "<tr>";
      html += '<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="finances" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
      const tp = {};
      tp.cityInfo = seg(() => {
        if (settings.showTownHall) html += '<td style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;"></td>';
        if (settings.showPalace) html += `<td class="tnt_building_level" style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${tnt.dataCollector.calculateBuildingTotals([{ key: "palaceOrColony" }]).palaceOrColony || ""}</td>`;
        if (settings.showPopulation) {
          html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.population.toLocaleString()}</td>`;
        }
        if (settings.showCitizens) {
          html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.citizens.toLocaleString()}</td>`;
        }
        if (settings.showGold) {
          const tg = totals.netGold;
          html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="goldHeader" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${tg === null ? "?" : (tg < 0 ? "-" : "+") + Math.abs(Math.round(tg)).toLocaleString()}</td>`;
        }
        if (settings.showScientists) html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.scientists == null ? "?" : totals.scientists.toLocaleString()}</td>`;
        if (settings.showHappiness) html += '<td style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;"></td>';
        if (settings.showSpecialty) html += '<td style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;"></td>';
      });
      tp.resources = seg(() => {
        if (settings.showWood) {
          html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="wood" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.wood.toLocaleString()}</td>`;
        }
        if (settings.showWine) {
          html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="wine" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.wine.toLocaleString()}</td>`;
        }
        if (settings.showMarble) {
          html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="marble" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.marble.toLocaleString()}</td>`;
        }
        if (settings.showCrystal) {
          html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="crystal" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.crystal.toLocaleString()}</td>`;
        }
        if (settings.showSulfur) {
          html += `<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="total" data-total-res="sulfur" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${totals.sulfur.toLocaleString()}</td>`;
        }
      });
      tp.military = seg(() => {
        if (settings.showMilitaryUnits) {
          const totalMilitary = totals.militaryUnits !== null ? totals.militaryUnits.toLocaleString() : "-";
          html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${(() => {
            const x = unitExtras("army", null);
            return unitTags(x.come, x.train, "soldiers on their way to all towns", "soldiers in training in all towns");
          })()}${totalMilitary}</td>`;
        }
        if (settings.showNavy) {
          const totalNavy = totals.navy !== null ? totals.navy.toLocaleString() : "-";
          html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${(() => {
            const x = unitExtras("fleet", null);
            return unitTags(x.come, x.train, "war ships on their way to all towns", "war ships in training in all towns");
          })()}${totalNavy}</td>`;
        }
      });
      tp.mines = seg(() => {
        if (settings.showMines) {
          html += '<td style="padding:4px;border:1px solid #000;background-color:#faeac6;"></td><td style="padding:4px;border:1px solid #000;background-color:#faeac6;"></td>';
        }
      });
      tp.transport = seg(() => {
        if (settings.showTransport) {
          tKinds.forEach((k) => {
            const n2 = sortedCityIds.reduce((a, id) => a + shipsIn[id][k], 0);
            html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;width:70px;min-width:70px;">${n2 > 0 ? n2.toLocaleString() : ""}</td>`;
          });
        }
      });
      html += join(tp);
      html += "</tr>";
      html += "</tbody></table>";
      return html;
    },
    // Own soldiers (Army table) or war ships (Navy table) on their way to each town: Trade Fleet troop transports plus the General's Troop movements.
    // Returns { id: { n, eta (seconds to the next arrival or null) } } and whether any town has something coming.
    militaryEnRoute(sortedCityIds, cities, kind) {
      const now = Date.now(), out = {};
      let any = false;
      sortedCityIds.forEach((id) => {
        const c = cities[id] || {};
        const rows2 = troopsTo(tnt.data.storage.troopMoves, id, now);
        const part = (f) => kind === "army" ? f.soldiers ?? f.units?.count ?? 0 : f.warShips ?? 0;
        const used = rows2.filter((f) => part(f) > 0).sort((a, b) => a.arriveAt - b.arriveAt);
        const n2 = used.reduce((a, f) => a + part(f), 0);
        out[id] = { n: n2, eta: used.length ? (used[0].arriveAt - now) / 1e3 : null, progs: used.slice(0, 5).map((f) => f.startAt && f.arriveAt > f.startAt ? Math.max(0, Math.min(1, (now - f.startAt) / (f.arriveAt - f.startAt))) : null), prog: used.length && used[0].startAt && used[0].arriveAt > used[0].startAt ? Math.max(0, Math.min(1, (now - used[0].startAt) / (used[0].arriveAt - used[0].startAt))) : null };
        if (n2 > 0) any = true;
      });
      return { per: out, any };
    },
    // Army / Navy tables: one row per city, one column per unit or ship type (icon in the header), a Total row.
    // Counts come from the "Troops in the town" reply; "-" means none or not seen yet.
    buildMilitaryTable(type) {
      const settings = tnt.settings.getResourceDisplaySettings();
      if (type === "army" ? !settings.showArmy : !settings.showFleet) return "";
      const kind = type === "army" ? "army" : "fleet";
      const defs = kind === "army" ? TNT_ARMY_UNITS : TNT_FLEET_UNITS;
      const cities = tnt.data.storage.city || {};
      const sortedCityIds = tnt.dataCollector.sortCities();
      const currentCityId = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
      if (sortedCityIds.length === 0) return "<div>No city data available</div>";
      const th = "padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;";
      const label = kind === "army" ? "Army" : "Navy";
      const totals = tnt.dataCollector.calculateTotals()[kind];
      const research = tnt.data.storage.research || {};
      const statusIn = (u, city) => unitStatus(TNT_UNIT_STATS[u.code]?.req, city, research, (totals[u.code] || 0) > 0).ok;
      const headDim = (u) => {
        const req = TNT_UNIT_STATS[u.code]?.req;
        if ((totals[u.code] || 0) > 0) return "";
        if (unitStatus(req, null, research, false).research?.has === false) return "opacity:.35;";
        const towns = sortedCityIds.map((id) => cities[id]).filter(Boolean);
        return towns.length && !towns.some((c) => unitStatus(req, c, research, true).ok !== false) ? "opacity:.35;" : "";
      };
      const DIM_BG = "background-color:#e6dcc0;color:#9a9078;";
      const enRoute = this.militaryEnRoute(sortedCityIds, cities, kind);
      const showMove = settings.showTransportMilitary !== false && (enRoute.any || tnt.settings.get("cityTransportOnlyWhenComing", true) === false) && !this.configMode[type];
      let html = `<table id="tnt_${type}_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>`;
      html += '<tr class="tnt_category_header"><th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th>';
      html += `<th colspan="${defs.length + 2}" class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">${label}</th>${showMove ? '<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">Transport</th>' : ""}</tr>`;
      html += '<tr class="tnt_subcategory_header"><th class="tnt_center tnt_bold" style="' + th + '"><div style="min-width:120px;text-align:center;">City</div></th>';
      defs.forEach((u) => {
        const helpUrl = `?view=unitdescription&${kind === "army" ? "unitId" : "shipId"}=${u.code.slice(1)}&helpId=${kind === "army" ? 9 : 10}`;
        html += `<th class="tnt_center" style="${th}"><span class="tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="unit:${u.code}" style="display:inline-block;line-height:0;"><a href="#" class="tnt_unit_help" style="display:inline-block;line-height:0;" onclick="ajaxHandlerCall('${helpUrl}');return false;">` + (u.sprite ? `<span class="tnt_unit_sprite" style="display:inline-block;vertical-align:middle;width:${u.sprite.w}px;height:${u.sprite.h}px;background:url(${u.sprite.url}) ${u.sprite.x}px ${u.sprite.y}px no-repeat;${headDim(u)}"></span>` : u.icon ? `<img class="tnt_resource_icon tnt_unit_icon" alt="${u.name}" src="${u.icon}">` : `<span>${u.name.slice(0, 2)}</span>`) + "</a></span></th>";
      });
      html += `<th class="tnt_center" title="All ${label.toLowerCase()} units" style="${th}">&Sigma;</th>`;
      html += `<th class="tnt_center" title="Max damage: count x the strongest weapon of each unit type (base values, see tooltip)" style="${th}">Dmg</th>`;
      if (showMove) html += `<th class="tnt_center" title="${kind === "army" ? "Soldiers on their way to each town" : "War ships on their way to each town"}" style="${th}width:70px;min-width:70px;"><span style="display:inline-block;">${kind === "army" ? '<span style="display:inline-block;width:12px;height:22px;vertical-align:middle;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>' : icon("ship", "war ships")}</span></th>`;
      html += "</tr>";
      const num12 = (n2) => n2 ? n2.toLocaleString() : "";
      const tipCell = (info, cid) => ` tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="${info}" data-city-id="${cid}`;
      const pendAll = {}, comeAll = {};
      const coming = {};
      for (const e of tnt.data.storage.troopMoves?.events || []) {
        if (!e.own || e.hostile || !Number.isFinite(e.arriveAt) || !(e.arriveAt > Date.now())) continue;
        const t = transferOf(e)[kind], id = String(e.to?.id);
        for (const [c, n2] of Object.entries(t)) (coming[id] || (coming[id] = {}))[c] = (coming[id][c] || 0) + n2;
      }
      const tags = (come, train, titleCome, titleTrain) => come || train ? `<span style="float:left;font-size:9px;line-height:14px;font-weight:normal;">${come ? `<span style="color:#2a7a2a;" title="${titleCome}">+${come.toLocaleString()}</span>` : ""}${come && train ? " " : ""}${train ? `<span style="color:#c0392b;" title="${titleTrain}">+${train.toLocaleString()}</span>` : ""}</span>` : "";
      sortedCityIds.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const isCurrentCity = cityId == currentCityId;
        const progressClass = this.getProgressClass(cityId, isCurrentCity, city.hasConstruction, tnt.citySwitcher.isActive && tnt.citySwitcher.visitedCities.includes(cityId));
        html += `<tr data-city-id="${cityId}"${isCurrentCity ? ' class="tnt_selected"' : ""}>`;
        html += `<td class="tnt_city tnt_left${progressClass}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;"><a href="#" class="tnt_city_link" data-city-id="${cityId}">${capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood)} ${tnt.get.city.name(cityId)}</a></td>`;
        const known = city[kind] !== null && city[kind] !== void 0;
        let sum2 = 0;
        defs.forEach((u) => {
          const n2 = known ? city[kind][u.code] || 0 : 0;
          sum2 += n2;
          const comeN = (coming[cityId] || {})[u.code] || 0;
          const pend = pendingUnits(tnt.data.storage.training?.[cityId]?.[kind]?.batches, Date.now()), more = pend.units[u.code] || 0;
          if (more) pendAll[u.code] = (pendAll[u.code] || 0) + more;
          if (comeN) comeAll[u.code] = (comeAll[u.code] || 0) + comeN;
          const dim = known && !n2 && !more && !comeN && statusIn(u, city) === false;
          const tb = more ? pend.byCode[u.code] : null, tp = tb && tb.startAt ? Math.max(0, Math.min(1, (Date.now() - tb.startAt) / (tb.endAt - tb.startAt))) : null;
          const bar3 = tp === null ? "" : `<span style="position:absolute;left:0;right:0;bottom:0;height:4px;pointer-events:none;"><span style="position:absolute;left:0;width:${(tp * 100).toFixed(1)}%;top:0;bottom:0;background:#7cc47c;"></span><span style="position:absolute;left:${(tp * 100).toFixed(1)}%;width:1px;top:0;bottom:0;background:#555;"></span></span>`;
          html += `<td class="tnt_unit tnt_${kind}_${u.key}${dim ? " tnt_unavail" : ""}${known && (n2 || more || comeN) ? tipCell("unitcell:" + u.code, cityId) : ""}"${known && (n2 || more || comeN) ? ` data-unit="${u.code}"` : ""} style="padding:4px;text-align:right;border:1px solid #000;${more || comeN ? "position:relative;" : ""}${dim ? DIM_BG : "background-color:#fdf7dd;"}">${bar3}${tags(comeN, more, "", "")}${known ? num12(n2) : "?"}</td>`;
        });
        html += `<td class="tnt_unit tnt_${kind}_sum${known && sum2 ? tipCell(kind === "army" ? "army" : "navy", cityId) : ""}"${known && sum2 ? ' data-sumcell="1"' : ""} style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;">${known ? num12(sum2) : "?"}</td>`;
        const dmg = known ? groupMaxDamage(city[kind]).total : 0;
        html += `<td class="tnt_unit tnt_${kind}_damage${known && dmg ? tipCell("damage-" + kind, cityId) : ""}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;">${known ? num12(dmg) : "?"}</td>`;
        if (showMove) {
          const m = enRoute.per[cityId] || { n: 0, eta: null };
          const etaHtml = m.eta !== null ? `<span title="next arrival" style="float:left;font-size:10px;font-weight:bold;margin-top:2px;">${formatDuration(m.eta)}</span>` : "";
          html += m.n > 0 ? `<td class="tnt_transport tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="troopMoves${kind === "army" ? "Army" : "Fleet"}" data-city-id="${cityId}" style="position:relative;padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;width:70px;min-width:70px;font-weight:bold;color:#000;">${stripsHtml(m.progs)}${etaHtml}${m.n.toLocaleString()}</td>` : `<td class="tnt_transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;width:70px;min-width:70px;"></td>`;
        }
        html += "</tr>";
      });
      html += '<tr><td class="tnt_total" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
      let all = 0;
      defs.forEach((u) => {
        const n2 = totals[u.code] || 0;
        all += n2;
        html += `<td class="tnt_total${n2 ? tipCell("unitcell:" + u.code, "all") : ""}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${tags(comeAll[u.code] || 0, pendAll[u.code] || 0, `${(comeAll[u.code] || 0).toLocaleString()} on their way to all towns`, `${(pendAll[u.code] || 0).toLocaleString()} in training in all towns`)}${num12(n2)}</td>`;
      });
      html += `<td class="tnt_total${all ? " tnt_tooltip_target" : ""}"${all ? ` data-tooltip-section="resource" data-tooltip-context="header" data-resource="${kind === "army" ? "militaryUnits" : "navy"}"` : ""} style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num12(all)}</td>`;
      const allDmg = groupMaxDamage(totals).total;
      html += `<td class="tnt_total${allDmg ? tipCell("damage-" + kind, "all") : ""}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num12(allDmg)}</td>`;
      if (showMove) {
        const tot = sortedCityIds.reduce((a, id) => a + (enRoute.per[id]?.n || 0), 0);
        html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num12(tot)}</td>`;
      }
      html += "</tr></tbody></table>";
      return html;
    },
    // Fill the Army and Navy panels next to the resources and buildings tables (an empty string when switched off).
    fillMilitaryTables() {
      try {
        if (settleTraining(tnt.data.storage)) tnt.core.storage.save();
      } catch (e) {
      }
      $("#tnt_info_army_content").html(this.buildTable("army"));
      $("#tnt_info_navy_content").html(this.buildTable("navy"));
      paint();
      if (tnt.events && tnt.events.syncViewButtons) tnt.events.syncViewButtons();
    },
    buildBuildingTable() {
      const cities = tnt.data.storage.city || {};
      const sortedCityIds = tnt.dataCollector.sortCities();
      const currentCityId = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();
      const buildingDefs = TNT_BUILDING_DEFINITIONS;
      const defaultColumns = tnt.dataCollector.getMergedBuildingColumns(buildingDefs);
      const categoryOf = (col) => (buildingDefs.find((d) => d.key === col.key) || buildingDefs.find((d) => d.key === "palace" || d.key === "palaceColony") || {}).category;
      const defaultCategories = [...new Set(defaultColumns.map(categoryOf))];
      const categoryOrder = applyGroupOrder(defaultCategories, tnt.settings.get("buildingGroupOrder"));
      const mergedColumns = sortColumnsByGroup(defaultColumns, categoryOrder, categoryOf);
      const categorySpans = {};
      categoryOrder.forEach((c) => {
        const n2 = mergedColumns.filter((col) => categoryOf(col) === c).length;
        if (n2 > 0) categorySpans[c] = n2;
      });
      if (sortedCityIds.length === 0) {
        return `<div>No city data available</div>`;
      }
      const bSettings = tnt.settings.getResourceDisplaySettings();
      const tInfo = bSettings.showTransportBuildings !== false && !this.configMode.buildings ? this.transportInfo(cities, sortedCityIds, tnt.settings.get("cityTransportOnlyWhenComing", true) === false) : { shipsIn: {}, tKinds: [] };
      const bKinds = tInfo.tKinds;
      let html = `<table id="tnt_buildings_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>`;
      html += `<tr class="tnt_category_header">`;
      html += `<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th>`;
      Object.entries(categorySpans).forEach(([category, span]) => {
        if (span > 0) {
          let displayName = category.replace(/([A-Z])/g, " $1").split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
          html += groupTh(category, span, displayName);
        }
      });
      if (bKinds.length) html += `<th colspan="${bKinds.length}" class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">Transport</th>`;
      html += `</tr>`;
      html += `<tr class="tnt_subcategory_header">`;
      html += `<th class="tnt_center tnt_bold" style="position:relative;text-align:center;padding:4px;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
      html += `<div style="position:relative; min-width:120px; text-align:center;">`;
      html += `<span class="tnt_gear${tnt.tableBuilder.configMode.buildings ? " tnt_gear_on" : ""}" data-config-table="buildings" title="Configure the table (click again to leave)">&#9881;</span>`;
      html += `<span style="display:inline-block; text-align:center; min-width:60px;">City</span>`;
      html += `</div></th>`;
      mergedColumns.forEach((building) => {
        const thAttrs = `class="tnt_center tnt_bold tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="header" data-building-type="${building.key}"`;
        if (building.key === "palaceOrColony") {
          html += `<th ${thAttrs} style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
          html += `<a href="#" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=11&helpId=1');return false;">`;
          html += `<img class="tnt_resource_icon tnt_building_icon tnt_tooltip_target" src="${building.icon}" alt="Palace" data-tooltip-section="building" data-tooltip-context="header" data-building-type="${building.key}">`;
          html += `</a></th>`;
        } else {
          html += `<th ${thAttrs} style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">`;
          html += `<a href="#" onclick="ajaxHandlerCall('?view=buildingDetail&buildingId=${building.buildingId}&helpId=${building.helpId}');return false;">`;
          html += `<img class="tnt_resource_icon tnt_building_icon tnt_tooltip_target" src="${building.icon}" alt="${building.name}" data-tooltip-section="building" data-tooltip-context="header" data-building-type="${building.key}">`;
          html += `</a></th>`;
        }
      });
      const tth = "padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;width:70px;min-width:70px;";
      if (bKinds.includes("transporter")) html += `<th class="tnt_center" style="${tth}"><span data-resource="transporter" title="Merchant ships on their way" style="display:inline-block;">${icon("ship", "merchant ship")}</span></th>`;
      if (bKinds.includes("freighter")) html += `<th class="tnt_center" style="${tth}"><span data-resource="freighter" title="Freighters on their way" style="display:inline-block;">${icon("freighter", "freighter")}</span></th>`;
      html += `</tr>`;
      sortedCityIds.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const isCurrentCity = cityId == currentCityId;
        const hasConstruction = city.hasConstruction;
        const isVisited = tnt.citySwitcher.isActive && tnt.citySwitcher.visitedCities.includes(cityId);
        const progressClass = this.getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited);
        const rowClass = isCurrentCity ? ' class="tnt_selected"' : "";
        html += `<tr data-city-id="${cityId}"${rowClass}>`;
        html += `<td class="tnt_city tnt_left${progressClass}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;">`;
        html += `<a href="#" class="tnt_city_link" data-city-id="${cityId}">`;
        html += capitalMark(city) + tnt.dataCollector.getIcon(city.producedTradegood) + " " + tnt.get.city.name(cityId);
        html += "</a></td>";
        mergedColumns.forEach((building) => {
          const buildingArray = city.buildings?.[building.key] || [];
          if (building.key === "palaceOrColony") {
            const palace = city.buildings?.palace || [];
            const colony = city.buildings?.palaceColony || [];
            const merged = palace.concat(colony);
            html += tnt.tableBuilder.renderBuildingLevelCell(merged, building.key, cityId);
          } else {
            html += tnt.tableBuilder.renderBuildingLevelCell(buildingArray, building.key, cityId);
          }
        });
        if (bKinds.length) html += this.transportCells(tInfo.shipsIn, bKinds, cityId);
        html += "</tr>";
      });
      html += "<tr>";
      html += '<td class="tnt_total" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
      const buildingTotals = tnt.dataCollector.calculateBuildingTotals(mergedColumns);
      mergedColumns.forEach((col) => {
        const total = buildingTotals[col.key] || "";
        html += `<td class="tnt_building_level" style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${total}</td>`;
      });
      bKinds.forEach((k) => {
        const n2 = sortedCityIds.reduce((a, id) => a + (tInfo.shipsIn[id]?.[k] || 0), 0);
        html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;width:70px;min-width:70px;">${n2 > 0 ? n2.toLocaleString() : ""}</td>`;
      });
      html += "</tr>";
      html += "</tbody></table>";
      return html;
    },
    // Cost of the next level of one building, from the costs seen in the building views (docs/architecture/game-mechanics.md):
    // { level, approx, items: [{ resource, value }], time } or null. approx = scaled from another city's reducer levels.
    // A value of null means "needs scaling but the world discount is not known yet".
    nextCostInfo(cityId, b) {
      const cities = tnt.data?.storage?.city || {};
      const own = cities[cityId];
      if (!own) return null;
      const type = b.name;
      const level = nextLevel({ level: b.level, underConstruction: b.underConstruction });
      const seen = [];
      Object.values(cities).forEach((c) => Object.values(c?.buildingCosts || {}).forEach((e) => seen.push(e)));
      const direct = own.buildingCosts?.[b.position];
      const cost = direct && direct.type === type && direct.level === level ? { ...direct, approx: false } : costFor({ type, level, reducers: reducerLevels(own.buildings) }, seen, learnWorldDiscount(seen));
      if (!cost) return null;
      const items = RESOURCES.filter((r) => cost[r] !== 0 && cost[r] !== void 0).map((resource) => ({ resource, value: cost[resource] }));
      if (!items.length && !cost.time) return null;
      return { level, approx: !!cost.approx, items, time: cost.time || null };
    },
    renderBuildingLevelCell(buildingArray, buildingType, cityId) {
      let tdClass = "tnt_building_level";
      let bgColor = "#fdf7dd";
      let levelSum = 0;
      let hasConstruction = false;
      let upgradable = false;
      if (!Array.isArray(buildingArray) || buildingArray.length === 0) {
        return `<td class="${tdClass}" data-building-type="${buildingType}" data-city-id="${cityId}" style="padding:4px;text-align:center;border:1px solid #000;background-color:${bgColor};"></td>`;
      }
      const buildingDef = TNT_BUILDING_DEFINITIONS.find((def) => def.key === buildingType);
      buildingArray.forEach((b) => {
        const lvl = typeof b.level === "number" ? b.level : 0;
        levelSum += lvl;
        if (b.underConstruction) hasConstruction = true;
        if (b.upgradable) upgradable = true;
      });
      const bq = tnt.data?.storage?.city?.[cityId]?.buildQueue;
      const queued = !!(bq && Array.isArray(bq.items) && buildingArray.some((b) => bq.items.some((q) => String(q.position) === String(b.position) && (q.level == null || typeof b.level !== "number" || q.level > b.level))));
      const maxedLvl = tnt.settings.getMaxedLvl(buildingType);
      if (maxedLvl && !hasConstruction && levelSum >= maxedLvl) {
        tdClass += " tnt_building_maxed";
      }
      if (upgradable) tdClass += " green";
      if (hasConstruction) bgColor = "#80404050";
      const first = buildingArray[0];
      const openView2 = TNT_BUILDING_DEFINITIONS.find((def) => def.key === first.name)?.viewName || first.name;
      const openAttrs = first.name && first.position !== void 0 ? ` data-open-view="${openView2}" data-open-position="${first.position}"` : "";
      return `<td class="${tdClass} tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="${buildingType}" data-city-id="${cityId}"${openAttrs} style="padding:4px;text-align:center;border:1px solid #000;background-color:${bgColor};${openAttrs ? "cursor:pointer;" : ""}">${levelSum > 0 ? levelSum : "0"}${queued ? '<span style="color:#1d9a1d;font-weight:bold;margin-left:2px;font-size:11px;line-height:1;position:relative;top:-1px;pointer-events:none;">\u2191</span>' : ""}</td>`;
    },
    // Visual progress class determination
    getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited) {
      if (!tnt.citySwitcher.isActive) {
        return hasConstruction ? " tnt_construction" : "";
      }
      if (isCurrentCity) {
        return hasConstruction ? " tnt_construction" : "";
      } else if (isVisited) {
        return " tnt_progress_visited";
      } else {
        return hasConstruction ? " tnt_construction" : "";
      }
    },
    // Drag a category header onto another one to reorder the column groups; the order is saved in settings.
    attachGroupDragHandlers() {
      const tables = { tnt_resources_table: ["resourceGroupOrder", RESOURCE_GROUPS], tnt_buildings_table: ["buildingGroupOrder", null] };
      let dragged = null;
      $(document).off(".tntGroups").on("dragstart.tntGroups", ".tnt_group_header", function(e) {
        dragged = this;
        const dt = e.originalEvent && e.originalEvent.dataTransfer;
        if (dt) {
          dt.effectAllowed = "move";
          dt.setData("text/plain", this.getAttribute("data-group"));
        }
      }).on("dragover.tntGroups", ".tnt_group_header", function(e) {
        if (dragged && $(dragged).closest("table")[0] === $(this).closest("table")[0]) e.preventDefault();
      }).on("drop.tntGroups", ".tnt_group_header", function(e) {
        e.preventDefault();
        const from = dragged;
        dragged = null;
        if (!from || from === this || $(from).closest("table")[0] !== $(this).closest("table")[0]) return;
        const tableId = $(this).closest("table").attr("id");
        const cfg = tables[tableId];
        if (!cfg) return;
        const current = $(this).closest("tr").children(".tnt_group_header").map(function() {
          return this.getAttribute("data-group");
        }).get();
        const next = moveGroup(current, from.getAttribute("data-group"), this.getAttribute("data-group"));
        const hidden = (tnt.settings.get(cfg[0]) || []).filter((k) => !next.includes(k));
        tnt.settings.set(cfg[0], next.concat(hidden));
        tnt.dataCollector.show();
      }).on("dragend.tntGroups", function() {
        dragged = null;
      });
    },
    // Drag a column header onto another one of the SAME group to reorder the columns inside that group; saved in the columnOrder setting.
    attachColumnDragHandlers() {
      let dragged = null;
      const same3 = (a, b) => $(a).closest("table")[0] === $(b).closest("table")[0] && a.getAttribute("data-col-group") === b.getAttribute("data-col-group");
      $(document).off(".tntCols").on("dragstart.tntCols", "th[data-col-key]", function(e) {
        dragged = this;
        const dt = e.originalEvent && e.originalEvent.dataTransfer;
        if (dt) {
          dt.effectAllowed = "move";
          dt.setData("text/plain", this.getAttribute("data-col-key"));
        }
      }).on("dragover.tntCols", "th[data-col-key]", function(e) {
        if (dragged && same3(dragged, this)) e.preventDefault();
      }).on("drop.tntCols", "th[data-col-key]", function(e) {
        e.preventDefault();
        const from = dragged;
        dragged = null;
        if (!from || from === this || !same3(from, this)) return;
        const tableId = $(this).closest("table").attr("id"), group = this.getAttribute("data-col-group");
        const current = $(this).closest("tr").children("th[data-col-key]").filter(function() {
          return this.getAttribute("data-col-group") === group;
        }).map(function() {
          return this.getAttribute("data-col-key");
        }).get();
        const all = tnt.settings.get("columnOrder") || {};
        const next = moveColumn(current, from.getAttribute("data-col-key"), this.getAttribute("data-col-key"), (all[tableId] || {})[group] || []);
        tnt.settings.set("columnOrder", { ...all, [tableId]: { ...all[tableId] || {}, [group]: next } });
        tnt.dataCollector.show();
      }).on("dragend.tntCols", function() {
        dragged = null;
      });
    },
    attachEventHandlers() {
      this.attachGroupDragHandlers();
      this.attachColumnDragHandlers();
      bind();
      $(document).off("click", ".tnt_city_link").on("click", ".tnt_city_link", function(event) {
        event.preventDefault();
        event.stopPropagation();
        tnt.ikariam.do.city.switchTo($(this).data("city-id"));
        return false;
      });
      $(".tnt_city_link").off("click").on("click", function(event) {
        event.preventDefault();
        event.stopPropagation();
        tnt.ikariam.do.city.switchTo($(this).data("city-id"));
        return false;
      });
      $(document).off("click.tntOpen").on("click.tntOpen", "#tnt_buildings_table td.tnt_building_level[data-open-position], #tnt_resources_table td.tnt_building_level[data-open-position], #tnt_resources_table td.tnt_specialty[data-open-position], #tnt_resources_table td.tnt_happiness[data-open-position]", function(event) {
        if ($(event.target).is("input")) return;
        const $cell = $(this);
        clearTimeout($cell.data("tntOpenTimer"));
        $cell.data("tntOpenTimer", setTimeout(() => {
          tnt.ikariam.do.building.open($cell.data("city-id"), $cell.attr("data-open-position"), $cell.attr("data-open-view"));
        }, 280));
      });
      $(document).off("click.tntMine").on("click.tntMine", "#tnt_resources_table td.tnt_mine_wood, #tnt_resources_table td.tnt_mine_luxury", function() {
        const $cell = $(this);
        tnt.ikariam.do.mine.open($cell.attr("data-city-id"), $cell.attr("data-mine"));
      });
      $(document).off("click.tntGear").on("click.tntGear", ".tnt_gear", function(event) {
        event.preventDefault();
        event.stopPropagation();
        const t = this.getAttribute("data-config-table");
        tnt.tableBuilder.configMode[t] = !tnt.tableBuilder.configMode[t];
        tnt.dataCollector.show();
      });
      $(document).off(".tntCfg").on("change.tntCfg", "input.tnt_cfg_input", function() {
        const v = $(this).val().trim();
        const res = this.getAttribute("data-limit-res"), bld = this.getAttribute("data-limit-building");
        if (v !== "" && !/^\d+$/.test(v)) {
          $(this).val(res ? tnt.settings.getMinLimit(res) : tnt.settings.getMaxedLvl(bld) || "");
          return;
        }
        if (res) tnt.settings.setMinLimit(res, v);
        else tnt.settings.setMaxedLvl(bld, v);
      }).on("change.tntCfg", "select.tnt_cfg_select", function() {
        tnt.settings.setMaxMode(this.getAttribute("data-limit-mode"), this.value);
        tnt.dataCollector.show();
      }).on("blur.tntCfg", "input.tnt_cfg_input", function() {
        $(this).trigger("change");
      }).on("keydown.tntCfg", "input.tnt_cfg_input", function(e) {
        if (e.key === "Enter") this.blur();
      }).on("change.tntCfg", "input.tnt_cfg_hide", function() {
        const tableId = $(this).closest("table").attr("id");
        const col = this.getAttribute("data-hide-col");
        if (HIDE_OPTION[col]) {
          tnt.settings.set(HIDE_OPTION[col], !this.checked);
        } else {
          const all = tnt.settings.get("hiddenColumns") || {};
          const list = (all[tableId] || []).filter((k) => k !== col);
          if (this.checked) list.push(col);
          tnt.settings.set("hiddenColumns", { ...all, [tableId]: list });
        }
        tnt.dataCollector.show();
      });
      tnt.tooltip.attachTooltips();
    }
  };

  // src/shared/shipMath.js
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
    for (const [key2, typedRaw] of Object.entries(cargo || {})) {
      const f = facts[key2];
      if (!f) continue;
      const typed = Math.max(0, Math.floor(Number(typedRaw) || 0));
      const can = Math.max(0, Math.floor((Number(f.src.stock) || 0) - reserveOf(f.src, reserves).reserve));
      const amount = Math.min(typed, can);
      const space = Math.max(0, (Number(f.dst.capacity) || 0) - (Number(f.dst.stock) || 0));
      items.push({ key: key2, typed, amount, can, space, dstAfter: (Number(f.dst.stock) || 0) + amount, wasted: Math.max(0, amount - space) });
      total += amount;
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

  // src/modules/shipping/shipping.js
  var RES_NAME = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal", sulfur: "Sulphur" };
  var RES_INDEX = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
  var CELL3 = 'td[data-tooltip-section="resource"][data-tooltip-context="cell"][data-resource][data-city-id]';
  var DEFAULT_PREFS = { rounding: "nearest", reserves: { fixed: { on: true, value: 2e3 }, pct: { on: false, value: 10 }, hours: { on: true, value: 6 }, queue: { on: true }, safe: { on: false } }, noWineBelowHours: 1, lastMode: {}, last: {}, noWineOn: true };
  var esc6 = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  var fmt3 = (n2) => Math.round(Number(n2) || 0).toLocaleString("en-US");
  var fmtH = (h) => h >= 48 ? (h / 24).toFixed(1) + " d" : h.toFixed(1) + " h";
  var state = { drag: null, prefs: null, dlg: null, handlers: [] };
  var prefs = () => {
    if (!state.prefs) {
      const saved2 = tnt.settings.get("shipping", null) || {};
      state.prefs = { ...DEFAULT_PREFS, ...saved2, reserves: { ...DEFAULT_PREFS.reserves, ...saved2.reserves || {} }, lastMode: saved2.lastMode || {}, last: saved2.last || {} };
    }
    return state.prefs;
  };
  var savePrefs = () => tnt.settings.set("shipping", state.prefs);
  var isDryRun = () => tnt.settings.get("shippingDryRun", true) !== false;
  function nextUpgradeCost(cityId, city, key2) {
    let best = 0;
    try {
      Object.values(city.buildings || {}).flat().forEach((b) => {
        if (!b || b.underConstruction) return;
        const c = tnt.tableBuilder.nextCostInfo(cityId, b);
        const v = c && c.items.find((i) => i.resource === key2)?.value;
        if (Number.isFinite(v) && v > 0 && (best === 0 || v < best)) best = v;
      });
    } catch (e) {
    }
    return best;
  }
  function townFacts(cityId, key2) {
    const city = tnt.data.storage.city?.[cityId];
    if (!city) return null;
    const f = resourceFacts(city, key2);
    const stock = f.stock ?? 0;
    return { id: cityId, name: city.name || `#${cityId}`, stock: Math.floor(stock), capacity: f.capacity ?? 0, use: key2 === "wine" && Number.isFinite(f.wineSpending) ? f.wineSpending : 0, safe: warehouseSafe(city) ?? 0, queue: nextUpgradeCost(cityId, city, key2), building: Object.values(city.buildings || {}).flat().some((b) => b && b.underConstruction) };
  }
  function bookSent(r, srcId, cargo) {
    if (!r || !r.ok || r.dryRun || r.onScreen) return;
    const city = tnt.data.storage.city?.[srcId];
    if (!city) return;
    for (const [k, v] of Object.entries(cargo || {})) if (typeof city[k] === "number" && v > 0) city[k] = Math.max(0, city[k] - Math.floor(v));
    try {
      Object.values(city.buildings || {}).flat().forEach((b) => {
        if (!b || !b.upgradable || b.underConstruction) return;
        const c = tnt.tableBuilder.nextCostInfo(srcId, b);
        if (c && c.items.some((i) => Number.isFinite(i.value) && typeof city[i.resource] === "number" && i.value > city[i.resource])) b.upgradable = false;
      });
    } catch (e) {
    }
    try {
      tnt.core.storage.save();
    } catch (e) {
    }
    try {
      const $2 = typeof jQuery !== "undefined" ? jQuery : null;
      if ($2 && $2("#tnt_info_resources").is(":visible")) {
        $2("#tnt_info_resources_content").html(tnt.tableBuilder.buildTable("resources"));
        $2("#tnt_info_buildings_content").html(tnt.tableBuilder.buildTable("buildings"));
        tnt.tableBuilder.fillMilitaryTables();
        tnt.tableBuilder.attachEventHandlers();
      }
    } catch (e) {
    }
  }
  var ledger = { S: null, F: null, at: 0 };
  var LEDGER_MS = 5 * 60 * 1e3;
  function noteShipsSent(info, S, F, r) {
    if (!info || !r || !r.ok || r.dryRun) return;
    const fresh = Date.now() - ledger.at < LEDGER_MS;
    const baseS = fresh && ledger.S !== null ? Math.min(ledger.S, info.freeShips ?? Infinity) : info.freeShips ?? null;
    const baseF = fresh && ledger.F !== null ? Math.min(ledger.F, info.freeFreighters ?? Infinity) : info.freeFreighters ?? null;
    ledger.S = baseS === null ? null : Math.max(0, baseS - (S || 0));
    ledger.F = baseF === null ? null : Math.max(0, baseF - (F || 0));
    ledger.at = Date.now();
    try {
      const h = tnt.ikariam.do.header.setFreeShips({ ships: ledger.S, freighters: ledger.F });
      tnt.core.debug?.log?.(`[TNT] shipping: header ship numbers set ${JSON.stringify(h)}`, 2);
    } catch (e) {
    }
  }
  function ledgerOf(k) {
    return Date.now() - ledger.at < LEDGER_MS && ledger[k] !== null ? ledger[k] : void 0;
  }
  function applyLedger(info) {
    if (!info) return info;
    if (Date.now() - ledger.at >= LEDGER_MS) {
      ledger.at = 0;
      return info;
    }
    let caught = true;
    if (ledger.S !== null && Number.isFinite(info.freeShips)) {
      if (info.freeShips > ledger.S) {
        info.freeShips = ledger.S;
        caught = false;
      }
    }
    if (ledger.F !== null && info.freeFreighters > ledger.F) {
      info.freeFreighters = ledger.F;
      caught = false;
    }
    if (caught) ledger.at = 0;
    return info;
  }
  function css() {
    if (document.getElementById("tntShipCss")) return;
    const s = document.createElement("style");
    s.id = "tntShipCss";
    s.textContent = `
td.tnt_ship_ok{outline:2px solid ${TIP_COLORS.green};outline-offset:-2px;background:rgba(47,125,50,.18)!important}
td.tnt_ship_no{outline:2px solid ${TIP_COLORS.red};outline-offset:-2px;opacity:.6}
#tntShipOv{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:100000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 10px;font:13px/1.35 Arial,Helvetica,sans-serif}
.tsd{background:rgba(250,235,190,.98);border:1px solid ${TIP_COLORS.line};border-radius:4px;box-shadow:0 6px 24px rgba(0,0,0,.5);width:640px;max-width:100%;color:#000;text-align:left}
.tsd *{box-sizing:border-box}
.tsd .hd{display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(120,90,30,.14);border-bottom:1px solid ${TIP_COLORS.line}}
.tsd .hd .ti{font-weight:bold;font-size:14px}.tsd .hd .big{margin-left:auto;font-size:16px;font-weight:bold;white-space:nowrap}.tsd .x{margin-left:8px;cursor:pointer;color:${TIP_COLORS.mute};font-size:16px}
.tsd .bd{padding:8px 10px;display:flex;flex-direction:column;gap:8px}
.tsd .sec{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:${TIP_COLORS.mute};border-top:1px dotted ${TIP_COLORS.line};padding-top:5px}
.tsd .towns{display:grid;grid-template-columns:1fr 24px 1fr;gap:6px}
.tsd .town{border:1px solid ${TIP_COLORS.line};border-radius:3px;padding:5px 7px;background:rgba(255,255,255,.3)}
.tsd .town .n{font-weight:bold;display:flex;justify-content:space-between}.tsd .arrow{display:flex;align-items:center;justify-content:center;font-size:20px;color:${TIP_COLORS.mute};cursor:pointer}
.tsd .pb{position:relative;height:16px;border-radius:3px;background:rgba(0,0,0,.14);border:1px solid rgba(0,0,0,.35);overflow:hidden;margin:4px 0 2px}
.tsd .pb>.f{position:absolute;inset:0 auto 0 0;background:${TIP_COLORS.green}}.tsd .pb.warn>.f{background:${TIP_COLORS.amber}}.tsd .pb.bad>.f{background:${TIP_COLORS.red}}
.tsd .pb>.g{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,rgba(31,95,153,.85),rgba(31,95,153,.85) 4px,rgba(31,95,153,.6) 4px,rgba(31,95,153,.6) 8px)}
.tsd .pb>.r{position:absolute;top:0;bottom:0;width:2px;background:#000}
.tsd .pb>em{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 5px;font-style:normal;font-size:10.5px;font-weight:bold;text-shadow:0 0 2px #fff,0 0 2px #fff}
.tsd .rowf{display:flex;justify-content:space-between;gap:8px;font-size:11.5px}.tsd .m{color:${TIP_COLORS.mute}}.tsd .small{font-size:10.5px}
.tsd .tabs{display:flex;gap:2px;margin-bottom:-9px;position:relative;z-index:1;padding-left:6px}
.tsd .tab{padding:6px 18px 5px;border:1px solid ${TIP_COLORS.line};border-bottom:none;border-radius:7px 7px 0 0;background:rgba(120,90,30,.22);cursor:pointer;color:${TIP_COLORS.mute};font-weight:bold;position:relative;top:1px}
.tsd .tab.on{background:#fbf3d4;color:#000;padding-top:8px;border-bottom:1px solid #fbf3d4;box-shadow:0 -2px 0 ${TIP_COLORS.green} inset}
.tsd .mode{border:1px solid ${TIP_COLORS.line};border-radius:0 3px 3px 3px;padding:9px 10px;background:#fbf3d4;min-height:60px;position:relative}
.tsd .ctl{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tsd button,.tsd .btn{font:inherit;padding:3px 10px;border:1px solid ${TIP_COLORS.line};background:#f3e6bd;border-radius:4px;cursor:pointer;color:#000}
.tsd button.on{background:#2b2418;color:#f3e6bd}.tsd button[disabled]{opacity:.45;cursor:not-allowed}
.tsd input[type=number]{width:80px;font:inherit;padding:2px 4px}.tsd input[type=range]{flex:1;min-width:150px}
.tsd .step{width:26px;padding:3px 0;font-weight:bold}
.tsd .chips{display:flex;flex-wrap:wrap;gap:5px}
.tsd .chip{display:inline-flex;gap:4px;align-items:baseline;padding:1px 7px;border:1px solid ${TIP_COLORS.line};border-radius:10px;background:rgba(255,255,255,.35);white-space:nowrap}
.tsd .chip i{font-style:normal;font-size:10px;color:${TIP_COLORS.mute}}.tsd .chip.good{border-color:${TIP_COLORS.green};background:rgba(47,125,50,.1)}.tsd .chip.est{border-style:dashed}
.tsd .warn{padding:3px 8px;border-radius:3px;border:1px solid;font-size:11.5px;margin-top:3px}
.tsd .warn.bad{border-color:${TIP_COLORS.red};background:rgba(179,38,30,.1);color:${TIP_COLORS.red}}.tsd .warn.amb{border-color:${TIP_COLORS.amber};background:rgba(168,106,0,.1);color:${TIP_COLORS.amber}}.tsd .warn.inf{border-color:${TIP_COLORS.blue};background:rgba(31,95,153,.08);color:${TIP_COLORS.blue}}
.tsd .resv{display:grid;grid-template-columns:1fr auto;gap:3px 10px;align-items:center}.tsd .resv .v{text-align:right;font-weight:bold}.tsd .resv .bind{background:rgba(168,106,0,.15);border-radius:3px;padding:0 4px}
.tsd .resv input[type=number]{width:64px}
.tsd .fleet{display:grid;grid-template-columns:120px 1fr 70px 190px;gap:4px 8px;align-items:center}.tsd .fleet input[type=range]{width:100%;min-width:0}
.tsd .goods{display:grid;grid-template-columns:95px 84px auto auto auto 1fr;gap:3px 6px;align-items:center}.tsd .goods input{width:84px}.tsd .goods .main{font-weight:bold}
.tsd .goods button,.tsd .helpers button{padding:1px 7px}.tsd .helpers{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.tsd .rsv{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}.tsd .rsv input[type=number]{width:60px}
.tsd .bd{gap:6px}.tsd .sec{padding-top:3px}
.tsd .ft{display:flex;gap:8px;padding:8px 10px;border-top:1px solid ${TIP_COLORS.line};align-items:center;flex-wrap:wrap}.tsd .ft .sp{flex:1}
.tsd .pri{background:${TIP_COLORS.green};color:#fff;border-color:#1f5a22;font-weight:bold}
#tntShipToast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2b2418;color:#f3e6bd;padding:8px 14px;border-radius:6px;z-index:100001;font:13px Arial,sans-serif;max-width:80vw}`;
    document.head.appendChild(s);
  }
  function toast3(msg) {
    let t = document.getElementById("tntShipToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "tntShipToast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(toast3._t);
    toast3._t = setTimeout(() => {
      t.style.display = "none";
    }, 5e3);
  }
  var bar2 = (s, c, after, cls, reserve) => {
    const p = (v) => Math.max(0, Math.min(100, c > 0 ? v / c * 100 : 0));
    return `<div class="pb ${cls || ""}"><span class="f" style="width:${p(Math.min(s, after))}%"></span>${after > s ? `<span class="g" style="left:${p(s)}%;width:${p(after) - p(s)}%"></span>` : ""}${reserve ? `<span class="r" style="left:${p(reserve)}%" title="reserve"></span>` : ""}<em><span>${fmt3(after)}</span><span>${c > 0 ? (after / c * 100).toFixed(0) : 0} %</span></em></div>`;
  };
  var lowest = (...v) => {
    const n2 = v.filter(Number.isFinite);
    return n2.length ? Math.max(0, Math.min(...n2)) : 0;
  };
  var headerShips = () => tnt.ikariam.get.military.transporters();
  var freeS = (D) => lowest(D.info?.freeShips, headerShips()?.free, ledgerOf("S"));
  var freeF = (D) => lowest(D.info?.freeFreighters, headerShips()?.freeFreighters, ledgerOf("F"));
  var hasFreighters = (D) => freeF(D) > 0 || (D.info?.freeFreighters ?? 0) > 0 || (headerShips()?.maxFreighters ?? 0) > 0;
  var capS = (D) => D.info?.shipCapacity || 500;
  var capF = (D) => D.info?.freighterCapacity || 5e4;
  var loadSeconds = (D, total) => loadingSeconds(total, D.info?.loadingSpeed);
  var tripSeconds = (D) => D.info ? D.F > 0 ? D.info.freighterJourneySeconds ?? D.info.journeySeconds * 20 : D.info.journeySeconds : null;
  var canLeave = (D, k) => Math.floor(Math.max(0, D.facts[k].src.stock - reserveOf(D.facts[k].src, prefs().reserves).reserve));
  var GOODS3 = ["wood", "wine", "marble", "crystal", "sulfur"];
  function openDialog2(res, srcId, dstId) {
    const src = townFacts(srcId, res), dst = townFacts(dstId, res);
    if (!src || !dst) {
      toast3("TNT: no data for these towns yet. Visit them once so the table has numbers.");
      return;
    }
    css();
    closeDialog();
    const D = { res, srcId, dstId, src, dst, info: null, infoError: null, S: 0, F: 0, goods: {}, keep: 5e3, busy: false, facts: {} };
    GOODS3.forEach((k) => {
      const a = k === res ? src : townFacts(srcId, k), b = k === res ? dst : townFacts(dstId, k);
      if (a && b) {
        D.facts[k] = { src: a, dst: b };
        D.goods[k] = 0;
      }
    });
    state.dlg = D;
    firstLook(D, false);
    const ov = document.createElement("div");
    ov.id = "tntShipOv";
    D.ov = ov;
    document.body.appendChild(ov);
    ov.addEventListener("mousedown", (e) => {
      if (e.target === ov) closeDialog();
    });
    ov.addEventListener("click", (e) => onClick2(e, D));
    ov.addEventListener("input", (e) => onInput(e, D));
    document.addEventListener("keydown", escKey);
    render(D);
    loadRoute(D);
  }
  var escKey = (e) => {
    if (e.key === "Escape") closeDialog();
  };
  function closeDialog() {
    document.getElementById("tntShipOv")?.remove();
    document.removeEventListener("keydown", escKey);
    state.dlg = null;
  }
  async function loadRoute(D) {
    D.info = null;
    D.infoError = null;
    update(D);
    for (let tries = 0; tries < 2 && !D.info; tries++) {
      try {
        D.info = applyLedger(await tnt.ikariam.do.transport.prepare(D.srcId, D.dstId));
        D.infoError = null;
      } catch (e) {
        D.infoError = e.message || "route could not be read";
      }
      if (state.dlg !== D) return;
    }
    if (D.info && D.info.freeFreighters > 0) tnt.core.debug?.log?.(`[TNT] shipping: freighter inputs of the transport form: ${JSON.stringify(D.info.freighterInputs)}`, 2);
    firstLook(D);
  }
  function firstLook(D, draw = true) {
    const fix = (v, max) => Math.min(Math.max(0, v), max);
    D.S = fix(D.S, freeS(D));
    D.F = fix(D.F, freeF(D));
    if (!D.touched) {
      const can = canLeave(D, D.res), p = fleetFor(D, can, "down");
      D.S = p.S;
      D.F = p.F;
      if (!D.S && !D.F && can > 0) D.S = Math.min(1, freeS(D));
      D.goods[D.res] = Math.min(can, D.S * capS(D) + D.F * capF(D));
    }
    if (draw) {
      drawFleet(D);
      drawGoods(D);
      update(D);
    }
  }
  function render(D) {
    const dry = isDryRun();
    D.ov.innerHTML = `<div class="tsd" role="dialog" aria-label="Send goods">
      <div class="hd">${tnt.dataCollector.getIcon(RES_INDEX[D.res])}<span class="ti">Send ${RES_NAME[D.res]}: ${esc6(D.src.name)} \u2192 ${esc6(D.dst.name)}</span><span class="big" id="tsBig"></span><span class="x" data-act="close" title="Close">\u2715</span></div>
      <div class="bd">
        <div class="towns" id="tsTowns"></div>
        <div class="sec">Ships</div>
        <div class="fleet" id="tsFleet"></div>
        <div class="sec">Goods <span style="text-transform:none;letter-spacing:0">(amounts are yours to type; the buttons only fill them in)</span></div>
        <div class="goods" id="tsGoods"></div>
        <div class="helpers" id="tsHelpers"></div>
        <div class="sec">Keep in ${esc6(D.src.name)} <span style="text-transform:none;letter-spacing:0">(the biggest ticked reserve counts)</span></div>
        <div class="rsv" id="tsRsv"></div>
        <div id="tsWarn"></div>
        <div id="tsResult"></div>
      </div>
      <div class="ft"><span class="small m" id="tsNote">${dry ? "Dry run is on (Options, World tab): nothing is really sent." : ""}</span><span class="sp"></span><button data-act="close">Cancel</button><button class="pri" data-act="another">${dry ? "Dry run, then another" : "Send, then another"}</button><button class="pri" data-act="send">${dry ? "Dry run" : "Send"}</button></div></div>`;
    drawFleet(D);
    drawGoods(D);
    drawHelpers(D);
    drawReserve(D);
    update(D);
  }
  var val = (n2) => n2 ? String(n2) : "";
  function drawFleet(D) {
    const rows2 = [["S", "Merchant ships", freeS(D), capS(D)]];
    if (hasFreighters(D)) rows2.push(["F", "Freighters", freeF(D), capF(D)]);
    D.ov.querySelector("#tsFleet").innerHTML = rows2.map(([k, lab, free, cap]) => `<span>${lab}</span><input type="range" data-fl="${k}" min="0" max="${Math.max(1, free)}" value="${D[k]}" ${free > 0 ? "" : "disabled"}><input type="number" min="0" data-fn="${k}" value="${val(D[k])}" placeholder="0" style="width:64px"><span class="small m" id="tsFl_${k}">${free} free \xB7 ${fmt3(cap)} each</span>`).join("");
  }
  function drawGoods(D) {
    const pf = prefs(), r = pf.reserves;
    const wineRow = `<div class="wrule" style="grid-column:1/-1;margin:0 0 2px 20px;font-size:11.5px"><label><input type="checkbox" data-act="wr" ${pf.noWineOn !== false ? "checked" : ""}> never send wine below <input type="number" min="0" data-wr="1" value="${pf.noWineBelowHours}" style="width:50px"> h of own use</label> &nbsp;\xB7&nbsp; <label><input type="checkbox" data-act="rv" data-k="hours" ${r.hours.on ? "checked" : ""}> also keep <input type="number" min="0" data-p="hours" value="${r.hours.value}" style="width:50px"> h as reserve</label></div>`;
    D.ov.querySelector("#tsGoods").innerHTML = GOODS3.filter((k) => D.facts[k]).map((k) => `<span class="${k === D.res ? "main" : ""}">${tnt.dataCollector.getIcon(RES_INDEX[k])} ${RES_NAME[k]}</span><input type="number" min="0" data-g="${k}" value="${val(D.goods[k])}" placeholder="0"><button data-act="gmax" data-k="${k}" title="Everything this town can spare">max</button><button data-act="groom" data-k="${k}" title="Fill the room left in the ships">+ room</button><button data-act="gzero" data-k="${k}" title="Zero this amount">0</button><span class="small m" id="tsG_${k}"></span>${k === "wine" ? wineRow : ""}`).join("");
  }
  function drawHelpers(D) {
    const pf = prefs(), last = pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships;
    D.ov.querySelector("#tsHelpers").innerHTML = `<span class="small m">Fill in ${RES_NAME[D.res].toLowerCase()}:</span><button data-act="h" data-h="fill">Fill target</button><button data-act="h" data-h="keep">Keep</button><input type="number" min="0" id="tsKeep" value="${D.keep}" style="width:70px" title="what stays in the source"><button data-act="h" data-h="25">25 %</button><button data-act="h" data-h="50">50 %</button><button data-act="h" data-h="75">75 %</button><button data-act="h" data-h="all" title="All free ships, or every ship the spare goods fill">Max</button><button data-act="h" data-h="last" ${last ? "" : "disabled"}>Last${last ? ": " + last : ""}</button><button data-act="gclear" title="Zero every amount and the ships">Clear all</button><span style="margin-left:auto" class="small m">Fit ships:</span>${["nearest", "up", "down"].map((r) => `<button data-act="fit" data-r="${r}" class="${pf.rounding === r ? "on" : ""}" title="Set the merchant ships to hold the goods, rounding ${r === "nearest" ? "to the nearest ship" : r === "up" ? "up" : "down"}">${{ nearest: "\u2248", up: "\u25B2", down: "\u25BC" }[r]}</button>`).join("")}`;
  }
  function drawReserve(D) {
    const r = prefs().reserves;
    const box2 = (k, lab, inp) => `<label><input type="checkbox" data-act="rv" data-k="${k}" ${r[k].on ? "checked" : ""}> ${lab} ${inp || ""}</label>`;
    D.ov.querySelector("#tsRsv").innerHTML = box2("fixed", "Fixed", `<input type="number" data-p="fixed" min="0" value="${r.fixed.value}">`) + box2("pct", "% of warehouse", `<input type="number" data-p="pct" min="0" max="100" value="${r.pct.value}">`) + box2("queue", "next upgrade") + box2("safe", "safe amount") + `<b id="tsRsvTot"></b>`;
  }
  function setShipsFromGoods(D) {
    const c = checkCargo(cargoArgs(D));
    const p = planFleet({ total: c.total, freeShips: freeS(D), freeFreighters: freeF(D), shipCap: capS(D), freighterCap: capF(D), rounding: prefs().rounding });
    D.S = p.S;
    D.F = p.F;
  }
  var fleetFor = (D, total, rounding) => planFleet({ onlyFull: true, total, freeShips: freeS(D), freeFreighters: freeF(D), shipCap: capS(D), freighterCap: capF(D), rounding });
  function applyHelper(D, h) {
    const pf = prefs(), k = D.res, can = canLeave(D, k), cap = capS(D);
    D.touched = true;
    const others = GOODS3.reduce((a, g) => a + (g === k ? 0 : Math.min(Math.floor(D.goods[g] || 0), D.facts[g] ? canLeave(D, g) : 0)), 0);
    if (h === "fill") D.goods[k] = Math.min(can, Math.max(0, D.facts[k].dst.capacity - D.facts[k].dst.stock));
    else if (h === "keep") D.goods[k] = Math.max(0, Math.min(can, D.facts[k].src.stock - D.keep));
    else {
      if (h === "last") {
        const maxS = Math.max(0, Math.min(freeS(D), Math.floor((can + others) / cap)));
        const n2 = Math.min(maxS, pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships || 0);
        D.S = n2;
        D.F = 0;
        D.goods[k] = Math.max(0, Math.min(can, n2 * cap - others));
        return;
      }
      const spare = can + others, want = h === "all" ? spare : spare * Number(h) / 100;
      const p = fleetFor(D, want, h === "all" ? "down" : pf.rounding);
      D.S = p.S;
      D.F = p.F;
      D.goods[k] = Math.max(0, Math.min(can, p.S * cap + p.F * capF(D) - others));
      return;
    }
    setShipsFromGoods(D);
  }
  var cargoArgs = (D) => ({ cargo: D.goods, facts: D.facts, reserves: prefs().reserves, ships: D.S, freighters: D.F, shipCap: capS(D), freighterCap: capF(D), freeShips: freeS(D), freeFreighters: freeF(D) });
  function update(D) {
    if (state.dlg !== D) return;
    const pf = prefs(), $2 = (s) => D.ov.querySelector(s), w = [];
    const c = checkCargo(cargoArgs(D)), free = freeS(D);
    const byKey = Object.fromEntries(c.items.map((i) => [i.key, i]));
    const main = byKey[D.res] || { amount: 0 };
    const { src, dst } = D, srcAfter = src.stock - main.amount, dstAfter = dst.stock + main.amount;
    $2("#tsBig").textContent = `${D.S ? D.S + " ship" + (D.S === 1 ? "" : "s") : ""}${D.S && D.F ? " + " : ""}${D.F ? D.F + " freighter" + (D.F === 1 ? "" : "s") : ""}${D.S || D.F ? " \xB7 " : ""}${fmt3(c.total)}`;
    const resv = reserveOf(src, pf.reserves);
    const town = (t, after, isSrc) => `<div class="town"><div class="n"><span>${esc6(t.name)}</span><span class="small m">${isSrc ? "source" : "target"}</span></div>${bar2(t.stock, t.capacity, after, isSrc ? after < t.capacity * 0.1 ? "bad" : "" : after > t.capacity ? "bad" : after > t.capacity * 0.9 ? "warn" : "", isSrc ? resv.reserve : 0)}<div class="rowf"><span class="m">Now \u2192 after</span><b>${fmt3(t.stock)} \u2192 ${fmt3(after)}</b></div>${t.use > 0 ? `<div class="rowf"><span class="m">Own use</span><span>${fmt3(t.use)}/h \xB7 lasts ${fmtH(after / t.use)}</span></div>` : ""}</div>`;
    $2("#tsTowns").innerHTML = town(src, srcAfter, true) + `<div class="arrow" data-act="swap" title="Swap direction">\u21C4</div>` + town(dst, dstAfter, false);
    ["S", "F"].forEach((k) => {
      const el = $2(`#tsFl_${k}`);
      if (el) el.textContent = `${k === "S" ? free : freeF(D)} free \xB7 ${fmt3(k === "S" ? capS(D) : capF(D))} each = ${fmt3(D[k] * (k === "S" ? capS(D) : capF(D)))}`;
    });
    GOODS3.forEach((k) => {
      const f = D.facts[k], el = $2(`#tsG_${k}`);
      if (!f || !el) return;
      const it = byKey[k], can = canLeave(D, k);
      el.textContent = `${it && it.amount < it.typed ? `sends ${fmt3(it.amount)} \xB7 ` : ""}can leave ${fmt3(can)}${it && it.amount ? ` \xB7 ${f.dst.stock ? fmt3(f.dst.stock) + " \u2192 " : ""}${fmt3(it.dstAfter)}/${fmt3(f.dst.capacity)}` : ""}`;
    });
    $2("#tsRsvTot").textContent = `keeping ${fmt3(resv.reserve)}${resv.bindKey ? " (" + { fixed: "fixed", pct: "%", hours: "hours", queue: "next upgrade", safe: "safe" }[resv.bindKey] + ")" : ""}`;
    if (D.infoError) w.push(["bad", `The route could not be read from the game (${esc6(D.infoError)}). Sending is off.`]);
    else if (!D.info) w.push(["inf", "Reading the route from the game\u2026"]);
    if (D.info && free <= 0 && freeF(D) <= 0) w.push(["bad", "No free ships."]);
    if (c.tooManyShips) w.push(["bad", "More ships chosen than are free."]);
    if (c.over > 0) w.push(["bad", `The goods (${fmt3(c.total)}) are ${fmt3(c.over)} more than the ships carry (${fmt3(c.capacity)}). Add ships, or press "Fit ships".`]);
    else if (c.room > 0 && c.total > 0) w.push(["amb", `${fmt3(c.room)} of room left in the ships (that is ${(c.room / (D.F ? capF(D) : capS(D)) * 100).toFixed(0)} % of ${D.F ? "a freighter" : "a ship"}). Fill it with another good, or lower the ships.`]);
    c.items.forEach((it) => {
      const nm = RES_NAME[it.key];
      if (it.amount < it.typed) w.push(["amb", `${nm}: only ${fmt3(it.can)} can leave ${esc6(src.name)} (after the reserve), so that is what is sent.`]);
      if (it.wasted > 0) w.push(["bad", `${fmt3(it.wasted)} ${nm.toLowerCase()} would not fit in ${esc6(dst.name)} and is lost.`]);
      else if (it.dstAfter > D.facts[it.key].dst.capacity * 0.9 && it.amount > 0) w.push(["amb", `${esc6(dst.name)} will be ${(it.dstAfter / D.facts[it.key].dst.capacity * 100).toFixed(0)} % full of ${nm.toLowerCase()}.`]);
    });
    const wf = D.facts.wine, wc = byKey.wine?.amount || 0, wineAfter = wf ? wf.src.stock - wc : 0;
    const wineBlock = pf.noWineOn !== false && !!wf && wc > 0 && leavesTooLittle(wineAfter, wf.src.use, pf.noWineBelowHours);
    if (wineBlock) w.push(["bad", `Rule: never send wine below ${pf.noWineBelowHours} h of own use (${esc6(src.name)} would have ${fmtH(wineAfter / wf.src.use)}). Sending is off.`]);
    if (src.use > 0 && main.amount > 0 && srcAfter / src.use < 12) w.push(["amb", `${esc6(src.name)} would hold only ${fmtH(srcAfter / src.use)} of its own use after sending.`]);
    if (src.safe && srcAfter < src.safe && main.amount > 0) w.push(["inf", `${esc6(src.name)} drops below its safe amount (${fmt3(src.safe)}). That part can be looted.`]);
    if (c.total > 0 && D.info) w.push(["inf", `On the road for ${formatDuration(tripSeconds(D))}${D.F ? " (a freighter slows the whole fleet)" : ""}${D.info.loadingSpeed > 0 ? `, plus ${formatDuration(loadSeconds(D, c.total))} loading at the Trading Port (${D.info.loadingSpeed} goods/s).` : ", loading time not counted (the game gave no loading speed)."}`]);
    $2("#tsWarn").innerHTML = w.map((x) => `<div class="warn ${x[0]}">${x[1]}</div>`).join("");
    const goodsText = c.items.filter((i) => i.amount > 0).map((i) => `${fmt3(i.amount)} ${RES_NAME[i.key].toLowerCase()}`).join(" + ") || "nothing";
    const arr = D.info ? new Date(Date.now() + (tripSeconds(D) + loadSeconds(D, c.total)) * 1e3).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;
    $2("#tsResult").innerHTML = `<div class="chips"><span class="chip ${c.over > 0 ? "" : "good"}"><i>cargo</i><b>${fmt3(c.total)} of ${fmt3(c.capacity)}</b></span><span class="chip"><i>goods</i><b>${goodsText}</b></span>${D.info ? `${D.info.loadingSpeed > 0 && c.total > 0 ? `<span class="chip"><i>loading</i><b>${formatDuration(loadSeconds(D, c.total))}</b></span>` : ""}<span class="chip"><i>trip</i><b>${formatDuration(tripSeconds(D))}</b></span><span class="chip"><i>arrives about</i><b>${arr}</b></span>` : ""}</div>`;
    const ok = !!D.info && c.total > 0 && c.over === 0 && !c.tooManyShips && D.S + D.F > 0 && !wineBlock && !D.busy;
    D.ov.querySelectorAll('[data-act="send"],[data-act="another"]').forEach((b) => {
      b.disabled = !ok;
    });
    D.plan = c;
  }
  function onInput(e, D) {
    const t = e.target, pf = prefs(), n2 = Math.max(0, Math.floor(+t.value || 0));
    if (t.dataset.fl) {
      D[t.dataset.fl] = n2;
      const i = D.ov.querySelector(`[data-fn="${t.dataset.fl}"]`);
      if (i) i.value = val(n2);
      D.touched = true;
      trimToShips(D);
    } else if (t.dataset.fn) {
      D[t.dataset.fn] = n2;
      const r = D.ov.querySelector(`[data-fl="${t.dataset.fn}"]`);
      if (r) r.value = n2;
      D.touched = true;
      trimToShips(D);
    } else if (t.dataset.g) {
      D.goods[t.dataset.g] = n2;
      D.touched = true;
    } else if (t.id === "tsKeep") D.keep = n2;
    else if (t.dataset.wr) {
      pf.noWineBelowHours = +t.value || 0;
      savePrefs();
    } else if (t.dataset.p) {
      pf.reserves[t.dataset.p].value = n2;
      savePrefs();
    } else return;
    update(D);
  }
  function trimToShips(D) {
    const k = D.res, now = Math.floor(D.goods[k] || 0);
    const others = GOODS3.reduce((a, g) => a + (g === k ? 0 : Math.min(Math.floor(D.goods[g] || 0), D.facts[g] ? canLeave(D, g) : 0)), 0);
    const next = trimMainToFleet({ main: canLeave(D, k), others, capacity: D.S * capS(D) + D.F * capF(D) });
    if (next !== now) {
      D.goods[k] = next;
      setField(D, `[data-g="${k}"]`, next);
    }
  }
  function setField(D, sel2, v) {
    const el = D.ov.querySelector(sel2);
    if (el) el.value = val(v);
  }
  function onClick2(e, D) {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const act = el.dataset.act, pf = prefs();
    if (act === "close") return closeDialog();
    if (act === "swap") return openDialog2(D.res, D.dstId, D.srcId);
    if (act === "wr") {
      pf.noWineOn = el.checked;
      savePrefs();
      return update(D);
    }
    if (act === "rv") {
      pf.reserves[el.dataset.k].on = el.checked;
      savePrefs();
      return update(D);
    }
    if (act === "send") return doSend(D, true);
    if (act === "another") return doSend(D, false);
    if (act === "fit") {
      pf.rounding = el.dataset.r;
      savePrefs();
      D.touched = true;
      setShipsFromGoods(D);
      drawHelpers(D);
      drawFleet(D);
      return update(D);
    }
    if (act === "h") {
      applyHelper(D, el.dataset.h);
    } else if (act === "gzero") {
      D.goods[el.dataset.k] = 0;
      D.touched = true;
    } else if (act === "gclear") {
      GOODS3.forEach((k) => {
        D.goods[k] = 0;
      });
      D.S = 0;
      D.F = 0;
      D.touched = true;
    } else if (act === "gmax") {
      D.goods[el.dataset.k] = canLeave(D, el.dataset.k);
      D.touched = true;
    } else if (act === "groom") {
      const k = el.dataset.k, c = checkCargo(cargoArgs(D));
      D.goods[k] = Math.min(canLeave(D, k), (D.goods[k] || 0) + c.room);
      D.touched = true;
    } else return;
    GOODS3.forEach((k) => setField(D, `[data-g="${k}"]`, D.goods[k]));
    drawFleet(D);
    update(D);
  }
  async function doSend(D, closeAfter) {
    const c = D.plan;
    if (!c || c.total <= 0 || !D.info || D.busy) return;
    D.busy = true;
    update(D);
    const dry = isDryRun();
    const cargo = Object.fromEntries(c.items.filter((i) => i.amount > 0).map((i) => [i.key, i.amount]));
    const r = await tnt.ikariam.do.transport.send({ srcId: D.srcId, dstId: D.dstId, cargo, ships: D.S, freighters: D.info.hasFreighterInput ? D.F : void 0, fields: D.info.fields, dryRun: dry });
    D.busy = false;
    noteShipsSent(D.info, D.S, D.F, r);
    bookSent(r, D.srcId, cargo);
    if (!r.ok) {
      toast3(`TNT: not sent. ${r.text}`);
      return update(D);
    }
    const pf = prefs(), text2 = c.items.filter((i) => i.amount > 0).map((i) => `${fmt3(i.amount)} ${RES_NAME[i.key].toLowerCase()}`).join(" + ");
    const fleet2 = `${D.S ? D.S + " ship" + (D.S > 1 ? "s" : "") : ""}${D.S && D.F ? " + " : ""}${D.F ? D.F + " freighter" + (D.F > 1 ? "s" : "") : ""}`;
    if (!D.F && D.S) {
      pf.last[`${D.res}|${D.srcId}|${D.dstId}`] = { ships: D.S };
      savePrefs();
    }
    toast3(dry ? `TNT dry run: would send ${fleet2} (${text2}) ${D.src.name} \u2192 ${D.dst.name}. Nothing was sent.` : `Sent ${fleet2} (${text2}) ${D.src.name} \u2192 ${D.dst.name}. ${r.text}`);
    if (dry) tnt.core.debug?.log?.(`[TNT] shipping dry-run body: ${r.body}`, 3);
    if (closeAfter) return closeDialog();
    D.touched = false;
    GOODS3.forEach((k) => {
      const a = townFacts(D.srcId, k), b = townFacts(D.dstId, k);
      if (a && b) {
        D.facts[k] = { src: a, dst: b };
        D.goods[k] = 0;
      }
    });
    if (D.facts[D.res]) {
      D.src = D.facts[D.res].src;
      D.dst = D.facts[D.res].dst;
    }
    D.goods[D.res] = Math.min(500, canLeave(D, D.res));
    D.S = 1;
    D.F = 0;
    drawGoods(D);
    drawHelpers(D);
    await loadRoute(D);
  }
  async function quickRepeat(res, srcId, dstId) {
    const last = prefs().last[`${res}|${srcId}|${dstId}`];
    if (!last) return false;
    const src = townFacts(srcId, res), dst = townFacts(dstId, res);
    if (!src || !dst) return false;
    let info;
    try {
      info = applyLedger(await tnt.ikariam.do.transport.prepare(srcId, dstId));
    } catch (e) {
      toast3("TNT: the route could not be read.");
      return true;
    }
    const pf = prefs(), cap = info.shipCapacity || 500;
    const p = planShipment({ mode: "ships", p: { ships: last.ships }, shipCap: cap, freeShips: info.freeShips ?? 0, src, dst, reserves: pf.reserves });
    if (p.n <= 0) {
      toast3("TNT: nothing to send now (no free ships or the reserve is in the way).");
      return true;
    }
    if (res === "wine" && pf.noWineOn !== false && leavesTooLittle(p.srcAfter, src.use, pf.noWineBelowHours)) {
      toast3(`TNT: wine rule stops this (would leave ${src.name} below ${pf.noWineBelowHours} h of own use).`);
      return true;
    }
    const dry = isDryRun();
    const r = await tnt.ikariam.do.transport.send({ srcId, dstId, cargo: { [res]: p.goods }, ships: p.n, fields: info.fields, dryRun: dry });
    noteShipsSent(info, p.n, 0, r);
    bookSent(r, srcId, { [res]: p.goods });
    toast3(r.ok ? `${dry ? "TNT dry run: would send" : "Sent"} ${p.n} ship${p.n > 1 ? "s" : ""} (${fmt3(p.goods)} ${RES_NAME[res].toLowerCase()}) ${src.name} \u2192 ${dst.name}.${dry ? " Nothing was sent." : ""}` : `TNT: not sent. ${r.text}`);
    return true;
  }
  function bind2() {
    const on = (name, fn) => {
      document.addEventListener(name, fn);
      state.handlers.push([name, fn]);
    };
    const cellOf = (e) => e.target && e.target.closest ? e.target.closest(CELL3) : null;
    const clear2 = () => document.querySelectorAll("td.tnt_ship_ok,td.tnt_ship_no").forEach((td) => td.classList.remove("tnt_ship_ok", "tnt_ship_no"));
    on("mouseover", (e) => {
      const td = cellOf(e);
      if (td && td.getAttribute("draggable") !== "true") td.setAttribute("draggable", "true");
    });
    on("dragstart", (e) => {
      const td = cellOf(e);
      if (!td) return;
      state.drag = { res: td.dataset.resource, cityId: Number(td.dataset.cityId) };
      try {
        e.dataTransfer.setData("text/plain", "tnt-ship");
        e.dataTransfer.effectAllowed = "move";
      } catch (x) {
      }
    });
    on("dragover", (e) => {
      if (!state.drag) return;
      const td = cellOf(e);
      if (!td) return;
      clear2();
      const ok = td.dataset.resource === state.drag.res && Number(td.dataset.cityId) !== state.drag.cityId;
      td.classList.add(ok ? "tnt_ship_ok" : "tnt_ship_no");
      if (ok) e.preventDefault();
    });
    on("dragend", () => {
      state.drag = null;
      clear2();
    });
    on("drop", (e) => {
      const d = state.drag;
      state.drag = null;
      clear2();
      const td = cellOf(e);
      if (!d || !td) return;
      const res = td.dataset.resource, dstId = Number(td.dataset.cityId);
      if (res !== d.res || dstId === d.cityId || !RESOURCE_KEYS.includes(res)) return;
      e.preventDefault();
      if (e.shiftKey && tnt.settings.get("shippingShiftDrop", true) !== false) {
        quickRepeat(res, d.cityId, dstId).then((done) => {
          if (!done) openDialog2(res, d.cityId, dstId);
        });
        return;
      }
      openDialog2(res, d.cityId, dstId);
    });
  }
  var shippingModule = {
    id: "shipping",
    name: "Shipping",
    description: "Drag a resource number onto the same resource of another town to send goods (dialog with ships, fill target, keep in source, reserve rules)",
    init() {
      bind2();
    },
    destroy() {
      state.handlers.forEach(([n2, f]) => document.removeEventListener(n2, f));
      state.handlers = [];
      closeDialog();
    }
  };
  tnt.core.modules.register(shippingModule);

  // src/shared/cityOrder.js
  function mergeOrder(saved2, currentIds) {
    const current = (currentIds || []).map(String);
    const known = new Set(current);
    const out = [];
    for (const id of (Array.isArray(saved2) ? saved2 : []).map(String)) if (known.has(id) && !out.includes(id)) out.push(id);
    for (const id of current) if (!out.includes(id)) out.push(id);
    return out;
  }
  function sortByOrder(items, order, key2 = (x) => x) {
    const rank = new Map((order || []).map((id, i) => [String(id), i]));
    const r = (x) => rank.has(String(key2(x))) ? rank.get(String(key2(x))) : Infinity;
    return items.map((x, i) => [x, i]).sort((a, b) => r(a[0]) - r(b[0]) || a[1] - b[1] || 0).map((p) => p[0]);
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

  // src/modules/cityOrder/cityOrder.js
  var SLOT_CLASSES = ["alt", "first-child", "last-child"];
  var ENTRY_TAGS = "tr, li, option, div";
  var TILE_CAP = 80;
  var SKIP_LISTS = '[id^="tnt"], .tntNoCityOrder, .tnt_info_panel, #tntOptionsView, #donationTableContainer, .donationTable, #mainview table.donation, #merchantNavy';
  var NO_ICONS = "#culturalPossessions_assign, body#culturalPossessions_assign #mainview";
  function isOrderEditor(parent) {
    if (parent.closest('.ui-sortable, [class*="sortable"], [id*="ustomOrder"], [id*="itySort"]')) return true;
    const save2 = document.getElementById("saveCityCustomOrder");
    if (!save2) return false;
    const box2 = save2.closest("form, .contentBox01h, #mainview") || save2.parentElement;
    return !!box2 && box2.contains(parent);
  }
  var state2 = { dragging: false, ctx: null, observer: null, timer: null, busy: false, found: /* @__PURE__ */ new Set() };
  function cityIcon(good) {
    const img = document.createElement("img");
    img.className = "tntCityIcon";
    img.src = `/cdn/all/both/resources/icon_${good}.png`;
    img.style.cssText = "height:14px;width:auto;vertical-align:middle;margin-right:4px;";
    return img;
  }
  var TRADEGOOD2 = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  function ownCities() {
    const list = tnt.ikariam?.get?.city?.list?.() || [];
    return list.filter((c) => c.own).map((c) => ({ id: String(c.id), name: c.name, coords: c.coords, tradegood: c.tradegood }));
  }
  var api = {
    // The game's own order of the own cities now (new ones last)
    order: () => mergeOrder(tnt.ikariam?.get?.city?.order?.() || [], ownCities().map((c) => c.id)),
    cities: ownCities,
    // Names of the lists that were reordered on this page (for the debug console)
    found: () => [...state2.found],
    apply: (root) => applyTo(root || document)
  };
  function probeOf(el, cities) {
    const texts0 = [];
    const attrs = ["selectvalue", "value", "id", "data-city-id", "data-cityid"].map((a) => el.getAttribute(a)).filter((v) => v != null);
    const picked = el.querySelector("select.js_citySelect");
    if (picked && picked.value && picked.value !== "0") attrs.unshift(picked.value);
    const hrefs = [...el.querySelectorAll("a[href]")].slice(0, 6).map((a) => a.getAttribute("href"));
    for (const n2 of [el, ...el.querySelectorAll("[onclick], [data-city-id], [data-cityid], [data-destination]")].slice(0, 8)) {
      const oc = n2.getAttribute("onclick");
      if (oc) hrefs.push(oc);
      for (const a of ["data-city-id", "data-cityid", "data-destination"]) {
        const v = n2.getAttribute(a);
        if (v != null) attrs.push(v);
      }
    }
    if (el.tagName === "DIV") {
      const t = el.getAttribute("title");
      if (t) texts0.push(t);
    }
    const texts = texts0;
    if (el.tagName === "OPTION") texts.push(el.textContent);
    for (const n2 of el.querySelectorAll("a, td, span, div, b")) if (!n2.firstElementChild) texts.push(n2.textContent);
    if (!el.firstElementChild) texts.push(el.textContent);
    return { attrs, hrefs, texts };
  }
  var describe2 = (p) => `${p.tagName.toLowerCase()}${p.id ? "#" + p.id : ""}${p.className && typeof p.className === "string" ? "." + p.className.trim().split(/\s+/).join(".") : ""}` + (p.closest("[id]") && p.closest("[id]") !== p ? " in #" + p.closest("[id]").id : "");
  function cityList(parent, cities) {
    const entries = [...parent.children].filter((e) => e.matches(ENTRY_TAGS) && (e.tagName !== "DIV" || e.querySelectorAll("*").length < TILE_CAP));
    if (entries.length < 2) return null;
    if (!parent.classList.contains("worshiping") && entries.some((e) => /\b\d{1,2}\.\d{1,2}\.\d{4}\b/.test(e.textContent))) return null;
    const ids = entries.map((e) => matchCity(probeOf(e, cities), cities));
    if (ids.filter((i) => i === null).length >= ids.filter((i) => i !== null).length) return null;
    return { entries, ids };
  }
  function reorderParent(parent, cities, order) {
    const found = cityList(parent, cities);
    if (!found) return false;
    const { entries, ids } = found;
    const plan2 = planList(ids, order);
    if (!plan2) return false;
    const nodes = plan2.slots.map((i) => entries[i]);
    const classes = nodes.map((n2) => SLOT_CLASSES.map((c) => n2.classList.contains(c)));
    const markers = nodes.map((n2) => {
      const m = document.createComment("tnt");
      parent.insertBefore(m, n2);
      return m;
    });
    nodes.forEach((n2) => parent.removeChild(n2));
    plan2.sorted.forEach((srcIndex, k) => {
      const node = entries[srcIndex];
      SLOT_CLASSES.forEach((c, ci) => node.classList.toggle(c, classes[k][ci]));
      parent.insertBefore(node, markers[k]);
      parent.removeChild(markers[k]);
    });
    const d = describe2(parent);
    if (!state2.found.has(d)) {
      state2.found.add(d);
      tnt.core.debug.log(`[TNT] cityOrder: reordered list ${d}`, 2);
    }
    return true;
  }
  function decorateParent(parent, cities) {
    const found = cityList(parent, cities);
    if (!found) return false;
    const mine = found.entries.filter((e, i) => found.ids[i] !== null);
    if (mine.every((e) => e.tagName === "TR" && e.querySelector("input.button, a.button, button"))) parent.classList.add("tntCompactRows");
    const byId = Object.fromEntries(cities.map((c) => [c.id, c]));
    const current = String(tnt.ikariam?.get?.city?.current?.()?.id ?? "");
    found.entries.forEach((entry, i) => {
      const c = byId[found.ids[i]];
      if (c && entry.tagName !== "OPTION") entry.classList.toggle("tntCurrentCity", c.id === current && cleanName(entry.textContent).includes(cleanName(c.name)));
      const good = c && TRADEGOOD2[c.tradegood];
      if (!good || entry.querySelector(".tntCityIcon") || entry.closest(NO_ICONS)) return;
      const name = cleanName(c.name);
      const leaves = [entry, ...entry.querySelectorAll("a, td, span, div, b, strong, p")].filter((n2) => !n2.firstElementChild && cleanName(n2.textContent) === name);
      const target = leaves[0];
      if (!target || target.tagName === "OPTION") return;
      const text2 = [...target.childNodes].find((n2) => n2.nodeType === 3 && n2.nodeValue.trim());
      const m = text2 && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text2.nodeValue);
      if (m && m[2].trim()) {
        text2.nodeValue = m[1];
        text2.after(cityIcon(good), document.createTextNode(m[2]));
      } else target.insertBefore(cityIcon(good), target.firstChild);
    });
    return true;
  }
  function decorateButtons(root, cities) {
    const byName = new Map(cities.map((c) => [cleanName(c.name), c]));
    const scope = root === document ? root : root.nodeType === 1 ? root.closest(".select_container") || root : null;
    if (!scope) return;
    scope.querySelectorAll(".dropDownButton a, .dropDownButton").forEach((a) => {
      if (a.firstElementChild && !a.firstElementChild.classList.contains("tntCityIcon")) return;
      if (a.querySelector(".tntCityIcon") || a.closest('[id^="tnt"], #tntOptionsView')) return;
      const c = byName.get(cleanName(a.textContent));
      const good = c && TRADEGOOD2[c.tradegood];
      if (!good) return;
      const text2 = [...a.childNodes].find((n2) => n2.nodeType === 3 && n2.nodeValue.trim());
      const m = text2 && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text2.nodeValue);
      if (m && m[2].trim()) {
        text2.nodeValue = m[1];
        text2.after(cityIcon(good), document.createTextNode(m[2]));
      } else a.insertBefore(cityIcon(good), a.firstChild);
    });
  }
  var SLICE_MS = 12;
  var notList = /* @__PURE__ */ new WeakMap();
  var queue = [];
  var pumping = false;
  function collectParents(roots) {
    const parents = /* @__PURE__ */ new Set();
    const add = (el) => {
      if (el.nodeType === 1 && el.matches(ENTRY_TAGS) && el.parentElement) parents.add(el.parentElement);
    };
    for (const root of roots) {
      if (root === document) document.querySelectorAll(ENTRY_TAGS).forEach(add);
      else if (root.nodeType === 1) {
        const e = root.closest(ENTRY_TAGS);
        if (e) add(e);
        add(root);
        root.querySelectorAll(ENTRY_TAGS).forEach(add);
      }
    }
    return [...parents].filter((p) => p.childElementCount >= 2);
  }
  function processParents(list, cities, order, fullScan) {
    state2.busy = true;
    try {
      for (const p of list) {
        if (!document.contains(p)) continue;
        if (p.closest(SKIP_LISTS) || p.querySelector(":scope > tr.avatar")) continue;
        if (fullScan && notList.get(p) === p.childElementCount) continue;
        try {
          if (!state2.dragging && !isOrderEditor(p)) reorderParent(p, cities, order);
          if (!decorateParent(p, cities) && fullScan) notList.set(p, p.childElementCount);
        } catch (e) {
          tnt.core.debug.warn(`[TNT] cityOrder list failed: ${e.message}`, 1);
        }
      }
    } finally {
      state2.busy = false;
    }
  }
  function pump() {
    pumping = false;
    if (state2.busy || !queue.length) return;
    const cities = ownCities();
    if (cities.length < 2) {
      queue = [];
      return;
    }
    const order = api.order();
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < SLICE_MS) {
      const job = queue[0];
      const chunk = job.list.splice(0, 5);
      if (chunk.length) processParents(chunk, cities, order, job.fullScan);
      if (!job.list.length) queue.shift();
    }
    if (queue.length) {
      pumping = true;
      setTimeout(pump, 0);
    }
  }
  function applyTo(roots) {
    if (state2.busy) return;
    roots = Array.isArray(roots) ? roots : [roots];
    const cities = ownCities();
    if (cities.length < 2) return;
    try {
      roots.forEach((r) => decorateButtons(r, cities));
    } catch (e) {
      tnt.core.debug.warn(`[TNT] cityOrder buttons failed: ${e.message}`, 1);
    }
    const fullScan = roots.includes(document);
    queue.push({ list: collectParents(roots), fullScan });
    if (!pumping) {
      pumping = true;
      setTimeout(pump, 0);
    }
  }
  function startObserver() {
    const pending2 = /* @__PURE__ */ new Set();
    state2.observer = new MutationObserver((muts) => {
      if (state2.busy) return;
      for (const m of muts) m.addedNodes.forEach((n2) => {
        if (n2.nodeType === 1) pending2.add(n2);
        else if (n2.nodeType === 3 && n2.parentElement) pending2.add(n2.parentElement);
      });
      if (!pending2.size || state2.timer) return;
      state2.timer = setTimeout(() => {
        state2.timer = null;
        const nodes = [...pending2].filter((n2) => document.contains(n2));
        pending2.clear();
        if (nodes.length) applyTo(nodes);
      }, 120);
    });
    state2.observer.observe(document.body, { childList: true, subtree: true });
  }
  var cityOrderModule = {
    id: "cityOrder",
    name: "Town order in game lists",
    description: "Puts the game's lists of your towns in your Town Order (Game options) and shows each town's trade good",
    init(ctx) {
      state2.ctx = ctx;
      if (typeof document !== "undefined" && !document.getElementById("tntCityListStyle")) {
        const st = document.createElement("style");
        st.id = "tntCityListStyle";
        st.textContent = ".tntCurrentCity:not(tr) { box-shadow: inset 0 0 0 100px rgba(90, 80, 60, 0.22); } .tntCurrentCity > td { box-shadow: inset 0 0 0 100px rgba(90, 80, 60, 0.22); } .tntCurrentCity, .tntCurrentCity > a:not(.button), .tntCurrentCity td:not(:has(.button)), .tntCurrentCity b { font-weight: bold !important; color: #3a2410 !important; } .tntCompactRows > tr > td { padding-top: 0 !important; padding-bottom: 0 !important; height: 32px !important; line-height: 1.1; } .tntCompactRows > tr > td * { margin-top: 0 !important; margin-bottom: 0 !important; } .tntCompactRows .button { padding-top: 1px !important; padding-bottom: 1px !important; }";
        (document.head || document.documentElement).appendChild(st);
      }
      if (typeof document !== "undefined") {
        document.addEventListener("mousedown", () => {
          state2.dragging = true;
        }, true);
        document.addEventListener("mouseup", () => {
          state2.dragging = false;
        }, true);
      }
      tnt.cityOrder = api;
      const run = () => {
        try {
          applyTo(document);
        } catch (e) {
          tnt.core.debug.warn(`[TNT] cityOrder failed: ${e.message}`, 1);
        }
      };
      if (typeof document !== "undefined" && document.body) startObserver();
      ctx.bus.on("ikariam:view.changed", run);
      ctx.bus.on("ikariam:view.refreshed", run);
      ctx.bus.on("ikariam:city.refreshed", run);
      setTimeout(run, 500);
    },
    destroy() {
      if (state2.observer) state2.observer.disconnect();
      state2.observer = null;
      clearTimeout(state2.timer);
      state2.timer = null;
      state2.ctx = null;
      state2.found.clear();
      delete tnt.cityOrder;
    }
  };
  tnt.core.modules.register(cityOrderModule);

  // src/modules/citySwitcher/citySwitcher.js
  tnt.citySwitcher = {
    isActive: false,
    startCityId: null,
    visitedCities: [],
    awaiting: null,
    stepDelayMs: 1500,
    // pause between city switches (easy on the game's request limits)
    listening: false,
    start() {
      this.startCityId = tnt.get.city.id();
      if (!this.startCityId) {
        return;
      }
      this.isActive = true;
      this.visitedCities = [this.startCityId];
      tnt.settings.set("citySwitcherActive", true);
      tnt.settings.set("citySwitcherStartCity", this.startCityId);
      tnt.settings.set("citySwitcherVisited", this.visitedCities);
      this.updateVisualProgress();
      setTimeout(() => {
        this.nextCity();
      }, 1500);
    },
    nextCity() {
      const allCities = Object.keys(tnt.get.player.list.cities());
      for (const cityId of allCities) {
        if (!this.visitedCities.includes(cityId)) {
          this.switchToCity(cityId);
          return;
        }
      }
      this.end();
    },
    switchToCity(cityId) {
      if (!this.visitedCities.includes(cityId)) {
        this.visitedCities.push(cityId);
        tnt.settings.set("citySwitcherVisited", this.visitedCities);
      }
      this.listen();
      this.awaiting = String(cityId);
      const started = tnt.ikariam.do.city.switchTo(cityId);
      const target = this.awaiting;
      setTimeout(() => {
        if (this.awaiting === target && this.isActive) {
          this.awaiting = null;
          this.nextCity();
        }
      }, 15e3);
      return started;
    },
    listen() {
      if (this.listening) return;
      this.listening = true;
      tnt.core.bus.on("ikariam:city.changed", (e) => {
        if (!this.isActive || this.awaiting === null) return;
        if (String(e.payload.cityId) !== this.awaiting) return;
        this.awaiting = null;
        setTimeout(() => {
          if (this.isActive) this.nextCity();
        }, this.stepDelayMs);
      });
    },
    // Switch back to the starting city and update the states. Before resuming normal visual state
    end() {
      this.isActive = false;
      this.awaiting = null;
      tnt.ikariam.do.city.switchTo(this.startCityId);
      tnt.settings.set("citySwitcherActive", false);
      this.restoreNormalVisualState();
    },
    updateVisualProgress() {
      if ($("#tnt_info_resources").is(":visible") && $("body").attr("id") === "city") {
        const resourceTable = tnt.tableBuilder.buildTable("resources");
        $("#tnt_info_resources_content").html(resourceTable);
        const buildingTable = tnt.tableBuilder.buildTable("buildings");
        $("#tnt_info_buildings_content").html(buildingTable);
        tnt.tableBuilder.fillMilitaryTables();
      }
    },
    restoreNormalVisualState() {
      this.visitedCities = [];
      if ($("#tnt_info_resources").is(":visible") && $("body").attr("id") === "city") {
        const resourceTable = tnt.tableBuilder.buildTable("resources");
        $("#tnt_info_resources_content").html(resourceTable);
        const buildingTable = tnt.tableBuilder.buildTable("buildings");
        $("#tnt_info_buildings_content").html(buildingTable);
        tnt.tableBuilder.fillMilitaryTables();
        tnt.tableBuilder.attachEventHandlers();
      }
    },
    checkAndContinue() {
      const isActive = tnt.settings.get("citySwitcherActive", false);
      if (isActive) {
        const visitedCities = tnt.settings.get("citySwitcherVisited", []);
        if (visitedCities.length > 1) {
          this.isActive = true;
          this.startCityId = tnt.settings.get("citySwitcherStartCity");
          this.visitedCities = visitedCities;
          this.updateVisualProgress();
          setTimeout(() => {
            this.nextCity();
          }, 100);
        } else {
          this.isActive = false;
          tnt.settings.set("citySwitcherActive", false);
          this.restoreNormalVisualState();
        }
      }
    }
  };

  // src/modules/tooltip/templates.js
  var TNT_TOOLTIP_TEMPLATES = {
    resource: {
      header: {
        wood: {
          title: "Wood",
          body: ""
        },
        wine: {
          title: "Wine",
          body: "Luxury good consumed in Taverns to keep citizens happy.<br>Produced by Winegrowers."
        },
        marble: {
          title: "Marble",
          body: "Used for structural buildings and town upgrades.<br>Supplied by Stonemasons."
        },
        crystal: {
          title: "Crystal Glass",
          body: "Essential for research and scientific progress.<br>Refined by Opticians."
        },
        sulfur: {
          title: "Sulfur",
          body: "Powerful military resource used to create weapons and explosives.<br>Extracted by Fireworkers."
        },
        population: {
          title: "Population",
          body: "Total inhabitants of your city.<br>Affects growth, tax income, and workforce availability."
        },
        citizens: {
          title: "Citizens",
          body: "Free population available for jobs,<br>research, or military service."
        }
      },
      cell: {
        // wood, wine, marble, crystal, sulfur: one layout, lines are built in tooltip.js (stock, production, capacity, time to full)
        default: {
          title: "{resourceName} - {cityName}",
          body: "{lines}"
        },
        population: {
          title: "Population",
          body: "{cityName} population: {value}"
        },
        citizens: {
          title: "Citizens",
          body: "{cityName} citizens: {value}"
        }
      }
    },
    mine: {
      cell: {
        default: {
          title: "{mineName}",
          body: "{lines}"
        }
      }
    },
    building: {
      header: {
        default: {
          title: "{buildingName}",
          body: "Max Level: {maxedLvl}"
        }
      },
      cell: {
        default: {
          title: "{buildingName}{levelText}",
          body: ""
        }
      }
    }
  };

  // src/shared/godBonus.js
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

  // src/shared/tipPosition.js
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

  // src/modules/tooltip/tooltip.js
  tnt.tooltip = {
    // Initialize the tooltip system (ensure BubbleTips is ready)
    init() {
      if (typeof BubbleTips === "undefined" || typeof BubbleTips.bindBubbleTip !== "function") {
        tnt.core.debug.log("[TNT] BubbleTips system is not available");
        return false;
      }
      if (!BubbleTips.bubbleNode || !BubbleTips.infoNode) {
        BubbleTips.init?.();
      }
      $(BubbleTips.bubbleNode).css("pointer-events", "none");
      $(BubbleTips.infoNode).css("pointer-events", "none");
      if (!BubbleTips._tntTooltipAutoFlip) {
        const originalBindBubbleTip = BubbleTips.bindBubbleTip.bind(BubbleTips);
        BubbleTips.bindBubbleTip = function(location2, type, html, n2, target, minSize) {
          const result = originalBindBubbleTip(location2, type, html, n2, target, minSize);
          if (type === 13 && target) {
            const $target = $(target);
            $target.off("mousemove");
            $target.off("mousemove.tnt_tooltip_auto_flip");
            let prevSide = null;
            $target.on("mouseenter.tnt_tooltip_auto_flip", () => {
              prevSide = null;
            });
            $target.on("mousemove.tnt_tooltip_auto_flip", function(event) {
              if (!BubbleTips.infotip || !BubbleTips.infoNode) return;
              const $tip = $(BubbleTips.infotip);
              const scrollLeft = $(document).scrollLeft();
              const scrollTop = $(window).scrollTop();
              const pos = placeTip({
                x: event.clientX,
                y: event.clientY,
                w: $tip.outerWidth(),
                h: $tip.outerHeight(),
                vw: $(window).width(),
                vh: $(window).height(),
                prev: prevSide
              });
              prevSide = pos.side;
              $(BubbleTips.infoNode).css({ top: pos.top + scrollTop + "px", left: pos.left + scrollLeft + "px" });
            });
          }
          return result;
        };
        BubbleTips._tntTooltipAutoFlip = true;
      }
      tnt.core.debug.log("[TNT] BubbleTips system is available and initialized");
      return true;
    },
    // Static texts (building header, population header): the common layout with the text as a note.
    formatTemplateTooltip({ title, body }) {
      return tip({ title, notes: body ? [body] : [] });
    },
    // numbers and units in the TNT tooltips: bold black
    bold(text2) {
      return `<b style="color:#000 !important;">${text2}</b>`;
    },
    // Header tooltip of a resource icon: what all own towns produce of it. One bar split into one colour per town,
    // and a legend (colour, town, per hour, per 24 h) in the same colours. No help text.
    productionTip(key2) {
      const names2 = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal Glass", sulfur: "Sulfur" };
      const prod = Object.values(tnt.data.storage.city || {}).filter((c) => c && c.isOwn !== false).map((c) => ({ c, f: resourceFacts(c, key2) })).filter((x) => x.f.perHour !== null && x.f.produced).sort((a, b) => b.f.perHour - a.f.perHour);
      if (key2 === "wine") return tnt.tooltip.wineTip(names2[key2]);
      if (!prod.length) return tip({ title: `${names2[key2]} - no production seen yet` });
      const totalH = prod.reduce((a, x) => a + x.f.perHour, 0), total24 = prod.reduce((a, x) => a + x.f.per24h, 0);
      const color2 = (i) => `hsl(${Math.round(i * 360 / prod.length + 200) % 360},55%,68%)`;
      const bold2 = (t) => `<b style="color:#000 !important;">${t}</b>`;
      const segs = prod.map(({ c, f }, i) => ({ n: f.perHour, color: color2(i), title: `${c.name}: ${fmt(f.perHour)}/h` }));
      const tbl = tnt.tooltip.legendTable(["City", "/h", "/24h"], [
        ...prod.map(({ c, f }, i) => ({ sw: color2(i), cells: [cityLabel(c), bold2(fmt(f.perHour)), bold2(fmt(f.per24h))] })),
        { sw: "transparent", total: true, cells: [bold2("Total"), bold2(fmt(totalH)), bold2(fmt(total24))] }
      ]);
      return tip({ minWidth: 300, title: `${names2[key2]} - ${prod.length} ${prod.length === 1 ? "city" : "cities"}`, tag: `${bold2(`+${fmt(totalH)}/h`)}`, extraBars: [segBar({ segs })], chipLines: [[tbl]] });
    },
    // Legend table of the production tooltips: first column left (swatch + name), the number columns right aligned so the figures line up.
    // head: column titles; rows: [{ cells: [html,...], sw: colour, total: bool }]
    // aligns (optional): per column 'left' or 'right' to override the default (first column left, the rest right)
    // stretch (optional): index of the column that takes all the free width (its progress bar then fills the space)
    legendTable(head, rows2, aligns = [], stretch = -1) {
      const al = (i) => aligns[i] || (i ? "right" : "left");
      const td = (h, i) => `<td style="padding:1px 0 1px ${i ? 14 : 0}px;text-align:${al(i)};white-space:nowrap;font-variant-numeric:tabular-nums;${i === stretch ? "width:100%;" : ""}">${h}</td>`;
      const th = head.map((h, i) => `<td style="padding:0 0 1px ${i ? 14 : 0}px;text-align:${al(i)};font-size:10px;color:${TIP_COLORS.mute};white-space:nowrap;">${h}</td>`).join("");
      const sw = (c) => `<span style="display:inline-block;width:10px;height:10px;margin-right:6px;border:1px solid rgba(0,0,0,.4);border-radius:2px;vertical-align:-1px;background:${c};"></span>`;
      const body = rows2.map((r) => `<tr${r.total ? ` style="border-top:1px solid ${TIP_COLORS.line};"` : ""}>${r.cells.map((c, i) => td(i ? c : (r.sw === null ? "" : sw(r.sw)) + c, i)).join("")}</tr>`).join("");
      return `<table style="border-collapse:collapse;width:100%;margin-top:2px;"><tr>${th}</tr>${body}</table>`;
    },
    // Wine header tooltip: production AND consumption (tavern wine spending, every own town uses wine whether it makes any or not).
    // Bar 1: production per town (colours), bar 2: what is consumed of it (red) and what is left (green); a deficit fills the bar red.
    // Rows: production, consumption (red), net per hour and per 24 h.
    wineTip(name) {
      const rows2 = Object.values(tnt.data.storage.city || {}).filter((c) => c && c.isOwn !== false).map((c) => {
        const f = resourceFacts(c, "wine");
        const prod = f.produced ? f.perHour : 0, cons = Number.isFinite(f.wineSpending) ? f.wineSpending : 0;
        const w = wineOutlook(c, Date.now(), (() => {
          try {
            const id = Object.keys(tnt.data.storage.city || {}).find((k) => tnt.data.storage.city[k] === c);
            return id ? cargoTotals(incomingTo(tnt.data.storage.movements, id, Date.now(), "wine")).wine || 0 : 0;
          } catch (e) {
            return 0;
          }
        })());
        return { c, prod, cons, net: prod - cons, hours: w ? w.coverHours : null };
      }).filter((r) => r.prod > 0 || r.cons > 0).sort((a, b) => b.prod - a.prod || b.cons - a.cons);
      if (!rows2.length) return tip({ title: `${name} - nothing seen yet` });
      const bold2 = (t, col) => `<b style="color:${col || "#000"} !important;">${t}</b>`;
      const sgn = (v) => (v < 0 ? "-" : "+") + fmt(Math.abs(v));
      const netCol = (v) => v < 0 ? TIP_COLORS.red : TIP_COLORS.green;
      const producers = rows2.filter((r) => r.prod > 0);
      const color2 = (i) => `hsl(${Math.round(i * 360 / producers.length + 200) % 360},55%,68%)`;
      const sum2 = (k) => rows2.reduce((a, r) => a + r[k], 0);
      const P = sum2("prod"), C2 = sum2("cons"), N = P - C2;
      const u = (t) => `<span style="font-size:10px;color:${TIP_COLORS.mute};">${t}</span>`;
      const lasts = (r) => r.hours === void 0 ? "" : r.hours === null ? u("-") : bold2(`~${formatDuration(r.hours * 3600)}`, r.hours < 24 ? TIP_COLORS.red : r.hours <= 168 ? TIP_COLORS.amber : TIP_COLORS.green);
      const cells2 = (r, strong) => [strong ? bold2(r.label) : r.label, r.prod ? bold2("+" + fmt(r.prod)) : u("-"), r.cons ? bold2("-" + fmt(r.cons), TIP_COLORS.red) : u("0"), bold2(sgn(r.net), netCol(r.net)), bold2(sgn(r.net * 24), netCol(r.net)), lasts(r)];
      const prodBar = segBar({ segs: producers.map((r, i) => ({ n: r.prod, color: color2(i), title: `${r.c.name}: ${fmt(r.prod)}/h` })), label: "Production", right: `+${fmt(P)}/h` });
      const useBar = segBar({
        segs: C2 >= P ? [{ n: 1, color: "#ea6b62", title: "consumption" }] : [{ n: C2, color: "#ea6b62", title: `consumed ${fmt(C2)}/h` }, { n: P - C2, color: "#7cc47c", title: `left ${fmt(P - C2)}/h` }],
        label: `Used -${fmt(C2)}/h`,
        right: `Net ${sgn(N)}/h`
      });
      const tbl = tnt.tooltip.legendTable(["City", "prod /h", "used /h", "net /h", "net /24h", "lasts"], [
        ...rows2.map((r) => ({ sw: producers.includes(r) ? color2(producers.indexOf(r)) : "rgba(120,120,120,.35)", cells: cells2({ ...r, label: cityLabel(r.c) }) })),
        { sw: "transparent", total: true, cells: cells2({ prod: P, cons: C2, net: N, label: "Total" }, true) }
      ]);
      return tip({ minWidth: 470, title: `${name} - ${rows2.length} ${rows2.length === 1 ? "city" : "cities"}`, tag: bold2(`${sgn(N)}/h net`, netCol(N)), extraBars: [prodBar, useBar], chipLines: [[tbl]] });
    },
    // Tooltip of one resource number (one own city, one resource): stock against capacity as a bar, production, time to full.
    // The stock is what was seen last; "est" adds the production since then.
    resourceTip(city, key2, cityName2, resName, cityId) {
      const f = resourceFacts(city, key2);
      const pct3 = f.stock !== null && f.capacity ? Math.round(f.stock / f.capacity * 100) : null;
      const top = [];
      const lines2 = [[]];
      if (f.perHour === null) top.push(chip({ value: "production not seen yet", kind: "est" }));
      else if (!f.produced) {
      } else {
        if (f.secondsToFull !== null && f.secondsToFull < 14 * 86400) lines2[0].push(f.secondsToFull <= 0 ? chip({ label: "storage", value: "full", kind: "bad" }) : chip({ label: icon("time", "full in"), value: `~${formatDuration(f.secondsToFull)}`, kind: "est" }));
      }
      if (f.wineSpending && !(key2 === "wine" && cityId && wineOutlook(city)?.coverHours != null)) lines2[0].push(chip({ label: "wine used", value: `-${fmt(f.wineSpending)}`, unit: "/h", kind: "bad" }));
      const ex = tnt.tooltip.resourceExtras(city, key2, f, cityId);
      const incSum = cityId ? cargoTotals(incomingTo(tnt.data.storage.movements, cityId, Date.now(), key2))[key2] || 0 : 0;
      let storeBar = null;
      if (pct3 !== null) {
        const fill = { ok: "#7cc47c", warn: "#f2c744", bad: "#ea6b62", info: "#8fb8e0" }[storageKind(pct3)] || "#7cc47c";
        const known = f.stock, est = f.estimate !== null && f.seenAgo > 120 ? Math.round(f.estimate) : null;
        const base = est !== null ? est : known, tilde = est !== null ? "~" : "";
        const since = est !== null ? est - known : 0;
        const minW = f.capacity * 0.02, w = (n2) => n2 > 0 ? Math.max(n2, minW) : 0;
        const room = Math.max(0, f.capacity - Math.max(base, known)), inc = Math.min(incSum, room);
        const parts = [{ n: w(Math.min(known, base, f.capacity)), color: fill, title: `last known ${fmt(known)}` }];
        if (since !== 0) parts.push({ n: w(Math.abs(since)), color: since > 0 ? "#f2a23c" : "#ea6b62", title: since > 0 ? `made since: +${fmt(since)}` : `used since: ${fmt(since)}` });
        if (inc > 0) parts.push({ n: w(inc), color: "#b98a50", title: `on its way ${fmt(incSum)}` });
        const used = parts.reduce((a, g) => a + g.n, 0);
        parts.push({ n: Math.max(0, f.capacity - used), color: "rgba(0,0,0,0)" });
        const right = incSum > 0 ? `${tilde}${fmt(base)} \u2192 ${fmt(base + incSum)} / ${fmt(f.capacity)}` : `${tilde}${fmt(base)} / ${fmt(f.capacity)}`;
        storeBar = iconBar(icon("warehouse", "warehouse"), segBar({ segs: parts, label: `Full ${pct3}%`, right }));
      }
      let prodFoot = "";
      if (f.produced && f.perHour !== null) {
        const peers = Object.entries(tnt.data.storage.city || {}).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id: String(id), h: resourceFacts(c, key2) })).filter((x) => x.h.produced && x.h.perHour !== null).sort((a, b) => b.h.perHour - a.h.perHour);
        const n2 = peers.length, me = peers.findIndex((x) => x.id === String(cityId));
        const sum2 = peers.reduce((a, x) => a + x.h.perHour, 0), avg = n2 ? sum2 / n2 : 0;
        const diff = avg ? Math.round((f.perHour / avg - 1) * 100) : 0;
        const max = Math.max(1, ...peers.map((x) => x.h.perHour));
        const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
        const cmp = n2 > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n2}</div>` : "";
        prodFoot = `<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">+${fmt(f.perHour)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> /h</span> &nbsp;<span style="font-size:13px;">${fmt(f.per24h)}</span><span style="font-size:10px;color:${TIP_COLORS.mute};"> /24h</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      }
      return tip({
        minWidth: 340,
        // the warehouse bar text holds three numbers
        title: `${resName} \xB7 ${cityName2}`,
        tag: f.stock !== null && pct3 === null ? fmt(f.stock) : "",
        // from the top: header, Transport, Production, bars, chips, the town's own production figures, age strip. The tooltip opens above the
        // cursor, so what matters most (bars, figures) sits at the bottom, next to the number being hovered.
        topLines: [...ex.frames, top],
        extraBars: storeBar || ex.safeBar ? [frame("Warehouse", (storeBar || "") + (ex.safeBar || ""))] : [],
        lowerBars: ex.lowerBars.filter(Boolean),
        chipLines: [...lines2, ...ex.chipLines],
        footer: prodFoot,
        age: f.seenAgo !== null ? f.seenAgo : void 0
      });
    },
    // The mine's capacity (places). The slider maximum is lower than it when people are short (203 inhabitants -> 203). With overload allowed
    // it is 1.5 x the capacity (Pak Chong saw mill: slider 1,498, capacity 999) and other players may run 1,498 workers there, so the
    // players' maximum is no proof of capacity. Overload shows when slider / 1.5 equals what players on the island work; else the
    // larger of the slider and the players' maximum.
    mineMax(mine) {
      const counts = (mine.players || []).map((p) => Number.isFinite(p.workers) ? Math.round(p.workers) : 0);
      const playersMax = Math.max(0, ...counts);
      const slider = mine.maxWorkers;
      const base = Math.round(slider / 1.5);
      const near = (c, v) => c > 0 && Math.abs(c - v) <= 1;
      const own = Number.isFinite(mine.workers) && Number.isFinite(mine.citizens) ? mine.workers + mine.citizens : null;
      const capped = own !== null && slider < own - 2;
      return !Number.isFinite(slider) ? playersMax : capped ? slider : counts.some((c) => near(c, base)) ? base : slider;
    },
    // Tooltip of a mine cell: the island's mine of this city (levels and upgrade end are island data seen in island view).
    // Returns { html } or null.
    mineInfo(cityId, which) {
      const city = tnt.data.storage.city?.[cityId];
      const isl = tnt.dataCollector.islandOfCity(cityId);
      if (!city || !isl) return null;
      const wood = which === "wood";
      const resKey = wood ? "wood" : TRADEGOOD_KEYS[isl.tradegoodType];
      const names2 = { wood: "Saw mill", wine: "Vineyard", marble: "Quarry", crystal: "Crystal mine", sulfur: "Sulfur pit" };
      const level = wood ? isl.woodLevel : isl.tradegoodLevel;
      const end = wood ? isl.woodUpgradeEnd : isl.tradegoodUpgradeEnd;
      const lvlKnown = Number.isFinite(level);
      const lines2 = [];
      let barSpec = null, footer = "", age;
      const endMs = Number.isFinite(end) && end > 0 ? end > 1e12 ? end : end * 1e3 : 0;
      const upgrading = endMs > Date.now() && lvlKnown;
      const upFrame = [];
      if (upgrading) upFrame.push(`<div style="font-size:12px;margin:2px 0;"><b>Upgrading to ${level + 1}</b> <span style="color:#6b5d3c;">\xB7 ${formatDuration((endMs - Date.now()) / 1e3)} left</span></div>`);
      const mine = isl.mines?.[wood ? "wood" : "tradegood"];
      const cur = mine && mine.level === level;
      if (cur && mine.required !== null && mine.required !== void 0 && mine.required > 0) {
        const have = Number.isFinite(mine.available) ? mine.available : 0;
        const pct3 = Math.min(100, Math.round(have / mine.required * 100));
        barSpec = { pct: pct3, kind: "info", label: `Next lvl ${pct3}%`, right: `${fmt(have)} / ${fmt(mine.required)}` };
        const missingMat = mine.required - have;
        const wf = resourceFacts(city, "wood");
        const woodNow = wf.estimate !== null && wf.seenAgo > 120 ? Math.round(wf.estimate) : wf.stock;
        if (missingMat > 0 && Number.isFinite(woodNow) && woodNow >= missingMat) {
          barSpec = { ...barSpec, kind: "ok", glow: true, label: `Next lvl ${pct3}% \xB7 wood enough` };
          upFrame.push(`<div style="font-size:12px;margin:2px 0;color:#2a7a2a;font-weight:bold;">Donate ${fmt(missingMat)} of your ${fmt(woodNow)} wood to finish</div>`);
        }
      }
      const extraBars = [], lowerBars = [];
      const ownRow = cur ? (mine.players || []).find((p) => p.own && p.town === city.name && Number.isFinite(p.workers)) : null;
      const rawWorkers = (cur ? mine.towns?.[cityId]?.workers : null) ?? (cur && String(mine.cityId) === String(cityId) && Number.isFinite(mine.workers) ? mine.workers : ownRow ? ownRow.workers : null);
      const workersHere = Number.isFinite(rawWorkers) ? Math.round(rawWorkers) : null;
      const freeHere = Number.isFinite(Number(city.citizens)) && city.citizens !== null ? Math.floor(Number(city.citizens)) : null;
      const missing = cur ? [["workers", workersHere], ["free citizens", freeHere], ["max workers", mine.maxWorkers]].filter(([, v]) => !Number.isFinite(v)).map(([n2]) => n2) : [];
      const sameCity = true;
      if (cur && sameCity && !missing.length) {
        const emp = workersHere, free = freeHere;
        const max = tnt.tooltip.mineMax(mine);
        const open = Math.max(0, Math.min(free, max - emp));
        const empColor = emp >= max - 1 ? "#7cc47c" : free <= 0 ? "#f2c744" : "#ea6b62";
        extraBars.push(iconBar(icon("citizen", "workers"), segBar({
          segs: [{ n: emp, color: empColor }, { n: open, color: "#f2c744" }, { n: Math.max(max, emp + free) - emp - open, color: "rgba(120,120,120,.35)" }],
          label: `Workers ${fmt(emp)} / max ${fmt(max)}`,
          right: `${fmt(free)} free${max > emp + free ? ` \xB7 ${fmt(max - emp - free)} short` : ""}`
        })));
      }
      if (cur) {
        const r2 = (v) => Math.round(v * 100) / 100;
        const donors = (mine.players || []).filter((p) => Number.isFinite(p.donated)).sort((a, b) => b.donated - a.donated);
        const total = donors.reduce((a, p) => a + p.donated, 0);
        const mineDon = donors.filter((p) => p.own).reduce((a, p) => a + p.donated, 0);
        if (total > 0 && donors.some((p) => p.own)) {
          const rank2 = donors.findIndex((p) => p.own) + 1, share = Math.round(mineDon / total * 100);
          const reds = ["#ea6b62", "#f2a09a"];
          const ordered = [...donors.filter((p) => p.own), ...donors.filter((p) => !p.own)];
          extraBars.push(iconBar(icon("gold", "donated building material"), segBar({
            segs: ordered.map((p, i) => ({ n: p.donated, color: p.own ? "#7cc47c" : reds[(i - 1 + 2) % 2], title: `${p.name}: ${fmt(p.donated)}` })),
            label: `Donations: ${share}% of the island \xB7 #${rank2} of ${donors.length}`,
            right: `${fmt(mineDon)} / ${fmt(total)}`
          })));
        }
        const live = liveGodBonus(tnt.data.storage.city, tnt.data.storage.shrine, cityId, wood ? "wood" : "tradegood");
        const liveGod = live?.pct;
        let bonusList = (mine.bonuses || []).map((b) => ({ ...b })), ratio = mine.ratio;
        if (Number.isFinite(liveGod) && (live.seenAt > (mine.seenAt || 0) || String(mine.cityId) !== String(cityId))) {
          const g = bonusList.find((b) => b.key === "god" || /^gods?\b/i.test(b.label));
          const old = g ? g.pct : 0;
          if (g) g.pct = liveGod;
          else if (liveGod > 0) bonusList.push({ label: "Gods", pct: liveGod, key: "god" });
          if (Number.isFinite(ratio)) ratio += (liveGod - old) / 100;
        }
        const rec = tnt.data.storage.city?.[cityId], pb = rec?.productionBonus;
        if (pb && Number.isFinite(pb.seenAt) && (pb.seenAt > (mine.seenAt || 0) || String(mine.cityId) !== String(cityId))) {
          [["premium", "Premium Bonus"], ["adVideo", "Cinetheater"]].forEach(([k, label]) => {
            const v = pb[wood ? "wood" : "tradegood"]?.[k];
            if (!Number.isFinite(v)) return;
            const b = bonusList.find((x) => x.key === k);
            const old = b ? b.pct : 0;
            if (b) b.pct = v;
            else if (v > 0) bonusList.push({ label, pct: v, key: k });
            if (Number.isFinite(ratio)) ratio += (v - old) / 100;
          });
        }
        const motEnd = Number(tnt.data.storage.adVideo?.[wood ? "wood" : "tradegood"]?.endAt) / 1e3 || Number(mine.motivationEnd), motLeft = motEnd - Date.now() / 1e3;
        if (Number.isFinite(motLeft) && motLeft > 0) {
          const cb = bonusList.find((x) => x.key === "adVideo" && x.pct > 0);
          if (cb) cb.label = `${cb.label} (ends in ${formatDuration(motLeft)})`;
        }
        const isBase = (x) => /^(world|event)\b/i.test(x.label);
        const known = [["World", null, 0], ["Event bonus", null, 0], ["Premium Bonus", "premium", 1], ["Cinetheater", "adVideo", 1], ["Helios Tower", "helios", 1], ["Gods", "god", 3]];
        for (const [label, key2] of known) {
          const re = new RegExp("^" + label.split(" ")[0], "i");
          if (!bonusList.some((x) => key2 && x.key === key2 || re.test(x.label))) bonusList.push({ label, pct: 0, ...key2 ? { key: key2 } : {} });
        }
        const rank = (x) => isBase(x) ? /^world/i.test(x.label) ? 0 : 1 : x.key === "premium" ? 2 : x.key === "adVideo" ? 3 : x.key === "helios" ? 4 : x.key === "god" ? 6 : 5;
        bonusList.sort((x, y) => rank(x) - rank(y));
        const baseMul = 1 + bonusList.filter(isBase).reduce((n2, x) => n2 + x.pct, 0) / 100, addMul = 1 + bonusList.filter((x) => !isBase(x)).reduce((n2, x) => n2 + x.pct, 0) / 100;
        if (bonusList.some((x) => x.pct > 0)) ratio = baseMul * addMul;
        const parts = bonusList.filter((b) => b.pct > 0);
        if (parts.length) {
          const pal = ["#8fb8e0", "#e0b77a", "#a6d49a", "#d9a0c8", "#e6d27a", "#9ed0cf"];
          lowerBars.push(iconBar("", segBar({
            segs: parts.map((b, i) => ({ n: b.pct, color: pal[i % pal.length], title: `${b.label} +${r2(b.pct)}%` })),
            label: "Bonus",
            right: Number.isFinite(ratio) ? `+${r2((ratio - 1) * 100)}%` : ""
          })));
          const row = (x) => `<span style="${x.pct > 0 ? "" : "color:#999;"}">${x.label} +${r2(x.pct)}%</span>`;
          if (Number.isFinite(ratio)) footer = `<div style="overflow:hidden;color:#000;"><div style="float:right;text-align:right;font-size:11px;line-height:1.35;">${bonusList.filter(isBase).map(row).join("<br>")}<br><span style="color:#666;border-top:1px solid #c9b68a;display:inline-block;">Base \xD7${r2(baseMul)} \xB7 then added:</span><br>${bonusList.filter((x) => !isBase(x)).map(row).join("<br>")}</div><div style="font-size:17px;font-weight:bold;line-height:26px;color:${ratio >= 1.5 ? "#2a7a2a" : "#000"};">+${r2((ratio - 1) * 100)}%<span style="font-size:11px;font-weight:normal;"> production bonus</span></div></div>`;
        }
        if (Number.isFinite(mine.seenAt)) age = (Date.now() - mine.seenAt) / 1e3;
        if (!extraBars.length) footer += `${footer ? " \xB7 " : ""}workers bar needs: ${!sameCity ? "the screen of this city" : missing.join(", ")}`;
      } else if (lvlKnown) footer = "mine screen not seen at this level yet";
      return {
        html: tip({
          title: `${names2[resKey] || (wood ? "Saw mill" : "Luxury mine")} \xB7 ${lvlKnown ? `Lv ${level}` : "level ?"}`,
          tag: `${isl.name || "?"} ${city.cityIslandCoords ? city.cityIslandCoords.trim() : ""}`,
          topLines: barSpec || upFrame.length ? [...tnt.tooltip.incomingHtml(cityId) ? [[tnt.tooltip.incomingHtml(cityId)]] : [], [frame(`Next level${Number.isFinite(level) ? " " + (level + 1) : ""}`, upFrame.join("") + (barSpec ? bar(barSpec) : ""))]] : [],
          extraBars,
          lowerBars,
          chipLines: lines2,
          footer,
          age,
          minWidth: 300
        })
      };
    },
    // Show a tooltip for an element at once (for markup that is redrawn often): bind it, then fire the mouse entry the user just made
    showFor(el, html, ev) {
      if (!el || !html) return;
      const $el = $(el);
      if (el.__tntTipHtml === html) return;
      el.__tntTipHtml = html;
      tnt.tooltip.bindToElement($el, html, true);
      $el.trigger($.Event("mouseover", { clientX: ev && ev.clientX, clientY: ev && ev.clientY }));
    },
    // Bind a tooltip HTML to an element
    // wide: no line breaking inside the lines (resource and mine tooltips)
    bindToElement($el, html, wide = false) {
      if (!$el || $el.length === 0 || !html) return;
      $el.off("mouseover.tnt mouseout.tnt");
      const showTooltip = (element, ev) => {
        try {
          if (typeof html === "function") {
            const h = html();
            if (!h) return;
            return showHtml(element, ev, h);
          }
          return showHtml(element, ev, html);
        } catch (err) {
          tnt.core.debug.warn("TNT: Tooltip bind failed: " + err, 2);
        }
      };
      const showHtml = (element, ev, html2) => {
        try {
          BubbleTips.clear?.();
          BubbleTips.init?.();
          $(BubbleTips.infoNode).css({ "z-index": "100000001", "display": "block", "pointer-events": "none" });
          $(BubbleTips.bubbleNode).css("pointer-events", "none");
          $(".tnt_wide_fix").css({ "max-width": "", "width": "", "min-width": "" }).removeClass("tnt_wide_fix");
          BubbleTips.bindBubbleTip(6, 13, html2, null, element, false);
          if (ev && BubbleTips.infotip && BubbleTips.infoNode) {
            const $tip = $(BubbleTips.infotip);
            const pos = placeTip({ x: ev.clientX, y: ev.clientY, w: $tip.outerWidth(), h: $tip.outerHeight(), vw: $(window).width(), vh: $(window).height(), prev: null });
            $(BubbleTips.infoNode).css({ top: pos.top + $(window).scrollTop() + "px", left: pos.left + $(document).scrollLeft() + "px" });
          }
          if (wide) {
            const widen = () => {
              const $w = $(BubbleTips.infoNode).find(".tnt_tip_wide");
              if (!$w.length) return;
              $w.parentsUntil($(BubbleTips.infoNode).parent()).addClass("tnt_wide_fix").css({ "max-width": "none", "width": "auto", "min-width": "0" });
            };
            widen();
            setTimeout(widen, 0);
          }
        } catch (err) {
          tnt.core.debug.warn("TNT: Tooltip bind failed: " + err, 2);
        }
      };
      const hideTooltip = () => BubbleTips.clear?.();
      $el.on("mouseover.tnt", function(event) {
        const related = event.relatedTarget;
        if (related && $(related).closest($el).length) return;
        showTooltip(this, event);
      });
      $el.on("mouseout.tnt", function(event) {
        const related = event.relatedTarget;
        if (related && $(related).closest($el).length) return;
        hideTooltip();
      });
    },
    // The "Next level" frame (cost, have, missing, wait) of one building of one town; { html } or null. Used by the building cell tooltip and the header tooltip.
    nextCostFrame(cityId, b) {
      const city = tnt.data.storage.city?.[cityId] || tnt.data.storage.foreign?.[cityId] || {};
      const icons = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
      const c = tnt.tableBuilder.nextCostInfo(cityId, b);
      if (!c) return null;
      const mute2 = "#6b5d3c", red = TIP_COLORS.red;
      let missingKnown = [], needsMove = false, maxWait = 0;
      const td = (v, st = "") => `<td style="text-align:right;white-space:nowrap;padding:0 0 0 12px;${st}">${v}</td>`;
      const th2 = (v) => `<td style="text-align:right;white-space:nowrap;padding:0 0 1px 12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:${mute2};">${v}</td>`;
      const rows2 = c.items.map((i) => {
        const have = Number.isFinite(city[i.resource]) ? city[i.resource] : null;
        const need2 = i.value;
        const miss = need2 !== null && have !== null ? Math.max(0, need2 - have) : 0;
        let waitCell = "", haveCell;
        const bar3 = (gp, bp, left, right, title, op = 0) => `<span title="${title}" style="position:relative;display:inline-block;width:130px;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#ea6b62;overflow:hidden;vertical-align:middle;"><span style="position:absolute;left:0;top:0;bottom:0;width:${gp}%;background:#7cc47c;"></span><span style="position:absolute;left:${gp}%;top:0;bottom:0;width:${bp}%;background:#b98a4e;"></span><span style="position:absolute;left:${gp + bp}%;top:0;bottom:0;width:${op}%;background:#f0a030;"></span><span style="position:absolute;left:4px;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${left}</span><span style="position:absolute;right:4px;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${right}</span></span>`;
        if (need2 === null || have === null) haveCell = `<span style="color:${mute2};">${have === null ? "?" : fmt(have)}</span>`;
        else if (miss <= 0) haveCell = bar3(100, 0, fmt(have), "ok", "Have enough");
        else {
          const ps = productionPerSecond(city, i.resource);
          const coming = cargoTotals(incomingTo(tnt.data.storage.movements, cityId, Date.now(), i.resource))[i.resource] || 0;
          const gp = Math.round(have / need2 * 100), bp = Math.min(100 - gp, Math.round(Math.min(coming, miss) / need2 * 100));
          const hrs = tnt.settings.get("tooltipProduceHours", 24);
          const made = ps > 0 ? Math.min(ps * hrs * 3600, miss - Math.min(coming, miss)) : 0;
          const op = Math.min(100 - gp - bp, Math.round(made / need2 * 100));
          haveCell = bar3(gp, bp, fmt(have), `-${fmt(miss)}`, `Green: have ${fmt(have)}. Brown: ${fmt(coming)} on its way. Orange: ${fmt(made)} produced in ${hrs}h. Red: the rest, still missing`, op);
          const routes = routesWithEstimates(tnt.data.storage.fleetRoutes?.routes, tnt.data.storage.movements?.fleets, tnt.data.storage.city).routes;
          let guess = false;
          const onWay = incomingTo(tnt.data.storage.movements, cityId, Date.now(), i.resource).map((f) => {
            if (!f.loading) return f;
            const jr = routes && routes[routeKey(f)];
            if (!jr) {
              guess = true;
              return f;
            }
            return { ...f, arriveAt: f.arriveAt + jr * 1e3 };
          });
          const rdy = readyIn(miss, ps, onWay, i.resource);
          if (rdy) {
            maxWait = Math.max(maxWait, rdy.sec);
            waitCell = (rdy.byTransport ? icon("ship", "by transport") + " " : "") + (guess && rdy.byTransport ? "&ge; " : "") + formatDuration(rdy.sec);
          } else needsMove = true;
          missingKnown.push(i.resource);
        }
        return `<tr><td style="padding:0;width:20px;">${tnt.dataCollector.getIcon(icons[i.resource])}</td>${td(need2 === null ? "?" : fmt(need2), "font-weight:bold;")}${td(haveCell)}${td(waitCell, `color:${mute2};`)}</tr>`;
      }).join("");
      const lb = (c2, inner, t) => `<span title="${t}" style="display:inline-block;margin-left:5px;white-space:nowrap;"><span style="display:inline-block;width:9px;height:9px;background:${c2};border:1px solid rgba(0,0,0,.4);vertical-align:middle;margin-right:2px;"></span>${inner}</span>`;
      const legend = lb("#7cc47c", '<span style="color:#2a7a2a;font-weight:bold;">&#10003;</span>', "Have") + lb("#b98a4e", icon("ship", "on its way"), "On its way (transporters)") + lb("#f0a030", icon("citizen", "produced"), "Produced by the town within the hours set in Options") + lb("#ea6b62", "<b>?</b>", "Still missing");
      const head = `<tr><td></td>${th2("Cost")}${th2(legend)}${th2("Wait")}</tr>`;
      const sum2 = !missingKnown.length ? `<span style="color:#2a7a2a;font-weight:bold;">Affordable now</span>` : needsMove ? `<span style="color:${red};font-weight:bold;">Needs goods from other towns</span>` : `<span style="color:#b06a00;font-weight:bold;">Affordable in ~${formatDuration(maxWait)}</span>`;
      const html = frame(`Next level ${c.level}${c.time ? ` \xB7 ${c.time}` : ""}`, `<table style="border-collapse:collapse;font-size:12px;width:100%;">${head}${rows2}</table><div style="font-size:11px;margin-top:3px;">${sum2}${c.approx ? `<span style="color:${mute2};"> \xB7 ~ cost scaled from another city</span>` : ""}</div>`);
      return { html };
    },
    // Bind a template tooltip to an element, filling in calculated values for resources/buildings
    bindTemplateTooltip($el, section, key2, context = "header") {
      if (!$el || $el.length === 0) return;
      if (section === "cityinfo") {
        const html = tnt.tooltip.cityInfoTip($el);
        if (html) tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "resource" && context === "header" && ["population", "citizens", "militaryUnits", "navy"].includes(key2)) {
        const html = tnt.tooltip.groupTip(key2);
        if (html) tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "mine" && context === "header") {
        const html = tnt.tooltip.minesHeaderTip(key2);
        if (html) tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "building" && context === "header") {
        const html = tnt.tooltip.buildingHeaderTip(key2);
        if (html) tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      const replaceAll = (template3, replacements) => {
        let out = template3;
        Object.entries(replacements).forEach(([k, v]) => {
          out = out.split(`{${k}}`).join(v || "");
        });
        return out;
      };
      const template2 = TNT_TOOLTIP_TEMPLATES?.[section]?.[context]?.[key2] || TNT_TOOLTIP_TEMPLATES?.[section]?.[context]?.default || TNT_TOOLTIP_TEMPLATES?.[section]?.[key2] || TNT_TOOLTIP_TEMPLATES?.[key2];
      if (!template2) {
        tnt.core.debug.log(`[TNT] No tooltip template found for section="${section}", context="${context}", key="${key2}"`, 2);
        return;
      }
      const fillTemplate = (tpl, replacements = {}) => {
        const titleText = tpl.title ? replaceAll(tpl.title, replacements) : "";
        const bodyText2 = tpl.body ? replaceAll(tpl.body, replacements) : "";
        return { title: titleText, body: bodyText2 };
      };
      if (section === "resource" && context === "header" && RESOURCE_KEYS.includes(key2)) {
        const html = tnt.tooltip.productionTip(key2);
        if (html) tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "resource") {
        const $row = $el.closest("tr");
        const cityId = $el.data("city-id") || ($row.length ? $row.data("city-id") : null);
        if (!cityId) return;
        const storeCity = tnt.data.storage.city?.[cityId];
        const storeForeignCity = tnt.data.storage.foreign?.[cityId];
        const allCities = tnt.get.player.list.cities() || {};
        const cityName2 = cityLabel(storeCity || storeForeignCity || allCities?.[cityId] || {}, storeCity?.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`);
        const names2 = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal Glass", sulfur: "Sulfur" };
        let html;
        if (context === "cell" && RESOURCE_KEYS.includes(key2) && storeCity) {
          html = tnt.tooltip.resourceTip(storeCity, key2, key2 === "wood" ? tnt.dataCollector.getIcon(0) + " " + cityLabel(storeCity || {}, storeCity?.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`, true) : cityName2, names2[key2], cityId);
        } else if (RESOURCE_KEYS.includes(key2)) {
          const p1 = tnt.utils.calculateProduction(cityId, 1)[key2], p24 = tnt.utils.calculateProduction(cityId, 24)[key2];
          html = tip({ title: `${names2[key2]} \xB7 ${cityName2}`, chipLines: [[chip({ label: "prod", value: `+${p1}`, unit: "/h" }), chip({ label: "24h", value: p24 })]], notes: [template2.body] });
        } else {
          const value = storeCity?.[key2] ?? storeForeignCity?.[key2];
          html = tip({ title: `${template2.title ? replaceAll(template2.title, {}) : key2}${context === "cell" ? ` \xB7 ${cityName2}` : ""}`, tag: context === "cell" && value !== void 0 ? fmt(value) : "", notes: context === "cell" ? [] : [template2.body] });
        }
        tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "mine") {
        const cityId = $el.data("city-id") || $el.closest("tr").data("city-id");
        const info = tnt.tooltip.mineInfo(cityId, key2);
        if (!info) return;
        tnt.tooltip.bindToElement($el, info.html, true);
        return;
      }
      if (section === "building") {
        const cityId = $el.data("city-id") || $el.closest("tr").data("city-id");
        const def = TNT_BUILDING_DEFINITIONS.find((d) => d.key === key2) || { name: key2 };
        const maxedLvl = tnt.settings.getMaxedLvl(key2);
        const defaultMaxedLvl = def.maxedLvl || 0;
        let totalLevel = 0;
        Object.values(tnt.data.storage.city || {}).forEach((city2) => {
          if (!city2.buildings) return;
          if (key2 === "palaceOrColony") {
            const palace = city2.buildings.palace || [];
            const colony = city2.buildings.palaceColony || [];
            totalLevel += palace.reduce((sum2, b) => sum2 + (b.level || 0), 0);
            totalLevel += colony.reduce((sum2, b) => sum2 + (b.level || 0), 0);
          } else {
            const arr = city2.buildings[key2] || [];
            totalLevel += arr.reduce((sum2, b) => sum2 + (b.level || 0), 0);
          }
        });
        const allCities = tnt.get.player.list.cities() || {};
        const city = tnt.data.storage.city?.[cityId] || tnt.data.storage.foreign?.[cityId] || {};
        const cityName2 = cityLabel(city.name ? city : allCities?.[cityId] || city, city.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`);
        let levelSum = 0;
        let levelText = "", levelNote = "", status = null, cellBlocks = [], thBars = [], thTop = [], thFoot = "";
        if (context === "cell") {
          let levels = [];
          if (key2 === "palaceOrColony") {
            levels = (city.buildings?.palace || []).concat(city.buildings?.palaceColony || []);
          } else {
            levels = city.buildings?.[key2] || [];
          }
          levelSum = levels.reduce((sum2, b) => sum2 + (b.level || 0), 0);
          const costBlock = (b) => tnt.tooltip.nextCostFrame(cityId, b);
          const lvlOf = (b) => typeof b.level === "number" ? b.level : 0;
          const blocks = [];
          if (levels.length === 1) {
            levelText = ` \xB7 lvl ${lvlOf(levels[0])}`;
            blocks.push(costBlock(levels[0]));
          } else if (levels.length > 1) {
            levelText = ` \xD7${levels.length} \xB7 lvl ${levelSum}`;
            levelNote = `levels ${levels.map(lvlOf).join(" / ")}`;
            const groups = /* @__PURE__ */ new Map();
            levels.forEach((b) => {
              const n2 = lvlOf(b) + 1 + (b.underConstruction ? 1 : 0);
              if (!groups.has(n2)) groups.set(n2, []);
              groups.get(n2).push(b);
            });
            [...groups.entries()].sort((x, y) => x[0] - y[0]).forEach(([, list]) => blocks.push(list.map(costBlock).find(Boolean) || null));
          }
          cellBlocks = blocks.filter(Boolean);
          const upFrames = levels.filter((b) => b.underConstruction).map((b) => {
            var _a;
            const to = lvlOf(b) + 1, now = Date.now();
            const end = Number.isFinite(b.completedAt) && b.completedAt > 0 ? b.completedAt > 1e12 ? b.completedAt : b.completedAt * 1e3 : city.constructionEnd > 0 ? city.constructionEnd : 0;
            const sk = `${cityId}:${b.position}:${to}`, seen = (_a = tnt.data.storage).upgradeSeen || (_a.upgradeSeen = {});
            if (end && !seen[sk]) {
              seen[sk] = { first: now, end };
              for (const k of Object.keys(seen)) if (seen[k].end < now - 864e5) delete seen[k];
            }
            const first = city.constructionStart > 0 && city.constructionStart < end ? city.constructionStart : seen[sk]?.first || now, total = end > first ? end - first : 0, left = end > now ? (end - now) / 1e3 : 0;
            const label = `To level ${to}`;
            const body = end ? segBar({ segs: [{ n: Math.max(0, total - (end - now)) || 1e-3, color: "#b98a4e", title: "done" }, { n: Math.max(0, end - now), color: "rgba(0,0,0,0)", title: "left" }], label, right: left > 0 ? `${formatDuration(left)} left` : "done" }) + `<div style="font-size:10.5px;color:#6b5d3c;">ready ${new Date(end).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}</div>` : segBar({ segs: [{ n: 1, color: "#b98a4e", title: "under construction" }], label, right: "time unknown" });
            return { up: true, html: frame(levels.length > 1 ? `Upgrading #${b.position}` : "Upgrading", body) };
          });
          cellBlocks = [...upFrames, ...cellBlocks];
          const th = key2 === "townHall" ? city.townHall || (Number.isFinite(city.tavern?.growth) ? {} : null) : null;
          if (key2 === "townHall" && th || key2 === "palaceOrColony") {
            const tb = tnt.tooltip.townFrameBody(cityId);
            if (tb) thTop.push([frame("Town", tb)]);
          }
          const upgr = levels.find((b) => b.underConstruction);
          status = upgr ? null : levels.some((b) => b.upgradable) ? { text: "upgradable", kind: "good" } : null;
        }
        const replacements = {
          cityName: cityName2,
          buildingName: key2 === "palaceOrColony" ? "Palace / Governor's Residence" : def.name || key2,
          levelSum: String(levelSum),
          levelText,
          totalLevel: String(totalLevel),
          maxedLvl: String(maxedLvl),
          defaultMaxedLvl: String(defaultMaxedLvl)
        };
        const display2 = fillTemplate(template2, replacements);
        if (context === "cell") {
          const html = tip({
            title: `${replacements.buildingName}${levelText}`,
            tag: status ? status.text : "",
            tagKind: status ? status.kind : void 0,
            notes: [levelNote],
            // the specialty frame of the building (worship, facts, workshop, transports) goes LOWEST: the lower, the closer to the pointer and the more important
            topLines: [...cellBlocks.filter((bl) => bl.up).map((bl) => [bl.html]), ...(cellBlocks.length || key2 === "townHall" || key2 === "palaceOrColony") && tnt.tooltip.incomingHtml(cityId) ? [[tnt.tooltip.incomingHtml(cityId)]] : [], ...cellBlocks.filter((bl) => !bl.up).map((bl) => [bl.html]), ...thTop, ...["temple", "blackMarket", "branchOffice", "embassy"].includes(key2) ? [[tnt.tooltip.factsHtml(cityId, key2)]] : [], ...key2 === "shrineOfOlympus" ? [[tnt.tooltip.shrineHtml(cityId)]] : [], ...key2 === "workshop" ? [[tnt.tooltip.workshopHtml()]] : [], ...key2 === "tavern" ? [[tnt.tooltip.tavernHtml(cityId)]] : [], ...key2 === "museum" ? [[tnt.tooltip.museumHtml(cityId)]] : [], ...key2 === "warehouse" ? [[tnt.tooltip.warehouseHtml(cityId)]] : [], ...key2 === "academy" ? [[tnt.tooltip.academyHtml(cityId)]] : []],
            extraBars: thBars,
            footer: thFoot,
            minWidth: thTop.length || cellBlocks.length ? 300 : 230,
            chipLines: []
          });
          tnt.tooltip.bindToElement($el, html, true);
          return;
        }
        tnt.tooltip.bindToElement($el, tnt.tooltip.formatTemplateTooltip(display2));
        return;
      }
      const display = tnt.tooltip.formatTemplateTooltip(template2);
      tnt.tooltip.bindToElement($el, display);
    },
    // Attach tooltips to elements with class 'tnt_tooltip_target'
    attachTooltips() {
      if (!tnt.tooltip.init()) {
        tnt.core.debug.log("TNT: BubbleTips not available", 2);
        return;
      }
      if (BubbleTips.bubbleNode) {
        $(BubbleTips.bubbleNode).css("z-index", "100000001");
      }
      if (BubbleTips.infoNode) {
        $(BubbleTips.infoNode).css("z-index", "100000001");
      }
      const $containers = $(".tnt_tooltip_target");
      tnt.core.debug.log(`[TNT] Adding tooltips to ${$containers.length} elements`, 3);
      $containers.each(function() {
        const $container = $(this);
        const section = $container.data("tooltip-section") || ($container.data("resource") ? "resource" : $container.data("building-type") ? "building" : null);
        const context = $container.data("tooltip-context") || "header";
        const key2 = $container.data("resource") || $container.data("building-type") || $container.data("mine") || $container.data("cityinfo");
        if (!section || !key2) return;
        const isCell = section === "resource" || section === "mine" || section === "cityinfo";
        if (isCell) $container.find("img, b, span").css("pointer-events", "none");
        const $bindTargets = isCell ? $container : $container.add($container.find("a, img"));
        tnt.tooltip.bindTemplateTooltip($bindTargets, section, key2, context);
      });
    },
    // NOT USED: Create a simple tooltip on an element - Kept for now
    // Types: 10 = success (green), 11 = info (yellow), 12 = error (red), 13 = hover tooltip
    create(element, text2, type = 13) {
      if (!this.init()) {
        tnt.core.debug.warn("TNT: BubbleTips not available, cannot create tooltip", 3);
        return false;
      }
      try {
        BubbleTips.bindBubbleTip(6, type, text2, null, element, false);
        return true;
      } catch (e) {
        tnt.core.debug.error("TNT: Error creating tooltip: " + e.message, 1);
        return false;
      }
    }
  };

  // src/ikariam/static/research.js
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

  // src/shared/researchPlan.js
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

  // src/modules/tooltip/cellTips.js
  var RES_INDEX2 = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
  var RES_NAME2 = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal Glass", sulfur: "Sulfur" };
  var GREEN = "#7cc47c";
  var RED2 = "#ea6b62";
  var YELLOW = "#f2c744";
  var BLUE = "#8fb8e0";
  var PURPLE = "#b79ad6";
  var ORANGE = "#f0a35e";
  var GREY = "rgba(120,120,120,.35)";
  var bold = (t, col) => `<b style="color:${col || "#000"} !important;">${t}</b>`;
  var ic = (i) => tnt.dataCollector.getIcon(i);
  var wineOf = (city) => {
    try {
      const id = Object.keys(tnt.data.storage.city || {}).find((k) => tnt.data.storage.city[k] === city);
      return id ? cargoTotals(incomingTo(tnt.data.storage.movements, id, Date.now(), "wine")).wine || 0 : 0;
    } catch (e) {
      return 0;
    }
  };
  var wineRunwayBar = (w) => iconBar(ic(1), zoneBar({ pct: w.coverHours / 24 / 14 * 100, zones: [{ to: 100 / 14, color: "#ea6b62" }, { to: 50, color: "#f2a23c" }, { to: 100, color: "#7cc47c" }], label: `~${formatDuration(w.coverHours * 3600)}`, right: `use -${fmt(Math.round(w.use))} /h` }));
  var sciOf = (c) => {
    const v = c.townHall?.scientists;
    return Number.isFinite(v) && v !== null ? v : null;
  };
  var HELM_ICON = '<span style="display:inline-block;width:9px;height:17px;vertical-align:middle;margin-right:3px;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>';
  var optOn = (key2) => {
    try {
      return tnt.settings.get(key2, true) !== false;
    } catch (e) {
      return true;
    }
  };
  var mute = (t) => `<span style="font-size:10px;color:${TIP_COLORS.mute};">${t}</span>`;
  var ownCities2 = () => {
    const list = Object.entries(tnt.data.storage.city || {}).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id, c }));
    let order = [];
    try {
      order = (tnt.ikariam?.get?.city?.order?.() || []).map(String);
    } catch (e) {
    }
    const rank = (x) => {
      const i = order.indexOf(String(x.id));
      return i < 0 ? 9999 : i;
    };
    return list.map((x, n2) => ({ x, n: n2 })).sort((a, b) => rank(a.x) - rank(b.x) || a.n - b.n).map((o) => o.x);
  };
  var color = (i, n2) => `hsl(${Math.round(i * 360 / n2 + 200) % 360},55%,68%)`;
  var RES_LABEL = { wood: "wood", wine: "wine", marble: "marble", crystal: "crystal", sulfur: "sulphur" };
  var GOLD_ICON = icon("gold");
  var resIcon = (k) => k in RES_INDEX2 ? ic(RES_INDEX2[k]) : "";
  var costChips = (cost, prefix) => {
    const chips = Object.entries(cost || {}).filter(([, v]) => v > 0).map(([k, v]) => chip({ label: resIcon(k) || RES_LABEL[k] || k, value: fmt(v) }));
    return chips.length && prefix ? [mute(prefix), ...chips] : chips;
  };
  var upkeepFactor = (kind) => {
    const d = tnt.data.storage.upkeepDiscount;
    return d && Number.isFinite(d[kind]) ? 1 - d[kind] / 100 : null;
  };
  var upkeepAfter = (raw2, kind) => {
    const f = upkeepFactor(kind);
    return f === null ? raw2 : raw2 * f;
  };
  var upkeepUnit = (kind) => upkeepFactor(kind) === null ? "/h upkeep (before research)" : "/h upkeep";
  var SHIP_ICON = icon("ship", "transport load");
  var totalChips = (t, kind) => [chip({ label: "hit points", value: fmt(t.hp) }), chip({ label: "max damage", value: fmt(t.damage) }), chip({ label: GOLD_ICON, value: fmt(Math.round(upkeepAfter(t.upkeep, kind))), unit: upkeepUnit(kind) }), chip({ label: ic("citizens"), value: fmt(t.citizens), unit: "inhabitants" }), ...t.load ? [chip({ label: SHIP_ICON, value: fmt(t.load), unit: "load" })] : []];
  var workshopLine = (code) => {
    const w = tnt.data.storage.workshop;
    if (!w) return [];
    const out = [];
    if (code in (w.damage || {})) out.push(chip({ label: "workshop damage", value: `+${w.damage[code]}` }));
    if (code in (w.armor || {})) out.push(chip({ label: "workshop armour", value: `+${w.armor[code]}` }));
    return out;
  };
  var kindColor = (k) => k === "bad" ? TIP_COLORS.red : k === "good" ? TIP_COLORS.green : k === "est" ? TIP_COLORS.amber : void 0;
  function spriteIcon(u, h = 20) {
    if (!u?.sprite) return `<span style="display:inline-block;width:${h}px;"></span>`;
    const s = h / u.sprite.h, w = Math.round(u.sprite.w * s);
    return `<span title="${u.name}" style="display:inline-block;width:${w}px;height:${h}px;overflow:hidden;vertical-align:middle;margin-right:5px;"><span style="display:block;width:${u.sprite.w}px;height:${u.sprite.h}px;background:url(${u.sprite.url}) ${u.sprite.x}px ${u.sprite.y}px no-repeat;transform:scale(${s});transform-origin:0 0;"></span></span>`;
  }
  function transportIcon(freighter) {
    return `<span style="display:inline-block;width:28px;margin-right:5px;vertical-align:middle;text-align:center;">${icon(freighter ? "freighter" : "ship", freighter ? "freighter" : "merchant ship")}</span>`;
  }
  var ageSec = (city) => Number.isFinite(city?.lastUpdate) ? (Date.now() - city.lastUpdate) / 1e3 : void 0;
  function townIncome(cityId) {
    const isl = tnt.dataCollector.islandOfCity(cityId);
    const seen = ["wood", "tradegood"].map((k) => isl?.mines?.[k]?.towns?.[cityId]).filter((t) => t && Number.isFinite(t.income)).sort((a, b) => b.seenAt - a.seenAt)[0];
    return seen ? seen.income : null;
  }
  var incomeChip = (v) => v === null ? null : chip({ label: icon("gold", "town income") + " town", value: `${v >= 0 ? "+" : "-"}${fmt(Math.abs(Math.round(v)))}`, unit: "/h", kind: v >= 0 ? "good" : "bad" });
  function goldShareBar(cityId) {
    const ok = Number.isFinite;
    const net = tnt.dataCollector.cityNetGold(cityId);
    if (!ok(net) || net <= 0) return null;
    const nets = ownCities2().map(({ id }) => tnt.dataCollector.cityNetGold(id)).filter(ok);
    const all = nets.reduce((a, v) => a + v, 0);
    if (nets.length < 2 || all <= 0) return null;
    const sg = (v) => `${v < 0 ? "-" : "+"}${fmt(Math.abs(Math.round(v)))}`;
    return iconBar(icon("gold", "gold"), segBar({ segs: [{ n: net, color: "#f2c744", title: `this town ${sg(net)}` }, { n: Math.max(0, all - net), color: "rgba(0,0,0,0)" }], label: "Share of all towns", right: `${sg(net)} of ${sg(all)} (${Math.round(net / all * 100)}%)` }));
  }
  function mineWorkers(cityId) {
    const isl = tnt.dataCollector.islandOfCity(cityId);
    const one = (kind, level) => {
      const m = isl?.mines?.[kind];
      if (!m || m.level !== level) return null;
      const w = m.towns?.[cityId]?.workers;
      return Number.isFinite(w) ? { workers: Math.round(w), max: tnt.tooltip.mineMax(m) } : null;
    };
    return { isl, wood: one("wood", isl?.woodLevel), lux: one("tradegood", isl?.tradegoodLevel) };
  }
  function productionBlock(cityId, kind) {
    const rec = tnt.data.storage.training?.[cityId]?.[kind], now = Date.now();
    const batches = (rec?.batches || []).filter((b) => b.endAt > now).sort((a, b) => a.endAt - b.endAt);
    if (!batches.length) return null;
    const defs = kind === "fleet" ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
    const when2 = (t) => {
      const d = new Date(t), hm = d.toTimeString().slice(0, 5);
      return d.toDateString() === new Date(now).toDateString() ? hm : `${d.getDate()}.${d.getMonth() + 1}. ${hm}`;
    };
    const rows2 = batches.map((b, i) => {
      const units = Object.entries(b.units || {}).map(([code, n2]) => {
        const u = defs.find((x) => x.code === code);
        return `${u ? spriteIcon(u) : ""}${bold(fmt(n2))}`;
      }).join(" ");
      const p = b.startAt && b.endAt > b.startAt ? Math.max(0, Math.min(1, (now - b.startAt) / (b.endAt - b.startAt))) * 100 : null;
      const track2 = p === null ? "" : `<span title="${Math.round(p)}% done" style="position:relative;display:inline-block;width:70px;height:8px;vertical-align:middle;margin:0 6px;background:#e8e2cc;"><span style="position:absolute;left:0;width:${p}%;top:0;bottom:0;background:#7cc47c;"></span><span style="position:absolute;left:${p}%;top:-1px;bottom:-1px;width:2px;margin-left:${p >= 100 ? -2 : p <= 0 ? 0 : -1}px;background:#000;"></span></span>`;
      return { sw: null, cells: [`${i === 0 ? "now" : "queued"}`, units, `${track2}${bold("~" + formatDuration((b.endAt - now) / 1e3), TIP_COLORS.blue)}`, `<span style="color:${TIP_COLORS.mute};">${when2(b.endAt)}</span>`] };
    });
    const all = pendingUnits(batches, now), total = Object.values(all.units).reduce((a, n2) => a + n2, 0);
    const last = batches[batches.length - 1].endAt;
    const tbl = tnt.tooltip.legendTable(["", "Units", "Time left", "Done at"], rows2);
    return { html: frame(`${kind === "fleet" ? "Navy" : "Army"} production \xB7 ${fmt(total)} in ${batches.length} ${batches.length === 1 ? "batch" : "batches"}`, `${tbl}<div style="margin-top:2px;font-size:10px;color:${TIP_COLORS.mute};">all done in ~${formatDuration((last - now) / 1e3)} (${when2(last)})</div>`), total };
  }
  function incomingBlock(cityId, key2 = null, force = false, troopsOnly = false) {
    var _a;
    const mv = tnt.data.storage.movements, now = Date.now();
    const own = troopsOnly ? [] : incomingTo(mv, cityId, now, key2, tnt.data.storage.city?.[cityId]?.cityName || tnt.data.storage.city?.[cityId]?.name || null);
    const have = new Set(own.map((f) => f.eventId).filter(Boolean));
    const fleets = own.concat(key2 ? [] : troopsTo(tnt.data.storage.troopMoves, cityId, now).filter((f) => !have.has(f.eventId))).filter((f) => !troopsOnly || f.troops).sort((a, b) => a.arriveAt - b.arriveAt);
    if (!fleets.length) return null;
    const moveKind = (f) => f.troops && f.warShips > 0 && !(f.soldiers > 0) ? "fleet" : "army";
    const focusKind = troopsOnly === "fleet" ? "fleet" : "army";
    if (troopsOnly) fleets.sort((a, b) => (moveKind(a) === focusKind) - (moveKind(b) === focusKind) || a.arriveAt - b.arriveAt);
    const mixed = !!troopsOnly && new Set(fleets.map(moveKind)).size > 1;
    const firstFocus = mixed ? fleets.findIndex((f) => moveKind(f) === focusKind) : -1;
    const HELM = '<span style="display:inline-block;width:9px;height:17px;vertical-align:middle;margin-right:2px;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>';
    const unitPic = (u) => {
      const url = unitIconUrl(u.css);
      return url ? `<img src="${url}" alt="" title="${u.css}" style="height:18px;width:auto;vertical-align:middle;margin-right:1px;" onerror="this.remove()">` : "";
    };
    const focus = troopsOnly === "fleet" ? "fleet" : "army";
    const unitsHtml = (list) => list.map((u) => `${unitPic(u) || HELM}${bold(fmt(u.n))}`).join(" ");
    const cargoOf = (f) => {
      if (!f.troops) return goods(f.cargo);
      if (!f.unitList?.length) return `${HELM}${bold(fmt(f.units?.count || 0))}`;
      const ships = f.unitList.filter((u) => String(u.css).startsWith("ship_")), men = f.unitList.filter((u) => !String(u.css).startsWith("ship_"));
      if (!ships.length || !men.length) return unitsHtml(f.unitList);
      const [top, bottom] = focus === "fleet" ? [men, ships] : [ships, men];
      return `<div>${unitsHtml(top)}</div><div style="border-top:1px solid ${TIP_COLORS.line};margin-top:2px;padding-top:2px;">${unitsHtml(bottom)}</div>`;
    };
    const goods = (cargo) => (key2 ? [key2] : RESOURCE_KEYS).filter((k) => cargo[k] > 0).map((k) => `${resIcon(k)}${bold(fmt(cargo[k]))}`).join(" ");
    const routes = routesWithEstimates(tnt.data.storage.fleetRoutes?.routes, tnt.data.storage.movements?.fleets, tnt.data.storage.city).routes;
    const TRACK_W = 96, GRAD = "linear-gradient(90deg,#f2a23c,#7cc47c)";
    const loadSeen = (_a = tnt.data.storage).fleetLoad || (_a.fleetLoad = {});
    const eta = (f, t) => {
      if (f.troops) {
        const box3 = (inner, text4, title2) => `<span title="${title2}" style="position:relative;display:block;margin-left:14px;min-width:${TRACK_W}px;text-align:right;">${inner}<span style="position:relative;padding-right:3px;">${text4}</span></span>`;
        const seg2 = (c, l, w, extra = "") => w > 0 ? `<span style="position:absolute;left:${l}%;width:${w}%;top:1px;bottom:1px;background:${c};${extra}"></span>` : "";
        const mark = (p) => `<span style="position:absolute;left:${p}%;top:0;bottom:0;width:2px;margin-left:${p >= 100 ? -2 : p <= 0 ? 0 : -1}px;background:#000;"></span>`;
        const left = formatDuration(Math.max(0, f.arriveAt - t) / 1e3);
        if (f.loading) {
          const loadEnd = f.loadEndsAt || f.arriveAt, journey = Math.max(0, f.arriveAt - loadEnd), from = Math.min(f.firstSeen || t, t), total3 = Math.max(1, loadEnd - from + journey);
          const text4 = bold(journey > 0 ? `${f.journeyEst ? "\u2248" : "~"}${left}` : `after loading ~${formatDuration(Math.max(0, loadEnd - t) / 1e3)}`, TIP_COLORS.blue);
          const redW2 = (loadEnd - from) / total3 * 100, p = Math.max(0, Math.min(100, (t - from) / total3 * 100));
          return box3(seg2("#ea6b62", 0, redW2) + seg2("#7cc47c", redW2, 100 - redW2, journey > 0 ? "" : "opacity:.25;") + mark(p), text4, `loading until ${new Date(loadEnd).toTimeString().slice(0, 5)}${journey > 0 ? `, then ${f.journeyEst ? "about " : ""}${formatDuration(journey / 1e3)} at sea${f.journeyEst ? " (ESTIMATE from the distance and earlier trips, this route was never timed)" : ""}` : ", journey time of this route not learned yet"}`);
        }
        const text3 = bold(`~${left}`, TIP_COLORS.blue);
        if (f.startAt && f.arriveAt > f.startAt && f.startEst) {
          const p = Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))) * 100;
          return box3(seg2("repeating-linear-gradient(135deg,#9fd49f 0 4px,#c9e6c9 4px 8px)", 0, p) + seg2("#e8e2cc", p, 100 - p) + mark(p), bold(`\u2248${left}`, TIP_COLORS.blue), `ESTIMATE: journey about ${formatDuration((f.arriveAt - f.startAt) / 1e3)} from the distance and earlier trips (this route was never timed), ${Math.round(p)}% done`);
        }
        if (f.startAt && f.arriveAt > f.startAt) {
          const p = Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))) * 100;
          return box3(seg2("#7cc47c", 0, p) + seg2("#e8e2cc", p, 100 - p) + mark(p), text3, `journey ${formatDuration((f.arriveAt - f.startAt) / 1e3)}, ${Math.round(p)}% done`);
        }
        if (f.firstSeen && f.arriveAt > f.firstSeen) {
          const p = Math.max(0, Math.min(1, (t - f.firstSeen) / (f.arriveAt - f.firstSeen))) * 100;
          return box3(seg2("repeating-linear-gradient(135deg,#9fd49f 0 4px,#c9e6c9 4px 8px)", 0, p) + seg2("#e8e2cc", p, 100 - p) + mark(p), text3, `departure not seen: the bar counts from the first sight (${formatDuration((t - f.firstSeen) / 1e3)} ago), the real trip is longer`);
        }
        return text3;
      }
      const jr = routes && routes[routeKey(f)];
      const text2 = bold(f.loading ? jr ? `~${formatDuration((f.arriveAt - t) / 1e3 + jr)}` : `after loading ~${formatDuration((f.arriveAt - t) / 1e3)}` : `~${formatDuration((f.arriveAt - t) / 1e3)}`, TIP_COLORS.blue);
      const loadSec = f.loading ? Math.max(0, (f.arriveAt - t) / 1e3) : 0;
      if (f.eventId && f.loading) loadSeen[f.eventId] = Math.max(loadSeen[f.eventId] || 0, Math.round(loadSec));
      const lt = f.eventId && loadSeen[f.eventId] || 0;
      if (!f.loading && !jr) return text2;
      const box2 = (inner, title2) => `<span title="${title2}" style="position:relative;display:block;margin-left:14px;min-width:${TRACK_W}px;text-align:right;">${inner}<span style="position:relative;padding-right:3px;">${text2}</span></span>`;
      const seg = (c, l, w) => w > 0 ? `<span style="position:absolute;left:${l}%;width:${w}%;top:1px;bottom:1px;background:${c};"></span>` : "";
      const total2 = lt + (jr || 0);
      if (!(total2 > 0)) return text2;
      const here = f.loading ? lt - loadSec : lt + (journeyProgress(f, routes, t) ?? 0) * jr;
      const redW = lt / total2 * 100, pos = Math.max(0, Math.min(100, here / total2 * 100));
      const marker = `<span style="position:absolute;left:${pos}%;top:0;bottom:0;width:2px;margin-left:${pos >= 100 ? -2 : pos <= 0 ? 0 : -1}px;background:#000;"></span>`;
      const title = `${lt ? `loading ${formatDuration(lt)}` : "loading time not seen"}${jr ? `, then ${formatDuration(jr)} at sea` : ", journey time of this route not learned yet"}`;
      return box2(seg("#ea6b62", 0, redW) + seg("#7cc47c", redW, 100 - redW) + marker, title);
    };
    const rows2 = fleets.map((f, i) => ({ sw: null, total: i === firstFocus, cells: [cargoOf(f), mute(`${f.returning ? "\u2190 " : ""}${f.other?.name || "?"}`), eta(f, now)] }));
    const goodsFleets = fleets.filter((f) => !f.troops), troopFleets = fleets.filter((f) => f.troops);
    const total = cargoTotals(goodsFleets);
    const totalLine = fleets.length > 1 ? `<div style="display:flex;justify-content:space-between;gap:10px;border-top:1px solid ${TIP_COLORS.line};margin-top:2px;padding-top:1px;white-space:nowrap;"><span>${[goodsFleets.length ? goods(total) : "", troopFleets.length ? `${HELM}${bold(fmt(troopFleets.reduce((a, f) => a + (f.units?.count || 0), 0)))}` : ""].filter(Boolean).join(" ")}</span><span>${bold("Total")} ${mute(`${fleets.length} shipments`)}</span></div>` : "";
    const table = tnt.tooltip.legendTable(["", "From", "In"], rows2, ["left", "left", "right"], 2);
    return { html: force || optOn("tooltipShowTransports") ? frame(troopsOnly ? "Troop movements" : "Transport", table + totalLine) : "", total, fleets, seenAgo: Math.max(0, (now - (mv.seenAt || now)) / 1e3) };
  }
  Object.assign(tnt.tooltip, {
    // The Town frame, shared by the town name tooltip and the Town Hall cell tooltip: people and jobs, money, research, action points,
    // garrison, then the bars (building under way when asked for, housing, wine runway) and the mood / growth line. Returns the inner
    // html, or '' when nothing is known. Data: city record + Town Hall view data (city.townHall).
    townFrameBody(cityId, { buildBar = null } = {}) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city) return "";
      const th = city.townHall || {}, okN = (v) => Number.isFinite(v) && v !== null;
      const popN = Number(city.population), freeN = Number(city.citizens);
      const sg = (v) => `${v < 0 ? "-" : "+"}${fmt(Math.abs(Math.round(v)))}`;
      const col = (c, t) => `<span style="color:${c};">${t}</span>`;
      const mid = (m) => `<td style="padding:0 12px;text-align:right;color:#6b5d3c;white-space:nowrap;">${m || ""}</td>`;
      const val2 = (v) => `<td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td>`;
      const lab = (l, span = 1) => `<td${span > 1 ? ` rowspan="${span}"` : ""} style="padding:0 10px 0 0;color:#6b5d3c;white-space:nowrap;${span > 1 ? "vertical-align:middle;" : ""}">${l}</td>`;
      const row = (l, v, m) => `<tr>${lab(l)}${mid(m)}${val2(v)}</tr>`;
      const rows2 = [
        Number.isFinite(popN) && popN > 0 ? row(`${icon("population", "inhabitants")} Population`, okN(th.housing) && th.housing > 0 && popN >= th.housing - 0.5 ? col("#2a7a2a", fmt(Math.round(popN))) : fmt(Math.round(popN))) : "",
        Number.isFinite(freeN) ? row(`${icon("citizen", "free citizens")} Free citizens`, fmt(Math.floor(freeN)), popN ? `${Math.round(Math.floor(freeN) / popN * 100)}%` : "") : "",
        okN(th.netGold) ? row(`${icon("gold", "net gold")} Net gold`, col(th.netGold < 0 ? TIP_COLORS.red : "#2a7a2a", sg(th.netGold) + " /h")) : "",
        // Scientists: one line, the count on the right; the research points and what the scientists cost (coin) are the extra information in the middle
        okN(th.scientists) ? (() => {
          const lbl = `${icon("scientist", "scientists")} Scientists`;
          const rs = okN(th.research) ? `${icon("research", "research points per hour")} ${col("#2a7a2a", sg(th.research) + " /h")}` : "";
          const cs = okN(th.researchCost) ? `${icon("gold", "cost of the scientists")} ${col(TIP_COLORS.red, sg(th.researchCost) + " /h")}` : "";
          return row(lbl, fmt(th.scientists), [rs, cs].filter(Boolean).join(" &nbsp; "));
        })() : okN(th.researchCost) ? row("Cost of scientists", col(TIP_COLORS.red, sg(th.researchCost) + " /h")) : "",
        // Priests: the success figure is the conversion rate of the population (Temple view): it should be 100%, then it shows bold green
        okN(th.priests) && th.priests > 0 ? (() => {
          const cv = city.viewFacts?.temple?.conversion, full = okN(cv) && cv >= 100;
          const m = okN(cv) ? `<span title="Conversion rate of the population (Temple)" style="${full ? "font-weight:bold;" : ""}color:${full ? "#2a7a2a" : TIP_COLORS.red};">${cv.toFixed(2).replace(/\.00$/, "")}%</span>` : "";
          return row(`${icon("priest", "priests")} Priests`, fmt(th.priests), m);
        })() : "",
        okN(th.actionPoints) ? row(`${icon("actionPoints", "action points")} Action points`, okN(th.actionPointsMax) && th.actionPoints >= th.actionPointsMax ? col("#2a7a2a", `${th.actionPoints} / ${th.actionPointsMax}`) : `${th.actionPoints}${okN(th.actionPointsMax) ? " / " + th.actionPointsMax : ""}`) : "",
        okN(th.garrisonLand) ? row(`${HELM_ICON}Garrison limit`, okN(th.garrisonSea) ? `${icon("garrisonSea", "sea garrison limit")} ${fmt(th.garrisonSea)}` : "", `${icon("garrisonLand", "land garrison limit")} ${fmt(th.garrisonLand)}`) : ""
      ].filter(Boolean).join("");
      const bars = [];
      if (buildBar) bars.push(iconBar(buildBar.iconHtml || "", bar(buildBar)));
      if (okN(th.housing) && th.housing > 0) bars.push(housingBar(Number.isFinite(popN) && popN > 0 ? Math.floor(popN) : th.occupied, th.housing, icon("population", "inhabitants")));
      const w = wineOutlook(city, Date.now(), wineOf(city));
      if (w && w.coverHours !== null) bars.push(wineRunwayBar(w));
      const face = moodFace(th.mood), gv = Number.isFinite(city.tavern?.growth) ? city.tavern.growth : th.growth;
      const right = [okN(gv) ? col(gv < 0 ? TIP_COLORS.red : "#000", `growth ${gv > 0 ? "+" : ""}${gv} /h`) : "", okN(th.corruption) ? col(th.corruption > 0 ? TIP_COLORS.red : "#000", `corruption ${th.corruption}%`) : ""].filter(Boolean);
      const foot = face || okN(th.satisfaction) || right.length ? `<div style="overflow:hidden;color:#000;">${right.length ? `<div style="float:right;text-align:right;font-size:11px;line-height:1.35;">${right.join("<br>")}</div>` : ""}<div style="font-size:17px;font-weight:bold;line-height:26px;">${face ? faceImg(face).replace("<img ", '<img style="height:24px;vertical-align:middle;" ') + " " : ""}${okN(th.satisfaction) ? fmt(th.satisfaction) : ""}<span style="font-size:11px;font-weight:normal;"> ${th.mood || ""}</span></div></div>` : "";
      return (rows2 ? `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows2}</table>` : "") + bars.join("") + foot;
    },
    // City name cell: what is about to happen in this town, soonest first.
    cityTip(cityId) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city) return null;
      const now = Date.now();
      let buildBar = null;
      const types = Object.entries(city.buildings || {});
      const up = types.flatMap(([type, arr]) => (arr || []).filter((b) => b.underConstruction).map((b) => ({ type, b }))).find(Boolean);
      if (up && Number.isFinite(city.constructionEnd) && city.constructionEnd > now) {
        const bdef = TNT_BUILDING_DEFINITIONS.find((d) => d.key === up.type), name = bdef?.name || up.type;
        const total = Number.isFinite(city.constructionStart) ? city.constructionEnd - city.constructionStart : NaN;
        const pct3 = Number.isFinite(total) && total > 0 ? Math.max(0, Math.min(100, (now - city.constructionStart) / total * 100)) : 100;
        buildBar = {
          pct: pct3,
          kind: "info",
          label: `Building ${name} \u2192 ${(up.b.level || 0) + 1}`,
          right: formatDuration((city.constructionEnd - now) / 1e3),
          iconHtml: bdef?.icon ? `<img src="${bdef.icon}" alt="" title="${name}" style="max-width:24px;max-height:20px;width:auto;height:auto;" onerror="this.remove()">` : ""
        };
      }
      const events = [];
      RESOURCE_KEYS.forEach((key2) => {
        const f = resourceFacts(city, key2);
        if (f.secondsToFull !== null) {
          const kind = f.secondsToFull <= 0 || f.secondsToFull < 6 * 3600 ? "bad" : f.secondsToFull < 48 * 3600 ? "est" : null;
          events.push({ sec: f.secondsToFull, label: `${ic(RES_INDEX2[key2])} warehouse full`, kind });
        }
      });
      events.sort((a, b) => a.sec - b.sec);
      const shown = events.filter((e) => e.sec < 14 * 86400).slice(0, 5);
      const tbl = shown.length ? tnt.tooltip.legendTable(["Next", "In"], shown.map((e) => ({ sw: null, cells: [e.label, bold(e.sec <= 0 ? "now" : `~${formatDuration(e.sec)}`, kindColor(e.kind) || TIP_COLORS.mute)] }))) : "";
      const inc = incomingBlock(cityId);
      const isl = tnt.dataCollector.islandOfCity(cityId);
      const place = [isl?.name, city.cityIslandCoords ? city.cityIslandCoords.trim() : ""].filter(Boolean).join(" ");
      const townBody = tnt.tooltip.townFrameBody(cityId, { buildBar });
      const prods = ["army", "fleet"].map((k) => productionBlock(cityId, k)).filter(Boolean);
      const foot = townBody ? "" : !buildBar && !shown.length && !inc && !prods.length ? "nothing pending" : "";
      const topL = [];
      if (inc) topL.push([inc.html]);
      prods.forEach((pr) => topL.push([pr.html]));
      if (townBody) topL.push([frame("Town", townBody)]);
      return tip({
        minWidth: 300,
        title: cityLabel(city, `City ${cityId}`),
        titleSub: place,
        tag: Number.isFinite(city.cityLvl) ? `Town Hall ${city.cityLvl}` : "",
        topLines: topL,
        chipLines: [[tbl]],
        footer: foot,
        age: ageSec(city)
      });
    },
    // Facts read from the building's own view (city.viewFacts, see shared/buildingFacts.js): temple, Black Market, Trading Post, Embassy.
    factsHtml(cityId, key2) {
      const f = tnt.data.storage.city?.[cityId]?.viewFacts?.[key2];
      const none = frame("This town", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open this building in this town once</div>`);
      if (!f) return none;
      const row = (l, v) => `<tr><td style="padding:0 10px 0 0;color:#6b5d3c;white-space:nowrap;">${l}</td><td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td></tr>`;
      const tbl = (rows2) => `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows2}</table>`;
      const pctBar = (pct3, label, kind) => bar({ pct: Math.max(0, Math.min(100, pct3)), kind, label, right: `${pct3}%` });
      if (key2 === "temple") return frame("Faith", (Number.isFinite(f.islandFaith) ? pctBar(f.islandFaith, "Island faith", f.islandFaith >= 90 ? "ok" : f.islandFaith >= 50 ? "warn" : "bad") : "") + (Number.isFinite(f.conversion) ? pctBar(f.conversion, "Population converted", f.conversion >= 90 ? "ok" : f.conversion >= 50 ? "warn" : "bad") : "") + (Number.isFinite(f.barometer) ? tbl(row("Faith barometer", f.barometer)) : ""));
      if (key2 === "blackMarket") return frame("Black Market", (Number.isFinite(f.offerSlots) ? bar({ pct: f.offerSlots ? f.offers / f.offerSlots * 100 : 0, kind: "info", label: "Offers in use", right: `${f.offers} / ${f.offerSlots}` }) : "") + (Number.isFinite(f.tax) ? tbl(row("Tax on sales", `${f.tax}%`)) : ""));
      if (key2 === "branchOffice") {
        const own = Array.isArray(f.offers) && f.offers.length ? (() => {
          const GOODS4 = { wood: "wood", wine: "wine", marble: "marble", crystal: "crystal", glass: "crystal", sulphur: "sulfur", sulfur: "sulfur" };
          const th = (t, al) => `<td style="text-align:${al || "right"};padding-left:10px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">${t}</td>`;
          const rows2 = f.offers.map((o) => {
            const g = GOODS4[o.resource] || o.resource, buy = /buy/i.test(o.type || ""), total = (o.amount || 0) * (o.price || 0);
            const inRange = Number.isFinite(o.min) && Number.isFinite(o.max) ? `${o.min}-${o.max}` : "";
            return `<tr><td style="padding:0 6px 0 0;white-space:nowrap;"><img src="/cdn/all/both/resources/icon_${g}.png" alt="" style="height:16px;width:auto;vertical-align:middle;" onerror="this.remove()"></td><td style="white-space:nowrap;font-weight:bold;color:${buy ? "#2e7d32" : "#a33"};">${buy ? "Buy" : "Sell"}</td><td style="text-align:right;padding-left:10px;white-space:nowrap;">${fmt(o.amount || 0)}</td><td style="text-align:right;padding-left:10px;white-space:nowrap;"><b>${fmt(o.price || 0)}</b></td><td style="text-align:right;padding-left:10px;white-space:nowrap;color:#6b5d3c;">${inRange}</td><td style="text-align:right;padding-left:10px;white-space:nowrap;">${fmt(total)}</td></tr>`;
          }).join("");
          const head = `<tr><td></td>${th("Offer", "left")}${th("Amount")}${th("Price")}${th("Limits")}${th("Gold")}</tr>`;
          const sumBuy = f.offers.filter((o) => /buy/i.test(o.type || "")).reduce((a, o) => a + (o.amount || 0) * (o.price || 0), 0);
          const reserved = Number.isFinite(f.reservedGold) ? f.reservedGold : sumBuy;
          return frame("Own offers", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${head}${rows2}</table><div style="margin-top:4px;font-size:12px;display:flex;justify-content:space-between;"><span style="color:#6b5d3c;">Reserved gold for acquisitions</span><b>${fmt(reserved)}</b></div>`);
        })() : frame("Own offers", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Own Offers tab once</div>`);
        return frame("Trading Post", tbl(Number.isFinite(f.storage) ? row("Storage capacity", fmt(f.storage)) : "")) + own;
      }
      if (key2 === "embassy") return frame("Embassy", tbl(Number.isFinite(f.diplomacyPoints) ? row("Diplomacy points", fmt(f.diplomacyPoints)) : ""));
      return none;
    },
    // Warehouse: one bar per resource scaled to the capacity: blue = stock, orange = what the town makes in x hours (option), brown = on its way,
    // grey = unused. The safe amount is a black vertical line on the bar (above it is lootable). Text: stock / capacity.
    warehouseHtml(cityId) {
      const city = tnt.data.storage.city?.[cityId] || {};
      const safe = warehouseSafe(city);
      const hrs = tnt.settings.get("tooltipProduceHours", 24);
      const seg = (c, w, t) => w > 0 ? `<span title="${t}" style="display:block;height:100%;width:${w}%;background:${c};float:left;"></span>` : "";
      const rows2 = RESOURCE_KEYS.map((k) => {
        const cap = city.capacity?.[k];
        const f = resourceFacts(city, k);
        const st = f.estimate !== null ? f.estimate : f.stock;
        if (!Number.isFinite(cap) || !cap || !Number.isFinite(st)) return `<tr><td style="padding:1px 6px 1px 0;">${ic(RES_INDEX2[k])}</td><td style="font-size:11px;color:#6b5d3c;">?</td></tr>`;
        const ps = productionPerSecond(city, k) || 0;
        const coming = cargoTotals(incomingTo(tnt.data.storage.movements, cityId, Date.now(), k))[k] || 0;
        const pc2 = (v) => Math.max(0, v / cap * 100);
        const w1 = Math.min(100, pc2(st));
        const w2 = Math.min(100 - w1, pc2(ps * hrs * 3600));
        const w3 = Math.min(100 - w1 - w2, pc2(coming));
        const block = safe !== null ? `<span title="Safe from pillagers: ${fmt(safe)}" style="position:absolute;top:0;bottom:0;left:${Math.min(99, pc2(safe))}%;width:2px;margin-left:-1px;background:#000;"></span>` : "";
        const textLeft = safe !== null ? `calc(${Math.min(99, pc2(safe))}% + 5px)` : "4px";
        const bar3 = `<span style="position:relative;display:block;width:100%;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#c9c4b8;overflow:hidden;">${seg("#7cc47c", w1, `Stock ${fmt(Math.floor(st))}`)}${seg("#f0a030", w2, `Made in ${hrs}h: ${fmt(Math.round(ps * hrs * 3600))}`)}${seg("#b98a4e", w3, `On its way: ${fmt(coming)}`)}${block}<span style="position:absolute;left:${textLeft};top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${fmt(Math.floor(st))}</span><span style="position:absolute;right:4px;top:0;line-height:15px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${fmt(cap)}</span></span>`;
        return `<tr><td style="padding:1px 6px 1px 0;">${ic(RES_INDEX2[k])}</td><td style="width:100%;">${bar3}</td></tr>`;
      }).join("");
      return frame("Warehouse", `<table style="border-collapse:collapse;width:100%;">${rows2}</table><div style="font-size:11px;margin-top:2px;color:#6b5d3c;">Black line = safe limit, above it is lootable${safe !== null ? ` ${fmt(safe)}` : " (?)"} &middot; green stock, orange made in ${hrs}h, brown on its way</div>`);
    },
    // How many free citizens could take a job right now: open places of the wood and luxury mine plus free places of the Academy.
    // null when no job place is known at all (mine screens and Academy not seen yet).
    openJobs(cityId) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city) return null;
      const { wood, lux } = mineWorkers(cityId);
      let open = 0, known = false;
      [wood, lux].forEach((m) => {
        if (m && Number.isFinite(m.max)) {
          known = true;
          open += Math.max(0, m.max - m.workers);
        }
      });
      const sc = city.townHall?.scientists, mx = city.academy?.maxScientists;
      if (Number.isFinite(sc) && Number.isFinite(mx)) {
        known = true;
        open += Math.max(0, mx - sc);
      }
      return known ? open : null;
    },
    // Academy: scientists (bar against the Academy's capacity when that is known), research points per hour and gold cost of this town (Town Hall view),
    // and one bar per research area from the Research Advisor: points owned (estimated up to now) against the cost of the next research, with the time
    // until it can be researched (the game's own progress end date when it is in the future, else computed from points per hour).
    academyHtml(cityId) {
      const city = tnt.data.storage.city?.[cityId] || {};
      const th = city.townHall || {};
      const mute2 = "#6b5d3c";
      const item = (ico, title, v) => `<span title="${title}" style="white-space:nowrap;margin-right:12px;">${ico} <b style="vertical-align:middle;">${v}</b></span>`;
      const num12 = (v, f = (x) => fmt(x)) => Number.isFinite(v) ? f(v) : "?";
      const max = city.academy?.maxScientists;
      const sciBar = Number.isFinite(th.scientists) && Number.isFinite(max) && max > 0 ? iconBar(icon("scientist", "Scientists"), bar({ pct: Math.min(100, th.scientists / max * 100), kind: th.scientists >= max ? "ok" : "warn", label: th.scientists >= max ? "Academy full" : `${fmt(max - th.scientists)} places free`, right: `${fmt(th.scientists)} / ${fmt(max)}` })) : "";
      const own = Object.values(tnt.data.storage.city || {}).filter((c) => c?.isOwn !== false && Number.isFinite(c?.townHall?.research));
      const totalRes = own.reduce((a, c) => a + c.townHall.research, 0);
      const resBar = Number.isFinite(th.research) && totalRes > 0 ? iconBar(icon("research", "Research points per hour"), bar({ pct: Math.min(100, th.research / totalRes * 100), kind: "ok", label: `+${fmt(th.research)}/h`, right: `${Math.round(th.research / totalRes * 100)}% of ${fmt(totalRes)}/h (${own.length} towns)` })) : "";
      const income = Number.isFinite(th.citizensGold) ? th.citizensGold + (Number.isFinite(th.priestsGold) ? th.priestsGold : 0) : null;
      const cost = Number.isFinite(th.researchCost) ? Math.abs(th.researchCost) : null;
      const costBar = cost !== null && income !== null && income > 0 ? (() => {
        const scale = Math.max(cost, income), blue = Math.min(cost, income) / scale * 100, red = cost > income ? (cost - income) / scale * 100 : 0;
        const txt3 = "position:absolute;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;";
        const html = `<span title="Scientists cost ${fmt(cost)}/h of ${fmt(income)}/h income" style="position:relative;display:block;width:100%;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#c9c4b8;overflow:hidden;font-size:10.5px;"><span style="display:block;float:left;height:100%;width:${blue}%;background:#8fb8e0;"></span><span style="display:block;float:left;height:100%;width:${red}%;background:#ea6b62;"></span>${red ? `<span style="position:absolute;top:0;bottom:0;left:${income / scale * 100}%;width:2px;margin-left:-1px;background:#000;"></span>` : ""}<span style="${txt3}left:5px;">-${fmt(cost)}/h scientists</span><span style="${txt3}right:5px;">${Math.round(cost / income * 100)}% of ${fmt(income)}/h income</span></span>`;
        return iconBar(icon("gold", "Gold"), html);
      })() : "";
      const line = [
        sciBar ? "" : item(icon("scientist", "Scientists"), "Scientists working in this town (the Academy capacity has not been read yet)", num12(th.scientists)),
        resBar ? "" : item(icon("research", "Research"), "Research points per hour made by this town", num12(th.research, (x) => `+${fmt(x)}/h`)),
        costBar ? "" : item(icon("gold", "Gold"), "Gold per hour the scientists cost", num12(th.researchCost, (x) => `-${fmt(Math.abs(x))}/h`))
      ].join("");
      const ri = tnt.data.storage.researchInfo || {};
      const now = Date.now();
      const areas = Object.entries(ri.areas || {});
      let areaBars = "";
      if (areas.length) {
        const pts = Number.isFinite(ri.points) ? ri.points + (Number.isFinite(ri.perHour) && ri.seenAt ? ri.perHour * (now - ri.seenAt) / 36e5 : 0) : null;
        const AREA_ICON = { seafaring: icon("ship", "Seafaring"), economy: icon("gold", "Economy"), science: icon("research", "Science"), military: icon("garrisonLand", "Military"), mythology: icon("priest", "Mythology") };
        const withIcon = (type, html) => iconBar(AREA_ICON[String(type).toLowerCase()] || "", html);
        areaBars = areas.map(([type, a]) => {
          if (!a.next || !Number.isFinite(a.cost)) return withIcon(type, bar({ pct: 0, kind: "info", label: `${type}: nothing to research`, right: "" }));
          const pct3 = pts === null ? 0 : Math.min(100, pts / a.cost * 100);
          let secs = null;
          if (a.endsAt && a.endsAt > now) secs = (a.endsAt - now) / 1e3;
          else if (pts !== null && pts >= a.cost) secs = 0;
          else if (pts !== null && ri.perHour > 0) secs = (a.cost - pts) / ri.perHour * 3600;
          return withIcon(type, bar({ pct: pct3, kind: "ok", label: `${type}: ${a.next}`, right: secs === null ? "?" : secs === 0 ? "ready" : `~${formatDuration(secs)}` }));
        }).join("");
      }
      const none = areas.length ? "" : `<div style="font-size:11px;color:${mute2};">research areas not seen yet: open the Research Advisor once</div>`;
      const age = ri.seenAt ? `<div style="font-size:10px;color:${mute2};margin-top:2px;">research read ${formatDuration((now - ri.seenAt) / 1e3)} ago</div>` : "";
      return frame("Academy", sciBar + resBar + costBar + (line ? `<div style="font-size:12px;margin:2px 0;">${line}</div>` : "") + (areaBars ? `<div style="border-top:1px solid ${TIP_COLORS.line};margin:4px 0 3px;"></div>` + areaBars : "") + none + age);
    },
    // Tavern: wine use, how long the stock lasts, growth and the satisfaction parts the Town Hall gives (all read earlier; "?" = not seen yet).
    tavernHtml(cityId) {
      const city = tnt.data.storage.city?.[cityId] || {};
      const th = city.townHall || {}, tv = city.tavern || {};
      const mute2 = "#6b5d3c";
      const item = (ico, title, v) => `<span title="${title}" style="white-space:nowrap;margin-right:12px;">${ico} <b style="vertical-align:middle;">${v}</b></span>`;
      const num12 = (v, f = (x) => fmt(x)) => Number.isFinite(v) ? f(v) : "?";
      const w = wineOutlook(city, Date.now(), wineOf(city));
      const gr = Number.isFinite(tv.growth) ? tv.growth : th.growth;
      const line = [
        item(ic(1), "Wine used per hour", num12(city.wineSpending, (x) => `-${fmt(x)}/h`)),
        item(icon("time", "Wine lasts"), "The wine stock lasts (use alone, production ignored)", w && w.coverHours !== null ? formatDuration(w.coverHours * 3600) : "?"),
        item(icon("population", "Population growth"), "Population growth per hour", num12(gr, (x) => `${x > 0 ? "+" : ""}${Math.round(x * 100) / 100}/h`)),
        item(icon("happy", "Satisfaction"), `Satisfaction of the town (Tavern +${fmt(th.bonus?.tavern ?? 0)}, wine +${fmt(th.bonus?.wine ?? 0)})`, num12(th.satisfaction))
      ].join("");
      const rows2 = `<tr><td style="font-size:12px;">${line}</td></tr>`;
      return frame("Tavern", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows2}</table>`);
    },
    // Museum: cultural goods treaties given to this town (city.culturalTreaties, read from Museum > Distribute cultural goods), the empire total, mood and what the Town Hall credits.
    museumHtml(cityId) {
      const city = tnt.data.storage.city?.[cityId] || {}, ct = city.culturalTreaties, th = city.townHall || {}, total = tnt.data.storage.museum?.totalTreaties;
      const mute2 = "#6b5d3c", ok = Number.isFinite;
      if (!ct && !ok(total)) return frame("Museum", `<div style="font-size:11px;color:${mute2};">not seen yet: open Museum > Distribute cultural goods once</div>`);
      const row = (l, v) => `<tr><td style="padding:0 10px 0 0;color:${mute2};white-space:nowrap;">${l}</td><td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td></tr>`;
      const mood = city.moodSeen?.mood || th.mood;
      const rows2 = [
        ct ? row("Treaties in this town", ok(ct.max) ? `${ct.given} / ${ct.max}` : ct.given) : "",
        ok(total) ? row("Treaties owned (empire)", fmt(total)) : "",
        ok(th.bonus?.museum) ? row("Satisfaction from Museum", `+${fmt(th.bonus.museum)}`) : "",
        ok(th.bonus?.treaties) ? row("Satisfaction from treaties", `+${fmt(th.bonus.treaties)}`) : "",
        mood ? row("Mood", String(mood).replace(/</g, "&lt;")) : ""
      ].join("");
      const b = ct && ok(ct.max) && ct.max ? bar({ pct: ct.given / ct.max * 100, kind: ct.given >= ct.max ? "ok" : "info", label: "Treaties given", right: `${ct.given} / ${ct.max}` }) : "";
      return frame("Museum", b + `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows2}</table>`);
    },
    // Gods' Shrine: who worships which deity (storage.shrine, read when the Worship tab was shown). This town's row is bold; the deities in use are counted.
    shrineHtml(cityId) {
      const sh = tnt.data.storage.shrine, name = tnt.data.storage.city?.[cityId]?.name;
      if (!sh || !sh.rows?.length) return frame("Worship", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Gods' Shrine once</div>`);
      const GOOD = { Pan: "wood", Dionysus: "wine", Tyche: "marble", Plutus: "gold", Theia: "crystal", Hephaestus: "sulfur" };
      const img = (g) => GOOD[g] ? `<img src="/cdn/all/both/resources/icon_${GOOD[g]}.png" alt="" style="height:14px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">` : "";
      const esc7 = (t) => String(t).replace(/</g, "&lt;");
      const sinceShort = (t) => {
        const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || "");
        if (!m) return String(t || "").split(" ")[0];
        const d = Math.floor((Date.now() - new Date(+m[3], +m[2] - 1, +m[1]).getTime()) / 864e5);
        return d >= 0 ? `${d}d` : "";
      };
      const rows2 = sh.rows.map((r) => {
        const me = r.city === name;
        return `<tr style="${me ? "font-weight:bold;" : ""}"><td style="padding:0 10px 0 0;white-space:nowrap;">${esc7(r.city)}</td><td style="white-space:nowrap;">${img(r.god)}${esc7(r.god || "?")}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;color:#6b5d3c;">${esc7(sinceShort(r.since))}</td></tr>`;
      }).join("");
      const counts = {};
      sh.rows.forEach((r) => {
        if (r.god) counts[r.god] = (counts[r.god] || 0) + 1;
      });
      const sum2 = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([g, n2]) => `<span style="white-space:nowrap;">${img(g)}${esc7(g)} \xD7${n2}</span>`).join(" \xB7 ");
      const mine = sh.rows.find((r) => r.city === name);
      return frame("Worship", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows2}</table><div style="font-size:11px;margin-top:3px;">${sum2}</div>`);
    },
    // Workshop upgrades of the player (storage.workshop, read when the Workshop view was shown): one row per unit with damage and armour level.
    workshopHtml() {
      const w = tnt.data.storage.workshop;
      const codes = [.../* @__PURE__ */ new Set([...Object.keys(w?.damage || {}), ...Object.keys(w?.armor || {})])];
      const cargo = Object.entries(w?.cargo || {}).sort((x, y) => x[1] - y[1]);
      if (!codes.length && !cargo.length) return frame("Upgrades", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Workshop once</div>`);
      const all = [...TNT_ARMY_UNITS, ...TNT_FLEET_UNITS];
      const lv = (v) => v === void 0 ? "" : `<b>+${v}</b>`;
      const group = (label, kind) => {
        const list = codes.map((c) => ({ c, u: all.find((x) => x.code === c) || { name: c, kind: c.startsWith("s2") ? "fleet" : "army" } })).filter((x) => x.u.kind === kind).sort((x, y) => (w.damage?.[y.c] || 0) + (w.armor?.[y.c] || 0) - ((w.damage?.[x.c] || 0) + (w.armor?.[x.c] || 0)));
        if (!list.length) return "";
        return `<tr><td colspan="3" style="padding:3px 0 1px;font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:#6b5d3c;border-top:1px solid rgba(120,90,30,.5);">${label}</td></tr>` + list.map(({ c, u }) => `<tr><td style="padding:0 10px 0 0;white-space:nowrap;">${u.sprite ? spriteIcon(u, 18) : ""}${u.name}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;">${lv(w.damage?.[c])}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;">${lv(w.armor?.[c])}</td></tr>`).join("");
      };
      const th = (t) => `<td style="text-align:right;padding-left:12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">${t}</td>`;
      const rows2 = `<tr><td></td>${th("Damage")}${th("Armour")}</tr>` + group("Units", "army") + group("Ships", "fleet") + (cargo.length ? `<tr><td style="padding:3px 0 1px;font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:#6b5d3c;">Transport ships</td><td colspan="2" style="text-align:right;padding-left:12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">Cargo space</td></tr>` + cargo.map(([c, v]) => {
        const big = v >= 1e3, base = big ? 5e4 : 500, one = base + v, ships = (tnt.ikariam?.get?.military?.transporters?.() || {})[big ? "maxFreighters" : "max"];
        const bar3 = segBar({
          segs: [{ n: base, color: "rgba(120,120,120,.45)", title: `base ${fmt(base)}` }, { n: v, color: "#7cc47c", title: `Workshop +${fmt(v)}` }],
          label: `${fmt(one)} per ship`,
          right: Number.isFinite(ships) && ships > 0 ? `${fmt(ships)} ships \xB7 ${fmt(ships * one)}` : ""
        });
        return `<tr><td style="padding:2px 10px 0 0;white-space:nowrap;">${transportIcon(big)}${big ? "Freighter" : "Merchant ship"}</td><td colspan="2" style="text-align:right;white-space:nowrap;padding-left:12px;"><b>+${fmt(v)}</b></td></tr><tr><td colspan="3" style="padding:0 0 2px;">${bar3}</td></tr>`;
      }).join("") : "");
      return frame("Upgrades (account-wide)", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows2}</table>`);
    },
    // Transport frame alone (goods on their way to the town), used by the Town Hall and Palace building tooltips; '' when nothing is coming.
    incomingHtml(cityId) {
      const inc = cityId ? incomingBlock(cityId) : null;
      return inc ? inc.html : "";
    },
    // Transport column of the Resources table: the Transport frame of that town (always, whatever the tooltip option says).
    transportTip(cityId, troopsOnly = false) {
      const city = tnt.data.storage.city?.[cityId];
      const inc = cityId ? incomingBlock(cityId, null, true, troopsOnly) : null;
      if (!inc) return null;
      if (troopsOnly) tnt.tooltip.lastTroopTip = { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), town: cityId, kind: troopsOnly, rows: (inc.fleets || []).map((f) => `${f.other?.name}:${f.soldiers}/${f.warShips}`), lines: (inc.html.match(/<tr style="border-top/g) || []).length };
      return tip({ minWidth: 300, title: cityLabel(city, `City ${cityId}`), topLines: [[inc.html]], age: inc.seenAgo });
    },
    // Population cell: where the inhabitants are (mine workers, free citizens, the rest) and the town income.
    populationTip(cityId) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city || !Number.isFinite(Number(city.population))) return null;
      const pop = Math.round(Number(city.population));
      const free = Number.isFinite(Number(city.citizens)) ? Math.floor(Number(city.citizens)) : 0;
      const { isl, wood, lux } = mineWorkers(cityId);
      const th = city.townHall, num12 = (v) => Number.isFinite(v) && v !== null ? v : null;
      const job = {
        wood: num12(th?.woodWorkers) ?? (wood ? wood.workers : null),
        lux: num12(th?.specialWorkers) ?? (lux ? lux.workers : null),
        sci: num12(th?.scientists),
        pri: num12(th?.priests),
        free
      };
      const unknown = Object.keys(job).filter((k) => job[k] === null);
      const known = Object.values(job).reduce((a, v) => a + (v || 0), 0);
      const rest = Math.max(0, pop - known);
      if (unknown.length === 1) job[unknown[0]] = rest;
      const share = (n3) => `${pop ? Math.round(n3 / pop * 100) : 0}%`;
      const luxIdx = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? isl.tradegoodType : null;
      const defs = [
        { k: "wood", name: "Wood workers", ico: ic(0), color: GREEN },
        { k: "lux", name: "Luxury workers", ico: luxIdx ? ic(luxIdx) : "", color: BLUE },
        { k: "sci", name: "Scientists", ico: icon("scientist", "scientists"), color: PURPLE },
        { k: "pri", name: "Priests", ico: icon("priest", "priests"), color: ORANGE },
        { k: "free", name: "Free citizens", ico: icon("population", "free citizens"), color: YELLOW }
      ];
      const have = defs.filter((d) => job[d.k] !== null);
      const unsplit = unknown.length > 1 ? rest : 0;
      const big = Math.max(1, unsplit, ...have.map((d) => job[d.k]));
      const nbar = (n3, color2) => `<span style="position:relative;display:block;margin-left:14px;min-width:100px;text-align:right;"><span style="position:absolute;left:0;top:1px;bottom:1px;width:${n3 > 0 ? Math.max(3, Math.round(n3 / big * 100)) : 0}%;background:${color2};border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold(fmt(n3))}</span></span>`;
      const noTemple = !!city.buildings && !(city.buildings.temple || []).length;
      const rows2 = have.map((d) => ({ sw: null, cells: [`<span style="display:inline-block;width:20px;text-align:center;vertical-align:middle;">${d.ico}</span> ${d.name}`, d.k === "pri" && noTemple && !job.pri ? mute("No temple") : nbar(job[d.k], d.color), d.k === "pri" && noTemple && !job.pri ? "" : share(job[d.k])] }));
      if (unknown.length > 1) rows2.push({ sw: null, cells: [`<span style="display:inline-block;width:20px;"></span> Not split yet (${unknown.map((k) => defs.find((d) => d.k === k).name.toLowerCase()).join(", ")})`, nbar(unsplit, GREY), share(unsplit)] });
      const segs = [...defs.map((d) => ({ n: job[d.k] || 0, color: d.color, title: `${d.name} ${fmt(job[d.k] || 0)}` })), { n: unsplit, color: GREY, title: `not split yet ${fmt(unsplit)}` }];
      const workers = (job.wood || 0) + (job.lux || 0);
      const housing = num12(th?.housing);
      const bars = [];
      let housingBar2 = "";
      if (housing) {
        const hp = Math.min(100, Math.round(pop / housing * 100)), hue = Math.max(0, Math.min(120, Math.round((hp - 80) / 20 * 120)));
        housingBar2 = `<div title="Unused housing space means lost growth and gold"><div style="position:relative;height:17px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;"><span style="position:absolute;left:0;top:0;bottom:0;width:${hp}%;background:hsl(${hue},62%,58%);"></span><span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 6px;font-size:12px;font-weight:bold;line-height:16px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">Housing ${housingPct(pop, housing)}% full</span><span style="float:right;">${fmt(pop)} / ${fmt(housing)}</span></span></div></div>`;
      }
      bars.push(iconBar(housingBar2 ? icon("population", "inhabitants") : "", housingBar2 + segBar({ segs, label: `${fmt(workers)} workers \xB7 ${fmt((job.sci || 0) + (job.pri || 0))} sci/priests \xB7 ${fmt(free)} free${unsplit ? ` \xB7 ${fmt(unsplit)} ?` : ""}` })));
      const list = ownCities2().map(({ id, c }) => ({ id: String(id), v: Math.round(Number(c.population)) })).filter((x) => Number.isFinite(x.v)).sort((a, b) => b.v - a.v);
      const n2 = list.length, avg = n2 ? list.reduce((a, x) => a + x.v, 0) / n2 : 0, me = list.findIndex((x) => x.id === String(cityId));
      const diff = avg ? Math.round((pop / avg - 1) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n2 > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n2}</div>` : "";
      const figures = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${fmt(pop)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> inhabitants</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      const goldBar = goldShareBar(cityId);
      if (goldBar) bars.push(goldBar);
      return tip({
        minWidth: 310,
        title: `Population \xB7 ${cityLabel(city, cityId)}`,
        topLines: [[frame("Jobs", tnt.tooltip.legendTable(["", "Citizens", "Share"], rows2, [], 1))]],
        extraBars: bars,
        chipLines: goldBar ? [] : [[incomeChip(townIncome(cityId))]],
        notes: [unknown.length > 1 ? "Open this town's Town Hall (and its mine screens) once to split the grey part." : ""].filter(Boolean),
        footer: figures,
        age: ageSec(city)
      });
    },
    // Citizens cell. From the top: header, Mines frame (workers against places, bars), the bar free citizens against the inhabitants (population
    // icon in front), the chips, and at the bottom the big figure with how this town compares with the others.
    citizensTip(cityId) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city || !Number.isFinite(Number(city.citizens))) return null;
      const pop = Math.round(Number(city.population)) || 0, free = Math.floor(Number(city.citizens));
      const { isl, wood, lux } = mineWorkers(cityId);
      const luxIdx = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? isl.tradegoodType : null;
      const rows2 = [];
      let open = 0;
      [[wood, 0, "Wood"], [lux, luxIdx, "Luxury"]].forEach(([m, idx, name]) => {
        if (!m || idx === null) return;
        const o = Math.max(0, m.max - m.workers), fill = m.max ? Math.min(100, Math.round(m.workers / m.max * 100)) : 0;
        open += o;
        const bar3 = `<span title="${fill}% of the places are worked" style="position:relative;display:block;margin-left:14px;min-width:110px;text-align:right;"><span style="position:absolute;left:0;right:0;top:1px;bottom:1px;background:rgba(0,0,0,.12);border-radius:2px;"></span><span style="position:absolute;left:0;width:${fill}%;top:1px;bottom:1px;background:${o > 0 ? "#f2a23c" : "#7cc47c"};border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold(fmt(m.workers))} / ${fmt(m.max)}</span></span>`;
        rows2.push({ sw: null, cells: [`${ic(idx)} ${name} mine`, bar3, bold(fmt(o), o > 0 ? TIP_COLORS.green : void 0)] });
      });
      const tops = rows2.length ? [[frame("Mines", tnt.tooltip.legendTable(["", "Workers", "Open"], rows2, [], 1))]] : [];
      const bars = [];
      if (pop) bars.push(iconBar(icon("population", "inhabitants"), segBar({ segs: [{ n: free, color: BLUE, title: `free ${fmt(free)}` }, { n: Math.max(0, pop - free), color: "rgba(0,0,0,0)" }], label: `Free ${Math.round(free / pop * 100)}%`, right: `${fmt(free)} of ${fmt(pop)}` })));
      const list = ownCities2().map(({ id, c }) => ({ id: String(id), v: Math.floor(Number(c.citizens)) })).filter((x) => Number.isFinite(x.v)).sort((a, b) => b.v - a.v);
      const n2 = list.length, avg = n2 ? list.reduce((a, x) => a + x.v, 0) / n2 : 0, me = list.findIndex((x) => x.id === String(cityId));
      const diff = avg ? Math.round((free / avg - 1) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n2 > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n2}</div>` : "";
      const figures = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${fmt(free)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> free citizens</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      const goldBar = goldShareBar(cityId);
      if (goldBar) bars.push(goldBar);
      return tip({
        minWidth: 300,
        title: `Free citizens \xB7 ${cityLabel(city, cityId)}`,
        topLines: tops,
        extraBars: bars,
        chipLines: goldBar ? [] : [[incomeChip(townIncome(cityId))]],
        notes: [rows2.length ? "" : "Mine places show after the mine screen was seen once."],
        footer: figures,
        age: ageSec(city)
      });
    },
    // Army / navy cell: the units of this town, the game's own tile in front of each.
    militaryTip(cityId, kind) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city) return null;
      const navy = kind === "navy";
      const defs = navy ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
      const counts = (navy ? city.fleet : city.army) || {};
      const rows2 = defs.map((u) => ({ u, n: parseInt(counts[u.code]) || 0 })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n);
      const total = rows2.reduce((a, r) => a + r.n, 0) || (navy ? city.navy : city.militaryUnits);
      const name = navy ? "Navy" : "Army";
      if (!rows2.length) return tip({ title: `${name} \xB7 ${cityLabel(city, cityId)}`, tag: Number.isFinite(total) ? fmt(total) : "", notes: [Number.isFinite(total) ? "Units by type show after the troops view was seen." : "Troops not seen in this town yet."] });
      const segs = rows2.map((r, i) => ({ n: r.n, color: color(i, rows2.length), title: `${r.u.name} ${fmt(r.n)}` }));
      const tbl = tnt.tooltip.legendTable(["", "Count", "Share"], rows2.map((r) => ({ sw: null, cells: [`${spriteIcon(r.u)}${r.u.name}`, bold(fmt(r.n)), `${Math.round(r.n / total * 100)}%`] })));
      const prod = productionBlock(cityId, navy ? "fleet" : "army");
      return tip({ minWidth: 240, title: `${name} \xB7 ${cityLabel(city, cityId)}`, tag: fmt(total), topLines: prod ? [[prod.html]] : void 0, extraBars: [segBar({ segs, label: `${rows2.length} types`, right: fmt(total) })], chipLines: [totalChips(groupTotals(counts), navy ? "fleet" : "army"), [tbl]] });
    },
    // Header icon of a unit / ship column: the help page's stats (base values) and weapons.
    unitTip(code) {
      const u = [...TNT_ARMY_UNITS, ...TNT_FLEET_UNITS].find((x) => x.code === code), st = TNT_UNIT_STATS[code];
      if (!u || !st) return null;
      const peers = Object.entries(TNT_UNIT_STATS).filter(([c]) => c < "s300" === code < "s300").map(([, v]) => v);
      const top = (f) => Math.max(1, ...peers.map(f));
      const dmgOf = (v) => Math.max(...v.weapons.map((w) => w[1]));
      const statBar = (label, val2, f, kind) => bar({ pct: val2 / top(f) * 100, label, right: fmt(val2), kind });
      const rflags = tnt.data.storage.research || {};
      const hasRes = (c, v) => !v.req || !v.req.research || rflags[v.req.research.id] === true || Object.values(tnt.data.storage.city || {}).some((ct) => (parseInt((v.req.building === 5 ? ct.fleet : ct.army)?.[c]) || 0) > 0);
      const speedBar = (me, myCode) => {
        const mine = Object.entries(TNT_UNIT_STATS).filter(([c, v]) => c < "s300" === myCode < "s300" && hasRes(c, v)).map(([, v]) => v.speed);
        const fastest = Math.max(1, ...mine, ...hasRes(myCode, me) ? [me.speed] : []);
        return bar({ pct: Math.min(100, me.speed / fastest * 100), label: "Speed vs fastest researched", right: `${fmt(me.speed)} / ${fmt(fastest)}`, kind: "warn" });
      };
      const bars = [statBar("Hit points", st.hp, (v) => v.hp, "ok"), statBar("Max damage", dmgOf(st), dmgOf, "bad"), ...st.armor > 0 ? [statBar("Armour", st.armor, (v) => v.armor, "info")] : [], speedBar(st, code)];
      const chips = [chip({ label: "size", value: fmt(st.size) }), ...st.armor > 0 ? [] : [chip({ label: "armour", value: "none" })]];
      const up = workshopLine(code);
      const perHead = [
        chip({ label: ic("citizens"), value: fmt(st.citizens || 0), unit: "inhabitants" }),
        chip({ label: GOLD_ICON, value: fmt(Math.round(upkeepAfter(st.upkeep || 0, code < "s300" ? "fleet" : "army") * 100) / 100), unit: upkeepUnit(code < "s300" ? "fleet" : "army") }),
        ...st.load ? [chip({ label: SHIP_ICON, value: fmt(st.load), unit: "load" })] : [],
        ...st.upkeep ? [chip({ label: "damage per upkeep", value: (Math.max(...st.weapons.map((w) => w[1])) / upkeepAfter(st.upkeep, code < "s300" ? "fleet" : "army")).toFixed(1) })] : []
      ];
      const cities = Object.values(tnt.data.storage.city || {});
      const owned = cities.some((c) => (parseInt((st.req && st.req.building === 5 ? c.fleet : c.army)?.[code]) || 0) > 0);
      const reqChips = [], reqBars = [];
      if (st.req) {
        const stats = cities.map((c) => unitStatus(st.req, c, tnt.data.storage.research || {}, true).building);
        const known = stats.filter((b) => b && b.have !== null).map((b) => b.have);
        const best = known.length ? Math.max(...known) : null;
        reqChips.push(chip({ label: st.req.buildingName, value: `${st.req.level}${best === null ? "" : " (best town " + best + ")"}`, kind: best === null ? "est" : best >= st.req.level ? "good" : "bad" }));
        if (best !== null) reqBars.push(bar({ pct: Math.min(100, best / st.req.level * 100), label: st.req.buildingName, right: `${best} / ${st.req.level}`, kind: best >= st.req.level ? "ok" : "bad" }));
        if (st.req.research) {
          const has = owned ? true : (tnt.data.storage.research || {})[st.req.research.id];
          reqChips.push(chip({ label: icon("research", "research needed"), value: `${st.req.research.name}${has === true ? "" : has === false ? " - missing" : " - unknown"}`, kind: has === true ? "good" : has === false ? "bad" : "est" }));
          if (has !== true) {
            const ri = tnt.data.storage.researchInfo || {};
            const plan2 = researchPlan(st.req.research.id, tnt.data.storage.research || {}, TNT_RESEARCH, ri.points || 0, ri.perHour || 0);
            if (has === false && plan2.missing.length) {
              reqChips.push(chip({ label: "researches to go", value: String(plan2.missing.length), kind: "bad" }));
              reqChips.push(chip({ label: icon("research", "research points needed"), value: plan2.points ? fmt(plan2.points) + (plan2.unknownCost ? "+" : "") : "?", kind: plan2.unknownCost ? "est" : void 0 }));
              if (plan2.hours !== null && plan2.points) reqChips.push(chip({ label: icon("time", "time to the research"), value: plan2.hours <= 0 ? "enough points" : "~" + formatDuration(plan2.hours * 3600), kind: "est" }));
              if (plan2.points && ri.points) reqBars.push(bar({ pct: Math.min(100, ri.points / plan2.points * 100), label: icon("research") + " Research points", right: `${fmt(ri.points)} / ${fmt(plan2.points)}`, kind: ri.points >= plan2.points ? "ok" : "warn" }));
            } else if (has === void 0) {
              reqChips.push(chip({ label: "tip", value: "open the Research Advisor to read your researches", kind: "est" }));
            }
          }
        }
      }
      const tbl = tnt.tooltip.legendTable(["Weapon", "Damage", "Accuracy"], st.weapons.map((w) => ({ sw: null, cells: [w[0], bold(fmt(w[1])), `${w[2]}%`] })));
      return tip({
        minWidth: 240,
        title: u.name,
        tag: bold(fmt(Math.max(...st.weapons.map((w) => w[1])))),
        extraBars: [...bars, ...reqBars],
        chipLines: [chips, costChips(st.cost, "cost"), perHead, reqChips, up, [tbl]],
        notes: [`${st.role}. The tag is the strongest weapon (max damage per unit). Cost, upkeep and inhabitants are per unit (upkeep per hour is assumed). Base values from the game help page; click the icon to open it (this also reads which researches you have). A dimmed unit in the table cannot be trained yet.`]
      });
    },
    // Count cell of a unit / ship type: this town (cityId 'all' = every town, one row per town) with its hit points and max damage.
    unitCellTip(code, cityId) {
      const u = [...TNT_ARMY_UNITS, ...TNT_FLEET_UNITS].find((x) => x.code === code), st = TNT_UNIT_STATS[code];
      if (!u || !st) return null;
      const kind = u.kind === "fleet" ? "fleet" : "army";
      const each = Math.max(...st.weapons.map((w) => w[1]));
      const cities = tnt.data.storage.city || {};
      const own = cityId === "all" ? Object.values(cities) : [cities[cityId]].filter(Boolean);
      const rows2 = own.map((c) => ({ c, n: parseInt(c[kind]?.[code]) || 0 })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n);
      const n2 = rows2.reduce((a, r) => a + r.n, 0);
      const prod = cityId === "all" ? null : productionBlock(cityId, kind), inc = cityId === "all" ? null : incomingBlock(cityId, null, true, kind === "fleet" ? "fleet" : "army");
      const extra = [inc ? [inc.html] : null, prod ? [prod.html] : null].filter(Boolean);
      if (!n2) return extra.length ? tip({ minWidth: 260, title: `${u.name} \xB7 ${cityLabel(cities[cityId], cityId)}`, topLines: extra, notes: ["None stationed yet."] }) : null;
      const tot = groupTotals({ [code]: n2 });
      const scope = groupTotals(cityId === "all" ? tnt.dataCollector.calculateTotals()[kind] || {} : cities[cityId]?.[kind] || {});
      const share = (label, a, b, k) => b > 0 ? bar({ pct: a / b * 100, label, right: `${Math.round(a / b * 100)}%`, kind: k }) : "";
      const shareBars2 = [share("Share of damage", tot.damage, scope.damage, "bad"), share("Share of hit points", tot.hp, scope.hp, "ok"), share("Share of upkeep", tot.upkeep, scope.upkeep, "warn")].filter(Boolean);
      const lines2 = [totalChips(tot, kind === "fleet" ? "fleet" : "army"), costChips(tot.cost, "built for"), workshopLine(code)];
      if (cityId === "all" && rows2.length > 1) lines2.push([tnt.tooltip.legendTable(["Town", "Count", "Dmg", "Upkeep"], rows2.map((r) => ({ sw: null, cells: [cityLabel(r.c), fmt(r.n), bold(fmt(r.n * each)), fmt(Math.round(upkeepAfter(r.n * (st.upkeep || 0), kind === "fleet" ? "fleet" : "army")))] })))]);
      return tip({
        minWidth: 220,
        title: `${u.name}${cityId === "all" ? " - all towns" : " \xB7 " + cityLabel(own[0], cityId)}`,
        tag: bold(fmt(n2)),
        topLines: extra,
        extraBars: shareBars2,
        chipLines: lines2,
        notes: [`Each: ${fmt(each)} damage, ${fmt(st.hp)} hit points, ${fmt(Math.round(upkeepAfter(st.upkeep || 0, kind === "fleet" ? "fleet" : "army") * 100) / 100)} upkeep (gold per hour${upkeepFactor(kind === "fleet" ? "fleet" : "army") === null ? ", before research" : ", after research"}), ${fmt(st.citizens || 0)} inhabitants. Base values.`]
      });
    },
    // Damage cell of the Army / Navy table (cityId 'all' = the Total row): max damage per unit type, count x strongest weapon.
    damageTip(cityId, kind) {
      const navy = kind === "fleet";
      const defs = navy ? TNT_FLEET_UNITS : TNT_ARMY_UNITS;
      const cities = tnt.data.storage.city || {};
      let counts, title;
      if (cityId === "all") {
        counts = tnt.dataCollector.calculateTotals()[kind] || {};
        title = `${navy ? "Navy" : "Army"} max damage - all towns`;
      } else {
        const city = cities[cityId];
        if (!city) return null;
        counts = city[kind] || {};
        title = `${navy ? "Navy" : "Army"} max damage \xB7 ${cityLabel(city, cityId)}`;
      }
      const { total, rows: rows2 } = groupMaxDamage(counts);
      const tot = groupTotals(counts);
      if (!rows2.length) return tip({ title, notes: ["No units seen in the troops view yet (or none stationed)."] });
      const nameOf2 = (code) => defs.find((u) => u.code === code);
      const segs = rows2.map((r, i) => ({ n: r.sum, color: color(i, rows2.length), title: `${nameOf2(r.code)?.name || r.code} ${fmt(r.sum)}` }));
      const tbl = tnt.tooltip.legendTable(["", "Count", "Dmg each", "Sum", "Hit points"], rows2.map((r) => {
        const u = nameOf2(r.code);
        const w = TNT_UNIT_STATS[r.code]?.weapons || [];
        return { sw: null, cells: [`${u ? spriteIcon(u) : ""}${u?.name || r.code}`, fmt(r.n), `${fmt(r.each)}`, bold(fmt(r.sum)), fmt(r.n * (TNT_UNIT_STATS[r.code]?.hp || 0))], title: w.map((x) => `${x[0]} ${x[1]}`).join(" / ") };
      }));
      const recon = [];
      if (cityId === "all") {
        const f = tnt.ikariam.get.player.finances();
        const gameUp = f && Number.isFinite(f.upkeep) ? Math.abs(f.upkeep) : null;
        if (gameUp !== null) {
          const calc = tnt.dataCollector.calculateTotals(), disc = tnt.data.storage.upkeepDiscount;
          const rawA = groupTotals(calc.army || {}).upkeep, rawF = groupTotals(calc.fleet || {}).upkeep;
          const mine = disc ? Math.round(rawA * (1 - disc.army / 100)) + Math.round(rawF * (1 - disc.fleet / 100)) : rawA + rawF, diff = gameUp - mine;
          if (!disc) recon.push(chip({ label: "tip", value: "open the game Finances screen once to apply your research discount", kind: "est" }));
          else if (Math.abs(diff) > 1) recon.push(chip({ label: "game upkeep", value: fmt(gameUp), unit: "/h" }), chip({ label: "difference", value: fmt(diff), kind: "est" }));
        }
      }
      return tip({
        minWidth: 300,
        title,
        tag: bold(fmt(total)),
        extraBars: [segBar({ segs, label: `${rows2.length} types`, right: fmt(total) })],
        chipLines: [totalChips(tot, navy ? "fleet" : "army"), costChips(tot.cost, "built for"), ...recon.length ? [recon] : [], [tbl]],
        notes: ["Upkeep (gold per hour, after your research discount once the Finances screen was seen) and inhabitants are the sum over the units. Max damage = count x the damage of the unit's strongest weapon, base values from the game help pages. Accuracy, enemy armor, research and upgrades are not included."]
      });
    },
    // Header icons Population / Citizens / Military / Navy: all own towns, one bar split per town and a table.
    groupTip(key2) {
      const def = {
        population: { title: "Population", val: (c) => Math.round(Number(c.population)), cols: [icon("population", "inhabitants"), icon("citizen", "free citizens"), icon("citizen", "free citizens") + " %", icon("scientist", "scientists")], extra: (c, v) => {
          const f = Math.floor(Number(c.citizens)), sc = sciOf(c);
          return [bold(fmt(v)), fmt(f), `${v ? Math.round(f / v * 100) : 0}%`, sc !== null ? fmt(sc) : mute("?")];
        } },
        citizens: { title: "Free citizens", val: (c) => Math.floor(Number(c.citizens)), cols: [icon("citizen", "free citizens"), icon("population", "inhabitants"), icon("citizen", "free citizens") + " %"], extra: (c, v) => {
          const p = Math.round(Number(c.population));
          return [bold(fmt(v)), fmt(p), `${p ? Math.round(v / p * 100) : 0}%`];
        } },
        militaryUnits: { title: "Army", val: (c) => c.militaryUnits, cols: ["Units"], extra: (c, v) => [bold(fmt(v))] },
        navy: { title: "Navy", val: (c) => c.navy, cols: ["Ships"], extra: (c, v) => [bold(fmt(v))] }
      }[key2];
      if (!def) return null;
      const rows2 = ownCities2().map(({ c }) => ({ c, v: def.val(c) })).filter((r) => Number.isFinite(r.v)).sort((a, b) => b.v - a.v);
      if (!rows2.length) return tip({ title: `${def.title} - nothing seen yet` });
      const total = rows2.reduce((a, r) => a + r.v, 0);
      const segs = rows2.map((r, i) => ({ n: r.v, color: color(i, rows2.length), title: `${r.c.name}: ${fmt(r.v)}` }));
      const sum2 = (f) => rows2.reduce((a, r) => a + f(r.c), 0);
      const sciKnown = rows2.filter((r) => sciOf(r.c) !== null);
      const sciTot = sciKnown.length ? bold(fmt(sciKnown.reduce((a, r) => a + sciOf(r.c), 0)) + (sciKnown.length < rows2.length ? "+" : "")) : mute("?");
      const tot = key2 === "population" ? [bold(fmt(total)), fmt(sum2((c) => Math.floor(Number(c.citizens)) || 0)), "", sciTot] : key2 === "citizens" ? [bold(fmt(total)), fmt(sum2((c) => Math.round(Number(c.population)) || 0)), ""] : [bold(fmt(total))];
      const tbl = tnt.tooltip.legendTable(["City", ...def.cols], [
        ...rows2.map((r, i) => ({ sw: color(i, rows2.length), cells: [cityLabel(r.c), ...def.extra(r.c, r.v)] })),
        { sw: "transparent", total: true, cells: [bold("Total"), ...tot] }
      ]);
      const oldest = Math.max(...rows2.map((r) => Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return tip({ minWidth: 300, title: `${def.title} - ${rows2.length} ${rows2.length === 1 ? "city" : "cities"}`, tag: bold(fmt(total)), extraBars: [segBar({ segs })], chipLines: [[tbl]], footer: key2 === "population" && sciKnown.length < rows2.length ? "? = open that town's Town Hall once" : "", age: oldest || void 0 });
    },
    // Total row cell of a resource: where the stock is, and how much of it a pillager could take.
    totalTip(key2) {
      const rows2 = ownCities2().map(({ c }) => ({ c, v: Number.isFinite(c[key2]) ? c[key2] : null })).filter((r) => r.v !== null).sort((a, b) => b.v - a.v);
      if (!rows2.length) return null;
      const total = rows2.reduce((a, r) => a + r.v, 0);
      const segs = rows2.map((r, i) => ({ n: r.v, color: color(i, rows2.length), title: `${r.c.name}: ${fmt(r.v)}` }));
      let looted = 0, known = false;
      const lines2 = rows2.map((r, i) => {
        const cap = r.c.capacity?.[key2], safe = warehouseSafe(r.c);
        const loot = safe === null ? null : Math.max(0, r.v - safe);
        if (loot !== null) {
          known = true;
          looted += loot;
        }
        return { sw: color(i, rows2.length), cells: [cityLabel(r.c), bold(fmt(r.v)), Number.isFinite(cap) && cap ? `${Math.round(r.v / cap * 100)}%` : "-", loot === null ? mute("?") : bold(fmt(loot), loot > 0 ? TIP_COLORS.red : void 0)] };
      });
      lines2.push({ sw: "transparent", total: true, cells: [bold("Total"), bold(fmt(total)), "", known ? bold(fmt(looted), looted > 0 ? TIP_COLORS.red : void 0) : ""] });
      const oldest = Math.max(...rows2.map((r) => Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return tip({ minWidth: 320, title: `${RES_NAME2[key2]} - total stock`, tag: bold(fmt(total)), extraBars: [segBar({ segs })], chipLines: [[tnt.tooltip.legendTable(["City", "Stock", "Full", "Lootable"], lines2)]], age: oldest || void 0 });
    },
    // Total row label: the player's gold (the header gives the whole player only; per town gold is not collected yet).
    financesTip() {
      const f = tnt.ikariam.get.player.finances();
      if (!f || !Number.isFinite(f.income)) return tip({ title: "Finances", notes: ["Not seen yet."] });
      const income = f.income, upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), costs = upkeep + sci, net = income - costs;
      const pct3 = income > 0 ? Math.round(costs / income * 100) : 100;
      const sg = (v) => `${v < 0 ? "-" : "+"}${fmt(Math.abs(Math.round(v)))}`;
      const nc = net < 0 ? TIP_COLORS.red : TIP_COLORS.green;
      const row = (label, v, col) => ({ sw: null, cells: [label, bold(sg(v), col), sg(v * 24)] });
      const tbl = tnt.tooltip.legendTable(["", "/h", "/24h"], [
        row("Income", income, TIP_COLORS.green),
        row("Upkeep", -upkeep, upkeep ? TIP_COLORS.red : void 0),
        row("Scientists' upkeep", -sci, sci ? TIP_COLORS.red : void 0),
        { sw: null, total: true, cells: [bold("Net"), bold(sg(net), nc), bold(sg(net * 24), nc)] }
      ]);
      return tip({
        minWidth: 280,
        title: "Finances",
        tag: bold(Number.isFinite(f.gold) ? fmt(Math.round(f.gold)) : "", ""),
        bar: { pct: Math.min(100, pct3), kind: pct3 >= 100 ? "bad" : pct3 >= 85 ? "warn" : "ok", label: `Costs take ${pct3}% of income`, right: `Net ${sg(net)}/h` },
        lowerBars: costs ? [segBar({ segs: [{ n: upkeep, color: RED2, title: `upkeep ${fmt(upkeep)}` }, { n: sci, color: YELLOW, title: `scientists ${fmt(sci)}` }], label: `Upkeep ${fmt(upkeep)}`, right: `Scientists ${fmt(sci)}` })] : [],
        chipLines: [[tbl], [Number.isFinite(f.ambrosia) ? chip({ label: icon("ambrosia"), value: fmt(f.ambrosia), kind: "gold" }) : null, Number.isFinite(f.gold) ? chip({ label: icon("gold", "gold in 24h") + " in 24h", value: `~${fmt(Math.round(f.gold + net * 24))}`, kind: "est" }) : null]],
        notes: ["Whole player, per hour (unit assumed). Per town gold is not collected yet."]
      });
    },
    // Extras of the resource cell tooltip (called from resourceTip): { lowerBars, chipLines }.
    resourceExtras(city, key2, f, cityId) {
      let safeBar = null;
      const lowerBars = [], chipLines = [], frames = [];
      const prod = ownCities2().map(({ c }) => ({ c, f: resourceFacts(c, key2) })).filter((x) => x.f.produced).sort((a, b) => (b.f.stock || 0) - (a.f.stock || 0));
      if (prod.length && optOn("tooltipShowProduction")) {
        const hi2 = Math.max(1, ...prod.map((x) => x.f.perHour || 0)), lo = Math.min(...prod.map((x) => x.f.perHour || 0));
        const hueOf = (v) => hi2 > lo ? Math.round((v - lo) / (hi2 - lo) * 120) : 120;
        const perHourCell = (v) => `<span style="position:relative;display:block;margin-left:14px;min-width:84px;text-align:right;"><span style="position:absolute;left:0;top:1px;bottom:1px;width:${Math.max(4, Math.round(v / hi2 * 100))}%;background:hsl(${hueOf(v)},55%,66%);border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold(`+${fmt(v)}`)}</span></span>`;
        const rowsP = prod.map((x) => ({ sw: null, cells: [key2 === "wood" ? ic(0) + " " + cityLabel(x.c, "?", true) : cityLabel(x.c), bold(fmt(x.f.stock ?? 0)), perHourCell(x.f.perHour || 0)] }));
        rowsP.push({ sw: null, total: true, cells: [bold("Total"), bold(fmt(prod.reduce((a, x) => a + (x.f.stock || 0), 0))), bold(`+${fmt(prod.reduce((a, x) => a + (x.f.perHour || 0), 0))}`)] });
        const tableP = tnt.tooltip.legendTable(["Produced in", "Stock", "/h"], rowsP, [], 2);
        frames.push([frame("Production", key2 === "wood" ? `<div class="tntNoCityOrder">${tableP}</div>` : tableP)]);
      }
      const inc = cityId ? incomingBlock(cityId, key2) : null;
      if (inc) {
        const sum2 = inc.total[key2] || 0;
        const after = f.stock !== null ? f.stock + sum2 : null;
        if (after !== null && f.capacity && after > f.capacity) chipLines.push([chip({ label: "over capacity by", value: fmt(after - f.capacity), kind: "bad" })]);
        frames.unshift([inc.html]);
      }
      const safe = warehouseSafe(city);
      if (safe !== null && f.stock !== null) {
        const s = Math.min(f.stock, safe), loot = Math.max(0, f.stock - safe);
        const sb = segBar({ segs: [{ n: s, color: GREEN, title: `safe ${fmt(s)}` }, { n: loot, color: RED2, title: `lootable ${fmt(loot)}` }, { n: Math.max(0, safe - s), color: "rgba(0,0,0,0)", title: `room left ${fmt(safe - s)}` }], label: `Safe ${fmt(s)} / ${fmt(safe)}`, right: loot > 0 ? `Lootable ${fmt(loot)}` : `Room left ${fmt(safe - s)}` });
        safeBar = iconBar(icon("safe", "theft security"), sb);
      }
      if (key2 === "wine") {
        const w = wineOutlook(city, Date.now(), wineOf(city));
        if (w && w.coverHours !== null) lowerBars.push(wineRunwayBar(w));
        if (w && w.net < 0) {
          const short = Math.ceil(-w.net * 24 - w.stock);
          if (short > 0) chipLines.push([chip({ label: "short for 24h", value: fmt(short), kind: "bad" })]);
        }
      }
      return { lowerBars, chipLines, frames, safeBar };
    },
    // Header icons of the Mines group: every mine of the player, one row per island (towns on one island share the mines), so the
    // mines compare at a glance. Columns: level (arrow while an upgrade runs), own workers, pool for the next level, bonus, own production.
    // The bar splits the own production per island. Mine screens not seen yet show "?" / "-".
    minesHeaderTip(which) {
      const wood = which === "wood";
      const groups = /* @__PURE__ */ new Map();
      ownCities2().forEach(({ id, c }) => {
        const m = /(\d+)\s*:\s*(\d+)/.exec(c.cityIslandCoords || "");
        const isl = tnt.dataCollector.islandOfCity(id);
        if (!m || !isl) return;
        const k = `${m[1]}:${m[2]}`;
        if (!groups.has(k)) groups.set(k, { k, isl, towns: [] });
        groups.get(k).towns.push({ id, c });
      });
      const now = Date.now();
      const goodRank = (r) => {
        const t = r.isl?.tradegoodType;
        return t ? Number(t) : 9;
      };
      const rows2 = [...groups.values()].map(({ k, isl, towns }) => {
        const resKey = wood ? "wood" : TRADEGOOD_KEYS[isl.tradegoodType];
        const level = wood ? isl.woodLevel : isl.tradegoodLevel, end = wood ? isl.woodUpgradeEnd : isl.tradegoodUpgradeEnd;
        const endMs = Number.isFinite(end) && end > 0 ? end > 1e12 ? end : end * 1e3 : 0;
        const mine = isl.mines?.[wood ? "wood" : "tradegood"];
        const cur = mine && Number.isFinite(level) && mine.level === level ? mine : null;
        const workers = cur ? towns.reduce((a, t) => a + (Number.isFinite(cur.towns?.[t.id]?.workers) ? Math.round(cur.towns[t.id].workers) : 0), 0) : null;
        const known = cur ? towns.filter((t) => Number.isFinite(cur.towns?.[t.id]?.workers)).length : 0;
        const pool = cur && cur.required > 0 ? Math.min(100, Math.round((Number.isFinite(cur.available) ? cur.available : 0) / cur.required * 100)) : null;
        const bonus = cur && Number.isFinite(cur.ratio) ? Math.round((cur.ratio - 1) * 1e4) / 100 : null;
        const perHour = resKey ? towns.reduce((a, t) => {
          const f = resourceFacts(t.c, resKey);
          return a + (f.produced && Number.isFinite(f.perHour) ? f.perHour : 0);
        }, 0) : 0;
        return { k, isl, towns, resKey, level, upg: endMs > now ? endMs : 0, workers, known, pool, bonus, perHour };
      }).sort((a, b) => goodRank(a) - goodRank(b) || b.perHour - a.perHour || (b.level || 0) - (a.level || 0));
      const title = wood ? "Saw mills" : "Luxury mines";
      if (!rows2.length) return tip({ title: `${title} - nothing seen yet`, notes: ["Visit the island view of your towns first."] });
      const totalH = rows2.reduce((a, r) => a + r.perHour, 0);
      const GOODS4 = { wood: "#8b5a2b", wine: "#8e44ad", marble: "#9a9a9a", crystal: "#4a90d9", sulfur: "#e8cf1c" };
      const sw = (i) => GOODS4[TRADEGOOD_KEYS[rows2[i].isl.tradegoodType]] || color(i, rows2.length);
      const u = (t) => mute(t);
      const tableRows = rows2.map((r, i) => ({ sw: null, cells: [
        `${TRADEGOOD_KEYS[r.isl.tradegoodType] ? ic(RES_INDEX2[TRADEGOOD_KEYS[r.isl.tradegoodType]]) + " " : ""}${r.isl.name || "?"} ${u(`[${r.k}] x${r.towns.length}`)}`,
        Number.isFinite(r.level) ? bold(`${r.level}${r.upg ? bold(` \u25B8${r.level + 1}`, TIP_COLORS.blue) : ""}`) : u("?"),
        r.workers === null ? u("-") : bold(fmt(r.workers)) + (r.known < r.towns.length ? u("+") : ""),
        r.pool === null ? u("-") : bold(`${r.pool}%`, r.pool >= 100 ? TIP_COLORS.green : void 0),
        r.bonus === null ? u("-") : bold(`+${r.bonus}%`),
        r.perHour > 0 ? bold(`+${fmt(r.perHour)}`) : u("0")
      ] }));
      tableRows.push({ sw: null, total: true, cells: [bold("Total"), "", "", "", "", bold(`+${fmt(totalH)}`)] });
      const tbl = tnt.tooltip.legendTable(["Island", "Lv", "Workers", "Next lvl", "Bonus", "/h"], tableRows);
      const segsIn = rows2.filter((r) => r.perHour > 0).map((r) => ({ n: r.perHour, color: sw(rows2.indexOf(r)), title: `${r.isl.name}: ${fmt(r.perHour)}/h` }));
      const ORDER2 = ["wood", "wine", "marble", "crystal", "sulfur"];
      const goodOf = (g) => ORDER2.indexOf(Object.keys(GOODS4).find((k) => GOODS4[k] === g.color) || "wood");
      const byGood = ORDER2.map((_, gi) => segsIn.filter((g) => goodOf(g) === gi).sort((x, y) => y.n - x.n));
      const segs = [];
      while (byGood.some((l) => l.length)) byGood.forEach((l) => {
        if (l.length) segs.push(l.shift());
      });
      const notes = ["Workers: your workers on the island (+ = some town not seen yet). Next lvl: share of the building material donated. Bonus: production bonus of the mine. /h: your own production there."];
      const oldest = Math.max(0, ...rows2.map((r) => r.isl.mines?.[wood ? "wood" : "tradegood"]?.seenAt ? (now - r.isl.mines[wood ? "wood" : "tradegood"].seenAt) / 1e3 : 0));
      return tip({ minWidth: 420, title: `${title} - ${rows2.length} ${rows2.length === 1 ? "island" : "islands"}`, tag: bold(`+${fmt(totalH)}/h`), extraBars: segs.length ? [segBar({ segs, label: "Own production per island", right: `+${fmt(totalH)}/h` })] : [], chipLines: [[tbl]], notes, age: oldest || void 0 });
    },
    // Building column header icon: what the building does and how it stands in every own town. Levels per town (bar against the max level
    // setting, which is for the number shown in one cell), towns without it, upgrades with time left, next-level cost of the lowest town.
    // Stored data only; the Palace column merges Palace and Governor's Residence like the table does.
    buildingHeaderTip(key2) {
      const merged = key2 === "palaceOrColony";
      const def = TNT_BUILDING_DEFINITIONS.find((d) => d.key === key2) || {};
      const name = merged ? "Palace / Governor's Residence" : def.name || key2;
      const types = merged ? ["palace", "palaceColony"] : [key2];
      const max = tnt.settings.getMaxedLvl(key2);
      const now = Date.now();
      const towns = ownCities2().map(({ id, c }) => {
        const list = types.flatMap((t) => (c.buildings?.[t] || []).map((b) => ({ ...b, name: t })));
        const level = list.reduce((a, b) => a + (Number(b.level) || 0), 0);
        const up = list.filter((b) => b.underConstruction).map((b) => {
          const end = Number.isFinite(b.completedAt) && b.completedAt > 0 ? b.completedAt > 1e12 ? b.completedAt : b.completedAt * 1e3 : 0;
          return { to: (Number(b.level) || 0) + 1, left: end > now ? (end - now) / 1e3 : null };
        });
        return { id, c, list, level, up, seen: !!c.buildings };
      });
      const have = towns.filter((t) => t.list.length);
      const unseen = towns.filter((t) => !t.seen);
      const total = have.reduce((a, t) => a + t.level, 0);
      const scale = max > 0 ? max : Math.max(1, ...have.map((t) => t.level));
      const info = merged ? `${TNT_BUILDING_INFO.palace} ${TNT_BUILDING_INFO.palaceColony}` : TNT_BUILDING_INFO[key2] || "";
      const rows2 = have.slice().sort((a, b) => b.level - a.level).map((t) => {
        const pct3 = Math.min(100, t.level / scale * 100);
        const done = max > 0 && t.level >= max && !t.up.length;
        const u = t.up.map((x) => bold(` \u25B8${x.to}`, TIP_COLORS.blue) + (x.left !== null ? mute(` ${formatDuration(x.left)}`) : "")).join("");
        return `<tr><td style="padding:0 8px 0 0;white-space:nowrap;">${cityLabel(t.c)}</td><td style="width:90px;padding:0;">${bar({ pct: pct3, thin: true, kind: done ? "ok" : "info" })}</td><td style="padding:0 0 0 8px;text-align:right;white-space:nowrap;">${bold(t.level, done ? TIP_COLORS.green : void 0)}${u}</td></tr>`;
      }).join("");
      const chips = [chip({ label: "towns", value: `${have.length}/${towns.length}`, kind: have.length === towns.length ? "good" : void 0 })];
      if (have.length > 1) chips.push(chip({ label: "sum", value: fmt(total) }));
      if (max > 0 && have.length) chips.push(chip({ label: "best", value: `${Math.max(...have.map((t) => t.level))} / ${max}` }));
      const lines2 = [chips];
      const grow = have.filter((t) => !(max > 0 && t.level >= max) && !t.up.length).sort((a, b) => a.level - b.level)[0];
      if (grow) {
        const b = grow.list.slice().sort((x, y) => (Number(x.level) || 0) - (Number(y.level) || 0))[0];
        const f = tnt.tooltip.nextCostFrame(grow.id, b);
        if (f) lines2.push([`<div style="margin:2px 0;">${cityLabel(grow.c)}</div>`, tnt.tooltip.incomingHtml(grow.id), f.html].filter(Boolean));
      }
      const notes = [info, max > 0 ? `Max level ${max} counts the number shown in one cell.` : "No max level set (double-click a level in the table to set one).", unseen.length ? `Not seen yet: ${unseen.map((t) => cityLabel(t.c)).join(", ")}.` : ""];
      return tip({
        minWidth: 250,
        title: name,
        tag: max > 0 ? `max ${max}` : "no max set",
        lowerBars: rows2 ? [`<table style="border-collapse:collapse;font-size:12px;margin:2px 0 4px;">${rows2}</table>`] : [],
        chipLines: lines2,
        notes
      });
    },
    // A building of a foreign town in the Intelligence Center: his level against my own towns (p: type, name, lv, max, myN, myAvg, myBest, info)
    foreignBuildingTip(p) {
      const def = TNT_BUILDING_DEFINITIONS.find((d) => d.key === p.type) || {};
      const max = Number(p.max) || 0, haveMine = p.myN > 0;
      const diff = haveMine ? p.lv - p.myAvg : null;
      const dk = diff == null ? void 0 : diff > 0.05 ? "bad" : diff < -0.05 ? "good" : void 0;
      const chips = [chip({ label: "his level", value: p.lv, kind: max && p.lv >= max ? "good" : void 0 })];
      if (haveMine) {
        chips.push(chip({ label: "my avg", value: p.myAvg.toFixed(1), unit: `${p.myN} town${p.myN === 1 ? "" : "s"}` }));
        chips.push(chip({ label: "my best", value: p.myBest }));
        chips.push(chip({ label: "diff", value: `${diff > 0.05 ? "+" : ""}${Math.abs(diff) < 0.05 ? "0" : diff.toFixed(1)}`, kind: dk }));
      }
      const notes = [p.info || TNT_BUILDING_INFO[p.type] || "", haveMine ? "" : "None of my stored towns has this building."].filter(Boolean);
      return tip({
        minWidth: 230,
        title: p.name || def.name || p.type,
        tag: max ? `max ${max}` : void 0,
        bar: max ? { pct: p.lv / max * 100, label: `${p.lv} / ${max}`, right: `${Math.round(p.lv / max * 100)}%`, kind: p.lv >= max ? "ok" : "info" } : void 0,
        chipLines: [chips],
        notes,
        ...def.icon ? {} : {}
      });
    },
    // Town Hall header icon: the empire's money and the towns side by side (level, inhabitants, free citizens, town income).
    // Everything is stored data: player finances from the header, town level/population/citizens from each town's last reading, town income from the mine screen.
    townHallHeaderTip() {
      const f = tnt.ikariam.get.player.finances();
      const rows2 = ownCities2().map(({ id, c }) => {
        const th = c.buildings?.townHall;
        const lvl = Array.isArray(th) && th.length ? th.reduce((a, b) => a + (parseInt(b.level) || 0), 0) : Number(c.cityLvl) || null;
        const pop = Number.isFinite(Number(c.population)) ? Math.round(Number(c.population)) : null;
        const free = Number.isFinite(Number(c.citizens)) ? Math.floor(Number(c.citizens)) : null;
        const up = Array.isArray(th) && th.some((b) => b.underConstruction);
        const hall = c.townHall;
        const inc = Number.isFinite(hall?.netGold) ? hall.netGold : townIncome(id);
        return { id, c, lvl, up, pop, free, inc, sat: Number.isFinite(hall?.satisfaction) ? hall.satisfaction : null, mood: hall?.mood || "" };
      }).sort((a, b) => (b.pop ?? -1) - (a.pop ?? -1));
      if (!rows2.length && (!f || !Number.isFinite(f.income))) return tip({ title: "Town Hall", notes: ["Nothing seen yet."] });
      const sg = (v) => `${v < 0 ? "-" : "+"}${fmt(Math.abs(Math.round(v)))}`;
      const sum2 = (k) => rows2.reduce((a, r) => a + (Number.isFinite(r[k]) ? r[k] : 0), 0);
      const known = (k) => rows2.some((r) => Number.isFinite(r[k]));
      const incKnown = known("inc"), incSum = sum2("inc");
      const tbl = rows2.length ? tnt.tooltip.legendTable(["City", "Lvl", icon("population", "inhabitants"), icon("citizen", "free citizens"), icon("gold", "net gold per hour") + "/h", icon("happy", "satisfaction")], [
        ...rows2.map((r, i) => ({ sw: color(i, rows2.length), cells: [cityLabel(r.c), r.lvl === null ? mute("?") : bold(`${r.lvl}${r.up ? " \u2191" : ""}`, r.up ? TIP_COLORS.blue : void 0), r.pop === null ? mute("?") : fmt(r.pop), r.free === null ? mute("?") : fmt(r.free), r.inc === null ? mute("?") : bold(sg(r.inc), r.inc < 0 ? TIP_COLORS.red : TIP_COLORS.green), r.sat === null ? mute("?") : fmt(r.sat)] })),
        { sw: "transparent", total: true, cells: [bold("Total"), "", bold(fmt(sum2("pop"))), fmt(sum2("free")), incKnown ? bold(sg(incSum), incSum < 0 ? TIP_COLORS.red : TIP_COLORS.green) : "", ""] }
      ]) : "";
      const segs = rows2.filter((r) => r.pop > 0).map((r, i) => ({ n: r.pop, color: color(i, rows2.length), title: `${r.c.name}: ${fmt(r.pop)}` }));
      let money = {};
      if (f && Number.isFinite(f.income)) {
        const upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), costs = upkeep + sci, net = f.income - costs;
        const pct3 = f.income > 0 ? Math.round(costs / f.income * 100) : 100;
        money = {
          tag: bold(Number.isFinite(f.gold) ? `${fmt(Math.round(f.gold))} gold` : ""),
          bar: { pct: Math.min(100, pct3), kind: pct3 >= 100 ? "bad" : pct3 >= 85 ? "warn" : "ok", label: `Costs take ${pct3}% of income`, right: `Net ${sg(net)}/h` },
          chips: [chip({ label: icon("gold") + " income", value: sg(f.income), unit: "/h", kind: "good" }), chip({ label: icon("upkeep") + " upkeep", value: sg(-upkeep), unit: "/h", kind: upkeep ? "bad" : void 0 }), chip({ label: icon("gold") + " net", value: sg(net), unit: "/h", kind: net < 0 ? "bad" : "good" }), chip({ label: icon("scientist", "scientists") + " scientists", value: sg(-sci), unit: "/h", kind: sci ? "bad" : void 0 })],
          chips2: [Number.isFinite(f.gold) ? chip({ label: icon("gold", "gold in 24h") + " in 24h", value: `~${fmt(Math.round(f.gold + net * 24))}`, kind: "est" }) : null, Number.isFinite(f.ambrosia) ? chip({ label: icon("ambrosia"), value: fmt(f.ambrosia), kind: "gold" }) : null]
        };
      }
      const tr = tnt.ikariam.get.military.transporters();
      const oldest = Math.max(0, ...rows2.map((r) => Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return tip({
        minWidth: 340,
        title: `Town Hall - ${rows2.length} ${rows2.length === 1 ? "city" : "cities"}`,
        tag: money.tag,
        bar: money.bar,
        extraBars: segs.length ? [segBar({ segs, label: `${fmt(sum2("pop"))} inhabitants`, right: `${fmt(sum2("free"))} free` })] : [],
        chipLines: [money.chips || [], money.chips2 || [], [tbl], [tr && Number.isFinite(tr.max) ? chip({ label: icon("ship", "transporters free") + " transporters free", value: `${fmt(tr.free)} / ${fmt(tr.max)}` }) : null, tr && Number.isFinite(tr.maxFreighters) && tr.maxFreighters > 0 ? chip({ label: icon("freighter", "freighters free") + " freighters free", value: `${fmt(tr.freeFreighters)} / ${fmt(tr.maxFreighters)}` }) : null]],
        notes: ["Gold figures are for the whole player, per hour (unit assumed). Gold /h = net gold of the town and Happy = its satisfaction, both from its Town Hall view (else the mine screen town income); ? = open that Town Hall once."],
        age: oldest || void 0
      });
    },
    // Gold column cell: one town's net gold per hour with the split the Town Hall view gives (citizens, priests, scientists).
    goldTip(cityId) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city) return null;
      const th = city.townHall, ok = Number.isFinite;
      const net = tnt.dataCollector.cityNetGold(cityId);
      const sg = (v) => `${v < 0 ? "-" : "+"}${fmt(Math.abs(Math.round(v)))}`;
      const col = (v) => v < 0 ? TIP_COLORS.red : TIP_COLORS.green;
      const fromHall = ok(th?.netGold);
      if (net === null) return tip({ minWidth: 240, title: `Gold \xB7 ${cityLabel(city, cityId)}`, notes: ["Not seen yet. Open this town's Town Hall once (or its mine screen) and the net gold per hour shows here."] });
      const items = [];
      if (ok(th?.citizensGold)) items.push([`${icon("citizen", "citizens")} Citizens`, th.citizensGold]);
      if (ok(th?.priestsGold)) items.push([`${icon("priest", "priests")} Priests`, th.priestsGold]);
      if (ok(th?.researchCost)) items.push([`${icon("scientist", "scientists")} Scientists cost`, -Math.abs(th.researchCost)]);
      const big = Math.max(1, Math.abs(net), ...items.map((i) => Math.abs(i[1])));
      const bar3 = (v, strong) => `<span style="position:relative;display:block;margin-left:14px;min-width:100px;text-align:right;"><span style="position:absolute;left:0;top:${strong ? 0 : 1}px;bottom:${strong ? 0 : 1}px;width:${Math.max(3, Math.round(Math.abs(v) / big * 100))}%;background:${v < 0 ? "#ea6b62" : "#7cc47c"};border-radius:2px;opacity:${strong ? 1 : 0.8};"></span><span style="position:relative;padding-right:3px;">${bold(sg(v), col(v))}</span></span>`;
      const rows2 = items.map(([label, v]) => ({ sw: null, cells: [label, bar3(v)] }));
      rows2.push({ sw: null, total: true, cells: [bold("Net (game)"), bar3(net, true)] });
      const tops = [];
      if (optOn("tooltipShowIncome") && items.length) tops.push([frame("Income", tnt.tooltip.legendTable(["", "/h"], rows2, [], 1))]);
      const nets = ownCities2().map(({ id }) => ({ id: String(id), v: tnt.dataCollector.cityNetGold(id) })).filter((x) => ok(x.v)).sort((a, b) => b.v - a.v);
      const n2 = nets.length, all = nets.reduce((a, x) => a + x.v, 0), avg = n2 ? all / n2 : 0, me = nets.findIndex((x) => x.id === String(cityId));
      const bars = [];
      if (net > 0 && all > 0 && n2 > 1) {
        const pct3 = Math.round(net / all * 100);
        bars.push(iconBar(icon("gold", "gold"), segBar({ segs: [{ n: net, color: "#f2c744", title: `this town ${sg(net)}` }, { n: Math.max(0, all - net), color: "rgba(0,0,0,0)" }], label: "Share of all towns", right: `${sg(net)} of ${sg(all)} (${pct3}%)` })));
      }
      const diff = avg ? Math.round((net - avg) / Math.abs(avg) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n2 > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n2}</div>` : "";
      const figures = `<div title="${fromHall ? "From the town's Town Hall view" : "From the mine screen (town income)"}; unit assumed per hour" style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:${net < 0 ? TIP_COLORS.red : "#000"};white-space:nowrap;">${sg(net)}<span style="font-size:10px;color:${TIP_COLORS.mute};"> /h</span> &nbsp;<span style="font-size:13px;">${sg(net * 24)}</span><span style="font-size:10px;color:${TIP_COLORS.mute};"> /24h</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      return tip({
        minWidth: 300,
        title: `Gold \xB7 ${cityLabel(city, cityId)}`,
        topLines: tops,
        extraBars: bars,
        notes: fromHall ? [] : ["From the mine screen (town income). Open this town's Town Hall once for the split into citizens, priests and scientists."],
        footer: figures,
        age: ageSec(city)
      });
    },
    // Gold column header: whole-player finances next to every town's net gold.
    goldHeaderTip() {
      const f = tnt.ikariam.get.player.finances();
      const ok = Number.isFinite;
      const sg = (v) => `${v < 0 ? "-" : "+"}${fmt(Math.abs(Math.round(v)))}`;
      const rows2 = ownCities2().map(({ id, c }) => ({ c, net: tnt.dataCollector.cityNetGold(id), sci: ok(c.townHall?.researchCost) ? Math.abs(c.townHall.researchCost) : null })).sort((a, b) => (b.net ?? -Infinity) - (a.net ?? -Infinity));
      const known = rows2.filter((r) => r.net !== null), sum2 = known.reduce((a, r) => a + r.net, 0);
      const lines2 = rows2.map((r, i) => ({ sw: color(i, rows2.length), cells: [cityLabel(r.c), r.net === null ? mute("?") : bold(sg(r.net), r.net < 0 ? TIP_COLORS.red : TIP_COLORS.green), r.sci === null ? mute("?") : sg(-r.sci)] }));
      lines2.push({ sw: "transparent", total: true, cells: [bold("Total"), known.length ? bold(sg(sum2), sum2 < 0 ? TIP_COLORS.red : TIP_COLORS.green) : "", ""] });
      let bar3, chips = [];
      if (f && ok(f.income)) {
        const upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), net = f.income - upkeep - sci;
        const pct3 = f.income > 0 ? Math.round((upkeep + sci) / f.income * 100) : 100;
        bar3 = { pct: Math.min(100, pct3), kind: pct3 >= 100 ? "bad" : pct3 >= 85 ? "warn" : "ok", label: `Costs take ${pct3}% of income`, right: `Net ${sg(net)}/h` };
        chips = [chip({ label: icon("gold") + " income", value: sg(f.income), unit: "/h", kind: "good" }), chip({ label: icon("upkeep") + " upkeep", value: sg(-upkeep), unit: "/h", kind: upkeep ? "bad" : void 0 }), chip({ label: icon("scientist", "scientists") + " scientists", value: sg(-sci), unit: "/h", kind: sci ? "bad" : void 0 })];
      }
      const oldest = Math.max(0, ...rows2.map((r) => ok(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return tip({
        minWidth: 300,
        title: "Gold per hour",
        tag: known.length ? bold(`${sg(sum2)}/h`, sum2 < 0 ? TIP_COLORS.red : TIP_COLORS.green) : "",
        bar: bar3,
        chipLines: [chips, [tnt.tooltip.legendTable(["City", icon("gold", "net gold") + "/h", icon("scientist", "scientists cost") + "/h"], lines2)]],
        notes: ["Net gold of each town as its Town Hall view shows it (else the mine screen town income); ? = open that Town Hall once. The bar is the whole player (header numbers), the town nets may not add up to it because unit upkeep is not split by town. Unit assumed per hour."],
        age: oldest || void 0
      });
    },
    // Happiness cell: the town's satisfaction with the parts the Town Hall view lists, the mood, and how it compares with the other towns.
    happinessTip(cityId) {
      const city = tnt.data.storage.city?.[cityId];
      if (!city) return null;
      const th = city.townHall, ok = Number.isFinite;
      const sat = ok(th?.satisfaction) ? th.satisfaction : null;
      if (sat === null) return tip({ minWidth: 240, title: `Happiness \xB7 ${cityLabel(city, cityId)}`, notes: ["Not seen yet. Open this town's Town Hall once and its satisfaction shows here."] });
      const sg = (v) => `${v < 0 ? "-" : "+"}${fmt(Math.abs(Math.round(v)))}`;
      const face = moodFace(th.mood), gv = Number.isFinite(city.tavern?.growth) ? city.tavern.growth : th.growth;
      const faceHtml = face ? faceImg(face) + " " : "";
      const parts = [
        ["Base", th.bonus?.base],
        ["Research", th.bonus?.research],
        ["Capital", th.bonus?.capital],
        ["Government", th.bonus?.government],
        ["Tavern", th.bonus?.tavern],
        ["Wine", th.bonus?.wine],
        ["Museum", th.bonus?.museum],
        ["Cultural treaties", th.bonus?.treaties]
      ].filter(([, v]) => ok(v));
      const bonus = (k) => ok(th.bonus?.[k]) ? th.bonus[k] : null;
      const groups = [
        ["Basic", [["Base", "base", "#8fb8e0"], ["Research", "research", "#b79ad8"], ["Capital", "capital", "#f2c744"], ["Government", "government", "#9bd0c4"]]],
        ["Wine", [["Tavern", "tavern", "#ea9b62"], ["Wine", "wine", "#d98ec9"]]],
        ["Culture", [["Museum", "museum", "#e0a070"], ["Cultural treaties", "treaties", "#f0d98a"]]]
      ].map(([g, segs]) => [g, segs.map(([label, k, c]) => ({ label, v: bonus(k), c })).filter((x) => x.v !== null && x.v !== 0)]).filter(([, segs]) => segs.length);
      const gain = groups.reduce((a, [, segs]) => a + segs.reduce((x, y) => x + Math.max(0, y.v), 0), 0);
      const deduct = Math.max(0, Math.round(gain - sat));
      const scale = Math.max(1, deduct, ...groups.map(([, segs]) => segs.reduce((x, y) => x + Math.max(0, y.v), 0)));
      const W = 250;
      const segHtml = (x) => {
        const w = Math.max(34, Math.round(Math.abs(x.v) / scale * W));
        return `<span title="${x.label} ${sg(x.v)}" style="display:inline-block;box-sizing:border-box;width:${w}px;height:17px;line-height:16px;padding:0 3px;background:${x.v < 0 ? "#ea6b62" : x.c};border-right:1px solid rgba(0,0,0,.25);font-size:11px;font-weight:bold;color:#000;white-space:nowrap;overflow:hidden;text-align:right;">${w >= 78 ? `<span style="float:left;font-weight:normal;font-size:10px;">${x.label}</span>` : ""}${sg(x.v)}</span>`;
      };
      const line = (name, inner) => `<div style="display:flex;align-items:center;gap:6px;margin:2px 0;"><span style="width:44px;font-size:10px;color:${TIP_COLORS.mute};flex:none;">${name}</span><span style="display:flex;border:1px solid rgba(0,0,0,.35);border-radius:3px;overflow:hidden;background:rgba(0,0,0,.08);">${inner}</span></div>`;
      const bars = groups.map(([g, segs]) => line(g, segs.map(segHtml).join("")));
      if (deduct > 0) bars.push(`<div style="border-top:1px solid ${TIP_COLORS.line};margin-top:3px;padding-top:2px;"></div>` + line("Deduct", segHtml({ label: "Population", v: -deduct, c: "#ea6b62" })));
      bars.push(`<div style="display:flex;justify-content:space-between;border-top:1px solid ${TIP_COLORS.line};margin-top:3px;padding-top:2px;"><b>Satisfaction</b>${bold(fmt(Math.round(sat)), sat < 0 ? TIP_COLORS.red : "#000")}</div>`);
      const tops = groups.length ? [[frame("Satisfaction", bars.join(""))]] : [];
      const list = ownCities2().map(({ id, c }) => ({ id: String(id), v: c.townHall?.satisfaction })).filter((x) => ok(x.v)).sort((a, b) => b.v - a.v);
      const n2 = list.length, avg = n2 ? list.reduce((a, x) => a + x.v, 0) / n2 : 0, me = list.findIndex((x) => x.id === String(cityId));
      const diff = avg ? Math.round((sat - avg) / Math.abs(avg) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n2 > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? TIP_COLORS.red : diff > 0 ? TIP_COLORS.green : TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n2}</div>` : "";
      const figures = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${faceHtml}${fmt(Math.round(sat))}<span style="font-size:10px;color:${TIP_COLORS.mute};"> ${th.mood ? String(th.mood).replace(/</g, "&lt;") : "satisfaction"}</span></div><div style="font-size:10px;color:${TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      return tip({
        minWidth: 280,
        title: `Happiness \xB7 ${cityLabel(city, cityId)}`,
        topLines: tops,
        chipLines: ok(gv) ? [[`<span style="font-size:10px;color:${TIP_COLORS.mute};">growth</span> <span style="color:${gv < 0 ? TIP_COLORS.red : gv > 0 ? TIP_COLORS.green : "#000"};"><b>${gv > 0 ? "+" : ""}${Math.round(gv * 100) / 100}</b> /h</span>`]] : [],
        notes: [groups.length ? "" : "The split into parts shows after this town's Town Hall was opened again."],
        footer: figures,
        age: ageSec(city)
      });
    },
    // Happiness header: the empire's mood (average of the towns) and every town's satisfaction.
    happinessHeaderTip() {
      const ok = Number.isFinite;
      const rows2 = ownCities2().map(({ id, c }) => ({ id, c, sat: ok(c.townHall?.satisfaction) ? c.townHall.satisfaction : null, face: moodFace(c.townHall?.mood), mood: c.townHall?.mood || "" })).sort((a, b) => (b.sat ?? -Infinity) - (a.sat ?? -Infinity));
      const emp = empireMood(rows2.map((r) => r.mood));
      const known = rows2.filter((r) => r.sat !== null), avg = known.length ? known.reduce((a, r) => a + r.sat, 0) / known.length : null;
      const lines2 = rows2.map((r, i) => ({ sw: color(i, rows2.length), cells: [cityLabel(r.c), r.sat === null ? mute("?") : bold(fmt(Math.round(r.sat)), r.sat < 0 ? TIP_COLORS.red : "#000"), r.face ? faceImg(r.face) + " " + String(r.mood).replace(/</g, "&lt;") : mute("?")] }));
      if (avg !== null) lines2.push({ sw: "transparent", total: true, cells: [bold("Average"), bold(fmt(Math.round(avg))), emp.face ? faceImg(emp.face) + " " + emp.face : ""] });
      const counts = MOOD_FACES.filter((f) => emp.counts[f]).map((f) => `${emp.counts[f]} ${f}`).join(", ");
      const oldest = Math.max(0, ...rows2.map((r) => ok(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return tip({
        minWidth: 300,
        title: "Happiness",
        tag: emp.face ? faceImg(emp.face) + " " + bold(emp.face) : "",
        chipLines: [[tnt.tooltip.legendTable(["City", "Satisfaction", "Mood"], lines2)]],
        notes: [emp.n ? `The header face is the average mood of ${emp.n} town${emp.n > 1 ? "s" : ""}: ${counts}. ? = open that town's Town Hall once.` : "Open a Town Hall to see its mood. ? = not seen yet."],
        age: oldest || void 0
      });
    },
    // Dispatcher for the cells marked data-tooltip-section="cityinfo".
    cityInfoTip($el) {
      const what = $el.data("cityinfo"), cityId = $el.data("city-id") || $el.closest("tr").data("city-id");
      switch (what) {
        case "city":
          return tnt.tooltip.cityTip(cityId);
        case "population":
          return tnt.tooltip.populationTip(cityId);
        case "citizens":
          return tnt.tooltip.citizensTip(cityId);
        case "army":
          return tnt.tooltip.militaryTip(cityId, "army");
        case "navy":
          return tnt.tooltip.militaryTip(cityId, "navy");
        case "damage-army":
          return tnt.tooltip.damageTip(cityId, "army");
        case "damage-fleet":
          return tnt.tooltip.damageTip(cityId, "fleet");
        case "total":
          return tnt.tooltip.totalTip($el.data("total-res"));
        // built when hovered, not when the table is drawn: the order of the rows and the progress bars use the data and the time of the hover
        case "transport":
          return () => tnt.tooltip.transportTip(cityId);
        case "troopMoves":
        case "troopMovesArmy":
          return () => tnt.tooltip.transportTip(cityId, "army");
        case "troopMovesFleet":
          return () => tnt.tooltip.transportTip(cityId, "fleet");
        case "gold":
          return tnt.tooltip.goldTip(cityId);
        case "goldHeader":
          return tnt.tooltip.goldHeaderTip();
        case "happiness":
          return tnt.tooltip.happinessTip(cityId);
        case "happinessHeader":
          return tnt.tooltip.happinessHeaderTip();
        case "finances":
          return tnt.tooltip.financesTip();
        case "townHallHeader":
          return tnt.tooltip.townHallHeaderTip();
        default:
          if (typeof what === "string" && what.startsWith("unit:")) return tnt.tooltip.unitTip(what.slice(5));
          if (typeof what === "string" && what.startsWith("unitcell:")) return tnt.tooltip.unitCellTip(what.slice(9), String(cityId));
          return null;
      }
    }
  });

  // src/core/debug/debug.js
  if (true) (function() {
    const MAX_PROBLEMS = 60;
    const MAX_TRAIL = 40;
    const reports = /* @__PURE__ */ new Map();
    const probes = /* @__PURE__ */ new Map();
    const problems = [];
    const trail = [];
    let bar3 = null;
    const ts = () => (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8);
    const text2 = (v) => {
      if (typeof v === "string") return v;
      try {
        return JSON.stringify(v, null, 1);
      } catch (e) {
        return String(v);
      }
    };
    function addProblem(kind, msg) {
      problems.push(`${ts()} ${kind} ${msg}`);
      if (problems.length > MAX_PROBLEMS) problems.shift();
      render2();
    }
    function build() {
      const out = [`TNT report ${(/* @__PURE__ */ new Date()).toISOString()}`, `version ${tnt.version}`, `url ${location.href}`];
      probes.forEach((fn, topic) => {
        try {
          out.push(`
## ${topic}
${text2(fn())}`);
        } catch (e) {
          out.push(`
## ${topic}
probe failed: ${e && e.message}`);
        }
      });
      reports.forEach((data, topic) => out.push(`
## ${topic}
${text2(data)}`));
      out.push(`
## storage sizes
${storageText()}`);
      out.push(`
## slow TNT timers over 40 ms (${slow.length})
${slow.join("\n") || "none"}`);
      out.push(`
## problems (${problems.length})
${problems.join("\n") || "none"}`);
      out.push(`
## recent events (${trail.length})
${trail.join("\n") || "none"}`);
      return out.join("\n");
    }
    function copy() {
      const report = build();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(report).catch(() => fallbackCopy(report));
      } else {
        fallbackCopy(report);
      }
      if (bar3) {
        bar3.classList.add("tnt_debug_flash");
        setTimeout(() => bar3 && bar3.classList.remove("tnt_debug_flash"), 400);
      }
    }
    function fallbackCopy(report) {
      const el = $('<textarea style="position:absolute;left:-9999px;top:0;"></textarea>');
      $("body").append(el);
      el.val(report).select();
      document.execCommand("copy");
      el.remove();
    }
    const this_open = () => !!(tnt.debug && tnt.debug.state.storageOpen);
    function render2() {
      if (!bar3) return;
      const enabled = tnt.debug.state.enabled;
      bar3.style.display = enabled ? "flex" : "none";
      if (storageBox) storageBox.style.display = enabled && this_open() ? "block" : "none";
      const sb = bar3.querySelector(".tnt_debug_stbtn");
      if (sb) sb.classList.toggle("on", this_open());
      bar3.classList.toggle("tnt_debug_bad", problems.length > 0);
      bar3.querySelector(".tnt_debug_label").textContent = problems.length ? `Copy report (${problems.length} problems)` : "Copy report for Claude";
    }
    const kb = (n2) => n2 < 1024 ? `${n2} B` : n2 < 1048576 ? `${(n2 / 1024).toFixed(1)} KB` : `${(n2 / 1048576).toFixed(2)} MB`;
    const len = (v) => {
      try {
        return JSON.stringify(v === void 0 ? null : v).length;
      } catch (e) {
        return 0;
      }
    };
    function storageSizes() {
      const st = tnt.data && tnt.data.storage || {};
      const areas = Object.keys(st).map((k) => ({ name: k, size: len(st[k]), parts: st[k] && typeof st[k] === "object" && !Array.isArray(st[k]) ? Object.keys(st[k]).map((x) => ({ name: x, size: len(st[k][x]) })).sort((a, b) => b.size - a.size) : [] })).sort((a, b) => b.size - a.size);
      const keys = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          keys.push({ name: k, size: (localStorage.getItem(k) || "").length });
        }
      } catch (e) {
      }
      keys.sort((a, b) => b.size - a.size);
      return { areas, tnt: keys.filter((x) => /^tnt[:_]/.test(x.name)), all: keys.reduce((a, x) => a + x.size, 0) };
    }
    function storageText() {
      const z = storageSizes(), out = [`TNT data in the browser storage: ${kb(z.tnt.reduce((a, x) => a + x.size, 0))} of about 5 MB (all keys of this site: ${kb(z.all)})`];
      z.areas.forEach((a) => {
        out.push(`${a.name}: ${kb(a.size)}`);
        a.parts.filter((x) => x.size >= 1024).slice(0, 6).forEach((x) => out.push(`   ${a.name}.${x.name}: ${kb(x.size)}`));
      });
      out.push("browser keys: " + (z.tnt.map((x) => `${x.name} ${kb(x.size)}`).join(", ") || "none"));
      return out.join("\n");
    }
    const escH = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    const isObj = (v) => v && typeof v === "object";
    const preview = (v) => {
      const t = typeof v === "string" ? JSON.stringify(v) : (() => {
        try {
          return JSON.stringify(v);
        } catch (e) {
          return String(v);
        }
      })();
      return t == null ? String(v) : t.length > 70 ? t.slice(0, 70) + "..." : t;
    };
    function treeNode(name, value, path) {
      const size = len(value), kind = Array.isArray(value) ? `list of ${value.length}` : isObj(value) ? `${Object.keys(value).length} keys` : typeof value;
      const label = `<span class="tnt_tr_name">${escH(name)}</span> <span class="tnt_tr_size">${kb(size)}</span> <span class="tnt_tr_kind">${escH(kind)}</span>`;
      if (!isObj(value) || !Object.keys(value).length) return `<div class="tnt_tr_leaf">${label} <span class="tnt_tr_val">${escH(isObj(value) ? Array.isArray(value) ? "[]" : "{}" : preview(value))}</span></div>`;
      return `<details class="tnt_tr_node" data-path="${escH(path)}"><summary>${label}</summary><div class="tnt_tr_kids"></div></details>`;
    }
    function fillKids(det, value) {
      const kids = det.querySelector(".tnt_tr_kids");
      if (kids.dataset.done) return;
      kids.dataset.done = "1";
      const entries = Object.keys(value).map((k) => ({ k, v: value[k], n: len(value[k]) })).sort((a, b) => b.n - a.n || String(a.k).localeCompare(String(b.k), void 0, { numeric: true }));
      kids.innerHTML = entries.map((e, i) => treeNode(e.k, e.v, `${det.dataset.path}${e.k}`)).join("");
    }
    function valueAt(root, path) {
      return path.split("").slice(1).reduce((v, k) => v == null ? v : v[k], root);
    }
    function treeHtml(root, rootName) {
      return `<div class="tnt_tr_root" data-rootname="${escH(rootName)}">${Object.keys(root).map((k) => ({ k, v: root[k], n: len(root[k]) })).sort((a, b) => b.n - a.n).map((e) => treeNode(e.k, e.v, `${rootName}${e.k}`)).join("")}</div>`;
    }
    function browserKeys() {
      const out = {};
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          const raw2 = localStorage.getItem(k) || "";
          let v = raw2;
          if (/^\s*[\[{]/.test(raw2)) {
            try {
              v = JSON.parse(raw2);
              if (v && v.v != null && isObj(v.data) && /^tnt:/.test(k)) v = v.data;
            } catch (e) {
              v = raw2;
            }
          }
          out[k] = v;
        }
      } catch (e) {
      }
      return out;
    }
    let treeEl = null, treeTab = "data", treeData = null, treeKeys = null;
    function renderTree() {
      if (!treeEl) return;
      const st = tnt.data && tnt.data.storage || {};
      treeData = st;
      treeKeys = browserKeys();
      const all = treeTab === "data" ? st : treeKeys;
      const total = len(all);
      treeEl.innerHTML = `<div class="tnt_tr_head"><span class="tnt_tr_tab ${treeTab === "data" ? "on" : ""}" data-tab="data">TNT data</span><span class="tnt_tr_tab ${treeTab === "keys" ? "on" : ""}" data-tab="keys">Browser keys</span><span class="tnt_tr_total">${treeTab === "data" ? "tnt.data.storage" : "localStorage of this site"}: ${kb(total)}</span><span class="tnt_tr_btn" data-act="refresh">Refresh</span><span class="tnt_tr_btn" data-act="close">Close</span></div><div class="tnt_tr_body">${treeHtml(all, treeTab)}</div>`;
    }
    function openTree() {
      if (!treeEl) {
        treeEl = document.createElement("div");
        treeEl.id = "tntDebugTree";
        treeEl.className = "tnt_debug_tree";
        document.body.appendChild(treeEl);
        treeEl.addEventListener("click", (e) => {
          e.stopPropagation();
          const tab = e.target.closest("[data-tab]"), act = e.target.closest("[data-act]");
          if (tab) {
            treeTab = tab.dataset.tab;
            renderTree();
            return;
          }
          if (act) {
            if (act.dataset.act === "close") treeEl.style.display = "none";
            else renderTree();
          }
        });
        treeEl.addEventListener("toggle", (e) => {
          const det = e.target;
          if (!det.open || !det.classList || !det.classList.contains("tnt_tr_node")) return;
          const root = treeTab === "data" ? treeData : treeKeys, v = valueAt(root, det.dataset.path);
          if (isObj(v)) fillKids(det, v);
        }, true);
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && treeEl && treeEl.style.display !== "none") treeEl.style.display = "none";
        });
      }
      treeEl.style.display = "block";
      renderTree();
    }
    let storageBox = null;
    function renderStorage() {
      if (!storageBox) return;
      const z = storageSizes(), total = z.tnt.reduce((a, x) => a + x.size, 0), top = z.areas[0] ? z.areas[0].size || 1 : 1;
      const rows2 = z.areas.map((a) => `<tr title="${a.parts.filter((x) => x.size >= 1024).slice(0, 6).map((x) => `${x.name}: ${kb(x.size)}`).join("\n")}"><td>${a.name}</td><td class="r">${kb(a.size)}</td><td><i style="width:${Math.max(1, Math.round(a.size / top * 70))}px"></i></td></tr>`).join("");
      storageBox.innerHTML = `<b>Storage: ${kb(total)}</b> of about 5 MB <span class="tnt_debug_small">(click to refresh, hover a row for its biggest parts)</span> <span class="tnt_debug_link" data-tree="1">Full tree</span><table>${rows2}</table>`;
    }
    const slow = [];
    (function() {
      const orig = window.setTimeout;
      window.setTimeout = function(fn, ms, ...rest) {
        if (typeof fn !== "function") return orig.call(window, fn, ms, ...rest);
        const where = ((new Error().stack || "").split("\n")[2] || "").trim().replace(/^at /, "").slice(-90);
        return orig.call(window, function() {
          const t0 = performance.now();
          try {
            return fn.apply(this, arguments);
          } finally {
            const d = performance.now() - t0;
            if (d > 40) {
              slow.push(`${ts()} ${Math.round(d)} ms, created at ${where}`);
              if (slow.length > 30) slow.shift();
            }
          }
        }, ms, ...rest);
      };
    })();
    tnt.debug = {
      state: { enabled: true, storageOpen: false },
      init() {
        if (!document.getElementById("tntDebugBar")) {
          $("body").append('<div id="tntDebugBar" class="tnt_debug_bar"><button class="tnt_debug_stbtn" title="Show or hide the storage sizes box">Storage</button><span class="tnt_debug_label"></span><button class="tnt_debug_clear" title="Clear the collected problems and events">Clear</button></div>');
        }
        bar3 = document.getElementById("tntDebugBar");
        if (!document.getElementById("tntDebugStorage")) $("body").append('<div id="tntDebugStorage" class="tnt_debug_storage"></div>');
        storageBox = document.getElementById("tntDebugStorage");
        storageBox.addEventListener("click", (e) => {
          e.stopPropagation();
          if (e.target.closest("[data-tree]")) {
            openTree();
            return;
          }
          renderStorage();
        });
        setTimeout(renderStorage, 8e3);
        setInterval(renderStorage, 6e4);
        bar3.addEventListener("click", (e) => {
          e.stopPropagation();
          if (e.target.closest(".tnt_debug_stbtn")) {
            tnt.debug.setStorageOpen(!tnt.debug.state.storageOpen);
            return;
          }
          if (e.target.closest(".tnt_debug_clear")) {
            problems.length = 0;
            trail.length = 0;
            render2();
            return;
          }
          copy();
        });
        window.addEventListener("error", (e) => addProblem("uncaught", `${e.message} (${(e.filename || "").split("/").pop()}:${e.lineno})`));
        window.addEventListener("unhandledrejection", (e) => addProblem("rejection", String(e.reason && e.reason.stack || e.reason)));
        render2();
        return this;
      },
      // init runs before storage is loaded: re-read the saved on/off setting afterwards
      applySettings() {
        const raw2 = tnt.settings.get("debug", { enable: true });
        this.state.enabled = raw2.enable === void 0 ? true : !!raw2.enable;
        this.state.storageOpen = !!raw2.storageOpen;
        render2();
        renderStorage();
      },
      setEnabled(enabled) {
        this.state.enabled = !!enabled;
        tnt.settings.set("debug", { enable: this.state.enabled, storageOpen: !!this.state.storageOpen });
        render2();
      },
      // the Storage button in the report bar: show or hide the storage sizes box (remembered)
      setStorageOpen(open) {
        this.state.storageOpen = !!open;
        tnt.settings.set("debug", { enable: this.state.enabled, storageOpen: this.state.storageOpen });
        if (open) renderStorage();
        else if (treeEl) treeEl.style.display = "none";
        render2();
      },
      report(topic, data) {
        reports.set(String(topic), data);
      },
      probe(topic, fn) {
        probes.set(String(topic), fn);
      },
      trail(msg) {
        trail.push(`${ts()} ${msg}`);
        if (trail.length > MAX_TRAIL) trail.shift();
      },
      build,
      copy,
      slowTimers: () => slow.slice(),
      // the old logging calls: only real problems are kept
      warn(msg) {
        addProblem("warn", text2(msg));
      },
      error(msg) {
        addProblem("error", text2(msg));
      },
      info() {
      },
      dir() {
      },
      clear() {
        problems.length = 0;
        trail.length = 0;
        render2();
      },
      log(msg, level) {
        const l = typeof level === "string" ? level.toLowerCase() : level;
        if (l === "error" || l === 1) this.error(msg);
        else if (l === "warn") this.warn(msg);
      }
    };
  })();

  // src/core/start/start.js
  $(document).ready(() => tnt.core.init());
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
body[data-tnt] .tnt_view_buttons span {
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
body[data-tnt] .tnt_view_buttons span:hover {
    background: linear-gradient(135deg, #F0E4B6 0%, #E6D3A3 50%, #D2B48C 100%);
    transform: translateY(-1px) scale(1.05);
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.4);
    border-color: #654321;
}

body[data-tnt] .tnt_left_buttons span:active,
body[data-tnt] .tnt_right_buttons span:active,
body[data-tnt] .tnt_view_buttons span:active {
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

/* External controls remain visible and positioned in minimized state */
body[data-tnt] #tnt_info_resources.minimized .tnt_external_controls,
body[data-tnt] #tnt_info_buildings.minimized .tnt_external_controls {
    position: absolute !important;
    top: 2px !important;
    left: 2px !important;
    width: 116px !important;
    height: 18px !important;
    z-index: 1000 !important;
    pointer-events: none !important;
    padding: 0 !important;
    box-sizing: border-box !important;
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

/* Config mode (gear button in the City header of the resource and buildings tables) */
body[data-tnt] .tnt_gear { cursor: pointer; margin-right: 4px; opacity: .6; font-size: 14px; }
body[data-tnt] .tnt_gear:hover, body[data-tnt] .tnt_gear.tnt_gear_on { opacity: 1; color: #b05000; }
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
