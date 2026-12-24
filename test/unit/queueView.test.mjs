import test from 'node:test';
import assert from 'node:assert/strict';
import { parseQueueHtml } from '../../src/ikariam/queueView.js';
test('queue entries with a position and a level', () => {
  const html = `<div>Under construction: <li>Academy (Level 26)</li> In Queue: <ul><li><a onclick="ajaxHandlerCall('?view=academy&position=9&cityId=5')">2. Level 30</a> 10h 23s</li><li><a href="?view=tavern&position=4">3. Level 39</a></li></ul></div>`;
  assert.deepEqual(parseQueueHtml(html), { count: 2, items: [{ position: 9, level: 30 }, { position: 4, level: 39 }] });
});
test('no queue part gives null, an entry without position is counted only', () => {
  assert.equal(parseQueueHtml('<div>Under construction: x</div>'), null);
  assert.deepEqual(parseQueueHtml('<div>In Queue: <li>2. Level 30</li></div>'), { count: 1, items: [] });
});
