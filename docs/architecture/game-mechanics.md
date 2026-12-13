# Ikariam game mechanics we know about

Standing rule (Ronny, 2026-12-13): every game mechanic we know about or find along the way is written down here, with where it was seen. Other findings live in `ikariam-event-vocabulary-v1.md` (reply and model shapes) and `reply-driven-city-data.md` (which reply carries which city data); this file is for rules of the game itself. Mark what is proven by a recording and what is only a fit.

## Building upgrade costs

**Where the cost is.** Every building view (`changeView` reply, view name = building type such as `townHall`, `warehouse`, `academy`, `palace`, `palaceColony`) contains `<div id="buildingUpgrade">` with the cost of the next upgrade. The game sends it only as HTML, not as data. Structure (recorded 2026-12-13, test account):
- the upgrade link `?action=UpgradeExistingBuilding&...&cityId=554&position=7&level=2` names city and slot (`position`);
- `<h4>Needed for level N:</h4>` is the level the cost is for;
- `<ul class="resources">` has one `<li class="wood|wine|marble|crystal|sulfur">` per resource needed, the exact number in its `title` (the visible text may be abbreviated, e.g. 5.36M), then `<li class="time">` with the build time as text (`1h 5m`, localised);
- `red bold` on an item only says the city lacks that much; it is not stored.

**The level after an upgrade starts.** Reply to `UpgradeExistingBuilding` is a fresh `changeView` of the same building. The building's `position[].level` is still the old level (and `constructionSite` is added to its class), but the box already shows the level after the one being built: warehouse level 1 started, "Needed for level 3". So a building's next new upgrade is `level + 1`, or `level + 2` while one is being built (`nextLevel` in `src/shared/buildingCosts.js`).

**Reductions.** The cost shown is already reduced; costs differ between cities and over time.
- Each resource has a reducer building: Carpenter `carpentering` (wood), Wine Press `vineyard` (wine), Architect's Office `architect` (marble), Optician `optician` (crystal), Firework Test Area `fireworker` (sulphur). Each level takes 1% off the base cost, up to 50% (Carpenter dialog, text and statistics, 2026-12-13).
- A world-wide research discount is added to it (the Carpenter statistics show "Research (14.00%)" on Ronny's main account). Discounts are added, not multiplied: `cost = base * (1 - research - reducerLevel/100)`. Reducers also cut unit and ship costs; that is not used here.
- Fit with the recording: Town Hall 8 to 9, Bangkok (Carpenter 9) wood 2,118, Chiang Mai (no Carpenter) 2,342, marble equal (1,386), time equal (1h 5m). That gives base about 2,489 and a research discount about 5.9% on the test account. Two numbers, two unknowns: a fit, not a proof. The same warehouse level 3 cost 196 wood in an earlier recording and 170 in a later one (reduction changed).
- Build time is the same in both cities (not reduced by these buildings).

**What TNT stores and shows.**
- Per own city and building slot, one entry `{ type, level, wood, wine, marble, crystal, sulfur, time, reducers, seenAt }`. `reducers` are the five reducer levels the city had when seen, so the entry can be scaled to another city. Observer: `src/ikariam/upgradeCost.js` (parser) and `observer.js`; event `ikariam:buildings.costs.updated`; getter `tnt.ikariam.get.city.upgradeCosts(id)`; persisted by `dataCollector` as `city.buildingCosts` and dropped when the building reaches the level it describes.
- Buildings table tooltip (per building line): its own seen cost; else a cost seen for the same type and level in any own city with the same reducer level for that resource; else scaled from one, marked `~`. Scaling: `base = seen / (1 - R - seenReducer)`, `cost = base * (1 - R - ownReducer)`.
- `R`, the world discount, is learned from every pair of seen costs (same type and level, different reducer level): `R = (cA (1 - rB) - cB (1 - rA)) / (cA - cB)`, median over all pairs. Until a pair exists, a resource that needs scaling shows `?`.
- Only seen costs are stored; a building whose view was never opened in any city shows nothing.

**Open.** Confirm the 1% and additive rule with a second building type seen in two cities (the first learned `R` should predict it). Max-level buildings are expected to have no box; not recorded.

## Opening a building's dialog

The game opens a building with `ajaxHandlerCall('?view=<type>&cityId=<id>&position=<slot>&backgroundView=city')` (recorded URLs, e.g. `?view=warehouse&cityId=554&position=7&backgroundView=city&currentCityId=554`; `ajaxHandlerCall` adds `currentCityId` and the action token itself). `<type>` is the building key (`townHall`, `warehouse`, `palace`, `palaceColony`, ...), `position` is the slot index in `backgroundData.position[]`. The view belongs to the city given in `cityId`; to open one in another own city TNT first switches the current city (`changeCurrentCity`, in place, no page reload) and opens the dialog once `ikariam:city.changed` arrives (`tnt.ikariam.do.building.open`). Not tested in a real game yet when the target is another city.

Update (dev.11): with no dialog open, the plain call above did not open the dialog (it worked while another dialog was open). The game's own click on a building in the city view sends more parameters (window layout: `mainbox_x`, `containerWidth`, `oldBackgroundView`, ... see a recorded `?view=palace&...&oldBackgroundView=city&mainbox_x=482...`). TNT therefore clicks the building's own link `#js_CityPosition<slot>Link` and only falls back to the plain call when that link is not in the page. The reason it failed without a dialog is a guess until tried in the game.

Update (dev.12): dev.11 still only switched the city. Likely cause: right after a city switch the city view is redrawn, so the building link is not there yet (or still belongs to the old city) after a fixed pause, and the plain-call fallback does not open a dialog when none is open. TNT now waits after a switch (up to 5 seconds) until `#js_CityPosition<slot>Link` is in the page and does not name another city, then clicks it; the plain call is the last resort. Still a guess until tried in the game.

Update (dev.13, from Ronny): the switch behaves differently depending on dialogs. With **no building dialog open the game reloads the whole page** for the requested city; with a dialog open it only updates in place (ajax). A request kept in memory is therefore lost on the reload. TNT saves the request (`city`, slot, view) in `sessionStorage` (`tnt:pendingBuildingOpen`) before it asks for the switch, and the new page opens the dialog when the observer is ready (`ikariam:ready`), if the request is under 30 seconds old and the page is in that city. In the in-place case the request is removed when `city.changed` arrives.
