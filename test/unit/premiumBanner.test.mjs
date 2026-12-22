import test from 'node:test';
import assert from 'node:assert/strict';
import { findPremiumBanners, hidePremiumBanners } from '../../src/shared/premiumBanner.js';

// Minimal fake DOM: only what the helper touches.
const el = (cls = [], children = []) => { const e = { classList: { contains: c => cls.includes(c) }, children, style: {}, parentElement: null, onclick: '' }; children.forEach(c => { c.parentElement = e; }); return e; };
const rootWith = (anchors, navy = []) => ({ querySelectorAll: sel => (sel === 'a[onclick*="view=premium"]' ? anchors : navy) });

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

test('merchantNavy banner: a 60px centered div with one link and one clickable picture is hidden', () => {
  const img = el(['clickable']); const a = el([], [img]);
  const wrap = el(['center'], [a]); wrap.getAttribute = () => 'height: 60px; padding-bottom: 8px;';
  assert.equal(hidePremiumBanners(rootWith([], [a])), 1);
  assert.equal(wrap.style.display, 'none');
});

test('a merchantNavy link in a normal div is left alone', () => {
  const img = el(['clickable']); const a = el([], [img]);
  const wrap = el(['center'], [a]); wrap.getAttribute = () => '';
  assert.equal(hidePremiumBanners(rootWith([], [a])), 0);
});
