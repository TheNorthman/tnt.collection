import { tnt } from '../../core/tnt.js';
// islandInfo.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// IMPORTANT: Island-specific functionality
tnt.island = function () {
        // Island-specific functionality
        tnt.core.debug.log('[TNT] Island view loaded');

        // Show city levels if setting is enabled
        if (tnt.settings.get("islandShowCityLvl", true)) {
            tnt.utils.displayCityLevels();
        }
    };

// IMPORTANT: World-specific functionality
tnt.world = function () {
        // World map specific functionality
        tnt.core.debug.log('[TNT] World map loaded');

        // Apply UI modifications for world map - Found in Ikariam Map Enhancer
        const dim = tnt.settings.get('worldDimUninhabited', true) !== false;
        $('.cities').each(function () {
            if (dim && this.innerText === "0") {
                $(this).parent().css('opacity', 0.5);
            } else {
                $(this).parent().css('opacity', 1);
            }
        });
        $('.own, .ally').css('filter', 'drop-shadow(0px 10px 4px #000)');
        $('.piracyInRange').css('opacity', 0.75);
    };

// Extracts the building level from the element's CSS class (e.g., "level12").
    // Returns the level as a string or '?' if not found.
tnt.utils.extractLevelFromElement = function ($element) {
        const classes = $element.attr('class') || '';
        const levelMatch = classes.match(/level(\d+)/);
        return levelMatch ? levelMatch[1] : '?';
    };

// Creates a DOM element to visually display the city level.
tnt.utils.createLevelIndicator = function (level) {
        return $('<div class="tntLvl">' + level + '</div>');
    };

// Check if current page is island view
tnt.utils.isIslandView = function () {
        return $("body").attr("id") === "island";
    };

// Validate city element for level display
tnt.utils.validateCityElement = function ($element) {
        // Check if element exists
        if ($element.length === 0) return false;

        // Check if already has level indicator
        if ($element.find('.tntLvl').length > 0) return false;

        // Check if it's actually a player city
        if (!$element.hasClass('city')) return false;

        return true;
    };

// Iterate through city positions with callback
tnt.utils.iterateCityPositions = function (callback) {
        for (let i = 0; i <= 16; i++) {
            const $cityLocation = $(`#cityLocation${i}`);
            callback($cityLocation, i);
        }
    };

// Displays level indicators for all player cities on the island view.
    // Skips non-city elements and avoids duplicate indicators.
tnt.utils.displayCityLevels = function () {
        // Only run on island view
        if (!this.isIslandView()) return;

        // Iterate through all city positions
        this.iterateCityPositions(($cityLocation, position) => {
            // Validate the city element
            if (!this.validateCityElement($cityLocation)) return;

            // Extract level from element
            const level = this.extractLevelFromElement($cityLocation);

            // Create and append level indicator
            const $levelIndicator = this.createLevelIndicator(level);
            $cityLocation.append($levelIndicator);
        });
    };
