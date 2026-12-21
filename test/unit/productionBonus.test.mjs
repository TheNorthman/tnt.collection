import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeHeader } from '../../src/ikariam/normalize.js';

// headerData as recorded 2026-12-21: the bonuses of the current town come with every reply.
test('normalizeHeader reads the current town production bonuses (god and Cinetheatre)', () => {
    const h = normalizeHeader({ activeResourceBonuses: { activeAdVideoResourceBonus: 10, activeGodBonus: '10.34' }, activeTradegoodBonuses: { activeAdVideoTradegoodBonus: 10, activeGodBonus: '0.00' } });
    assert.deepEqual(h.production.bonus, { wood: { god: 10.34, adVideo: 10, premium: null }, tradegood: { god: 0, adVideo: 10, premium: null } });
});
test('normalizeHeader: a header without bonuses gives null, not 0', () => {
    assert.deepEqual(normalizeHeader({}).production.bonus, { wood: { god: null, adVideo: null, premium: null }, tradegood: { god: null, adVideo: null, premium: null } });
});
