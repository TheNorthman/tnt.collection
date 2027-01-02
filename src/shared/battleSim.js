// battleSim.js: a rough prediction of a LAND battle between two armies (Ronny, 2027-01-01: "a prediction bar that takes battle grid
// size and other things into consideration"). Pure functions, no game access. It is an ESTIMATE, see game-mechanics.md "Battle
// prediction": grid and slot sizes, who targets whom and ammunition come from the game's previews and the wiki; the damage formula
// (hits = units x accuracy, each hit = damage - armour) is ASSUMED; morale is fitted to real reports. Not counted: workshop
// upgrades, the wall's own attack, allies, and reinforcements arriving during the battle.
import { TNT_UNIT_STATS } from '../ikariam/static/unitStats.js';

// the five battlefield sizes by Town Hall level: 1-4, 5-9, 10-16, 17-24, 25+
export const sizeOfLevel = (level) => { const l = Number(level) || 99; return l <= 4 ? 0 : l <= 9 ? 1 : l <= 16 ? 2 : l <= 24 ? 3 : 4; };
const SLOTS = { front: [3, 5, 7, 7, 7], range: [3, 5, 7, 7, 7], flank: [0, 2, 4, 6, 6], artillery: [1, 2, 3, 4, 5], air: [1, 1, 1, 1, 1], bomber: [1, 1, 1, 1, 1] };
// units of one type in one slot, by battlefield size (Gyrocopters and Bombardiers: the line's total, counted as one slot)
const PER_SLOT = {
    s308: [10, 10, 10, 13, 16], s303: [30, 30, 30, 40, 50], s319: [30, 30, 30, 40, 50], s302: [30, 30, 30, 30, 40], s315: [30, 30, 30, 30, 40],
    s301: [30, 30, 30, 40, 50], s313: [30, 30, 30, 40, 50], s304: [7, 7, 7, 10, 12], s305: [6, 6, 6, 6, 6], s306: [6, 6, 6, 6, 6], s307: [6, 6, 6, 6, 6],
    s312: [10, 20, 30, 40, 60], s309: [5, 10, 15, 20, 30]
};
const LINE_UNITS = { front: ['s308', 's319', 's303'], range: ['s304', 's313', 's301'], flank: ['s302', 's315'], artillery: ['s305', 's306', 's307'], air: ['s312'], bomber: ['s309'] };
// rounds of fire of each unit with limited ammunition (the units' shared store); the others never run out
const AMMO = { s301: 5, s313: 3, s304: 3, s306: 5, s305: 3, s312: 4, s309: 2 };
// which enemy lines a line shoots at, the first one with units in it
const TARGETS = { bomber: ['artillery', 'range', 'front'], air: ['bomber', 'air'], artillery: ['front', 'flank', 'range', 'artillery'], range: ['front', 'flank', 'range', 'artillery'], front: ['front', 'flank', 'range', 'artillery'], flank: ['flank', 'range', 'front', 'artillery'] };
const ORDER = ['air', 'bomber', 'artillery', 'range', 'front', 'flank'];
const HUMAN = new Set(['s301', 's302', 's303', 's304', 's310', 's311', 's313', 's315', 's319']);   // the Doctor can heal these, not machines
const COOK = 's310', DOCTOR = 's311', HEAL = 200, DROP = 10, EXTRA = 15;

const army = (counts) => {
    const hp = {}, ammo = {};
    for (const [c, n] of Object.entries(counts || {})) {
        const s = TNT_UNIT_STATS[c], k = Math.floor(Number(n)) || 0;
        if (!s || k <= 0) continue;
        hp[c] = k * s.hp;
        if (AMMO[c]) ammo[c] = k * AMMO[c];
    }
    return { hp, ammo, morale: 100 };
};
const alive = (a, c) => (a.hp[c] > 0 ? Math.ceil(a.hp[c] / TNT_UNIT_STATS[c].hp) : 0);
const fighters = (a) => Object.keys(a.hp).filter(c => c !== COOK && c !== DOCTOR && a.hp[c] > 0);
const totalHp = (a) => fighters(a).reduce((x, c) => x + a.hp[c], 0);

// who stands where this round: { front: [{ c, n }], ... }. Light infantry fills what is left of the front line.
export function deploy(a, size) {
    const lines = {}, used = {};
    const place = (line, codes, free) => {
        for (const c of codes) {
            let left = alive(a, c) - (used[c] || 0);
            const per = PER_SLOT[c]?.[size];
            while (free > 0 && left > 0 && per) { const n = Math.min(per, left); lines[line].push({ c, n }); used[c] = (used[c] || 0) + n; left -= n; free--; }
        }
        return free;
    };
    for (const line of Object.keys(LINE_UNITS)) {
        lines[line] = [];
        const free = place(line, LINE_UNITS[line], SLOTS[line][size]);
        if (line === 'front' && free > 0) place('front', ['s302', 's315'], free);
    }
    return lines;
}

// one side's volley: damage per enemy unit code; uses up ammunition
function volley(me, mine, foe, theirs) {
    const dmg = {};
    for (const line of ORDER) {
        const target = TARGETS[line].find(l => theirs[l]?.length);
        if (!target) continue;
        const stacks = theirs[target], there = stacks.reduce((x, s) => x + s.n, 0);
        for (const { c, n } of mine[line] || []) {
            const s = TNT_UNIT_STATS[c];
            let weapon = s.weapons[s.weapons.length - 1], shooters = n;
            if (AMMO[c]) {
                const shots = Math.min(n, me.ammo[c] || 0);
                me.ammo[c] -= shots;
                if (!shots && s.weapons.length < 2) continue;   // out of ammunition and no hand weapon
                if (!shots) weapon = s.weapons[0]; else shooters = shots;   // out of ammunition: the hand weapon (assumed)
            }
            if (c === 's307') weapon = s.weapons[0];   // the Ram's ram is for walls
            for (const t of stacks) {
                const hit = Math.max(1, weapon[1] - (TNT_UNIT_STATS[t.c]?.armor || 0));
                dmg[t.c] = (dmg[t.c] || 0) + shooters * (t.n / there) * (weapon[2] / 100) * hit;
            }
        }
    }
    return dmg;
}

// ours against theirs until one side has no fighters or no morale left.
// { outcome: 'win' | 'lose' | 'open', fled (the loser ran out of morale with fighters left), rounds, mine: share of our hit points left 0..1, theirs, mineLeft: { code: n }, theirsLeft }
// wall: the foes defend behind a town wall
export function predict(ours, foes, level, { wall = false, maxRounds = 40 } = {}) {
    const size = sizeOfLevel(level), a = army(ours), b = army(foes), a0 = totalHp(a), b0 = totalHp(b);
    const left = (x) => Object.fromEntries(fighters(x).map(c => [c, alive(x, c)]));
    const done = (x) => !fighters(x).length || x.morale <= 0;
    let rounds = 0;
    while (rounds < maxRounds && !done(a) && !done(b)) {
        rounds++;
        const la = deploy(a, size), lb = deploy(b, size);
        // a town wall (seen in real reports): round 1 it holds the defender's front line and takes the hits aimed there,
        // round 2 the line is still empty while the units move up
        let seen = lb, firing = lb;
        if (wall && rounds <= 2) {
            seen = { ...lb, front: rounds === 1 ? [{ c: 'wall', n: SLOTS.front[size] }] : [] };
            firing = { ...lb, front: [] };
        }
        const hitB = volley(a, la, b, seen), hitA = volley(b, firing, a, la);
        const onWall = hitB.wall || 0;   // counts as their losses for morale
        delete hitB.wall;
        const hpA = totalHp(a), hpB = totalHp(b);
        for (const [x, hits] of [[a, hitA], [b, hitB]]) {
            for (const [c, d] of Object.entries(hits)) x.hp[c] = Math.max(0, x.hp[c] - d);
            // Doctors mend the wounded humans (not the dead)
            let heal = (parseInt(x === a ? ours?.[DOCTOR] : foes?.[DOCTOR]) || 0) * HEAL;
            for (const c of fighters(x)) {
                if (!HUMAN.has(c) || heal <= 0) continue;
                const room = alive(x, c) * TNT_UNIT_STATS[c].hp - x.hp[c], h = Math.min(room, heal);
                x.hp[c] += h; heal -= h;
            }
        }
        // morale (from Ronny's battle reports, see game-mechanics.md): 10 a round, 15 more for the side losing more
        // hit points, and each Cook gives 1 back
        const lostA = Math.max(0, hpA - totalHp(a)), lostB = Math.max(0, hpB - totalHp(b)) + onWall;
        for (const [x, src, own, other] of [[a, ours, lostA, lostB], [b, foes, lostB, lostA]]) {
            const extra = own > other ? EXTRA : 0;   // a flat step: four rounds of exactly 25 with very different losses
            x.morale = Math.min(100, x.morale - DROP - extra + (parseInt(src?.[COOK]) || 0));
        }
    }
    const mine = a0 ? totalHp(a) / a0 : 0, theirs = b0 ? totalHp(b) / b0 : 0;
    const outcome = done(b) && !done(a) ? 'win' : done(a) && !done(b) ? 'lose' : 'open';
    const fled = (outcome === 'win' && !!fighters(b).length) || (outcome === 'lose' && !!fighters(a).length);
    return { outcome, fled, rounds, size, mine, theirs, mineLeft: left(a), theirsLeft: left(b) };
}
