import test from 'node:test';
import assert from 'node:assert/strict';
import { findPremiumBanners, hidePremiumBanners } from '../../src/shared/premiumBanner.js';

// Minimal fake DOM: only what the helper touches.
const el = (cls = [], children = []) => { const e = { classList: { contains: c => cls.includes(c) }, children, style: {}, parentElement: null, onclick: '' }; children.forEach(c => { c.parentElement = e; }); return e; };
const rootWith = (anchors) => ({ querySelectorAll: sel => { assert.equal(sel, 'a[onclick*="view=premium"]'); return anchors; } });

test('Town Hall banner: hides the whole centered wrapper div', () => {
  const img = el(); const a = el([], [img]);
  const wrap = el(['center'], [a]);
  const root = rootWith([a]);
  assert.deepEqual(findPremiumBanners(root), [wrap]);
  assert.equal(hidePremiumBanners(root), 1);
  assert.equal(wrap.style.display, 'none');
});

test('link in a wrapper with other content: only the link is hidden', () => {
  const a = el(); const other = el(); const wrap = el(['center'], [a, other]);
  assert.deepEqual(findPremiumBanners(rootWith([a])), [a]);
});

test('no premium link: nothing hidden', () => {
  assert.equal(hidePremiumBanners(rootWith([])), 0);
});
