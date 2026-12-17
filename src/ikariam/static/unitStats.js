// unitStats.js: combat stats of every land unit and ship, keyed by the game's class code (same codes as units.js).
// Recorded from the game's own help pages (?view=unitdescription, id="unit" class="sNNN") with `npm run verify:once -- --unithelp`
// on 2026-12-17 (test account, base values, no research or upgrades applied). weapons: [name, damage, accuracy %] where accuracy is the
// width of the game's accuracy bar. armor 0 = the page shows "-". Code s316 (Barbarian-Axe Swinger) is not an own unit and is not in the tables.
export const TNT_UNIT_STATS = {
    s301: { role: 'Long-Range Fighter, Human', hp: 160, armor: 0, speed: 60, size: 1, weapons: [['Dagger', 40, 60], ['Sling', 60, 20]] },
    s302: { role: 'Light Infantry, Human', hp: 360, armor: 0, speed: 60, size: 1, weapons: [['Sword', 200, 90]] },
    s303: { role: 'Heavy Infantry, Human', hp: 1120, armor: 20, speed: 60, size: 1, weapons: [['Spear', 360, 90]] },
    s304: { role: 'Long-Range Fighter, Human', hp: 240, armor: 0, speed: 60, size: 4, weapons: [['Bayonet', 60, 60], ['Harquebus', 580, 70]] },
    s305: { role: 'Artillery, Machine', hp: 640, armor: 0, speed: 40, size: 5, weapons: [['Dagger', 200, 20], ['Mortar shell', 5400, 10]] },
    s306: { role: 'Artillery, Machine', hp: 1080, armor: 0, speed: 40, size: 5, weapons: [['Dagger', 80, 20], ['Rock', 2660, 10]] },
    s307: { role: 'Artillery, Machine', hp: 1760, armor: 20, speed: 40, size: 5, weapons: [['Shortsword', 240, 70], ['Ram', 1600, 10]] },
    s308: { role: 'Heavy Infantry, Machine', hp: 3680, armor: 60, speed: 40, size: 3, weapons: [['Steam Lance', 840, 80]] },
    s309: { role: 'Bomber, Machine', hp: 800, armor: 0, speed: 20, size: 2, weapons: [['Bomb', 960, 20]] },
    s310: { role: 'Support, Human', hp: 440, armor: 0, speed: 40, size: 2, weapons: [['Meat Cleaver', 400, 50]] },
    s311: { role: 'Support, Human', hp: 240, armor: 0, speed: 60, size: 1, weapons: [['Scalpel', 160, 30]] },
    s312: { role: 'Fighter Pilot, Machine', hp: 580, armor: 0, speed: 80, size: 1, weapons: [['Crossbow', 340, 80]] },
    s313: { role: 'Long-Range Fighter, Human', hp: 320, armor: 0, speed: 60, size: 1, weapons: [['Shortsword', 100, 60], ['Bow', 100, 40]] },
    s315: { role: 'Light Infantry, Human', hp: 260, armor: 0, speed: 60, size: 1, weapons: [['Spear', 80, 70]] },
    s316: { role: 'Heavy Infantry, Human', hp: 1120, armor: 20, speed: 60, size: 1, weapons: [['Axe', 360, 90]] },
    s319: { role: 'Heavy Infantry, Human', hp: 1200, armor: 120, speed: 60, size: 1, weapons: [['Spear', 560, 100]] },
    s210: { role: 'Light Battleship, Machine', hp: 3080, armor: 180, speed: 40, size: 3, weapons: [['Ram Bow', 1500, 80]] },
    s211: { role: 'Heavy Battleship, Machine', hp: 4380, armor: 160, speed: 40, size: 2, weapons: [['Flame Thrower', 1640, 50]] },
    s212: { role: 'First Strike, Machine', hp: 2200, armor: 120, speed: 40, size: 3, weapons: [['Reinforced Hull', 1800, 80], ['Floating Bomb', 2460, 80]] },
    s213: { role: 'Long-Range Fighter, Machine', hp: 3080, armor: 280, speed: 40, size: 2, weapons: [['Reinforced Hull', 1020, 70], ['Ballista', 560, 50]] },
    s214: { role: 'Long-Range Fighter, Machine', hp: 2960, armor: 200, speed: 40, size: 3, weapons: [['Hull', 620, 70], ['Oil Jug', 900, 30]] },
    s215: { role: 'Long-Range Fighter, Machine', hp: 3080, armor: 120, speed: 30, size: 4, weapons: [['Hull', 740, 50], ['Projectile', 1380, 10]] },
    s216: { role: 'Heavy Battleship, Machine', hp: 11520, armor: 320, speed: 40, size: 5, weapons: [['Massive Ram', 3320, 90]] },
    s217: { role: 'First Strike, Machine', hp: 1300, armor: 120, speed: 30, size: 4, weapons: [['Hull', 400, 70], ['Rocket', 7600, 20]] },
    s218: { role: 'Carrier Ship Evasion, Machine', hp: 400, armor: 0, speed: 60, size: 1, weapons: [['Ballista', 240, 90]] },
    s219: { role: 'Carrier Ship, Machine', hp: 2800, armor: 0, speed: 20, size: 5, weapons: [['Balloon Attack', 2000, 50]] },
    s220: { role: 'Support, Machine', hp: 2800, armor: 0, speed: 30, size: 6, weapons: [['Caulking Hammer', 300, 50]] }
};

