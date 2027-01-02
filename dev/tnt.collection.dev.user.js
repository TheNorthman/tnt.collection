// ==UserScript==
// @name         TNT Collection (dev)
// @version      3.7.0-dev.24
// @namespace    https://github.com/TheNorthman/tnt.collection/claude
// @author       Ronny
// @description  TNT Collection Tools for Ikariam
// @license      MIT
// @include      http*s*.ikariam.*/*
// @exclude      http*support*.ikariam.*/*
// @require      https://code.jquery.com/jquery-1.12.4.min.js
// @require      https://raw.githubusercontent.com/TheNorthman/tnt.collection/claude.ai/dev/tnt.collection.core.dev.js?v=3.7.0-dev.24
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_log
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      api.ika-map.com
// @connect      www.ika-map.com
// @downloadURL  https://raw.githubusercontent.com/TheNorthman/tnt.collection/claude.ai/dev/tnt.collection.dev.user.js
// @updateURL    https://raw.githubusercontent.com/TheNorthman/tnt.collection/claude.ai/dev/tnt.collection.dev.user.js
// @homepageURL  https://github.com/TheNorthman/tnt.collection
// @supportURL   https://github.com/TheNorthman/tnt.collection/issues
// ==/UserScript==


if (typeof tntCoreLib !== 'undefined' && tntCoreLib.version === "3.7.0-dev.24") {
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // tnt-lib:core/console.js
  var require_console = __commonJS({
    "tnt-lib:core/console.js"(exports, module) {
      module.exports = tntCoreLib.files["core/console.js"];
    }
  });

  // tnt-lib:core/templates.js
  var require_templates = __commonJS({
    "tnt-lib:core/templates.js"(exports, module) {
      module.exports = tntCoreLib.files["core/templates.js"];
    }
  });

  // tnt-lib:core/tnt.js
  var require_tnt = __commonJS({
    "tnt-lib:core/tnt.js"(exports, module) {
      module.exports = tntCoreLib.files["core/tnt.js"];
    }
  });

  // tnt-lib:core/settings.js
  var require_settings = __commonJS({
    "tnt-lib:core/settings.js"(exports, module) {
      module.exports = tntCoreLib.files["core/settings.js"];
    }
  });

  // tnt-lib:core/data.js
  var require_data = __commonJS({
    "tnt-lib:core/data.js"(exports, module) {
      module.exports = tntCoreLib.files["core/data.js"];
    }
  });

  // tnt-lib:core/bootstrap.js
  var require_bootstrap = __commonJS({
    "tnt-lib:core/bootstrap.js"(exports, module) {
      module.exports = tntCoreLib.files["core/bootstrap.js"];
    }
  });

  // tnt-lib:core/storage.js
  var require_storage = __commonJS({
    "tnt-lib:core/storage.js"(exports, module) {
      module.exports = tntCoreLib.files["core/storage.js"];
    }
  });

  // tnt-lib:core/debug-wrapper.js
  var require_debug_wrapper = __commonJS({
    "tnt-lib:core/debug-wrapper.js"(exports, module) {
      module.exports = tntCoreLib.files["core/debug-wrapper.js"];
    }
  });

  // tnt-lib:core/registry.js
  var require_registry = __commonJS({
    "tnt-lib:core/registry.js"(exports, module) {
      module.exports = tntCoreLib.files["core/registry.js"];
    }
  });

  // tnt-lib:core/options-ui.js
  var require_options_ui = __commonJS({
    "tnt-lib:core/options-ui.js"(exports, module) {
      module.exports = tntCoreLib.files["core/options-ui.js"];
    }
  });

  // tnt-lib:core/bus.js
  var require_bus = __commonJS({
    "tnt-lib:core/bus.js"(exports, module) {
      module.exports = tntCoreLib.files["core/bus.js"];
    }
  });

  // tnt-lib:core/store.js
  var require_store = __commonJS({
    "tnt-lib:core/store.js"(exports, module) {
      module.exports = tntCoreLib.files["core/store.js"];
    }
  });

  // tnt-lib:core/modules.js
  var require_modules = __commonJS({
    "tnt-lib:core/modules.js"(exports, module) {
      module.exports = tntCoreLib.files["core/modules.js"];
    }
  });

  // tnt-lib:shared/util.js
  var require_util = __commonJS({
    "tnt-lib:shared/util.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/util.js"];
    }
  });

  // tnt-lib:ikariam/static/buildings.js
  var require_buildings = __commonJS({
    "tnt-lib:ikariam/static/buildings.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/static/buildings.js"];
    }
  });

  // tnt-lib:ikariam/hook.js
  var require_hook = __commonJS({
    "tnt-lib:ikariam/hook.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/hook.js"];
    }
  });

  // tnt-lib:ikariam/normalize.js
  var require_normalize = __commonJS({
    "tnt-lib:ikariam/normalize.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/normalize.js"];
    }
  });

  // tnt-lib:ikariam/observer.js
  var require_observer = __commonJS({
    "tnt-lib:ikariam/observer.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/observer.js"];
    }
  });

  // tnt-lib:ikariam/hook-observe.js
  var require_hook_observe = __commonJS({
    "tnt-lib:ikariam/hook-observe.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/hook-observe.js"];
    }
  });

  // tnt-lib:ikariam/get.js
  var require_get = __commonJS({
    "tnt-lib:ikariam/get.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/get.js"];
    }
  });

  // tnt-lib:ikariam/do.js
  var require_do = __commonJS({
    "tnt-lib:ikariam/do.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/do.js"];
    }
  });

  // tnt-lib:shared/premiumBanner.js
  var require_premiumBanner = __commonJS({
    "tnt-lib:shared/premiumBanner.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/premiumBanner.js"];
    }
  });

  // tnt-lib:shared/youtubeMute.js
  var require_youtubeMute = __commonJS({
    "tnt-lib:shared/youtubeMute.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/youtubeMute.js"];
    }
  });

  // tnt-lib:ikariam/queueView.js
  var require_queueView = __commonJS({
    "tnt-lib:ikariam/queueView.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/queueView.js"];
    }
  });

  // tnt-lib:shared/incoming.js
  var require_incoming = __commonJS({
    "tnt-lib:shared/incoming.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/incoming.js"];
    }
  });

  // tnt-lib:shared/troopLedger.js
  var require_troopLedger = __commonJS({
    "tnt-lib:shared/troopLedger.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/troopLedger.js"];
    }
  });

  // tnt-lib:shared/ownedUnits.js
  var require_ownedUnits = __commonJS({
    "tnt-lib:shared/ownedUnits.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/ownedUnits.js"];
    }
  });

  // tnt-lib:shared/trainingQueue.js
  var require_trainingQueue = __commonJS({
    "tnt-lib:shared/trainingQueue.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/trainingQueue.js"];
    }
  });

  // tnt-lib:ikariam/troopView.js
  var require_troopView = __commonJS({
    "tnt-lib:ikariam/troopView.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/troopView.js"];
    }
  });

  // tnt-lib:shared/donationShare.js
  var require_donationShare = __commonJS({
    "tnt-lib:shared/donationShare.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/donationShare.js"];
    }
  });

  // tnt-lib:shared/advisorAlerts.js
  var require_advisorAlerts = __commonJS({
    "tnt-lib:shared/advisorAlerts.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/advisorAlerts.js"];
    }
  });

  // tnt-lib:ikariam/advisorView.js
  var require_advisorView = __commonJS({
    "tnt-lib:ikariam/advisorView.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/advisorView.js"];
    }
  });

  // tnt-lib:shared/savedMessages.js
  var require_savedMessages = __commonJS({
    "tnt-lib:shared/savedMessages.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/savedMessages.js"];
    }
  });

  // tnt-lib:ikariam/highscoreView.js
  var require_highscoreView = __commonJS({
    "tnt-lib:ikariam/highscoreView.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/highscoreView.js"];
    }
  });

  // tnt-lib:shared/tipFormat.js
  var require_tipFormat = __commonJS({
    "tnt-lib:shared/tipFormat.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/tipFormat.js"];
    }
  });

  // tnt-lib:shared/intel.js
  var require_intel = __commonJS({
    "tnt-lib:shared/intel.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/intel.js"];
    }
  });

  // tnt-lib:shared/ikaMap.js
  var require_ikaMap = __commonJS({
    "tnt-lib:shared/ikaMap.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/ikaMap.js"];
    }
  });

  // tnt-lib:shared/mapBox.js
  var require_mapBox = __commonJS({
    "tnt-lib:shared/mapBox.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/mapBox.js"];
    }
  });

  // tnt-lib:shared/battles.js
  var require_battles = __commonJS({
    "tnt-lib:shared/battles.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/battles.js"];
    }
  });

  // tnt-lib:shared/spyTarget.js
  var require_spyTarget = __commonJS({
    "tnt-lib:shared/spyTarget.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/spyTarget.js"];
    }
  });

  // tnt-lib:shared/icons.js
  var require_icons = __commonJS({
    "tnt-lib:shared/icons.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/icons.js"];
    }
  });

  // tnt-lib:shared/battleGrid.js
  var require_battleGrid = __commonJS({
    "tnt-lib:shared/battleGrid.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/battleGrid.js"];
    }
  });

  // tnt-lib:ikariam/spyView.js
  var require_spyView = __commonJS({
    "tnt-lib:ikariam/spyView.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/spyView.js"];
    }
  });

  // tnt-lib:ikariam/static/units.js
  var require_units = __commonJS({
    "tnt-lib:ikariam/static/units.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/static/units.js"];
    }
  });

  // tnt-lib:shared/buildingInfo.js
  var require_buildingInfo = __commonJS({
    "tnt-lib:shared/buildingInfo.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/buildingInfo.js"];
    }
  });

  // tnt-lib:shared/playerTrack.js
  var require_playerTrack = __commonJS({
    "tnt-lib:shared/playerTrack.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/playerTrack.js"];
    }
  });

  // tnt-lib:shared/withFacts.js
  var require_withFacts = __commonJS({
    "tnt-lib:shared/withFacts.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/withFacts.js"];
    }
  });

  // tnt-lib:shared/buildingList.js
  var require_buildingList = __commonJS({
    "tnt-lib:shared/buildingList.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/buildingList.js"];
    }
  });

  // tnt-lib:ikariam/troopStore.js
  var require_troopStore = __commonJS({
    "tnt-lib:ikariam/troopStore.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/troopStore.js"];
    }
  });

  // tnt-lib:shared/construction.js
  var require_construction = __commonJS({
    "tnt-lib:shared/construction.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/construction.js"];
    }
  });

  // tnt-lib:shared/buildingCosts.js
  var require_buildingCosts = __commonJS({
    "tnt-lib:shared/buildingCosts.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/buildingCosts.js"];
    }
  });

  // tnt-lib:shared/damage.js
  var require_damage = __commonJS({
    "tnt-lib:shared/damage.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/damage.js"];
    }
  });

  // tnt-lib:shared/unitAvailability.js
  var require_unitAvailability = __commonJS({
    "tnt-lib:shared/unitAvailability.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/unitAvailability.js"];
    }
  });

  // tnt-lib:ikariam/static/unitStats.js
  var require_unitStats = __commonJS({
    "tnt-lib:ikariam/static/unitStats.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/static/unitStats.js"];
    }
  });

  // tnt-lib:shared/resourceInfo.js
  var require_resourceInfo = __commonJS({
    "tnt-lib:shared/resourceInfo.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/resourceInfo.js"];
    }
  });

  // tnt-lib:modules/resourceOverview/groupOrder.js
  var require_groupOrder = __commonJS({
    "tnt-lib:modules/resourceOverview/groupOrder.js"(exports, module) {
      module.exports = tntCoreLib.files["modules/resourceOverview/groupOrder.js"];
    }
  });

  // tnt-lib:shared/fullForce.js
  var require_fullForce = __commonJS({
    "tnt-lib:shared/fullForce.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/fullForce.js"];
    }
  });

  // tnt-lib:shared/mood.js
  var require_mood = __commonJS({
    "tnt-lib:shared/mood.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/mood.js"];
    }
  });

  // tnt-lib:shared/abroad.js
  var require_abroad = __commonJS({
    "tnt-lib:shared/abroad.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/abroad.js"];
    }
  });

  // tnt-lib:shared/townGood.js
  var require_townGood = __commonJS({
    "tnt-lib:shared/townGood.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/townGood.js"];
    }
  });

  // tnt-lib:shared/buildPlan.js
  var require_buildPlan = __commonJS({
    "tnt-lib:shared/buildPlan.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/buildPlan.js"];
    }
  });

  // tnt-lib:shared/wineLevel.js
  var require_wineLevel = __commonJS({
    "tnt-lib:shared/wineLevel.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/wineLevel.js"];
    }
  });

  // tnt-lib:shared/queueOrder.js
  var require_queueOrder = __commonJS({
    "tnt-lib:shared/queueOrder.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/queueOrder.js"];
    }
  });

  // tnt-lib:shared/shipMath.js
  var require_shipMath = __commonJS({
    "tnt-lib:shared/shipMath.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/shipMath.js"];
    }
  });

  // tnt-lib:shared/cityFacts.js
  var require_cityFacts = __commonJS({
    "tnt-lib:shared/cityFacts.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/cityFacts.js"];
    }
  });

  // tnt-lib:ikariam/transport.js
  var require_transport = __commonJS({
    "tnt-lib:ikariam/transport.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/transport.js"];
    }
  });

  // tnt-lib:ikariam/worldView.js
  var require_worldView = __commonJS({
    "tnt-lib:ikariam/worldView.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/worldView.js"];
    }
  });

  // tnt-lib:ikariam/islandView.js
  var require_islandView = __commonJS({
    "tnt-lib:ikariam/islandView.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/islandView.js"];
    }
  });

  // tnt-lib:shared/armyMap.js
  var require_armyMap = __commonJS({
    "tnt-lib:shared/armyMap.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/armyMap.js"];
    }
  });

  // tnt-lib:ikariam/mission.js
  var require_mission = __commonJS({
    "tnt-lib:ikariam/mission.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/mission.js"];
    }
  });

  // tnt-lib:shared/cityOrder.js
  var require_cityOrder = __commonJS({
    "tnt-lib:shared/cityOrder.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/cityOrder.js"];
    }
  });

  // tnt-lib:shared/townNames.js
  var require_townNames = __commonJS({
    "tnt-lib:shared/townNames.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/townNames.js"];
    }
  });

  // tnt-lib:shared/godBonus.js
  var require_godBonus = __commonJS({
    "tnt-lib:shared/godBonus.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/godBonus.js"];
    }
  });

  // tnt-lib:shared/tipPosition.js
  var require_tipPosition = __commonJS({
    "tnt-lib:shared/tipPosition.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/tipPosition.js"];
    }
  });

  // tnt-lib:ikariam/static/research.js
  var require_research = __commonJS({
    "tnt-lib:ikariam/static/research.js"(exports, module) {
      module.exports = tntCoreLib.files["ikariam/static/research.js"];
    }
  });

  // tnt-lib:shared/researchPlan.js
  var require_researchPlan = __commonJS({
    "tnt-lib:shared/researchPlan.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/researchPlan.js"];
    }
  });

  // tnt-lib:shared/growth.js
  var require_growth = __commonJS({
    "tnt-lib:shared/growth.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/growth.js"];
    }
  });

  // tnt-lib:shared/battleSim.js
  var require_battleSim = __commonJS({
    "tnt-lib:shared/battleSim.js"(exports, module) {
      module.exports = tntCoreLib.files["shared/battleSim.js"];
    }
  });

  // tnt-lib:core/debug/perf.js
  var require_perf = __commonJS({
    "tnt-lib:core/debug/perf.js"(exports, module) {
      module.exports = tntCoreLib.files["core/debug/perf.js"];
    }
  });

  // src/main.js
  var import_console = __toESM(require_console());
  var import_templates4 = __toESM(require_templates());
  var import_tnt27 = __toESM(require_tnt());
  var import_settings = __toESM(require_settings());
  var import_data = __toESM(require_data());
  var import_bootstrap = __toESM(require_bootstrap());
  var import_storage = __toESM(require_storage());
  var import_debug_wrapper = __toESM(require_debug_wrapper());
  var import_registry = __toESM(require_registry());
  var import_options_ui = __toESM(require_options_ui());
  var import_bus = __toESM(require_bus());
  var import_store = __toESM(require_store());
  var import_modules = __toESM(require_modules());
  var import_util = __toESM(require_util());
  var import_buildings8 = __toESM(require_buildings());
  var import_hook = __toESM(require_hook());
  var import_normalize = __toESM(require_normalize());
  var import_observer = __toESM(require_observer());
  var import_hook_observe = __toESM(require_hook_observe());
  var import_get = __toESM(require_get());
  var import_do = __toESM(require_do());

  // src/modules/uiTweaks/uiTweaks.js
  var import_tnt = __toESM(require_tnt());
  var import_premiumBanner = __toESM(require_premiumBanner());
  var import_youtubeMute = __toESM(require_youtubeMute());
  import_tnt.tnt.all = function() {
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
    (0, import_youtubeMute.watchYoutubeEmbeds)(settings.muteCinema);
    if (settings.removePremiumOffers) {
      $(".premiumOfferBox").hide();
      (0, import_premiumBanner.hidePremiumBanners)(document);
    }
  };
  import_tnt.tnt.city = function() {
    import_tnt.tnt.ui.applyUIModifications();
    import_tnt.tnt.utils.applyLayoutDirectly();
  };
  import_tnt.tnt.ui.applyUIModifications = function() {
    const settings = import_tnt.tnt.settings.getFeatureSettings();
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

  // src/modules/viewTweaks/viewTweaks.js
  var import_queueView = __toESM(require_queueView());
  var import_incoming = __toESM(require_incoming());
  var import_troopLedger = __toESM(require_troopLedger());
  var import_ownedUnits = __toESM(require_ownedUnits());
  var import_trainingQueue = __toESM(require_trainingQueue());
  var import_troopView = __toESM(require_troopView());
  var import_tnt4 = __toESM(require_tnt());

  // src/modules/viewTweaks/donationBars.js
  var import_tnt2 = __toESM(require_tnt());
  var import_donationShare = __toESM(require_donationShare());
  var observer = null;
  function decorateDonations(root = document) {
    const cells = [...root.querySelectorAll("tr.avatar td.ownerDonation")];
    if (!cells.length) return;
    const rows = cells.map((td) => ({ td, donated: Number(String(td.firstChild?.textContent ?? td.textContent).replace(/\D/g, "")) || 0, own: /\bown\b/.test(td.parentElement.className) }));
    const shares = (0, import_donationShare.donationShares)(rows);
    rows.forEach((r, i) => {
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
      box2.title = `${(0, import_donationShare.formatShare)(shares[i])} of all donations on this island`;
      box2.textContent = (0, import_donationShare.formatShare)(shares[i]);
    });
    [...new Set(rows.map((r) => r.td.closest("table")).filter(Boolean))].forEach((table) => {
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
    if (observer || typeof MutationObserver === "undefined" || typeof document === "undefined") return;
    let timer3 = null;
    observer = new MutationObserver(() => {
      if (timer3) return;
      timer3 = setTimeout(() => {
        timer3 = null;
        try {
          decorateDonations();
        } catch (e) {
          import_tnt2.tnt.core.debug.warn(`[TNT] donation bars failed: ${e.message}`, 1);
        }
      }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // src/modules/resourceOverview/refresh.js
  var import_tnt3 = __toESM(require_tnt());
  var timer = null;
  var drawnAtChange = 0;
  function drawSoon() {
    drawnAtChange = import_tnt3.tnt.dataCollector.drawn;
    if (timer !== null) return;
    timer = setTimeout(() => {
      timer = null;
      if (import_tnt3.tnt.dataCollector.drawn === drawnAtChange) try {
        import_tnt3.tnt.dataCollector.show();
      } catch (e) {
        import_tnt3.tnt.core.debug?.warn?.(`[TNT] tables not drawn: ${e && e.message}`, 1);
      }
    }, 0);
  }
  import_tnt3.tnt.core.bus.on("ikariam:city.changed", () => drawSoon());
  import_tnt3.tnt.core.bus.on("ikariam:data.changed", (e) => {
    const abroad = (e.payload.fields || []).some((f) => f.startsWith("abroad.") || f.startsWith("foreign."));
    if ((abroad || import_tnt3.tnt.ikariam.get.city.own(e.payload.cityId)) && !e.payload.batch) drawSoon();
  });

  // src/modules/viewTweaks/viewTweaks.js
  var debug = (msg, level) => import_tnt4.tnt.core.debug.log(msg, level);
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
      if (import_tnt4.tnt.settings.get("merchantNavyExpandAll", true)) expandIfPresent();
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
    (import_tnt4.tnt.ikariam.get.city.list() || []).filter((c) => c.own).forEach((c) => {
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
      const list2 = box2.id ? document.getElementById(`dropDown_${box2.id}`) : null;
      if (list2) list2.querySelectorAll("li a").forEach(mark);
    });
  }
  function watchShrine() {
    decorateShrine();
    if (shrineObserver || typeof MutationObserver === "undefined") return;
    let timer3 = null;
    shrineObserver = new MutationObserver(() => {
      if (timer3) return;
      timer3 = setTimeout(() => {
        timer3 = null;
        try {
          decorateShrine();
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
  var PROBE_VIEWS = ["tradingPost", "branchOffice", "branchOfficeOwnOffers", "temple", "blackMarket", "embassy", "cinema", "barracks", "shipyard"];
  var editTroops = (fn) => import_tnt4.tnt.ikariam.troopStore.edit(import_tnt4.tnt.ikariam.get.city.ownIds(), fn);
  function bookTownNews(at) {
    var _a;
    const news = import_tnt4.tnt.ikariam.get.player.townNews();
    if (!news) return;
    const rows = (k) => news[k] && news[k].observedAt >= at ? JSON.parse(JSON.stringify(news[k].items)) : [];
    const off = news.serverOffsetMs, rep = (o) => import_tnt4.tnt.debug?.report?.("troops: town news read", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), ...o });
    const bonuses = rows("bonuses");
    if (bonuses.length && off !== null) {
      let saved2 = false;
      const ad = (_a = import_tnt4.tnt.data.storage).adVideo || (_a.adVideo = {});
      for (const b of bonuses) {
        const startAt = Date.UTC(b.y, b.mo - 1, b.d, b.h, b.mi) - off, cur = ad[b.kind];
        if (cur && cur.startAt >= startAt) continue;
        ad[b.kind] = { pct: b.pct, startAt, endAt: startAt + b.hours * 36e5, town: b.cityId };
        saved2 = true;
      }
      if (saved2) {
        import_tnt4.tnt.core.storage.save();
        try {
          import_tnt4.tnt.dataCollector.show();
        } catch (err) {
        }
      }
      import_tnt4.tnt.debug?.report?.("cinetheatre: bonuses from town news", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), rows: bonuses.length, stored: import_tnt4.tnt.data.storage.adVideo });
    }
    const occ = rows("occupations");
    if (occ.length) {
      import_tnt4.tnt.core.bus.emit("townNews:occupations", { items: occ }, "viewTweaks");
      import_tnt4.tnt.debug?.report?.("town news: occupations", { rows: occ.length, first: occ[0] });
    }
    const items = rows("production");
    if (!items.length) {
      rep({ note: "no unit production rows" });
      return;
    }
    if (off === null) {
      rep({ items: items.length, note: "server clock not found, nothing booked" });
      return;
    }
    const st = import_tnt4.tnt.data.storage, ledger2 = st.troopLedger || (st.troopLedger = { done: {}, entries: [] });
    const log = [];
    const did = editTroops((towns3) => (0, import_troopLedger.bookNews)(items, ledger2, towns3, off, Date.now(), log, st.training || {}));
    const past = import_tnt4.tnt.data.storage.newsLog = [...import_tnt4.tnt.data.storage.newsLog || [], ...log.filter((x) => x.why !== "already handled before")].slice(-60);
    rep({ offsetH: off / 36e5, rows: items.length, decisions: log, earlier: past });
    if (did) {
      import_tnt4.tnt.core.storage.save();
      try {
        import_tnt4.tnt.dataCollector.show();
      } catch (err) {
      }
      import_tnt4.tnt.debug?.report?.("troops: town news booked", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), offsetH: off / 36e5, entries: ledger2.entries.slice(-6) });
    }
  }
  function applyViewTweaks(view) {
    debug(`view tweaks for ${view}`, 3);
    import_tnt4.tnt.debug?.report?.("views: last view tweaks", { view, at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8) });
    if (import_tnt4.tnt.debug?.report && PROBE_VIEWS.includes(view)) setTimeout(() => {
      const box2 = document.getElementById("mainview") || document.querySelector(".dialog, #container");
      const text = (box2?.innerText || "").replace(/\s+/g, " ").trim();
      import_tnt4.tnt.debug.report(`view: ${view}`, { text: text.slice(0, 1500), html: (box2?.innerHTML || "").replace(/\s+/g, " ").slice(0, 2500) });
    }, 600);
    if (view === "shrineOfOlympus") watchShrine();
    else unwatchShrine();
    switch (view) {
      case "townHall":
        if (import_tnt4.tnt.ikariam.get.city.core()?.isCapital === false && $("#sidebarWidget .indicator").length > 1) {
          $("#sidebarWidget .indicator").last().trigger("click");
        }
        break;
      case "tradeAdvisor":
        $("#tradeAdvisor").children("div.contentBox01h").eq(1).hide();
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
          const freeTransporters = import_tnt4.tnt.ikariam.get.military.transporters()?.free ?? 0;
          $("#extraTransporter").val(freeTransporters);
          $("#selectArmy .assignUnits .setMin").on("click", function() {
            if (parseInt($("#extraTransporter").val()) === 0) $("#extraTransporter").val(freeTransporters);
          });
        }, 1200);
        break;
    }
  }
  function applyBackgroundTweaks(view) {
    if (view === "city") import_tnt4.tnt.ui.applyUIModifications();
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
          const freeTransporters = import_tnt4.tnt.ikariam.get.military.transporters()?.free ?? 0;
          $("#extraTransporter").val(freeTransporters);
        }, 1500);
        break;
      case "tradeAdvisor":
        debug("tradeAdvisor", 3);
        break;
    }
  }
  import_tnt4.tnt.debug?.probe?.("workshop: stored", () => ({ stored: import_tnt4.tnt.data.storage.workshop || null, mainviewHasLinks: !!document.getElementById("mainview")?.innerHTML.includes("StartWorkshopUpgrade") }));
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
          import_tnt4.tnt.core.debug.warn(`[TNT] viewTweaks ${what} failed: ${e && e.message}`, 1);
        }
      };
      const onView = (e) => {
        if (e.payload.initial) return;
        debug(`changeView (view: ${e.payload.view})`, 3);
        guard("layout", () => {
          if (e.payload.view === "city") import_tnt4.tnt.utils.applyLayoutDirectly();
        });
        import_tnt4.tnt.core.notification.check();
        guard("view tweaks", () => applyViewTweaks(e.payload.view));
        guard("tnt.all", () => import_tnt4.tnt.all());
        ctx.bus.emit("viewTweaks:applied", { view: e.payload.view });
      };
      ctx.bus.on("ikariam:finances.seen", (e) => {
        const d = e && e.payload;
        if (!d || !Number.isFinite(d.army) || !Number.isFinite(d.fleet)) return;
        import_tnt4.tnt.data.storage.upkeepDiscount = { army: d.army, fleet: d.fleet, seenAt: Date.now() };
        import_tnt4.tnt.core.storage.save();
      });
      const loadEndReads = /* @__PURE__ */ new Set();
      ctx.bus.on("ikariam:fleet.seen", (e) => guard("fleet", () => {
        const prevMv = import_tnt4.tnt.data.storage.movements;
        import_tnt4.tnt.data.storage.fleetRoutes = (0, import_incoming.learnRoutes)(import_tnt4.tnt.data.storage.fleetRoutes, e.payload.fleets, Date.now() - (import_tnt4.tnt.ikariam?.lastSendAt || 0) < 2e4, prevMv && prevMv.v === import_incoming.MOVEMENTS_VERSION ? prevMv.fleets : []);
        e.payload.fleets.forEach((f) => {
          if (!f.loading || !f.eventId || !(f.endsIn > 0) || f.endsIn > 3600 || loadEndReads.has(f.eventId)) return;
          loadEndReads.add(f.eventId);
          setTimeout(() => {
            Promise.resolve(import_tnt4.tnt.ikariam?.do?.fleet?.refresh?.()).catch(() => false);
          }, (f.endsIn + 3) * 1e3);
        });
        import_tnt4.tnt.data.storage.movements = (0, import_incoming.toMovements)(e.payload);
        import_tnt4.tnt.core.storage.save();
        try {
          import_tnt4.tnt.dataCollector.show();
        } catch (err) {
        }
        import_tnt4.tnt.debug?.report?.("movements: last fleet.seen", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), source: e.payload.source, fleets: e.payload.fleets.length, first: e.payload.fleets[0] || null, troopSample: e.payload.fleets.find((f) => f.troops) || null });
      }));
      const troopLoadReads = /* @__PURE__ */ new Set();
      const routeKey4 = (ev) => `${ev.from?.id}>${ev.to?.id}|${ev.type}`;
      const classesOf = (ev) => [...new Set([...ev.units || [], ...ev.ships || []].map((x) => x.css).filter(Boolean))].sort();
      const startOf = (ev, prev, now) => {
        var _a, _b;
        if (prev?.startAt) return prev.startAt;
        if (ev.loading) return null;
        if (prev?.loading && Number.isFinite(prev.loadEndsAt)) {
          const cl0 = classesOf(ev), arrive0 = Number.isFinite(ev.inSec) ? now + ev.inSec * 1e3 : null;
          if (cl0.length && arrive0 && arrive0 > prev.loadEndsAt && now - prev.loadEndsAt < 45e3) {
            const routes0 = (_a = import_tnt4.tnt.data.storage).troopRoutes || (_a.troopRoutes = {}), rk0 = routeKey4(ev);
            const rec0 = routes0[rk0] && typeof routes0[rk0] === "object" ? routes0[rk0] : routes0[rk0] = {};
            rec0[cl0.join("+")] = Math.round((arrive0 - prev.loadEndsAt) / 1e3);
            return prev.loadEndsAt;
          }
        }
        const arrive = Number.isFinite(ev.inSec) ? now + ev.inSec * 1e3 : null, routes = (_b = import_tnt4.tnt.data.storage).troopRoutes || (_b.troopRoutes = {});
        const cl = classesOf(ev), rk2 = routeKey4(ev), rec = routes[rk2] && typeof routes[rk2] === "object" ? routes[rk2] : routes[rk2] = {};
        const o = Number(import_tnt4.tnt.ikariam?.lastOrderAt) || 0;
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
        import_tnt4.tnt.debug?.report?.("troops: raw movement entries (start time? progress?)", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), sample: e.payload.rawSample || null });
        const old = new Map((import_tnt4.tnt.data.storage.troopMoves?.events || []).map((ev) => [ev.id, ev]));
        const journeyOf = (ev) => {
          const rec = import_tnt4.tnt.data.storage.troopRoutes?.[routeKey4(ev)], cl = classesOf(ev);
          if (!rec || typeof rec !== "object" || !cl.length) return 0;
          return rec[cl.join("+")] || (cl.every((c) => rec[c] > 0) ? Math.max(...cl.map((c) => rec[c])) : 0);
        };
        const estimateOf = (ev) => (0, import_troopView.estimateTroopJourney)(import_tnt4.tnt.data.storage.troopRoutes, import_tnt4.tnt.ikariam.get.city.own(), ev.from?.id, ev.to?.id, classesOf(ev));
        import_tnt4.tnt.data.storage.troopMoves = { v: 1, seenAt: now, events: e.payload.events.map((ev) => {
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
        import_tnt4.tnt.core.storage.save();
        for (const ev of import_tnt4.tnt.data.storage.troopMoves.events) {
          if (!ev.loading || !ev.id || !(ev.inSec > 0) || ev.inSec > 3600 || troopLoadReads.has(ev.id)) continue;
          troopLoadReads.add(ev.id);
          setTimeout(() => {
            Promise.resolve(import_tnt4.tnt.ikariam?.do?.troops?.refresh?.()).catch(() => false);
          }, (ev.inSec + 3) * 1e3);
        }
        const st = import_tnt4.tnt.data.storage, ledger2 = st.troopLedger || (st.troopLedger = { done: {}, entries: [] });
        if (editTroops((towns3) => (0, import_troopLedger.unbookEarly)(st.troopMoves, ledger2, towns3, now))) {
          import_tnt4.tnt.core.storage.save();
          import_tnt4.tnt.debug?.report?.("troops: early arrival taken back", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8) });
        }
        try {
          import_tnt4.tnt.dataCollector.show();
        } catch (err) {
        }
        if (editTroops((towns3) => (0, import_troopLedger.bookDepartures)(st.troopMoves.events, ledger2, towns3, now))) {
          import_tnt4.tnt.core.storage.save();
          try {
            import_tnt4.tnt.dataCollector.show();
          } catch (err) {
          }
          import_tnt4.tnt.debug?.report?.("troops: departures booked", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), entries: ledger2.entries.slice(-6) });
        }
      }));
      import_tnt4.tnt.debug?.probe?.("units: counts and stamps per town", () => Object.fromEntries(Object.entries(import_tnt4.tnt.ikariam.get.city.own()).map(([id, record]) => {
        const c = { ...record, ...import_tnt4.tnt.ikariam.troopStore.of(id) };
        const have = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, n]) => n)), ago3 = (t) => t ? Math.round((Date.now() - t) / 6e4) : null;
        return [c.name || id, { army: have(c.army), fleet: have(c.fleet), minAgo: { troopsView: ago3(c.militaryAt), sent: ago3(c.sentAt), barracks: ago3(c.ownedAt?.army), shipyard: ago3(c.ownedAt?.fleet), producedArmy: ago3(c.productionAt?.army), producedFleet: ago3(c.productionAt?.fleet) }, training: import_tnt4.tnt.data.storage.training?.[id] }];
      })));
      const settleTroops = () => {
        const st = import_tnt4.tnt.data?.storage;
        if (!st?.troopMoves) return;
        const ledger2 = st.troopLedger || (st.troopLedger = { done: {}, entries: [] });
        if (editTroops((towns3) => (0, import_troopLedger.settleArrivals)(st.troopMoves, ledger2, towns3))) {
          import_tnt4.tnt.core.storage.save();
          try {
            import_tnt4.tnt.dataCollector.show();
          } catch (err) {
          }
          import_tnt4.tnt.debug?.report?.("troops: arrivals booked", { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), entries: ledger2.entries.slice(-6) });
        }
      };
      import_tnt4.tnt.debug?.probe?.("troops: tooltip row order", () => {
        const st = import_tnt4.tnt.data.storage, ids = [...new Set((st.troopMoves?.events || []).filter((e) => e.own && e.to?.id).map((e) => e.to.id))], out = {};
        for (const id of ids) for (const k of ["army", "fleet"]) {
          const h = String(import_tnt4.tnt.tooltip.transportTip(id, k) || "");
          out[`${id} ${k}`] = { from: [...h.matchAll(/color:#6b5d3c;">([^<]+)<\/span><\/td>/g)].map((m) => m[1]).join(" > "), lines: (h.match(/<tr style="border-top/g) || []).length, title: /Troop movements/.test(h) };
        }
        return { lastBuilt: import_tnt4.tnt.tooltip.lastTroopTip || "none yet (hover a troop movement cell)", ev: (st.troopMoves?.events || []).filter((e) => e.own).map((e) => ({ id: e.id, to: e.to?.name, from: e.from?.name, soldiers: e.soldiers, warShips: e.warShips })), out };
      });
      import_tnt4.tnt.debug?.probe?.("troops: moves and ledger", () => {
        const st = import_tnt4.tnt.data.storage, now = Date.now(), L = st.troopLedger || {};
        return {
          listSeenAgoSec: st.troopMoves ? Math.round((now - st.troopMoves.seenAt) / 1e3) : null,
          events: (st.troopMoves?.events || []).map((ev) => ({ id: ev.id, from: ev.from?.name, to: ev.to?.name, own: ev.own, hostile: ev.hostile, loading: !!ev.loading, type: ev.type, mission: ev.mission, returning: ev.returning, toId: ev.to?.id, toOwn: !!st.city?.[ev.to?.id], soldiers: ev.soldiers, warShips: ev.warShips, ships: (ev.ships || []).map((x) => `${x.css}:${x.n}`), shownInTable: !!(ev.own && !ev.hostile && st.city?.[ev.to?.id] && (ev.soldiers > 0 || ev.warShips > 0)), units: (0, import_troopLedger.transferOf)(ev).army, inSec: Number.isFinite(ev.arriveAt) ? Math.round((ev.arriveAt - now) / 1e3) : null, sinceFirstSeenSec: Math.round((now - (ev.firstSeen || now)) / 1e3), done: !!(L.done || {})[ev.id] })),
          doneCount: Object.keys(L.done || {}).length,
          entries: (L.entries || []).map((e) => ({ agoMin: Math.round((now - e.at) / 6e4), city: (st.city?.[e.cityId] || {}).name, sign: e.sign, tr: e.tr })),
          // every booking the ledger made to a town's count (last 6 h)
          odense: Object.entries(st.city || {}).filter(([, c]) => c.name === "Odense").map(([id, record]) => ({ id, c: { ...record, ...import_tnt4.tnt.ikariam.troopStore.of(id) } })).map(({ id, c }) => ({ id, army: c.army, militaryUnits: c.militaryUnits, readAgoMin: c.militaryAt ? Math.round((now - c.militaryAt) / 6e4) : null }))
        };
      });
      const settleTimer = setInterval(settleTroops, 1e4);
      settleTimer?.unref?.();
      import_tnt4.tnt.debug?.probe?.("building queue: stored per city", () => Object.entries(import_tnt4.tnt.ikariam.get.city.own()).map(([id, c]) => {
        const bq = import_tnt4.tnt.ikariam.get?.city?.buildQueue?.(id);
        return { id, name: c.name, seenMin: bq ? Math.round((Date.now() - bq.observedAt) / 6e4) : null, queue: bq ? bq.items : null, count: bq ? bq.count : null, levels: bq ? bq.items.map((q) => {
          const b = Object.values(c.buildings || {}).flat().find((x) => x && String(x.position) === String(q.position));
          return b ? `${b.name || ""} pos ${q.position} now ${b.level} -> ${q.level}` : `pos ${q.position} ?`;
        }) : null };
      }));
      import_tnt4.tnt.debug?.probe?.("mayor: town news rows", () => {
        const rows = [...document.querySelectorAll("#mainview tr, #tradeAdvisor tr")].filter((r) => /production has been completed|has arrived|expanded to level/i.test(r.textContent));
        if (!rows.length) return "Town News not on screen: open the Mayor (Town News) first, then copy the report";
        const pick = (re) => rows.filter((r) => re.test(r.textContent)).slice(0, 2).map((r) => r.outerHTML.replace(/\s+/g, " ").slice(0, 1800));
        return { rows: rows.length, unitProduction: pick(/Unit production/i), other: pick(/arrived|expanded/i).slice(0, 1) };
      });
      import_tnt4.tnt.debug?.probe?.("building queue: sidebar box", () => {
        const q = (0, import_queueView.queueBox)(document)?.outerHTML;
        return q ? { parsed: (0, import_queueView.parseQueueBox)(q), html: q.replace(/\s+/g, " ").slice(0, 3e3) } : "the Building Construction List box is not open (premium accounts only)";
      });
      import_tnt4.tnt.debug?.probe?.("movements: stored and per own town", () => {
        const mv = import_tnt4.tnt.data.storage.movements, now = Date.now();
        return {
          seenAgoSec: mv ? Math.round((now - mv.seenAt) / 1e3) : null,
          fleets: (mv?.fleets || []).map((f) => ({ to: f.to?.id, other: f.other?.name, returning: f.returning, inSec: Math.round((f.arriveAt - now) / 1e3), cargo: f.cargo })),
          incoming: import_tnt4.tnt.ikariam.get.city.ownIds().map((id) => [id, (0, import_incoming.incomingTo)(mv, id, now).length]).filter((x) => x[1])
        };
      });
      let fleetBusy = false;
      const refreshFleet = () => {
        const mvs = import_tnt4.tnt.data?.storage?.movements, seen = mvs && mvs.v === import_incoming.MOVEMENTS_VERSION ? mvs.seenAt || 0 : 0;
        if (!import_tnt4.tnt.ikariam?.do?.fleet || fleetBusy || Date.now() - seen < 4 * 60 * 1e3 || import_tnt4.tnt.settings.get("fleetAutoRefresh", true) === false) return;
        fleetBusy = true;
        Promise.resolve(import_tnt4.tnt.ikariam.do.fleet.refresh()).catch(() => false).finally(() => {
          fleetBusy = false;
        });
      };
      ctx.bus.on("ikariam:city.refreshed", () => guard("fleet refresh", () => setTimeout(refreshFleet, 1500)));
      ctx.bus.on("ikariam:research.seen", (e) => guard("research", () => {
        var _a, _b;
        const r = e.payload, now = Date.now();
        const flags = (_a = import_tnt4.tnt.data.storage).research || (_a.research = {});
        r.list.forEach((x) => {
          flags[x.id] = x.state === "done";
        });
        const info = (_b = import_tnt4.tnt.data.storage).researchInfo || (_b.researchInfo = { areas: {} });
        Object.assign(info, { points: r.points, perHour: r.perHour, scientists: r.scientists, seenAt: now });
        r.areas.forEach((a) => {
          info.areas[a.type] = { next: a.next, cost: a.cost, endsAt: a.end ? a.end * 1e3 : null, seenAt: now };
        });
        import_tnt4.tnt.core.storage.save();
        import_tnt4.tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:premium.citizens", (e) => guard("premium citizens", () => {
        import_tnt4.tnt.dataCollector.update();
        import_tnt4.tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:training.seen", (e) => guard("training", () => {
        var _a, _b;
        const { cityId, kind, at } = e.payload, now = Date.now();
        const queue2 = import_tnt4.tnt.ikariam.get.city.training(cityId)?.[kind], units = import_tnt4.tnt.ikariam.get.city.unitCounts(cityId)?.[kind];
        let draw2 = false;
        if (queue2 && queue2.observedAt >= at) {
          editTroops((towns3) => (0, import_trainingQueue.settleTraining)({ city: towns3, training: import_tnt4.tnt.data.storage.training }, now));
          const rec = (_b = (_a = import_tnt4.tnt.data.storage).training || (_a.training = {}))[cityId] || (_b[cityId] = {});
          rec[kind] = { seenAt: at, batches: JSON.parse(JSON.stringify(queue2.batches)), ...rec[kind]?.settledAt ? { settledAt: rec[kind].settledAt } : {} };
          draw2 = true;
        }
        if (units && units.observedAt >= at && import_tnt4.tnt.ikariam.get.city.own(cityId) && editTroops((towns3) => (0, import_ownedUnits.storeOwned)(towns3[cityId], kind, units.counts, now))) draw2 = true;
        import_tnt4.tnt.core.storage.save();
        if (draw2) import_tnt4.tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:data.changed", (e) => guard("shrine", () => {
        if (e.payload.cityId !== null || !e.payload.fields.includes("shrine.worship")) return;
        const sh = import_tnt4.tnt.ikariam.get.player.shrine();
        import_tnt4.tnt.data.storage.shrine = { rows: JSON.parse(JSON.stringify(sh.rows)), seenAt: sh.observedAt };
        import_tnt4.tnt.core.storage.save();
        import_tnt4.tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:news.seen", (e) => guard("town news", () => bookTownNews(e.payload.at)));
      ctx.bus.on("ikariam:workshop.seen", () => guard("workshop", () => {
        const w = import_tnt4.tnt.ikariam.get.player.workshop();
        const next = JSON.parse(JSON.stringify({ damage: w.damage, armor: w.armor, cargo: w.cargo }));
        const { seenAt, ...had } = import_tnt4.tnt.data.storage.workshop || {};
        import_tnt4.tnt.data.storage.workshop = { ...next, seenAt: w.observedAt };
        import_tnt4.tnt.core.storage.save();
        if (["damage", "armor", "cargo"].some((k) => JSON.stringify(Object.entries(had[k] || {}).sort()) !== JSON.stringify(Object.entries(next[k]).sort()))) import_tnt4.tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:researchFlags.seen", () => guard("unit help", () => {
        var _a;
        const done = import_tnt4.tnt.ikariam.get.player.research()?.done;
        if (!done) return;
        Object.assign((_a = import_tnt4.tnt.data.storage).research || (_a.research = {}), done);
        import_tnt4.tnt.core.storage.save();
        import_tnt4.tnt.dataCollector.show();
      }));
      ctx.bus.on("ikariam:upkeep.seen", () => guard("upkeep", () => {
        const d = import_tnt4.tnt.ikariam.get.player.upkeepDiscount();
        if (!d) return;
        import_tnt4.tnt.data.storage.upkeepDiscount = { army: d.army, fleet: d.fleet, seenAt: d.observedAt };
        import_tnt4.tnt.core.storage.save();
      }));
      ctx.bus.on("ikariam:view.changed", onView);
      ctx.bus.on("ikariam:view.refreshed", onView);
      ctx.bus.on("ikariam:tavern.updated", () => guard("collect tavern", () => {
        import_tnt4.tnt.dataCollector.update();
        drawSoon();
      }));
      ctx.bus.on("ikariam:townhall.updated", () => guard("collect town hall", () => {
        import_tnt4.tnt.dataCollector.update();
        drawSoon();
      }));
      ctx.bus.on("ikariam:island.refreshed", () => guard("collect island", () => import_tnt4.tnt.dataCollector.collectIsland()));
      ctx.bus.on("ikariam:city.refreshed", (e) => {
        if (e.payload.initial) return;
        const bodyView = $("body").attr("id");
        if (e.payload.parts.includes("header")) {
          import_tnt4.tnt.core.notification.check();
          guard("collect", () => {
            import_tnt4.tnt.dataCollector.update();
            import_tnt4.tnt.dataCollector.show();
          });
          guard("tnt.all", () => import_tnt4.tnt.all());
        } else if (e.payload.parts.includes("background")) {
          guard("collect", () => {
            import_tnt4.tnt.dataCollector.update();
            import_tnt4.tnt.dataCollector.show();
          });
        }
        if (e.payload.parts.includes("background")) {
          import_tnt4.tnt.core.notification.check();
          guard("background tweaks", () => applyBackgroundTweaks(bodyView));
        }
      });
    }
  };
  import_tnt4.tnt.core.modules.register(viewTweaksModule);

  // src/modules/advisorAlerts/advisorAlerts.js
  var import_tnt5 = __toESM(require_tnt());
  var import_advisorAlerts = __toESM(require_advisorAlerts());
  var import_advisorView = __toESM(require_advisorView());
  var MESSAGES = { cities: "Your Mayor has news about your towns", military: "Your General reports a military alert", research: "Your Scientist: research needs attention", diplomacy: "Your Diplomat has new messages" };
  function toast(text) {
    const box2 = document.getElementById("tntAdvisorToasts") || Object.assign(document.body.appendChild(document.createElement("div")), { id: "tntAdvisorToasts" });
    box2.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:100000;display:flex;flex-direction:column;gap:6px";
    const el = document.createElement("div");
    el.textContent = text;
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
      import_tnt5.tnt.debug?.report?.("advisor alert beep", `audio state ${ac.state}`);
    } catch (e) {
    }
  }
  var advisorAlertsModule = {
    id: "advisorAlerts",
    name: "Advisor alerts",
    init(ctx) {
      ["click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { once: true, capture: true }));
      import_tnt5.tnt.debug?.probe?.("advisor alerts", () => ({ stored: import_tnt5.tnt.data.storage.advisors || null, notification: typeof Notification !== "undefined" ? Notification.permission : "n/a", audio: audio ? audio.state : "not created", notificationAdvisors: import_tnt5.tnt.settings.get("notificationAdvisors", true), notificationSound: import_tnt5.tnt.settings.get("notificationSound", true) }));
      ctx.bus.on("ikariam:advisors.unread", (e) => {
        import_tnt5.tnt.debug?.report?.("advisors: unknown header shape", e.payload?.raw);
      });
      ctx.bus.on("ikariam:advisors.seen", (e) => {
        import_tnt5.tnt.debug?.report?.("advisors.seen", JSON.stringify(Object.fromEntries(Object.entries(e.payload || {}).map(([k, v]) => [k, v.raw]))));
      });
      ctx.bus.on("ikariam:advisors.seen", (e) => {
        var _a;
        try {
          const next = e.payload;
          const store2 = (_a = import_tnt5.tnt.data.storage).advisors || (_a.advisors = {});
          const fresh = (0, import_advisorAlerts.newAlerts)(store2.state || null, next);
          store2.state = Object.fromEntries(Object.keys(next).map((k) => [k, next[k].state]));
          store2.seenAt = Date.now();
          import_tnt5.tnt.core.storage.save();
          if (!fresh.length || !import_tnt5.tnt.settings.get("notificationAdvisors", true)) return;
          fresh.forEach((k) => {
            const text = MESSAGES[k] || `${import_advisorView.ADVISOR_NAMES[k]} alert`;
            toast(text);
            if (typeof Notification !== "undefined" && Notification.permission === "granted") {
              try {
                new Notification("Ikariam", { body: text, icon: (0, import_advisorView.advisorPicture)(k) });
              } catch (err) {
              }
            }
          });
          if (import_tnt5.tnt.settings.get("notificationSound", true)) beep();
        } catch (err) {
          import_tnt5.tnt.core.debug.warn(`[TNT] advisorAlerts failed: ${err && err.message}`, 1);
        }
      });
    }
  };
  import_tnt5.tnt.core.modules.register(advisorAlertsModule);

  // src/modules/diplomacyInbox/diplomacyInbox.js
  var import_tnt6 = __toESM(require_tnt());
  var import_savedMessages = __toESM(require_savedMessages());
  var ROOT = "#tab_diplomacyAdvisor, #diplomacyAdvisor, #mainview";
  var COLS = { sender: /^sender$/i, subject: /^subject$/i, town: /^town$/i, date: /^date$/i };
  var txt = (el) => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  var saved = () => import_tnt6.tnt.data.storage.savedMessages || [];
  var store = (list2) => {
    import_tnt6.tnt.data.storage.savedMessages = list2;
    import_tnt6.tnt.core.storage.save();
  };
  function inbox() {
    const root = document.querySelector(ROOT);
    if (!root) return null;
    const rows = [...root.querySelectorAll("tr")];
    const entries = rows.filter((r) => r.querySelector('input[type="checkbox"]') && r.children.length >= 4 && !r.closest("#tntSavedMessages"));
    if (!entries.length) return null;
    const table = entries[0].closest("table");
    const header = [...table.querySelectorAll("tr")].find((r) => r !== entries[0] && /sender/i.test(txt(r)) && /subject/i.test(txt(r)));
    const idx = { sender: 2, subject: 3, town: 4, date: 5 };
    if (header) {
      let at = 0;
      [...header.children].forEach((c) => {
        for (const k in COLS) if (COLS[k].test(txt(c))) idx[k] = at;
        at += parseInt(c.getAttribute("colspan"), 10) || 1;
      });
    }
    return { root, table, header, entries, idx };
  }
  var bodyRowOf = (row) => {
    const n = row.nextElementSibling;
    return n && n.classList.contains("text") && n.querySelector(".msgText") ? n : null;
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
    const cell = (k) => txt(cellAt(row, ib.idx[k]));
    return { sender: cell("sender"), subject: cell("subject"), town: cell("town"), date: cell("date"), body: bodyText(bodyRowOf(row)) };
  }
  function markColumn(ib) {
    const keys = (0, import_savedMessages.savedKeys)(saved());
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
      const on = keys.has((0, import_savedMessages.normalizeMessage)(readRow(ib, row)).key), want = on ? "\u2605" : "";
      if (star.textContent !== want) {
        star.textContent = want;
        star.title = on ? "Saved to TNT" : "";
      }
    });
  }
  var buttons = (root) => [...root.querySelectorAll('a, button, input[type="button"], input[type="submit"], .button, [role="button"], span, div, td')].filter((e) => !e.closest("#tntSavedMessages, .tntSaveBar") && !e.querySelector("a, button, input, div, td, tr"));
  var labelOf = (e) => (e.tagName === "INPUT" ? e.value : txt(e)) || "";
  function bulkAnchor(root, table) {
    const all = buttons(root), last2 = (re) => all.filter((e) => re.test(labelOf(e).trim())).pop() || null;
    const del = last2(/^delete$/i);
    if (del) return { el: del, kind: "delete" };
    const read2 = last2(/^marked as read$/i);
    if (read2) return { el: read2, kind: "read" };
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
  function flash(btn, text, back) {
    setLabel(btn, text);
    setTimeout(() => setLabel(btn, back), 2500);
  }
  function saveSelected(ib, btn) {
    const rows = ib.entries.filter((r2) => r2.querySelector('input[type="checkbox"]:checked'));
    if (!rows.length) return flash(btn, "Tick messages first", "Save to TNT");
    const r = (0, import_savedMessages.addSaved)(saved(), rows.map((row) => readRow(ib, row)));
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
  var mk = (tag2, css2, text) => {
    const e = document.createElement(tag2);
    if (css2) e.style.cssText = css2;
    if (text != null) e.textContent = text;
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
    const bar5 = mk("div", "margin:6px 0;display:flex;flex-wrap:wrap;gap:4px 0;align-items:center");
    const list2 = mk("div");
    const out = mk("div", "display:none;margin-top:8px");
    v.append(top, bar5, list2, out);
    host.appendChild(v);
    hideOthers(host);
    const picked = /* @__PURE__ */ new Set();
    const items = () => saved().slice().reverse();
    const draw2 = () => {
      const all = items();
      for (const k of [...picked]) if (!all.some((m) => m.key === k)) picked.delete(k);
      title.textContent = `TNT saved messages (${all.length})`;
      list2.textContent = "";
      if (!all.length) {
        list2.textContent = "Nothing saved yet. Tick messages in the inbox and press Save to TNT.";
        return;
      }
      const head = mk("div", "display:flex;gap:10px;font-weight:bold;padding:4px 0;border-bottom:1px solid #b8860b");
      head.append(mk("span", "width:18px"), mk("span", "width:110px", "Sender"), mk("span", "flex:1", "Subject"), mk("span", "width:140px", "Town"), mk("span", "width:130px", "Date"));
      list2.appendChild(head);
      all.forEach((m) => {
        const box2 = mk("div", "border-bottom:1px solid #d9c98f;padding:4px 0");
        const line2 = mk("div", "display:flex;gap:10px;align-items:center;cursor:pointer");
        const cb = mk("input");
        cb.type = "checkbox";
        cb.checked = picked.has(m.key);
        cb.style.cssText = "margin:0;width:18px";
        cb.addEventListener("click", (e) => {
          e.stopPropagation();
          if (cb.checked) picked.add(m.key);
          else picked.delete(m.key);
        });
        line2.append(cb, mk("span", "width:110px;font-weight:bold", m.sender || "-"), mk("span", "flex:1", m.subject || "-"), mk("span", "width:140px", m.town || "-"), mk("span", "width:130px;opacity:.75", m.date || "-"));
        const body = mk("div", "display:none;white-space:pre-wrap;margin:6px 0 2px 28px;padding:6px 8px;background:#fff9;border-radius:3px", m.body || "(no text saved)");
        line2.addEventListener("click", () => {
          body.style.display = body.style.display === "none" ? "" : "none";
        });
        box2.append(line2, body);
        list2.appendChild(box2);
      });
    };
    const chosen = () => items().filter((m) => picked.has(m.key));
    const setAll = (on) => {
      items().forEach((m) => on ? picked.add(m.key) : picked.delete(m.key));
      draw2();
    };
    let armed = null;
    bar5.append(
      gameButton("Select all", () => setAll(true)),
      gameButton("Select none", () => setAll(false)),
      gameButton("Generate text", (b) => {
        const sel2 = chosen();
        if (!sel2.length) return flash(b, "Tick messages first", "Generate text");
        out.textContent = "";
        const ta = mk("textarea", "width:98%;height:240px;font:12px monospace;box-sizing:border-box;");
        ta.readOnly = true;
        ta.value = (0, import_savedMessages.formatMessages)(sel2);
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
        const sel2 = chosen();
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
        sel2.forEach((m) => store((0, import_savedMessages.removeSaved)(saved(), m.key)));
        draw2();
        refresh();
      })
    );
    draw2();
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
    const n = saved().length;
    let save2 = del.nextElementSibling;
    if (!save2 || !save2.classList.contains("tntSaveBtn")) {
      const proto = anchor.kind === "table" ? Object.assign(document.createElement("a"), { className: "button" }) : del;
      save2 = makeButton(proto, "Save to TNT", (b) => saveSelected(inbox() || ib, b));
      const list2 = makeButton(proto, `TNT saved (${n})`, openView);
      list2.classList.add("tntSavedListBtn");
      del.after(save2);
      save2.after(list2);
    }
    const lb = save2.nextElementSibling, want = `TNT saved (${n})`;
    if (lb && lb.classList.contains("tntSavedListBtn") && labelOf(lb) !== want) setLabel(lb, want);
  }
  var diplomacyInboxModule = {
    id: "diplomacyInbox",
    name: "Diplomacy inbox: Save to TNT",
    init() {
      let timer3 = null;
      const later = () => {
        clearTimeout(timer3);
        timer3 = setTimeout(() => {
          try {
            refresh();
          } catch (e) {
            import_tnt6.tnt.core.debug.warn(`[TNT] diplomacyInbox failed: ${e && e.message}`, 1);
          }
        }, 150);
      };
      if (typeof MutationObserver !== "undefined") new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
      import_tnt6.tnt.debug?.probe?.("diplomacy inbox markup", () => {
        const ib = inbox();
        return ib ? { rows: ib.entries.length, idx: ib.idx, hasHeader: !!ib.header, anchor: (() => {
          const a = bulkAnchor(ib.root, ib.table);
          return a ? { kind: a.kind, html: a.el.outerHTML.slice(0, 300), parent: a.el.parentElement?.outerHTML?.slice(0, 600) } : null;
        })(), tableHtml: ib.table.outerHTML.slice(0, 4e3) } : "inbox not open";
      });
      later();
    }
  };
  import_tnt6.tnt.core.modules.register(diplomacyInboxModule);

  // src/modules/islandInfo/islandInfo.js
  var import_tnt7 = __toESM(require_tnt());
  import_tnt7.tnt.island = function() {
    import_tnt7.tnt.core.debug.log("[TNT] Island view loaded");
    if (import_tnt7.tnt.settings.get("islandShowCityLvl", true)) {
      import_tnt7.tnt.utils.displayCityLevels();
    }
  };
  import_tnt7.tnt.world = function() {
    import_tnt7.tnt.core.debug.log("[TNT] World map loaded");
    const dim = import_tnt7.tnt.settings.get("worldDimUninhabited", true) !== false;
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
  import_tnt7.tnt.utils.extractLevelFromElement = function($element) {
    const classes = $element.attr("class") || "";
    const levelMatch = classes.match(/level(\d+)/);
    return levelMatch ? levelMatch[1] : "?";
  };
  import_tnt7.tnt.utils.createLevelIndicator = function(level) {
    return $('<div class="tntLvl">' + level + "</div>");
  };
  import_tnt7.tnt.utils.isIslandView = function() {
    return $("body").attr("id") === "island";
  };
  import_tnt7.tnt.utils.validateCityElement = function($element) {
    if ($element.length === 0) return false;
    if ($element.find(".tntLvl").length > 0) return false;
    if (!$element.hasClass("city")) return false;
    return true;
  };
  import_tnt7.tnt.utils.iterateCityPositions = function(callback) {
    for (let i = 0; i <= 16; i++) {
      const $cityLocation = $(`#cityLocation${i}`);
      callback($cityLocation, i);
    }
  };
  import_tnt7.tnt.utils.displayCityLevels = function() {
    if (!this.isIslandView()) return;
    this.iterateCityPositions(($cityLocation, position) => {
      if (!this.validateCityElement($cityLocation)) return;
      const level = this.extractLevelFromElement($cityLocation);
      const $levelIndicator = this.createLevelIndicator(level);
      $cityLocation.append($levelIndicator);
    });
  };

  // src/modules/playerTracker/playerTracker.js
  var import_tnt8 = __toESM(require_tnt());
  var import_highscoreView = __toESM(require_highscoreView());
  var import_tipFormat = __toESM(require_tipFormat());
  var import_intel = __toESM(require_intel());
  var import_ikaMap = __toESM(require_ikaMap());
  var import_mapBox = __toESM(require_mapBox());
  var import_battles = __toESM(require_battles());
  var import_spyTarget = __toESM(require_spyTarget());
  var import_savedMessages2 = __toESM(require_savedMessages());
  var import_icons = __toESM(require_icons());
  var import_battleGrid = __toESM(require_battleGrid());
  var import_premiumBanner2 = __toESM(require_premiumBanner());
  var import_spyView = __toESM(require_spyView());
  var import_buildings = __toESM(require_buildings());
  var import_units = __toESM(require_units());
  var import_buildingInfo = __toESM(require_buildingInfo());
  var import_playerTrack = __toESM(require_playerTrack());
  var esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  var key = (name) => String(name || "").trim().toLowerCase();
  var HS_VERSION = 2;
  function hsReset() {
    var _a;
    const root = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
    if (root.hsVersion === HS_VERSION) return;
    Object.values(root.players || {}).forEach((r) => {
      delete r.highscore;
      delete r.hsLabels;
    });
    root.hsVersion = HS_VERSION;
    save();
  }
  var opt = (k, d) => {
    const v = import_tnt8.tnt.settings.get(k, d);
    return v == null ? d : v;
  };
  var db = () => {
    var _a, _b;
    return (_b = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} })).players || (_b.players = {});
  };
  var save = () => import_tnt8.tnt.core.storage.save();
  var rk = (rec) => (0, import_playerTrack.recKey)(rec);
  var find = (name) => (0, import_playerTrack.findRecord)(db(), { name });
  var recOf = (token) => token != null && db()[token] || find(token);
  var numId = (id) => id != null && /^\d+$/.test(String(id)) ? Number(id) : id;
  var refKey = (ref) => ref.id ? "id:" + ref.id : "name:" + key(ref.name);
  function fixKeys() {
    const d = db();
    if (!Object.entries(d).some(([k, r]) => k !== rk(r))) return [];
    const done = (0, import_playerTrack.rekey)(d);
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
  var fmt = (n) => n == null ? "?" : Number(n).toLocaleString("en-US");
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
      import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: moved }, "playerTracker");
    } catch (e) {
    }
  }
  function resolveOccNews(island, incoming) {
    const pt = import_tnt8.tnt.data.storage.playerTracker, list2 = pt.occNews || (pt.occNews = []);
    for (const it of incoming || []) {
      const id = `${it.date}|${it.town}|${it.from}`;
      if (!list2.some((x) => x.id === id)) list2.push({ id, kind: it.kind, town: it.town, from: it.from, date: it.date });
    }
    if (list2.length > 60) list2.splice(0, list2.length - 60);
    const ignored = pt.ignored || (pt.ignored = {});
    let n = 0;
    for (const it of list2) {
      if (it.by) continue;
      const who = (0, import_playerTrack.townOwnerByName)(db(), island, it.from);
      if (!who) continue;
      const me = Object.values(db()).find((r) => r.self);
      if (me && (who.id && (0, import_playerTrack.idOf)(me) ? who.id === (0, import_playerTrack.idOf)(me) : key(who.name) === key(me.name))) {
        it.by = { me: true };
        n++;
        continue;
      }
      const ref = { id: who.id, name: who.name };
      let rec = (0, import_playerTrack.findRecord)(db(), ref);
      if (!rec) {
        if (ignored[refKey(ref)] || ignored[key(ref.name)]) {
          it.by = { ignored: true };
          continue;
        }
        rec = Object.assign((0, import_playerTrack.newRecord)(who.name, Date.now(), who.id ? numId(who.id) : null), { auto: true, viaOccupation: true });
        db()[rk(rec)] = rec;
      }
      (rec.occupies || (rec.occupies = {}))["n:" + it.town] = { town: it.town, kind: it.kind, from: it.from, news: it.date, source: "news", seen: Date.now() };
      it.by = { id: who.id, name: who.name };
      n++;
    }
    if (n) {
      save();
      import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: n }, "playerTracker");
    }
  }
  function observeNow() {
    var _a, _b;
    ensureIkaLists();
    setTimeout(() => {
      hsAuto().catch(() => {
      });
    }, 2e4);
    mergeSameIds();
    const island = import_tnt8.tnt.ikariam.get.island.current();
    try {
      if ((import_tnt8.tnt.data.storage.playerTracker.occNews || []).some((x) => !x.by)) resolveOccNews(island, null);
    } catch (e) {
    }
    if (!island) return;
    try {
      const pairs = [
        ...(island.cities || []).filter((c) => c && c.ownerId != null && c.ownerName).map((c) => [c.ownerId, c.ownerName, "owner"]),
        ...(island.mine && island.mine.players || []).filter((q) => q && q.avatarId && q.name).map((q) => [q.avatarId, q.name, "avatar"])
      ];
      const done = (0, import_playerTrack.reconcileRenames)(db(), pairs);
      if (done.length) {
        fixKeys();
        save();
        import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: done.length }, "playerTracker");
      }
    } catch (e) {
    }
    try {
      const ownIds = import_tnt8.tnt.ikariam.get.city.ownIds();
      const mine = (island.cities || []).find((c) => c && c.ownerName && ownIds.includes(String(c.id)));
      const ownRow = island.mine && (island.mine.players || []).find((p) => p && p.own && p.name);
      const myName = mine ? mine.ownerName : ownRow ? ownRow.name : null;
      if (myName) {
        const pt = import_tnt8.tnt.data.storage.playerTracker, myId = mine ? mine.ownerId : ownRow ? ownRow.avatarId : null;
        let me = (0, import_playerTrack.findRecord)(db(), { id: myId, name: myName });
        Object.values(db()).forEach((r) => {
          if (r.self && r !== me) delete r.self;
        });
        if (!me) {
          me = Object.assign((0, import_playerTrack.newRecord)(myName, Date.now(), numId(myId)), { auto: true, self: true, state: "friend" });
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
      const ignored = (_a = import_tnt8.tnt.data.storage.playerTracker).ignored || (_a.ignored = {});
      for (const ref of (0, import_playerTrack.islandPlayerRefs)(island, import_tnt8.tnt.ikariam.get.city.ownIds())) {
        if ((0, import_playerTrack.findRecord)(db(), ref) || ignored[refKey(ref)] || ignored[key(ref.name)]) continue;
        const rec = Object.assign((0, import_playerTrack.newRecord)(ref.name, Date.now(), ref.kind === "avatar" ? null : numId(ref.id)), { auto: true });
        if (ref.kind === "avatar") rec.avatarId = ref.id;
        db()[rk(rec)] = rec;
      }
    }
    let occChanged = 0;
    try {
      const ignored = (_b = import_tnt8.tnt.data.storage.playerTracker).ignored || (_b.ignored = {});
      for (const ref of (0, import_playerTrack.occupierRefs)(island)) {
        const me = Object.values(db()).find((r) => r.self);
        if (me && (ref.id && (0, import_playerTrack.idOf)(me) ? ref.id === (0, import_playerTrack.idOf)(me) : key(ref.name) === key(me.name))) continue;
        if ((0, import_playerTrack.findRecord)(db(), ref) || ignored[refKey(ref)] || ignored[key(ref.name)]) continue;
        if (!ref.id && !ref.name) continue;
        const rec = Object.assign((0, import_playerTrack.newRecord)(ref.name || "#" + ref.id, Date.now(), ref.id ? numId(ref.id) : null), { auto: true, viaOccupation: true });
        if (ref.allyTag) rec.allyTag = ref.allyTag;
        db()[rk(rec)] = rec;
        occChanged++;
      }
    } catch (e) {
      import_tnt8.tnt.core.debug.warn(`[TNT] playerTracker occupiers failed: ${e && e.message}`, 1);
    }
    const recs = Object.values(db());
    if (!recs.length) return;
    let changed = occChanged;
    for (const rec of recs) {
      try {
        changed += (0, import_playerTrack.observeOccupation)(rec, island);
      } catch (e) {
      }
      changed += (0, import_playerTrack.observeIsland)(rec, island);
      if (island.mine) changed += (0, import_playerTrack.observeMine)(rec, island.mine, island);
    }
    if (fixKeys().length || Object.entries(db()).some(([k, r]) => k !== rk(r))) changed++;
    if (changed) {
      save();
      import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: changed }, "playerTracker");
    }
  }
  function track(name) {
    const k = key(name);
    if (!k || find(name)) return false;
    const rec = (0, import_playerTrack.newRecord)(String(name).trim());
    db()[rk(rec)] = rec;
    const ig = import_tnt8.tnt.data.storage.playerTracker.ignored || {};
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
    const ig = (_a = import_tnt8.tnt.data.storage.playerTracker).ignored || (_a.ignored = {});
    ig[rk(rec)] = true;
    ig[key(rec.name)] = true;
    save();
    return true;
  }
  function decorateStars(root = document) {
    root.querySelectorAll(".tntTrackStar").forEach((x) => x.remove());
  }
  var GOODS = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  var goodIcon = (d) => {
    const f = d.kind === "wood" ? "wood" : GOODS[d.good];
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
    const c = import_tnt8.tnt.ikariam.get.city.own();
    const id = Object.keys(c).find((k) => c[k] && c[k].islandId === islandId);
    return id ? Number(id) : null;
  };
  var allyLink = (rec) => rec.allyTag ? rec.allyId ? `<a class="tntPtGo" data-go-ally="${rec.allyId}" title="Open the alliance page">${esc(rec.allyTag)}</a>` : esc(rec.allyTag) : `<span style="color:${COLOR.dim}">-</span>`;
  var nameLink = (name) => `<a class="tntPtGo" data-go-highscore="${esc(name)}" title="Find ${esc(name)} in the highscore">${esc(name)}</a>`;
  var islandLink = (name, d) => d.islandId ? `<a class="tntPtGo" data-go-island="${d.islandId}" title="Open this island">${esc(name)}</a>` : esc(name);
  var mineLink = (d) => {
    const own = d.islandId ? ownCityOn(d.islandId) : null;
    const label = goodIcon(d) || esc((0, import_playerTrack.mineName)(d));
    return own ? `<a class="tntPtGo" data-go-mine="${own}:${d.kind === "wood" ? "wood" : "luxury"}" title="${esc((0, import_playerTrack.mineName)(d))}: open this mine (from your town on the island)">${label}</a>` : `<span title="${esc((0, import_playerTrack.mineName)(d))} (needs one of your own towns on this island to open)">${label}</span>`;
  };
  var COLOR = { up: "#1d7a1d", down: "#b52a2a", info: "#1f5f99", warn: "#b8650b", dim: "#8a7a5a" };
  var hi = (t, c) => `<b style="color:${COLOR[c]}">${t}</b>`;
  function logLine(e, rec) {
    const age = `<span style="display:inline-block;width:34px;color:${COLOR.dim}" title="${when(e.t)}">${ago(e.t)}</span>`;
    const tw = rec && rec.towns ? rec.towns[e.cityId ?? e.city] : null;
    const where = e.islandId ? { id: e.islandId, name: e.islandName } : tw && tw.islandId ? { id: tw.islandId, name: tw.islandName } : null;
    let xy = "";
    if (where && rec) {
      const src = [...Object.values(rec.towns || {}), ...Object.values(rec.donations || {})].find((o) => o.islandId === where.id && o.x != null);
      if (src) xy = ` [${src.x}:${src.y}]`;
    }
    const isl = where ? ` <span style="color:${COLOR.dim}">on ${esc(where.name || "island " + where.id)}${xy}</span>` : "";
    const kind = e.kind === "wood" ? "sawmill" : "luxury mine";
    let body;
    switch (e.type) {
      case "donation":
        body = e.baseline || e.from == null ? `${hi(fmt(e.to), "info")} donated to the ${kind}, first seen${isl}` : `${hi("+" + fmt(e.to - e.from), "up")} donated to the ${kind} (total ${fmt(e.to)})${isl}`;
        break;
      case "town-new":
        body = `${e.baseline ? "Known town" : hi("New town", "info")} ${hi(esc(e.town), "info")} level ${hi(fmt(e.level), "info")}${isl}`;
        break;
      case "town-lost":
        body = `${hi("Town gone", "down")} ${hi(esc(e.town), "down")} (level ${fmt(e.level)})${isl}`;
        break;
      case "town-level":
        body = `Town ${esc(e.town)} level ${fmt(e.from)} ${hi("\u2192 " + fmt(e.to), (e.to || 0) >= (e.from || 0) ? "up" : "down")}${isl}`;
        break;
      case "town-state":
        body = `Town ${esc(e.town)} status ${esc(e.from || "normal")} ${hi("\u2192 " + esc(e.to || "normal"), "warn")}${isl}`;
        break;
      case "score":
        body = e.baseline || e.from == null ? `Total score ${hi(fmt(e.to), "info")}, first seen` : `Total score ${hi((e.to >= e.from ? "+" : "") + fmt(e.to - e.from), e.to >= e.from ? "up" : "down")} (now ${fmt(e.to)})`;
        break;
      case "ally":
        body = e.from == null ? `Alliance ${hi(esc(e.to || "none"), "warn")}, first seen` : `Alliance changed ${hi(esc(e.from || "none"), "dim")} \u2192 ${hi(esc(e.to || "none"), "warn")}`;
        break;
      case "town-plague":
        body = `Town ${esc(e.town)}: ${hi(e.to ? "plague" : "plague over", e.to ? "down" : "up")}${isl}`;
        break;
      case "building":
        body = e.from == null ? `Town ${esc(e.town)}: ${hi(esc(e.name), "info")} built, level ${hi(fmt(e.to), "up")}${isl}` : `Town ${esc(e.town)}: ${esc(e.name)} level ${fmt(e.from)} ${hi("\u2192 " + fmt(e.to), (e.to || 0) >= (e.from || 0) ? "up" : "down")}${isl}`;
        break;
      case "rename":
        body = `Changed name from ${hi(esc(e.from), "dim")} \u2192 ${hi(esc(e.to), "info")}`;
        break;
      default:
        body = esc((0, import_playerTrack.describe)(e));
    }
    return `<div style="${e.baseline ? "opacity:.7;" : ""}">${age}${body}</div>`;
  }
  var pct = (n, t) => t > 0 ? Math.min(100, n / t * 100) : 0;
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
  var shareBars = (d) => d.total == null ? '<span title="Open this mine again to compare">open the mine again</span>' : (0, import_tipFormat.bar)({ pct: pct(d.amount, d.total), label: `him ${pctText(pct(d.amount, d.total))}`, right: fmt(d.amount), kind: "info" }) + (0, import_tipFormat.bar)({ pct: pct(d.own, d.total), label: `me ${pctText(pct(d.own, d.total))}`, right: fmt(d.own), kind: "ok" });
  function highscoreTable(rec) {
    const cats = Object.entries(rec.highscore || {}).filter(([, l]) => l.length);
    if (!cats.length) return '<h4>Highscore positions</h4><div style="color:' + COLOR.dim + '">Not read yet: search for him in the highscore (click his name above) in the categories you want.</div>';
    const chg = (v, plain) => `<span style="color:${v > 0 ? COLOR.up : v < 0 ? COLOR.down : COLOR.dim}">${v > 0 ? "+" : ""}${plain ? v : fmt(v)}</span>`;
    return `<h4>Highscore positions <span style="font-weight:normal;color:${COLOR.dim}">(changes count from the first read of each category)</span></h4><table><colgroup><col style="width:26%"><col style="width:12%"><col style="width:17%"><col style="width:17%"><col style="width:12%"><col style="width:16%"></colgroup>
      <tr><th>Category</th><th class="r">Position</th><th class="r">Points</th><th class="r">Points change</th><th class="r">Places</th><th>Read</th></tr>
      ${cats.map(([k, l]) => {
      const last2 = l[l.length - 1], first = l[0];
      return `<tr><td>${esc((rec.hsLabels || {})[k] || k)}</td><td class="r">${fmt(last2.pos)}</td><td class="r">${fmt(last2.points)}</td><td class="r">${chg(last2.points - first.points)}</td><td class="r">${chg(first.pos - last2.pos, true)}</td><td title="${when(last2.t)}">${ago(last2.t)} ago</td></tr>`;
    }).join("")}</table>`;
  }
  function scoreTable(rec) {
    const list2 = rec.scores || [];
    if (!list2.length) return '<h4>Points and scores</h4><div style="color:' + COLOR.dim + '">Not read yet: click one of his towns on the island view and the figures are stored.</div>';
    const first = list2[0], last2 = list2[list2.length - 1], prev = list2[list2.length - 2] || null;
    const delta = (a, b) => a == null || b == null || a === b ? `<span style="color:${COLOR.dim}">0</span>` : `<span style="color:${b > a ? COLOR.up : COLOR.down}">${b > a ? "+" : ""}${fmt(b - a)}</span>`;
    return `<h4>Points and scores <span style="font-weight:normal;color:${COLOR.dim}">(read ${ago(last2.t)} ago, ${list2.length} snapshot${list2.length === 1 ? "" : "s"})</span></h4>
      <table><colgroup><col style="width:28%"><col style="width:18%"><col style="width:27%"><col style="width:27%"></colgroup>
      <tr><th>Figure</th><th class="r">Now</th><th class="r">Since previous read</th><th class="r">Since first read (${ago(first.t)} ago)</th></tr>
      ${import_playerTrack.SCORE_FIELDS.map(([k, label]) => `<tr><td>${label}</td><td class="r">${fmt(last2[k])}</td><td class="r">${delta((prev || last2)[k], last2[k])}</td><td class="r">${delta(first[k], last2[k])}</td></tr>`).join("")}</table>`;
  }
  function box(rec) {
    const towns3 = (0, import_playerTrack.townList)(rec);
    const days = (0, import_playerTrack.donationPerDay)(rec).slice(-7).reverse();
    const log = rec.log.slice(-40).reverse();
    const dons = (0, import_playerTrack.donationList)(rec);
    const mineTotal = dons.reduce((a, d) => a + (d.amount || 0), 0), ownTotal = dons.reduce((a, d) => a + (d.own || 0), 0), top = Math.max(mineTotal, ownTotal, 1);
    const rel = ownTotal > 0 ? ` (${mineTotal >= ownTotal ? (mineTotal / ownTotal).toFixed(1) + " times mine" : Math.round(mineTotal / ownTotal * 100) + "% of mine"})` : "";
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box" data-tnt-player="${esc(rk(rec))}">
      <h3 data-tnt-fold="player-${esc(rk(rec))}" style="color:${nameColor(rec)}">${awayPre(rec)}${esc(rec.name)}${awayChip(rec)}</h3>
      <div class="content" style="padding:4px 8px;">
        <div>Tracked since ${when(rec.since)}. Towns known: ${towns3.length}.${rec.allyTag ? ` Alliance: ${allyLink(rec)}.` : ""} ${nameLink(rec.name)} in the highscore.
          </div>
        ${dons.length && frameOn("icPl_donations") ? `<h4>Donations in the ${dons.length} mine${dons.length === 1 ? "" : "s"} seen <span class="legend"><span style="background:#8fb8e0"></span>${esc(rec.name)}<span style="background:#7cc47c"></span>me</span></h4>
          ${(0, import_tipFormat.bar)({ pct: pct(mineTotal, top), label: `${esc(rec.name)}: ${fmt(mineTotal)}${rel}`, kind: "info" })}${(0, import_tipFormat.bar)({ pct: pct(ownTotal, top), label: `Me (same mines): ${fmt(ownTotal)}`, kind: "ok" })}
          <table><colgroup><col style="width:15%"><col style="width:16%"><col style="width:6%"><col style="width:8%"><col style="width:11%"><col style="width:11%"><col style="width:11%"><col style="width:12%"><col style="width:10%"></colgroup>
          <tr><th>Mine</th><th>Island</th><th class="r">Level</th><th class="r">Workers</th><th class="r">Him</th><th class="r">Me</th><th class="r">Island total</th><th>Share (him / me)</th><th>Seen</th></tr>
          ${dons.map((d) => `<tr><td>${mineLink(d)}</td><td>${luxOfIsl(d)}${islandLink(d.islandName || "island " + d.islandId, d)}${d.x != null ? ` [${d.x}:${d.y}]` : ""}</td><td class="r">${fmt(d.level)}</td><td class="r">${fmt(d.workers)}</td><td class="r">${fmt(d.amount)}</td><td class="r">${d.total == null ? "?" : fmt(d.own)}</td><td class="r">${d.total == null ? "?" : fmt(d.total)}</td><td>${shareBars(d)}</td><td title="${when(d.seen)}">${ago(d.seen)} ago</td></tr>`).join("")}
          <tr class="tot"><td colspan="4">Total</td><td class="r">${fmt(mineTotal)}</td><td class="r">${fmt(ownTotal)}</td><td class="r">${fmt(dons.reduce((a, d) => a + (d.total || 0), 0))}</td><td colspan="2"></td></tr></table>` : ""}
        ${frameOn("icPl_scores") ? scoreTable(rec) : ""}
        ${frameOn("icPl_highscore") ? highscoreTable(rec) : ""}
        ${frameOn("icPl_towns") ? `<h4>Towns</h4>
        ${towns3.length ? `<table><colgroup><col style="width:25%"><col style="width:10%"><col style="width:30%"><col style="width:15%"><col style="width:20%"></colgroup><tr><th>Town</th><th class="r">Level</th><th>Island</th><th>Status</th><th>Seen</th></tr>${towns3.map((t) => `<tr><td>${luxOfIsl(t)}${esc(t.name)}${spyTag(t.id)}</td><td class="r">${fmt(t.level)}</td><td>${luxOfIsl(t)}${islandLink(t.islandName || "island " + t.islandId, t)}${t.x != null ? ` [${t.x}:${t.y}]` : ""}</td><td>${esc(t.state || "normal")}</td><td title="${when(t.seen)}">${ago(t.seen)} ago</td></tr>`).join("")}</table>` : "<div>No town seen yet. Visit the island the player lives on.</div>"}` : ""}
        ${frameOn("icPl_buildings") ? buildingsBlock(towns3) : ""}
        ${days.length && frameOn("icPl_log") ? `<h4>Donated per day</h4><div>${days.map((d) => `${d.day} +${fmt(d.delta)}`).join(", ")}</div>` : ""}
        ${frameOn("icPl_log") ? `<h4>Changes (newest first, age: m minutes, h hours, d days, w weeks)</h4>
        <div style="max-height:260px;overflow:auto;">${log.length ? log.map((e) => logLine(e, rec)).join("") : "Nothing yet."}</div>` : ""}
      </div></div>`;
  }
  var nav = { v: "dash" };
  var ownIslandIds = () => new Set(Object.values(import_tnt8.tnt.ikariam.get.city.own()).map((c) => c && c.islandId).filter(Boolean));
  var PALETTE = ["#8fb8e0", "#f2c744", "#c79ee0", "#ea9b6b", "#7fd0cf", "#e0a0b8", "#b5c97a", "#a5a5d8"];
  var awayTip = (rec) => {
    const a = (0, import_playerTrack.awayStatus)(rec);
    if (!a) return "";
    return esc(`On ${a.kind} (the whole account, seen on one of his towns). ${a.since ? "Seen changing to this " + ago(a.since) + " ago" : "Already so when first seen"}; last seen ${ago(a.seen)} ago.`);
  };
  var awayPre = (rec) => {
    const a = (0, import_playerTrack.awayStatus)(rec);
    if (!a) return "";
    if (a.kind === "vacation") return `${(0, import_icons.icon)("palm", awayTip(rec))} `;
    return `<span class="tntIcAway" title="${awayTip(rec)}" style="font-weight:bold;font-size:13px;line-height:14px;padding:0 5px;border:1px solid #7a6a4a;border-radius:8px;color:#7a6a4a;background:#E8E0CC">I</span> `;
  };
  var awayChip = () => "";
  var awaySummary = (recs) => {
    const n = { vacation: 0, inactive: 0 };
    recs.forEach((r) => {
      const a = (0, import_playerTrack.awayStatus)(r);
      if (a) n[a.kind]++;
    });
    return n.vacation + n.inactive ? ` &middot; ${n.vacation ? n.vacation + " on vacation" : ""}${n.vacation && n.inactive ? ", " : ""}${n.inactive ? n.inactive + " inactive" : ""}` : "";
  };
  var awayDim = (rec) => (0, import_playerTrack.awayStatus)(rec) ? "opacity:.72;" : "";
  var stateOf = (rec) => import_playerTrack.STATE_STYLE[rec.state] ? rec.state : "?";
  var stateChip = (rec) => {
    if (rec.self) return `<span class="tntIcState" title="This is you" style="color:#1d7a1d;background:#DDF0D0;border-color:#1d7a1d">me</span>`;
    const st = import_playerTrack.STATE_STYLE[stateOf(rec)];
    return `<span class="tntIcState" data-state-name="${esc(rk(rec))}" title="Click to change: ? / friend / neutral / enemy" style="color:${st.c};background:${st.bg};border-color:${st.c}">${st.t}</span>`;
  };
  var nameColor = (rec) => rec.self ? "#1d7a1d" : stateOf(rec) === "?" ? "#542C0F" : import_playerTrack.STATE_STYLE[stateOf(rec)].c;
  var frameBg = (rec) => rec.self ? import_playerTrack.STATE_STYLE.friend.bg : stateOf(rec) === "?" ? "" : import_playerTrack.STATE_STYLE[stateOf(rec)].bg;
  var KIND_COLOR = { bad: "#ea6b62", warn: "#f2c744", ok: "#7cc47c", great: "#4aa3df", none: "#c8c0a8" };
  var gauge = (rt, compact) => {
    if (rt.ratio == null && rt.seen) return (0, import_tipFormat.zoneBar)({ pct: 0, zones: [{ to: 100, color: KIND_COLOR.none }], label: "No workers 0.00x", right: compact ? "" : "0 of 0" });
    if (rt.ratio == null) return `<div style="color:${COLOR.dim};font-size:10.5px">donor rating: not enough data (open his mines)</div>`;
    return (0, import_tipFormat.zoneBar)({ pct: Math.min(100, rt.ratio / 2 * 100), zones: [{ to: 17.5, color: KIND_COLOR.bad }, { to: 40, color: KIND_COLOR.warn }, { to: 60, color: KIND_COLOR.ok }, { to: 100, color: KIND_COLOR.great }], label: `${rt.label} ${rt.ratio.toFixed(rt.ratio < 1 ? 2 : 1)}x`, right: compact ? "" : `${fmt(Math.round(rt.actual))} of ${fmt(Math.round(rt.expected))}` });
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
      const g = import_tnt8.tnt.ikariam.get.city, ids = (g.list() || []).filter((c) => c.own).map((c) => c.id);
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
      html = import_tnt8.tnt.tableBuilder.buildTable("buildings") || "";
    } catch (e) {
    }
    const seen = [...new Set([...html.matchAll(/data-building-type="([^"]+)"/g)].map((m) => m[1]))];
    return seen.length ? seen : import_buildings.TNT_BUILDING_DEFINITIONS.map((d) => d.key);
  }
  function buildingsBlock(towns3) {
    const seen = towns3.filter((t) => t.buildings && Object.keys(t.buildings).length);
    if (!seen.length) return "";
    const mine = myBuildingAverages();
    const cell = "padding:0 5px;line-height:1.4;white-space:nowrap;text-align:center";
    const defOf = (type) => import_buildings.TNT_BUILDING_DEFINITIONS.find((d) => d.key === (type === "palaceOrColony" ? "palace" : type)) || {};
    const lvOf = (t, type) => type === "palaceOrColony" ? Math.max(0, ...["palace", "palaceColony"].map((k) => (t.buildings[k] || {}).level || 0)) || null : (t.buildings[type] || {}).level ?? null;
    const nameOf = (t, type) => type === "palaceOrColony" ? "Palace / Governor's Residence" : (t.buildings[type] || {}).name || defOf(type).name || type;
    const order = buildingColumnOrder();
    const have = new Set(seen.flatMap((t) => order.filter((k) => lvOf(t, k) != null)));
    const cols = order.filter((k) => have.has(k));
    const myAvg = (k) => mine[k] ? mine[k].sum / mine[k].n : null;
    const tipData = (k, lv) => {
      let max = 0;
      try {
        max = import_tnt8.tnt.settings.getMaxedLvl(k) || 0;
      } catch (e) {
      }
      const m = mine[k];
      return encodeURIComponent(JSON.stringify({ type: k === "palaceOrColony" ? "palace" : k, name: nameOf(seen[0], k), lv, max, myN: m ? m.n : 0, myAvg: m ? m.sum / m.n : 0, myBest: m ? m.best : 0 }));
    };
    const hd = (k) => {
      const top = Math.max(...seen.map((t) => lvOf(t, k) || 0));
      const d = defOf(k);
      return `<th style="${cell}" data-btip="${tipData(k, top)}">${d.icon ? `<img src="${d.icon}" alt="${esc(nameOf(seen[0], k))}" style="width:26px;height:22px;object-fit:contain;vertical-align:middle" onerror="this.replaceWith(document.createTextNode('${esc(nameOf(seen[0], k)).replace(/'/g, "")}'))">` : esc(nameOf(seen[0], k))}</th>`;
    };
    const col = (lv, my) => lv == null ? "" : my == null ? "" : lv - my > 0.05 ? "color:#b52a2a" : lv - my < -0.05 ? `color:${COLOR.up}` : "";
    const rowOf = (t) => {
      const shared = cols.filter((k) => lvOf(t, k) != null && myAvg(k) != null);
      const his = shared.reduce((a, k) => a + lvOf(t, k), 0) / (shared.length || 1);
      return `<tr><td style="${cell};text-align:left"><b>${esc(t.name)}</b> <span style="color:${COLOR.dim};font-size:10px" title="Last seen in the city view">${ago(t.bseen)}</span></td>${cols.map((k) => {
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
      return `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:20px;display:block" title="${esc(mDef[1])}, last 30 days"><polyline points="${d2}" fill="none" stroke="${hist[hist.length - 1][1] < hist[0][1] ? COLOR.down : "#4a8f3a"}" stroke-width="1.6"/></svg>`;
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
    const city = import_tnt8.tnt.ikariam.get.city.own(), map = /* @__PURE__ */ new Map();
    Object.values(city).forEach((c) => {
      if (c && c.islandId) {
        const o = map.get(c.islandId) || { id: c.islandId, towns: [] };
        o.towns.push(c.name || "");
        map.set(c.islandId, o);
      }
    });
    return [...map.values()].map((o) => {
      const sum = (0, import_intel.islandSummary)(recs, o.id);
      const meta = (sum.mines.wood || sum.mines.tradegood || {}).d || null;
      return { ...o, sum, meta };
    });
  }
  var islandTitle = (isl) => isl.meta ? `${esc(isl.meta.islandName || "island " + isl.id)}${isl.meta.x != null ? ` [${isl.meta.x}:${isl.meta.y}]` : ""}` : `island ${isl.id}`;
  var luxIcon = (good) => goodIcon({ kind: "tradegood", good }).replace("margin-right:4px;", "margin-right:2px;").replace("height:16px", "height:14px");
  var islandIcons = (isl) => {
    const m = isl.sum && isl.sum.mines || {};
    const d = m.tradegood && m.tradegood.d;
    return d ? luxIcon(d.good) : "";
  };
  var luxOfCity = (cityId) => {
    const c = import_tnt8.tnt.ikariam.get.city.own(cityId), m = c && /(\d+)\s*:\s*(\d+)/.exec(c.cityIslandCoords || "");
    return m ? luxOfCoords(m[1], m[2]) : "";
  };
  var luxOfCoords = (x, y) => {
    const isl = (import_tnt8.tnt.data.storage.island || {})[`${x}:${y}`];
    return isl && isl.tradegoodType ? luxIcon(isl.tradegoodType) : "";
  };
  var luxOfIsl = (d) => {
    if (!d) return "";
    if (d.x != null) {
      const i = luxOfCoords(d.x, d.y);
      if (i) return i;
    }
    const isl = d.islandId ? Object.values(import_tnt8.tnt.data.storage.island || {}).find((i) => i && String(i.id) === String(d.islandId)) : null;
    return isl && isl.tradegoodType ? luxIcon(isl.tradegoodType) : "";
  };
  var luxOfTownName = (name) => {
    const n = String(name || "").trim().toLowerCase();
    if (!n) return "";
    const own = Object.entries(import_tnt8.tnt.ikariam.get.city.own()).find(([, c]) => c && String(c.name || "").toLowerCase() === n);
    if (own) return luxOfCity(own[0]);
    for (const r of Object.values(db())) {
      const t = Object.values(r.towns || {}).find((t2) => String(t2.name || "").toLowerCase() === n);
      if (t) return luxOfIsl(t);
    }
    return "";
  };
  var weakOn = (recs, id) => recs.filter((r) => !r.self && (0, import_intel.donorRating)(r, /* @__PURE__ */ new Set([id])).kind === "bad");
  function orderedIslands(list2) {
    const order = ((import_tnt8.tnt.data.storage.playerTracker || {}).islandOrder || []).map(String);
    const rank = (i) => {
      const k = order.indexOf(String(i.id));
      return k < 0 ? 9999 : k;
    };
    return list2.map((i, n) => ({ i, n })).sort((a, b) => rank(a.i) - rank(b.i) || a.n - b.n).map((x) => x.i);
  }
  function islandFrame(isl, recs) {
    const mines = ["wood", "tradegood"].map((kind) => {
      const m = isl.sum.mines[kind];
      if (!m) return `<div class="tntIcMine" style="color:${COLOR.dim}">${kind === "wood" ? goodIcon({ kind: "wood" }) : ""}not seen yet</div>`;
      const d = m.d, total = d.total;
      const { own, others, rest } = (0, import_intel.mineShares)(m);
      const segs = total != null ? [{ n: own, color: "#7cc47c", title: "me" }, ...others.map((x, i) => ({ n: x.amount, color: PALETTE[i % PALETTE.length], title: x.name })), { n: rest, color: "#d8cfb4", title: "others" }] : [];
      return `<div class="tntIcMine"><span style="width:20px;display:inline-block">${goodIcon(d)}</span><span style="width:34px;display:inline-block;color:#542C0F">Lv ${fmt(d.level)}</span><span style="display:inline-block;width:calc(100% - 58px);vertical-align:middle">${total == null ? '<span style="color:' + COLOR.dim + '">open again</span>' : (0, import_tipFormat.segBar)({ segs, label: `me ${pctText(pct(own, total))}`, right: fmt(total) })}</span></div>`;
    }).join("");
    const weak = weakOn(recs, isl.id);
    return `<div class="tntIcFrame" data-go-idash="${isl.id}" data-isl-order="${isl.id}" draggable="true" title="Open the island dashboard (drag to move this frame)">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;white-space:nowrap"><span style="font-weight:bold;color:#542C0F;overflow:hidden;text-overflow:ellipsis">${islandIcons(isl)} ${islandTitle(isl)} <a class="tntPtGo" data-go-island="${isl.id}" title="Open this island in the game">&#8599;</a></span><span style="color:${COLOR.dim};font-size:10.5px">${isl.towns.length} own town${isl.towns.length === 1 ? "" : "s"} &middot; ${isl.sum.players.length} players</span></div>
      ${mines}
      <div style="font-size:10.5px;margin-top:2px">${weak.length ? `<b style="color:${COLOR.down}">${weak.length} weak donor${weak.length === 1 ? "" : "s"}</b>: ${esc(weak.slice(0, 2).map((r) => r.name).join(", "))}${weak.length > 2 ? "..." : ""}` : `<span style="color:${COLOR.dim}">no weak donors seen</span>`}</div>
    </div>`;
  }
  function orderedPlayers(recs) {
    var _a;
    const root = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
    const order = root.order || [], idx = (r) => {
      const i = Math.max(order.indexOf(rk(r)), order.indexOf(key(r.name)));
      return i < 0 ? 1e6 : i;
    };
    const own = ownIslandIds();
    const donated = (r) => (0, import_playerTrack.donationList)(r).filter((d) => own.has(d.islandId)).reduce((a, d) => a + (d.amount || 0), 0);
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
    const k = (import_tnt8.tnt.data.storage.playerTracker || {}).sortMode;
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
  var refreshIcon = (rec) => hsNow && hsNow.name === rec.name ? `<span style="font-weight:normal;font-size:10.5px;color:${COLOR.dim}" title="Reading the highscore lists">&#8635; ${hsNow.n}/${hsNow.total}</span>` : `<span class="tntPtGo" data-hs-refresh="${esc(rk(rec))}" style="cursor:pointer;font-weight:bold;color:#542C0F" title="Read this player's highscore lists now">&#8635;</span>`;
  function metricFrame(rec, mk2) {
    const m = METRICS.find((x) => x[0] === mk2) || METRICS[0], st = import_playerTrack.STATE_STYLE[stateOf(rec)];
    const sr = seriesOf(rec, mk2), last2 = sr[sr.length - 1], pos = (((rec.highscore || {})[m[3]] || []).slice(-1)[0] || {}).pos;
    const delta = (days) => {
      if (!last2) return null;
      const from = Date.now() - days * 864e5;
      const base = sr.filter((x) => x[0] <= from).slice(-1)[0] || sr[0];
      return sr.length >= 2 ? last2[1] - base[1] : null;
    };
    const chg = (d, l) => d === null ? `<span style="color:${COLOR.dim}">${l} ?</span>` : `<span style="color:${d > 0 ? COLOR.up : d < 0 ? COLOR.down : COLOR.dim}">${l} ${d > 0 ? "+" : ""}${fmt(d)}</span>`;
    const lastChange = [...sr].reverse().find((x, i, arr) => arr[i + 1] && arr[i + 1][1] !== x[1]);
    const lastStep = lastChange ? (() => {
      const i = sr.indexOf(lastChange);
      const dv = lastChange[1] - sr[i - 1][1];
      return `changed ${ago(lastChange[0])} ago <span style="color:${dv < 0 ? COLOR.down : COLOR.dim}">${dv > 0 ? "+" : ""}${fmt(dv)}</span>`;
    })() : "no change yet";
    const readAt = (rec.hsCat || {})[m[3]] || rec.hsScanAt || last2 && last2[0], readTxt = readAt ? `read ${ago(readAt)} ago \xB7 ` : "";
    return `<div class="tntIcFrame tntIcPlayer" data-go-player="${esc(rk(rec))}" data-order-name="${esc(rk(rec))}" style="border-left:4px solid ${st.c};${awayDim(rec)}${frameBg(rec) ? `background:${frameBg(rec)};` : ""}" title="Click for the details">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="color:${nameColor(rec)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${awayPre(rec)}${esc(rec.name)}${rec.allyTag ? ` <span style="font-weight:normal;color:${COLOR.dim}">[${esc(rec.allyTag)}]</span>` : ""} ${refreshIcon(rec)}${awayChip(rec)}</b>${stateChip(rec)}</div>
      <div style="font-size:10.5px;color:${COLOR.dim}">${esc(m[1])}${pos ? ` &middot; place ${fmt(pos)}` : ""}</div>
      <div style="font-size:15px;font-weight:bold;color:#542C0F;line-height:1.3">${last2 ? fmt(last2[1]) : "?"}</div>
      <div style="font-size:10.5px">${chg(delta(7), "7 days")} &middot; ${chg(delta(30), "30 days")}</div>
      ${spark(rec)}
      <div style="font-size:10px;color:${COLOR.dim};white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="When the list was read last, and when this figure last changed">${readTxt}${lastStep}</div>
    </div>`;
  }
  function playerFrame(rec, own) {
    if (sortKey() !== "donations") return metricFrame(rec, sortKey());
    const towns3 = (0, import_playerTrack.townList)(rec), rt = (0, import_intel.donorRating)(rec), pts = (rec.scores || []).slice(-1)[0]?.score ?? null;
    const dons = (0, import_playerTrack.donationList)(rec).filter((d) => own.has(d.islandId)), him = dons.reduce((a, d) => a + (d.amount || 0), 0);
    const week = Date.now() - 7 * 864e5, wk = rec.log.filter((e) => e.type === "donation" && !e.baseline && e.from != null && e.t >= week).reduce((a, e) => a + (e.to - e.from), 0);
    const last2 = rec.log.filter((e) => !e.baseline).slice(-1)[0], st = import_playerTrack.STATE_STYLE[stateOf(rec)];
    return `<div class="tntIcFrame tntIcPlayer" data-go-player="${esc(rk(rec))}" data-order-name="${esc(rk(rec))}" style="border-left:4px solid ${st.c};${awayDim(rec)}${frameBg(rec) ? `background:${frameBg(rec)};` : ""}" title="Click for the details">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="color:${nameColor(rec)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${awayPre(rec)}${esc(rec.name)}${rec.allyTag ? ` <span style="font-weight:normal;color:${COLOR.dim}">[${esc(rec.allyTag)}]</span>` : ""} ${refreshIcon(rec)}${awayChip(rec)}</b>${stateChip(rec)}</div>
      <div style="font-size:10.5px;color:${COLOR.dim}">${towns3.length} town${towns3.length === 1 ? "" : "s"} &middot; levels ${fmt(towns3.reduce((a, t) => a + (t.level || 0), 0))} &middot; ${pts == null ? "points ?" : fmt(pts) + " pts"}</div>
      ${gauge(rt, true)}
      <div style="font-size:10.5px">donated <b>${fmt(him)}</b> <span style="color:${wk > 0 ? COLOR.up : COLOR.dim}">${wk > 0 ? "+" + fmt(wk) + " / 7d" : "no gifts / 7d"}</span></div>
      ${spark(rec)}
      <div style="font-size:10px;color:${COLOR.dim};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last2 ? `${ago(last2.t)} ago: ${esc((0, import_playerTrack.describe)(last2))}` : "no change yet"}</div>
    </div>`;
  }
  var RES_ICON = (f) => `<img src="/cdn/all/both/resources/icon_${f}.png" alt="" style="height:26px;width:auto" onerror="this.remove()">`;
  var statTile = (icon5, big, label, sub) => `<div class="tntStat"><div class="tntStatIcon">${icon5}</div><div><div class="tntStatBig">${big}</div><div class="tntStatLabel">${label}</div><div class="tntStatSub">${sub}</div></div></div>`;
  var GRAPH_COLORS = ["#d62728", "#1f77b4", "#2ca02c", "#ff7f0e", "#9467bd", "#17becf", "#8c564b", "#e377c2", "#bcbd22"];
  var GRAPH_GREY = "#b8b09a";
  var graphMode = "exact";
  var graphHidden = /* @__PURE__ */ new Set();
  var graphSort = { k: "gain", dir: -1 };
  var METRICS = [["score", "Total score", "score", "score"], ["builders", "Master builders", null, "building_score_main"], ["buildings", "Building levels", null, "building_score_secondary"], ["research", "Scientists", null, "research_score_main"], ["researchLv", "Levels of research", null, "research_score_secondary"], ["army", "Military", "army_score_main", "army_score_main"], ["ships", "Gold stock", "trader_score_secondary", "trader_score_secondary"], ["offense", "Offensive points", "offense", "offense"], ["defense", "Defence points", "defense", "defense"], ["trade", "Trader", "trade", "trade"], ["resources", "Resources", "resources", "resources"], ["donations", "Donations", "donations", "donations"], ["pillaging", "Pillaging", "pillaging", "pillaging"]];
  var graphMetric = () => {
    const k = (import_tnt8.tnt.data.storage.playerTracker || {}).graphMetric;
    return METRICS.some((m) => m[0] === k) ? k : "donations";
  };
  var localSeries = (r, cat) => {
    const l = (r.highscore || {})[cat] || [];
    const out = l.map((e) => [e.t, e.points]);
    const last2 = l[l.length - 1];
    if (last2 && last2.seen && last2.seen > last2.t) out.push([last2.seen, last2.points]);
    return out;
  };
  var donationSeries = (r) => {
    const cur = /* @__PURE__ */ new Map(), out = [];
    for (const e of (r.log || []).filter((x) => x.type === "donation" && Number.isFinite(x.to)).sort((a, b) => a.t - b.t)) {
      cur.set(`${e.islandId}:${e.kind}`, e.to);
      const sum = [...cur.values()].reduce((a, v) => a + v, 0);
      if (out.length && out[out.length - 1][0] === e.t) out[out.length - 1][1] = sum;
      else out.push([e.t, sum]);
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
    const pt = import_tnt8.tnt.data.storage.playerTracker;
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
      for (let i = 0; i < recs.length; i += import_ikaMap.MULTI_MAX) {
        const part = recs.slice(i, i + import_ikaMap.MULTI_MAX);
        let hist = {};
        try {
          hist = (0, import_ikaMap.parseGrowthMulti)(await ikaGet((0, import_ikaMap.growthMultiUrl)(part.map((r) => r.name), ctx, m[2])));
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
    const d = (import_tnt8.tnt.data.storage.playerTracker || {}).graphRange;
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
      const pt0 = import_tnt8.tnt.data.storage.playerTracker || {};
      graphMode = pt0.graphModeV === 2 && ["exact", "abs", "pct", "shape"].includes(pt0.graphMode) ? pt0.graphMode : "exact";
      graphHidden.clear();
      (pt0.graphHide || []).forEach((n) => graphHidden.add(n));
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
    const chip3 = (attr, k, label, on) => `<span class="tntToggle${on ? " on" : ""}" ${attr}="${k}">${label}</span>`;
    const ctlHead = (t) => `<div style="margin:7px 0 2px;padding-top:4px;border-top:1px solid ${COLOR.dim};font-size:10.5px;font-weight:bold;letter-spacing:.4px;text-transform:uppercase;color:#542C0F">${t}</div>`;
    const metricBar = `${full ? ctlHead("Statistic").replace("margin:7px 0 2px;padding-top:4px;border-top:1px solid " + COLOR.dim + ";", "margin:0 0 2px;") : ""}<div style="margin:2px 0">${METRICS.map(([k, l]) => chip3("data-graph-metric", k, l, mk2 === k)).join("")}</div>`;
    const rangeBar = full ? `${ctlHead("Period")}<div style="margin:2px 0">${RANGES.map(([d, l]) => chip3("data-graph-range", d, l, days === d)).join("")}</div>` : "";
    const rangeRow = "";
    const rangeRight = full ? "" : `<span style="float:right"><span style="font-size:10.5px">Period:</span> ${RANGES.map(([d, l]) => chip3("data-graph-range", d, l, days === d)).join("")}</span>`;
    const title = `${mDef[1]}, ${dayText}`;
    const wrap = (body, extra = "") => {
      if (full) {
        graphCtl = `${metricBar}${rangeBar}${extra}`;
        return body;
      }
      return foldBox(focus ? "pgraph" : "graph", title, `(<a class="tntPtGo" data-go-graphs="1" style="color:#542C0F">open the graph page</a>)`, `${metricBar}${rangeRow}${extra}${body}`);
    };
    if (all.length < 2) return mk2 === "donations" && !full && ikaOn() ? "" : wrap(`<div style="color:${COLOR.dim};padding:4px 2px">${metricBusy === mk2 ? "Loading ..." : ikaOn() && mDef[2] ? "No history yet for this. It is fetched once a day for the players you follow." : "No history yet. TNT reads the highscore of every followed player every few hours; a line needs two readings, so it appears after the second one."}</div>${full ? `<div style="font-size:10.5px;color:${COLOR.dim};padding:2px">Tracked: ${recs.filter((r) => !r.self).map((r) => esc(r.name)).join(", ") || "nobody yet"}</div>` : ""}`);
    const me = recs.find((r) => r.self);
    const mePts = me && seriesOf(me, mk2).map(([t, p]) => ({ t, p })).filter((x) => x.t >= from);
    if (mePts && mePts.length >= 2) all.push({ name: me.name, me: true, pts: mePts, gain: mePts[mePts.length - 1].p - mePts[0].p, pct: mePts[0].p > 0 ? (mePts[mePts.length - 1].p - mePts[0].p) / mePts[0].p * 100 : 0 });
    const rankOf = (l) => all.filter((x) => !x.me && x.gain > l.gain).length;
    const colorOf = (l) => l.me ? "#222" : rankOf(l) < GRAPH_COLORS.length ? GRAPH_COLORS[rankOf(l)] : GRAPH_GREY;
    const sel2 = (import_tnt8.tnt.data.storage.playerTracker || {}).graphSel || "all";
    const others = all.filter((l) => !l.me).sort((a, b) => a.gain - b.gain);
    const presetOut = focus ? new Set(others.filter((l) => l.name !== focus && !pgShown.has(l.name)).map((l) => l.name)) : new Set(sel2 === "me" ? others.map((l) => l.name) : sel2 === "top5" ? others.slice(0, Math.max(0, others.length - 5)).map((l) => l.name) : sel2 === "small5" ? others.slice(5).map((l) => l.name) : []);
    const isOff = (l) => focus ? presetOut.has(l.name) : graphHidden.has(l.name) || presetOut.has(l.name);
    const lines = all.filter((l) => !isOff(l));
    const val2 = (l, x) => graphMode === "exact" ? x.p : graphMode === "pct" ? l.pts[0].p > 0 ? (x.p - l.pts[0].p) / l.pts[0].p * 100 : 0 : x.p - l.pts[0].p;
    const shape = graphMode === "shape";
    const peak = (l) => Math.max(1e-9, ...l.pts.map((x) => Math.abs(val2(l, x))));
    const norm = (l, x) => shape ? val2(l, x) / peak(l) : val2(l, x);
    const W = 600, H = full ? 300 : 120;
    let svg = `<div style="color:${COLOR.dim};padding:8px">All lines are hidden. Click a name below to show it.</div>`;
    if (lines.length) {
      const allV = lines.flatMap((l) => l.pts.map((x) => norm(l, x)));
      let lo = Math.min(0, ...allV), hi2 = Math.max(0, ...allV);
      if (graphMode === "exact") {
        const mx = Math.max(...allV);
        lo = Math.min(0, ...allV);
        hi2 = mx + Math.max(1e-9, (mx - lo) * 0.03);
      }
      if (hi2 - lo < 1e-9) hi2 = lo + 1;
      const t0 = Math.min(...lines.map((l) => l.pts[0].t)), t1 = Math.max(...lines.map((l) => l.pts[l.pts.length - 1].t));
      const X = (t) => 4 + (t - t0) / Math.max(1, t1 - t0) * (W - 8), Y = (v) => H - 6 - (v - lo) / Math.max(1e-9, hi2 - lo) * (H - 14);
      const tickFr = full ? [0, 1 / 8, 2 / 8, 3 / 8, 4 / 8, 5 / 8, 6 / 8, 7 / 8, 1] : [0, 0.25, 0.5, 0.75, 1];
      const ticks = tickFr.map((f) => lo + (hi2 - lo) * f);
      const yText = (v) => shape ? `${Math.round(v * 100)}%` : graphMode === "pct" ? `${v.toFixed(v < 10 ? 1 : 0)}%` : fmtShort(v);
      const grid = full ? ticks.map((v) => `<line x1="4" x2="${W - 4}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e5d9ab" vector-effect="non-scaling-stroke"/>`).join("") : `<line x1="4" x2="${W - 4}" y1="${H - 6}" y2="${H - 6}" stroke="#bbb"/>`;
      const zero = lo < 0 ? `<line x1="4" x2="${W - 4}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#8a7a5a" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>` : "";
      const strong = (l) => l.me || rankOf(l) < GRAPH_COLORS.length;
      const poly = zero + lines.slice().sort((a, b) => strong(a) - strong(b) || (a.me ? 1 : 0) - (b.me ? 1 : 0)).map((l) => {
        return `<polyline fill="none" stroke="${colorOf(l)}" stroke-width="${l.me ? 3 : strong(l) ? 2.2 : 1}" ${l.me ? 'stroke-dasharray="6 3" ' : ""}${strong(l) ? "" : 'opacity="0.8" '}vector-effect="non-scaling-stroke" points="${l.pts.map((x) => `${X(x.t).toFixed(1)},${Y(norm(l, x)).toFixed(1)}`).join(" ")}"><title>${esc(l.me ? "Me" : l.name)}</title></polyline>`;
      }).join("");
      const chart = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block;background:#fbf4dc;border:1px solid #d9c98f">${grid}${poly}</svg>`;
      if (full) {
        const dts = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1].map((f) => new Date(t0 + (t1 - t0) * f)).map((d) => `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`);
        svg = `<div style="display:flex;gap:4px"><div style="position:relative;width:46px;height:${H}px;font-size:10px;color:${COLOR.dim};flex:none">${ticks.map((v) => `<div style="position:absolute;right:2px;top:${(Y(v) / H * 100).toFixed(1)}%;transform:translateY(-50%)">${yText(v)}</div>`).join("")}</div><div style="flex:1;min-width:0">${chart}<div style="display:flex;justify-content:space-between;font-size:10px;color:${COLOR.dim}">${dts.map((d) => `<span>${d}</span>`).join("")}</div></div></div>`;
      } else svg = chart;
    }
    const modeBtn = (k, label) => chip3("data-graph-mode", k, label, graphMode === k);
    const presets = full ? `${ctlHead("Players shown")}<div style="margin:2px 0">${chip3("data-graph-sel", "all", "All", sel2 === "all")}${chip3("data-graph-sel", "top5", "Biggest 5", sel2 === "top5")}${chip3("data-graph-sel", "small5", "Smallest 5", sel2 === "small5")}${chip3("data-graph-sel", "me", "Only me", sel2 === "me")}</div>` : "";
    const note = { exact: "the real value of each player at every reading", abs: "points gained per player", pct: "growth in % of each player's own score", shape: "each line scaled to its own highest value" }[graphMode];
    const sortVal = { name: (l) => String(l.me ? "Me" : l.name).toLowerCase(), total: (l) => l.pts[l.pts.length - 1].p, gain: (l) => l.gain, pct: (l) => l.pct || 0 }[graphSort.k] || ((l) => l.gain);
    const byBig = all.slice().sort((a, b) => {
      const x = sortVal(a), y = sortVal(b);
      return (x < y ? -1 : x > y ? 1 : 0) * graphSort.dir || b.gain - a.gain;
    });
    const shown = full ? byBig : byBig.filter((l, i) => i < 12 || l.me || focus && l.name === focus);
    const legItem = (l) => {
      const off = isOff(l);
      return `<a class="tntPtGo" ${focus ? "data-pg-line" : "data-graph-hide"}="${esc(l.name)}"${!focus && presetOut.has(l.name) ? ' data-preset-off="1"' : ""} title="Click to ${off ? "show" : "hide"} this line" style="display:flex;align-items:center;gap:5px;white-space:nowrap;cursor:pointer;text-decoration:none;color:#542C0F;padding:1px 3px;border-bottom:1px dotted #e2d6a8;${off ? "opacity:.4;text-decoration:line-through" : ""}"><b style="color:${colorOf(l)};flex:none;width:12px;text-align:center">${l.me ? "\u2509" : "\u25A0"}</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;${l.me ? "font-weight:bold" : ""}">${l.me ? "Me" : esc(l.name)}</span><span title="Latest reading" style="flex:none;width:84px;text-align:right;font-variant-numeric:tabular-nums">${fmt(l.pts[l.pts.length - 1].p)}</span><span style="flex:none;width:76px;text-align:right;font-variant-numeric:tabular-nums">${l.gain > 0 ? "+" : ""}${fmt(l.gain)}</span><span style="flex:none;width:46px;text-align:right;color:${COLOR.dim};font-variant-numeric:tabular-nums">${l.pct ? `${l.pct > 0 ? "+" : ""}${l.pct.toFixed(l.pct < 10 ? 1 : 0)}%` : ""}</span></a>`;
    };
    const legHead = (() => {
      const th = (k, label, w, left) => `<a class="tntPtGo" data-graph-sort="${k}" title="Click to sort by ${label}" style="cursor:pointer;text-decoration:none;color:#542C0F;${left ? "flex:1" : `flex:none;width:${w}px;text-align:right`}">${label}${graphSort.k === k ? graphSort.dir < 0 ? " \u25BC" : " \u25B2" : ""}</a>`;
      return `<div style="display:flex;gap:5px;padding:1px 3px;border-bottom:1px solid ${COLOR.dim};font-weight:bold;color:#542C0F"><span style="flex:none;width:12px"></span>${th("name", "Player", 0, true)}${th("total", "Total", 84)}${th("gain", "Gain", 76)}${th("pct", "%", 46)}</div>`;
    })();
    const dFmt = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const dStart = Math.min(...all.map((l) => l.pts[0].t)), dEnd = Math.max(...all.map((l) => l.pts[l.pts.length - 1].t));
    const waiting = recs.filter((r) => !r.self).map((r) => ({ name: r.name, n: seriesOf(r, mk2).filter((x) => x[0] >= from).length })).filter((x) => x.n < 2).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
    const waitItem = (w) => `<div title="A line needs two readings; the next highscore read adds it" style="display:flex;align-items:center;gap:5px;white-space:nowrap;color:${COLOR.dim};padding:1px 3px;border-bottom:1px dotted #e2d6a8"><b style="flex:none;width:12px;text-align:center;color:#c8c0a8">\u25A1</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(w.name)}</span><span style="flex:none;text-align:right;font-style:italic">${w.n ? "1 reading" : "no reading yet"}</span></div>`;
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
    const rated = recs.filter((r) => !r.self).map((r) => ({ r, rt: (0, import_intel.donorRating)(r) })).filter((x) => x.rt.ratio != null).sort((a, b) => a.rt.ratio - b.rt.ratio);
    const weakest = rated.slice(0, 5);
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Intelligence Center</h3><div class="content" style="padding:4px 8px;">
      <div class="tntStats">
        ${statTile('<span style="display:inline-block;height:30px;overflow:hidden;border-radius:4px;line-height:0"><img src="/cdn/all/both/layout/btn_island.jpg" alt="" style="height:90px;width:auto;display:block"></span>', islands.length, `island${islands.length === 1 ? "" : "s"} of yours`, `${islands.length * 2} mines, ${seenMines} seen`)}
        ${statTile(RES_ICON("wood"), fmt(allTotal), "donated by everyone", "in the mines we have seen")}
        ${statTile(RES_ICON("wood"), `<span style="color:${COLOR.up}">${fmt(myTotal)}</span>`, "donated by you", `${pctText(pct(myTotal, allTotal))} of all`)}
        ${statTile(RES_ICON("population"), recs.length, `player${recs.length === 1 ? "" : "s"} followed`, `${weakest.length} rated`)}
      </div>
      ${orderSecs([
      foldBox("islands", "Islands", "(click a frame for the island dashboard)", `<div class="tntIcGrid tntIcIsl">${orderedIslands(islands).map((i) => islandFrame(i, recs)).join("") || "<div>No island of yours is known yet.</div>"}</div>`),
      weakest.length ? foldBox("bad", "Weakest donors", "(his donations against the share his workers ask for; 1.0x = fair)", `<div class="tntIcGrid tntIcWide">${weakest.map((x) => `<div class="tntIcFrame" data-go-player="${esc(x.r.name)}" style="padding:3px 6px"><div style="display:flex;justify-content:space-between"><b>${esc(x.r.name)}</b>${stateChip(x.r)}</div>${gauge(x.rt, false)}</div>`).join("")}</div>`) : "",
      dashBattles(),
      dashSpies(),
      donationGraph(recs),
      foldBox("players", "Players", `(click for the details, click the tag to set friend / neutral / enemy${awaySummary(recs)})`, `${sortBar()}<div class="tntIcGrid" id="tntIcPlayers">${orderedPlayers(recs).map((r) => playerFrame(r, own)).join("") || "<div>No players yet. Visit your islands and open the mines.</div>"}</div>`)
    ])}
    </div></div>`;
  }
  function islandDashboard(recs, id) {
    const isl = ownIslandList(recs).find((i) => i.id === id) || { id, towns: [], sum: (0, import_intel.islandSummary)(recs, id), meta: null };
    if (!isl.meta) isl.meta = (isl.sum.mines.wood || isl.sum.mines.tradegood || {}).d || null;
    const mineSection = (kind) => {
      const m = isl.sum.mines[kind];
      if (!m) return `<h4>${kind === "wood" ? "Saw Mill" : "Luxury mine"}</h4><div style="color:${COLOR.dim}">Not seen yet: open the mine once.</div>`;
      const d = m.d, total = d.total;
      const maxAmt = Math.max(1, d.own || 0, ...m.donors.map((x) => x.amount));
      const row = (name, amount2, workers, rating, color2, link, st) => `<tr><td>${link}${st || ""}</td><td class="r">${fmt(workers)}</td><td class="r">${fmt(amount2)}</td><td>${(0, import_tipFormat.bar)({ pct: pct(amount2, maxAmt), label: total ? pctText(pct(amount2, total)) : "", kind: color2 })}</td><td>${rating}</td></tr>`;
      return `<h4>${mineLink(d)} ${esc((0, import_playerTrack.mineName)(d))} level ${fmt(d.level)} <span style="font-weight:normal;color:${COLOR.dim}">${total == null ? "" : `all donated ${fmt(total)}, ${fmt(d.totalWorkers)} workers`} &middot; seen ${ago(d.seen)} ago</span></h4>
        <table><colgroup><col style="width:28%"><col style="width:10%"><col style="width:14%"><col style="width:24%"><col style="width:24%"></colgroup>
        <tr><th>Player</th><th class="r" title="Workers">${(0, import_icons.icon)("citizen", "Workers")}</th><th class="r" title="Donated">${goodIcon({ kind: "wood" })} Donated</th><th>Share of donations</th><th>Donor rating (fair share asks ${"workers share"})</th></tr>
        ${total == null || m.donors.some((x) => find(x.name)?.self) ? "" : row("me", d.own || 0, null, "", "ok", '<b style="color:' + COLOR.up + '">Me</b>')}
        ${m.donors.map((x) => {
        const rt = x.ratio == null ? { ratio: null } : { ratio: x.ratio, ...(0, import_intel.ratingLabel)(x.ratio, x.amount), actual: x.amount, expected: x.expected };
        const rec = find(x.name);
        return row(x.name, x.amount, x.workers, gauge(rt.ratio == null ? rt : rt, true), "info", `<a class="tntPtGo" data-go-player="${esc(rec ? rk(rec) : x.name)}">${esc(x.name)}</a>`, rec ? " " + stateChip(rec) : "");
      }).join("")}</table>`;
    };
    const players = isl.sum.players;
    return `${crumbs(islandIcons(isl) + " " + islandTitle(isl))}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>${islandIcons(isl)} ${islandTitle(isl)}</h3><div class="content" style="padding:4px 8px;">
      <div>Your towns here: <b>${esc(isl.towns.join(", ") || "none")}</b> <a class="tntPtGo" data-go-island="${id}">open the island in the game</a></div>
      ${frameOn("icIsl_wood") ? mineSection("wood") : ""}${frameOn("icIsl_lux") ? mineSection("tradegood") : ""}
      ${frameOn("icIsl_players") ? `<h4>Players with towns on this island (${players.length})</h4>
      <table><colgroup><col style="width:22%"><col style="width:10%"><col style="width:10%"><col style="width:34%"><col style="width:24%"></colgroup>
      <tr><th>Player</th><th>Alliance</th><th>Status</th><th>Towns here</th><th>Donor rating here</th></tr>
      ${players.map((r) => `<tr><td><a class="tntPtGo" data-go-player="${esc(rk(r))}">${esc(r.name)}</a></td><td>${allyLink(r)}</td><td>${stateChip(r)}</td><td style="white-space:normal">${Object.values(r.towns).filter((t) => t.islandId === id).map((t) => `${esc(t.name)} <span style="color:${COLOR.dim}">L${fmt(t.level)}${t.state ? " " + esc(t.state) : ""}${t.plague ? " plague" : ""}</span>`).join(", ")}</td><td>${gauge((0, import_intel.donorRating)(r, /* @__PURE__ */ new Set([id])), true)}</td></tr>`).join("") || '<tr><td colspan="5" style="color:' + COLOR.dim + '">No other player seen here.</td></tr>'}
      </table>` : ""}</div></div>`;
  }
  var savedMsgs = () => import_tnt8.tnt.data.storage.savedMessages || [];
  var msgPicked = /* @__PURE__ */ new Set();
  var msgOpen = /* @__PURE__ */ new Set();
  var msgText = null;
  var msgArmed = false;
  function messagesView() {
    const all = savedMsgs().slice().reverse();
    for (const k of [...msgPicked]) if (!all.some((m) => m.key === k)) msgPicked.delete(k);
    const rows = all.map((m) => `<div class="tntMsgRow" style="border-bottom:1px solid #d9c98f;padding:3px 0"><div class="tntMsgLine" data-msg-open="${esc(m.key)}" style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" class="tntMsgTick" data-msg-key="${esc(m.key)}" ${msgPicked.has(m.key) ? "checked" : ""} style="margin:0;width:18px" /><span style="width:110px;font-weight:bold">${esc(m.sender || "-")}</span><span style="flex:1">${esc(m.subject || "-")}</span><span style="width:130px">${esc(m.town || "-")}</span><span style="width:120px;color:${COLOR.dim}">${esc(m.date || "-")}</span></div>${msgOpen.has(m.key) ? `<div style="white-space:pre-wrap;margin:4px 0 2px 28px;padding:6px 8px;background:#fff9;border-radius:3px">${esc(m.body || "(no text saved)")}</div>` : ""}</div>`).join("");
    return `${crumbs("Diplomacy messages")}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Saved diplomacy messages (${all.length})</h3><div class="content" style="padding:4px 8px;">
      <div style="margin:4px 0"><input type="button" class="button tntMsgAll" value="Select all" /> <input type="button" class="button tntMsgNone" value="Select none" /> <input type="button" class="button tntMsgGen" value="Generate text" /> <input type="button" class="button tntMsgDel" value="${msgArmed ? "Click again to delete " + msgPicked.size : "Delete selected"}" /></div>
      ${all.length ? rows : "Nothing saved yet. Tick messages in the Diplomatic Advisor inbox and press Save to TNT."}
      ${msgText != null ? `<div style="margin-top:8px"><b>Text</b> <input type="button" class="button tntMsgCopy" value="Copy text" /> <input type="button" class="button tntMsgClose" value="Close text" /><textarea readonly class="tntMsgTa" style="width:98%;height:220px;font:12px monospace;box-sizing:border-box;display:block;margin-top:4px">${esc(msgText)}</textarea></div>` : ""}
    </div></div>`;
  }
  function onMsgClick(t) {
    const chosen = () => savedMsgs().filter((m) => msgPicked.has(m.key));
    if (t.closest(".tntMsgAll")) savedMsgs().forEach((m) => msgPicked.add(m.key));
    else if (t.closest(".tntMsgNone")) msgPicked.clear();
    else if (t.closest(".tntMsgGen")) {
      const sel2 = chosen();
      msgText = sel2.length ? (0, import_savedMessages2.formatMessages)(sel2) : "Tick messages first.";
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
      const sel2 = chosen();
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
          l = (0, import_savedMessages2.removeSaved)(l, m.key);
          msgPicked.delete(m.key);
        });
        import_tnt8.tnt.data.storage.savedMessages = l;
        save();
      }
    } else if (t.closest(".tntMsgTick")) {
      const k = t.closest(".tntMsgTick").getAttribute("data-msg-key");
      if (msgPicked.has(k)) msgPicked.delete(k);
      else msgPicked.add(k);
      return true;
    } else {
      const line2 = t.closest("[data-msg-open]");
      if (!line2) return false;
      const k = line2.getAttribute("data-msg-open");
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
    const pt = import_tnt8.tnt.data.storage.playerTracker;
    if (!pt) return;
    pt.ikaListsTry = Date.now();
    try {
      const l = (0, import_ikaMap.parseSiteLists)(await ikaGetText(import_ikaMap.LISTS_URL));
      if (l) pt.ikaLists = { at: Date.now(), servers: l.servers, worlds: l.worlds };
    } catch (e) {
    }
    import_tnt8.tnt.core.storage.save();
  }
  var ikaListsBusy = false;
  function ensureIkaLists() {
    const pt = import_tnt8.tnt.data.storage.playerTracker;
    if (!pt || ikaListsBusy || import_tnt8.tnt.settings.get("icOnlineData", true) === false || typeof location === "undefined" || (0, import_ikaMap.lookupHost)(location.hostname, import_ikaMap.DEFAULT_LISTS).why === "host") return;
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
    const pt = import_tnt8.tnt.data.storage.playerTracker || {};
    return !!pt.ikaLists && !(0, import_ikaMap.lookupHost)(typeof location !== "undefined" ? location.hostname : "", pt.ikaLists).why;
  };
  async function ikaCtx() {
    const r = (0, import_ikaMap.lookupHost)(typeof location !== "undefined" ? location.hostname : "", (import_tnt8.tnt.data.storage.playerTracker || {}).ikaLists);
    return r.why ? { error: "No online data for this world." } : r;
  }
  var IKA_DAY = 24 * 3600 * 1e3;
  var ikaAutoBusy = false;
  async function ikaAuto() {
    const pt = import_tnt8.tnt.data.storage.playerTracker;
    if (!pt || ikaAutoBusy || !ikaOn() || import_tnt8.tnt.settings.get("icOnlineData", true) === false) return;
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
      for (let i = 0; i < recs.length; i += import_ikaMap.MULTI_MAX) {
        const part = recs.slice(i, i + import_ikaMap.MULTI_MAX), list2 = part.map((r) => r.name);
        let hist = {}, towns3 = {};
        try {
          hist = (0, import_ikaMap.parseGrowthMulti)(await ikaGet((0, import_ikaMap.growthMultiUrl)(list2, ctx)));
        } catch (e) {
          pt.ikaAutoErr = `growth: ${e && e.message}`;
        }
        try {
          towns3 = (0, import_ikaMap.parseCitiesMulti)(await ikaGet((0, import_ikaMap.citiesMultiUrl)(list2, ctx)));
        } catch (e) {
          pt.ikaAutoErr = `cities: ${e && e.message}`;
        }
        for (const r of part) {
          const k = r.name.toLowerCase(), h = hist[k], t = towns3[k];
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
  var hsLog = (pt, text) => {
    (pt.hsAutoLog || (pt.hsAutoLog = [])).push(`${(/* @__PURE__ */ new Date()).toTimeString().slice(0, 8)} ${text}`);
    if (pt.hsAutoLog.length > 30) pt.hsAutoLog.splice(0, pt.hsAutoLog.length - 30);
  };
  async function hsAuto() {
    const pt = import_tnt8.tnt.data.storage.playerTracker;
    if (!pt || hsAutoBusy || import_tnt8.tnt.settings.get("icAutoHighscore", true) === false || typeof import_tnt8.tnt.ikariam?.do?.highscore?.search !== "function" || !import_tnt8.tnt.ikariam.observer.snapshot().cityId) return;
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
      const last2 = Math.max(0, ...Object.values(r.hsCat || {}));
      if (last2 && !dueOf(r).length && (!r.hsScanAt || now - r.hsScanAt >= hsReread())) r.hsScanAt = last2;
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
        const d = await import_tnt8.tnt.ikariam.do.highscore.search(rec.name, type);
        if (d) {
          ok++;
          bad = 0;
          pt.hsAutoN = (pt.hsAutoN || 0) + 1;
          import_tnt8.tnt.core.bus.emit("ikariam:highscore.seen", d, "playerTracker");
        } else if (import_tnt8.tnt.ikariam.do.highscore.last()?.noRows) {
          bad = 0;
          hsLog(pt, `${rec.name} ${type}: not on this list`);
        } else {
          bad++;
          hsLog(pt, `${rec.name} ${type}: no list ${JSON.stringify(import_tnt8.tnt.ikariam.do.highscore.last())}`);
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
    const pt = import_tnt8.tnt.data.storage.playerTracker, rec = pt && recOf(name);
    if (!rec || hsAutoBusy || hsNow || typeof import_tnt8.tnt.ikariam?.do?.highscore?.search !== "function") return;
    hsAutoBusy = true;
    hsNow = { name: rec.name, n: 0, total: HS_TYPES.length };
    pt.hsRun = { name: rec.name, pk: rk(rec), at: Date.now() };
    rerender();
    let ok = 0;
    try {
      for (const type of HS_TYPES) {
        const d = await import_tnt8.tnt.ikariam.do.highscore.search(rec.name, type);
        if (d) {
          ok++;
          import_tnt8.tnt.core.bus.emit("ikariam:highscore.seen", d, "playerTracker");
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
      const info = (0, import_ikaMap.parseInfo)(await ikaGet((0, import_ikaMap.infoUrl)(rec.name, ctx)));
      const hist = (0, import_ikaMap.parseGrowth)(await ikaGet((0, import_ikaMap.donateUrl)(rec.name, ctx)));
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
      const towns3 = (m.towns || []).length ? `<h4>Towns: ${m.towns.length}</h4><table><tr><th>Town</th><th>Coords</th><th>Level</th><th>Wood</th><th>Luxury</th></tr>${m.towns.map((t) => `<tr><td>${esc(t.name)}</td><td>${esc(t.coords)}</td><td>${fmt(t.level)}</td><td>${fmt(t.wood)}</td><td>${GOODS[t.good] ? `<img src="/cdn/all/both/resources/icon_${GOODS[t.good]}.png" alt="" style="height:14px;vertical-align:middle" onerror="this.remove()"> ` : ""}${fmt(t.lux)}</td></tr>`).join("")}</table>
          <div>Total town levels <b>${fmt(m.towns.reduce((a, t) => a + (t.level || 0), 0))}</b>${(m.alliances || []).length ? `. Alliance history: ${m.alliances.map(esc).join(", ")}` : ""}</div>` : "";
      body = `${donate}${towns3}<div style="font-size:10.5px;color:${COLOR.dim}">Fetched ${ago(m.at)} ago from an online source (data may lag the game).</div>`;
    }
    return `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>Online data</h3><div class="content" style="padding:4px 8px;">
      <div>${btn} <span style="color:${COLOR.dim};font-size:10.5px">Updated automatically once a day (5 players per call).</span></div>${ikaMsg ? `<div style="color:#c0392b">${esc(ikaMsg)}</div>` : ""}${body}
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
    const wl = (import_tnt8.tnt.data.storage.playerTracker || {}).world;
    if (wl && Date.now() - wl.at < IKA_WAIT) {
      mapMsg = `World data was loaded ${ago(wl.at)} ago: next update in ${waitText(IKA_WAIT - (Date.now() - wl.at))}.`;
      rerender();
      return;
    }
    mapBusy = true;
    mapMsg = "";
    rerender();
    try {
      const names = new Set(Object.values(db()).map((r) => r.name.toLowerCase()));
      const w = (0, import_ikaMap.parseWorld)(await ikaGet((0, import_ikaMap.worldUrl)(ctx)), names);
      if (!w) mapMsg = "No online world data.";
      else {
        mapIslands = w.islands;
        const root = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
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
  var mapShown = (w) => w.towns.filter((t) => !find(t.pn)?.mapHidden);
  function mapLegend(w, own, recs) {
    const sw = (css2, text, extra = "") => `<div style="display:flex;align-items:center;gap:6px;margin:2px 0"><span style="display:inline-block;flex:none;width:11px;height:11px;box-sizing:border-box;${css2}"></span><span>${text}${extra}</span></div>`;
    const byState = {};
    mapShown(w).forEach((t) => {
      const r = find(t.pn), st = r ? stateOf(r) : "?";
      byState[st] = (byState[st] || 0) + 1;
    });
    const rows = Object.values(recs).map((r) => ({ r, n: w.towns.filter((t) => t.pn === r.name.toLowerCase()).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
    return `<b>Legend</b>
      ${sw("background:#bcd9f2", "Island with players")}${sw("border:2px solid #19c519", `Island with your towns (${own.length})`)}
      <div style="margin-top:4px;color:${COLOR.dim}">Followed players' towns</div>
      ${["friend", "neutral", "enemy", "?"].map((k) => sw(`background:${import_playerTrack.STATE_STYLE[k].c};border:1px solid #000`, k === "?" ? "status not set" : import_playerTrack.STATE_STYLE[k].t, ` <span style="color:${COLOR.dim}">${byState[k] || 0}</span>`)).join("")}
      <div style="color:${COLOR.dim}">A box split in four: players with different statuses on that island.</div>
      ${rows.length ? `<div style="margin-top:4px;color:${COLOR.dim}">Players on the map (untick to hide)</div>${rows.map(({ r, n }) => `<div style="display:flex;align-items:center;gap:4px;${r.mapHidden ? "opacity:.5;" : ""}"><input type="checkbox" class="tntMapShow" data-show-name="${esc(rk(r))}" title="Show this player on the map" style="margin:0;flex:none"${r.mapHidden ? "" : " checked"} />${sw(`background:${import_playerTrack.STATE_STYLE[stateOf(r)].c};border:1px solid #000`, `<a class="tntPtGo" data-go-player="${esc(rk(r))}">${esc(r.name)}</a>${r.allyTag ? ` <span style="color:${COLOR.dim}">[${esc(r.allyTag)}]</span>` : ""}`, ` <span style="color:${COLOR.dim}">${n}</span>`)}</div>`).join("")}` : ""}
      <div style="margin-top:6px;color:${COLOR.dim}">World data loaded ${ago(w.at)} ago (may lag the game). Click an island for its players. Change a player's status in the player view to recolour.</div>`;
  }
  function mapIsland(n, w, own, recs) {
    const x = Math.floor(n / 100), y = n % 100;
    const mine = own.filter((o) => o.x === x && o.y === y);
    const full = mapIslands && mapIslands[n];
    const fromSaved = w.towns.filter((t) => t.x === x && t.y === y).map((t) => [t.pn, t.cn, t.l, t.a, ""]);
    const list2 = full || fromSaved;
    const byPlayer = /* @__PURE__ */ new Map();
    list2.forEach(([pn, cn, l, a, st]) => {
      const k = pn.toLowerCase();
      const o = byPlayer.get(k) || { pn, a, towns: [] };
      o.towns.push({ cn, l });
      byPlayer.set(k, o);
    });
    const ownCity = Object.values(import_tnt8.tnt.ikariam.get.city.own()).find((c) => c && c.islandId && mine.length && new RegExp(`\\[?${x}\\s*:\\s*${y}\\]?`).test(String(c.cityIslandCoords || "")));
    const players = [...byPlayer.values()].sort((a, b) => b.towns.length - a.towns.length);
    return `<div style="display:flex;justify-content:space-between;align-items:center"><b>Island [${x}:${y}]</b><input type="button" class="button tntMapClear" value="Legend" /></div>
      ${mine.length ? `<div style="color:#1b8f1b">Your towns here: ${mine.map((o) => esc(o.name)).join(", ")}${ownCity ? ` <a class="tntPtGo" data-go-idash="${ownCity.islandId}">island dashboard</a>` : ""}</div>` : ""}
      ${!full && w ? `<div style="color:${COLOR.dim};margin:2px 0">${mapIslands ? "" : 'Only followed players shown: press "Reload world data" to see everyone on the island.'}</div>` : ""}
      ${players.length ? players.map((p) => {
      const r = find(p.pn);
      const c = r ? import_playerTrack.STATE_STYLE[stateOf(r)].c : "#999";
      return `<div style="margin:3px 0;padding-left:6px;border-left:4px solid ${c}"><b>${r ? `<a class="tntPtGo" data-go-player="${esc(rk(r))}">${esc(r.name)}</a>` : esc(p.pn)}</b>${p.a ? ` <span style="color:${COLOR.dim}">[${esc(p.a)}]</span>` : ""}${r ? ` <span style="color:${c}">${import_playerTrack.STATE_STYLE[stateOf(r)].t}</span>` : ""}<div style="color:${COLOR.dim}">${p.towns.map((t) => `${esc(t.cn)} L${t.l ?? "?"}`).join(", ")}</div></div>`;
    }).join("") : '<div style="color:' + COLOR.dim + '">Nobody known on this island.</div>'}`;
  }
  function mapTip(n) {
    const root = import_tnt8.tnt.data.storage.playerTracker || {}, w = root.world;
    if (!w) return "";
    const x = Math.floor(n / 100), y = n % 100;
    const here = mapShown(w).filter((t) => t.x === x && t.y === y);
    const hidden = w.towns.filter((t) => t.x === x && t.y === y).length - here.length;
    const mine = Object.values(import_tnt8.tnt.ikariam.get.city.own()).filter((c) => {
      const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || ""));
      return m && +m[1] === x && +m[2] === y;
    });
    const players = /* @__PURE__ */ new Map();
    here.forEach((t) => {
      const r = find(t.pn), k = r ? rk(r) : t.pn;
      const o = players.get(k) || { r, name: r ? r.name : t.pn, ally: r && r.allyTag || t.a, towns: [] };
      o.towns.push(t);
      players.set(k, o);
    });
    const st = (p) => p.r ? stateOf(p.r) : "?";
    const sum = (list2) => list2.reduce((a, p) => a + p.towns.length, 0);
    const groups = import_mapBox.BOX_ORDER.map((k) => ({ k, list: [...players.values()].filter((p) => st(p) === k).sort((a, b) => b.towns.length - a.towns.length) })).filter((g) => g.list.length);
    const frames = groups.map(({ k, list: list2 }) => (0, import_tipFormat.frame)(
      `<span style="color:${import_playerTrack.STATE_STYLE[k].c}">&#9632; ${k === "?" ? "status not set" : import_playerTrack.STATE_STYLE[k].t} &middot; ${sum(list2)} town${sum(list2) === 1 ? "" : "s"}</span>`,
      list2.map((p) => `<div style="margin:1px 0 3px;padding-left:6px;border-left:4px solid ${import_playerTrack.STATE_STYLE[k].c};white-space:normal;">${p.r ? awayPre(p.r) : ""}<b style="color:${import_playerTrack.STATE_STYLE[k].c} !important">${esc(p.name)}</b>${p.ally ? ` <span style="color:${COLOR.dim}">[${esc(p.ally)}]</span>` : ""}<div style="font-size:11px">${p.towns.sort((a, b) => (b.l || 0) - (a.l || 0)).map((t) => `<span style="white-space:nowrap">${esc(t.cn)} <b>${t.l ?? "?"}</b></span>`).join(", ")}</div></div>`).join("")
    ));
    const others = mapIslands && mapIslands[n] ? mapIslands[n].filter(([pn]) => !find(pn)).length : 0;
    const isl = (import_tnt8.tnt.data.storage.island || {})[`${x}:${y}`];
    return (0, import_tipFormat.tip)({
      minWidth: 280,
      title: `Island [${x}:${y}]`,
      titleSub: `${luxOfCoords(x, y)}${esc(isl && isl.name || "")}`,
      tag: `${here.length} followed town${here.length === 1 ? "" : "s"}`,
      extraBars: groups.length > 1 ? [(0, import_tipFormat.segBar)({ segs: groups.map((g) => ({ n: sum(g.list), color: import_playerTrack.STATE_STYLE[g.k].c })) })] : [],
      chipLines: frames.map((f) => [f]),
      notes: [mine.length ? `<span style="color:#1b8f1b">Your towns here: ${mine.map((c) => esc(c.name)).join(", ")}</span>` : "", others ? `${others} more town${others === 1 ? "" : "s"} of players you do not follow.` : "", hidden ? `${hidden} town${hidden === 1 ? "" : "s"} of players hidden on the map.` : "", "Click for the full list."],
      footer: `World data ${ago(w.at)} old`
    });
  }
  function mapView() {
    const root = import_tnt8.tnt.data.storage.playerTracker || {}, w = root.world, recs = db();
    const own = [];
    Object.values(import_tnt8.tnt.ikariam.get.city.own()).forEach((c) => {
      const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || ""));
      if (m) own.push({ x: +m[1], y: +m[2], name: c.name || "" });
    });
    const C2 = 7;
    let svg = "";
    if (w) {
      const occ = w.occupied.map((n) => `<rect x="${Math.floor(n / 100) * C2}" y="${n % 100 * C2}" width="${C2 - 1}" height="${C2 - 1}" fill="#bcd9f2"/>`).join("");
      const axis = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((n) => `<text x="${n * C2}" y="-1" font-size="6" fill="#8a7a5a" text-anchor="middle">${n}</text><text x="-1" y="${n * C2 + 2}" font-size="6" fill="#8a7a5a" text-anchor="end">${n}</text>`).join("");
      const sel2 = mapSel != null ? `<rect x="${Math.floor(mapSel / 100) * C2 - 1.5}" y="${mapSel % 100 * C2 - 1.5}" width="${C2 + 2}" height="${C2 + 2}" fill="none" stroke="#e08a00" stroke-width="1.6"/>` : "";
      const isl = /* @__PURE__ */ new Map();
      mapShown(w).forEach((t) => {
        const k = t.x * 100 + t.y;
        if (!isl.has(k)) isl.set(k, []);
        isl.get(k).push(t);
      });
      const dots = [...isl.values()].map((towns3) => {
        const list2 = towns3.map((t) => {
          const r = find(t.pn);
          return { t, r, st: r ? stateOf(r) : "?" };
        });
        const x = towns3[0].x * C2 - 1, y = towns3[0].y * C2 - 1, S = C2 + 1, h = S / 2;
        const q = (0, import_mapBox.quarters)(list2.map((e) => e.st));
        const fill2 = q ? q.map((k, i) => `<rect x="${x + i % 2 * h}" y="${y + Math.floor(i / 2) * h}" width="${h}" height="${h}" fill="${import_playerTrack.STATE_STYLE[k].c}"/>`).join("") : "";
        return `<g data-misl="${towns3[0].x * 100 + towns3[0].y}">${fill2}<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${q ? "transparent" : import_playerTrack.STATE_STYLE[list2[0].st].c}" stroke="#000" stroke-width=".6"/></g>`;
      }).join("");
      const mine = [...new Set(own.map((o) => o.x * 100 + o.y))].map((n) => `<rect x="${Math.floor(n / 100) * C2 - 1}" y="${n % 100 * C2 - 1}" width="${C2 + 1}" height="${C2 + 1}" fill="none" stroke="#19c519" stroke-width="1.8" data-misl="${n}"/>`).join("");
      svg = `<svg class="tntMapSvg" viewBox="${mapVbText()}" style="width:min(100%,calc(100vh - 215px));aspect-ratio:1/1;background:#f3ead0;border:1px solid #d9c98f;display:block;margin:2px auto;cursor:grab;touch-action:none">${occ}${axis}${dots}${mine}${sel2}</svg>
          `;
    }
    const wait2 = w && Date.now() - w.at < IKA_WAIT;
    const tools = `<span style="color:${COLOR.dim};font-size:10.5px">${mapBusy ? "Loading world data..." : w ? `World data ${ago(w.at)} old (updated automatically once a day)` : "World data has not been read yet: it is loaded automatically."}</span>${w ? ` <input type="button" class="button tntMapZoom" data-zoom="1.6" value="+" title="Zoom in (or Ctrl + mouse wheel)" /> <input type="button" class="button tntMapZoom" data-zoom="0.625" value="-" title="Zoom out" /> <input type="button" class="button tntMapZoom" data-zoom="0" value="Reset" /> <span style="color:${COLOR.dim};font-size:10.5px" title="Ctrl + wheel zooms at the cursor, drag moves the map, click an island for its players">Ctrl+wheel zoom, drag, click island</span>` : ""}`;
    return `<div class="tntPt" style="margin:0 0 3px;display:flex;flex-wrap:nowrap;gap:6px;align-items:center"><input type="button" class="button tntPtBack" value="\u25C0 Intelligence Center" />${tools}</div>${mapMsg ? `<div style="color:#c0392b">${esc(mapMsg)}</div>` : ""}${w && !sideBroken ? svg : w ? `<div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1;min-width:0">${svg}</div><div style="width:240px;flex:none;box-sizing:border-box;font-size:11px;padding:6px 8px;border:1px solid #d9c98f;background:#fff9">${mapSel != null ? mapIsland(mapSel, w, own, recs) : mapLegend(w, own, recs)}</div></div>` : ""}`;
  }
  function playerDetail(rec) {
    const rt = (0, import_intel.donorRating)(rec), st = stateOf(rec);
    const stateBtns = ["?", "friend", "neutral", "enemy"].map((k) => {
      const c = import_playerTrack.STATE_STYLE[k], on = st === k;
      return `<span class="tntIcSetState" data-set-state="${k}" data-state-name="${esc(rk(rec))}" title="${on ? "Selected: " : "Set to "}${c.t}" style="display:inline-block;padding:0 8px;border:1px solid ${c.c};border-radius:8px;font-size:11px;line-height:16px;cursor:pointer;white-space:nowrap;color:${on ? "#fff" : c.c};background:${on ? c.c : c.bg};font-weight:${on ? "bold" : "normal"};opacity:${on ? 1 : 0.6};${on ? "box-shadow:0 0 0 1px #fff inset;" : ""}">${on ? "&#10003; " : ""}${c.t}</span>`;
    }).join(" ");
    const why = rt.mines.length ? rt.mines.map((m) => {
      const l = (0, import_intel.ratingLabel)(m.ratio, m.actual);
      return `<div style="display:flex;gap:6px;align-items:center"><span style="width:22px">${goodIcon(m.d)}</span><span style="width:190px;white-space:nowrap">${m.d.islandId ? `<a class="tntPtGo" data-go-idash="${m.d.islandId}" title="Open the island page">${esc(m.d.islandName || "island " + m.d.islandId)}</a>` : esc(m.d.islandName || "island " + m.d.islandId)}${m.d.x != null ? ` <span style="color:${COLOR.dim}">[${m.d.x}:${m.d.y}]</span>` : ""}</span><span style="flex:1">${gauge({ ratio: m.ratio, actual: m.actual, expected: m.expected, ...l }, false)}</span></div>`;
    }).join("") : "";
    const none = rt.unrated.map((m) => {
      const amt = m.d.amount || 0;
      const bar5 = m.d.workers ? `<span style="color:${COLOR.dim}">not rated yet (open the mine again)</span>` : (0, import_tipFormat.zoneBar)({ pct: m.d.total > 0 ? Math.min(100, amt / m.d.total * 100) : 0, zones: [{ to: 100, color: amt > 0 ? KIND_COLOR.great : KIND_COLOR.none }], label: `Donated ${fmt(amt)}`, right: `of ${fmt(m.d.total || 0)} on the island` });
      return `<div style="display:flex;gap:6px;align-items:center"><span style="width:22px">${goodIcon(m.d)}</span><span style="width:190px;white-space:nowrap">${m.d.islandId ? `<a class="tntPtGo" data-go-idash="${m.d.islandId}" title="Open the island page">${esc(m.d.islandName || "island " + m.d.islandId)}</a>` : esc(m.d.islandName || "island " + m.d.islandId)}${m.d.x != null ? ` <span style="color:${COLOR.dim}">[${m.d.x}:${m.d.y}]</span>` : ""}</span><span style="flex:1">${bar5}</span></div>`;
    }).join("");
    return `${crumbs(esc(rec.name))}${frameOn("icPl_graph") ? donationGraph(Object.values(db()), false, rec.name) : ""}${!frameOn("icPl_status") ? "" : `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>Status and donor rating</h3><div class="content" style="padding:4px 8px;">
      <div>Status: ${stateBtns}</div>
      <h4>Donor rating <span style="font-weight:normal;color:${COLOR.dim}">(donated against the share his workers ask for)</span></h4>${why}${none}${rt.mines.length > 1 ? `<div style="border-top:1px solid ${COLOR.dim};margin:5px 0 3px;padding-top:3px"><div style="font-size:10.5px;font-weight:bold;color:#542C0F">Total, all islands</div>${gauge(rt, false)}</div>` : gauge(rt, false)}
      <div style="font-size:10.5px;color:${COLOR.dim}">Each mine's donations are shared out by workers: a player with 20% of the workers is expected to give about 20% of what is donated. The rating is what he gave divided by that, over all mines seen. Below 0.35x is poor, below 0.8x low, up to 1.2x fair, above that generous. Worker numbers are the ones shown when we last saw the mine.</div>
    </div></div>`}${frameOn("icPl_battles") ? battleBoxFor((0, import_battles.withPlayer)(bstore(), [rec.name, ...rec.aliases || []], ownTownNames()), "Battles with this player") : ""}${frameOn("icPl_online") ? ikaBox(rec) : ""}${box(rec)}`;
  }
  var bstore = () => {
    var _a;
    const r = (_a = import_tnt8.tnt.data.storage).battles || (_a.battles = { battles: {} });
    r.battles || (r.battles = {});
    let n = (0, import_battles.cleanup)(r);
    n += (0, import_battles.prune)(r, Number(opt("icBattleKeepDays", 365)));
    if (n) save();
    return r;
  };
  var ownTownNames = () => Object.values(import_tnt8.tnt.ikariam.get.city.own()).map((c) => c && c.name).filter(Boolean);
  var OUT_STYLE = { won: ["Won", "#1d7a1d"], lost: ["Lost", "#b52a2a"], draw: ["Draw", "#5d6670"], missing: ["Missing", "#b52a2a"], "?": ["?", "#8a7a5a"] };
  var outChip = (b) => {
    const o = OUT_STYLE[(0, import_battles.outcomeOf)(b, ownTownNames())];
    return `<b style="color:${o[1]}">${o[0]}</b>`;
  };
  var playerLinkName = (name) => name && find(name) ? `<a class="tntPtGo" data-go-player="${esc(rk(find(name)))}" style="color:#542C0F;font-weight:bold">${esc(name)}</a>` : esc(name || "?");
  var battleRow = (b) => `<tr class="tntBtRow" data-go-battle="${esc(b.key)}" style="cursor:pointer"><td title="${when(b.at)}">${esc(b.date || "")}</td><td>${esc(b.kind || b.listType || "")}</td><td>${b.x != null ? luxOfCoords(b.x, b.y) : ""}${esc(b.town)}${b.x != null ? ` [${b.x}:${b.y}]` : ""}</td><td>${playerLinkName((0, import_battles.opponent)(b, ownTownNames()))}</td><td class="r">${b.rounds || ""}</td><td>${outChip(b)}</td><td class="r">${(0, import_battles.lootTotal)(b) ? fmt((0, import_battles.lootTotal)(b)) : ""}</td></tr>`;
  var battleTable = (list2) => `<table><colgroup><col style="width:20%"><col style="width:9%"><col style="width:20%"><col style="width:20%"><col style="width:8%"><col style="width:13%"><col style="width:10%"></colgroup><tr><th>Date</th><th>Type</th><th>Town</th><th>Against</th><th class="r">Rounds</th><th>Result</th><th class="r">Loot</th></tr>${list2.map(battleRow).join("")}</table>`;
  var tallyText = (t) => `<b style="color:#1d7a1d">Won ${t.won}</b> &nbsp; <b style="color:#b52a2a">Lost ${t.lost}</b> &nbsp; <b style="color:#5d6670">Draw ${t.draw}</b> &nbsp; <b style="color:#b52a2a">Missing ${t.missing}</b>${t["?"] ? ` &nbsp; <span style="color:${COLOR.dim}">${t["?"]} not yet read in detail</span>` : ""}`;
  var battleFilter = "all";
  function battlesView() {
    const all = (0, import_battles.sorted)(bstore()), own = ownTownNames();
    const list2 = battleFilter === "all" ? all : all.filter((b) => (0, import_battles.outcomeOf)(b, own) === battleFilter);
    const chips = ["all", "won", "lost", "draw", "missing"].map((f) => `<input type="button" class="button tntBtFilter" data-bt-filter="${f}" value="${f === "all" ? "All" : OUT_STYLE[f][0]}" style="${battleFilter === f ? "outline:2px solid #b8860b" : ""}" />`).join(" ");
    return `${crumbs("Battles")}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>Battles</h3><div class="content" style="padding:4px 8px;">
      <div>${tallyText((0, import_battles.tally)(all, own))}</div>${lootLine(all)}<div style="margin:4px 0">${chips}</div>
      ${list2.length ? `<div style="max-height:420px;overflow:auto">${battleTable(list2)}</div>` : "<div>No battle stored yet. Open the Military window (Combat reports tab) and the list is stored. Open a report to store its details.</div>"}
      <div style="font-size:10.5px;color:${COLOR.dim};margin-top:4px">Stored when the game shows the Combat reports list or a report: no extra requests. The game keeps only a limited number of reports, TNT keeps ours.</div>
    </div></div>`;
  }
  var unitKey = (n) => String(n || "").toLowerCase().replace(/\bs\d{3}\b/g, "").replace(/[^a-z]/g, "");
  var unitOf = (name) => {
    const k = unitKey(name);
    return k ? [...import_units.TNT_FLEET_UNITS, ...import_units.TNT_ARMY_UNITS].find((u) => unitKey(u.name) === k || unitKey(u.key) === k) : null;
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
      const rows = b.outcome.filter((o) => o.round === rd);
      const sideRow = (o) => {
        const tiles = (o.cells || []).map((c) => {
          if (!c) return "";
          const u = unitOf(c.type), pic = u && u.icon ? `<img src="${u.icon}" alt="" title="${esc(c.type)}" style="height:36px;width:auto;display:block;margin:0 auto" onerror="this.replaceWith(document.createTextNode('${esc(c.type).replace(/'/g, "")}'))">` : `<div style="font-size:10px;height:36px;line-height:12px;overflow:hidden">${esc(c.type)}</div>`;
          return `<div style="min-width:56px;text-align:center;margin:0 3px;padding:2px;border-radius:4px;background:rgba(255,255,255,.28)">${pic}<div style="font-size:11px;font-weight:bold;color:#000">${fmt(c.units)} <span style="color:${c.lost ? "#b52a2a" : "#355"}">(-${fmt(c.lost)})</span></div></div>`;
        }).join("");
        return `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;min-height:56px;padding:4px 0">${tiles || '<span style="color:#fff">no units</span>'}</div>`;
      };
      const group = (side) => rows.filter((o) => o.side === side).map(sideRow).join("");
      const dr = b.detail && b.detail[rd];
      const gr = dr && dr.grid ? (0, import_battleGrid.unpackGrid)(dr.grid, bstore().layouts || {}) : null;
      if (gr) return `${head(rd)}<div id="militaryAdvisorDetailedReportView" class="tntGameGrid" style="display:inline-block">${(0, import_battleGrid.gridHtml)(gr)}</div>`;
      return `${head(rd)}<div style="border:1px solid #6a8fa5;border-radius:4px;overflow:hidden;background:${bg}"><div style="padding:1px 8px;font-size:11px;font-weight:bold;color:#fff;background:rgba(0,0,0,.28)">Attacker ${esc((b.attacker || {}).name || "")}</div>${group("attacker")}<div style="height:2px;background:rgba(255,255,255,.6)"></div>${group("defender")}<div style="padding:1px 8px;font-size:11px;font-weight:bold;color:#fff;background:rgba(0,0,0,.28)">Defender ${esc((b.defender || {}).name || "")}</div></div>`;
    }).join("");
  }
  function battleDetail(k) {
    const b = bstore().battles[k], own = ownTownNames();
    if (!b) return battlesView();
    const sd = (s) => s ? `${playerLinkName(s.name)}${s.tag ? ` [${esc(s.tag)}]` : ""}${s.town ? ` from ${luxOfTownName(s.town)}${esc(s.town)}` : ""}` : "?";
    const rounds = [...new Set((b.outcome || []).map((o) => o.round))];
    const out = rounds.map((rd) => [...new Set(b.outcome.filter((o) => o.round === rd).map((o) => o.group || 0))].map((g, gi) => {
      const rows = b.outcome.filter((o) => o.round === rd && (o.group || 0) === g);
      const types = rows.reduce((m, o) => ((o.cells || []).forEach((c, i) => {
        if (c && !m[i]) m[i] = c.type;
      }), m), []);
      return `${gi === 0 ? `<h4>Outcome of round ${rd} <span style="font-weight:normal;color:${COLOR.dim}">(units, lost in brackets)</span></h4>` : ""}<table><tr><th>Side</th>${types.map((t) => `<th class="r">${esc(t || "")}</th>`).join("")}</tr>${rows.map((o) => `<tr><td>${esc(o.name)}</td>${types.map((_, i) => {
        const c = (o.cells || [])[i];
        return `<td class="r">${c ? `${fmt(c.units)} <span style="color:${c.lost ? "#b52a2a" : COLOR.dim}">(-${fmt(c.lost)})</span>` : "-"}</td>`;
      }).join("")}</tr>`).join("")}</table>`;
    }).join("")).join("");
    const loot = (b.loot || []).length ? `<h4>Loot</h4><div>${b.loot.map((l) => `<b>${fmt(l.amount)}</b> ${esc(l.res || "(resource not recognised)")}`).join(" &nbsp; ")}</div>` : "";
    return `${crumbs('<a class="tntPtGo" data-go-battles="1" style="color:#542C0F">Battles</a>', esc(b.title || `Battle at ${b.town}`))}<div class="tntBox tntPt" style="width:100%;box-sizing:border-box"><h3>${esc(b.title || "Battle at " + b.town)}</h3><div class="content" style="padding:4px 8px;">
      <div style="float:right"><label style="cursor:pointer" title="Battles older than the keep time (365 days) are removed by TNT, unless kept"><input type="checkbox" data-bt-keep="${esc(k)}"${b.keep ? " checked" : ""}> Keep this battle</label></div>
      <div>${outChip(b)} &nbsp; ${esc(b.date)} ${b.rounds ? `&middot; ${b.rounds} round${b.rounds === 1 ? "" : "s"}` : ""} ${b.kind ? `&middot; ${esc(b.kind)} battle` : ""} &middot; ${b.x != null ? luxOfCoords(b.x, b.y) : ""}${esc(b.town)}${b.x != null ? ` [${b.x}:${b.y}]` : ""}</div>
      ${b.missing ? '<div style="color:#b52a2a;margin-top:4px">Your troops have been reported missing. The game gives no detail.</div>' : ""}
      ${b.attacker || b.defender ? `<div style="margin-top:4px">Attacker: ${sd(b.attacker)}<br>Defender: ${sd(b.defender)}</div>` : ""}
      ${b.winners || b.losers ? `<div style="margin-top:4px"><b style="color:#1d7a1d">Winners:</b> ${esc(b.winners)} &nbsp; <b style="color:#b52a2a">Losers:</b> ${esc(b.losers)}</div>` : ""}
      ${(b.result || []).length ? `<div style="margin-top:4px;color:${COLOR.dim}">${b.result.map(esc).join("<br>")}</div>` : ""}
      ${(b.outcome || []).length || Object.values(b.detail || {}).some((d) => d && d.grid) ? battleField(b, k) : ""}
      <details open style="margin-top:6px"><summary style="cursor:pointer;color:#542C0F">Numbers as tables</summary>${out}</details>
      ${loot}
      ${b.detail ? `<h4>Rounds <span style="font-weight:normal;color:${COLOR.dim}">(units, losses and morale of both sides, from the detailed report)</span></h4>${Object.entries(b.detail).map(([r, d]) => `<div style="margin-bottom:6px"><b>Round ${r}</b>${d.at ? ` <span style="color:${COLOR.dim}">${esc(new Date(d.at).toLocaleTimeString("en-GB"))}</span>` : ""}${[["Attacker", b.attacker, d], ["Defender", b.defender, d.def]].map(([lab, sd_, x]) => !x || x.units == null ? "" : `<div style="display:flex;gap:6px;align-items:center"><span style="width:150px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis" title="${lab}">${esc(sd_ ? sd_.name : lab)}</span><span style="width:110px">${fmt(x.units)} <span style="color:#b52a2a">(-${fmt(x.lost)})</span></span><span style="flex:1">${x.morale != null ? (0, import_tipFormat.bar)({ pct: x.morale, label: `Morale ${x.morale}%`, kind: x.morale >= 70 ? "ok" : x.morale >= 40 ? "warn" : "bad" }) : ""}</span></div>`).join("")}</div>`).join("")}` : ""}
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
    if (battleBusy || import_tnt8.tnt.settings.get("icAutoBattles", true) === false || Date.now() - (st.autoAt || 0) < BT_MIN_RUN) return;
    const api2 = import_tnt8.tnt.ikariam.do && import_tnt8.tnt.ikariam.do.battles;
    if (!api2) return;
    battleBusy = true;
    st.autoAt = Date.now();
    const log = (m) => {
      (st.autoLog || (st.autoLog = [])).push(`${(/* @__PURE__ */ new Date()).toTimeString().slice(0, 8)} ${m}`);
      if (st.autoLog.length > 14) st.autoLog.shift();
    };
    try {
      const ok = await api2.list();
      const todo = (0, import_battles.sorted)(st).filter((b) => b.id && !b.detailSeen).slice(0, Math.max(1, Number(opt("icBattleMax", 12)) || 12));
      log(`${why}: list ${ok ? "read" : "FAILED"}, ${todo.length} report${todo.length === 1 ? "" : "s"} to read`);
      if (!ok) {
        try {
          log(`reply: ${JSON.stringify(api2.last && api2.last()).slice(0, 400)}`);
        } catch (e) {
        }
      }
      let n = 0;
      for (const b of todo) {
        await new Promise((r) => setTimeout(r, BT_GAP));
        if (await api2.report(b.id)) n++;
      }
      if (todo.length) log(`read ${n} of ${todo.length}`);
      if (api2.round) {
        const need = (0, import_battles.sorted)(st).filter((b) => b.id && !b.missing && b.rounds > 0).flatMap((b) => Array.from({ length: Math.min(b.rounds, 12) }, (_, i) => [b.id, i + 1]).filter(([, r]) => !b.detail?.[r]?.grid)).slice(0, 12);
        let g = 0;
        for (const [id, r] of need) {
          await new Promise((res) => setTimeout(res, BT_GAP));
          if (await api2.round(id, r)) g++;
        }
        if (need.length) log(`grids: read ${g} of ${need.length} rounds`);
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
    const b = bstore().battles[key2], api2 = import_tnt8.tnt.ikariam.do && import_tnt8.tnt.ikariam.do.battles;
    if (roundBusy || !b || !b.id || b.missing || !(b.rounds > 0) || !api2 || !api2.round) return;
    const need = Array.from({ length: Math.min(b.rounds, 12) }, (_, i) => i + 1).filter((r) => !b.detail?.[r]?.grid);
    if (!need.length) return;
    roundBusy = true;
    try {
      for (const r of need) {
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
  var lootChips = (m) => Object.entries(m).map(([r, n]) => `<span style="white-space:nowrap;margin-right:8px"><img src="/cdn/all/both/resources/icon_${LOOT_ICON[r] || r}.png" alt="" title="${esc(r)}" style="height:16px;vertical-align:middle" onerror="this.remove()"> <b>${fmt(n)}</b> ${esc(r)}</span>`).join("");
  var lootLine = (list2) => {
    const t = (0, import_battles.lootSplit)(list2, ownTownNames()), g = Object.keys(t.gained).length, l = Object.keys(t.lost).length;
    return g || l ? `<div style="margin:3px 0">${g ? `<b style="color:#1d7a1d">Looted:</b> ${lootChips(t.gained)}` : ""}${l ? ` &nbsp; <b style="color:#b52a2a">Lost to them:</b> ${lootChips(t.lost)}` : ""}</div>` : "";
  };
  var battleBoxFor = (list2, title) => list2.length ? `<div class="tntBox tntPt" style="width:100%;box-sizing:border-box;margin-bottom:4px"><h3>${title}</h3><div class="content" style="padding:4px 8px;"><div>${tallyText((0, import_battles.tally)(list2, ownTownNames()))}</div>${lootLine(list2)}<div style="max-height:200px;overflow:auto">${battleTable(list2.slice(0, 20))}</div></div></div>` : "";
  var sstore = () => {
    var _a;
    return (_a = import_tnt8.tnt.data.storage).spies || (_a.spies = { homes: {} });
  };
  var spiesAt = (townId) => Object.values(sstore().homes || {}).reduce((a, h) => a + (((h.missions || []).find((m) => m.targetId === Number(townId)) || {}).count || 0), 0);
  var spyTag = (townId) => {
    const n = spiesAt(townId);
    return n ? ` <span style="color:#1d6a9a;font-weight:normal" title="Your spies in this town (last seen in the Hideout or spy mission window)">spies ${n}</span>` : "";
  };
  var spyResolved = null;
  var dashSpies = () => {
    var _a;
    const st = sstore(), ids = Object.keys(st.homes || {}).filter((id) => st.homes[id].at || (st.homes[id].missions || []).length);
    if (!ids.length) return foldBox("spies", "Spies", "", `<div style="color:${COLOR.dim}">Open the Hideout of one of your towns (and the spy mission window of a town) once, and TNT keeps where your spies are.</div>`);
    const names = {};
    let ownCount = 0, cityList2 = [];
    try {
      cityList2 = import_tnt8.tnt.ikariam.get.city.list() || [];
      cityList2.forEach((c) => {
        names[c.id] = c.name;
        if (c.own) ownCount++;
      });
    } catch (e) {
    }
    let isl = null;
    try {
      isl = import_tnt8.tnt.ikariam.get.island.current();
    } catch (e) {
    }
    const sum = (k) => ids.reduce((a, id) => a + (Number(st.homes[id][k]) || 0), 0);
    const targets = {};
    for (const id of ids) for (const m of st.homes[id].missions || []) {
      const t = targets[_a = m.targetId] || (targets[_a] = { id: m.targetId, town: m.town, x: m.x, y: m.y, owner: "", ally: "", from: [], total: 0, at: 0 });
      t.town = t.town || m.town;
      if (m.x != null) {
        t.x = m.x;
        t.y = m.y;
      }
      if (m.owner) {
        t.owner = m.owner;
        t.ally = m.ally || t.ally;
      }
      t.from.push({ id, name: names[id] || `town ${id}`, n: m.count || 0 });
      t.total += m.count || 0;
      t.at = Math.max(t.at, m.at || 0);
    }
    Object.values(targets).forEach((t) => {
      const r = (0, import_spyTarget.resolveSpyTarget)({ targetId: t.id, town: t.town, x: t.x, y: t.y, owner: t.owner, ally: t.ally }, { cities: cityList2, island: isl, records: Object.values(db()) });
      if (!r.owner && r.occupied) {
        const b = (0, import_battles.sorted)(bstore()).find((x) => x.town === (r.town || t.town) && (0, import_battles.opponent)(x, ownTownNames()));
        const nm = b && (0, import_battles.opponent)(b, ownTownNames());
        const rec = nm && find(nm);
        if (nm) {
          r.owner = nm;
          r.ownerId = rec ? rec.ownerId : null;
          r.ally = rec && rec.allyTag || r.ally;
        }
      }
      if (r.occupied) {
        const own = ownTownNames();
        r.how = (0, import_spyTarget.occupationKinds)((0, import_battles.sorted)(bstore()).filter((b) => b.town === (r.town || t.town)).map((b) => ({ kind: b.kind || b.listType, won: (0, import_battles.outcomeOf)(b, own) === "won", loot: (0, import_battles.lootTotal)(b) })));
      }
      t.how = r.how || [];
      Object.assign(t, { town: r.town || t.town, x: r.x, y: r.y, owner: r.owner, ally: r.ally, ownerId: r.ownerId, mine: r.mine, occupied: r.occupied });
    });
    spyResolved = Object.values(targets).map((t) => `${t.id} ${t.town} owner="${t.owner || ""}" xy=${t.x}:${t.y}${t.occupied ? " occupied " + (t.how || []).join("+") : ""}`);
    const list2 = Object.values(targets).sort((a, b) => b.total - a.total || String(a.town).localeCompare(String(b.town)));
    const rows = list2.map((t) => `<tr><td>${t.x != null ? luxOfCoords(t.x, t.y) : ""}<b>${esc(t.town)}</b>${t.x != null ? ` <span style="color:${COLOR.dim}">[${t.x}:${t.y}]</span>` : ""}${t.occupied ? ` <span style="color:#b52a2a" title="A town you occupy; it still belongs to its owner. Land or sea is read from your won battles there (a pillage does not occupy); the game's Military window has the exact tables.">occupied by you${t.how && t.how.length ? ` (${t.how.join(" + ")})` : ""}</span>` : ""}</td><td>${t.owner ? find(t.owner) ? `<a class="tntPtGo" data-go-player="${esc(rk(find(t.owner)))}">${esc(t.owner)}</a>` : esc(t.owner) : '<span style="color:' + COLOR.dim + '">?</span>'}${t.ally ? ` <span style="color:${COLOR.dim}">[${esc(t.ally)}]</span>` : ""}</td><td class="r"><b>${fmt(t.total)}</b></td><td>${t.from.sort((a, b) => b.n - a.n).map((f) => `${luxOfCity(f.id)}${esc(f.name)} <b>${f.n}</b>`).join("<br>")}</td><td style="color:${COLOR.dim}">${ago(t.at)} ago</td></tr>`).join("");
    const body = list2.length ? `<table class="tntFlex"><tr><th>Town</th><th>Owner</th><th class="r">Spies</th><th>Sent from</th><th>Seen</th></tr>${rows}</table>` : `<div style="color:${COLOR.dim}">None of your spies are in a foreign town (as last seen).</div>`;
    const oldest = Math.min(...ids.map((id) => st.homes[id].at || Date.now()));
    return foldBox("spies", "Spies abroad", `(${fmt(list2.length)} town${list2.length === 1 ? "" : "s"}, ${fmt(sum("abroad"))} spies; at home ${fmt(sum("home"))} of ${fmt(sum("capacity"))})`, `${body}<div style="margin-top:3px;font-size:10.5px;color:${COLOR.dim}">Hideouts read: ${ids.length} of ${ownCount || "?"} towns, oldest ${ago(oldest)} ago. Open a Hideout or a mission window to refresh.</div>`);
  };
  var dashBattles = () => {
    const all = (0, import_battles.sorted)(bstore());
    return all.length ? foldBox("battles", "Latest battles", '(click a row for the report, <a class="tntPtGo" data-go-battles="1" style="color:#542C0F">all battles</a>)', `<div>${tallyText((0, import_battles.tally)(all, ownTownNames()))}</div>${lootLine(all)}${battleTable(all.slice(0, 5))}`) : "";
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
    Object.values(import_tnt8.tnt.ikariam.get.city.own()).forEach((c) => {
      const m = c && /(\d+)\s*:\s*(\d+)/.exec(String(c.cityIslandCoords || ""));
      if (m) own.push({ x: +m[1], y: +m[2], name: c.name || "" });
    });
    return own;
  };
  var sideKind = () => nav.v === "map" && !!(import_tnt8.tnt.data.storage.playerTracker || {}).world ? "map" : nav.v === "graphs" ? "graphs" : "nav";
  var sideWanted = () => !sideBroken;
  var frameOn = (k) => opt(k, true) !== false;
  var SEC_KEYS = ["islands", "bad", "battles", "spies", "graph", "players"];
  function orderSecs(list2) {
    const order = (import_tnt8.tnt.data.storage.playerTracker || {}).secOrder || SEC_KEYS;
    const keyOf = (h) => (/data-sec="([^"]+)"/.exec(h) || [])[1];
    list2 = list2.filter((h) => !h || opt("icShow_" + keyOf(h), true) !== false);
    const rank = (h) => {
      const i = order.indexOf(keyOf(h));
      return i < 0 ? 99 : i;
    };
    return `<div id="tntSecs">${list2.filter(Boolean).map((h, n) => ({ h, n })).sort((a, b) => rank(a.h) - rank(b.h) || a.n - b.n).map((x) => x.h).join("")}</div>`;
  }
  var folded = (k) => !!((import_tnt8.tnt.data.storage.playerTracker || {}).fold || {})[k];
  var foldBox = (k, title, hint, body) => `<div class="tntFold" data-sec="${k}" style="border:1px solid #d9c98f;margin:6px 0;background:#fffdf5"><div data-fold="${k}" draggable="true" title="Click to ${folded(k) ? "open" : "fold"}, drag to move this frame" style="cursor:pointer;padding:3px 6px;background:#F0E3B8;font-weight:bold;color:#542C0F;user-select:none">${folded(k) ? "\u25B8" : "\u25BE"} ${title}${hint ? ` <span style="font-weight:normal;color:${COLOR.dim}">${hint}</span>` : ""}</div>${folded(k) ? "" : `<div style="padding:2px 6px 6px">${body}</div>`}</div>`;
  function navButtons() {
    const I = (d) => `<svg viewBox="0 0 16 16" width="14" height="14" style="vertical-align:-2px;margin-right:6px" fill="none" stroke="#542C0F" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const gameImg = (n) => `<img src="/cdn/all/both/minimized/${n}.png" alt="" style="height:24px;width:24px;vertical-align:middle;margin:-4px 5px -4px -2px" onerror="this.remove()">`;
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
    const btn = (attrs, label, icon5) => `<a class="button" ${attrs} style="cursor:pointer;display:block;box-sizing:border-box;width:100%;margin:3px 0;text-align:left;padding-left:12px">${ICON[icon5] || ""}${label}</a>`;
    return `${nav.v !== "dash" ? btn('data-back-dash="1"', "Intelligence Center", "back") : ""}
      ${ikaOn() ? btn('data-go-map="1"', "World view", "world") : ""}${btn('data-go-graphs="1"', "Graphs", "graphs")}${btn('data-go-battles="1"', `Battles (${Object.keys(bstore().battles).length})`, "battles")}${btn('data-go-messages="1"', `Diplomacy messages (${savedMsgs().length})`, "mail")}${btn('data-copy-all="1"', "Copy all as text", "copy")}`;
  }
  function autoStatus() {
    const pt = import_tnt8.tnt.data.storage.playerTracker || {}, recs = Object.values(db()), now = Date.now();
    const done = recs.filter((r) => r.hsScanAt && now - r.hsScanAt < hsReread()), last2 = done.sort((a, b) => b.hsScanAt - a.hsScanAt)[0];
    const next = Math.max(0, Math.round(((pt.hsAutoTry || 0) + hsGap() - now) / 6e4));
    const bs = bstore();
    const upToDate = done.length >= recs.length;
    const waiting = recs.filter((r) => !done.includes(r)).map((r) => {
      const left = r.hsTryAt ? Math.ceil((r.hsTryAt + HS_SKIP - now) / 6e4) : 0;
      return `${esc(r.name)} (${left > 0 ? `lists failed, tries again in ${left} min` : r.hsScanAt ? `last read ${ago(r.hsScanAt)} ago, due` : "not read yet"})`;
    });
    const row = (label, big, dot, sub) => `<div style="display:flex;align-items:center;gap:6px;padding:3px 4px;border-bottom:1px solid #e2d6a8"><span style="width:8px;height:8px;border-radius:50%;background:${dot};flex:none"></span><div style="min-width:0;flex:1"><div style="display:flex;justify-content:space-between;gap:6px"><b>${label}</b><span>${big}</span></div><div style="font-size:10px;color:${COLOR.dim};line-height:12px">${sub}</div></div></div>`;
    return `<div style="margin:2px 0 6px;font-size:11px;color:#542C0F;background:#fbf4dc;border:1px solid #d9c98f;border-radius:3px">
      ${row("Highscore", `${done.length} / ${recs.length}`, upToDate ? "#4aa84a" : "#e0a020", `${last2 ? `last ${esc(last2.name)}, ${ago(last2.hsScanAt)} ago` : "nothing read yet"}<br>${upToDate ? "all up to date" : `${waiting.length ? `waiting: ${waiting.slice(0, 3).join(", ")}${waiting.length > 3 ? " ..." : ""}<br>` : ""}next in about ${next} min`}`)}
      ${row("Battles", Object.keys(bs.battles).length, bs.autoOkAt ? "#4aa84a" : "#b0a888", bs.autoOkAt ? `read ${ago(bs.autoOkAt)} ago` : "not read yet")}
    </div>`;
  }
  function sideBoxes() {
    const k = sideKind(), w = (import_tnt8.tnt.data.storage.playerTracker || {}).world;
    const nav1 = { title: "Navigation", html: navButtons() };
    const status = { title: "Status", html: autoStatus() };
    if (k === "map") return [{ title: "World map", html: mapSel != null ? mapIsland(mapSel, w, mapOwn(), db()) : mapLegend(w, mapOwn(), db()) }, nav1];
    if (k === "graphs") return [nav1, { title: "Graph settings", html: graphCtl || '<div style="color:#8a7a5a">Nothing to set here.</div>' }, ...opt("icShowStatus", true) === false ? [] : [status]];
    return opt("icShowStatus", true) === false ? [nav1] : [nav1, status];
  }
  var boxInner = (b) => `${STYLE}<div class="tntPt" style="font-size:11px;text-align:left;white-space:normal">${b.html}</div>`;
  var sideHtml = () => sideWanted() ? sideBoxes().map((b, n) => `<div class="dynamic" id="${n ? "tntSide" + n : "tntMapSide"}" data-kind="${sideKind()}"><h3 class="header">${b.title}</h3><div class="content">${boxInner(b)}</div><div class="footer"></div></div>`).join("") : "";
  function updateSide() {
    sideBoxes().forEach((b, n) => {
      const box2 = document.getElementById(n ? "tntSide" + n : "tntMapSide");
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
      const rows = Array.from(tb.querySelectorAll("tr")).filter((r) => !r.querySelector("th"));
      const txt2 = (r) => {
        const c = r.children[st.col];
        return c ? c.textContent.replace(/\s+/g, " ").trim() : "";
      };
      const vals = rows.map(txt2), real = vals.filter((v) => v && v !== "?");
      const numeric = real.length > 0 && real.every((v) => SORT_NUM.test(v));
      const val2 = (v) => !v || v === "?" ? null : numeric ? parseFloat(v.replace(/[^\d.\-]/g, "")) : v.toLowerCase();
      const parent = rows[0] && rows[0].parentNode;
      if (!parent) return;
      rows.map((r, i) => ({ r, i, v: val2(vals[i]) })).sort((a, b) => {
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
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY;
      if ((o === "auto" || o === "scroll" || o === "hidden" && /mainContentScroll/.test(n.className)) && n.scrollHeight > n.clientHeight) return n;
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
        let n = 0;
        const step = () => {
          try {
            if (!sc) {
              fr.scrollIntoView({ block: "start" });
              return;
            }
            const d = want();
            if (restoreLog) (restoreLog.go || (restoreLog.go = [])).push(`${n}: delta ${Math.round(d)}, scrollTop ${Math.round(sc.scrollTop)}`);
            if (Math.abs(d) > 3 && n < 12) {
              n++;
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
        root.innerHTML = `<div class="tntPt"><input type="button" class="button tntPtBack" value="\u25C0 Intelligence Center" /><div style="color:#b52a2a;margin-top:6px">This view could not be drawn: ${esc(lastDrawError.message)}</div></div>`;
        return true;
      }
      try {
        applyTableSorts(root);
      } catch (err) {
        lastDrawError = { view: navSortKey(), message: "sorting: " + String(err && err.message || err) };
      }
      updateSide();
      import_tnt8.tnt.ikariam.do.window.refit();
      restoreEntering(root, prevKey);
      return true;
    }
    return false;
  }
  var padR = (v, n) => String(v ?? "").padEnd(n);
  var padL = (v, n) => String(v ?? "").padStart(n);
  var pc = (n, t) => pctText(pct(n, t));
  var signed = (v) => (v > 0 ? "+" : "") + fmt(v);
  function asText(rec, now = Date.now()) {
    const L = [];
    const towns3 = (0, import_playerTrack.townList)(rec), dons = (0, import_playerTrack.donationList)(rec);
    L.push(`${rec.name}${rec.allyTag ? ` [${rec.allyTag}]` : ""}${rec.allyName ? ` (${rec.allyName})` : ""}`);
    L.push(`Tracked since ${when(rec.since)}, report ${when(now)}${rec.ownerId ? `, player id ${rec.ownerId}` : ""}`);
    L.push("", `TOWNS (${towns3.length}, levels together ${fmt(towns3.reduce((a, t) => a + (t.level || 0), 0))})`);
    towns3.forEach((t) => L.push(`  ${padR(t.name, 18)} level ${padL(fmt(t.level), 3)}  ${padR(t.islandName + (t.x != null ? ` [${t.x}:${t.y}]` : ""), 22)} ${t.state || "normal"}${t.plague ? " PLAGUE" : ""}  seen ${ago(t.seen, now)} ago`));
    if (dons.length) {
      const him = dons.reduce((a, d) => a + (d.amount || 0), 0), me = dons.reduce((a, d) => a + (d.own || 0), 0), all = dons.reduce((a, d) => a + (d.total || 0), 0);
      L.push("", `DONATIONS (${dons.length} mines seen): him ${fmt(him)}, me in the same mines ${fmt(me)}, all donated there ${fmt(all)}`);
      L.push(`  ${padR("Mine", 14)} ${padR("Island", 22)} ${padL("Level", 5)} ${padL("Workers", 8)} ${padL("Him", 12)} ${padL("Me", 12)} ${padL("Island total", 13)} ${padL("Him %", 7)} ${padL("Me %", 7)}  Seen`);
      dons.forEach((d) => L.push(`  ${padR((0, import_playerTrack.mineName)(d), 14)} ${padR((d.islandName || "island " + d.islandId) + (d.x != null ? ` [${d.x}:${d.y}]` : ""), 22)} ${padL(fmt(d.level), 5)} ${padL(fmt(d.workers), 8)} ${padL(fmt(d.amount), 12)} ${padL(d.total == null ? "?" : fmt(d.own), 12)} ${padL(d.total == null ? "?" : fmt(d.total), 13)} ${padL(d.total == null ? "?" : pc(d.amount, d.total), 7)} ${padL(d.total == null ? "?" : pc(d.own, d.total), 7)}  ${ago(d.seen, now)} ago`));
      const days = (0, import_playerTrack.donationPerDay)(rec).slice(-7).reverse();
      if (days.length) L.push(`  Donated per day: ${days.map((d) => `${d.day} ${signed(d.delta)}`).join(", ")}`);
    }
    const sc = rec.scores || [];
    if (sc.length) {
      const first = sc[0], last2 = sc[sc.length - 1];
      L.push("", `POINTS AND SCORES (read ${ago(last2.t, now)} ago, ${sc.length} snapshot${sc.length === 1 ? "" : "s"}; change counts from the first read ${ago(first.t, now)} ago)`);
      import_playerTrack.SCORE_FIELDS.forEach(([k, label]) => L.push(`  ${padR(label, 16)} ${padL(fmt(last2[k]), 14)}  ${padL(last2[k] == null || first[k] == null ? "" : signed(last2[k] - first[k]), 12)}`));
    }
    const hs = Object.entries(rec.highscore || {}).filter(([, l]) => l.length);
    if (hs.length) {
      L.push("", "HIGHSCORE (change counts from the first read of each category)");
      L.push(`  ${padR("Category", 26)} ${padL("Position", 8)} ${padL("Points", 12)} ${padL("Change", 10)} ${padL("Places", 7)}  Read`);
      hs.forEach(([k, l]) => {
        const last2 = l[l.length - 1], first = l[0];
        L.push(`  ${padR((rec.hsLabels || {})[k] || k, 26)} ${padL(fmt(last2.pos), 8)} ${padL(fmt(last2.points), 12)} ${padL(signed(last2.points - first.points), 10)} ${padL(signed(first.pos - last2.pos), 7)}  ${ago(last2.t, now)} ago`);
      });
    }
    L.push("", `CHANGES (newest first, ${rec.log.length} logged)`);
    rec.log.slice().reverse().forEach((e) => L.push(`  ${padL(ago(e.t, now), 4)}  ${when(e.t)}  ${(0, import_playerTrack.describe)(e)}`));
    return L.join("\n");
  }
  function domText(root) {
    const out = [];
    let line2 = "";
    const flush = () => {
      const l = line2.replace(/[ \t\u00a0]+/g, " ").trim();
      if (l) out.push(l);
      line2 = "";
    };
    const walk = (n) => {
      if (n.nodeType === 3) {
        line2 += n.nodeValue;
        return;
      }
      if (n.nodeType !== 1) return;
      const tag2 = n.tagName.toLowerCase();
      if (["script", "style", "svg", "input", "select", "textarea", "img"].includes(tag2) || n.classList.contains("button") || n.classList.contains("tntToggle")) return;
      if (tag2 === "tr") {
        flush();
        const cells = [...n.children].map((c) => c.textContent.replace(/\s+/g, " ").trim());
        const t = cells.join(" | ").replace(/^[ |]+$/, "");
        if (t) out.push(t);
        return;
      }
      const head = /^h[1-6]$/.test(tag2);
      const block = head || ["div", "p", "ul", "ol", "li", "table", "section", "br"].includes(tag2);
      if (head) {
        flush();
        out.push("");
      } else if (block) flush();
      [...n.childNodes].forEach(walk);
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
    const city = import_tnt8.tnt.ikariam.get.city.own(), own = ownIslandIds();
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
        const donors = recs.filter((r) => !r.self).map((r) => ({ n: r.name, a: (r.donations[`${id}:${d.kind}`] || {}).amount || 0 })).filter((x) => x.a > 0).sort((x, y) => y.a - x.a).slice(0, 4);
        L.push(`    ${padR((0, import_playerTrack.mineName)(d), 14)} level ${padL(fmt(d.level), 3)}  all ${padL(d.total == null ? "?" : fmt(d.total), 12)}  me ${padL(d.total == null ? "?" : fmt(d.own) + " (" + pc(d.own, d.total) + ")", 22)}  top: ${donors.map((x) => `${x.n} ${d.total ? pc(x.a, d.total) : fmt(x.a)}`).join(", ")}`);
      });
    }
    L.push("", `PLAYERS (${recs.length})`, `  ${padR("Player", 20)} ${padR("Ally", 8)} ${padL("Towns", 5)} ${padL("Levels", 6)} ${padL("Points", 12)} ${padL("Donated here", 13)} ${padL("7 days", 9)}  Last change`);
    const week = now - 7 * 864e5;
    recs.map((rec) => ({ rec, him: (0, import_playerTrack.donationList)(rec).filter((d) => own.has(d.islandId)).reduce((a, d) => a + (d.amount || 0), 0) })).sort((x, y) => y.him - x.him).forEach(({ rec, him }) => {
      const towns3 = (0, import_playerTrack.townList)(rec), last2 = rec.log.filter((e) => !e.baseline).slice(-1)[0];
      const wk = rec.log.filter((e) => e.type === "donation" && !e.baseline && e.from != null && e.t >= week).reduce((a, e) => a + (e.to - e.from), 0);
      L.push(`  ${padR(rec.name, 20)} ${padR(rec.allyTag || "-", 8)} ${padL(towns3.length, 5)} ${padL(fmt(towns3.reduce((a, t) => a + (t.level || 0), 0)), 6)} ${padL(((rec.scores || []).slice(-1)[0] || {}).score == null ? "?" : fmt(rec.scores[rec.scores.length - 1].score), 12)} ${padL(fmt(him), 13)} ${padL(wk > 0 ? "+" + fmt(wk) : "0", 9)}  ${last2 ? `${ago(last2.t, now)} ago: ${(0, import_playerTrack.describe)(last2)}` : "no change yet"}`);
    });
    return L.join("\n");
  }
  function openDialog() {
    const html = `<div id="mainview"><div id="tntOptionsView"><div class="buildingDescription"><h1>Intelligence Center</h1></div><div class="tntCornerIcon tntSpyCorner"></div>
        <div class="tntPane" style="margin:6px 15px 6px 3px;">${panelHtml()}</div></div></div>${sideHtml()}`;
    const prevKeyD = rememberLeaving();
    if (import_tnt8.tnt.ikariam.do.window.show("TNTPlayers", html)) {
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
        (0, import_premiumBanner2.hidePremiumBanners)(document);
      } catch (e) {
      }
      try {
        const badge = document.querySelector("#tntOptionsView .tntSpyCorner"), box2 = document.getElementById("TNTPlayers");
        if (badge && box2) box2.appendChild(badge);
      } catch (e) {
      }
      import_tnt8.tnt.ikariam.do.window.refit();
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
      import_tnt8.tnt.ikariam.do.page.open("highscore");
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
      const n = hsBackTo;
      hsBackTo = null;
      await new Promise((r) => setTimeout(r, 600));
      {
        const r = recOf(n);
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
    const clone = box2.cloneNode(true);
    clone.querySelectorAll("select").forEach((cs, i) => {
      const live = box2.querySelectorAll("select")[i];
      [...cs.options].forEach((o, j) => {
        if (live.options[j] && live.options[j].selected) o.setAttribute("selected", "selected");
        else o.removeAttribute("selected");
      });
    });
    const d = (0, import_highscoreView.parseHighscoreHtml)(`<div>${clone.innerHTML}</div>`);
    if (!d) return;
    const k = `${d.category}|${d.rows.length}|${d.rows[0].name}|${d.rows[0].points}`;
    if (k === hsKey) return;
    hsKey = k;
    hsDomDone = true;
    import_tnt8.tnt.core.bus.emit("ikariam:highscore.seen", d, "playerTracker");
  }
  var observer2 = null;
  var timer2 = null;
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
      ctx.bus.on("townNews:occupations", (e) => {
        try {
          resolveOccNews(import_tnt8.tnt.ikariam.get.island.current(), e.payload.items);
        } catch (err) {
        }
      });
      ctx.bus.on("ikariam:foreignCity.seen", (e) => {
        try {
          const v = e.payload;
          lastForeign = { town: v.city && v.city.name, owner: v.city && v.city.ownerName, buildings: (v.buildings || []).length, at: Date.now() };
          const rec = v && v.city && (0, import_playerTrack.findRecord)(db(), { id: v.city.ownerId, name: v.city.ownerName });
          if (rec && (0, import_playerTrack.observeCityView)(rec, v)) {
            lastForeign.stored = true;
            save();
            import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: 1 }, "playerTracker");
          }
        } catch (err) {
          import_tnt8.tnt.core.debug.warn(`[TNT] playerTracker city view failed: ${err && err.message}`, 1);
        }
      });
      import_tnt8.tnt.debug?.probe?.("spies: towns by relationship", () => {
        const l = import_tnt8.tnt.ikariam.get.city.list() || [];
        return l.filter((c) => !c.own).map((c) => `${c.id} ${c.name} ${c.coords} ${c.relationship}`);
      });
      import_tnt8.tnt.debug?.probe?.("spies: table as shown (after lookup)", () => spyResolved || "Spies abroad frame not drawn yet: open the Intelligence Center");
      import_tnt8.tnt.debug?.probe?.("spies: battles at occupied towns", () => (import_tnt8.tnt.ikariam.get.city.list() || []).filter((c) => c.relationship === "occupiedCities").map((c) => `${c.name}: ` + (0, import_battles.sorted)(bstore()).filter((b) => b.town === c.name).map((b) => `${b.date} att=${b.attacker && b.attacker.name} def=${b.defender && b.defender.name} owner=${b.owner && b.owner.name}`).join(" | ")));
      import_tnt8.tnt.debug?.probe?.("spies: targets", () => Object.values(sstore().homes || {}).flatMap((h) => (h.missions || []).map((m) => `${m.targetId} ${m.town} owner="${m.owner || ""}" xy=${m.x}:${m.y} count=${m.count}${m.fromMission ? " (mission window)" : ""}`)));
      import_tnt8.tnt.debug?.probe?.("foreign city view: last seen", () => lastForeign || "none yet (open a foreign town, for example an occupied port)");
      setTimeout(mergeSameIds, 2500);
      setTimeout(() => {
        try {
          observeNow();
        } catch (e) {
          import_tnt8.tnt.core.debug.warn(`[TNT] playerTracker first look failed: ${e && e.message}`, 1);
        }
      }, 1500);
      ctx.bus.on("ikariam:island.refreshed", () => {
        try {
          observeNow();
        } catch (e) {
          import_tnt8.tnt.core.debug.warn(`[TNT] playerTracker failed: ${e && e.message}`, 1);
        }
      });
      ctx.bus.on("ikariam:player.details.seen", (e) => {
        try {
          const rec = (0, import_playerTrack.findRecord)(db(), { id: e.payload.ownerId, name: e.payload.ownerName });
          if (rec && (0, import_playerTrack.observeScores)(rec, e.payload)) {
            save();
            import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: 1 }, "playerTracker");
          }
        } catch (err) {
          import_tnt8.tnt.core.debug.warn(`[TNT] playerTracker scores failed: ${err && err.message}`, 1);
        }
      });
      const takeHighscore = (d) => {
        try {
          let n = 0;
          for (const rec of Object.values(db())) n += (0, import_playerTrack.observeHighscore)(rec, d);
          if (n) {
            save();
            import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: n }, "playerTracker");
          }
        } catch (err) {
          import_tnt8.tnt.core.debug.warn(`[TNT] playerTracker highscore failed: ${err && err.message}`, 1);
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
      import_tnt8.tnt.debug?.probe?.("intelligence center: last restore of the view", () => restoreLog || "no view change yet");
      import_tnt8.tnt.debug?.probe?.("intelligence center: scroller", () => {
        const r = document.querySelector("#TNTPlayers .tntPane");
        if (!r) return "pane not open: open the Intelligence Center first";
        const chain = [];
        for (let n = r; n && n !== document.body; n = n.parentElement) chain.push(`${n.tagName.toLowerCase()}${n.id ? "#" + n.id : ""}${n.className && typeof n.className === "string" ? "." + n.className.trim().split(/\s+/).join(".") : ""} overflowY=${getComputedStyle(n).overflowY} top=${n.scrollTop} sh=${n.scrollHeight} ch=${n.clientHeight}`);
        return { chain, saved: viewScroll, secs: viewSec };
      });
      import_tnt8.tnt.debug?.probe?.("battle report: detailed grid (open a Detailed battle report of one round, then copy the report)", () => {
        const mv = document.getElementById("mainview");
        if (!mv || !/Reserve/.test(mv.innerText || "")) return "not open";
        const html = mv.innerHTML.replace(/\s+/g, " ");
        const i = Math.max(0, html.search(/Reserve/i) - 1500);
        return { length: html.length, html: html.slice(i, i + 9e3) };
      });
      import_tnt8.tnt.debug?.probe?.("intelligence center: last draw error", () => lastDrawError || "none");
      import_tnt8.tnt.debug?.probe?.("battles: storage size (bytes of the saved text)", () => {
        const st = bstore(), len = (v) => JSON.stringify(v === void 0 ? null : v).length, bs = Object.values(st.battles);
        const grids = bs.flatMap((b) => Object.values(b.detail || {}).map((d) => d && d.grid).filter(Boolean));
        return { battles: bs.length, allBattles: len(st.battles), layouts: len(st.layouts || {}), layoutCount: Object.keys(st.layouts || {}).length, rounds: grids.length, gridsTotal: grids.reduce((a, g) => a + len(g), 0), avgPerRoundGrid: grids.length ? Math.round(grids.reduce((a, g) => a + len(g), 0) / grids.length) : 0, avgPerBattleAll: bs.length ? Math.round(len(st.battles) / bs.length) : 0, oldFormatLeft: grids.filter((g) => g.v !== 4).length };
      });
      import_tnt8.tnt.debug?.probe?.("battles: all stored (units, losses, morale per round)", () => {
        const st = bstore(), sd = (x) => x ? `${x.name || "?"} (${x.town || "?"})` : "?";
        return (0, import_battles.sorted)(st).map((b) => {
          var _a;
          const rounds = {};
          for (const o of b.outcome || []) (rounds[_a = o.round] || (rounds[_a] = [])).push(`${o.side || o.name}: ${(o.cells || []).filter(Boolean).map((c) => `${c.type} ${c.units}-${c.lost}`).join(", ")}`);
          const detail = Object.entries(b.detail || {}).map(([r, d]) => `${r}: A ${d.units}-${d.lost} ${d.morale}% | D ${d.def ? `${d.def.units}-${d.def.lost} ${d.def.morale}%` : "?"}`);
          const field = [...new Set(Object.values(b.detail || {}).map((d) => d.grid && st.layouts?.[d.grid.t]?.bf).filter(Boolean))].join(" ");
          const grids = b.kind === "land" ? Object.entries(b.detail || {}).filter(([, d]) => d.grid).map(([r, d]) => {
            const g = (0, import_battleGrid.unpackGrid)(d.grid, st.layouts || {});
            return g && `${r}: ${["a", "d"].map((k) => `${k === "a" ? "A" : "D"} ${(g[k]?.loc || []).map((l) => {
              const u = l.slice(1).filter(Array.isArray).map((x) => `${x[0]}x${x[1]}`);
              return u.length ? `${l[0]}[${u.join(" ")}]` : "";
            }).join(" ")}`).join(" | ")}`;
          }).filter(Boolean) : [];
          return { grids, battle: `${b.kind || "?"} ${b.date} ${b.town} rounds ${b.rounds}${b.missing ? " missing" : ""}${(b.loot || []).length ? " loot" : ""}`, field, attacker: sd(b.attacker), defender: sd(b.defender), winners: b.winners, outcome: rounds, detail };
        });
      });
      import_tnt8.tnt.debug?.probe?.("battles: auto reader", () => ({ stored: Object.keys(bstore().battles).length, withDetail: Object.values(bstore().battles).filter((b) => b.detailSeen).length, lastRun: bstore().autoAt ? `${Math.round((Date.now() - bstore().autoAt) / 6e4)} min ago` : null, log: bstore().autoLog || [], lastFetch: import_tnt8.tnt.ikariam.do?.battles?.last?.() || null }));
      ctx.bus.on("ikariam:spies.seen", (e) => {
        try {
          if ((0, import_spyView.mergeSpies)(sstore(), e.payload)) {
            save();
            if (document.querySelector("#TNTPlayers .tntPane") && (nav.v === "dash" || nav.v === "player")) rerender();
          }
        } catch (err) {
          import_tnt8.tnt.core.debug.warn(`[TNT] spies failed: ${err && err.message}`, 1);
        }
      });
      ctx.bus.on("ikariam:battle.seen", (e) => {
        try {
          const bt = e.payload, st = bstore();
          let n = 0;
          if (bt.report) n += (0, import_battles.mergeReport)(st, bt.report) ? 1 : 0;
          if (bt.detail) (0, import_battles.mergeDetail)(st, bt.detail);
          if (bt.list && bt.list.length) n += (0, import_battles.mergeList)(st, bt.list);
          save();
          if (document.querySelector("#TNTPlayers .tntPane") && (nav.v === "battles" || nav.v === "battle" || nav.v === "dash" || nav.v === "player")) rerender();
        } catch (err) {
          import_tnt8.tnt.core.debug.warn(`[TNT] battles failed: ${err && err.message}`, 1);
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
            import_tnt8.tnt.ikariam.do.window.refit();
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
          import_tnt8.tnt.tooltip.showFor(el, import_tnt8.tnt.tooltip.foreignBuildingTip(JSON.parse(decodeURIComponent(el.getAttribute("data-btip")))), e);
        } catch (err) {
        }
      }, true);
      document.addEventListener("mouseover", (e) => {
        const el = e.target && e.target.closest && e.target.closest("[data-misl]");
        if (!el) return;
        try {
          import_tnt8.tnt.tooltip.showFor(el, mapTip(Number(el.getAttribute("data-misl"))), e);
        } catch (err) {
          import_tnt8.tnt.core.debug.warn(`[TNT] map tooltip failed: ${err && err.message}`, 1);
        }
      }, true);
      document.addEventListener("wheel", onMapWheel, { capture: true, passive: false });
      ["mousedown", "mousemove", "mouseup"].forEach((n) => document.addEventListener(n, onMapMouse, true));
      document.addEventListener("dragstart", onDrag, true);
      document.addEventListener("dragover", onDrag, true);
      document.addEventListener("drop", onDrag, true);
      document.addEventListener("dragend", onDrag, true);
      try {
        fillHighscore();
      } catch (e) {
      }
      import_tnt8.tnt.debug?.probe?.("me: name detection", () => {
        const island = import_tnt8.tnt.ikariam.get.island.current(), ownIds = import_tnt8.tnt.ikariam.get.city.ownIds();
        const recs = Object.values(db());
        return {
          island: island ? { id: island.id, name: island.name, cities: (island.cities || []).map((c) => ({ id: c.id, name: c.name, owner: c.ownerName, own: ownIds.includes(String(c.id)) })) } : null,
          ownCityIds: ownIds,
          mineRows: island && island.mine ? (island.mine.players || []).map((p) => ({ name: p.name, own: !!p.own })).slice(0, 12) : null,
          selfRecords: recs.filter((r) => r.self).map((r) => r.name),
          followed: recs.map((r) => r.name)
        };
      });
      import_tnt8.tnt.debug?.probe?.("me: graph series", () => {
        const me = Object.values(db()).find((r) => r.self);
        return me ? Object.fromEntries(["donations", "score"].map((k) => [k, { points: seriesOf(me, k).length, first: seriesOf(me, k)[0] || null, last: seriesOf(me, k).slice(-1)[0] || null }])) : null;
      });
      import_tnt8.tnt.debug?.probe?.("players: record keys", () => {
        const e = Object.entries(db());
        return { records: e.length, keyedById: e.filter(([k]) => k.startsWith("id:")).length, waitingForId: e.filter(([k]) => k.startsWith("name:")).map(([, r]) => r.name), keyMismatch: e.filter(([k, r]) => k !== rk(r)).length, renamed: e.filter(([, r]) => (r.aliases || []).length).map(([k, r]) => `${k}: ${(r.aliases || []).join(", ")} -> ${r.name}`) };
      });
      import_tnt8.tnt.debug?.probe?.("me: own player", () => {
        const me = Object.values(db()).find((r) => r.self);
        return me ? { name: me.name, towns: Object.keys(me.towns || {}).length, ikaPoints: me.ikaMap ? (me.ikaMap.donate || []).length : null } : null;
      });
      import_tnt8.tnt.debug?.probe?.("highscore: per player", () => Object.values(db()).map((r) => {
        const m = (x) => x ? `${Math.round((Date.now() - x) / 6e4)} min ago` : null;
        return { name: r.name, self: !!r.self, scan: m(r.hsScanAt), tryAt: m(r.hsTryAt), retried: !!r.hsRetried, dueCats: HS_TYPES.filter((t) => Date.now() - ((r.hsCat || {})[t] ?? r.hsScanAt ?? 0) >= hsReread()).length, cats: Object.keys(r.highscore || {}).length };
      }));
      import_tnt8.tnt.debug?.probe?.("islands: occupied towns", () => {
        const isl = import_tnt8.tnt.ikariam.get.island.current();
        const rawIsl = import_tnt8.tnt.ikariam.get.island.rawCities();
        return { island: isl && isl.name, parsedOccupiers: (isl && isl.cities || []).filter((c) => c.occupier).map((c) => ({ town: c.name, owner: c.ownerName, occupier: c.occupier })), rawEntriesWithOccup: rawIsl.flagged, cityKeys: rawIsl.keys, ignored: Object.keys(import_tnt8.tnt.data.storage.playerTracker.ignored || {}), news: import_tnt8.tnt.data.storage.playerTracker.occNews || [], tracked: Object.values(db()).filter((r) => r.occupies).map((r) => ({ name: r.name, id: (0, import_playerTrack.idOf)(r), occupies: r.occupies })) };
      });
      import_tnt8.tnt.debug?.probe?.("players: town status", () => {
        const c = {};
        let away = 0;
        Object.values(db()).forEach((r) => {
          Object.values(r.towns || {}).forEach((t) => {
            c[t.state || "(normal)"] = (c[t.state || "(normal)"] || 0) + 1;
          });
          if ((0, import_playerTrack.awayStatus)(r)) away++;
        });
        return { townStates: c, playersAway: away };
      });
      import_tnt8.tnt.debug?.probe?.("online data: state", () => {
        const pt = import_tnt8.tnt.data.storage.playerTracker || {}, t = (x) => x ? `${Math.round((Date.now() - x) / 6e4)} min ago` : null;
        return { host: location.hostname, listRead: t(pt.ikaLists && pt.ikaLists.at), listTried: t(pt.ikaListsTry), supported: ikaOn(), players: Object.keys(db()).length, autoDone: t(pt.ikaAutoOk), autoTried: t(pt.ikaAutoTry), autoError: pt.ikaAutoErr || null, highscoreAuto: { lists: pt.hsAutoN || 0, error: pt.hsAutoErr || null, tried: t(pt.hsAutoTry), playersDone: Object.values(db()).filter((r) => r.hsScanAt && Date.now() - r.hsScanAt < IKA_DAY).length, log: pt.hsAutoLog || [] }, worldLoaded: t(pt.world && pt.world.at), withIkaData: Object.values(db()).filter((r) => r.ikaMap).length };
      });
      import_tnt8.tnt.debug?.probe?.("highscore: menu link", () => {
        const a = hsLink();
        return a ? a.outerHTML.slice(0, 500) : "no link found";
      });
      import_tnt8.tnt.debug?.probe?.("highscore: inputs and forms", () => /[?&]view=highscore\b/.test(window.location.search) ? { bodyId: document.body.id, windows: [...document.querySelectorAll('[id$="_c"], .mainContentBox')].map((e) => e.id || e.className).slice(0, 12), pending: (() => {
        try {
          return sessionStorage.getItem("tntHighscoreName");
        } catch (e) {
          return null;
        }
      })(), inputs: [...document.querySelectorAll('input[type="text"], form')].slice(0, 12).map((e) => e.outerHTML.slice(0, 400)) } : "not on the highscore page");
      if (typeof MutationObserver !== "undefined") {
        observer2 = new MutationObserver(() => {
          if (timer2) return;
          timer2 = setTimeout(() => {
            timer2 = null;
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
        observer2.observe(document.body, { childList: true, subtree: true });
      }
      import_tnt8.tnt.playerTracker = { track, untrack, isTracked, panelHtml, optionsHtml, openDialog };
    },
    destroy() {
      document.removeEventListener("click", onClick, true);
      if (observer2) observer2.disconnect();
      observer2 = null;
      delete import_tnt8.tnt.playerTracker;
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
        const root = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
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
        const root = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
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
      const root = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} });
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
      const root = (_a = import_tnt8.tnt.data.storage).playerTracker || (_a.playerTracker = { players: {} }), k = fd.getAttribute("data-fold");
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
      import_tnt8.tnt.tooltip.hide();
      if (mapDownAt && Math.abs(e.clientX - mapDownAt.x) + Math.abs(e.clientY - mapDownAt.y) > 5) return;
      const r = mapSvg.getBoundingClientRect();
      const gx = Math.floor((mapVb.x + (e.clientX - r.left) / r.width * mapVb.w) / 7), gy = Math.floor((mapVb.y + (e.clientY - r.top) / r.height * mapVb.w) / 7);
      mapSel = gx >= 0 && gy >= 0 && gx <= 100 && gy <= 100 ? gx * 100 + gy : null;
      rerender();
      return;
    }
    const show = t.closest(".tntMapShow");
    if (show) {
      const r = recOf(show.getAttribute("data-show-name"));
      if (r) {
        if (show.checked) delete r.mapHidden;
        else r.mapHidden = true;
        save();
        rerender();
      }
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
      const n = pl.getAttribute("data-pg-line");
      if (pgShown.has(n)) pgShown.delete(n);
      else pgShown.add(n);
      rerender();
      return;
    }
    const sm = t.closest("[data-sort-mode]");
    if (sm) {
      ((_b = import_tnt8.tnt.data.storage).playerTracker || (_b.playerTracker = { players: {} })).sortMode = sm.getAttribute("data-sort-mode");
      save();
      rerender();
      return;
    }
    const gme = t.closest("[data-graph-metric]");
    if (gme) {
      ((_c = import_tnt8.tnt.data.storage).playerTracker || (_c.playerTracker = { players: {} })).graphMetric = gme.getAttribute("data-graph-metric");
      save();
      rerender();
      return;
    }
    const gm = t.closest("[data-graph-mode]");
    if (gm) {
      graphMode = gm.getAttribute("data-graph-mode");
      ((_d = import_tnt8.tnt.data.storage).playerTracker || (_d.playerTracker = { players: {} })).graphMode = graphMode;
      import_tnt8.tnt.data.storage.playerTracker.graphModeV = 2;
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
      const n = gh.getAttribute("data-graph-hide"), pt = (_e = import_tnt8.tnt.data.storage).playerTracker || (_e.playerTracker = { players: {} });
      if (gh.getAttribute("data-preset-off") === "1") {
        pt.graphSel = "all";
        graphHidden.clear();
      } else if (graphHidden.has(n)) graphHidden.delete(n);
      else graphHidden.add(n);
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
      ((_f = import_tnt8.tnt.data.storage).playerTracker || (_f.playerTracker = { players: {} })).graphRange = Number(grg.getAttribute("data-graph-range"));
      save();
      rerender();
      return;
    }
    const gsel = t.closest("[data-graph-sel]");
    if (gsel) {
      const pt = (_g = import_tnt8.tnt.data.storage).playerTracker || (_g.playerTracker = { players: {} });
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
      import_tnt8.tnt.ikariam.do.page.open("allyPage", { allyId: Number(goA.getAttribute("data-go-ally")) });
      return;
    }
    if (goH) {
      e.preventDefault();
      e.stopPropagation();
      openHighscoreFor(goH.getAttribute("data-go-highscore"));
      return;
    }
    const chip3 = t.closest(".tntIcState"), setBtn = t.closest(".tntIcSetState");
    if (chip3 || setBtn) {
      e.preventDefault();
      e.stopPropagation();
      const rec = recOf((chip3 || setBtn).getAttribute("data-state-name"));
      if (rec) {
        rec.state = setBtn ? setBtn.getAttribute("data-set-state") : (0, import_intel.nextState)(stateOf(rec));
        save();
        import_tnt8.tnt.core.bus.emit("playerTracker:changed", { events: 1 }, "playerTracker");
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
      import_tnt8.tnt.ikariam.do.mine.open(Number(c), k);
      return;
    }
    if (goI) {
      e.preventDefault();
      import_tnt8.tnt.ikariam.do.island.open(Number(goI.getAttribute("data-go-island")));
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
      const n = star.dataset.tntPlayer;
      isTracked(n) ? untrack(n) : track(n);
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
  import_tnt8.tnt.core.modules.register(playerTrackerModule);

  // src/modules/layoutKeeper/layoutKeeper.js
  var import_tnt9 = __toESM(require_tnt());
  import_tnt9.tnt.utils.getCurrentLayout = function() {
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
  import_tnt9.tnt.utils.persistCurrentLayout = function() {
    const layoutPrefs = import_tnt9.tnt.settings.getLayoutPrefs();
    if (!layoutPrefs || !layoutPrefs.maintainLayout) return;
    const layout = this.getCurrentLayout();
    layoutPrefs.layout = layout;
    layoutPrefs.url = window.location.href;
    import_tnt9.tnt.settings.setLayoutPrefs(layoutPrefs);
  };
  import_tnt9.tnt.utils.applyLayoutDirectly = function() {
    const layoutPrefs = import_tnt9.tnt.settings.getLayoutPrefs();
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
    import_tnt9.tnt.utils.persistCurrentLayout();
  };

  // src/modules/resourceOverview/dataCollector.js
  var import_templates = __toESM(require_templates());
  var import_tnt11 = __toESM(require_tnt());

  // src/modules/resourceOverview/towns.js
  var import_tnt10 = __toESM(require_tnt());
  var import_withFacts = __toESM(require_withFacts());
  var import_buildingList = __toESM(require_buildingList());
  var import_buildings2 = __toESM(require_buildings());
  var import_troopStore = __toESM(require_troopStore());
  var import_construction = __toESM(require_construction());
  var import_buildingCosts = __toESM(require_buildingCosts());
  var GOODS2 = ["wood", "wine", "marble", "crystal", "sulfur", "population", "citizens"];
  var last = /* @__PURE__ */ new Map();
  function same(a, b) {
    const keys = Object.keys(b);
    return Object.keys(a).length === keys.length && keys.every((k) => a[k] === b[k] || typeof b[k] === "object" && a[k] && b[k] && JSON.stringify(a[k]) === JSON.stringify(b[k]));
  }
  var asked = /* @__PURE__ */ new Map();
  var list = null;
  var forget = () => {
    asked.clear();
    list = null;
  };
  import_tnt10.tnt.core?.bus?.on("ikariam:data.changed", forget);
  function figures(id) {
    let f = asked.get(String(id));
    if (!f) {
      if (!asked.size) queueMicrotask(forget);
      const api2 = import_tnt10.tnt.ikariam.get?.city;
      list || (list = api2?.list?.() || []);
      asked.set(String(id), f = { res: api2?.resources?.(id), prod: api2?.production?.(id), wine: api2?.wine?.(id), happiness: api2?.happiness?.(id), queue: api2?.buildQueue?.(id), scientists: api2?.scientists?.(id), workers: api2?.workers?.(id), buildings: api2?.buildings?.(id), hall: api2?.townHall?.(id), costs: api2?.upgradeCosts?.(id)?.costs, views: api2?.viewFigures?.(id), troops: import_tnt10.tnt.ikariam.get?.military?.counts?.(id), core: api2?.core?.(id), culture: api2?.culture?.(id), listed: list.find((c) => String(c.id) === String(id)) });
    }
    return f;
  }
  function keepCleared(buildings, had, seenAt) {
    for (const old of Object.values(had || {}).flat()) {
      if (!(old?.clearedAt > seenAt)) continue;
      const b = Object.values(buildings).flat().find((x) => x.position === String(old.position));
      if (b) b.upgradable = false;
    }
    return buildings;
  }
  function fromApi(id, record) {
    if (!record) return record;
    const { res, prod, wine, happiness, queue: queue2, scientists, workers, buildings, hall, costs, views, troops, core, culture, listed } = figures(id);
    const out = { ...record };
    const put = (key2, value) => {
      if (Number.isFinite(value)) out[key2] = value;
    };
    for (const k of GOODS2) put(k, res?.[k]);
    const max = Object.entries(res?.max || {}).filter(([, v]) => Number.isFinite(v));
    if (max.length) out.capacity = { ...record.capacity, ...Object.fromEntries(max) };
    put("max", res?.max?.wood);
    put("resourceProduction", prod?.wood);
    put("tradegoodProduction", prod?.tradegood);
    if (buildings) {
      out.buildings = keepCleared((0, import_buildingList.buildingList)(buildings.byType, import_buildings2.TNT_BUILDING_DEFINITIONS.map((d) => d.key)), record.buildings, buildings.observedAt);
      out.hasConstruction = buildings.hasConstruction;
    }
    if (hall && !(record.townHall?.seenAt > hall.observedAt)) {
      const { observedAt, stale, bonus: bonus2, ...seen } = hall;
      out.townHall = { ...record.townHall, ...seen, bonus: { ...record.townHall?.bonus, ...bonus2 }, seenAt: observedAt };
    }
    if (costs) {
      const all = { ...record.buildingCosts };
      for (const [pos, e] of Object.entries(costs)) if (!(all[pos]?.seenAt > e.seenAt)) all[pos] = e;
      const kept = (0, import_buildingCosts.pruneCosts)(all, out.buildings);
      if (Object.keys(kept).length) out.buildingCosts = kept;
      else delete out.buildingCosts;
    }
    for (const [key2, { observedAt, ...seen }] of Object.entries(views || {})) {
      if (record.viewFacts?.[key2]?.seenAt > observedAt) continue;
      out.viewFacts = { ...out.viewFacts, [key2]: { ...record.viewFacts?.[key2], ...seen, seenAt: observedAt } };
    }
    if (troops) for (const k of import_troopStore.TROOP_FIELDS) {
      if (troops[k] !== void 0) out[k] = troops[k];
      else delete out[k];
    }
    const name = listed?.name ?? core?.name, coords = listed?.coords?.trim(), tradegood = parseInt(listed?.tradegood);
    if (name) out.name = name;
    if (coords) out.cityIslandCoords = coords;
    if (Number.isFinite(tradegood)) out.producedTradegood = tradegood;
    if (typeof core?.isCapital === "boolean") out.isCapital = core.isCapital;
    if (Number.isFinite(core?.islandId)) out.islandId = core.islandId;
    Object.assign(out, (0, import_construction.constructionOf)(core));
    const hallLevel = out.buildings?.townHall?.[0]?.level;
    if (Number.isFinite(hallLevel)) out.cityLvl = hallLevel;
    const bonus = prod?.bonus;
    if (bonus && [bonus.wood?.god, bonus.tradegood?.god].some(Number.isFinite) && !(record.productionBonus?.seenAt > prod.observedAt)) out.productionBonus = { ...bonus, seenAt: prod.observedAt };
    if (culture) {
      const { observedAt, ...seen } = culture;
      out.culturalTreaties = { ...seen, seenAt: observedAt };
    }
    (0, import_withFacts.withFacts)(out, wine, happiness, queue2, scientists, workers);
    const old = last.get(String(id));
    if (old && same(old, out)) return old;
    last.set(String(id), out);
    return out;
  }
  var costsOf = (id) => figures(id).costs || {};
  var queueOf = (id) => figures(id).queue?.items || [];
  var town = (id) => fromApi(id, import_tnt10.tnt.ikariam.get.city.own(id));
  var towns = () => Object.fromEntries(Object.entries(import_tnt10.tnt.ikariam.get.city.own()).map(([id, record]) => [id, fromApi(id, record)]));

  // src/modules/resourceOverview/dataCollector.js
  var import_buildings3 = __toESM(require_buildings());
  var import_buildingList2 = __toESM(require_buildingList());
  var import_troopLedger2 = __toESM(require_troopLedger());
  import_tnt11.tnt.dataCollector = {
    drawn: 0,
    // counts the drawings of the tables (refresh.js)
    // Island mine levels, stored once per island under its coordinates "x:y" and shared by all cities there. The island
    // page (first load or a view reply) carries them in backgroundData; nothing is stored when they are unknown.
    collectIsland() {
      var _a;
      const isl = import_tnt11.tnt.ikariam.get.island.current();
      if (!isl || isl.x === null || isl.x === void 0 || isl.y === null || isl.y === void 0) return;
      const store2 = (_a = import_tnt11.tnt.data.storage).island || (_a.island = {});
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
        const same2 = old && old.level === m.level;
        const maxes = [m.maxWorkers, same2 ? old.maxWorkers : null].filter(Number.isFinite);
        const towns3 = { ...same2 ? old.towns : null };
        if (m.cityId && Number.isFinite(m.workers)) towns3[m.cityId] = { workers: m.workers, income: Number.isFinite(m.income) ? m.income : same2 ? old.towns?.[m.cityId]?.income ?? null : null, seenAt: Date.now() };
        return { ...m, maxWorkers: maxes.length ? Math.max(...maxes) : null, towns: towns3, seenAt: Date.now() };
      };
      const mines = isl.mine ? { ...prev.mines || {}, [isl.mine.kind]: mergeMine(isl.mine) } : prev.mines;
      if (mines) next.mines = mines;
      if (JSON.stringify(next) === JSON.stringify({ ...prev, lastUpdate: void 0 })) return;
      store2[key2] = { ...next, lastUpdate: Date.now() };
      import_tnt11.tnt.core.storage.save();
    },
    // Island record of a stored own city (its coordinates are "[x:y]"), or null.
    // Net gold per hour of one town: from its Town Hall view, else the mine screen's town income; null = not seen yet
    cityNetGold(cityId) {
      const c = town(cityId);
      if (Number.isFinite(c?.townHall?.netGold)) return c.townHall.netGold;
      const isl = this.islandOfCity(cityId);
      const seen = ["wood", "tradegood"].map((k) => isl?.mines?.[k]?.towns?.[cityId]).filter((t) => t && Number.isFinite(t.income)).sort((a, b) => b.seenAt - a.seenAt)[0];
      return seen ? seen.income : null;
    },
    islandOfCity(cityId) {
      const m = /(\d+)\s*:\s*(\d+)/.exec(import_tnt11.tnt.ikariam.get.city.own(cityId)?.cityIslandCoords || "");
      return m ? import_tnt11.tnt.data.storage.island?.[`${m[1]}:${m[2]}`] ?? null : null;
    },
    update() {
      this.collectIsland();
      const picked = import_tnt11.tnt.ikariam.get.city.selected?.();
      const abroad = (import_tnt11.tnt.ikariam.get.city.list() || []).find((c) => c.id === picked && !c.own);
      const currentCityId = (abroad ? picked : import_tnt11.tnt.ikariam.get.city.current()?.id ?? picked)?.toString();
      if (!currentCityId || currentCityId === "undefined") {
        return;
      }
      const cur = import_tnt11.tnt.ikariam.get.city.current();
      const isOwnCity = !abroad && (cur?.own === true || (import_tnt11.tnt.ikariam.get.city.list() || []).some((c) => c.own && String(c.id) === currentCityId));
      if (isOwnCity) this.collectOwnCityData(currentCityId);
      if (import_tnt11.tnt.citySwitcher.isActive) {
        setTimeout(() => {
          import_tnt11.tnt.citySwitcher.updateVisualProgress();
        }, 500);
      }
    },
    collectOwnCityData(currentCityId) {
      const garrison = import_tnt11.tnt.ikariam.get.military.city(currentCityId);
      const adj0 = garrison?.army ? (0, import_troopLedger2.reapply)(garrison, currentCityId, garrison.observedAt, import_tnt11.tnt.data.storage.troopLedger) : null;
      const militaryUnits = adj0 ? adj0.units : garrison?.units ?? null;
      const navy = adj0 ? adj0.ships : garrison?.ships ?? null;
      const adj = garrison?.army ? (0, import_troopLedger2.reapply)(garrison, currentCityId, garrison.observedAt, import_tnt11.tnt.data.storage.troopLedger) : null;
      const had = import_tnt11.tnt.ikariam.troopStore?.of(currentCityId) || {};
      const newer = (k) => !!garrison && Math.max(had.ownedAt?.[k] || 0, (had.sentAt || 0) - 12e4) > (garrison.observedAt || 0);
      const army = newer("army") ? had.army : adj ? adj.army : garrison?.army ?? null;
      const fleet = newer("fleet") ? had.fleet : adj ? adj.fleet : garrison?.fleet ?? null;
      const troops = {
        militaryAt: garrison?.army ? garrison.observedAt ?? Date.now() : had.militaryAt ?? 0,
        militaryUnits: militaryUnits !== null && !newer("army") ? militaryUnits : had.militaryUnits ?? null,
        navy: navy !== null && !newer("fleet") ? navy : had.navy ?? null,
        army: army !== null ? army : had.army ?? null,
        fleet: fleet !== null ? fleet : had.fleet ?? null
      };
      import_tnt11.tnt.ikariam.troopStore?.edit([String(currentCityId)], (towns3) => {
        Object.assign(towns3[currentCityId], troops);
      });
    },
    show() {
      this.drawn++;
      const shown = import_tnt11.tnt.settings.getResourceDisplaySettings();
      const inView = { city: shown.showInTown, island: shown.showInIsland, worldmap_iso: shown.showInWorld }[$("body").attr("id")];
      if (shown.showResources && inView) {
        if ($("#tnt_info_resources").length === 0) {
          $("body").append(import_tnt11.tnt.template.resources);
        }
        const resourceTable = import_tnt11.tnt.tableBuilder.buildTable("resources");
        $("#tnt_info_resources_content").html(resourceTable);
        const buildingTable = import_tnt11.tnt.tableBuilder.buildTable("buildings");
        $("#tnt_info_buildings_content").html(buildingTable);
        import_tnt11.tnt.tableBuilder.fillMilitaryTables();
        this.createExternalControls();
        import_tnt11.tnt.tableBuilder.attachEventHandlers();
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
        if (import_tnt11.tnt.settings.get("panelMinimized", false)) {
          $("#tnt_info_resources").addClass("minimized");
          $leftButtons.find(".tnt_panel_minimize_btn").removeClass("tnt_back").addClass("tnt_foreward");
        }
        import_tnt11.tnt.events.attachButtonEvents();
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
      $.each(towns(), function(cityID, cityData) {
        total.population += parseInt(cityData.population) || 0;
        total.citizens += parseInt(cityData.citizens) || 0;
        total.wood += cityData.wood || 0;
        total.wine += cityData.wine || 0;
        total.marble += cityData.marble || 0;
        total.crystal += cityData.crystal || 0;
        total.sulfur += cityData.sulfur || 0;
        const ng = import_tnt11.tnt.dataCollector.cityNetGold(cityID);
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
          Object.entries(cityData[kind] || {}).forEach(([code, n]) => {
            total[kind][code] = (total[kind][code] || 0) + (parseInt(n) || 0);
          });
        });
      });
      return total;
    },
    getMergedBuildingColumns(buildingColumns) {
      const usedColumns = buildingColumns.filter(function(col) {
        const cities = Object.values(import_tnt11.tnt.ikariam.get.city.own());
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
      const buildingCategories = import_buildings3.TNT_BUILDING_DEFINITIONS.reduce((acc, b) => {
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
        Object.values(import_tnt11.tnt.ikariam.get.city.own()).forEach((city) => {
          if (!city.buildings) return;
          if (col.key === "palaceOrColony") {
            const palace = city.buildings.palace || [];
            const colony = city.buildings.palaceColony || [];
            total += palace.reduce((sum, b) => sum + (b.level || 0), 0);
            total += colony.reduce((sum, b) => sum + (b.level || 0), 0);
          } else {
            const arr = city.buildings[col.key] || [];
            total += arr.reduce((sum, b) => sum + (b.level || 0), 0);
          }
        });
        totals[col.key] = total;
      });
      return totals;
    },
    sortCities() {
      var list2 = {};
      var cities = import_tnt11.tnt.ikariam.get.city.own();
      $.each(cities, (cityID, value) => {
        if (value && typeof value.producedTradegood !== "undefined") {
          list2[cityID] = value.producedTradegood;
        }
      });
      const gameOrder = import_tnt11.tnt.ikariam?.get?.city?.order?.() || [];
      const known = Object.keys(list2);
      const first = gameOrder.filter((id) => known.includes(id));
      return first.concat(known.filter((id) => !first.includes(id)));
    },
    checkMinMax(city, resource) {
      if (!import_tnt11.tnt.settings.getResourceDisplaySettings().showResources || !city || !city.max) return "";
      var max = city.max, txt2 = "";
      switch (resource) {
        case 0:
          if (city.wood > max * 0.8) txt2 += " tnt_storage_danger";
          if (city.wood < import_tnt11.tnt.settings.getMinLimit("wood")) txt2 += " tnt_storage_min";
          break;
        case 1:
          if (city.wine > max * 0.8) txt2 += " tnt_storage_danger";
          if (city.wine < import_tnt11.tnt.settings.getMinLimit("wine")) txt2 += " tnt_storage_min";
          break;
        case 2:
          if (city.marble > max * 0.8) txt2 += " tnt_storage_danger";
          if (city.marble < import_tnt11.tnt.settings.getMinLimit("marble")) txt2 += " tnt_storage_min";
          break;
        case 3:
          if (city.crystal > max * 0.8) txt2 += " tnt_storage_danger";
          if (city.crystal < import_tnt11.tnt.settings.getMinLimit("crystal")) txt2 += " tnt_storage_min";
          break;
        case 4:
          if (city.sulfur > max * 0.8) txt2 += " tnt_storage_danger";
          if (city.sulfur < import_tnt11.tnt.settings.getMinLimit("sulfur")) txt2 += " tnt_storage_min";
          break;
      }
      return txt2;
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
  var import_tnt12 = __toESM(require_tnt());
  import_tnt12.tnt.utils.calculateProduction = function(cityID, hours) {
    const city = town(cityID);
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
      import_tnt12.tnt.core.debug.log(`City ID ${cityID} not found in storage`);
    } else {
      import_tnt12.tnt.core.debug.log(`City ID ${cityID} missing production data (resourceProduction: ${city.resourceProduction}, tradegoodProduction: ${city.tradegoodProduction})`);
    }
    return { wood: "0", wine: "0", marble: "0", crystal: "0", sulfur: "0" };
  };
  import_tnt12.tnt.utils.buildingExistsInAnyCity = function(buildingKey, cities) {
    return Object.values(cities).some(
      (city) => city.buildings && Array.isArray(city.buildings[buildingKey]) && city.buildings[buildingKey].length > 0
    );
  };

  // src/modules/resourceOverview/events.js
  var import_tnt13 = __toESM(require_tnt());
  var CLOSE_MARGIN = 100;
  import_tnt13.tnt.events.attachButtonEvents = function() {
    $(".tnt_panel_minimize_btn").off("click").on("click", function() {
      const $panel = $("#tnt_info_resources");
      const $btn = $(this);
      clearTimeout(import_tnt13.tnt.events._hoverTimer);
      if ($btn.hasClass("tnt_foreward")) {
        $panel.removeClass("minimized");
        $btn.removeClass("tnt_foreward").addClass("tnt_back");
      } else {
        $panel.addClass("minimized");
        $btn.removeClass("tnt_back").addClass("tnt_foreward");
      }
      import_tnt13.tnt.settings.set("panelMinimized", $btn.hasClass("tnt_foreward"));
      import_tnt13.tnt.events.alignControls();
    });
    const isMin = () => $(".tnt_panel_minimize_btn").first().hasClass("tnt_foreward");
    const inside = () => $("#tnt_info_resources, .tnt_external_controls, .tnt_view_buttons").toArray().some((el) => el.matches(":hover"));
    $(document).off("mouseover.tntHover").on("mouseover.tntHover", "#tnt_info_resources table td:first-child, #tnt_info_resources table th:first-child", function() {
      if (!isMin()) return;
      clearTimeout(import_tnt13.tnt.events._hoverTimer);
      $("#tnt_info_resources").removeClass("minimized");
      import_tnt13.tnt.events.alignControls();
    });
    $(document).off("mouseover.tntHoverBtn").on("mouseover.tntHoverBtn", ".tnt_external_controls, .tnt_view_buttons, .tnt_view_btn", function() {
      if (!isMin()) return;
      clearTimeout(import_tnt13.tnt.events._hoverTimer);
      if ($("#tnt_info_resources").hasClass("minimized")) {
        $("#tnt_info_resources").removeClass("minimized");
        import_tnt13.tnt.events.alignControls();
      }
    });
    const near = () => {
      const p = import_tnt13.tnt.events._pointer;
      if (!p) return false;
      const boxes = $("#tnt_info_resources, .tnt_fullstrip").toArray().map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
      if (!boxes.length) return false;
      const left = Math.min(...boxes.map((r) => r.left)), right = Math.max(...boxes.map((r) => r.right));
      const top = Math.min(...boxes.map((r) => r.top)), bottom = Math.max(...boxes.map((r) => r.bottom));
      return p.x >= left && p.x <= right + CLOSE_MARGIN && p.y >= top - 20 && p.y <= bottom + 20;
    };
    $(document).off("mouseleave.tntHover").on("mouseleave.tntHover", "#tnt_info_resources, .tnt_external_controls, .tnt_view_buttons", function() {
      if (!isMin()) return;
      clearTimeout(import_tnt13.tnt.events._hoverTimer);
      import_tnt13.tnt.events._hoverTimer = setTimeout(function wait2() {
        if (!isMin() || inside()) return;
        if (document.querySelector(".tnt_troopmenu") || near()) {
          import_tnt13.tnt.events._hoverTimer = setTimeout(wait2, 250);
          return;
        }
        $("#tnt_info_resources").addClass("minimized");
        import_tnt13.tnt.events.alignControls();
      }, 250);
    });
    if (!import_tnt13.tnt.events._pointerTracked) {
      import_tnt13.tnt.events._pointerTracked = true;
      const savePos = () => {
        const p = import_tnt13.tnt.events._pointer;
        if (p) {
          try {
            sessionStorage.setItem("tnt_pointer", JSON.stringify(p));
          } catch (e) {
          }
        }
      };
      $(document).on("pointermove.tntPointer", function(ev) {
        import_tnt13.tnt.events._pointer = { x: ev.clientX, y: ev.clientY };
      });
      $(window).on("pagehide.tntPointer", savePos);
    }
    import_tnt13.tnt.events.expandIfPointerOver = function() {
      if (!isMin() || !$("#tnt_info_resources").hasClass("minimized")) return;
      let p = import_tnt13.tnt.events._pointer;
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
        import_tnt13.tnt.events.alignControls();
      }
    };
    import_tnt13.tnt.events.expandIfPointerOver();
    [300, 1e3].forEach((ms) => setTimeout(import_tnt13.tnt.events.expandIfPointerOver, ms));
    $(".tnt_view_btn").off("click").on("click", function() {
      if ($(this).hasClass("tnt_view_off")) return;
      import_tnt13.tnt.events.showView($(this).data("view"));
    });
    $(".tnt_view_btn").off("mouseenter.tntPreview mouseleave.tntPreview").on("mouseenter.tntPreview", function() {
      const v = $(this).data("view");
      if ($(`#tnt_info_${v}_content`).html() === "") return;
      import_tnt13.tnt.events._preview = true;
      $("#tnt_info_resources").removeClass("minimized");
      import_tnt13.tnt.events.showViewQuiet(v);
      import_tnt13.tnt.events.alignControls();
    }).on("mouseleave.tntPreview", function() {
      import_tnt13.tnt.events._preview = false;
      import_tnt13.tnt.events.showViewQuiet(import_tnt13.tnt.settings.get("activeView", "resources"));
      import_tnt13.tnt.events.syncViewButtons();
    });
    import_tnt13.tnt.events.syncViewButtons();
    $(".tnt_refresh_btn").off("click").on("click", function() {
      import_tnt13.tnt.citySwitcher.start();
    });
  };
  import_tnt13.tnt.events.showView = function(view) {
    import_tnt13.tnt.settings.set("activeView", view);
    ["resources", "buildings", "army", "navy"].forEach((v) => $(`#tnt_info_${v}_content`).toggle(v === view));
    import_tnt13.tnt.events.syncViewButtons();
  };
  import_tnt13.tnt.events.syncViewButtons = function() {
    const views = ["resources", "buildings", "army", "navy"];
    const saved2 = import_tnt13.tnt.settings.get("activeView", "resources");
    if (!import_tnt13.tnt.events._preview && views.includes(saved2) && $(`#tnt_info_${saved2}_content`).html() !== "" && $(`#tnt_info_${saved2}_content`).css("display") === "none") {
      import_tnt13.tnt.events.showViewQuiet(saved2);
    }
    const filled = views.filter((v) => $(`#tnt_info_${v}_content`).html() !== "");
    let current = views.find((v) => $(`#tnt_info_${v}_content`).css("display") !== "none") || "resources";
    if ($(`#tnt_info_${current}_content`).html() === "" && filled.length) {
      current = filled[0];
      import_tnt13.tnt.events.showViewQuiet(current);
    }
    if (import_tnt13.tnt.events._preview) current = saved2;
    $("#tnt_info_resources").toggleClass("tnt_jumponly", $("#tnt_jump_table").length > 0);
    views.forEach((v) => {
      const empty = $(`#tnt_info_${v}_content`).html() === "";
      $(`.tnt_view_${v}`).show().toggleClass("tnt_view_off", empty).toggleClass("active", v === current && !empty);
    });
    import_tnt13.tnt.events.alignControls();
  };
  import_tnt13.tnt.events.alignControls = function() {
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
  import_tnt13.tnt.events.showViewQuiet = function(view) {
    ["resources", "buildings", "army", "navy"].forEach((v) => $(`#tnt_info_${v}_content`).toggle(v === view));
  };

  // src/modules/resourceOverview/tableBuilder.js
  var import_tnt17 = __toESM(require_tnt());
  var import_buildings5 = __toESM(require_buildings());
  var import_damage2 = __toESM(require_damage());
  var import_unitAvailability = __toESM(require_unitAvailability());
  var import_unitStats2 = __toESM(require_unitStats());
  var import_units3 = __toESM(require_units());
  var import_buildingCosts2 = __toESM(require_buildingCosts());
  var import_icons2 = __toESM(require_icons());
  var import_resourceInfo = __toESM(require_resourceInfo());
  var import_troopView4 = __toESM(require_troopView());
  var import_incoming3 = __toESM(require_incoming());
  var import_groupOrder2 = __toESM(require_groupOrder());

  // src/modules/resourceOverview/columnOrder.js
  var import_groupOrder = __toESM(require_groupOrder());
  var ROW = /<tr\b[^>]*>[\s\S]*?<\/tr>/g;
  var CELL = /<(td|th)\b[^>]*>[\s\S]*?<\/\1>/g;
  var KEY = /data-(?:building-type|resource|mine)="([^"]+)"|data-cityinfo="(unit:[^"]+|townHallHeader)"/;
  function columnKey(cellHtml) {
    const m = KEY.exec(cellHtml);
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
    const rows = [...html.matchAll(ROW)].map((m) => ({ start: m.index, end: m.index + m[0].length, html: m[0] }));
    if (rows.length < 3) return html;
    const cellsOf = rows.map((r) => r.html.match(CELL) || []);
    const open = rows.map((r) => /^<tr\b[^>]*>/.exec(r.html)[0]);
    const n = cellsOf[1].length - 1;
    const groups = columnGroups(rows[0].html, n);
    if (n < 2 || !groups || cellsOf.slice(1).some((c) => c.length !== n + 1)) return html;
    const byGroup = {};
    cellsOf[1].slice(1).forEach((c, i) => {
      var _a;
      const k = columnKey(c);
      if (k) (byGroup[_a = groups[i]] || (byGroup[_a] = [])).push({ col: i + 1, key: k });
    });
    const target = /* @__PURE__ */ new Map();
    for (const [g, cols] of Object.entries(byGroup)) {
      const desired = (0, import_groupOrder.applyGroupOrder)(cols.map((c) => c.key), saved2[g]);
      desired.forEach((key2, i) => target.set(cols[i].col, cols.find((c) => c.key === key2).col));
    }
    const colGroup = (col) => groups[col - 1];
    let out = "", pos = 0;
    rows.forEach((r, ri) => {
      out += html.slice(pos, r.start);
      pos = r.end;
      if (ri === 0) {
        out += r.html;
        return;
      }
      const cells = cellsOf[ri].slice();
      const moved = cells.map((c, col) => col > 0 && target.has(col) ? cellsOf[ri][target.get(col)] : c);
      if (ri === 1) moved.forEach((c, col) => {
        const k = col > 0 ? columnKey(c) : null;
        if (k) moved[col] = c.replace(/^<th\b/, `<th draggable="true" data-col-key="${k}" data-col-group="${colGroup(col)}"`);
      });
      out += open[ri] + moved.join("") + "</tr>";
    });
    return out + html.slice(pos);
  }
  function moveColumn(current, dragged, target, previouslySaved = []) {
    const next = (0, import_groupOrder.moveGroup)(current, dragged, target);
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
  var RESOURCES = ["wood", "wine", "marble", "crystal", "sulfur"];
  var esc2 = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  var innerOf = (cell) => /<t[dh]\b[^>]*>([\s\S]*)<\/t[dh]>/.exec(cell)?.[1] ?? "";
  var DROP_CLASS = /^(tnt_storage_min|tnt_storage_danger|green|tnt_building_maxed|tnt_construction|tnt_tooltip_target|tnt_progress_visited)$/;
  var cfgCell = (orig, over, extra = "") => {
    const open = /^<t[dh]\b([^>]*)>/.exec(orig)?.[1] || "";
    const cls = ((/class="([^"]*)"/.exec(open) || [])[1] || "").split(/\s+/).filter((c) => c && !DROP_CLASS.test(c)).concat("tnt_config_cell").join(" ");
    const style = ((/style="([^"]*)"/.exec(open) || [])[1] || "padding:4px;").replace(/(^|;)\s*(background-color|border|color)\s*:[^;]*/g, "$1");
    return `<td class="${cls}" style="${style};border:1px solid ${BG} !important;background-color:${BG} !important;${extra}"><div class="tnt_cfg_rel"><span style="visibility:hidden">${innerOf(orig)}</span>${over ? `<div class="tnt_cfg_over">${over}</div>` : ""}</div></td>`;
  };
  var textInput = (attr, value, title) => `<input type="text" class="tnt_cfg_input" ${attr} value="${esc2(value)}" title="${esc2(title)}">`;
  var qkGroup = (qk) => qk.split(":")[0];
  function optionLines(tableId2, o) {
    const hide = {
      label: "Hide column",
      cell: (key2, qk) => `<input type="checkbox" class="tnt_cfg_hide" data-hide-col="${esc2(qk)}"${o.hidden.includes(qk) ? " checked" : ""} title="Hide this column (it stays visible here so it can be shown again)${HIDE_OPTION[qk] ? ". Same setting as in the Options window." : ""}">`
    };
    const maxLevel = {
      label: "Max level",
      cell: (key2, qk) => {
        const b = tableId2 === "tnt_buildings_table" ? key2 : qkGroup(qk) === "cityInfo" && key2 === "townHallHeader" ? "townHall" : qkGroup(qk) === "cityInfo" && key2 === "palaceOrColony" ? "palaceOrColony" : null;
        if (!b) return null;
        const v = o.maxOf(b);
        if (typeof o.maxCustom === "function") {
          const custom = o.maxCustom(b);
          const sel2 = `<select class="tnt_cfg_select" data-limit-mode="${esc2(b)}" title="Highest building level = the highest combined level any of your towns has${v ? " (now " + v + ")" : ""}. Custom = your own number."><option value="highest"${custom ? "" : " selected"}>Highest building level</option><option value="custom"${custom ? " selected" : ""}>Custom</option></select>`;
          return custom ? sel2 + textInput(`data-limit-building="${esc2(b)}"`, v || "", "Max level for the combined number shown in this column") : sel2;
        }
        return textInput(`data-limit-building="${esc2(b)}"`, v || "", "Max level for the combined number shown in this column (empty = default)");
      }
    };
    const low = {
      label: "Low warning",
      cell: (key2, qk) => qkGroup(qk) === "resources" && RESOURCES.includes(key2) ? textInput(`data-limit-res="${key2}"`, o.minOf(key2), `Red background when below this amount (empty = default ${o.defaultMin(key2).toLocaleString()})`) : null
    };
    const full = {
      label: tableId2 === "tnt_navy_table" ? "Full navy" : "Full army",
      cell: (key2) => key2.startsWith("unit:") ? textInput(`data-full-unit="${key2.slice(5)}"`, o.fullOf(key2.slice(5)) || "", `How many of this unit one Big Full ${tableId2 === "tnt_navy_table" ? "Navy" : "Army"} has (empty = TNT default ${o.fullDefault(key2.slice(5))}, 0 = not part of it)`) : null
    };
    if (tableId2 === "tnt_army_table" || tableId2 === "tnt_navy_table") return [hide, full];
    return tableId2 === "tnt_resources_table" ? [hide, maxLevel, low] : [hide, maxLevel];
  }
  function optionRow(open, def, keys, qkeys, orig) {
    const cells = keys.map((k, i) => i === 0 || !k ? null : def.cell(k, qkeys[i]));
    const first = cells.findIndex((c, i) => i > 0 && c);
    const labelCss = "font-weight:bold;white-space:nowrap;";
    const label = (text, align) => `<span style="${labelCss}width:100%;text-align:${align};">${text}</span>`;
    let html;
    if (first < 2) html = cfgCell(orig[0], label(def.label, "left"), "text-align:left;");
    else {
      html = cfgCell(orig[0], "");
      html += `<td class="tnt_config_label" colspan="${first - 1}" style="padding:4px;${INVIS}text-align:right;${labelCss}">${def.label}</td>`;
    }
    const from = first < 2 ? 1 : first;
    for (let i = from; i < keys.length; i++) html += cfgCell(orig[i], cells[i]);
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
  function addConfigButton(html, type, on) {
    if (typeof html !== "string" || !html.includes("tnt_subcategory_header")) return html;
    const start = html.indexOf("<th "), end2 = html.indexOf("</th>", start);
    if (start < 0 || end2 < 0 || end2 > html.indexOf("</tr>")) return html;
    const cell = html.slice(start, end2).replace('class="', 'class="tnt_gear_cell ');
    const button2 = `<span class="tnt_gear${on ? " tnt_gear_on" : ""}" data-config-table="${type}" title="Configure the table (click again to leave)"></span>`;
    return html.slice(0, start) + cell + button2 + html.slice(end2);
  }
  function applyConfigMode(html, o) {
    if (typeof html !== "string" || !html.includes("tnt_subcategory_header")) return html;
    const rows = [...html.matchAll(ROW2)].map((m) => ({ start: m.index, end: m.index + m[0].length, html: m[0] }));
    if (rows.length < 3) return html;
    const cellsOf = rows.map((r) => r.html.match(CELL2) || []);
    const n = cellsOf[1].length;
    if (cellsOf.some((c) => c.length !== n && c !== cellsOf[0])) return html;
    const keys = cellsOf[1].map((c, i) => i === 0 ? null : columnKey(c));
    const open = rows.map((r) => /^<tr\b[^>]*>/.exec(r.html)[0]);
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
      rows.forEach((r, ri) => {
        out2 += html.slice(pos2, r.start);
        pos2 = r.end;
        let cells;
        if (ri === 0) {
          cells = cellsOf[0].map((c, ci) => ci === 0 ? c : spanLeft[ci - 1] ? c.replace(/colspan="\d+"/, `colspan="${spanLeft[ci - 1]}"`) : "");
        } else cells = cellsOf[ri].filter((c, i) => i === 0 || keep(i));
        out2 += open[ri] + cells.join("") + "</tr>";
      });
      return out2 + html.slice(pos2);
    }
    const lines = optionLines(o.tableId, o);
    const last2 = rows.length - 1;
    let out = "", pos = 0;
    rows.forEach((r, ri) => {
      out += html.slice(pos, r.start);
      pos = r.end;
      if (ri === 0) {
        out += r.html;
        return;
      }
      if (ri === 1) {
        const cells = cellsOf[1].map((c, i) => hiddenIdx.has(i) ? c.replace(/^<th\b/, '<th style="opacity:.35"') : c);
        out += open[1] + cells.join("") + "</tr>";
        return;
      }
      if (ri === last2) {
        for (let line3 = last2 - 2; line3 < lines.length; line3++) out += optionRow(open[last2 - 1].replace("tnt_selected", "tnt_cfg_sel"), lines[line3], keys, qkeys, cellsOf[last2 - 1]);
        out += `<tr>${`<td class="tnt_config_footer tnt_left" colspan="${n}" style="padding:4px;border:1px solid #000;background-color:#faeac6;font-size:12px;color:#542C0F;">Click <span class="tnt_gear_ico"></span> at the top left to leave config mode</td>`}</tr>`;
        return;
      }
      const line2 = ri - 2;
      const tr = open[ri].replace("tnt_selected", "tnt_cfg_sel");
      if (line2 < lines.length) {
        out += optionRow(tr, lines[line2], keys, qkeys, cellsOf[ri]);
        return;
      }
      out += tr + cellsOf[ri].map((c) => cfgCell(c, "")).join("") + "</tr>";
    });
    return out + html.slice(pos);
  }

  // src/modules/resourceOverview/tableBuilder.js
  var import_trainingQueue3 = __toESM(require_trainingQueue());
  var import_troopLedger4 = __toESM(require_troopLedger());
  var import_fullForce3 = __toESM(require_fullForce());
  var import_mood2 = __toESM(require_mood());

  // src/modules/resourceOverview/wineMenu.js
  var import_tnt16 = __toESM(require_tnt());

  // src/modules/resourceOverview/troopSend.js
  var import_tnt15 = __toESM(require_tnt());

  // src/modules/resourceOverview/abroadList.js
  var import_tnt14 = __toESM(require_tnt());
  var import_abroad = __toESM(require_abroad());
  var import_battles2 = __toESM(require_battles());
  var import_townGood = __toESM(require_townGood());
  var import_fullForce = __toESM(require_fullForce());
  var import_troopView2 = __toESM(require_troopView());
  var import_damage = __toESM(require_damage());
  var import_incoming2 = __toESM(require_incoming());
  var import_buildings4 = __toESM(require_buildings());
  var esc3 = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  var ROW3 = /<tr\b[^>]*>[\s\S]*?<\/tr>/g;
  var CELL3 = /<(td|th)\b[^>]*>[\s\S]*?<\/\1>/g;
  var STALE = 10 * 6e4;
  var tried = /* @__PURE__ */ new Map();
  var bound = false;
  var reading = false;
  var option = (key2) => import_tnt14.tnt.settings.get(key2, true) !== false;
  var isOpen = () => import_tnt14.tnt.settings.get("abroadOpen", false) === true;
  function towns2() {
    let cities = [], island = null;
    try {
      cities = import_tnt14.tnt.ikariam.get.city.list() || [];
    } catch (e) {
    }
    try {
      island = import_tnt14.tnt.ikariam.get.island.current();
    } catch (e) {
    }
    const st = import_tnt14.tnt.data.storage;
    const ownGoods = (import_tnt14.tnt.dataCollector.sortCities?.() || []).map((id) => st.city?.[id]?.producedTradegood);
    return (0, import_abroad.byResource)((0, import_abroad.abroadTowns)({
      cities,
      island,
      records: Object.values(st.playerTracker?.players || {}),
      battles: st.battles?.battles ? (0, import_battles2.sorted)(st.battles) : [],
      ownNames: Object.values(st.city || {}).map((c) => c && c.name).filter(Boolean),
      moves: st.troopMoves?.events || [],
      seen: import_tnt14.tnt.ikariam.get.military?.abroad?.() || {}
    }), (t) => t.x != null ? (0, import_townGood.goodOfCoords)(st, t.x, t.y) : null, ownGoods);
  }
  var homeName = (id) => {
    const c = import_tnt14.tnt.ikariam.get.city.own(id);
    return c ? c.cityName || c.name || String(id) : `town ${id}`;
  };
  var ago2 = (t) => {
    const m = Math.max(0, Math.round((Date.now() - t) / 6e4));
    return m < 60 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`;
  };
  var lux = (good) => good ? `<img src="/cdn/all/both/resources/icon_${good === "crystal" ? "glass" : good}.png" alt="${good}" style="height:14px;vertical-align:middle;margin-right:3px">` : "";
  function unitsThere(t, kind) {
    const byCode = {}, from = [];
    let total = 0;
    for (const r of t.rows.filter((x) => x.kind === kind)) {
      for (const u of r.units) {
        const c = (0, import_troopView2.unitCodeOf)(u.css) || u.css;
        byCode[c] = (byCode[c] || 0) + u.n;
        total += u.n;
      }
      from.push(`From ${homeName(r.homeId)}: ${r.units.map((u) => `${u.n} ${u.name}`).join(", ")}${r.goldPerHour != null ? ` (${r.goldPerHour.toLocaleString()} gold/h)` : ""}`);
    }
    return { byCode, total, title: from.join("\n") };
  }
  function unitsComing(t, kind, now = Date.now()) {
    const byCode = {};
    let total = 0;
    for (const m of (0, import_troopView2.troopsTo)(import_tnt14.tnt.data.storage.troopMoves, t.id, now)) {
      for (const u of m.unitList) {
        if (/^ship_/.test(u.css) !== (kind === "fleet")) continue;
        const c = (0, import_troopView2.unitCodeOf)(u.css) || u.css;
        byCode[c] = (byCode[c] || 0) + u.n;
        total += u.n;
      }
    }
    return { byCode, total };
  }
  function garrisonThere(t, kind) {
    const byCode = {}, names = [];
    let total = 0;
    for (const u of t.garrison || []) {
      if (/^ship_/.test(u.css) !== (kind === "fleet")) continue;
      const c = (0, import_troopView2.unitCodeOf)(u.css) || u.css;
      byCode[c] = (byCode[c] || 0) + u.n;
      total += u.n;
      names.push(`${u.n.toLocaleString()} ${u.name}`);
    }
    return { byCode, total, title: names.length ? `Garrison of ${t.owner || "the town"}: ${names.join(", ")}` : "" };
  }
  var compared = /* @__PURE__ */ new Map();
  var comparedTown = (id, kind) => compared.get(`${kind}:${Number(id)}`) || null;
  var cellId = (key2, head) => unitKey2(key2) || (head.includes('title="All ') ? "total" : head.includes('title="Max damage') ? "damage" : null);
  var amount = (id, side) => id === "total" ? side.total : id === "damage" ? (0, import_damage.groupMaxDamage)(side.byCode).total : side.byCode[id] || 0;
  var unitKey2 = (key2) => key2 && key2.startsWith("unit:") ? key2.slice(5) : /^s\d+$/.test(key2 || "") ? key2 : null;
  var onWay = (n) => n ? `<span style="color:#2a7a2a;font-weight:bold;font-size:10px;margin-left:2px" title="On their way there">+${n.toLocaleString()}</span>` : "";
  var line = (n, max, fill2, style, more = 0) => {
    const at = Math.round(n / max * 100), to = Math.round((n + more) / max * 100);
    return `<div style="pointer-events:none;white-space:nowrap;margin:0;padding:0 4px;background:linear-gradient(90deg,${fill2} 0 ${at}%,#c99a62 ${at}% ${to}%,transparent ${to}% 100%);${style}">${n ? n.toLocaleString() : ""}${onWay(more)}${n || more ? "" : "&nbsp;"}</div>`;
  };
  function against(key2, head, ours, foe, coming = { byCode: {}, total: 0 }) {
    const id = cellId(key2, head);
    if (!id) return null;
    const mine = amount(id, ours), theirs = amount(id, foe), more = amount(id, coming);
    if (!mine && !more && !theirs) return null;
    const max = Math.max(mine + more, theirs);
    return { text: line(mine, max, "#a8cf8a", "height:18px;line-height:18px", more) + line(theirs, max, "#f2a79c", "height:18px;line-height:18px;font-size:10px;font-weight:bold;color:#b00000") };
  }
  var LOOT_COLUMNS = ["wood", "wine", "marble", "crystal", "sulfur"];
  function cellOf(key2, head, t, ctx) {
    const unknown = ["?", "TNT has not seen this for this town"];
    const army = ctx.army, fleet = ctx.fleet, b = ctx.buildings;
    const level = (keys) => {
      if (!b) return ["?", "Open the town once (Show Town) and its buildings are kept"];
      const list2 = b.buildings.filter((x) => keys.includes(x.type));
      const sum = list2.reduce((a, x) => a + (x.level || 0), 0);
      const busy = list2.some((x) => x.underConstruction);
      return [list2.length ? `${sum}${busy ? " \u2191" : ""}` : "", list2.length ? `Seen ${ago2(b.observedAt)} ago` : "", busy];
    };
    const count = (side, code) => t.readAt ? [side.byCode[code] ? side.byCode[code].toLocaleString() : "", side.byCode[code] ? side.title : ""] : unknown;
    if (key2 && key2.startsWith("unit:")) {
      const code = key2.slice(5);
      return count(ctx.kind === "army" ? army : fleet, code);
    }
    if (/^s\d+$/.test(key2 || "")) return count(ctx.kind === "army" ? army : fleet, key2);
    if (ctx.type === "army" || ctx.type === "navy") {
      const side = ctx.kind === "army" ? army : fleet;
      if (head.includes('title="All ')) return t.readAt ? [side.total ? side.total.toLocaleString() : "", side.title] : unknown;
      if (head.includes('title="Max damage')) {
        const d = t.readAt ? (0, import_damage.groupMaxDamage)(side.byCode).total : 0;
        return t.readAt ? [d ? d.toLocaleString() : "", ""] : unknown;
      }
      const n = ctx.kind === "army" ? t.soldiers : t.warShips;
      return [n ? n.toLocaleString() : "", n ? "On their way there" : ""];
    }
    if (ctx.type === "resources" && LOOT_COLUMNS.includes(key2) && !head.includes('data-mine="')) {
      const got = ctx.loot[key2];
      return got ? [got.total.toLocaleString(), `Pillaged from ${t.name}: ${got.total.toLocaleString()} ${key2} in ${got.times} battle${got.times === 1 ? "" : "s"}${got.last ? `, last ${got.last}` : ""}`] : ["", "Nothing pillaged from here in the combat reports TNT has"];
    }
    if (key2 === "transporter" || key2 === "freighter") {
      const n = ctx.ships[key2] || 0;
      return [n ? n.toLocaleString() : "", n ? "Ships on their way there" : ""];
    }
    if (key2 === "militaryUnits") return t.readAt ? [army.total ? army.total.toLocaleString() : "", army.title] : unknown;
    if (key2 === "navy") return t.readAt ? [fleet.total ? fleet.total.toLocaleString() : "", fleet.title] : unknown;
    if (head.includes('data-mine="')) {
      const isl = ctx.island, wood = key2 === "wood", lv = wood ? isl?.woodLevel : isl?.tradegoodLevel;
      return lv == null ? ["?", "Open the island once"] : [`${wood ? "" : lux((0, import_townGood.goodFile)(isl.tradegoodType))}${lv}`, ""];
    }
    if (key2 === "townHallHeader") return level(["townHall"]);
    if (key2 === "palaceOrColony") return level(["palace", "palaceColony"]);
    if (key2 === "specialty") {
      const hit = b && b.buildings.find((x) => String(x.slot) === String(ctx.specialtyPosition));
      const def = hit && import_buildings4.TNT_BUILDING_DEFINITIONS.find((d) => d.key === hit.type);
      return def ? [`<img class="tnt_resource_icon" src="${def.icon}" alt="${esc3(def.name)}">`, `${def.name} ${hit.level}`] : b ? ["", ""] : unknown;
    }
    if (import_buildings4.TNT_BUILDING_DEFINITIONS.some((d) => d.key === key2)) return level([key2]);
    return unknown;
  }
  function stationedBoxes(byCode, kind) {
    const force = import_fullForce.FULL_FORCES[kind];
    return (0, import_fullForce.forceBoxes)(byCode, (0, import_fullForce.fullSet)(import_tnt14.tnt.settings.get(force.setting), force.defaults));
  }
  function abroadBox(townId, kind, index) {
    const t = import_tnt14.tnt.ikariam.get.military?.abroad?.()?.[townId];
    const rows = (t?.rows || []).filter((r) => r.kind === kind);
    if (!rows.length) return null;
    const box2 = stationedBoxes(unitsThere({ rows }, kind).byCode, kind)[index];
    const size = (r) => r.units.reduce((a, u) => a + u.n, 0), main = [...rows].sort((a, b) => size(b) - size(a))[0];
    const homes = [...new Set(rows.map((r) => homeName(r.homeId)))].join(", ");
    return box2 ? { box: box2, homeId: String(main.homeId), home: homeName(main.homeId), homes, town: t.name || String(townId) } : null;
  }
  function handles(t, kind) {
    const boxes = stationedBoxes(unitsThere(t, kind).byCode, kind).map((b, index) => `<div class="tnt_abroadbox tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="abroadForce:${kind}:${index}" data-abroad-id="${t.id}" data-box="${index}" data-kind="${kind}" style="display:inline-block;box-sizing:border-box;width:26px;height:26px;margin-right:2px;border:1px solid #542c0f;border-radius:4px;cursor:grab;touch-action:none;box-shadow:inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.3),1px 1px 3px rgba(0,0,0,.5);background:url(${import_fullForce.HANDLE_PICTURE[kind]},${(0, import_fullForce.boxColor)(b)};"></div>`);
    return boxes.length ? `<div class="tnt_fullstrip" onmouseover="event.stopPropagation()" onmouseout="event.stopPropagation()" style="position:absolute;left:100%;top:50%;margin:-13px 0 0 3px;white-space:nowrap;line-height:0;">${boxes.join("")}</div>` : "";
  }
  var TD = "padding:4px;border:1px solid #000;background-color:#fdf7dd;";
  function withAbroad(html, type) {
    bind();
    if (typeof html !== "string" || !html.includes("tnt_subcategory_header")) return html;
    const header = (html.match(ROW3) || [])[1];
    const cells = header ? header.match(CELL3) || [] : [];
    const list2 = cells.length > 1 && option("abroadShow") ? towns2() : [];
    if (!list2.length) return html;
    const open = isOpen(), kind = type === "navy" ? "fleet" : "army";
    const total = type === "army" || type === "navy" ? list2.reduce((a, t) => a + unitsThere(t, kind).total, 0) : 0;
    const head = `${TD}background-color:#DBBE8C;font-weight:bold;cursor:pointer;text-align:left;white-space:nowrap`;
    const title = `<tr class="tnt_abroad_row"><td class="tnt_abroad_head" style="${head};border-right:0">${open ? "\u25BE" : "\u25B8"} Abroad</td><td class="tnt_abroad_head" colspan="${cells.length - 1}" style="${head};border-left:0">${list2.length} town${list2.length === 1 ? "" : "s"}${total ? `, ${total.toLocaleString()} ${kind === "army" ? "units" : "ships"}` : ""}` + (type === "resources" && option("abroadLoot") ? ' <span style="font-weight:normal">\xB7 resources = pillaged from there</span>' : "") + (open ? ` <span class="tnt_abroad_read" style="float:right;font-weight:normal;text-decoration:underline">${reading ? "Reading..." : "Read again"}</span>` : "") + "</td></tr>";
    let rows = title;
    if (open) {
      const battles = type === "resources" && option("abroadLoot") && import_tnt14.tnt.data.storage.battles?.battles ? (0, import_battles2.sorted)(import_tnt14.tnt.data.storage.battles) : [];
      const ownNames = Object.values(import_tnt14.tnt.ikariam.get.city.own()).map((c) => c && c.name).filter(Boolean);
      const seenTowns = import_tnt14.tnt.ikariam.get.military?.foreignTowns?.() || {};
      const settings = import_tnt14.tnt.settings.getResourceDisplaySettings?.() || {};
      for (const t of list2) {
        const good = t.x != null ? (0, import_townGood.goodFile)((0, import_townGood.goodOfCoords)(import_tnt14.tnt.data.storage, t.x, t.y)) : null;
        const ctx = {
          type,
          kind,
          loot: (0, import_battles2.lootFrom)(battles, t, ownNames),
          army: unitsThere(t, "army"),
          fleet: unitsThere(t, "fleet"),
          buildings: seenTowns[t.id] || null,
          island: t.x != null ? import_tnt14.tnt.data.storage.island?.[`${t.x}:${t.y}`] : null,
          specialtyPosition: settings.specialtyPosition,
          ships: type === "resources" || type === "buildings" ? (0, import_incoming2.shipsTotals)((0, import_incoming2.incomingTo)(import_tnt14.tnt.data.storage.movements, t.id, Date.now(), null, t.name)) : {}
        };
        const about = [t.owner ? `Owner: ${t.owner}${t.ally ? ` [${t.ally}]` : ""}` : "", t.occupied ? `Occupied${t.how.length ? ` (${t.how.join(" + ")})` : ""}` : "Foreign town", t.readAt ? `Units read ${ago2(t.readAt)} ago` : "Units not read yet"].filter(Boolean).join("\n");
        const current = Number(import_tnt14.tnt.ikariam.get.city.selected?.() ?? import_tnt14.tnt.ikariam.get.city.current?.()?.id) === t.id;
        const busy = !!ctx.buildings?.buildings.some((x) => x.underConstruction);
        rows += `<tr class="tnt_abroad_row ${t.occupied ? "tnt_abroad_occupied" : "tnt_abroad_guest"}${current ? " tnt_selected" : ""}" data-abroad-id="${t.id}"><td class="tnt_left${busy ? " tnt_construction" : ""}" title="${esc3(about)}" style="${TD}text-align:left;white-space:nowrap"><a href="#" class="tnt_city_link" data-city-id="${t.id}">${lux(good)}${esc3(t.name)}</a>${t.x != null ? ` <span style="font-size:10px;color:#7a6a45">[${t.x}:${t.y}]</span>` : ""}</td>`;
        const strip = type === "army" || type === "navy" ? handles(t, kind) : "";
        const foe = (type === "army" || type === "navy") && t.readAt && option("abroadCompare") ? garrisonThere(t, kind) : null;
        const coming = type === "army" || type === "navy" ? unitsComing(t, kind) : void 0;
        const level = seenTowns[t.id]?.buildings.find((x) => x.type === "townHall")?.level || (t.x != null ? import_tnt14.tnt.data.storage.island?.[`${t.x}:${t.y}`]?.cities?.find((x) => x.id === t.id)?.level : null) || null;
        if (foe && foe.total) compared.set(`${kind}:${t.id}`, { level, name: t.name, owner: t.owner, readAt: t.readAt, ours: kind === "army" ? ctx.army : ctx.fleet, foe, coming });
        cells.slice(1).forEach((head2, i) => {
          const last2 = strip && i === cells.length - 2;
          const key2 = columnKey(head2) || (/data-resource="([^"]+)"/.exec(head2) || [])[1] || null;
          let [text, tip4, building] = cellOf(key2, head2, t, ctx);
          const vs = foe ? against(key2, head2, kind === "army" ? ctx.army : ctx.fleet, foe, coming) : null;
          if (vs) text = vs.text;
          const more = !vs && coming && cellId(key2, head2) ? amount(cellId(key2, head2), coming) : 0;
          if (more) text = `${text === "?" ? "" : text}${onWay(more)}`;
          const id = foe && foe.total ? cellId(key2, head2) : null;
          const rich = !!id && [kind === "army" ? ctx.army : ctx.fleet, foe, coming].some((side) => amount(id, side) > 0);
          const target = rich ? ` data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="abroad:${kind}:${id}"` : "";
          const ours = kind === "army" ? ctx.army : ctx.fleet;
          const code = type === "army" || type === "navy" ? unitKey2(key2) || (head2.includes('title="All ') ? "*" : null) : null;
          const pick = code && (code === "*" ? ours.total : ours.byCode[code]) > 0 ? ` data-abroad-unit="${code}"` : "";
          const inner = rich && last2;
          if (inner) text = `<div class="tnt_tooltip_target"${target}>${text || "&nbsp;"}</div>`;
          const cls = [building ? "tnt_abroad_busy" : "", rich && !inner ? "tnt_tooltip_target" : ""].filter(Boolean).join(" ");
          const hover = rich ? inner ? "" : target : tip4 ? ` title="${esc3(tip4)}"` : "";
          rows += `<td${cls ? ` class="${cls}"` : ""}${hover}${pick} style="${TD}${pick ? "cursor:pointer;" : ""}${vs ? "padding:0;" : ""}text-align:${type === "buildings" ? "center" : "right"};${text === "?" ? "color:#9a9078;" : ""}${last2 ? "position:relative;" : ""}">${text}${last2 ? strip : ""}</td>`;
        });
        rows += "</tr>";
      }
      setTimeout(() => read(false), 0);
    }
    return html.replace("<tbody>", () => `<tbody>${rows}`);
  }
  async function read(all) {
    const api2 = import_tnt14.tnt.ikariam.do?.military;
    if (reading || !api2 || import_tnt14.tnt.citySwitcher?.busy?.()) return;
    const now = Date.now();
    const arrived = (t) => (import_tnt14.tnt.data.storage.troopMoves?.events || []).some((e) => e.own && Number(e.to?.id) === t.id && e.arriveAt <= now && e.arriveAt > (t.readAt || 0) && e.arriveAt > (tried.get(t.id) || 0));
    const todo = towns2().filter((t) => all || due.has(t.id) || arrived(t) || (!t.readAt || !t.rows.length || now - t.readAt > STALE) && now - (tried.get(t.id) || 0) > STALE);
    if (!todo.length) return;
    reading = true;
    redraw();
    try {
      for (const t of todo) {
        if (import_tnt14.tnt.citySwitcher?.busy?.()) break;
        due.delete(t.id);
        tried.set(t.id, Date.now());
        await api2.readAbroad(t.id);
      }
    } catch (e) {
    }
    reading = false;
    redraw();
    if (towns2().some((t) => due.has(t.id))) read(false);
  }
  var due = /* @__PURE__ */ new Set();
  var timed = /* @__PURE__ */ new Set();
  var lastMoves = null;
  function watchMoves() {
    lastMoves = import_tnt14.tnt.data.storage.troopMoves?.events || [];
    import_tnt14.tnt.core.bus.on("ikariam:troops.seen", (e) => {
      const now = e.payload.events || [];
      for (const id of (0, import_abroad.townsTouched)(lastMoves, now)) due.add(id);
      lastMoves = now;
      for (const m of now) {
        const id = Number(m.to?.id), key2 = `${m.id}|${id}`;
        if (!m.own || m.loading || !(m.soldiers > 0 || m.warShips > 0) || !(m.inSec > 0) || timed.has(key2)) continue;
        timed.add(key2);
        setTimeout(() => {
          due.add(id);
          read(false);
        }, (m.inSec + 3) * 1e3);
      }
      read(false);
    });
  }
  var redraw = () => {
    try {
      import_tnt14.tnt.dataCollector.show();
      import_tnt14.tnt.events?.alignControls?.();
    } catch (e) {
    }
  };
  function bind() {
    if (bound || typeof document === "undefined" || !document.addEventListener) return;
    bound = true;
    watchMoves();
    document.addEventListener("click", (e) => {
      const again = e.target.closest?.(".tnt_abroad_read");
      if (!again && !e.target.closest?.(".tnt_abroad_head")) return;
      e.preventDefault();
      e.stopPropagation();
      if (again) {
        read(true);
        return;
      }
      import_tnt14.tnt.settings.set("abroadOpen", !isOpen());
      redraw();
    }, true);
  }

  // src/modules/resourceOverview/troopSend.js
  var import_troopLedger3 = __toESM(require_troopLedger());
  var import_units2 = __toESM(require_units());
  var import_fullForce2 = __toESM(require_fullForce());
  var import_buildPlan = __toESM(require_buildPlan());
  var import_trainingQueue2 = __toESM(require_trainingQueue());
  var import_unitStats = __toESM(require_unitStats());
  var import_troopView3 = __toESM(require_troopView());
  var sel = /* @__PURE__ */ new Set();
  var selKind = null;
  var bound2 = false;
  var TABLES = "#tnt_army_table, #tnt_navy_table";
  var cityName = (id) => {
    const own = import_tnt15.tnt.ikariam.get.city.own(id)?.name;
    if (own) return own;
    try {
      return (import_tnt15.tnt.ikariam.get.city.list() || []).find((c) => String(c.id) === String(id))?.name || String(id);
    } catch (e) {
      return String(id);
    }
  };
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
      const codes = Object.keys(town(cityId)?.[kind] || {}).filter((c) => atHome(cityId, c, kind) > 0);
      const on = codes.length > 0 && selKind === kind && codes.every((c) => sel.has(`${cityId}|${c}`));
      td.style.outline = on ? "2px solid #2e7d32" : "";
      td.style.outlineOffset = on ? "-2px" : "";
      td.style.backgroundColor = on ? "#d9efc9" : "";
    });
    document.querySelectorAll(TABLES.split(", ").map((t) => t + " td[data-abroad-unit]").join(", ")).forEach((td) => {
      const townId = td.closest("tr").dataset.abroadId, kind = kindOf(td), code = td.dataset.abroadUnit;
      const codes = code === "*" ? Object.keys(countsAt(townId, kind)) : [code];
      const on = selKind === kind && codes.length > 0 && codes.every((c) => sel.has(`${townId}|${c}`));
      td.style.outline = on ? "2px solid #2e7d32" : "";
      td.style.outlineOffset = on ? "-2px" : "";
      if (on) td.style.setProperty("background-color", "#d9efc9", "important");
      else td.style.removeProperty("background-color");
    });
  }
  var kindOf = (el) => el.closest("table").id === "tnt_army_table" ? "army" : "fleet";
  var isAbroad = (id) => !import_tnt15.tnt.ikariam.get.city.own(id);
  function stationed(townId, kind) {
    const out = {};
    for (const r of import_tnt15.tnt.ikariam.get.military?.abroad?.()?.[townId]?.rows || []) {
      if (r.kind !== kind) continue;
      for (const u of r.units) {
        const c = (0, import_troopView3.unitCodeOf)(u.css) || u.css;
        out[c] = (out[c] || 0) + u.n;
      }
    }
    return out;
  }
  var countsAt = (id, kind) => isAbroad(id) ? stationed(id, kind) : town(id)[kind] || {};
  function clear() {
    sel.clear();
    selKind = null;
    paint();
  }
  var atHome = (cityId, code, kind) => countsAt(cityId, kind)[code] || 0;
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
    const codes = Object.keys(countsAt(cityId, kind)).filter((c) => atHome(cityId, c, kind) > 0);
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
      const n = wanted(src, code);
      if (n > 0) (bySrc[src] || (bySrc[src] = {}))[code] = n;
    }
    return bySrc;
  }
  function bookLeft(city, kind, units, short = {}) {
    (0, import_troopLedger3.applyTransfer)(city, { army: kind === "army" ? units : {}, fleet: kind === "fleet" ? units : {} }, -1);
    for (const [code, x] of Object.entries(short)) {
      if (city[kind]) city[kind][code] = Math.max(0, x.max - (units[code] || 0));
    }
    city.sentAt = Date.now() + 12e4;
    if (Object.keys(short).length) city.productionAt = { ...city.productionAt || {}, [kind]: Date.now() };
  }
  function bookFrom(townId, kind, units, short = {}) {
    if (!import_tnt15.tnt.ikariam.get.city.own(townId)) return;
    import_tnt15.tnt.ikariam.troopStore.edit([String(townId)], (towns3) => bookLeft(towns3[townId], kind, units, short));
  }
  async function send(dstId, wanted = (src, code) => atHome(src, code, selKind)) {
    await deployFrom(dstId, selKind, plan(dstId, wanted));
  }
  async function deployFrom(dstId, kind, bySrc, sure = false) {
    const srcs = Object.keys(bySrc);
    if (!srcs.length) {
      toast2("TNT: nothing to send there (the selected units are already in that town or none are at home).");
      return;
    }
    const emptied = srcs.filter((src) => isAbroad(src) && Object.entries(stationed(src, kind)).every(([c, n]) => (bySrc[src][c] || 0) >= n));
    if (emptied.length && !sure) {
      askLeave(emptied.map(cityName).join(", "), dstId, kind, () => deployFrom(dstId, kind, bySrc, true));
      return;
    }
    const lines = [];
    for (const src of srcs) {
      const r = await import_tnt15.tnt.ikariam.do.troops.deploy({ srcId: src, dstId, kind, units: bySrc[src], abroad: isAbroad(src) });
      if (!r.ok) {
        lines.push(`${cityName(src)}: not sent. ${r.text}`);
        continue;
      }
      const cut = Object.values(r.short || {}), wantTotal = cut.reduce((a, x) => a + x.want, 0), gotTotal = cut.reduce((a, x) => a + x.max, 0);
      lines.push(`${cityName(src)} \u2192 ${cityName(dstId)}: ${r.total} unit${r.total > 1 ? "s" : ""}` + (cut.length ? ` (the table said ${r.total - gotTotal + wantTotal}, but the game had only ${r.total} at home; the table was out of date and is corrected)` : ""));
      bookFrom(src, kind, r.units, r.short);
    }
    try {
      import_tnt15.tnt.core.storage.save();
      import_tnt15.tnt.dataCollector.show();
    } catch (e) {
    }
    toast2(`Deployed ${lines.join("; ")}`);
    clear();
    const away = srcs.filter(isAbroad);
    if (!away.length) return;
    for (const src of away) await import_tnt15.tnt.ikariam.do.military.readAbroad(Number(src));
    try {
      import_tnt15.tnt.dataCollector.show();
    } catch (e) {
    }
  }
  function askLeave(towns3, dstId, kind, go) {
    const d = planShell(`Leave ${towns3}`, "Send");
    d.querySelector("[data-body]").textContent = `These are all your ${kind === "army" ? "units" : "ships"} in ${towns3}. Sending them to ${cityName(dstId)} may end an occupation or blockade.`;
    const button2 = d.querySelector('[data-a="go"]');
    button2.disabled = false;
    d.onclick = (e) => {
      const a = e.target.dataset?.a;
      if (a === "no") d.remove();
      if (a === "go") {
        d.remove();
        go();
      }
    };
  }
  var drag = null;
  var tableId = (kind) => kind === "army" ? "tnt_army_table" : "tnt_navy_table";
  var lit = null;
  function light(tr) {
    if (lit === tr) return;
    if (lit) lit.style.outline = "";
    lit = tr;
    if (tr) {
      tr.style.outline = "3px solid #2e7d32";
      tr.style.outlineOffset = "-2px";
    }
  }
  function endDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    drag.box.style.opacity = "";
    drag = null;
    light(null);
  }
  function moveDrag(e) {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 4) return;
      $(drag.box).trigger("mouseout");
      drag.ghost = drag.box.cloneNode(true);
      drag.ghost.removeAttribute("data-tooltip-section");
      drag.ghost.className = "tnt_fullghost";
      Object.assign(drag.ghost.style, { position: "fixed", margin: "0", zIndex: "100000002", pointerEvents: "none", cursor: "grabbing" });
      document.body.appendChild(drag.ghost);
      drag.box.style.opacity = ".35";
    }
    const table = document.getElementById(tableId(drag.kind));
    const rowsOf = drag.abroad ? "tr[data-city-id]" : "tr[data-city-id], tr[data-abroad-id]";
    const idOf2 = (r) => r.dataset.cityId || r.dataset.abroadId;
    const tr = [...table?.querySelectorAll(rowsOf) || []].find((r) => {
      const b = r.getBoundingClientRect();
      return e.clientY >= b.top && e.clientY < b.bottom;
    });
    let left = e.clientX - 13, top = e.clientY - 13;
    if (tr) {
      const b = tr.getBoundingClientRect(), own = String(idOf2(tr)) === drag.src;
      const strip = own ? null : tr.querySelector(".tnt_fullstrip");
      left = own ? drag.box.getBoundingClientRect().left : strip ? strip.getBoundingClientRect().right + 1 : table.getBoundingClientRect().right + 3;
      top = (b.top + b.bottom) / 2 - 13;
    }
    drag.ghost.style.left = `${left}px`;
    drag.ghost.style.top = `${top}px`;
    drag.dst = tr && String(idOf2(tr)) !== drag.src ? idOf2(tr) : null;
    light(drag.dst ? tr : null);
  }
  function bindDrag() {
    document.addEventListener("pointerdown", (e) => {
      const box2 = e.button === 0 && e.target.closest?.(".tnt_fullbox, .tnt_abroadbox");
      if (!box2) return;
      e.preventDefault();
      endDrag();
      const abroad = box2.classList.contains("tnt_abroadbox");
      drag = { abroad, kind: box2.dataset.kind, src: String(abroad ? box2.dataset.abroadId : box2.dataset.cityId), index: Number(box2.dataset.box), box: box2, x: e.clientX, y: e.clientY, ghost: null, dst: null };
    });
    document.addEventListener("pointermove", moveDrag);
    document.addEventListener("pointerup", () => {
      if (!drag) return;
      const { kind, src, index, dst, abroad } = drag;
      endDrag();
      if (!dst) return;
      const force = import_fullForce2.FULL_FORCES[kind];
      const box2 = abroad ? abroadBox(src, kind, index)?.box : (0, import_fullForce2.forceBoxes)(town(src)?.[kind], (0, import_fullForce2.fullSet)(import_tnt15.tnt.settings.get(force.setting), force.defaults))[index];
      if (box2) deployFrom(dst, kind, { [src]: box2.units });
    });
    document.addEventListener("pointercancel", endDrag);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") endDrag();
    });
  }
  function closeMenu() {
    document.querySelectorAll(".tnt_troopmenu").forEach((m) => m.remove());
  }
  function menuBox(x, y) {
    const m = document.createElement("div");
    m.className = "tnt_troopmenu";
    m.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:100000003;background:#fdf7dd;border:1px solid #542c0f;box-shadow:2px 2px 6px rgba(0,0,0,.4);font:12px Arial,sans-serif;min-width:200px;padding:2px 0`;
    return m;
  }
  function fill(m, items) {
    let child = null;
    const shut = () => {
      while (child) {
        child.el.remove();
        child = child.next;
      }
    };
    items.forEach((it) => {
      if (!it) {
        const hr = document.createElement("div");
        hr.style.cssText = "border-top:1px solid #d9c79a;margin:2px 0";
        m.appendChild(hr);
        return;
      }
      const d = document.createElement("div");
      d.textContent = it.label + (it.sub ? "  \u25B8" : "");
      if (it.title) d.title = it.title;
      d.style.cssText = `padding:4px 12px;${it.off ? "color:#9a9078;" : "cursor:pointer;"}`;
      d.onmouseenter = () => {
        [...m.children].forEach((c) => {
          c.style.background = "";
        });
        shut();
        if (it.off) return;
        d.style.background = "#e9d9a8";
        if (!it.sub) return;
        const r = d.getBoundingClientRect(), el = menuBox(r.right, r.top - 3);
        fill(el, it.sub);
        document.body.appendChild(el);
        keepOnScreen(el, r.left);
        child = { el };
      };
      if (!it.off && !it.sub) d.onclick = (e) => {
        e.stopPropagation();
        closeMenu();
        it.run(e);
      };
      m.appendChild(d);
    });
  }
  function keepOnScreen(m, anchorLeft) {
    const r = m.getBoundingClientRect();
    if (r.right > window.innerWidth) m.style.left = `${Math.max(0, anchorLeft - r.width)}px`;
    if (r.bottom > window.innerHeight) m.style.top = `${Math.max(0, window.innerHeight - r.height - 2)}px`;
  }
  function menu(x, y, items) {
    closeMenu();
    const m = menuBox(x, y);
    fill(m, items);
    document.body.appendChild(m);
    keepOnScreen(m, x);
  }
  var BUILD_SCOPES = [["town", "In this town"], ["island", "On the island"], ["empire", "In the Empire"]];
  var buildBy = () => import_tnt15.tnt.settings.get("buildBy", "sulfur") === "time" ? "time" : "sulfur";
  var unitLabel = (kind, code) => (kind === "army" ? import_units2.TNT_ARMY_UNITS : import_units2.TNT_FLEET_UNITS).find((u) => u.code === code)?.name || code;
  var unitList = (kind, units) => Object.entries(units).map(([c, n]) => `${n} ${unitLabel(kind, c)}`).join(", ");
  var batchesOf = (cityId, kind) => import_tnt15.tnt.data.storage.training?.[cityId]?.[kind]?.batches || [];
  function wantedFor(kind, cityId, index, mode, townIds = [cityId], away = null) {
    const force = import_fullForce2.FULL_FORCES[kind], set = (0, import_fullForce2.fullSet)(import_tnt15.tnt.settings.get(force.setting), force.defaults);
    if (mode === "new") return { wanted: set, training: {} };
    const box2 = away ? away.box : (0, import_fullForce2.forceBoxes)(town(cityId)?.[kind], set)[index];
    const pending = (0, import_trainingQueue2.pendingUnits)(townIds.flatMap((id) => batchesOf(id, kind)), Date.now()).units;
    const wanted = {}, training = {};
    for (const [code, n] of Object.entries(box2?.missing || {})) {
      const t = Math.min(n, pending[code] || 0);
      if (t > 0) training[code] = t;
      if (n > t) wanted[code] = n - t;
    }
    return { wanted, training };
  }
  var wait = (s) => s <= 0 ? "now" : s >= 86400 ? `${Math.floor(s / 86400)}d ${Math.floor(s % 86400 / 3600)}h` : s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m` : `${Math.ceil(s / 60)}m`;
  var slotOf = (city, building) => [...city?.buildings?.[building] || []].sort((a, b) => (parseInt(b.level) || 0) - (parseInt(a.level) || 0))[0]?.position ?? null;
  function planShell(title, goLabel = "Build") {
    document.getElementById("tntTroopDlg")?.remove();
    const d = document.createElement("div");
    d.id = "tntTroopDlg";
    d.style.cssText = "position:fixed;left:50%;top:18%;transform:translateX(-50%);max-height:70vh;overflow:auto;z-index:100000001;background:#fdf7dd;border:2px solid #542c0f;padding:10px 14px;font:12px Arial,sans-serif;box-shadow:3px 3px 10px rgba(0,0,0,.5);white-space:normal;min-width:420px";
    d.innerHTML = `<div style="font-weight:bold;margin-bottom:6px">${title}</div><div data-body>Reading\u2026</div><div style="margin-top:8px;text-align:right"><button data-a="go" disabled>${goLabel}</button> <button data-a="no">Close</button></div>`;
    document.body.appendChild(d);
    return d;
  }
  async function planWindow(kind, cityId, index, mode, scope, away = null) {
    const by = buildBy(), force = import_fullForce2.FULL_FORCES[kind], cities = towns();
    const towns3 = (0, import_buildPlan.townsInScope)(cities, cityId, scope);
    const { wanted, training } = wantedFor(kind, cityId, index, mode, towns3.map((t) => t.id), away);
    const d = planShell(`${mode === "new" ? `Build a new ${force.name}` : `Build what is missing for the ${force.name}`} ${away ? `in ${away.town}` : `in ${cityName(cityId)}`}: ${away && scope === "town" ? `in ${away.home}` : BUILD_SCOPES.find((x) => x[0] === scope)[1].toLowerCase()}, by ${by === "time" ? "time" : "sulfur cost"}`);
    const body = d.querySelector("[data-body]"), go = d.querySelector('[data-a="go"]');
    let orders = [];
    d.onclick = (e) => {
      const a = e.target.dataset?.a;
      if (a === "no") d.remove();
      if (a === "go" && !go.disabled) {
        go.disabled = true;
        placeOrders(kind, orders, body);
      }
    };
    const codes = Object.keys(wanted);
    let unread = 0;
    for (const t of towns3) {
      const building = codes.length ? (0, import_buildPlan.trainBuilding)(import_unitStats.TNT_UNIT_STATS[codes[0]]) : null;
      const slot = slotOf(t.city, building);
      t.queueSecs = Math.max(0, ...batchesOf(t.id, kind).map((b) => (b.endAt - Date.now()) / 1e3));
      t.offer = null;
      if (slot === null) continue;
      body.textContent = `Reading ${cityName(t.id)}\u2026`;
      t.offer = (await import_tnt15.tnt.ikariam.do.training.read({ cityId: t.id, position: slot, kind }))?.units || null;
      if (!t.offer) unread++;
      if (!d.isConnected) return;
    }
    const plan2 = (0, import_buildPlan.planBuild)({ wanted, towns: towns3, stats: import_unitStats.TNT_UNIT_STATS, by });
    orders = plan2.orders.map((o) => ({ ...o, position: slotOf(cities[o.id], (0, import_buildPlan.trainBuilding)(import_unitStats.TNT_UNIT_STATS[codes[0]])) }));
    const num2 = (n) => Number(n || 0).toLocaleString("en-US");
    const res = import_buildPlan.BUILD_RESOURCES.filter((r) => plan2.total[r]);
    const resName = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal", sulfur: "Sulfur" };
    const cell = (v, head) => `<${head ? "th" : "td"} style="border:1px solid #d9c79a;padding:3px 6px;vertical-align:top;text-align:${head ? "center" : "right"}">${v}</${head ? "th" : "td"}>`;
    const left = (v) => `<td style="border:1px solid #d9c79a;padding:3px 6px;vertical-align:top;max-width:280px">${v}</td>`;
    let html = "";
    if (orders.length) {
      html += `<table style="border-collapse:collapse;font:12px Arial,sans-serif"><tr>${cell("Town", true)}${cell("Units", true)}${res.map((r) => cell(resName[r], true)).join("")}${cell("Citizens", true)}${cell("Queue free", true)}${cell("Done in", true)}</tr>` + orders.map((o) => `<tr data-town="${o.id}">${left(cityName(o.id))}${left(unitList(kind, o.units))}${res.map((r) => cell(num2(o.cost[r]))).join("")}${cell(num2(o.citizens))}${cell(wait(o.queueSecs))}${cell(wait(o.doneSecs))}</tr>`).join("") + `<tr style="font-weight:bold">${left("Total")}${left("")}${res.map((r) => cell(num2(plan2.total[r]))).join("")}${cell(num2(plan2.citizens))}${cell("")}${cell(wait(Math.max(...orders.map((o) => o.doneSecs))))}</tr></table>`;
    } else if (!Object.keys(plan2.short).length) html += "<div>Nothing to build.</div>";
    if (Object.keys(training).length) html += `<div style="margin-top:6px">Already in training: ${unitList(kind, training)}</div>`;
    const short = Object.entries(plan2.short);
    if (short.length) html += `<div style="margin-top:6px;color:#a02818">Cannot be built: ${short.map(([c, x]) => `${x.n} ${unitLabel(kind, c)} (${x.why})`).join(", ")}</div>`;
    if (unread) html += `<div style="margin-top:6px;color:#a02818">${unread} town${unread > 1 ? "s" : ""} could not be read and ${unread > 1 ? "are" : "is"} left out.</div>`;
    body.innerHTML = html;
    go.disabled = !orders.length;
  }
  var ROW_COLOR = { busy: "#fff0b0", ok: "#c4e6a6", failed: "#f4bcb2" };
  async function placeOrders(kind, orders, body) {
    const note = document.createElement("div");
    note.style.marginTop = "6px";
    body.appendChild(note);
    const mark = (o, state3) => {
      const tr = body.querySelector(`tr[data-town="${o.id}"]`);
      if (tr) tr.style.background = ROW_COLOR[state3] || "";
    };
    for (const o of orders) {
      mark(o, "busy");
      const r = await import_tnt15.tnt.ikariam.do.training.order({ cityId: o.id, position: o.position, kind, units: o.units });
      if (!r.ok) {
        mark(o, "failed");
        note.style.color = "#a02818";
        note.textContent = `${cityName(o.id)}: not ordered${r.text ? ` (${r.text})` : ""}. Stopped here.`;
        break;
      }
      mark(o, "ok");
      bookOrder(kind, o);
    }
    try {
      import_tnt15.tnt.core.storage.save();
      import_tnt15.tnt.dataCollector.show();
    } catch (e) {
    }
  }
  function bookOrder(kind, o) {
    var _a, _b, _c, _d;
    const now = Date.now(), rec = (_d = (_b = (_a = import_tnt15.tnt.data.storage).training || (_a.training = {}))[_c = o.id] || (_b[_c] = {}))[kind] || (_d[kind] = { seenAt: now, batches: [] });
    rec.batches.push({ units: o.units, startAt: now + o.queueSecs * 1e3, endAt: now + o.doneSecs * 1e3 });
  }
  function missingItem(kind, dstId, box2) {
    const coming = {};
    for (const m of (0, import_troopView3.troopsTo)(import_tnt15.tnt.data.storage.troopMoves, Number(dstId))) for (const u of m.unitList) {
      const c = (0, import_troopView3.unitCodeOf)(u.css);
      if (c) coming[c] = (coming[c] || 0) + u.n;
    }
    const missing = Object.fromEntries(Object.entries(box2?.missing || {}).map(([c, n]) => [c, n - (coming[c] || 0)]).filter(([, n]) => n > 0));
    const plan2 = (0, import_fullForce2.fillFrom)(missing, import_tnt15.tnt.ikariam.get.city.ownIds().filter((id) => id !== String(dstId)).map((id) => ({ id, counts: town(id)?.[kind] })));
    if (!plan2.need) return { label: Object.keys(box2?.missing || {}).length ? "Send missing (already on the way)" : "Send missing (nothing is missing)", off: true };
    if (!plan2.each.length) return { label: "Send missing (no town has them)", off: true };
    const count = (n) => n >= plan2.need ? `all ${plan2.need}` : `${n} of ${plan2.need}`;
    const items = plan2.each.map((t) => ({ label: `From ${cityName(t.id)} (${count(t.n)})`, title: unitList(kind, t.units), run: () => deployFrom(dstId, kind, { [t.id]: t.units }) }));
    if (plan2.several.n > plan2.each[0].n) items.unshift({ label: `From several towns (${count(plan2.several.n)})`, title: Object.entries(plan2.several.bySrc).map(([id, u]) => `${cityName(id)}: ${unitList(kind, u)}`).join("\n"), run: () => deployFrom(dstId, kind, plan2.several.bySrc) });
    return { label: `Send missing (${plan2.need})`, sub: items };
  }
  function handleMenu(x, y, where) {
    const { kind, index, townId, abroad } = where;
    const away = abroad ? abroadBox(townId, kind, index) : null;
    if (abroad && !away) return;
    const cityId = away ? away.homeId : String(townId);
    const complete = !Object.keys(wantedFor(kind, cityId, index, "missing", [cityId], away).wanted).length;
    const scopes = (mode) => BUILD_SCOPES.map(([scope, label]) => ({ label: away && scope === "town" ? `In ${away.home}` : label, run: () => planWindow(kind, cityId, index, mode, scope, away) }));
    const pick = (value, label) => ({ label: `${buildBy() === value ? "\u2611" : "\u2610"} ${label}`, run: () => {
      import_tnt15.tnt.settings.set("buildBy", value);
      handleMenu(x, y, where);
    } });
    menu(x, y, [
      missingItem(kind, String(away ? townId : cityId), away ? away.box : (0, import_fullForce2.forceBoxes)(town(cityId)?.[kind], (0, import_fullForce2.fullSet)(import_tnt15.tnt.settings.get(import_fullForce2.FULL_FORCES[kind].setting), import_fullForce2.FULL_FORCES[kind].defaults))[index]),
      null,
      { label: complete ? "Build missing (nothing is missing)" : "Build missing", off: complete, sub: scopes("missing") },
      { label: `Build new ${kind === "army" ? "Army" : "Navy"}`, sub: scopes("new") },
      null,
      pick("sulfur", "By sulfur cost"),
      pick("time", "By time")
    ]);
  }
  function dialog(dstId) {
    const rows = [...sel].map((k) => {
      const [src, code] = k.split("|");
      return { src, code, max: atHome(src, code, selKind) };
    }).filter((r) => r.max > 0 && String(r.src) !== String(dstId));
    if (!rows.length) {
      toast2("TNT: select units that are at home in another town first.");
      return;
    }
    document.getElementById("tntTroopDlg")?.remove();
    const d = document.createElement("div");
    d.id = "tntTroopDlg";
    d.style.cssText = "position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:100000001;background:#fdf7dd;border:2px solid #542c0f;padding:10px 14px;font:12px Arial,sans-serif;box-shadow:3px 3px 10px rgba(0,0,0,.5)";
    const unitName2 = (c) => (selKind === "army" ? import_units2.TNT_ARMY_UNITS : import_units2.TNT_FLEET_UNITS).find((u) => u.code === c)?.name || c;
    d.innerHTML = `<div style="font-weight:bold;margin-bottom:6px">Deploy to ${cityName(dstId)}</div>` + rows.map((r, i) => `<div style="margin:3px 0"><span style="display:inline-block;width:150px">${cityName(r.src)}, ${unitName2(r.code)}</span><input type="number" min="0" max="${r.max}" value="${r.max}" data-i="${i}" style="width:70px"> of ${r.max}</div>`).join("") + '<div style="margin-top:8px;text-align:right"><button data-a="go">Deploy</button> <button data-a="no">Cancel</button></div>';
    document.body.appendChild(d);
    d.onclick = (e) => {
      const a = e.target.dataset?.a;
      if (!a) return;
      if (a === "no") return d.remove();
      const amounts = {};
      d.querySelectorAll("input").forEach((inp) => {
        const r = rows[Number(inp.dataset.i)];
        amounts[`${r.src}|${r.code}`] = Math.max(0, Math.min(r.max, Math.floor(Number(inp.value) || 0)));
      });
      d.remove();
      send(dstId, (src, code) => amounts[`${src}|${code}`] || 0);
    };
  }
  function onContext(e) {
    const handle = e.target.closest?.(".tnt_fullbox, .tnt_abroadbox");
    if (handle) {
      e.preventDefault();
      $(handle).trigger("mouseout");
      const abroad = handle.classList.contains("tnt_abroadbox");
      handleMenu(e.clientX, e.clientY, { kind: handle.dataset.kind, index: Number(handle.dataset.box), townId: abroad ? handle.dataset.abroadId : handle.dataset.cityId, abroad });
      return;
    }
    const td = e.target.closest?.(`${TABLES.split(", ").map((t) => t + " td").join(", ")}`);
    if (!td) return;
    const table = td.closest("table"), kind = table.id === "tnt_army_table" ? "army" : "fleet";
    const tr = td.closest("tr"), cityId = tr?.dataset.cityId, abroadId = tr?.dataset.abroadId;
    const deployItems = (dstId) => {
      const ok = sel.size > 0 && selKind === kind;
      return [
        { label: ok ? `Deploy selection to ${cityName(dstId)} (all)` : "Deploy selection here (select units first)", off: !ok, run: () => send(dstId) },
        { label: "Deploy half of the selection here", off: !ok, run: () => send(dstId, (s, c) => Math.floor(atHome(s, c, kind) / 2)) },
        { label: "Choose amounts and deploy\u2026", off: !ok, run: () => dialog(dstId) }
      ];
    };
    const clearItem = { label: "Clear selection", off: !sel.size, run: clear };
    if (abroadId) {
      const unit = td.dataset.abroadUnit;
      if (!unit && td.cellIndex !== 0) return;
      e.preventDefault();
      menu(e.clientX, e.clientY, [...unit ? [
        { label: "Select this cell", run: () => unit === "*" ? toggleTown(abroadId, kind, true) : toggle(abroadId, unit, kind, true) }
      ] : deployItems(abroadId), null, clearItem]);
      return;
    }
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
        import_tnt15.tnt.ikariam.get.city.ownIds().forEach((id) => {
          if (atHome(id, code, kind) > 0) sel.add(`${id}|${code}`);
        });
        paint();
      } });
      items.push({ label: "Select everything in this town", run: () => {
        if (selKind !== kind) sel.clear();
        selKind = kind;
        Object.keys(town(cityId)?.[kind] || {}).forEach((c) => {
          if (atHome(cityId, c, kind) > 0) sel.add(`${cityId}|${c}`);
        });
        paint();
      } });
    }
    if (cityCell) {
      items.push(...deployItems(cityId));
    }
    items.push(null, clearItem);
    menu(e.clientX, e.clientY, items);
  }
  function bind2() {
    if (bound2) return;
    bound2 = true;
    document.addEventListener("click", (e) => {
      if (!e.target.closest) return;
      const cell = e.target.closest(`${TABLES.split(", ").map((t) => t + " td").join(", ")}`);
      const menuEl = e.target.closest(".tnt_troopmenu");
      if (!menuEl) closeMenu();
      if (!cell || cell.classList.contains("tnt_config_cell") || e.target.closest(".tnt_fullbox, .tnt_abroadbox")) return;
      const table = cell.closest("table"), kind = table.id === "tnt_army_table" ? "army" : "fleet";
      const cityId = cell.closest("tr")?.dataset.cityId, abroadId = cell.closest("tr")?.dataset.abroadId;
      if (cell.matches("td[data-abroad-unit]")) {
        e.preventDefault();
        e.stopPropagation();
        const add = e.ctrlKey || e.metaKey;
        if (cell.dataset.abroadUnit === "*") toggleTown(abroadId, kind, add);
        else toggle(abroadId, cell.dataset.abroadUnit, kind, add);
        return;
      }
      if (abroadId && cell.cellIndex === 0 && sel.size && selKind === kind) {
        e.preventDefault();
        e.stopImmediatePropagation();
        send(abroadId);
        return;
      }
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
    bindDrag();
  }

  // src/modules/resourceOverview/wineMenu.js
  var import_wineLevel = __toESM(require_wineLevel());
  var import_mood = __toESM(require_mood());
  var HEADER = '#tnt_resources_table [data-cityinfo="happinessHeader"]';
  var cityName2 = (id) => import_tnt16.tnt.ikariam.get.city.own(id)?.name || String(id);
  var slotOf2 = (city, building) => [...city?.buildings?.[building] || []].sort((a, b) => (parseInt(b.level) || 0) - (parseInt(a.level) || 0))[0]?.position ?? null;
  var num = (n) => Math.round(n).toLocaleString("en-US");
  var ROW_COLOR2 = { busy: "#fff0b0", ok: "#c4e6a6", failed: "#f4bcb2" };
  var bound3 = false;
  function bind3() {
    if (bound3) return;
    bound3 = true;
    document.addEventListener("contextmenu", onContext2);
  }
  function onContext2(e) {
    const cell = e.target.closest?.("#tnt_resources_table td.tnt_happiness");
    const th = cell ? null : e.target.closest?.("#tnt_resources_table th");
    if (!cell && !th?.querySelector('[data-cityinfo="happinessHeader"]')) return;
    e.preventDefault();
    const ids = cell ? [String(cell.dataset.cityId)] : [...document.querySelectorAll("#tnt_resources_table td.tnt_happiness")].map((td) => String(td.dataset.cityId));
    $(cell || HEADER).trigger("mouseout");
    menu(e.clientX, e.clientY, [
      { label: "Set to optimal", run: () => planWindow2(ids, "optimal") },
      { label: "Set to max", run: () => planWindow2(ids, "max") }
    ]);
  }
  async function planWindow2(ids, mode) {
    const who = ids.length === 1 ? cityName2(ids[0]) : "all towns";
    const d = planShell(`Wine in ${who}: ${mode === "max" ? "as much as the Tavern serves" : "least for full towns, most for the others"}`, "Set wine");
    const body = d.querySelector("[data-body]"), go = d.querySelector('[data-a="go"]');
    let orders = [];
    d.onclick = (e) => {
      const a = e.target.dataset?.a;
      if (a === "no") d.remove();
      if (a === "go" && !go.disabled) {
        go.disabled = true;
        placeOrders2(orders, body, d);
      }
    };
    const rows = [];
    for (const id of ids) {
      const city = import_tnt16.tnt.ikariam.get.city.own(id);
      const tavernPosition = slotOf2(city, "tavern"), townHallPosition = slotOf2(city, "townHall") ?? 0;
      if (tavernPosition === null) {
        rows.push({ id, note: "no Tavern" });
        continue;
      }
      body.textContent = `Reading ${cityName2(id)}\u2026`;
      const { townHall: th, form } = await import_tnt16.tnt.ikariam.do.wine.read({ cityId: id, townHallPosition, tavernPosition });
      if (!d.isConnected) return redraw2();
      const plan2 = th && form && (0, import_wineLevel.planWine)({ mode, satisfaction: th.satisfaction, wineBonus: th.bonus?.wine, housing: th.housing, population: th.occupied, satPerWine: form.satPerWine, max: form.max });
      if (!plan2) {
        rows.push({ id, note: "could not be read" });
        continue;
      }
      rows.push({ id, plan: plan2, townHallPosition, tavernPosition, was: th.satisfaction, wasMood: th.mood, fromHour: form.perHour[plan2.from], toHour: form.perHour[plan2.level] });
    }
    redraw2();
    orders = rows.filter((r) => r.plan && r.plan.level !== r.plan.from);
    const cell = (v, align = "right", tag2 = "td") => `<${tag2} style="border:1px solid #d9c79a;padding:3px 6px;text-align:${align}">${v}</${tag2}>`;
    const hour = (n) => Number.isFinite(n) ? num(n) : "?";
    const note = (r) => r.note || [!r.plan.fits ? r.plan.full ? "still not happy" : "still not enough to fill the housing" : mode !== "max" && !r.plan.full ? "not full, growing" : "", r.plan.level === r.plan.from ? "no change" : ""].filter(Boolean).join(", ");
    const face = (mood, sat) => {
      const f = (0, import_mood.moodFace)(mood) || (0, import_mood.moodFace)((0, import_mood.moodForSatisfaction)(sat));
      return f ? `${(0, import_mood.faceImg)(f, f)} ` : "";
    };
    const happiness = (r) => {
      const same2 = r.plan.level === r.plan.from;
      return `${face(r.wasMood, r.was)}${num(r.was)} \u2192 ${face(same2 ? r.wasMood : null, r.plan.after)}${num(r.plan.after)}`;
    };
    const planned = rows.filter((r) => r.plan);
    const sum = (k) => planned.reduce((a, r) => a + (r[k] || 0), 0);
    body.innerHTML = `<table style="border-collapse:collapse;font:12px Arial,sans-serif"><tr>${["Town", "Wine per hour", "Happiness", ""].map((h) => cell(h, "center", "th")).join("")}</tr>` + rows.map((r) => `<tr data-town="${r.id}">${cell(cityName2(r.id), "left")}${cell(r.plan ? `${hour(r.fromHour)} \u2192 ${hour(r.toHour)}` : "")}${cell(r.plan ? happiness(r) : "")}${cell(note(r), "left")}</tr>`).join("") + (planned.length > 1 ? `<tr style="font-weight:bold">${cell("Total", "left")}${cell(`${num(sum("fromHour"))} \u2192 ${num(sum("toHour"))}`)}${cell("")}${cell("")}</tr>` : "") + "</table>";
    go.disabled = !orders.length;
  }
  async function placeOrders2(orders, body, d) {
    const note = document.createElement("div");
    note.style.marginTop = "6px";
    body.appendChild(note);
    const mark = (id, state3) => {
      const tr = body.querySelector(`tr[data-town="${id}"]`);
      if (tr) tr.style.background = ROW_COLOR2[state3];
    };
    for (const o of orders) {
      if (!d.isConnected) break;
      mark(o.id, "busy");
      const r = await import_tnt16.tnt.ikariam.do.wine.set({ cityId: o.id, townHallPosition: o.townHallPosition, tavernPosition: o.tavernPosition, level: o.plan.level });
      if (!r.ok) {
        mark(o.id, "failed");
        note.style.color = "#a02818";
        note.textContent = `${cityName2(o.id)}: not set${r.text ? ` (${r.text})` : ""}. Stopped here.`;
        break;
      }
      mark(o.id, "ok");
    }
    redraw2();
  }
  function redraw2() {
    try {
      import_tnt16.tnt.core.storage.save();
      import_tnt16.tnt.dataCollector.show();
    } catch (e) {
    }
  }

  // src/modules/resourceOverview/tableBuilder.js
  var import_queueOrder = __toESM(require_queueOrder());
  var stripsHtml = (progs) => {
    if (!progs || !progs.length) return "";
    const pc2 = (v) => (Math.max(0, Math.min(1, v)) * 100).toFixed(1);
    const rows = progs.slice(0, 5).map((g, i) => {
      const box2 = (inner) => `<span style="position:absolute;left:0;right:0;top:${i * 20}%;height:20%;background:#e8e2cc;">${inner}</span>`;
      if (g === null || g === void 0) return box2("");
      const o = typeof g === "number" ? { p: g } : g, red = o.red || 0;
      const green = o.est ? "repeating-linear-gradient(135deg,#9fd49f 0 3px,#c9e6c9 3px 6px)" : "#7cc47c";
      const redPart = red > 0 ? `<span style="position:absolute;left:0;width:${pc2(Math.min(red, o.p))}%;top:0;bottom:0;background:#ea6b62;"></span>` : "";
      const greenPart = o.p > red ? `<span style="position:absolute;left:${pc2(red)}%;width:${pc2(o.p - red)}%;top:0;bottom:0;background:${green};"></span>` : "";
      return box2(`${redPart}${greenPart}<span style="position:absolute;left:${pc2(o.p)}%;width:2px;margin-left:${o.p >= 1 ? -2 : 0}px;top:0;bottom:0;background:#000;"></span>`);
    }).join("");
    return `<span style="position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;">${rows}</span>`;
  };
  var capitalMark = (city) => city && city.isCapital ? '<img class="tnt_capital" src="//gf1.geo.gfsrv.net/cdn6c/25dc11c13d58746265b98c96fed611.png" alt="Capital" title="Capital" style="float:right;height:16px;width:auto;margin-left:4px">' : "";
  var isTownFull = (city) => Number.isFinite(city?.townHall?.housing) && city.townHall.housing > 0 && Math.round(city.population) >= city.townHall.housing;
  var RESOURCE_GROUPS = ["cityInfo", "resources", "military", "mines", "transport"];
  var GOODS_COLOR = { wood: "#8b5a2b", wine: "#8e44ad", marble: "#9a9a9a", crystal: "#4a90d9", sulfur: "#e8cf1c" };
  var GROUP_TH_STYLE = "background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;cursor:move;";
  var groupTh = (group, span, label) => `<th colspan="${span}" class="tnt_category_header tnt_group_header" draggable="true" data-group="${group}" title="Drag to reorder" style="${GROUP_TH_STYLE}">${label}</th>`;
  var tag = (n, color2, title) => n ? `<span style="display:block;color:${color2};" title="${title}">+${n.toLocaleString()}</span>` : '<span style="display:block;">&nbsp;</span>';
  var unitTags = (come, train, titleCome, titleTrain) => come || train ? `<span style="float:left;text-align:left;font-size:9px;font-weight:normal;line-height:8px;margin:-2px 0 0;position:relative;">${tag(train, "#c0392b", titleTrain)}<span style="display:block;position:relative;top:2px;">${tag(come, "#2a7a2a", titleCome)}</span></span>` : "";
  var fullSetOf = (kind) => (0, import_fullForce3.fullSet)(import_tnt17.tnt.settings.get(import_fullForce3.FULL_FORCES[kind].setting), import_fullForce3.FULL_FORCES[kind].defaults);
  var forceHandles = (kind, counts, cityId) => {
    const boxes = (0, import_fullForce3.forceBoxes)(counts, fullSetOf(kind));
    if (!boxes.length) return "";
    return `<div class="tnt_fullstrip" onmouseover="event.stopPropagation()" onmouseout="event.stopPropagation()" style="position:absolute;left:100%;top:50%;margin:-13px 0 0 3px;white-space:nowrap;line-height:0;">${boxes.map((b, i) => `<div class="tnt_fullbox tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="fullForce:${kind}:${i}" data-kind="${kind}" data-city-id="${cityId}" data-box="${i}" style="display:inline-block;box-sizing:border-box;width:26px;height:26px;margin-right:2px;border:1px solid #542c0f;border-radius:4px;cursor:grab;touch-action:none;box-shadow:inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.3),1px 1px 3px rgba(0,0,0,.5);background:url(${import_fullForce3.HANDLE_PICTURE[kind]},${(0, import_fullForce3.boxColor)(b)};"></div>`).join("")}</div>`;
  };
  var unitExtras = (kind, cityId) => {
    const now = Date.now(), sum = (o) => Object.values(o).reduce((a, n) => a + n, 0);
    let come = 0, train = 0;
    for (const e of import_tnt17.tnt.data.storage.troopMoves?.events || []) {
      if (!e.own || e.hostile || !Number.isFinite(e.arriveAt) || !(e.arriveAt > now)) continue;
      if (cityId !== null && String(e.to?.id) !== String(cityId)) continue;
      come += sum((0, import_troopLedger4.transferOf)(e)[kind]);
    }
    for (const [id, rec] of Object.entries(import_tnt17.tnt.data.storage.training || {})) {
      if (cityId !== null && String(id) !== String(cityId)) continue;
      train += sum((0, import_trainingQueue3.pendingUnits)(rec?.[kind]?.batches, now).units);
    }
    return { come, train };
  };
  var costPoolCache = null;
  function costPool(cities) {
    const saves = import_tnt17.tnt.core.storage && import_tnt17.tnt.core.storage.saves || 0, t = Date.now();
    if (costPoolCache && costPoolCache.cities === cities && costPoolCache.saves === saves && t - costPoolCache.t < 1e3) return costPoolCache;
    const seen = [];
    Object.keys(cities).forEach((id) => Object.values(costsOf(id)).forEach((e) => seen.push(e)));
    costPoolCache = { cities, saves, t, seen, discount: (0, import_buildingCosts2.learnWorldDiscount)(seen) };
    return costPoolCache;
  }
  import_tnt17.tnt.tableBuilder = {
    // Config mode per table (gear button in the table's top header bar), see configMode.js
    configMode: { resources: false, buildings: false, army: false, navy: false },
    // Hidden columns of a table as 'group:key'. In config mode the columns switched off by an Options setting are included (they are
    // drawn, dimmed, so they can be switched on again).
    hiddenColumnsFor(tableId2, type) {
      const list2 = ((import_tnt17.tnt.settings.get("hiddenColumns") || {})[tableId2] || []).slice();
      if (type === "resources" && this.configMode.resources) {
        const real = this.realDisplaySettings();
        Object.entries(HIDE_OPTION).forEach(([qk, opt2]) => {
          if (!import_tnt17.tnt.settings.get(opt2, true) || qk.startsWith("resources:") && !real.showResources) list2.push(qk);
        });
      }
      return list2;
    },
    // The display settings the way the Options window has them; the Resources table in config mode shows every column.
    realDisplaySettings() {
      return import_tnt17.tnt.settings.getResourceDisplaySettings();
    },
    // Quick jump list: with all four tables switched off the panel only keeps a list of the towns (click = go to that town)
    buildJumpList() {
      const cities = towns();
      const ids = import_tnt17.tnt.dataCollector.sortCities();
      if (!ids.length) return "";
      const currentCityId = (import_tnt17.tnt.ikariam.get.city.selected?.() ?? import_tnt17.tnt.ikariam.get.city.current()?.id)?.toString();
      const th = "padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;";
      let html = '<table id="tnt_jump_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>';
      html += '<tr class="tnt_category_header"><th class="tnt_category_header" style="background-color:#DBBE8C;border:1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th></tr>';
      html += `<tr class="tnt_subcategory_header"><th class="tnt_center tnt_bold" style="position:relative;${th}"><div style="position:relative; min-width:120px; text-align:center;"><span style="display:inline-block; text-align:center; min-width:60px;">City</span></div></th></tr>`;
      ids.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const sel2 = cityId == currentCityId ? ' class="tnt_selected"' : "";
        html += `<tr data-city-id="${cityId}"${sel2}><td class="tnt_city tnt_left" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;"><a href="#" class="tnt_city_link" data-city-id="${cityId}">${capitalMark(city) + import_tnt17.tnt.dataCollector.getIcon(city.producedTradegood)} ${city.name}</a></td></tr>`;
      });
      return html + "</tbody></table>";
    },
    buildTable(type) {
      const shown = import_tnt17.tnt.settings.getResourceDisplaySettings();
      if (type === "resources" && !shown.showResourcesTable) return !shown.showBuildingsTable && !shown.showArmy && !shown.showFleet ? this.buildJumpList() : "";
      if (type === "buildings" && !shown.showBuildingsTable) return "";
      let html = "";
      if (type === "resources") html = this.buildResourceTable();
      else if (type === "buildings") html = this.buildBuildingTable();
      else if (type === "army" || type === "navy") html = this.buildMilitaryTable(type);
      const saved2 = import_tnt17.tnt.settings.get("columnOrder") || {};
      const id = { resources: "tnt_resources_table", buildings: "tnt_buildings_table", army: "tnt_army_table", navy: "tnt_navy_table" }[type];
      const ordered = id ? orderTableColumns(html, saved2[id] || {}) : html;
      if (!id) return ordered;
      const finished = addConfigButton(applyConfigMode(ordered, {
        tableId: id,
        config: !!this.configMode[type],
        hidden: this.hiddenColumnsFor(id, type),
        maxOf: (b) => import_tnt17.tnt.settings.getMaxedLvl(b),
        maxCustom: (b) => import_tnt17.tnt.settings.isMaxCustom(b),
        minOf: (r) => import_tnt17.tnt.settings.getMinLimit(r),
        defaultMin: (r) => import_tnt17.tnt.settings.defaultMinLimit(r),
        fullOf: (code) => fullSetOf(type === "navy" ? "fleet" : "army")[code] || 0,
        fullDefault: (code) => import_fullForce3.FULL_FORCES[type === "navy" ? "fleet" : "army"].defaults[code] || 0
      }), type, !!this.configMode[type]);
      return this.configMode[type] ? finished : withAbroad(finished, type);
    },
    // Ships on their way to each town (Trade Fleet view): per town counts, progress strips and next arrival, and the kinds that have a column.
    // A kind only gets a column while some town has ships of it coming (`always` = config mode: both).
    transportInfo(cities, sortedCityIds, always) {
      const shipsIn = {};
      const allRoutes = (0, import_incoming3.routesWithEstimates)(import_tnt17.tnt.data.storage.fleetRoutes?.routes, import_tnt17.tnt.data.storage.movements?.fleets, cities).routes;
      sortedCityIds.forEach((id) => {
        const c = cities[id] || {};
        const now = Date.now(), routes = allRoutes;
        const arrives = (f) => f.arriveAt + (f.loading && routes?.[(0, import_incoming3.routeKey)(f)] ? routes[(0, import_incoming3.routeKey)(f)] * 1e3 : 0);
        const fl = (0, import_incoming3.incomingTo)(import_tnt17.tnt.data.storage.movements, id, now, null, c.cityName || c.name || null).sort((a, b) => arrives(a) - arrives(b));
        shipsIn[id] = (0, import_incoming3.shipsTotals)(fl);
        const prog = (f) => f ? (0, import_incoming3.transportPlan)(f, allRoutes, import_tnt17.tnt.data.storage.fleetLoad, now) : null;
        const main = (f) => Object.entries(f.cargo || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
        const progs = (test) => fl.filter((f) => !f.troops && test(f)).slice(0, 5).map((f) => ({ v: prog(f), key: main(f) }));
        shipsIn[id].pctTransporter = progs((f) => f.ships?.transport || f.ships?.premium);
        shipsIn[id].pctFreighter = progs((f) => f.ships?.freighter);
        const eta = (test) => {
          const f = fl.find((x) => !x.troops && test(x));
          return f ? (arrives(f) - now) / 1e3 : null;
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
        const n = s[k], pct2 = s[k === "transporter" ? "pctTransporter" : "pctFreighter"];
        const bg = "background-color:#fdf7dd;";
        let strips = "";
        if (pct2 && pct2.length) {
          const seg = (l, w2, bgc, i) => w2 > 1e-4 ? `<span style="position:absolute;left:${(l * 100).toFixed(2)}%;width:${(w2 * 100).toFixed(2)}%;top:${i * 20}%;height:20%;background:${bgc};"></span>` : "";
          strips = pct2.map(({ v, key: key2 }, i) => {
            const c = GOODS_COLOR[key2] || "#7cc47c";
            if (v === null) return seg(0, 1, `${c}66`, i);
            const { L, P } = v;
            const at = Math.max(0, Math.min(1, P));
            return seg(0, L, "#ea6b62", i) + seg(L, 1 - L, c, i) + `<span style="position:absolute;left:${(at * 100).toFixed(2)}%;margin-left:${at >= 1 ? -2 : at <= 0 ? 0 : -1}px;width:2px;top:${i * 20}%;height:20%;background:#000;"></span>`;
          }).join("");
          strips = `<span style="position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;">${strips}</span>`;
        }
        const w = "width:70px;min-width:70px;";
        const txt2 = "color:#000;";
        const eta = s[k === "transporter" ? "etaTransporter" : "etaFreighter"];
        const etaHtml = eta !== null && eta !== void 0 ? `<span title="next arrival" style="position:relative;float:left;font-size:10px;font-weight:bold;margin-top:2px;color:#000;">${(0, import_resourceInfo.formatDuration)(eta)}</span>` : "";
        html += n > 0 ? `<td class="tnt_transport tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;position:relative;${bg}${w}font-weight:bold;${txt2}">${strips}${etaHtml}<span style="position:relative;">${n.toLocaleString()}</span></td>` : `<td class="tnt_transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${w}"></td>`;
      });
      return html;
    },
    buildResourceTable() {
      const cities = towns();
      const sortedCityIds = import_tnt17.tnt.dataCollector.sortCities();
      const settings = import_tnt17.tnt.settings.getResourceDisplaySettings();
      if (this.configMode.resources) {
        for (const k of Object.keys(settings)) if (k.startsWith("show")) settings[k] = true;
      }
      const currentCityId = (import_tnt17.tnt.ikariam.get.city.selected?.() ?? import_tnt17.tnt.ikariam.get.city.current()?.id)?.toString();
      if (!this.configMode.resources && import_tnt17.tnt.settings.get("cityAutoHideGreen", false) === true && sortedCityIds.length) {
        const all = (fn) => sortedCityIds.every((id) => {
          try {
            return fn(id, cities[id] || {}) === true;
          } catch {
            return false;
          }
        });
        const on = (k) => import_tnt17.tnt.settings.get("cityHideFinished" + k, true) !== false;
        if (on("Population") && all((id, c) => isTownFull(c))) settings.showPopulation = false;
        if (on("Citizens") && all((id, c) => {
          const open = import_tnt17.tnt.tooltip?.openJobs ? import_tnt17.tnt.tooltip.openJobs(id) : null;
          return open !== null && Number.isFinite(c.citizens) && Math.min(Math.floor(c.citizens), open) < 1;
        })) settings.showCitizens = false;
        if (on("Gold") && all((id) => {
          const g = import_tnt17.tnt.dataCollector.cityNetGold(id);
          return g !== null && g >= 0;
        })) settings.showGold = false;
        if (on("Scientists") && all((id, c) => Number.isFinite(c.townHall?.scientists) && Number.isFinite(c.academy?.maxScientists) && c.townHall.scientists >= c.academy.maxScientists)) settings.showScientists = false;
      }
      if (sortedCityIds.length === 0) {
        return "<div>No city data available</div>";
      }
      const { shipsIn, tKinds } = this.transportInfo(cities, sortedCityIds, this.configMode.resources || import_tnt17.tnt.settings.get("cityTransportOnlyWhenComing", true) === false);
      if (!tKinds.length) settings.showTransport = false;
      if (settings.showHappiness && !this.configMode.resources && import_tnt17.tnt.settings.get("cityAutoHideGreen", false) === true && import_tnt17.tnt.settings.get("cityHideFinishedHappiness", true) !== false) {
        const done = (id) => {
          const c = cities[id], v = c?.townHall?.satisfaction;
          return Number.isFinite(v) && v > 0 && v < 90 && isTownFull(c);
        };
        if (sortedCityIds.length && sortedCityIds.every(done)) settings.showHappiness = false;
        import_tnt17.tnt.debug?.report?.("happiness column", { hidden: !settings.showHappiness, towns: sortedCityIds.map((id) => `${cities[id]?.name}: ${cities[id]?.townHall?.satisfaction ?? "?"}${isTownFull(cities[id] || {}) ? " full" : ""}`) });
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
      const order = (0, import_groupOrder2.applyGroupOrder)(RESOURCE_GROUPS, import_tnt17.tnt.settings.get("resourceGroupOrder"));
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
          html += '<span class="tnt_tooltip_target" data-resource="population">' + import_tnt17.tnt.dataCollector.getIcon("population") + "</span></th>";
        }
        if (settings.showCitizens) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="citizens">' + import_tnt17.tnt.dataCollector.getIcon("citizens") + "</span></th>";
        }
        if (settings.showGold) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="gold" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="goldHeader" style="display:inline-block;">' + (0, import_icons2.icon)("gold", "") + "</span></th>";
        }
        if (settings.showScientists) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span data-resource="scientists" title="Scientists" style="display:inline-block;">' + (0, import_icons2.icon)("scientist", "") + "</span></th>";
        }
        if (settings.showHappiness) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          const empire = (0, import_mood2.empireMood)(sortedCityIds.map((id) => cities[id]?.townHall?.mood)).face || "happy";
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
          html += '<span class="tnt_tooltip_target" data-resource="wood">' + import_tnt17.tnt.dataCollector.getIcon(0) + "</span></th>";
        }
        if (settings.showWine) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="wine">' + import_tnt17.tnt.dataCollector.getIcon(1) + "</span></th>";
        }
        if (settings.showMarble) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="marble">' + import_tnt17.tnt.dataCollector.getIcon(2) + "</span></th>";
        }
        if (settings.showCrystal) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="crystal">' + import_tnt17.tnt.dataCollector.getIcon(3) + "</span></th>";
        }
        if (settings.showSulfur) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="sulfur">' + import_tnt17.tnt.dataCollector.getIcon(4) + "</span></th>";
        }
      });
      hp.military = seg(() => {
        if (settings.showMilitaryUnits) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="militaryUnits">' + import_tnt17.tnt.dataCollector.getIcon("militaryUnits") + "</span></th>";
        }
        if (settings.showNavy) {
          html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;">';
          html += '<span class="tnt_tooltip_target" data-resource="navy">' + import_tnt17.tnt.dataCollector.getIcon("navy") + "</span></th>";
        }
      });
      hp.mines = seg(() => {
        if (settings.showMines) html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;"><span class="tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="header" data-mine="wood">' + import_tnt17.tnt.dataCollector.getIcon(0) + "</span></th>";
        if (settings.showMines) html += '<th class="tnt_center" style="padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;"><span class="tnt_tooltip_target" data-tooltip-section="mine" data-tooltip-context="header" data-mine="luxury"><img class="tnt_resource_icon" alt="Resources" src="//gf2.geo.gfsrv.net/cdn77/71de7ac5a3d6db694906cf6d28d913.png"></span></th>';
      });
      hp.transport = seg(() => {
        if (settings.showTransport) {
          const th = "padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;width:70px;min-width:70px;";
          if (tKinds.includes("transporter")) html += `<th class="tnt_center" style="${th}"><span data-resource="transporter" title="Merchant ships on their way" style="display:inline-block;">${(0, import_icons2.icon)("ship", "merchant ship")}</span></th>`;
          if (tKinds.includes("freighter")) html += `<th class="tnt_center" style="${th}"><span data-resource="freighter" title="Freighters on their way" style="display:inline-block;">${(0, import_icons2.icon)("freighter", "freighter")}</span></th>`;
        }
      });
      html += join(hp);
      html += "</tr>";
      sortedCityIds.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const isCurrentCity = cityId == currentCityId;
        const hasConstruction = city.hasConstruction;
        const isVisited = import_tnt17.tnt.citySwitcher.isActive && import_tnt17.tnt.citySwitcher.visitedCities.includes(cityId);
        const progressClass = this.getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited);
        const rowClass = isCurrentCity ? ' class="tnt_selected"' : "";
        if (import_tnt17.tnt.citySwitcher.isActive) {
        }
        html += `<tr data-city-id="${cityId}"${rowClass}>`;
        const cityTip = !((settings.showTownHall || settings.showPalace) && import_tnt17.tnt.settings.get("tooltipCityOnlyAlone", true) !== false);
        html += `<td class="tnt_city tnt_left${progressClass}${cityTip ? " tnt_tooltip_target" : ""}"${cityTip ? ' data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="city"' : ""} data-city-id="${cityId}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;">`;
        html += `<a href="#" class="tnt_city_link" data-city-id="${cityId}">`;
        html += capitalMark(city) + import_tnt17.tnt.dataCollector.getIcon(city.producedTradegood) + " " + city.name;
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
          const thMax = import_tnt17.tnt.settings.getMaxedLvl("townHall");
          const thMaxed = thMax && !thBuilding_cons && typeof townHallLevel === "number" && townHallLevel >= thMax;
          if (settings.showTownHall) html += `<td class="tnt_building_level${townHallGreen ? " green" : ""}${thMaxed ? " tnt_building_maxed" : ""} tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="townHall" data-city-id="${cityId}"${thOpen} style="padding:4px;text-align:center;border:1px solid #000;background-color:${thBuilding_cons ? "#80404050" : "#fdf7dd"};${thOpen ? "cursor:pointer;" : ""}">${townHallLevel}</td>`;
          if (settings.showPalace) {
            const merged = (city.buildings?.palace || []).concat(city.buildings?.palaceColony || []);
            html += import_tnt17.tnt.tableBuilder.renderBuildingLevelCell(merged, "palaceOrColony", cityId);
          }
          if (settings.showPopulation) {
            const val2 = parseInt(Math.round(city.population)).toLocaleString();
            const popFull = isTownFull(city);
            html += `<td class="tnt_population tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="population" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${popFull ? "color:#060;font-weight:bold;" : ""}">${val2}</td>`;
          }
          if (settings.showCitizens) {
            const val2 = parseInt(Math.round(city.citizens)).toLocaleString();
            const pop = Math.round(city.population);
            let cCol = "";
            const open = import_tnt17.tnt.tooltip?.openJobs ? import_tnt17.tnt.tooltip.openJobs(cityId) : null;
            if (Number.isFinite(city.citizens) && Number.isFinite(pop) && pop > 0 && open !== null) {
              const could = Math.min(Math.floor(city.citizens), open);
              const share = Math.min(1, could / pop / 0.25);
              cCol = `color:hsl(${Math.round(120 * (1 - share))},75%,28%);${could < 1 ? "font-weight:bold;" : ""}`;
            }
            html += `<td class="tnt_citizens tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="citizens" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${cCol}">${val2}</td>`;
          }
          if (settings.showGold) {
            const g = import_tnt17.tnt.dataCollector.cityNetGold(cityId);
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
            const state3 = (0, import_mood2.moodFace)(th?.mood);
            const face = state3 ? `<img class="tnt_resource_icon" src="/cdn/all/both/smilies/${state3}.png" alt="${state3}"> ` : "";
            html += `<td class="tnt_happiness tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="happiness" data-city-id="${cityId}"${tavernOpen} style="cursor:pointer;padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${sat !== null && sat < 0 ? "color:#b00;" : ""}">${face}${sat === null ? "?" : Math.round(sat).toLocaleString()}</td>`;
          }
          if (settings.showSpecialty) {
            let spec = null;
            for (const [type, list2] of Object.entries(city.buildings || {})) {
              const hit = Array.isArray(list2) ? list2.find((b) => String(b.position) === String(settings.specialtyPosition)) : null;
              if (hit) {
                spec = { type, level: hit.level };
                break;
              }
            }
            const def = spec ? import_buildings5.TNT_BUILDING_DEFINITIONS.find((d) => d.key === spec.type) : null;
            if (spec && def) {
              html += `<td class="tnt_specialty tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="${spec.type}" data-city-id="${cityId}" data-open-view="${def.viewName || def.key}" data-open-position="${settings.specialtyPosition}" style="padding:4px;text-align:center;border:1px solid #000;background-color:#fdf7dd;cursor:pointer;"><img class="tnt_resource_icon" src="${def.icon}" alt="${def.name}" style="pointer-events:none;"></td>`;
            } else {
              html += `<td class="tnt_specialty" data-city-id="${cityId}" style="padding:4px;text-align:center;border:1px solid #000;background-color:#fdf7dd;"></td>`;
            }
          }
        });
        p.resources = seg(() => {
          if (settings.showWood) {
            const cssClass = import_tnt17.tnt.dataCollector.checkMinMax(city, 0);
            html += `<td class="tnt_wood${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="wood" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;color:black;">${city.wood.toLocaleString()}</td>`;
          }
          if (settings.showWine) {
            const cssClass = import_tnt17.tnt.dataCollector.checkMinMax(city, 1);
            const fontWeight = city.producedTradegood == 1 ? "font-weight:bold;color:black;" : "";
            html += `<td class="tnt_wine${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="wine" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.wine.toLocaleString()}</td>`;
          }
          if (settings.showMarble) {
            const cssClass = import_tnt17.tnt.dataCollector.checkMinMax(city, 2);
            const fontWeight = city.producedTradegood == 2 ? "font-weight:bold;color:black;" : "";
            html += `<td class="tnt_marble${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="marble" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.marble.toLocaleString()}</td>`;
          }
          if (settings.showCrystal) {
            const cssClass = import_tnt17.tnt.dataCollector.checkMinMax(city, 3);
            const fontWeight = city.producedTradegood == 3 ? "font-weight:bold;color:black;" : "";
            html += `<td class="tnt_crystal${cssClass} tnt_tooltip_target" data-tooltip-section="resource" data-tooltip-context="cell" data-resource="crystal" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;${fontWeight}">${city.crystal.toLocaleString()}</td>`;
          }
          if (settings.showSulfur) {
            const cssClass = import_tnt17.tnt.dataCollector.checkMinMax(city, 4);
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
            const isl = import_tnt17.tnt.dataCollector.islandOfCity(cityId);
            const lvl = (v) => v !== null && v !== void 0 ? v : "-";
            const upgrading = (end2, level) => {
              const ms = Number.isFinite(end2) && end2 > 0 ? end2 > 1e12 ? end2 : end2 * 1e3 : 0;
              return ms > Date.now() && Number.isFinite(level);
            };
            const woodBg = upgrading(isl?.woodUpgradeEnd, isl?.woodLevel) ? "#80404050" : "#fdf7dd";
            const luxBg = upgrading(isl?.tradegoodUpgradeEnd, isl?.tradegoodLevel) ? "#80404050" : "#fdf7dd";
            const city0 = town(cityId) || {};
            const canUp = (kind, end2, level) => {
              const m = isl?.mines?.[kind];
              if (!m || upgrading(end2, level) || m.level !== level || !(m.required > 0)) return false;
              const miss = m.required - (Number.isFinite(m.available) ? m.available : 0);
              return miss > 0 && Number.isFinite(city0.wood) && city0.wood >= miss;
            };
            const lvlUp = (kind, end2, level) => canUp(kind, end2, level) ? `<b style="color:#1d7a1d;">${lvl(level)}</b>` : lvl(level);
            const luxIcon2 = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? import_tnt17.tnt.dataCollector.getIcon(isl.tradegoodType) : "";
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
      const totals = import_tnt17.tnt.dataCollector.calculateTotals();
      html += "<tr>";
      html += '<td class="tnt_total tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="total" data-cityinfo="finances" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
      const tp = {};
      tp.cityInfo = seg(() => {
        if (settings.showTownHall) html += '<td style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;"></td>';
        if (settings.showPalace) html += `<td class="tnt_building_level" style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${import_tnt17.tnt.dataCollector.calculateBuildingTotals([{ key: "palaceOrColony" }]).palaceOrColony || ""}</td>`;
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
            const n = sortedCityIds.reduce((a, id) => a + shipsIn[id][k], 0);
            html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;width:70px;min-width:70px;">${n > 0 ? n.toLocaleString() : ""}</td>`;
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
      const moveTrack = (f, t) => {
        if (f.loading) {
          const loadEnd = f.loadEndsAt || f.arriveAt, journey = Math.max(0, f.arriveAt - loadEnd), from = Math.min(f.firstSeen || t, t), total = Math.max(1, loadEnd - from + journey);
          return { p: Math.max(0, Math.min(1, (t - from) / total)), red: (loadEnd - from) / total, est: !!f.journeyEst };
        }
        if (f.startAt && f.arriveAt > f.startAt) return { p: Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))), est: !!f.startEst };
        if (f.firstSeen && f.arriveAt > f.firstSeen) return { p: Math.max(0, Math.min(1, (t - f.firstSeen) / (f.arriveAt - f.firstSeen))), est: true };
        return null;
      };
      const now = Date.now(), out = {};
      let any = false;
      sortedCityIds.forEach((id) => {
        const c = cities[id] || {};
        const rows = (0, import_troopView4.troopsTo)(import_tnt17.tnt.data.storage.troopMoves, id, now);
        const part = (f) => kind === "army" ? f.soldiers ?? f.units?.count ?? 0 : f.warShips ?? 0;
        const used = rows.filter((f) => part(f) > 0).sort((a, b) => a.arriveAt - b.arriveAt);
        const n = used.reduce((a, f) => a + part(f), 0);
        out[id] = { n, eta: used.length ? (used[0].arriveAt - now) / 1e3 : null, progs: used.slice(0, 5).map((f) => moveTrack(f, now)), prog: used.length && used[0].startAt && used[0].arriveAt > used[0].startAt ? Math.max(0, Math.min(1, (now - used[0].startAt) / (used[0].arriveAt - used[0].startAt))) : null };
        if (n > 0) any = true;
      });
      return { per: out, any };
    },
    // Army / Navy tables: one row per city, one column per unit or ship type (icon in the header), a Total row.
    // Counts come from the "Troops in the town" reply; "-" means none or not seen yet.
    buildMilitaryTable(type) {
      const settings = import_tnt17.tnt.settings.getResourceDisplaySettings();
      if (type === "army" ? !settings.showArmy : !settings.showFleet) return "";
      const kind = type === "army" ? "army" : "fleet";
      const defs = kind === "army" ? import_units3.TNT_ARMY_UNITS : import_units3.TNT_FLEET_UNITS;
      const cities = towns();
      const sortedCityIds = import_tnt17.tnt.dataCollector.sortCities();
      const currentCityId = (import_tnt17.tnt.ikariam.get.city.selected?.() ?? import_tnt17.tnt.ikariam.get.city.current()?.id)?.toString();
      if (sortedCityIds.length === 0) return "<div>No city data available</div>";
      const th = "padding:4px;text-align:center;font-weight:bold;border:1px solid #000;background-color:#faeac6;";
      const label = kind === "army" ? "Army" : "Navy";
      const totals = import_tnt17.tnt.dataCollector.calculateTotals()[kind];
      const research = import_tnt17.tnt.data.storage.research || {};
      const statusIn = (u, city) => (0, import_unitAvailability.unitStatus)(import_unitStats2.TNT_UNIT_STATS[u.code]?.req, city, research, (totals[u.code] || 0) > 0).ok;
      const headDim = (u) => {
        const req = import_unitStats2.TNT_UNIT_STATS[u.code]?.req;
        if ((totals[u.code] || 0) > 0) return "";
        if ((0, import_unitAvailability.unitStatus)(req, null, research, false).research?.has === false) return "opacity:.35;";
        const towns3 = sortedCityIds.map((id) => cities[id]).filter(Boolean);
        return towns3.length && !towns3.some((c) => (0, import_unitAvailability.unitStatus)(req, c, research, true).ok !== false) ? "opacity:.35;" : "";
      };
      const DIM_BG = "background-color:#e6dcc0;color:#9a9078;";
      const enRoute = this.militaryEnRoute(sortedCityIds, cities, kind);
      const showMove = settings.showTransportMilitary !== false && (enRoute.any || import_tnt17.tnt.settings.get("cityTransportOnlyWhenComing", true) === false) && !this.configMode[type];
      let html = `<table id="tnt_${type}_table" border="1" style="border-collapse:collapse;font:12px Arial,Helvetica,sans-serif;background-color:#fdf7dd;"><tbody>`;
      html += '<tr class="tnt_category_header"><th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;width:60px;"></th>';
      html += `<th colspan="${defs.length + 2}" class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">${label}</th>${showMove ? '<th class="tnt_category_header" style="background-color:#DBBE8C;border: 1px solid #000;padding:4px;font-weight:bold;text-align:center;">Transport</th>' : ""}</tr>`;
      html += '<tr class="tnt_subcategory_header"><th class="tnt_center tnt_bold" style="' + th + '"><div style="min-width:120px;text-align:center;">';
      html += "City</div></th>";
      defs.forEach((u) => {
        const helpUrl = `?view=unitdescription&${kind === "army" ? "unitId" : "shipId"}=${u.code.slice(1)}&helpId=${kind === "army" ? 9 : 10}`;
        html += `<th class="tnt_center" style="${th}"><span class="tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="header" data-cityinfo="unit:${u.code}" style="display:inline-block;line-height:0;"><a href="#" class="tnt_unit_help" style="display:inline-block;line-height:0;" onclick="ajaxHandlerCall('${helpUrl}');return false;">` + (u.sprite ? `<span class="tnt_unit_sprite" style="display:inline-block;vertical-align:middle;width:${u.sprite.w}px;height:${u.sprite.h}px;background:url(${u.sprite.url}) ${u.sprite.x}px ${u.sprite.y}px no-repeat;${headDim(u)}"></span>` : u.icon ? `<img class="tnt_resource_icon tnt_unit_icon" alt="${u.name}" src="${u.icon}">` : `<span>${u.name.slice(0, 2)}</span>`) + "</a></span></th>";
      });
      html += `<th class="tnt_center" title="All ${label.toLowerCase()} units" style="${th}">&Sigma;</th>`;
      html += `<th class="tnt_center" title="Max damage: count x the strongest weapon of each unit type (base values, see tooltip)" style="${th}">Dmg</th>`;
      if (showMove) html += `<th class="tnt_center" title="${kind === "army" ? "Soldiers on their way to each town" : "War ships on their way to each town"}" style="${th}width:70px;min-width:70px;"><span style="display:inline-block;">${kind === "army" ? '<span style="display:inline-block;width:12px;height:22px;vertical-align:middle;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>' : (0, import_icons2.icon)("ship", "war ships")}</span></th>`;
      html += "</tr>";
      const num2 = (n) => n ? n.toLocaleString() : "";
      const tipCell = (info, cid) => ` tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="${info}" data-city-id="${cid}`;
      const pendAll = {}, comeAll = {};
      const coming = {};
      for (const e of import_tnt17.tnt.data.storage.troopMoves?.events || []) {
        if (!e.own || e.hostile || !Number.isFinite(e.arriveAt) || !(e.arriveAt > Date.now())) continue;
        const t = (0, import_troopLedger4.transferOf)(e)[kind], id = String(e.to?.id);
        for (const [c, n] of Object.entries(t)) (coming[id] || (coming[id] = {}))[c] = (coming[id][c] || 0) + n;
      }
      sortedCityIds.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const isCurrentCity = cityId == currentCityId;
        const progressClass = this.getProgressClass(cityId, isCurrentCity, city.hasConstruction, import_tnt17.tnt.citySwitcher.isActive && import_tnt17.tnt.citySwitcher.visitedCities.includes(cityId));
        html += `<tr data-city-id="${cityId}"${isCurrentCity ? ' class="tnt_selected"' : ""}>`;
        html += `<td class="tnt_city tnt_left${progressClass}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;"><a href="#" class="tnt_city_link" data-city-id="${cityId}">${capitalMark(city) + import_tnt17.tnt.dataCollector.getIcon(city.producedTradegood)} ${city.name}</a></td>`;
        const known = city[kind] !== null && city[kind] !== void 0;
        let sum = 0;
        defs.forEach((u) => {
          const n = known ? city[kind][u.code] || 0 : 0;
          sum += n;
          const comeN = (coming[cityId] || {})[u.code] || 0;
          const pend = (0, import_trainingQueue3.pendingUnits)(import_tnt17.tnt.data.storage.training?.[cityId]?.[kind]?.batches, Date.now()), more = pend.units[u.code] || 0;
          if (more) pendAll[u.code] = (pendAll[u.code] || 0) + more;
          if (comeN) comeAll[u.code] = (comeAll[u.code] || 0) + comeN;
          const dim = known && !n && !more && !comeN && statusIn(u, city) === false;
          const tb = more ? pend.byCode[u.code] : null, tp = tb && tb.startAt ? Math.max(0, Math.min(1, (Date.now() - tb.startAt) / (tb.endAt - tb.startAt))) : null;
          const bar5 = tp === null ? "" : `<span style="position:absolute;left:0;right:0;bottom:0;height:4px;pointer-events:none;"><span style="position:absolute;left:0;width:${(tp * 100).toFixed(1)}%;top:0;bottom:0;background:#7cc47c;"></span><span style="position:absolute;left:${(tp * 100).toFixed(1)}%;width:1px;top:0;bottom:0;background:#555;"></span></span>`;
          html += `<td class="tnt_unit tnt_${kind}_${u.key}${dim ? " tnt_unavail" : ""}${known && (n || more || comeN) ? tipCell("unitcell:" + u.code, cityId) : ""}"${known && (n || more || comeN) ? ` data-unit="${u.code}"` : ""} style="padding:4px;text-align:right;border:1px solid #000;${more || comeN ? "position:relative;" : ""}${dim ? DIM_BG : "background-color:#fdf7dd;"}">${bar5}${unitTags(comeN, more, "", "")}${known ? num2(n) : "?"}</td>`;
        });
        html += `<td class="tnt_unit tnt_${kind}_sum${known && sum ? tipCell(kind === "army" ? "army" : "navy", cityId) : ""}"${known && sum ? ' data-sumcell="1"' : ""} style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;">${known ? num2(sum) : "?"}</td>`;
        const dmg = known ? (0, import_damage2.groupMaxDamage)(city[kind]).total : 0;
        const handles2 = known && !this.configMode[type] ? forceHandles(kind, city[kind], cityId) : "";
        html += `<td class="tnt_unit tnt_${kind}_damage${known && dmg ? tipCell("damage-" + kind, cityId) : ""}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;font-weight:bold;${handles2 && !showMove ? "position:relative;" : ""}">${known ? num2(dmg) : "?"}${showMove ? "" : handles2}</td>`;
        if (showMove) {
          const m = enRoute.per[cityId] || { n: 0, eta: null };
          const etaHtml = m.eta !== null ? `<span title="next arrival" style="position:relative;float:left;font-size:10px;font-weight:bold;margin-top:2px;">${(0, import_resourceInfo.formatDuration)(m.eta)}</span>` : "";
          html += m.n > 0 ? `<td class="tnt_transport tnt_tooltip_target" data-tooltip-section="cityinfo" data-tooltip-context="cell" data-cityinfo="troopMoves${kind === "army" ? "Army" : "Fleet"}" data-city-id="${cityId}" style="position:relative;padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;width:70px;min-width:70px;font-weight:bold;color:#000;">${stripsHtml(m.progs)}${etaHtml}<span style="position:relative;">${m.n.toLocaleString()}</span>${handles2}</td>` : `<td class="tnt_transport" data-city-id="${cityId}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#fdf7dd;width:70px;min-width:70px;${handles2 ? "position:relative;" : ""}">${handles2}</td>`;
        }
        html += "</tr>";
      });
      html += '<tr><td class="tnt_total" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
      let all = 0;
      defs.forEach((u) => {
        const n = totals[u.code] || 0;
        all += n;
        html += `<td class="tnt_total${n ? tipCell("unitcell:" + u.code, "all") : ""}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${unitTags(comeAll[u.code] || 0, pendAll[u.code] || 0, `${(comeAll[u.code] || 0).toLocaleString()} on their way to all towns`, `${(pendAll[u.code] || 0).toLocaleString()} in training in all towns`)}${num2(n)}</td>`;
      });
      html += `<td class="tnt_total${all ? " tnt_tooltip_target" : ""}"${all ? ` data-tooltip-section="resource" data-tooltip-context="header" data-resource="${kind === "army" ? "militaryUnits" : "navy"}"` : ""} style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num2(all)}</td>`;
      const allDmg = (0, import_damage2.groupMaxDamage)(totals).total;
      html += `<td class="tnt_total${allDmg ? tipCell("damage-" + kind, "all") : ""}" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num2(allDmg)}</td>`;
      if (showMove) {
        const tot = sortedCityIds.reduce((a, id) => a + (enRoute.per[id]?.n || 0), 0);
        html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${num2(tot)}</td>`;
      }
      html += "</tr></tbody></table>";
      return html;
    },
    // Fill the Army and Navy panels next to the resources and buildings tables (an empty string when switched off).
    fillMilitaryTables() {
      try {
        const st = import_tnt17.tnt.data.storage;
        if (import_tnt17.tnt.ikariam.troopStore.edit(Object.keys(st.city || {}), (towns3) => (0, import_trainingQueue3.settleTraining)({ city: towns3, training: st.training }))) import_tnt17.tnt.core.storage.save();
      } catch (e) {
      }
      $("#tnt_info_army_content").html(this.buildTable("army"));
      $("#tnt_info_navy_content").html(this.buildTable("navy"));
      paint();
      clearTimeout(this.batchTimer);
      const due2 = Object.values(import_tnt17.tnt.data.storage.training || {}).flatMap((t) => ["army", "fleet"].map((k) => (0, import_trainingQueue3.pendingUnits)(t?.[k]?.batches, Date.now()).next)).filter(Boolean);
      if (due2.length) this.batchTimer = setTimeout(() => this.fillMilitaryTables(), Math.min(Math.min(...due2) - Date.now() + 1e3, 36e5));
      if (import_tnt17.tnt.events && import_tnt17.tnt.events.syncViewButtons) import_tnt17.tnt.events.syncViewButtons();
    },
    buildBuildingTable() {
      const cities = towns();
      const sortedCityIds = import_tnt17.tnt.dataCollector.sortCities();
      const currentCityId = (import_tnt17.tnt.ikariam.get.city.selected?.() ?? import_tnt17.tnt.ikariam.get.city.current()?.id)?.toString();
      const buildingDefs = import_buildings5.TNT_BUILDING_DEFINITIONS;
      const defaultColumns = import_tnt17.tnt.dataCollector.getMergedBuildingColumns(buildingDefs);
      const categoryOf = (col) => (buildingDefs.find((d) => d.key === col.key) || buildingDefs.find((d) => d.key === "palace" || d.key === "palaceColony") || {}).category;
      const defaultCategories = [...new Set(defaultColumns.map(categoryOf))];
      const categoryOrder = (0, import_groupOrder2.applyGroupOrder)(defaultCategories, import_tnt17.tnt.settings.get("buildingGroupOrder"));
      const mergedColumns = (0, import_groupOrder2.sortColumnsByGroup)(defaultColumns, categoryOrder, categoryOf);
      const categorySpans = {};
      categoryOrder.forEach((c) => {
        const n = mergedColumns.filter((col) => categoryOf(col) === c).length;
        if (n > 0) categorySpans[c] = n;
      });
      if (sortedCityIds.length === 0) {
        return `<div>No city data available</div>`;
      }
      const bSettings = import_tnt17.tnt.settings.getResourceDisplaySettings();
      const tInfo = bSettings.showTransportBuildings !== false && !this.configMode.buildings ? this.transportInfo(cities, sortedCityIds, import_tnt17.tnt.settings.get("cityTransportOnlyWhenComing", true) === false) : { shipsIn: {}, tKinds: [] };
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
      if (bKinds.includes("transporter")) html += `<th class="tnt_center" style="${tth}"><span data-resource="transporter" title="Merchant ships on their way" style="display:inline-block;">${(0, import_icons2.icon)("ship", "merchant ship")}</span></th>`;
      if (bKinds.includes("freighter")) html += `<th class="tnt_center" style="${tth}"><span data-resource="freighter" title="Freighters on their way" style="display:inline-block;">${(0, import_icons2.icon)("freighter", "freighter")}</span></th>`;
      html += `</tr>`;
      sortedCityIds.forEach((cityId) => {
        const city = cities[cityId];
        if (!city) return;
        const isCurrentCity = cityId == currentCityId;
        const hasConstruction = city.hasConstruction;
        const isVisited = import_tnt17.tnt.citySwitcher.isActive && import_tnt17.tnt.citySwitcher.visitedCities.includes(cityId);
        const progressClass = this.getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited);
        const rowClass = isCurrentCity ? ' class="tnt_selected"' : "";
        html += `<tr data-city-id="${cityId}"${rowClass}>`;
        html += `<td class="tnt_city tnt_left${progressClass}" style="padding:4px;text-align:left;border:1px solid #000;background-color:#fdf7dd;">`;
        html += `<a href="#" class="tnt_city_link" data-city-id="${cityId}">`;
        html += capitalMark(city) + import_tnt17.tnt.dataCollector.getIcon(city.producedTradegood) + " " + city.name;
        html += "</a></td>";
        mergedColumns.forEach((building) => {
          const buildingArray = city.buildings?.[building.key] || [];
          if (building.key === "palaceOrColony") {
            const palace = city.buildings?.palace || [];
            const colony = city.buildings?.palaceColony || [];
            const merged = palace.concat(colony);
            html += import_tnt17.tnt.tableBuilder.renderBuildingLevelCell(merged, building.key, cityId);
          } else {
            html += import_tnt17.tnt.tableBuilder.renderBuildingLevelCell(buildingArray, building.key, cityId);
          }
        });
        if (bKinds.length) html += this.transportCells(tInfo.shipsIn, bKinds, cityId);
        html += "</tr>";
      });
      html += "<tr>";
      html += '<td class="tnt_total" style="padding:4px;text-align:left;border:1px solid #000;background-color:#faeac6;font-weight:bold;">Total</td>';
      const buildingTotals = import_tnt17.tnt.dataCollector.calculateBuildingTotals(mergedColumns);
      mergedColumns.forEach((col) => {
        const total = buildingTotals[col.key] || "";
        html += `<td class="tnt_building_level" style="padding:4px;text-align:center;border:1px solid #000;background-color:#faeac6;font-weight:bold;">${total}</td>`;
      });
      bKinds.forEach((k) => {
        const n = sortedCityIds.reduce((a, id) => a + (tInfo.shipsIn[id]?.[k] || 0), 0);
        html += `<td class="tnt_total" style="padding:4px;text-align:right;border:1px solid #000;background-color:#faeac6;font-weight:bold;width:70px;min-width:70px;">${n > 0 ? n.toLocaleString() : ""}</td>`;
      });
      html += "</tr>";
      html += "</tbody></table>";
      return html;
    },
    // Cost of the next level of one building, from the costs seen in the building views (docs/architecture/game-mechanics.md):
    // { level, approx, items: [{ resource, value }], time } or null. approx = scaled from another city's reducer levels.
    // A value of null means "needs scaling but the world discount is not known yet".
    nextCostInfo(cityId, b) {
      const cities = import_tnt17.tnt.ikariam.get.city.own();
      const own = cities[cityId];
      if (!own) return null;
      const type = b.name;
      const queuedTo = queueOf(cityId).filter((q) => String(q.position) === String(b.position) && Number.isFinite(q.level)).reduce((m, q) => Math.max(m, q.level), 0);
      const level = Math.max((0, import_buildingCosts2.nextLevel)({ level: b.level, underConstruction: b.underConstruction }), queuedTo + 1);
      const { seen, discount } = costPool(cities);
      const direct = costsOf(cityId)[b.position];
      const cost = direct && direct.type === type && direct.level === level ? { ...direct, approx: false } : (0, import_buildingCosts2.costFor)({ type, level, reducers: (0, import_buildingCosts2.reducerLevels)(own.buildings) }, seen, discount);
      if (!cost) return null;
      const items = import_buildingCosts2.RESOURCES.filter((r) => cost[r] !== 0 && cost[r] !== void 0).map((resource) => ({ resource, value: cost[resource] }));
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
      const buildingDef = import_buildings5.TNT_BUILDING_DEFINITIONS.find((def) => def.key === buildingType);
      buildingArray.forEach((b) => {
        const lvl = typeof b.level === "number" ? b.level : 0;
        levelSum += lvl;
        if (b.underConstruction) hasConstruction = true;
        if (b.upgradable) upgradable = true;
      });
      const bq = town(cityId)?.buildQueue;
      const queued = !!(bq && Array.isArray(bq.items) && buildingArray.some((b) => bq.items.some((q) => String(q.position) === String(b.position) && (q.level == null || typeof b.level !== "number" || q.level > b.level + (b.underConstruction ? 1 : 0)))));
      let queuedTarget = 0;
      if (queued) queuedTarget = buildingArray.reduce((sum, b) => {
        const lv = typeof b.level === "number" ? b.level : 0;
        const top = bq.items.filter((q) => String(q.position) === String(b.position) && Number.isFinite(q.level)).reduce((m, q) => Math.max(m, q.level), 0);
        return sum + Math.max(lv + (b.underConstruction ? 1 : 0), top);
      }, 0);
      const order = queued && import_tnt17.tnt.settings.get("buildingsQueueOrder", true) !== false ? (0, import_queueOrder.queuePlaces)(bq.items, buildingArray) : [];
      const orderMark = order.length ? `<sub style="color:#7a3d00;font-size:8px;line-height:0;vertical-align:baseline;position:relative;top:3px;margin-right:2px;">${order.join("\xB7")}</sub>` : "";
      const maxedLvl = import_tnt17.tnt.settings.getMaxedLvl(buildingType);
      if (maxedLvl && !hasConstruction && levelSum >= maxedLvl) {
        tdClass += " tnt_building_maxed";
      }
      if (upgradable) tdClass += " green";
      if (hasConstruction) bgColor = "#80404050";
      const first = buildingArray[0];
      const openView2 = import_buildings5.TNT_BUILDING_DEFINITIONS.find((def) => def.key === first.name)?.viewName || first.name;
      const openAttrs = first.name && first.position !== void 0 ? ` data-open-view="${openView2}" data-open-position="${first.position}"` : "";
      return `<td class="${tdClass} tnt_tooltip_target" data-tooltip-section="building" data-tooltip-context="cell" data-building-type="${buildingType}" data-city-id="${cityId}"${openAttrs} style="padding:4px;text-align:center;border:1px solid #000;background-color:${bgColor};${openAttrs ? "cursor:pointer;" : ""}">${levelSum > 0 ? levelSum : "0"}${queued ? '<span style="color:#1d9a1d;font-weight:bold;margin-left:2px;font-size:11px;line-height:1;position:relative;top:-1px;pointer-events:none;">\u2191' + orderMark + (queuedTarget > levelSum + 1 ? queuedTarget : "") + "</span>" : ""}</td>`;
    },
    // Visual progress class determination
    getProgressClass(cityId, isCurrentCity, hasConstruction, isVisited) {
      if (!import_tnt17.tnt.citySwitcher.isActive) {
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
        const tableId2 = $(this).closest("table").attr("id");
        const cfg = tables[tableId2];
        if (!cfg) return;
        const current = $(this).closest("tr").children(".tnt_group_header").map(function() {
          return this.getAttribute("data-group");
        }).get();
        const next = (0, import_groupOrder2.moveGroup)(current, from.getAttribute("data-group"), this.getAttribute("data-group"));
        const hidden = (import_tnt17.tnt.settings.get(cfg[0]) || []).filter((k) => !next.includes(k));
        import_tnt17.tnt.settings.set(cfg[0], next.concat(hidden));
        import_tnt17.tnt.dataCollector.show();
      }).on("dragend.tntGroups", function() {
        dragged = null;
      });
    },
    // Drag a column header onto another one of the SAME group to reorder the columns inside that group; saved in the columnOrder setting.
    attachColumnDragHandlers() {
      let dragged = null;
      const same2 = (a, b) => $(a).closest("table")[0] === $(b).closest("table")[0] && a.getAttribute("data-col-group") === b.getAttribute("data-col-group");
      $(document).off(".tntCols").on("dragstart.tntCols", "th[data-col-key]", function(e) {
        dragged = this;
        const dt = e.originalEvent && e.originalEvent.dataTransfer;
        if (dt) {
          dt.effectAllowed = "move";
          dt.setData("text/plain", this.getAttribute("data-col-key"));
        }
      }).on("dragover.tntCols", "th[data-col-key]", function(e) {
        if (dragged && same2(dragged, this)) e.preventDefault();
      }).on("drop.tntCols", "th[data-col-key]", function(e) {
        e.preventDefault();
        const from = dragged;
        dragged = null;
        if (!from || from === this || !same2(from, this)) return;
        const tableId2 = $(this).closest("table").attr("id"), group = this.getAttribute("data-col-group");
        const current = $(this).closest("tr").children("th[data-col-key]").filter(function() {
          return this.getAttribute("data-col-group") === group;
        }).map(function() {
          return this.getAttribute("data-col-key");
        }).get();
        const all = import_tnt17.tnt.settings.get("columnOrder") || {};
        const next = moveColumn(current, from.getAttribute("data-col-key"), this.getAttribute("data-col-key"), (all[tableId2] || {})[group] || []);
        import_tnt17.tnt.settings.set("columnOrder", { ...all, [tableId2]: { ...all[tableId2] || {}, [group]: next } });
        import_tnt17.tnt.dataCollector.show();
      }).on("dragend.tntCols", function() {
        dragged = null;
      });
    },
    attachEventHandlers() {
      this.attachGroupDragHandlers();
      this.attachColumnDragHandlers();
      bind2();
      bind3();
      $(document).off("click", ".tnt_city_link").on("click", ".tnt_city_link", function(event) {
        event.preventDefault();
        event.stopPropagation();
        import_tnt17.tnt.ikariam.do.city.switchTo($(this).data("city-id"));
        return false;
      });
      $(".tnt_city_link").off("click").on("click", function(event) {
        event.preventDefault();
        event.stopPropagation();
        import_tnt17.tnt.ikariam.do.city.switchTo($(this).data("city-id"));
        return false;
      });
      $(document).off("click.tntOpen").on("click.tntOpen", "#tnt_buildings_table td.tnt_building_level[data-open-position], #tnt_resources_table td.tnt_building_level[data-open-position], #tnt_resources_table td.tnt_specialty[data-open-position], #tnt_resources_table td.tnt_happiness[data-open-position]", function(event) {
        if ($(event.target).is("input")) return;
        const $cell = $(this);
        clearTimeout($cell.data("tntOpenTimer"));
        $cell.data("tntOpenTimer", setTimeout(() => {
          import_tnt17.tnt.ikariam.do.building.open($cell.data("city-id"), $cell.attr("data-open-position"), $cell.attr("data-open-view"));
        }, 280));
      });
      $(document).off("click.tntMine").on("click.tntMine", "#tnt_resources_table td.tnt_mine_wood, #tnt_resources_table td.tnt_mine_luxury", function() {
        const $cell = $(this);
        import_tnt17.tnt.ikariam.do.mine.open($cell.attr("data-city-id"), $cell.attr("data-mine"));
      });
      $(document).off("click.tntGear").on("click.tntGear", ".tnt_gear", function(event) {
        event.preventDefault();
        event.stopPropagation();
        const t = this.getAttribute("data-config-table");
        import_tnt17.tnt.tableBuilder.configMode[t] = !import_tnt17.tnt.tableBuilder.configMode[t];
        import_tnt17.tnt.dataCollector.show();
      });
      $(document).off(".tntCfg").on("change.tntCfg", "input.tnt_cfg_input", function() {
        const v = $(this).val().trim();
        const res = this.getAttribute("data-limit-res"), bld = this.getAttribute("data-limit-building");
        if (!res && !bld) return;
        if (v !== "" && !/^\d+$/.test(v)) {
          $(this).val(res ? import_tnt17.tnt.settings.getMinLimit(res) : import_tnt17.tnt.settings.getMaxedLvl(bld) || "");
          return;
        }
        if (res) import_tnt17.tnt.settings.setMinLimit(res, v);
        else import_tnt17.tnt.settings.setMaxedLvl(bld, v);
      }).on("change.tntCfg", "input.tnt_cfg_input[data-full-unit]", function() {
        const force = import_fullForce3.FULL_FORCES[$(this).closest("table").attr("id") === "tnt_navy_table" ? "fleet" : "army"];
        const code = this.getAttribute("data-full-unit"), v = $(this).val().trim();
        const own = { ...import_tnt17.tnt.settings.get(force.setting) || {} };
        const n = /^\d+$/.test(v) ? parseInt(v, 10) : null;
        if (v !== "" && n === null) {
          $(this).val((0, import_fullForce3.fullSet)(own, force.defaults)[code] || "");
          return;
        }
        if (n === null || n === (force.defaults[code] || 0)) delete own[code];
        else own[code] = n;
        import_tnt17.tnt.settings.set(force.setting, own);
        if (v === "") $(this).val(force.defaults[code] || "");
      }).on("change.tntCfg", "select.tnt_cfg_select", function() {
        import_tnt17.tnt.settings.setMaxMode(this.getAttribute("data-limit-mode"), this.value);
        import_tnt17.tnt.dataCollector.show();
      }).on("blur.tntCfg", "input.tnt_cfg_input", function() {
        $(this).trigger("change");
      }).on("keydown.tntCfg", "input.tnt_cfg_input", function(e) {
        if (e.key === "Enter") this.blur();
      }).on("change.tntCfg", "input.tnt_cfg_hide", function() {
        const tableId2 = $(this).closest("table").attr("id");
        const col = this.getAttribute("data-hide-col");
        if (HIDE_OPTION[col]) {
          import_tnt17.tnt.settings.set(HIDE_OPTION[col], !this.checked);
        } else {
          const all = import_tnt17.tnt.settings.get("hiddenColumns") || {};
          const list2 = (all[tableId2] || []).filter((k) => k !== col);
          if (this.checked) list2.push(col);
          import_tnt17.tnt.settings.set("hiddenColumns", { ...all, [tableId2]: list2 });
        }
        import_tnt17.tnt.dataCollector.show();
      });
      import_tnt17.tnt.tooltip.attachTooltips();
    }
  };

  // src/modules/shipping/shipping.js
  var import_tnt18 = __toESM(require_tnt());
  var import_shipMath = __toESM(require_shipMath());
  var import_resourceInfo2 = __toESM(require_resourceInfo());
  var import_cityFacts = __toESM(require_cityFacts());
  var import_resourceInfo3 = __toESM(require_resourceInfo());
  var import_transport = __toESM(require_transport());
  var import_tipFormat2 = __toESM(require_tipFormat());
  var RES_NAME = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal", sulfur: "Sulphur" };
  var RES_INDEX = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
  var CELL4 = 'td[data-tooltip-section="resource"][data-tooltip-context="cell"][data-resource][data-city-id]';
  var DEFAULT_PREFS = { rounding: "nearest", reserves: { fixed: { on: true, value: 2e3 }, pct: { on: false, value: 10 }, hours: { on: true, value: 6 }, queue: { on: true }, safe: { on: false } }, noWineBelowHours: 1, lastMode: {}, last: {}, noWineOn: true };
  var esc4 = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  var fmt2 = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
  var fmtH = (h) => h >= 48 ? (h / 24).toFixed(1) + " d" : h.toFixed(1) + " h";
  var state = { drag: null, prefs: null, dlg: null, handlers: [] };
  var prefs = () => {
    if (!state.prefs) {
      const saved2 = import_tnt18.tnt.settings.get("shipping", null) || {};
      state.prefs = { ...DEFAULT_PREFS, ...saved2, reserves: { ...DEFAULT_PREFS.reserves, ...saved2.reserves || {} }, lastMode: saved2.lastMode || {}, last: saved2.last || {} };
    }
    return state.prefs;
  };
  var savePrefs = () => import_tnt18.tnt.settings.set("shipping", state.prefs);
  function nextUpgradeCost(cityId, city, key2) {
    let best = 0;
    try {
      Object.values(city.buildings || {}).flat().forEach((b) => {
        if (!b || b.underConstruction) return;
        const c = import_tnt18.tnt.tableBuilder.nextCostInfo(cityId, b);
        const v = c && c.items.find((i) => i.resource === key2)?.value;
        if (Number.isFinite(v) && v > 0 && (best === 0 || v < best)) best = v;
      });
    } catch (e) {
    }
    return best;
  }
  function townFacts(cityId, key2) {
    const city = town(cityId);
    if (!city) return null;
    const f = (0, import_resourceInfo2.resourceFacts)(city, key2);
    const stock = f.stock ?? 0;
    return { id: cityId, name: city.name || `#${cityId}`, stock: Math.floor(stock), capacity: f.capacity ?? 0, use: key2 === "wine" && Number.isFinite(f.wineSpending) ? f.wineSpending : 0, safe: (0, import_cityFacts.warehouseSafe)(city) ?? 0, queue: nextUpgradeCost(cityId, city, key2), building: Object.values(city.buildings || {}).flat().some((b) => b && b.underConstruction) };
  }
  function bookSent(r, srcId, cargo) {
    if (!r || !r.ok || r.onScreen) return;
    if (!import_tnt18.tnt.ikariam.get.city.own(srcId)) return;
    const left = town(srcId);
    try {
      const broke = Object.values(left.buildings || {}).flat().filter((b) => {
        if (!b || !b.upgradable || b.underConstruction) return false;
        const c = import_tnt18.tnt.tableBuilder.nextCostInfo(srcId, b);
        return !!c && c.items.some((i) => Number.isFinite(i.value) && typeof left[i.resource] === "number" && i.value > left[i.resource]);
      });
      import_tnt18.tnt.ikariam.townFacts?.cleared(srcId, broke.map((b) => b.position), Date.now());
    } catch (e) {
    }
    try {
      const $2 = typeof jQuery !== "undefined" ? jQuery : null;
      if ($2 && $2("#tnt_info_resources").is(":visible")) {
        $2("#tnt_info_resources_content").html(import_tnt18.tnt.tableBuilder.buildTable("resources"));
        $2("#tnt_info_buildings_content").html(import_tnt18.tnt.tableBuilder.buildTable("buildings"));
        import_tnt18.tnt.tableBuilder.fillMilitaryTables();
        import_tnt18.tnt.tableBuilder.attachEventHandlers();
      }
    } catch (e) {
    }
  }
  var ledger = { S: null, F: null, at: 0 };
  var LEDGER_MS = 5 * 60 * 1e3;
  function noteShipsSent(info, S, F, r) {
    if (!info || !r || !r.ok) return;
    const fresh = Date.now() - ledger.at < LEDGER_MS;
    const baseS = fresh && ledger.S !== null ? Math.min(ledger.S, info.freeShips ?? Infinity) : info.freeShips ?? null;
    const baseF = fresh && ledger.F !== null ? Math.min(ledger.F, info.freeFreighters ?? Infinity) : info.freeFreighters ?? null;
    ledger.S = baseS === null ? null : Math.max(0, baseS - (S || 0));
    ledger.F = baseF === null ? null : Math.max(0, baseF - (F || 0));
    ledger.at = Date.now();
    try {
      const h = import_tnt18.tnt.ikariam.do.header.setFreeShips({ ships: ledger.S, freighters: ledger.F });
      import_tnt18.tnt.core.debug?.log?.(`[TNT] shipping: header ship numbers set ${JSON.stringify(h)}`, 2);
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
td.tnt_ship_ok{outline:2px solid ${import_tipFormat2.TIP_COLORS.green};outline-offset:-2px;background:rgba(47,125,50,.18)!important}
td.tnt_ship_no{outline:2px solid ${import_tipFormat2.TIP_COLORS.red};outline-offset:-2px;opacity:.6}
#tntShipOv{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:100000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 10px;font:13px/1.35 Arial,Helvetica,sans-serif}
.tsd{background:rgba(250,235,190,.98);border:1px solid ${import_tipFormat2.TIP_COLORS.line};border-radius:4px;box-shadow:0 6px 24px rgba(0,0,0,.5);width:640px;max-width:100%;color:#000;text-align:left}
.tsd *{box-sizing:border-box}
.tsd .hd{display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(120,90,30,.14);border-bottom:1px solid ${import_tipFormat2.TIP_COLORS.line}}
.tsd .hd .ti{font-weight:bold;font-size:14px}.tsd .hd .big{margin-left:auto;font-size:16px;font-weight:bold;white-space:nowrap}.tsd .x{margin-left:8px;cursor:pointer;color:${import_tipFormat2.TIP_COLORS.mute};font-size:16px}
.tsd .bd{padding:8px 10px;display:flex;flex-direction:column;gap:8px}
.tsd .sec{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:${import_tipFormat2.TIP_COLORS.mute};border-top:1px dotted ${import_tipFormat2.TIP_COLORS.line};padding-top:5px}
.tsd .towns{display:grid;grid-template-columns:1fr 24px 1fr;gap:6px}
.tsd .town{border:1px solid ${import_tipFormat2.TIP_COLORS.line};border-radius:3px;padding:5px 7px;background:rgba(255,255,255,.3)}
.tsd .town .n{font-weight:bold;display:flex;justify-content:space-between}.tsd .arrow{display:flex;align-items:center;justify-content:center;font-size:20px;color:${import_tipFormat2.TIP_COLORS.mute};cursor:pointer}
.tsd .pb{position:relative;height:16px;border-radius:3px;background:rgba(0,0,0,.14);border:1px solid rgba(0,0,0,.35);overflow:hidden;margin:4px 0 2px}
.tsd .pb>.f{position:absolute;inset:0 auto 0 0;background:${import_tipFormat2.TIP_COLORS.green}}.tsd .pb.warn>.f{background:${import_tipFormat2.TIP_COLORS.amber}}.tsd .pb.bad>.f{background:${import_tipFormat2.TIP_COLORS.red}}
.tsd .pb>.g{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,rgba(31,95,153,.85),rgba(31,95,153,.85) 4px,rgba(31,95,153,.6) 4px,rgba(31,95,153,.6) 8px)}
.tsd .pb>.r{position:absolute;top:0;bottom:0;width:2px;background:#000}
.tsd .pb>em{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 5px;font-style:normal;font-size:10.5px;font-weight:bold;text-shadow:0 0 2px #fff,0 0 2px #fff}
.tsd .rowf{display:flex;justify-content:space-between;gap:8px;font-size:11.5px}.tsd .m{color:${import_tipFormat2.TIP_COLORS.mute}}.tsd .small{font-size:10.5px}
.tsd .tabs{display:flex;gap:2px;margin-bottom:-9px;position:relative;z-index:1;padding-left:6px}
.tsd .tab{padding:6px 18px 5px;border:1px solid ${import_tipFormat2.TIP_COLORS.line};border-bottom:none;border-radius:7px 7px 0 0;background:rgba(120,90,30,.22);cursor:pointer;color:${import_tipFormat2.TIP_COLORS.mute};font-weight:bold;position:relative;top:1px}
.tsd .tab.on{background:#fbf3d4;color:#000;padding-top:8px;border-bottom:1px solid #fbf3d4;box-shadow:0 -2px 0 ${import_tipFormat2.TIP_COLORS.green} inset}
.tsd .mode{border:1px solid ${import_tipFormat2.TIP_COLORS.line};border-radius:0 3px 3px 3px;padding:9px 10px;background:#fbf3d4;min-height:60px;position:relative}
.tsd .ctl{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tsd button,.tsd .btn{font:inherit;padding:3px 10px;border:1px solid ${import_tipFormat2.TIP_COLORS.line};background:#f3e6bd;border-radius:4px;cursor:pointer;color:#000}
.tsd button.on{background:#2b2418;color:#f3e6bd}.tsd button[disabled]{opacity:.45;cursor:not-allowed}
.tsd input[type=number]{width:80px;font:inherit;padding:2px 4px}.tsd input[type=range]{flex:1;min-width:150px}
.tsd .step{width:26px;padding:3px 0;font-weight:bold}
.tsd .chips{display:flex;flex-wrap:wrap;gap:5px}
.tsd .chip{display:inline-flex;gap:4px;align-items:baseline;padding:1px 7px;border:1px solid ${import_tipFormat2.TIP_COLORS.line};border-radius:10px;background:rgba(255,255,255,.35);white-space:nowrap}
.tsd .chip i{font-style:normal;font-size:10px;color:${import_tipFormat2.TIP_COLORS.mute}}.tsd .chip.good{border-color:${import_tipFormat2.TIP_COLORS.green};background:rgba(47,125,50,.1)}.tsd .chip.est{border-style:dashed}
.tsd .warn{padding:3px 8px;border-radius:3px;border:1px solid;font-size:11.5px;margin-top:3px}
.tsd .warn.bad{border-color:${import_tipFormat2.TIP_COLORS.red};background:rgba(179,38,30,.1);color:${import_tipFormat2.TIP_COLORS.red}}.tsd .warn.amb{border-color:${import_tipFormat2.TIP_COLORS.amber};background:rgba(168,106,0,.1);color:${import_tipFormat2.TIP_COLORS.amber}}.tsd .warn.inf{border-color:${import_tipFormat2.TIP_COLORS.blue};background:rgba(31,95,153,.08);color:${import_tipFormat2.TIP_COLORS.blue}}
.tsd .resv{display:grid;grid-template-columns:1fr auto;gap:3px 10px;align-items:center}.tsd .resv .v{text-align:right;font-weight:bold}.tsd .resv .bind{background:rgba(168,106,0,.15);border-radius:3px;padding:0 4px}
.tsd .resv input[type=number]{width:64px}
.tsd .fleet{display:grid;grid-template-columns:120px 1fr 70px 190px;gap:4px 8px;align-items:center}.tsd .fleet input[type=range]{width:100%;min-width:0}
.tsd .goods{display:grid;grid-template-columns:95px 84px auto auto auto 1fr;gap:3px 6px;align-items:center}.tsd .goods input{width:84px}.tsd .goods .main{font-weight:bold}
.tsd .goods button,.tsd .helpers button{padding:1px 7px}.tsd .helpers{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.tsd .rsv{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}.tsd .rsv input[type=number]{width:60px}
.tsd .bd{gap:6px}.tsd .sec{padding-top:3px}
.tsd .ft{display:flex;gap:8px;padding:8px 10px;border-top:1px solid ${import_tipFormat2.TIP_COLORS.line};align-items:center;flex-wrap:wrap}.tsd .ft .sp{flex:1}
.tsd .pri{background:${import_tipFormat2.TIP_COLORS.green};color:#fff;border-color:#1f5a22;font-weight:bold}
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
    return `<div class="pb ${cls || ""}"><span class="f" style="width:${p(Math.min(s, after))}%"></span>${after > s ? `<span class="g" style="left:${p(s)}%;width:${p(after) - p(s)}%"></span>` : ""}${reserve ? `<span class="r" style="left:${p(reserve)}%" title="reserve"></span>` : ""}<em><span>${fmt2(after)}</span><span>${c > 0 ? (after / c * 100).toFixed(0) : 0} %</span></em></div>`;
  };
  var lowest = (...v) => {
    const n = v.filter(Number.isFinite);
    return n.length ? Math.max(0, Math.min(...n)) : 0;
  };
  var headerShips = () => import_tnt18.tnt.ikariam.get.military.transporters();
  var freeS = (D) => lowest(D.info?.freeShips, headerShips()?.free, ledgerOf("S"));
  var freeF = (D) => lowest(D.info?.freeFreighters, headerShips()?.freeFreighters, ledgerOf("F"));
  var hasFreighters = (D) => freeF(D) > 0 || (D.info?.freeFreighters ?? 0) > 0 || (headerShips()?.maxFreighters ?? 0) > 0;
  var capS = (D) => D.info?.shipCapacity || 500;
  var capF = (D) => D.info?.freighterCapacity || 5e4;
  var loadSeconds = (D, total) => (0, import_shipMath.loadingSeconds)(total, D.info?.loadingSpeed);
  var tripSeconds = (D) => D.info ? D.F > 0 ? D.info.freighterJourneySeconds ?? D.info.journeySeconds * 20 : D.info.journeySeconds : null;
  var canLeave = (D, k) => Math.floor(Math.max(0, D.facts[k].src.stock - (0, import_shipMath.reserveOf)(D.facts[k].src, prefs().reserves).reserve));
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
        D.info = applyLedger(await import_tnt18.tnt.ikariam.do.transport.prepare(D.srcId, D.dstId));
        D.infoError = null;
      } catch (e) {
        D.infoError = e.message || "route could not be read";
      }
      if (state.dlg !== D) return;
    }
    if (D.info && D.info.freeFreighters > 0) import_tnt18.tnt.core.debug?.log?.(`[TNT] shipping: freighter inputs of the transport form: ${JSON.stringify(D.info.freighterInputs)}`, 2);
    firstLook(D);
  }
  function firstLook(D, draw2 = true) {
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
    if (draw2) {
      drawFleet(D);
      drawGoods(D);
      update(D);
    }
  }
  function render(D) {
    D.ov.innerHTML = `<div class="tsd" role="dialog" aria-label="Send goods">
      <div class="hd">${import_tnt18.tnt.dataCollector.getIcon(RES_INDEX[D.res])}<span class="ti">Send ${RES_NAME[D.res]}: ${esc4(D.src.name)} \u2192 ${esc4(D.dst.name)}</span><span class="big" id="tsBig"></span><span class="x" data-act="close" title="Close">\u2715</span></div>
      <div class="bd">
        <div class="towns" id="tsTowns"></div>
        <div class="sec">Ships</div>
        <div class="fleet" id="tsFleet"></div>
        <div class="sec">Goods <span style="text-transform:none;letter-spacing:0">(amounts are yours to type; the buttons only fill them in)</span></div>
        <div class="goods" id="tsGoods"></div>
        <div class="helpers" id="tsHelpers"></div>
        <div class="sec">Keep in ${esc4(D.src.name)} <span style="text-transform:none;letter-spacing:0">(the biggest ticked reserve counts)</span></div>
        <div class="rsv" id="tsRsv"></div>
        <div id="tsWarn"></div>
        <div id="tsResult"></div>
      </div>
      <div class="ft"><span class="small m" id="tsNote"></span><span class="sp"></span><button data-act="close">Cancel</button><button class="pri" data-act="another">Send, then another</button><button class="pri" data-act="send">Send</button></div></div>`;
    drawFleet(D);
    drawGoods(D);
    drawHelpers(D);
    drawReserve(D);
    update(D);
  }
  var val = (n) => n ? String(n) : "";
  function drawFleet(D) {
    const rows = [["S", "Merchant ships", freeS(D), capS(D)]];
    if (hasFreighters(D)) rows.push(["F", "Freighters", freeF(D), capF(D)]);
    D.ov.querySelector("#tsFleet").innerHTML = rows.map(([k, lab, free, cap]) => `<span>${lab}</span><input type="range" data-fl="${k}" min="0" max="${Math.max(1, free)}" value="${D[k]}" ${free > 0 ? "" : "disabled"}><input type="number" min="0" data-fn="${k}" value="${val(D[k])}" placeholder="0" style="width:64px"><span class="small m" id="tsFl_${k}">${free} free \xB7 ${fmt2(cap)} each</span>`).join("");
  }
  function drawGoods(D) {
    const pf = prefs(), r = pf.reserves;
    const wineRow2 = `<div class="wrule" style="grid-column:1/-1;margin:0 0 2px 20px;font-size:11.5px"><label><input type="checkbox" data-act="wr" ${pf.noWineOn !== false ? "checked" : ""}> never send wine below <input type="number" min="0" data-wr="1" value="${pf.noWineBelowHours}" style="width:50px"> h of own use</label> &nbsp;\xB7&nbsp; <label><input type="checkbox" data-act="rv" data-k="hours" ${r.hours.on ? "checked" : ""}> also keep <input type="number" min="0" data-p="hours" value="${r.hours.value}" style="width:50px"> h as reserve</label></div>`;
    D.ov.querySelector("#tsGoods").innerHTML = GOODS3.filter((k) => D.facts[k]).map((k) => `<span class="${k === D.res ? "main" : ""}">${import_tnt18.tnt.dataCollector.getIcon(RES_INDEX[k])} ${RES_NAME[k]}</span><input type="number" min="0" data-g="${k}" value="${val(D.goods[k])}" placeholder="0"><button data-act="gmax" data-k="${k}" title="Everything this town can spare">max</button><button data-act="groom" data-k="${k}" title="Fill the room left in the ships">+ room</button><button data-act="gzero" data-k="${k}" title="Zero this amount">0</button><span class="small m" id="tsG_${k}"></span>${k === "wine" ? wineRow2 : ""}`).join("");
  }
  function drawHelpers(D) {
    const pf = prefs(), last2 = pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships;
    D.ov.querySelector("#tsHelpers").innerHTML = `<span class="small m">Fill in ${RES_NAME[D.res].toLowerCase()}:</span><button data-act="h" data-h="fill">Fill target</button><button data-act="h" data-h="keep">Keep</button><input type="number" min="0" id="tsKeep" value="${D.keep}" style="width:70px" title="what stays in the source"><button data-act="h" data-h="25">25 %</button><button data-act="h" data-h="50">50 %</button><button data-act="h" data-h="75">75 %</button><button data-act="h" data-h="all" title="All free ships, or every ship the spare goods fill">Max</button><button data-act="h" data-h="last" ${last2 ? "" : "disabled"}>Last${last2 ? ": " + last2 : ""}</button><button data-act="gclear" title="Zero every amount and the ships">Clear all</button><span style="margin-left:auto" class="small m">Fit ships:</span>${["nearest", "up", "down"].map((r) => `<button data-act="fit" data-r="${r}" class="${pf.rounding === r ? "on" : ""}" title="Set the merchant ships to hold the goods, rounding ${r === "nearest" ? "to the nearest ship" : r === "up" ? "up" : "down"}">${{ nearest: "\u2248", up: "\u25B2", down: "\u25BC" }[r]}</button>`).join("")}`;
  }
  function drawReserve(D) {
    const r = prefs().reserves;
    const box2 = (k, lab, inp) => `<label><input type="checkbox" data-act="rv" data-k="${k}" ${r[k].on ? "checked" : ""}> ${lab} ${inp || ""}</label>`;
    D.ov.querySelector("#tsRsv").innerHTML = box2("fixed", "Fixed", `<input type="number" data-p="fixed" min="0" value="${r.fixed.value}">`) + box2("pct", "% of warehouse", `<input type="number" data-p="pct" min="0" max="100" value="${r.pct.value}">`) + box2("queue", "next upgrade") + box2("safe", "safe amount") + `<b id="tsRsvTot"></b>`;
  }
  function setShipsFromGoods(D) {
    const c = (0, import_shipMath.checkCargo)(cargoArgs(D));
    const p = (0, import_shipMath.planFleet)({ total: c.total, freeShips: freeS(D), freeFreighters: freeF(D), shipCap: capS(D), freighterCap: capF(D), rounding: prefs().rounding });
    D.S = p.S;
    D.F = p.F;
  }
  var fleetFor = (D, total, rounding) => (0, import_shipMath.planFleet)({ onlyFull: true, total, freeShips: freeS(D), freeFreighters: freeF(D), shipCap: capS(D), freighterCap: capF(D), rounding });
  function applyHelper(D, h) {
    const pf = prefs(), k = D.res, can = canLeave(D, k), cap = capS(D);
    D.touched = true;
    const others = GOODS3.reduce((a, g) => a + (g === k ? 0 : Math.min(Math.floor(D.goods[g] || 0), D.facts[g] ? canLeave(D, g) : 0)), 0);
    if (h === "fill") D.goods[k] = Math.min(can, Math.max(0, D.facts[k].dst.capacity - D.facts[k].dst.stock));
    else if (h === "keep") D.goods[k] = Math.max(0, Math.min(can, D.facts[k].src.stock - D.keep));
    else {
      if (h === "last") {
        const maxS = Math.max(0, Math.min(freeS(D), Math.floor((can + others) / cap)));
        const n = Math.min(maxS, pf.last[`${D.res}|${D.srcId}|${D.dstId}`]?.ships || 0);
        D.S = n;
        D.F = 0;
        D.goods[k] = Math.max(0, Math.min(can, n * cap - others));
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
    const c = (0, import_shipMath.checkCargo)(cargoArgs(D)), free = freeS(D);
    const byKey = Object.fromEntries(c.items.map((i) => [i.key, i]));
    const main = byKey[D.res] || { amount: 0 };
    const { src, dst } = D, srcAfter = src.stock - main.amount, dstAfter = dst.stock + main.amount;
    $2("#tsBig").textContent = `${D.S ? D.S + " ship" + (D.S === 1 ? "" : "s") : ""}${D.S && D.F ? " + " : ""}${D.F ? D.F + " freighter" + (D.F === 1 ? "" : "s") : ""}${D.S || D.F ? " \xB7 " : ""}${fmt2(c.total)}`;
    const resv = (0, import_shipMath.reserveOf)(src, pf.reserves);
    const town2 = (t, after, isSrc) => `<div class="town"><div class="n"><span>${esc4(t.name)}</span><span class="small m">${isSrc ? "source" : "target"}</span></div>${bar2(t.stock, t.capacity, after, isSrc ? after < t.capacity * 0.1 ? "bad" : "" : after > t.capacity ? "bad" : after > t.capacity * 0.9 ? "warn" : "", isSrc ? resv.reserve : 0)}<div class="rowf"><span class="m">Now \u2192 after</span><b>${fmt2(t.stock)} \u2192 ${fmt2(after)}</b></div>${t.use > 0 ? `<div class="rowf"><span class="m">Own use</span><span>${fmt2(t.use)}/h \xB7 lasts ${fmtH(after / t.use)}</span></div>` : ""}</div>`;
    $2("#tsTowns").innerHTML = town2(src, srcAfter, true) + `<div class="arrow" data-act="swap" title="Swap direction">\u21C4</div>` + town2(dst, dstAfter, false);
    ["S", "F"].forEach((k) => {
      const el = $2(`#tsFl_${k}`);
      if (el) el.textContent = `${k === "S" ? free : freeF(D)} free \xB7 ${fmt2(k === "S" ? capS(D) : capF(D))} each = ${fmt2(D[k] * (k === "S" ? capS(D) : capF(D)))}`;
    });
    GOODS3.forEach((k) => {
      const f = D.facts[k], el = $2(`#tsG_${k}`);
      if (!f || !el) return;
      const it = byKey[k], can = canLeave(D, k);
      el.textContent = `${it && it.amount < it.typed ? `sends ${fmt2(it.amount)} \xB7 ` : ""}can leave ${fmt2(can)}${it && it.amount ? ` \xB7 ${f.dst.stock ? fmt2(f.dst.stock) + " \u2192 " : ""}${fmt2(it.dstAfter)}/${fmt2(f.dst.capacity)}` : ""}`;
    });
    $2("#tsRsvTot").textContent = `keeping ${fmt2(resv.reserve)}${resv.bindKey ? " (" + { fixed: "fixed", pct: "%", hours: "hours", queue: "next upgrade", safe: "safe" }[resv.bindKey] + ")" : ""}`;
    if (D.infoError) w.push(["bad", `The route could not be read from the game (${esc4(D.infoError)}). Sending is off.`]);
    else if (!D.info) w.push(["inf", "Reading the route from the game\u2026"]);
    if (D.info && free <= 0 && freeF(D) <= 0) w.push(["bad", "No free ships."]);
    if (c.tooManyShips) w.push(["bad", "More ships chosen than are free."]);
    if (c.over > 0) w.push(["bad", `The goods (${fmt2(c.total)}) are ${fmt2(c.over)} more than the ships carry (${fmt2(c.capacity)}). Add ships, or press "Fit ships".`]);
    else if (c.room > 0 && c.total > 0) w.push(["amb", `${fmt2(c.room)} of room left in the ships (that is ${(c.room / (D.F ? capF(D) : capS(D)) * 100).toFixed(0)} % of ${D.F ? "a freighter" : "a ship"}). Fill it with another good, or lower the ships.`]);
    c.items.forEach((it) => {
      const nm = RES_NAME[it.key];
      if (it.amount < it.typed) w.push(["amb", `${nm}: only ${fmt2(it.can)} can leave ${esc4(src.name)} (after the reserve), so that is what is sent.`]);
      if (it.wasted > 0) w.push(["bad", `${fmt2(it.wasted)} ${nm.toLowerCase()} would not fit in ${esc4(dst.name)} and is lost.`]);
      else if (it.dstAfter > D.facts[it.key].dst.capacity * 0.9 && it.amount > 0) w.push(["amb", `${esc4(dst.name)} will be ${(it.dstAfter / D.facts[it.key].dst.capacity * 100).toFixed(0)} % full of ${nm.toLowerCase()}.`]);
    });
    const wf = D.facts.wine, wc = byKey.wine?.amount || 0, wineAfter = wf ? wf.src.stock - wc : 0;
    const wineBlock = pf.noWineOn !== false && !!wf && wc > 0 && (0, import_shipMath.leavesTooLittle)(wineAfter, wf.src.use, pf.noWineBelowHours);
    if (wineBlock) w.push(["bad", `Rule: never send wine below ${pf.noWineBelowHours} h of own use (${esc4(src.name)} would have ${fmtH(wineAfter / wf.src.use)}). Sending is off.`]);
    if (src.use > 0 && main.amount > 0 && srcAfter / src.use < 12) w.push(["amb", `${esc4(src.name)} would hold only ${fmtH(srcAfter / src.use)} of its own use after sending.`]);
    if (src.safe && srcAfter < src.safe && main.amount > 0) w.push(["inf", `${esc4(src.name)} drops below its safe amount (${fmt2(src.safe)}). That part can be looted.`]);
    if (c.total > 0 && D.info) w.push(["inf", `On the road for ${(0, import_resourceInfo3.formatDuration)(tripSeconds(D))}${D.F ? " (a freighter slows the whole fleet)" : ""}${D.info.loadingSpeed > 0 ? `, plus ${(0, import_resourceInfo3.formatDuration)(loadSeconds(D, c.total))} loading at the Trading Port (${D.info.loadingSpeed} goods/s).` : ", loading time not counted (the game gave no loading speed)."}`]);
    $2("#tsWarn").innerHTML = w.map((x) => `<div class="warn ${x[0]}">${x[1]}</div>`).join("");
    const goodsText = c.items.filter((i) => i.amount > 0).map((i) => `${fmt2(i.amount)} ${RES_NAME[i.key].toLowerCase()}`).join(" + ") || "nothing";
    const arr = D.info ? new Date(Date.now() + (tripSeconds(D) + loadSeconds(D, c.total)) * 1e3).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;
    $2("#tsResult").innerHTML = `<div class="chips"><span class="chip ${c.over > 0 ? "" : "good"}"><i>cargo</i><b>${fmt2(c.total)} of ${fmt2(c.capacity)}</b></span><span class="chip"><i>goods</i><b>${goodsText}</b></span>${D.info ? `${D.info.loadingSpeed > 0 && c.total > 0 ? `<span class="chip"><i>loading</i><b>${(0, import_resourceInfo3.formatDuration)(loadSeconds(D, c.total))}</b></span>` : ""}<span class="chip"><i>trip</i><b>${(0, import_resourceInfo3.formatDuration)(tripSeconds(D))}</b></span><span class="chip"><i>arrives about</i><b>${arr}</b></span>` : ""}</div>`;
    const ok = !!D.info && c.total > 0 && c.over === 0 && !c.tooManyShips && D.S + D.F > 0 && !wineBlock && !D.busy;
    D.ov.querySelectorAll('[data-act="send"],[data-act="another"]').forEach((b) => {
      b.disabled = !ok;
    });
    D.plan = c;
  }
  function onInput(e, D) {
    const t = e.target, pf = prefs(), n = Math.max(0, Math.floor(+t.value || 0));
    if (t.dataset.fl) {
      D[t.dataset.fl] = n;
      const i = D.ov.querySelector(`[data-fn="${t.dataset.fl}"]`);
      if (i) i.value = val(n);
      D.touched = true;
      trimToShips(D);
    } else if (t.dataset.fn) {
      D[t.dataset.fn] = n;
      const r = D.ov.querySelector(`[data-fl="${t.dataset.fn}"]`);
      if (r) r.value = n;
      D.touched = true;
      trimToShips(D);
    } else if (t.dataset.g) {
      D.goods[t.dataset.g] = n;
      D.touched = true;
    } else if (t.id === "tsKeep") D.keep = n;
    else if (t.dataset.wr) {
      pf.noWineBelowHours = +t.value || 0;
      savePrefs();
    } else if (t.dataset.p) {
      pf.reserves[t.dataset.p].value = n;
      savePrefs();
    } else return;
    update(D);
  }
  function trimToShips(D) {
    const k = D.res, now = Math.floor(D.goods[k] || 0);
    const others = GOODS3.reduce((a, g) => a + (g === k ? 0 : Math.min(Math.floor(D.goods[g] || 0), D.facts[g] ? canLeave(D, g) : 0)), 0);
    const next = (0, import_shipMath.trimMainToFleet)({ main: canLeave(D, k), others, capacity: D.S * capS(D) + D.F * capF(D) });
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
      const k = el.dataset.k, c = (0, import_shipMath.checkCargo)(cargoArgs(D));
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
    const cargo = Object.fromEntries(c.items.filter((i) => i.amount > 0).map((i) => [i.key, i.amount]));
    const r = await import_tnt18.tnt.ikariam.do.transport.send({ srcId: D.srcId, dstId: D.dstId, cargo, ships: D.S, freighters: D.info.hasFreighterInput ? D.F : void 0, fields: D.info.fields });
    D.busy = false;
    noteShipsSent(D.info, D.S, D.F, r);
    bookSent(r, D.srcId, cargo);
    if (!r.ok) {
      toast3(`TNT: not sent. ${r.text}`);
      return update(D);
    }
    const pf = prefs(), text = c.items.filter((i) => i.amount > 0).map((i) => `${fmt2(i.amount)} ${RES_NAME[i.key].toLowerCase()}`).join(" + ");
    const fleet = `${D.S ? D.S + " ship" + (D.S > 1 ? "s" : "") : ""}${D.S && D.F ? " + " : ""}${D.F ? D.F + " freighter" + (D.F > 1 ? "s" : "") : ""}`;
    if (!D.F && D.S) {
      pf.last[`${D.res}|${D.srcId}|${D.dstId}`] = { ships: D.S };
      savePrefs();
    }
    toast3(`Sent ${fleet} (${text}) ${D.src.name} \u2192 ${D.dst.name}. ${r.text}`);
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
    const last2 = prefs().last[`${res}|${srcId}|${dstId}`];
    if (!last2) return false;
    const src = townFacts(srcId, res), dst = townFacts(dstId, res);
    if (!src || !dst) return false;
    let info;
    try {
      info = applyLedger(await import_tnt18.tnt.ikariam.do.transport.prepare(srcId, dstId));
    } catch (e) {
      toast3("TNT: the route could not be read.");
      return true;
    }
    const pf = prefs(), cap = info.shipCapacity || 500;
    const p = (0, import_shipMath.planShipment)({ mode: "ships", p: { ships: last2.ships }, shipCap: cap, freeShips: info.freeShips ?? 0, src, dst, reserves: pf.reserves });
    if (p.n <= 0) {
      toast3("TNT: nothing to send now (no free ships or the reserve is in the way).");
      return true;
    }
    if (res === "wine" && pf.noWineOn !== false && (0, import_shipMath.leavesTooLittle)(p.srcAfter, src.use, pf.noWineBelowHours)) {
      toast3(`TNT: wine rule stops this (would leave ${src.name} below ${pf.noWineBelowHours} h of own use).`);
      return true;
    }
    const r = await import_tnt18.tnt.ikariam.do.transport.send({ srcId, dstId, cargo: { [res]: p.goods }, ships: p.n, fields: info.fields });
    noteShipsSent(info, p.n, 0, r);
    bookSent(r, srcId, { [res]: p.goods });
    toast3(r.ok ? `Sent ${p.n} ship${p.n > 1 ? "s" : ""} (${fmt2(p.goods)} ${RES_NAME[res].toLowerCase()}) ${src.name} \u2192 ${dst.name}.` : `TNT: not sent. ${r.text}`);
    return true;
  }
  function bind4() {
    const on = (name, fn) => {
      document.addEventListener(name, fn);
      state.handlers.push([name, fn]);
    };
    const cellOf2 = (e) => e.target && e.target.closest ? e.target.closest(CELL4) : null;
    const clear2 = () => document.querySelectorAll("td.tnt_ship_ok,td.tnt_ship_no").forEach((td) => td.classList.remove("tnt_ship_ok", "tnt_ship_no"));
    on("mouseover", (e) => {
      const td = cellOf2(e);
      if (td && td.getAttribute("draggable") !== "true") td.setAttribute("draggable", "true");
    });
    on("dragstart", (e) => {
      const td = cellOf2(e);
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
      const td = cellOf2(e);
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
      const td = cellOf2(e);
      if (!d || !td) return;
      const res = td.dataset.resource, dstId = Number(td.dataset.cityId);
      if (res !== d.res || dstId === d.cityId || !import_resourceInfo2.RESOURCE_KEYS.includes(res)) return;
      e.preventDefault();
      if (e.shiftKey && import_tnt18.tnt.settings.get("shippingShiftDrop", true) !== false) {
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
      bind4();
    },
    destroy() {
      state.handlers.forEach(([n, f]) => document.removeEventListener(n, f));
      state.handlers = [];
      closeDialog();
    }
  };
  import_tnt18.tnt.core.modules.register(shippingModule);

  // src/modules/worldArmies/worldArmies.js
  var import_tnt20 = __toESM(require_tnt());
  var import_worldView = __toESM(require_worldView());
  var import_islandView = __toESM(require_islandView());
  var import_troopView5 = __toESM(require_troopView());
  var import_units5 = __toESM(require_units());
  var import_townGood2 = __toESM(require_townGood());
  var import_abroad2 = __toESM(require_abroad());
  var import_armyMap = __toESM(require_armyMap());
  var import_playerTrack2 = __toESM(require_playerTrack());
  var import_fullForce4 = __toESM(require_fullForce());

  // src/modules/worldArmies/unitPanel.js
  var import_units4 = __toESM(require_units());
  var DEFS = { army: import_units4.TNT_ARMY_UNITS, fleet: import_units4.TNT_FLEET_UNITS };
  var clamp = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  function unitPanel(x, y, { title, kind, units, max = units, send: send2 = null, changed = () => {
  }, head = null, anchor = null, column = null }) {
    document.querySelectorAll(".tnt_troopmenu").forEach((m) => m.remove());
    const panel = document.createElement("div");
    panel.className = "tnt_troopmenu tnt_unitpanel";
    panel.style.cssText = "position:fixed;left:0;top:0;z-index:100000003;background:#fdf7dd;border:1px solid #542c0f;box-shadow:2px 2px 6px rgba(0,0,0,.4);font:12px Arial,sans-serif;padding:4px 6px 6px;width:max-content";
    const codes = Object.keys(units);
    const cell = "padding:2px;border:1px solid #d9c79a;text-align:center;";
    panel.innerHTML = '<div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:3px;font-weight:bold;white-space:nowrap"><span data-title></span><span data-close title="Cancel" style="cursor:pointer">\u2715</span></div><table style="border-collapse:collapse"><tr>' + (send2 ? "<td></td>" : "") + codes.map(() => `<th style="${cell}background:#DBBE8C"></th>`).join("") + "</tr><tr>" + (send2 ? '<td style="padding:2px 6px 2px 0"><button type="button" data-send title="Send" style="width:28px;height:24px;padding:0;cursor:pointer;border:1px solid #1d5c10;border-radius:4px;background:#3faa28;color:#fff;font:bold 15px Arial,sans-serif">\u2713</button></td>' : "") + codes.map(() => `<td style="${cell}"><input type="text" inputmode="numeric" style="width:46px;text-align:center;font:bold 12px Arial,sans-serif;border:1px solid #b8a26a;background:#fff"></td>`).join("") + "</tr></table>";
    panel.querySelector("[data-title]").textContent = title;
    const button2 = panel.querySelector("[data-send]");
    const inputs = [...panel.querySelectorAll("input")];
    const chosen = () => Object.fromEntries(codes.map((c, i) => [c, clamp(inputs[i].value, max[c] ?? units[c])]).filter(([, n]) => n > 0));
    const refresh2 = () => {
      const out = chosen();
      if (button2) {
        const none = !Object.keys(out).length;
        button2.disabled = none;
        button2.style.opacity = none ? ".4" : "";
      }
      changed(out);
    };
    codes.forEach((code, i) => {
      const def = DEFS[kind].find((u) => u.code === code), head2 = panel.querySelectorAll("th")[i], input = inputs[i], top2 = () => max[code] ?? units[code];
      head2.title = def?.name || code;
      if (def?.sprite) {
        const pic = document.createElement("span");
        pic.style.cssText = `display:block;margin:0 auto;width:${def.sprite.w}px;height:${def.sprite.h}px;background:url(${def.sprite.url}) ${def.sprite.x}px ${def.sprite.y}px no-repeat;`;
        head2.appendChild(pic);
      } else head2.textContent = def?.name || code;
      input.value = String(units[code]);
      input.title = `${def?.name || code}: ${top2().toLocaleString()} in the town. Mouse wheel changes it, Shift by 10`;
      input.addEventListener("wheel", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const step = (e.deltaY || e.deltaX) < 0 ? 1 : -1;
        input.value = String(clamp(Number(input.value) + step * (e.shiftKey ? 10 : 1), top2()));
        refresh2();
      }, { passive: false });
      input.addEventListener("input", refresh2);
      input.addEventListener("change", () => {
        input.value = String(clamp(input.value, top2()));
        refresh2();
      });
    });
    const go = () => {
      const out = chosen();
      if (!send2 || !Object.keys(out).length) return;
      panel.remove();
      send2(out);
    };
    button2?.addEventListener("click", go);
    panel.querySelector("[data-close]").addEventListener("click", () => panel.remove());
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        go();
      }
      if (e.key === "Escape") panel.remove();
      e.stopPropagation();
    });
    ["mousedown", "mouseup", "pointerdown", "wheel"].forEach((ev) => panel.addEventListener(ev, (e) => e.stopPropagation()));
    const table = panel.querySelector("table");
    if (head) panel.insertBefore(head, table);
    if (column) [column.head, column.body].forEach((content, i) => {
      const td = document.createElement(i ? "td" : "th");
      td.style.cssText = cell + (i ? "" : "background:#DBBE8C");
      td.appendChild(content);
      table.rows[i].appendChild(td);
    });
    document.body.appendChild(panel);
    refresh2();
    const target = anchor || button2, p = panel.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dx = b.left - p.left + b.width / 2, dy = b.top - p.top + b.height / 2;
    const left = Math.max(0, Math.min(window.innerWidth - p.width, x - dx));
    let top = Math.max(0, Math.min(window.innerHeight - p.height, y - dy));
    if (anchor && Math.abs(left - (x - dx)) > b.width / 2) top = y + 12 + p.height <= window.innerHeight ? y + 12 : Math.max(0, y - 12 - p.height);
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    const limit = (next) => {
      max = next;
      codes.forEach((c, i) => {
        inputs[i].value = String(clamp(inputs[i].value, next[c] ?? 0));
      });
      refresh2();
    };
    return { panel, chosen, refresh: refresh2, limit };
  }

  // src/modules/worldArmies/missionPanel.js
  var import_tnt19 = __toESM(require_tnt());
  var import_mission = __toESM(require_mission());
  var import_icons3 = __toESM(require_icons());
  function say(msg) {
    let t = document.getElementById("tntShipToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "tntShipToast";
      t.style.cssText = "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2b2418;color:#f3e6bd;padding:8px 14px;border-radius:6px;z-index:100001;font:13px Arial,sans-serif;max-width:80vw";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(say._t);
    say._t = setTimeout(() => {
      t.style.display = "none";
    }, 8e3);
  }
  function missionPanel(x, y, { kind, stack, box: box2, to, done }) {
    const missions = import_mission.MISSIONS[kind], info = {}, closed = /* @__PURE__ */ new Set();
    let over = "", typed = false, busy = false, limited = false, failed = "", units = {};
    const head = document.createElement("div");
    head.innerHTML = '<div data-missions style="display:flex;gap:6px;align-items:flex-start;margin-bottom:4px"></div><div data-status style="max-width:360px;color:#7a1f10"></div>';
    const row = head.querySelector("[data-missions]"), status = head.querySelector("[data-status]");
    const shipHead = document.createElement("img"), ships = document.createElement("input");
    shipHead.src = import_icons3.TNT_ICONS.ship.src;
    shipHead.alt = "";
    shipHead.style.cssText = "display:block;margin:0 auto;height:28px";
    ships.type = "text";
    ships.inputMode = "numeric";
    ships.dataset.ships = "";
    ships.style.cssText = "width:46px;text-align:center;font:bold 12px Arial,sans-serif;border:1px solid #b8a26a;background:#fff";
    const buttons2 = missions.map((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.mission = m.key;
      b.innerHTML = '<span style="display:block;width:50px;height:34px;margin:0 auto"></span><span style="display:block;margin-top:2px;font:11px Arial,sans-serif;color:#000;white-space:nowrap"></span>';
      b.lastChild.textContent = m.label;
      b.addEventListener("click", () => go(m.key));
      b.addEventListener("mouseenter", () => {
        over = m.key;
        table.refresh();
      });
      b.addEventListener("mouseleave", () => {
        over = "";
        table.refresh();
      });
      row.appendChild(b);
      return b;
    });
    const shown = () => info[over] ? over : missions.find((m) => info[m.key])?.key || "";
    const room = (key2) => Math.max(0, info[key2].freeShips - (0, import_mission.shipsNeeded)(units, info[key2]));
    const extraShips = (key2) => typed ? Math.min(Number(ships.value) || 0, room(key2)) : key2 === "plunder" ? room(key2) : 0;
    const possible = (key2) => !!info[key2] && Object.keys(units).length > 0 && (0, import_mission.shipsNeeded)(units, info[key2]) <= info[key2].freeShips && Object.keys(units).every((c) => info[key2].units[c]);
    const show = (next) => {
      units = next;
      buttons2.forEach((b) => {
        const key3 = b.dataset.mission, off = closed.has(key3), ok = possible(key3);
        b.disabled = !ok;
        b.title = off ? `${b.textContent} not possible here` : "";
        b.style.cssText = `min-width:58px;padding:0;border:0;background:none;cursor:${ok ? "pointer" : "default"};opacity:${!off && !ok ? ".5" : "1"};`;
        b.firstChild.style.background = `url(${(0, import_mission.missionPicture)(key3)}) 0 ${off ? -68 : ok && key3 === over ? -34 : 0}px no-repeat`;
      });
      const key2 = shown(), form = info[key2];
      shipHead.parentElement && (shipHead.parentElement.style.display = ships.parentElement.style.display = form?.hasShips ? "" : "none");
      if (!form) {
        status.textContent = failed || (closed.size === missions.length ? "Nothing is possible against this town from here." : "Reading the game\u2019s forms\u2026");
        return;
      }
      const needed = (0, import_mission.shipsNeeded)(units, form);
      if (!typed) ships.value = String(extraShips(key2));
      else if (Number(ships.value) > room(key2)) ships.value = String(room(key2));
      ships.title = shipHead.title = `Extra trade ships: ${room(key2)} free${needed ? `, ${needed} more carry the units` : ""}`;
      status.textContent = needed > form.freeShips ? `The units need ${needed} trade ships, ${form.freeShips} are free.` : key2 === "plunder" && form.hasShips && !Number(ships.value) && !needed ? "No trade ships: nothing is taken home." : !stack.own && Object.entries(stack.units).every(([c, n]) => (units[c] || 0) >= n) ? `These are all your ${kind === "army" ? "units" : "ships"} in ${stack.name}. Moving them may end an occupation or blockade.` : "";
    };
    async function load() {
      for (const m of missions) {
        if (!head.isConnected) return;
        const r = await import_tnt19.tnt.ikariam.do.mission.read({ srcId: stack.townId, dstId: to.id, view: m.key });
        if (r.ok) {
          info[m.key] = r.info;
          if (!limited) {
            limited = true;
            table.limit(Object.fromEntries(Object.entries(r.info.units).map(([c, u]) => [c, u.max])));
          }
        } else if (r.unavailable) closed.add(m.key);
        else failed = `${m.label}: ${r.text}`;
        table.refresh();
      }
    }
    async function go(mission) {
      if (busy || !possible(mission)) return;
      busy = true;
      const send2 = { ...units }, extra = extraShips(mission), what = missions.find((m) => m.key === mission).label.replace("!", "");
      table.panel.remove();
      const r = await import_tnt19.tnt.ikariam.do.mission.send({ srcId: stack.townId, dstId: to.id, view: mission, units: send2, ships: extra });
      if (!r.ok) {
        say(`TNT: ${what} not sent. ${r.text}`);
        return;
      }
      bookFrom(stack.townId, kind, r.units);
      try {
        import_tnt19.tnt.core.storage.save();
        import_tnt19.tnt.dataCollector.show();
      } catch (e) {
      }
      if (!stack.own) {
        try {
          await import_tnt19.tnt.ikariam.do.military.readAbroad(Number(stack.townId));
          import_tnt19.tnt.dataCollector.show();
        } catch (e) {
        }
      }
      say(`${what}: ${r.total} unit${r.total > 1 ? "s" : ""} from ${stack.name} to ${to.name}${r.ships ? `, ${r.ships} trade ships` : ""}.`);
      done?.();
    }
    const table = unitPanel(x, y, {
      title: `${stack.name} \u2192 ${to.name}`,
      kind,
      units: box2.units,
      max: stack.units,
      changed: (u) => show(u),
      head,
      anchor: buttons2[0],
      column: { head: shipHead, body: ships }
    });
    ships.addEventListener("input", () => {
      typed = true;
      ships.value = ships.value.replace(/\D/g, "");
      table.refresh();
    });
    load();
  }

  // src/modules/worldArmies/worldArmies.js
  var setOf = (kind) => (0, import_fullForce4.fullSet)(import_tnt20.tnt.settings.get(import_fullForce4.FULL_FORCES[kind].setting), import_fullForce4.FULL_FORCES[kind].defaults);
  var option2 = (key2) => import_tnt20.tnt.settings.get(key2, true) !== false;
  var OWN = { c: "#1d7a1d", bg: "#DDF0D0" };
  var forces = {};
  var drag2 = null;
  function gather() {
    const st = import_tnt20.tnt.data.storage;
    let cities = [];
    try {
      cities = import_tnt20.tnt.ikariam.get.city.list() || [];
    } catch (e) {
    }
    const abroad = (0, import_abroad2.abroadTowns)({ cities, records: Object.values(st.playerTracker?.players || {}), moves: [], seen: import_tnt20.tnt.ikariam.get.military?.abroad?.() || {} });
    return (0, import_armyMap.forcesByIsland)({ own: towns(), abroad, codeOf: import_troopView5.unitCodeOf });
  }
  var unitName = (kind, code) => (kind === "army" ? import_units5.TNT_ARMY_UNITS : import_units5.TNT_FLEET_UNITS).find((u) => u.code === code)?.name || code;
  var townOf = (s) => ({ name: s.name, producedTradegood: (0, import_townGood2.goodOfTownId)({ ...import_tnt20.tnt.data.storage, city: import_tnt20.tnt.ikariam.get.city.own() }, { id: s.townId }) });
  var boxesOf = (kind, stack) => (0, import_fullForce4.forceBoxes)(stack.units, setOf(kind));
  var unitTotal = (units) => Object.values(units).reduce((a, n) => a + n, 0);
  function button(key2, kind, stack, stackAt, box2, index) {
    const b = document.createElement("div");
    b.className = "tnt_world_btn";
    b.dataset.island = key2;
    b.dataset.kind = kind;
    b.dataset.stack = String(stackAt);
    b.dataset.box = String(index);
    const place2 = `${stack.name}${stack.own ? "" : " (abroad)"}`;
    b.dataset.tip = `${place2} ${JSON.stringify([box2.full, box2.extra, box2.units, box2.missing])}`;
    b.setAttribute("aria-label", `${place2}: ${Object.entries(box2.units).map(([c, n]) => `${n} ${unitName(kind, c)}`).join(", ")}`);
    b.style.cssText = `position:relative;box-sizing:border-box;width:26px;height:26px;border:1px solid #542c0f;border-radius:4px;cursor:grab;touch-action:none;box-shadow:inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.3),1px 1px 3px rgba(0,0,0,.5);background:url(${import_fullForce4.HANDLE_PICTURE[kind]},${(0, import_fullForce4.boxColor)(box2)};`;
    b.innerHTML = `<span style="position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);font:bold 10px Arial,sans-serif;color:#000;background:#fdf7dd;border:1px solid #542c0f;border-radius:3px;padding:0 2px;white-space:nowrap;pointer-events:none">${unitTotal(box2.units).toLocaleString()}</span>`;
    import_tnt20.tnt.tooltip.bindToElement($(b), () => drag2 ? "" : import_tnt20.tnt.tooltip.badgeTip(kind, box2, townOf(stack), !stack.own), true);
    b.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      import_tnt20.tnt.tooltip.hide();
      handleMenu(e.clientX, e.clientY, { kind, index, townId: stack.townId, abroad: !stack.own });
    });
    return b;
  }
  function removeBox(box2) {
    if (!box2) return;
    if (box2.matches(":hover")) import_tnt20.tnt.tooltip.hide();
    box2.remove();
  }
  function chipStyle(s) {
    if (s.own) return OWN;
    const seen = import_tnt20.tnt.ikariam.get.military?.abroad?.()?.[s.townId] || {};
    const records = Object.values(import_tnt20.tnt.data.storage.playerTracker?.players || {});
    const rec = records.find((r) => seen.ownerId && Number(r.ownerId) === Number(seen.ownerId)) || records.find((r) => seen.owner && r.name === seen.owner);
    return import_playerTrack2.STATE_STYLE[rec?.state] || import_playerTrack2.STATE_STYLE["?"];
  }
  function card(key2, townStacks, enemy) {
    const { name } = townStacks[0].s, st = enemy ? import_playerTrack2.STATE_STYLE.enemy : chipStyle(townStacks[0].s);
    const c = document.createElement("div");
    c.className = "tnt_world_town";
    c.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:2px;padding-bottom:11px;";
    const label = document.createElement("div");
    label.textContent = enemy ? nameAndTowns([[enemy, name]]) : name;
    label.style.cssText = `padding:0 6px;border:1px solid ${st.c};border-radius:8px;background:${st.bg};color:${st.c};font:bold 11px/13px Arial,sans-serif;white-space:pre;text-align:center;box-shadow:1px 1px 3px rgba(0,0,0,.4);`;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:2px;";
    for (const kind of ["army", "fleet"]) row.append(...townStacks.filter((x) => x.s.kind === kind).flatMap(({ s, at }) => boxesOf(kind, s).map((b, i) => button(key2, kind, s, at, b, i))));
    c.append(label, row);
    return c;
  }
  var nameAndTowns = (rows) => rows.map(([player, towns3]) => `${player}
${towns3}`).join("\n");
  function enemyChip(players, named) {
    const rows = players.map((p) => [p.name, p.towns.map((t) => t.name).filter((n) => !named.has(n)).join(", ")]).filter((r) => r[1]);
    if (!rows.length) return null;
    const st = import_playerTrack2.STATE_STYLE.enemy, c = document.createElement("div");
    c.className = "tnt_world_enemy";
    c.textContent = nameAndTowns(rows);
    c.dataset.tip = JSON.stringify(players.map((p) => [p.name, p.towns.map((t) => [t.name, t.level])]));
    import_tnt20.tnt.tooltip.bindToElement($(c), () => drag2 ? "" : import_tnt20.tnt.tooltip.enemyTownsTip(players), true);
    c.style.cssText = `max-width:160px;width:max-content;padding:0 6px;border:1px solid ${st.c};border-radius:8px;background:${st.bg};color:${st.c};font:bold 11px/13px Arial,sans-serif;text-align:center;white-space:pre-line;box-shadow:1px 1px 3px rgba(0,0,0,.4);`;
    return c;
  }
  function lift(tiles) {
    const boxed = tiles.filter((el) => el.querySelector(":scope > .tnt_world"));
    for (const el of tiles) {
      if (!boxed.includes(el) && el.dataset.tntZ !== void 0) {
        el.style.zIndex = el.dataset.tntZ;
        delete el.dataset.tntZ;
      }
    }
    const z = (el) => Number(el.dataset.tntZ ?? el.style.zIndex ?? 0) || Number(getComputedStyle(el).zIndex) || 0;
    const base = Math.max(0, ...tiles.map((el) => el.dataset.tntZ !== void 0 ? Number(el.dataset.tntZ) || 0 : z(el))) + 1;
    boxed.map((el) => ({ el, top: el.getBoundingClientRect().top })).sort((a, b) => a.top - b.top).forEach(({ el }, i) => {
      if (el.dataset.tntZ === void 0) el.dataset.tntZ = el.style.zIndex;
      if (el.style.zIndex !== String(base + i)) el.style.zIndex = String(base + i);
    });
  }
  function nameTowns() {
    const players = import_tnt20.tnt.data.storage.playerTracker?.players || {}, own = import_tnt20.tnt.ikariam.get.city.own();
    const names = option2("islandOwnerNames"), chips = import_tnt20.tnt.settings.get("islandChipLabels", false) === true;
    let open = /* @__PURE__ */ new Set();
    try {
      open = new Set((import_tnt20.tnt.ikariam.get.city.list() || []).map((c) => Number(c.id)));
    } catch (e) {
    }
    (0, import_islandView.labelTowns)((c) => {
      const mine = !!own[c.id];
      const rec = !mine && c.ownerName ? (0, import_playerTrack2.findRecord)(players, { id: c.ownerId, name: c.ownerName }) : null;
      const owner = names && !mine && c.ownerName ? c.ownerName : null;
      const color2 = owner && rec?.state === "enemy" ? import_playerTrack2.STATE_STYLE.enemy.c : null;
      if (!chips) return owner ? { owner, color: color2 } : null;
      const st = mine ? OWN : import_playerTrack2.STATE_STYLE[rec?.state] || import_playerTrack2.STATE_STYLE["?"];
      return { owner, color: color2, chip: { c: st.c, bg: st.bg, dot: mine || open.has(Number(c.id)) || Number(c.viewAble) > 0 } };
    });
  }
  function drawIsland() {
    if (!(0, import_islandView.isIslandView)()) return;
    forces = option2("islandArmyButtons") ? gather() : {};
    const stacks = Object.entries(forces).flatMap(([key2, list2]) => list2.map((s, at) => ({ key: key2, s, at })));
    nameTowns();
    const labels = (0, import_islandView.labelRects)();
    for (const { el, id, name } of (0, import_islandView.islandSpots)()) {
      const buttons2 = stacks.filter((x) => x.s.townId === id).sort((a, b) => (a.s.kind === "army" ? 0 : 1) - (b.s.kind === "army" ? 0 : 1)).flatMap(({ key: key2, s, at }) => boxesOf(s.kind, s).map((b, i) => button(key2, s.kind, s, at, b, i)));
      const sig = buttons2.map((b) => `${b.dataset.stack}.${b.dataset.box}.${b.dataset.tip}.${b.style.background}`).join("|");
      let box2 = el.querySelector(":scope > .tnt_world");
      if ((box2?.dataset.sig || "") !== sig) {
        removeBox(box2);
        box2 = null;
        if (!sig) continue;
        box2 = document.createElement("div");
        box2.className = "tnt_world";
        box2.dataset.sig = sig;
        box2.style.cssText = "position:absolute;left:0;top:0;display:flex;gap:2px;width:max-content;padding-bottom:11px;z-index:1000;";
        box2.append(...buttons2);
        ["mousedown", "mouseup", "click", "dblclick", "touchstart"].forEach((ev) => box2.addEventListener(ev, (e) => e.stopPropagation()));
        el.appendChild(box2);
      }
      if (box2?.matches(":hover")) {
        labels.push({ text: "", ...box2.getBoundingClientRect().toJSON() });
        continue;
      }
      if (box2) {
        place(box2, el, name, labels);
        (0, import_islandView.liftOverWonder)(box2);
      }
    }
  }
  function place(box2, el, name, labels) {
    const spot = el.getBoundingClientRect(), size = box2.getBoundingClientRect(), w = size.width, h = size.height;
    const mid = spot.left + spot.width / 2;
    const own = labels.filter((l) => l.text === name || (0, import_islandView.bareName)(l.text) === name || (0, import_islandView.bareName)(l.text).endsWith(` - ${name}`)).sort((a, b) => Math.hypot((a.left + a.right) / 2 - mid, a.top - spot.bottom) - Math.hypot((b.left + b.right) / 2 - mid, b.top - spot.bottom))[0] || { left: spot.left, right: spot.right, top: spot.bottom - 10, bottom: spot.bottom };
    const cx = (own.left + own.right) / 2;
    const at = (0, import_armyMap.freeSpot)({ w, h }, [
      { x: cx - w / 2, y: own.bottom + 1 },
      { x: mid - w / 2, y: spot.top - h },
      { x: own.right + 2, y: (own.top + own.bottom) / 2 - 13 },
      { x: own.left - w - 2, y: (own.top + own.bottom) / 2 - 13 },
      { x: cx - w / 2, y: own.bottom + 30 },
      { x: mid - w / 2, y: spot.top - h - 30 }
    ], labels);
    const k = el.offsetWidth ? spot.width / el.offsetWidth : 1;
    box2.style.left = `${(at.x - spot.left) / k}px`;
    box2.style.top = `${(at.y - spot.top) / k}px`;
    labels.push({ text: "", left: at.x, top: at.y, right: at.x + w, bottom: at.y + h });
  }
  function askUnits(x, y, kind, stack, box2, to, done) {
    unitPanel(x, y, {
      title: `${stack.name} \u2192 ${to.name}`,
      kind,
      units: box2.units,
      max: stack.units,
      send: (units) => {
        deployFrom(to.id, kind, { [stack.townId]: units }).then(done);
      }
    });
  }
  function offerTown(x, y, kind, from, townId, at, index, name) {
    const stack = forces[from]?.[at], box2 = stack && boxesOf(kind, stack)[index];
    if (!box2 || stack.townId === townId) return;
    let cities = [];
    try {
      cities = import_tnt20.tnt.ikariam.get.city.list() || [];
    } catch (e) {
    }
    const to = cities.find((c) => Number(c.id) === townId);
    if (!to && !import_tnt20.tnt.ikariam.get.city.own(townId)) {
      missionPanel(x, y, { kind, stack, box: box2, to: { id: townId, name }, done: drawIsland });
      return;
    }
    const own = !!import_tnt20.tnt.ikariam.get.city.own(townId);
    const why = !to ? "This town is not in your town list" : !own && !stack.own ? "Bring them home first" : null;
    if (why) menu(x, y, [{ label: why, off: true, run() {
    } }, { label: "Cancel", run() {
    } }]);
    else askUnits(x, y, kind, stack, box2, { id: townId, name: to.name }, drawIsland);
  }
  function draw() {
    if (!(0, import_worldView.isWorldView)()) return;
    forces = option2("worldArmyButtons") ? gather() : {};
    const enemies = option2("worldEnemyChips") ? (0, import_armyMap.enemiesByIsland)(Object.values(import_tnt20.tnt.data.storage.playerTracker?.players || {})) : {};
    for (const { el, key: key2 } of (0, import_worldView.worldTiles)()) {
      const towns3 = /* @__PURE__ */ new Map();
      (forces[key2] || []).forEach((s, at) => {
        if (!towns3.has(s.townId)) towns3.set(s.townId, []);
        towns3.get(s.townId).push({ s, at });
      });
      const here = enemies[key2] || [], hostile = new Map(here.flatMap((p) => p.towns.map((t) => [t.name, p.name])));
      const cards = [...towns3.values()].map((t) => card(key2, t, !t[0].s.own && hostile.get(t[0].s.name)));
      const chips = [enemyChip(here, new Set([...towns3.values()].map((t) => t[0].s.name)))].filter(Boolean);
      const sig = chips.map((c) => c.textContent + c.dataset.tip).join("/") + cards.map((c) => c.firstChild.style.color + c.textContent + [...c.querySelectorAll(".tnt_world_btn")].map((b) => `${b.dataset.stack}.${b.dataset.box}.${b.dataset.tip}.${b.style.background}`).join("|")).join("/");
      let box2 = el.querySelector(":scope > .tnt_world");
      if ((box2?.dataset.sig || "") === sig) continue;
      removeBox(box2);
      if (!sig) continue;
      box2 = document.createElement("div");
      box2.className = "tnt_world";
      box2.dataset.sig = sig;
      box2.style.cssText = "position:absolute;left:50%;bottom:calc(100% - 20px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;width:max-content;z-index:1000;";
      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:flex-end;gap:8px;";
      row.append(...cards);
      box2.append(...chips, ...cards.length ? [row] : []);
      ["mousedown", "mouseup", "click", "dblclick", "touchstart"].forEach((ev) => box2.addEventListener(ev, (e) => e.stopPropagation()));
      el.appendChild(box2);
    }
    lift((0, import_worldView.worldTiles)().map((t) => t.el));
  }
  function offer(x, y, kind, from, to, at, index) {
    const st = import_tnt20.tnt.data.storage;
    let cities = [];
    try {
      cities = import_tnt20.tnt.ikariam.get.city.list() || [];
    } catch (e) {
    }
    const xy = (s) => {
      const m = /(\d+)\s*:\s*(\d+)/.exec(String(s || ""));
      return m ? `${+m[1]}:${+m[2]}` : null;
    };
    const targets = cities.filter((c) => xy(st.city?.[c.id]?.cityIslandCoords || c.coords) === to);
    const stack = forces[from]?.[at], box2 = stack && boxesOf(kind, stack)[index];
    if (!box2) return;
    const n = unitTotal(box2.units).toLocaleString();
    const items = [{ label: `Move ${n} from ${stack.name} to ${to}`, off: true, run() {
    } }, null];
    if (!targets.length) items.push({ label: "None of your towns are on this island", off: true, run() {
    } });
    for (const c of targets) {
      const label = `${c.name}${c.own ? "" : " (abroad)"}`;
      const toForeign = !stack.own && !c.own;
      items.push({ label: toForeign ? `${label}: bring them home first` : label, off: toForeign || stack.townId === c.id, run: (e) => askUnits(e.clientX, e.clientY, kind, stack, box2, c, draw) });
    }
    menu(x, y, items);
  }
  var under = (e) => {
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const tile = hit?.closest?.("#worldmap div.islandTile");
    return tile ? (0, import_worldView.worldTiles)().find((t) => t.el === tile) || null : null;
  };
  var lit2 = null;
  var light2 = (el) => {
    if (lit2 === el) return;
    if (lit2) lit2.style.filter = "";
    lit2 = el;
    if (el) el.style.filter = "brightness(1.35)";
  };
  function end() {
    if (!drag2) return;
    drag2.ghost?.remove();
    drag2 = null;
    light2(null);
  }
  function bindDrag2() {
    document.addEventListener("pointerdown", (e) => {
      const b = e.button === 0 && e.target.closest?.(".tnt_world_btn");
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      end();
      drag2 = { stack: Number(b.dataset.stack), box: Number(b.dataset.box), from: b.dataset.island, kind: b.dataset.kind, button: b, x: e.clientX, y: e.clientY, ghost: null };
    }, true);
    document.addEventListener("pointermove", (e) => {
      if (!drag2) return;
      if (!drag2.ghost) {
        if (Math.abs(e.clientX - drag2.x) + Math.abs(e.clientY - drag2.y) < 4) return;
        drag2.ghost = drag2.button.cloneNode(true);
        import_tnt20.tnt.tooltip.hide();
        Object.assign(drag2.ghost.style, { position: "fixed", margin: "0", zIndex: "100000002", pointerEvents: "none" });
        document.body.appendChild(drag2.ghost);
      }
      drag2.ghost.style.left = `${e.clientX - 14}px`;
      drag2.ghost.style.top = `${e.clientY - 14}px`;
      if ((0, import_islandView.isIslandView)()) {
        const s = (0, import_islandView.nearestSpot)(e.clientX, e.clientY);
        light2(s ? s.el : null);
        return;
      }
      const t = under(e);
      light2(t && t.key !== drag2.from ? t.el : null);
    }, true);
    document.addEventListener("pointerup", (e) => {
      if (!drag2) return;
      const { from, kind, ghost, stack, box: box2 } = drag2, island = (0, import_islandView.isIslandView)(), t = ghost && !island ? under(e) : null;
      const spot = ghost && island ? (0, import_islandView.nearestSpot)(e.clientX, e.clientY) : null;
      end();
      if (spot) setTimeout(() => offerTown(e.clientX, e.clientY, kind, from, spot.id, stack, box2, spot.name), 0);
      if (t) setTimeout(() => offer(e.clientX, e.clientY, kind, from, t.key, stack, box2), 0);
    }, true);
    document.addEventListener("pointercancel", end, true);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") end();
    });
  }
  var worldArmiesModule = {
    id: "worldArmies",
    name: "Armies on the world view",
    init(ctx) {
      import_tnt20.tnt.debug?.probe?.("world armies: forces by island", () => (0, import_worldView.isWorldView)() ? forces : "open Show World");
      import_tnt20.tnt.debug?.probe?.("island view: town spots", () => (0, import_islandView.isIslandView)() ? (0, import_islandView.describeSpots)() : "open Show Island");
      import_tnt20.tnt.debug?.probe?.("island view: wonder", () => (0, import_islandView.isIslandView)() ? (0, import_islandView.describeWonder)() : "open Show Island");
      let observer3 = null;
      const start = (tries = 0) => {
        const island = (0, import_islandView.isIslandView)();
        if (!island && !(0, import_worldView.isWorldView)()) return;
        if (!(island ? (0, import_islandView.islandSpots)() : (0, import_worldView.worldTiles)()).length) {
          if (tries < 20) setTimeout(() => start(tries + 1), 500);
          return;
        }
        const redraw3 = island ? drawIsland : draw;
        bind2();
        bindDrag2();
        observer3 = island ? (0, import_islandView.watchIsland)(redraw3) : (0, import_worldView.watchWorld)(redraw3);
        redraw3();
        ctx.bus.on("ikariam:data.changed", () => redraw3());
        ctx.bus.on("ikariam:troops.seen", () => redraw3());
        ctx.bus.on("playerTracker:changed", () => redraw3());
      };
      start();
      this.destroy = () => {
        observer3?.disconnect();
        const tiles = (0, import_worldView.worldTiles)().map((t) => t.el);
        document.querySelectorAll(".tnt_world").forEach((x) => x.remove());
        lift(tiles);
      };
    }
  };
  import_tnt20.tnt.core.modules.register(worldArmiesModule);

  // src/modules/cityOrder/cityOrder.js
  var import_tnt21 = __toESM(require_tnt());
  var import_cityOrder = __toESM(require_cityOrder());
  var import_townGood3 = __toESM(require_townGood());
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
  var TRADEGOOD = { 1: "wine", 2: "marble", 3: "crystal", 4: "sulfur" };
  function ownCities() {
    const list2 = import_tnt21.tnt.ikariam?.get?.city?.list?.() || [];
    return list2.filter((c) => c.own).map((c) => ({ id: String(c.id), name: c.name, coords: c.coords, tradegood: c.tradegood }));
  }
  function otherTowns() {
    const out = /* @__PURE__ */ new Map();
    for (const c of import_tnt21.tnt.ikariam?.get?.city?.list?.() || []) {
      if (c.own || !c.name) continue;
      const m = /(\d+)\s*:\s*(\d+)/.exec(c.coords || "");
      const g = TRADEGOOD[c.tradegood] ? c.tradegood : m ? (0, import_townGood3.goodOfCoords)(import_tnt21.tnt.data?.storage, m[1], m[2]) : null;
      if (g) out.set((0, import_cityOrder.cleanName)(c.name), g);
    }
    return out;
  }
  var api = {
    // The game's own order of the own cities now (new ones last)
    order: () => (0, import_cityOrder.mergeOrder)(import_tnt21.tnt.ikariam?.get?.city?.order?.() || [], ownCities().map((c) => c.id)),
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
    for (const n of [el, ...el.querySelectorAll("[onclick], [data-city-id], [data-cityid], [data-destination]")].slice(0, 8)) {
      const oc = n.getAttribute("onclick");
      if (oc) hrefs.push(oc);
      for (const a of ["data-city-id", "data-cityid", "data-destination"]) {
        const v = n.getAttribute(a);
        if (v != null) attrs.push(v);
      }
    }
    if (el.tagName === "DIV") {
      const t = el.getAttribute("title");
      if (t) texts0.push(t);
    }
    const texts = texts0;
    if (el.tagName === "OPTION") texts.push(el.textContent);
    for (const n of el.querySelectorAll("a, td, span, div, b")) if (!n.firstElementChild) texts.push(n.textContent);
    if (!el.firstElementChild) texts.push(el.textContent);
    return { attrs, hrefs, texts };
  }
  var describe2 = (p) => `${p.tagName.toLowerCase()}${p.id ? "#" + p.id : ""}${p.className && typeof p.className === "string" ? "." + p.className.trim().split(/\s+/).join(".") : ""}` + (p.closest("[id]") && p.closest("[id]") !== p ? " in #" + p.closest("[id]").id : "");
  function cityList(parent, cities) {
    const entries = [...parent.children].filter((e) => e.matches(ENTRY_TAGS) && (e.tagName !== "DIV" || e.querySelectorAll("*").length < TILE_CAP));
    if (entries.length < 2) return null;
    if (!parent.classList.contains("worshiping") && entries.some((e) => /\b\d{1,2}\.\d{1,2}\.\d{4}\b/.test(e.textContent))) return null;
    const ids = entries.map((e) => (0, import_cityOrder.matchCity)(probeOf(e, cities), cities));
    if (ids.filter((i) => i === null).length >= ids.filter((i) => i !== null).length) return null;
    return { entries, ids };
  }
  function reorderParent(parent, cities, order) {
    const found = cityList(parent, cities);
    if (!found) return false;
    const { entries, ids } = found;
    const plan2 = (0, import_cityOrder.planList)(ids, order);
    if (!plan2) return false;
    const nodes = plan2.slots.map((i) => entries[i]);
    const classes = nodes.map((n) => SLOT_CLASSES.map((c) => n.classList.contains(c)));
    const markers = nodes.map((n) => {
      const m = document.createComment("tnt");
      parent.insertBefore(m, n);
      return m;
    });
    nodes.forEach((n) => parent.removeChild(n));
    plan2.sorted.forEach((srcIndex, k) => {
      const node = entries[srcIndex];
      SLOT_CLASSES.forEach((c, ci) => node.classList.toggle(c, classes[k][ci]));
      parent.insertBefore(node, markers[k]);
      parent.removeChild(markers[k]);
    });
    const d = describe2(parent);
    if (!state2.found.has(d)) {
      state2.found.add(d);
      import_tnt21.tnt.core.debug.log(`[TNT] cityOrder: reordered list ${d}`, 2);
    }
    return true;
  }
  function decorateOther(entry, others) {
    if (!others.size || entry.tagName === "OPTION") return;
    const leaves = [entry, ...entry.querySelectorAll("a, td, span, div, b, strong, p")].filter((n) => !n.firstElementChild && others.has((0, import_cityOrder.cleanName)(n.textContent)));
    const target = leaves[0];
    if (!target) return;
    const file = (0, import_townGood3.goodFile)(others.get((0, import_cityOrder.cleanName)(target.textContent)));
    if (!file) return;
    const text = [...target.childNodes].find((n) => n.nodeType === 3 && n.nodeValue.trim());
    const m = text && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text.nodeValue);
    if (m && m[2].trim()) {
      text.nodeValue = m[1];
      text.after(cityIcon(file), document.createTextNode(m[2]));
    } else target.insertBefore(cityIcon(file), target.firstChild);
  }
  function decorateParent(parent, cities) {
    const found = cityList(parent, cities);
    if (!found) return false;
    const mine = found.entries.filter((e, i) => found.ids[i] !== null);
    if (mine.every((e) => e.tagName === "TR" && e.querySelector("input.button, a.button, button"))) parent.classList.add("tntCompactRows");
    const byId = Object.fromEntries(cities.map((c) => [c.id, c]));
    const others = otherTowns();
    const current = String(import_tnt21.tnt.ikariam?.get?.city?.current?.()?.id ?? "");
    found.entries.forEach((entry, i) => {
      const c = byId[found.ids[i]];
      if (!c && found.ids[i] === null && !entry.querySelector(".tntCityIcon") && !entry.closest(NO_ICONS)) decorateOther(entry, others);
      if (c && entry.tagName !== "OPTION") entry.classList.toggle("tntCurrentCity", c.id === current && (0, import_cityOrder.cleanName)(entry.textContent).includes((0, import_cityOrder.cleanName)(c.name)));
      const good = c && TRADEGOOD[c.tradegood];
      if (!good || entry.querySelector(".tntCityIcon") || entry.closest(NO_ICONS)) return;
      const name = (0, import_cityOrder.cleanName)(c.name);
      const leaves = [entry, ...entry.querySelectorAll("a, td, span, div, b, strong, p")].filter((n) => !n.firstElementChild && (0, import_cityOrder.cleanName)(n.textContent) === name);
      const target = leaves[0];
      if (!target || target.tagName === "OPTION") return;
      const text = [...target.childNodes].find((n) => n.nodeType === 3 && n.nodeValue.trim());
      const m = text && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text.nodeValue);
      if (m && m[2].trim()) {
        text.nodeValue = m[1];
        text.after(cityIcon(good), document.createTextNode(m[2]));
      } else target.insertBefore(cityIcon(good), target.firstChild);
    });
    return true;
  }
  function decorateButtons(root, cities) {
    const byName = new Map(cities.map((c) => [(0, import_cityOrder.cleanName)(c.name), c])), others = otherTowns();
    const scope = root === document ? root : root.nodeType === 1 ? root.closest(".select_container") || root : null;
    if (!scope) return;
    scope.querySelectorAll(".dropDownButton a, .dropDownButton").forEach((a) => {
      if (a.firstElementChild && !a.firstElementChild.classList.contains("tntCityIcon")) return;
      if (a.querySelector(".tntCityIcon") || a.closest('[id^="tnt"], #tntOptionsView')) return;
      const nm = (0, import_cityOrder.cleanName)(a.textContent), c = byName.get(nm);
      const good = c ? TRADEGOOD[c.tradegood] : (0, import_townGood3.goodFile)(others.get(nm));
      if (!good) return;
      const text = [...a.childNodes].find((n) => n.nodeType === 3 && n.nodeValue.trim());
      const m = text && /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(text.nodeValue);
      if (m && m[2].trim()) {
        text.nodeValue = m[1];
        text.after(cityIcon(good), document.createTextNode(m[2]));
      } else a.insertBefore(cityIcon(good), a.firstChild);
    });
  }
  var TOWN_SCOPES = "#militaryAdvisor";
  var ISLAND_TEXT = /^\s*(.*\S)\s*\[\s*(\d+)\s*:\s*(\d+)\s*\]\s*$/;
  function iconBefore(textNode, good) {
    const prev = textNode.previousSibling;
    if (prev && prev.nodeType === 1 && prev.classList.contains("tntCityIcon")) return false;
    textNode.parentNode.insertBefore(cityIcon(good), textNode);
    return true;
  }
  function decorateTownNames(scope, known, storage) {
    if (!scope || scope.closest(SKIP_LISTS) || scope.closest(NO_ICONS)) return;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => n.nodeValue.trim().length > 1 && n.parentElement && !n.parentElement.closest("script, style, option, select, textarea, th, .tntCityIcon") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    for (const node of nodes) {
      const raw = node.nodeValue, isl = ISLAND_TEXT.exec(raw);
      let g = null;
      if (isl) g = (0, import_townGood3.goodOfCoords)(storage, isl[2], isl[3]);
      if (!g) {
        const t = (0, import_cityOrder.cleanName)(raw).toLowerCase();
        g = known.get(t) || null;
      }
      const tr = node.parentElement.closest("tr");
      if (!g && isl && tr) {
        const first = tr.querySelector("td");
        const t = first && (0, import_cityOrder.cleanName)(first.textContent).toLowerCase();
        g = t && known.get(t) || null;
      }
      const file = g && (0, import_townGood3.goodFile)(g);
      if (!file) continue;
      const m = /^(\s*\[\s*\d+\s*:\s*\d+\s*\]\s*)([\s\S]*)$/.exec(raw);
      if (m && m[2].trim()) {
        node.nodeValue = m[1];
        const rest = document.createTextNode(m[2]);
        node.after(rest);
        iconBefore(rest, file);
      } else iconBefore(node, file);
      if (isl && tr) {
        const first = tr.querySelector("td");
        const tn = first && !first.contains(node) && [...first.childNodes].find((c) => c.nodeType === 3 && c.nodeValue.trim());
        if (tn && !first.querySelector(".tntCityIcon")) iconBefore(tn, file);
      }
    }
  }
  function decorateTowns(roots) {
    if (typeof document === "undefined") return;
    const scopes = /* @__PURE__ */ new Set();
    for (const r of roots) {
      if (r === document) {
        const s = document.querySelector(TOWN_SCOPES);
        if (s) scopes.add(s);
      } else if (r.nodeType === 1) {
        const c = r.closest(TOWN_SCOPES);
        if (c) scopes.add(r);
        else r.querySelectorAll?.(TOWN_SCOPES).forEach((s) => scopes.add(s));
      }
    }
    if (!scopes.size) return;
    const storage = { ...import_tnt21.tnt.data?.storage, city: import_tnt21.tnt.ikariam?.get?.city?.own?.() || {} };
    const known = (0, import_townGood3.knownTownGoods)(storage, import_tnt21.tnt.ikariam?.get?.city?.list?.() || []);
    scopes.forEach((s) => {
      try {
        decorateTownNames(s, known, storage);
      } catch (e) {
        import_tnt21.tnt.core.debug.warn(`[TNT] cityOrder town names failed: ${e.message}`, 1);
      }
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
  function processParents(list2, cities, order, fullScan) {
    state2.busy = true;
    try {
      for (const p of list2) {
        if (!document.contains(p)) continue;
        if (p.closest(SKIP_LISTS) || p.querySelector(":scope > tr.avatar")) continue;
        if (fullScan && notList.get(p) === p.childElementCount) continue;
        try {
          if (!state2.dragging && !isOrderEditor(p)) reorderParent(p, cities, order);
          if (!decorateParent(p, cities) && fullScan) notList.set(p, p.childElementCount);
        } catch (e) {
          import_tnt21.tnt.core.debug.warn(`[TNT] cityOrder list failed: ${e.message}`, 1);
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
      import_tnt21.tnt.core.debug.warn(`[TNT] cityOrder buttons failed: ${e.message}`, 1);
    }
    try {
      decorateTowns(roots);
    } catch (e) {
      import_tnt21.tnt.core.debug.warn(`[TNT] cityOrder towns failed: ${e.message}`, 1);
    }
    const fullScan = roots.includes(document);
    queue.push({ list: collectParents(roots), fullScan });
    if (!pumping) {
      pumping = true;
      setTimeout(pump, 0);
    }
  }
  function startObserver() {
    const pending = /* @__PURE__ */ new Set();
    state2.observer = new MutationObserver((muts) => {
      if (state2.busy) return;
      for (const m of muts) m.addedNodes.forEach((n) => {
        if (n.nodeType === 1) pending.add(n);
        else if (n.nodeType === 3 && n.parentElement) pending.add(n.parentElement);
      });
      if (!pending.size || state2.timer) return;
      state2.timer = setTimeout(() => {
        state2.timer = null;
        const nodes = [...pending].filter((n) => document.contains(n));
        pending.clear();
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
      import_tnt21.tnt.cityOrder = api;
      const run = () => {
        try {
          applyTo(document);
        } catch (e) {
          import_tnt21.tnt.core.debug.warn(`[TNT] cityOrder failed: ${e.message}`, 1);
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
      delete import_tnt21.tnt.cityOrder;
    }
  };
  import_tnt21.tnt.core.modules.register(cityOrderModule);

  // src/modules/citySwitcher/citySwitcher.js
  var import_tnt22 = __toESM(require_tnt());
  var import_cityOrder2 = __toESM(require_cityOrder());
  import_tnt22.tnt.citySwitcher = {
    isActive: false,
    startCityId: null,
    visitedCities: [],
    awaiting: null,
    stepDelayMs: 1500,
    // pause between city switches (easy on the game's request limits)
    listening: false,
    endedAt: 0,
    // true while the round runs, and until the switch back home has had time to finish: TNT sends no requests of its own then
    busy() {
      return this.isActive || Date.now() - this.endedAt < 5e3;
    },
    start() {
      this.startCityId = (import_tnt22.tnt.ikariam.get.city.selected?.() ?? import_tnt22.tnt.ikariam.get.city.current()?.id)?.toString();
      if (!this.startCityId) {
        return;
      }
      this.isActive = true;
      this.visitedCities = [this.startCityId];
      import_tnt22.tnt.settings.set("citySwitcherActive", true);
      import_tnt22.tnt.settings.set("citySwitcherStartCity", this.startCityId);
      import_tnt22.tnt.settings.set("citySwitcherVisited", this.visitedCities);
      this.updateVisualProgress();
      setTimeout(() => {
        this.nextCity();
      }, 1500);
    },
    nextCity() {
      let list2 = null;
      try {
        list2 = import_tnt22.tnt.ikariam.get.city.list();
      } catch (e) {
      }
      const allCities = (0, import_cityOrder2.ownTownsFirst)((list2 || []).map((c) => String(c.id)), list2);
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
        import_tnt22.tnt.settings.set("citySwitcherVisited", this.visitedCities);
      }
      this.listen();
      this.awaiting = String(cityId);
      const started = import_tnt22.tnt.ikariam.do.city.switchTo(cityId);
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
      import_tnt22.tnt.core.bus.on("ikariam:city.changed", (e) => {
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
      this.endedAt = Date.now();
      this.awaiting = null;
      import_tnt22.tnt.ikariam.do.city.switchTo(this.startCityId);
      import_tnt22.tnt.settings.set("citySwitcherActive", false);
      this.restoreNormalVisualState();
    },
    updateVisualProgress() {
      if ($("#tnt_info_resources").is(":visible") && $("body").attr("id") === "city") {
        const resourceTable = import_tnt22.tnt.tableBuilder.buildTable("resources");
        $("#tnt_info_resources_content").html(resourceTable);
        const buildingTable = import_tnt22.tnt.tableBuilder.buildTable("buildings");
        $("#tnt_info_buildings_content").html(buildingTable);
        import_tnt22.tnt.tableBuilder.fillMilitaryTables();
      }
    },
    restoreNormalVisualState() {
      this.visitedCities = [];
      if ($("#tnt_info_resources").is(":visible") && $("body").attr("id") === "city") {
        const resourceTable = import_tnt22.tnt.tableBuilder.buildTable("resources");
        $("#tnt_info_resources_content").html(resourceTable);
        const buildingTable = import_tnt22.tnt.tableBuilder.buildTable("buildings");
        $("#tnt_info_buildings_content").html(buildingTable);
        import_tnt22.tnt.tableBuilder.fillMilitaryTables();
        import_tnt22.tnt.tableBuilder.attachEventHandlers();
      }
    },
    checkAndContinue() {
      const isActive = import_tnt22.tnt.settings.get("citySwitcherActive", false);
      if (isActive) {
        const visitedCities = import_tnt22.tnt.settings.get("citySwitcherVisited", []);
        if (visitedCities.length > 1) {
          this.isActive = true;
          this.startCityId = import_tnt22.tnt.settings.get("citySwitcherStartCity");
          this.visitedCities = visitedCities;
          this.updateVisualProgress();
          setTimeout(() => {
            this.nextCity();
          }, 100);
        } else {
          this.isActive = false;
          import_tnt22.tnt.settings.set("citySwitcherActive", false);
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

  // src/modules/tooltip/tooltip.js
  var import_townNames = __toESM(require_townNames());
  var import_godBonus = __toESM(require_godBonus());
  var import_templates2 = __toESM(require_templates());
  var import_tnt23 = __toESM(require_tnt());
  var import_buildings6 = __toESM(require_buildings());
  var import_tipPosition = __toESM(require_tipPosition());
  var import_icons4 = __toESM(require_icons());
  var import_incoming4 = __toESM(require_incoming());
  var import_mood3 = __toESM(require_mood());
  var import_cityFacts2 = __toESM(require_cityFacts());
  var import_tipFormat3 = __toESM(require_tipFormat());
  var import_resourceInfo4 = __toESM(require_resourceInfo());
  import_tnt23.tnt.tooltip = {
    // Initialize the tooltip system (ensure BubbleTips is ready)
    init() {
      if (typeof BubbleTips === "undefined" || typeof BubbleTips.bindBubbleTip !== "function") {
        import_tnt23.tnt.core.debug.log("[TNT] BubbleTips system is not available");
        return false;
      }
      if (!BubbleTips.bubbleNode || !BubbleTips.infoNode) {
        BubbleTips.init?.();
      }
      $(BubbleTips.bubbleNode).css("pointer-events", "");
      $(BubbleTips.infoNode).css("pointer-events", "");
      if (!BubbleTips._tntTooltipAutoFlip) {
        const originalBindBubbleTip = BubbleTips.bindBubbleTip.bind(BubbleTips);
        BubbleTips.bindBubbleTip = function(location2, type, html, n, target, minSize) {
          const result = originalBindBubbleTip(location2, type, html, n, target, minSize);
          $(BubbleTips.bubbleNode).css("pointer-events", type === 13 ? "none" : "");
          $(BubbleTips.infoNode).css("pointer-events", type === 13 ? "none" : "");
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
              const pos = (0, import_tipPosition.placeTip)({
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
      import_tnt23.tnt.core.debug.log("[TNT] BubbleTips system is available and initialized");
      return true;
    },
    // Static texts (building header, population header): the common layout with the text as a note.
    formatTemplateTooltip({ title, body }) {
      return (0, import_tipFormat3.tip)({ title, notes: body ? [body] : [] });
    },
    // numbers and units in the TNT tooltips: bold black
    bold(text) {
      return `<b style="color:#000 !important;">${text}</b>`;
    },
    // Header tooltip of a resource icon: what all own towns produce of it. One bar split into one colour per town,
    // and a legend (colour, town, per hour, per 24 h) in the same colours. No help text.
    productionTip(key2) {
      const names = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal Glass", sulfur: "Sulfur" };
      const prod = Object.values(towns()).filter((c) => c && c.isOwn !== false).map((c) => ({ c, f: (0, import_resourceInfo4.resourceFacts)(c, key2) })).filter((x) => x.f.perHour !== null && x.f.produced).sort((a, b) => b.f.perHour - a.f.perHour);
      if (key2 === "wine") return import_tnt23.tnt.tooltip.wineTip(names[key2]);
      if (!prod.length) return (0, import_tipFormat3.tip)({ title: `${names[key2]} - no production seen yet` });
      const totalH = prod.reduce((a, x) => a + x.f.perHour, 0), total24 = prod.reduce((a, x) => a + x.f.per24h, 0);
      const color2 = (i) => `hsl(${Math.round(i * 360 / prod.length + 200) % 360},55%,68%)`;
      const bold2 = (t) => `<b style="color:#000 !important;">${t}</b>`;
      const segs = prod.map(({ c, f }, i) => ({ n: f.perHour, color: color2(i), title: `${c.name}: ${(0, import_tipFormat3.fmt)(f.perHour)}/h` }));
      const tbl = import_tnt23.tnt.tooltip.legendTable(["City", "/h", "/24h"], [
        ...prod.map(({ c, f }, i) => ({ sw: color2(i), cells: [(0, import_icons4.cityLabel)(c), bold2((0, import_tipFormat3.fmt)(f.perHour)), bold2((0, import_tipFormat3.fmt)(f.per24h))] })),
        { sw: "transparent", total: true, cells: [bold2("Total"), bold2((0, import_tipFormat3.fmt)(totalH)), bold2((0, import_tipFormat3.fmt)(total24))] }
      ]);
      return (0, import_tipFormat3.tip)({ minWidth: 300, title: `${names[key2]} - ${prod.length} ${prod.length === 1 ? "city" : "cities"}`, tag: `${bold2(`+${(0, import_tipFormat3.fmt)(totalH)}/h`)}`, extraBars: [(0, import_tipFormat3.segBar)({ segs })], chipLines: [[tbl]] });
    },
    // Legend table of the production tooltips: first column left (swatch + name), the number columns right aligned so the figures line up.
    // head: column titles; rows: [{ cells: [html,...], sw: colour, total: bool }]
    // aligns (optional): per column 'left' or 'right' to override the default (first column left, the rest right)
    // stretch (optional): index of the column that takes all the free width (its progress bar then fills the space)
    legendTable(head, rows, aligns = [], stretch = -1) {
      const al = (i) => aligns[i] || (i ? "right" : "left");
      const td = (h, i) => `<td style="padding:1px 0 1px ${i ? 14 : 0}px;text-align:${al(i)};white-space:nowrap;font-variant-numeric:tabular-nums;${i === stretch ? "width:100%;" : ""}">${h}</td>`;
      const th = head.map((h, i) => `<td style="padding:0 0 1px ${i ? 14 : 0}px;text-align:${al(i)};font-size:10px;color:${import_tipFormat3.TIP_COLORS.mute};white-space:nowrap;">${h}</td>`).join("");
      const sw = (c) => `<span style="display:inline-block;width:10px;height:10px;margin-right:6px;border:1px solid rgba(0,0,0,.4);border-radius:2px;vertical-align:-1px;background:${c};"></span>`;
      const body = rows.map((r) => `<tr${r.total ? ` style="border-top:1px solid ${import_tipFormat3.TIP_COLORS.line};"` : ""}>${r.cells.map((c, i) => td(i ? c : (r.sw === null ? "" : sw(r.sw)) + c, i)).join("")}</tr>`).join("");
      return `<table style="border-collapse:collapse;width:100%;margin-top:2px;"><tr>${th}</tr>${body}</table>`;
    },
    // Wine header tooltip: production AND consumption (tavern wine spending, every own town uses wine whether it makes any or not).
    // Bar 1: production per town (colours), bar 2: what is consumed of it (red) and what is left (green); a deficit fills the bar red.
    // Rows: production, consumption (red), net per hour and per 24 h.
    wineTip(name) {
      const rows = Object.entries(towns()).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => {
        const f = (0, import_resourceInfo4.resourceFacts)(c, "wine");
        const prod = f.produced ? f.perHour : 0, cons = Number.isFinite(f.wineSpending) ? f.wineSpending : 0;
        const w = (0, import_cityFacts2.wineOutlook)(c, Date.now(), (() => {
          try {
            return (0, import_incoming4.cargoTotals)((0, import_incoming4.incomingTo)(import_tnt23.tnt.data.storage.movements, id, Date.now(), "wine")).wine || 0;
          } catch (e) {
            return 0;
          }
        })());
        return { c, prod, cons, net: prod - cons, hours: w ? w.coverHours : null };
      }).filter((r) => r.prod > 0 || r.cons > 0).sort((a, b) => b.prod - a.prod || b.cons - a.cons);
      if (!rows.length) return (0, import_tipFormat3.tip)({ title: `${name} - nothing seen yet` });
      const bold2 = (t, col) => `<b style="color:${col || "#000"} !important;">${t}</b>`;
      const sgn = (v) => (v < 0 ? "-" : "+") + (0, import_tipFormat3.fmt)(Math.abs(v));
      const netCol = (v) => v < 0 ? import_tipFormat3.TIP_COLORS.red : import_tipFormat3.TIP_COLORS.green;
      const producers = rows.filter((r) => r.prod > 0);
      const color2 = (i) => `hsl(${Math.round(i * 360 / producers.length + 200) % 360},55%,68%)`;
      const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
      const P = sum("prod"), C2 = sum("cons"), N = P - C2;
      const u = (t) => `<span style="font-size:10px;color:${import_tipFormat3.TIP_COLORS.mute};">${t}</span>`;
      const lasts = (r) => r.hours === void 0 ? "" : r.hours === null ? u("-") : bold2(`~${(0, import_resourceInfo4.formatDuration)(r.hours * 3600)}`, r.hours < 24 ? import_tipFormat3.TIP_COLORS.red : r.hours <= 168 ? import_tipFormat3.TIP_COLORS.amber : import_tipFormat3.TIP_COLORS.green);
      const cells = (r, strong) => [strong ? bold2(r.label) : r.label, r.prod ? bold2("+" + (0, import_tipFormat3.fmt)(r.prod)) : u("-"), r.cons ? bold2("-" + (0, import_tipFormat3.fmt)(r.cons), import_tipFormat3.TIP_COLORS.red) : u("0"), bold2(sgn(r.net), netCol(r.net)), bold2(sgn(r.net * 24), netCol(r.net)), lasts(r)];
      const prodBar = (0, import_tipFormat3.segBar)({ segs: producers.map((r, i) => ({ n: r.prod, color: color2(i), title: `${r.c.name}: ${(0, import_tipFormat3.fmt)(r.prod)}/h` })), label: "Production", right: `+${(0, import_tipFormat3.fmt)(P)}/h` });
      const useBar = (0, import_tipFormat3.segBar)({
        segs: C2 >= P ? [{ n: 1, color: "#ea6b62", title: "consumption" }] : [{ n: C2, color: "#ea6b62", title: `consumed ${(0, import_tipFormat3.fmt)(C2)}/h` }, { n: P - C2, color: "#7cc47c", title: `left ${(0, import_tipFormat3.fmt)(P - C2)}/h` }],
        label: `Used -${(0, import_tipFormat3.fmt)(C2)}/h`,
        right: `Net ${sgn(N)}/h`
      });
      const tbl = import_tnt23.tnt.tooltip.legendTable(["City", "prod /h", "used /h", "net /h", "net /24h", "lasts"], [
        ...rows.map((r) => ({ sw: producers.includes(r) ? color2(producers.indexOf(r)) : "rgba(120,120,120,.35)", cells: cells({ ...r, label: (0, import_icons4.cityLabel)(r.c) }) })),
        { sw: "transparent", total: true, cells: cells({ prod: P, cons: C2, net: N, label: "Total" }, true) }
      ]);
      return (0, import_tipFormat3.tip)({ minWidth: 470, title: `${name} - ${rows.length} ${rows.length === 1 ? "city" : "cities"}`, tag: bold2(`${sgn(N)}/h net`, netCol(N)), extraBars: [prodBar, useBar], chipLines: [[tbl]] });
    },
    // Tooltip of one resource number (one own city, one resource): stock against capacity as a bar, production, time to full.
    // The stock is what was seen last; "est" adds the production since then.
    resourceTip(city, key2, cityName3, resName, cityId) {
      const f = (0, import_resourceInfo4.resourceFacts)(city, key2);
      const pct2 = f.stock !== null && f.capacity ? Math.round(f.stock / f.capacity * 100) : null;
      const top = [];
      const lines = [[]];
      if (f.perHour === null) top.push((0, import_tipFormat3.chip)({ value: "production not seen yet", kind: "est" }));
      else if (!f.produced) {
      } else {
        if (f.secondsToFull !== null && f.secondsToFull < 14 * 86400) lines[0].push(f.secondsToFull <= 0 ? (0, import_tipFormat3.chip)({ label: "storage", value: "full", kind: "bad" }) : (0, import_tipFormat3.chip)({ label: (0, import_icons4.icon)("time", "full in"), value: `~${(0, import_resourceInfo4.formatDuration)(f.secondsToFull)}`, kind: "est" }));
      }
      if (f.wineSpending && !(key2 === "wine" && cityId && (0, import_cityFacts2.wineOutlook)(city)?.coverHours != null)) lines[0].push((0, import_tipFormat3.chip)({ label: "wine used", value: `-${(0, import_tipFormat3.fmt)(f.wineSpending)}`, unit: "/h", kind: "bad" }));
      const ex = import_tnt23.tnt.tooltip.resourceExtras(city, key2, f, cityId);
      const incSum = cityId ? (0, import_incoming4.cargoTotals)((0, import_incoming4.incomingTo)(import_tnt23.tnt.data.storage.movements, cityId, Date.now(), key2))[key2] || 0 : 0;
      let storeBar = null;
      if (pct2 !== null) {
        const fill2 = { ok: "#7cc47c", warn: "#f2c744", bad: "#ea6b62", info: "#8fb8e0" }[(0, import_tipFormat3.storageKind)(pct2)] || "#7cc47c";
        const known = f.stock, est = f.estimate !== null && f.seenAgo > 120 ? Math.round(f.estimate) : null;
        const base = est !== null ? est : known, tilde = est !== null ? "~" : "";
        const since = est !== null ? est - known : 0;
        const minW = f.capacity * 0.02, w = (n) => n > 0 ? Math.max(n, minW) : 0;
        const room = Math.max(0, f.capacity - Math.max(base, known)), inc = Math.min(incSum, room);
        const parts = [{ n: w(Math.min(known, base, f.capacity)), color: fill2, title: `last known ${(0, import_tipFormat3.fmt)(known)}` }];
        if (since !== 0) parts.push({ n: w(Math.abs(since)), color: since > 0 ? "#f2a23c" : "#ea6b62", title: since > 0 ? `made since: +${(0, import_tipFormat3.fmt)(since)}` : `used since: ${(0, import_tipFormat3.fmt)(since)}` });
        if (inc > 0) parts.push({ n: w(inc), color: "#b98a50", title: `on its way ${(0, import_tipFormat3.fmt)(incSum)}` });
        const used = parts.reduce((a, g) => a + g.n, 0);
        parts.push({ n: Math.max(0, f.capacity - used), color: "rgba(0,0,0,0)" });
        const right = incSum > 0 ? `${tilde}${(0, import_tipFormat3.fmt)(base)} \u2192 ${(0, import_tipFormat3.fmt)(base + incSum)} / ${(0, import_tipFormat3.fmt)(f.capacity)}` : `${tilde}${(0, import_tipFormat3.fmt)(base)} / ${(0, import_tipFormat3.fmt)(f.capacity)}`;
        storeBar = (0, import_tipFormat3.iconBar)((0, import_icons4.icon)("warehouse", "warehouse"), (0, import_tipFormat3.segBar)({ segs: parts, label: `Full ${pct2}%`, right }));
      }
      let prodFoot = "";
      if (f.produced && f.perHour !== null) {
        const peers = Object.entries(towns()).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id: String(id), h: (0, import_resourceInfo4.resourceFacts)(c, key2) })).filter((x) => x.h.produced && x.h.perHour !== null).sort((a, b) => b.h.perHour - a.h.perHour);
        const n = peers.length, me = peers.findIndex((x) => x.id === String(cityId));
        const sum = peers.reduce((a, x) => a + x.h.perHour, 0), avg = n ? sum / n : 0;
        const diff = avg ? Math.round((f.perHour / avg - 1) * 100) : 0;
        const max = Math.max(1, ...peers.map((x) => x.h.perHour));
        const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
        const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? import_tipFormat3.TIP_COLORS.red : diff > 0 ? import_tipFormat3.TIP_COLORS.green : import_tipFormat3.TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : "";
        prodFoot = `<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px;border-top:1px solid ${import_tipFormat3.TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">+${(0, import_tipFormat3.fmt)(f.perHour)}<span style="font-size:10px;color:${import_tipFormat3.TIP_COLORS.mute};"> /h</span> &nbsp;<span style="font-size:13px;">${(0, import_tipFormat3.fmt)(f.per24h)}</span><span style="font-size:10px;color:${import_tipFormat3.TIP_COLORS.mute};"> /24h</span></div><div style="font-size:10px;color:${import_tipFormat3.TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      }
      return (0, import_tipFormat3.tip)({
        minWidth: 340,
        // the warehouse bar text holds three numbers
        title: `${resName} \xB7 ${cityName3}`,
        tag: f.stock !== null && pct2 === null ? (0, import_tipFormat3.fmt)(f.stock) : "",
        // from the top: header, Transport, Production, bars, chips, the town's own production figures, age strip. The tooltip opens above the
        // cursor, so what matters most (bars, figures) sits at the bottom, next to the number being hovered.
        topLines: [...ex.frames, top],
        extraBars: storeBar || ex.safeBar ? [(0, import_tipFormat3.frame)("Warehouse", (storeBar || "") + (ex.safeBar || ""))] : [],
        lowerBars: ex.lowerBars.filter(Boolean),
        chipLines: [...lines, ...ex.chipLines],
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
      const city = town(cityId);
      const isl = import_tnt23.tnt.dataCollector.islandOfCity(cityId);
      if (!city || !isl) return null;
      const wood = which === "wood";
      const resKey = wood ? "wood" : import_resourceInfo4.TRADEGOOD_KEYS[isl.tradegoodType];
      const names = { wood: "Saw mill", wine: "Vineyard", marble: "Quarry", crystal: "Crystal mine", sulfur: "Sulfur pit" };
      const level = wood ? isl.woodLevel : isl.tradegoodLevel;
      const end2 = wood ? isl.woodUpgradeEnd : isl.tradegoodUpgradeEnd;
      const lvlKnown = Number.isFinite(level);
      const lines = [];
      let barSpec = null, footer = "", age;
      const endMs = Number.isFinite(end2) && end2 > 0 ? end2 > 1e12 ? end2 : end2 * 1e3 : 0;
      const upgrading = endMs > Date.now() && lvlKnown;
      const upFrame = [];
      if (upgrading) upFrame.push(`<div style="font-size:12px;margin:2px 0;"><b>Upgrading to ${level + 1}</b> <span style="color:#6b5d3c;">\xB7 ${(0, import_resourceInfo4.formatDuration)((endMs - Date.now()) / 1e3)} left</span></div>`);
      const mine = isl.mines?.[wood ? "wood" : "tradegood"];
      const cur = mine && mine.level === level;
      if (cur && mine.required !== null && mine.required !== void 0 && mine.required > 0) {
        const have = Number.isFinite(mine.available) ? mine.available : 0;
        const pct2 = Math.min(100, Math.round(have / mine.required * 100));
        barSpec = { pct: pct2, kind: "info", label: `Next lvl ${pct2}%`, right: `${(0, import_tipFormat3.fmt)(have)} / ${(0, import_tipFormat3.fmt)(mine.required)}` };
        const missingMat = mine.required - have;
        const wf = (0, import_resourceInfo4.resourceFacts)(city, "wood");
        const woodNow = wf.estimate !== null && wf.seenAgo > 120 ? Math.round(wf.estimate) : wf.stock;
        if (missingMat > 0 && Number.isFinite(woodNow) && woodNow >= missingMat) {
          barSpec = { ...barSpec, kind: "ok", glow: true, label: `Next lvl ${pct2}% \xB7 wood enough` };
          upFrame.push(`<div style="font-size:12px;margin:2px 0;color:#2a7a2a;font-weight:bold;">Donate ${(0, import_tipFormat3.fmt)(missingMat)} of your ${(0, import_tipFormat3.fmt)(woodNow)} wood to finish</div>`);
        }
      }
      const extraBars = [], lowerBars = [];
      const ownRow = cur ? (mine.players || []).find((p) => p.own && p.town === city.name && Number.isFinite(p.workers)) : null;
      const rawWorkers = (cur ? mine.towns?.[cityId]?.workers : null) ?? (cur && String(mine.cityId) === String(cityId) && Number.isFinite(mine.workers) ? mine.workers : ownRow ? ownRow.workers : null);
      const workersHere = Number.isFinite(rawWorkers) ? Math.round(rawWorkers) : null;
      const freeHere = Number.isFinite(Number(city.citizens)) && city.citizens !== null ? Math.floor(Number(city.citizens)) : null;
      const missing = cur ? [["workers", workersHere], ["free citizens", freeHere], ["max workers", mine.maxWorkers]].filter(([, v]) => !Number.isFinite(v)).map(([n]) => n) : [];
      const sameCity = true;
      if (cur && sameCity && !missing.length) {
        const emp = workersHere, free = freeHere;
        const max = import_tnt23.tnt.tooltip.mineMax(mine);
        const open = Math.max(0, Math.min(free, max - emp));
        const empColor = emp >= max - 1 ? "#7cc47c" : free <= 0 ? "#f2c744" : "#ea6b62";
        extraBars.push((0, import_tipFormat3.iconBar)((0, import_icons4.icon)("citizen", "workers"), (0, import_tipFormat3.segBar)({
          segs: [{ n: emp, color: empColor }, { n: open, color: "#f2c744" }, { n: Math.max(max, emp + free) - emp - open, color: "rgba(120,120,120,.35)" }],
          label: `Workers ${(0, import_tipFormat3.fmt)(emp)} / max ${(0, import_tipFormat3.fmt)(max)}`,
          right: `${(0, import_tipFormat3.fmt)(free)} free${max > emp + free ? ` \xB7 ${(0, import_tipFormat3.fmt)(max - emp - free)} short` : ""}`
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
          extraBars.push((0, import_tipFormat3.iconBar)((0, import_icons4.icon)("gold", "donated building material"), (0, import_tipFormat3.segBar)({
            segs: ordered.map((p, i) => ({ n: p.donated, color: p.own ? "#7cc47c" : reds[(i - 1 + 2) % 2], title: `${p.name}: ${(0, import_tipFormat3.fmt)(p.donated)}` })),
            label: `Donations: ${share}% of the island \xB7 #${rank2} of ${donors.length}`,
            right: `${(0, import_tipFormat3.fmt)(mineDon)} / ${(0, import_tipFormat3.fmt)(total)}`
          })));
        }
        const live = (0, import_godBonus.liveGodBonus)(towns(), import_tnt23.tnt.data.storage.shrine, cityId, wood ? "wood" : "tradegood");
        const liveGod = live?.pct;
        let bonusList = (mine.bonuses || []).map((b) => ({ ...b })), ratio = mine.ratio;
        if (Number.isFinite(liveGod) && (live.seenAt > (mine.seenAt || 0) || String(mine.cityId) !== String(cityId))) {
          const g = bonusList.find((b) => b.key === "god" || /^gods?\b/i.test(b.label));
          const old = g ? g.pct : 0;
          if (g) g.pct = liveGod;
          else if (liveGod > 0) bonusList.push({ label: "Gods", pct: liveGod, key: "god" });
          if (Number.isFinite(ratio)) ratio += (liveGod - old) / 100;
        }
        const rec = town(cityId), pb = rec?.productionBonus;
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
        const motEnd = Number(import_tnt23.tnt.data.storage.adVideo?.[wood ? "wood" : "tradegood"]?.endAt) / 1e3 || Number(mine.motivationEnd), motLeft = motEnd - Date.now() / 1e3;
        if (Number.isFinite(motLeft) && motLeft > 0) {
          const cb = bonusList.find((x) => x.key === "adVideo" && x.pct > 0);
          if (cb) cb.label = `${cb.label} (ends in ${(0, import_resourceInfo4.formatDuration)(motLeft)})`;
        }
        const isBase = (x) => /^(world|event)\b/i.test(x.label);
        const known = [["World", null, 0], ["Event bonus", null, 0], ["Premium Bonus", "premium", 1], ["Cinetheater", "adVideo", 1], ["Helios Tower", "helios", 1], ["Gods", "god", 3]];
        for (const [label, key2] of known) {
          const re = new RegExp("^" + label.split(" ")[0], "i");
          if (!bonusList.some((x) => key2 && x.key === key2 || re.test(x.label))) bonusList.push({ label, pct: 0, ...key2 ? { key: key2 } : {} });
        }
        const rank = (x) => isBase(x) ? /^world/i.test(x.label) ? 0 : 1 : x.key === "premium" ? 2 : x.key === "adVideo" ? 3 : x.key === "helios" ? 4 : x.key === "god" ? 6 : 5;
        bonusList.sort((x, y) => rank(x) - rank(y));
        const baseMul = 1 + bonusList.filter(isBase).reduce((n, x) => n + x.pct, 0) / 100, addMul = 1 + bonusList.filter((x) => !isBase(x)).reduce((n, x) => n + x.pct, 0) / 100;
        if (bonusList.some((x) => x.pct > 0)) ratio = baseMul * addMul;
        const parts = bonusList.filter((b) => b.pct > 0);
        if (parts.length) {
          const pal = ["#8fb8e0", "#e0b77a", "#a6d49a", "#d9a0c8", "#e6d27a", "#9ed0cf"];
          lowerBars.push((0, import_tipFormat3.iconBar)("", (0, import_tipFormat3.segBar)({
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
        html: (0, import_tipFormat3.tip)({
          title: `${names[resKey] || (wood ? "Saw mill" : "Luxury mine")} \xB7 ${lvlKnown ? `Lv ${level}` : "level ?"}`,
          tag: `${isl.name || "?"} ${city.cityIslandCoords ? city.cityIslandCoords.trim() : ""}`,
          topLines: barSpec || upFrame.length ? [...import_tnt23.tnt.tooltip.incomingHtml(cityId) ? [[import_tnt23.tnt.tooltip.incomingHtml(cityId)]] : [], [(0, import_tipFormat3.frame)(`Next level${Number.isFinite(level) ? " " + (level + 1) : ""}`, upFrame.join("") + (barSpec ? (0, import_tipFormat3.bar)(barSpec) : ""))]] : [],
          extraBars,
          lowerBars,
          chipLines: lines,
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
      import_tnt23.tnt.tooltip.bindToElement($el, html, true);
      $el.trigger($.Event("mouseover", { clientX: ev && ev.clientX, clientY: ev && ev.clientY }));
    },
    // Close the open hover tooltip (for an element that is about to be redrawn)
    hide() {
      if (typeof BubbleTips !== "undefined") BubbleTips.clear?.();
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
            return typeof h === "object" ? showHtml(element, ev, h.html, h.wide) : showHtml(element, ev, h);
          }
          return showHtml(element, ev, html);
        } catch (err) {
          import_tnt23.tnt.core.debug.warn("TNT: Tooltip bind failed: " + err, 2);
        }
      };
      const showHtml = (element, ev, html2, wideNow = wide) => {
        try {
          BubbleTips.clear?.();
          BubbleTips.init?.();
          $(BubbleTips.infoNode).css({ "z-index": "100000001", "display": "block", "pointer-events": "none" });
          $(BubbleTips.bubbleNode).css("pointer-events", "none");
          $(".tnt_wide_fix").css({ "max-width": "", "width": "", "min-width": "" }).removeClass("tnt_wide_fix");
          BubbleTips.bindBubbleTip(6, 13, html2, null, element, false);
          if (ev && BubbleTips.infotip && BubbleTips.infoNode) {
            const $tip = $(BubbleTips.infotip);
            const pos = (0, import_tipPosition.placeTip)({ x: ev.clientX, y: ev.clientY, w: $tip.outerWidth(), h: $tip.outerHeight(), vw: $(window).width(), vh: $(window).height(), prev: null });
            $(BubbleTips.infoNode).css({ top: pos.top + $(window).scrollTop() + "px", left: pos.left + $(document).scrollLeft() + "px" });
          }
          if (wideNow) {
            const widen = () => {
              const $w = $(BubbleTips.infoNode).find(".tnt_tip_wide");
              if (!$w.length) return;
              $w.parentsUntil($(BubbleTips.infoNode).parent()).addClass("tnt_wide_fix").css({ "max-width": "none", "width": "auto", "min-width": "0" });
            };
            widen();
            setTimeout(widen, 0);
          }
        } catch (err) {
          import_tnt23.tnt.core.debug.warn("TNT: Tooltip bind failed: " + err, 2);
        }
      };
      const hideTooltip = () => {
        BubbleTips.clear?.();
        $(BubbleTips.bubbleNode).css("pointer-events", "");
        $(BubbleTips.infoNode).css("pointer-events", "");
      };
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
      const city = town(cityId) || {};
      const icons = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
      const c = import_tnt23.tnt.tableBuilder.nextCostInfo(cityId, b);
      if (!c) return null;
      const mute2 = "#6b5d3c", red = import_tipFormat3.TIP_COLORS.red;
      let missingKnown = [], needsMove = false, maxWait = 0;
      const td = (v, st = "") => `<td style="text-align:right;white-space:nowrap;padding:0 0 0 12px;${st}">${v}</td>`;
      const th2 = (v) => `<td style="text-align:right;white-space:nowrap;padding:0 0 1px 12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:${mute2};">${v}</td>`;
      const rows = c.items.map((i) => {
        const have = Number.isFinite(city[i.resource]) ? city[i.resource] : null;
        const need = i.value;
        const miss = need !== null && have !== null ? Math.max(0, need - have) : 0;
        let waitCell = "", haveCell;
        const bar5 = (gp, bp, left, right, title, op = 0) => `<span title="${title}" style="position:relative;display:inline-block;width:130px;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#ea6b62;overflow:hidden;vertical-align:middle;"><span style="position:absolute;left:0;top:0;bottom:0;width:${gp}%;background:#7cc47c;"></span><span style="position:absolute;left:${gp}%;top:0;bottom:0;width:${bp}%;background:#b98a4e;"></span><span style="position:absolute;left:${gp + bp}%;top:0;bottom:0;width:${op}%;background:#f0a030;"></span><span style="position:absolute;left:4px;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${left}</span><span style="position:absolute;right:4px;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${right}</span></span>`;
        if (need === null || have === null) haveCell = `<span style="color:${mute2};">${have === null ? "?" : (0, import_tipFormat3.fmt)(have)}</span>`;
        else if (miss <= 0) haveCell = bar5(100, 0, (0, import_tipFormat3.fmt)(have), "ok", "Have enough");
        else {
          const ps = (0, import_resourceInfo4.productionPerSecond)(city, i.resource);
          const coming = (0, import_incoming4.cargoTotals)((0, import_incoming4.incomingTo)(import_tnt23.tnt.data.storage.movements, cityId, Date.now(), i.resource))[i.resource] || 0;
          const gp = Math.round(have / need * 100), bp = Math.min(100 - gp, Math.round(Math.min(coming, miss) / need * 100));
          const hrs = import_tnt23.tnt.settings.get("tooltipProduceHours", 24);
          const made = ps > 0 ? Math.min(ps * hrs * 3600, miss - Math.min(coming, miss)) : 0;
          const op = Math.min(100 - gp - bp, Math.round(made / need * 100));
          haveCell = bar5(gp, bp, (0, import_tipFormat3.fmt)(have), `-${(0, import_tipFormat3.fmt)(miss)}`, `Green: have ${(0, import_tipFormat3.fmt)(have)}. Brown: ${(0, import_tipFormat3.fmt)(coming)} on its way. Orange: ${(0, import_tipFormat3.fmt)(made)} produced in ${hrs}h. Red: the rest, still missing`, op);
          const routes = (0, import_incoming4.routesWithEstimates)(import_tnt23.tnt.data.storage.fleetRoutes?.routes, import_tnt23.tnt.data.storage.movements?.fleets, towns()).routes;
          let guess = false;
          const onWay2 = (0, import_incoming4.incomingTo)(import_tnt23.tnt.data.storage.movements, cityId, Date.now(), i.resource).map((f) => {
            if (!f.loading) return f;
            const jr = routes && routes[(0, import_incoming4.routeKey)(f)];
            if (!jr) {
              guess = true;
              return f;
            }
            return { ...f, arriveAt: f.arriveAt + jr * 1e3 };
          });
          const rdy = (0, import_incoming4.readyIn)(miss, ps, onWay2, i.resource);
          if (rdy) {
            maxWait = Math.max(maxWait, rdy.sec);
            waitCell = (rdy.byTransport ? (0, import_icons4.icon)("ship", "by transport") + " " : "") + (guess && rdy.byTransport ? "&ge; " : "") + (0, import_resourceInfo4.formatDuration)(rdy.sec);
          } else needsMove = true;
          missingKnown.push(i.resource);
        }
        return `<tr><td style="padding:0;width:20px;">${import_tnt23.tnt.dataCollector.getIcon(icons[i.resource])}</td>${td(need === null ? "?" : (0, import_tipFormat3.fmt)(need), "font-weight:bold;")}${td(haveCell)}${td(waitCell, `color:${mute2};`)}</tr>`;
      }).join("");
      const lb = (c2, inner, t) => `<span title="${t}" style="display:inline-block;margin-left:5px;white-space:nowrap;"><span style="display:inline-block;width:9px;height:9px;background:${c2};border:1px solid rgba(0,0,0,.4);vertical-align:middle;margin-right:2px;"></span>${inner}</span>`;
      const legend = lb("#7cc47c", '<span style="color:#2a7a2a;font-weight:bold;">&#10003;</span>', "Have") + lb("#b98a4e", (0, import_icons4.icon)("ship", "on its way"), "On its way (transporters)") + lb("#f0a030", (0, import_icons4.icon)("citizen", "produced"), "Produced by the town within the hours set in Options") + lb("#ea6b62", "<b>?</b>", "Still missing");
      const head = `<tr><td></td>${th2("Cost")}${th2(legend)}${th2("Wait")}</tr>`;
      const sum = !missingKnown.length ? `<span style="color:#2a7a2a;font-weight:bold;">Affordable now</span>` : needsMove ? `<span style="color:${red};font-weight:bold;">Needs goods from other towns</span>` : `<span style="color:#b06a00;font-weight:bold;">Affordable in ~${(0, import_resourceInfo4.formatDuration)(maxWait)}</span>`;
      const html = (0, import_tipFormat3.frame)(`Next level ${c.level}${c.time ? ` \xB7 ${c.time}` : ""}`, `<table style="border-collapse:collapse;font-size:12px;width:100%;">${head}${rows}</table><div style="font-size:11px;margin-top:3px;">${sum}${c.approx ? `<span style="color:${mute2};"> \xB7 ~ cost scaled from another city</span>` : ""}</div>`);
      return { html };
    },
    // Bind a template tooltip to an element, filling in calculated values for resources/buildings
    bindTemplateTooltip($el, section, key2, context = "header") {
      if (!$el || $el.length === 0) return;
      if (section === "cityinfo") {
        const html = import_tnt23.tnt.tooltip.cityInfoTip($el);
        if (html) import_tnt23.tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "resource" && context === "header" && ["population", "citizens", "militaryUnits", "navy"].includes(key2)) {
        const html = import_tnt23.tnt.tooltip.groupTip(key2);
        if (html) import_tnt23.tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "mine" && context === "header") {
        const html = import_tnt23.tnt.tooltip.minesHeaderTip(key2);
        if (html) import_tnt23.tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "building" && context === "header") {
        const html = import_tnt23.tnt.tooltip.buildingHeaderTip(key2);
        if (html) import_tnt23.tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      const replaceAll = (template4, replacements) => {
        let out = template4;
        Object.entries(replacements).forEach(([k, v]) => {
          out = out.split(`{${k}}`).join(v || "");
        });
        return out;
      };
      const template3 = TNT_TOOLTIP_TEMPLATES?.[section]?.[context]?.[key2] || TNT_TOOLTIP_TEMPLATES?.[section]?.[context]?.default || TNT_TOOLTIP_TEMPLATES?.[section]?.[key2] || TNT_TOOLTIP_TEMPLATES?.[key2];
      if (!template3) {
        import_tnt23.tnt.core.debug.log(`[TNT] No tooltip template found for section="${section}", context="${context}", key="${key2}"`, 2);
        return;
      }
      const fillTemplate = (tpl, replacements = {}) => {
        const titleText = tpl.title ? replaceAll(tpl.title, replacements) : "";
        const bodyText2 = tpl.body ? replaceAll(tpl.body, replacements) : "";
        return { title: titleText, body: bodyText2 };
      };
      if (section === "resource" && context === "header" && import_resourceInfo4.RESOURCE_KEYS.includes(key2)) {
        const html = import_tnt23.tnt.tooltip.productionTip(key2);
        if (html) import_tnt23.tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "resource") {
        const $row = $el.closest("tr");
        const cityId = $el.data("city-id") || ($row.length ? $row.data("city-id") : null);
        if (!cityId) return;
        const storeCity = town(cityId);
        const allCities = (0, import_townNames.townNames)();
        const cityName3 = (0, import_icons4.cityLabel)(storeCity || allCities?.[cityId] || {}, storeCity?.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`);
        const names = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal Glass", sulfur: "Sulfur" };
        let html;
        if (context === "cell" && import_resourceInfo4.RESOURCE_KEYS.includes(key2) && storeCity) {
          html = import_tnt23.tnt.tooltip.resourceTip(storeCity, key2, key2 === "wood" ? import_tnt23.tnt.dataCollector.getIcon(0) + " " + (0, import_icons4.cityLabel)(storeCity || {}, storeCity?.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`, true) : cityName3, names[key2], cityId);
        } else if (import_resourceInfo4.RESOURCE_KEYS.includes(key2)) {
          const p1 = import_tnt23.tnt.utils.calculateProduction(cityId, 1)[key2], p24 = import_tnt23.tnt.utils.calculateProduction(cityId, 24)[key2];
          html = (0, import_tipFormat3.tip)({ title: `${names[key2]} \xB7 ${cityName3}`, chipLines: [[(0, import_tipFormat3.chip)({ label: "prod", value: `+${p1}`, unit: "/h" }), (0, import_tipFormat3.chip)({ label: "24h", value: p24 })]], notes: [template3.body] });
        } else {
          const value = storeCity?.[key2];
          html = (0, import_tipFormat3.tip)({ title: `${template3.title ? replaceAll(template3.title, {}) : key2}${context === "cell" ? ` \xB7 ${cityName3}` : ""}`, tag: context === "cell" && value !== void 0 ? (0, import_tipFormat3.fmt)(value) : "", notes: context === "cell" ? [] : [template3.body] });
        }
        import_tnt23.tnt.tooltip.bindToElement($el, html, true);
        return;
      }
      if (section === "mine") {
        const cityId = $el.data("city-id") || $el.closest("tr").data("city-id");
        const info = import_tnt23.tnt.tooltip.mineInfo(cityId, key2);
        if (!info) return;
        import_tnt23.tnt.tooltip.bindToElement($el, info.html, true);
        return;
      }
      if (section === "building") {
        const cityId = $el.data("city-id") || $el.closest("tr").data("city-id");
        const def = import_buildings6.TNT_BUILDING_DEFINITIONS.find((d) => d.key === key2) || { name: key2 };
        const maxedLvl = import_tnt23.tnt.settings.getMaxedLvl(key2);
        const defaultMaxedLvl = def.maxedLvl || 0;
        let totalLevel = 0;
        Object.values(towns()).forEach((city2) => {
          if (!city2.buildings) return;
          if (key2 === "palaceOrColony") {
            const palace = city2.buildings.palace || [];
            const colony = city2.buildings.palaceColony || [];
            totalLevel += palace.reduce((sum, b) => sum + (b.level || 0), 0);
            totalLevel += colony.reduce((sum, b) => sum + (b.level || 0), 0);
          } else {
            const arr = city2.buildings[key2] || [];
            totalLevel += arr.reduce((sum, b) => sum + (b.level || 0), 0);
          }
        });
        const allCities = (0, import_townNames.townNames)();
        const city = town(cityId) || {};
        const cityName3 = (0, import_icons4.cityLabel)(city.name ? city : allCities?.[cityId] || city, city.cityName || allCities?.[cityId]?.cityName || `City ${cityId}`);
        let levelSum = 0;
        let levelText = "", levelNote = "", status = null, cellBlocks = [], thBars = [], thTop = [], thFoot = "";
        if (context === "cell") {
          let levels = [];
          if (key2 === "palaceOrColony") {
            levels = (city.buildings?.palace || []).concat(city.buildings?.palaceColony || []);
          } else {
            levels = city.buildings?.[key2] || [];
          }
          levelSum = levels.reduce((sum, b) => sum + (b.level || 0), 0);
          const costBlock = (b) => import_tnt23.tnt.tooltip.nextCostFrame(cityId, b);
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
              const n = lvlOf(b) + 1 + (b.underConstruction ? 1 : 0);
              if (!groups.has(n)) groups.set(n, []);
              groups.get(n).push(b);
            });
            [...groups.entries()].sort((x, y) => x[0] - y[0]).forEach(([, list2]) => blocks.push(list2.map(costBlock).find(Boolean) || null));
          }
          cellBlocks = blocks.filter(Boolean);
          const bqItems = Array.isArray(city.buildQueue?.items) ? city.buildQueue.items : [];
          levels.filter((b) => !b.underConstruction && !import_tnt23.tnt.tooltip.nextCostFrame(cityId, b)).forEach((b) => {
            const q = bqItems.filter((x) => String(x.position) === String(b.position) && (x.level == null || x.level > lvlOf(b))).map((x) => x.level).filter((n) => n != null).sort((x, y) => y - x)[0];
            const inQueue = bqItems.some((x) => String(x.position) === String(b.position) && (x.level == null || x.level > lvlOf(b)));
            const msg = (inQueue ? `Waiting in the building queue${q ? ` (to level ${q})` : ""}. ` : "") + `Cost of level ${(q || lvlOf(b)) + 1} not seen yet: open this building once in the game.`;
            cellBlocks.push({ html: (0, import_tipFormat3.frame)(levels.length > 1 ? `Next level #${b.position}` : "Next level", `<div style="font-size:11px;color:#6b5d3c;">${msg}</div>`) });
          });
          const upFrames = levels.filter((b) => b.underConstruction).map((b) => {
            var _a;
            const to = lvlOf(b) + 1, now = Date.now();
            const end2 = Number.isFinite(b.completedAt) && b.completedAt > 0 ? b.completedAt > 1e12 ? b.completedAt : b.completedAt * 1e3 : city.constructionEnd > 0 ? city.constructionEnd : 0;
            const sk = `${cityId}:${b.position}:${to}`, seen = (_a = import_tnt23.tnt.data.storage).upgradeSeen || (_a.upgradeSeen = {});
            if (end2 && !seen[sk]) {
              seen[sk] = { first: now, end: end2 };
              for (const k of Object.keys(seen)) if (seen[k].end < now - 864e5) delete seen[k];
            }
            const first = city.constructionStart > 0 && city.constructionStart < end2 ? city.constructionStart : seen[sk]?.first || now, total = end2 > first ? end2 - first : 0, left = end2 > now ? (end2 - now) / 1e3 : 0;
            const label = `To level ${to}`;
            const body = end2 ? (0, import_tipFormat3.segBar)({ segs: [{ n: Math.max(0, total - (end2 - now)) || 1e-3, color: "#b98a4e", title: "done" }, { n: Math.max(0, end2 - now), color: "rgba(0,0,0,0)", title: "left" }], label, right: left > 0 ? `${(0, import_resourceInfo4.formatDuration)(left)} left` : "done" }) + `<div style="font-size:10.5px;color:#6b5d3c;">ready ${new Date(end2).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}</div>` : (0, import_tipFormat3.segBar)({ segs: [{ n: 1, color: "#b98a4e", title: "under construction" }], label, right: "time unknown" });
            return { up: true, html: (0, import_tipFormat3.frame)(levels.length > 1 ? `Upgrading #${b.position}` : "Upgrading", body) };
          });
          const queueFrames = levels.map((b) => {
            const lv = lvlOf(b) + (b.underConstruction ? 1 : 0);
            const waiting = bqItems.filter((x) => String(x.position) === String(b.position) && Number.isFinite(x.level) && x.level > lv).map((x) => x.level).filter((n, i, a) => a.indexOf(n) === i).sort((x, y) => x - y);
            if (!waiting.length) return null;
            const top = waiting[waiting.length - 1];
            return { up: true, html: (0, import_tipFormat3.frame)(levels.length > 1 ? `In queue #${b.position}` : "In queue", `<div style="font-size:11.5px;">Level ${waiting.join(", ")} <span style="color:#6b5d3c;">(${waiting.length} waiting)</span></div><div style="font-size:10.5px;color:#6b5d3c;">${lvlOf(b)}${b.underConstruction ? ` \u2192 ${lv} (building)` : ""} \u2192 ${top} when the queue is done</div>`) };
          }).filter(Boolean);
          cellBlocks = [...upFrames, ...queueFrames, ...cellBlocks];
          const th = key2 === "townHall" ? city.townHall || (Number.isFinite(city.tavern?.growth) ? {} : null) : null;
          if (key2 === "townHall" && th || key2 === "palaceOrColony") {
            const tb = import_tnt23.tnt.tooltip.townFrameBody(cityId);
            if (tb) thTop.push([(0, import_tipFormat3.frame)("Town", tb)]);
          }
          const upgr = levels.find((b) => b.underConstruction);
          status = upgr ? null : levels.some((b) => b.upgradable) ? { text: "upgradable", kind: "good" } : null;
        }
        const replacements = {
          cityName: cityName3,
          buildingName: key2 === "palaceOrColony" ? "Palace / Governor's Residence" : def.name || key2,
          levelSum: String(levelSum),
          levelText,
          totalLevel: String(totalLevel),
          maxedLvl: String(maxedLvl),
          defaultMaxedLvl: String(defaultMaxedLvl)
        };
        const display2 = fillTemplate(template3, replacements);
        if (context === "cell") {
          const html = (0, import_tipFormat3.tip)({
            title: `${replacements.buildingName}${levelText}`,
            tag: status ? status.text : "",
            tagKind: status ? status.kind : void 0,
            notes: [levelNote],
            // the specialty frame of the building (worship, facts, workshop, transports) goes LOWEST: the lower, the closer to the pointer and the more important
            topLines: [...cellBlocks.filter((bl) => bl.up).map((bl) => [bl.html]), ...(cellBlocks.length || key2 === "townHall" || key2 === "palaceOrColony") && import_tnt23.tnt.tooltip.incomingHtml(cityId) ? [[import_tnt23.tnt.tooltip.incomingHtml(cityId)]] : [], ...cellBlocks.filter((bl) => !bl.up).map((bl) => [bl.html]), ...thTop, ...["temple", "blackMarket", "branchOffice", "embassy"].includes(key2) ? [[import_tnt23.tnt.tooltip.factsHtml(cityId, key2)]] : [], ...key2 === "shrineOfOlympus" ? [[import_tnt23.tnt.tooltip.shrineHtml(cityId)]] : [], ...key2 === "workshop" ? [[import_tnt23.tnt.tooltip.workshopHtml()]] : [], ...key2 === "tavern" ? [[import_tnt23.tnt.tooltip.tavernHtml(cityId)]] : [], ...key2 === "museum" ? [[import_tnt23.tnt.tooltip.museumHtml(cityId)]] : [], ...key2 === "warehouse" ? [[import_tnt23.tnt.tooltip.warehouseHtml(cityId)]] : [], ...key2 === "academy" ? [[import_tnt23.tnt.tooltip.academyHtml(cityId)]] : [], ...key2 === "barracks" || key2 === "shipyard" ? [[import_tnt23.tnt.tooltip.productionHtml(cityId, key2 === "shipyard" ? "fleet" : "army")]] : []],
            extraBars: thBars,
            footer: thFoot,
            minWidth: thTop.length || cellBlocks.length ? 300 : 230,
            chipLines: []
          });
          import_tnt23.tnt.tooltip.bindToElement($el, html, true);
          return;
        }
        import_tnt23.tnt.tooltip.bindToElement($el, import_tnt23.tnt.tooltip.formatTemplateTooltip(display2));
        return;
      }
      const display = import_tnt23.tnt.tooltip.formatTemplateTooltip(template3);
      import_tnt23.tnt.tooltip.bindToElement($el, display);
    },
    // Attach tooltips to elements with class 'tnt_tooltip_target'
    attachTooltips() {
      if (!import_tnt23.tnt.tooltip.init()) {
        import_tnt23.tnt.core.debug.log("TNT: BubbleTips not available", 2);
        return;
      }
      if (BubbleTips.bubbleNode) {
        $(BubbleTips.bubbleNode).css("z-index", "100000001");
      }
      if (BubbleTips.infoNode) {
        $(BubbleTips.infoNode).css("z-index", "100000001");
      }
      const $containers = $(".tnt_tooltip_target");
      import_tnt23.tnt.core.debug.log(`[TNT] Adding tooltips to ${$containers.length} elements`, 3);
      $containers.each(function() {
        const $container = $(this);
        const section = $container.data("tooltip-section") || ($container.data("resource") ? "resource" : $container.data("building-type") ? "building" : null);
        const context = $container.data("tooltip-context") || "header";
        const key2 = $container.data("resource") || $container.data("building-type") || $container.data("mine") || $container.data("cityinfo");
        if (!section || !key2) return;
        const isCell = section === "resource" || section === "mine" || section === "cityinfo";
        if (isCell) $container.find("img, b, span").css("pointer-events", "none");
        const $bindTargets = isCell ? $container : $container.add($container.find("a, img"));
        $bindTargets.each(function() {
          const $one = $(this);
          import_tnt23.tnt.tooltip.bindToElement($one, () => {
            let got = null;
            const real = import_tnt23.tnt.tooltip.bindToElement;
            import_tnt23.tnt.tooltip.bindToElement = (el, h, w = false) => {
              got = { html: h, wide: w };
            };
            try {
              import_tnt23.tnt.tooltip.bindTemplateTooltip($one, section, key2, context);
            } finally {
              import_tnt23.tnt.tooltip.bindToElement = real;
            }
            if (!got || !got.html) return null;
            const html = typeof got.html === "function" ? got.html() : got.html;
            return html ? { html, wide: got.wide } : null;
          }, true);
        });
      });
    },
    // NOT USED: Create a simple tooltip on an element - Kept for now
    // Types: 10 = success (green), 11 = info (yellow), 12 = error (red), 13 = hover tooltip
    create(element, text, type = 13) {
      if (!this.init()) {
        import_tnt23.tnt.core.debug.warn("TNT: BubbleTips not available, cannot create tooltip", 3);
        return false;
      }
      try {
        BubbleTips.bindBubbleTip(6, type, text, null, element, false);
        return true;
      } catch (e) {
        import_tnt23.tnt.core.debug.error("TNT: Error creating tooltip: " + e.message, 1);
        return false;
      }
    }
  };

  // src/modules/tooltip/cellTips.js
  var import_tnt24 = __toESM(require_tnt());
  var import_buildings7 = __toESM(require_buildings());
  var import_units6 = __toESM(require_units());
  var import_unitAvailability2 = __toESM(require_unitAvailability());
  var import_damage3 = __toESM(require_damage());
  var import_research = __toESM(require_research());
  var import_researchPlan = __toESM(require_researchPlan());
  var import_unitStats3 = __toESM(require_unitStats());
  var import_icons5 = __toESM(require_icons());
  var import_townGood4 = __toESM(require_townGood());
  var import_buildingInfo2 = __toESM(require_buildingInfo());
  var import_mood4 = __toESM(require_mood());
  var import_tipFormat4 = __toESM(require_tipFormat());
  var import_resourceInfo5 = __toESM(require_resourceInfo());
  var import_cityFacts3 = __toESM(require_cityFacts());
  var import_unitAvailability3 = __toESM(require_unitAvailability());
  var import_incoming5 = __toESM(require_incoming());
  var import_growth = __toESM(require_growth());
  var import_troopView6 = __toESM(require_troopView());
  var import_trainingQueue4 = __toESM(require_trainingQueue());
  var import_fullForce5 = __toESM(require_fullForce());
  var import_battleSim = __toESM(require_battleSim());
  var escHtml = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function unitListTip({ kind, place: place2, box: box2, topLines, note }) {
    const defs = kind === "army" ? import_units6.TNT_ARMY_UNITS : import_units6.TNT_FLEET_UNITS, missing = box2.missing || {};
    const rows = defs.map((u) => ({ u, n: parseInt(box2.units[u.code]) || 0, miss: missing[u.code] || 0 })).filter((r) => r.n > 0 || r.miss > 0).sort((a, b) => b.n - a.n);
    const total = rows.reduce((a, r) => a + r.n, 0), types = rows.filter((r) => r.n > 0), short = rows.some((r) => r.miss > 0);
    const segs = types.map((r, i) => ({ n: r.n, color: color(i, types.length), title: `${r.u.name} ${(0, import_tipFormat4.fmt)(r.n)}` }));
    const tbl = import_tnt24.tnt.tooltip.legendTable(["", "Count", short ? "Missing" : "Share"], rows.map((r) => ({ sw: null, cells: [`${spriteIcon(r.u)}${r.u.name}`, bold((0, import_tipFormat4.fmt)(r.n)), short ? r.miss ? bold((0, import_tipFormat4.fmt)(r.miss), import_tipFormat4.TIP_COLORS.red) : "" : `${Math.round(r.n / total * 100)}%`] })));
    const name = kind === "army" ? "army" : "navy";
    const state3 = box2.full ? `full ${name}` : box2.extra ? "outside the full set" : box2.ratio !== void 0 ? `${Math.floor(box2.ratio * 100)}% of a full ${name}` : "";
    return (0, import_tipFormat4.tip)({
      minWidth: 240,
      title: `${kind === "army" ? "Army" : "Navy"} \xB7 ${place2}`,
      titleSub: state3,
      tag: (0, import_tipFormat4.fmt)(total),
      topLines,
      extraBars: [(0, import_tipFormat4.segBar)({ segs, label: `${types.length} type${types.length === 1 ? "" : "s"}`, right: (0, import_tipFormat4.fmt)(total) })],
      chipLines: [totalChips((0, import_damage3.groupTotals)(box2.units), kind), [tbl]],
      notes: note ? [note] : []
    });
  }
  var RES_INDEX2 = { wood: 0, wine: 1, marble: 2, crystal: 3, sulfur: 4 };
  var RES_NAME2 = { wood: "Wood", wine: "Wine", marble: "Marble", crystal: "Crystal Glass", sulfur: "Sulfur" };
  var GREEN = "#7cc47c";
  var RED = "#ea6b62";
  var YELLOW = "#f2c744";
  var BLUE = "#8fb8e0";
  var PURPLE = "#b79ad6";
  var ORANGE = "#f0a35e";
  var GREY = "rgba(120,120,120,.35)";
  var bold = (t, col) => `<b style="color:${col || "#000"} !important;">${t}</b>`;
  var ic = (i) => import_tnt24.tnt.dataCollector.getIcon(i);
  var wineOf = (city) => {
    try {
      const id = Object.keys(towns()).find((k) => town(k) === city);
      return id ? (0, import_incoming5.cargoTotals)((0, import_incoming5.incomingTo)(import_tnt24.tnt.data.storage.movements, id, Date.now(), "wine")).wine || 0 : 0;
    } catch (e) {
      return 0;
    }
  };
  var wineRunwayBar = (w) => (0, import_tipFormat4.iconBar)(ic(1), (0, import_tipFormat4.zoneBar)({ pct: w.coverHours / 24 / 14 * 100, zones: [{ to: 100 / 14, color: "#ea6b62" }, { to: 50, color: "#f2a23c" }, { to: 100, color: "#7cc47c" }], label: `~${(0, import_resourceInfo5.formatDuration)(w.coverHours * 3600)}`, right: `use -${(0, import_tipFormat4.fmt)(Math.round(w.use))} /h` }));
  var RIOTER = "//gf2.geo.gfsrv.net/cdnda/a148e2641e3bf773c1cbc98735e8af.png";
  var riotRow = () => `<div style="display:flex;align-items:center;gap:6px;"><span style="display:inline-block;width:70px;height:70px;background:url(${RIOTER}) 0 0 no-repeat;animation:2s steps(16) infinite protester_ani32steps;"></span><b style="font-size:15px;color:#b00;">No wine served</b></div>`;
  var wineRow = (city, w) => w && w.coverHours !== null ? wineRunwayBar(w) : city.wineSpending === 0 && (0, import_unitAvailability3.buildingLevel)(city, "tavern") > 0 ? riotRow() : "";
  var sciOf = (c) => {
    const v = c.townHall?.scientists;
    return Number.isFinite(v) && v !== null ? v : null;
  };
  var HELM_ICON = '<span style="display:inline-block;width:9px;height:17px;vertical-align:middle;margin-right:3px;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>';
  var optOn = (key2) => {
    try {
      return import_tnt24.tnt.settings.get(key2, true) !== false;
    } catch (e) {
      return true;
    }
  };
  var mute = (t) => `<span style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};">${t}</span>`;
  var ownCities2 = () => {
    const list2 = Object.entries(towns()).filter(([, c]) => c && c.isOwn !== false).map(([id, c]) => ({ id, c }));
    let order = [];
    try {
      order = (import_tnt24.tnt.ikariam?.get?.city?.order?.() || []).map(String);
    } catch (e) {
    }
    const rank = (x) => {
      const i = order.indexOf(String(x.id));
      return i < 0 ? 9999 : i;
    };
    return list2.map((x, n) => ({ x, n })).sort((a, b) => rank(a.x) - rank(b.x) || a.n - b.n).map((o) => o.x);
  };
  var color = (i, n) => `hsl(${Math.round(i * 360 / n + 200) % 360},55%,68%)`;
  var RES_LABEL = { wood: "wood", wine: "wine", marble: "marble", crystal: "crystal", sulfur: "sulphur" };
  var GOLD_ICON = (0, import_icons5.icon)("gold");
  var resIcon = (k) => k in RES_INDEX2 ? ic(RES_INDEX2[k]) : "";
  var costChips = (cost, prefix) => {
    const chips = Object.entries(cost || {}).filter(([, v]) => v > 0).map(([k, v]) => (0, import_tipFormat4.chip)({ label: resIcon(k) || RES_LABEL[k] || k, value: (0, import_tipFormat4.fmt)(v) }));
    return chips.length && prefix ? [mute(prefix), ...chips] : chips;
  };
  var upkeepFactor = (kind) => {
    const d = import_tnt24.tnt.data.storage.upkeepDiscount;
    return d && Number.isFinite(d[kind]) ? 1 - d[kind] / 100 : null;
  };
  var upkeepAfter = (raw, kind) => {
    const f = upkeepFactor(kind);
    return f === null ? raw : raw * f;
  };
  var upkeepUnit = (kind) => upkeepFactor(kind) === null ? "/h upkeep (before research)" : "/h upkeep";
  var SHIP_ICON = (0, import_icons5.icon)("ship", "transport load");
  var totalChips = (t, kind) => [(0, import_tipFormat4.chip)({ label: "hit points", value: (0, import_tipFormat4.fmt)(t.hp) }), (0, import_tipFormat4.chip)({ label: "max damage", value: (0, import_tipFormat4.fmt)(t.damage) }), (0, import_tipFormat4.chip)({ label: GOLD_ICON, value: (0, import_tipFormat4.fmt)(Math.round(upkeepAfter(t.upkeep, kind))), unit: upkeepUnit(kind) }), (0, import_tipFormat4.chip)({ label: ic("citizens"), value: (0, import_tipFormat4.fmt)(t.citizens), unit: "inhabitants" }), ...t.load ? [(0, import_tipFormat4.chip)({ label: SHIP_ICON, value: (0, import_tipFormat4.fmt)(t.load), unit: "load" })] : []];
  var workshopLine = (code) => {
    const w = import_tnt24.tnt.data.storage.workshop;
    if (!w) return [];
    const out = [];
    if (code in (w.damage || {})) out.push((0, import_tipFormat4.chip)({ label: "workshop damage", value: `+${w.damage[code]}` }));
    if (code in (w.armor || {})) out.push((0, import_tipFormat4.chip)({ label: "workshop armour", value: `+${w.armor[code]}` }));
    return out;
  };
  var kindColor = (k) => k === "bad" ? import_tipFormat4.TIP_COLORS.red : k === "good" ? import_tipFormat4.TIP_COLORS.green : k === "est" ? import_tipFormat4.TIP_COLORS.amber : void 0;
  function spriteIcon(u, h = 20) {
    if (!u?.sprite) return `<span style="display:inline-block;width:${h}px;"></span>`;
    const s = h / u.sprite.h, w = Math.round(u.sprite.w * s);
    return `<span title="${u.name}" style="display:inline-block;width:${w}px;height:${h}px;overflow:hidden;vertical-align:middle;margin-right:5px;"><span style="display:block;width:${u.sprite.w}px;height:${u.sprite.h}px;background:url(${u.sprite.url}) ${u.sprite.x}px ${u.sprite.y}px no-repeat;transform:scale(${s});transform-origin:0 0;"></span></span>`;
  }
  function transportIcon(freighter) {
    return `<span style="display:inline-block;width:28px;margin-right:5px;vertical-align:middle;text-align:center;">${(0, import_icons5.icon)(freighter ? "freighter" : "ship", freighter ? "freighter" : "merchant ship")}</span>`;
  }
  var ageSec = (city) => Number.isFinite(city?.lastUpdate) ? (Date.now() - city.lastUpdate) / 1e3 : void 0;
  var happinessAge = (id, city) => {
    const at = import_tnt24.tnt.ikariam.get.city.happiness?.(id)?.observedAt;
    return at ? (Date.now() - at) / 1e3 : ageSec(city);
  };
  function townIncome(cityId) {
    const isl = import_tnt24.tnt.dataCollector.islandOfCity(cityId);
    const seen = ["wood", "tradegood"].map((k) => isl?.mines?.[k]?.towns?.[cityId]).filter((t) => t && Number.isFinite(t.income)).sort((a, b) => b.seenAt - a.seenAt)[0];
    return seen ? seen.income : null;
  }
  var incomeChip = (v) => v === null ? null : (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("gold", "town income") + " town", value: `${v >= 0 ? "+" : "-"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`, unit: "/h", kind: v >= 0 ? "good" : "bad" });
  function goldShareBar(cityId) {
    const ok = Number.isFinite;
    const net = import_tnt24.tnt.dataCollector.cityNetGold(cityId);
    if (!ok(net) || net <= 0) return null;
    const nets = ownCities2().map(({ id }) => import_tnt24.tnt.dataCollector.cityNetGold(id)).filter(ok);
    const all = nets.reduce((a, v) => a + v, 0);
    if (nets.length < 2 || all <= 0) return null;
    const sg = (v) => `${v < 0 ? "-" : "+"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`;
    return (0, import_tipFormat4.iconBar)((0, import_icons5.icon)("gold", "gold"), (0, import_tipFormat4.segBar)({ segs: [{ n: net, color: "#f2c744", title: `this town ${sg(net)}` }, { n: Math.max(0, all - net), color: "rgba(0,0,0,0)" }], label: "Share of all towns", right: `${sg(net)} of ${sg(all)} (${Math.round(net / all * 100)}%)` }));
  }
  function mineWorkers(cityId) {
    const isl = import_tnt24.tnt.dataCollector.islandOfCity(cityId);
    const one = (kind, level) => {
      const m = isl?.mines?.[kind];
      if (!m || m.level !== level) return null;
      const w = m.towns?.[cityId]?.workers;
      return Number.isFinite(w) ? { workers: Math.round(w), max: import_tnt24.tnt.tooltip.mineMax(m) } : null;
    };
    return { isl, wood: one("wood", isl?.woodLevel), lux: one("tradegood", isl?.tradegoodLevel) };
  }
  function productionBlock(cityId, kind, label = null) {
    const rec = import_tnt24.tnt.data.storage.training?.[cityId]?.[kind], now = Date.now();
    const batches = (rec?.batches || []).filter((b) => b.endAt > now).sort((a, b) => a.endAt - b.endAt);
    if (!batches.length) return null;
    const defs = kind === "fleet" ? import_units6.TNT_FLEET_UNITS : import_units6.TNT_ARMY_UNITS;
    const when2 = (t) => {
      const d = new Date(t), hm = d.toTimeString().slice(0, 5);
      return d.toDateString() === new Date(now).toDateString() ? hm : `${d.getDate()}.${d.getMonth() + 1}. ${hm}`;
    };
    const rows = batches.map((b, i) => {
      const units = Object.entries(b.units || {}).map(([code, n]) => {
        const u = defs.find((x) => x.code === code);
        return `${u ? spriteIcon(u) : ""}${bold((0, import_tipFormat4.fmt)(n))}`;
      }).join(" ");
      const p = b.startAt && b.endAt > b.startAt ? Math.max(0, Math.min(1, (now - b.startAt) / (b.endAt - b.startAt))) * 100 : null;
      const track2 = p === null ? "" : `<span title="${Math.round(p)}% done" style="position:relative;display:inline-block;width:70px;height:8px;vertical-align:middle;margin:0 6px;background:#e8e2cc;"><span style="position:absolute;left:0;width:${p}%;top:0;bottom:0;background:#7cc47c;"></span><span style="position:absolute;left:${p}%;top:-1px;bottom:-1px;width:2px;margin-left:${p >= 100 ? -2 : p <= 0 ? 0 : -1}px;background:#000;"></span></span>`;
      return { sw: null, cells: [`${i === 0 ? "now" : "queued"}`, units, `${track2}${bold("~" + (0, import_resourceInfo5.formatDuration)((b.endAt - now) / 1e3), import_tipFormat4.TIP_COLORS.blue)}`, `<span style="color:${import_tipFormat4.TIP_COLORS.mute};">${when2(b.endAt)}</span>`] };
    });
    const all = (0, import_trainingQueue4.pendingUnits)(batches, now), total = Object.values(all.units).reduce((a, n) => a + n, 0);
    const last2 = batches[batches.length - 1].endAt;
    const tbl = import_tnt24.tnt.tooltip.legendTable(["", "Units", "Time left", "Done at"], rows);
    return { html: (0, import_tipFormat4.frame)(`${label || (kind === "fleet" ? "Navy" : "Army") + " production"} \xB7 ${(0, import_tipFormat4.fmt)(total)} in ${batches.length} ${batches.length === 1 ? "batch" : "batches"}`, `${tbl}<div style="margin-top:2px;font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};">all done in ~${(0, import_resourceInfo5.formatDuration)((last2 - now) / 1e3)} (${when2(last2)})</div>`), total };
  }
  function incomingBlock(cityId, key2 = null, force = false, troopsOnly = false) {
    var _a;
    const mv = import_tnt24.tnt.data.storage.movements, now = Date.now();
    const own = troopsOnly ? [] : (0, import_incoming5.incomingTo)(mv, cityId, now, key2, town(cityId)?.cityName || town(cityId)?.name || null);
    const have = new Set(own.map((f) => f.eventId).filter(Boolean));
    const fleets = own.concat(key2 ? [] : (0, import_troopView6.troopsTo)(import_tnt24.tnt.data.storage.troopMoves, cityId, now).filter((f) => !have.has(f.eventId))).filter((f) => !troopsOnly || f.troops).sort((a, b) => a.arriveAt - b.arriveAt);
    if (!fleets.length) return null;
    const moveKind = (f) => f.troops && f.warShips > 0 && !(f.soldiers > 0) ? "fleet" : "army";
    const focusKind = troopsOnly === "fleet" ? "fleet" : "army";
    if (troopsOnly) fleets.sort((a, b) => (moveKind(a) === focusKind) - (moveKind(b) === focusKind) || a.arriveAt - b.arriveAt);
    const mixed = !!troopsOnly && new Set(fleets.map(moveKind)).size > 1;
    const firstFocus = mixed ? fleets.findIndex((f) => moveKind(f) === focusKind) : -1;
    const HELM = '<span style="display:inline-block;width:9px;height:17px;vertical-align:middle;margin-right:2px;background:url(/cdn/all/both/ikipedia/helm.png) no-repeat left top;background-size:contain;mix-blend-mode:multiply;"></span>';
    const unitPic = (u) => {
      const url = (0, import_troopView6.unitIconUrl)(u.css);
      return url ? `<img src="${url}" alt="" title="${u.css}" style="height:18px;width:auto;vertical-align:middle;margin-right:1px;" onerror="this.remove()">` : "";
    };
    const focus = troopsOnly === "fleet" ? "fleet" : "army";
    const unitsHtml = (list2) => list2.map((u) => `${unitPic(u) || HELM}${bold((0, import_tipFormat4.fmt)(u.n))}`).join(" ");
    const cargoOf = (f) => {
      if (!f.troops) return goods(f.cargo);
      if (!f.unitList?.length) return `${HELM}${bold((0, import_tipFormat4.fmt)(f.units?.count || 0))}`;
      const ships = f.unitList.filter((u) => String(u.css).startsWith("ship_")), men = f.unitList.filter((u) => !String(u.css).startsWith("ship_"));
      if (!ships.length || !men.length) return unitsHtml(f.unitList);
      const [top, bottom] = focus === "fleet" ? [men, ships] : [ships, men];
      return `<div>${unitsHtml(top)}</div><div style="border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};margin-top:2px;padding-top:2px;">${unitsHtml(bottom)}</div>`;
    };
    const goods = (cargo) => (key2 ? [key2] : import_resourceInfo5.RESOURCE_KEYS).filter((k) => cargo[k] > 0).map((k) => `${resIcon(k)}${bold((0, import_tipFormat4.fmt)(cargo[k]))}`).join(" ");
    const routes = (0, import_incoming5.routesWithEstimates)(import_tnt24.tnt.data.storage.fleetRoutes?.routes, import_tnt24.tnt.data.storage.movements?.fleets, towns()).routes;
    const TRACK_W = 96, GRAD = "linear-gradient(90deg,#f2a23c,#7cc47c)";
    const loadSeen = (_a = import_tnt24.tnt.data.storage).fleetLoad || (_a.fleetLoad = {});
    const eta = (f, t) => {
      if (f.troops) {
        const box3 = (inner, text3, title2) => `<span title="${title2}" style="position:relative;display:block;margin-left:14px;min-width:${TRACK_W}px;text-align:right;">${inner}<span style="position:relative;padding-right:3px;">${text3}</span></span>`;
        const seg2 = (c, l, w, extra = "") => w > 0 ? `<span style="position:absolute;left:${l}%;width:${w}%;top:1px;bottom:1px;background:${c};${extra}"></span>` : "";
        const mark = (p) => `<span style="position:absolute;left:${p}%;top:0;bottom:0;width:2px;margin-left:${p >= 100 ? -2 : p <= 0 ? 0 : -1}px;background:#000;"></span>`;
        const left = (0, import_resourceInfo5.formatDuration)(Math.max(0, f.arriveAt - t) / 1e3);
        if (f.loading) {
          const loadEnd = f.loadEndsAt || f.arriveAt, journey = Math.max(0, f.arriveAt - loadEnd), from = Math.min(f.firstSeen || t, t), total3 = Math.max(1, loadEnd - from + journey);
          const text3 = bold(journey > 0 ? `${f.journeyEst ? "\u2248" : "~"}${left}` : `after loading ~${(0, import_resourceInfo5.formatDuration)(Math.max(0, loadEnd - t) / 1e3)}`, import_tipFormat4.TIP_COLORS.blue);
          const redW2 = (loadEnd - from) / total3 * 100, p = Math.max(0, Math.min(100, (t - from) / total3 * 100));
          return box3(seg2("#ea6b62", 0, redW2) + seg2("#7cc47c", redW2, 100 - redW2, journey > 0 ? "" : "opacity:.25;") + mark(p), text3, `loading until ${new Date(loadEnd).toTimeString().slice(0, 5)}${journey > 0 ? `, then ${f.journeyEst ? "about " : ""}${(0, import_resourceInfo5.formatDuration)(journey / 1e3)} at sea${f.journeyEst ? " (ESTIMATE from the distance and earlier trips, this route was never timed)" : ""}` : ", journey time of this route not learned yet"}`);
        }
        const text2 = bold(`~${left}`, import_tipFormat4.TIP_COLORS.blue);
        if (f.startAt && f.arriveAt > f.startAt && f.startEst) {
          const p = Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))) * 100;
          return box3(seg2("repeating-linear-gradient(135deg,#9fd49f 0 4px,#c9e6c9 4px 8px)", 0, p) + seg2("#e8e2cc", p, 100 - p) + mark(p), bold(`\u2248${left}`, import_tipFormat4.TIP_COLORS.blue), `ESTIMATE: journey about ${(0, import_resourceInfo5.formatDuration)((f.arriveAt - f.startAt) / 1e3)} from the distance and earlier trips (this route was never timed), ${Math.round(p)}% done`);
        }
        if (f.startAt && f.arriveAt > f.startAt) {
          const p = Math.max(0, Math.min(1, (t - f.startAt) / (f.arriveAt - f.startAt))) * 100;
          return box3(seg2("#7cc47c", 0, p) + seg2("#e8e2cc", p, 100 - p) + mark(p), text2, `journey ${(0, import_resourceInfo5.formatDuration)((f.arriveAt - f.startAt) / 1e3)}, ${Math.round(p)}% done`);
        }
        if (f.firstSeen && f.arriveAt > f.firstSeen) {
          const p = Math.max(0, Math.min(1, (t - f.firstSeen) / (f.arriveAt - f.firstSeen))) * 100;
          return box3(seg2("repeating-linear-gradient(135deg,#9fd49f 0 4px,#c9e6c9 4px 8px)", 0, p) + seg2("#e8e2cc", p, 100 - p) + mark(p), text2, `departure not seen: the bar counts from the first sight (${(0, import_resourceInfo5.formatDuration)((t - f.firstSeen) / 1e3)} ago), the real trip is longer`);
        }
        return text2;
      }
      const jr = routes && routes[(0, import_incoming5.routeKey)(f)];
      const text = bold(f.loading ? jr ? `~${(0, import_resourceInfo5.formatDuration)((f.arriveAt - t) / 1e3 + jr)}` : `after loading ~${(0, import_resourceInfo5.formatDuration)((f.arriveAt - t) / 1e3)}` : `~${(0, import_resourceInfo5.formatDuration)((f.arriveAt - t) / 1e3)}`, import_tipFormat4.TIP_COLORS.blue);
      const loadSec = f.loading ? Math.max(0, (f.arriveAt - t) / 1e3) : 0;
      if (f.eventId && f.loading) loadSeen[f.eventId] = Math.max(loadSeen[f.eventId] || 0, Math.round(loadSec));
      const lt = f.eventId && loadSeen[f.eventId] || 0;
      if (!f.loading && !jr) return text;
      const box2 = (inner, title2) => `<span title="${title2}" style="position:relative;display:block;margin-left:14px;min-width:${TRACK_W}px;text-align:right;">${inner}<span style="position:relative;padding-right:3px;">${text}</span></span>`;
      const seg = (c, l, w) => w > 0 ? `<span style="position:absolute;left:${l}%;width:${w}%;top:1px;bottom:1px;background:${c};"></span>` : "";
      const total2 = lt + (jr || 0);
      if (!(total2 > 0)) return text;
      const here = f.loading ? lt - loadSec : lt + ((0, import_incoming5.journeyProgress)(f, routes, t) ?? 0) * jr;
      const redW = lt / total2 * 100, pos = Math.max(0, Math.min(100, here / total2 * 100));
      const marker = `<span style="position:absolute;left:${pos}%;top:0;bottom:0;width:2px;margin-left:${pos >= 100 ? -2 : pos <= 0 ? 0 : -1}px;background:#000;"></span>`;
      const title = `${lt ? `loading ${(0, import_resourceInfo5.formatDuration)(lt)}` : "loading time not seen"}${jr ? `, then ${(0, import_resourceInfo5.formatDuration)(jr)} at sea` : ", journey time of this route not learned yet"}`;
      return box2(seg("#ea6b62", 0, redW) + seg("#7cc47c", redW, 100 - redW) + marker, title);
    };
    const rows = fleets.map((f, i) => ({ sw: null, total: i === firstFocus, cells: [cargoOf(f), mute(`${f.returning ? "\u2190 " : ""}${f.other?.name ? (0, import_icons5.cityLabel)({ name: f.other.name, producedTradegood: (0, import_townGood4.goodOfTownId)({ ...import_tnt24.tnt.data.storage, city: import_tnt24.tnt.ikariam.get.city.own() }, f.other) }) : "?"}`), eta(f, now)] }));
    const goodsFleets = fleets.filter((f) => !f.troops), troopFleets = fleets.filter((f) => f.troops);
    const total = (0, import_incoming5.cargoTotals)(goodsFleets);
    const totalLine = fleets.length > 1 ? `<div style="display:flex;justify-content:space-between;gap:10px;border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};margin-top:2px;padding-top:1px;white-space:nowrap;"><span>${[goodsFleets.length ? goods(total) : "", troopFleets.length ? `${HELM}${bold((0, import_tipFormat4.fmt)(troopFleets.reduce((a, f) => a + (f.units?.count || 0), 0)))}` : ""].filter(Boolean).join(" ")}</span><span>${bold("Total")} ${mute(`${fleets.length} shipments`)}</span></div>` : "";
    const table = import_tnt24.tnt.tooltip.legendTable(["", "From", "In"], rows, ["left", "left", "right"], 2);
    return { html: force || optOn("tooltipShowTransports") ? (0, import_tipFormat4.frame)(troopsOnly ? "Troop movements" : "Transport", table + totalLine) : "", total, fleets, seenAgo: Math.max(0, (now - (mv.seenAt || now)) / 1e3) };
  }
  Object.assign(import_tnt24.tnt.tooltip, {
    // The Town frame, shared by the town name tooltip and the Town Hall cell tooltip: people and jobs, money, research, action points,
    // garrison, then the bars (building under way when asked for, housing, wine runway) and the mood / growth line. Returns the inner
    // html, or '' when nothing is known. Data: city record + Town Hall view data (city.townHall).
    townFrameBody(cityId, { buildBar = null } = {}) {
      const city = town(cityId);
      if (!city) return "";
      const th = city.townHall || {}, okN = (v) => Number.isFinite(v) && v !== null;
      const popN = Number(city.population), freeN = Number(city.citizens);
      const sg = (v) => `${v < 0 ? "-" : "+"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`;
      const col = (c, t) => `<span style="color:${c};">${t}</span>`;
      const mid = (m) => `<td style="padding:0 12px;text-align:right;color:#6b5d3c;white-space:nowrap;">${m || ""}</td>`;
      const val2 = (v) => `<td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td>`;
      const lab = (l, span = 1) => `<td${span > 1 ? ` rowspan="${span}"` : ""} style="padding:0 10px 0 0;color:#6b5d3c;white-space:nowrap;${span > 1 ? "vertical-align:middle;" : ""}">${l}</td>`;
      const row = (l, v, m) => `<tr>${lab(l)}${mid(m)}${val2(v)}</tr>`;
      const rows = [
        Number.isFinite(popN) && popN > 0 ? row(`${(0, import_icons5.icon)("population", "inhabitants")} Population`, okN(th.housing) && th.housing > 0 && popN >= th.housing - 0.5 ? col("#2a7a2a", (0, import_tipFormat4.fmt)(Math.round(popN))) : (0, import_tipFormat4.fmt)(Math.round(popN))) : "",
        Number.isFinite(freeN) ? row(`${(0, import_icons5.icon)("citizen", "free citizens")} Free citizens`, (0, import_tipFormat4.fmt)(Math.floor(freeN)), popN ? `${Math.round(Math.floor(freeN) / popN * 100)}%` : "") : "",
        okN(th.netGold) ? row(`${(0, import_icons5.icon)("gold", "net gold")} Net gold`, col(th.netGold < 0 ? import_tipFormat4.TIP_COLORS.red : "#2a7a2a", sg(th.netGold) + " /h")) : "",
        // Scientists: one line, the count on the right; the research points and what the scientists cost (coin) are the extra information in the middle
        okN(th.scientists) ? (() => {
          const lbl = `${(0, import_icons5.icon)("scientist", "scientists")} Scientists`;
          const rs = okN(th.research) ? `${(0, import_icons5.icon)("research", "research points per hour")} ${col("#2a7a2a", sg(th.research) + " /h")}` : "";
          const cs = okN(th.researchCost) ? `${(0, import_icons5.icon)("gold", "cost of the scientists")} ${col(import_tipFormat4.TIP_COLORS.red, sg(th.researchCost) + " /h")}` : "";
          return row(lbl, (0, import_tipFormat4.fmt)(th.scientists), [rs, cs].filter(Boolean).join(" &nbsp; "));
        })() : okN(th.researchCost) ? row("Cost of scientists", col(import_tipFormat4.TIP_COLORS.red, sg(th.researchCost) + " /h")) : "",
        // Priests: the success figure is the conversion rate of the population (Temple view): it should be 100%, then it shows bold green
        okN(th.priests) && th.priests > 0 ? (() => {
          const cv = city.viewFacts?.temple?.conversion, full = okN(cv) && cv >= 100;
          const m = okN(cv) ? `<span title="Conversion rate of the population (Temple)" style="${full ? "font-weight:bold;" : ""}color:${full ? "#2a7a2a" : import_tipFormat4.TIP_COLORS.red};">${cv.toFixed(2).replace(/\.00$/, "")}%</span>` : "";
          return row(`${(0, import_icons5.icon)("priest", "priests")} Priests`, (0, import_tipFormat4.fmt)(th.priests), m);
        })() : "",
        okN(th.actionPoints) ? row(`${(0, import_icons5.icon)("actionPoints", "action points")} Action points`, okN(th.actionPointsMax) && th.actionPoints >= th.actionPointsMax ? col("#2a7a2a", `${th.actionPoints} / ${th.actionPointsMax}`) : `${th.actionPoints}${okN(th.actionPointsMax) ? " / " + th.actionPointsMax : ""}`) : "",
        okN(th.garrisonLand) ? row(`${HELM_ICON}Garrison limit`, okN(th.garrisonSea) ? `${(0, import_icons5.icon)("garrisonSea", "sea garrison limit")} ${(0, import_tipFormat4.fmt)(th.garrisonSea)}` : "", `${(0, import_icons5.icon)("garrisonLand", "land garrison limit")} ${(0, import_tipFormat4.fmt)(th.garrisonLand)}`) : ""
      ].filter(Boolean).join("");
      const bars = [];
      if (buildBar) bars.push((0, import_tipFormat4.iconBar)(buildBar.iconHtml || "", (0, import_tipFormat4.bar)(buildBar)));
      if (okN(th.housing) && th.housing > 0) bars.push((0, import_tipFormat4.housingBar)(Number.isFinite(popN) && popN > 0 ? Math.floor(popN) : th.occupied, th.housing, (0, import_icons5.icon)("population", "inhabitants")));
      const wine = wineRow(city, (0, import_cityFacts3.wineOutlook)(city, Date.now(), wineOf(city)));
      if (wine) bars.push(wine);
      const face = (0, import_mood4.moodFace)(th.mood), gv = (0, import_growth.growthOf)(city);
      const right = [okN(gv) ? col(gv < 0 ? import_tipFormat4.TIP_COLORS.red : "#000", `growth ${gv > 0 ? "+" : ""}${gv} /h`) : "", okN(th.corruption) ? col(th.corruption > 0 ? import_tipFormat4.TIP_COLORS.red : "#000", `corruption ${th.corruption}%`) : ""].filter(Boolean);
      const foot = face || okN(th.satisfaction) || right.length ? `<div style="overflow:hidden;color:#000;">${right.length ? `<div style="float:right;text-align:right;font-size:11px;line-height:1.35;">${right.join("<br>")}</div>` : ""}<div style="font-size:17px;font-weight:bold;line-height:26px;">${face ? (0, import_mood4.faceImg)(face).replace("<img ", '<img style="height:24px;vertical-align:middle;" ') + " " : ""}${okN(th.satisfaction) ? (0, import_tipFormat4.fmt)(th.satisfaction) : ""}<span style="font-size:11px;font-weight:normal;"> ${th.mood || ""}</span></div></div>` : "";
      return (rows ? `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>` : "") + bars.join("") + foot;
    },
    // City name cell: what is about to happen in this town, soonest first.
    cityTip(cityId) {
      const city = town(cityId);
      if (!city) return null;
      const now = Date.now();
      let buildBar = null;
      const types = Object.entries(city.buildings || {});
      const up = types.flatMap(([type, arr]) => (arr || []).filter((b) => b.underConstruction).map((b) => ({ type, b }))).find(Boolean);
      if (up && Number.isFinite(city.constructionEnd) && city.constructionEnd > now) {
        const bdef = import_buildings7.TNT_BUILDING_DEFINITIONS.find((d) => d.key === up.type), name = bdef?.name || up.type;
        const total = Number.isFinite(city.constructionStart) ? city.constructionEnd - city.constructionStart : NaN;
        const pct2 = Number.isFinite(total) && total > 0 ? Math.max(0, Math.min(100, (now - city.constructionStart) / total * 100)) : 100;
        buildBar = {
          pct: pct2,
          kind: "info",
          label: `Building ${name} \u2192 ${(up.b.level || 0) + 1}`,
          right: (0, import_resourceInfo5.formatDuration)((city.constructionEnd - now) / 1e3),
          iconHtml: bdef?.icon ? `<img src="${bdef.icon}" alt="" title="${name}" style="max-width:24px;max-height:20px;width:auto;height:auto;" onerror="this.remove()">` : ""
        };
      }
      const events = [];
      import_resourceInfo5.RESOURCE_KEYS.forEach((key2) => {
        const f = (0, import_resourceInfo5.resourceFacts)(city, key2);
        if (f.secondsToFull !== null) {
          const kind = f.secondsToFull <= 0 || f.secondsToFull < 6 * 3600 ? "bad" : f.secondsToFull < 48 * 3600 ? "est" : null;
          events.push({ sec: f.secondsToFull, label: `${ic(RES_INDEX2[key2])} warehouse full`, kind });
        }
      });
      events.sort((a, b) => a.sec - b.sec);
      const shown = events.filter((e) => e.sec < 14 * 86400).slice(0, 5);
      const tbl = shown.length ? import_tnt24.tnt.tooltip.legendTable(["Next", "In"], shown.map((e) => ({ sw: null, cells: [e.label, bold(e.sec <= 0 ? "now" : `~${(0, import_resourceInfo5.formatDuration)(e.sec)}`, kindColor(e.kind) || import_tipFormat4.TIP_COLORS.mute)] }))) : "";
      const inc = incomingBlock(cityId);
      const isl = import_tnt24.tnt.dataCollector.islandOfCity(cityId);
      const place2 = [isl?.name, city.cityIslandCoords ? city.cityIslandCoords.trim() : ""].filter(Boolean).join(" ");
      const townBody = import_tnt24.tnt.tooltip.townFrameBody(cityId, { buildBar });
      const prods = ["army", "fleet"].map((k) => productionBlock(cityId, k)).filter(Boolean);
      const foot = townBody ? "" : !buildBar && !shown.length && !inc && !prods.length ? "nothing pending" : "";
      const topL = [];
      if (inc) topL.push([inc.html]);
      prods.forEach((pr) => topL.push([pr.html]));
      if (townBody) topL.push([(0, import_tipFormat4.frame)("Town", townBody)]);
      return (0, import_tipFormat4.tip)({
        minWidth: 300,
        title: (0, import_icons5.cityLabel)(city, `City ${cityId}`),
        titleSub: place2,
        tag: Number.isFinite(city.cityLvl) ? `Town Hall ${city.cityLvl}` : "",
        topLines: topL,
        chipLines: [[tbl]],
        footer: foot,
        age: ageSec(city)
      });
    },
    // Facts read from the building's own view (city.viewFacts, see shared/buildingFacts.js): temple, Black Market, Trading Post, Embassy.
    factsHtml(cityId, key2) {
      const f = town(cityId)?.viewFacts?.[key2] || (key2 === "temple" ? {} : void 0);
      const none = (0, import_tipFormat4.frame)("This town", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open this building in this town once</div>`);
      const priests = key2 === "temple" ? town(cityId)?.townHall?.priests : void 0;
      if (!f || key2 === "temple" && !Number.isFinite(f.conversion) && !Number.isFinite(priests)) return none;
      const row = (l, v) => `<tr><td style="padding:0 10px 0 0;color:#6b5d3c;white-space:nowrap;">${l}</td><td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td></tr>`;
      const tbl = (rows) => `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`;
      const pctBar = (pct2, label, kind) => (0, import_tipFormat4.bar)({ pct: Math.max(0, Math.min(100, pct2)), kind, label, right: `${pct2}%` });
      if (key2 === "temple") return (0, import_tipFormat4.frame)("Faith", (Number.isFinite(priests) ? tbl(row(`${(0, import_icons5.icon)("priest", "priests")} Priests`, (0, import_tipFormat4.fmt)(priests))) : "") + (Number.isFinite(f.conversion) ? pctBar(f.conversion, "Population converted", f.conversion >= 90 ? "ok" : f.conversion >= 50 ? "warn" : "bad") : ""));
      if (key2 === "blackMarket") return (0, import_tipFormat4.frame)("Black Market", (Number.isFinite(f.offerSlots) ? (0, import_tipFormat4.bar)({ pct: f.offerSlots ? f.offers / f.offerSlots * 100 : 0, kind: "info", label: "Offers in use", right: `${f.offers} / ${f.offerSlots}` }) : "") + (Number.isFinite(f.tax) ? tbl(row("Tax on sales", `${f.tax}%`)) : ""));
      if (key2 === "branchOffice") {
        const own = Array.isArray(f.offers) && f.offers.length ? (() => {
          const GOODS4 = { wood: "wood", wine: "wine", marble: "marble", crystal: "crystal", glass: "crystal", sulphur: "sulfur", sulfur: "sulfur" };
          const th = (t, al) => `<td style="text-align:${al || "right"};padding-left:10px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">${t}</td>`;
          const rows = f.offers.map((o) => {
            const g = GOODS4[o.resource] || o.resource, buy = /buy/i.test(o.type || ""), total = (o.amount || 0) * (o.price || 0);
            const inRange = Number.isFinite(o.min) && Number.isFinite(o.max) ? `${o.min}-${o.max}` : "";
            return `<tr><td style="padding:0 6px 0 0;white-space:nowrap;"><img src="/cdn/all/both/resources/icon_${g}.png" alt="" style="height:16px;width:auto;vertical-align:middle;" onerror="this.remove()"></td><td style="white-space:nowrap;font-weight:bold;color:${buy ? "#2e7d32" : "#a33"};">${buy ? "Buy" : "Sell"}</td><td style="text-align:right;padding-left:10px;white-space:nowrap;">${(0, import_tipFormat4.fmt)(o.amount || 0)}</td><td style="text-align:right;padding-left:10px;white-space:nowrap;"><b>${(0, import_tipFormat4.fmt)(o.price || 0)}</b></td><td style="text-align:right;padding-left:10px;white-space:nowrap;color:#6b5d3c;">${inRange}</td><td style="text-align:right;padding-left:10px;white-space:nowrap;">${(0, import_tipFormat4.fmt)(total)}</td></tr>`;
          }).join("");
          const head = `<tr><td></td>${th("Offer", "left")}${th("Amount")}${th("Price")}${th("Limits")}${th("Gold")}</tr>`;
          const sumBuy = f.offers.filter((o) => /buy/i.test(o.type || "")).reduce((a, o) => a + (o.amount || 0) * (o.price || 0), 0);
          const reserved = Number.isFinite(f.reservedGold) ? f.reservedGold : sumBuy;
          return (0, import_tipFormat4.frame)("Own offers", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${head}${rows}</table><div style="margin-top:4px;font-size:12px;display:flex;justify-content:space-between;"><span style="color:#6b5d3c;">Reserved gold for acquisitions</span><b>${(0, import_tipFormat4.fmt)(reserved)}</b></div>`);
        })() : (0, import_tipFormat4.frame)("Own offers", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Own Offers tab once</div>`);
        return (0, import_tipFormat4.frame)("Trading Post", tbl(Number.isFinite(f.storage) ? row("Storage capacity", (0, import_tipFormat4.fmt)(f.storage)) : "")) + own;
      }
      if (key2 === "embassy") return (0, import_tipFormat4.frame)("Embassy", tbl(Number.isFinite(f.diplomacyPoints) ? row("Diplomacy points", (0, import_tipFormat4.fmt)(f.diplomacyPoints)) : ""));
      return none;
    },
    // Warehouse: one bar per resource scaled to the capacity: blue = stock, orange = what the town makes in x hours (option), brown = on its way,
    // grey = unused. The safe amount is a black vertical line on the bar (above it is lootable). Text: stock / capacity.
    warehouseHtml(cityId) {
      const city = town(cityId) || {};
      const safe = (0, import_cityFacts3.warehouseSafe)(city);
      const hrs = import_tnt24.tnt.settings.get("tooltipProduceHours", 24);
      const seg = (c, w, t) => w > 0 ? `<span title="${t}" style="display:block;height:100%;width:${w}%;background:${c};float:left;"></span>` : "";
      const rows = import_resourceInfo5.RESOURCE_KEYS.map((k) => {
        const cap = city.capacity?.[k];
        const f = (0, import_resourceInfo5.resourceFacts)(city, k);
        const st = f.estimate !== null ? f.estimate : f.stock;
        if (!Number.isFinite(cap) || !cap || !Number.isFinite(st)) return `<tr><td style="padding:1px 6px 1px 0;">${ic(RES_INDEX2[k])}</td><td style="font-size:11px;color:#6b5d3c;">?</td></tr>`;
        const ps = (0, import_resourceInfo5.productionPerSecond)(city, k) || 0;
        const coming = (0, import_incoming5.cargoTotals)((0, import_incoming5.incomingTo)(import_tnt24.tnt.data.storage.movements, cityId, Date.now(), k))[k] || 0;
        const pc2 = (v) => Math.max(0, v / cap * 100);
        const w1 = Math.min(100, pc2(st));
        const w2 = Math.min(100 - w1, pc2(ps * hrs * 3600));
        const w3 = Math.min(100 - w1 - w2, pc2(coming));
        const block = safe !== null ? `<span title="Safe from pillagers: ${(0, import_tipFormat4.fmt)(safe)}" style="position:absolute;top:0;bottom:0;left:${Math.min(99, pc2(safe))}%;width:2px;margin-left:-1px;background:#000;"></span>` : "";
        const textLeft = safe !== null ? `calc(${Math.min(99, pc2(safe))}% + 5px)` : "4px";
        const bar5 = `<span style="position:relative;display:block;width:100%;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#c9c4b8;overflow:hidden;">${seg("#7cc47c", w1, `Stock ${(0, import_tipFormat4.fmt)(Math.floor(st))}`)}${seg("#f0a030", w2, `Made in ${hrs}h: ${(0, import_tipFormat4.fmt)(Math.round(ps * hrs * 3600))}`)}${seg("#b98a4e", w3, `On its way: ${(0, import_tipFormat4.fmt)(coming)}`)}${block}<span style="position:absolute;left:${textLeft};top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${(0, import_tipFormat4.fmt)(Math.floor(st))}</span><span style="position:absolute;right:4px;top:0;line-height:15px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;">${(0, import_tipFormat4.fmt)(cap)}</span></span>`;
        return `<tr><td style="padding:1px 6px 1px 0;">${ic(RES_INDEX2[k])}</td><td style="width:100%;">${bar5}</td></tr>`;
      }).join("");
      return (0, import_tipFormat4.frame)("Warehouse", `<table style="border-collapse:collapse;width:100%;">${rows}</table><div style="font-size:11px;margin-top:2px;color:#6b5d3c;">Black line = safe limit, above it is lootable${safe !== null ? ` ${(0, import_tipFormat4.fmt)(safe)}` : " (?)"} &middot; green stock, orange made in ${hrs}h, brown on its way</div>`);
    },
    // How many free citizens could take a job right now: open places of the wood and luxury mine plus free places of the Academy.
    // null when no job place is known at all (mine screens and Academy not seen yet).
    openJobs(cityId) {
      const city = town(cityId);
      if (!city) return null;
      const { wood, lux: lux2 } = mineWorkers(cityId);
      let open = 0, known = false;
      [wood, lux2].forEach((m) => {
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
      const city = town(cityId) || {};
      const th = city.townHall || {};
      const mute2 = "#6b5d3c";
      const item = (ico, title, v) => `<span title="${title}" style="white-space:nowrap;margin-right:12px;">${ico} <b style="vertical-align:middle;">${v}</b></span>`;
      const num2 = (v, f = (x) => (0, import_tipFormat4.fmt)(x)) => Number.isFinite(v) ? f(v) : "?";
      const max = city.academy?.maxScientists;
      const sciBar = Number.isFinite(th.scientists) && Number.isFinite(max) && max > 0 ? (0, import_tipFormat4.iconBar)((0, import_icons5.icon)("scientist", "Scientists"), (0, import_tipFormat4.bar)({ pct: Math.min(100, th.scientists / max * 100), kind: th.scientists >= max ? "ok" : "warn", label: th.scientists >= max ? "Academy full" : `${(0, import_tipFormat4.fmt)(max - th.scientists)} places free`, right: `${(0, import_tipFormat4.fmt)(th.scientists)} / ${(0, import_tipFormat4.fmt)(max)}` })) : "";
      const own = Object.values(towns()).filter((c) => c?.isOwn !== false && Number.isFinite(c?.townHall?.research));
      const totalRes = own.reduce((a, c) => a + c.townHall.research, 0);
      const resBar = Number.isFinite(th.research) && totalRes > 0 ? (0, import_tipFormat4.iconBar)((0, import_icons5.icon)("research", "Research points per hour"), (0, import_tipFormat4.bar)({ pct: Math.min(100, th.research / totalRes * 100), kind: "ok", label: `+${(0, import_tipFormat4.fmt)(th.research)}/h`, right: `${Math.round(th.research / totalRes * 100)}% of ${(0, import_tipFormat4.fmt)(totalRes)}/h (${own.length} towns)` })) : "";
      const income = Number.isFinite(th.citizensGold) ? th.citizensGold + (Number.isFinite(th.priestsGold) ? th.priestsGold : 0) : null;
      const cost = Number.isFinite(th.researchCost) ? Math.abs(th.researchCost) : null;
      const costBar = cost !== null && income !== null && income > 0 ? (() => {
        const scale = Math.max(cost, income), blue = Math.min(cost, income) / scale * 100, red = cost > income ? (cost - income) / scale * 100 : 0;
        const txt2 = "position:absolute;top:0;line-height:15px;font-weight:bold;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;";
        const html = `<span title="Scientists cost ${(0, import_tipFormat4.fmt)(cost)}/h of ${(0, import_tipFormat4.fmt)(income)}/h income" style="position:relative;display:block;width:100%;height:16px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:#c9c4b8;overflow:hidden;font-size:10.5px;"><span style="display:block;float:left;height:100%;width:${blue}%;background:#8fb8e0;"></span><span style="display:block;float:left;height:100%;width:${red}%;background:#ea6b62;"></span>${red ? `<span style="position:absolute;top:0;bottom:0;left:${income / scale * 100}%;width:2px;margin-left:-1px;background:#000;"></span>` : ""}<span style="${txt2}left:5px;">-${(0, import_tipFormat4.fmt)(cost)}/h scientists</span><span style="${txt2}right:5px;">${Math.round(cost / income * 100)}% of ${(0, import_tipFormat4.fmt)(income)}/h income</span></span>`;
        return (0, import_tipFormat4.iconBar)((0, import_icons5.icon)("gold", "Gold"), html);
      })() : "";
      const line2 = [
        sciBar ? "" : item((0, import_icons5.icon)("scientist", "Scientists"), "Scientists working in this town (the Academy capacity has not been read yet)", num2(th.scientists)),
        resBar ? "" : item((0, import_icons5.icon)("research", "Research"), "Research points per hour made by this town", num2(th.research, (x) => `+${(0, import_tipFormat4.fmt)(x)}/h`)),
        costBar ? "" : item((0, import_icons5.icon)("gold", "Gold"), "Gold per hour the scientists cost", num2(th.researchCost, (x) => `-${(0, import_tipFormat4.fmt)(Math.abs(x))}/h`))
      ].join("");
      const ri = import_tnt24.tnt.data.storage.researchInfo || {};
      const now = Date.now();
      const areas = Object.entries(ri.areas || {});
      let areaBars = "";
      if (areas.length) {
        const pts = Number.isFinite(ri.points) ? ri.points + (Number.isFinite(ri.perHour) && ri.seenAt ? ri.perHour * (now - ri.seenAt) / 36e5 : 0) : null;
        const AREA_ICON = { seafaring: (0, import_icons5.icon)("ship", "Seafaring"), economy: (0, import_icons5.icon)("gold", "Economy"), science: (0, import_icons5.icon)("research", "Science"), military: (0, import_icons5.icon)("garrisonLand", "Military"), mythology: (0, import_icons5.icon)("priest", "Mythology") };
        const withIcon = (type, html) => (0, import_tipFormat4.iconBar)(AREA_ICON[String(type).toLowerCase()] || "", html);
        areaBars = areas.map(([type, a]) => {
          if (!a.next || !Number.isFinite(a.cost)) return withIcon(type, (0, import_tipFormat4.bar)({ pct: 0, kind: "info", label: `${type}: nothing to research`, right: "" }));
          const pct2 = pts === null ? 0 : Math.min(100, pts / a.cost * 100);
          let secs = null;
          if (a.endsAt && a.endsAt > now) secs = (a.endsAt - now) / 1e3;
          else if (pts !== null && pts >= a.cost) secs = 0;
          else if (pts !== null && ri.perHour > 0) secs = (a.cost - pts) / ri.perHour * 3600;
          return withIcon(type, (0, import_tipFormat4.bar)({ pct: pct2, kind: "ok", label: `${type}: ${a.next}`, right: secs === null ? "?" : secs === 0 ? "ready" : `~${(0, import_resourceInfo5.formatDuration)(secs)}` }));
        }).join("");
      }
      const none = areas.length ? "" : `<div style="font-size:11px;color:${mute2};">research areas not seen yet: open the Research Advisor once</div>`;
      const age = ri.seenAt ? `<div style="font-size:10px;color:${mute2};margin-top:2px;">research read ${(0, import_resourceInfo5.formatDuration)((now - ri.seenAt) / 1e3)} ago</div>` : "";
      return (0, import_tipFormat4.frame)("Academy", sciBar + resBar + costBar + (line2 ? `<div style="font-size:12px;margin:2px 0;">${line2}</div>` : "") + (areaBars ? `<div style="border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};margin:4px 0 3px;"></div>` + areaBars : "") + none + age);
    },
    // Tavern: wine use, how long the stock lasts, growth and the satisfaction parts the Town Hall gives (all read earlier; "?" = not seen yet).
    tavernHtml(cityId) {
      const city = town(cityId) || {};
      const th = city.townHall || {}, tv = city.tavern || {};
      const mute2 = "#6b5d3c";
      const item = (ico, title, v) => `<span title="${title}" style="white-space:nowrap;margin-right:12px;">${ico} <b style="vertical-align:middle;">${v}</b></span>`;
      const num2 = (v, f = (x) => (0, import_tipFormat4.fmt)(x)) => Number.isFinite(v) ? f(v) : "?";
      const w = (0, import_cityFacts3.wineOutlook)(city, Date.now(), wineOf(city));
      const gr = (0, import_growth.growthOf)(city);
      const line2 = [
        item(ic(1), "Wine used per hour", num2(city.wineSpending, (x) => `-${(0, import_tipFormat4.fmt)(x)}/h`)),
        item((0, import_icons5.icon)("time", "Wine lasts"), "The wine stock lasts (use alone, production ignored)", w && w.coverHours !== null ? (0, import_resourceInfo5.formatDuration)(w.coverHours * 3600) : "?"),
        item((0, import_icons5.icon)("population", "Population growth"), "Population growth per hour", num2(gr, (x) => `${x > 0 ? "+" : ""}${Math.round(x * 100) / 100}/h`)),
        item((0, import_icons5.icon)("happy", "Satisfaction"), `Satisfaction of the town (Tavern +${(0, import_tipFormat4.fmt)(th.bonus?.tavern ?? 0)}, wine +${(0, import_tipFormat4.fmt)(th.bonus?.wine ?? 0)})`, num2(th.satisfaction))
      ].join("");
      const rows = `<tr><td style="font-size:12px;">${line2}</td></tr>`;
      return (0, import_tipFormat4.frame)("Tavern", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`);
    },
    // Museum: cultural goods treaties given to this town (city.culturalTreaties, read from Museum > Distribute cultural goods), the empire total, mood and what the Town Hall credits.
    museumHtml(cityId) {
      const city = town(cityId) || {}, ct = city.culturalTreaties, th = city.townHall || {}, total = import_tnt24.tnt.ikariam.get?.player?.culture?.()?.total;
      const mute2 = "#6b5d3c", ok = Number.isFinite;
      if (!ct && !ok(total)) return (0, import_tipFormat4.frame)("Museum", `<div style="font-size:11px;color:${mute2};">not seen yet: open Museum > Distribute cultural goods once</div>`);
      const row = (l, v) => `<tr><td style="padding:0 10px 0 0;color:${mute2};white-space:nowrap;">${l}</td><td style="text-align:right;font-weight:bold;white-space:nowrap;">${v}</td></tr>`;
      const mood = th.mood;
      const rows = [
        ct ? row("Treaties in this town", ok(ct.max) ? `${ct.given} / ${ct.max}` : ct.given) : "",
        ok(total) ? row("Treaties owned (empire)", (0, import_tipFormat4.fmt)(total)) : "",
        ok(th.bonus?.museum) ? row("Satisfaction from Museum", `+${(0, import_tipFormat4.fmt)(th.bonus.museum)}`) : "",
        ok(th.bonus?.treaties) ? row("Satisfaction from treaties", `+${(0, import_tipFormat4.fmt)(th.bonus.treaties)}`) : "",
        mood ? row("Mood", String(mood).replace(/</g, "&lt;")) : ""
      ].join("");
      const b = ct && ok(ct.max) && ct.max ? (0, import_tipFormat4.bar)({ pct: ct.given / ct.max * 100, kind: ct.given >= ct.max ? "ok" : "info", label: "Treaties given", right: `${ct.given} / ${ct.max}` }) : "";
      return (0, import_tipFormat4.frame)("Museum", b + `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`);
    },
    // Gods' Shrine: who worships which deity (storage.shrine, read when the Worship tab was shown). This town's row is bold; the deities in use are counted.
    shrineHtml(cityId) {
      const sh = import_tnt24.tnt.data.storage.shrine, name = town(cityId)?.name;
      if (!sh || !sh.rows?.length) return (0, import_tipFormat4.frame)("Worship", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Gods' Shrine once</div>`);
      const GOOD = { Pan: "wood", Dionysus: "wine", Tyche: "marble", Plutus: "gold", Theia: "crystal", Hephaestus: "sulfur" };
      const img = (g) => GOOD[g] ? `<img src="/cdn/all/both/resources/icon_${GOOD[g]}.png" alt="" style="height:14px;width:auto;vertical-align:middle;margin-right:4px;" onerror="this.remove()">` : "";
      const esc5 = (t) => String(t).replace(/</g, "&lt;");
      const sinceShort = (t) => {
        const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || "");
        if (!m) return String(t || "").split(" ")[0];
        const d = Math.floor((Date.now() - new Date(+m[3], +m[2] - 1, +m[1]).getTime()) / 864e5);
        return d >= 0 ? `${d}d` : "";
      };
      const rows = sh.rows.map((r) => {
        const me = r.city === name;
        return `<tr style="${me ? "font-weight:bold;" : ""}"><td style="padding:0 10px 0 0;white-space:nowrap;">${esc5(r.city)}</td><td style="white-space:nowrap;">${img(r.god)}${esc5(r.god || "?")}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;color:#6b5d3c;">${esc5(sinceShort(r.since))}</td></tr>`;
      }).join("");
      const counts = {};
      sh.rows.forEach((r) => {
        if (r.god) counts[r.god] = (counts[r.god] || 0) + 1;
      });
      const sum = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<span style="white-space:nowrap;">${img(g)}${esc5(g)} \xD7${n}</span>`).join(" \xB7 ");
      const mine = sh.rows.find((r) => r.city === name);
      return (0, import_tipFormat4.frame)("Worship", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table><div style="font-size:11px;margin-top:3px;">${sum}</div>`);
    },
    // Workshop upgrades of the player (storage.workshop, read when the Workshop view was shown): one row per unit with damage and armour level.
    workshopHtml() {
      const w = import_tnt24.tnt.data.storage.workshop;
      const codes = [.../* @__PURE__ */ new Set([...Object.keys(w?.damage || {}), ...Object.keys(w?.armor || {})])];
      const cargo = Object.entries(w?.cargo || {}).sort((x, y) => x[1] - y[1]);
      if (!codes.length && !cargo.length) return (0, import_tipFormat4.frame)("Upgrades", `<div style="font-size:11px;color:#6b5d3c;">not seen yet: open the Workshop once</div>`);
      const all = [...import_units6.TNT_ARMY_UNITS, ...import_units6.TNT_FLEET_UNITS];
      const lv = (v) => v === void 0 ? "" : `<b>+${v}</b>`;
      const group = (label, kind) => {
        const list2 = codes.map((c) => ({ c, u: all.find((x) => x.code === c) || { name: c, kind: c.startsWith("s2") ? "fleet" : "army" } })).filter((x) => x.u.kind === kind).sort((x, y) => (w.damage?.[y.c] || 0) + (w.armor?.[y.c] || 0) - ((w.damage?.[x.c] || 0) + (w.armor?.[x.c] || 0)));
        if (!list2.length) return "";
        return `<tr><td colspan="3" style="padding:3px 0 1px;font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:#6b5d3c;border-top:1px solid rgba(120,90,30,.5);">${label}</td></tr>` + list2.map(({ c, u }) => `<tr><td style="padding:0 10px 0 0;white-space:nowrap;">${u.sprite ? spriteIcon(u, 18) : ""}${u.name}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;">${lv(w.damage?.[c])}</td><td style="text-align:right;padding-left:12px;white-space:nowrap;">${lv(w.armor?.[c])}</td></tr>`).join("");
      };
      const th = (t) => `<td style="text-align:right;padding-left:12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">${t}</td>`;
      const rows = `<tr><td></td>${th("Damage")}${th("Armour")}</tr>` + group("Units", "army") + group("Ships", "fleet") + (cargo.length ? `<tr><td style="padding:3px 0 1px;font-size:10px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:#6b5d3c;">Transport ships</td><td colspan="2" style="text-align:right;padding-left:12px;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:#6b5d3c;">Cargo space</td></tr>` + cargo.map(([c, v]) => {
        const big = v >= 1e3, base = big ? 5e4 : 500, one = base + v, ships = (import_tnt24.tnt.ikariam?.get?.military?.transporters?.() || {})[big ? "maxFreighters" : "max"];
        const bar5 = (0, import_tipFormat4.segBar)({
          segs: [{ n: base, color: "rgba(120,120,120,.45)", title: `base ${(0, import_tipFormat4.fmt)(base)}` }, { n: v, color: "#7cc47c", title: `Workshop +${(0, import_tipFormat4.fmt)(v)}` }],
          label: `${(0, import_tipFormat4.fmt)(one)} per ship`,
          right: Number.isFinite(ships) && ships > 0 ? `${(0, import_tipFormat4.fmt)(ships)} ships \xB7 ${(0, import_tipFormat4.fmt)(ships * one)}` : ""
        });
        return `<tr><td style="padding:2px 10px 0 0;white-space:nowrap;">${transportIcon(big)}${big ? "Freighter" : "Merchant ship"}</td><td colspan="2" style="text-align:right;white-space:nowrap;padding-left:12px;"><b>+${(0, import_tipFormat4.fmt)(v)}</b></td></tr><tr><td colspan="3" style="padding:0 0 2px;">${bar5}</td></tr>`;
      }).join("") : "");
      return (0, import_tipFormat4.frame)("Upgrades (account-wide)", `<table style="border-collapse:collapse;font-size:12px;width:100%;">${rows}</table>`);
    },
    // Production frame of the Barracks / Shipyard building tooltip (what the town is training), lowest in the tooltip. Never empty: says so when nothing trains
    // or when the queue was never read (it is read when the Barracks / Shipyard side box is shown).
    productionHtml(cityId, kind) {
      const p = productionBlock(cityId, kind, "Production");
      if (p) return p.html;
      const rec = import_tnt24.tnt.data.storage.training?.[cityId]?.[kind];
      const msg = rec ? "Nothing is being trained." : `Queue not seen yet: open the ${kind === "fleet" ? "Shipyard" : "Barracks"} of this town once.`;
      return (0, import_tipFormat4.frame)("Production", `<div style="font-size:11px;color:${import_tipFormat4.TIP_COLORS.mute};">${msg}</div>`);
    },
    // Transport frame alone (goods on their way to the town), used by the Town Hall and Palace building tooltips; '' when nothing is coming.
    incomingHtml(cityId) {
      const inc = cityId ? incomingBlock(cityId) : null;
      return inc ? inc.html : "";
    },
    // Transport column of the Resources table: the Transport frame of that town (always, whatever the tooltip option says).
    transportTip(cityId, troopsOnly = false) {
      const city = town(cityId);
      const inc = cityId ? incomingBlock(cityId, null, true, troopsOnly) : null;
      if (!inc) return null;
      if (troopsOnly) import_tnt24.tnt.tooltip.lastTroopTip = { at: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8), town: cityId, kind: troopsOnly, rows: (inc.fleets || []).map((f) => `${f.other?.name}:${f.soldiers}/${f.warShips}`), lines: (inc.html.match(/<tr style="border-top/g) || []).length };
      return (0, import_tipFormat4.tip)({ minWidth: 300, title: (0, import_icons5.cityLabel)(city, `City ${cityId}`), topLines: [[inc.html]], age: inc.seenAgo });
    },
    // Population cell: where the inhabitants are (mine workers, free citizens, the rest) and the town income.
    populationTip(cityId) {
      const city = town(cityId);
      if (!city || !Number.isFinite(Number(city.population))) return null;
      const pop = Math.round(Number(city.population));
      const free = Number.isFinite(Number(city.citizens)) ? Math.floor(Number(city.citizens)) : 0;
      const { isl, wood, lux: lux2 } = mineWorkers(cityId);
      const th = city.townHall, num2 = (v) => Number.isFinite(v) && v !== null ? v : null;
      const job = {
        wood: num2(th?.woodWorkers) ?? (wood ? wood.workers : null),
        lux: num2(th?.specialWorkers) ?? (lux2 ? lux2.workers : null),
        sci: num2(th?.scientists),
        pri: num2(th?.priests),
        free
      };
      const unknown = Object.keys(job).filter((k) => job[k] === null);
      const known = Object.values(job).reduce((a, v) => a + (v || 0), 0);
      const rest = Math.max(0, pop - known);
      if (unknown.length === 1) job[unknown[0]] = rest;
      const share = (n2) => `${pop ? Math.round(n2 / pop * 100) : 0}%`;
      const luxIdx = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? isl.tradegoodType : null;
      const defs = [
        { k: "wood", name: "Wood workers", ico: ic(0), color: GREEN },
        { k: "lux", name: "Luxury workers", ico: luxIdx ? ic(luxIdx) : "", color: BLUE },
        { k: "sci", name: "Scientists", ico: (0, import_icons5.icon)("scientist", "scientists"), color: PURPLE },
        { k: "pri", name: "Priests", ico: (0, import_icons5.icon)("priest", "priests"), color: ORANGE },
        { k: "free", name: "Free citizens", ico: (0, import_icons5.icon)("population", "free citizens"), color: YELLOW }
      ];
      const have = defs.filter((d) => job[d.k] !== null);
      const unsplit = unknown.length > 1 ? rest : 0;
      const big = Math.max(1, unsplit, ...have.map((d) => job[d.k]));
      const nbar = (n2, color2) => `<span style="position:relative;display:block;margin-left:14px;min-width:100px;text-align:right;"><span style="position:absolute;left:0;top:1px;bottom:1px;width:${n2 > 0 ? Math.max(3, Math.round(n2 / big * 100)) : 0}%;background:${color2};border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold((0, import_tipFormat4.fmt)(n2))}</span></span>`;
      const noTemple = !!city.buildings && !(city.buildings.temple || []).length;
      const rows = have.map((d) => ({ sw: null, cells: [`<span style="display:inline-block;width:20px;text-align:center;vertical-align:middle;">${d.ico}</span> ${d.name}`, d.k === "pri" && noTemple && !job.pri ? mute("No temple") : nbar(job[d.k], d.color), d.k === "pri" && noTemple && !job.pri ? "" : share(job[d.k])] }));
      if (unknown.length > 1) rows.push({ sw: null, cells: [`<span style="display:inline-block;width:20px;"></span> Not split yet (${unknown.map((k) => defs.find((d) => d.k === k).name.toLowerCase()).join(", ")})`, nbar(unsplit, GREY), share(unsplit)] });
      const segs = [...defs.map((d) => ({ n: job[d.k] || 0, color: d.color, title: `${d.name} ${(0, import_tipFormat4.fmt)(job[d.k] || 0)}` })), { n: unsplit, color: GREY, title: `not split yet ${(0, import_tipFormat4.fmt)(unsplit)}` }];
      const workers = (job.wood || 0) + (job.lux || 0);
      const housing = num2(th?.housing);
      const bars = [];
      let housingBar3 = "";
      if (housing) {
        const hp = Math.min(100, Math.round(pop / housing * 100)), hue = Math.max(0, Math.min(120, Math.round((hp - 80) / 20 * 120)));
        housingBar3 = `<div title="Unused housing space means lost growth and gold"><div style="position:relative;height:17px;border:1px solid rgba(0,0,0,.35);border-radius:3px;background:rgba(0,0,0,.14);overflow:hidden;margin:2px 0 4px;"><span style="position:absolute;left:0;top:0;bottom:0;width:${hp}%;background:hsl(${hue},62%,58%);"></span><span style="position:absolute;left:0;right:0;top:0;bottom:0;padding:0 6px;font-size:12px;font-weight:bold;line-height:16px;color:#000;text-shadow:0 0 2px #fff,0 0 2px #fff;white-space:nowrap;"><span style="float:left;">Housing ${(0, import_tipFormat4.housingPct)(pop, housing)}% full</span><span style="float:right;">${(0, import_tipFormat4.fmt)(pop)} / ${(0, import_tipFormat4.fmt)(housing)}</span></span></div></div>`;
      }
      bars.push((0, import_tipFormat4.iconBar)(housingBar3 ? (0, import_icons5.icon)("population", "inhabitants") : "", housingBar3 + (0, import_tipFormat4.segBar)({ segs, label: `${(0, import_tipFormat4.fmt)(workers)} workers \xB7 ${(0, import_tipFormat4.fmt)((job.sci || 0) + (job.pri || 0))} sci/priests \xB7 ${(0, import_tipFormat4.fmt)(free)} free${unsplit ? ` \xB7 ${(0, import_tipFormat4.fmt)(unsplit)} ?` : ""}` })));
      const list2 = ownCities2().map(({ id, c }) => ({ id: String(id), v: Math.round(Number(c.population)) })).filter((x) => Number.isFinite(x.v)).sort((a, b) => b.v - a.v);
      const n = list2.length, avg = n ? list2.reduce((a, x) => a + x.v, 0) / n : 0, me = list2.findIndex((x) => x.id === String(cityId));
      const diff = avg ? Math.round((pop / avg - 1) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? import_tipFormat4.TIP_COLORS.red : diff > 0 ? import_tipFormat4.TIP_COLORS.green : import_tipFormat4.TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : "";
      const figures2 = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${(0, import_tipFormat4.fmt)(pop)}<span style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};"> inhabitants</span></div><div style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      const goldBar = goldShareBar(cityId);
      if (goldBar) bars.push(goldBar);
      return (0, import_tipFormat4.tip)({
        minWidth: 310,
        title: `Population \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`,
        topLines: [[(0, import_tipFormat4.frame)("Jobs", import_tnt24.tnt.tooltip.legendTable(["", "Citizens", "Share"], rows, [], 1))]],
        extraBars: bars,
        chipLines: goldBar ? [] : [[incomeChip(townIncome(cityId))]],
        notes: [unknown.length > 1 ? "Open this town's Town Hall (and its mine screens) once to split the grey part." : ""].filter(Boolean),
        footer: figures2,
        age: ageSec(city)
      });
    },
    // Citizens cell. From the top: header, Mines frame (workers against places, bars), the bar free citizens against the inhabitants (population
    // icon in front), the chips, and at the bottom the big figure with how this town compares with the others.
    citizensTip(cityId) {
      const city = town(cityId);
      if (!city || !Number.isFinite(Number(city.citizens))) return null;
      const pop = Math.round(Number(city.population)) || 0, free = Math.floor(Number(city.citizens));
      const { isl, wood, lux: lux2 } = mineWorkers(cityId);
      const luxIdx = isl && isl.tradegoodType >= 1 && isl.tradegoodType <= 4 ? isl.tradegoodType : null;
      const rows = [];
      let open = 0;
      [[wood, 0, "Wood"], [lux2, luxIdx, "Luxury"]].forEach(([m, idx, name]) => {
        if (!m || idx === null) return;
        const o = Math.max(0, m.max - m.workers), fill2 = m.max ? Math.min(100, Math.round(m.workers / m.max * 100)) : 0;
        open += o;
        const bar5 = `<span title="${fill2}% of the places are worked" style="position:relative;display:block;margin-left:14px;min-width:110px;text-align:right;"><span style="position:absolute;left:0;right:0;top:1px;bottom:1px;background:rgba(0,0,0,.12);border-radius:2px;"></span><span style="position:absolute;left:0;width:${fill2}%;top:1px;bottom:1px;background:${o > 0 ? "#f2a23c" : "#7cc47c"};border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold((0, import_tipFormat4.fmt)(m.workers))} / ${(0, import_tipFormat4.fmt)(m.max)}</span></span>`;
        rows.push({ sw: null, cells: [`${ic(idx)} ${name} mine`, bar5, bold((0, import_tipFormat4.fmt)(o), o > 0 ? import_tipFormat4.TIP_COLORS.green : void 0)] });
      });
      const tops = rows.length ? [[(0, import_tipFormat4.frame)("Mines", import_tnt24.tnt.tooltip.legendTable(["", "Workers", "Open"], rows, [], 1))]] : [];
      const bars = [];
      if (pop) bars.push((0, import_tipFormat4.iconBar)((0, import_icons5.icon)("population", "inhabitants"), (0, import_tipFormat4.segBar)({ segs: [{ n: free, color: BLUE, title: `free ${(0, import_tipFormat4.fmt)(free)}` }, { n: Math.max(0, pop - free), color: "rgba(0,0,0,0)" }], label: `Free ${Math.round(free / pop * 100)}%`, right: `${(0, import_tipFormat4.fmt)(free)} of ${(0, import_tipFormat4.fmt)(pop)}` })));
      const list2 = ownCities2().map(({ id, c }) => ({ id: String(id), v: Math.floor(Number(c.citizens)) })).filter((x) => Number.isFinite(x.v)).sort((a, b) => b.v - a.v);
      const n = list2.length, avg = n ? list2.reduce((a, x) => a + x.v, 0) / n : 0, me = list2.findIndex((x) => x.id === String(cityId));
      const diff = avg ? Math.round((free / avg - 1) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? import_tipFormat4.TIP_COLORS.red : diff > 0 ? import_tipFormat4.TIP_COLORS.green : import_tipFormat4.TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : "";
      const figures2 = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${(0, import_tipFormat4.fmt)(free)}<span style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};"> free citizens</span></div><div style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      const goldBar = goldShareBar(cityId);
      if (goldBar) bars.push(goldBar);
      return (0, import_tipFormat4.tip)({
        minWidth: 300,
        title: `Free citizens \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`,
        topLines: tops,
        extraBars: bars,
        chipLines: goldBar ? [] : [[incomeChip(townIncome(cityId))]],
        notes: [rows.length ? "" : "Mine places show after the mine screen was seen once."],
        footer: figures2,
        age: ageSec(city)
      });
    },
    // Army / navy cell: the units of this town, the game's own tile in front of each.
    militaryTip(cityId, kind) {
      const city = town(cityId);
      if (!city) return null;
      const navy = kind === "navy";
      const defs = navy ? import_units6.TNT_FLEET_UNITS : import_units6.TNT_ARMY_UNITS;
      const counts = (navy ? city.fleet : city.army) || {};
      const rows = defs.map((u) => ({ u, n: parseInt(counts[u.code]) || 0 })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n);
      const total = rows.reduce((a, r) => a + r.n, 0) || (navy ? city.navy : city.militaryUnits);
      const name = navy ? "Navy" : "Army";
      if (!rows.length) return (0, import_tipFormat4.tip)({ title: `${name} \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`, tag: Number.isFinite(total) ? (0, import_tipFormat4.fmt)(total) : "", notes: [Number.isFinite(total) ? "Units by type show after the troops view was seen." : "Troops not seen in this town yet."] });
      const prod = productionBlock(cityId, navy ? "fleet" : "army");
      return unitListTip({ kind: navy ? "fleet" : "army", place: (0, import_icons5.cityLabel)(city, cityId), box: { units: counts }, topLines: prod ? [[prod.html]] : void 0 });
    },
    // Header icon of a unit / ship column: the help page's stats (base values) and weapons.
    unitTip(code) {
      const u = [...import_units6.TNT_ARMY_UNITS, ...import_units6.TNT_FLEET_UNITS].find((x) => x.code === code), st = import_unitStats3.TNT_UNIT_STATS[code];
      if (!u || !st) return null;
      const peers = Object.entries(import_unitStats3.TNT_UNIT_STATS).filter(([c]) => c < "s300" === code < "s300").map(([, v]) => v);
      const top = (f) => Math.max(1, ...peers.map(f));
      const dmgOf = (v) => Math.max(...v.weapons.map((w) => w[1]));
      const statBar = (label, val2, f, kind) => (0, import_tipFormat4.bar)({ pct: val2 / top(f) * 100, label, right: (0, import_tipFormat4.fmt)(val2), kind });
      const rflags = import_tnt24.tnt.data.storage.research || {};
      const hasRes = (c, v) => !v.req || !v.req.research || rflags[v.req.research.id] === true || Object.values(towns()).some((ct) => (parseInt((v.req.building === 5 ? ct.fleet : ct.army)?.[c]) || 0) > 0);
      const speedBar = (me, myCode) => {
        const mine = Object.entries(import_unitStats3.TNT_UNIT_STATS).filter(([c, v]) => c < "s300" === myCode < "s300" && hasRes(c, v)).map(([, v]) => v.speed);
        const fastest = Math.max(1, ...mine, ...hasRes(myCode, me) ? [me.speed] : []);
        return (0, import_tipFormat4.bar)({ pct: Math.min(100, me.speed / fastest * 100), label: "Speed vs fastest researched", right: `${(0, import_tipFormat4.fmt)(me.speed)} / ${(0, import_tipFormat4.fmt)(fastest)}`, kind: "warn" });
      };
      const bars = [statBar("Hit points", st.hp, (v) => v.hp, "ok"), statBar("Max damage", dmgOf(st), dmgOf, "bad"), ...st.armor > 0 ? [statBar("Armour", st.armor, (v) => v.armor, "info")] : [], speedBar(st, code)];
      const chips = [(0, import_tipFormat4.chip)({ label: "size", value: (0, import_tipFormat4.fmt)(st.size) }), ...st.armor > 0 ? [] : [(0, import_tipFormat4.chip)({ label: "armour", value: "none" })]];
      const up = workshopLine(code);
      const perHead = [
        (0, import_tipFormat4.chip)({ label: ic("citizens"), value: (0, import_tipFormat4.fmt)(st.citizens || 0), unit: "inhabitants" }),
        (0, import_tipFormat4.chip)({ label: GOLD_ICON, value: (0, import_tipFormat4.fmt)(Math.round(upkeepAfter(st.upkeep || 0, code < "s300" ? "fleet" : "army") * 100) / 100), unit: upkeepUnit(code < "s300" ? "fleet" : "army") }),
        ...st.load ? [(0, import_tipFormat4.chip)({ label: SHIP_ICON, value: (0, import_tipFormat4.fmt)(st.load), unit: "load" })] : [],
        ...st.upkeep ? [(0, import_tipFormat4.chip)({ label: "damage per upkeep", value: (Math.max(...st.weapons.map((w) => w[1])) / upkeepAfter(st.upkeep, code < "s300" ? "fleet" : "army")).toFixed(1) })] : []
      ];
      const cities = Object.values(towns());
      const owned = cities.some((c) => (parseInt((st.req && st.req.building === 5 ? c.fleet : c.army)?.[code]) || 0) > 0);
      const reqChips = [], reqBars = [];
      if (st.req) {
        const stats = cities.map((c) => (0, import_unitAvailability2.unitStatus)(st.req, c, import_tnt24.tnt.data.storage.research || {}, true).building);
        const known = stats.filter((b) => b && b.have !== null).map((b) => b.have);
        const best = known.length ? Math.max(...known) : null;
        reqChips.push((0, import_tipFormat4.chip)({ label: st.req.buildingName, value: `${st.req.level}${best === null ? "" : " (best town " + best + ")"}`, kind: best === null ? "est" : best >= st.req.level ? "good" : "bad" }));
        if (best !== null) reqBars.push((0, import_tipFormat4.bar)({ pct: Math.min(100, best / st.req.level * 100), label: st.req.buildingName, right: `${best} / ${st.req.level}`, kind: best >= st.req.level ? "ok" : "bad" }));
        if (st.req.research) {
          const has = owned ? true : (import_tnt24.tnt.data.storage.research || {})[st.req.research.id];
          reqChips.push((0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("research", "research needed"), value: `${st.req.research.name}${has === true ? "" : has === false ? " - missing" : " - unknown"}`, kind: has === true ? "good" : has === false ? "bad" : "est" }));
          if (has !== true) {
            const ri = import_tnt24.tnt.data.storage.researchInfo || {};
            const plan2 = (0, import_researchPlan.researchPlan)(st.req.research.id, import_tnt24.tnt.data.storage.research || {}, import_research.TNT_RESEARCH, ri.points || 0, ri.perHour || 0);
            if (has === false && plan2.missing.length) {
              reqChips.push((0, import_tipFormat4.chip)({ label: "researches to go", value: String(plan2.missing.length), kind: "bad" }));
              reqChips.push((0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("research", "research points needed"), value: plan2.points ? (0, import_tipFormat4.fmt)(plan2.points) + (plan2.unknownCost ? "+" : "") : "?", kind: plan2.unknownCost ? "est" : void 0 }));
              if (plan2.hours !== null && plan2.points) reqChips.push((0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("time", "time to the research"), value: plan2.hours <= 0 ? "enough points" : "~" + (0, import_resourceInfo5.formatDuration)(plan2.hours * 3600), kind: "est" }));
              if (plan2.points && ri.points) reqBars.push((0, import_tipFormat4.bar)({ pct: Math.min(100, ri.points / plan2.points * 100), label: (0, import_icons5.icon)("research") + " Research points", right: `${(0, import_tipFormat4.fmt)(ri.points)} / ${(0, import_tipFormat4.fmt)(plan2.points)}`, kind: ri.points >= plan2.points ? "ok" : "warn" }));
            } else if (has === void 0) {
              reqChips.push((0, import_tipFormat4.chip)({ label: "tip", value: "open the Research Advisor to read your researches", kind: "est" }));
            }
          }
        }
      }
      const tbl = import_tnt24.tnt.tooltip.legendTable(["Weapon", "Damage", "Accuracy"], st.weapons.map((w) => ({ sw: null, cells: [w[0], bold((0, import_tipFormat4.fmt)(w[1])), `${w[2]}%`] })));
      return (0, import_tipFormat4.tip)({
        minWidth: 240,
        title: u.name,
        tag: bold((0, import_tipFormat4.fmt)(Math.max(...st.weapons.map((w) => w[1])))),
        extraBars: [...bars, ...reqBars],
        chipLines: [chips, costChips(st.cost, "cost"), perHead, reqChips, up, [tbl]],
        notes: [`${st.role}. The tag is the strongest weapon (max damage per unit). Cost, upkeep and inhabitants are per unit (upkeep per hour is assumed). Base values from the game help page; click the icon to open it (this also reads which researches you have). A dimmed unit in the table cannot be trained yet.`]
      });
    },
    // Count cell of a unit / ship type: this town (cityId 'all' = every town, one row per town) with its hit points and max damage.
    unitCellTip(code, cityId) {
      const u = [...import_units6.TNT_ARMY_UNITS, ...import_units6.TNT_FLEET_UNITS].find((x) => x.code === code), st = import_unitStats3.TNT_UNIT_STATS[code];
      if (!u || !st) return null;
      const kind = u.kind === "fleet" ? "fleet" : "army";
      const each = Math.max(...st.weapons.map((w) => w[1]));
      const cities = towns();
      const own = cityId === "all" ? Object.values(cities) : [cities[cityId]].filter(Boolean);
      const rows = own.map((c) => ({ c, n: parseInt(c[kind]?.[code]) || 0 })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n);
      const n = rows.reduce((a, r) => a + r.n, 0);
      const prod = cityId === "all" ? null : productionBlock(cityId, kind), inc = cityId === "all" ? null : incomingBlock(cityId, null, true, kind === "fleet" ? "fleet" : "army");
      const extra = [inc ? [inc.html] : null, prod ? [prod.html] : null].filter(Boolean);
      if (!n) return extra.length ? (0, import_tipFormat4.tip)({ minWidth: 260, title: `${u.name} \xB7 ${(0, import_icons5.cityLabel)(cities[cityId], cityId)}`, topLines: extra, notes: ["None stationed yet."] }) : null;
      const tot = (0, import_damage3.groupTotals)({ [code]: n });
      const scope = (0, import_damage3.groupTotals)(cityId === "all" ? import_tnt24.tnt.dataCollector.calculateTotals()[kind] || {} : cities[cityId]?.[kind] || {});
      const share = (label, a, b, k) => b > 0 ? (0, import_tipFormat4.bar)({ pct: a / b * 100, label, right: `${Math.round(a / b * 100)}%`, kind: k }) : "";
      const shareBars2 = [share("Share of damage", tot.damage, scope.damage, "bad"), share("Share of hit points", tot.hp, scope.hp, "ok"), share("Share of upkeep", tot.upkeep, scope.upkeep, "warn")].filter(Boolean);
      const lines = [totalChips(tot, kind === "fleet" ? "fleet" : "army"), costChips(tot.cost, "built for"), workshopLine(code)];
      if (cityId === "all" && rows.length > 1) lines.push([import_tnt24.tnt.tooltip.legendTable(["Town", "Count", "Dmg", "Upkeep"], rows.map((r) => ({ sw: null, cells: [(0, import_icons5.cityLabel)(r.c), (0, import_tipFormat4.fmt)(r.n), bold((0, import_tipFormat4.fmt)(r.n * each)), (0, import_tipFormat4.fmt)(Math.round(upkeepAfter(r.n * (st.upkeep || 0), kind === "fleet" ? "fleet" : "army")))] })))]);
      return (0, import_tipFormat4.tip)({
        minWidth: 220,
        title: `${u.name}${cityId === "all" ? " - all towns" : " \xB7 " + (0, import_icons5.cityLabel)(own[0], cityId)}`,
        tag: bold((0, import_tipFormat4.fmt)(n)),
        topLines: extra,
        extraBars: shareBars2,
        chipLines: lines,
        notes: [`Each: ${(0, import_tipFormat4.fmt)(each)} damage, ${(0, import_tipFormat4.fmt)(st.hp)} hit points, ${(0, import_tipFormat4.fmt)(Math.round(upkeepAfter(st.upkeep || 0, kind === "fleet" ? "fleet" : "army") * 100) / 100)} upkeep (gold per hour${upkeepFactor(kind === "fleet" ? "fleet" : "army") === null ? ", before research" : ", after research"}), ${(0, import_tipFormat4.fmt)(st.citizens || 0)} inhabitants. Base values.`]
      });
    },
    // One Big Full Army / Navy handle: what it holds and what is missing.
    // away: a handle of units standing in a foreign town ({ box, home, town } from abroadList)
    // An army / navy button on the world and island views: the layout of the table's Army / Navy tooltips (unitListTip).
    // town: { name, producedTradegood }, away: the units stand abroad
    badgeTip(kind, box2, town2, away = false) {
      const label = (0, import_icons5.cityLabel)({ ...town2, name: escHtml(town2.name) });
      return unitListTip({ kind, place: away ? `${label} (abroad)` : label, box: box2 });
    },
    // The enemy chip of an island on the world view: each player with their towns there and the town levels.
    enemyTownsTip(players) {
      const frames = players.map((p) => (0, import_tipFormat4.frame)(escHtml(p.name), p.towns.map((t) => `<div style="display:flex;justify-content:space-between;gap:14px;"><span>${escHtml(t.name)}</span><b style="color:#000;">${t.level ? (0, import_tipFormat4.fmt)(t.level) : ""}</b></div>`).join("")));
      return (0, import_tipFormat4.tip)({ minWidth: 200, title: "Enemy towns here", extraBars: frames });
    },
    fullForceTip(kind, index, cityId, away) {
      const force = import_fullForce5.FULL_FORCES[kind];
      const city = away ? null : town(cityId), set = (0, import_fullForce5.fullSet)(import_tnt24.tnt.settings.get(force.setting), force.defaults), box2 = away ? away.box : (0, import_fullForce5.forceBoxes)(city?.[kind], set)[index];
      if (!box2) return null;
      const place2 = away ? `${escHtml(away.town)} (from ${escHtml(away.homes)})` : (0, import_icons5.cityLabel)(city, cityId);
      const name = kind === "army" ? "army" : "navy";
      return unitListTip({ kind, place: place2, box: box2, note: box2.extra ? `These fit in no full ${name}. Drag the handle to another town to send them.` : `Drag the handle to another town to send ${box2.full ? `this ${name}` : "these units"}.` });
    },
    // A unit, total or damage cell of an Abroad row where the town has its own garrison: a duel, ours against theirs.
    // what: a unit code, 'total' or 'damage'
    abroadTip(kind, what, townId) {
      const defs = kind === "fleet" ? import_units6.TNT_FLEET_UNITS : import_units6.TNT_ARMY_UNITS;
      const unit = defs.find((x) => x.code === what), c = comparedTown(townId, kind);
      if (!c || !unit && what !== "total" && what !== "damage" || unit && !import_unitStats3.TNT_UNIT_STATS[what]) return null;
      const force = kind === "fleet" ? "navy" : "army";
      const counts = (side2) => side2?.byCode || {};
      const value = (byCode) => unit ? parseInt(byCode[what]) || 0 : what === "damage" ? (0, import_damage3.groupMaxDamage)(byCode).total : defs.reduce((x, u) => x + (parseInt(byCode[u.code]) || 0), 0);
      const mine = value(counts(c.ours)), theirs = value(counts(c.foe)), coming = value(counts(c.coming)), d = mine - theirs;
      const who = String(c.owner || "Theirs").replace(/</g, "&lt;");
      const ratio = (x, y) => x / y >= 10 ? Math.round(x / y) : Math.round(x / y * 10) / 10;
      const verdict = !theirs ? "they have none" : !mine ? "you have none" : d === 0 ? "even" : ratio(Math.max(mine, theirs), Math.min(mine, theirs)) === 1 ? d > 0 ? "you lead, barely" : "they lead, barely" : d > 0 ? `you lead ${ratio(mine, theirs)} : 1` : `they lead ${ratio(theirs, mine)} : 1`;
      const BROWN = "#c99a62";
      const sign = (ch, col, title, size = 18) => `<span title="${title}" style="font-size:${size}px;line-height:${size + 12}px;color:${col};">${ch}</span>`;
      const picture = unit ? spriteIcon(unit, 40) : what === "damage" ? sign("\u2694", "#000", "max damage", 28) : sign("\u03A3", "#000", `all ${force} units`, 28);
      const side = (n, name2, col, align, more = "") => `<div style="flex:1;text-align:${align};"><div style="font-size:22px;line-height:24px;font-weight:bold;color:${col};">${(0, import_tipFormat4.fmt)(n)}</div><div style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};">${name2}${more}</div></div>`;
      const versus = `<div style="display:flex;align-items:center;gap:8px;margin:2px 0;">${side(mine, "You", import_tipFormat4.TIP_COLORS.green, "right", coming ? ` <b style="color:#8a5a22 !important;">+${(0, import_tipFormat4.fmt)(coming)} on the way</b>` : "")}<div style="line-height:0;">${picture}</div>${side(theirs, who, import_tipFormat4.TIP_COLORS.red, "left")}</div>`;
      const plus = (n) => n ? ` <span style="color:#4a2a00;">+${(0, import_tipFormat4.fmt)(n)}</span>` : "";
      const duel = (x, more, y, label, right) => (0, import_tipFormat4.segBar)({ segs: [{ n: x, color: "#7cc47c" }, { n: more, color: BROWN, title: "on the way" }, { n: y, color: "#ea6b62" }], label, right });
      const all = mine + coming + theirs || 1;
      const tug = duel(mine, coming, theirs, `${Math.round(mine / all * 100)}%`, `${Math.round(theirs / all * 100)}%`);
      const scaled = (n, extra, max, color2, label) => (0, import_tipFormat4.segBar)({ segs: [{ n, color: color2 }, { n: extra, color: BROWN, title: "on the way" }, { n: max - n - extra, color: "transparent" }], label, right: `${(0, import_tipFormat4.fmt)(n)}${plus(extra)}` });
      const pair = (icn, label, x, y, more) => {
        const max = Math.max(x + more, y, 1);
        return (0, import_tipFormat4.iconBar)(icn, scaled(x, more, max, "#7cc47c", label) + scaled(y, 0, max, "#ea6b62", ""));
      };
      const heart = sign("\u2665", import_tipFormat4.TIP_COLORS.red, "hit points"), swords = sign("\u2694", "#000", "max damage");
      const us = (0, import_damage3.groupTotals)(counts(c.ours)), them = (0, import_damage3.groupTotals)(counts(c.foe)), on = (0, import_damage3.groupTotals)(counts(c.coming));
      const army = (0, import_tipFormat4.frame)(`Whole ${force}`, pair(heart, "Hit points", us.hp, them.hp, on.hp) + (what === "damage" ? "" : pair(swords, "Max damage", us.damage, them.damage, on.damage)));
      let detail;
      if (unit) {
        const st = import_unitStats3.TNT_UNIT_STATS[what];
        detail = (0, import_tipFormat4.frame)(unit.name, pair(heart, "Hit points", mine * st.hp, theirs * st.hp, coming * st.hp) + pair(swords, "Max damage", mine * (0, import_damage3.unitMaxDamage)(what), theirs * (0, import_damage3.unitMaxDamage)(what), coming * (0, import_damage3.unitMaxDamage)(what)));
      } else {
        const each = (code) => what === "damage" ? (0, import_damage3.unitMaxDamage)(code) : 1;
        const of = (s, code) => (parseInt(counts(s)[code]) || 0) * each(code);
        const rows = defs.map((u) => ({ u, x: of(c.ours, u.code), y: of(c.foe, u.code), more: of(c.coming, u.code) })).filter((r) => r.x + r.y + r.more > 0);
        detail = (0, import_tipFormat4.frame)(what === "damage" ? "Damage by unit" : "Unit by unit", rows.map((r) => (0, import_tipFormat4.iconBar)(spriteIcon(r.u), duel(r.x, r.more, r.y, `${(0, import_tipFormat4.fmt)(r.x)}${plus(r.more)}`, (0, import_tipFormat4.fmt)(r.y)))).join(""));
      }
      let answer = "";
      if (d < 0) {
        const athome = Object.values(towns()).reduce((x, t) => x + value(t[kind] || {}), 0);
        const use = Math.min(athome, Math.max(0, -d - coming)), short = Math.max(0, -d - coming - use);
        const few = (n) => n >= 1e4 ? `${Math.round(n / 1e3)}k` : (0, import_tipFormat4.fmt)(n);
        const parts = [`${few(mine)} here`, coming ? `${few(coming)} coming` : "", use ? `${few(use)} at home` : ""].filter(Boolean).join(" \xB7 ");
        answer = (0, import_tipFormat4.frame)(
          `To match them: ${(0, import_tipFormat4.fmt)(-d)} more${what === "damage" ? " damage" : ""}`,
          (0, import_tipFormat4.segBar)({ segs: [{ n: mine, color: "#7cc47c", title: "here" }, { n: Math.min(coming, -d), color: BROWN, title: "on the way" }, { n: use, color: "#8fb8e0", title: "in your towns" }, { n: short, color: "#ea6b62", title: "missing" }], label: parts, right: short ? `${few(short)} missing` : "enough" })
        );
      }
      const lead = `<div style="text-align:center;font-size:13px;margin:0 0 2px;">${bold(verdict, d < 0 ? import_tipFormat4.TIP_COLORS.red : d > 0 ? import_tipFormat4.TIP_COLORS.green : "#000")}</div>`;
      let forecast = "";
      if (kind === "army" && theirs) {
        const show = (p, label) => {
          const word = p.outcome === "win" ? "you win" : p.outcome === "lose" ? "they win" : "no winner yet";
          const loser = p.outcome === "win" ? "they" : "you";
          const why = p.outcome === "open" ? p.rounds < 40 ? `both run out of morale in round ${p.rounds}` : `after ${p.rounds} rounds` : p.fled ? `${loser} run out of morale in round ${p.rounds}` : `${loser === "they" ? "all their" : "all your"} units fall by round ${p.rounds}`;
          const col = p.outcome === "win" ? import_tipFormat4.TIP_COLORS.green : p.outcome === "lose" ? import_tipFormat4.TIP_COLORS.red : "#000";
          return `<div style="text-align:center;font-size:12px;">${label}${bold(word, col)} <span style="color:${import_tipFormat4.TIP_COLORS.mute};font-size:10.5px;">${why}</span></div>` + (0, import_tipFormat4.segBar)({ segs: [{ n: p.mine, color: "#7cc47c", title: "your hit points left" }, { n: 2 - p.mine - p.theirs, color: "transparent" }, { n: p.theirs, color: "#ea6b62", title: "their hit points left" }], label: `yours left ${Math.round(p.mine * 100)}%`, right: `theirs left ${Math.round(p.theirs * 100)}%` });
        };
        const now = (0, import_battleSim.predict)(counts(c.ours), counts(c.foe), c.level, { wall: true });
        const all2 = { ...counts(c.ours) };
        for (const [code, n] of Object.entries(counts(c.coming))) all2[code] = (all2[code] || 0) + n;
        forecast = (0, import_tipFormat4.frame)(
          `Battle prediction \xB7 ${c.level ? `Town Hall ${c.level}` : "Town Hall unknown, 25+ assumed"}`,
          (c.coming?.total ? show((0, import_battleSim.predict)(all2, counts(c.foe), c.level, { wall: true }), "with those coming: ") : "") + show(now, c.coming?.total ? "now: " : "")
        );
      }
      const name = unit ? unit.name : what === "damage" ? "Max damage" : kind === "fleet" ? "All ships" : "All units";
      return (0, import_tipFormat4.tip)({
        minWidth: 300,
        title: `${name} \xB7 ${String(c.name).replace(/</g, "&lt;")}`,
        // the total and damage tooltips are tall already: the prediction sums up the whole army there
        extraBars: [mute(forecast ? "Estimate from base values, with their town wall; no upgrades or allies." : "Base values; their workshop upgrades cannot be seen."), forecast && !unit ? "" : army, detail, answer, versus, tug, lead, forecast],
        age: c.readAt ? (Date.now() - c.readAt) / 1e3 : void 0
      });
    },
    // Damage cell of the Army / Navy table (cityId 'all' = the Total row): max damage per unit type, count x strongest weapon.
    damageTip(cityId, kind) {
      const navy = kind === "fleet";
      const defs = navy ? import_units6.TNT_FLEET_UNITS : import_units6.TNT_ARMY_UNITS;
      const cities = towns();
      let counts, title;
      if (cityId === "all") {
        counts = import_tnt24.tnt.dataCollector.calculateTotals()[kind] || {};
        title = `${navy ? "Navy" : "Army"} max damage - all towns`;
      } else {
        const city = cities[cityId];
        if (!city) return null;
        counts = city[kind] || {};
        title = `${navy ? "Navy" : "Army"} max damage \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`;
      }
      const { total, rows } = (0, import_damage3.groupMaxDamage)(counts);
      const tot = (0, import_damage3.groupTotals)(counts);
      if (!rows.length) return (0, import_tipFormat4.tip)({ title, notes: ["No units seen in the troops view yet (or none stationed)."] });
      const nameOf = (code) => defs.find((u) => u.code === code);
      const segs = rows.map((r, i) => ({ n: r.sum, color: color(i, rows.length), title: `${nameOf(r.code)?.name || r.code} ${(0, import_tipFormat4.fmt)(r.sum)}` }));
      const tbl = import_tnt24.tnt.tooltip.legendTable(["", "Count", "Dmg each", "Sum", "Hit points"], rows.map((r) => {
        const u = nameOf(r.code);
        const w = import_unitStats3.TNT_UNIT_STATS[r.code]?.weapons || [];
        return { sw: null, cells: [`${u ? spriteIcon(u) : ""}${u?.name || r.code}`, (0, import_tipFormat4.fmt)(r.n), `${(0, import_tipFormat4.fmt)(r.each)}`, bold((0, import_tipFormat4.fmt)(r.sum)), (0, import_tipFormat4.fmt)(r.n * (import_unitStats3.TNT_UNIT_STATS[r.code]?.hp || 0))], title: w.map((x) => `${x[0]} ${x[1]}`).join(" / ") };
      }));
      const recon = [];
      if (cityId === "all") {
        const f = import_tnt24.tnt.ikariam.get.player.finances();
        const gameUp = f && Number.isFinite(f.upkeep) ? Math.abs(f.upkeep) : null;
        if (gameUp !== null) {
          const calc = import_tnt24.tnt.dataCollector.calculateTotals(), disc = import_tnt24.tnt.data.storage.upkeepDiscount;
          const rawA = (0, import_damage3.groupTotals)(calc.army || {}).upkeep, rawF = (0, import_damage3.groupTotals)(calc.fleet || {}).upkeep;
          const mine = disc ? Math.round(rawA * (1 - disc.army / 100)) + Math.round(rawF * (1 - disc.fleet / 100)) : rawA + rawF, diff = gameUp - mine;
          if (!disc) recon.push((0, import_tipFormat4.chip)({ label: "tip", value: "open the game Finances screen once to apply your research discount", kind: "est" }));
          else if (Math.abs(diff) > 1) recon.push((0, import_tipFormat4.chip)({ label: "game upkeep", value: (0, import_tipFormat4.fmt)(gameUp), unit: "/h" }), (0, import_tipFormat4.chip)({ label: "difference", value: (0, import_tipFormat4.fmt)(diff), kind: "est" }));
        }
      }
      return (0, import_tipFormat4.tip)({
        minWidth: 300,
        title,
        tag: bold((0, import_tipFormat4.fmt)(total)),
        extraBars: [(0, import_tipFormat4.segBar)({ segs, label: `${rows.length} types`, right: (0, import_tipFormat4.fmt)(total) })],
        chipLines: [totalChips(tot, navy ? "fleet" : "army"), costChips(tot.cost, "built for"), ...recon.length ? [recon] : [], [tbl]],
        notes: ["Upkeep (gold per hour, after your research discount once the Finances screen was seen) and inhabitants are the sum over the units. Max damage = count x the damage of the unit's strongest weapon, base values from the game help pages. Accuracy, enemy armor, research and upgrades are not included."]
      });
    },
    // Header icons Population / Citizens / Military / Navy: all own towns, one bar split per town and a table.
    groupTip(key2) {
      const def = {
        population: { title: "Population", val: (c) => Math.round(Number(c.population)), cols: [(0, import_icons5.icon)("population", "inhabitants"), (0, import_icons5.icon)("citizen", "free citizens"), (0, import_icons5.icon)("citizen", "free citizens") + " %", (0, import_icons5.icon)("scientist", "scientists")], extra: (c, v) => {
          const f = Math.floor(Number(c.citizens)), sc = sciOf(c);
          return [bold((0, import_tipFormat4.fmt)(v)), (0, import_tipFormat4.fmt)(f), `${v ? Math.round(f / v * 100) : 0}%`, sc !== null ? (0, import_tipFormat4.fmt)(sc) : mute("?")];
        } },
        citizens: { title: "Free citizens", val: (c) => Math.floor(Number(c.citizens)), cols: [(0, import_icons5.icon)("citizen", "free citizens"), (0, import_icons5.icon)("population", "inhabitants"), (0, import_icons5.icon)("citizen", "free citizens") + " %"], extra: (c, v) => {
          const p = Math.round(Number(c.population));
          return [bold((0, import_tipFormat4.fmt)(v)), (0, import_tipFormat4.fmt)(p), `${p ? Math.round(v / p * 100) : 0}%`];
        } },
        militaryUnits: { title: "Army", val: (c) => c.militaryUnits, cols: ["Units"], extra: (c, v) => [bold((0, import_tipFormat4.fmt)(v))] },
        navy: { title: "Navy", val: (c) => c.navy, cols: ["Ships"], extra: (c, v) => [bold((0, import_tipFormat4.fmt)(v))] }
      }[key2];
      if (!def) return null;
      const rows = ownCities2().map(({ c }) => ({ c, v: def.val(c) })).filter((r) => Number.isFinite(r.v)).sort((a, b) => b.v - a.v);
      if (!rows.length) return (0, import_tipFormat4.tip)({ title: `${def.title} - nothing seen yet` });
      const total = rows.reduce((a, r) => a + r.v, 0);
      const segs = rows.map((r, i) => ({ n: r.v, color: color(i, rows.length), title: `${r.c.name}: ${(0, import_tipFormat4.fmt)(r.v)}` }));
      const sum = (f) => rows.reduce((a, r) => a + f(r.c), 0);
      const sciKnown = rows.filter((r) => sciOf(r.c) !== null);
      const sciTot = sciKnown.length ? bold((0, import_tipFormat4.fmt)(sciKnown.reduce((a, r) => a + sciOf(r.c), 0)) + (sciKnown.length < rows.length ? "+" : "")) : mute("?");
      const tot = key2 === "population" ? [bold((0, import_tipFormat4.fmt)(total)), (0, import_tipFormat4.fmt)(sum((c) => Math.floor(Number(c.citizens)) || 0)), "", sciTot] : key2 === "citizens" ? [bold((0, import_tipFormat4.fmt)(total)), (0, import_tipFormat4.fmt)(sum((c) => Math.round(Number(c.population)) || 0)), ""] : [bold((0, import_tipFormat4.fmt)(total))];
      const tbl = import_tnt24.tnt.tooltip.legendTable(["City", ...def.cols], [
        ...rows.map((r, i) => ({ sw: color(i, rows.length), cells: [(0, import_icons5.cityLabel)(r.c), ...def.extra(r.c, r.v)] })),
        { sw: "transparent", total: true, cells: [bold("Total"), ...tot] }
      ]);
      const oldest = Math.max(...rows.map((r) => Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return (0, import_tipFormat4.tip)({ minWidth: 300, title: `${def.title} - ${rows.length} ${rows.length === 1 ? "city" : "cities"}`, tag: bold((0, import_tipFormat4.fmt)(total)), extraBars: [(0, import_tipFormat4.segBar)({ segs })], chipLines: [[tbl]], footer: key2 === "population" && sciKnown.length < rows.length ? "? = open that town's Town Hall once" : "", age: oldest || void 0 });
    },
    // Total row cell of a resource: where the stock is, and how much of it a pillager could take.
    totalTip(key2) {
      const rows = ownCities2().map(({ c }) => ({ c, v: Number.isFinite(c[key2]) ? c[key2] : null })).filter((r) => r.v !== null).sort((a, b) => b.v - a.v);
      if (!rows.length) return null;
      const total = rows.reduce((a, r) => a + r.v, 0);
      const segs = rows.map((r, i) => ({ n: r.v, color: color(i, rows.length), title: `${r.c.name}: ${(0, import_tipFormat4.fmt)(r.v)}` }));
      let looted = 0, known = false;
      const lines = rows.map((r, i) => {
        const cap = r.c.capacity?.[key2], safe = (0, import_cityFacts3.warehouseSafe)(r.c);
        const loot = safe === null ? null : Math.max(0, r.v - safe);
        if (loot !== null) {
          known = true;
          looted += loot;
        }
        return { sw: color(i, rows.length), cells: [(0, import_icons5.cityLabel)(r.c), bold((0, import_tipFormat4.fmt)(r.v)), Number.isFinite(cap) && cap ? `${Math.round(r.v / cap * 100)}%` : "-", loot === null ? mute("?") : bold((0, import_tipFormat4.fmt)(loot), loot > 0 ? import_tipFormat4.TIP_COLORS.red : void 0)] };
      });
      lines.push({ sw: "transparent", total: true, cells: [bold("Total"), bold((0, import_tipFormat4.fmt)(total)), "", known ? bold((0, import_tipFormat4.fmt)(looted), looted > 0 ? import_tipFormat4.TIP_COLORS.red : void 0) : ""] });
      const oldest = Math.max(...rows.map((r) => Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return (0, import_tipFormat4.tip)({ minWidth: 320, title: `${RES_NAME2[key2]} - total stock`, tag: bold((0, import_tipFormat4.fmt)(total)), extraBars: [(0, import_tipFormat4.segBar)({ segs })], chipLines: [[import_tnt24.tnt.tooltip.legendTable(["City", "Stock", "Full", "Lootable"], lines)]], age: oldest || void 0 });
    },
    // Total row label: the player's gold (the header gives the whole player only; per town gold is not collected yet).
    financesTip() {
      const f = import_tnt24.tnt.ikariam.get.player.finances();
      if (!f || !Number.isFinite(f.income)) return (0, import_tipFormat4.tip)({ title: "Finances", notes: ["Not seen yet."] });
      const income = f.income, upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), costs = upkeep + sci, net = income - costs;
      const pct2 = income > 0 ? Math.round(costs / income * 100) : 100;
      const sg = (v) => `${v < 0 ? "-" : "+"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`;
      const nc = net < 0 ? import_tipFormat4.TIP_COLORS.red : import_tipFormat4.TIP_COLORS.green;
      const row = (label, v, col) => ({ sw: null, cells: [label, bold(sg(v), col), sg(v * 24)] });
      const tbl = import_tnt24.tnt.tooltip.legendTable(["", "/h", "/24h"], [
        row("Income", income, import_tipFormat4.TIP_COLORS.green),
        row("Upkeep", -upkeep, upkeep ? import_tipFormat4.TIP_COLORS.red : void 0),
        row("Scientists' upkeep", -sci, sci ? import_tipFormat4.TIP_COLORS.red : void 0),
        { sw: null, total: true, cells: [bold("Net"), bold(sg(net), nc), bold(sg(net * 24), nc)] }
      ]);
      return (0, import_tipFormat4.tip)({
        minWidth: 280,
        title: "Finances",
        tag: bold(Number.isFinite(f.gold) ? (0, import_tipFormat4.fmt)(Math.round(f.gold)) : "", ""),
        bar: { pct: Math.min(100, pct2), kind: pct2 >= 100 ? "bad" : pct2 >= 85 ? "warn" : "ok", label: `Costs take ${pct2}% of income`, right: `Net ${sg(net)}/h` },
        lowerBars: costs ? [(0, import_tipFormat4.segBar)({ segs: [{ n: upkeep, color: RED, title: `upkeep ${(0, import_tipFormat4.fmt)(upkeep)}` }, { n: sci, color: YELLOW, title: `scientists ${(0, import_tipFormat4.fmt)(sci)}` }], label: `Upkeep ${(0, import_tipFormat4.fmt)(upkeep)}`, right: `Scientists ${(0, import_tipFormat4.fmt)(sci)}` })] : [],
        chipLines: [[tbl], [Number.isFinite(f.ambrosia) ? (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("ambrosia"), value: (0, import_tipFormat4.fmt)(f.ambrosia), kind: "gold" }) : null, Number.isFinite(f.gold) ? (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("gold", "gold in 24h") + " in 24h", value: `~${(0, import_tipFormat4.fmt)(Math.round(f.gold + net * 24))}`, kind: "est" }) : null]],
        notes: ["Whole player, per hour (unit assumed). Per town gold is not collected yet."]
      });
    },
    // Extras of the resource cell tooltip (called from resourceTip): { lowerBars, chipLines }.
    resourceExtras(city, key2, f, cityId) {
      let safeBar = null;
      const lowerBars = [], chipLines = [], frames = [];
      const prod = ownCities2().map(({ c }) => ({ c, f: (0, import_resourceInfo5.resourceFacts)(c, key2) })).filter((x) => x.f.produced).sort((a, b) => (b.f.stock || 0) - (a.f.stock || 0));
      if (prod.length && optOn("tooltipShowProduction")) {
        const hi2 = Math.max(1, ...prod.map((x) => x.f.perHour || 0)), lo = Math.min(...prod.map((x) => x.f.perHour || 0));
        const hueOf = (v) => hi2 > lo ? Math.round((v - lo) / (hi2 - lo) * 120) : 120;
        const perHourCell = (v) => `<span style="position:relative;display:block;margin-left:14px;min-width:84px;text-align:right;"><span style="position:absolute;left:0;top:1px;bottom:1px;width:${Math.max(4, Math.round(v / hi2 * 100))}%;background:hsl(${hueOf(v)},55%,66%);border-radius:2px;"></span><span style="position:relative;padding-right:3px;">${bold(`+${(0, import_tipFormat4.fmt)(v)}`)}</span></span>`;
        const rowsP = prod.map((x) => ({ sw: null, cells: [key2 === "wood" ? ic(0) + " " + (0, import_icons5.cityLabel)(x.c, "?", true) : (0, import_icons5.cityLabel)(x.c), bold((0, import_tipFormat4.fmt)(x.f.stock ?? 0)), perHourCell(x.f.perHour || 0)] }));
        rowsP.push({ sw: null, total: true, cells: [bold("Total"), bold((0, import_tipFormat4.fmt)(prod.reduce((a, x) => a + (x.f.stock || 0), 0))), bold(`+${(0, import_tipFormat4.fmt)(prod.reduce((a, x) => a + (x.f.perHour || 0), 0))}`)] });
        const tableP = import_tnt24.tnt.tooltip.legendTable(["Produced in", "Stock", "/h"], rowsP, [], 2);
        frames.push([(0, import_tipFormat4.frame)("Production", key2 === "wood" ? `<div class="tntNoCityOrder">${tableP}</div>` : tableP)]);
      }
      const inc = cityId ? incomingBlock(cityId, key2) : null;
      if (inc) {
        const sum = inc.total[key2] || 0;
        const after = f.stock !== null ? f.stock + sum : null;
        if (after !== null && f.capacity && after > f.capacity) chipLines.push([(0, import_tipFormat4.chip)({ label: "over capacity by", value: (0, import_tipFormat4.fmt)(after - f.capacity), kind: "bad" })]);
        frames.unshift([inc.html]);
      }
      const safe = (0, import_cityFacts3.warehouseSafe)(city);
      if (safe !== null && f.stock !== null) {
        const s = Math.min(f.stock, safe), loot = Math.max(0, f.stock - safe);
        const sb = (0, import_tipFormat4.segBar)({ segs: [{ n: s, color: GREEN, title: `safe ${(0, import_tipFormat4.fmt)(s)}` }, { n: loot, color: RED, title: `lootable ${(0, import_tipFormat4.fmt)(loot)}` }, { n: Math.max(0, safe - s), color: "rgba(0,0,0,0)", title: `room left ${(0, import_tipFormat4.fmt)(safe - s)}` }], label: `Safe ${(0, import_tipFormat4.fmt)(s)} / ${(0, import_tipFormat4.fmt)(safe)}`, right: loot > 0 ? `Lootable ${(0, import_tipFormat4.fmt)(loot)}` : `Room left ${(0, import_tipFormat4.fmt)(safe - s)}` });
        safeBar = (0, import_tipFormat4.iconBar)((0, import_icons5.icon)("safe", "theft security"), sb);
      }
      if (key2 === "wine") {
        const w = (0, import_cityFacts3.wineOutlook)(city, Date.now(), wineOf(city));
        const wine = wineRow(city, w);
        if (wine) lowerBars.push(wine);
        if (w && w.net < 0) {
          const short = Math.ceil(-w.net * 24 - w.stock);
          if (short > 0) chipLines.push([(0, import_tipFormat4.chip)({ label: "short for 24h", value: (0, import_tipFormat4.fmt)(short), kind: "bad" })]);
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
        const isl = import_tnt24.tnt.dataCollector.islandOfCity(id);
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
      const rows = [...groups.values()].map(({ k, isl, towns: towns3 }) => {
        const resKey = wood ? "wood" : import_resourceInfo5.TRADEGOOD_KEYS[isl.tradegoodType];
        const level = wood ? isl.woodLevel : isl.tradegoodLevel, end2 = wood ? isl.woodUpgradeEnd : isl.tradegoodUpgradeEnd;
        const endMs = Number.isFinite(end2) && end2 > 0 ? end2 > 1e12 ? end2 : end2 * 1e3 : 0;
        const mine = isl.mines?.[wood ? "wood" : "tradegood"];
        const cur = mine && Number.isFinite(level) && mine.level === level ? mine : null;
        const workers = cur ? towns3.reduce((a, t) => a + (Number.isFinite(cur.towns?.[t.id]?.workers) ? Math.round(cur.towns[t.id].workers) : 0), 0) : null;
        const known = cur ? towns3.filter((t) => Number.isFinite(cur.towns?.[t.id]?.workers)).length : 0;
        const pool = cur && cur.required > 0 ? Math.min(100, Math.round((Number.isFinite(cur.available) ? cur.available : 0) / cur.required * 100)) : null;
        const bonus = cur && Number.isFinite(cur.ratio) ? Math.round((cur.ratio - 1) * 1e4) / 100 : null;
        const perHour = resKey ? towns3.reduce((a, t) => {
          const f = (0, import_resourceInfo5.resourceFacts)(t.c, resKey);
          return a + (f.produced && Number.isFinite(f.perHour) ? f.perHour : 0);
        }, 0) : 0;
        return { k, isl, towns: towns3, resKey, level, upg: endMs > now ? endMs : 0, workers, known, pool, bonus, perHour };
      }).sort((a, b) => goodRank(a) - goodRank(b) || b.perHour - a.perHour || (b.level || 0) - (a.level || 0));
      const title = wood ? "Saw mills" : "Luxury mines";
      if (!rows.length) return (0, import_tipFormat4.tip)({ title: `${title} - nothing seen yet`, notes: ["Visit the island view of your towns first."] });
      const totalH = rows.reduce((a, r) => a + r.perHour, 0);
      const GOODS4 = { wood: "#8b5a2b", wine: "#8e44ad", marble: "#9a9a9a", crystal: "#4a90d9", sulfur: "#e8cf1c" };
      const sw = (i) => GOODS4[import_resourceInfo5.TRADEGOOD_KEYS[rows[i].isl.tradegoodType]] || color(i, rows.length);
      const u = (t) => mute(t);
      const tableRows = rows.map((r, i) => ({ sw: null, cells: [
        `${import_resourceInfo5.TRADEGOOD_KEYS[r.isl.tradegoodType] ? ic(RES_INDEX2[import_resourceInfo5.TRADEGOOD_KEYS[r.isl.tradegoodType]]) + " " : ""}${r.isl.name || "?"} ${u(`[${r.k}] x${r.towns.length}`)}`,
        Number.isFinite(r.level) ? bold(`${r.level}${r.upg ? bold(` \u25B8${r.level + 1}`, import_tipFormat4.TIP_COLORS.blue) : ""}`) : u("?"),
        r.workers === null ? u("-") : bold((0, import_tipFormat4.fmt)(r.workers)) + (r.known < r.towns.length ? u("+") : ""),
        r.pool === null ? u("-") : bold(`${r.pool}%`, r.pool >= 100 ? import_tipFormat4.TIP_COLORS.green : void 0),
        r.bonus === null ? u("-") : bold(`+${r.bonus}%`),
        r.perHour > 0 ? bold(`+${(0, import_tipFormat4.fmt)(r.perHour)}`) : u("0")
      ] }));
      tableRows.push({ sw: null, total: true, cells: [bold("Total"), "", "", "", "", bold(`+${(0, import_tipFormat4.fmt)(totalH)}`)] });
      const tbl = import_tnt24.tnt.tooltip.legendTable(["Island", "Lv", "Workers", "Next lvl", "Bonus", "/h"], tableRows);
      const segsIn = rows.filter((r) => r.perHour > 0).map((r) => ({ n: r.perHour, color: sw(rows.indexOf(r)), title: `${r.isl.name}: ${(0, import_tipFormat4.fmt)(r.perHour)}/h` }));
      const ORDER = ["wood", "wine", "marble", "crystal", "sulfur"];
      const goodOf = (g) => ORDER.indexOf(Object.keys(GOODS4).find((k) => GOODS4[k] === g.color) || "wood");
      const byGood = ORDER.map((_, gi) => segsIn.filter((g) => goodOf(g) === gi).sort((x, y) => y.n - x.n));
      const segs = [];
      while (byGood.some((l) => l.length)) byGood.forEach((l) => {
        if (l.length) segs.push(l.shift());
      });
      const notes = ["Workers: your workers on the island (+ = some town not seen yet). Next lvl: share of the building material donated. Bonus: production bonus of the mine. /h: your own production there."];
      const oldest = Math.max(0, ...rows.map((r) => r.isl.mines?.[wood ? "wood" : "tradegood"]?.seenAt ? (now - r.isl.mines[wood ? "wood" : "tradegood"].seenAt) / 1e3 : 0));
      return (0, import_tipFormat4.tip)({ minWidth: 420, title: `${title} - ${rows.length} ${rows.length === 1 ? "island" : "islands"}`, tag: bold(`+${(0, import_tipFormat4.fmt)(totalH)}/h`), extraBars: segs.length ? [(0, import_tipFormat4.segBar)({ segs, label: "Own production per island", right: `+${(0, import_tipFormat4.fmt)(totalH)}/h` })] : [], chipLines: [[tbl]], notes, age: oldest || void 0 });
    },
    // Building column header icon: what the building does and how it stands in every own town. Levels per town (bar against the max level
    // setting, which is for the number shown in one cell), towns without it, upgrades with time left, next-level cost of the lowest town.
    // Stored data only; the Palace column merges Palace and Governor's Residence like the table does.
    buildingHeaderTip(key2) {
      const merged = key2 === "palaceOrColony";
      const def = import_buildings7.TNT_BUILDING_DEFINITIONS.find((d) => d.key === key2) || {};
      const name = merged ? "Palace / Governor's Residence" : def.name || key2;
      const types = merged ? ["palace", "palaceColony"] : [key2];
      const max = import_tnt24.tnt.settings.getMaxedLvl(key2);
      const now = Date.now();
      const towns3 = ownCities2().map(({ id, c }) => {
        const list2 = types.flatMap((t) => (c.buildings?.[t] || []).map((b) => ({ ...b, name: t })));
        const level = list2.reduce((a, b) => a + (Number(b.level) || 0), 0);
        const up = list2.filter((b) => b.underConstruction).map((b) => {
          const end2 = Number.isFinite(b.completedAt) && b.completedAt > 0 ? b.completedAt > 1e12 ? b.completedAt : b.completedAt * 1e3 : 0;
          return { to: (Number(b.level) || 0) + 1, left: end2 > now ? (end2 - now) / 1e3 : null };
        });
        return { id, c, list: list2, level, up, seen: !!c.buildings };
      });
      const have = towns3.filter((t) => t.list.length);
      const unseen = towns3.filter((t) => !t.seen);
      const total = have.reduce((a, t) => a + t.level, 0);
      const scale = max > 0 ? max : Math.max(1, ...have.map((t) => t.level));
      const info = merged ? `${import_buildingInfo2.TNT_BUILDING_INFO.palace} ${import_buildingInfo2.TNT_BUILDING_INFO.palaceColony}` : import_buildingInfo2.TNT_BUILDING_INFO[key2] || "";
      const rows = have.slice().sort((a, b) => b.level - a.level).map((t) => {
        const pct2 = Math.min(100, t.level / scale * 100);
        const done = max > 0 && t.level >= max && !t.up.length;
        const u = t.up.map((x) => bold(` \u25B8${x.to}`, import_tipFormat4.TIP_COLORS.blue) + (x.left !== null ? mute(` ${(0, import_resourceInfo5.formatDuration)(x.left)}`) : "")).join("");
        return `<tr><td style="padding:0 8px 0 0;white-space:nowrap;">${(0, import_icons5.cityLabel)(t.c)}</td><td style="width:90px;padding:0;">${(0, import_tipFormat4.bar)({ pct: pct2, thin: true, kind: done ? "ok" : "info" })}</td><td style="padding:0 0 0 8px;text-align:right;white-space:nowrap;">${bold(t.level, done ? import_tipFormat4.TIP_COLORS.green : void 0)}${u}</td></tr>`;
      }).join("");
      const chips = [(0, import_tipFormat4.chip)({ label: "towns", value: `${have.length}/${towns3.length}`, kind: have.length === towns3.length ? "good" : void 0 })];
      if (have.length > 1) chips.push((0, import_tipFormat4.chip)({ label: "sum", value: (0, import_tipFormat4.fmt)(total) }));
      if (max > 0 && have.length) chips.push((0, import_tipFormat4.chip)({ label: "best", value: `${Math.max(...have.map((t) => t.level))} / ${max}` }));
      const lines = [chips];
      const grow = have.filter((t) => !(max > 0 && t.level >= max) && !t.up.length).sort((a, b) => a.level - b.level)[0];
      if (grow) {
        const b = grow.list.slice().sort((x, y) => (Number(x.level) || 0) - (Number(y.level) || 0))[0];
        const f = import_tnt24.tnt.tooltip.nextCostFrame(grow.id, b);
        if (f) lines.push([`<div style="margin:2px 0;">${(0, import_icons5.cityLabel)(grow.c)}</div>`, import_tnt24.tnt.tooltip.incomingHtml(grow.id), f.html].filter(Boolean));
      }
      const notes = [info, max > 0 ? `Max level ${max} counts the number shown in one cell.` : "No max level set (double-click a level in the table to set one).", unseen.length ? `Not seen yet: ${unseen.map((t) => (0, import_icons5.cityLabel)(t.c)).join(", ")}.` : ""];
      return (0, import_tipFormat4.tip)({
        minWidth: 250,
        title: name,
        tag: max > 0 ? `max ${max}` : "no max set",
        lowerBars: rows ? [`<table style="border-collapse:collapse;font-size:12px;margin:2px 0 4px;">${rows}</table>`] : [],
        chipLines: lines,
        notes
      });
    },
    // A building of a foreign town in the Intelligence Center: his level against my own towns (p: type, name, lv, max, myN, myAvg, myBest, info)
    foreignBuildingTip(p) {
      const def = import_buildings7.TNT_BUILDING_DEFINITIONS.find((d) => d.key === p.type) || {};
      const max = Number(p.max) || 0, haveMine = p.myN > 0;
      const diff = haveMine ? p.lv - p.myAvg : null;
      const dk = diff == null ? void 0 : diff > 0.05 ? "bad" : diff < -0.05 ? "good" : void 0;
      const chips = [(0, import_tipFormat4.chip)({ label: "his level", value: p.lv, kind: max && p.lv >= max ? "good" : void 0 })];
      if (haveMine) {
        chips.push((0, import_tipFormat4.chip)({ label: "my avg", value: p.myAvg.toFixed(1), unit: `${p.myN} town${p.myN === 1 ? "" : "s"}` }));
        chips.push((0, import_tipFormat4.chip)({ label: "my best", value: p.myBest }));
        chips.push((0, import_tipFormat4.chip)({ label: "diff", value: `${diff > 0.05 ? "+" : ""}${Math.abs(diff) < 0.05 ? "0" : diff.toFixed(1)}`, kind: dk }));
      }
      const notes = [p.info || import_buildingInfo2.TNT_BUILDING_INFO[p.type] || "", haveMine ? "" : "None of my stored towns has this building."].filter(Boolean);
      return (0, import_tipFormat4.tip)({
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
      const f = import_tnt24.tnt.ikariam.get.player.finances();
      const rows = ownCities2().map(({ id, c }) => {
        const th = c.buildings?.townHall;
        const lvl = Array.isArray(th) && th.length ? th.reduce((a, b) => a + (parseInt(b.level) || 0), 0) : Number(c.cityLvl) || null;
        const pop = Number.isFinite(Number(c.population)) ? Math.round(Number(c.population)) : null;
        const free = Number.isFinite(Number(c.citizens)) ? Math.floor(Number(c.citizens)) : null;
        const up = Array.isArray(th) && th.some((b) => b.underConstruction);
        const hall = c.townHall;
        const inc = Number.isFinite(hall?.netGold) ? hall.netGold : townIncome(id);
        return { id, c, lvl, up, pop, free, inc, sat: Number.isFinite(hall?.satisfaction) ? hall.satisfaction : null, mood: hall?.mood || "" };
      }).sort((a, b) => (b.pop ?? -1) - (a.pop ?? -1));
      if (!rows.length && (!f || !Number.isFinite(f.income))) return (0, import_tipFormat4.tip)({ title: "Town Hall", notes: ["Nothing seen yet."] });
      const sg = (v) => `${v < 0 ? "-" : "+"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`;
      const sum = (k) => rows.reduce((a, r) => a + (Number.isFinite(r[k]) ? r[k] : 0), 0);
      const known = (k) => rows.some((r) => Number.isFinite(r[k]));
      const incKnown = known("inc"), incSum = sum("inc");
      const tbl = rows.length ? import_tnt24.tnt.tooltip.legendTable(["City", "Lvl", (0, import_icons5.icon)("population", "inhabitants"), (0, import_icons5.icon)("citizen", "free citizens"), (0, import_icons5.icon)("gold", "net gold per hour") + "/h", (0, import_icons5.icon)("happy", "satisfaction")], [
        ...rows.map((r, i) => ({ sw: color(i, rows.length), cells: [(0, import_icons5.cityLabel)(r.c), r.lvl === null ? mute("?") : bold(`${r.lvl}${r.up ? " \u2191" : ""}`, r.up ? import_tipFormat4.TIP_COLORS.blue : void 0), r.pop === null ? mute("?") : (0, import_tipFormat4.fmt)(r.pop), r.free === null ? mute("?") : (0, import_tipFormat4.fmt)(r.free), r.inc === null ? mute("?") : bold(sg(r.inc), r.inc < 0 ? import_tipFormat4.TIP_COLORS.red : import_tipFormat4.TIP_COLORS.green), r.sat === null ? mute("?") : (0, import_tipFormat4.fmt)(r.sat)] })),
        { sw: "transparent", total: true, cells: [bold("Total"), "", bold((0, import_tipFormat4.fmt)(sum("pop"))), (0, import_tipFormat4.fmt)(sum("free")), incKnown ? bold(sg(incSum), incSum < 0 ? import_tipFormat4.TIP_COLORS.red : import_tipFormat4.TIP_COLORS.green) : "", ""] }
      ]) : "";
      const segs = rows.filter((r) => r.pop > 0).map((r, i) => ({ n: r.pop, color: color(i, rows.length), title: `${r.c.name}: ${(0, import_tipFormat4.fmt)(r.pop)}` }));
      let money = {};
      if (f && Number.isFinite(f.income)) {
        const upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), costs = upkeep + sci, net = f.income - costs;
        const pct2 = f.income > 0 ? Math.round(costs / f.income * 100) : 100;
        money = {
          tag: bold(Number.isFinite(f.gold) ? `${(0, import_tipFormat4.fmt)(Math.round(f.gold))} gold` : ""),
          bar: { pct: Math.min(100, pct2), kind: pct2 >= 100 ? "bad" : pct2 >= 85 ? "warn" : "ok", label: `Costs take ${pct2}% of income`, right: `Net ${sg(net)}/h` },
          chips: [(0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("gold") + " income", value: sg(f.income), unit: "/h", kind: "good" }), (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("upkeep") + " upkeep", value: sg(-upkeep), unit: "/h", kind: upkeep ? "bad" : void 0 }), (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("gold") + " net", value: sg(net), unit: "/h", kind: net < 0 ? "bad" : "good" }), (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("scientist", "scientists") + " scientists", value: sg(-sci), unit: "/h", kind: sci ? "bad" : void 0 })],
          chips2: [Number.isFinite(f.gold) ? (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("gold", "gold in 24h") + " in 24h", value: `~${(0, import_tipFormat4.fmt)(Math.round(f.gold + net * 24))}`, kind: "est" }) : null, Number.isFinite(f.ambrosia) ? (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("ambrosia"), value: (0, import_tipFormat4.fmt)(f.ambrosia), kind: "gold" }) : null]
        };
      }
      const tr = import_tnt24.tnt.ikariam.get.military.transporters();
      const oldest = Math.max(0, ...rows.map((r) => Number.isFinite(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return (0, import_tipFormat4.tip)({
        minWidth: 340,
        title: `Town Hall - ${rows.length} ${rows.length === 1 ? "city" : "cities"}`,
        tag: money.tag,
        bar: money.bar,
        extraBars: segs.length ? [(0, import_tipFormat4.segBar)({ segs, label: `${(0, import_tipFormat4.fmt)(sum("pop"))} inhabitants`, right: `${(0, import_tipFormat4.fmt)(sum("free"))} free` })] : [],
        chipLines: [money.chips || [], money.chips2 || [], [tbl], [tr && Number.isFinite(tr.max) ? (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("ship", "transporters free") + " transporters free", value: `${(0, import_tipFormat4.fmt)(tr.free)} / ${(0, import_tipFormat4.fmt)(tr.max)}` }) : null, tr && Number.isFinite(tr.maxFreighters) && tr.maxFreighters > 0 ? (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("freighter", "freighters free") + " freighters free", value: `${(0, import_tipFormat4.fmt)(tr.freeFreighters)} / ${(0, import_tipFormat4.fmt)(tr.maxFreighters)}` }) : null]],
        notes: ["Gold figures are for the whole player, per hour (unit assumed). Gold /h = net gold of the town and Happy = its satisfaction, both from its Town Hall view (else the mine screen town income); ? = open that Town Hall once."],
        age: oldest || void 0
      });
    },
    // Gold column cell: one town's net gold per hour with the split the Town Hall view gives (citizens, priests, scientists).
    goldTip(cityId) {
      const city = town(cityId);
      if (!city) return null;
      const th = city.townHall, ok = Number.isFinite;
      const net = import_tnt24.tnt.dataCollector.cityNetGold(cityId);
      const sg = (v) => `${v < 0 ? "-" : "+"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`;
      const col = (v) => v < 0 ? import_tipFormat4.TIP_COLORS.red : import_tipFormat4.TIP_COLORS.green;
      const fromHall = ok(th?.netGold);
      if (net === null) return (0, import_tipFormat4.tip)({ minWidth: 240, title: `Gold \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`, notes: ["Not seen yet. Open this town's Town Hall once (or its mine screen) and the net gold per hour shows here."] });
      const items = [];
      if (ok(th?.citizensGold)) items.push([`${(0, import_icons5.icon)("citizen", "citizens")} Citizens`, th.citizensGold]);
      if (ok(th?.priestsGold)) items.push([`${(0, import_icons5.icon)("priest", "priests")} Priests`, th.priestsGold]);
      if (ok(th?.researchCost)) items.push([`${(0, import_icons5.icon)("scientist", "scientists")} Scientists cost`, -Math.abs(th.researchCost)]);
      const big = Math.max(1, Math.abs(net), ...items.map((i) => Math.abs(i[1])));
      const bar5 = (v, strong) => `<span style="position:relative;display:block;margin-left:14px;min-width:100px;text-align:right;"><span style="position:absolute;left:0;top:${strong ? 0 : 1}px;bottom:${strong ? 0 : 1}px;width:${Math.max(3, Math.round(Math.abs(v) / big * 100))}%;background:${v < 0 ? "#ea6b62" : "#7cc47c"};border-radius:2px;opacity:${strong ? 1 : 0.8};"></span><span style="position:relative;padding-right:3px;">${bold(sg(v), col(v))}</span></span>`;
      const rows = items.map(([label, v]) => ({ sw: null, cells: [label, bar5(v)] }));
      rows.push({ sw: null, total: true, cells: [bold("Net (game)"), bar5(net, true)] });
      const tops = [];
      if (optOn("tooltipShowIncome") && items.length) tops.push([(0, import_tipFormat4.frame)("Income", import_tnt24.tnt.tooltip.legendTable(["", "/h"], rows, [], 1))]);
      const nets = ownCities2().map(({ id }) => ({ id: String(id), v: import_tnt24.tnt.dataCollector.cityNetGold(id) })).filter((x) => ok(x.v)).sort((a, b) => b.v - a.v);
      const n = nets.length, all = nets.reduce((a, x) => a + x.v, 0), avg = n ? all / n : 0, me = nets.findIndex((x) => x.id === String(cityId));
      const bars = [];
      if (net > 0 && all > 0 && n > 1) {
        const pct2 = Math.round(net / all * 100);
        bars.push((0, import_tipFormat4.iconBar)((0, import_icons5.icon)("gold", "gold"), (0, import_tipFormat4.segBar)({ segs: [{ n: net, color: "#f2c744", title: `this town ${sg(net)}` }, { n: Math.max(0, all - net), color: "rgba(0,0,0,0)" }], label: "Share of all towns", right: `${sg(net)} of ${sg(all)} (${pct2}%)` })));
      }
      const diff = avg ? Math.round((net - avg) / Math.abs(avg) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? import_tipFormat4.TIP_COLORS.red : diff > 0 ? import_tipFormat4.TIP_COLORS.green : import_tipFormat4.TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : "";
      const figures2 = `<div title="${fromHall ? "From the town's Town Hall view" : "From the mine screen (town income)"}; unit assumed per hour" style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:${net < 0 ? import_tipFormat4.TIP_COLORS.red : "#000"};white-space:nowrap;">${sg(net)}<span style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};"> /h</span> &nbsp;<span style="font-size:13px;">${sg(net * 24)}</span><span style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};"> /24h</span></div><div style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      return (0, import_tipFormat4.tip)({
        minWidth: 300,
        title: `Gold \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`,
        topLines: tops,
        extraBars: bars,
        notes: fromHall ? [] : ["From the mine screen (town income). Open this town's Town Hall once for the split into citizens, priests and scientists."],
        footer: figures2,
        age: ageSec(city)
      });
    },
    // Gold column header: whole-player finances next to every town's net gold.
    goldHeaderTip() {
      const f = import_tnt24.tnt.ikariam.get.player.finances();
      const ok = Number.isFinite;
      const sg = (v) => `${v < 0 ? "-" : "+"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`;
      const rows = ownCities2().map(({ id, c }) => ({ c, net: import_tnt24.tnt.dataCollector.cityNetGold(id), sci: ok(c.townHall?.researchCost) ? Math.abs(c.townHall.researchCost) : null })).sort((a, b) => (b.net ?? -Infinity) - (a.net ?? -Infinity));
      const known = rows.filter((r) => r.net !== null), sum = known.reduce((a, r) => a + r.net, 0);
      const lines = rows.map((r, i) => ({ sw: color(i, rows.length), cells: [(0, import_icons5.cityLabel)(r.c), r.net === null ? mute("?") : bold(sg(r.net), r.net < 0 ? import_tipFormat4.TIP_COLORS.red : import_tipFormat4.TIP_COLORS.green), r.sci === null ? mute("?") : sg(-r.sci)] }));
      lines.push({ sw: "transparent", total: true, cells: [bold("Total"), known.length ? bold(sg(sum), sum < 0 ? import_tipFormat4.TIP_COLORS.red : import_tipFormat4.TIP_COLORS.green) : "", ""] });
      let bar5, chips = [];
      if (f && ok(f.income)) {
        const upkeep = Math.abs(f.upkeep || 0), sci = Math.abs(f.scientistsUpkeep || 0), net = f.income - upkeep - sci;
        const pct2 = f.income > 0 ? Math.round((upkeep + sci) / f.income * 100) : 100;
        bar5 = { pct: Math.min(100, pct2), kind: pct2 >= 100 ? "bad" : pct2 >= 85 ? "warn" : "ok", label: `Costs take ${pct2}% of income`, right: `Net ${sg(net)}/h` };
        chips = [(0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("gold") + " income", value: sg(f.income), unit: "/h", kind: "good" }), (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("upkeep") + " upkeep", value: sg(-upkeep), unit: "/h", kind: upkeep ? "bad" : void 0 }), (0, import_tipFormat4.chip)({ label: (0, import_icons5.icon)("scientist", "scientists") + " scientists", value: sg(-sci), unit: "/h", kind: sci ? "bad" : void 0 })];
      }
      const oldest = Math.max(0, ...rows.map((r) => ok(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return (0, import_tipFormat4.tip)({
        minWidth: 300,
        title: "Gold per hour",
        tag: known.length ? bold(`${sg(sum)}/h`, sum < 0 ? import_tipFormat4.TIP_COLORS.red : import_tipFormat4.TIP_COLORS.green) : "",
        bar: bar5,
        chipLines: [chips, [import_tnt24.tnt.tooltip.legendTable(["City", (0, import_icons5.icon)("gold", "net gold") + "/h", (0, import_icons5.icon)("scientist", "scientists cost") + "/h"], lines)]],
        notes: ["Net gold of each town as its Town Hall view shows it (else the mine screen town income); ? = open that Town Hall once. The bar is the whole player (header numbers), the town nets may not add up to it because unit upkeep is not split by town. Unit assumed per hour."],
        age: oldest || void 0
      });
    },
    // Happiness cell: the town's satisfaction with the parts the Town Hall view lists, the mood, and how it compares with the other towns.
    happinessTip(cityId) {
      const city = town(cityId);
      if (!city) return null;
      const th = city.townHall, ok = Number.isFinite;
      const sat = ok(th?.satisfaction) ? th.satisfaction : null;
      if (sat === null) return (0, import_tipFormat4.tip)({ minWidth: 240, title: `Happiness \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`, notes: ["Not seen yet. Open this town's Town Hall once and its satisfaction shows here."] });
      const sg = (v) => `${v < 0 ? "-" : "+"}${(0, import_tipFormat4.fmt)(Math.abs(Math.round(v)))}`;
      const face = (0, import_mood4.moodFace)(th.mood), gv = (0, import_growth.growthOf)(city);
      const faceHtml = face ? (0, import_mood4.faceImg)(face) + " " : "";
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
      const line2 = (name, inner) => `<div style="display:flex;align-items:center;gap:6px;margin:2px 0;"><span style="width:44px;font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};flex:none;">${name}</span><span style="display:flex;border:1px solid rgba(0,0,0,.35);border-radius:3px;overflow:hidden;background:rgba(0,0,0,.08);">${inner}</span></div>`;
      const bars = groups.map(([g, segs]) => line2(g, segs.map(segHtml).join("")));
      if (deduct > 0) bars.push(`<div style="border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};margin-top:3px;padding-top:2px;"></div>` + line2("Deduct", segHtml({ label: "Population", v: -deduct, c: "#ea6b62" })));
      bars.push(`<div style="display:flex;justify-content:space-between;border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};margin-top:3px;padding-top:2px;"><b>Satisfaction</b>${bold((0, import_tipFormat4.fmt)(Math.round(sat)), sat < 0 ? import_tipFormat4.TIP_COLORS.red : "#000")}</div>`);
      const tops = groups.length ? [[(0, import_tipFormat4.frame)("Satisfaction", bars.join(""))]] : [];
      const list2 = ownCities2().map(({ id, c }) => ({ id: String(id), v: c.townHall?.satisfaction })).filter((x) => ok(x.v)).sort((a, b) => b.v - a.v);
      const n = list2.length, avg = n ? list2.reduce((a, x) => a + x.v, 0) / n : 0, me = list2.findIndex((x) => x.id === String(cityId));
      const diff = avg ? Math.round((sat - avg) / Math.abs(avg) * 100) : 0;
      const ord = (i) => `${i}${["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : Math.min(i % 10, 4) % 4] || "th"}`;
      const cmp = n > 1 && me >= 0 ? `<div style="font-weight:bold;color:${diff < 0 ? import_tipFormat4.TIP_COLORS.red : diff > 0 ? import_tipFormat4.TIP_COLORS.green : import_tipFormat4.TIP_COLORS.mute};">${diff > 0 ? "+" : ""}${diff}% vs average</div><div>${ord(me + 1)} of ${n}</div>` : "";
      const figures2 = `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid ${import_tipFormat4.TIP_COLORS.line};padding-top:3px;"><div style="font-size:15px;font-weight:bold;color:#000;white-space:nowrap;">${faceHtml}${(0, import_tipFormat4.fmt)(Math.round(sat))}<span style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};"> ${th.mood ? String(th.mood).replace(/</g, "&lt;") : "satisfaction"}</span></div><div style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};text-align:right;white-space:nowrap;line-height:1.3;">${cmp}</div></div>`;
      return (0, import_tipFormat4.tip)({
        minWidth: 280,
        title: `Happiness \xB7 ${(0, import_icons5.cityLabel)(city, cityId)}`,
        topLines: tops,
        chipLines: ok(gv) ? [[`<span style="font-size:10px;color:${import_tipFormat4.TIP_COLORS.mute};">growth</span> <span style="color:${gv < 0 ? import_tipFormat4.TIP_COLORS.red : gv > 0 ? import_tipFormat4.TIP_COLORS.green : "#000"};"><b>${gv > 0 ? "+" : ""}${Math.round(gv * 100) / 100}</b> /h</span>`]] : [],
        notes: [groups.length ? "" : "The split into parts shows after this town's Town Hall was opened again."],
        footer: figures2,
        age: happinessAge(cityId, city)
      });
    },
    // Happiness header: the empire's mood (average of the towns) and every town's satisfaction.
    happinessHeaderTip() {
      const ok = Number.isFinite;
      const rows = ownCities2().map(({ id, c }) => ({ id, c, sat: ok(c.townHall?.satisfaction) ? c.townHall.satisfaction : null, face: (0, import_mood4.moodFace)(c.townHall?.mood), mood: c.townHall?.mood || "" })).sort((a, b) => (b.sat ?? -Infinity) - (a.sat ?? -Infinity));
      const emp = (0, import_mood4.empireMood)(rows.map((r) => r.mood));
      const known = rows.filter((r) => r.sat !== null), avg = known.length ? known.reduce((a, r) => a + r.sat, 0) / known.length : null;
      const lines = rows.map((r, i) => ({ sw: color(i, rows.length), cells: [(0, import_icons5.cityLabel)(r.c), r.sat === null ? mute("?") : bold((0, import_tipFormat4.fmt)(Math.round(r.sat)), r.sat < 0 ? import_tipFormat4.TIP_COLORS.red : "#000"), r.face ? (0, import_mood4.faceImg)(r.face) + " " + String(r.mood).replace(/</g, "&lt;") : mute("?")] }));
      if (avg !== null) lines.push({ sw: "transparent", total: true, cells: [bold("Average"), bold((0, import_tipFormat4.fmt)(Math.round(avg))), emp.face ? (0, import_mood4.faceImg)(emp.face) + " " + emp.face : ""] });
      const counts = import_mood4.MOOD_FACES.filter((f) => emp.counts[f]).map((f) => `${emp.counts[f]} ${f}`).join(", ");
      const oldest = Math.max(0, ...rows.map((r) => ok(r.c.lastUpdate) ? (Date.now() - r.c.lastUpdate) / 1e3 : 0));
      return (0, import_tipFormat4.tip)({
        minWidth: 300,
        title: "Happiness",
        tag: emp.face ? (0, import_mood4.faceImg)(emp.face) + " " + bold(emp.face) : "",
        chipLines: [[import_tnt24.tnt.tooltip.legendTable(["City", "Satisfaction", "Mood"], lines)]],
        notes: [emp.n ? `The header face is the average mood of ${emp.n} town${emp.n > 1 ? "s" : ""}: ${counts}. ? = open that town's Town Hall once.` : "Open a Town Hall to see its mood. ? = not seen yet."],
        age: oldest || void 0
      });
    },
    // Dispatcher for the cells marked data-tooltip-section="cityinfo".
    cityInfoTip($el) {
      const what = $el.data("cityinfo"), cityId = $el.data("city-id") || $el.closest("tr").data("city-id");
      switch (what) {
        case "city":
          return import_tnt24.tnt.tooltip.cityTip(cityId);
        case "population":
          return import_tnt24.tnt.tooltip.populationTip(cityId);
        case "citizens":
          return import_tnt24.tnt.tooltip.citizensTip(cityId);
        case "army":
          return import_tnt24.tnt.tooltip.militaryTip(cityId, "army");
        case "navy":
          return import_tnt24.tnt.tooltip.militaryTip(cityId, "navy");
        case "damage-army":
          return import_tnt24.tnt.tooltip.damageTip(cityId, "army");
        case "damage-fleet":
          return import_tnt24.tnt.tooltip.damageTip(cityId, "fleet");
        case "total":
          return import_tnt24.tnt.tooltip.totalTip($el.data("total-res"));
        // built when hovered, not when the table is drawn: the order of the rows and the progress bars use the data and the time of the hover
        case "transport":
          return () => import_tnt24.tnt.tooltip.transportTip(cityId);
        case "troopMoves":
        case "troopMovesArmy":
          return () => import_tnt24.tnt.tooltip.transportTip(cityId, "army");
        case "troopMovesFleet":
          return () => import_tnt24.tnt.tooltip.transportTip(cityId, "fleet");
        case "gold":
          return import_tnt24.tnt.tooltip.goldTip(cityId);
        case "goldHeader":
          return import_tnt24.tnt.tooltip.goldHeaderTip();
        case "happiness":
          return import_tnt24.tnt.tooltip.happinessTip(cityId);
        case "happinessHeader":
          return import_tnt24.tnt.tooltip.happinessHeaderTip();
        case "finances":
          return import_tnt24.tnt.tooltip.financesTip();
        case "townHallHeader":
          return import_tnt24.tnt.tooltip.townHallHeaderTip();
        default:
          if (typeof what === "string" && what.startsWith("fullForce:")) {
            const [, kind, index] = what.split(":");
            return import_tnt24.tnt.tooltip.fullForceTip(kind, Number(index), String(cityId));
          }
          if (typeof what === "string" && what.startsWith("abroadForce:")) {
            const [, kind, index] = what.split(":"), away = abroadBox($el.data("abroad-id"), kind, Number(index));
            return away ? import_tnt24.tnt.tooltip.fullForceTip(kind, Number(index), null, away) : null;
          }
          if (typeof what === "string" && what.startsWith("abroad:")) {
            const [, kind, id] = what.split(":");
            return import_tnt24.tnt.tooltip.abroadTip(kind, id, $el.closest("tr").data("abroad-id"));
          }
          if (typeof what === "string" && what.startsWith("unit:")) return import_tnt24.tnt.tooltip.unitTip(what.slice(5));
          if (typeof what === "string" && what.startsWith("unitcell:")) return import_tnt24.tnt.tooltip.unitCellTip(what.slice(9), String(cityId));
          return null;
      }
    }
  });

  // src/core/debug/debug.js
  var import_tnt25 = __toESM(require_tnt());
  var import_perf = __toESM(require_perf());
  if (true) (function() {
    const MAX_PROBLEMS = 60;
    const MAX_TRAIL = 40;
    const reports = /* @__PURE__ */ new Map();
    const probes = /* @__PURE__ */ new Map();
    const problems = [];
    const trail = [];
    let bar5 = null;
    const PKEY = "tnt_debug_problems";
    const saveProblems = () => {
      try {
        sessionStorage.setItem(PKEY, JSON.stringify(problems));
      } catch (e) {
      }
    };
    try {
      const old = JSON.parse(sessionStorage.getItem(PKEY) || "[]");
      if (Array.isArray(old)) old.forEach((x) => problems.push(String(x)));
    } catch (e) {
    }
    const ts = () => (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8);
    const text = (v) => {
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
      saveProblems();
      render2();
    }
    function build() {
      const out = [`TNT report ${(/* @__PURE__ */ new Date()).toISOString()}`, `version ${import_tnt25.tnt.version}`, `url ${location.href}`];
      probes.forEach((fn, topic) => {
        try {
          out.push(`
## ${topic}
${text(fn())}`);
        } catch (e) {
          out.push(`
## ${topic}
probe failed: ${e && e.message}`);
        }
      });
      reports.forEach((data, topic) => out.push(`
## ${topic}
${text(data)}`));
      try {
        out.push(`
## storage sizes
${import_tnt25.tnt.perf.quiet(storageText)}`);
      } catch (e) {
        out.push(`
## storage sizes
failed: ${e && e.message}`);
      }
      try {
        out.push(`
## profiler (tnt.perf)
${import_tnt25.tnt.perf.report()}`);
      } catch (e) {
        out.push(`
## profiler
failed: ${e && e.message}`);
      }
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
      let report;
      try {
        report = build();
      } catch (e) {
        report = `TNT report build failed: ${e && e.stack || e}

## problems (${problems.length})
${problems.join("\n") || "none"}`;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(report).catch(() => fallbackCopy(report));
      } else {
        fallbackCopy(report);
      }
      if (bar5) {
        bar5.classList.add("tnt_debug_flash");
        setTimeout(() => bar5 && bar5.classList.remove("tnt_debug_flash"), 400);
      }
    }
    function fallbackCopy(report) {
      const el = $('<textarea style="position:absolute;left:-9999px;top:0;"></textarea>');
      $("body").append(el);
      el.val(report).select();
      document.execCommand("copy");
      el.remove();
    }
    const this_open = () => !!(import_tnt25.tnt.debug && import_tnt25.tnt.debug.state.storageOpen);
    function render2() {
      if (!bar5) return;
      const enabled = import_tnt25.tnt.debug.state.enabled;
      bar5.style.display = enabled ? "flex" : "none";
      if (storageBox) storageBox.style.display = enabled && this_open() ? "block" : "none";
      const sb = bar5.querySelector(".tnt_debug_stbtn");
      if (sb) sb.classList.toggle("on", this_open());
      bar5.classList.toggle("tnt_debug_bad", problems.length > 0);
      bar5.querySelector(".tnt_debug_label").textContent = problems.length ? `Copy report (${problems.length} problems)` : "Copy report for Claude";
    }
    const kb = (n) => n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`;
    const len = (v) => {
      try {
        return JSON.stringify(v === void 0 ? null : v).length;
      } catch (e) {
        return 0;
      }
    };
    function storageSizes() {
      const st = import_tnt25.tnt.data && import_tnt25.tnt.data.storage || {};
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
          const raw = localStorage.getItem(k) || "";
          let v = raw;
          if (/^\s*[\[{]/.test(raw)) {
            try {
              v = JSON.parse(raw);
              if (v && v.v != null && isObj(v.data) && /^tnt:/.test(k)) v = v.data;
            } catch (e) {
              v = raw;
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
      const st = import_tnt25.tnt.data && import_tnt25.tnt.data.storage || {};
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
      if (import_tnt25.tnt.perf) return import_tnt25.tnt.perf.quiet(renderStorage0);
      return renderStorage0();
    }
    function renderStorage0() {
      if (!storageBox) return;
      const z = storageSizes(), total = z.tnt.reduce((a, x) => a + x.size, 0), top = z.areas[0] ? z.areas[0].size || 1 : 1;
      const rows = z.areas.map((a) => `<tr title="${a.parts.filter((x) => x.size >= 1024).slice(0, 6).map((x) => `${x.name}: ${kb(x.size)}`).join("\n")}"><td>${a.name}</td><td class="r">${kb(a.size)}</td><td><i style="width:${Math.max(1, Math.round(a.size / top * 70))}px"></i></td></tr>`).join("");
      storageBox.innerHTML = `<b>Storage: ${kb(total)}</b> of about 5 MB <span class="tnt_debug_small">(click to refresh, hover a row for its biggest parts)</span> <span class="tnt_debug_link" data-tree="1">Full tree</span><table>${rows}</table>`;
    }
    const slow = { get length() {
      return import_tnt25.tnt.perf.slowTimers().length;
    }, join: (x) => import_tnt25.tnt.perf.slowTimers().join(x) };
    import_tnt25.tnt.debug = {
      state: { enabled: true, storageOpen: false },
      init() {
        if (!document.getElementById("tntDebugBar")) {
          $("body").append('<div id="tntDebugBar" class="tnt_debug_bar"><button class="tnt_debug_stbtn" title="Show or hide the storage sizes box">Storage</button><span class="tnt_debug_label"></span><button class="tnt_debug_clear" title="Clear the collected problems and events">Clear</button></div>');
        }
        bar5 = document.getElementById("tntDebugBar");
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
        setTimeout(() => {
          if (this_open()) renderStorage();
        }, 8e3);
        setInterval(() => {
          if (this_open()) renderStorage();
        }, 6e4);
        bar5.addEventListener("click", (e) => {
          e.stopPropagation();
          if (e.target.closest(".tnt_debug_stbtn")) {
            import_tnt25.tnt.debug.setStorageOpen(!import_tnt25.tnt.debug.state.storageOpen);
            return;
          }
          if (e.target.closest(".tnt_debug_clear")) {
            problems.length = 0;
            trail.length = 0;
            saveProblems();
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
        const raw = import_tnt25.tnt.settings.get("debug", { enable: true });
        this.state.enabled = raw.enable === void 0 ? true : !!raw.enable;
        this.state.storageOpen = !!raw.storageOpen;
        render2();
        renderStorage();
      },
      setEnabled(enabled) {
        this.state.enabled = !!enabled;
        import_tnt25.tnt.settings.set("debug", { enable: this.state.enabled, storageOpen: !!this.state.storageOpen });
        render2();
      },
      // the Storage button in the report bar: show or hide the storage sizes box (remembered)
      setStorageOpen(open) {
        this.state.storageOpen = !!open;
        import_tnt25.tnt.settings.set("debug", { enable: this.state.enabled, storageOpen: this.state.storageOpen });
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
      slowTimers: () => import_tnt25.tnt.perf.slowTimers(),
      // the old logging calls: only real problems are kept
      warn(msg) {
        addProblem("warn", text(msg));
      },
      error(msg) {
        addProblem("error", text(msg));
      },
      info() {
      },
      dir() {
      },
      clear() {
        problems.length = 0;
        trail.length = 0;
        saveProblems();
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
  var import_tnt26 = __toESM(require_tnt());
  $(document).ready(() => import_tnt26.tnt.core.init());
})();
} else {
  const note = document.createElement('div');
  note.textContent = 'TNT Collection: its library file did not match. Reinstall the script in a few minutes.';
  note.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:999999;background:#fdf7dd;border:2px solid #542c0f;padding:6px 10px;font:12px Arial;color:#000';
  document.body.appendChild(note);
}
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
