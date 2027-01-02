import test from 'node:test';
import assert from 'node:assert/strict';
import { predict, deploy, sizeOfLevel } from '../../src/shared/battleSim.js';

test('battlefield sizes by Town Hall level', () => {
    assert.deepEqual([4, 5, 10, 17, 25, null].map(sizeOfLevel), [0, 1, 2, 3, 4, 4]);
});

test('the grid takes what fits, the rest waits in reserve', () => {
    const a = { hp: { s308: 500 * 3680, s304: 500 * 240 }, ammo: {} };
    const l = deploy(a, 4);
    assert.equal(l.front.reduce((x, s) => x + s.n, 0), 112);
    assert.equal(l.range.reduce((x, s) => x + s.n, 0), 84);
});

test('the bigger army of the same unit wins, and equal armies stay even', () => {
    const win = predict({ s308: 300 }, { s308: 60 }, 36);
    assert.equal(win.outcome, 'win');
    assert.ok(win.mine > 0.5 && win.theirs < 0.5);
    const even = predict({ s308: 100 }, { s308: 100 }, 36);
    assert.equal(even.outcome, 'open');
    assert.equal(even.mine, even.theirs);
});

test('only the units that fit on the grid fight each round', () => {
    // a level 4 town has 3 front slots: 30 Steam Giants against 30, however many stand behind
    const many = predict({ s308: 1000 }, { s308: 30 }, 4, { maxRounds: 1 }), few = predict({ s308: 30 }, { s308: 30 }, 4, { maxRounds: 1 });
    assert.equal(many.theirsLeft.s308, few.theirsLeft.s308);
});

test('cooks keep morale up, no fighters is a loss', () => {
    assert.ok(predict({ s308: 100, s310: 30 }, { s308: 100 }, 36).outcome === 'win');
    assert.equal(predict({}, { s303: 10 }, 10).outcome, 'lose');
});

test('no Cooks on either side: over within 10 rounds; 40 Cooks outlast it', () => {
    assert.ok(predict({ s303: 30 }, { s303: 30 }, 28).rounds <= 10);
    assert.equal(predict({ s303: 300, s310: 40 }, { s303: 300 }, 28).outcome, 'win');
});

// the shape of a real fight (report of 31.12: four rounds, the attacker lost 35 units, 800 Steam Giants stood behind a wall)
test('a walled defender: the attacker loses little and wins on morale in four rounds', () => {
    const p = predict({ s308: 112, s304: 84, s302: 240, s312: 60, s309: 30, s305: 30, s310: 40 }, { s313: 100, s315: 100, s308: 800 }, 28, { wall: true });
    assert.equal(p.outcome, 'win');
    assert.equal(p.rounds, 4);
    assert.ok(p.mineLeft.s308 > 60);
});
