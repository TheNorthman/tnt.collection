import { tnt } from '../../core/tnt.js';
import { hidePremiumBanners } from '../../shared/premiumBanner.js';
// uiTweaks.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// IMPORTANT: Common functionality that runs on all pages
tnt.all = function () {
        // Common functionality that runs on all pages
        const settings = this.settings.getFeatureSettings();

        // Birds in the city view: div.bird inside #walkers (recorded markup, ids bird27..): a style rule so birds added later are hidden too
        const birdStyle = document.getElementById('tntHideBirds');
        if (settings.removeBirds && !birdStyle) {
            const st = document.createElement('style');
            st.id = 'tntHideBirds';
            st.textContent = '#walkers .bird { display: none !important; }';
            document.head.appendChild(st);
        } else if (!settings.removeBirds && birdStyle) {
            birdStyle.remove();
        }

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
