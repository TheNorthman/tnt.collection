// buildingInfo.js: one short line per building for the Buildings table header tooltip. Static text written by hand from general game
// knowledge (the game's help pages are not stored); buildings without a line here simply show none. Pure data, no game access.
const RED = (r) => `Cuts the ${r} part of every building cost by 1% per level (max 50%).`;
export const TNT_BUILDING_INFO = Object.freeze({
    townHall: 'Houses your citizens: its level sets how many inhabitants the town holds.',
    palace: 'Your capital (one per empire). The Governor\'s Residence does the same job in a colony.',
    palaceColony: 'The colony counterpart of the Palace (corruption control of a colony).',
    embassy: 'Diplomacy: needed for alliances; its level raises the alliance size.',
    warehouse: 'Raises storage capacity and protects part of the goods from plundering.',
    dump: 'Extra storage space for resources.',
    port: 'Harbour: trade ships load and unload faster.',
    branchOffice: 'Trading Post: buy and sell goods with other players.',
    academy: 'Holds scientists, who produce research points.',
    museum: 'Culture: cultural goods raise satisfaction in your towns.',
    tavern: 'Serves wine to the citizens: raises satisfaction.',
    temple: 'Priests of the temple raise satisfaction.',
    carpentering: RED('wood'),
    architect: RED('marble'),
    vineyard: RED('wine'),
    optician: RED('crystal glass'),
    fireworker: RED('sulphur'),
    forester: 'Raises the wood production of the town.',
    stonemason: 'Raises the marble production of the town.',
    winegrower: 'Raises the wine production of the town.',
    glassblowing: 'Raises the crystal glass production of the town.',
    alchemist: 'Raises the sulphur production of the town.',
    wall: 'Defence of the town against attacks.',
    barracks: 'Trains land units; its level decides which units can be built.',
    safehouse: 'Hides spies and defends against enemy spies.',
    workshop: 'Upgrades the damage and armour of your units.',
    shipyard: 'Builds warships; its level decides which ships can be built.'
});
