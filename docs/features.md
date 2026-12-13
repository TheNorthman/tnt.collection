# TNT Collection 3.0.2: features

TNT Collection adds an overview of all your cities to Ikariam and removes some clutter. Everything is switched on or off in **TNT Options** (the link in the top bar, next to the server time). **Close and refresh** applies the changes.

## City overview panel

A panel on the city view shows one row per city, sorted by the trade good the city produces. Your current city is highlighted. Click a city name to switch to that city. The buttons on the panel:

- **Minimize / maximize** the panel.
- **Switch table**: four buttons switch between the Resource, Building, Army and Navy tables.
- **Refresh**: tours all your cities one by one so the overview is up to date (see *Refresh tour*).

### Resource table

Column groups, each of which can be switched on or off in the options:

| Group | Columns |
|---|---|
| City | city level (Town Hall), population, citizens |
| Resources | wood, wine, marble, crystal, sulphur |
| Military | land units and ships per city (updated when the game shows the city's troops) |
| Mines | wood mine level and luxury mine level of the city's island (shared by all your cities on the same island) |

Four buttons at the top left of the panel (next to the minimize and refresh buttons) switch between the tables: Resources, Buildings, **Army** and **Navy**. Army and Navy list one column per land unit type and ship type (the game's own icon in the header, taken from the game's unit sprites), a sum column and a Total row; both can be switched off in the options.

A **Total** row sums the columns. Cells are highlighted when a warehouse is almost full or a stock is low. Hover a resource icon to see production for 1 hour and 24 hours.

You can **drag a group header** onto another one to change the order of the groups. The order is saved. Groups with nothing to show are hidden.

### Building table

One column per building type, one row per city, with the level of each building. Cities with a construction in progress are colour-coded (a building being upgraded is brown even at max level, max level is green otherwise).

- **Tooltip**: hover a cell. The bold header shows the building and its level (several buildings of one type show for example `lvl 6 (2/2/2)`). Each building line shows its position and level, what is being upgraded, and **Next lvl N** with the cost (with the game's resource icons) and the build time. A resource the city does not have enough of is red and bold.
- **Where the costs come from**: the script reads the "Needed for level N" box of every building dialog you open (and of the reply when you start an upgrade) and stores one cost per city and building. A building you have not opened shows a cost scaled from the same building type and level in another city, marked with **~** (the game's cost differs between cities because of the Carpenter, Wine Press, Architect, Optician and Firework Test Area). Scaled numbers are within a few resources of the game's own. A building that was never opened in any city shows no cost. Details: `docs/architecture/game-mechanics.md`.
- **Click a level** to go to that city and open that building's dialog (the first building of that cell). If the game has to reload the page for the city switch, the dialog opens as soon as the new page is ready. Double-click a maxed level to edit it by hand.

### Refresh tour

The tour switches through your cities with the game's own city-change request, waits 1.5 seconds between cities and returns to the city you started in. The data of each city is also updated from the game's replies whenever you visit it normally, so the tour is only needed to refresh cities you have not opened for a while.

## Other features

- **City order**: in the options, the *Cities* tab lists your cities. Move them with the arrows or drag them, tick *Use my city order* and press Save. TNT's tables and the game's own city lists (city dropdown, palace, finances, port, transport targets and other lists made only of your cities) then use that order. Switched off by default; new cities are added at the end. The debug log (level 2) names each list that was reordered.
- **Island view**: shows the town level next to every city on the island (option *Show Town Levels on Islands*).
- **Layout keeper**: remembers the position of the main window, the sidebar and the city map and restores them after a reload (option *Auto-save and restore layout*, with *Capture current layout* and *Reset saved layout*).
- **Cleanup**: remove premium offers, the flying shop and the footer navigation; make the footer coordinate fields numeric.
- **Advisor tweaks**: hides some of the clutter in the trade, military, research and diplomacy advisors, and the transport screen (for example the premium jet-propulsion option).
- **Debug log**: optional log panel with four levels (errors only, important, warnings, verbose). It is hidden when debug is off.
- **Modules**: the *Modules* section in the options lists the script's feature modules with an on/off checkbox each.

## Your data

The script keeps its data in your browser only (localStorage). Nothing is sent anywhere. Version 3.0.0 and later store settings and city data under separate keys (`tnt:core`, `tnt:settings`, `tnt:ikariam`). Your old `tnt_storage` data is left untouched (and copied to `tnt_storage.bak`), so downgrading to 2.x still works.

## Known limitations

- Foreign cities are not collected yet (the game only shows them when you have a spy in the city).
- The trade advisor tweak currently finds nothing to hide.
- Building costs are only known for buildings you have opened (or can be scaled from another city).
- Military columns and the Army and Navy tables only show data after the game has shown the city's troops once (open the military advisor's troops tab in each city).
