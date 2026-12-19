import { tnt } from '../../core/tnt.js';
import { hidePremiumBanners } from '../../shared/premiumBanner.js';
import { watchYoutubeEmbeds } from '../../shared/youtubeMute.js';
// uiTweaks.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// IMPORTANT: Common functionality that runs on all pages
tnt.all = function () {
        // Common functionality that runs on all pages
        const settings = this.settings.getFeatureSettings();

        // City view animations: one style rule per option (rules also catch elements the game adds later)
        const animationRules = [
            ['tntHideFlyingShop', settings.removeFlyingShop, '#cityFlyingShopContainer'],
            ['tntHideBirds', settings.removeBirds, '#walkers .bird'],
            ['tntHideFlagAnimations', settings.removeFlagAnimations, '#locations .buildingimg .animation'],
            ['tntHideWaterAnimations', settings.removeWaterAnimations, '#worldmap .animatedWell, #worldmap .animatedRiverPart1, #worldmap .animatedRiverPart2, #worldmap .animatedRiverPart3, #worldmap .animatedSea1, #worldmap .animatedSea2'],
            ['tntHideWalkers', settings.removeWalkers, '#walkers > div:not(.bird), #js_city_feature_beachboys .animation'],
            ['tntHideSeaCreatures', settings.removeSeaCreatures, '#worldmap .dolphin, #seaMonster']
        ];
        animationRules.forEach(([id, on, selector]) => {
            const el = document.getElementById(id);
            if (on && !el) {
                const st = document.createElement('style');
                st.id = id;
                st.textContent = selector + ' { display: none !important; }';
                document.head.appendChild(st);
            } else if (!on && el) {
                el.remove();
            }
        });

        // Cinema: start YouTube videos muted
        watchYoutubeEmbeds(settings.muteCinema);

        // Apply global UI modifications
        if (settings.removePremiumOffers) {
            $('.premiumOfferBox').hide();
            // Premium banner at the top of many views (runs after every view/AJAX refresh via tnt.all)
            hidePremiumBanners(document);
        }
    };

// IMPORTANT: City-specific functionality
tnt.city = function () {
        // Apply city-specific modifications
        tnt.ui.applyUIModifications();

        // Apply layout after DOM is rendered. This set mainbox to user defined position, if enabled, so it has effect before dialogs are opened
        tnt.utils.applyLayoutDirectly();
    };

// Apply UI modifications based on settings
tnt.ui.applyUIModifications = function () {
        const settings = tnt.settings.getFeatureSettings();

        // Need delay to ensure elements are ready
        setTimeout(() => {
            if (settings.removeFooterNavigation) {
                $('div#footer').hide();
            }

            if (settings.removeFlyingShop && $("body").attr("id") === "city") {
                $('.premiumOfferBox').hide();
                $('#leftMenu .expandable.resourceShop, #leftMenu .expandable.slot1, #leftMenu .expandable.slot2').remove();
                $('#js_viewCityMenu').css({
                    'top': '195px'
                });
            }
        }, 200);
    };
