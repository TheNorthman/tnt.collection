# Restructure Plan v1 (design only, no code)

Status: **draft for review**. Plan mode: nothing here has been implemented, and no source file has been changed.
Baseline: v2.1.3 (copilot branch, merged into `claude.ai`; confirmed as the base by Ronny). Companion to `ikariam-event-vocabulary-v1.md` (events, getters, hook design). Terms (Core, Ikariam module, Modules, Plugins) are the ones in the Architecture v1 spec.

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

Until step 1b, `build.sh` keeps working with small changes: it walks the new layer folders in a fixed order (core, ikariam, shared, modules) instead of one flat `src/modules/`, and `package.json` keeps the enable/disable flags per module. From step 1b the build is esbuild with the same output.

### 2.2 How code talks across layers

- **Context injection.** Each Module is a function registered with the registry: `{id, name, options, init(ctx), destroy()}`. `ctx` gives it `bus`, `ikariam` (the read-only `get` API and, per 6.1, `do`), `settings`, `storage` (its own namespace), `debug` and `ui` helpers. Modules never reference the global `tnt` or `ikariam`.
- **Events and getters** follow the companion doc. The bus is created by Core and handed to the Ikariam module, which emits `ikariam:*` events.
- **One public global.** `window.tnt` keeps only `tnt.ikariam.get.*` (and `is.ready()`) and `tnt.events.on/off` for Plugins. Everything else is internal.
- **Policy check.** A lint step in the build (a grep at first, an import rule after step 1b) fails if `ikariam.`, `ajax`, `ajaxHandlerCall` or `$('#js_` game selectors appear outside `src/ikariam/`. This turns the "policy, not code-enforced" rule into something the build can verify.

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
| 0 | **Safety net** | Base is copilot v2.1.3 (decided). Write a manual regression checklist (panel, tables, city switcher, options, layout, alerts, plunder auto-max). Bisect the 2.1.2 vs 2.1.3 stability difference (7.3). Add a debug-only response recorder to capture real replies as fixtures. | Checklist exists; the 2.1.3 problem is identified or ruled out; fixtures saved from at least a city view, island view, dialog view | S |
| 1 | **Pure file split, no behavior change** | Move `core.js` pieces into the target folders as-is, still on the `tnt` global; extend `build.sh` for layers | Built script is functionally identical; diff of the bundle is only ordering and comments | M |
| 1b | **Bundler** | Replace concatenation with esbuild over ES modules (7.2); same single-file output and header | Built script is functionally identical to step 1; import-boundary lint runs | M |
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
6. **One file, no loader.** Decided in 7.2: move to esbuild (ES modules, single-file output) right after the pure split, so layer isolation is enforced by imports and not only by convention.

---

## 7. Decisions and remaining questions

### 7.1 Decided (Ronny, 2026-11-29)

| # | Decision |
|---|---|
| 1 | **Base is the copilot v2.1.3 code** (already on `claude.ai`). `dev` and `main` are not merged in. The city sorter is re-implemented later as a Module if wanted. |
| 2 | Add `tnt.ikariam.do.*` (commands layer) to the spec. |
| 3 | Presentation DOM is allowed for Modules; game-state DOM is not. An island domain in the Ikariam module comes later. |
| 4 | Modules do not call each other; shared services only (tooltip becomes a shared UI service). |
| 5 | Namespaced storage keys with a one-release backup of the old key. |
| 6 | Build tooling: choose what is best long term (see 7.2). |

### 7.2 Build tooling recommendation (decision 6)

Long term, a real module system is better than concatenating files:
- Layer rules become **import rules**, which a linter can enforce precisely (the Ikariam layer is the only one allowed to reference game globals), instead of a text search.
- The pure parsers can be imported directly by Node tests, so the same code runs in the test and in the script.
- It removes the fixed-order global-variable coupling that makes `core.js` fragile today.

Recommendation: **esbuild**, bundling `src/` (ES modules) into the same single userscript IIFE, with the metadata header still generated from `package.json`. One dev dependency, fast, and the output stays one file. To keep risk low it comes **right after the pure split**:
- Step 1 stays on `build.sh`, so the split can be checked by comparing the built bundles.
- New step 1b switches to esbuild with the same output contract (header, version/dev counter, GM grants, one file).

### 7.3 Stability of 2.1.3 vs 2.1.2

You remember 2.1.2 from `dev` being more stable. What I can establish from the code:
- The static difference between `main` 2.1.2 and the copilot 2.1.3 is only the military additions, the version, and the userscript **namespace changed to `.../tnt.collection/copilot`**. No hook or data-collection logic changed.
- The `dev` 2.1.2-dev builds are *not* the same as `main` 2.1.2: `dev` wraps `parseResponse`, has the `changeView` override commented out and adds the city sorter. So "2.1.2 from dev" is a different code path from 2.1.3.
- A likely suspect I cannot confirm from here: the namespace change makes the userscript manager treat 2.1.3 as a **different script**, so it can run **alongside** an installed 2.1.2. Two copies each wrap the responder and each collect data. (Hypothesis only; I have not seen it run.)
- Something I can confirm: `initDefaults` never adds missing settings, because `settings.get(key)` returns `null`, not `undefined`, for a missing key, so the `=== undefined` test never matches. New settings only work because callers pass a default. Harmless today, but a trap.

Step 0 therefore gets a **bisect task**: run `main` 2.1.2, `dev` 2.1.2-dev.13 and 2.1.3 one at a time (never together) against the regression checklist, and note which behavior differs.

### 7.4 Still open (not answered yet; my default if you do not object)

1. **Which 2.1.2 do you run?** The `dev` build (2.1.2-dev.N) or the `main` release 2.1.2? This decides which behavior the checklist treats as "known good".
2. **Lint rule** (fail the build on game globals outside `src/ikariam/`). Default: yes; implemented as an import rule once esbuild is in.
3. **Parser tests** on recorded fixtures in `test/`, outside the bundle. Default: yes.
4. **Branch flow.** I can only push to `claude.ai`, so per-step pull requests would have to be sequential. Default: one long-lived `claude.ai` branch with one commit group per step, and you decide when to open a pull request (one at the end, or one per finished milestone).
