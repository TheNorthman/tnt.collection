import { tnt } from './tnt.js';
// storage.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Step 5 (data switch): the saved data now lives in the namespaced keys (tnt:core, tnt:settings, tnt:ikariam, see store.js).
// The rest of the script still sees one object shaped like the old `tnt_storage` value (tnt.data.storage), so nothing else changed.
// If the new store cannot be used (migration failed or the old value is unreadable) this falls back to the old single key.
let useNewStore = false;

tnt.core.storage = {
            init() {
                const scriptStartTime = performance.now();

                try {
                    const migration = tnt.core.store.migrate({ scriptVersion: tnt.version });
                    useNewStore = ['migrated', 'already-migrated', 'fresh'].includes(migration.status);
                    tnt.core.debug.log(`[TNT] Storage: ${migration.status} (${useNewStore ? 'new keys' : 'old key'})`, 2);
                    // Either the old object rebuilt from the new keys, or the old key's parsed value, or null for a new user
                    const storedData = useNewStore
                        ? tnt.core.store.loadLegacyShape()
                        : (() => { const raw = localStorage.getItem("tnt_storage"); return raw ? JSON.parse(raw) : null; })();

                    if (storedData) {
                        const parsedData = storedData;
                        const storedVersion = parsedData.version;

                        // Enhanced version check - detect structure compatibility
                        if (storedVersion === tnt.version) {
                            // Same version - use existing data
                            tnt.data.storage = $.extend(true, {}, tnt.data.storage, parsedData);
                        } else {
                            // Check if stored data has new structure (city, foreign, spy, settings)
                            const hasNewStructure = parsedData.city &&
                                parsedData.settings &&
                                typeof parsedData.settings === 'object';

                            if (hasNewStructure) {
                                // New structure exists - just update version, no reset needed
                                tnt.data.storage = $.extend(true, {}, tnt.data.storage, parsedData);
                                tnt.data.storage.version = tnt.version;
                                tnt.core.storage.save();

                                // Log timing information
                                tnt.core.debug.log(`[TNT Timing] Script start: ${scriptStartTime.toFixed(2)}ms`, 2);
                                tnt.core.debug.log(`[TNT Timing] Storage parsed: ${(performance.now() - scriptStartTime).toFixed(2)}ms`, 2);
                            } else {
                                // Reset to clean defaults with current version
                                tnt.data.storage.version = tnt.version;
                                tnt.core.storage.save();

                                // Smart auto-start data collection with 200ms delay
                                setTimeout(() => {
                                    const cityList = tnt.get.player.list.cities();
                                    const cityCount = Object.keys(cityList).length;

                                    if (cityCount > 1) {
                                        // Multiple cities - start city switcher
                                        tnt.citySwitcher.start();
                                    } else if (cityCount === 1) {
                                        // Single city - just collect current city data
                                        tnt.dataCollector.update();
                                    }
                                }, 200);
                            }
                        }
                    } else {
                        // No existing storage - new user
                        tnt.data.storage.version = tnt.version;
                        tnt.core.storage.save();

                        // Smart auto-start for new users with 200ms delay
                        setTimeout(() => {
                            const cityList = tnt.get.player.list.cities();
                            const cityCount = Object.keys(cityList).length;

                            if (cityCount > 1) {
                                // Multiple cities - start city switcher
                                tnt.citySwitcher.start();
                            } else if (cityCount === 1) {
                                // Single city - just collect current city data
                                tnt.dataCollector.update();
                            }
                        }, 200);
                    }

                    // Check when city list becomes available
                    const cityList = tnt.get.player.list.cities();

                } catch (e) {
                    tnt.core.debug.log("Error parsing tnt_storage: " + e.message, 1);

                    // On parse error, treat as new user
                    tnt.data.storage.version = tnt.version;
                    tnt.core.storage.save();
                }
            },

            // Get setting value from storage
            get(group, name) {
                if (!tnt.data.storage || !tnt.data.storage[group]) return undefined;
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
                tnt.core.storage.saves = (tnt.core.storage.saves || 0) + 1;   // counted so caches of stored data can tell when it changed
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
