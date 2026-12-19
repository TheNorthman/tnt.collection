import test from 'node:test';
import assert from 'node:assert/strict';
import { mutedEmbedUrl } from '../../src/shared/youtubeMute.js';

test('adds mute=1 to a YouTube embed', () => {
  const u = mutedEmbedUrl('https://www.youtube.com/embed/abc?autoplay=1');
  assert.match(u, /mute=1/);
  assert.match(u, /autoplay=1/);
});
test('works for youtube-nocookie', () => {
  assert.match(mutedEmbedUrl('https://www.youtube-nocookie.com/embed/abc'), /mute=1/);
});
test('already muted or other site is left alone', () => {
  assert.equal(mutedEmbedUrl('https://www.youtube.com/embed/abc?mute=1'), null);
  assert.equal(mutedEmbedUrl('https://example.com/embed/abc'), null);
  assert.equal(mutedEmbedUrl(''), null);
});
