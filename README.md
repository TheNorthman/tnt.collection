# TNT Collection

Current version: **3.6.0** (see [CHANGELOG.md](CHANGELOG.md)).

TNT Collection is a user-friendly toolkit for Ikariam players who want better city management, faster planning, and fewer manual clicks.

## 🖼️ Screenshots

<a href="https://raw.githubusercontent.com/TheNorthman/tnt.collection/main/docs/screenshots/ResourceOverview.png" target="_blank">
  <img src="https://raw.githubusercontent.com/TheNorthman/tnt.collection/main/docs/screenshots/ResourceOverview.png" width="25%" alt="Resource overview screenshot">
</a>
<a href="https://raw.githubusercontent.com/TheNorthman/tnt.collection/main/docs/screenshots/BuildingOverview.png" target="_blank">
  <img src="https://raw.githubusercontent.com/TheNorthman/tnt.collection/main/docs/screenshots/BuildingOverview.png" width="25%" alt="Building overview screenshot">
</a>

*Click an image to view full size.*

## 🎯 What it does for you

- One overview of all your cities: resources, gold, population, military, mines and buildings, with the next upgrade cost of every building
- Send goods between your towns by dragging a number onto another town (merchant ships and freighters, several goods in one transport)
- Tooltips with bars and the game's own icons: production, storage, mines, finances, units and research
- A notice when an advisor turns to alert
- One-click city switching and a refresh tour that updates every city
- Colour-coded status: warehouses nearly full, low stock, construction in progress
- Reorderable column groups, saved between sessions
- Town levels on the island view
- Dev builds: an **Intelligence Center** (the eye button in the TNT panel) follows the players on your islands: donations, scores, graphs, battles and spies; and the Options window has a navigation box with the game's own pictures
- Dev builds also have Transport columns (strips per shipment and troop movement), Army and Navy tables with quick send, draggable Big Full Army / Navy handles with a build menu, units in training, queued building levels and a profiler report for big empires
- Saved window layout, and optional cleanup of premium offers and other clutter
- Everything stays in your browser; nothing is sent anywhere except, in dev builds on worlds ika-map.com covers, the public in-game names of players on your islands (to api.ika-map.com, once a day) for the Intelligence Center graphs

## 🚀 Quick start (end-user)

1. Install a userscript manager: Tampermonkey / Violentmonkey / Greasemonkey
2. Install **TNT Collection** from [Greasy Fork](https://greasyfork.org/scripts/454625), or add `dist/tnt.collection.user.js` from this repository. Updates arrive automatically from Greasy Fork.
3. Open Ikariam and log in. The overview panel appears on the city view, and **TNT Options** appears in the top bar.
4. Open **TNT Options** to choose what to show. **Close and refresh** applies the changes.

All tooltips (resources, mines, buildings) share one compact layout with bars and chips.

Upgrading from 2.x: your old data is kept and migrated automatically.

## 🧰 Main features

- **Resource table**: city level, population, citizens, gold per hour, wood, wine, marble, crystal, sulphur, military units and ships, wood and luxury mine levels, with totals; hover a number for production (1 h / 24 h), time until full and estimated stock, hover a mine level for upgrade need, workers, donations, pool and bonus bars, click a mine to open it
- **Building table**: the level of every building in every city, with construction in progress marked; the tooltip shows the cost and build time of the next level (red when a resource is lacking), and a click on a level opens that building's dialog
- **Army and Navy tables**: land units and ships per city with the game's own icons, sums and totals
- **Town order**: TNT's tables and the game's lists of your towns use the game's own town order (Options > Town Order); each town name shows its trade good
- **Shipping**: drag a resource number onto the same resource of another town; the dialog works out ships and amounts, with reserve rules for what stays behind. Dry run is on by default (nothing is sent until you switch it off in Options > World)
- **Advisor alerts**: toast, desktop notification and a short beep when an advisor button turns to alert
- **Quick view**: hover a table button to peek at that table; the last table you chose is remembered
- **Refresh tour**: visits all your cities with the game's own city switch and returns to where you started
- **Island view**: town level shown next to every city
- **Layout keeper**: remembers the position of the main window, sidebar and city map
- **Cleanup and tweaks**: premium offers, flying shop, birds, optional removal of other city view animations, footer navigation, some advisor clutter; the Trade Fleet opens with every row expanded
- **Modules and plugins**: switch feature modules on and off in the options; third-party plugins can read game data through a safe API

See [docs/features.md](docs/features.md) for the full description and [docs/plugins.md](docs/plugins.md) for plugin authors. Developer notes are in [docs/developer-readme.md](docs/developer-readme.md); the architecture is in [docs/architecture/](docs/architecture/).

## 💬 Support

Need help? Open an issue at [github.com/TheNorthman/tnt.collection/issues](https://github.com/TheNorthman/tnt.collection/issues)

## 📄 License

MIT License

---

> Built for Ikariam players who want faster resources and building overview, clearer building status, and simpler city workflows.
