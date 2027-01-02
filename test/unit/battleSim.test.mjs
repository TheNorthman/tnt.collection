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
    const many = predict({ s308: 1000 }, { s308: 30 }, 4, 1), few = predict({ s308: 30 }, { s308: 30 }, 4, 1);
    assert.equal(many.theirsLeft.s308, few.theirsLeft.s308);
});

test('cooks keep morale up, no fighters is a loss', () => {
    assert.ok(predict({ s308: 100, s310: 30 }, { s308: 100 }, 36).outcome === 'win');
    assert.equal(predict({}, { s303: 10 }, 10).outcome, 'lose');
});

test('with no losses morale drops 10 a round and each Cook gives 1 back', () => {
    const p = predict({ s310: 5, s303: 30 }, {}, 28, 1);
    assert.equal(p.rounds, 0);   // nobody to fight
    assert.equal(predict({ s303: 30 }, { s303: 30 }, 28).rounds <= 10, true);
    assert.equal(predict({ s303: 300, s310: 40 }, { s303: 300 }, 28).outcome, 'win');
});
