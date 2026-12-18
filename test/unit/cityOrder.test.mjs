import test from 'node:test';
import assert from 'node:assert/strict';
const { mergeOrder, sortByOrder, moveId, cleanName, matchCity, planList } = await import('../../src/shared/cityOrder.js');

test('mergeOrder keeps saved order, drops removed cities, appends new ones', () => {
  assert.deepEqual(mergeOrder(['648', '554', '999', '554'], [554, 561, 628, 648]), ['648', '554', '561', '628']);
  assert.deepEqual(mergeOrder(null, [1, 2]), ['1', '2']);
  assert.deepEqual(mergeOrder(['2'], []), []);
});
test('sortByOrder is stable and puts unknown ids last', () => {
  assert.deepEqual(sortByOrder(['a', 'b', 'c', 'd'], ['c', 'a']), ['c', 'a', 'b', 'd']);
  assert.deepEqual(sortByOrder([{ id: 2 }, { id: 1 }], [1, 2], x => x.id), [{ id: 1 }, { id: 2 }]);
});
test('moveId moves and wraps', () => {
  assert.deepEqual(moveId(['1', '2', '3'], 2, -1), ['2', '1', '3']);
  assert.deepEqual(moveId(['1', '2', '3'], 1, -1), ['2', '3', '1']);
  assert.deepEqual(moveId(['1', '2', '3'], 3, 1), ['3', '1', '2']);
  assert.deepEqual(moveId(['1'], 1, 1), ['1']);
});
const cities = [{ id: 554, name: 'Bangkok' }, { id: 561, name: 'Chonburi' }, { id: 628, name: 'Bang Saen' }];
test('cleanName strips coordinates', () => assert.equal(cleanName(' [12:97]   Bangkok '), 'Bangkok'));
test('matchCity prefers ids, then exact names, never substrings', () => {
  assert.equal(matchCity({ attrs: ['city_561'] }, cities), '561');
  assert.equal(matchCity({ attrs: ['x'], hrefs: ['?view=city&cityId=628'] }, cities), '628');
  assert.equal(matchCity({ attrs: [], hrefs: ["ajaxHandlerCall('?view=transport&destinationCityId=628');"] }, cities), '628');
  assert.equal(matchCity({ texts: ['[12:97] Bangkok'] }, cities), '554');
  assert.equal(matchCity({ texts: ['Bang'] }, cities), null);
  assert.equal(matchCity({ attrs: ['777'] }, cities), null);
  assert.equal(matchCity({ texts: ['Dup'] }, [{ id: 1, name: 'Dup' }, { id: 2, name: 'Dup' }]), null);
});
test('planList reorders only the matched slots and leaves odd lists alone', () => {
  const order = ['628', '554', '561'];
  const p = planList([null, '554', '561', null, '628'], order);
  assert.deepEqual(p.slots, [1, 2, 4]); assert.deepEqual(p.sorted, [4, 1, 2]);
  assert.equal(planList(['628', '554', '561'], order), null);          // already in order
  assert.equal(planList([null, '554'], order), null);                  // fewer than two cities
  assert.equal(planList(['554', '554', '561'], order), null);          // the same city twice
});
test('matchCity reads a shrine row by the chosen town id', () => {
  assert.equal(matchCity({ attrs: ['561'], texts: ['Tyche'] }, cities), '561');
});
