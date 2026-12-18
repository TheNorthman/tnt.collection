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

## Opening a mine screen from the Mines table

Status: **proven** (dev.21, Ronny confirmed 2026-12-14: complete dialog, in the saved layout, for both Saw Mill and luxury mine). A mine screen is a dialog **over the island view**, not over the city view. Clicking the Saw Mill on the island view gives the page URL `?view=island&dialog=resource&oldBackgroundView=island&mainbox_x=...` (luxury mine: `dialog=tradegood`, proven by the same click). The plain ajax call `?view=resource&type=resource&islandId=..` also opens the window, but over the city view, and its Assign Workers area comes out garbled (overlapping labels, no worker pictures): it needs the island view around it.

First try (dev.20) loaded `?view=island&dialog=tradegood&cityId=561&currentCityId=561` in another city: the game stayed in the **current** city (the cityId pair does not switch the city on an island view), so the dialog said "The town is not on this island" and had no workers part; and without the layout parameters the boxes were not at the player's saved positions. So TNT (dev.21, the working version) switches to the city first (as for buildings, request kept across the reload), then loads the island view with `dialog` (`resource` for the Saw Mill, `tradegood` for the luxury mine), `cityId`, `currentCityId`, `oldBackgroundView` and the layout the game keeps in `ikariam.mainbox_x/y/z`, `sidebar_x/y/z`.

**Summary of the mine click (proven).** Click on a Wood or Luxury cell in the Mines columns of the resources table: (1) other city: switch there first, request kept in sessionStorage across the reload; (2) load `?view=island&dialog=<resource|tradegood>&cityId&currentCityId&oldBackgroundView&mainbox_*&sidebar_*`. Code: `tnt.ikariam.do.mine.open(cityId, 'wood'|'luxury')`. Lesson: a mine screen only renders fully as a dialog over the island view of the *current* city; the plain ajax call `?view=resource&type=resource&islandId=..` gives a garbled window.

## Unit and ship icons

Proven (Ronny confirmed the headers, 2026-12-13). Every land unit and ship icon is a tile in a game sprite strip. Each strip has three rows: top = light/pale, middle = colorful (what we use, Ronny's choice 2026-12-14), bottom = grey (disabled look). Army strip 979x108, rows 36 px apart (y 0, -36, -72); fleet strip 790x105, rows 35 px apart (y 0, -35, -70). Strips: army `unitsprites_x34_y35_enhanced.png` (tiles 34x35), fleet `unitfleets_x34_y34_enhanced.png` (tiles 34x34). The x offset of a unit is taken from the game CSS (`.army_small` / `.fleet_small` with `.sNNN`); tiles are 36 px apart, the Spartan sits at x -612. Per unit counts come from the `changeView` HTML of the view `cityMilitary` (unit codes `s301` to `s319` army, `s210` to `s220` fleet). Definitions and offsets: `src/ikariam/static/units.js`.

## Resources: hover, production and storage

Source: Ronny's screenshots of the game's own resource hover (wood in the header) and of the Saw Mill view, 2026-12-13, test account (city Bangkok, level 8 town hall, island [12:97] "Untitia"). Status per item: **seen** = visible on the screenshot, not yet found in a reply or the DOM; **in data** = TNT already stores it; **proven** = checked against a recording.

**The game's resource hover** (header, wood icon). Lines, with the values on the screenshot:
- In the warehouse: 1,366 (**in data**: `headerData.currentResources.resource`).
- Hourly production, building material: 389 (**in data**: `headerData.resourceProduction` is per second; x3600 = per hour; the Saw Mill view shows "+389 per Hour" for the same city, so the game's hourly figure and the header agree; the exact decimals were not compared).
- Storage capacity, building material: 51,703 (**in data**: `headerData.maxResources`, one number per resource).
- Trading Post: 0 (**seen**; presumably the amount of that resource waiting in the Trading Post, source not found).
- Potential bonuses (**seen**; the hover's own source is not recorded, but the mine screen carries the same four bonuses, see the next section): Premium Bonus 0%, Cinetheatre 10%, Helios Tower 0%, Gods (Pan) 11.00%. The Saw Mill view shows the Cinetheatre bonus too: "+ 10 % for 12 hrs", remaining time 07h 56m (a time-limited motivation of the workers, started from the Cinetheatre).
- The god line names a god per resource: Pan for wood, Hephaestus for sulphur on the test account (**proven**, mine screens). Whether the Forester's House bonus (wood, +10% on the test account's mine screen) is a city building or island-wide is **not known**.
- The hover for wine, marble, crystal and sulphur is expected to have the same layout with their own bonuses; not seen.

**Saw Mill view** (`changeView` `resource` for wood, `tradegood` for the luxury mine, recorded, see the next section):
- Workers: 288 assigned to the saw mill, 109 free citizens (the header shows 109 (542), citizens and population; **in data** as `citizens`/`population`); a slider and a number field assign workers, "Confirm" sends it (**seen**; the request is not recorded).
- Capacity bar: "+389 per Hour" at 288 workers (389 / 288 is about 1.35 per worker with the bonuses above; the formula is **not known**).
- Town income: 118 gold per hour (**seen**; what it is made of is not known).
- Mine level 15, "Required for next Level: 58,342" wood, "Available: 2,250" (the player's own donations so far; the island sum is the list below). Now **proven** from a recording of other mines, see the next section.
- Donate for expansion (building material) and donate Ambrosia (the box says 1 ambrosia = 50 here; 25 or 150 on the test account).
- "Other players on this island": player, town, town level, workers, donated (111,259; 29,000; 20,705; 16,679; 2,250; 0), actions (message icon). Own row marked green. **Seen**.

## Mine screens (Saw Mill, luxury mines): recorded 2026-12-14

Recording `mines` (test account, `capture:timed`), replies to `changeCurrentCity` / island view with `templateView=resource` or `tradegood`. **Proven** (real replies), unless marked.

**Where the data is.** One reply = `updateGlobalData` (island `backgroundData`: `resourceLevel`, `tradegoodLevel`, `resourceEndUpgradeTime`, `tradegoodEndUpgradeTime`, `wonder*`, `isHeliosTowerBuilt`, `heliosActive`, `showResourceWorkers`) + `changeView` with view `resource` (Saw Mill) or `tradegood` (the luxury mine, any of the four) + `updateTemplateData`.
- `changeView` HTML: `div.building_level` (level), the two `<ul class="resources">` after "Required for next Level:" and "Available:" (`<li class="wood">3,220</li>`: the exact number is in the text; both are **building material**, also for a luxury mine), the hidden form `cityId`, `islandId`, `type` (`resource`|`tradegood`) and the production breakdown table `table.breakdown_table` (labels are localised, values `+ 10%`).
- `updateTemplateData`: `valueWorkers`, `valueCitizens` (free citizens), `valueWorkCosts` (the "Town income", negative number = costs), `js_ResourceSlider.slider.callback_data` (`ini_workers`, `ini_citizens`, `ini_income`, `income_per_citizen` 3, `production_ratio`, `overload_factor` 0.25), `js_resource_tooltip_*` (`basic_production`, `total_production`, premium, Cinetheatre `adVideo`, `helios_tower`, `god` bonus, `server` bonus), `videoOfferCountdown.countdown` (`enddate`, `currentdate`, seconds since 1970: the Cinetheatre motivation of this player ends then), `donationTableContainer` (HTML table of players: avatar name, town, level, workers, donated; own rows have class `own`) and `load_js.params` (`maxDonation` = the most the city can donate now, `maxDonationAmbrosia`, `ambrosiaDonationFactor`, `resName`, `isUpgrading`).
- Ambrosia donation factor differs per mine: wood 1 ambrosia = 25 building material, sulphur 1 = 150 (test account); Ronny's main account showed 1 = 50 for wood (screenshot), so it probably depends on the mine level or the world (**not known**).

**Production formula (proven on two samples).** Worker production = workers x production_ratio, where the ratio is 1 plus the **added** bonuses: Saw Mill Bang Saen: 80 workers, ratio 1.31 = 1 + 10% (Cinetheatre) + 10% (Forester's House) + 11% (Pan); 80 x 1.31 = 104.8, the tooltip total shows 104 (floored), the view shows "+105 per Hour" (rounded). Sulphur Pit: 133 workers, ratio 1.76, total 234 = 133 x 1.76 floored; listed bonuses are World +60% and Cinetheatre +10% = 1.70, so **6% is not listed** (not explained). "Unskilled Labourers" (overload) and "Corruption" rows were 0.
- The game's hourly production in the resource hover (389 for Ronny's wood) is the same number as header `resourceProduction` x 3600.

**Donation totals are per player.** The donation table shows "Donated" once per player, on the player's first town row; the other towns of that player have no figure. The game gives no per-town donation, so a tooltip must label it with the player name, not a town.

**Workers bar (mine tooltip).** A mine takes at most N workers at its level (the slider's top end; in the test sample 110 workers at Quarry level 8 with 198 free citizens, 308 inhabitants in all). The tooltip bar is the whole mine (max places): employed workers green when the mine is full, yellow when all our people work (no free citizens), red when free citizens are left; the free citizens that could fill places yellow; places nobody can fill grey; when there are more people than places the bar widens to all people and the surplus free citizens are grey. The slider maximum is capped by the people you have (Bangkok crystal mine level 11: slider max 203 = 110 workers + 93 free, while other players on the island have 240 workers, so the mine takes 240); TNT therefore does not take the slider as the capacity blindly: it applies the capacity rule under *Mine overload* below, and shows the shortage (max minus workers minus free citizens). Status: slider cap by people **proven** (203 / 240 case); the capacity rule is **fitted** to the four mines listed there, not a game formula. The slider maximum is `ikariam.controller.sliders['slider_<mineId>'].maxValue` (e.g. `slider_tradegoodMarbleMine`; the "max" link of the slider calls `setActualValue(...maxValue)`), found with a console probe on the test account 2026-12-15; read from the page when the mine dialog comes with a page load. The reply path has no such field, so only TNT's own mine click fills it. Shown for every own town whose workers are known (its own row of the donation table, or the per-town figure of a screen opened from it).

**Donation and bonus bars (mine tooltip).** The donation table gives one all-time total per player (all levels so far, not per town), so "how am I doing" is our share of the sum of those totals and our rank among the players listed. The bonus bar places the separate bonus parts (World, Cinetheatre, building, gods ...) side by side; the parts may not add up to the full ratio (an unexplained part was seen on the sulphur sample).

**One mine, several towns.** Every own town on an island uses the same mine, so each mine screen seen from one town must be merged with the earlier ones: the maximum workers is the largest seen at that level (the slider is capped by that town's people), worker counts are kept per town (`towns`).

**Mine overload.** With overload the slider maximum is 1.5 x the capacity and players may work more than the capacity: Pak Chong saw mill level 38 (capacity 999, slider 1,498, another player runs 1,498), crystal mine level 32 (1,034; slider 1,551; a player runs 1,485), quarry level 31 (990; slider 1,485). `overload_factor` 0.25 in the reply template is probably the reduced rate of the extra workers (**interpretation**). The test account's mines showed no overload (slider = capacity). Worker counts are fractional (Odense vineyard level 28: the dialog says 858, the table 857 and 859 for two towns, slider 859), so within 1 of the capacity counts as full. **Capacity rule used by TNT (fitted, checked in this order; "near" = within 1, because of the fractions):** (1) if some player works about slider / 1.5, the capacity is slider / 1.5 (the slider is the overload maximum); (2) else if some player works about 1.5 x slider (Star Fleet 1,288 against slider 859), the capacity is the slider (that player overloads); (3) else the larger of the slider and the most workers any player has there (the slider is capped by the people of the viewing town, as in the 203 / 240 case). Ties: rule 1 wins over rule 2. Where neither overload shows, a mine that really is overloaded by nobody is indistinguishable from a normal one, so the rule can be wrong then (**not provable from the screen**).

**Donation table order.** The game lists a player's towns together: the first town row carries the player name, the player's other towns follow directly below (rows `tr.avatar`, own rows class `own`). TNT's city order must not touch this table: reordering own cities there split Ronny's rows (own towns pushed above the player row). `cityOrder` skips `#donationTableContainer` and any list with `tr.avatar` rows.

**Donation pool.** "Required for next Level" (wood 3,220 at level 5 to 6; 14,105 at sulphur level 7 to 8; 58,342 at level 15 to 16 on Ronny's account) and "Available" (50, 10,500, 2,250) are the same for all players on the island, who donate into one pool; the table's "Donated" is each player's own total (e.g. 5,134 while Available was only 50), so the two are different things (**interpretation, not proven**: Available = what has been donated towards the next level). Max donation (`maxDonation` 330 / 666) is not the warehouse stock of building material; meaning not known.

**What TNT stores and shows (3.0.3, extended in 3.0.4-dev).** The parsed screen is kept per island under `island["x:y"].mines.wood|tradegood` (`src/ikariam/mineView.js`, observer puts it on the island snapshot as `mine`, `dataCollector.collectIsland` stores it with `seenAt`). It is used only while the island's mine level still equals the stored level. Tooltips:
- Resource numbers (Resources table, one city, one resource): stock as last seen, estimate now (stock + production since it was seen, capped at the capacity; shown when older than 2 minutes), production per hour and per 24 h, wine used per hour (header `wineSpendings`; unit **assumed** per hour, 0 in the recordings so far), storage capacity, estimated time until full ("~") and when the figure was last seen. A city that does not produce the resource shows "Not produced in this city".
- Mine levels (Mines columns): island and coordinates, level, a running upgrade with time left (island `...EndUpgradeTime`; unit **assumed** seconds since 1970 like the other times), next level need / donated so far / still needed, workers of your towns, production bonus with its parts, and the production per hour and per 24 h of your own cities on that island (towns with identical values combined into one row, plus a Total row; `groupProduction` in `src/shared/resourceInfo.js`).
- **Mine screen from a page load (found 2026-12-15, Bang Saen, level 6; fix in 3.0.4-dev).** The mine dialog has two ways in. Clicked on the island view it arrives as a reply (`changeView` `resource`/`tradegood`) and the observer parses it. TNT's own mine click (and any bookmarked/reloaded `?view=island&dialog=resource`) loads the page with the dialog already in it: **no reply, so nothing was stored** and the tooltip lacked "Next level needs / Donated / Workers / Mine screen seen" for that island (Chonburi's island had been opened by a click earlier). Now `hook-observe.js` reads the dialog from the page after the game has drawn it (the `updateTemplateData` keys are element ids such as `valueWorkers`; the players table is the table holding `tr.avatar`) and the observer stores it like a reply. A screen read from the page has no slider data, so the production ratio is `1 + sum of the added bonuses` (matches the +35% of Chonburi's screen). Panel text for a small mine (level 6, 2 players): "Required for next Level: 4,550", "Available: 0", Donate box and "Donate Ambrosia" (1 ambrosia = 25 wood); same markup as the other levels. **Verified in the real game** (Ronny, 2026-12-15, dev.3 to dev.25): the element ids assumed from the reply keys worked.
  - **Town id 0 quirk (proven).** In the page-load HTML the hidden `cityId` field is `0` (a reply carries the real id). TNT treats 0 as "none" and takes the town from the page URL (`cityId=` / `currentCityId=`); without that the mine screen was stored for no town and the workers bar had nothing to show.
  - **Worker count fallback.** When the "Workers" label is missing in the page markup, the count is read from the slider or the number box.
  - **Per-island merge.** Screens of several own towns on one island are merged into the island's one record: the largest maximum at that level wins (a town with few people has a low slider), workers are kept per town, the rest comes from the newest screen.
- **Layout of the mine tooltip (Layout B, see developer-readme).** Header band with name, level and island; production chips below; four bars in this order: *Workers* (capacity rule above), *Donations* (own total first in green, other players alternating two reds; label gives our share of the island and our rank; the figure is per player, not per town), *Next lvl* (pool for the next level; the game's "Available" against "Required for next Level"; a different number from the donation totals) and *Bonus* (bonus parts side by side, the right-hand figure is the total ratio). The parts of the donation and bonus bars are shown as hover titles on the bar segments, there are no separate chips for them. Bonus percentages are rounded to 2 decimals (the game shows e.g. 11.00%, the ratio can have more digits). The resource tooltip has the same layout: production on its own line above the storage bar (stock / capacity with the text inside the bar).
- **Building tooltips** (Buildings table) use the wide tooltip box so the header and the cost lines are not cut; the box and its wrappers are widened to the content, then restored for the next tooltip.
- Stored but not shown as rows: the other players (name, town, workers, donated; used for the bars). Not stored yet: the Cinetheatre end time and the ambrosia factor (in the reply, not parsed).

## Warehouse: safe, lootable, total, capacity

Sources: the Warehouse view of the test account recorded 2026-12-14 (`changeView` view `warehouse`, city with 3 warehouses of level 2; **proven**) and Ronny's screenshot of his main account's city Chonburi (3 warehouses, levels 35, 34, 34; **seen**, numbers checked against the recording's rules below).

**Where it is.** The reply to opening any warehouse (`changeView` `warehouse`, the same view for every warehouse of the city) has the Town goods overview and the building list in the HTML, plus an `updateTemplateData` with `js_secure_<res>`, `js_plunderable_<res>`, `js_total_<res>`, `js_capacity_<res>` (`<res>` = wood, wine, marble, glass, sulfur; each `{text, tooltip}` with the formatted number, e.g. "2,980"). The HTML has the same ids in `td.sicher` (safe), `td.klaubar` (lootable), total and `td.capacity`. A table `#warehouseList` has one row per source: Town, every Warehouse (with its level and `?view=warehouse&cityId=..&position=..`) and the two premium bonus rows, then the sum row (`#js_total_safe_capacity`, `#js_total_storage_capacity`). The right box "in level N" (`table.sidebar_table`) gives the gain of the next upgrade per resource: Safe `+480`, Capacity `+9,053` (test account, level 2 to 3).

**Rules (proven on the test account).**
- **Safe** is the same number for all five resources: it is a protected amount per resource, not a stock. Test account: Town 100 + 3 warehouses x 960 = 2,980 (`js_total_safe_capacity`).
- A warehouse protects **480 per level** (level 2: 960; Ronny's level 35: 16,800, level 34: 16,320). The Town gives a fixed 100 safe and 2,500 capacity.
- **Capacity** is the sum of Town (2,500) and every warehouse. Test account: 2,500 + 3 x 16,401 = 51,703 (the figure `maxResources` in the header and the resource hover). Ronny's Chonburi: 7.21M with 2.58M + 2.31M + 2.31M + 2,500 (the screenshot rounds). A level gives much more capacity than the last (level 2 to 3: +9,053 here; level 35 to 36 about +299,734 on Ronny's account, seen in the "in level 36" box); the formula is **not known**; the box with the next gain is the only source.
- **Lootable** = total minus safe, never below 0: Chonburi wood 64,355 - 49,540 = 14,815 (screenshot 14,814; the stock moved by one while the dialog was open), wine 110,318 - 49,540 = 60,778 (shown 60,777), marble 45,005 and the rest are below the safe amount, so 0 (**follows from the numbers**, plausible: what pillagers can take).
- Safe total on Ronny's screenshot: 100 + 16,800 + 16,320 + 16,320 = 49,540 (the sum row), which equals the safe figure of every resource.
- Two premium rows: "100% increased theft security" (safe bonus, row `capacitiesTableBonus`) and "100% increased storage capacity", both "Not active" (0 safe / 0 capacity) on both accounts; they double the safe amount / the capacity while active (**from the names**, active state not recorded). Offers and ambrosia prices (35/90/150 for 10/30/60 days for the theft security) are in `js_firstPremiumOffer`.

**Also visible on the screenshot (the city view).** Warehouse level 35 "Needed for level 36": 118,488 wood, 68,991 marble, 18h 33m (red = the city lacks it; same box as every building, see building costs above).

**Why it matters for TNT (not built yet).** Per resource and city: safe amount, lootable amount (stock minus safe) and number and level of warehouses can be tracked; a city's `capacity` is already stored from the header. A tooltip line "Lootable" for resource cells is cheap once the warehouse view has been seen once per city (the safe total changes only when a warehouse is built or upgraded). The `td.sicher` safe value is also derivable without the view: 100 + 480 x (sum of warehouse levels) when no premium bonus is active.

## Trading Port, Transport tab ("Send Merchant Ship")
The target cities are shown as tiles (island coords like [31:5], luxury icon, name label), not as a table row or list item. The markup was not yet captured, so the city order module (dev.15) treats any small `div` as a possible list entry and reads the city from an onclick/href (`destinationCityId`, `cityId`), a data attribute, or the exact name label. If the tiles still do not follow the order, the outer HTML of the tile container is needed.

## TNT rule: max level in the Buildings table (Ronny, 2026-12-15)
The "max level" a user sets by double-click is for the **combined level shown in the cell** (sum over all buildings of that type in the city), not per building. Green = sum >= max, unless the cell has a construction in progress (brown wins). Several buildings of one type are normal for e.g. warehouses (a town can have more than one). Stored per building type in settings `maxedLvl`; the built-in default (e.g. warehouse 24) is only the starting value; typing the default removes the override. The merged Palace/Governor's Residence column writes both `palace` and `palaceColony`. Test: `test/unit/maxedLvlEdit.test.mjs`.

## Wine consumption (header tooltip)
Every own town spends wine (the tavern's wine spending, stored as `wineSpending` per city, assumed per hour, same unit assumption as in the resource tooltip), whether or not it produces wine. Net wine per town = production per hour - spending per hour; the empire net is the sum over all towns. The wine header tooltip shows both and the net per hour and per 24 h. Unit still assumed, not proven.

## Resources table tooltips: facts used (2026-12-16)
- **Safe amount without the warehouse view.** The resource tooltip and the Total row compute safe = 100 + 480 x (sum of the city's warehouse levels) from the stored buildings (rule proven on the test account, see Warehouse above); lootable = stock minus safe, never below 0. The two premium rows (theft security) are not taken into account.
- **Wine outlook.** Net per hour = wine production minus `wineSpending` (header `wineSpendings`, per hour **assumed**); hours left = estimated stock / -net when the net is negative.
- **Town income per town.** The mine screen's `valueWorkCosts` ("Town income", Bangkok 118) is now stored per town with the mine record (`towns[cityId].income`); sign and unit (per hour) are **assumed**. The header gives gold, income, upkeep and scientists' upkeep for the whole player only (shown in the Finances tooltip, signs taken as costs).
- **Town Hall view (recorded 2026-12-17, real account, capital with 13 towns).** Opening a town's Town Hall sends `updateTemplateData` keyed `js_TownHall*` (text with thousands commas and signs): `MaxInhabitants` = housing space (4,800), `OccupiedSpace`, `GarrisonLimitLand` (3,750) / `GarrisonLimitSea` (975), `ActionPointsAvailable` / `MaxActionPointsAvailable` (12/12), `PopulationGrowthValue` (per hour), `IncomeGoldValue` = **net gold of that town** (7,569; sign and per hour as the dialog labels it), `Corruption` (%), `HappinessLargeValue` = total satisfaction (29, mood word "neutral" in `HappinessLargeText`). Population graph: `…WoodProduction` +2,097, `…TradeGoodProduction` +3,202, `…ScientistsResearchCost` -722 (gold), `…ScientistsResearchProduction` +308 (research), `…PriestsGoldProduction` +0, `…CitizensGoldProduction` +8,293 (gold from free citizens); workers `…WoodWorkers` 893, `…SpecialWorkers` 902, `…Scientists` 241, `…Priests` 0, `…Citizens` 2,764 (these sum to 4,800 = the population, so this IS the full population split). Satisfaction breakdown (`SatisfactionOverview…`): base bonus +196, research +95, capital +250 (capital only), government +0, event, tavern level +620, wine served +2,328, museum +590, cultural treaties +750; maluses: overpopulation (population 4,800), corruption, revolt, government. Satisfaction 29 = bonuses minus maluses is not yet checked. Net gold 7,569 = citizens' gold 8,293 - scientists' cost 722 + priests 0 is NOT exact (8,293 - 722 = 7,571), a difference of 2: rounding is assumed. TNT stores all of this per town (`city.townHall`, `tnt.ikariam.get.city.townHall`), updated each time that town's Town Hall is opened.
- **Population split.** Inhabitants = wood mine workers + luxury mine workers + free citizens + rest; the rest (scientists, priests, other) is not split out by the game data we keep.

## Help pages for units and ships (2026-12-17)
- **Buildings (proven):** `ajaxHandlerCall('?view=buildingDetail&buildingId=<id>&helpId=1')` opens the building's help page; the Buildings table header icons use it.
- **Land units (format from the Empire Overview userscript, our dev.24 guess `view=unitDescription&unitId=<n>` did nothing, only the spinner turned):** `?view=unitdescription&unitId=<n>&helpId=9` (view name all lowercase). n = numeric part of the class code, 301-319.
- **Ships:** `?view=unitdescription&shipId=<n>&helpId=10`, n = 210-220 (note `shipId`, not `unitId`).
- Status: **proven** (dev.25, and `npm run verify:once -- --unithelp` on 2026-12-17 got a real help page for every id 301-319 and 210-220 except 314, 317 and 318, which return an error message, and 316, the Barbarian-Axe Swinger, which exists but is not an own unit). Code to name list: `src/ikariam/static/units.js`.

## Unit and ship stats, max damage (recorded 2026-12-17)
- **Where the stats come from (proven):** the help page reply (`changeView` view name `unitdescription`) has `<div id="unit" class="sNNN">` (the code), the role in `div.infoBoxContent > h3`, and `Hit points`, `Armour` ("-" = none), `Speed`, `Size`, then one `div.weapon` per weapon with `Damage` and an accuracy bar (`damageFocus` width in %). Recorded with `npm run verify:once -- --unithelp` into `capture/fixtures/unit-help.json` (git-ignored); stored as `src/ikariam/static/unitStats.js`. Fire Ship damage 1640 was also seen by Ronny on his real account, the same as the test account, so the page shows base values, not account-specific ones (**assumed** for the other units).
- **Max damage as TNT defines it:** one unit = the damage of its **strongest weapon** (a Slinger has Dagger 40 and Sling 60, so 60). A garrison = sum of count x that value; the Army and Navy tables show it in the Dmg column and the Total row. **Not modelled:** accuracy, the enemy's armour, research and upgrades (they may change the real values, **not proven either way**), which weapon fires in which battle round, and units on the way or in other towns than the one the troops view was opened for.
- **Help pages show BASE values (checked against the old community wiki, whose numbers are 1/20 of today's: Hoplite 18 -> 360, Spearman 4 -> 80, while the test account's Spearman already has Workshop damage +5 and the help page still says 80).**
- **Workshop view (recorded 2026-12-17, test account, workshop level 5):** `?view=workshop&cityId=<id>&position=<slot>&activeTab=tabUnits|tabShips` (one tab per reply). Each upgrade is a `div.highlightbox` with the Improve link `?action=StartWorkshopUpgrade&cityId=..&position=..&unitId=303|shipId=210&upgradeType=offensive|defensive` and text "Damage +0 => +5" (offensive) or "Armour +0 => +5" (defensive); the FIRST number is the level the player has, the second the next. Only upgrades open at this workshop level are listed (so a unit not listed = unknown), merchant ships have `upgradeType=cargo` (cargo space +20 / +500) instead. Seen: Hoplite damage +0, armour +0; Spearman +5/+5; Swordsman damage +10, armour +5; Slinger +5/+5; Archer +0/+0; Battering Ram +0/+0; Ram Ship and Ballista Ship +0 (steps of +10). Upgrades are per player, not per town. TNT stores them in `storage.workshop` ({damage, armor} by code) when the Workshop view is shown (`src/shared/workshop.js`).
- **Open (not proven):** what "+5" means. Old wiki: Hoplite upgrades +1..+4 damage on a base of 18 (the old scale), now steps of +5 on 360; flat points (+5 of 360 is 1.4%) or a percentage are both possible. Until one battle or help-page comparison settles it, the Dmg column does NOT include upgrades.
- **Help pages with no unit:** 314, 317, 318 answer "Error message(s)"; 316 (Barbarian-Axe Swinger, same stats as the Hoplite) is not in the tables.

### Land units
| Code | Name | Role | Hit points | Armour | Speed | Size | Weapons: damage (accuracy bar) | Max damage |
|---|---|---|---|---|---|---|---|---|
| s303 | Hoplite | Heavy Infantry, Human | 1120 | 20 | 60 | 1 | Spear 360 (90%) | 360 |
| s308 | Steam Giant | Heavy Infantry, Machine | 3680 | 60 | 40 | 3 | Steam Lance 840 (80%) | 840 |
| s315 | Spearman | Light Infantry, Human | 260 | - | 60 | 1 | Spear 80 (70%) | 80 |
| s302 | Swordsman | Light Infantry, Human | 360 | - | 60 | 1 | Sword 200 (90%) | 200 |
| s301 | Slinger | Long-Range Fighter, Human | 160 | - | 60 | 1 | Dagger 40 (60%), Sling 60 (20%) | 60 |
| s313 | Archer | Long-Range Fighter, Human | 320 | - | 60 | 1 | Shortsword 100 (60%), Bow 100 (40%) | 100 |
| s304 | Sulphur Carabineer | Long-Range Fighter, Human | 240 | - | 60 | 4 | Bayonet 60 (60%), Harquebus 580 (70%) | 580 |
| s307 | Battering Ram | Artillery, Machine | 1760 | 20 | 40 | 5 | Shortsword 240 (70%), Ram 1600 (10%) | 1600 |
| s306 | Catapult | Artillery, Machine | 1080 | - | 40 | 5 | Dagger 80 (20%), Rock 2660 (10%) | 2660 |
| s305 | Mortar | Artillery, Machine | 640 | - | 40 | 5 | Dagger 200 (20%), Mortar shell 5400 (10%) | 5400 |
| s312 | Gyrocopter | Fighter Pilot, Machine | 580 | - | 80 | 1 | Crossbow 340 (80%) | 340 |
| s309 | Balloon-Bombardier | Bomber, Machine | 800 | - | 20 | 2 | Bomb 960 (20%) | 960 |
| s310 | Cook | Support, Human | 440 | - | 40 | 2 | Meat Cleaver 400 (50%) | 400 |
| s311 | Doctor | Support, Human | 240 | - | 60 | 1 | Scalpel 160 (30%) | 160 |
| s319 | Spartan | Heavy Infantry, Human | 1200 | 120 | 60 | 1 | Spear 560 (100%) | 560 |

### Ships
| Code | Name | Role | Hit points | Armour | Speed | Size | Weapons: damage (accuracy bar) | Max damage |
|---|---|---|---|---|---|---|---|---|
| s211 | Fire Ship | Heavy Battleship, Machine | 4380 | 160 | 40 | 2 | Flame Thrower 1640 (50%) | 1640 |
| s216 | Steam Ram | Heavy Battleship, Machine | 11520 | 320 | 40 | 5 | Massive Ram 3320 (90%) | 3320 |
| s210 | Ram Ship | Light Battleship, Machine | 3080 | 180 | 40 | 3 | Ram Bow 1500 (80%) | 1500 |
| s213 | Ballista Ship | Long-Range Fighter, Machine | 3080 | 280 | 40 | 2 | Reinforced Hull 1020 (70%), Ballista 560 (50%) | 1020 |
| s214 | Catapult Ship | Long-Range Fighter, Machine | 2960 | 200 | 40 | 3 | Hull 620 (70%), Oil Jug 900 (30%) | 900 |
| s215 | Mortar Ship | Long-Range Fighter, Machine | 3080 | 120 | 30 | 4 | Hull 740 (50%), Projectile 1380 (10%) | 1380 |
| s217 | Rocket Ship | First Strike, Machine | 1300 | 120 | 30 | 4 | Hull 400 (70%), Rocket 7600 (20%) | 7600 |
| s212 | Diving Boat | First Strike, Machine | 2200 | 120 | 40 | 3 | Reinforced Hull 1800 (80%), Floating Bomb 2460 (80%) | 2460 |
| s218 | Paddle Speedboat | Carrier Ship Evasion, Machine | 400 | - | 60 | 1 | Ballista 240 (90%) | 240 |
| s219 | Balloon Carrier | Carrier Ship, Machine | 2800 | - | 20 | 5 | Balloon Attack 2000 (50%) | 2000 |
| s220 | Tender | Support, Machine | 2800 | - | 30 | 6 | Caulking Hammer 300 (50%) | 300 |

### Unit requirements (recorded 2026-12-17, proven on the help pages and matching the Barracks list)
- Every trainable unit needs ONE building level in the town (Barracks, building id 6, for land units; Shipyard, id 5, for ships) and ONE research (player-wide); Slinger, Spearman and Ram Ship need no research, the Spartan (319) has no requirement box (special unit). Stored as `req` in `src/ikariam/static/unitStats.js` (building, level, research id and name).
- Help page: the `Requirement(s)` box has `<span class="available">` / `<span class="notAvailable red">` per line; for a research line the class says whether THE PLAYER has it (the building line's class refers to the town the page was opened in). TNT keeps the research flags in `storage.research` ({researchId: boolean}), updated whenever a help page is shown (`src/shared/unitAvailability.js`). Owning units of the type also counts as having the research.
- The Barracks / Shipyard list shows "Requires the research X and building level N" for units you cannot train (screenshot 2026-12-17); its HTML is not recorded yet.
- Requirements by unit are in the table below (read from the pages): Slinger B2; Swordsman B6 Professional Army; Hoplite B4 Professional Army; Sulphur Carabineer B13 Gunpowder; Mortar B14 Cannon Casting; Catapult B8 Law of the Lever; Battering Ram B3 Siege; Steam Giant B12 Robotics; Balloon-Bombardier B11 The Archimedean Principle; Cook B5 Culinary Specialities; Doctor B9 Anatomy; Gyrocopter B10 Bird's Flight; Archer B7 Ballistics; Spearman B1. Ships (Shipyard): Ram Ship 1; Fire Ship 4 Greek Fire; Diving Boat 19 Pressure Chamber; Ballista Ship 3 Deck Weapons; Catapult Ship 3 Counterweight; Mortar Ship 17 Mortar Attachment; Steam Ram 15 Massive Ram; Rocket Ship 11 Gunpowder; Paddle Speedboat 13 Paddle Wheel Engine; Balloon Carrier 7 Offshore Base; Tender 9 Caulking.

### Unit costs (recorded 2026-12-17, help pages, test account)
- The help page's `ul.resources` (`#unitRes`) lists per unit: resource costs (wood, wine, glass = crystal, sulfur), `citizens` (inhabitants the unit takes), `upkeep` (**gold per hour assumed**, the page gives no unit), `weight` (land units: load on a transport ship, assumed), the required building level and the build time (not stored: it may depend on the town's Barracks / Shipyard level). Examples: Spearman wood 30, 1 inhabitant, upkeep 1, load 3; Fire Ship wood 80 + sulfur 230, 4 inhabitants, upkeep 25; Spartan upkeep 0. Stored in `unitStats.js` as `cost`, `citizens`, `upkeep`, `load`. Whether unit costs are changed by research or buildings is **not checked**.

## Research (Research Advisor)

- The advisor reply (`updateTemplateData`) has `js_researchAdvisorScientists`, `Points`, `Time` (points per hour), and per sidebar area i: `ChangeResearchTypeTxt<i>` (Seafaring, Economy, Science, Military, Mythology), `NextResearchName<i>`, `NextResearchCost<i>` and `Progressbar<i>.progressbar {startdate,enddate,currentdate}` (unix seconds). Proven (recorded).
- `load_js.params` is JSON: `currResearchType` is the shown area's list `{name:{aHref:"...researchId=N", liClass:"explored"|"gray"|"selected unexplorable red"}}`. explored = done, gray = open, red = locked.
- Area switch call: `?view=noViewChange&researchType=seafaring|economy|knowledge|military`. Proven by the old recorder failing with the other URL.
- Research ids are not bound to an area by number (Market 2070 and Carpentry 2150 are Seafaring, Architecture 1120 is listed in Economy). The area is the list the page returns.
- `src/ikariam/static/research.js` is the catalog (70 entries: name, area, cost, prerequisites). Cost is null for 1010, 3070-3100 and the "Future" entries. Mythology was not recorded.
- Plan to a research = all unresearched prerequisites; time = (chain points - points owned) / points per hour. Assumed: points owned are spendable on the chain. Unknown flags (area never opened) are not counted.

### Research "Future" levels reduce upkeep (seen 2026-12-17)

- Militaristic Future (Military area) says "2% less upkeep for units" per level, Seafaring Future "2% less upkeep for ships". The advisor shows the NEXT level: "Militaristic Future (8)" = 7 levels done, "Seafaring Future (7)" = 6 done (assumed: the number is the level being researched). Next-level costs seen: Military L8 4,262,400 points, Seafaring L7 3,729,600 points.
- Not enough alone: troops 8,231 x 0.86 + fleets 18,060 x 0.88 = 22,972/h, the game's Finances tooltip shows 19,291/h. The remaining discount is **unexplained** (other researches or the Finances "Basic Costs" Research lines, to be read from the Finances screen).

### Upkeep research discount (proven 2026-12-17, Finances screen)

- Finances > Basic Costs lists Troops 8,231 and Fleets 18,060 (exactly our sums of the help-page upkeep, so per-unit upkeep is gold per hour and correct) and below each a "- Research (x%)" line: troops 28% -> 5,926, fleets 26% -> 13,364 (x0.74, rounded). Sum 19,291 = the header "upkeep". The Military Overview shows the discounted values per unit (Steam Giant 311: 3,732 -> 2,687, x0.72).
- The percentages differ for troops and fleets. Fits the Future levels: 2% per level (Militaristic Future 7 levels = 14%, Seafaring Future 6 levels = 12%) plus 14% from another source (assumed, not proven).
- Supply costs (a second box) use the same percentages; it is 0 here.
- TNT reads the two percentages from the Finances view (observer: any changeView reply whose HTML has "Research (n%)" -> event finances.seen, first two matches = troops, fleets; stored in `storage.upkeepDiscount`; the dev.38 try via the view name `finances` did not fire on the real game) and the Army/Navy total Dmg tooltip shows the discounted total next to the game's.

## Trade Fleet view (merchantNavy)
View id `merchantNavy`. Transport rows are collapsed (`.pulldown`) until opened; the global page function `pulldownAll()` (header arrow "Expand all") opens all of them. Rows are in the DOM only after the view reply, so call it after the view HTML exists.
