// units.js: land units and ships of Ikariam, keyed by the game's own class code (army s3xx, fleet s2xx).
// The codes come from the "Troops in the town" reply (div class="army s303" / "fleet s211"); the icons are the game's own
// images (taken from the game's CSS, #slider_<name> rules). Spartan has no x60 icon: it uses a tile of the unit sprite strip (`sprite`, normal top row, x -612 as in .army_small.s319).
const army = (code, key, name, file) => ({ code, key, name, kind: 'army', icon: file ? `/cdn/all/both/characters/military/x60_y60/y60_${file}_faceright.png` : null, sprite: null });
const fleet = (code, key, name, file) => ({ code, key, name, kind: 'fleet', icon: `/cdn/all/both/characters/fleet/60x60/ship_${file}_faceright.png` });

export const TNT_ARMY_UNITS = [
    army('s303', 'hoplite', 'Hoplite', 'phalanx'),
    army('s308', 'steamGiant', 'Steam Giant', 'steamgiant'),
    army('s315', 'spearman', 'Spearman', 'spearman'),
    army('s302', 'swordsman', 'Swordsman', 'swordsman'),
    army('s301', 'slinger', 'Slinger', 'slinger'),
    army('s313', 'archer', 'Archer', 'archer'),
    army('s304', 'marksman', 'Sulphur Carabineer', 'marksman'),
    army('s307', 'ram', 'Battering Ram', 'ram'),
    army('s306', 'catapult', 'Catapult', 'catapult'),
    army('s305', 'mortar', 'Mortar', 'mortar'),
    army('s312', 'gyrocopter', 'Gyrocopter', 'gyrocopter'),
    army('s309', 'bombardier', 'Balloon-Bombardier', 'bombardier'),
    army('s310', 'cook', 'Cook', 'cook'),
    army('s311', 'medic', 'Doctor', 'medic'),
    { ...army('s319', 'spartan', 'Spartan', null), sprite: { url: '/cdn/all/both/characters/military/unitsprites_x34_y35_enhanced.png', x: -612, y: 0, w: 34, h: 35 } }
];

export const TNT_FLEET_UNITS = [
    fleet('s211', 'fireShip', 'Fire Ship', 'flamethrower'),
    fleet('s216', 'steamRam', 'Steam Ram', 'steamboat'),
    fleet('s210', 'ramShip', 'Ram Ship', 'ram'),
    fleet('s213', 'ballistaShip', 'Ballista Ship', 'ballista'),
    fleet('s214', 'catapultShip', 'Catapult Ship', 'catapult'),
    fleet('s215', 'mortarShip', 'Mortar Ship', 'mortar'),
    fleet('s217', 'rocketShip', 'Rocket Ship', 'rocketship'),
    fleet('s212', 'divingBoat', 'Diving Boat', 'submarine'),
    fleet('s218', 'paddleSpeedboat', 'Paddle Speedboat', 'paddlespeedship'),
    fleet('s219', 'balloonCarrier', 'Balloon Carrier', 'ballooncarrier'),
    fleet('s220', 'tender', 'Tender', 'tender')
];
