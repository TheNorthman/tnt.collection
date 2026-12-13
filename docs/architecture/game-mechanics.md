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

**Confirmed by Ronny, 2026-12-14 (dev.13):** costs scaled to a city whose building was never opened (the `~` numbers) are within a few resources of the game's own numbers. The small remaining difference is probably rounding and the learned discount being a median (not checked). So the formula (1% per reducer level, added to the world discount) is accepted as correct; the numbers stay marked `~`.

**Open.** Max-level buildings are expected to have no box; not recorded.

## Opening a building's dialog and switching city

Confirmed in the real game by Ronny, 2026-12-14 (dev.13). Status: **proven**.

**How the game does it.**
- A click on a building in the city view is the link `#js_CityPosition<slot>Link`. Its click makes the call `ajaxHandlerCall('?view=<type>&cityId=<id>&position=<slot>&backgroundView=city')` plus window-layout parameters (`mainbox_x`, `containerWidth`, `oldBackgroundView`, ...; see recorded `?view=palace&...&oldBackgroundView=city&mainbox_x=482...`). `<type>` is the building key (`townHall`, `warehouse`, `palace`, `palaceColony`, ...) and `<slot>` the index in `backgroundData.position[]`. A plain call without the layout parameters did not open a dialog when none was open.
- A city switch (`?action=header&function=changeCurrentCity&cityId=<id>...`) depends on whether a **building dialog is open**:
  - **No dialog open:** the game reloads the whole page for the requested city. Everything the script holds in memory is lost.
  - **A dialog open:** the game updates in place (ajax only); `ikariam:city.changed` arrives on the same page and the city view is redrawn a moment later.

**What TNT does** (`tnt.ikariam.do.building.open(cityId, slot, view)`, used by a click on a level in the Buildings table, delayed 280 ms so a double click can still edit the maxed level):
1. Same city: click the building's own link (plain call only if the link is not in the page).
2. Another city: save the request `{ cityId, position, view, at }` in `sessionStorage` (`tnt:pendingBuildingOpen`), then ask for the switch.
3. In place (dialog was open): on `ikariam:city.changed` for that city, drop the saved request and click the link as soon as it shows in the page and does not name another city (waits up to 10 s).
4. After a reload: on `ikariam:ready`, if a saved request is under 30 s old and the page is in that city, click the link the same way. A request is used once; an old one is dropped.

## Unit and ship icons

Proven (Ronny confirmed the headers, 2026-12-13). Every land unit and ship icon is a tile in a game sprite strip, top row of the image: army `unitsprites_x34_y35_enhanced.png` (tiles 34x35), fleet `unitfleets_x34_y34_enhanced.png` (tiles 34x34). The x offset of a unit is taken from the game CSS (`.army_small` / `.fleet_small` with `.sNNN`); tiles are 36 px apart, the Spartan sits at x -612. Per unit counts come from the `changeView` HTML of the view `cityMilitary` (unit codes `s301` to `s319` army, `s210` to `s220` fleet). Definitions and offsets: `src/ikariam/static/units.js`.
