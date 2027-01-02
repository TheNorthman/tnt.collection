# Changelog - All notable changes to TNT Collection will be documented in this file.

## [Unreleased]

### The release build is split too (3.7.0-dev.27)
- From the next release the script loads a library file from GitHub, so each file is under 1 MB. The script holds the library's fingerprint, which Greasy Fork's rules require; dev builds use the same, so it is tried in Tampermonkey first.

### The library has a new name in every build (3.7.0-dev.26)
- Fixes dev.25 showing only "its library file did not match": GitHub served an older library under the same name.

### The style sheet moved into the library (3.7.0-dev.25)
- The dev script is about 48 KB smaller. Nothing should look different.

### The script is split in two (3.7.0-dev.24)
- The dev build is now a library (`dev/tnt.collection.core.dev.js`: core, storage, API) and the script, which loads it with `@require`. Nothing should look or work differently. Each file is under 1 MB. The release build is still one file.

### Other scripts can read TNT's data (3.7.0-dev.23)
- New option, off by default: Options > Other scripts. With it on, another userscript can read the same figures TNT shows (`window.tntCollection`, read only, API 1.0). See `docs/plugins.md`.

### The data store keeps the towns (3.7.0-dev.22)
- TNT no longer writes its own town records. Who a town is and its buildings now come from the data store, so a town shows once the game has sent its data. Records saved by earlier versions are still read as a fallback and are left in place.

### Modules ask the API which towns are ours (3.7.0-dev.21)
- The tables, tooltips, Intelligence Center, world view buttons and the rest now get the list of own towns from the API (`get.city.own()`), not from TNT's saved records. Nothing should look different.

### The last old page reader is gone (3.7.0-dev.20)
- Buildings come from the game's own data only; TNT no longer scans the city page for them, and no longer keeps records of foreign or spied towns that nothing read.

### The town records hold no figures any more (3.7.0-dev.19)
- TNT no longer keeps its own copy of stock, storage, production, Town Hall and Tavern figures, god bonus or upgrade costs in the town records; old copies are moved into the data store and removed. The tables and tooltips read them from the API only.
- Fixed: the next-level cost in the Buildings table now counts levels waiting in the building queue again.

### No requests of TNT's own while the city switcher runs (3.7.0-dev.18)
- Pressing the city switcher could bring up the game's "the last action was invalid" message. TNT's own background reads (Trade Fleet, troop movements, towns abroad) now wait until the round is over. The cause is likely, not proven.

### The old page getters are gone (3.7.0-dev.17)
- TNT's old way of reading the game's page and model (`tnt.get`, `tnt.is`, `tnt.has`) is removed. Every reader uses the API now. Nothing should look or behave differently.

### Towns no longer vanish from "Inside the towns" (3.7.0-dev.16)
- Intelligence Center, player view: every visit to an island (or mine dialog) threw away what TNT had seen inside that player's towns there, so the *Inside the towns* table lost their rows. The buildings are now kept, also when two records of one player are merged. Rows already lost come back when you open each town's view again.

### Right-click menu on the army and navy buttons (3.7.0-dev.15)
- The buttons on the world and island views have the same right-click menu as the big handles on the Army and Navy tables: *Send missing*, *Build missing*, *Build new Army / Navy*, and *By sulfur cost* / *By time*.

### Army and navy buttons stay put when a tooltip opens (3.7.0-dev.14)
- On the island view the buttons treated a tooltip (and TNT's tables and menus) as if it were a town name on the island, and moved out of its way. They now only make room for the island's own names, and buttons under the mouse are never moved.

### One tooltip layout for units and ships (3.7.0-dev.13)
- The army and navy buttons on the world and island views, and the big handles on the Army and Navy tables, now look like the tables' Army and Navy tooltips: total in the header, a bar split by type, hit points, damage, upkeep and inhabitants, then a row per type with its picture, count and share (or what is missing from a full set).

### Army and navy buttons have their own tooltip (3.7.0-dev.12)
- Hovering an army or navy button (world view and island view) shows a TNT tooltip instead of the browser's black text box: a picture and a big number for each unit type, what is missing from a full set in red, and the total at the bottom.
- The enemy chip on the world view has the same kind of tooltip: each player with their towns and town levels.

### Island donation bars count you once (3.7.0-dev.11)
- Intelligence Center, island frames: your own donations were drawn twice in each bar (the green part, and again as the first other player), so "me 34%" covered only about a quarter of the bar. The green part is now exactly your share. A player who is no longer in the mine's list counts in the beige rest.
- You are no longer listed among an island's weak donors, or among its top donors in *Copy as text* (your own figure is already there).

### Town names, construction, god bonus and museum treaties come from the API (3.7.0-dev.10)
- The tables and tooltips now take a town's name, place, luxury good, capital mark, construction end, production bonuses and museum treaties from the API (`get.city.list`, `get.city.core`, `get.city.production`, and the new `get.city.culture` and `get.player.culture`).
- Museum treaties are now kept in the data store.

### Troop and ship counts come from the API (3.7.0-dev.9)
- The counts of units and war ships in each town, with TNT's own bookings (moves, sends, finished training), are now kept in the data store and read with `get.military.counts(id)`. The Army and Navy tables, their tooltips, sending and the world view buttons all take them from there. The old counts are moved over once, and are no longer kept in the town records.

### Happiness follows the cultural goods (3.7.0-dev.8)
- Moving cultural goods in the Museum now changes the Happiness figure at once (+50 per treaty). Before, TNT only read the mood word, so a town could show a stale negative figure while the game showed it neutral. The saved distribution and the *Distribute cultural goods* tab both count, and distributions seen earlier are taken over.

### Changed (3.7.0-dev.7)
- Battle prediction counts the town wall, as seen in real reports: it holds the defender's front line in round 1, and the line is empty in round 2. The side losing more hit points now drops a flat 25 morale a round. Against four-round and five-round fights from stored reports the estimate is much closer.

### Changed (3.7.0-dev.6)
- Battle prediction morale now follows real battle reports: 10 a round, up to 15 more for the side losing the bigger share, and each Cook gives 1 back (before: 10 to 30 Cooks). The "unsure" verdict from dev.4 is gone.
- Dev builds: the battle list in the report also holds the land battle grids.

### Added (3.7.0-dev.5)
- Dev builds: the report lists every stored battle (units, losses and morale per round), to check the battle prediction against real fights.

### Changed (3.7.0-dev.4)
- Battle prediction: the bar now says "yours left" and "theirs left" (share of each army's hit points at the end), and the reason says who runs out of morale. A win that comes only from morale, by the side that lost the bigger share, is shown as "unsure", because TNT's morale rule is a guess.

### City switcher visits towns abroad last (3.7.0-dev.3)
- All your own towns are visited first, then the occupied and other foreign towns. Started with the Town Hall open, your towns are read without a page reload.

### The panel's buttons stay put when the table is hidden (3.7.0-dev.2)
- With the panel in auto hide, the minimize, city switcher and Intelligence Center buttons jumped up onto the Abroad rows. They now stay on the table's top header, as when the panel is open.

### Inactive players' towns get their chip (3.7.0-dev.1)
- The island view writes such a town as "Name (i)", which the chip labels and player names did not recognise. The "(i)" stays on the label.
- The green dot is also shown for a town the game says we may look into (a spy there).

## [3.7.0] - 2027-01-02

Built from dev builds 3.6.0-dev.1 to dev.138 (branch `claude.ai`). Details in `docs/features.md`; game facts in `docs/architecture/game-mechanics.md`.

### Rioters instead of the wine bar when no wine is served (3.6.0-dev.138)
- The town tooltip and the wine cell's tooltip showed no use bar for a town whose Tavern serves no wine. They now show the game's rioter and "No wine served".

### Mission dialog: one click on the picture sends (3.6.0-dev.137)
- No green button and nothing chosen beforehand: a click on a mission's picture sends it. The dialog opens with Pillage (navy: Occupy port) under the pointer, its name under each picture. Near a window edge, where another mission would end up under the pointer, the dialog opens clear of it.
- The extra trade ships are the last column of the unit table, under the transporter picture. Untouched, Pillage takes all free ships and the others none; the number shown follows the picture under the mouse.

### The game's action pictures in the mission dialog (3.6.0-dev.136)
- The mission buttons are the game's own pictures from the town's Actions box, with its greyed picture for a mission that is not possible. The chosen one has a frame and its name beside it. All missions are checked when the dialog opens.
- After reading or sending a mission TNT tells the server the town on screen again, so a reload does not land in the sending town.

### Mission buttons instead of the list; Occupy when Pillage is not possible (3.6.0-dev.135)
- The mission dialog has one button per mission. The chosen one is pressed in; a mission the game gives no window for is greyed out. If Pillage is not possible, Occupy town is chosen instead. The game's own pictures come later: "Copy report for Claude" with another player's town clicked now records them.

### Missions with units from a town abroad (3.6.0-dev.134)
- Island view: units standing in a town abroad dropped on another player's town now open the mission dialog too (before: "Bring them home first"). The game decides whether the mission is possible from there; if not, the dialog says why. A warning shows when every unit would leave that town.

### Pillage, Occupy and Defend from a drop on another player's town (3.6.0-dev.133)
- Island view: dropping army or navy buttons on another player's town opens the unit table with a choice of mission. Army: Pillage (chosen from the start), Occupy town, Defend town. Navy: Occupy port, Defend port (nothing chosen until you pick). Trade ships: pillage takes all free ones unless you type a number. Only the green button sends, and it is not put under the pointer.
- Pillage is built from the game's recorded window; the other four are untried (their windows are not recorded).

### Dev report records the mission forms (3.6.0-dev.132)
- "Copy report for Claude" now includes the game's Pillage, Occupy, Blockade and Defend windows and the orders sent from them, to build the choice of mission on a drop onto another player's town. Dev builds only; nothing changes in the game.

### Reload no longer opens a town abroad (3.6.0-dev.131)
- Reading the units in a town abroad made the game remember that town, so the next page load opened there. TNT now switches the server back to the town on your screen right after the read.

### Town dragging on the island view removed again (3.6.0-dev.130)
- Dragging a town itself (dev.129) is gone; only the army and navy buttons are dragged.

### Army and navy buttons in front of the wonder (3.6.0-dev.129)
- Island view: where the island's wonder covered the army and navy buttons (Hephaistos' Forge), they are now drawn in front of it.

### Units on their way show in the Abroad rows (3.6.0-dev.128)
- Army and Navy tables: units you have sent to a town abroad are written as a green "+N" in its row. Before, they were at most a brown bar without a number.

### Choose the units when you drop army or navy buttons (3.6.0-dev.127)
- Dropping buttons on a town (island view, or the town list of the world view) opens a table with the unit pictures and a number for each. The mouse wheel over a number changes it, Shift by 10. The green button opens under the pointer.

### Queue order on the upgrade arrows (3.6.0-dev.126)
- Buildings table: a small number by each green arrow gives its place in the town's building queue (1 is next; the brown cell is building now). City tab option, on by default.

### Chip style town labels on the island view (3.6.0-dev.125)
- Island tab option "Chip style town labels", off by default: town labels look like the world view chips, with a green dot on the towns you can open.

### Player names on the island view (3.6.0-dev.124)
- The labels of other players' towns read "player - town", in bold red for players marked enemy in the Intelligence Center. Island tab option, on by default.

### Options for the new abroad and map features (3.6.0-dev.123)
- City tab, "Towns abroad": Abroad rows, comparison with the town's garrison, pillaged resources.
- Island tab: army and navy buttons. World tab: army and navy buttons, enemy chips. All are on by default.

### Player name back on the enemy chips (3.6.0-dev.122)
- The chip shows the enemy's name with the town names under it, also above the buttons of an enemy town where your units stand.

### World view chips: one per island, on top (3.6.0-dev.121)
- The enemy chip shows the names of the enemy's towns on that island, all in one chip. The player's name and the levels are in its tooltip. A town where your units stand is named above its buttons, in the enemy colours, and not repeated.
- Chips and buttons no longer go behind the neighbouring islands.

### Enemies on the world view (3.6.0-dev.120)
- Islands where a player marked "enemy" in the Intelligence Center has a town show that player's name in the enemy colours. Point at it for the town names.

### Island view buttons keep clear of names (3.6.0-dev.119)
- The army and navy buttons on the island view go under the town's name, or above or beside the town when that would cover another name.

### Army and navy buttons on the island view (3.6.0-dev.118)
- Towns on the island view where you have units get army and navy buttons. Drag one onto another town on the island and confirm to move those units.
- Unverified in the game.

### World view names in the player chip colours (3.6.0-dev.117)
- The town names on the world view use the colours of the player chips: your own towns like "me", towns abroad by the owner's state (friend, neutral, enemy or not set).

### World view labels without boxes (3.6.0-dev.115)
- Each town's name sits centred above its buttons, without a box around them, and army and navy buttons are side by side in one line.

### Town labels on the world view (3.6.0-dev.114)
- The army and navy buttons on the world view are grouped in a box per town with its name on top, army above navy. Towns abroad are red.
- Units abroad are counted together per town and moved like your own (with the game's "Deploy troops"), instead of withdrawing a whole group.

### Send the missing units (3.6.0-dev.113)
- Right click an army or navy button: "Send missing" lists your towns that have the missing units, with how many. Hover a town to see which units; picking it sends them at once. Works on your own towns' buttons and on the Abroad ones.
- The Abroad buttons now count all your units in a town together, whichever town they came from.

### Pillaged resources on the Abroad rows (3.6.0-dev.111)
- In the Resources table, the resource columns of the Abroad rows show what you have pillaged from each town, added up from the combat reports TNT has stored. Hover for the number of battles and the last date.

### Units abroad are read again when they move (3.6.0-dev.110)
- A foreign town is read again when units leave it, turn back or arrive, so its count no longer stays old until you open the town's window.

### Tooltip and build menu on the Abroad army/navy buttons (3.6.0-dev.109)
- The buttons beside an Abroad row have the same tooltip as your own towns' buttons, with the home town in the title.
- Right click gives the same build menu. "In <home town>" takes the place of "In this town".

### A cancelled move (3.6.0-dev.108)
- A cancelled move with units or war ships now counts as coming back to the town it left, not as still going to the target.
- TNT reads the movement list again after a cancel button, and after any accepted order while own moves are under way.
- Unverified in the game.

### A unit counted and still on its way (3.6.0-dev.106)
- After a send from a town abroad, the target town showed the unit as arrived and as incoming at the same time. When the game's movement list still shows a move on its way, TNT now takes its early booking back. The likely cause (the first time read being the end of loading) is not confirmed.

### Units abroad are sent like your own, with amounts (3.6.0-dev.105)
- Ronny showed the game's "Station army" screen from an occupied town: it takes amounts. Units abroad are now selected and sent like an own town's: click, then click a town name; right click has all, half and "Choose amounts". Dragging an Abroad handle moves just that box's units. This replaces dev.104's whole-group withdraw in the tables.
- TNT asks first when the move would take all your units or ships out of that town.
- Safety: from a foreign town TNT sends only when the game's form is for that town.
- Unverified in the game.

### Click to move units, also abroad (3.6.0-dev.104)
- Ronny: click and transport units the same way as in our own table. With own units selected, a click on a town abroad's name deploys them there. Our units in an Abroad row can be selected (unit cell, Σ for all, Ctrl+click adds), and a click on one of our own town names then asks to withdraw them to it. Right click works the same way.
- Abroad units only come back as the whole group of one home town (the game's window offers no amounts), so selecting one unit there lights up the rest of its group.
- Unverified in the game.

### No second column header in Abroad (3.6.0-dev.103)
- Ronny: the row of column pictures above the Abroad towns is gone, the own table's header shows the same columns. The "Abroad" title row stays.
- Unverified in the game.

### Bars in every abroad cell with units, no grey behind them (3.6.0-dev.102)
- Ronny: no background colour for the bars, and our number is always on line 1. Where only one side has the unit, its bar is full (green for ours, red for theirs), also in towns where they have no garrison.
- Unverified in the game.

### Battle prediction in the comparison tooltip (3.6.0-dev.101)
- Ronny: a prediction bar that takes the battle grid size and other things into consideration. At the bottom of the Army comparison tooltip: who would win if the two armies fought now, in which round, and how many hit points each keeps. A second bar counts our units on the way.
- It uses the battlefield size from the town's Town Hall level, what fits in each slot, reserves, who shoots at whom, ammunition, Cooks, Doctors and morale. The damage formula and the morale drop are assumed. No town wall, workshop upgrades or allies. Land only; no sea prediction yet.
- Unverified against any real battle.

### The comparison tooltip on every unit, ship, total and damage cell (3.6.0-dev.100)
- Ronny: make the Steam Giant tooltip the general idea for all of them, including the total and damage. In a town abroad with a garrison, every Army and Navy cell with units of ours, theirs or on the way opens it. A unit cell has that unit's hit points and damage; the total and damage cells have one bar per unit type instead.
- In the cell next to the drag handles the tooltip opens from the figures only, not from the handles.
- Unverified in the game.

### Units on the way in brown, no chips (3.6.0-dev.99)
- Ronny: lose all the chips, and the bars should show units on the way in brown. The bars in the cells and in the Steam Giant tooltip continue in brown with our units that are moving to that town (the General's troop movements). "To match them" counts them too. The town and training cost chips are gone.
- A town is read again once units have arrived there since the last reading.
- Unverified in the game.

### The Steam Giant tooltip is read from the bottom (3.6.0-dev.98)
- Ronny: the most important figures go at the bottom, where the mouse and eyes are. Order from the top: whole army, that unit's bars, "To match them", and last the two counts, the tug-of-war bar and who leads.
- Unverified in the game.

### A livelier Steam Giant tooltip (3.6.0-dev.97)
- Ronny: too plain, needs bars and icons, and some chips were not worth much. Now: both counts in big figures around the unit picture, a tug-of-war bar, paired bars for hit points and max damage (Steam Giants and whole army), and, when behind, a "To match them" frame: what is here, what stands in our own towns (per town), and what training the rest would cost. When ahead, how many can be pulled back. The share and workshop chips are gone.
- The reader of the "Occupied Town" window no longer lets its last own row take in units from the box below it (seen in a test page, not in real data).
- Unverified in the game.

### Steam Giant tooltip works over the whole cell (3.6.0-dev.96)
- Ronny: the tooltip only worked over our own number. The two lines now let the mouse through, so the whole cell opens it.
- Unverified in the game.

### Comparison bars fill the whole cell (3.6.0-dev.95)
- Ronny: no padding or margin on the bars, only on the text. The two bars now go edge to edge and fill the cell.
- Unverified in the game.

### Two lines with bars, and a Steam Giant comparison tooltip (3.6.0-dev.94)
- Ronny: where the town's garrison has units, the cell now has two lines: ours on top, theirs in small red below (the number itself, no longer the difference). Each line's background is a bar, as long as its share of the bigger of the two.
- The Steam Giant cell has a comparison tooltip: who leads and by how much, both counts, their hit points and max damage, the whole army against the whole garrison, and how many are needed to match them. The other unit cells follow when Ronny is happy with it.
- Unverified in the game.

### Their units compared inside our cells (3.6.0-dev.93)
- Ronny: no separate line; it has to stay in the cells. Where the garrison has units of a type, the cell gets a small second line with yours minus theirs (green plus, red minus); the total and max damage cells too. The tooltip gives both numbers. The dev.92 line is gone.
- Unverified in the game.

### Their units under ours in the Abroad rows (3.6.0-dev.92)
- Ronny: we need to show and compare his units and ships too. In the Army and Navy tables, a town abroad with a garrison has a second line, named after the owner, with the garrison per unit type, the total and the max damage, in the same columns as ours. It is read from the same "Occupied Town" window.
- Unverified in the game.

### Room to overshoot the army buttons (3.6.0-dev.91)
- Ronny: with the panel minimized, going past an army button closed the list. It now stays open while the mouse is within 100 px to the right of the handles (and 20 px above or below the panel).
- Unverified in the game.

### Abroad tint per town: red occupied, blue garrisoned (3.6.0-dev.90)
- Ronny: half as strong, and per town only, so towns we defend or have a garrison in are blueish. The title and column header of the Abroad block have the table's normal colours again.
- A town counts as occupied when the game's town list says so; every other town abroad is blue. The blue has not been seen in the game.

### Abroad rows more clearly red (3.6.0-dev.89)
- Ronny: not enough redness. The Abroad rows now have a red tint over the whole block and brighter red lines.

### Abroad rows dark red and visible when minimized; view options on General (3.6.0-dev.88)
- Ronny: the Abroad table has dark red lines (also the frame of the town abroad you are in), and its town names stay visible when the panel is minimized, like your own.
- The Town / Island / World options moved to the General tab, box "Show the tables in", all on by default.
- Unverified in the game.

### Choose the views the tables show in (3.6.0-dev.87)
- Ronny: an option for showing the tables in Town, Island and World view. Options > City, under "Show TNT overview": In Town view (on), In Island view (off), In World view (off).
- Unverified in the game.

### The tables show in foreign towns too (3.6.0-dev.86)
- Ronny: the TNT tables should show in foreign towns. They were limited to own town views.
- Fixed a fault in dev.85: on a page load in a town abroad it could file that town as one of your own. A foreign town is no longer collected as own, and such a record is removed.
- Unverified in the game.

### The current town frame follows into towns abroad (3.6.0-dev.85)
- Ronny: in Tellar Prime the frame stayed on Ålborg. The tables asked TNT's own record of the current town, which did not follow into a foreign town; they now ask what the game's town dropdown has selected. Unverified in the game.

### Dev report keeps tried withdrawals (3.6.0-dev.84)
- The last ten attempts to bring units back and their outcome are stored, so the report still has them after a page reload.

### Army and navy buttons split like the table handles (3.6.0-dev.83)
- Ronny: the buttons should show the same army structure as in his own towns. On the world view each island now has one button per full army / navy, one for the incomplete one and one for units outside the set, town by town; dragging a button moves just that button's units. The Abroad rows' handles are split the same way.
- Units abroad can now also be dragged home on the world view; as in the table the whole group moves (asked first).
- Unverified in the game.

### Drag armies and navies to and from towns abroad (3.6.0-dev.81)
- Ronny: armies and navies should be draggable between his own towns and towns abroad. An own town's handle can now be dropped on an Abroad row ("Deploy troops").
- Abroad rows in the Army and Navy tables have one handle per stationed group. Dropped on an own town, TNT asks first, then uses the Occupied Town window's own controls: change home town (when the target is not the home town), then withdraw. The window is read again after each step. The whole group moves.
- World view: own units can also be dragged to a foreign town of the target island.
- Unverified in the game: both directions. The two withdraw requests come from the window's markup and were never recorded.

### Abroad rows: resource order, town links, current town and building colours (3.6.0-dev.80)
- Ronny: the Abroad towns are sorted by resource, in the order the own towns have their goods; the name is a link that switches to the town; the row of the town on screen is marked like an own town's.
- A town with a building under way (as last seen with Show Town) has the brown building colour on its name and on the building's cell. The tables are also redrawn on a town switch.
- Unverified in the game.

### Units abroad: line breaks in the Occupied Town window (3.6.0-dev.79)
- Ronny: still not showing. The reader expected one space inside the tags; the game's page has line breaks there (the dev report folds them away, so the recorded markup hid it). The town was found but no unit rows. Now all white space is folded before reading; a unit test with broken lines fails without the fix.
- Unverified in the game.

### Units abroad read again, world view button colours (3.6.0-dev.78)
- Ronny: the Abroad rows stayed empty. TNT's own read of the Occupied Town window named one of our towns as the current one; it now asks as the game does (the occupied town), and an empty answer without the town is no longer kept. Dev report: "abroad: read by TNT". The cause is assumed until seen working in the game.
- Ronny: the world view buttons have the same pictures and colours as the Army / Navy handles of the tables (green full, orange incomplete, red only other units).
- Unverified in the game.

### Army and navy buttons on the world view (3.6.0-dev.77)
- Ronny: on Show World, each island where you have soldiers or war ships gets an army and/or navy button with the count (own towns and towns abroad; red when some of them are abroad). Hover for the towns and units.
- Drag a button onto another island to get your towns there; choosing one and a source town sends all of that town's units with the game's "Deploy troops" (a real send). Moving into or out of a foreign town is not offered yet.
- Unverified in the game.

### Abroad rows copy the columns of each table (3.6.0-dev.76)
- Ronny: the Abroad list is now rows on top of the Resources, Buildings, Army and Navy tables, in a copy of that table's columns. A cell shows what TNT has seen of the town: our units (Occupied Town window), buildings (once the town has been opened from inside; API `get.military.foreignTowns()`), mine levels (island) and ships or units on their way. "?" means TNT has not seen it (resources, population, citizens, gold, scientists, happiness). Foreign towns are not added to the Total row.
- The list now reads the units by itself also when it is already unfolded at page load.
- Unverified in the game.

### Units standing abroad in the Abroad list (3.6.0-dev.75)
- The Abroad list now shows your units in each occupied town (Army table) and your ships (Navy table), with the town they come from and the gold per hour. They are read from the game's "Occupied Town" window: when you open it, when you unfold the list (towns not read for 10 minutes) and with "Read again". API: `get.military.abroad()`.
- The world view dev probe now dumps the island tiles (the first one only got ocean tiles).
- Unverified in the game.

### Abroad list above the Army and Navy tables, Spies abroad without Status (3.6.0-dev.74)
- Ronny: a foldable "Abroad" list sits above the top header of the Army and Navy tables. It shows every town in the game's town list that is not ours (occupied towns, with land/sea from won battles, assumed), its owner when known, and soldiers (war ships in Navy) on their way there. Units already stationed there are not read yet.
- Ronny: the Status column is gone from Spies abroad.
- Dev report probes for the next step: the "Occupied Town" window and the islands of the game's world view (markup not recorded).
- Unverified in the game.

### New picture on the army buttons (3.6.0-dev.73)
- Ronny: the movable army buttons show the game's Military advisor helmet instead of the small helmet. The navy buttons are unchanged.

### Upgrade costs and building view figures come from the API (3.6.0-dev.72)
- The tables and tooltips now take next-level upgrade costs and the Temple, Black Market, Trading Post and Embassy figures from the API (`get.city.upgradeCosts`, `get.city.viewFigures`). TNT no longer copies the view figures into the stored town records.
- Upgrade costs are now kept in the data store, so `get.city.upgradeCosts` still answers after a page reload.

### Buildings and Town Hall figures come from the API (3.6.0-dev.71)
- The tables and tooltips now take building levels and the Town Hall figures (net gold, growth, corruption, research, bonuses and so on) from the API (`get.city.buildings`, `get.city.townHall`).
- The Town Hall figures are now kept in the data store, so `get.city.townHall` still answers after a page reload.
- The API no longer copies everything it has seen each time it is asked, which makes it cheaper to call.

### One redraw instead of two on a town switch (3.6.0-dev.70)
- Switching town with the Tavern or Town Hall open drew the tables twice. It now draws them once.

### Wine, happiness, scientists and the building queue come from the API (3.6.0-dev.69)
- The tables and tooltips now take wine used, satisfaction, mood, growth, scientists, workers and the building queue straight from the API. TNT no longer copies them into the stored town records.

### The tables ask the API less often (3.6.0-dev.68)
- dev.67 asked the API for each town hundreds of times in one drawing. It now asks once per drawing.

### Stock, storage and production in the tables come from the API (3.6.0-dev.67)
- The Resources table and its total row, the resource tooltips and the shipping window now take stock, storage capacity and production from the API (`get.city.resources`, `get.city.production`), so all of them show the same, newest figure. The town record only answers for what the API has not seen.

### The store follows TNT's own sends and orders (3.6.0-dev.66)
- Before the tables read resources from the API, the data store has to know what TNT itself does: goods sent and units ordered from a town that is not on screen are taken off its stored stock, and a Town Hall that TNT reads updates population and free citizens there too.
- "Copy report for Claude" now compares the store with the stored town records, town by town.
- Nothing looks different.

### Tables and tooltips get their towns from one place (3.6.0-dev.65)
- First part of step 4 of `docs/architecture/api.md`. The tables and tooltips now ask `towns.js` for a town instead of reading the stored records themselves, so figures can be moved to the API there, group by group.
- Nothing looks different: the table and tooltips drawn from the same made-up town were identical before and after, in a browser.

### Islands and other players are in the API (3.6.0-dev.64)
- Every island you look at is saved with its towns, owners and alliances (the last 60, and always your own islands). Step 3 of `docs/architecture/api.md` is done.
- New API getters: `get.island.get(id)`, `get.island.list()`, `get.players.get(id)`, `get.players.list()`. A player is identified by id.
- The Intelligence Center still keeps its own player records. Checked in a browser against an imitated island, not yet in the real game.

### Movements, finances and transport ships are in the API (3.6.0-dev.63)
- First part of step 3 of `docs/architecture/api.md`. Transports and troops on their way, the player's gold figures and the number of ships are saved in the data store.
- New API getters: `get.military.fleets()` and `get.military.troops()`. `get.player.finances()` and `get.military.transporters()` answer from the store after a page reload.
- Nothing looks different: the tables still read their own copies.

### Temple tooltip: only your own people's faith (3.6.0-dev.62)
- Ronny: island faith was wrong and is not needed. The Temple tooltip now shows the priests and the share of the town's population converted; island faith and the faith barometer are gone from it.

### Tampermonkey finds new dev builds (3.6.0-dev.61)
- Dev builds pointed Tampermonkey's update check at the release file, so it said the installed version was the latest. They now point at the dev script. Install this one through the link once; later ones are found by the update check.

### The Temple tooltip shows the priests (3.6.0-dev.60)
- Ronny: nothing in the Temple tooltip changed after Confirm or after opening the Temple. It had no line for priests; it does now.

### Temple and Own Offers update at Confirm (3.6.0-dev.59)
- Ronny: changing the priests and clicking Confirm should update TNT. The number (and the Trading Post's Own Offers) is now noted at the click and saved when the game accepts it. A refused Confirm saves nothing.
- The priests field is also found when "Confirm" is only the label of the button; before, TNT could miss the priests in the Temple altogether.
- Checked in a browser against an imitated Temple, not yet in the real game.

### The last views are read into the data store (3.6.0-dev.58)
- Temple, Black Market, Trading Post and Embassy figures, the upkeep discount (Finances) and the researches on a unit's help page are read when the page has been drawn, and saved in the data store. Priests and Own Offers are read once per opening, so numbers you type but do not confirm are not taken.
- The Research Advisor and Finances replies are saved there too.
- New API getters: `get.city.viewFigures(id)`, `get.player.research()`, `get.player.upkeepDiscount()`.
- Checked in a browser against imitated views, not yet in the real game.

### The Workshop is read as it is drawn (3.6.0-dev.57)
- Upgrade levels are read the moment the Workshop shows them, also when you switch tab, and saved in the data store with the time each unit was seen.
- New API getter: `get.player.workshop()`.
- Checked in a browser against an imitated Workshop, not yet in the real game.

### The Town News is read as it is drawn (3.6.0-dev.56)
- Finished unit production, Cinetheatre bonuses and occupations are read the moment the Town News shows them, also when you turn a page in it, and saved in the data store. Before, it was read once, 0.6 seconds after opening.
- New API getter: `get.player.townNews()`.
- Checked in a browser against imitated Town News, not yet in the real game.

### The Gods' Shrine is read as it is drawn (3.6.0-dev.55)
- Who worships which deity is read the moment the Worship tab changes, and saved in the data store. Before, it was read after half a second and then at most every 1.5 seconds, so a quick second change could be missed.
- New API getter: `get.player.shrine()`. It is the first figure of the player as a whole in the store (`ikariam:data.changed` then has `cityId: null`).
- Checked in a browser against an imitated Shrine, not yet in the real game.

### Barracks and Shipyard are read as they are drawn (3.6.0-dev.54)
- Second step of `docs/architecture/api.md`, first part. The units in training and the figure under each unit are read the moment the window shows them, not 0.9 and 3.5 seconds later, and are saved in the data store.
- New API getters: `get.city.training(id)` and `get.city.unitCounts(id)`.
- Checked in a browser against an imitated Barracks, not yet in the real game. The Shipyard is assumed to look alike.

### The API remembers resources and buildings (3.6.0-dev.53)
- First step of `docs/architecture/api.md`. Resources, storage capacity, population, production and buildings of each own town are saved in the data store with the time they were seen, so `get.city.resources`, `production`, `buildings` and `core` still answer after a page reload. Such an answer carries `stale: true` and `saved: true`. What earlier versions had in the town records is taken over once.
- Nothing looks different yet: the tables still read the town records.
- Checked in a browser with a reload against an imitated game, not yet in the real one.

### Full Academies are marked without opening each one (3.6.0-dev.52)
- Ronny: every Academy was full, but the Scientists column was neither green nor hidden. TNT only knew the number of places after the Academy (or the premium Citizens tab) had been opened. Until then the places now come from the Academy's level (a fixed table, not recorded from the game); what the game shows wins.
- Hiding the column when every town is full is the existing option "Hide finished columns" for Scientists.

### Town Hall "Save" is read (3.6.0-dev.51)
- Ronny: changing the scientists in the Town Hall and clicking Save did not change the table (dev report: saved 255, TNT kept 256). The reply brings figures but no view, and was ignored. TNT now takes the workers (wood, luxury, scientists, priests) you saved once the game confirms them, and net gold, research and its cost from the reply.
- Fixed (dev.50): the Academy reader also read the Town Hall window, which has a scientists field of the same name. It now needs the Academy window.
- New for plugins: `get.city.workers(id)`. Dev report: "town hall: what TNT saw".
- Checked in a browser against an imitated Town Hall, not yet in the real game.

### Scientists on the data store (3.6.0-dev.50)
- The scientists of a town follow the game at once: from the Academy's own slider data, from the number confirmed with "Confirm" when the game accepts it, from the Town Hall and from the premium Citizens tab (every town in one go; the Scientists column ignored it before).
- An Academy that opens with the page (a click on another town's Academy in the table) is read too; it was not before.
- Fixed: moving the slider within 1.5 seconds after opening the Academy, or a refused Confirm, could store a number the town does not have.
- The places in the Academy are kept with the Academy level they were seen at. After an upgrade the old number is no longer used, so a town does not show as full until the Academy or the Citizens tab is opened again.
- New for plugins: `get.city.scientists(id)`. Dev report: "academy: what TNT saw".
- Checked in a browser against an imitated Academy, not yet in the real game.

### Building queue on the data store (3.6.0-dev.49)
- The green arrow of the premium building queue ("34 ↑37") could stay after the game had nothing queued any more (seen 2026-12-30: Svendborg Shipyard "32↑" while the game said "Needed for level 33"), because the queue was only replaced while the Building Construction List was open.
- The list is now read the moment it changes, instead of 1.5, 5 and 12 seconds after the town is drawn. It is filed under the town its own links name, and read by its structure, so it works in every game language.
- While the list is closed, a waiting level goes away when it is reached or being built, when the building's own "Needed for level N" shows that nothing that high waits, or when the town builds nothing at all (assumed rule).
- The arrow and the "In queue" frame no longer count the level being built right now as waiting.
- New for plugins: `get.city.buildQueue(id)`. Dev report: "building queue: fields in the town data" shows whether the game sends the queue with every town, which would make the open list unnecessary.
- Checked in a browser against an imitated list, not yet in the real game.

### Happiness follows Cheers! on screen (3.6.0-dev.48)
- Ronny: after setting the wine to max and Cheers! the hidden Happiness column did not come back. Reproduced in a browser with an imitated Tavern: the new figure was stored, but the table was not drawn again when the same reply had already drawn it once (mistake of dev.47). Fixed, with a test.
- The Tavern window is read again after every confirmed order, also when the reply only brings the smiley, and the wine bonus is taken from the window when the Tavern was opened by a page load.
- Dev report: "tavern: what TNT saw" (clicks, replies and stored figures) and "happiness column" (why it is hidden, per town).

### Data store, first part: wine and happiness (3.6.0-dev.47)
- Ronny: TNT should be an API over Ikariam, with one store that everything reads, so shown data can be trusted. First slice: the wine a town serves, its wine bonus, satisfaction, smiley and growth. Each value is saved with the time it was seen and its source, the newest wins, and it survives page reloads. Description in `docs/architecture/data-store.md`.
- The Tavern is read when its window changes instead of 1.2 to 4 seconds later. After "Cheers!" the new wine is stored when the game confirms the order; a refused order changes nothing, and moving the slider without Cheers! never does.
- The Happiness tooltip's age now says when the satisfaction was seen (it showed the town's last update of any kind). A satisfaction figure newer than the smiley gets the smiley that goes with the figure. The premium Citizens tab also updates growth.
- New for plugins: `get.city.wine(id)`, `get.city.happiness(id)` and the event `ikariam:data.changed`.
- Checked in a browser against an imitated Tavern, not yet in the real game.

### Dev report: why a move is or is not in the Transport column (3.6.0-dev.46)
- Ronny (2026-12-31): navy movements missing from the Transport column (17 moves on the General's list, e.g. 300+31+10 ships, only one entry in the Army table). "troops: moves and ledger" now lists per move the type, mission, ship classes, soldiers, war ships, whether the target is an own town and `shownInTable`. Only moves to one of the own towns are shown in that column; moves to foreign towns (attack, plunder, blockade) never were. No behaviour change.

### Resource pictures on occupied towns in the town dropdown (3.6.0-dev.45)
- Ronny: the two occupied towns (red rows) at the bottom of the header town dropdown had no picture. Own towns only were matched; now the other towns of the header list get the picture too, from the list's own trade good or else the good of the island they stand on (islands TNT has seen). Closed box with an occupied town selected too. Unverified in game: if the list carries no good and the island was never seen, the row stays without.

### Army buttons: green, orange, red (3.6.0-dev.44)
- Ronny: green stays a full army, an army with units missing is orange (it was yellow to red), and the units that fit in no army get their own red button. The same for the Navy buttons.

### Table config button stays in the first header cell (3.6.0-dev.43)
- Ronny: the gear sits at the right end of the first top header cell, beside play, refresh and eye, not at the far right of the table.

### Table config button in the top header bar (3.6.0-dev.42)
- Ronny: the gear moved from beside "City" to the right end of the table's top header bar (Resources, Buildings, Army, Navy). It looks like the other panel buttons, has a new drawn gear icon, and shows pressed in with a green frame while config mode is on.

### World map: hide players (3.6.0-dev.41)
- Ronny: each player in the map legend has a tick box; an unticked player's towns are not drawn (and not in the island tooltip), and the choice is remembered. The list for a clicked island still shows everyone.

### World map: green border marks your islands (3.6.0-dev.40)
- Ronny: the islands where you have towns get a green border on their square instead of the green circle.

### npm test works again (3.6.0-dev.39)
- The equivalence check crashed since dev.134: the dev profiler (`src/core/debug/perf.js`) patched `jQuery.event` without checking that it exists, and the test's jQuery stub has none. It now skips the jQuery patch there. No behaviour change in the game.
- The equivalence baseline was regenerated (it had not been updated while the check was crashing).

### Dry run removed: sending is always real (3.6.0-dev.38)
- Ronny: the two "Dry run" options (shipping goods, and troop quick send for units and ships) are gone. A send, a deployment (click or dragged handle) and the Build button now always act for real. Shift-drop sends at once with the last amount of the route.
- A real send of ships has not been seen working yet.

### World map: game-style tooltip on island boxes (3.6.0-dev.37)
- Ronny: the island boxes use the in-game tooltip instead of the browser's plain one: island, then the followed players grouped and coloured by status with their towns and levels, your towns there and the age of the data.

### World map: islands with mixed statuses are split in four (3.6.0-dev.36)
- Ronny: an island box where the followed players have different statuses (friend, neutral, enemy, ?) is now four small squares in those colours. The box's hover text lists every followed town on the island.

### Setting wine updates population too (3.6.0-dev.35)
- Ronny: every view that is loaded should update its values, then the table is redrawn once. The Town Halls read for the wine window now update population, free citizens and the other Town Hall figures of every town, also where the wine does not change.

### The table stays open while a right click menu is used (3.6.0-dev.34)
- Ronny: with the panel minimized, moving onto a right click menu (Happiness, Army, Navy) folded the table away.

### The wine window shows the expected smiley (3.6.0-dev.33)
- Ronny: the Happiness column of the window has the smiley now and the one expected after **Set wine**. Estimated smileys elsewhere follow the same limits (the old guess took the nearest town's word, which could show a happy face for a low figure).

### "Set to optimal" serves the most wine to towns that are not full (3.6.0-dev.32)
- Ronny: a full town gets the least wine that keeps its happiness above 0; a town that is not full gets the most the Tavern serves, so it grows as fast as it can.

### Sending units no longer hides finished training (3.6.0-dev.31)
- Ronny's report: the Army table was behind until "Troops in town" was opened. One cause found in the code: after TNT sent units or ships from a town, finished training from before the send was never added from the Town News. A send from the open town could also be undone by an older troops view.
- Dev report: counts and time stamps per town, and why each Town News row was booked or not.

### Unit counts are read in the Barracks and Shipyard (3.6.0-dev.30)
- Ronny: update the numbers whenever TNT sees them. Opening a Barracks or Shipyard now takes the town's own count from the figure under each unit (also when TNT reads the view itself for a build plan). The value's real shape is not recorded yet; the dev report has "training: units in town".

### Finished units lose their "+x" when the Town News reports them (3.6.0-dev.29)
- Ronny's report: the Town News said 5 ships were done, the Navy table showed them and still "+5" beside them (TNT's own time estimate was still running), so they would have been counted twice later. The news now takes the finished batch out of the queue TNT keeps.
- The Army and Navy tables also redraw when the next batch is due, without a page load.

### Both "+x" figures 1 px lower (3.6.0-dev.28)
- Ronny: both small figures moved 1 px down.

### The lower "+x" sits a little lower (3.6.0-dev.27)
- Ronny: the "on the way" figure is moved 2 px down.

### Every "+x" keeps its own line (3.6.0-dev.26)
- Ronny: the same in all cells. The red "in training" figure is always on the upper line and the green "on the way" figure on the lower one, also when a cell has only one of them.

### The two "+x" figures are stacked (3.6.0-dev.25)
- Ronny: to save space, a cell with both now shows the red "in training" figure on top and the green "on the way" figure underneath, instead of side by side. Army and Navy tables, their Total row and the City Info unit columns.

### Happiness stays visible while a town is not full (3.6.0-dev.24)
- Ronny: with "Hide finished columns" on, Happiness was hidden although no town was full. It now hides only when every town is full and above 0 and below 90.

### Right click on Happiness sets the wine (3.6.0-dev.23)
- Ronny: right click a town's Happiness cell, or the column header for all towns: **Set to optimal** (the least wine that still lets the town fill its housing) or **Set to max**. A window shows wine per hour and Happiness before and after; **Set wine** serves it town by town. Confirmed by Ronny in the game on 2026-12-31 (at dev.37).

### Dev report records the Tavern's wine form (3.6.0-dev.22)
- For the coming right click menu on Happiness: the wine levels and the request behind "Cheers!" are needed first. Dev builds only.

### Town Hall growth is shown as soon as the Town Hall is opened (3.6.0-dev.21)
- Ronny's report: the Town Hall showed 2.41 per hour and TNT showed 0. An earlier Tavern figure was always preferred; now the one read last wins, and a Town Hall visit is stored and drawn at once.

### Army and Navy transport lines look like the resource ones (3.6.0-dev.20)
- Ronny: the same limit as for resources. Up to 5 transports (was 3), each a fifth of the cell height, soonest on top, behind the number.

### Army and Navy rows keep their height with several transports (3.6.0-dev.19)
- Ronny's report: a town with more than one troop movement on its way got a taller row. The progress lines now share one thin band at the bottom of the Transport cell.

### Crystal costs are counted in the build plan (3.6.0-dev.18)
- Ronny's report: the plan sent a Tender order to a town without crystal. The game names crystal "glass" in its cost lists and TNT skipped it, so Tenders and Doctors looked cheaper than they are.
- A unit with a cost TNT cannot read is now left out of the plan.

### A refused order shows red again (3.6.0-dev.17)
- Ronny's report: in dev.16 an order the game did not confirm crashed TNT, so the row stayed yellow and the game's answer was not recorded.

### Ordered towns turn green in the build plan (3.6.0-dev.16)
- Each row of the plan turns yellow while it is ordered, green when the game accepted it and red when it did not, instead of the list of towns under the table.
- The plan window and the right click menu are drawn above the Army and Navy tables.
- Army orders work for Ronny (dev.15). Ship orders were accepted in 12 of 13 towns; why the last town gave no confirmation is not known yet, the dev report now keeps the game's reply when that happens.

### Build plan accepts the towns it reads (3.6.0-dev.15)
- Ronny's report: the figures were read, but the game writes the form's hidden fields without quotes (`type=hidden`), so every town was rejected.
- Untried in the game.

### Barracks figures read from the game's template data (3.6.0-dev.14)
- Ronny's report: the plan could not read any town, because the game sends the Barracks as an empty form and fills it in separately. TNT now reads that part. The dev report keeps a sample of it.
- Untried in the game.

### Build button orders the units (3.6.0-dev.13)
- From Ronny's report: the game's training order is recorded. The plan window now reads each town's own Barracks / Shipyard for the cost, citizens and training time per unit (dev.12 guessed them and applied reducer buildings, which the game does not do there), shows "Done in", and its Build button places the orders town by town, stopping at the first one the game does not accept. The "Dry run" option for troops also covers it.
- "Build missing" now counts units already in training in all the chosen towns.
- Untried in the game; ship orders are built from the Shipyard's own form, which was not recorded.

### Build menu on the Army and Navy handles (3.6.0-dev.12)
- Right click a Big Full handle: "Build missing" and "Build new Army / Navy", each "In this town", "On the island" or "In the Empire", and a remembered "By sulfur cost" / "By time" choice.
- A plan window shows which town would train what, the resources and citizens, how long each queue is busy, and what cannot be built. The Build button is off: the game's training order is not recorded yet, so nothing is sent.
- "By time" only compares towns (Barracks / Shipyard level and running queue); training time per unit is not known yet.
- Dev report: a probe for the Barracks / Shipyard training form; the request list keeps longer form bodies.
- Unverified in the game.

### Big Full Navy handles (3.6.0-dev.11)
- Ronny's Station fleets previews: the same handles on the Navy table. Big Full Navy (TNT default): 35 Steam Rams, 84 Ballista Ships, 36 Ram Ships, 25 Diving Boats, 6 Balloon Carriers, 30 Paddle Speedboats, 3 Tenders (the Tender count is a proposal). The gear of the Navy table has a "Full navy" line for own numbers (setting `fullNavy`). Dragging a handle deploys exactly those ships (dry run setting applies).
- Unverified in the game, including a real send of ships.

### Army and Navy tables configurable; own Full army numbers (3.6.0-dev.10)
- Ronny: 40 Cooks and 5 Doctors stay as TNT defaults, but players set their own numbers, and the Army and Navy tables are configurable like the Resources and Buildings tables. Both have the gear in the City header with a Hide column line; the Army table also has a "Full army" line with one box per unit (empty = TNT default, 0 = not part of it), stored in the setting `fullArmy`. Handles, tooltip and sending follow the player's numbers.
- Config mode of any table now shows all its option lines also with only one or two towns.
- Unverified in the game.

### Army handles right of the rows (3.6.0-dev.9)
- Ronny: they should be to the right of the row, look like a square button/handle, be bigger, and snap to other rows by the y position. The army buttons are now 26 px square handles hanging off the right end of each town's row. While dragging, the handle snaps to the row at the pointer's height (any x); releasing there deploys its units. Escape cancels.

### Army buttons on the town rows, not a column (3.6.0-dev.8)
- Ronny: "I didn't mean in a column like that." The Armies column (and its total) is gone. The green / yellow-to-red army buttons now sit on the town's own row in the Army table, right of the name, and are dragged onto another town's row as before.

### Big Full Army boxes (3.6.0-dev.7)
- Ronny: the Army table has an "Armies" column next to the town. One green box per Big Full Army the town holds, plus one box from yellow to red for the next, incomplete one; hover shows what it holds and what is missing. Drag a box onto another town's row to deploy those units there (the quick send, so the dry run option applies). The Total row counts the complete armies.
- Big Full Army (`src/shared/fullForce.js`): 112 Steam Giants, 84 Sulphur Carabineers, 240 Swordsmen, 30 Mortars, 60 Gyrocopters, 30 Balloon-Bombardiers, 40 Cooks, 5 Doctors. Cooks and Doctors are a proposal, not confirmed. Navy later.
- Unverified in the game: dragging with the real table, and a real (not dry run) send of a box.

### Dead code removed (3.6.0-dev.6)
- Audit on request: removed the unused exports `setNav` (playerTracker), `_test` (shipping), `withIsland` (battles), `MOVEMENT_MAX_AGE` (incoming), `FIELDS` (savedMessages), `RESERVE_KEYS` (shipMath), `eventMs` (townNews) and the unused `scratch/` folder. No behaviour change.
- Kept on purpose: `tnt.utils.switchToCity` and `tnt.utils.buildingExistsInAnyCity` have no callers, but they are part of the equivalence baseline surface (the test cannot run on the cloud box); they go with step 9 together with a baseline update.

### Transport column shows the earliest arrival (3.6.0-dev.5)
- Ronny's screenshot: Kværndrup's Transport cell said 4h 52m while the tooltip listed a shipment due in about 1h 4m. The cell took the first fleet in the stored order (end of loading) and only then added the route's journey time for loading fleets, so a loading fleet could hide an earlier one. Now every fleet is ranked by its real arrival (end of loading + journey of the route when known), the cell time and the progress strips both start with the earliest (`transportInfo` in tableBuilder.js). Count unchanged.

### Occupiers and blockaders become tracked players (3.6.0-dev.1-4)
- Ronny's screenshot: island tooltip "GAL02-M is being occupied by fernandochino[-IV-]", a player not in the Intelligence Center. Every town on the island on screen that has an occupier (or blockading fleet) now adds that player to the tracked players, on any island, by player id (name only as label); stopped players stay stopped, and we never add ourselves. The occupier's record keeps `occupies` (town, owner, island, since, seen); entries go away when the island shows the town free again.
- The island data field names are not recorded: `occupierOf` (src/ikariam/normalize.js) reads any town key containing occup / blockad / besieg (number = id, text = name, trailing "[tag]" split off). - dev.2: the Mayor's Town News rows "The city X, that is on your island, has been occupied by troops from <town>." / "The port of X ... by a fleet from <town>." are read too (`parseOccupationNews`); the news names the attacking TOWN, so its owner is looked up by town name (island on screen, then towns on followed records) and that player is followed; unresolved rows stay in `playerTracker.occNews` and are retried at every island view.
- dev.3: Ronny's report showed the real shape (proven): `infos.occupation` and `infos.fleetAction` (blockade) carry the player id and name; both are read now. dev.2 proved the Town News rows: GAL02 (owner of GAL02-M) and Αlсhеmіst (Transmutation) were added from news. A sea battle in front of a town (`fleetAction` color seafight) names no player and is skipped. "Bronce" stays unresolved until its owner is seen.
- dev.4: Ronny's dev.3 report (fresh page load of the island view) parsed both occupied towns (GAL02-M and Allianz, fernandochino id 100800) but fernandochino was not among the followed players: the island of a freshly loaded page is announced before the tracker listens, so it is now looked at once 1.5 s after start; errors in this step are logged as problems and the probe lists the ignore list.
- Earlier note (guess before the report): dev report probe "islands: occupied towns" lists the real keys.

## [3.6.0] - 2026-12-28

Built from dev builds 3.5.0-dev.1 to dev.138 (branch `claude.ai`). Details in `docs/features.md`; game facts in `docs/architecture/game-mechanics.md`.

### Docs brought up to date (3.5.0-dev.138)
- CLAUDE.md (status, build command that keeps `dist/` untouched, new standing rules: sortable tables, own Highscore before online data, lazy tooltips, open items), `docs/features.md` (overview of dev.1 to dev.137), `docs/developer-readme.md` (dev counter, lazy tooltips, profiler, troops, helpers), `docs/profiling.md` (results so far), README. No code change.

### Tooltips built on hover instead of on every redraw (3.5.0-dev.137)
- Ronny: "Feels better!" after dev.136. Profiler (dev.136, big empire): worst freeze 5 s -> 1.5 s, freezes 25.8 s -> 7.7 s per 42 s. What was left: every redraw of the tables built all 588 table tooltips at once (`attachTooltips` 685 ms per redraw, `nextCostFrame` 3.6 s and `incomingHtml` 0.7 s in total). Now `attachTooltips` only binds a hover handler; the tooltip is built when the mouse enters the cell (`bindToElement` accepts a function that returns `{ html, wide }`). Side effect: a tooltip shows the data of the moment you hover, not of the last redraw.
- Unverified in the game: every tooltip of the Resources, Buildings, Army/Navy tables and headers must still show, with the same width as before.

### Slow Buildings tooltips on big empires fixed (3.5.0-dev.136)
- Ronny's profiler report (dev.135, big empire, 13 towns): `nextCostInfo` was called 7120 times in 42 s and took 17.7 s of the 25.8 s the browser froze (up to 5 s per freeze, 99% TNT). Cause: every call rebuilt the list of all seen building costs and ran `learnWorldDiscount`, which compares every pair of entries, once per building tooltip, and all building tooltips are rebuilt on every town refresh. The list and the discount are now kept until the stored data is saved again (or 1 s passes). Small empire: 224 ms for 1700 calls, so it did not show there.
- Unverified: needs a new profiler report from the big empire; the tooltip texts must stay the same. Still open: all tooltips are still built eagerly on each redraw (5880 per 10 redraws), `tooltip.nextCostFrame` itself (3.8 s) and `incomingHtml` (0.7 s).

### Profiler: report crash fixed (3.5.0-dev.135)
- The profiler section failed with "padStart is not a function" when a number was 100 ms or more. Fixed; the dev.134 numbers were lost, so the measurement has to be repeated.

### Profiler for big empires (3.5.0-dev.134)
- Ronny: the two big empires sometimes take seconds to react, the small one is fine. Dev builds now measure TNT's own work and add a `## profiler (tnt.perf)` section to "Copy report for Claude": every TNT function (calls, total, self, max, per minute, JSON characters), timers, observers, jQuery handlers and bus listeners by creation site, JSON and localStorage cost, jQuery DOM work and slow selectors, browser long tasks with TNT's share, event loop stalls, DOM size and heap. How to read it: `docs/profiling.md`. Dev only; release builds are unchanged. The Storage box now refreshes only while it is open.
- Unverified: not yet run on a big empire (tested only in a blank page with stubs).

### Intelligence Center: inactive chip in front of the name (3.5.0-dev.133)
- Ronny: the inactive "I" chip sits in front of the player's name, in the same spot as the vacation palm, not after it. Unverified in the game.

### Buildings table: queued upgrade levels shown (3.5.0-dev.132)
- Ronny: Barracks 34, upgrading to 35 with 36 and 37 queued showed only "34 ↑". The cell now shows the level the queue ends at ("34 ↑37"; several buildings in a cell: the sum), and the tooltip gets an "In queue" frame ("Level 36, 37 (2 waiting)", "34 → 35 (building) → 37 when the queue is done"). Uses the stored premium queue (`city.buildQueue`). Unverified in the game until Ronny confirms.

### Dev report: troop ledger bookings (3.5.0-dev.131)
- The "troops: moves and ledger" probe lists the bookings the ledger made to town counts in the last 6 hours, to find where a stale Army table count (Odense 60 against 30 at home) comes from.

### Troop sending: says so when the game had fewer units than the table (3.5.0-dev.130)
- Sending troops from the Army table: when the game's own deployment form offered fewer units than TNT's table (Ronny: sent "60", the game moved 30), the toast now says how many the table claimed and how many the game had, the stored count of that town is corrected to the game's number, and the dev report gets a "troops: game allowed fewer than the table said" entry. Before, the toast only showed the smaller number.

### Barracks and Shipyard tooltips: Production frame (3.5.0-dev.129)
- Ronny: the Barracks / Shipyard tooltips in the City Info Buildings table now end with a "Production" frame (lowest = closest to the pointer = most important): one row per batch being trained (unit pictures and counts, race track, time left, clock time done), total in training and when all is done. Reuses the stored queue (`storage.training`, read from the Barracks/Shipyard side box, same data as the Army/Navy tables). Says "Nothing is being trained" or "Queue not seen yet: open the Barracks once" when applicable. Unverified in the game: hover Barracks/Shipyard cells while something trains.

### Fix: the game's confirmation bubbles (Yes / Cancel) could not be clicked (3.5.0-dev.128)
- Ronny's screenshot (Military > Occupied cities, "Do you really want to give up your occupied town?") showed buttons that did nothing. Cause: TNT set `pointer-events: none` on the game's bubble nodes (`BubbleTips.bubbleNode` / `infoNode`) for good, so its hover tooltips would not flicker; the game shows its confirmation bubbles in the same node. Now `none` is applied only while a hover tip (type 13) is shown and removed when it is hidden or when the game opens any other bubble. Unverified in the game: click Yes/Cancel on that dialog.

### Intelligence Center: island coordinates in donor rating and log (3.5.0-dev.127)
- Ronny: islands with the same name (two mines of one island) were not tellable apart. The Donor rating rows (player detail, per-island bars) and the log lines "on <island>" now show the island coordinates, like [31:5]. Log lines of older events take them from the player's stored towns/mines on that island (none shown if never recorded). Other places already had coordinates.

### Intelligence Center: the game's palm picture for vacation (3.5.0-dev.126)
- Ronny gave the game's own marker (`.city.vacation .city_state_icon`, `layout/icon-palm.png`, 16 px). The vacation palm in front of a player's name is now that picture instead of an emoji, and it confirms the island view's town class is `vacation`. The inactive picture is not known, so the "I" chip stays. Unverified in the game.

### Intelligence Center: vacation / inactive counts for the whole account (3.5.0-dev.125)
- Ronny: one town seen on vacation or inactive means the whole account is. The status is now per player: any town of his in that state marks him, and the newest sighting decides (a town on an island not opened since he came back no longer keeps him "away"). Tooltip no longer counts towns. Unverified in the game.

### Intelligence Center: vacation palm tree and inactive "I" (3.5.0-dev.124)
- Ronny: no extra badge. A player on vacation now has a palm tree in front of his name, an inactive player a small chip with a big "I" after it (frame, player detail). The dimming, the count in the Players title and the tooltip stay. Unverified in the game.

### Intelligence Center: players on vacation or inactive (3.5.0-dev.123)
- Ronny: show players who went inactive or on vacation in the Players frame. TNT already stores the status the island view sends for each town of a player; now a small badge "vacation" or "inactive" sits after the name in the player frame and the player detail, the frame is dimmed a little, and the Players frame title counts them ("2 on vacation, 1 inactive"). The tooltip says how many of his known towns are affected, when TNT saw the change (or "already so when first seen") and when it was last seen. The status only updates when an island with his towns is opened. The word the game sends is not recorded: matching is loose ("vac", "inact"); the dev report probe "players: town status" lists the real strings. Unverified in the game.

### Fix: next-level cost of a building waiting in the premium queue (3.5.0-dev.122)
- Ronny's screenshot of the Barracks view (lvl 34, queued to 35) shows "Needed for level 36" in the sidebar, so the game's cost box counts queued levels. TNT looked for level 35, found nothing and showed the dev.121 note. Now the next level is the queued level + 1 (city.buildQueue), so the stored cost of that box is used in the tooltip (and the shipping reserve). Unverified in the game: open the Barracks once, then hover.

### Building tooltip: say why no next-level cost is shown (3.5.0-dev.121)
- Ronny: the Barracks tooltip in the City Info Buildings table (Phuket, lvl 34, upgradable) had an empty body; he suspected the premium building queue. The cost table is empty whenever no cost is known for the next level: the building's own view was never opened and no other town has a sighting of that type and level (the queue itself does not matter, a queued level only moves the next level up by one). Now the tooltip shows a "Next level" note: "Cost of level N not seen yet: open this building once in the game", with "Waiting in the building queue (to level Q)" in front when the premium queue holds it. Unverified in the game.

### Army / Navy Transport cell: one normal bar per movement (3.5.0-dev.120)
- Ronny: the Transport cell of the Army / Navy table showed only one thin line, not a normal bar for each of the 2 movements. The cell strips were 3 px and a movement without a known departure got a plain grey track. Now each movement (up to 3) has its own 5 px race track under the number, same arithmetic as the tooltip: red = loading, green = journey done, striped = estimate, black line = now; a movement of unknown progress shows an empty track. The cell gets room for the bars. Unverified in the game.

### Fix: red "Copy report" bar lost its cause on page reload (3.5.0-dev.119)
- Ronny saw the report bar red, but the copied report said "problems (0)". The bar is red when TNT or the page logged a warning/error/uncaught error. The game reloads the whole page on world/island/city switches, which emptied the list, so the cause was gone. Problems are now kept in sessionStorage across reloads (Clear still empties them), and a probe or storage-size section that throws is reported inside the report instead of failing the copy.

### Spies abroad: occupied from land or sea (3.5.0-dev.118)
- Ronny asked whether he occupies each town from land or sea. The header town list says `occupiedCities` for both, so TNT reads it from his won battles at the town: a won sea battle = port (sea), a won land battle without loot = town (land), a land battle with loot is a pillage and does not count. Shown as "occupied by you (land)", "(sea)" or "(land + sea)". Derived, not read from the game's Occupied Cities / Occupied Ports tables (markup not recorded).

### Fix: broken pictures on town names (3.5.0-dev.117)
- Ronny: the new pictures in the Military window were broken. The picture address was built from the good's number (1-4) instead of its name (wine, marble, crystal, sulfur). Fixed.

### Luxury good picture before every town name TNT can place (3.5.0-dev.116)
- Ronny (nice to have): the Military window's Troop movements showed the picture only for one town per row (the first own town) and Occupied Cities/Ports had none. Now every town name in the Military window (`#militaryAdvisor`) gets the luxury good of its island: own towns, towns of other players (placed by the island of the General's list, the islands the game showed, and towns of followed players) and the Island column of Occupied Cities/Ports (island coordinates, with the Town column of that row). Trade Fleet rows in the Transport tooltip name the other town with its picture too. Towns on islands TNT has never seen stay without (no guess). New `src/shared/townGood.js` (test `townGood.test.mjs`). The Military window markup is not recorded: names are matched as exact text nodes, so a wrong container id would show nothing (unverified in game).

### Troop movements: whole journey time estimated for routes never timed (3.5.0-dev.115)
- Ronny: a new Herning to Ålborg army showed "after loading ~1m" with no journey, instead of the whole time. A route is only timed after one trip was seen leaving, so the first trip on any route had no journey time. Now a route / unit set that was never timed gets an ESTIMATE from the timed ones: the median seconds per unit of island distance (coordinates of the two islands), or the median time of the timed same-island trips. Loading movements show the whole time as "≈Xm" (loading plus estimated journey, hover text says estimate); a travelling movement with no known departure gets a striped estimated bar. The real time replaces the estimate as soon as the route is timed. If nothing was ever timed, the old "after loading" text stays. Assumed, not proven: time proportional to island distance and the same for all unit sets in the median (as for goods routes). Unverified in the game.

### Spies abroad: probes for occupied towns (3.5.0-dev.113)
- The dev.111 report shows the stored rows (owner empty), not the table after the lookup. New probes "spies: table as shown (after lookup)" and "spies: battles at occupied towns" show what the table resolves and what the battle fallback sees.
### Movement tooltips are built when hovered (3.5.0-dev.114)
- The Transport / troop movement cell tooltips were built when the table was drawn, so their rows and progress bars showed the data and the time of that moment (a possible reason for the wrong row order in the Army table, not proven; the dev.111 report was taken when the movements had already arrived, so it showed nothing). Now they are built when the mouse enters the cell. The dev report probe "troops: tooltip row order" also records the last tooltip built (rows as town:soldiers/war ships, line count). Unverified in the game.

### Troop movements tooltip order in the Army table: probe (3.5.0-dev.111)
- Ronny: the Navy table's tooltip is right (Army above, a line, Navy lowest) but the Army table's tooltip shows Army first, Navy below and no line (it should be Navy above, a line, Army lowest). The code (incomingBlock in cellTips.js) sorts by kind with the hovered table's kind last and a line above it, and a test of it with the real moves from the dev report gives the right order for both tables, so the cause is not found yet. dev.111 only adds the dev report probe "troops: tooltip row order" (rows, kinds and line count the code builds for each target town). Unverified: the cause.

### Troop movements tooltip: loading shown as loading, bars for unseen departures (3.5.0-dev.110)
- Ronny sent an army Odense to Herning: the Herning tooltip showed "~1m" and no progress, then (after the number "corrected") a bar for the army but never for the navy movement. Cause 1: a deployment is first *loading*; the General's list gives the end of loading, and TNT showed that countdown as if it were the arrival (journey time of the route unknown). The list is read again 3 s after loading ends, which then gave the real arrival. Now a loading movement shows "after loading ~Xm" with a red loading part and a faint green journey part (the real journey once known). Cause 2: the game's list has no start time, so a bar needs the departure; the fleet "Svendborg to Herning" was not seen leaving and its route/ship set was never timed. Now such a movement gets a striped bar that counts from the first sight (title says the real trip is longer); a timed one keeps the solid bar.
- Unverified: whether the striped bar is accepted by Ronny; the journey of the navy stays unknown until a fleet is seen leaving on that route.

### Spies abroad: occupied towns belong to their owner (3.5.0-dev.109)
- Ronny corrected dev.108: Pacifica and Vulcan are towns HE occupies, the owner is still Star Fleet. dev.108 wrongly showed him as owner. Now an occupied town keeps its foreign owner, looked up by town id (island on screen, player records, then the opponent in the battles at that town) and is marked "occupied by you".

### Spies abroad: owner of occupied towns (3.5.0-dev.108)
- Ronny: Pacifica and Vulcan (his own towns, occupied by an enemy, red in the game's town list) showed "?" as owner and no coordinates in "Spies abroad". Cause: the table took owner and coordinates only from the Hideout list; the spy mission window knows only the town name and overwrote what the Hideout had told, and an occupied town is not a plain own town in the header list. Now each target town is looked up by its id: header town list (name, coordinates, relationship), island on screen, stored player records. Your own occupied town shows you as owner plus a red "occupied" note. The mission window no longer wipes owner or coordinates. Dev report probes: "spies: towns by relationship", "spies: targets". The relationship value "occupiedCities" is assumed (unconfirmed until the report is read).

### Luxury icon in front of towns and islands in the Intelligence Center (3.5.0-dev.114)
- Ronny: the island's luxury good icon now also stands before the town in a battle's title and in "Attacker/Defender ... from <town>" (own towns and towns of tracked players are found by name), before towns and islands in a player's town list and in the donation table, and in the title of an island page. Places where the island is not stored yet get no icon. Unverified in the game.

### Battle report: both sides per round, with morale bars (3.5.0-dev.107)
- Ronny: TNT's battle report showed only the attacker's units and morale per round, the game shows both sides. The detailed report is now read for the defender too (units, losses, morale; attacker is the first row of the page, defender the second) and the "Rounds" block shows one row per side: name, units with losses, and a morale bar. Unverified in the game: the defender's markup is assumed to match the attacker's (`td.militarySize`, `td.morale`), not recorded. Rounds already stored get the defender after the report is opened again. Still missing: the "Current events" log and the converter's points.

### Second deployment missing from the table (3.5.0-dev.106)
- Ronny sent 601 units from Kværndrup to Svendborg and then to Odense: both are in the General's list (his dev.105 report, parsed with the real reply: both are read correctly, type "fleet" with transport ships and `army` units), but the Army table showed only Svendborg. The table was only redrawn after a read of the list when a count changed (the departure booking), so a move added to the stored list stayed invisible until some other update redrew it. The table is now redrawn after every read of the General's list. Unverified in the game; if Odense is still missing after this, the dev report will show it.

### Deployment refused: say why (3.5.0-dev.105)
- Ronny's dev.104 report: a second send from Svendborg said only "deployment view not readable". Svendborg had no units left (its table cell was still the old 90, the stored counts are only corrected when "Troops in town" is opened). The message now shows the game's own text when the reply has one, and the dev report entry lists the views, the tail of the reply and that text. Cause not proven (reply head had no form).

### Troop count doubled and loading deployments booked at once (3.5.0-dev.104)
- Ronny (s62, 2026-12-26): the Army table said 180 Gyrocopters in Svendborg but only 90 existed (the send was capped at 90 by the game's form), and the sent 90 were added to Kværndrup immediately while the Trade Fleet said 11m22s to go.
- Double count: a finished batch was booked twice, once by the Barracks queue (dev.86) and once by the Mayor's Town News (dev.61). Both now write `city.productionAt` (army / fleet) and the second source skips what the first has booked, in either order.
- Loading deployments: while the General's list says "(loading)" (missionState 1) its time is the end of loading, not the arrival. TNT now marks such a move `loading`, never books it as arrived, adds the learned journey time to the shown arrival when the route is known, reads the list again 3 s after loading ends, and then learns the journey time of the route (time left + time since loading ended). Before, the loading time was wrongly stored as journey time of the route.
- Not explained for sure: the green "+30" next to 120 in Kværndrup's Gyrocopter cell. Most likely 30 units still in training in its Barracks queue (the cell adds the queue, shown only when the Barracks was opened); the dev report entry "troops: moves and ledger" now says per move whether it is loading. Unverified in the game.

### Happiness icon from the Cheers! reply (3.5.0-dev.102)
- The reply of saving the wine carries the new smiley as template data (`citySatisfaction` class, proven 2026-12-26 report). TNT now reads it from there, so the happiness icon follows at once without reading the window.

### Happiness icon after saving wine (3.5.0-dev.101)
- After Cheers! the Tavern window's own smiley is read (searched near the "Satisfied citizens" figure, markup not recorded) and used for the happiness icon in the table, instead of a guess from neighbouring towns. The dev report gets "tavern: smiley after wine change" with the markup around it.

### Movement frame on the unit cells (3.5.0-dev.100)
- A unit cell with units on their way (green +N) shows the troop movements frame (and the production frame when units are also in training) instead of the plain browser text.

### Production frame on the unit cells (3.5.0-dev.99)
- Hovering a unit cell that has units in training (also when none are stationed yet) shows the production frame instead of the plain browser text.

### Army and Navy production frames (3.5.0-dev.98)
- The town tooltip and the Army / Navy unit tooltips get an "Army production" and a "Navy production" frame: one row per training batch with unit pictures, progress, time left and clock time done, plus the time until everything is done. Source: the Barracks / Shipyard queue TNT stored (Shipyard markup not recorded).

### One strip per troop movement in the Transport cell (3.5.0-dev.97)
- The Army/Navy Transport cell draws one thin strip for each movement on its way (up to 5, soonest at the bottom); a pale grey strip while the start of a journey is not known.

### Troop bars respect the slowest unit (3.5.0-dev.96)
- Learned journey times are kept per route and per set of unit or ship types. A mixed fleet with no exact record uses the slowest of its known single types.

### Troop movement bars for older movements (3.5.0-dev.95)
- The General's list has no start time or progress (raw entries recorded: only the arrival time). TNT now learns the journey time of a route (from, to, soldiers or ships) from each movement it sees leave, and uses it to draw the bar for other movements on the same route (start = arrival minus journey time). It is an estimate: ship speed differs per type.

### Probe: raw movement entries (3.5.0-dev.94)
- Dev report entry "troops: raw movement entries" with the first two events of the General's list as the game sends them, to look for a start time or progress field (the list shows a % column for some rows).

### Progress bar in the troop movements tooltip (3.5.0-dev.93)
- The Troop movements rows (Army/Navy Transport cell, town tooltip) get the time bar like the goods transports: green = way done, black line = now. Only for movements whose departure is known (sent while TNT watched, see dev.90); older ones keep the plain time.

### Arriving units in green, units in training in red (3.5.0-dev.91)
- The Military and Navy count columns of the City table get the same small numbers (green arriving, red in training, Total row too).
- Army and Navy cells show a small green +N for soldiers or war ships of yours on their way to that town (from the General's list), and a red +N for units in training. Both also in the Total row.

### Progress strip for troop and ship movements (3.5.0-dev.90)
- The Transport column of the Army and Navy tables gets the same strip as the Resources table (green = done, thin line at the end) for the soonest movement. The departure is known only for movements that TNT or the game's own dialog sent a moment before the General's list was read; older movements have no strip (the game's list gives no start time).

### Fleet deployment: the form is found (3.5.0-dev.89)
- Sending war ships from the Navy table failed with "deployment view not readable": the game names that view "deploymentFleet", TNT looked only for "deployment". Both are accepted now. The fleet form's real markup (slider and field names) is still not recorded: if it has no sliders TNT reports it in the dev report ("troops: deployment form without sliders").

### Player figures: the highscore we read wins over online data (3.5.0-dev.88)
- A player frame and graph used the online data series alone, which is read about once a day (Military showed 11,475 while the highscore table showed 13,014). Now the highscore readings of TNT are used wherever they exist; the online points only fill the time before our first reading of that figure (Ronny's rule).

### Finished training joins the table (3.5.0-dev.86)
- When a batch in training is done, its units are added to the town's army or fleet count (once), instead of just disappearing from the "+N". A real read of the town (Town Hall, Troops in town) replaces the count as before.

### Training: +N floats left and has a total (3.5.0-dev.85)
- The green "+N" of units in training now sits at the left of the cell, and the Total row shows the sum of units in training per unit type.

### Training strip: second read of the queue (3.5.0-dev.84)
- The dev.83 report showed the running batch stored without a start time: the game sets the width of its progress bar a moment after the Barracks opens, so the first read (0.9 s) saw no width. The queue is now read again after 3.5 s; the second read, which has the progress, is saved.

### Training strip: stored batches without a start are read again (3.5.0-dev.83)
- dev.82 showed no strip in Ronny's screenshot: the Barracks was read again within seconds of the dev.81 read, the queue looked the same, so nothing was saved and the stored batch kept having no start time. A batch without a start now counts as different and is saved. The report probe "training queue: side box" now finds the box by its title link.

### Progress strip under the units in training (3.5.0-dev.82)
- The "+45" cells in the Army and Navy tables get a thin strip at the bottom like the Transport column: green for the part of the batch that is done, a 1 px line at its end. The start comes from the game's own progress bar of the running batch (`#unitBuildProgress` width %, proven) together with the time left; a queued batch starts when the one before it ends. The strip moves when the table is drawn again (not every second).

### Units in training shown in the Army and Navy cells (3.5.0-dev.81)
- When you open a Barracks or Shipyard TNT reads the side box "Construction queue" (markup from Ronny's report: `#unitConstructionList`, one `unitConstructionBlock` per batch, unit class `sNNN` and `unitcounttextlabel`) and stores per town the batches with their end time (`storage.training`). The Army and Navy cells show small green "+45" under the count while a batch is not done (hover: how long until the first batch is done). It disappears when the time is up; the real count comes with the next read of the troops or the Mayor's news. Ships: the Shipyard box is assumed to look the same (not seen). Nothing is read until you open the building, so a town you have not opened shows nothing. The time of a batch in the queue ("In Queue - 1h 3m") is assumed to be the time until that batch is done.

### Units in training: probe first (3.5.0-dev.80)
- Ronny wants the Army and Navy tables to show units that are being trained (small writing in the cell). The queue markup of the Barracks and Shipyard (the side box "Construction queue" with unit picture, count and time left) is not recorded, so the report now has "training queue: side box" and the views "barracks" and "shipyard". No visible change yet.

### Happiness smiley follows the number (3.5.0-dev.79)
- After the wine is changed in the Tavern TNT moves the satisfaction figure at once but the smiley kept the old word (Ronny's screenshot: 30 and 50 with the euphoric face). The smiley now follows the figure: it takes the word of the town whose game-given figure is nearest (the game's limits are not known to us). The next Town Hall visit gives the exact figure and word again. Not seen in the game yet.

### Mine tooltip: right total and a fixed bonus list (3.5.0-dev.78)
- World and Event bonus are a base multiplier the game folds into Basic Production (902 workers x 1.85 = 1,668.7 = the Stonemason's Basic Production; total 1,668.70 x (1 + 10 % + 89 % + 64 %) = 4,388.68 = the real 4,389/h). The tooltip used to add everything ("+248 %"); it now shows "Base x1.85, then added" and +387 % (x4.87). The list always shows every bonus (World, Event, Premium, Cinetheater, Helios Tower, the building, Gods), zeros in grey, so the rows do not jump. What the Event bonus is is not shown by the game (my guess: a server event).

### Cinetheatre bonus end read from the Town News (3.5.0-dev.77, account-wide)
- Ronny's screenshot: the Mayor's Town News says "You have activated a bonus in the Cinetheater: Building material production + 10 % for 12 hrs" (and Luxury Resource Bonus). TNT reads those rows when the Mayor is open, stores per kind the start, percent and end (start + hours, `storage.adVideo.wood|tradegood`; the bonus is for the whole account, not per town, Ronny 2026-12-25) and the mine tooltip shows "Cinetheater (ends in 9h 40m)". This needs no mine screen visit. The row's town link is assumed to be like the other Town News rows (markup not recorded); the report entry "cinetheatre: bonuses from town news" shows what was read. Not seen in the game yet.

### Cinetheatre bonus: when it ends (3.5.0-dev.75)
- Ronny: store the Cinetheatre bonus so you know when it runs out. The mine screen already gives the end time (`videoOfferCountdown.enddate`, stored per mine as `motivationEnd`); the mine tooltip now shows "Cinetheater (ends in 3h 10m)" on that bonus while it runs. Only known for a mine whose screen was opened after the video. The Cinema view is added to the dev report ("view: cinema") to see whether it states the end time itself, so it can be stored without opening the mine screen. Not seen in the game yet.

### Happiness tooltip like the game's Satisfaction chart (3.5.0-dev.74)
- Ronny liked the game's chart. The Happiness tooltip now shows stacked bars on one scale: Basic (base, research, capital, government), Wine (tavern, wine), Culture (museum, cultural treaties), then the deduction (the population takes away what the bonuses give minus the satisfaction), and the satisfaction total. Segments carry their value, wider ones their name too. Colours are ours, not the game's pictures (no pictures known for these). Not seen in the game yet.

### Population tooltip: "No temple" (3.5.0-dev.73)
- Ronny: in a town without a Temple the Priests row of the jobs table says "No temple" instead of 0 and 0%. Uses the stored buildings of the town; a town whose buildings are not known yet is unchanged. Not seen in the game yet.

### Housing bar no longer says 100% when not full (3.5.0-dev.71, Population tooltip too in dev.72)
- Ronny: "Housing 100% full" with 4,778 / 4,800. Above 99% the bar now shows one decimal (99.5%) and says 100% only when the town is really full.

### Troop movements tooltip: soldiers and ships separated (3.5.0-dev.69, rows regrouped in dev.70)
- dev.70: Ronny's screenshot showed soldiers and ships are separate moves (separate rows), so the rows are now grouped: moves of the other kind first, a line, then the moves of the hovered table (Army or Navy) at the bottom.
- Ronny: when one move carries both soldiers and war ships, they are now on two lines with a line between. The kind of the table you hover (Army or Navy) is on the bottom line. Not seen in the game yet.

### Army table drops when troops leave, not when they arrive (3.5.0-dev.68)
- Ronny sent 20 units with the game's own dialog and Odense still showed them until arrival. A move first seen on the General's list now takes its units off the origin town at once (when that town's troops were read before). The target still gets them at arrival. TNT's own quick send is unchanged (it already drops the origin itself). Not tried in the game yet.

### Quick send: click the total cell to select a whole town (3.5.0-dev.67)
- Ronny: a click on the total (Σ) cell of an Army or Navy row selects every unit type at home in that town; a second click unselects them; Ctrl adds to the selection. The total cell is lit while all its units are selected. Not tried in the game yet.

### Dev report: troop moves and ledger (3.5.0-dev.66)
- Ronny's dev.65 report: only 2 of the 5 arrivals at Odense were booked and the Transport column still showed one shipment. New report entry "troops: moves and ledger" lists the General's list events (from, to, units, arrival, done) and Odense's stored count, to see which arrivals never reached the ledger. No behaviour change.

### Quick send: retry the deployment view, no double booking (3.5.0-dev.65)
- Real quick send worked (Ronny, 2026-12-25: five towns, 20 Steam Giants each, \"Troop movements\" tooltip shows 5 shipments). Two towns in a row said \"deployment view not readable\": the view read is now tried up to 3 times with the fresh token, and the report entry \"troops: deployment view not readable\" keeps the start of the reply. The sending town is marked as read after the move left, so the arrival booking does not subtract the units a second time.

### Town News read reports every outcome (3.5.0-dev.64)
- The dev.63 report had no Town News entry at all, so the read stopped silently. It now reads inside #tradeAdvisor (else #mainview), retries twice, and the report entry "troops: town news read" says what happened (no rows, no clock, error, or the per row decisions).

### Dev report: why a Town News row was or was not booked (3.5.0-dev.63)
- Ronny: Kerteminde and Esbjerg (15:40) were not added to the Army table. The report entry "troops: town news decisions" now says per row: booked, already handled, troops read after it, town unknown, or event in the future.

### Quick send of troops from the Army and Navy tables (3.5.0-dev.62)
- Ronny: move troops like resources, but with clicks. Left click a unit cell selects it (green), Ctrl+click adds more cells, a click on a town name sends everything selected there at once as "Deploy" (the game's Station army), as many as are at home. Right click gives the menu: select this cell / this unit in every town / everything in this town, deploy all or half to a town, "Choose amounts and deploy..." (small dialog), clear selection.
- Sends the game's own request (recorded 2026-12-25). Dry run is ON (Options > Shipping > "Troop quick send: dry run"): it shows what would go and sends nothing. Not tried in the game: the source town other than the one on screen is a guess modelled on the goods transport. "Defend" is not offered yet (its request is not recorded). Booked in the table at once.

### Army table follows finished unit production from the Mayor (3.5.0-dev.61)
- Ronny: the Mayor's Town News is a good place to collect what happens. When the Town News is open, rows \"Unit production has been completed in the following building: Barracks\" with their unit pictures and counts are booked into the Army table of that town, once per row, and only when the town's troops were read before the production finished (a later read already counts them). The row time is the game's server time; TNT takes the time zone from the game's top bar clock. New src/shared/townNews.js. Ship rows (Shipyard) are assumed to look the same: markup not recorded. Unverified in the game.

### Dev report: Mayor Town News rows (3.5.0-dev.60)
- Ronny: the Mayor's Town News could feed the tables (troops first updated when he opened Troops in town). The Town News row markup (\"Unit production has been completed ... Barracks\" with unit pictures and counts) is not recorded, so the dev report has a probe \"mayor: town news rows\". Nothing is booked from the news yet.

### Mines tooltips: island list in the game's order of goods (3.5.0-dev.59)
- Ronny: the table of islands follows the same order as the bar (wine, marble, crystal glass, sulfur; biggest first inside a good).

### Mines tooltips: crystal part visible, goods in the game's order (3.5.0-dev.58)
- Ronny: the crystal island was missing in the Saw mills bar. Cause: the part widths were rounded up and added to over 100 %, so the last part wrapped to a hidden second line (tipFormat segBar, any bar with several parts could do it). Widths are rounded down now. The parts follow the game's order of goods (wine, marble, crystal glass, sulfur); islands of the same good are dealt out in rounds so they are not next to each other.

### Mines tooltips: islands coloured by their luxury good, no legend (3.5.0-dev.57)
- Ronny: no legend squares; each island's part of the bar has the colour of that island's luxury good (also in the Saw mills tooltip). Islands of the same good are kept apart in the bar where possible (the table keeps its order).

### Saw mills tooltip back to island colours (3.5.0-dev.56)
- Ronny: with one wood colour the mines can not be told apart. The Saw mills bar and table use the island colours and squares again (dev.55 undone); the Luxury mines tooltip keeps the resource colours.

### Saw mills tooltip: bar in the wood colour (3.5.0-dev.55)
- Ronny: same for the wood mines. The bar is wood brown and the colour squares are gone (islands in the bar are not told apart, the table lists them).

### Luxury mines tooltip: bar in resource colours (3.5.0-dev.54)
- Ronny: the production bar of the Luxury mines tooltip uses the colours of the resources (wine, marble, crystal glass, sulfur), so the colour squares of the table are gone. Saw mills (all wood) keep their island colours and squares. Two islands with the same resource share a colour.

### Status buttons of a player are chips (3.5.0-dev.53)
- Ronny: ? / friend / neutral / enemy on the player page use the same chips as elsewhere. The chosen status is filled with its colour, bold, with a tick; the others are pale.

### Transport column bars are race tracks (3.5.0-dev.52)
- Ronny: the mini bars of the Transport column look like the race track of the Transport frame. Each transport draws its whole way (red = loading, goods colour = journey) with a black 2 px line where it is now, instead of only the part done. Unverified in the game.

### Army and Navy tables follow arriving troops (3.5.0-dev.51)
- Ronny: the table must update when troops arrive. The counts per town only change when a town's troops view is read, so an own move from the General's list that has arrived is now booked: the target town gets the units, the origin loses them (checked every 10 s and before the list is replaced). A town whose troops were read after the move is left alone; a later read replaces the booked numbers. New src/shared/troopLedger.js, storage troopLedger, dev report entry \"troops: arrivals booked\". Units are matched by the game's class name (Spartans and transports are not counted). Unverified in the game; hostile moves and moves the General's list did not show are not booked.

### Army and Navy Transport column reads the General only (3.5.0-dev.50)
- Ronny: troop movements are in the Military Advisor. The Trade Fleet's troop rows showed 9,370 for a move of 793 soldiers, so the Army/Navy Transport column and its Troop movements tooltip now use only the General's Troop movements (soldiers and war ships by unit type).

### Army and Navy Transport tooltip shows troops only (3.5.0-dev.49)
- Ronny: the tooltip of the Transport column in the Army and Navy tables also listed goods shipments. It now shows only the troops on their way, in a frame \"Troop movements\" (own tooltip key troopMoves). The Resources and Buildings tables keep the full Transport frame.

### Transport column in the Army and Navy tables (3.5.0-dev.48)
- Ronny: the same Transport column as for goods. The Army table shows the soldiers on their way to each town, the Navy table the war ships, with the time to the next arrival and the Transport frame as tooltip. Data: troop transports of the Trade Fleet view plus the General's Troop movements (own, not hostile). Only while something is coming (option \"Transport only while something is coming\"), own tick box in Options > City > Army and Navy tables (cityShowTransportMilitary, default on). No progress strips yet: the journey time of troop moves is not known. Unverified in the game: the troop markup of the Trade Fleet is not recorded, deployments were confirmed in dev.189 only.

### Intelligence Center: change log lines say what and where (3.5.0-dev.47)
- Ronny: the Changes list of a player was vague. "+5,118 points" is now "Total score +5,118 (now ...)". Town lines start with "Town <name>" and end with "on <island>" (level, status, plague, lost, new; building changes are named too: "Town X: Warehouse level 34 \u2192 35 on <island>"); older lines take the island from the player's stored town of that id. Alliance lines say "Alliance changed A \u2192 B" or "first seen"; donation lines say "on <island>". Unverified in the game.

### Options > City: Hide finished columns back to a list, sub ticks indented (3.5.0-dev.46)
- Ronny did not like the side-by-side ticks: the five column ticks are plain rows again under "Hide finished columns", indented, and dimmed and locked while the master box is off. Unverified in the game.

### Options > City: Hide finished columns as one group (3.5.0-dev.45)
- Ronny: the Resource table frame still said to drag, and the Hide finished columns ticks stood in a list. The title is now just "Resource table". The five column ticks sit side by side under "Hide finished columns" and are dimmed and locked while it is off. Unverified in the game (the game restyles checkboxes, so the dimming listens to clicks next to the master box).

### Options > City: the overview switch spans the dialog (3.5.0-dev.44)
- Ronny: "Show TNT overview" now sits on its own line across the whole dialog, above the two columns. Unverified in the game.

### Options > City rearranged (3.5.0-dev.43)
- Ronny: "Show TNT overview" is the first option, outside any frame. The old Overview panel frame is now "Resource table" (the column tick boxes). New frame "Resource table features": "Hide finished columns" plus one tick box for each column it can hide (Population, Citizens, Gold per hour, Scientists, Happiness; settings cityHideFinished<Column>, default on) and "Transport only while something is coming" (cityTransportOnlyWhenComing, default on; off = Transport columns always shown). New frame "Buildings table" with the Transport columns tick box (moved from Tables). Changed on purpose: the Happiness auto-hide of dev.33 now also needs "Hide finished columns" to be on, like the other columns. The Buildings table has no other options yet, so its frame holds only Transport. Unverified in the game.

### Options: no drag in the Overview panel list (3.5.0-dev.42)
- Ronny: the columns can be dragged in the table, so the Options list only keeps the tick boxes. The drag rows, the grip marks and the order saving on Save are gone from Options > City (the order set by dragging the table headers is untouched and is no longer rewritten on Save). Unverified in the game.

### Transport columns in the Buildings table (3.5.0-dev.41)
- Ronny: choose in Options whether Transport shows in the Resources and the Buildings table. The Resources table already had the tick box (City tab, Resources table list); the Buildings table now gets the same merchant ship / freighter columns as its last columns (same strips, times and tooltip), with its own tick box "Transport in the Buildings table" (Options > City > Tables, setting cityShowTransportBuildings, default on). They only show while something is coming and are left out while the Buildings table is in config mode. The shared code moved into transportInfo / transportCells. Unverified in the game.

### Scientists: read the Scientists figure of the Academy window too (3.5.0-dev.40)
- dev.38 report (s62): after Confirm the stored count stayed 241 while the game showed 154; the number field read of dev.37 did not store anything and the reason is not visible. dev.40 reads `#valueWorkers` (the Scientists figure that the game updates after a save, 154 in the report) first and the number field second, also fires after every Academy reply, and writes `academy: confirm click` / `academy: confirm read` into the dev report (town, field, figure, result). Unverified in the game.

### Scientists follow the Academy save reply (3.5.0-dev.39)
- Real request recorded 2026-12-25 (dev.38 report, s62): Confirm sends `POST index.php` with `action=IslandScreen&function=workerPlan&screen=academy&position=5&cityId=..&s=<scientists>&templateView=academy`. The reply has updateGlobalData (header with new scientistsUpkeep and income), updateViewScriptData [], updateTemplateData (js_AcademySlider, valueCitizens, valueWorkers, valueWorkCosts, tooltips) and provideFeedback {location:5,text:'',type:10} (type 10 = the green check). No changeView, so TNT now reads the Academy slider template of any reply, not only of the view. The click handler from dev.37 stays as a backup. Unverified in the game: whether ini_value in the save reply's template is the new number (the probe 'academy' shows `raw` of the last read).

### Dev report: the game's own requests (3.5.0-dev.38)
- New probe "requests" lists the last 12 XHR calls the game makes (URL, form body, start of the reply, tokens masked), so a click like Academy Confirm shows what it sends and gets back. Dev builds only. Unverified: if the script cannot reach the page's XMLHttpRequest the probe says so.

### Scientists column updates when Confirm is clicked in the Academy (3.5.0-dev.37)
- Ronny: after Confirm the game shows a green check but the table kept the old scientist count. TNT now reads the number field of the Academy window 0.8 s and 2.5 s after a click on Confirm and stores it for that town (the save reply's markup is not recorded, so the click is the trigger). Unverified in the game.

### Fixed: view buttons now expand a minimized panel (3.5.0-dev.36)
- Ronny: the buttons in the City cell (Show buildings etc.) could be hovered while the panel was minimized, so the previewed table did not show. Hovering the view buttons or the other panel controls now expands the panel first, and the quick preview also expands it. Unverified in the game.

### Scientists column follows the Academy view (3.5.0-dev.34, key fixed in dev.35)
- Ronny: the Scientists column did not change after setting the slider in the Academy. The Academy view's slider template (js_AcademySlider) is now also read for the current value, and it replaces the Town Hall figure when it is newer. The real slider template was recorded 2026-12-25 from Ronny's report (slider.ini_value and callback_data.startScientists carry the current number), so dev.35 reads those keys; dev.34 guessed other names and found nothing. If it still does not move, click "Copy report for Claude" with the Academy open: the probe "academy: scientists slider and view" now lists the stored Academy record with the slider template start (`raw`).

### Happiness column hides itself while all is well (3.5.0-dev.33)
- Ronny: hide the Happiness column with the other auto-hiding columns when all towns are positive and below 90. It now hides when every town has a known figure above 0 and below 90; one unknown, negative or 90+ town brings it back. Config mode always shows it. My reading of "in + and <90" is a guess; no on/off option yet.

### Fixed: big minus happiness after clicking through the Tavern of many towns (3.5.0-dev.32)
- Ronny updated every Tavern in a row and some towns (København on s62, Chonburi, Laem Chabang and Pak Chong on s63) ended with "wine served 0" stored while the game's header said 236 or 254, so the Happiness column showed about -2,259 until the next read. The Tavern window is read 1.2 s and 3.5 s after the view arrives; when the next town had already been opened the window was another town's or half drawn. The read now only counts for the town it was planned for, and a 0 while the header still shows wine in use is ignored (except right after Cheers!). Cause is from the report probe "wine: header vs tavern"; the fix is unverified in the game.

### Fixed: build queue arrow on buildings that are not waiting (3.5.0-dev.31)
- Ronny saw the queue arrow in Rayong where nothing was queued. The stored queue of a town is only refreshed while its Construction List box is on screen, so an old entry stayed. An entry now only counts while its level is above the building's current level. New dev report probe "building queue: stored per city" (entries, age, level now vs queued) to find the real cause if it still shows.

### Changed: luxury icon on the "Sent from" towns too (3.5.0-dev.30)
- In Spies abroad the own towns in the Sent from column show the luxury icon of their island (from the stored town's island coordinates).

### Changed: luxury icon in Spies abroad (3.5.0-dev.29)
- The Town column of the Spies abroad table shows the luxury icon of the island the town is on (from the stored island data, found by its coordinates).

### Changed: luxury icon only, also in the battle lists (3.5.0-dev.28)
- Island names show only the luxury good icon (all islands have wood). The Town column of the battle lists (Latest battles and the Battles page) shows the luxury icon of the island the battle was on, found by its coordinates in the stored island data.

### Changed: resource icons on island names (3.5.0-dev.27)
- The island frames and the island dashboard title show the wood icon and the luxury good icon of the island in front of the name (only for mines TNT has seen).

### Fixed: a fully read player still counted as waiting (3.5.0-dev.26)
- Seen in the dev.25 report from s62 (Dragon Lord: all lists read, last read stamp 886 min old): a player whose lists were all read but whose run did not end properly never got his read stamp, and the reader never picked him again because nothing was due. He is now stamped with the time of his newest list.

### Changed: failed highscore players wait 10 minutes, not an hour (3.5.0-dev.25)
- A player whose lists fail twice in a row is tried again after 10 minutes (was 1 hour). The Status box shows the remaining time.

### Fixed: Highscore reader stuck at N-1 / N (3.5.0-dev.24)
- Cause (proven in the dev.23 reports from three accounts): a player with no points in several categories in a row (for example no army, trade or research score) got an answer from the game with the list page but no row for him. The reader counted that as a failed list, and after 3 in a row it gave the player up and skipped him for an hour, forever. Now an answered list without the player counts as "not on this list" and the scan goes on.

### Changed: Highscore status says who is waiting and why (3.5.0-dev.23)
- The Status box now lists the players the automatic highscore reader has not finished ("waiting: Crispy (lists failed, tries again in 41 min)") instead of only "next in about 0 min". A player whose lists fail twice in a row is skipped for an hour, which can make "11 / 12" look stuck. New dev report probe "highscore: per player" (read age, last try, due categories).

### Changed: Total column in the dashboard graph legend (3.5.0-dev.21)
- The legend of the Intelligence Center dashboard graph has the Total column (latest reading, sortable) like the graph page.

### Changed: no dark track behind the transport strips (3.5.0-dev.20)
- The darker (and pale red) background of the part still to go is gone; a 1 px dark gray vertical line marks the end of the coloured part, where the transport is now.

### Changed: the whole journey is always shown, also on routes not timed yet (3.5.0-dev.19)
- A route that TNT has not timed yet gets an estimated journey time from the island distance (island coordinates of the two towns) and the routes it has timed. With it the Transport frame and the Transport cells show the whole way from the start (loading in red, journey in the goods colour) and the arrival time of a loading transport includes the journey ("after loading ~5m" is gone unless the island of a town is not known). The estimate is replaced by the real time as soon as the route is timed. The hatched strip is gone; a route that cannot be estimated gets a paler goods-colour strip.

### Changed: Transport strip is one bar for loading + journey (3.5.0-dev.18)
- Each strip now shows the whole way like the race track in the Transport frame: red part = loading, then the goods colour for the journey. The part done is solid, the rest is paler. A route whose journey time is not learned yet is still hatched in the goods colour (that is "unknown", not "loading").

### Changed: unknown-progress strips are hatched (3.5.0-dev.16)
- The strip of a transport whose route time is not learned yet is hatched (diagonal stripes in the goods colour) instead of a solid faded bar, which looked like 100 % done.

### Reverted: journey times per pair of towns again (3.5.0-dev.17)
- dev.14 kept journey times per ship class, which wiped the learned times and the strips with them; reverted, the old learned times work again. The 6 h reported for a merchant ship with fast engines is NOT explained yet (needs the dev report).

### Fixed: Transport strips show again while a route is not learned (3.5.0-dev.15)
- A transport whose route time is not known yet now gets a strip in the colour of its goods (hatched since dev.16) (it is on its way, how far is not known); it turns into a progress strip as soon as the route is learned.

### Fixed: Transport strips show again while a route is not learned (3.5.0-dev.15)
- After dev.14 forgot the old journey times, cells had no strips until each route was learned again. A transport whose route time is not known yet now gets a strip in the colour of its goods (hatched since dev.16) (it is on its way, how far is not known); it turns into a progress strip as soon as the route is learned.

### Fixed: arrival time of merchant ships was taken from freighters (3.5.0-dev.14)
- The learned journey time of a route is now kept per ship class (freighters, merchant ships) as well as per pair of towns. Before, a trip learned from a slow freighter gave a merchant ship on the same route a wrong arrival (6 h instead of minutes). Times learned before this build are not used any more; each route is learned again from the next transport sent or loading (until then a loading transport shows "after loading").

### Changed: sulfur strips yellow (3.5.0-dev.13)
- The sulfur colour of the Transport strips is a sulphur yellow (#e8cf1c) instead of orange.

### Changed: dashboard graph period buttons on the View line (3.5.0-dev.12)
- The Period buttons sit at the right end of the View line instead of a row of their own.

### Added: period buttons on the Intelligence Center graph (3.5.0-dev.11)
- The dashboard graph has a Period row (7, 14, 30, 90 days, All) under the statistic buttons, so the time scale can be set without opening the graph page. It is the same setting as the graph page's Period (and the title says "last N days" or "all we have"). The dashboard graph used to be fixed at 30 days.

### Changed: Transport columns only while shipments are active (3.5.0-dev.10)
- The merchant ship column and the freighter column each show only while some town has ships of that kind on their way; the group header shrinks to fit and goes when neither has any. Config mode still shows both.

### Changed: Transport strips are always 1/5 of the cell (3.5.0-dev.9)
- A strip is exactly 1/5 of the cell height, so one transport no longer fills the whole cell; the strips start at the top and the rest stays empty. The number and time have an explicit black colour.

### Changed: Transport cell text black again (3.5.0-dev.8)
- The number and the time in the Transport cells are plain black (no white outline), as before dev.7.

### Changed: Transport cell shows the time to the next arrival, white number (3.5.0-dev.7)
- Each Transport cell now shows the time until the next transport of that kind arrives (small, left; loading time counts with the route's journey time when known) and the number of ships (right). Both are white with a dark outline on the coloured strips, the unfilled part of a strip is darker, and the columns are 70 px wide.

### Changed: Transport strips in the colour of the goods (3.5.0-dev.6)
- Each strip is coloured by what the transport carries: brown wood, purple wine, gray marble, blue crystal, orange sulfur (the goods it carries most of when mixed).

### Changed: Transport strips fill the whole cell (3.5.0-dev.5)
- The stacked strips touch each other and the cell edges (no gap above, between or below); together they fill the cell height, each strip taking an equal share.

### Changed: Transport cell shows one stacked strip per transport (3.5.0-dev.4)
- Replaces the vertical lines of dev.3: up to 5 thin horizontal progress strips are stacked in the cell (soonest on top), each green up to the way that transport has done; the ship number stays on top.

### Changed: Transport columns same width, progress bar background (3.5.0-dev.2)
- Both Transport columns are 46 px wide. A cell's background is a green progress bar of the next transport of that kind (merchant ship or freighter) coming to the town: loading plus journey, same figures as the race track in the Transport frame. No bar while the journey time of the route is not learned yet.

### Added: Transport column in the Resources table (3.5.0-dev.1)
- New column group **Transport** with two columns: merchant ship icon and freighter icon. Each town that has goods coming shows how many ships (premium merchant ships count with the merchant ships); other towns stay empty, and the Total row sums them. The whole group only shows while at least one town has a transport on its way (always in config mode).
- Hovering a number shows the town's Transport frame (the same as in the town tooltip), also when "Show Transports" is off for the other tooltips.
- Option *Transport* in Options > City (drag the group like the others); Hide column and drag-to-reorder work in config mode. Setting `cityShowTransport`, default on.

## [3.5.0] - 2026-12-24

Built from dev builds 3.4.0-dev.107 to dev.152 (branch `claude.ai`). Details in `docs/features.md`; game facts in `docs/architecture/game-mechanics.md`.

### Docs (no build)
- features.md: new section for dev.129 to dev.152; game-mechanics.md: Combat report converter (seen).

### Changed: Transport frame above every Next level frame (3.4.0-dev.152)
- When goods are on their way to a town, the Transport frame now shows on top of the Next level frame in all building cell tooltips (it was only on Town Hall and Palace), in the mine tooltips, and in the building header tooltip (the town shown there).

### Changed: same arrow on both Intelligence Center buttons (3.4.0-dev.151)
- The Navigation box button uses the same ◀ triangle as the button at the top of each screen (it had a thin chevron).

### Changed: Navigation button renamed Intelligence Center (3.4.0-dev.150)
- The "Dashboard" button in the Navigation box is now called "Intelligence Center" (same chevron), matching the button at the top of each screen, which keeps its "◀ Intelligence Center" look. Both go back to the dashboard. (dev.149 had changed the wrong button.)

### Fixed: the glide to the top also runs going back (3.4.0-dev.148)
- The glide to the top now runs on every change of view, also with the Dashboard button, the "Intelligence Center" button and other ways back. The old jump back to the frame you came from (never confirmed in the game) is replaced by the glide to the top.

### Fixed: glide to the top moves the game's own scroll area (3.4.0-dev.147)
- The dev.146 report showed the game scrolls its dialog by the `top` style of its content box (here -506 px) and ignores wheel turns, so the glide did nothing. The content box and the scroll handle are now animated to the top directly (350 ms).

### Fixed: Intelligence Center glides to the top on a new view (3.4.0-dev.146)
- Jumping from a scrolled-down page into a player, island or other screen left the new page at the old scroll position. A different view now scrolls smoothly to the top; going back still returns to the frame you came from. Unverified in the live game: the game's own scrollbar is moved with wheel turns (as the frame jump already does), so the glide may need one more round if it stops short.

### Added: sortable graph list (3.4.0-dev.145)
- Click Player, Total, Gain or % in the list under a graph to sort by it; click again to reverse (the arrow shows the order). Standing rule: tables are sortable.

### Added: Total column in the graph legend (3.4.0-dev.144)
- The graph page list has a Total column (the latest reading of each player) before Gain and %.

### Changed: graph scale starts at 0, more lines and numbers (3.4.0-dev.143)
- The "Exact" graph scale starts at 0 again (zero line visible) and draws the real values above it. The graph page has 8 horizontal lines with numbers (was 4) and 7 dates under the graph (was 5).

### Changed: graphs show the exact values (3.4.0-dev.142)
- The Intelligence Center graphs started every line at 0 and drew only the change. New scale "Exact" (now the first button and the default) draws the real value of each player at every reading; the vertical scale fits the lines instead of starting at 0. The old "Points" scale is renamed "Points gained"; "% growth" and "Shape only" stay. The Gain and % columns in the list are unchanged.

### Fixed: wine on its way counts in the use bar (3.4.0-dev.141)
- The wine tooltips (town, wine resource, wine header list) ignored transports that were still on their way: the use bar said "4h 47m" and "short for 24h 980" although 2,000 wine was arriving. The incoming wine now counts as stock for the runway bar, the "Wine lasts" figure and the "short for 24h" chip.

### Added: Constructor's overview refreshes all towns (3.4.0-dev.140)
- Premium accounts: when the Citizens tab of the Constructor's overview is opened, TNT stores satisfaction, citizens, workers, scientists and priests of every town from that one reply (city.premiumCitizens). The exact satisfaction replaces an older Town Hall figure, so the happiness column is right for all towns at once. The Resources tab with Wine chosen refreshes the wine served per hour of every town. Reader: src/ikariam/premiumView.js (tested). The Building tab is not read yet.

### Added: dev report topics for the premium overviews (3.4.0-dev.139)
- The Constructor's overview (premium, tabs Resources / Citizens / Building) lists every town at once. Its markup is not recorded, so the dev report now carries the first 6000 characters of every premium view reply ("premium view: <name>"). Nothing reads these views yet; they could refresh the satisfaction, citizens, workers, scientists and priests of all towns in one go.

### Fixed: happiness did not follow a wine change (3.4.0-dev.138)
- The Tavern smiley is a template value of the reply (`citySatisfaction.class`, e.g. "happy"), not a picture in the markup, so it was never read; it is now, and the newest mood word wins as before. The "+N Satisfied citizens" of the open Tavern window (the wine bonus) is read too (`city.wineBonusNow`), and the satisfaction figure of the town moves by the difference to the wine bonus the Town Hall saw (marked estimated until the next Town Hall visit gives the exact figure). Your case: wine bonus 2,898 -> 2,238, so 739 -> about 79 (happy, not euphoric).

### Fixed: changing the wine in the Tavern did not update the table (3.4.0-dev.136, 137)
- dev.136 read the first "N Wine per hour" text of the reply and wrongly stored 2 for a town (the list has no selected mark). dev.137 reads the chosen entry of the drink list (`select#wineAmount`) from the open Tavern window, 1.2 and 3.5 s after it opens and 1.5 and 4 s after a click on Cheers!, stores it as `city.wineServed` and uses it as the wine use until the header's own figure changes. The header figure itself matched the chosen entry when the view opened (220 = "220 Wine per hour"). Dev report topic "wine: header vs tavern".

### Changed: the whole graph frame on the player page (3.4.0-dev.135)
- The small graphs in the Online data box are gone. The top of a player's page now holds the same graph frame as the dashboard (Show: chips, scale buttons, legend with gain and %), starting with only that player and you drawn. A click on a name in the legend adds or removes a line. Option "Graph (him and me)" under Player detail frames.

### Changed: player page graph has the Show: chips for every highscore type (3.4.0-dev.133, 134)
- dev.134: not all graphs at once: the Online data box has the same Show: chips as the dashboard (donations first) and draws one graph at a time; picking a type without history loads it.
- The Online data box on a player's page showed only the donations graph. It now shows one small graph (with now, 7 days and 30 days) for every type that has a history for the player: donations, total score, master builders, building levels, scientists, levels of research, military, gold stock, offensive and defence points, trader, resources and pillaging. Each graph also draws your own line, dashed black, on the same scale when the figures are of similar size (otherwise each line on its own scale, then only the shape compares). Types without a history are listed below; picking one on the Graphs page loads it.

### Added: tinted background on players with a status (3.4.0-dev.132)
- Player frames in the Intelligence Center get a dimmed background in the colour of the player's state (friend green, neutral grey, enemy red, you green). Players with state "?" keep the normal background.

### Added: player names coloured by type (3.4.0-dev.131)
- In the Intelligence Center the player name on the dashboard frames, the metric frames and the player page takes the colour of his state: friend green, enemy red, neutral grey-blue, you green, unknown stays brown (the same colours as the state tag).

### Fixed: player card said "31h ago" when it was only the last change (3.4.0-dev.130)
- The small line under a player's figure in the Intelligence Center showed the time of the last CHANGE of the figure, which looked like the data was 31 hours old. It now reads "read 12m ago · changed 31h ago -1": when the highscore list was read last, then when the figure last changed.

### Changed: Population tooltip, pictures in front of the job names (3.4.0-dev.129)
- In the Jobs table of the Population tooltip each job picture now stands in front of its name (in a fixed-width box so the names line up) instead of in a separate column.

### Fixed: queue arrow size and hover (3.4.0-dev.128)
- The queue arrow is smaller (11 px) and sits 1 px higher; it no longer has its own browser tooltip and ignores the mouse, so the cell's TNT tooltip works over it.

### Fixed: queue arrow sat too low (3.4.0-dev.127)
- The queue arrow is a little larger and raised 2 px so it lines up with the level number.

### Changed: queue marker is the plain small up arrow (3.4.0-dev.126)
- The queued-building marker is now the same small green up arrow character the tooltips use (no top line).

### Changed: queue marker is an arrow with a line (3.4.0-dev.125)
- The queued-building marker in the Buildings table is now a small green up arrow with a line on top (drawn as a tiny picture) instead of a filled triangle.

### Fixed: building queue arrow not drawn (3.4.0-dev.124)
- The dev.123 report showed the queue was read (Temple, position 10, level 30) but no arrow appeared: positions are now compared as text (the table holds them as text), and the box is read three times (1.5, 5 and 12 s after the city is drawn) because the sidebar can open late.

### Added: building queue (premium) tracked, green arrow in the Buildings table (3.4.0-dev.123)
- TNT reads the Building Construction List box ("In Queue: 2. Level 30 ...") 1.5 s after a city is drawn and stores, per town, the queued entries (building position and target level) as `city.buildQueue`. A building level cell shows a small green up arrow next to the level number when a building of that cell waits in the queue (tooltip "Waiting in the building queue"). Markup not recorded: entries are matched by a `position=N` in their link and "Level N" in their text; an entry without a position is counted but cannot be tied to a cell. The dev report topic "building queue: sidebar box" shows the box HTML.

### Fixed: Housing bar follows the live population (3.4.0-dev.122)
- The "Housing xx% full" bar in the Town frame used the occupied space stored from the last Town Hall view, so it stood still while the population line moved. It now uses the same live population as the Population line (the housing space itself still comes from the Town Hall view).

### Changed: Priests line shows the conversion rate (3.4.0-dev.121)
- In the Town frame the Priests line has the conversion rate of the population (read from the Temple view) in the middle column: bold green at 100%, red below it. The priests count stays on the right. Needs the Temple opened once.

### Fixed: priests are updated from the Temple view (3.4.0-dev.120)
- When the Temple view is open TNT reads the priests number (the field next to Confirm) and stores it as the town's priests, so the Town frame and the Population tooltip follow it. The field is found by a guess (an id or name with "priest", else the number field in the Assign priests box); markup not recorded. The dev report has a "temple: priests read" entry with the field it used.

### Changed: numbers at their maximum are bold green in the Town frame (3.4.0-dev.119)
- Action points (all used up to the maximum) and Population (at the housing space) show in bold green when they are at their maximum. Those are the only figures of the frame that have a known maximum; tell me if another one should count.

### Changed: scientists cost beside the research points (3.4.0-dev.118)
- The Scientists line of the Town frame is one line again: the count on the right, the research points and then the cost (coin icon) as extra information in the middle.

### Changed: Town frame lines in three columns (3.4.0-dev.117)
- The lines of the Town frame (Population, Free citizens, Net gold, Scientists, Priests, Action points, Garrison limit) are now label | extra information in the middle | the important number on the right. Examples: Free citizens 36% in the middle and the count right; Scientists research in the middle and the count right, with the cost line below (coin in the middle); Garrison limit land in the middle and sea on the right.

### Changed: helmet icon before Garrison limit (3.4.0-dev.116)
- The "Garrison limit" line of the Town frame has the game's helmet picture in front of it.

### Changed: scientists cost marked with the coin icon (3.4.0-dev.115)
- The second line of the Scientists label in the Town frame shows the gold coin icon instead of the word "cost".

### Changed: Scientists label centred over its two lines in the Town frame (3.4.0-dev.114)
- In the Town frame of the Town Hall and Palace tooltips the "Scientists" label is one cell over both its lines (count with research, and the cost, now marked "cost"), vertically centred between them.

### Changed: Full and Safe bars in their own Warehouse frame (3.4.0-dev.113)
- In the resource tooltip the Full bar and the Safe / Lootable bar are now together in a "Warehouse" frame; the wine runway bar stays below it.

### Fixed: a transport you just sent shows in the tooltips at once (3.4.0-dev.112)
- TNT read the Trade Fleet 0.8 s after a send, but the tables (and their tooltips) were only redrawn at the game's next refresh. They are now redrawn as soon as the Trade Fleet has been read.

### Changed: Intelligence Center options sorted into frames, island and player detail frames can be switched off (3.4.0-dev.111)
- Options > Intelligence Center now has: Reading data, Left column (Status box), Island detail frames (Saw Mill, Luxury mine, Players on the island), Intelligence Center frames (the six dashboard frames) and Player detail frames (Status and donor rating, Battles, Online data, Donations, Points and scores, Highscore positions, Towns, Inside the towns, Donated per day and changes). All on by default (settings icIsl_*, icPl_*).

### Changed: Intelligence Center options intro on the full width (3.4.0-dev.110)
- The intro text of Options > Intelligence Center is on top over the whole width; the two frames (Reading data, Dashboard) come below it in two columns.

### Added: Intelligence Center options tab has the on/off options (3.4.0-dev.109)
- Options > Intelligence Center now lists the switches: follow players on my islands, read battle reports, read the highscore, use online data, each dashboard frame (Islands, Weakest donors, Latest battles, Spies abroad, Graph, Players) and the Status box. They are the settings the code already read (icAutoFollow, icAutoBattles, icAutoHighscore, icOnlineData, icShow_*, icShowStatus), all on by default, so nothing changes until a box is unticked.

### Added: option to drop the City column tooltip when Town Hall / Palace is shown (3.4.0-dev.108)
- Options > City > Tooltips: "No tooltip on the City column next to Town Hall / Palace" (on by default). With the Town Hall or Palace / Governor column shown, the City cell gets no tooltip, because it showed the same as those columns. Untick it to get the tooltip back.

### Fixed: opening an island from the Intelligence Center switches to your town there (3.4.0-dev.107)
- "Open this island" / "open the island in the game" now switches the game to one of your towns on that island first (when you have one and the current town is elsewhere), then loads the island view, so a mine opened afterwards belongs to a town on that island. Islands without a town of yours open as before.

### Changed: dashboard graph legend has the biggest players in its first column (3.4.0-dev.106)
- The legend under the dashboard graph is now two columns like on the graph page (with the Player / Gain header): the biggest gains fill the first column from the top, the next biggest the second. It used to alternate row by row.

### Fixed (third try): dashboard restore moves the pane with wheel turns (3.4.0-dev.105)
- The dev.104 report showed the game keeps the position in its own custom scrollbar (setting the position is undone, the pane stays at the bottom). TNT now sends wheel turns to the pane, measures where the frame is and repeats until it is at the top. The probe lists each step and the pane's inner elements.

### Fixed (second try): dashboard restore no longer sends a scroll event (3.4.0-dev.104)
- The dev.103 report showed the right frame was wanted and the scrolling pane found, but its position stayed 0: the game's own scroll handler (woken by TNT's scroll event) put it back. TNT now sets the position without that event and repeats it for half a second; the probe also lists the pane's neighbours (the game's scrollbar) and each step.

### Diagnostics: dashboard restore probe (3.4.0-dev.103)
- Dev report topic "intelligence center: last restore of the view": which frame was wanted, which element scrolls, the frame names on the page and the scroll position 0 to 1.5 s after the change, to find why the dashboard still lands at the bottom.

### Fixed: back to the dashboard lands on the area you came from (3.4.0-dev.102)
- The Intelligence Center dashboard now remembers the frame you clicked in (Islands, Players, Latest battles ...) the moment you click it, and scrolls that frame to the top when you come back from the island, player or battle view. The scroll is repeated for half a second while the window settles.

### Added: Museum tooltip shows the cultural treaties (3.4.0-dev.101)
- The Museum cell's tooltip has a "Museum" frame: treaties given to this town (bar, x / max), treaties owned by the empire, the Town Hall's Museum and treaty satisfaction points and the mood. "Not seen yet" until Museum > Distribute cultural goods was opened.

### Added: cultural treaties per town are stored (3.4.0-dev.100)
- Opening Museum > "Distribute cultural goods" now also stores, for every own town, how many cultural treaties it has been given and its maximum (`city.culturalTreaties = { given, max, seenAt }`), and the empire total (`storage.museum.totalTreaties`), for later calculations. Nothing is shown yet. Markup not recorded: the number is the text input in front of "(max N)".

### Added: mood faces from the Museum's cultural goods list (3.4.0-dev.99)
- Museum > "Distribute cultural goods" lists every own town with a smiley and its mood word (neutral, euphoric ...). TNT reads those words when the view opens and keeps one per town; the happiness face of the City Info table now takes the newest of Town Hall, Tavern and Museum. Markup not recorded: the view's text is read and each mood word is paired with the last own town name before it. The happiness number stays the Town Hall's.

### Changed: Tavern is read from the reply only, with a dev probe (3.4.0-dev.98)
- The reply of Cheers! carries the Tavern view again (proven in a dev report: changeView tavern with the template keys citySatisfaction, js_TavernPopulationGrowth, js_TavernPopulationGrowthValue, plus "Your order was carried out."), so the window-reading after the click (dev.95) is removed. The count of satisfied citizens falls back to the template key `citySatisfaction`. The dev report topic "tavern: last view reply" shows the template figures and the markup around the smiley, to find the face.

### Added: the happiness cell opens the Tavern (3.4.0-dev.97)
- A click on a happiness cell of the City Info table switches to that town and opens its Tavern, like the Specialty cell and the building levels do. The cell shows a hand cursor. Towns whose Tavern position is not stored yet do nothing (open the city view once).

### Fixed: Tavern read no longer overwrites the satisfaction figure (3.4.0-dev.96)
- dev.95 took the Tavern's "Satisfied citizens" (a count, +2,800) as the town's satisfaction, so the table showed 2,800 instead of the Town Hall figure. The Tavern now supplies only growth and the smiley: the happiness number stays the Town Hall's, the face follows the Tavern when it was seen later or the Town Hall gave no mood word (a just upgraded Town Hall showed no face). The smiley is read only from the box that holds the Cheers! button, and the dev report shows that box's markup under "tavern: read after Cheers".

### Added: happiness and growth update after the wine is set (3.4.0-dev.95)
- After you press Cheers! in the Tavern, TNT reads the open Tavern window 1.5 s and 5 s later (growth per hour, "Satisfied citizens", the smiley) and redraws the tables. The Tavern view of a reply is read the same way. Happiness (number, face) in the City Info table and its tooltips takes the newer of the Town Hall figure and the Tavern figure. Markup not recorded: the numbers are found in the window's text and the smiley by its picture or class name. Dev report topic "tavern: read after Cheers" shows what was read.

### Changed: storage box has a toggle button in the report bar (3.4.0-dev.94)
- Dev builds only: a "Storage" button in front of "Copy report for Claude" shows or hides the storage sizes box (and closes the full tree page when hiding). The box is hidden by default; the choice is remembered.

### Added: full storage tree page with two tabs (3.4.0-dev.93)
- Dev builds only: the storage box has a "Full tree" link that opens a page with two tabs. "TNT data" shows `tnt.data.storage` as a tree, "Browser keys" shows every localStorage key of the site (`tnt:core`, `tnt:ikariam`, the old `tnt_storage` and so on) with what is inside. Every node shows its size and kind, biggest first; nodes open on click, so the page stays fast. Refresh and Close buttons, Esc closes.

### Added: storage sizes box over the report button (3.4.0-dev.92)
- Dev builds only: a box above "Copy report for Claude" lists every storage area (top level of the saved data) with its size and a small bar, sorted biggest first; hovering a row shows its biggest parts, clicking the box refreshes it (also every minute). The same list goes into the copied report under "storage sizes", with the browser keys.

### Changed: player records are keyed by player id (3.4.0-dev.91)
- The Intelligence Center now stores each player under `id:<player id>` instead of the lower-cased name; the name is only a label and old names are kept as aliases. Records saved by older versions are converted automatically at start, records that share an id are merged. Links, status buttons, the dashboard order, the highscore refresh and the player page carry the record key. Followed players on our islands are created with their id (town list `ownerId`, mine table `avatarId`); the mine table donor rows and the donation workers are matched by id. Where the game gives only a name (battle reports, spy missions, world data) the record is found by a name the player has or had, so battles of a renamed player still show on his page. New dev report probe "players: record keys".

### Changed: records that share a player id are merged at once (3.4.0-dev.90)
- The merge of dev.89 only ran with an island on screen. Records that already share an id (NordicRuler and TheNorthman, both followed before dev.89) are now also merged 2.5 s after the game loads and on every island view; the newest record's name is the current one.

### Fixed: a renamed player stays one player (3.4.0-dev.89)
- Player records were found by name, so a player who renames himself became a second record. Now the game's player id (island town `ownerId`, the profile link `avatarId` in the mine table) finds him again: when the same id shows up under another name, the records are merged into the oldest one (towns, donations, log, scores, highscore history, flags), it gets the new name, the old name goes into `aliases` and a "Changed name from X to Y" line into the log. Happens by itself the next time an island with his towns or mine table is on screen.

### Fixed: no tooltip over the bold green mine level (3.4.0-dev.88)
- Resource, mine and city info cells keep inner pictures from catching the mouse so the whole cell is one hover area. The rule covered only `img`; the green level is a `b`. It now covers `img`, `b` and `span` inside those cells.

### Fixed: green mine level showed the browser's title instead of the TNT tooltip (3.4.0-dev.87)
- The bold green level carried its own `title`, which the browser showed over the TNT tooltip. The title is removed; the TNT mine tooltip shows again (it already says "wood enough").

### Added: upgradable mines show the level in bold green (3.4.0-dev.86)
- In the Mines columns the level number is bold green when no upgrade is running, the donation pool is still short and this town's wood covers the rest (the same rule as the "wood enough" line of the mine tooltip). Both the wood mine and the luxury mine, since donations are paid in wood. Needs the mine screen seen once (pool size), like the tooltip.

### Fixed: space in front of the stretched bars (3.4.0-dev.85)
- The wide bars of dev.83/84 touched the label in front of them; they now have a 14 px margin on the left.

### Changed: more bars fill the free width (3.4.0-dev.84)
- Same as dev.83 for the Income frame of the Gold tooltip, the Jobs frame of the Population tooltip and the Mines frame (workers bar): the bar column takes the free width, with its old width as the minimum.

### Changed: progress bars fill the free width (3.4.0-dev.83)
- In the Transport frame (the "In" bar) and the Production frame (the "/h" bar) the bar column takes all the width the table has left, instead of a fixed 96 / 84 px with empty space beside it. `legendTable` got an optional `stretch` column for this. The tooltip itself is not wider.

### Fixed: total line of the Transport frame (3.4.0-dev.82)
- The goods of the total line (icon and number) are one block again, so the number sits right after the icon instead of being spread out by the line's flex layout.

### Changed: Palace column shows the Town frame (3.4.0-dev.81)
- The Palace / Governor's Residence cell tooltip now has the same Town frame as the Town Hall cell and the city listing (shared `townFrameBody`), under the Transport and cost frames.

### Fixed: Wait in "Next level" counts the loading time (3.4.0-dev.80)
- A transport that is still loading arrives at the end of loading plus the journey of its route, the same total the Transport frame shows. Before, only the end of loading was used (15 min instead of 31 min). If the journey time of that route is not learned yet the wait shows "≥".

### Changed: Wait in "Next level" counts transports (3.4.0-dev.79)
- The Wait column of the Next level frame is the time until all of that resource is in the town, from the town's own production and the transports on their way together (the arrival of the fleet that completes it; a ship icon marks a wait decided by a transport). "Affordable in" uses the longest wait; "Needs goods from other towns" only shows when nothing on the way and no production covers it.

### Added: old battles are removed, "Keep this battle" (3.4.0-dev.78)
- Battles older than 365 days (by the date of the battle; setting `icBattleKeepDays`, 0 = keep everything) are removed when the battle store is read, together with layouts no battle uses.
- A battle can be marked "Keep this battle" (checkbox top right of the battle view); kept battles are never removed.

### Changed: a round is stored as one short text (3.4.0-dev.77)
- Layout (geometry per battle type and town size) is stored once as before; a round now keeps its slots as text, e.g. `- 211,7,0,1 - 215,3,2,0,7 -3` (`-` = empty slot, `-3` = three in a row, unit = code,units,lost,loss bar px[,ammo px[,state]]) and the reserve as `211:251 212:70|`. Roughly half the size of the earlier list form. Earlier forms are converted automatically.

### Fixed: battle layouts were not shared between rounds (3.4.0-dev.75)
- The real report (dev.74) showed 2 layouts for the 2 rounds of one battle: empty slots were part of the layout, so every round made a new one. The layout is now pure geometry (locations, spacers, slot count) and each round lists its slots in order (empty = 0). Stored grids are converted automatically and unused layouts are removed.

### Added: battle storage size in the dev report (3.4.0-dev.74)
- Probe "battles: storage size" gives the bytes of all battles, of the layouts, of the round grids and the average per round and per battle.

### Changed: round arrows use the game's own paging pictures (3.4.0-dev.73)
- The arrows around "Round 2 / 2" are the game's `page_prev` / `page_next` pictures (`interface/btn_min.png`, `btn_max.png`, 24 px); documented in `docs/icons.md`.

### Changed: round arrows instead of round buttons (3.4.0-dev.72)
- The battle view has a left and a right arrow around "Round 2 / 2" to step through the rounds (grey at the first and last round).

### Fixed: round buttons also for rounds that only have a stored grid (3.4.0-dev.70 and dev.71)
- The round buttons were built from the outcome table, which only existed for the last round. They now also list every round with a stored grid.
- "Numbers as tables" starts open.
- Opening a battle reads its rounds that have no stored grid yet (3 s apart), so the round buttons fill up at once instead of waiting for the auto reader.

### Changed: battle layouts stored once (3.4.0-dev.69)
- The skeleton of a battle grid (battlefield, locations, spacers, empty slots) is kept once per town size in `battles.layouts`. Each round keeps only its unit slots in order (type, units, lost, bar heights) and its reserve, roughly a third of the previous size.
- Grids stored by earlier dev builds are converted to this form automatically.

### Changed: round tabs in the battle view, no dead reserve arrows (3.4.0-dev.68)
- A battle with several rounds shows one round at a time with "Round 1 / Round 2" buttons (the last round is shown first).
- The "<< Reserve >>" arrows of the game's grid are hidden: the game pages its reserve with its own script, which does not run here.

### Changed: battle grid fits the window, and the window follows folded parts (3.4.0-dev.67)
- The grid is zoomed down to exactly the width of the window (measured, never above 100 %), instead of a fixed 85 %.
- Opening or closing "Numbers as tables" (any details part in the Intelligence Center) now asks the game to resize its window and scrollbar, so the opened table can be scrolled to.

### Changed: the battle grid is stored as a small structure, about 1 KB per round instead of 7 KB (3.4.0-dev.66)
- Each slot is kept as `[unit code, units, lost, loss px, ammo px]`, spacers and empty slots as numbers (`src/shared/battleGrid.js`, tested with a round trip). The game's own markup is rebuilt from it when the battle is shown, so the game's CSS still draws it. Grids stored by dev.64 as HTML are converted when first shown. The grid is shown at 85 % so it fits the window without a sideways scrollbar.

### Added: the game's own battle grid is stored and shown (3.4.0-dev.64)
- The Detailed battle report page of a round is plain server HTML (`div#battlefield` with `field`, `location`, `slot fleet_small s2xx` blocks, sizes from the game's CSS; recorded from a dev report 2026-12-23). TNT now keeps that block per round (about 7 KB) and shows it in the battle view, so it looks like the game's. It is stored whenever a detailed round page is seen, and the auto reader fetches the missing rounds (at most 12 requests per run, 15 s apart, the game's own request with the current token). Rounds without a stored grid keep the simple unit-picture rows. Not yet seen in the game: whether the game's CSS applies outside the Military window.

### Added: stored battles drawn like the game's battle view (3.4.0-dev.63)
- A battle in the Intelligence Center now shows each round as a sea (or land) field: attacker row on top, defender row below, a picture of every unit or ship type with "units (-lost)" under it. The old tables are still there under "Numbers as tables". The positions on the game's grid are not stored (only counts per type), so units sit in a plain row. Dev report probe "battle report: detailed grid" records the game's grid markup (open a Detailed battle report, then copy the report) so a later build can place the units exactly.

### Fixed: Back to the frame works when the window is rebuilt too (3.4.0-dev.61)
- The last report showed nothing was remembered: moving between views often rebuilds the whole window (openDialog) instead of redrawing in place, and only the in-place path stored and restored the position. Both paths now share `rememberLeaving` / `restoreEntering`.

### Fixed: Back to the dashboard frame, now remembered from the first click (3.4.0-dev.59)
- The first view after opening the Intelligence Center was not recorded, so the first Back could not return to the frame you left from. The dialog body (`div.bd.mainContentScroll`, overflow hidden with the game's own scrollbar, seen in a dev report) is now recognised as the scroller and gets a scroll event after a programmatic scroll.

### Fixed: Back returns to the frame you left from (3.4.0-dev.58)
- The scroll position alone did not work (the game's dialog does not scroll the usual way). TNT now remembers the dashboard frame you clicked in (for example Latest battles) and scrolls it into view when you come back. The dev report probe "intelligence center: scroller" lists the parents of the pane with their scroll values.

### Fixed: going back in the Intelligence Center returns to where you were (3.4.0-dev.57)
- Each view remembers its scroll position, so Back from a battle report lands at the battles frame of the dashboard instead of the top. Dev report probe "intelligence center: scroller" shows which element scrolls.

### Diagnostics: Intelligence Center never leaves you stuck on a view that cannot be drawn (3.4.0-dev.55)
- If drawing a view fails, the pane now shows the error and a back button, and the dev report has a probe "intelligence center: last draw error". Added while looking for "click a battle report and cannot get back" (cause not found yet).

### Changed: narrower Transport frame (3.4.0-dev.54)
- The Transport total is a line under the table instead of a table row (its long goods cell made the whole tooltip wide), and the transport bar is 96 px instead of 110.

### Changed: one shared Town frame for the town name and Town Hall tooltips (3.4.0-dev.53)
- Both tooltips now call one builder (`tnt.tooltip.townFrameBody`), so they always show the same Town frame: population, free citizens, net gold, scientists and their cost, priests, action points, garrison limit, then housing and wine bars and the mood / growth line. The town name tooltip adds the building-under-way bar on top. The worker split bar of the Town Hall tooltip is gone (the rows show the same figures).

### Changed: one Town frame in the town and Town Hall tooltips (3.4.0-dev.52)
- The building bar (town name tooltip), the housing bar, the worker split, the wine runway bar and the mood and growth line now sit inside the Town frame instead of loose around it. Same change in the Town Hall cell tooltip.

### Changed: Upgrading frame is the top frame of the Town Hall tooltip (3.4.0-dev.51)
- The Upgrading frame now sits above the Transport frame.

### Fixed: Upgrading frame uses the city's own start and end time (3.4.0-dev.50)
- The game gives start and end of the construction per city (`startUpgradeTime`/`endUpgradeTime`, already stored as `constructionStart`/`constructionEnd`). The Upgrading frame now uses them, so the bar is exact and the Town Hall no longer shows "time unknown". The first-seen fallback stays for cities where they are missing.

### Changed: "Upgrading" frame with a progress bar in building tooltips (3.4.0-dev.49)
- The "upgrading to N" tag is gone. A building under construction gets its own Upgrading frame (above Next level): brown progress bar, target level, time left and the clock time it is ready. The game only gives the end time, so the start is when TNT first saw the construction (stored in `upgradeSeen`); a construction first seen halfway shows the bar from that moment.

### Changed: Transport frame on top of the Town Hall tooltip (3.4.0-dev.48)
- In the Town Hall and Palace tooltips the Transport frame now sits above the Next level frame.

### Fixed: Donated column head always has the wood icon (3.4.0-dev.47)
- Donations are paid only in wood, so the luxury mine table no longer shows the luxury good icon there.

### Changed: icons in the mine table headers (3.4.0-dev.46)
- Workers column head is the citizen icon, Donated column head has the mine's resource icon (hover still says the word).

### Added: sortable table columns in the Intelligence Center (3.4.0-dev.45)
- Click a column header to sort the table, click again to reverse (arrow shows the direction). Works on every plain table there, including the three tables of the island view. Numbers sort as numbers, text as text, unknown values go last. Tables with merged cells are left alone.

### Changed: no separate "Me" row in the island mine tables (3.4.0-dev.43)
- Your own player already has a row with workers, so the extra Me row (which could not show workers) is left out. It only shows when your own player is not among the donors.

### Changed: Transport time is always loading + journey (3.4.0-dev.40)
- The time on the transport bar is the whole way to arrival (loading left + journey) all the time, not "after loading ~5m". Only when the route's journey time has not been learned yet does it still say "after loading".

### Changed: Transport bar = whole journey again (3.4.0-dev.39)
- Final reading of Ronny's request: the bar is the whole transport (loading + journey), loading red, journey green, a black line where the transport is now. Same as dev.36; the "only what is left" variants (dev.37, dev.38) are gone. The loading time is the largest "after loading" time seen for the transport, the journey time the learned route time.

### Changed: Transport bar keeps the done part in faded colours (3.4.0-dev.38)
- The part of the trip already done is the same red / green, faded, instead of grey, so the loading part stays visible after loading ended; only the time left is in full colour.

### Changed: Transport bar colours only what is left (3.4.0-dev.37)
- Ronny: "we care about what is left". The track is still the whole transport time, but the part already done is pale grey; only the time left is coloured: red = loading still to go, green = the journey, black line = end of loading (gone once sailing). Replaces the dev.36 "you are here" line.

### Changed: Transport bar is red loading + green journey with a black "you are here" line (3.4.0-dev.36)
- Replaces the dev.35 design (Ronny: "red = loading, green the journey, black vertical to indicate where we are"). The whole bar is the whole transport time. Loading time = the largest "after loading" time seen for that transport (stored in `storage.fleetLoad` by event id; a transport first seen half way through loading starts from there), journey time = the learned route time. Without a learned route a loading transport is red only; a travelling transport with an unknown loading time starts green.

### Changed: Loading transports show the whole transport time (3.4.0-dev.35)
- A transport that is still loading is one bar for the full time: red = loading still to go, pale track = the journey at sea, a black vertical line where loading ends (hover gives both times). The journey time comes from the route once it was learned; before that the whole bar is red with the line at its end. A travelling transport keeps its progress bar with the marker.

### Added: Option "Hide finished columns" (3.4.0-dev.34)
- Options > City > Overview panel: with it on, Population, Citizens, Gold per hour and Scientists are left out of the Resources table while every town shows them green: full housing, no free citizen who could take a job, net gold not negative, Academy full. One town that is not green (or not known yet) brings the column back. Off by default (setting cityAutoHideGreen); config mode always shows every column. The rules are copies of the cell rules in tableBuilder.js, so change both together.

### Fixed: Citizens colour counts only free citizens who could take a job (3.4.0-dev.33)
- Bang Saen showed red with 309 free citizens although every job place was full (mines 133/133 and 87/87, Academy full). Now the colour follows min(free citizens, open places), where open places = open mine places + free Academy places (`tnt.tooltip.openJobs`). Green and bold when no free citizen could be employed; red when 25% of the population or more could work. Plain colour when no job place is known yet (mine screens / Academy not seen). Priests and other jobs are not counted.

### Changed: Citizens colour is a gradient (3.4.0-dev.31)
- The free citizens' share of the town's population sets the colour: green at 0 (full employment, bold), amber in between, red at 25% or more (hue 120 to 0). The 25% end is my pick; tell me if the red end should be another share.

### Changed: Population and Citizens go green when full (3.4.0-dev.30)
- Same idea as the Scientists column. Population: green and bold when the town's population has reached its housing space (housing from the Town Hall view). Citizens (free citizens): green and bold at full employment, meaning fewer than 1 free citizen is left. Both readings of "full" are my interpretation of Ronny's request (2026-12-23).

### Added: Scientists column in City Info (3.4.0-dev.29)
- New column after Gold per hour: the scientists working in each town (Town Hall view; "?" until that Town Hall was opened), green and bold when the Academy is full (capacity read from the Academy, hover says the capacity), total in the Total row. Header: scientist picture. Option "Scientists" (City Info, default on, setting cityShowScientists) and it joins the column order and Hide column like the others.

### Changed: Academy scientist cost bar is blue, red only over the income (3.4.0-dev.26)
- Blue = the part of the town's income the scientists use. If they cost more than the town earns, the bar grows to fit: the excess is red and a black line marks the income. Colour rule: red = overspending.

### Changed: Academy research areas have icons and a separator line (3.4.0-dev.25)
- Each research area bar starts with a picture (ship = Seafaring, gold = Economy, research bulb = Science, soldier = Military, priest = Mythology; the game's own area pictures are not known, so existing icons stand in) and a thin line separates the area bars from the bars above.

### Changed: Academy research points and scientist cost are bars (3.4.0-dev.24)
- Research points: green bar = this town's points per hour against the total of all own towns (total per hour and the share in the text). Scientist cost: red bar = gold per hour of the scientists against the town's gross income (citizens + priests gold, Town Hall view). If a figure is missing the old icon line is used for it.

### Added: Academy capacity is read, so the scientists bar can show (3.4.0-dev.23)
- From Ronny's dev.22 report (2026-12-23): the Academy reply is `changeView academy` + `updateTemplateData` with `js_AcademySlider`, `valueCitizens`, `valueWorkers`, `valueWorkCosts`, `js_academy_research_tooltip_*`; the live slider `slider_academy` had max 241 = value 241 = scientists (Academy level 24, 2,379 citizens, so not people-limited; the number box and "Overloaded!" message exist too). TNT now stores the slider's largest value as `city.academy.maxScientists` when the Academy is opened (`parseAcademy`, same idea as the mine slider). Whether this max is the building's capacity or something else is only one sample (full Academy): unconfirmed until a town with free places is seen. In game-mechanics terms: assumed.

### Changed: Academy frame has a research bar per area (and a scientists bar once the capacity is known) (3.4.0-dev.22)
- One bar per research area from the Research Advisor (Seafaring, Economy, Science, Military, Mythology as the game lists them): green = research points owned (estimated up to now from points per hour) against the cost of the area's next research, text = area and next research, right = time until it can be researched (the game's own progress end date when in the future, else computed from points per hour; "ready" when the points suffice). Points are one shared pool, so the bars are not additive. Needs each advisor view read once.
- Scientists bar (N / capacity, "Academy full" when equal) is built but only shows when `city.academy.maxScientists` is stored; nothing stores it yet because the Academy's capacity (slider max) is not recorded. New dev-report probe "academy: scientists slider and view" for that: open the Academy and click Copy report. Until then the scientists number stays in the icon line.

### Added: Specialty frame of the Academy (3.4.0-dev.21)
- Lowest frame in the Academy tooltip, one line of icons: scientists in the town, research points per hour the town makes, and the gold per hour the scientists cost. All from the town's Town Hall view (proven keys, game-mechanics.md "Town Hall view"); "?" = Town Hall of that town not opened yet. Research under way is not shown (the research advisor view is the source, not read per town). Third specialty frame (Tavern, Warehouse before it).

### Fixed: Warehouse bars fill the frame (3.4.0-dev.20)
- The bars were a fixed 150 px, so the frame (made wide by the footnote) had empty space after them. The bars now use the full width; the text after the safe line is placed in percent.

### Changed: Warehouse stock is green, not blue (3.4.0-dev.19)
- Stock in the Warehouse bars is green (Have = green rule). Seen on a big account (safe 49,060 of 6.9M capacity): the safe line sits near the left edge and gets closer to it as the account grows; the text still starts after it.

### Fixed: Warehouse bar text no longer sits on the safe line (3.4.0-dev.18)
- The stock figure starts after the black safe line (position taken from the safe amount and the capacity).

### Changed: Warehouse safe limit is a black vertical line (3.4.0-dev.17)
- The safe amount is drawn as a black vertical line across the bar (was a dark block along the bottom). What is above the line is lootable.

### Changed: Warehouse frame is one bar per resource (3.4.0-dev.16)
- Each resource has a bar scaled to the storage capacity: blue = stock now (estimate when old), orange = what the town makes in x hours (the same x as the cost bars, Options > City > Tooltips), brown = goods on their way, grey = unused. The safe amount (100 + 480 per warehouse level) is a dark block under the bar from 0 to safe. Text: stock left, capacity right. Replaces the dev.15 icon line.

### Added: Specialty frame of the Warehouse (3.4.0-dev.15)
- Lowest frame in the Warehouse tooltip, one line of icons: safe amount (100 + 480 per warehouse level, proven), storage capacity (wood's, as stored from the header) and a red "lootable" row with the amount above the safe amount for each resource that has some. "?" = warehouses of the town not seen yet. Second specialty frame (Tavern was first).

### Changed: Tavern frame is one line (3.4.0-dev.14)
- Was too much: now a single line of four icon + value pairs (wine used, wine lasts, growth, satisfaction). The Tavern and wine parts of the satisfaction are in the smiley's hover.

### Changed: Tavern frame tells its story with icons (3.4.0-dev.13)
- Rows are icon + value (wine used, hourglass = wine lasts, population = growth, smiley = satisfaction, tavern + and wine + = the parts of the satisfaction); the word is the hover. New icon `tavern` (buildings/y100/tavern.png, checked to exist). Rule from Ronny: use icons where possible in specialty frames.

### Added: Specialty frame of the Tavern (3.4.0-dev.12)
- Building tooltip of the Tavern gets a lowest frame: wine use per hour (header), how long the wine stock lasts (use alone, production ignored), population growth (Tavern view, else Town Hall), satisfaction and the Tavern and wine parts of it (Town Hall view). "?" = not seen yet. First of the specialty frames agreed with Ronny (order: Tavern, Warehouse, Academy, Shipyard/Barracks, Museum, Hideout, Town Wall, reducers, producers), one per round.

### Changed: Specialty frame lowest in building tooltips (3.4.0-dev.11)
- In the building cell tooltip the building's own frame (Worship, facts, Workshop, transports of Town Hall / Palace) is now the lowest one, below Next level cost. Layout rule (Ronny): the more important, the lower, because the lower is closer to the pointer.

### Changed: Cost table column head is a colour legend (3.4.0-dev.10)
- The "Have / missing" head is now four boxes: green with a check mark (have), brown with the transporter (on its way), orange with a citizen (produced by the town within x hours) and red with ? (still missing). Hover gives the words.

### Added: Orange part in the Next level cost bar = produced in x hours (3.4.0-dev.9)
- For a resource the town produces itself (wood, or its trade good) the bar gets an orange part: what the town makes within x hours, of the amount still missing after goods on their way. Red is the rest. x is set in Options > City > Tooltips ("produced in x hours", default 24, setting tooltipProduceHours). The Wait column still shows the full time to produce the missing amount.

### Changed: Next level cost table has one Have / missing bar (3.4.0-dev.6)
- Have and Missing are one bar scaled to the cost: green = have, brown = on its way (all fleets to the town), red = still missing. Text: have on the left, -missing (or ok) on the right. Replaces the dev.5 colouring. This is the colour rule for TNT in general: Have = green, underway = brown, missing = red.

### Fixed: Next level cost table showed the Missing bar green (3.4.0-dev.5)
- Missing is always red now (bar and text); goods already on their way show as a thin green strip at the bottom of the bar and in its hover text. The Have column is green. Ronny's colour rule: Missing = red, Have = green.

### Fixed: Send refused with "Your ships are already in your harbor!" (3.4.0-dev.4)
- The dev.3 report showed the real failure: transport.send 11852 to 11854, reply key TXT_ERROR_SOURCEPORT_EQUAL_DESTINATIONPORT, right after a Trade Fleet and a highscore read. The server takes the sending town from the latest request, and our background reads use the town on screen (here the destination), so the order saw source = destination. The route of the order is now read again right before the order inside the same queue turn, so nothing can come between. The cause of the order of events is inferred from timing (assumed).

### Changed: Dev report shows the details of failed or rejected commands (3.4.0-dev.3)
- In "recent events" a command.failed / command.rejected line now carries its payload (command, reason, game text, start of the reply), to find out what failed in the 15:45:10 report (not necessarily a send).

### Fixed: Sending from the shipping dialog sometimes failed (3.4.0-dev.2)
- Cause (from Ronny's report, command.failed at 08:56:41 and 08:56:56 between sends): the game's request token changes with every request the server handles. TNT's follow-up Trade Fleet reads (0.8, 5 and 15 s after a send) and route reads ran at the same time as the next send, so one of the two arrived with an outdated token and was refused (TXT_ERROR_WRONG_REQUEST_ID). The refused order is not executed, which is why a second click worked and the fleets still registered.
- All TNT requests that carry the token (route read, send, Trade Fleet, troops, battles, highscore search) now run one after the other, and the token is read when the request's turn comes.
- A send refused for an outdated token (or answered with no feedback at all) is repeated once at once with the token that came back. A refused order is never repeated otherwise. The send has a 20 s timeout.
- The failed event now carries the game's text, its key and the start of the reply, so the dev report shows the real reason. Real failure reply text still not recorded: cause is inferred from timing.

### Fixed: Advisor alerts (toast, desktop notification, beep) now accept the advisor names the game may use and can actually sound (3.4.0-dev.1)
- The header reader only knew the keys cities/military/research/diplomacy; it now also accepts mayor, general, scientist, diplomat and an `alert` flag. The beep used a fresh audio context per alert, which browsers keep silent without a click; it is now one shared context unlocked by the first click or key press (two short tones), and desktop notification permission is asked on that first click too.
- Dev report: probe "advisor alerts" (stored state, permission, audio state), a line per header read with the raw advisor values, and "advisors: unknown header shape" if the shape is still not recognised. Real shape still unconfirmed.

## [3.4.0] - 2026-12-22

Built from dev builds 3.3.0-dev.5 to dev.226 (branch `claude.ai`). The big new thing is the **Intelligence Center** (players, islands, donations, world map). Details of every feature are in `docs/features.md`; the game facts behind them in `docs/architecture/game-mechanics.md`.

### Changed: The Intelligence Center options area is back to a short text with a link; the settings added in dev.202, dev.211 and dev.221 (switches, pace, graph defaults, donation rule chip) are removed again (dev.222)
- The island frames on the dashboard sit two per row, with more room for the mine bars; the own-town and player counts moved into the header line, to the right (dev.224, dev.225).
- Player frames: negative changes (7 and 30 days, last change) are red, and the small graph line is red when it ends below where it started (dev.226).
- A reply that is missing altogether (the game's own parseResponse call without data, seen on page load and after a send) is ignored instead of logged as parse.failed (dev.223).
- The dev report names what a failed "reply" parse was (type and start of the text).

### Changed: Intelligence Center navigation icons (dev.210)
- World view, Graphs, Battles and Diplomacy messages use the game's own pictures (World button, highscore medal, general's helmet, diplomacy quill).

### Changed: Building header tooltip uses the Next level frame (dev.208)
- The Buildings table header tooltip shows the same Next level frame (cost, have, missing, wait) as the building cells, for the lowest town that can still grow. The frame is one shared function (tnt.tooltip.nextCostFrame).

### Changed: Happiness icon (dev.207)
- The Town Hall tooltip table header shows the game's own smiley instead of a plain character.

### Changed: Town Hall tooltip chip order (dev.206)
- Net income now sits under income and scientists under upkeep, so positive and red figures are in their own columns.

### Changed: Transporter and freighter pictures (dev.205)
- Tooltips use the game's own transporter and freighter pictures everywhere (Town Hall, Workshop/transport tooltips).

### Added: Freighters in the Town Hall tooltip (dev.204)
- The ship line shows free / total freighters next to the transporters.

### Fixed: Town lists in tooltips follow the chosen town order (dev.203)
- Towns with the same level (Palace, building and other tooltips) are listed in the game's town order instead of the stored order.

### Added: Island frames can be moved (dev.220)
- Drag an island frame on the dashboard to a new place; the order is saved (storage playerTracker.islandOrder) and "Reset layout" clears it.

### Fixed: Small player graphs show falling values (dev.219)
- The small graph is scaled between the lowest and highest value, so a player who lost points no longer runs out of the picture.

### Fixed: Your own line is drawn also on worlds without online data (dev.218)

### Fixed: Donation graph line from the mine dialogs when the online data has no history (dev.217)
- A player (also you) without online history gets a donations line built from the donations TNT saw in the mine dialogs. The report has a probe for your own series.

### Changed: Wood tooltip town names carry the wood picture (dev.216)
- In the wood tooltip (title and Production list) the wood picture stands in front of every town name instead of the luxury good.

### Changed: Wood tooltip shows no luxury good pictures (dev.214, completed in dev.215)
- The town order module no longer adds the pictures back and re-sorts the wood Production list (it keeps the stock order).
- Town names in the wood tooltip (title and Production list) are plain; the luxury good picture before a town name stays in the other tooltips.

### Fixed: A failed battle list is tried again on the next page load, and its reply is logged (dev.213)

### Changed: Dev report names the failed part of a parse.failed event (dev.212)

### Fixed: Options navigation pictures match (dev.196)
- The TNT badge and the spy get a cream box under them with the same colour fade as the game's City, Island and World pictures.

### Fixed: Options navigation uses the game's three-state button strips (dev.195)
- City, Island and World show the game's own button pictures (normal, hover and pressed state; the open area shows the pressed one).

### Fixed: Options navigation picture comes from the button link (dev.194)
- The picture of the game's Show Town / Island / World buttons sits on the link inside the button box, shown here at half size.

### Fixed: Options navigation uses the game's button picture (dev.193)
- City, Island and World copy the picture of the game's header buttons (the button's own background) instead of a grey placeholder.

### Fixed: Options navigation icons (dev.192)
- The TNT badge shows on General, and the game's button pictures are also found when they are image tags or drawn by the button's ::before / ::after. The dev report lists the game buttons' markup.

### Changed: Options navigation uses the game's own pictures (dev.191)
- General shows the TNT badge, City / Island / World the pictures of the game's Show Town / Show Island / Show World buttons, Intelligence Center the spy.

### Changed: Options has a navigation side box (dev.190)
- The tabs of the TNT Options window moved into a left side box with icons: General, City, Island, World, Intelligence Center. The window itself shows the content of the chosen area.

### Added: unit pictures in the deployment rows (dev.189)
- Soldiers and war ships on their way show the game's picture of each unit type with its number (a cook shows the cook).

### Added: troop and fleet deployments are tracked (dev.188)
- Soldiers and war ships on their way (Deploy troops/fleets, Defend town/port, coming home) are read from the General's Troop movements and shown in the town tooltip's Transport frame (helm icon and number, from where, arrival).
- After the game answers "Your order was carried out." to a Deploy or Defend dialog, TNT reads the list by itself (0.8 s and 5 s later). The list is also stored whenever you open it.
- The units already in the Army and Navy tables still only change when you open "Troops in the town" of that town.

### Added: the General's view script data in the dev report (dev.187)
- The troop movement list is filled by a script, so the report now keeps the data that comes with the view (url and parameters).

### Added: General's troop movement list in the dev report (dev.186)
- The report keeps the military advisor view (Troop movements) markup, so the movement list can be parsed.

### Added: what the game answers to an order, in the dev report (dev.185)
- The report lists the last 14 replies that held more than routine updates (feedback messages, other methods, view names), to see what an accepted deployment returns.

### Added: troop deployment views in the dev report (dev.184)
- The report keeps the deploy troops / fleets / defend views and the troop movement lists, the basis for tracking where your units are stationed.

### Changed: one sending town per line (dev.183)
- In the spies-abroad table every town the spies were sent from is on its own line.

### Changed: flexible column widths in the spy and building tables (dev.182)
- The columns of the spies-abroad table and of the foreign buildings table size to their content, so names and numbers are no longer cut off.

### Changed: Spies frame starts with the foreign towns that have your spies (dev.179)
- A list of the foreign towns with your spies in them: owner, how many, from which of your towns, status and age. The per-Hideout numbers are reduced to a line in the frame header (at home, abroad).

### Changed: one building table for all his towns (dev.178)
- The foreign town buildings are one table: a row per town, columns in the order of your own building table, a thick line, then your average level of the same buildings. His levels are red when above and green when below your average.

### Added: spy tracking (dev.176)
- TNT now keeps what the Hideout and the spy mission window show: per Hideout how many spies are at home, abroad and in training, and where the abroad ones are (town, owner, count, status). A "Spies" frame on the Intelligence Center dashboard shows it, and a foreign town in a player's Towns table shows "spies N" when yours are there. Data is as last seen: open the Hideout or a mission window to refresh it.

### Added: spy views in the dev report (dev.175)
- The report now keeps the Hideout / spy mission views (what the game says about spies and where they are), the basis for tracking spies.

### Changed: the game's own tooltip for foreign buildings (dev.174)
- Hovering a building in the foreign town table shows the same styled tooltip as the other TNT tooltips (level bar against the maximum, my average, best, difference, what the building does).

### Changed: building table turned around, with icons (dev.173)
- The foreign town buildings table has the building pictures as columns and the rows His / My avg / Diff; hovering a building shows its details (max level, my towns, best, difference, what it does).

### Changed: foreign town buildings as a compact table (dev.172)
- The buildings seen inside a foreign town are a compact table: his level, the average level in your own towns, and the difference (red = he is ahead, green = you are), with an average row over the shared buildings.

### Changed: faster highscore scan (dev.171)
- The background scan now goes on to the next player after 3 minutes (was 10).

### Added: refresh icon in the player frames (dev.170)
- A small refresh icon after a player's name reads all 13 highscore lists of that player now, in the background, and shows the progress (n/13) in its place until done.

### Fixed: battle list read and diagnostics (dev.169)
- The automatic battle reader had the same token weakness as the highscore reader ("list FAILED" on a quiet account): a miss is now tried once more with the fresh token. Both readers now keep the names of the views a reply held, so a report shows why a list was missing.

### Fixed: highscore reader and your own clicks (dev.168)
- The game's request token changes with every request, also the ones you make yourself, so a background highscore search sent at the same moment as one of your clicks could come back empty. A miss is now tried once more at once with the fresh token.

### Changed: Intelligence Center header (dev.167)
- The name in the header bar of the detail pages is bigger and centred in the bar, both ways.

### Changed: highscore reader retry (dev.166)
- A player whose read fails is tried once more after a minute, and only after a second failure waits an hour (the next player goes first).

### Fixed: highscore reader stops (dev.165)
- The background highscore reader is resumable: every category read is stamped on the player, so a page reload in the middle (the game reloads the whole page on many clicks) only costs the lists not yet read, and a run cut off by a reload is picked up again within about 20 seconds. Before, each interrupted player was skipped for an hour and nobody finished while you kept clicking around.

### Changed: highscore reader (dev.164)
- Every followed player is read again after 6 hours (was 24), so graph lines get their second reading the same day.
- Names of two statistics now match the game: "Gold stock" and "Trader" (they were swapped), in the game's order.

### Changed: no ika-map wording (dev.162)
- All visible text that named the outside data source is gone (box title, captions, messages). The Tampermonkey @connect line has to stay, it is what lets the script ask for the data.

### Changed: graph legend (dev.161)
- Tracked players without a line yet (fewer than two readings) are listed in the legend as "1 reading" / "no reading yet" instead of being hidden with a note.

### Changed: graph page (dev.160)
- When some players have fewer than two readings for the chosen statistic, the graph page says how many and why they are missing.

### Changed: graph legend (dev.159)
- The graph page legend has column headers (Player, Gain, %) and a line with the start and end date of the period.

### Changed: graph legend (dev.158)
- The legend on the graph page runs down the first column (biggest first) and continues in the second; you are listed in your place like any other player.

### Changed: graph settings (dev.157)
- The Players shown chips (All, Biggest 5, Smallest 5, Only me) now light up the chosen one, and the choice, the Scale chip and hand-hidden lines are saved like the statistic and period.

### Changed: graph settings (dev.156)
- "None" is gone from Players shown.

### Changed: graph and player chips (dev.155)
- The statistic chips follow the order of the game's Highscore dropdown (Total score, Master builders, ... Pillaging) and use its names.

### Changed: Intelligence Center (dev.154)
- Player page: the donor rating bar at the top is now the "Total, all islands" bar below the per island bars, with a line above; island names are links to the island page.
- Graph settings are grouped under headings: Statistic, Period, Scale, Players shown.

### Changed: happiness tooltip (dev.152)
- The happiness tooltip shows the town growth per hour.

### Changed: town tooltip (dev.151)
- The "Building ..." progress bar has the building picture in front.

### Changed: player frames (dev.150)
- With a highscore category selected the player frames show only that category: place, value, 7 and 30 day change, small graph and last change. Donation details show only under Donations.

### Changed: player sorting (dev.149)
- Players are sorted by the highscore categories we have data for (Custom, Last 7 days, Towns, Name, Friend/enemy and the others are gone); the chosen one also drives the small graphs. Frames are no longer draggable.

### Changed: player frames (dev.148)
- The small graph in each player frame shows the selected sort (Donated, Points, Levels) or else the metric picked for the big graph.

### Fixed: mine max workers (dev.147)
- The mine tooltip no longer takes another player's worker count as the capacity; the slider is the capacity when it is below workers plus free citizens (other players can overload after research).

### Changed: dev report (dev.146)
- New probe "mine: workers and slider" to find out why the mine maximum differs from the game slider.

### Changed: options dialog (dev.145)
- The "Intelligence" tab in the TNT options is gone (it only pointed to the Intelligence Center).

### Added: buildings of foreign towns (dev.144)
- When a foreign town is shown in the city view (an occupied port, a blockade), its buildings and levels are stored for the player and shown on the player page ("Inside the towns"); later level changes are logged. Needs no extra request. The report entry "foreign city view: last seen" shows whether the game sent the data.

### Changed: building tooltip (dev.143)
- The "missing in" line (towns without the building) is gone from the building tooltip.

### Changed: navigation icons and graph legend (dev.142)
- Small line icons in front of the navigation buttons. The graph legend is a table-like grid: colour, name, gain and % in aligned columns, several per row.

### Changed: graph colours (dev.141)
- The nine biggest lines get strong, well separated colours (biggest = red, then blue, green, orange, ...), all others are thin and grey, you stay dashed black on top. The legend lists you first, then the biggest gain first.

### Changed: mini graph in the player frames (dev.140)
- Every player with a donation history (30 days, from the graph data or our own highscore readings) gets the mini graph, not only players whose donations we saw change twice.

### Changed: no ika-map wording in the graphs and the world map (dev.139)
- The graph title, hints and loading text and the world map captions no longer name the data source. The player page box that fetches data from the third party site keeps its name and notice.

### Added: graphs from TNT's own highscore history (dev.138)
- On worlds ika-map does not cover (and for players it has no data on) the graphs use the daily highscore readings TNT already makes: score, military, resources, trade, trade ships, pillaging, offense, defense, donations, and new chips Master builders, Building levels, Scientists, Research levels (also on ika-map worlds). A line needs two readings, so it begins after the second day. The stored history per category grows from 60 to 200 changes.

### Changed: mine table widths (dev.137)
- The message icon is smaller (narrower slot) and the Share column is wider.

### Fixed: mine table share column (dev.136)
- The share bar fits the narrow column (own small bar), and every name starts at the same place: the message icon has a fixed slot, rows without icon or flag get a blank one.

### Changed: mine table Actions column (dev.135)
- The message icon moves in front of the flag in the Player cell; the Actions column is renamed Share and holds the share bar (the bar no longer sits under the Donated number). Column guess: the last cell of the first row of a player; report has "mine: players table header".

### Changed: no tracking marker in the mine table (dev.134)
- The "Tracked / Track" tag next to player names in the mine table is gone (all players on your islands are followed); the table keeps the game's own layout.

### Fixed: dashboard graph showed only 8 players (dev.133)
- The compact graph now draws the same lines as the Graphs page (the old limit of the 8 smallest left the big ones out). Its legend lists the 12 biggest.

### Changed: stacked side boxes (dev.132)
- The left column now stacks game boxes: Navigation (buttons) and Status; on the Graphs page a third box "Graph settings" holds the metric, period, view and show choices, so the page is all chart; the world map keeps its own box above Navigation.

### Changed: graph on worlds ika-map does not cover (dev.131)
- A short note instead of nothing, and the Graphs button is always there.

### Fixed: graph with falling values (dev.130)
- The graph scale now covers negative values (a dashed zero line is drawn); lines that fall below their start are no longer cut off, in all three views.

### Added: Graphs page (dev.129)
- A "Graphs" button in the navigation box (and a link in the dashboard graph) opens a big graph page: metric, period (7/14/30/90 days/all), view, Show presets (all, biggest 5, smallest 5, only me, none), axes with values and dates, up to 60 players, click a name to hide or show it.

### Changed: general graph (dev.128)
- The donation graph can show other ika-map histories on a 30-day timeline: Donations, Total score, Military, Resources, Trade, Trade ships, Pillaging, Offense, Defense. The picked one is fetched when chosen (5 players per call, once a day per player) and the choice is remembered.

### Changed: navigation box look (dev.127)
- Status as two small rows with a green/amber dot (Highscore n / m, Battles), full-width equal buttons.

### Changed: copy as text (dev.126)
- The player page lost its "Copy as text" and "Stop tracking" buttons. "Copy all as text" in the navigation box now copies the view that is open: dashboard and player as before, every other view (island, battles, one battle, messages, world view) as text read from the screen.

### Changed: graph legend and toggle buttons (dev.125)
- The graph legend wraps and shows "Me"; the sort and graph view buttons are small toggle chips (the chosen one is filled).

### Changed: frames can be moved (dev.124)
- Drag a frame by its title bar to put the dashboard areas in the order you like; the order is remembered with the fold state.

### Changed: folding areas (dev.123)
- Islands, weakest donors, latest battles, donations graph and players each sit in their own frame; click its title bar to fold it. The state is remembered. The checkboxes in the navigation box are gone.

### Added: sort the players (dev.122)
- Buttons above the player frames: Custom (drag), Donated, Last 7 days, Donor rating, Points, Levels, Towns, Latest change, Friend / enemy, Name. Dragging a frame switches back to Custom.

### Changed: you are a followed player (dev.121)
- You get a normal player frame (chip "me"), your towns and donations are tracked like the others; the graph still draws you as the dashed black line. You are left out of the weakest donors list.

### Changed: own player (dev.120)
- Our name is also read from the own row of the mine table, the ika-map read starts at once when it is first found, and the report shows it.

### Added: own player in the donation graph (dev.119)
- Your own player (found from your towns on an island) is read from ika-map with the others and drawn as a thick dashed black line, labelled "Me", so you can compare.

### Changed: island tile image (dev.118)
- The "islands of yours" tile shows only the top third of the game button sprite.

### Changed: navigation box status (dev.117)
- The navigation box shows what the automatic readers do: highscore players read in 24 h, last one, minutes to the next, battles stored and when they were read. An empty Combat reports list now counts as a successful read.

### Changed: donation graph (dev.116)
- The "Donations, last 30 days" graph has three views (Points, % growth, Shape only) so one big player no longer flattens the others, and a click on a name in the legend hides or shows that line.

### Added: Battles (dev.107-117)
- Battle records in the Intelligence Center: the Military window's Combat reports list and every report page the game shows are stored (no extra requests). New "Battles" button in the navigation box, a Battles screen with filter Won/Lost/Draw/Missing, one-battle page (attacker, defender, winners, outcome per round), "Battles with this player" on the player page and a Latest battles block on the dashboard. Reports of lost fleets ("Your troops have been reported missing") are stored as "Missing". The list markup is real (green/red row colour = won/lost, report id, sea or ground type); the report page markup is real too (unit names per type, units and losses per round). The Detailed battle report page only adds attacker units, losses and morale per round to the battle (dev.110); junk rows of dev.109 are removed on first load. Pillage loot ("The following resources have been stolen") is read when the report is opened, land battles with several unit groups get one table per group (dev.113); loot icons are named by their title (Building material = wood, Wine, Sulfur ...). Resource totals of the loot (looted / lost to them, with icons) on the Battles screen, the dashboard and "Battles with this player" (dev.115). Automatic reading (dev.114): when the General turns to alert, or once a day, the Combat reports list is read in the background and up to 12 unread reports are opened, one every 15 s; the report has a "battles: auto reader" entry.

### Added: ika-map automatic, highscore in the background (dev.99-106)
- **ika-map is automatic now** (dev.99, 101, 104, 105): the manual ika-map buttons are gone. On worlds ika-map covers, all followed players (and you) are read once a day, 5 names per call (Donate history and all towns), new players at once; the world map is loaded the first time and then once a day. A failed batch is recorded (`ikaAutoErr`) and tried again after 10 minutes; only a clean run counts as the day's update. Worlds ika-map does not cover (the test world s32-dk) make no call at all. This replaces the earlier "buttons only, never automatic" rule; the third party still only receives public in-game player names.
- **Background highscore read** (dev.97, 98, 105, 106): every followed player is searched in the 13 highscore categories once a day by the game's own search request (not shown, 3 s between categories), one player every 10 minutes; a player that fails is retried after an hour and the next one goes first. A read counts as done only when positions were saved (dev.98); a title in front of the name no longer breaks the match (dev.97). The first read of a category is a baseline.
- Report probes for the state of both readers (dev.100, 106). The Capital icon of the City column is floated to the right (dev.102). dev.103 fixes the ika-map request helper that dev.99 removed by mistake.

### Added: Intelligence Center and player tracking
*(Written at dev.96. Superseded since: the Track star and the Intelligence tab of the options are gone (dev.134, 145), the ika-map box has no button (dev.105), the navigation box has no section toggles (dev.123), and the dashboard is made of folding, draggable frames.)*
- **Player tracker** (dev.40 to dev.62): every other player on an island where you have a town is followed automatically (no extra game requests: it reads the island view and the mine dialog that come through anyway). A **Track** star next to a player's name in the mine dialog follows players on other islands; stopping a player puts the name on an ignore list. Towns, levels, alliance, plague state, donations per day, points and a change log are stored per player (`storage.playerTracker`). Island Info box figures (points, master builders, scientists, military, gold stock) are stored when you click one of the player's towns (`ikariam:player.details.seen`).
- **Intelligence Center** (dev.63 and dev.65; the Spy button next to Refresh, a window `TNTPlayers`): stat tiles with icons (your islands, donated by everyone, donated by you, players followed), **island frames** (click for the island dashboard with both mines, the donors and their ratings, and the players living there), **player frames** (towns, levels, points, donor gauge, donations of the last 7 days, sparkline, last change; drag to reorder, saved), **Weakest donors**, and a player detail with the full history, mines seen (also those without workers) and the exact numbers. A player's name opens the game's Highscore with the name filled in.
- **Friend / neutral / enemy** status per player (click the tag to cycle `?`, friend, neutral, enemy); it colours the player frames, tables and the world map.
- **Donor rating** (our own measure, `src/shared/intel.js`): a player's donations to a mine against the share his workers would ask for. Poor below 0.35x, Low below 0.8x, Fair up to 1.2x, Generous above; nothing given with workers present is a Freeloader.
- **Navigation side box** (dev.88 and dev.89): a real game side box beside the window with toggles for the dashboard sections (Islands, Players, Bad donors), the World view, Diplomacy messages and **Copy all as text**. The same window-plus-side-box technique carries the world map's island panel (see Docs).
- **Highscore scan** (dev.58 to dev.96): clicking a player's name opens the game's Highscore by clicking the game's own menu link (no reload; the old page load is only the fallback), searches the name, reads every category in turn (positions and points per category are stored when they change), returns to the player's page. The category scan runs at most once an hour per player (the game's highscore refreshes hourly; assumed); the window still opens and searches inside that hour.
- **Diplomacy messages frame** (dev.66): the messages saved with Save to TNT can be read, ticked, copied as text and deleted from the dashboard.
- **Copy as text**: the whole overview or one player as plain text (dev.62).

### Added: ika-map (third party, buttons only)
- Player detail has an **ika-map box** (button only, never automatic): all towns with levels and mine levels, alliance history, and the Donate score history with 7 and 30 day gains, read from `api.ika-map.com`. New userscript header `@connect api.ika-map.com` (and `www.ika-map.com` for the list below).
- **World map** frame: draws the world (islands with players, your towns, followed players' towns coloured friend / neutral / enemy) from ika-map's world data (about 2 MB, loaded by button only and kept in storage as occupied islands and followed towns). Wheel and Ctrl+wheel zoom, buttons, drag, axis numbers, a legend with the player list, and an island panel with the players and towns of a clicked island (dev.87 to dev.90).
- ika-map is called at most once per 3 hours per action (dev.88). Which servers and worlds it supports is learned from its own site script (`globalFunctions.js`, it has no list endpoint), cached 7 days (failed tries wait 3 hours) and re-read inside a manual ika-map action when the current world is not on the cached list (dev.91 and dev.92). On unsupported servers or worlds (for example the test server s32-dk) every ika-map feature is hidden and no data call is made.
- This is the first feature that sends anything out of the browser: player names (public in-game names) to ika-map, only when you press a button.

### Added: Diplomacy inbox
- **Save to TNT** in the Diplomatic Advisor inbox (dev.33 to dev.39): a button after the bulk Delete saves the ticked, not yet saved messages (sender, subject, town, date, text; newest last, at most 500, text cut at 5000 characters) into `storage.savedMessages`. A star inside the Action cell marks saved rows. The inbox has its own saved-messages view with select, delete and generate text.

### Added: tooltips and tables
- **Specialty column tooltips** (dev.5 to dev.29): Workshop (damage/armour upgrades per unit, the two transport cargo upgrades, ship capacity bars and fleet totals with the game's own ship pictures), Gods' Shrine (every town's deity from the Worship tab, this town bold, deities in use counted), Temple, Black Market, Trading Post (with the Own offers frame from the Own Offers tab) and Embassy (figures read from each building's view into `city.viewFacts`). Building cells show the same tooltips; Town Hall and Palace tooltips show the Transport frame.
- **Town name tooltip**: city summary from the City Info data (dev.8); the cost table's Missing cell is a coverage bar for goods in transit.
- **Troop transports** (dev.32): the Trade Fleet's "Troop transports" section is parsed (ships, soldiers on board / room) and listed in the Transport frame of the town tooltip with the helm icon; all shipments are listed (dev.7). The real troop markup is not recorded yet (parser is tolerant, see game-mechanics.md).
- **Donation share bar** (dev.30 and dev.31): in the mine dialog's "Other players on this island" table a bar under each player's Donated number (as wide as the number) shows his share of all donations (your own row green, others blue).
- Mine tooltip: the god bonus and the total bonus follow the **live header of every reply** (`activeResourceBonuses`, `activeTradegoodBonuses`, dev.63) instead of the last visit of the mine screen; towns on the same god share the value seen in any of them (dev.64); the Premium production bonus (`activePremiumResourceBonus`, `activePremiumTradegoodBonus`, +20 % while a 24 h Steam Saw / Sulfur paddle wheel is active) is counted too. The Cinetheatre bonus (`activeAdVideo*Bonus`) comes from the same header.

### Changed
- The Players tab of TNT Options is now the **Intelligence** tab and only points to the Intelligence Center.
- The merchantNavy advertising banner is hidden with the other premium banners (dev.55).
- Island dashboard and player detail: mines without workers show the plain donated amount instead of "not enough data" (dev.66 follow-ups).

### Fixed
- Museum > Distribute cultural goods keeps the game's own look: TNT no longer adds trade good icons in that list; it is still sorted in the game's town order.
- `cityOrder` scans are sliced and deduplicated (no more 60 to 116 ms timer callbacks); the `beforeunload` listener is gone.
- Gods' Shrine tooltip crash (`sinceShort` used before it was defined, dev.26).
- Highscore jump keeps the background and window position; no snapshots are taken from a half-changed window; after a category change the select is looked up again, because the game replaces the whole window after every reply (dev.58 to dev.94).

### Docs
- `docs/features.md`, `docs/architecture/game-mechanics.md`, the developer readme, the restructure plan and the event vocabulary were brought up to date for everything above (2026-12-21).
- New in game-mechanics.md: how the game builds windows and side boxes (`changeHTML`: the main box plus every `div.dynamic` in the same HTML becomes a left side box), production bonus fields of the header, the ika-map service, the Highscore window, island data of other players, the Diplomatic Advisor markup.
- Dev report probes (dev builds only) added for: island view and mine table rows of other players, the last 8 replies, production bonuses, the Highscore menu link, the game's view routing and side boxes, Workshop and building views, slow TNT timers.

## [3.3.0] - 2026-12-20

Includes everything built in dev builds 3.2.0-dev.1 to dev.129. The main new things: a common tooltip redesign (resource, town, Population, Free citizens, Gold, Town Hall, Building, Mine) with incoming transports, wine runway and age strip; new Specialty and Happiness columns; config mode (gear) for the limits; shipping fixes; new options.

### Changed (tooltip redesign, dev.41 to dev.129)
- **Resource tooltip** turned around: lists on top (Transport, Production), bars and big figures at the bottom. Warehouse bar with the incoming goods as a light brown part and a Safe bar (safe amount is 100 %); the old Known/now bar is part of the warehouse bar. Production and Transport frames can be turned off in Options > City > Tooltips (*Show Production*, *Show Transports*). Production columns are coloured red to green by rank, with a comparison against the other producers.
- **Transport list** shows a journey progress race-track bar per shipment (orange while loading, then red to green). The journey time is learned when a loading ends.
- **Population, Free citizens and Gold tooltips** are rebuilt in the same layout (header, framed table with colour bars, share bars, big figures, a two-line "vs average" comparison). Population is a job table (wood, luxury, scientists, priests, free). The Gold tooltip has an Income frame (option *Show Income*).
- **Town Hall cell tooltip** redesigned: Town table, housing bar, mood footer, scientist portrait with its cost row, garrison limit icons. The growth figure comes from the Tavern when known.
- **Building cell tooltip** has a *Next level* frame with a cost table (need, have, missing, time to afford).
- **Mine tooltip** restyled like the others; the Next lvl bar glows green when the town's wood covers what is missing (entry above). Mine cells are brown while the mine is upgraded.
- View buttons: the pale building and shipyard pictures are boosted so they are readable.

### Docs
- `docs/features.md`, `docs/architecture/game-mechanics.md` (Tavern growth, transport registration, happiness, specialty, upgrade cost) and the developer readme were updated along the way; README and version text now say 3.3.0.

### Added
- **Mine tooltip: wood enough**: when the town's wood (estimated to now) covers what is still missing for the next mine level, the Next lvl bar glows green, reads "wood enough" and a chip shows how much wood to donate.
- **Max level dropdown** in config mode: per column *Highest building level* (the highest combined level any of your towns has, default) or *Custom* (own number).
- **Happiness column** in City Info (Resources table): the satisfaction of each town as read from its Town Hall view (hover shows the game's mood text, "?" until that Town Hall was opened once). Option *Happiness* (`cityShowHappiness`, on by default) and a Hide column box in config mode.
- **Specialty column** in City Info (Resources table): the icon of the building in position 10 of each town (what the town is special about); click switches to the town and opens that building. Option *Specialty* (`cityShowSpecialty`, on by default) with a dropdown to choose the building position (`cityShowSpecialtyPosition`, default 10) and a Hide column box in config mode.
- **Transports registered right after sending**: after a send from TNT's shipping dialog or the game's own transport dialog, TNT reads the Trade Fleet at once in the background, so the new shipment shows in the tooltips without opening the Merchant Fleet (same option as the background read)
- **Tooltips: age strip**: "seen ... ago" text replaced by a 2 px strip at the bottom of the tooltip (the whole strip fades from clear to red over the first hour of age). The town tooltip shows island and coordinates after the town name in the header
- **Resource tooltip estimate bar**: the "now" chip is a bar (green = last known, orange = extra since, red = used since, text known / now); "full in" is hidden when more than 14 days away
- **Wine runway bar**: counts the wine use only (production ignored), so towns that make wine show it too. the wine header tooltip has a "lasts" column per town. also in the town (city name) tooltip. the wine tooltip of a town shows how long the wine lasts as a bar (full = 14 days): red under 1 day, orange 1 to 7 days, green over 7 days, with "runs out in" on the left and the use per hour on the right. Estimated, as the wine spending per hour is assumed
- **Incoming transports in tooltips**: the town (city name) tooltip lists goods on their way to the town (goods, from which town, arrival time) and each resource tooltip lists the shipments of that resource with the stock after arrival. TNT reads the Trade Fleet view in the background every few minutes (option "Read transports in the background" in the Trade Fleet section of Options, on by default) or when you open it
- **Dev report: transport movements probe** (dev builds only, groundwork for "incoming transports" in the town and resource tooltips): the report now includes the Trade Fleet view HTML and every movement-looking key seen in replies or in the live model, so the real data shape can be read before a parser is written
- **Tables options**: the Military tables section is now "Tables" with an option for each of the four tables (new: Resources table, Buildings table). All off = the panel shows only a quick jump list of your towns.
- **Overview panel options**: the column list in Options > City is in the table's order and can be reordered by drag and drop (columns inside a group, or whole groups); "Show resources" is renamed "Show TNT overview". New options **Town Hall** (on) and **Palace / Governor** (off, new merged column in the Resources table).
- **Config mode (gear button)** in the Resources and Buildings tables: a gear in front of the City label toggles a mode where the first row shows an input under each column (no numbers shown). Resources: the red-background limit per resource, now adjustable and stored (setting `minLimits`; defaults 100,000 wood/wine, 50,000 marble/crystal/sulfur as before). Buildings: the max level per column, replacing the double-click editor (stored `maxedLvl` carries over). Values are saved when the field loses focus. Also: a **Hide column** option per column (setting `hiddenColumns`), Max level for the Town Hall column of the Resources table (shared with the Buildings table), and the Town Hall cell in the Resources table now shows an upgrade in progress (brown) and max level (green). Code: `tnt.tableBuilder.configMode` in `tableBuilder.js`, `getMinLimit/setMinLimit` in `settings.js`.
- **Dim uninhabited islands** (Options, World tab, World map; on by default, setting `worldDimUninhabited`): islands without towns are shown at half brightness on the world map. This was already done by the code but had no option. Code: `tnt.world` in `src/modules/islandInfo/islandInfo.js`.

### Changed
- Resource tooltip: the "not produced here" text is gone for towns that do not produce the resource (the producer towns list stays).
- Options: Navigation and Trade Fleet moved from the World tab to the General tab, Shipping to the City tab (setting keys unchanged). The World tab now holds the world map option.

### Added (other)
- **Mute Cinema videos** (Options, General tab, Interface; on by default, setting `allMuteCinema`): YouTube players in the Cinema start muted. TNT adds `mute=1` to the `youtube.com/embed/...` iframe address (code: `src/shared/youtubeMute.js`, started from `tnt.all`). The speaker button in the player still unmutes. The Cinema markup is not yet recorded, so this matches any YouTube embed iframe on the page.
- Options window: a dynamite bundle icon (inline SVG) in the top-left corner badge, picked from twelve candidates. Position is a first guess; adjust `left`/`top` of `.tntCornerIcon` if it is off.

### Fixed
- Resource and Buildings tables: the merged Palace column header shows only the Palace icon (the Governor's Residence icon is gone; the column still counts both).
- Population tooltip: scientists and priests (from the town's Town Hall view) are now their own rows; the wrong "Other (not split)" row and note are gone, "Other" only shows a real remainder.
- **Shipping: free ships rethought** (dev.22). The dialog no longer opens with 1 merchant ship "0 free" and a stuck "Reading the route". Free merchant ships and freighters are now counted per type as the LOWER of the game's header number, the route read and our ledger of own orders; unknown counts as 0. The dialog starts at 0 ships, picks from the header numbers at once (a freighter if one is free), and refines when the route has been read. The Freighters row is shown whenever the account owns freighters (slider off when none are free). The route read has a 12 second timeout and one retry instead of waiting for ever.
- City tooltip: the "Building X" progress bar showed full; it now fills with elapsed time of the total build time (start and end time from the city reply)

## [3.2.0] - 2026-12-18

Includes everything built in dev builds 3.1.1-dev.1 to dev.101. The main new things: the shipping dialog (drag and drop, several goods, merchant ships and freighters), tooltips with the game's icons everywhere, a Gold column, the game's own town order in TNT tables and lists, more city view options and advisor alerts.

### Added
- **Advisor alerts:** the options *Advisor notifications* and *Notification sound* now do something (they had no code behind them before, also in the old script). When an advisor button in the game header turns to alert, TNT shows a toast on the page, a desktop notification when the browser allows it, and a short beep. The last seen state is stored, so a page reload does not repeat an alert. New module `advisorAlerts` (listed under Modules in the options). The real shape of `headerData.advisors` is not yet confirmed in the game; the parser accepts a class string such as `normalalert` or an object with a class.
- Gold column (City Info): tooltips in the header icon, the total row and every town's cell (net gold per hour with the Town Hall split, 24 h estimate, source and age; header and total: whole-player finances and a per-town table).
- More city view options (Options, City tab, City view), all off by default: **Remove flag and building animations**, **Remove water animation** (sea, river, well), **Remove walking citizens** (also the beach citizens; their speech tooltips go with them) and **Remove dolphins and sea monster**. Settings `cityRemoveFlagAnimations`, `cityRemoveWaterAnimations`, `cityRemoveWalkers`, `cityRemoveSeaCreatures`. Each is a style rule, so it also covers what the game adds later.
- Option **Remove bird animation** (Options, City tab, City view, next to Remove flying shop; setting `cityRemoveBirds`, default on): hides the game's flock of birds (`#walkers .bird`, the game adds them as `div.animation_bird_12steps.bird.birdN` with ids bird27, bird28 ...) with a style rule.
- In the game's lists of your towns the town on screen is bold, and a town name the game rewrites (the dropdown's current town) gets its trade good picture back.
- Dockyard: the town rows (each with a "To the Trading Port" button) are compact so all your towns fit without scrolling.
- The picture of the town's trade good is shown before the town name in the game's lists of your towns. In the Gods' Shrine (Worship tab) the town drop-downs have it, and each deity shows its trade good too (Dionysus wine, Tyche marble, Theia crystal, Hephaestus sulfur, Pan wood, Plutus gold), and the worship rows follow the game's town order.
- **Shipping:** drag a resource number (Resources table) from one town onto the same resource of another town and a dialog asks how many ships to send. Two tabs: **Ships** (stepper and slider, 25/50/75 %, Max = everything free, the last amount on that route) and **By goal** (fill the target, or keep an amount in the source). Every amount is a whole number of ships, with a rounding helper (nearest, up, down) that shows wanted against sent. Reserve rules decide what stays in the source (fixed number, percent of the warehouse, hours of own use for wine, next upgrade, safe amount; the biggest ticked one counts), and wine is never sent below 1 hour of own use. Live before/after bars for both towns, trip time and arrival from the game's own transport view, and warnings (target full, source low, no free ships, loot risk). **One transport can carry several goods, and merchant ships and freighters at once:** the dialog is laid out like the game's own form: a slider and number for each ship type, then a row per resource with a plain number box (max, + room), then helper buttons (Fill target, Keep, 25/50/75 %, Max, Last) that only fill the boxes in, and Fit ships (nearest, up, down) to set the ship numbers from the goods. Nothing is linked live, so a number can always be deleted and retyped. The goods share the ships, each is cut to what its own town can spare after the reserve, the target warnings and the wine rule apply to every good, and the order carries all five cargo fields. Large slow freighters (cargo and trip time from the game's own formula) can be chosen in the dialog (freighters only, no merchant ships added); the order field `usedFreightersShips` comes from a request recorded on a real account. Shift-drop repeats the last amount without the dialog. **Dry run is ON by default** (Options, City tab, Shipping): the dialog and the request are built but nothing is sent until you switch it off. The request shape was recorded on the test account (capture label `transport-send`); see `docs/architecture/game-mechanics.md`.
- Buildings table: the building icons in the header have a real tooltip. Name and max level in the header band, a bar per own town with its level (against the max level setting, which counts the number shown in one cell; an upgrade shows `▸ next level` and the time left), chips with the number of towns that have it, the sum and the best level, the towns that miss it, the next-level cost (the game's resource icons) of the lowest town that can still grow, and a short static line about what the building does (`src/shared/buildingInfo.js`, written by hand). The Palace column covers Palace and Governor's Residence.
- Trade Fleet view (`merchantNavy`) opens with every row expanded: TNT runs the game's own `pulldownAll()` (the "Expand all" arrow) as soon as that arrow appears in the page (a MutationObserver clicks it; no dependence on the view name or on page globals). Option "Expand all rows" on the World tab (setting `merchantNavyExpandAll`, default on). Replaces the old fixed 5 s delay that also clicked every row's button.
- Tooltips show the game's own icons instead of words where the game has a recognisable picture: inhabitants, free citizens, gold, satisfaction (a smiley, the game has no known picture), scientists, research points, action points, ambrosia, time and the transporter ship (column heads and chips of the Town Hall, population, citizens, research and wine tooltips). Hover an icon for its word; if a picture fails to load the short word is shown instead. One helper `src/shared/icons.js`, addresses in docs/icons.md.
- Research tracking: the Research Advisor is read whenever it opens (researches done/open/locked per area, scientists, points, points per hour, next research and ETA per area). A static catalog of 70 researches (cost, prerequisites) lets the Army/Navy unit tooltips show how many researches are missing, their points, a points bar and an estimated time.
- Army and Navy tooltips use the game's resource icons (wood, wine, marble, crystal, sulphur, gold for upkeep, inhabitants) instead of words, and bars: a unit icon tooltip shows hit points, damage, armour and speed as bars against the best unit of its kind plus the building level against what is needed; a count cell shows the unit's share of the town's damage, hit points and upkeep.
- Army and Navy tooltips show much more: per unit the build cost, inhabitants, upkeep, transport load and damage per upkeep; per cell and in the Σ / Dmg tooltips the totals of the group (hit points, max damage, upkeep per hour, inhabitants, transport load, what the units cost to build), per town in the Total row.
- Army and Navy tables dim what you cannot train yet: a cell is dimmed when that town's Barracks (units) or Shipyard (ships) is below the level the unit needs; the header icon is dimmed when a research is missing or no town reaches the level. The unit icon tooltip lists the building level (best town) and the research. Which researches you have is read when you open a unit's help page (click its icon); until then the research shows "unknown" and nothing is dimmed for it. Owning a unit counts as having its research.
- Column order: drag a column header onto another one **of the same group** to reorder the columns inside it, in the Resources, Buildings, Army and Navy tables (City Info, Resources, Military, Mines, each building category, the unit columns). Columns never leave their group; the Army/Navy sum and Dmg columns stay last. The order is remembered after reloads (setting `columnOrder`, shape `{tableId: {group: [keys]}}`).
- Army and Navy tables: a **Dmg** column after the sum with the max damage per town and in the Total row (count x the strongest weapon of each unit type, base values from the game's help pages; accuracy, armor and research are not included). Hover a Dmg cell for the split per unit type. Unit header icons show the unit's stats (hit points, armour, speed, size, weapons), and filled count cells, the sum and the Total row have tooltips. All unit and ship stats are in `src/ikariam/static/unitStats.js` and docs/architecture/game-mechanics.md.
- `npm run verify:once -- --unithelp` records the help page of every unit and ship.
- Army and Navy tables: clicking a unit or ship icon in the header opens that unit's help page in the game (`?view=unitdescription&unitId=<n>&helpId=9` for units, `shipId=<n>&helpId=10` for ships, same idea as the building icons in the Buildings table).
- The Town Hall cell tooltip in the Buildings table now also shows the town's Town Hall view data: population split bar (workers, scientists, priests, citizens), net gold, satisfaction, growth, scientists with research and their cost, housing, corruption, action points and garrison limits (after that town's Town Hall was opened once).
- Population header tooltip has a Scientists column per town (from the stored Town Hall view; "?" until that town's Town Hall was opened once) with a total.
- Town Hall view is read when you open it (net gold, growth, satisfaction and its bonuses, corruption, housing space, garrison limits, action points, population split) and stored per town.
- Ambrosia shows in a golden box in the finance tooltips.
- Tooltip on the Town Hall icon in the City Info header: gold, income, upkeep, scientists, net per hour, gold in 24h, ambrosia, and a table of all towns (Town Hall level, inhabitants, free citizens, net gold, satisfaction) with totals and free transporters.
- Tooltip on the Wood and Luxury icons in the Mines group header: all your saw mills / luxury mines compared per island (level, workers, next level pool, bonus, own production per hour).
- Click the Town Hall level in the Resources table to go to that city and open its Town Hall (same as the Buildings table).
- Resources table tooltips (Layout B) for the cells that had none: city name (construction bar on top, then what happens next: wine runs out, warehouse full), Town Hall (same as the Buildings table), Population (mines / free / other bar and town income), Citizens (free citizens, open mine places), Army and Navy (units by type with the game's tile in front), the Population / Citizens / Army / Navy header icons (one bar split per town), the Total row cells (stock per town, lootable) and the Total label (finances: gold, income, upkeep, scientists, net).
- Resource cell: Safe / Lootable bar (safe = 100 + 480 per warehouse level), wine "runs out in" and "short for 24h", and a table of the towns that produce a resource the town itself does not.
- Town income per town is kept with the mine screen record.

### Changed
- **Debug log replaced by a dev report (dev builds only):** the old log trail (bar, panel with level filters, one line per game event) is gone. A small bar at the bottom right (*Copy report for Claude*) copies one compact text report: version, URL, live probes (module state), named snapshots, problems (warnings, errors, uncaught page errors) and the last 40 event names. Code adds to it with `tnt.debug.report(topic, data)`, `tnt.debug.probe(topic, fn)` and `tnt.debug.trail(text)`; the old `tnt.core.debug.*` calls only keep errors and warnings. It is compiled only into dev builds (build flag `__TNT_DEBUG__`, on for `dev`, off for `prod`); release builds drop it with its styles and the *Dev report bar* option, and the calls are safe no-ops there. `test/unit/release-build.test.mjs` checks both builds.
- **Town order:** TNT now uses the game's own town order (Options > Town Order, also Sort by Custom with Save Order) instead of its own. The Cities tab and TNT's own order setting are removed. The game applies its order only to its city dropdown, so the module (renamed Town order in game lists, always on) still puts the game's other lists of your towns (palace, finances, port, dockyard, shrine and similar) into the game's order. The Resources, Buildings, Army and Navy tables list towns in that order (they used to be sorted by trade good). A saved TNT order is ignored. The order is read from the game's live model (`tnt.ikariam.get.city.order()`), because the header data of a reply comes in id order.
- The Units column header (Resources table) uses the game's helm picture (`ikipedia/helm.png`, the whole tall picture at half size, its white background made see-through with a multiply blend) instead of the general's portrait, and so does the Army view button.
- All TNT tooltips: every town name (headers, city tables, chips, bars) has the picture of the town's trade good in front, like the game lists (`cityLabel()` in `src/shared/icons.js`).
- Mine tooltips: the island names in the Saw mills tooltip also have the island's luxury icon in front (the Luxury mines tooltip already had it).
- Army and Navy tooltips show the Workshop upgrade levels (damage / armour, e.g. +5) once the Workshop was opened. They are shown as the game shows them and not added into the Dmg numbers, because it is not proven whether "+5" means points or percent.
- Army and Navy tables: a unit type none is stationed of shows an empty cell instead of "-"; "?" means the troops of that town were not seen yet.
- Buildings table: cells where the city has no building of that type no longer show a tooltip (it only held the building name).
- Mine tooltip pool bar label shortened to "Next lvl #%" so there is room for the figures.
- Tooltip bars (pool for next level, storage, construction, population) use light fills so the black text in the bar is readable; the dark blue is now a light blue.
- Own production per town (per hour and per 24 h) moved from the mine tooltip to a new tooltip on the resource icons in the table header, with one bar split per town and a legend.
- Tooltips now prefer to sit above the cursor and go below only when there is no room above; the side is kept while the mouse moves so the tip no longer jumps (src/shared/tipPosition.js).

### Fixed
- The gray current-town tint and bold text also hit the Trading Port Transport tab and the "Fleets Being Loaded" rows (they carry the current town id in a link). The tint now only goes on an entry that shows the town's name.
- Remove flying shop did nothing in the city view: the shop is `#cityFlyingShopContainer` (the old code only hid the premium offer box and the left menu shop slots). It is now hidden with a style rule.
- Options > Town Order: the list of towns snapped back while you dragged. TNT's list reorderer no longer touches that editor (the towns still get their trade good picture) and does nothing while a mouse button is held down.
- Header tooltips (Town Hall icon and others) no longer blink away when the mouse arrives from below: the box is non-interactive every time it is shown and is placed from the entry point at once.
- Town Hall header icon tooltip no longer disappears when the mouse moves a few pixels up over the icon: the link around the icon now covers the whole picture (it was smaller, so the top of the icon was outside the hover area).

## [3.1.0] - 2026-12-15

Includes everything built in dev builds 3.0.4-dev.1 to dev.41.

### Added
- Mine tooltip bars: Workers (capacity allows for the game's overload and for people-capped sliders, fractional workers count as full within 1), Donations (own total green, other players alternating reds, share and rank), Pool for next level, and Bonus (parts side by side, percentages rounded to 2 decimals). Segment details on hover.
- A mine dialog opened by TNT's own click or by a page reload is now recorded (it arrives with the page, not as a reply). The town id 0 in that HTML is replaced by the id from the URL; screens of several own towns on one island are merged.
- Resource tooltip: production on its own line above a storage bar with the figures inside.

### Changed
- All tooltips share one compact layout (header band, bar with text, chips, grey footer); building tooltips use the wide box so the header is not cut.
- Army and Navy header icons use the colorful row of the game's sprite strips.

### Fixed
- Max level edit (double-click in the Buildings table) is for the combined level shown in the cell (for example the sum of several warehouses); the merged Palace / Governor's Residence column no longer resets itself, so a new max takes effect.
- City order no longer reorders the mine donation table (own towns were pushed above the player row).
- The donated total is labelled with the player, not a town (the game gives one figure per player).

### Documentation
- game-mechanics.md: mine page-load route, town id 0, per-island merge, capacity and overload rule (marked fitted), tooltip layout; features.md and developer-readme.md brought up to date.

## [3.0.4] - 2026-12-14

### Changed
- Updates now come from Greasy Fork: the release build's `@downloadURL` and `@updateURL` point at the Greasy Fork copy (script 454625) so installs and downloads are counted there. GitHub stays as home page and support link. Dev builds still use the GitHub raw link.

### Documentation
- developer-readme.md: new "Update links" section with the switch-over order.

## [3.0.3] - 2026-12-14

### Added
- Resource number tooltips: hover the number in a resource cell (the whole cell is the hover area) to see production per hour and per 24 hours, the estimated stock now (when the last reading is older than 2 minutes), the time until the warehouse is full and the storage capacity. A city that does not produce the resource says so.
- Mine tooltips: hover a wood or luxury mine level to see the island and level, a running upgrade and its time left, what the next level needs, how much has been donated so far, the workers of your cities, the production bonus with its parts and the production of your own cities on that island. The data comes from the mine screens you open (the game's Saw Mill and luxury mine windows are read for it).
- Click a wood or luxury mine cell in the Mines columns to open that mine as a dialog over the island view (switching to the city first if needed, also across the page reload).
- Table buttons: hovering a table button gives a quick view of that table, and the table you last selected is remembered across page reloads.
- City order now also applies to the tile lists of the Trading Port (transport targets) and other lists that name your cities.

### Changed
- Building tooltips: each resource icon and its number stay on one line, the build time sits on the "Next lvl N" line, and the Palace / Governor's Residence is named correctly.
- The four table buttons are always visible, also while the panel is minimized; a switched-off table keeps a dimmed button.
- A minimized panel expands right after a reload when the mouse already rests on it.
- Tooltips use the full width of their content (numbers bold, no line breaks).

### Documentation
- game-mechanics.md: resource hover, mine screens, warehouse (safe, lootable, capacity), opening a mine screen, Trading Port tiles.

## [3.0.2] - 2026-12-14

### Added
- Buildings table tooltip shows the cost and build time of the next level of each building, read from the building views you open (and from the reply to an upgrade start). A resource the city does not have enough of is shown in red. Buildings you have not opened show a cost scaled from another building of the same type and level in another city, marked with "~". When a cell holds several buildings the header shows the levels (for example "lvl 6 (2/2/2)") and there is one cost block per distinct next level. See docs/architecture/game-mechanics.md.
- Clicking a level number in the Buildings table takes you to that city (if needed, also across the page reload the game does when no dialog is open) and opens the building's dialog (the first building of that cell).

### Changed
- Army and Navy tables: every unit and ship header icon (including the Spartan) now comes from the game's own sprite strips.

### Fixed
- Debug on/off: the saved debug setting is applied after storage has loaded, and the debug bar is really hidden when debug is off.

## [3.0.1] - 2026-12-13

### Added
- Army and Navy tables: the table buttons now show separate Army and Navy tables with the detailed list of land units and ships per city, one column per unit or ship type with the game's own icons in the headers, a sum column and a total row. Read from the "Troops in the town" reply. Options: "Show Army table" and "Show Navy table".
- Four table buttons (resources, buildings, army, navy) in the City cell of the panel, next to the minimize and city switcher buttons.
- Minimized panel: hovering a City cell expands all tables until the mouse leaves, and the minimized state is remembered across page reloads.
- City order: a new Cities tab in the options lets you arrange your own cities (arrows or drag) and switch on "Use my city order". TNT's tables and every game list that shows only your cities (city dropdown, palace, finances, port, transport targets and similar) then follow it. The order is stored per account; new cities go last, removed ones are ignored.
- "Remove premium offers" now also hides the premium banner.

### Changed
- The options dialog opens as a compact native game window with four tabs (General, City, Island, World), collapsible sections, two columns and "?" help tooltips; it refits to its content.
- Buildings table: a building that is being upgraded is shown in the upgrading colour even when it is at max level.
- Panel layout: City header text and button block no longer overlap; Army and Navy icons share the building icon height.

## [3.0.0] - 2026-12-07

### Changed
- The script is now built from ES modules with esbuild; behaviour of the existing features is checked against 2.1.3 by an automated comparison.
- One observer reads every game reply and the first page load, and announces changes as `ikariam:*` events. Features read data through read-only getters (`tnt.ikariam.get.*`) instead of scraping the page.
- Advisor/view tweaks, city data collection and the city list now use those getters; the old reads remain only as a fallback.
- City switching goes through a single command (`tnt.ikariam.do.city.switchTo`).
- Settings and city data are stored under separate namespaced keys (`tnt:core`, `tnt:settings`, `tnt:ikariam`). The old `tnt_storage` is kept untouched as a backup and used as fallback.

### Added
- Island data is read from island replies and the island page (`tnt.ikariam.get.island.current()`).
- Options dialog: a Modules section to switch modules on and off.
- Plugin host: `tnt.registerPlugin({ id, init(api) })` with a read-only API and error isolation.

- Resource view: Military columns (units and ships per city), Mines columns (wood and luxury mine level, shared by all cities on the island), column groups can be reordered by dragging their headers (order is saved), empty groups are hidden, and a "Show mines" setting.
- City data is updated from the content of every game reply (buildings and construction in any view, all own cities from the city dropdown).

### Fixed
- Town Hall level and the building list no longer depend on the page layout.
- Unchecked resource view options now stay unchecked (a never-stored option was treated as off).
- City switching uses the game's own city-change call, continues the tour when the city has changed, and waits 1.5 s between cities to stay within the game's request limit.
- The debug log panel no longer pushes the Advisor out of view.

## [2.1.0] - 2026-03-24

### Fixed
- Tooltip separator now renders as a true sub-pixel line (0.5px) in BubbleTips to avoid appearing too thick.

## [2.0.0] - 2025-07-05

### Added
- Major refactor: modularized core script, separated building/resource logic into internal modules.
- Tooltip system foundation: new tooltip templates and structure for future enhancements.
- Enhanced settings management: new storage structure, layout preferences, and feature toggles.
- Expanded utility functions for DOM and data handling.
- Improved UI module for dynamic DOM manipulation and event binding.
- More robust data collection and table-building logic.

### Changed
- Improved city switching and building detection logic.
- Codebase restructured for maintainability and scalability.
- Project now ready for advanced features and easier integration.

### Fixed
- Various minor bugs and inconsistencies from previous versions.


## [1.5.27] - 2025-06-19

### Added
- Project structure reorganization for better maintainability
- Hidden AI workspace with comprehensive development context
- Automated migration scripts for clean file organization
- Enhanced project status tracking and documentation

### Changed
- Moved version logs and AI references to hidden .ai/ folder
- Consolidated admin files in single admin/ directory
- Improved file naming conventions following industry standards
- Updated command system for new file structure

## [1.5.26] - 2025-06-16

### Added
- Enhanced resource table with construction highlighting
- Automated city switching for multi-city management
- Building overview with categorized display
- Visual progress indicators during city switching
- Comprehensive data collection and storage system

### Fixed
- City ID detection reliability improved across all scenarios
- Premium shop elements stay hidden during background updates
- Resource table visual styling consistency
- Control button positioning and functionality

### Changed
- Improved table styling with professional visual hierarchy
- Enhanced city switching timing and reliability
- Better separation between own cities and foreign cities
- Optimized data collection for better performance

## [1.5.25] - 2025-06-15

### Added
- Complete building detection and categorization system
- Visual construction status highlighting
- Automated city data collection

### Fixed
- Building level detection accuracy
- Table rendering performance issues

## [1.5.24] - 2025-06-14

### Added
- Initial comprehensive table system
- Resource management across multiple cities
- Basic city switching functionality

### Fixed
- Core functionality stability
- Data collection reliability

---

## Release Process

This project follows semantic versioning:
- **MAJOR** version for incompatible API changes
- **MINOR** version for backwards-compatible functionality additions  
- **PATCH** version for backwards-compatible bug fixes

For complete development history, see the internal version log.
