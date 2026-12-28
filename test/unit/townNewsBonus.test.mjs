import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBonusNews } from '../../src/shared/townNews.js';

test('Cinetheatre bonus rows give town, kind, percent, hours and start', () => {
    const html = '<table><tr class=""><td class="city"></td><td><a href="?view=city&amp;cityId=13196">København</a></td><td class="date"> 25.12.2026 17:50 </td><td class="subject">You have activated a bonus in the Cinetheater: Building material production <img> + 10 % for 12 hrs</td></tr>'
        + '<tr><td><a href="?view=city&cityId=13196">København</a></td><td class="date"> 25.12.2026 17:49 </td><td class="subject">You have activated a bonus in the Cinetheater: Luxury Resource Bonus <img> + 10 % for 12 hrs</td></tr></table>';
    const r = parseBonusNews(html);
    assert.equal(r.length, 2);
    assert.deepEqual([r[0].cityId, r[0].kind, r[0].pct, r[0].hours, r[0].h, r[0].mi], ['13196', 'wood', 10, 12, 17, 50]);
    assert.equal(r[1].kind, 'tradegood');
});

import { moodForSatisfaction, withMoods } from '../../src/shared/mood.js';
test('mood follows an estimated satisfaction figure', () => {
    const known = [{ satisfaction: 823, mood: 'euphoric' }, { satisfaction: 38, mood: 'neutral' }, { satisfaction: 10, mood: 'sad' }];
    assert.equal(moodForSatisfaction(30, known), 'neutral');
    assert.equal(moodForSatisfaction(700, known), 'euphoric');
    assert.equal(moodForSatisfaction(5, []), null);
    // a newer moodAt beats an older tavern word
    const th = { mood: 'neutral', seenAt: 1, moodAt: 100 };
    assert.equal(withMoods(th, [{ mood: 'ecstatic', seenAt: 50 }]).mood, 'neutral');
});
