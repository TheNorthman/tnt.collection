# The data store

The goal, the rules and the road ahead are in `api.md`; this file lists what the store holds. TNT is an API over Ikariam. Everything the game shows is read into one store, and tables, tooltips and plugins only read that store, so a figure on screen can be trusted and lags as little as possible. This file describes what is built; the table below lists the fields (3.6.0-dev.47 onwards).

## The chain

1. **Game**: server replies, page loads, and changes the game's own scripts make on screen.
2. **Readers** (`src/ikariam/`): the only code that looks at the game. They read when the data arrives or the screen changes, not after waiting times.
3. **Store** (`src/ikariam/facts.js`, saved under `tnt:facts`): per town and field one value with the time it was seen, its source and, where needed, extra data (`meta`). The newest sighting wins. It is saved at once and survives page reloads.
4. **Signal**: `ikariam:data.changed` with `{ cityId, fields }` when a value really changed (`batch: true` = one of many reads whose caller draws once at the end).
5. **API**: `tnt.ikariam.get.*`.
6. **Modules and plugins** read the API. `src/modules/resourceOverview/refresh.js` draws the tables once per change.

Only files under `src/ikariam` write to the store.

## What is in it now

| Field | Filled by |
|---|---|
| `city.resources`, `city.capacity`, `city.production` | the header of any reply, or the first read of a page (`cityStore.js`) |
| `city.buildings`, `city.info` | the town data of a reply or page (buildings, construction) |
| `wine.header` | the header's `wineSpendings` |
| `wine.perHour` | header (only when its figure moved or agrees, it may lag behind a change), Tavern window, accepted Cheers! or TNT order, premium Resources tab |
| `wine.bonus` | Town Hall, Tavern window, accepted order |
| `happiness.satisfaction` | Town Hall, premium Citizens tab; `meta.wineBonus` / `meta.treatyBonus` = the wine and treaty bonus it was read with |
| `culture.bonus` | satisfaction from the town's cultural treaties (50 each): Town Hall, Museum list, saved distribution |
| `happiness.mood` | Town Hall word, Tavern smiley, Museum list |
| `growth.perHour` | Town Hall, Tavern, premium Citizens tab |
| `scientists.count` | Academy slider data of a reply, Academy window of a page load, accepted Confirm, Town Hall, premium Citizens tab |
| `townHall.figures` | Town Hall view: everything it said, as one group (`get.city.townHall`); a value a later sighting does not give stays |
| `culture.treaties` | Museum > Distribute cultural goods: treaties in the town and the museum's places (`get.city.culture`) |
| `culture.total` (player) | the same view: the empire's treaties (`get.player.culture`) |
| `build.costs` | the "Needed for level N" box of a building view, per building slot (`get.city.upgradeCosts`) |
| `scientists.max` | the same Academy and premium sources; `meta.level` = the Academy level it was seen at |
| `workers.wood`, `workers.luxury`, `workers.priests` | Town Hall view, accepted Town Hall Save |
| `training.army`, `training.fleet` | Barracks / Shipyard window (`trainingWatch.js`): batches `{units, endAt, startAt}` |
| `units.army`, `units.fleet` | the figure under each unit in the same windows |
| `troops.counted` | TNT's count of the units and war ships of an own town (`troopStore.js`): the troops view and the Barracks / Shipyard, with moves, sends and finished training since (`get.military.counts`) |
| `shrine.worship` (player) | Gods' Shrine, Worship tab (`shrineWatch.js`): rows `{cityId, city, god, since}` |
| `news.production`, `news.bonuses`, `news.occupations`, `news.serverOffsetMs` (player) | Mayor's Town News (`townNewsWatch.js`): the rows of the page last seen |
| `workshop.damage.<unit>`, `workshop.armor.<unit>`, `workshop.cargo.<ship>` (player) | Workshop (`workshopWatch.js`): the level the player has |
| `view.<building>.<figure>` | Temple, Black Market, Trading Post, Embassy views (`viewFactsWatch.js`); the Temple's priests go to `workers.priests` (also on an accepted Confirm, as are the Own Offers) |
| `research.*` (player) | Research Advisor replies; unit help pages (`research.done.<id>`) |
| `upkeep.army`, `upkeep.fleet` (player) | Finances screen: research discount in % |
| `finances.<figure>`, `transporters.<figure>` (player) | the header of every reply |
| `foreign.<town id>` (player) | City view of a foreign town (occupied, spied): its buildings |
| `abroad.<town id>` (player) | "Occupied Town" window (opened by the player or read by TNT): own units per home town, and the garrison |
| `movements.fleets` (player) | Trade Fleet (opened by the player or read by TNT): transports with arrival times |
| `movements.troops` (player) | General's Troop movements: soldiers and war ships with arrival times |
| islands (own key `tnt:islands`, `islandStore.js`) | the island view: towns with owner and alliance ids, mine and wonder levels; other players are derived from them |
| `build.queue` | Building Construction List (source `list`); entries dropped by replies (source `reply`) |

Read with `get.city.wine(id)`, `get.city.happiness(id)`, `get.city.scientists(id)`, `get.city.workers(id)`, `get.city.training(id)`, `get.city.unitCounts(id)`, `get.player.shrine()`, `get.player.townNews()`, `get.player.workshop()`, `get.player.research()`, `get.player.upkeepDiscount()`, `get.player.finances()`, `get.military.transporters()`, `get.military.fleets()`, `get.military.troops()`, `get.military.abroad()`, `get.military.foreignTowns()`, `get.island.get(id)`, `get.island.list()`, `get.players.get(id)`, `get.players.list()`, `get.city.viewFigures(id)` and `get.city.buildQueue(id)`. The rule for a satisfaction figure after a wine change, and for the smiley that goes with it, is in `src/shared/happiness.js`.

The Tavern window is read by `src/ikariam/tavernWatch.js`: at the change of the window until the player's first click or key press (the slider only shows a preview), and after "Cheers!" from the level chosen at the click once the reply confirms it.

The Academy is read by `src/ikariam/academyWatch.js` in the same way as the Tavern, except that a window opened by a reply is never read from the page: the reply carries its slider. `withFacts.js` leaves out places seen at another Academy level.

The Town Hall's Save is read by `src/ikariam/townHallWatch.js` (workers, from the form at the click, once confirmed) and `observer.js` `partialTownHall` (the template figures of the reply, which has no view).

The building queue is read by `src/ikariam/queueWatch.js` whenever the list changes on screen, for the town named in its links. While the list is open it decides alone. While it is closed, every reply about the town may only take entries away (`stillWaiting` in `queueView.js`), never add one.

## Not moved yet

The `get.city.resources`, `production`, `buildings` and `core` getters take this page's sighting, or the stored one where that is newer or all there is (`stale: true`, `saved: true`). Since dev.67-72 the tables and tooltips take stock, storage, production, wine, happiness, growth, scientists, workers, the building queue, buildings, Town Hall figures, upgrade costs and building view figures from the API. The rest still lives in the observer's memory and in the town records (`tnt.data.storage.city`); `resourceOverview/towns.js` hands out a record with the store's figures added (`src/shared/withFacts.js`). What is missing and in which order it moves is in `api.md`.
