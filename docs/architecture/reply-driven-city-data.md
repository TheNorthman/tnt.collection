# Reply-driven city data (findings and what changed)

Source: 225 recorded replies from the test account (Bangkok), `docs/architecture/ikariam-event-vocabulary-v1.md`, `src/ikariam/observer.js`.

## Which game replies carry which city data

Only AJAX replies whose body is an array of `[method, params]` matter. Everything else in the recordings is lobby traffic.

| Reply (method) | Seen on | Carries |
|---|---|---|
| `updateGlobalData` -> `headerData` | every building view, action, speed-up, island/city refresh (199, 207, 210, 216-219, 224) | gold, income, upkeep, ambrosia, `currentResources` (5 resources, population, citizens), `maxResources`, `resourceProduction`, `tradegoodProduction`, `producedTradegood`, `wineSpendings`, transporters, `relatedCity.owncity`, `cityDropdownMenu` (id, name, coords, tradegood, relationship of **every** own city, plus `selectedCity`) |
| `updateGlobalData` -> `backgroundData` (city) | same replies | `id`, `name`, `isCapital`, owner, `islandId`/name/coords, `position[]` (every slot: building type, level, `canUpgrade`, `isBusy`, `completed`), top-level `underConstruction` slot, `startUpgradeTime`, `endUpgradeTime`, `constructionList*` |
| `updateGlobalData` -> `backgroundData` (island) | `cityDetails` popup on a foreign city (224), island view | island id/name/type, `cities[]` (id, name, owner, level); no `position` |
| `updateGlobalData` with `updateGlobalDataOnly` | the refresh after an upgrade (210) | header + city background, no view change |
| `changeView` | all view switches | view name and HTML only (no city data) |
| `updateTemplateData` | town hall, warehouse, city details | page-specific text (occupied space, secure/plunderable resources, foreign city name/level/owner); not stored |
| `provideFeedback`, `popupData`, `*IngameCounterData`, `updateBacklink` | actions | no city data |
| `queueETA` (top-level of `updateGlobalData`) | upgrades | construction end timestamps with city name |

Not in any reply: army and fleet counts (still read from `ikariam.model`), foreign-city buildings (needs a spy, cannot be recorded on the test account).

## What was stored from the DOM or page load before, and where it comes from now

| Stored field | Before | Now |
|---|---|---|
| resources, production, capacity, name | getters (header), current city only | unchanged |
| buildings, `hasConstruction` | city page scan, only in city view | the reply/page background in any view; scan only as fallback in city view |
| `constructionEnd` (new, ms) | not stored | `endUpgradeTime` of the city background |
| `isCapital`, `islandId` (new) | not stored | city background |
| name, coords, trade good of cities that are not current | only when that city was visited | the header dropdown list on every reply, for stored own cities |
| updates from a reply without header | ignored | a city background alone refreshes buildings/construction |
| city page at first load | DOM scan | `ikariam.backgroundView.screen.data` when it names an own city |

## Safety rule (the earlier wipe bug)

The observer files each part under the id it describes: header under the dropdown's selected city, background under the id inside it, and only if the dropdown list says that id is `ownCity`. A header-less reply for a foreign or unknown city is never filed, so it cannot overwrite an own city's record. Tests: `observer.test.mjs`, `dataCollector.test.mjs`.

## Still open
Note (2026-12-31): this file describes the state around 3.0.0. Army and navy counts are now read from the game's views and lists (see game-mechanics.md), and buildings of foreign towns are stored when the game shows them.

Army/fleet from the header replies (not found), foreign-city domain, removing the remaining legacy fallbacks (step 9), `queueETA` for a cross-city construction overview.
