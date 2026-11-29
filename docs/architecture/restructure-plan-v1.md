# Restructure Plan v1 (design only, no code)

Status: **draft for review**. Plan mode: nothing here has been implemented, and no source file has been changed.
Baseline: v2.1.3 (copilot branch, merged into `claude.ai`). Companion to `ikariam-event-vocabulary-v1.md` (events, getters, hook design). Terms (Core, Ikariam module, Modules, Plugins) are the ones in the Architecture v1 spec.

**Parked:** military units and navy. They were never finished, and `ikariam.model.army`/`fleet` do not exist in v17.6.1. The existing military columns are carried over unchanged and the domain stays out of the v1 vocabulary until a source is found (section 8).

---

## 1. Where the code is today

One global `tnt` object, assembled by `build.sh` from `src/modules/*` in the order set in `package.json`. Everything shares that global and calls everything else directly.

| File | Lines | What it really contains |
|---|---|---|
| `core/core.js` | 1,834 | Constants (building definitions, tooltip templates, HTML templates), settings, storage, the ajax hook, debug wrapper, notification stub, `tnt.get/is/has` (all game reads), options dialog, DOM/building scanning, city switching, layout capture/restore, island/world DOM tweaks, button and options event handlers, the plugin stub |
| `dataCollector` | 303 | Writes game data to storage (collect), builds the overview panel (show), totals and building-column helpers |
| `tableBuilder` | 560 | Renders the resources/buildings tables and wires their click handlers |
| `citySwitcher` | 130 | Walks through all cities to refresh data |
| `tooltip` | 287 | BubbleTips wrapper |
| `debug` | 449 | Debug console (disabled in both builds) |

Core is about 40% of the code and does the jobs of Core, the Ikariam module and several Modules. That is the main thing the restructure fixes.

Fixed constraints from the build:
- Output is **one userscript file**; there is no module loader. Files are concatenated in order.
- jQuery 1.12.4 is `@require`d; `GM_*` grants are used for style, storage helpers and requests.
- The existing `tnt.plugins` / `tnt.registerPlugin` stub is empty and unused.

---

## 2. Target structure

### 2.1 Layers and folders

```
src/
  core/                 Core: loads, enables, orchestrates. No Ikariam access.
    bootstrap.js        init order, context creation, ready signal
    bus.js              shared event bus (subscribe/emit, error isolation)
    registry.js         module + plugin registry, enable/disable, lifecycle
    settings.js         settings store, per-module option registration
    storage.js          persistence service (namespaced keys, versioning, migration)
    debug/              debug service (moved from modules/debug)
    options-ui.js       minimal options dialog shell; sections come from modules
  ikariam/              Ikariam module: the only code that touches the game
    hook.js             wraps parseResponse (both objects), install guard
    bootstrap-read.js   one-time model/backgroundView read on first load
    parse/              pure parsers: player, cities, city, resources, buildings, view
    state.js            normalized state + snapshots (own storage namespace)
    events.js           event names + emitters (the vocabulary)
    api.js              tnt.ikariam.get.* read-only, frozen results
    commands.js         tnt.ikariam.do.* write path (switch city, open view): see 6.1
    static/             game constants (building definitions, categories)
  modules/              first-party features; use only the context, never `ikariam`
    resourceOverview/   panel, tables, totals, external controls (from dataCollector.show + tableBuilder)
    citySwitcher/
    tooltip/            (shared UI service, see 6.3)
    cityListSorter/     (from dev, if merged)
    uiTweaks/           premium offers, advisor/dialog hiding, plunder auto-max
    layoutKeeper/       capture/restore dialog positions
    islandInfo/         island city-level badges, world-map styling
  plugins/
    plugins.json        third-party metadata (empty at first)
  shared/               pure helpers with no game or DOM-state access (safeGet, formatters, calc)
```

`build.sh` keeps working with small changes: it must walk the new layer folders in a fixed order (core, ikariam, shared, modules) instead of one flat `src/modules/`, and `package.json` keeps the enable/disable flags per module.

### 2.2 How code talks across layers

- **Context injection.** Each Module is a function registered with the registry: `{id, name, options, init(ctx), destroy()}`. `ctx` gives it `bus`, `ikariam` (the read-only `get` API and, per 6.1, `do`), `settings`, `storage` (its own namespace), `debug` and `ui` helpers. Modules never reference the global `tnt` or `ikariam`.
- **Events and getters** follow the companion doc. The bus is created by Core and handed to the Ikariam module, which emits `ikariam:*` events.
- **One public global.** `window.tnt` keeps only `tnt.ikariam.get.*` (and `is.ready()`) and `tnt.events.on/off` for Plugins. Everything else is internal.
- **Policy check.** A grep-based lint step in the build fails if `ikariam.`, `ajax`, `ajaxHandlerCall` or `$('#js_` game selectors appear outside `src/ikariam/`. This turns the "policy, not code-enforced" rule into something the build can verify.

### 2.3 Storage

Today: one `localStorage` key `tnt_storage` holding `{version, settings, city, foreign, spy, ...}`.
Target: separate namespaced keys, so layers cannot read each other's data.

| Key | Owner | Content |
|---|---|---|
| `tnt:core` | Core | schema version, enabled-module flags |
| `tnt:settings` | Core | settings (including per-module options) |
| `tnt:ikariam` | Ikariam module | snapshots per city with `observedAt` (own/foreign/spy merged, flagged) |
| `tnt:mod:<id>` | each Module | module-private data (e.g. city switcher progress, layout) |

A one-time migration reads the old `tnt_storage`, writes the new keys, and keeps the old key for one release as a backup.

---

## 3. Where everything in the current code goes

### 3.1 `core.js`

| Current | Goes to | Notes |
|---|---|---|
| `TNT_BUILDING_DEFINITIONS`, `validBuildingTypes` | `ikariam/static/` | Exposed read-only (see 6.4) because the overview needs categories and icons |
| `TNT_TOOLTIP_TEMPLATES` | `modules/tooltip/` | |
| `template`, `TNT_STYLES` | the Module/Core part that renders them | Options HTML to `core/options-ui.js`; panel HTML to `resourceOverview` |
| `tnt.settings` (get/set/toggle, defaults, `getFeatureSettings`, `getResourceDisplaySettings`, `getLayoutPrefs`, maxed levels) | `core/settings.js` | Feature-specific keys move into each Module's registered options and defaults |
| `tnt.data.storage` | split per 2.3 | |
| `tnt.data.ikariam` (subdomain, advisor picture URLs) | picture URLs to the notification feature (later Module); subdomain to Ikariam `static/` | |
| `tnt.core.init` | `core/bootstrap.js` | New order in 4, step 6 |
| `tnt.core.storage` | `core/storage.js` | |
| `tnt.core.debug` wrapper, `tnt.debug` | `core/debug/` | One service, no wrapper layer |
| `tnt.core.notification` (disabled stub) | deleted; re-add later as a Module | |
| `tnt.core.ajax.send` (unused) | deleted | |
| `tnt.core.events.ikariam.override` | `ikariam/hook.js` for the wrapping; its UI side effects go to Modules (3.4) | |
| `tnt.core.options` | `core/options-ui.js` | |
| `tnt.get.*`, `tnt.is`, `tnt.has` | `ikariam/api.js` | Legacy shim during migration, then removed (step 9) |
| `tnt.plugins`, `tnt.registerPlugin` | `core/registry.js` | |
| `tnt.ui.showOptionsDialog`, `buildOptionsHtml`, `createCheckbox` | `core/options-ui.js` | Sections supplied by Modules |
| `tnt.ui.applyUIModifications` | `modules/uiTweaks/` | |
| `tnt.utils.safeGet` | `shared/` | Behavior changes: unknown is `null`, never a default `0` |
| `tnt.utils.hasConstruction`, `extract*`, `createBuildingData`, `addBuildingToCollection`, `detectBuildingType`, `scanAllBuildings` | deleted | Replaced by parsing `backgroundData.position[]` (companion doc 1.5) |
| `tnt.utils.calculateProduction` | `modules/resourceOverview/` (or `shared/` if reused) | Pure forecast math; derived data does not belong in the Ikariam module |
| `tnt.utils.getCurrentLayout`, `persistCurrentLayout`, `applyLayoutDirectly` | `modules/layoutKeeper/` | Needs the UI-geometry question in 6.2 |
| `tnt.utils.isIslandView`, `validateCityElement`, `iterateCityPositions`, `displayCityLevels` | `modules/islandInfo/` | Reads island DOM; see 6.2 |
| `tnt.utils.switchToCity` | `ikariam/commands.js` | Uses `ajaxHandlerCall`, so it must live in the Ikariam layer |
| `tnt.utils.buildingExistsInAnyCity` | `resourceOverview` | |
| `tnt.events.attachButtonEvents` | `resourceOverview` | |
| `tnt.events.attachOptionsEventHandlers` | `core/options-ui.js` | |
| `tnt.all/city/island/world` | `uiTweaks` / `islandInfo`, driven by `ikariam:view.changed` | The `body#id` switch disappears |
| `core.test.js` (comments about scaling experiments) | a `scratch/` folder outside the build | Not a test |

### 3.2 Other modules

| Current | Goes to |
|---|---|
| `dataCollector.update`, `collectOwnCityData`, `collectForeignCityData` | Ikariam module (`parse/` + `state.js`); the file disappears |
| `dataCollector.show`, `createExternalControls`, `calculateTotals`, `getMergedBuildingColumns`, `calculateCategorySpans`, `calculateBuildingTotals`, `sortCities`, `checkMinMax`, `getIcon` | `modules/resourceOverview/` |
| `tableBuilder` | `modules/resourceOverview/` (table rendering) |
| `citySwitcher` | `modules/citySwitcher/`, completion via `ikariam:city.refreshed`, switching via `ikariam.do` |
| `tooltip` | `modules/tooltip/`, exposed as a shared UI service (6.3) |
| `debug` | `core/debug/` |
| `cityListSorter` (only on `dev`) | `modules/cityListSorter/`, triggered by `ikariam:view.changed` instead of its own `parseResponse` hook |

### 3.3 Military and navy (parked)

Carried over as-is inside `resourceOverview` (columns, settings, null handling), reading nothing from the game until a source exists. No `military` events or getters in the v1 freeze.

### 3.4 Behaviors currently inside the ajax hook

| Behavior today | New home | Trigger |
|---|---|---|
| Re-apply layout after `changeView` (city view) | `layoutKeeper` | `ikariam:view.changed` |
| Hide boxes in `tradeAdvisor`, `militaryAdvisor`, `researchAdvisor`, `diplomacyAdvisor`, `transport` | `uiTweaks` | `ikariam:view.changed` + view id |
| Auto-click indicators in `townHall`, `resource` | `uiTweaks` | `ikariam:view.changed` |
| Plunder/deployment auto "set max", transporter count | `uiTweaks` (or a small `autoDeploy` Module) | `ikariam:view.changed` |
| `merchantNavy` pulldown | `uiTweaks` | `ikariam:view.changed` |
| Premium offer hiding (`tnt.all`) | `uiTweaks` | `ikariam:view.refreshed` |
| Data collection and panel refresh | Ikariam state, then `resourceOverview` | `ikariam:city.updated` |

These behaviors click and hide Ikariam DOM elements. See 6.2 for whether that counts as "scraping".

---

## 4. Migration steps, in order

The aim is **strangler-style**: every step ends with a script that builds and behaves like 2.1.3, so it can be tested and rolled back step by step. There are no automated tests today, so step 0 sets up how each step is verified.

| # | Step | What changes | Done when | Size |
|---|---|---|---|---|
| 0 | **Safety net** | Decide the base (merge `dev` or not, Q12). Write a manual regression checklist (panel, tables, city switcher, options, layout, alerts, plunder auto-max). Add a debug-only response recorder to capture real replies as fixtures. | Checklist exists; fixtures saved from at least a city view, island view, dialog view | S |
| 1 | **Pure file split, no behavior change** | Move `core.js` pieces into the target folders as-is, still on the `tnt` global; extend `build.sh` for layers | Built script is functionally identical; diff of the bundle is only ordering and comments | M |
| 2 | **Core services** | Add `bus`, `registry`, namespaced `storage`, `settings` with per-module options; old `tnt.settings` / `tnt.core.storage` become thin shims | Settings and data survive reload; old keys migrated, backup kept | M |
| 3 | **Ikariam module skeleton, observation only** | Add `hook.js` (wrap `parseResponse` on both objects), `bootstrap-read.js`, parsers and `state.js`; emit `ikariam:*` events; nothing consumes them yet. Logs and recorder only. | In a real session the events fire with correct ids and `changed` lists; fixtures replay in Node against the parsers | L |
| 4 | **Getters** | `tnt.ikariam.get.*` with `observedAt` / `stale`, frozen results; compare against old `tnt.get.*` in debug mode | For every field in 8.4 of the companion doc, old and new agree (except the two known bugs) | M |
| 5 | **Switch data flow** | Remove `dataCollector.update` from the old hook; the overview refreshes from `ikariam:city.updated`; collection now comes from the Ikariam state; snapshots move to `tnt:ikariam` | Overview and tables identical to 2.1.3; city switcher still completes a full tour | L |
| 6 | **Move features out of Core** | Create `resourceOverview`, `uiTweaks`, `layoutKeeper`, `islandInfo` Modules, each driven by events; the old hook's UI branches are deleted as each lands | Core contains no feature logic; checklist passes after each Module | L |
| 7 | **Commands** | `ikariam.do.switchToCity` etc.; city switcher and table links use it | No `ajaxHandlerCall` outside `src/ikariam/` | S |
| 8 | **Module lifecycle and registry** | `init(ctx)` / `destroy()`, re-enable, guaranteed unsubscribe (spec hole 10.3); enable/disable in the options dialog | Toggling a Module off removes its UI and all its subscriptions; toggling on restores it | M |
| 9 | **Remove legacy** | Delete `tnt.get/is/has`, `tnt.utils` game helpers, the old `tnt.events`, the old storage shims; add the lint rule from 2.2 | Lint passes; global surface is `tnt.ikariam` and `tnt.events` only | S |
| 10 | **Plugin loading** | `plugins.json`, error isolation, capability boundaries (spec hole 10.4) | A sample external script can subscribe and read through the public API without touching internals | M |
| 11 | **Release** | Changelog, version bump (breaking storage change), tag | Fresh install and upgrade from 2.1.3 both work | S |

Order notes:
- Steps 3 and 4 add the new path next to the old one, so they are safe to ship early and test in real sessions.
- Step 5 is the point of no return for data; it needs the storage migration from step 2 proven first.
- Military/fleet work is a separate task after step 9 and is not on this list.

---

## 5. Risks and how the plan handles them

| Risk | Handling |
|---|---|
| No automated tests and no way to run the game here | Step 0 checklist plus fixtures; parsers are pure functions and can be tested in Node on recorded responses |
| Hook installed too late (first AJAX reply has already copied the responder) | Wrap both `ajax.Responder` and `ikariam.controller.ajaxResponder`; `ikariam:hook.failed` if neither works; confirm `@run-at` (Q14) |
| User data loss in the storage split | Migration keeps the old key as a backup for one release; fresh-install path tested separately |
| Behavior drift in the UI hacks (advisor hiding, auto-max, layout) | Each moves as a unit with its original timing (`setTimeout` values kept) before any cleanup |
| Game updates break parsers | Parsers only read documented-by-observation fields; unknown fields yield `null` and `ikariam:parse.failed`, never zeros |
| Scope creep into new features | Military/fleet and any new domain are explicitly after step 9 |

---

## 6. Spec gaps this plan has to decide

These are not covered by the Architecture v1 spec and need a call before steps 6 and 7.

1. **Write path (commands).** The spec only has a read API. City switching, opening a view and clicking Ikariam controls need a game-side action layer. Proposal: `tnt.ikariam.do.*` in the Ikariam module (branch-style like `get`), for example `do.city.switch(id)` and `do.view.open(view, params)`. Modules never call `ajaxHandlerCall` themselves. This is a new spec hole, "10.5 Ikariam commands".
2. **Presentation DOM vs game-state DOM.** The spec bans Modules from scraping the DOM "for game state". Hiding boxes, moving dialogs and clicking "set max" touch the DOM but read no game state. Proposal: allowed for Modules, as long as the selector is presentation-only. Island city levels do read game data from the island DOM; that needs an island domain in the Ikariam module (deferred in the vocabulary) or an explicit exception. Dialog geometry (`ikariam.mainbox_x` and similar) needs either a small `ikariam.ui` accessor or the same exception.
3. **Module-to-module use.** `tableBuilder` uses `tooltip`; `dataCollector` and `tableBuilder` use `citySwitcher`. Proposal: Modules do not call each other. Shared UI helpers (tooltip, notifications) become declared shared services in the context; city switcher progress is shown via its own events.
4. **Bus naming.** `tnt.events` already means "button handlers" today. The bus must not reuse that name until step 9. Proposal: internal `ctx.bus`, public `tnt.events.on/off` only after the old one is gone.
5. **Settings ownership.** Each Module registers its options and defaults with Core; Core only renders them. This replaces the single big `getFeatureSettings` list.
6. **One file, no loader.** Without a real module system, layer isolation is by convention and the lint check, plus each Module being a closure. If that proves too weak, switching the build to a bundler (esbuild/rollup) is a possible later step, but it is not required for this plan.

---

## 7. Open questions for Ronny

1. **Base branch.** Merge `dev` (city list sorter, spec doc, parseResponse hook) into `claude.ai` before step 1, or keep copilot v2.1.3 as the only base and re-implement the sorter later as a Module? (Companion doc Q12.)
2. **Commands layer.** OK to add `tnt.ikariam.do.*` as a new spec section (6.1)?
3. **DOM rule.** OK with "presentation DOM is allowed for Modules, game-state DOM is not" (6.2), and an island domain in the Ikariam module later?
4. **Module dependencies.** OK with "Modules do not call each other; shared services only" (6.3)? This changes how `tooltip` is used.
5. **Storage split.** OK with separate namespaced keys and a one-release backup of the old key (2.3)?
6. **Build tooling.** Stay with `build.sh` concatenation for now, or move to a bundler as part of step 1? I recommend staying with `build.sh` until the layers exist.
7. **Lint rule.** OK with a build-time check that fails on `ikariam.` / `ajax` outside `src/ikariam/`?
8. **Tests.** OK to add Node-based parser tests on recorded fixtures (step 0 and 3)? They would live in `test/` and not touch the userscript bundle.
9. **Branch flow.** All work stays on `claude.ai` until you review. Do you want one pull request per step, or a single one at the end?
