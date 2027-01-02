import { tnt } from '../../core/tnt.js';
import { ownTownsFirst } from '../../shared/cityOrder.js';
// City switcher module - CLEANER debug version
tnt.citySwitcher = {
    isActive: false,
    startCityId: null,
    visitedCities: [],
    awaiting: null,
    stepDelayMs: 1500, // pause between city switches (easy on the game's request limits)
    listening: false,
    endedAt: 0,

    // true while the round runs, and until the switch back home has had time to finish: TNT sends no requests of its own then
    busy() { return this.isActive || Date.now() - this.endedAt < 5000; },

    start() {
        this.startCityId = (tnt.ikariam.get.city.selected?.() ?? tnt.ikariam.get.city.current()?.id)?.toString();

        if (!this.startCityId) {
            // console.log('[TNT] Cannot start - no valid city ID detected');
            return;
        }

        this.isActive = true;
        this.visitedCities = [this.startCityId];

        tnt.settings.set("citySwitcherActive", true);
        tnt.settings.set("citySwitcherStartCity", this.startCityId);
        tnt.settings.set("citySwitcherVisited", this.visitedCities);

        // console.log(`[TNT] CitySwitcher STARTED from city: ${this.startCityId}`);

        // Update visual immediately for starting city
        this.updateVisualProgress();

        // Start with 1.5 second delay
        setTimeout(() => {
            this.nextCity();
        }, 1500);
    },

    nextCity() {
        // our own towns first: with a dialog such as the Town Hall open the game switches between them without a reload, which ends
        // in a town abroad
        let list = null;
        try { list = tnt.ikariam.get.city.list(); } catch (e) { /* town list not there yet: the given order */ }
        const allCities = ownTownsFirst((list || []).map(c => String(c.id)), list);
        // console.log(`[TNT] Looking for next city. Visited: [${this.visitedCities.join(', ')}]`);

        for (const cityId of allCities) {
            if (!this.visitedCities.includes(cityId)) {
                // console.log(`[TNT] Next city: ${cityId}`);
                this.switchToCity(cityId);
                return;
            }
        }

        // console.log('[TNT] All cities visited - ending cycle');
        this.end();
    },

    switchToCity(cityId) {
        // console.log(`[TNT] === SWITCHING TO CITY ${cityId} ===`);

        // Add to visited list BEFORE switching
        if (!this.visitedCities.includes(cityId)) {
            this.visitedCities.push(cityId);
            tnt.settings.set("citySwitcherVisited", this.visitedCities);
            // console.log(`[TNT] Visited list updated: [${this.visitedCities.join(', ')}]`);
        }

        this.listen();
        this.awaiting = String(cityId);
        const started = tnt.ikariam.do.city.switchTo(cityId);
        // The switch is an in-page ajax call (no reload), so the cycle continues on the city.changed event.
        // If it never arrives the cycle goes on anyway, so it cannot get stuck.
        const target = this.awaiting;
        setTimeout(() => {
            if (this.awaiting === target && this.isActive) { this.awaiting = null; this.nextCity(); }
        }, 15000);
        return started;
    },

    listen() {
        if (this.listening) return;
        this.listening = true;
        tnt.core.bus.on('ikariam:city.changed', (e) => {
            if (!this.isActive || this.awaiting === null) return;
            if (String(e.payload.cityId) !== this.awaiting) return;
            this.awaiting = null;
            // give the data collector (runs on city.refreshed) time to store the new city first
            setTimeout(() => { if (this.isActive) this.nextCity(); }, this.stepDelayMs);
        });
    },

    // Switch back to the starting city and update the states. Before resuming normal visual state
    end() {
        this.isActive = false;
        this.endedAt = Date.now();
        this.awaiting = null;
        tnt.ikariam.do.city.switchTo(this.startCityId);
        tnt.settings.set("citySwitcherActive", false);

        // Restore normal state after final switch
        // setTimeout(() => {
        // console.log('[TNT] Restoring normal visual state');
        this.restoreNormalVisualState();
        // }, 2000);
    },

    updateVisualProgress() {
        // 
        if ($('#tnt_info_resources').is(':visible') && $("body").attr("id") === "city") {
            const resourceTable = tnt.tableBuilder.buildTable('resources');
            $('#tnt_info_resources_content').html(resourceTable);

            const buildingTable = tnt.tableBuilder.buildTable('buildings');
            $('#tnt_info_buildings_content').html(buildingTable);
            tnt.tableBuilder.fillMilitaryTables();

            // Shouldn't need to reattach handlers here. We are going to move to a new city anyway.
            // tnt.tableBuilder.attachEventHandlers();
        }
    },

    restoreNormalVisualState() {
        // Restore normal visual state of the resources/buildings tables
        this.visitedCities = [];

        if ($('#tnt_info_resources').is(':visible') && $("body").attr("id") === "city") {
            const resourceTable = tnt.tableBuilder.buildTable('resources');
            $('#tnt_info_resources_content').html(resourceTable);

            const buildingTable = tnt.tableBuilder.buildTable('buildings');
            $('#tnt_info_buildings_content').html(buildingTable);
            tnt.tableBuilder.fillMilitaryTables();

            tnt.tableBuilder.attachEventHandlers();
        }
    },

    checkAndContinue() {
        const isActive = tnt.settings.get("citySwitcherActive", false);

        if (isActive) {
            const visitedCities = tnt.settings.get("citySwitcherVisited", []);

            if (visitedCities.length > 1) {
                // console.log('[TNT] Continuing citySwitcher cycle');
                this.isActive = true;
                this.startCityId = tnt.settings.get("citySwitcherStartCity");
                this.visitedCities = visitedCities;

                this.updateVisualProgress();

                // 2 second delay between city switches
                setTimeout(() => {
                    this.nextCity();
                }, 100);
            } else {
                // Direct navigation detected - stopping citySwitcher
                this.isActive = false;
                tnt.settings.set("citySwitcherActive", false);
                this.restoreNormalVisualState();
            }
        }
    }
};
