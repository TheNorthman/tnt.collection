// buildings.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Move large data blocks to separate internal modules for better organization
export const TNT_BUILDING_DEFINITIONS = Object.freeze([
    // Government
    { key: 'townHall', name: 'Town Hall', viewName: 'townHall', maxedLvl: 32, icon: '/cdn/all/both/img/city/townhall_l.png', buildingId: 0, helpId: 1, category: 'government' },
    { key: 'palace', name: 'Palace', viewName: 'palace', maxedLvl: 12, icon: '/cdn/all/both/img/city/palace_l.png', buildingId: 11, helpId: 1, category: 'government' },
    { key: 'palaceColony', name: 'Governor\'s Residence', viewName: 'palaceColony', maxedLvl: 12, icon: '/cdn/all/both/img/city/palaceColony_l.png', buildingId: 17, helpId: 1, category: 'government' },
    { key: 'embassy', name: 'Embassy', viewName: 'embassy', icon: '/cdn/all/both/img/city/embassy_l.png', buildingId: 12, helpId: 1, category: 'government' },
    { key: 'chronosForge', name: 'Chronos\' Forge', viewName: 'chronosForge', maxedLvl: 4, icon: '/cdn/all/both/img/city/chronosForge_l.png', buildingId: 35, helpId: 1, category: 'government' },

    // Resource storage
    { key: 'warehouse', name: 'Warehouse', viewName: 'warehouse', maxedLvl: 24, icon: '/cdn/all/both/img/city/warehouse_l.png', buildingId: 7, helpId: 1, category: 'trade' },
    { key: 'dump', name: 'Depot', viewName: 'dump', maxedLvl: 24, icon: '/cdn/all/both/img/city/dump_l.png', buildingId: 29, helpId: 1, category: 'trade' },

    // Trade & Diplomacy
    { key: 'port', name: 'Trading Port', viewName: 'port', maxedLvl: 24, icon: '/cdn/all/both/img/city/port_l.png', buildingId: 3, helpId: 1, category: 'trade' },
    { key: 'dockyard', name: 'Dockyard', viewName: 'dockyard', maxedLvl: 3, icon: '/cdn/all/both/img/city/dockyard_l.png', buildingId: 33, helpId: 1, category: 'trade' },
    { key: 'marineChartArchive', name: 'Sea Chart Archive', viewName: 'marineChartArchive', maxedLvl: 18, icon: '/cdn/all/both/img/city/marinechartarchive_l.png', buildingId: 32, helpId: 1, category: 'trade' },
    { key: 'branchOffice', name: 'Trading Post', viewName: 'tradingPost', maxedLvl: 20, icon: '/cdn/all/both/img/city/branchoffice_l.png', buildingId: 13, helpId: 1, category: 'trade' },

    // Culture & Research
    { key: 'academy', name: 'Academy', viewName: 'academy', maxedLvl: 24, icon: '/cdn/all/both/img/city/academy_l.png', buildingId: 4, helpId: 1, category: 'culture' },
    { key: 'museum', name: 'Museum', viewName: 'museum', maxedLvl: 21, icon: '/cdn/all/both/img/city/museum_l.png', buildingId: 10, helpId: 1, category: 'culture' },
    { key: 'tavern', name: 'Tavern', viewName: 'tavern', maxedLvl: 32, icon: '/cdn/all/both/img/city/taverne_l.png', buildingId: 9, helpId: 1, category: 'culture' },
    { key: 'temple', name: 'Temple', viewName: 'temple', maxedLvl: 24, icon: '/cdn/all/both/img/city/temple_l.png', buildingId: 28, helpId: 1, category: 'culture' },
    { key: 'shrineOfOlympus', name: 'Gods\' Shrine', viewName: 'shrineOfOlympus', maxedLvl: 20, icon: '/cdn/all/both/img/city/shrineOfOlympus_l.png', buildingId: 34, helpId: 1, category: 'culture' },

    // Resource reducers
    { key: 'carpentering', name: 'Carpenter', viewName: 'carpentering', maxedLvl: 50, icon: '/cdn/all/both/img/city/carpentering_l.png', buildingId: 23, helpId: 1, category: 'resourceReducer' },
    { key: 'architect', name: 'Architect\'s Office', viewName: 'architect', maxedLvl: 50, icon: '/cdn/all/both/img/city/architect_l.png', buildingId: 24, helpId: 1, category: 'resourceReducer' },
    { key: 'vineyard', name: 'Wine Press', viewName: 'vineyard', maxedLvl: 50, icon: '/cdn/all/both/img/city/vineyard_l.png', buildingId: 26, helpId: 1, category: 'resourceReducer' },
    { key: 'optician', name: 'Optician', viewName: 'optician', maxedLvl: 50, icon: '/cdn/all/both/img/city/optician_l.png', buildingId: 25, helpId: 1, category: 'resourceReducer' },
    { key: 'fireworker', name: 'Firework Test Area', viewName: 'fireworker', maxedLvl: 50, icon: '/cdn/all/both/img/city/fireworker_l.png', buildingId: 27, helpId: 1, category: 'resourceReducer' },

    // Resource enhancers
    { key: 'forester', name: 'Forester\'s House', viewName: 'forester', maxedLvl: 30, icon: '/cdn/all/both/img/city/forester_l.png', buildingId: 18, helpId: 1, category: 'resourceEnhancer' },
    { key: 'stonemason', name: 'Stonemason', viewName: 'stonemason', maxedLvl: 30, icon: '/cdn/all/both/img/city/stonemason_l.png', buildingId: 19, helpId: 1, category: 'resourceEnhancer' },
    { key: 'winegrower', name: 'Winegrower', viewName: 'winegrower', maxedLvl: 30, icon: '/cdn/all/both/img/city/winegrower_l.png', buildingId: 21, helpId: 1, category: 'resourceEnhancer' },
    { key: 'glassblowing', name: 'Glassblower', viewName: 'glassblowing', maxedLvl: 30, icon: '/cdn/all/both/img/city/glassblowing_l.png', buildingId: 20, helpId: 1, category: 'resourceEnhancer' },
    { key: 'alchemist', name: 'Alchemist\'s Tower', viewName: 'alchemist', maxedLvl: 30, icon: '/cdn/all/both/img/city/alchemist_l.png', buildingId: 22, helpId: 1, category: 'resourceEnhancer' },

    // Military
    { key: 'wall', name: 'Wall', viewName: 'wall', maxedLvl: 32, icon: '/cdn/all/both/img/city/wall.png', buildingId: 8, helpId: 1, category: 'military' },
    { key: 'barracks', name: 'Barracks', viewName: 'barracks', maxedLvl: 32, icon: '/cdn/all/both/img/city/barracks_l.png', buildingId: 6, helpId: 1, category: 'military' },
    { key: 'safehouse', name: 'Hideout', viewName: 'safehouse', maxedLvl: 42, icon: '/cdn/all/both/img/city/safehouse_l.png', buildingId: 16, helpId: 1, category: 'military' },
    { key: 'workshop', name: 'Workshop', viewName: 'workshop', maxedLvl: 32, icon: '/cdn/all/both/img/city/workshop_l.png', buildingId: 15, helpId: 1, category: 'military' },
    { key: 'shipyard', name: 'Shipyard', viewName: 'shipyard', maxedLvl: 32, icon: '/cdn/all/both/img/city/shipyard_l.png', buildingId: 5, helpId: 1, category: 'military' },

    // Special buildings
    { key: 'pirateFortress', name: 'Pirate Fortress', viewName: 'pirateFortress', icon: '/cdn/all/both/img/city/pirateFortress_l.png', buildingId: 30, helpId: 1, category: 'special' },
    { key: 'blackMarket', name: 'Black Market', viewName: 'blackMarket', icon: '/cdn/all/both/img/city/blackmarket_l.png', buildingId: 31, helpId: 1, category: 'special' }
]);

// validBuildingTypes is always in sync with TNT_BUILDING_DEFINITIONS
export const validBuildingTypes = Object.freeze(TNT_BUILDING_DEFINITIONS.map(b => b.key));
