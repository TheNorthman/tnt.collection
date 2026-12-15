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

**Workers bar (mine tooltip).** A mine takes at most N workers at its level (the slider's top end; in the test sample 110 workers at Quarry level 8 with 198 free citizens, 308 inhabitants in all). The tooltip bar is the whole mine (max places): employed workers green when the mine is full, yellow when all our people work (no free citizens), red when free citizens are left; the free citizens that could fill places yellow; places nobody can fill grey; when there are more people than places the bar widens to all people and the surplus free citizens are grey. The slider maximum is capped by the people you have (Bangkok crystal mine level 11: slider max 203 = 110 workers + 93 free, while other players on the island have 240 workers, so the mine takes 240); TNT therefore uses the larger of the slider max and the most workers any player has there, and shows the shortage (max minus workers minus free citizens). The slider maximum is `ikariam.controller.sliders['slider_<mineId>'].maxValue` (e.g. `slider_tradegoodMarbleMine`; the "max" link of the slider calls `setActualValue(...maxValue)`), found with a console probe on the test account 2026-12-15; read from the page when the mine dialog comes with a page load. The reply path has no such field, so only TNT's own mine click fills it. Only shown for the city whose mine screen was last seen.

**Donation and bonus bars (mine tooltip).** The donation table gives one all-time total per player (all levels so far, not per town), so "how am I doing" is our share of the sum of those totals and our rank among the players listed. The bonus bar places the separate bonus parts (World, Cinetheatre, building, gods ...) side by side; the parts may not add up to the full ratio (an unexplained part was seen on the sulphur sample).

**One mine, several towns.** Every own town on an island uses the same mine, so each mine screen seen from one town must be merged with the earlier ones: the maximum workers is the largest seen at that level (the slider is capped by that town's people), worker counts are kept per town (`towns`).

**Mine overload.** With overload the slider maximum is 1.5 x the capacity and players may work more than the capacity: Pak Chong saw mill level 38 (capacity 999, slider 1,498, another player runs 1,498), crystal mine level 32 (1,034; slider 1,551; a player runs 1,485), quarry level 31 (990; slider 1,485). `overload_factor` 0.25 in the reply template is probably the reduced rate of the extra workers (**interpretation**). The test account's mines showed no overload (slider = capacity). TNT takes slider / 1.5 as the capacity when players on the island work that many; otherwise the larger of slider and the players' maximum.

**Donation table order.** The game lists a player's towns together: the first town row carries the player name, the player's other towns follow directly below (rows `tr.avatar`, own rows class `own`). TNT's city order must not touch this table: reordering own cities there split Ronny's rows (own towns pushed above the player row). `cityOrder` skips `#donationTableContainer` and any list with `tr.avatar` rows.

**Donation pool.** "Required for next Level" (wood 3,220 at level 5 to 6; 14,105 at sulphur level 7 to 8; 58,342 at level 15 to 16 on Ronny's account) and "Available" (50, 10,500, 2,250) are the same for all players on the island, who donate into one pool; the table's "Donated" is each player's own total (e.g. 5,134 while Available was only 50), so the two are different things (**interpretation, not proven**: Available = what has been donated towards the next level). Max donation (`maxDonation` 330 / 666) is not the warehouse stock of building material; meaning not known.

**What TNT stores and shows (3.0.3).** The parsed screen is kept per island under `island["x:y"].mines.wood|tradegood` (`src/ikariam/mineView.js`, observer puts it on the island snapshot as `mine`, `dataCollector.collectIsland` stores it with `seenAt`). It is used only while the island's mine level still equals the stored level. Tooltips:
- Resource numbers (Resources table, one city, one resource): stock as last seen, estimate now (stock + production since it was seen, capped at the capacity; shown when older than 2 minutes), production per hour and per 24 h, wine used per hour (header `wineSpendings`; unit **assumed** per hour, 0 in the recordings so far), storage capacity, estimated time until full ("~") and when the figure was last seen. A city that does not produce the resource shows "Not produced in this city".
- Mine levels (Mines columns): island and coordinates, level, a running upgrade with time left (island `...EndUpgradeTime`; unit **assumed** seconds since 1970 like the other times), next level need / donated so far / still needed, workers of your towns, production bonus with its parts, and the production per hour and per 24 h of your own cities on that island (towns with identical values combined into one row, plus a Total row; `groupProduction` in `src/shared/resourceInfo.js`).
- **Mine screen from a page load (found 2026-12-15, Bang Saen, level 6; fix in 3.0.4-dev).** The mine dialog has two ways in. Clicked on the island view it arrives as a reply (`changeView` `resource`/`tradegood`) and the observer parses it. TNT's own mine click (and any bookmarked/reloaded `?view=island&dialog=resource`) loads the page with the dialog already in it: **no reply, so nothing was stored** and the tooltip lacked "Next level needs / Donated / Workers / Mine screen seen" for that island (Chonburi's island had been opened by a click earlier). Now `hook-observe.js` reads the dialog from the page after the game has drawn it (the `updateTemplateData` keys are element ids such as `valueWorkers`; the players table is the table holding `tr.avatar`) and the observer stores it like a reply. A screen read from the page has no slider data, so the production ratio is `1 + sum of the added bonuses` (matches the +35% of Chonburi's screen). Panel text for a small mine (level 6, 2 players): "Required for next Level: 4,550", "Available: 0", Donate box and "Donate Ambrosia" (1 ambrosia = 25 wood); same markup as the other levels. **Not verified on the real page yet** (element ids are assumed from the reply keys): check with the Bang Saen tooltip after clicking its Wood cell.
- Not stored yet: the other players' rows, the Cinetheatre end time and the ambrosia factor (parsed or in the reply, not shown).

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
