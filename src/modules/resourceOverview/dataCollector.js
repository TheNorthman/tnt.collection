import { template } from '../../core/templates.js';
import { tnt } from '../../core/tnt.js';
import { withMoods, moodForSatisfaction, moodFace } from '../../shared/mood.js';
import { pruneCosts } from '../../shared/buildingCosts.js';
import { TNT_BUILDING_DEFINITIONS } from '../../ikariam/static/buildings.js';
import { reapply } from '../../shared/troopLedger.js';
// dataCollector = Collects and stores resource data
tnt.dataCollector = {
    // Island mine levels, stored once per island under its coordinates "x:y" and shared by all cities there. The island
    // page (first load or a view reply) carries them in backgroundData; nothing is stored when they are unknown.
    collectIsland() {
        const isl = tnt.ikariam.get.island.current();
        if (!isl || isl.x === null || isl.x === undefined || isl.y === null || isl.y === undefined) return;
        const store = (tnt.data.storage.island ||= {});
        const key = `${isl.x}:${isl.y}`;
        const prev = store[key] || {};
        const keep = (v, old) => (v !== null && v !== undefined ? v : (old ?? null));
        const next = {
            islandId: keep(isl.id, prev.islandId), name: keep(isl.name, prev.name),
            tradegoodType: keep(isl.tradegoodType, prev.tradegoodType),
            woodLevel: keep(isl.woodLevel, prev.woodLevel), tradegoodLevel: keep(isl.tradegoodLevel, prev.tradegoodLevel),
            woodUpgradeEnd: keep(isl.woodUpgradeEnd, prev.woodUpgradeEnd), tradegoodUpgradeEnd: keep(isl.tradegoodUpgradeEnd, prev.tradegoodUpgradeEnd),
            wonder: keep(isl.wonder, prev.wonder), wonderLevel: keep(isl.wonderLevel, prev.wonderLevel)
        };
        // The Saw Mill / luxury mine screen (donation pool, workers, production bonuses, players), one record per mine kind;
        // an island reply without it keeps what was seen before.
        // Every town on the island opens the same mine, so one screen must not wipe what another town's screen taught us: the mine's
        // maximum (the largest seen at this level, the slider is capped by that town's people) and each town's own worker count.
        const mergeMine = (m) => {
            const old = prev.mines?.[m.kind];
            const same = old && old.level === m.level;
            const maxes = [m.maxWorkers, same ? old.maxWorkers : null].filter(Number.isFinite);
            const towns = { ...(same ? old.towns : null) };
            if (m.cityId && Number.isFinite(m.workers)) towns[m.cityId] = { workers: m.workers, income: Number.isFinite(m.income) ? m.income : (same ? old.towns?.[m.cityId]?.income ?? null : null), seenAt: Date.now() };
            return { ...m, maxWorkers: maxes.length ? Math.max(...maxes) : null, towns, seenAt: Date.now() };
        };
        const mines = isl.mine ? { ...(prev.mines || {}), [isl.mine.kind]: mergeMine(isl.mine) } : prev.mines;
        if (mines) next.mines = mines;
        if (JSON.stringify(next) === JSON.stringify({ ...prev, lastUpdate: undefined })) return;   // unchanged: nothing to write
        store[key] = { ...next, lastUpdate: Date.now() };
        tnt.core.storage.save();
    },

    // Island record of a stored own city (its coordinates are "[x:y]"), or null.
    // Net gold per hour of one town: from its Town Hall view, else the mine screen's town income; null = not seen yet
    cityNetGold(cityId) {
        const c = tnt.data.storage.city?.[cityId];
        if (Number.isFinite(c?.townHall?.netGold)) return c.townHall.netGold;
        const isl = this.islandOfCity(cityId);
        const seen = ['wood', 'tradegood'].map(k => isl?.mines?.[k]?.towns?.[cityId]).filter(t => t && Number.isFinite(t.income)).sort((a, b) => b.seenAt - a.seenAt)[0];
        return seen ? seen.income : null;
    },

    islandOfCity(cityId) {
        const m = /(\d+)\s*:\s*(\d+)/.exec(tnt.data.storage.city?.[cityId]?.cityIslandCoords || '');
        return m ? (tnt.data.storage.island?.[`${m[1]}:${m[2]}`] ?? null) : null;
    },

    update() {
        this.collectIsland();
        const currentCityId = (tnt.ikariam.get.city.current()?.id ?? tnt.get.city.id())?.toString();

        // Skip data collection if no valid city ID
        if (!currentCityId || currentCityId === 'undefined') {
            return;
        }

        // Own city: the observer knows it from the dropdown list (reply data); the live model flag is only the fallback.
        const cur = tnt.ikariam.get.city.current();
        const isOwnCity = cur?.own === true || tnt.is.ownCity();

        if (isOwnCity) {
            this.collectOwnCityData(currentCityId);
            this.syncCityList();
        } else {
            this.collectForeignCityData(currentCityId);
        }

        // Update visual progress AFTER data collection with proper timing
        if (tnt.citySwitcher.isActive) {
            // console.log(`[TNT] Data collected for ${currentCityId} - scheduling visual update`);
            setTimeout(() => {
                tnt.citySwitcher.updateVisualProgress();
            }, 500);
        }
    },

    collectOwnCityData(currentCityId) {
        const prev = $.extend(true, {}, tnt.data.storage.city[currentCityId] || {});

        // Units and ships come from the "Troops in the town" reply (open the military advisor's troops tab per city).
        // Until a city's troops were seen, the stored value stays (null = unknown, never 0).
        const garrison = tnt.ikariam.get.military.city(currentCityId);
        const adj0 = garrison?.army ? reapply(garrison, currentCityId, garrison.observedAt, tnt.data.storage.troopLedger) : null;
        const militaryUnits = adj0 ? adj0.units : (garrison?.units ?? null);
        const navy = adj0 ? adj0.ships : (garrison?.ships ?? null);
        // Per unit type counts ({ s303: 4, ... }, from the same reply); an older stored record or an unseen city stays as it was.
        // moves booked after that read (arrived troops) are added again, the read predates them
        const adj = garrison?.army ? reapply(garrison, currentCityId, garrison.observedAt, tnt.data.storage.troopLedger) : null;
        // the Barracks / Shipyard showed the count after this troops view was read: it stays
        const newer = (k) => !!garrison && Math.max(prev.ownedAt?.[k] || 0, (prev.sentAt || 0) - 120000) > (garrison.observedAt || 0);   // or TNT sent units from here since
        const army = newer('army') ? prev.army : adj ? adj.army : (garrison?.army ?? null);
        const fleet = newer('fleet') ? prev.fleet : adj ? adj.fleet : (garrison?.fleet ?? null);
        const townHall = tnt.ikariam.get.city.townHall(currentCityId);
        const tavern = tnt.ikariam.get.city.tavern?.(currentCityId);
        const academy = tnt.ikariam.get.city.academy?.(currentCityId);

        // Step 5a: resources, production and the name come from the Ikariam module's getters (verified equal to the old
        // live reads in a real game). Each value falls back to the old read when the getter has nothing (null).
        // A stale snapshot (the module is not on this city yet) is ignored, so the old live read is used instead.
        const fresh = (x) => (x && x.stale === false ? x : null);
        const res = fresh(tnt.ikariam.get.city.resources(currentCityId));
        const prod = fresh(tnt.ikariam.get.city.production(currentCityId));
        const info = fresh(tnt.ikariam.get.city.core(currentCityId));
        const pick = (fromGetter, legacy) => (fromGetter !== null && fromGetter !== undefined ? fromGetter : legacy());

        const listed = (tnt.ikariam.get.city.list() || []).find(c => String(c.id) === String(currentCityId));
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
            capacity: res?.max && typeof res.max === 'object' ? { ...(prev.capacity || {}), ...Object.fromEntries(Object.entries(res.max).filter(([, v]) => Number.isFinite(v))) } : (prev.capacity || undefined),
            // The wine served per hour is read from the Tavern window after a change (the header may not follow at once); that figure wins until the header's own figure changes
            wineSpending: (() => {
                const hv = Number.isFinite(prod?.wineSpending) ? prod.wineSpending : null, tw = Number.isFinite(prev.wineServed) ? prev.wineServed : null;
                if (tw !== null && (hv === null || hv === (prev.wineHeaderAtTavern ?? hv))) return tw;
                return hv !== null ? hv : (prev.wineSpending ?? undefined);
            })(),
            wineHeaderAtTavern: Number.isFinite(prod?.wineSpending) ? prod.wineSpending : (prev.wineHeaderAtTavern ?? undefined),
            wineServed: prev.wineServed ?? undefined,
            wood: pick(res?.wood, () => tnt.get.city.resources.wood()),
            wine: pick(res?.wine, () => tnt.get.city.resources.wine()),
            marble: pick(res?.marble, () => tnt.get.city.resources.marble()),
            crystal: pick(res?.crystal, () => tnt.get.city.resources.crystal()),
            sulfur: pick(res?.sulfur, () => tnt.get.city.resources.sulfur()),
            // Town Hall figures (net gold, growth, satisfaction, ...) from the Town Hall view; stays until that view is seen again
            townHall: townHall && !(prev.townHall?.seenAt > townHall.observedAt) ? (({ observedAt, stale, ...th }) => ({ ...th, seenAt: observedAt }))(townHall) : (prev.townHall ?? undefined),
            academy: academy ? (({ observedAt, stale, ...a }) => ({ ...a, seenAt: observedAt }))(academy) : (prev.academy ?? undefined),
            tavern: tavern ? (({ observedAt, stale, ...tv }) => ({ ...tv, seenAt: observedAt }))(tavern) : (prev.tavern ?? undefined),   // (satisfaction and mood from it are merged into townHall below)
            hasConstruction: false,
            // City level = Town Hall level. The old read of the page's level label was empty in a real game.
            cityLvl: pick(fresh(tnt.ikariam.get.city.buildings(currentCityId))?.byType?.townHall?.[0]?.level, () => (prev.cityLvl ? prev.cityLvl : tnt.get.city.level())),
            // live production bonuses of this town (header of every reply), so a Shrine upgrade shows without opening a mine screen
            productionBonus: prod?.bonus && [prod.bonus.wood?.god, prod.bonus.tradegood?.god].some(Number.isFinite) ? { ...prod.bonus, seenAt: Date.now() } : (prev.productionBonus ?? undefined),
            resourceProduction: pick(prod?.wood, () => tnt.get.city.production.resource()),
            tradegoodProduction: pick(prod?.tradegood, () => tnt.get.city.production.tradegood()),
            militaryAt: garrison?.army ? (garrison.observedAt ?? Date.now()) : (prev.militaryAt ?? 0),
            militaryUnits: militaryUnits !== null && !newer('army') ? militaryUnits : (prev.militaryUnits ?? null),
            navy: navy !== null && !newer('fleet') ? navy : (prev.navy ?? null),
            army: army !== null ? army : (prev.army ?? null),
            fleet: fleet !== null ? fleet : (prev.fleet ?? null),
            lastUpdate: Date.now(),
            isOwn: true
        };

        if (cityData.moodSeen === undefined && prev.moodSeen) cityData.moodSeen = prev.moodSeen;
        // the Tavern shows satisfaction and mood too and is read again after the wine is set: the newer figure wins
        if (cityData.townHall || cityData.tavern || cityData.moodSeen) cityData.townHall = withMoods(cityData.townHall, [cityData.tavern, cityData.moodSeen]);
        // the Academy view shows the scientists now (its slider): newer than the Town Hall figure, it wins
        if (Number.isFinite(cityData.academy?.scientists) && (!Number.isFinite(cityData.townHall?.scientists) || !(cityData.townHall?.seenAt > cityData.academy.seenAt))) cityData.townHall = { ...(cityData.townHall || {}), scientists: cityData.academy.scientists };
        // The wine bonus shown in the Tavern after a change is newer than the Town Hall's: the satisfaction moves by the difference (satisfaction = all bonuses - population); the next Town Hall visit gives the exact figure again
        cityData.wineBonusNow = prev.wineBonusNow ?? undefined; cityData.wineBonusAt = prev.wineBonusAt ?? undefined;
        { const th = cityData.townHall;
          if (th && Number.isFinite(th.bonus?.wine) && Number.isFinite(th.satisfaction) && Number.isFinite(prev.wineBonusNow) && (prev.wineBonusAt || 0) > (th.seenAt || 0) && prev.wineBonusNow !== th.bonus.wine)
              {
              const sat = th.satisfaction + prev.wineBonusNow - th.bonus.wine;
              // the smiley follows the figure: the word of the nearest town whose figure and word the game gave (Ronny 2026-12-25: number moved, icon stayed)
              const known = Object.entries(tnt.data.storage.city || {}).filter(([id, c]) => String(id) !== String(currentCityId) && c?.townHall && !c.townHall.estimated).map(([, c]) => c.townHall);
              const fresh = [cityData.moodSeen, cityData.tavern].filter(c => c && moodFace(c.mood) && (c.seenAt || 0) > (th.seenAt || 0)).sort((x, y) => (y.seenAt || 0) - (x.seenAt || 0))[0], mood = fresh ? fresh.mood : moodForSatisfaction(sat, known);   // a smiley the game showed after the Town Hall visit (Tavern window or Cheers! reply) wins over the guess
              cityData.townHall = { ...th, satisfaction: sat, bonus: { ...th.bonus, wine: prev.wineBonusNow }, estimated: true, ...(mood ? { mood, moodAt: Date.now() } : {}) };
          } }

        // The premium Citizens tab gives the exact satisfaction of every town: it wins when it is newer than the Town Hall visit and the wine change
        cityData.premiumCitizens = prev.premiumCitizens ?? undefined;
        { const pc = cityData.premiumCitizens, th = cityData.townHall;
          if (pc && Number.isFinite(pc.satisfaction) && (!th || (pc.seenAt || 0) > (th.seenAt || 0)) && (pc.seenAt || 0) >= (prev.wineBonusAt || 0) && (!th || th.satisfaction !== pc.satisfaction))
              cityData.townHall = { ...(th || {}), satisfaction: pc.satisfaction, premiumAt: pc.seenAt, estimated: false }; }

        // Buildings and construction come from the reply data (getters), in any view: the observer files them under the
        // city id they belong to, so an island or world view keeps them and a header-less reply can not wipe them.
        // Only when the replies have not delivered them yet (nothing observed) is the city page scanned, and only in city view.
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
        // Extra facts the replies carry (only written when known, so an older value is never replaced by a guess)
        const known = (v) => v !== null && v !== undefined;
        if (info) {
            if (known(info.isCapital)) cityData.isCapital = info.isCapital;
            if (known(info.islandId)) cityData.islandId = info.islandId;
            if (known(info.underConstruction)) {
                const building = info.underConstruction >= 0 && known(info.upgradeEnd) && info.upgradeEnd > 0;
                cityData.constructionEnd = building ? info.upgradeEnd * 1000 : null;
                cityData.constructionStart = building && known(info.upgradeStart) && info.upgradeStart > 0 ? info.upgradeStart * 1000 : null;
            }
        }

        // One seen upgrade cost per building slot ("Needed for level N" of the building views). New sightings replace the stored one;
        // entries for levels the building has reached are dropped. Without a fresh sighting the stored costs stay as they were.
        const costs = tnt.ikariam.get.city.upgradeCosts(currentCityId)?.costs;
        const mergedCosts = pruneCosts({ ...(prev.buildingCosts || {}), ...(costs || {}) }, cityData.buildings);
        if (Object.keys(mergedCosts).length) cityData.buildingCosts = mergedCosts; else delete cityData.buildingCosts;

        // Store in own city data
        tnt.data.storage.city[currentCityId] = cityData;
        tnt.core.storage.save();
        // tnt.dataCollector.show(); // Moved to tnt.core.init() to avoid double updates. Remove if not needed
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
                producedTradegood: c.tradegood !== null && c.tradegood !== undefined ? c.tradegood : rec.producedTradegood
            };
            for (const k of Object.keys(next)) if (rec[k] !== next[k]) { rec[k] = next[k]; changed = true; }
        }
        if (changed) tnt.core.storage.save();
    },

    collectForeignCityData(currentCityId) {
        // console.log('[TNT] Collecting foreign city data for:', currentCityId);

        const hasSpyAccess = $('.spy_warning').length > 0 || $('#js_spiesInsideText').length > 0;
        const ownerName = tnt.utils.safeGet(() => ikariam.backgroundView.screen.data.ownerName, 'Unknown');
        const ownerId = tnt.utils.safeGet(() => ikariam.backgroundView.screen.data.ownerId, 0);

        const foreignCityData = {
            cityId: currentCityId,
            name: tnt.utils.safeGet(() => ikariam.backgroundView.screen.data.name, 'Unknown City'),
            ownerName: ownerName,
            ownerId: parseInt(ownerId),
            cityIslandCoords: tnt.get.city.coords(),
            cityLvl: tnt.get.city.level(),
            producedTradegood: parseInt(tnt.get.city.tradegood()),
            hasSpyAccess: hasSpyAccess,
            buildings: {},
            lastUpdate: Date.now(),
            isOwn: false
        };

        // Collect visible building data
        if ($("body").attr("id") === "city") {
            const buildingData = tnt.utils.scanAllBuildings();
            foreignCityData.buildings = buildingData.buildings;
            foreignCityData.hasConstruction = buildingData.hasConstruction;
        }

        // Store in foreign city data
        tnt.data.storage.foreign[currentCityId] = foreignCityData;

        // Also store in spy data if we have spy access
        if (hasSpyAccess) {
            tnt.data.storage.spy[currentCityId] = foreignCityData;
            // console.log('[TNT] Stored spy data for city:', currentCityId);
        }

        tnt.core.storage.save();
        // console.log('[TNT] Foreign city data collected and stored');
    },

    show() {
        // Only show resource tables for own cities
        if (tnt.settings.getResourceDisplaySettings().showResources && $("body").attr("id") == "city" && tnt.is.ownCity()) {

            // Show resource tables
            if ($('#tnt_info_resources').length === 0) {
                $('body').append(tnt.template.resources);
            }

            // $('#tnt_info_resources_content').empty();
            // $('#tnt_info_buildings_content').empty();

            // Build and display the resource table
            const resourceTable = tnt.tableBuilder.buildTable('resources');
            $('#tnt_info_resources_content').html(resourceTable);

            // Build and display the buildings table
            const buildingTable = tnt.tableBuilder.buildTable('buildings');
            $('#tnt_info_buildings_content').html(buildingTable);
            tnt.tableBuilder.fillMilitaryTables();

            // Create external controls (buttons) and attach event handlers
            this.createExternalControls();
            tnt.tableBuilder.attachEventHandlers(); // Is this needed here?
        }
    },

    createExternalControls() {
        // Only create if they don't exist yet
        if ($('.tnt_external_controls').length === 0) {
            const $externalControls = $('<div class="tnt_external_controls"></div>');

            // Left side buttons (Min/Max)
            const $leftButtons = $('<div class="tnt_left_buttons"></div>');
            $leftButtons.append('<span class="tnt_panel_minimize_btn tnt_back" title="Minimize/Maximize panel"></span>');

            // Right side buttons (Refresh = city switcher)
            const $rightButtons = $('<div class="tnt_right_buttons"></div>');
            $rightButtons.append('<span class="tnt_refresh_btn" title="Refresh all cities"></span>');
            $rightButtons.append('<span class="tnt_spy_btn" title="Intelligence Center: islands, players, donations"></span>');

            // One button per table, in this order: resources, buildings (first line), army, navy (second line).
            // They sit in the table's "City" cell (placed by tnt.events.alignControls), not in the corner with the other two.
            const $viewButtons = $('<div class="tnt_view_buttons"></div>');
            [['resources', 'Show resources'], ['buildings', 'Show buildings'], ['army', 'Show army'], ['navy', 'Show navy']].forEach(([view, title]) => {
                $viewButtons.append(`<span class="tnt_view_btn tnt_view_${view}" data-view="${view}" title="${title}"></span>`);
            });

            $externalControls.append($leftButtons);
            $externalControls.append($rightButtons);
            $('#tnt_info_resources').prepend($viewButtons).prepend($externalControls);

            // Restore the minimized state from the last page (saved by the minimize button)
            if (tnt.settings.get('panelMinimized', false)) {
                $('#tnt_info_resources').addClass('minimized');
                $leftButtons.find('.tnt_panel_minimize_btn').removeClass('tnt_back').addClass('tnt_foreward');
            }

            // Attach event handlers for the new buttons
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

        $.each(tnt.data.storage.city, function (cityID, cityData) {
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
            if (cityData.militaryUnits !== null && cityData.militaryUnits !== undefined) {
                if (total.militaryUnits === null) total.militaryUnits = 0;
                total.militaryUnits += cityData.militaryUnits;
            }
            if (cityData.navy !== null && cityData.navy !== undefined) {
                if (total.navy === null) total.navy = 0;
                total.navy += cityData.navy;
            }
            ['army', 'fleet'].forEach(kind => {
                Object.entries(cityData[kind] || {}).forEach(([code, n]) => { total[kind][code] = (total[kind][code] || 0) + (parseInt(n) || 0); });
            });
        });

        return total;
    },

    getMergedBuildingColumns(buildingColumns) {
        // Determine which building columns are used in any city
        const usedColumns = buildingColumns.filter(function (col) {
            const cities = Object.values(tnt.data.storage.city);
            if (col.key === 'palace' || col.key === 'palaceColony') {
                return cities.some(city =>
                    (city.buildings?.['palace']?.length > 0) ||
                    (city.buildings?.['palaceColony']?.length > 0)
                );
            }
            return cities.some(city => city.buildings?.[col.key]?.length > 0);
        });

        // Merge palace/palaceColony into a single column for display
        const mergedColumns = [];
        let seenPalace = false;
        usedColumns.forEach(function (col) {
            if ((col.key === 'palace' || col.key === 'palaceColony') && !seenPalace) {
                mergedColumns.push({
                    key: 'palaceOrColony',
                    name: 'Palace / Governor\'s Residence',
                    icon: '/cdn/all/both/img/city/palace_l.png',
                    icon2: '/cdn/all/both/img/city/palaceColony_l.png',
                    buildingId: 11,
                    helpId: 1
                });
                seenPalace = true;
            } else if (col.key !== 'palace' && col.key !== 'palaceColony') {
                mergedColumns.push(col);
            }
        });

        return mergedColumns;
    },

    calculateCategorySpans(mergedColumns) {
        // Dynamically generate buildingCategories from TNT_BUILDING_DEFINITIONS
        const buildingCategories = TNT_BUILDING_DEFINITIONS.reduce((acc, b) => {
            if (!acc[b.category]) acc[b.category] = [];
            acc[b.category].push(b.key);
            return acc;
        }, {});

        const categorySpans = {};
        mergedColumns.forEach(col => {
            for (let [category, buildings] of Object.entries(buildingCategories)) {
                if (buildings.includes(col.key) ||
                    (col.key === 'palaceOrColony' && (buildings.includes('palace') || buildings.includes('palaceColony')))) {
                    categorySpans[category] = (categorySpans[category] || 0) + 1;
                }
            }
        });

        return categorySpans;
    },

    // PHASE 1: Add calculateBuildingTotals helper
    calculateBuildingTotals(mergedColumns) {
        const totals = {};

        mergedColumns.forEach(col => {
            let total = 0;

            Object.values(tnt.data.storage.city || {}).forEach(city => {
                if (!city.buildings) return;

                if (col.key === 'palaceOrColony') {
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
        var list = {};
        var cities = tnt.data.storage.city || {};
        $.each(cities, (cityID, value) => {
            if (value && typeof value.producedTradegood !== 'undefined') {
                list[cityID] = value.producedTradegood;
            }
        });
        // The game's own town order (Options > Town Order, also Sort by Custom): the game lists the own towns in that
        // order in its header data, so the same order is used here. Towns the game does not list (yet) go last.
        const gameOrder = tnt.ikariam?.get?.city?.order?.() || [];
        const known = Object.keys(list);
        const first = gameOrder.filter(id => known.includes(id));
        return first.concat(known.filter(id => !first.includes(id)));
    },

    checkMinMax(city, resource) {
        if (!tnt.settings.getResourceDisplaySettings().showResources || !city || !city.max) return '';
        var max = city.max, txt = '';
        switch (resource) {
            case 0: if (city.wood > max * .8) txt += ' tnt_storage_danger'; if (city.wood < tnt.settings.getMinLimit('wood')) txt += ' tnt_storage_min'; break;
            case 1: if (city.wine > max * .8) txt += ' tnt_storage_danger'; if (city.wine < tnt.settings.getMinLimit('wine')) txt += ' tnt_storage_min'; break;
            case 2: if (city.marble > max * .8) txt += ' tnt_storage_danger'; if (city.marble < tnt.settings.getMinLimit('marble')) txt += ' tnt_storage_min'; break;
            case 3: if (city.crystal > max * .8) txt += ' tnt_storage_danger'; if (city.crystal < tnt.settings.getMinLimit('crystal')) txt += ' tnt_storage_min'; break;
            case 4: if (city.sulfur > max * .8) txt += ' tnt_storage_danger'; if (city.sulfur < tnt.settings.getMinLimit('sulfur')) txt += ' tnt_storage_min'; break;
        }
        return txt;
    },

    getIcon(resource) {
        switch (resource) {
            case 0: return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_wood.png">';
            case 1: return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_wine.png">';
            case 2: return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_marble.png">';
            case 3: return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_crystal.png">';
            case 4: return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_sulfur.png">';
            case 'population': return '<img class="tnt_resource_icon tnt_icon_po" src="//gf3.geo.gfsrv.net/cdn2f/6d077d68d9ae22f9095515f282a112.png" style="width: 10px !important;">';
            case 'citizens': return '<img class="tnt_resource_icon" src="/cdn/all/both/resources/icon_population.png">';
            case 'militaryUnits': return '<span class="tnt_units_icon"></span>';
            case 'navy': return '<img class="tnt_resource_icon" src="/cdn/all/both/img/city/shipyard_l.png" style="height:15px;width:auto;">';
            default: return '';
        }
    }
};
