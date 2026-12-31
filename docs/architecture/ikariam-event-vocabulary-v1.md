# Ikariam Event Vocabulary v1 (design draft)

Status: **historical design document** (written as a draft, since implemented; the events and getters that exist today are in `src/ikariam/`, and `docs/plugins.md` lists the plugin surface). The text below describes the old v2.1.3 script.
Original status: draft for review, no implementation. Closes spec holes 10.1 (event vocabulary) and proposes a starting point for 10.2 (getter surface).
Based on Architecture v1 (Foundation Spec) and a read of branch `copilot/expand-tnt-collection-userscript` @ a1170d8 (v2.1.3: core.js, dataCollector, citySwitcher, tableBuilder, tooltip, debug). This branch is `main` plus military-units/navy columns; see section 1.4 for what the revision added and for the separate `dev` branch. Revision 3 also checks every claim about the game against the Ikariam v17.6.1 client files in `docs/ikariam-files` (section 1.5), which corrects several things from the earlier drafts.

---

## 1. What the current script actually hooks and parses

This is the ground truth the vocabulary has to map onto.

### 1.1 Hooks (all in `core.js`, `tnt.core.events.ikariam.override()`)

The script wraps three `ajax.Responder` methods. In every case the original runs first, then TNT code runs.

| Ikariam method | Fires when | What TNT does after it today |
|---|---|---|
| `updateGlobalData(response)` | Every server response carrying global/model data (resources, gold, city list, etc.) | `dataCollector.update()` + `show()`, `tnt.all()` |
| `updateBackgroundData(response)` | Background view data refreshed (city/island/world) | UI tweaks in city view; auto "set max" on plunder/deployment views |
| `changeView(response)` | A template view (dialog/advisor/building) opens | Re-apply layout; per-view UI hacks (`townHall`, `tradeAdvisor`, `merchantNavy`, `plunder`...) |

This is unchanged on the copilot branch. The wrap is installed once, at init, only if `ajax.Responder` already exists. If it does not, the script logs and silently skips. There is no retry.

### 1.2 Data read from the game

All reads are "live" reads of the current page state. There is no snapshot. Section 1.5 and section 5.0 describe a better source: the response stream itself, with a model read only at bootstrap.

| Domain | Source today |
|---|---|
| Player id, ally id, has-ally | `ikariam.model.avatarId`, `avatarAllyId`, `hasAlly` |
| Finances | `ikariam.model.gold`, `ambrosia`, `income`, `upkeep`, `sciencetistsUpkeep`, `godGoldResult`. **The game property is `scientistsUpkeep`; TNT's spelling never matches** (see 1.5) |
| City list | `ikariam.model.relatedCityData` (`city_<id>` -> `{name, coordinates}`), `selectedCity` |
| Current city id | URL `cityId`/`currentCityId`, else model `selectedCity`, else `#js_GlobalMenu_citySelect`, else first city |
| Resources | `ikariam.model.currentResources` (`resource`=wood, `1..4`=wine/marble/crystal/sulfur, `population`, `citizens`), `maxResources.resource`, `wineSpending`. **The game property is `wineSpendings` (plural)** (see 1.5) |
| Production | `ikariam.model.resourceProduction`, `tradegoodProduction`, `producedTradegood` |
| City level, coords | DOM: `#js_CityPosition0Level`, `#js_islandBreadCoords` |
| Own vs foreign | `ikariam.model.isOwnCity` |
| Foreign city | `ikariam.backgroundView.screen.data.{name,ownerName,ownerId}`; spy access from DOM (`.spy_warning`, `#js_spiesInsideText`) |
| Buildings | **DOM scan** of `div[id^=position].building` / `#js_CityPosition*`, only while `body#city` |
| Transporters | `ikariam.model.freeTransporters`, `maxTransporters` |
| Military units, navy (new on copilot branch) | `ikariam.model.army` and `ikariam.model.fleet`, summed by `tnt.get.military.units.total()` / `navy.total()`; `null` if missing; stored per city as `militaryUnits` / `navy`. **Neither property exists on the v17.6.1 model** (see 1.5) |
| Current view | `body#id` and `ikariam.templateView.id` (two different things, see 2.4) |

### 1.3 Things that are *not* game data and must stay out of the Ikariam module

Layout capture/restore (`ikariam.mainbox_x`, `sidebar_*`, `worldview_scale_city`), options dialog, tooltips, table rendering, premium-offer hiding. These are UI/Core concerns.

### 1.4 What the copilot branch changed relative to `main`

Only the military domain (plus version 2.1.3 and a `/copilot` userscript namespace):

- New getters `tnt.get.military.units.total()` and `navy.total()`, both returning `null` when unavailable.
- `dataCollector.collectOwnCityData` stores `militaryUnits` and `navy` per own city and, when the read is `null`, **keeps the previous stored value** instead of overwriting it. `calculateTotals` sums them and leaves the total `null` if no city has data.
- `tableBuilder` adds a "Military" column group; two new settings `cityShowMilitaryUnits`, `cityShowNavy`.
- No new hooks and no new events.

Not in the base but worth knowing: the separate `dev` branch (does not contain the copilot changes) adds a `cityListSorter` module, wraps `ikariam.controller.ajaxResponder.parseResponse` (a fourth hook point), comments out the `changeView` override, and contains `docs/New Structure v3.0.md`, which is the architecture spec. See open question 12.

### 1.5 Verified against the Ikariam v17.6.1 client files

Source: the files in `docs/ikariam-files` (the main game script is `1129e5bc...js`, the city screen is `e246842d...js`). These findings change the design, so they are listed first.

**How a response reaches the game.** Every AJAX reply is a JSON array of `[methodName, params]` tuples. `ajax.Responder.parseResponse(response)` loops over the tuples and calls `this[methodName](params)` for each. The methods are: `updateGlobalData`, `updateBackgroundData`, `updateTemplateData`, `updateViewScriptData`, `updateBacklink`, `changeView`, `addWindow`, `closeView`, `changeHTML`, `createView`, `popupData`, `questData`, `provideFeedback`, `ingameCounterData`, `removeIngameCounterData`, `achievementPopupData`, `reload`, `evalScript` and `custom`. So `parseResponse` is a single choke point that sees the whole response, while the three methods TNT wraps today only see their own tuple.

**What each data-carrying method delivers.**

| Method | Payload | Game effect |
|---|---|---|
| `updateGlobalData` | A dict. Key `headerData` goes to `ikariam.model.updateGlobalData`; key `backgroundData` goes to `screen.update(...)`; also `viewparameters`, `time`, `actionRequest`, `friends`, `queueETA`, others | The model merges `headerData` only into properties that already exist on it, and only when the value changed. Handles `cityDropdownMenu` (city list), `relatedCity` (own/foreign), `advisors`, `producedTradegood`, bonuses |
| `updateBackgroundData` | The background data object for the current screen | `screen.update(data)` |
| `changeView` | `[viewId, html, params]` | Builds the dialog/template view; `viewId` is the template id |

**The city background data is structured.** The city screen update receives an object with `id`, `name`, `ownerId`, `islandId`, `islandName`, `islandXCoord`, `islandYCoord`, `position[]` (each with `name`, `level`, `building`, `completed`, `inConstructionList`, `isBusy`), `constructionListStart/End`, `startUpgradeTime`, `endUpgradeTime`. The game itself decides "own city" with `ownerId === ikariam.model.avatarId`. So buildings, city level (position 0), island coordinates and construction state are all available without scraping the DOM. The current `scanAllBuildings()`, `#js_CityPosition0Level` and `#js_islandBreadCoords` reads are unnecessary.

**First load is separate from the stream.** Initial values come from an inline `ikariam.model.init({...})` call (resources, `maxResources`, production, `relatedCityData`, `gold`, `income`, `upkeep`, `scientistsUpkeep`, `godGoldResult`, `wineSpendings`, `isOwnCity`, ...). That happens before any AJAX reply, so a hook installed at document-ready cannot see it as a response; it must be read from the model once. This confirms your point: stream-first, with a model read at bootstrap.

**The responder is copied, not shared.** On the first AJAX reply the controller creates `ikariam.controller.ajaxResponder = ikariam.getClass(ajax.Responder, response)`, which copies `ajax.Responder`'s methods into a new class instance. Later replies call `parseResponse` on that instance. Consequences:
- Wrapping `ajax.Responder` only works if it happens **before the first AJAX reply**. After that, `ikariam.controller.ajaxResponder` must be wrapped as well. The `dev` branch's `parseResponse` hook on `ikariam.controller.ajaxResponder` exists for this reason.
- The current hook silently does nothing if it is installed too late. It needs a guard, the `hook.failed` event, and wrapping of both objects.

**Bugs in the current code found by this check** (not fixed; implementation is out of scope):
- `tnt.get.city.resources.wineSpending()` reads `ikariam.model.wineSpending`; the game property is `wineSpendings`. It always returns the default `0`.
- `tnt.get.player.finances.scientistsUpkeep()` reads `sciencetistsUpkeep`; the game property is `scientistsUpkeep`. Always `0`. (Earlier drafts called this a game typo. It is a TNT typo.)
- `ikariam.model.army` and `ikariam.model.fleet` do not exist in v17.6.1. The new military columns on the copilot branch will show `-` unless the data is found elsewhere (open question 11).

### 1.6 Confirmed on a real capture (first load of a city, test account)

Source: Ronny's recorder snapshot `002-first-load-city.model.json` (own city, single-city account). The fixtures stay on Ronny's machine (they contain account data); the findings are recorded here.

1. **At first load, several values are not on `ikariam.model` at all.** The model has 47 own properties. `gold`, `ambrosia`, `freeTransporters`, `maxTransporters`, `freeFreighters` and `maxFreighters` are **missing**. They exist only inside `ikariam.model.headerData` (the first `headerData` object, kept by `model.init`). `income`, `upkeep`, `scientistsUpkeep`, `godGoldResult`, `currentResources`, `maxResources`, production and `wineSpendings` are real model properties. So the current `tnt.get.player.economy.gold()` and `tnt.get.military.transporters.*` have no value at first load, and the code falls back to its defaults. This is exactly the first-load problem: the bootstrap read must use `model.headerData` for those fields. Confirmed by a second snapshot taken after the first AJAX reply (opening the Town Hall): the model then has 53 own properties, and `gold`, `ambrosia`, `freeTransporters`, `maxTransporters`, `maxActionPoints` and `serverTimeDiff` have appeared. So these fields only become real model properties once the first `updateGlobalData` has run.
2. **Names confirmed.** `wineSpendings` (plural) and `scientistsUpkeep` (value -168 here) are the real names. TNT's `wineSpending` and `sciencetistsUpkeep` never match.
3. **Types are mixed.** `avatarId`, `animationsActive`, `producedTradegood` in the model are strings (`"100322"`, `"1"`, `"3"`); `headerData.producedTradegood` is a number; `headerData.gold` is a string (`"633.5004..."`); resources are numbers (population and citizens are fractional). Parsers must normalize types.
4. **Resource keys.** `currentResources` uses `resource` (wood) and `1`..`4` (wine, marble, crystal, sulfur) plus `population` and `citizens`; `maxResources` uses `resource` and `0`..`4`. The model copy of wood was 275 while the initial `headerData` said 274, so the model's `currentResources` is **updated live by the game's counters**, while `headerData` is the value at the time of the server reply. `observedAt` must say which one a value came from.
5. **City list.** `relatedCityData` / `cityDropdownMenu`: `city_<id>` -> `{id (number), name, coords ("[12:97] " string with a trailing space), tradegood (number), relationship ("ownCity")}`, plus `additionalInfo` and `selectedCity` (`"city_554"`).
6. **City background data (`screen.data`, 28 keys).** `id` (number), `name`, `ownerId`, `ownerName`, `islandId`, `islandName`, `islandXCoord`, `islandYCoord`, `isCapital`, `underConstruction` (-1), `startUpgradeTime`/`endUpgradeTime` (-1), `buildingSpeedupActive`, `spiesInside`, `lockedPosition`, `cityLeftMenu` and `position[]`.
7. **Buildings are in `position[]`.** 25 entries, one per slot. A building has `building` (type key such as `townHall`, `port`, `barracks`, `academy`, `warehouse`), `buildingId`, `name`, `level`, `isBusy`, `canUpgrade`, `isMaxLevel`, `groundId`, `allowedBuildings`. An empty slot has no `name`/`level` and `building` is `buildingGround land` (or `shore`, `sea`, `wall`, `dockyard`). This replaces the DOM scan and gives TNT's `upgradable` flag directly (`canUpgrade`).
8. **No AJAX reply is recorded on first load**, which confirms that first-load data never passes through the responder.

Still to capture: replies for a view change (`town-hall`), an island view, an idle refresh and an upgrade start, and a second city (the test account has only one).

### 1.7 Confirmed on a real AJAX reply (opening the Town Hall)

Source: fixture `199-town-hall.json` (one captured reply, own city). Findings:

1. **The request.** `POST https://<world>/?view=townHall&cityId=554&position=0&backgroundView=city&currentCityId=554&actionRequest=...&ajax=1`, answered in about 560 ms. The game's AJAX calls go to the **page path `/`** with a query string (`ajax=1`), not to `index.php`. A recorder or hook that matches `index.php` sees nothing. The query carries `view`, `cityId`, `currentCityId` and `backgroundView`, so the current city and view can also be read from the request.
2. **The reply is an array of `[method, params]` tuples, in this order:** `updateGlobalData`, `changeView`, `updateTemplateData`. This matches the `parseResponse` loop in the game script (1.5).
3. **`updateGlobalData` carries a full refresh, not a delta.** Its params had 19 keys (`actionRequest`, `time`, `viewparameters`, `headerData`, `backgroundData`, `queueETA`, `friends`, ...). `headerData` contained all 25 keys of the initial header (gold, ambrosia, transporters, income, upkeep, `currentResources`, `maxResources`, production, `wineSpendings`, `cityDropdownMenu`, `advisors`, ...), and `backgroundData` contained all 28 city keys including `position` (the buildings). So a reply that merely opens a dialog still re-sends the whole header and the whole city. This answers the "full or changed values" question for this case (one sample; more replies should be checked): events must come from **diffing the new payload against the stored snapshot**, because the server does not say what changed.
4. **`changeView`** params are `[viewId, html, extra]` with `viewId = "townHall"`, about 41 KB of HTML, and an empty third element. Only the view id is needed for `ikariam:view.changed`; the HTML is not parsed.
5. **`updateTemplateData`** carries values for the open dialog keyed by DOM id (`js_TownHall...`), plus `load_js` and `cityIcons`. These belong to the dialog, not to city state, and are out of scope for v1.
6. **Recorder noise.** Because the capture matched everything on the game's domain family, it also recorded the Gameforge lobby login calls (`lobby.ikariam.gameforge.com`, including a one-time login token that is redacted in the fixtures). The recorder now skips the lobby host.

---

## 2. Conflicts between the spec and the current code

These are the places where "follow the spec" means real refactoring, not just renaming.

1. **There is no event system.** The spec assumes a shared event bus. Today the hook calls `tnt.dataCollector.update()` directly. The vocabulary below needs a bus that does not exist yet.
2. **Core does Ikariam work.** Spec: Core never touches game data. Today `core.js` owns the ajax hook, `tnt.get.*` (reads `ikariam.model`), DOM building scan, city switching, layout, and settings in one file (1,812 lines, one global `tnt`).
3. **Hook mixes parsing and UI behaviour.** The `changeView`/`updateBackgroundData` overrides click buttons, hide boxes and set transporter counts. Spec says the Ikariam module has no UI and no module awareness. That behaviour has to move into a Module that reacts to `ikariam:view.changed`.
4. **Modules reach into game state.** `dataCollector` reads `ikariam.backgroundView...` and scans the DOM; `tableBuilder`/`citySwitcher` call `ajaxHandlerCall` directly. Spec forbids all three for Modules.
5. **Getters are leaf-level and live; the spec wants domain objects keyed by city id.** `tnt.get.city.resources.wood()` takes no id and reads whatever city is on screen. The game only exposes full resource data for the *current* city. So `get.city.resources(id)` for another city can only be **the last observed snapshot**, and that needs persistence and a staleness marker (see section 6).
6. **Storage ownership.** Spec: Ikariam module keeps normalized internal state and exposes no storage. Today `dataCollector` writes `tnt.data.storage.city/foreign/spy` to localStorage (`tnt_storage`) and the table reads that storage directly. Someone must own cross-city, cross-session snapshots. Proposed: the Ikariam module owns them, behind getters only.
7. **Failure is silent and destructive.** `tnt.utils.safeGet(..., 0)` returns `0` when the model is missing, and `collectOwnCityData` then stores that zero over the last good value. The vocabulary needs a "parse failed" path and snapshots must never be overwritten by defaults. The copilot branch already does the right thing for the new military fields (`null` for unknown, keep the previous value); resources, production and population do not. v1 should apply the military pattern everywhere.
8. **Military data has no source.** `ikariam.model.army` and `fleet` do not exist in the v17.6.1 client (1.5), so the copilot branch's military totals are always `null`. The `military` domain below is provisional until the real source is identified. The getter shape (`get.city.military(id)`) assumes per-city.
9. **Hook install is fragile.** Wrapping `ajax.Responder` is ineffective once the first AJAX reply has created `ikariam.controller.ajaxResponder` (1.5). The `dev` branch already works around this with a second hook.
10. **Miscellaneous drift.** `docs/developer-readme.md` describes a `dev/` layout and v2.1.1; `package.json` is 2.1.3 on this branch; `CHANGELOG.md` stops at 2.1.0. The architecture spec exists only on `dev`. Not blocking.

---

## 3. Design principles for the vocabulary

1. **Events say when; getters say what.** An event payload contains identity and change hints only (ids, domain names, which fields changed). It never contains game values. This is what keeps the spec's separation strict and makes payloads trivially immutable.
2. **State first, then event.** An event is emitted only after the Ikariam module has committed the new state, so a getter called inside a handler already returns the new value.
3. **Small and coarse in v1.** One event per domain, with a `changed` list for filtering, instead of one event per field. Fields can be split later without breaking subscribers; the reverse is not true.
4. **Everything derived lives above.** "Warehouse nearly full", "construction finished", forecasts and totals are Module logic built from events and getters.

---

## 4. Naming conventions

- Form: `ikariam:<domain>.<verb>`, lower-case, dot-separated, past-tense verb. (Matches the spec examples `ikariam:city.updated`, `ikariam:view.changed`, `ikariam:resources.updated`.)
- Namespace prefix `ikariam:` is reserved for the Ikariam module. Core uses `core:`, Modules use `<moduleName>:`, Plugins use `plugin.<id>:`.
- Verbs have fixed meanings:
  - `updated`: committed state differs from the previous snapshot (a real diff).
  - `refreshed`: the module re-read the source, whether or not anything changed.
  - `changed`: a selection or mode switched (current city, current view).
  - `ready`: a one-time lifecycle edge.
  - `failed`: a parse or hook problem.
- Domains match getter branches one-to-one (`resources` event <-> `get.city.resources`). This is the main discoverability rule.
- Ids are **strings** (`"12345"`), as game keys and the URL give them. The current code mixes strings and `parseInt`.

---

## 5. Canonical event list v1

### 5.0 Source strategy: stream first, model at bootstrap

1. **One choke point.** Wrap `parseResponse` (on `ajax.Responder` and, if it already exists, on `ikariam.controller.ajaxResponder`; idempotent). Before the original runs, capture the response array. After it has run all tuples, commit state and emit events once. This gives the "one response -> at most one of each event" guarantee for free, and it covers every Responder method without wrapping each one.
2. **Payload is the primary source** when the needed field is in the response (`headerData`, `backgroundData`, the `changeView` id). The model is the fallback, because the game's own merge keeps unchanged values only there.
3. **Bootstrap read.** On `ikariam:ready`, read `ikariam.model` and `ikariam.backgroundView.screen.data` once, because first-load data never passes through the responder. Events from this read carry `source: "bootstrap"`.
4. **Raw stream stays internal.** The unparsed `[name, params]` tuples are not a public event. Only the semantic events below are. (A Plugin opt-in for the raw stream is a later decision.)
5. **Verify before freezing.** Whether `headerData` always carries full `currentResources` or only changed values is not visible in the client code. A short debug-only recorder (log each response's tuple names and `headerData` keys) should be run in a real session before the per-field `changed` lists are frozen.

### 5.1 Lifecycle

| Event | Payload (besides envelope) | Meaning |
|---|---|---|
| `ikariam:ready` | `{}` | Hooks installed and first model read succeeded. Getters are valid from here. Fires once per page load. |
| `ikariam:hook.failed` | `{hook, reason}` | A responder hook could not be installed (e.g. `ajax.Responder` missing). Replaces today's silent skip. |
| `ikariam:parse.failed` | `{domain, cityId?, reason}` | A domain could not be read. State for that domain is left untouched and no `*.updated` fires for it. |

### 5.2 View and navigation

| Event | Payload | Source today |
|---|---|---|
| `ikariam:view.changed` | `{view, previousView, kind}` where `kind` is `"background"` (city/island/world; `ikariam.backgroundView.id`) or `"template"` (dialog/advisor/building; the `viewId` in the `changeView` tuple) | `changeView` tuple; background switch detected from `updateBackgroundData` / `backgroundData` |
| `ikariam:view.refreshed` | `{view, kind}` | `updateBackgroundData` with the same view still showing |
| `ikariam:city.changed` | `{cityId, previousCityId, own}` | The "current city" changed (city selector, URL `cityId`, city switcher) |

### 5.3 Player

| Event | Payload | Source today |
|---|---|---|
| `ikariam:player.updated` | `{changed: ["finances"\|"core"\|"cities"]}` | `updateGlobalData` |
| `ikariam:city.list.changed` | `{added: [id], removed: [id]}` | Diff of `relatedCityData` keys (colonise / lose a city) |

### 5.4 City data

All carry `cityId` and `own` (boolean).

| Event | Payload | Meaning |
|---|---|---|
| `ikariam:data.changed` | `{cityId, fields, batch?}` | A value in the data store changed (`data-store.md`), for any own town, not only the current one. `batch` = one of many reads, the caller draws once at the end. |
| `ikariam:city.refreshed` | `{cityId, own, scope}` | The module re-read this city. Always fires, even with no diff. This is what the city switcher needs to mark a city "visited". |
| `ikariam:city.updated` | `{cityId, own, changed: [domain...]}` | Umbrella event. Fires once per refresh if **any** city domain below changed. `changed` lists the domains. |
| `ikariam:resources.updated` | `{cityId, changed: ["wood","wine","marble","crystal","sulfur","population","citizens","max","wineSpending"]}` | Own cities only. |
| `ikariam:production.updated` | `{cityId, changed: ["resource","tradegood","tradegoodType"]}` | Own cities only. |
| `ikariam:buildings.updated` | `{cityId, changed: ["levels"\|"construction"\|"added"\|"removed"], positions: [n...]}` | Parsed from the city `backgroundData.position[]`, not the DOM. Fires whenever the city screen data arrives; may be foreign (visible buildings only). |
| `ikariam:military.transporters.updated` | `{changed: ["free","max"]}` | Not city-scoped in the game model. |

### 5.5 Deliberately deferred (not in v1)

**Parked: military units and navy.** `military.updated` and `get.city.military(id)` were in revision 2 and are removed from the v1 surface until the data source is found (the model properties do not exist in v17.6.1). The restructure plan carries the existing columns over unchanged.

`construction.started/completed` (derivable from `buildings.updated` + getters), island and world map data (today only DOM styling), research, diplomacy, trade/merchant movements, per-type unit and fleet breakdowns, alliance members, premium/shop. Each can be added as a new domain without breaking v1.

---

## 6. Payload structure

Every event is a **frozen** object with a common envelope:

```
{
  name:   "ikariam:resources.updated",
  seq:    1042,              // monotonically increasing per page load
  ts:     1764397477000,     // Date.now() at emit
  source: "updateGlobalData",// which hook / path produced it
  ...payload fields (section 5)
}
```

Rules:
- **No game values in payloads.** Consumers call getters.
- `changed` arrays use stable, documented field names that equal the keys of the corresponding getter object. That lets a Module do `if (e.changed.includes("wood"))` without diffing.
- Payloads are plain JSON-safe data, deep-frozen before dispatch. Subscribers cannot mutate each other's view.
- `cityId` is always a string. `own` is always present on city-scoped events.
- Unknown extra fields may be added in minor versions; subscribers must ignore fields they do not know.

---

## 7. Emission guarantees

1. **Commit before emit.** State is updated first, and events fire after the whole response (all tuples) has been processed by Ikariam. Inside a handler, getters return the new state.
2. **Never break the game.** The original Ikariam handler always runs first and completes. Dispatch happens after it, and each subscriber is called in its own try/catch; one failing subscriber never blocks the others or Ikariam.
3. **Synchronous, ordered dispatch** within one hook invocation, in this order:
   `view.changed` -> `city.changed` -> `player.updated` -> `resources.updated` -> `production.updated` -> `buildings.updated` -> `military.transporters.updated` -> `city.updated` (umbrella, last) -> `city.refreshed`.
   Rationale: consumers learn the context (view, city) before the data, and the umbrella always arrives after its parts.
4. **Coalescing.** At most one event of a given name per city per hook invocation. If both `updateGlobalData` and `updateBackgroundData` fire back-to-back, they are separate invocations and may each emit.
5. **Diff-based `updated`.** `*.updated` fires only if the normalized snapshot actually differs. `city.refreshed` and `view.refreshed` fire regardless.
6. **No replay.** The bus does not replay past events to late subscribers. A Module that starts late reads current state via getters; `ikariam.is.ready()` tells it whether getters are valid.
7. **Failure isolation.** If a domain fails to parse, its snapshot is left as it was (never overwritten with defaults), `ikariam:parse.failed` is emitted, and no `*.updated` for that domain fires.
8. **No emission from getters.** Calling a getter never triggers a refresh and never emits.
9. **At-most-once per source event.** One game response produces each named event at most once.
10. **Not guaranteed:** delivery to disabled Modules (lifecycle semantics are hole 10.3); ordering across different hook invocations beyond `seq`; any Plugin receiving events (Plugins subscribe at their own risk).

---

## 8. Proposed getter surface v1 (implied by the events)

Branch style, one getter = one domain object, options are adjectives only. All returned objects are deep-cloned and frozen.

### 8.1 Surface

| Getter | Returns | Backs events |
|---|---|---|
| `tnt.ikariam.is.ready()` | boolean | `ready` |
| `tnt.ikariam.get.view.current()` | `{view, kind, templateView}` | `view.*` |
| `tnt.ikariam.get.player.core()` | `{id, allianceId, hasAlliance}` | `player.updated` |
| `tnt.ikariam.get.player.finances()` | `{gold, ambrosia, income, upkeep, scientistsUpkeep, godGoldResult}` | `player.updated` |
| `tnt.ikariam.get.city.list()` | `[{id, name, coords, own}]` in game order | `city.list.changed` |
| `tnt.ikariam.get.city.current()` | `{id, own}` | `city.changed` |
| `tnt.ikariam.get.city.core(id)` | `{id, name, own, level, coords, tradegood, ownerId, ownerName, hasSpyAccess, observedAt, stale}` | `city.updated` |
| `tnt.ikariam.get.city.resources(id)` | `{wood, wine, marble, crystal, sulfur, population, citizens, max, wineSpending, observedAt, stale}` | `resources.updated` |
| `tnt.ikariam.get.city.production(id)` | `{wood, tradegood, tradegoodType, observedAt, stale}` | `production.updated` |
| `tnt.ikariam.get.city.buildings(id, options)` | `{byType: {<type>: [{position, level, underConstruction, upgradable}]}, hasConstruction, observedAt, stale}` | `buildings.updated` |
| `tnt.ikariam.get.military.transporters()` | `{free, max, observedAt}` | `military.transporters.updated` |

### 8.2 Conventions

- **`id` optional?** Proposed: `id` omitted means "current city". Explicit ids always work. (Open question 3.)
- **`observedAt` and `stale`.** The game only exposes live data for the current city. For any other city the getter returns the last observed snapshot with `observedAt` (ms) and `stale: true`. For the current city, `stale: false`. Foreign cities return `null` for domains that are not visible (resources, production).
- **Missing vs zero.** Unknown is `null`, never `0`, and a `null` read never overwrites a stored value. (Fixes conflict 7; generalizes what the copilot branch does for military.)
- **Numbers are numbers.** The game gives some values as strings (city level text, tradegood). Normalize on the way in.
- **Canonical names.** `sulfur` (not `sulphur`); `wood` for what the model calls `resource`. Tradegood type ids as the game uses them: 1 wine, 2 marble, 3 crystal, 4 sulfur (wood is not a tradegood).
- **`buildings` options (defaults in bold):** `types: **all**`, `includeConstruction: **true**`. Options may not change which domain is returned.
- **Immutability:** `structuredClone` + deep freeze on return. Cost is small at the current data sizes (about 10-30 cities).

### 8.3 Deferred domains

Island data, world map, military units/fleets, research, diplomacy, trade movements, alliance, premium, plus **layout preferences** (which are UI preferences, not game state, and should be owned by Core/UI).

### 8.4 Mapping from today's API

| Today | v1 replacement |
|---|---|
| `tnt.get.city.resources.wood()` | `tnt.ikariam.get.city.resources(id).wood` |
| `tnt.get.city.production.resource()` | `tnt.ikariam.get.city.production(id).wood` |
| `tnt.get.player.list.cities()` | `tnt.ikariam.get.city.list()` |
| `tnt.get.military.units.total()` / `navy.total()` | parked; carried over unchanged, no v1 replacement |
| `tnt.is.ownCity()` | `tnt.ikariam.get.city.current().own` |
| `tnt.utils.scanAllBuildings()` | `tnt.ikariam.get.city.buildings(id)` (scan moves inside the Ikariam module) |
| `tnt.data.storage.city[id]` (read by tableBuilder) | the getters above |
| `tnt.dataCollector.update()` called from the hook | Ikariam module refreshes itself; `dataCollector` disappears or becomes a pure subscriber |

---

## 9. How today's behaviour maps onto events (sanity check)

| Today | Becomes |
|---|---|
| `updateGlobalData` -> `dataCollector.update()` -> table refresh | Ikariam module refreshes; table Module listens to `ikariam:city.updated` and calls getters |
| City switcher marks a city visited after the data collector ran | City switcher listens to `ikariam:city.refreshed` for the target city |
| `changeView` -> per-view UI hacks (`plunder`, `townHall`...) | A UI Module listens to `ikariam:view.changed` and filters on `view` |
| Layout re-applied after `changeView` in city view | Core/UI listens to `ikariam:view.changed` |
| New Military columns (parked): `dataCollector` stores `militaryUnits`/`navy`, `tableBuilder` renders them | Carried over unchanged into the overview Module; no events until a data source exists |
| Island city levels, world map opacity | Out of v1 vocabulary; these are DOM styling and need either a deferred `island`/`world` domain or a Module-level exception |

---

## 10. Open questions for Ronny

1. **Staleness model.** Is "last observed snapshot plus `stale: true`" acceptable for other cities' `resources(id)`? It is the only honest answer given what the game exposes. Alternative is to not offer `id` for resources at all, which breaks the spec's example.
2. **Who persists snapshots?** I propose the Ikariam module persists its own normalized snapshots (so the overview works across reloads) and exposes them only through getters. This stretches "no storage exposure" slightly, since it uses storage but does not expose it. OK?
3. **Optional `id`.** Should omitted `id` mean "current city"? It is convenient but makes a getter result depend on UI state.
4. **`refreshed` vs `updated`.** Do you want both? The city switcher needs "we looked at this city" even when nothing changed. If you prefer a single event, the switcher would need a different completion signal.
5. **Deltas in events.** I excluded old/new values to keep events value-free. Modules like alerts ("wood just dropped below X") will need to remember the previous value themselves. Acceptable, or do you want `previous` on selected fields?
6. **Sync vs async dispatch.** Proposed synchronous with error isolation. Async (microtask) is safer against slow subscribers but weakens the "commit then handler sees it" guarantee for code that reads other state. Preference?
7. **Buildings from background data.** The client files show buildings arrive in the city `backgroundData.position[]`, so no DOM scraping is needed (1.5). A city's buildings are still only known once its screen data has arrived, so `stale` will often be true for other cities. Fine?
8. **Island/world domains.** Do you want `ikariam:island.*` / `ikariam:world.*` in v1 given the current script only restyles the DOM there, or defer?
9. **Userscript sandbox.** The script uses `@grant` (GM_*) and reads page globals (`ikariam`, `ajax`) directly. In some managers this runs in a sandbox where page globals are not visible. If the rewrite targets several managers, we should decide on `unsafeWindow` vs injecting into page context before the hook design is final. (Not verified: it evidently works for you today.)
10. **Event bus location.** The bus is Core's job per the spec ("shared services"). Confirm that the Ikariam module receives the bus by injection rather than creating it.
11. **Military source (parked).** Ronny confirmed military/fleets were never finished. `ikariam.model.army`/`fleet` do not exist in v17.6.1, so how to obtain them is a later task, after the restructure (see `restructure-plan-v1.md`).
12. **`dev` branch.** `dev` has a separate line of work (city list sorter, a `parseResponse` hook, `changeView` override commented out, the spec doc). Should it be merged into the baseline before the Ikariam module is carved out? If the `parseResponse` hook stays, it needs its own events (it fires on every response) or should replace the three current hooks.
13. **Payload vs model, and a recorder.** I propose payload-first with the model as fallback (5.0). Can you capture a few real responses (or allow a debug-only recorder in the next code step) so we can see which `headerData` keys arrive on which action? That decides the per-field `changed` lists.
14. **Hook timing.** When does the userscript run relative to the first AJAX reply (`@run-at`)? If it can run after it, we must wrap `ikariam.controller.ajaxResponder` and not only `ajax.Responder`.
15. **Fix the two property-name bugs now?** `wineSpendings` and `scientistsUpkeep` are one-word fixes in the current script, independent of this redesign. I have not changed any code.

## Addendum (2026-12-21): events and commands added after this draft
| Event | Payload | Source |
|---|---|---|
| `ikariam:player.details.seen` | the Info box figures of a selected foreign town: owner, alliance, Score, ScoreBuildings, ScoreResearch, ScoreArmy, ScoreGold, ... (`src/ikariam/cityDetails.js`) | `changeView cityDetails` plus `updateTemplateData` in an island view reply |
| `ikariam:highscore.seen` | `{ category, label, rows: [{ pos, name, ally, points, pointsRaw }] }` (`src/ikariam/highscoreView.js`, tolerant: real markup not recorded) | a highscore `changeView` reply, or the window on screen |
| `playerTracker:changed` | `{ events }` (module event, not a game event) | player tracker, when a followed player changed |
Commands added to `tnt.ikariam.do`: `island.open(islandId)`, `page.open(view, params)` (`highscore`, `allyPage` only), `window.show(id, html)` (window plus side boxes via `changeHTML`), `window.refit()`. Getter used by the tracker: `tnt.ikariam.get.island.current()`.

