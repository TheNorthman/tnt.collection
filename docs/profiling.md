# Profiling TNT on big empires (dev builds only)

Dev builds measure TNT's own work and put the numbers in the report ("Copy report for Claude", section `## profiler (tnt.perf)`). Code: `src/core/debug/perf.js`; it is compiled out of release builds, and `tnt.perf.time/quiet` are no-ops there.

## How Ronny uses it
1. Install the dev script from the raw link of the branch `claude.ai` (`dev/tnt.collection.dev.user.js`).
2. Play normally for 3 to 5 minutes on a big empire without switching views (view switches reload the page and reset all numbers). Do the things that feel slow: open tables, hover tooltips, open the Intelligence Center.
3. Click "Copy report for Claude" and paste it back. The section starts at `## profiler (tnt.perf)`.

## What is measured
- **Every function of the `tnt` namespace**: calls, total ms, **self ms** (without the TNT functions it called), max, average, calls per minute, JSON characters processed. New functions are picked up every 10 s.
- **TNT's timers** (`setTimeout`, `setInterval`), **MutationObserver callbacks** (plus how many mutation records each got), **jQuery event handlers** and **bus listeners**, named by where TNT created them (function name and line in the dev script).
- **JSON.parse / JSON.stringify** (count, ms, characters), **localStorage reads and writes of the `tnt` keys**, slow calls by call site.
- **jQuery work** (`html`, `append`, `find`, `css`, `trigger` ...) and **selector lookups**; slow selectors are listed by their text.
- **Long tasks** (browser freezes over 50 ms): for each one how much of it was TNT work and which pieces. "TNT 0%" means the game or the browser did it, not TNT.
- **Event loop stalls** (a 250 ms heartbeat arriving over 100 ms late), DOM element count, JS heap size.
- `tnt.perf.time(name, fn)` times a block by hand (used for the game reply hook).

## Reading it
- Start with the long task list: the TNT share tells whether TNT is the cause at all.
- "by SELF time" is where time is really spent; "by calls" shows what runs too often.
- A big `chars` number next to a function means it serializes that much JSON each call (storage saves).
- Not measured: the game's own code, and work after the first `await`.
- The Storage box refreshes only while open (it serializes all data); its own work is excluded from the numbers.

## Results so far
- dev.134 report (13-town empire): `nextCostInfo` 7120 calls, 17.7 s of 25.8 s of freezes. Fixed by caching the cost pool and world discount (dev.136): worst freeze 5 s to 1.5 s, freezes 25.8 s to 7.7 s per 42 s.
- dev.137 builds table tooltips on hover instead of on every redraw (588 tooltips per redraw before); Ronny: "feels like the small empire". A new profiler report from the big empire is still needed to confirm the numbers.

## Suspects found by reading the code (before any measurement; only the lazy tooltips and the cost cache are fixed, the rest is not measured yet)
1. **Every settings change rewrites all data.** `tnt.core.storage.save()` calls `store.saveLegacyShape`, which writes `tnt:settings`, `tnt:ikariam` and `tnt:core` (all player tracking, battles and graphs live under the legacy shape) in full. `store.write` also parses the old value again to check it is not damaged, and `ns('core').all()` parses `tnt:core` once more. That is about 5 `JSON.parse` + 3 `JSON.stringify` + 3 `localStorage.setItem` of the whole data per save, and there are 42 `storage.save()` call sites (`settings.set` calls it for every single setting, e.g. 41 saves during start-up of an empty profile in the harness). Cost grows with the amount of stored data, so it hurts big empires only.
2. **Four to six MutationObservers on `document.body` with `subtree: true`** (playerTracker, diplomacyInbox, cityOrder, viewTweaks x3, youtubeMute). Each fires for every DOM change of the game, including TNT's own table and tooltip redraws, and each then does its own `document.querySelectorAll` pass after its debounce (100-150 ms).
3. **`$('#tnt_info_*_content').html() !== ''`** in `events.js` (`syncViewButtons`) serializes a whole table to a string just to test for emptiness; the tables grow with the number of cities.
4. `settleTroops` runs every 10 s; `tableBuilder` rebuilds whole tables (all cities x all columns) on each data change.
These are hypotheses until a report shows the numbers.
