// units.js: land units and ships of Ikariam, keyed by the game's own class code (army s3xx, fleet s2xx).
// The codes come from the "Troops in the town" reply (div class="army s303" / "fleet s211").
// Header icons are tiles of the game's own sprite strips (x = the game CSS .army_small.sNNN / .fleet_small.sNNN offsets, three rows: top = light, middle = colorful (used), bottom = grey).
// `icon` (the larger single picture from the #slider_<name> rules) is kept as a fallback for tools that cannot use a tile.
const ARMY_SPRITE = '/cdn/all/both/characters/military/unitsprites_x34_y35_enhanced.png';
const FLEET_SPRITE = '/cdn/all/both/characters/fleet/unitfleets_x34_y34_enhanced.png';
// Middle (colorful) row: army strip is 108 px high (rows 36 px apart), fleet strip 105 px (rows 35 px apart).
const ARMY_ROW_Y = -36;
const FLEET_ROW_Y = -35;
const army = (code, key, name, file, x) => ({ code, key, name, kind: 'army', icon: file ? `/cdn/all/both/characters/military/x60_y60/y60_${file}_faceright.png` : null, sprite: { url: ARMY_SPRITE, x, y: ARMY_ROW_Y, w: 34, h: 35 } });
const fleet = (code, key, name, file, x) => ({ code, key, name, kind: 'fleet', icon: `/cdn/all/both/characters/fleet/60x60/ship_${file}_faceright.png`, sprite: { url: FLEET_SPRITE, x, y: FLEET_ROW_Y, w: 34, h: 34 } });

export const TNT_ARMY_UNITS = [
    army('s303', 'hoplite', 'Hoplite', 'phalanx', -72),
    army('s308', 'steamGiant', 'Steam Giant', 'steamgiant', -252),
    army('s315', 'spearman', 'Spearman', 'spearman', -540),
    army('s302', 'swordsman', 'Swordsman', 'swordsman', -36),
    army('s301', 'slinger', 'Slinger', 'slinger', 0),
    army('s313', 'archer', 'Archer', 'archer', -108),
    army('s304', 'marksman', 'Sulphur Carabineer', 'marksman', -144),
    army('s307', 'ram', 'Battering Ram', 'ram', -432),
    army('s306', 'catapult', 'Catapult', 'catapult', -360),
    army('s305', 'mortar', 'Mortar', 'mortar', -395),
    army('s312', 'gyrocopter', 'Gyrocopter', 'gyrocopter', -288),
    army('s309', 'bombardier', 'Balloon-Bombardier', 'bombardier', -324),
    army('s310', 'cook', 'Cook', 'cook', -216),
    army('s311', 'medic', 'Doctor', 'medic', -180),
    army('s319', 'spartan', 'Spartan', null, -612)
];

export const TNT_FLEET_UNITS = [
    fleet('s211', 'fireShip', 'Fire Ship', 'flamethrower', -108),
    fleet('s216', 'steamRam', 'Steam Ram', 'steamboat', -180),
    fleet('s210', 'ramShip', 'Ram Ship', 'ram', -36),
    fleet('s213', 'ballistaShip', 'Ballista Ship', 'ballista', -72),
    fleet('s214', 'catapultShip', 'Catapult Ship', 'catapult', -144),
    fleet('s215', 'mortarShip', 'Mortar Ship', 'mortar', -216),
    fleet('s217', 'rocketShip', 'Rocket Ship', 'rocketship', -396),
    fleet('s212', 'divingBoat', 'Diving Boat', 'submarine', -252),
    fleet('s218', 'paddleSpeedboat', 'Paddle Speedboat', 'paddlespeedship', -360),
    fleet('s219', 'balloonCarrier', 'Balloon Carrier', 'ballooncarrier', -324),
    fleet('s220', 'tender', 'Tender', 'tender', -288)
];
