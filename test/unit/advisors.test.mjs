import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAdvisors } from '../../src/ikariam/advisorView.js';
import { newAlerts } from '../../src/shared/advisorAlerts.js';

test('advisor header buttons: class strings and objects become states', () => {
    const a = parseAdvisors({ cities: 'normal', military: { class: 'premiumalert', link: '?view=militaryAdvisor' }, research: 'normalactive', diplomacy: 'premium' });
    assert.deepEqual(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.state])), { cities: 'normal', military: 'alert', research: 'active', diplomacy: 'normal' });
    assert.equal(a.military.premium, true);
    assert.equal(parseAdvisors(null), null);
    assert.equal(parseAdvisors({ x: 1 }), null);
});

test('only a change to alert is new', () => {
    const next = parseAdvisors({ cities: 'normal', military: 'normalalert', research: 'normalalert', diplomacy: 'normal' });
    assert.deepEqual(newAlerts(null, next), ['military', 'research']);
    assert.deepEqual(newAlerts({ military: 'alert', research: 'normal' }, next), ['research']);
    assert.deepEqual(newAlerts({ military: 'alert', research: 'alert' }, next), []);
});

test('advisor names (mayor, general, scientist, diplomat) and alert flags are accepted', () => {
    const a = parseAdvisors({ mayor: { class: 'normal', link: '?view=tradeAdvisor' }, military: { class: 'normalalert', link: '?view=militaryAdvisor' }, research: { class: 'normal', alert: true }, diplomacy: { class: 'premium' } });
    assert.deepEqual(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.state])), { cities: 'normal', military: 'alert', research: 'alert', diplomacy: 'normal' });
});
