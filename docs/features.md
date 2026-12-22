# TNT Collection 3.3.0: features

TNT Collection adds an overview of all your cities to Ikariam and removes some clutter. Everything is switched on or off in **TNT Options** (the link in the top bar, next to the server time). **Close and refresh** applies the changes.

## City overview panel

A panel on the city view shows one row per city, sorted by the trade good the city produces. Your current city is highlighted. Click a city name to switch to that city. The buttons on the panel:

- **Minimize / maximize** the panel.
- **Column order**: drag a column header onto another header of the same group to reorder the columns inside that group (City Info, Resources, Military, Mines, a building category, the unit columns of Army and Navy). Columns never leave their group, the group headers are dragged as before, and the Army/Navy sum and Dmg columns stay last. Remembered after reload.
- **Dimmed units**: in Army and Navy a cell is dimmed when that town's Barracks / Shipyard is too low for the unit, the header icon when a research is missing or no town reaches the level; research is learned from the unit help pages you open.
- **Switch table**: four buttons switch between the Resource, Building, Army and Navy tables. They are always visible, also while the panel is minimized. Hover a button for a quick view of that table; click it to keep the table, which is remembered after a reload. A table switched off in the options keeps a dimmed button that does nothing.
- A minimized panel expands while the mouse is over a City cell and collapses when it leaves (also right after a reload if the mouse already rests on it).
- **Refresh**: tours all your cities one by one so the overview is up to date (see *Refresh tour*).

### Resource table

Column groups, each of which can be switched on or off in the options:

| Group | Columns |
|---|---|
| City | city level (Town Hall), population, citizens |
| Resources | wood, wine, marble, crystal, sulphur |
| Military | land units and ships per city (updated when the game shows the city's troops); icons are the colorful row of the game's unit sprites |
| Mines | wood mine level and luxury mine level of the city's island (shared by all your cities on the same island) |

Four buttons at the top left of the panel (next to the minimize and refresh buttons) switch between the tables: Resources, Buildings, **Army** and **Navy**. Army and Navy list one column per land unit type and ship type (the game's own icon in the header, taken from the game's unit sprites), a sum column, a **Dmg** column (max damage: count x each unit type's strongest weapon, base values; hover for the split) and a Total row; empty cell = none stationed, "?" = troops not seen yet; the header icons show the unit's stats and filled cells have tooltips; clicking a header icon opens that unit's or ship's help page in the game; both can be switched off in the options.

A **Total** row sums the columns. Cells are highlighted when a warehouse is almost full or a stock is low. 
**Resource tooltip** (hover the number, the whole cell is the hover area): production per hour and per 24 hours on its own line above a storage bar (stock against capacity, with the text inside the bar), *Full in* (time until the warehouse is full, "~" because it is calculated), *Estimated now* (the last reading plus production since, shown when the reading is more than 2 minutes old) and the storage capacity. A city that does not produce the resource says "Not produced in this city".

**Resource header tooltip** (hover a resource icon in the secondary header row of the Resources group): header "Marble - 7 cities" with the total per hour in bold on the right; one bar split into one colour per town (share of the production, hover for the figure); below it a legend, one line per town in the bar's colour with per hour and per 24 h, and a Total line. No help text. Wine also shows consumption (the taverns' wine spending, per hour; every own town uses wine even when it makes none): a second bar of consumption against production, and per town production, consumption (red) and net per hour and per 24 h and how long the stock lasts at the use alone ("lasts", red under 1 day, orange to 7 days, green over 7 days), headline is the net. Code: `tnt.tooltip.productionTip`, `wineTip`.

**Age strip and header**: the "seen ... ago" footers are gone; every tooltip with a reading age has a 2 px strip along its bottom edge that fades from clear to red over the first hour of age (oldest reading for tooltips over several towns). The town tooltip shows the island name and coordinates after the town name in the header, in the small grey note style.

**Resource cell estimate**: when the stock was seen more than 2 minutes ago the tooltip adds a bar "Known / now (est.)": green = last known stock, orange = what was made since (red = what was used since), text "known / ~now". The "full in" chip is left out when it is more than 14 days away.

**Other Resources table tooltips** (all in the same layout): *City name* shows the construction in progress as a bar on top, the wine runway bar (same zones as the wine cell tooltip) and then what happens next (warehouses full, soonest first; things months away are left out). *Town Hall* shows the same as the Buildings table. *Population* splits the inhabitants into wood mine workers, luxury mine workers, free citizens and the rest, plus the town income when a mine screen was seen. *Citizens* shows free citizens, the open places of the mines and how many of them the free citizens could fill. *Army* and *Navy* cells list the units or ships by type with the game's tile in front. The *Population, Citizens, Army and Navy header icons* show all towns: one bar split per town and a table (Population also lists the scientists per town, "?" until that town's Town Hall was opened once). A *Total row* number shows the stock per town with the share of the warehouse and what could be looted; the *Total label* shows your finances (gold, income, upkeep, scientists' upkeep, net per hour and per 24 h). The resource cell also gets a *Safe / Lootable* bar, wine gets a *runway bar* (how long the stock lasts at the current net use; full bar = 14 days, the bar always shows the three zones, the part up to the runway is in full colour and a black marker shows the value; red under 1 day, orange 1 to 7 days, green over 7 days; left "runs out in", right the use per hour; estimated because the wine spending is assumed) and *short for 24h*, and a luxury resource the town does not produce lists the towns that do.

**Town Hall header tooltip** (hover the Town Hall icon in the City Info header): the empire's money and the towns side by side. Headline: your gold. Bar: costs (upkeep + scientists) as a share of income, net per hour on the right. Chips: income, upkeep, scientists' upkeep, net per hour, gold in 24 h (estimate, current net held constant), ambrosia. Bar of inhabitants per town, then a table: **Lvl** (Town Hall, ↑ while upgrading), **Pop**, **Free** citizens, **Gold /h** (the town's net gold) and **Happy** (satisfaction), both read from that town's Town Hall view (falls back to the mine screen's town income for gold; "?" until that Town Hall was opened once), with a total row, and free / total transporters. Gold figures are for the whole player, not per town, and the unit (per hour) is assumed. Code: `tnt.tooltip.townHallHeaderTip` (cellTips.js). The icon's old browser title was removed so only this tooltip shows.

**Mines header tooltip** (hover the Wood or the Luxury icon in the Mines group header): all your mines of that kind side by side, one row per island (towns on one island share the mines; the island row says how many of your towns are there). Columns: **Lv** (with ▸N+1 while an upgrade runs), **Workers** (your workers on the island, summed over your towns; + means a town's figure is not seen yet), **Next lvl** (share of the building material donated, green at 100%), **Bonus** (production bonus of the mine) and **/h** (your own production there). The bar splits your production per island; the headline is the total per hour. Sorted by production. The luxury table shows the good's icon in front of each island. Mines not opened since TNT was installed show "-". Code: `tnt.tooltip.minesHeaderTip` (cellTips.js).

**Mine tooltip** (hover a Wood or Luxury level in the Mines columns): island and level, a running upgrade with time left, what the next level needs, and four bars: **Workers** (employed, free citizens that could fill open places, places nobody can fill; the maximum allows for the game's overload and for islands where other players have more people), **Donations** (your own total in green, the other players in alternating reds, with your share and rank; the game gives one total per player, not per town), **Next lvl** (pool for the next level) (donated so far against what is needed; shared by all players on the island; when this town's wood, estimated to now, covers what is still missing the bar glows green, reads "wood enough" and a chip shows how much to donate) and **Bonus** (the parts side by side, e.g. Cinetheatre, Forester's House, god; percentages rounded to 2 decimals). Hover a bar segment for its exact figure. The own production of the island moved to the resource header tooltip (below). It is based on the mine screens the game shows, so a mine you have not opened since TNT was installed shows less; open the mine once, or click the cell (a mine opened by TNT's own click or by reloading the page is recorded too). Screens seen from several of your towns on one island are merged.

**Click the Town Hall level** in the Resources table to go to that city and open its Town Hall, the same as clicking a level in the Buildings table.

**Click a mine cell** to open that mine (Saw Mill or luxury mine) as a dialog over the island view, in your saved window layout. If the city is another one, TNT switches to it first, also across the page reload.

You can **drag a group header** onto another one to change the order of the groups. The order is saved. Groups with nothing to show are hidden.

### Building table

One column per building type, one row per city, with the level of each building. Cities with a construction in progress are colour-coded (a building being upgraded is brown even at max level, max level is green otherwise).

- **Tooltip**: hover a cell with a building (empty cells have no tooltip) (the tooltip box is wide so the header is not cut). The bold header shows the building and its level (the Palace / Governor's Residence cell is named as such; several buildings of one type show for example `lvl 6 (2/2/2)`). Each building line shows its position and level, what is being upgraded, and **Next lvl N - build time** with the cost below it (the game's resource icons, each icon and number on one line). A resource the city does not have enough of is red and bold.
- **Where the costs come from**: the script reads the "Needed for level N" box of every building dialog you open (and of the reply when you start an upgrade) and stores one cost per city and building. A building you have not opened shows a cost scaled from the same building type and level in another city, marked with **~** (the game's cost differs between cities because of the Carpenter, Wine Press, Architect, Optician and Firework Test Area). Scaled numbers are within a few resources of the game's own. A building that was never opened in any city shows no cost. Details: `docs/architecture/game-mechanics.md`.
- **Header icon tooltip**: hover a building icon in the column header. Shows the building name and the max level setting, a bar per own town (level against the max; `▸N` and the time left while upgrading), towns that have it (n/total), the sum, the best level, towns that miss it, the next-level cost of the lowest town that can still grow (with `~` when scaled from another town) and a one-line description. Descriptions are a hand-written static list (`src/shared/buildingInfo.js`); buildings without one show none. Stored data only; towns not seen yet are listed as such.
- **Click a level** to go to that city and open that building's dialog (the first building of that cell). If the game has to reload the page for the city switch, the dialog opens as soon as the new page is ready. Click the **gear** in front of the City label to enter **config mode** (see below) and set the **max level for the number shown in each column** by hand. The table has one column per building type, so the max is for the combined level: with three warehouses showing 102, a max of 100 makes the cell green. A cell being upgraded stays brown. The merged Palace / Governor's Residence column sets both. Warehouses can have a different max than other buildings.

### Refresh tour

The tour switches through your cities with the game's own city-change request, waits 1.5 seconds between cities and returns to the city you started in. The data of each city is also updated from the game's replies whenever you visit it normally, so the tour is only needed to refresh cities you have not opened for a while.

## Other features

- **Town order**: TNT has no order of its own. Its tables and the game's lists of your towns (palace, finances, port, dockyard, shrine, ...) use the game's own order (Game options > Town Order; Sort by Custom with Save Order). The game's own dropdown follows it by itself; TNT reorders the other lists. Change it there and reload.
- **Island view**: shows the town level next to every city on the island (option *Show Town Levels on Islands*).
- **Layout keeper**: remembers the position of the main window, the sidebar and the city map and restores them after a reload (option *Auto-save and restore layout*, with *Capture current layout* and *Reset saved layout*).
- **Cleanup**: remove premium offers, the flying shop, the bird animation (`#walkers .bird`, on by default), optional removal of the other city view animations (flags, water, walking citizens, dolphins and sea monster; off by default) and the footer navigation; make the footer coordinate fields numeric.
- **Advisor tweaks**: hides some of the clutter in the trade, military, research and diplomacy advisors, and the transport screen (for example the premium jet-propulsion option).
- **Modules**: the *Modules* section in the options lists the script's feature modules with an on/off checkbox each.

## Your data

The script keeps its data in your browser only (localStorage). Nothing is sent anywhere, with one exception: on worlds ika-map.com covers, the Intelligence Center sends public in-game player names to api.ika-map.com once a day and reads its world list and world data (automatic, see below). Version 3.0.0 and later store settings and city data under separate keys (`tnt:core`, `tnt:settings`, `tnt:ikariam`). Your old `tnt_storage` data is left untouched (and copied to `tnt_storage.bak`), so downgrading to 2.x still works.

## Known limitations

- Foreign cities are not collected yet (the game only shows them when you have a spy in the city).
- The trade advisor tweak currently finds nothing to hide.
- Mine tooltips and the Next level / Donated lines need a mine screen seen once. Other players are followed in the Intelligence Center (below).
- Intelligence Center: the first read of every highscore category is a baseline, graphs from own readings need two days, and the automatic battle reader is unconfirmed after a real General alert.
- Shipping: Dry run is on by default; a real send follows the request recorded on the test account (`docs/architecture/game-mechanics.md`).
- Advisor alerts: the header data shape is not yet confirmed in the game (see above).
- Building costs are only known for buildings you have opened (or can be scaled from another city).
- Military columns and the Army and Navy tables only show data after the game has shown the city's troops once (open the military advisor's troops tab in each city).

## Icons in tooltips
Tooltip column heads and chips use the game's own icons (gold, inhabitants, free citizens, scientists, research, action points, ambrosia, time, transporter ship) instead of words; hover an icon for the word. Icons that fail to load turn into the short word. Only places with a recognisable icon use it; ambiguous chips (income, net, upkeep, cost) keep a word next to the icon. Picture addresses: docs/icons.md.

## Tooltip placement
Hover tooltips prefer to be placed above the cursor (the TNT table sits at the bottom of the page). They go below only when there is not enough room above, and are clamped inside the viewport. The chosen side is kept while the mouse moves over the same element and only changes when it no longer fits, so the tip does not jump. Logic: `src/shared/tipPosition.js`, test `test/unit/tipPosition.test.mjs`.

**Max level in config mode (Resources and Buildings tables):** each column has a dropdown, *Highest building level* (the highest combined level any of your towns has for that building, so the towns at that level are green; the game's own highest level is used only until a town with the building was seen; nothing stored) or *Custom* (a number box appears, first filled with the number in use; the number is for the combined number in the cell, see game-mechanics.md). Setting `maxedMode` remembers that Custom was picked; a stored `maxedLvl` also counts as Custom. Code: `tnt.settings.getMaxedLvl` / `highestBuildingLevel`.

**Comparison lines in tooltips:** the town tooltips for Population, Free citizens, Gold and the resource production end with the big figure on the left and, right-aligned on two lines, "+x% vs average" (red/green) and "Nth of N".

**Happiness column (Resources table, City Info):** satisfaction of each town (`HappinessLargeValue` of the Town Hall view, stored as `city.townHall.satisfaction`; mood text on hover). Both header and cells use the game's smilies (`/cdn/all/both/smilies/<outraged|sad|neutral|happy|ecstatic>.png`, from the tavern CSS, Ronny 2026-12-20): header = the state of the whole empire (average of the towns' moods, outraged 0 to ecstatic 4, rounded; hover lists the counts; happy until a mood is known), cell = the face for the town's mood text plus the number (the Town Hall view's mood word is "euphoric" for the top state, seen 2026-12-20, shown with the ecstatic picture; no face when the word is not one of outraged, sad, neutral, happy, euphoric/ecstatic; thresholds from number to face not known). "?" until that town's Town Hall was opened once; negative values red. Option *Happiness* in Options > City, Hide column in config mode.

**Happiness tooltips:** the header icon shows the empire's mood (average face, counts) and a table of every town (satisfaction and mood); a town's cell shows the satisfaction split the Town Hall view lists (base, research, capital, government, tavern, wine, museum, cultural treaties), the mood face and word, and the two-line comparison with the other towns. Code: `tnt.tooltip.happinessTip` / `happinessHeaderTip` (cellTips.js), faces in `src/shared/mood.js`.

**Specialty column (Resources table, City Info):** shows the icon of the building in position 10 of each town; hover gives its name and level, a click goes to the town and opens the building. Option *Specialty* in Options > City, Hide column in config mode. A dropdown beside the option picks the building position (0-16, default 10; setting `cityShowSpecialtyPosition`), so the column can show any slot. Rule: docs/architecture/game-mechanics.md.

**Gold column tooltips (Resources table, City Info):** the *header icon* shows the whole player's finances (bar: costs as a share of income, chips income / upkeep / scientists) and a table of every town: net gold per hour and the scientists' cost, with a total. The *total row* number shows the same tooltip. A *town's cell* shows its net gold per hour with the split from its Town Hall view (citizens, priests, scientists' cost), an estimate for 24 h, the source (Town Hall view or mine screen) and the age of the reading; "?" cells say to open the Town Hall once. The net is the game's own figure (`IncomeGoldValue`); the split lines are shown as given and not assumed to add up to it. Whole-player unit upkeep is not split by town. Code: `tnt.tooltip.goldTip` / `goldHeaderTip` (cellTips.js).

**Town Hall cell (Buildings table):** besides the next-level cost it shows the stored Town Hall view of that town: population split bar, net gold, satisfaction, growth, scientists (research and cost), housing, corruption, action points, garrison limits. Needs that town's Town Hall opened once.

## Advisor alerts
When an advisor button in the game header turns to alert (new messages, military or research attention), TNT shows a toast at the bottom right of the page (click or wait 15 s to close), a desktop notification if the browser has granted permission, and a short beep. Options *Advisor notifications* and *Notification sound* (Options dialog) switch them; the module *Advisor alerts* can be switched off under Modules. The last seen state is stored, so reloading the page does not repeat an alert. Not yet confirmed in the real game: the exact shape of `headerData.advisors`; if an alert never shows, the dev report (below) records the raw values. Code: `src/modules/advisorAlerts`, `src/ikariam/advisorView.js`.

## Dev report (dev builds only)
Dev builds (not the release) show a small bar *Copy report for Claude* at the bottom right. It copies a compact text report: version, URL, probes of module state, problems (warnings, errors, page errors) and the last 40 event names. Release builds contain none of it.

## Research tracking
Open the Research Advisor and click through each area once. TNT stores which researches you have, scientists, points and points per hour. Unit tooltips (Army/Navy header icons) then show missing researches, their points, a points bar and an estimated time.

## Incoming transports in tooltips
The town name tooltip and each resource tooltip of the Resources table show goods that are on their way to that town (from the Trade Fleet view, see game-mechanics.md "Trade Fleet view"): goods, from which town, time to arrival. The resource tooltip also gives the stock after arrival. TNT reads the Trade Fleet itself every few minutes (option `fleetAutoRefresh`, default on). Code: `src/ikariam/fleetView.js`, `src/shared/incoming.js`, `incomingBlock` in `src/modules/tooltip/cellTips.js`.

## Trade Fleet auto-expand
Opening the Trade Fleet (view id `merchantNavy`) runs the page function `pulldownAll()`, the game's "Expand all" arrow (`<a href="#" onclick="pulldownAll();return false;" title="Expand all">`) in the view header, so all goods-transport rows are open. Option on the General tab (`merchantNavyExpandAll`, default on). Code: `src/modules/viewTweaks/viewTweaks.js`.

## Shipping (drag and drop)
Drag a resource number of one town onto the same resource of another town in the Resources table (green outline = allowed, red = not). A dialog opens (same look as the tooltips). **Ships** tab: ship count (stepper, slider), 25/50/75 %, Max (everything free: all free ships or every ship the spare goods fill), Last (the last amount sent on this route). **By goal** tab: fill the target warehouse, or keep an amount in the source and send the rest. Amounts always round to whole ships; the rounding helper shows wanted, sent and the leftover on the last ship and lets you round nearest, up or down. **Reserve** (what the source keeps): fixed number, percent of the warehouse, hours of own use (wine), next upgrade (the cheapest next level that needs the resource) and safe amount; the biggest ticked one counts. Wine is never sent below 1 hour of own use. The dialog shows both towns before and after, the trip time and arrival (from the game's own transport view) and warnings. Shift-drop repeats the last amount on a route. The last mode per resource is remembered. **Dry run** (Options, City tab) is on by default: nothing is sent until you switch it off. Choices Ronny made on the mockup (2026-12-18, `mockups/shipping-dialog.html`) dropped: even out, target level, cover X hours, "never send from a town that is building", adding reserves together.

**Dialog layout since dev.56:** like the game's own form. Ships: a slider and number for merchant ships and for freighters (shown when some are free). Goods: a row per resource with a plain number box, max and + room. Helper buttons (Fill target, Keep, 25/50/75 %, Max, Last) only fill the boxes in; Fit ships (≈ ▲ ▼) sets the merchant ships to hold the goods. Nothing is linked live. The Ships/By goal tabs of the mockup are gone; their helpers are the buttons.

**Several goods in one transport (dev.55, same idea):** under the amount modes the dialog has a row per other resource (amount, max, + room). They share the ships: in Ships, Fill target and Keep in source the extras are added on top (the ship count rounds up to hold them and any room left is shown as a chip), in the quick buttons and Max the extras ride inside the fleet. An extra is cut to what its town can spare after the reserve. The game's order carries all five goods in one request.
- **Trade good icons on town names**: the game's lists of your towns show the town's trade good before the name. In the Gods' Shrine Worship tab the town drop-downs and the deity drop-downs have it too. Not added in Museum > Distribute cultural goods (the game's own building icon stays), but that list is still sorted in the game's town order.

## Mute Cinema videos
Option *Mute Cinema videos* (General tab, Interface; setting `allMuteCinema`, default on). A MutationObserver (`src/shared/youtubeMute.js`) finds iframes whose `src` is a `youtube.com/embed/` or `youtube-nocookie.com/embed/` address and adds `mute=1`; the iframe reloads once, muted. The player's speaker button unmutes. Not yet seen in the real game: the Cinema's markup (iframe vs. other player) is unconfirmed, see docs/architecture/game-mechanics.md "Cinema".

## World map: dim uninhabited islands
On the world map (`worldmap_iso`) islands whose town count is 0 get 50 % opacity. Option on the World tab (`worldDimUninhabited`, default on). Navigation and Trade Fleet options are on the General tab, Shipping on the City tab. Code: `tnt.world` in `src/modules/islandInfo/islandInfo.js`.

## Config mode (gear button)
Both the Resources and the Buildings table have a gear button in front of the City label. Click it to switch that table into config mode; click it again to leave (a toggle). In config mode no numbers are shown and the whole area under the headers is free: each line is an option line with its name next to its boxes. The rows keep their exact normal size (every config cell is the original cell with its content invisible and the option floating over it; borders are drawn in the background colour) so the table does not jump, and the Total row becomes a footer over the full width. A value is stored when its field loses focus (click elsewhere, Tab or Enter); an empty field resets to the default.
- **Hide column** (both tables, a checkbox per column): the column is removed from the table; in config mode it stays visible (dimmed header) so it can be shown again. For the columns that already have a show option in the Options window (Population, Citizens, Gold, the five resources, Military units, Navy, Mines; the Options list has them in the table's default column order) the box IS that option (same stored setting, so the two always agree; ticked = not shown). Other columns (buildings, Town Hall) are stored in `hiddenColumns` per table as `group:key`.
- **Max level** (Buildings: every column; Resources: the Town Hall column): max level for the combined number in that column (setting `maxedLvl`; the old double-click editor is gone, stored values carry over). The Town Hall value is shared between the two tables, and the Town Hall cell in the Resources table now uses the same colours as the Buildings table (brown while upgrading, green at max). The merged Palace column sets both palace and governor's residence.
- **Low warning** (Resources table, per resource): the cell turns red below that amount. Defaults: 100,000 wood and wine, 50,000 marble, crystal and sulfur. Stored in settings `minLimits`. The red text (storage above 80% of capacity) is unchanged and follows the game's own capacity.
Code: `src/modules/resourceOverview/configMode.js` (pure string work, tested in `test/unit/configMode.test.mjs`), gear and input handlers in `tableBuilder.js`.

## Overview panel options (Options > City)
The list shows the columns in the order the Resources table shows them now: first the master switch **Show TNT overview** (formerly "Show resources"; it switches the whole overview panel on or off), then the groups City info, Resources, Military and Mines with their columns. **Drag** a column row to reorder it inside its group, or drag a group header to move the whole group; the order is stored on Save (same settings as dragging the table headers: `columnOrder` and `resourceGroupOrder`). New columns: **Town Hall** (option, on by default; it used to be always shown) and **Palace / Governor** (merged level like in the Buildings table, off by default, max level shared with the Buildings table). Both can also be switched in config mode with Hide column.
The **Tables** section of the Options (formerly "Military tables") has one option per table: Resources table, Buildings table, Army table, Navy table. With all four off, the panel is only a **quick jump list**: a single City column with the towns, click one to go to it. The four view buttons are hidden then (nothing to switch between).

- Resource tooltip of a town that does not produce the good lists every own town that does ("Produced in", stock and /h), not only the top five (dev.64).
- Resource tooltip warehouse bar: goods on their way to the town (Trade Fleet view) are added as a brown part after the stock (warehouse icon in front, text "Full xx%", right "stock → stock with incoming / capacity"), limited to the free room, so the end result shows (dev.65).
- Safe bar of the resource tooltip: 100% is the safe amount of the warehouse; green = protected stock, empty = room left; stock above it grows the scale and shows as a red "Lootable x" part (dev.79).
- Resource tooltip: the old Known/now bar is merged into the warehouse bar (green = last known, orange = made since, red = used since, brown = incoming; dev.81).
- Options City > Tooltips: "Show Transports" and "Show Production" (settings tooltipShowTransports / tooltipShowProduction, both default on) hide the framed Transport list (town and resource tooltips) and the framed Production list (resource tooltip) to save space (dev.83).
- The TNT options dialog remembers which boxes are folded (setting optionsSections, per box title, stored when a header is clicked; dev.84).
- The Production frame of the resource tooltip is shown for every resource and town, also when that town produces the resource itself (dev.87).
- Resource tooltip, own production: the /h and /24h figures moved from chips at the top to the last line (bigger), with the share against the other producing towns: "+x% vs average", rank "2nd of 7" (dev.90). The per-hour cells of the Production list carry a data bar, red to green by how the town does (dev.92).
- Resource tooltip layout (top to bottom): header, Transport list, Production list, warehouse / safe / wine bars, chips, the town's own production figures, age strip. The tooltip opens above the cursor, so the most important parts sit next to the hovered number (dev.93).
- Transport list: the arrival time sits on a race track bar: red while loading, then an orange to green track with a black marker for how far the transport has come once the journey time of its route is known (timed when its loading ends; dev.99).
- Gold tooltip of a town (dev.100): header, framed Income table (citizens, priests, scientists cost, net) with data bars, a share-of-all-towns bar with the gold icon, and at the bottom the big /h and /24h figures with "+x% vs average · Nth of N". Option "Show Income" (tooltipShowIncome, default on) hides the Income frame. The source note moved into a hover title; a note shows only when the Town Hall was not seen.
- Free citizens tooltip (dev.101): header, framed Mines table (workers against places as bars, open places), a bar free citizens against inhabitants with the population icon, the income chip, and the big free figure with "+x% vs average · Nth of N" at the bottom.
- Population tooltip (dev.104): header, framed Jobs table (job colour bars), the segmented bar with the population icon, income chip, and a focus bar "Housing xx% full" (colour red to green; unused housing is lost growth and gold), and at the bottom the big inhabitants figure with "+x% vs average" and the rank on two right-aligned lines.
- Resources table: the Wood / Luxury mine cell has the brown upgrade background while that mine is being upgraded, like building cells (dev.105).
- Town Hall cell tooltip (dev.123): Town table frame (net gold, scientists, research, cost, action points, garrison), housing bar, jobs bar when 3+ jobs known, footer with mood face + satisfaction and right-aligned growth/corruption.
- Building cell tooltip (dev.127): Next level frame with cost table (need / have / missing with time to afford from production, or 'send' when the town does not produce it) and an Affordable now / in ~x / needs goods summary.
- Mine tooltip (dev.129): Next level frame (upgrade countdown, pool bar, donate hint), icon bars for workers/donations/bonus, big production bonus figure at the bottom.

## Console warnings: "unload not allowed" and slow setTimeout (2026-12-20)
- Chrome's `[Violation] 'setTimeout' handler took N ms` lines are performance hints, not a ban on timeouts. They name any script on the page (the game, other extensions such as content.js), not only TNT.
- `Permissions policy violation: unload is not allowed` comes from a page registering an `unload` listener. TNT never registered one. It did register `beforeunload` (pointer position save); that is removed, `pagehide` alone is enough. The unload error most likely comes from the game or an extension.
- Dev builds now time TNT's own `setTimeout` callbacks; anything over 40 ms is listed under "slow TNT timers" in the "Copy report for Claude" report with the line that created the timer.
- Result (dev report, 2026-12-20): the three slow timers (60, 89, 116 ms) were all cityOrder (120 ms observer debounce and the 500 ms start run), which scanned every div/li/tr of the page and re-tested lists node by node. Since 3.3.0-dev.2 it collects parents once per batch, drops parents with fewer than two entries, remembers full-page non-lists until their children change, and works in slices of about 12 ms.
- Town Hall and Palace building tooltips show the Transport frame (goods on their way to the town).
- Cost table (building tooltip): Missing cell is a progress bar when transports are on the way (green = covered by goods in transit, summed over all fleets to the town); no 'send' text.
- Town name tooltip (dev.8): city summary (Transport, Town frame with population/free citizens/scientists/priests/action points, housing and wine bars, mood face + satisfaction, net gold and growth in the footer).
- Specialty column cells have the building tooltip (level, next-level cost table, transports for Town Hall/Palace); Workshop shows the account's damage/armour upgrades per unit.
- Workshop upgrades are now read when the Workshop opens as a dialog (before: only on a page load of the Workshop view), which feeds the Workshop Specialty tooltip.
- Workshop upgrades also store the two transport cargo upgrades (merchant ship, freighter), shown under Ships in the Workshop tooltip.
- Workshop tooltip: transport ships show capacity per ship (base 500 / 50,000 plus Workshop cargo upgrade) as a grey+green bar with the fleet total (ships owned x capacity).
- Gods' Shrine tooltip (Specialty cell): Worship frame with every town's deity (read from the Shrine's Worship tab, storage.shrine), this town bold, deities in use counted, the row's detail text when present.
- Temple, Black Market, Trading Post and Embassy tooltips (Specialty and Buildings cells): figures read from each building's view (faith and conversion, tax and offer slots, storage capacity, diplomacy points), stored per town in city.viewFacts. Recorded page text in game-mechanics.md. The Trading Post tooltip also has an "Own offers" frame (Buy/Sell, amount, price per piece, limits, gold per offer, reserved gold), read when the Own Offers tab is shown (row markup guessed: a select and two inputs per row).

## Diplomacy inbox: Save to TNT (dev 3.3.0-dev.37)

In the Diplomatic Advisor inbox a button **Save to TNT** follows the bulk *Delete* under the message list (not the per message buttons). It saves only the ticked messages that are not saved yet, into TNT's own storage (`savedMessages`, newest last, max 500, body cut at 5000 characters). Only plain text is stored (sender, subject, town, date, body), because other players write the messages. A star in front of the checkbox (in the game's first column, an extra table column upset the game's column widths) marks saved messages. The button **TNT saved (n)** next to it opens TNT's own message view inside the Diplomatic Advisor: the game's content is hidden (not removed) and **Back to Diplomatic Advisor** brings it back. In the view: click a line to read the text, tick messages, **Select all / none**, **Delete selected** (click twice to confirm), and **Generate text**, which makes a readable plain text of the ticked messages (From, Subject, Town, Date, text, a line between messages) with a Copy button, to send to other players. Saving the same message twice does nothing (same sender, subject, town and date); the text is saved for every ticked message (it is in the page even while the message is closed). Code: `src/modules/diplomacyInbox`, `src/shared/savedMessages.js`.

Markup seen in a real report (dev.36) is documented in game-mechanics.md (Diplomatic Advisor inbox). Not confirmed: that the star inside the Action cell looks right on every server.

## Intelligence Center (dev builds after 3.3.0, unreleased; state at dev.147)

Opened with the Spy button (eye picture) next to Refresh in the TNT panel. It is a game-style window (`TNTPlayers`, built with the technique in game-mechanics.md "Windows and side boxes") with stacked game side boxes on the left. Module: `src/modules/playerTracker/playerTracker.js`; pure helpers in `src/shared/playerTrack.js`, `intel.js`, `ikaMap.js`, `battles.js`; stored under `storage.playerTracker` and `storage.battles`. Almost everything is read from replies the game sends anyway. The only requests of TNT's own are the background readers below.

### Left side boxes
- **Navigation**: buttons with small line icons (Dashboard, Graphs, Battles, Diplomacy messages, World view where ika-map covers the world, Copy all as text). Full-width, equal size.
- **Status** (two rows with a green / amber dot): Highscore (players read in 24 h of the followed, last one, minutes to the next) and Battles (stored, last read).
- **Graph settings** (only on the Graphs page): metric, period, view and Show choices, so the page itself is all chart.
- **World map box** above Navigation while the world view is open (island panel).
- *Copy all as text* copies the view that is open: dashboard and player as structured text, every other view (island, battles, one battle, messages, world) as the text on screen.

### Dashboard
Four stat tiles (your islands, donated by everyone, donated by you, players followed) and five **frames**: Islands, Weakest donors, Latest battles, Donations graph, Players. Click a frame's title bar to fold it, drag it by the title bar to move it; fold state and order are saved (`playerTracker.fold`, `playerTracker.secOrder`).
- **Island frames and island dashboard**: one frame per island where you have a town (mines seen, total donated, your share). Click for the island dashboard: both mines with level, workers, all donated and a table per donor (workers, donated, share bar, donor rating), the players with towns on the island, and a link that opens the island in the game. The "islands of yours" tile shows the top third of the game button sprite.
- **Player frames**: name and alliance tag, status chip, towns and level sum, points, donor gauge, donated by him / last 7 days, a **mini graph** of his 30 day donation history (from the graph data or TNT's own highscore readings, dev.140), last change. Click for the player detail, drag to reorder. **Sort buttons** (toggle chips): Custom (drag), Donated, Last 7 days, Donor rating, Points, Levels, Towns, Latest change, Friend / enemy, Name; dragging switches back to Custom.
- **You are a followed player** (chip "me", dev.121): found from your towns on an island or the own row of the mine table (dev.119/120). Your towns and donations are tracked like the others, you are drawn as a thick dashed black line on top in the graphs and are left out of Weakest donors.
- **Weakest donors**: the lowest donor ratings.
- **Friend / neutral / enemy** per player: click the chip to cycle `?`, friend, neutral, enemy (green, grey, red); colours the frames, tables and the world map.

### Player detail
Towns (levels, state), **Inside the towns** (buildings of foreign towns, below), mines seen (also without workers), donations per day, scores per highscore category, the change log with age, exact numbers, Battles with this player (loot totals), and the ika-map data (all his towns with levels and mine levels, alliance history, Donate history; read automatically). The name opens the game's Highscore with the name filled in. The detail has no buttons for Copy as text or Stop tracking any more (use Copy all as text in the Navigation box).
- **Inside the towns** (dev.144): when a foreign town is shown in the city view (an occupied port, a blockade, a town of an ally; the game must send its building list) its buildings and levels are stored per town and later level changes go to the change log. No extra request. The dev report entry "foreign city view: last seen" tells whether the game sent it. The building tooltip no longer has a "missing in" line (dev.143).

### Who is followed and what is read
- **Everybody on your islands**: every other player on an island where you have a town, automatically, from the island view and the mine dialog that come through anyway. Only public in-game values are stored. (The Track star in the mine dialog is gone, dev.134; a player can still be put on the ignore list.)
- **Highscore, background** (dev.105/106): each followed player is searched in the 13 categories (score, building levels main/secondary = Master builders / Building levels, research main/secondary = Levels of research / Scientists, military, trader score, offense, defense, trade, resources, donations, pillaging) once a day, one player per 10 minutes, 3 s between searches, by the game's own search request. Retry after an hour on failure. Clicking a player's name still opens the Highscore window and scans the categories at once (not more than hourly).
- **ika-map, automatic** (third party, dev.99-105): once a day on supported worlds, 5 names per call, new players at once; the world map once a day. Needs the userscript header `@connect api.ika-map.com` / `www.ika-map.com`. Which worlds are supported is read from ika-map's site script (cache 7 days). The test world s32-dk is not supported: no graphs there and no call is made. This is the only data that leaves the browser: public player names, to api.ika-map.com.
- **Battles** (below).

### Graphs
A compact graph on the dashboard (same lines as the page, legend of the 12 biggest) and a **Graphs page** (dev.129): metric chips, period (7 / 14 / 30 / 90 days / all), view chips (Points, % growth, Shape only), Show presets (all, biggest 5, smallest 5, only me, none), axes with values and dates, up to 60 players, click a name in the legend to hide or show a line. The scale covers negative values with a dashed zero line (dev.130).
- Metrics from ika-map (30 day timeline): Donations, Total score, Military, Resources, Trade, Trade ships, Pillaging, Offense, Defense.
- Metrics from **TNT's own daily highscore readings** (dev.138; the only source on worlds ika-map does not cover): the same ones plus Master builders, Building levels, Scientists, Research levels. A line needs two readings, so it starts after the second day. Up to 200 changes are kept per category (`HS_MAX`).
- Colours (dev.141): the nine biggest lines get strong separated colours (biggest red, then blue, green, orange ...), all others thin grey, you dashed black. Legend (dev.142): aligned grid of colour, name, gain and %, you first, then biggest gain first.

### Battles (dev.107-117)
The Military window's Combat reports list and every report page the game shows are stored; the game deletes reports after about 14 days. **Automatic reader** (dev.114): when the General (military advisor) turns to alert, or once a day, the list is read in the background and up to 12 unread reports are opened, one every 15 s, at most one run per 5 minutes. Screens: **Battles** (filter Won / Lost / Draw / Missing, loot totals per resource), **one battle** (attacker, defender, winners, outcome per round), "Battles with this player" on the player detail, "Latest battles" on the dashboard. Fleets lost completely ("reported missing") are stored as Missing. Pillage loot is counted per resource (looted / lost). Not confirmed in a real alert: the automatic run after a real General alert, land unit names, marble / crystal glass / gold loot titles (assumed).

### Donor rating
Donations to a mine against the share his workers would ask for: Freeloader (gave nothing while having workers), Poor (< 0.35x), Low (< 0.8x), Fair (to 1.2x), Generous. Based on the worker numbers shown when the mine was last opened. A player convention, not a game rule.

### World map
Frame opened from the Navigation box: islands with players, your towns and followed players' towns coloured by status, wheel / Ctrl+wheel / button zoom, drag, axis numbers, legend with the player list, island side box with players and towns. Data is one 2 MB reply per load, once a day (automatic).

### Mine dialog (island view)
- **Share column** (dev.135-137): the game's Actions column is renamed Share and holds a small bar with the player's share of all donations on the island; the message icon sits in a fixed slot in front of the flag so all names start at the same place; your own row green, others blue. The "Tracked" marker is gone.
- **Mine tooltip max workers** (dev.147): the capacity is not taken from another player's worker count (research can let others exceed the mine). If the game slider is below workers plus free citizens, the slider is the capacity; otherwise it is only a lower bound. Rule and evidence in game-mechanics.md "Mine capacity vs other players".

## Diplomacy inbox: saved messages view (dev.39 and dev.66)
Besides Save to TNT (above), the Diplomatic Advisor has an own list of the saved messages with select, delete and generate text; the same list is the "Diplomacy messages" frame in the Intelligence Center.

## Other changes in the dev builds after 3.3.0
- **Mine dialog donation bars** (`modules/viewTweaks/donationBars.js`, `shared/donationShare.js`): a bar under each player's Donated number with his share of all donations on the island; your own row green, others blue. A player counts once (extra towns have no donation cell).
- **Mine tooltip bonuses**: god bonus, Premium production bonus and Cinetheatre bonus come from the live header of every reply; towns on the same god share the god bonus (`shared/godBonus.js`). Unconfirmed: the value after a Cinetheatre motivation ends.
- **Specialty/Building tooltips** for Workshop, Gods' Shrine, Temple, Black Market, Trading Post (with Own offers) and Embassy; facts from each building's view in `city.viewFacts` (`shared/buildingFacts.js`, `shared/shrine.js`, `shared/workshop.js`). Town Hall and Palace tooltips and the town name tooltip show transports; the cost table's Missing cell is a coverage bar.
- **Troop transports** appear in the Transport frame of the town tooltip (helm icon, soldiers, start town, time left; the total row adds soldiers). Resource tooltips list goods only. The real troop markup is not recorded; parsing is tolerant.
- **Hidden banner**: the merchantNavy advertising banner is removed with the other premium banners (option *Remove premium offers*).
- **Museum > Distribute cultural goods** is sorted in the game's town order but gets no trade good icons.
