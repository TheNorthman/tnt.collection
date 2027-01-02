# TNT Collection Developer Notes

End-user documentation is in `README.md`. **The direction is one API to Ikariam that all modules and plugins read: `docs/architecture/api.md`.** The data store's fields are in `docs/architecture/data-store.md`; the restructure plan there is the design record.

## Source layout

`src/` is split by layer. Features are Modules that react to `ikariam:*` events and read game data through `tnt.ikariam.get.*`; some older code still shares the global `tnt` object. The sources are ES modules: `src/main.js` lists them in load order and `build.mjs` bundles it with esbuild into one userscript (header and CSS are added by the script). Run `npm install` once first.

| Folder | Layer | Contents |
|---|---|---|
| `src/core/` | Core | event bus, namespaced store, module lifecycle, plugin host (`plugins.js`), settings, data, bootstrap (`init`), storage, debug wrapper, options dialog, templates; `core/debug/` is the dev report bar that copies a diagnostic report for Claude (`tnt.debug.report/probe/trail`; dev builds only: `build.mjs` defines `__TNT_DEBUG__`, true for `build:dev`, false for `build:prod`; any other esbuild bundle of `src/` must define it too; release builds leave the file out and `tnt.core.debug.*` calls do nothing); `core/start/` holds the final `$(document).ready` call |
| `src/shared/` | Shared helpers | pure helpers, mostly unit-tested: tip layout (`tipFormat`, `tipPosition`), game icons (`icons`), `shipMath`, `cityOrder`, `damage`, `buildingCosts`, `researchPlan`, `unitAvailability`, `advisorAlerts`, `safeGet`, and since 3.3.0-dev: `playerTrack` (player records, change detection), `intel` (donor rating, island summary), `ikaMap` (ika-map URLs and parsers), `savedMessages`, `donationShare`, `godBonus`, `buildingFacts`, `shrine`, `workshop`, `premiumBanner` |
| `src/ikariam/` | Ikariam module | observer and hook (the only place that wraps the game's ajax), normalizers, `get` (read-only getters), `do` (commands such as `city.switchTo`), game constants; `legacy-*` files hold the old `tnt.get/is/has` reads still used as fallback |
| `src/modules/*` | Modules | `resourceOverview`, `citySwitcher`, `tooltip`, `uiTweaks`, `viewTweaks`, `islandInfo`, `layoutKeeper`, `cityOrder` (reorders the game's town lists, always on), `shipping` (drag-and-drop transport dialog), `advisorAlerts` (toast / notification / beep), `diplomacyInbox` (Save to TNT in the Diplomatic Advisor), `worldArmies` (army and navy buttons on the world and island views, the unit table shown on drop), `playerTracker` (player tracking and the Intelligence Center: dashboard, island dashboard, player detail, Highscore scan, ika-map box, world map, navigation side box) |
| `test/` | not built | build-equivalence check |

The old page readers (`legacy-*.js`) are gone (3.7.0-dev.20). Features and the public plugin API are described in `docs/features.md` and `docs/plugins.md`.

## Build

**Split build (3.7.0-dev.24, release builds since dev.27):** a dev build into `dev/` and a release build into `dist/` write two files: the library (`core/`, `shared/`, `ikariam/` and the style sheet) and the script (`modules/`, `start.js`, and in dev builds `debug.js`). The script loads the library with `@require` of `tnt.collection.core.<version>.js` from GitHub raw (a name per build: raw ignores a `?query` when it caches) with `#sha256=<fingerprint>`, which Greasy Fork's rules require for such a link; Tampermonkey refuses a file that does not match, and the script then shows a note. The script reaches library modules through `tntCoreLib.files['<path>']` (`bundleSplit` in `build.mjs`). A release build needs `BRANCH=main`; `dist/` keeps every release's library.

- `npm run build:dev` / `npm run build:prod` need Node, not bash or jq.
- `src/main.js` fixes the module load order. CSS from all folders is added at the end in path order.

## Tests

`npm test` builds the prod bundle into a temp folder without modifying `package.json`, loads it in a stubbed sandbox and compares its code surface (function sources, constants, CSS) with `test/equivalence/baseline-v2.1.3.surface.json`, then runs the unit tests. Use it after pure file moves. After an intentional change run `node test/equivalence/check.mjs --update` and review the baseline diff.

`npm run lint:boundaries` counts references to game globals (`ikariam`, `ajax.Responder`, `ajaxHandlerCall`, `#js_*` ids) outside `src/ikariam/` and compares them with `test/lint/boundaries-baseline.json`. It is a ratchet: a file may never have more references than its baseline, new files start at zero, and the baseline only goes down as code moves into the Ikariam module (`--update` after a cleanup). Current debt: 47 references in 5 files (baseline 53), mostly `layoutKeeper` and `tableBuilder`.

## Versioning and release

Release pipeline: update `CHANGELOG.md`, bump `package.json`, rebuild `dist/` with `BRANCH=main npm run build:prod`, merge to `main` (PR from `claude.ai`, only with Ronny's go), then tag `vX.Y.Z` on the merge commit and make the GitHub release (tags v3.1.0 to v3.6.0 exist, v3.7.0 follows the merge; see "Release procedure" in `CLAUDE.md`). `npm test` includes `test/unit/release-build.test.mjs`, which checks that the prod build has no debug UI and the dev build has. Greasy Fork is the main release channel and syncs from GitHub (see "Update links" below). The userscript namespace in `package.json` must stay constant between releases so that userscript managers treat a new build as an update.

## Capture tooling (recording game fixtures)

Install Node.js 20+ and run `npm install`, then `npx playwright install chromium`.
Run `npm run capture -- "https://your-world.ikariam.gameforge.com/"`, or
`npm run capture` to enter the URL interactively.

The plain Playwright recorder opens headed Chromium with a persistent
`capture/profile/`. Log in manually if prompted, navigate to your game, and
press Enter in the terminal. No userscript is injected.

Type a scenario label and press Enter to tag subsequent AJAX captures and take
a model snapshot. Perform a step in the browser, then press empty Enter for
another snapshot; repeat as needed. Type `q` to drain pending captures, write
`capture/fixtures/index.json`, and close Chromium. Fixtures use one shared,
monotonically increasing counter across responses and snapshots, including
subsequent runs. `timeMs` is request-to-response-completion duration.

Sensitive keys are redacted in saved URLs, payloads, raw text and snapshots.
The profile contains live credentials and is **not redacted**; both the profile
and generated fixtures are ignored by Git. Review fixtures before sharing:
other game/account data may still be identifying.

Run `npm run test:capture` to validate the recorder.


## Checking the built code in the real game (test account only)

`npm run verify -- "https://<server>.ikariam.gameforge.com/"` opens the capture browser (same profile as `npm run capture`), injects the code bundled from `src/` into the game page, prints every `ikariam:*` event as it fires, and prints a state summary each time you press Enter. Nothing is installed in Tampermonkey. A log is written to `capture/fixtures/verify-<time>.json` (git-ignored).

## Update links

Release builds (`build:prod`) point `@downloadURL` and `@updateURL` at the Greasy Fork copy (script 454625, https://greasyfork.org/en/scripts/454625-tnt-collection), so installs and downloads are counted there:

- `@downloadURL https://update.greasyfork.org/scripts/454625/TNT%20Collection.user.js`
- `@updateURL https://update.greasyfork.org/scripts/454625/TNT%20Collection.meta.js` (header only, cheap update check; the same form Greasy Fork writes into its own copy)

`@homepageURL` and `@supportURL` stay on GitHub. Dev builds (`build:dev`) keep the GitHub raw link of the branch they were built on, so test installs from `claude.ai` keep working. `DOWNLOAD_URL` / `UPDATE_URL` environment variables override both. The release build no longer depends on `BRANCH`, but keep building with `BRANCH=main`.

Switch-over order: 3.0.4 is the first build with the Greasy Fork links. Greasy Fork syncs from GitHub `main`, so (1) merge 3.0.4 to `main`, (2) make Greasy Fork sync it (check the script's Admin page, "Sync now"), (3) users still on the GitHub raw link then pick up 3.0.4 from GitHub once and from then on update from Greasy Fork. Until Greasy Fork serves 3.0.4, do not tell users to switch links. Greasy Fork rewrites the header of its copy, so its served file shows the same two URLs.

## Tooltip layout (3.1.0)
Every TNT tooltip is built by `src/shared/tipFormat.js` (`tip`, `chip`, `bar`): header band (title left, one headline value right), optional progress bar with the figures inside, chips (`label value unit`), grey notes, grey footer with the age of the data. Colour has one meaning: red = short/full/problem, green = ok/upgradable, amber (dashed chip, "~") = estimate, blue = time/progress. New tooltips must use it so the important information is always in the same place. Additions in 3.1.0: `segBar` draws a bar of coloured segments with a label left, a figure right and hover titles per segment (mine tooltip: workers, donations, pool, bonus; passed as `extraBars` between the header and the chips and `lowerBars` below them); the resource tooltip puts production in `topLines` above its storage bar. Tooltips that need room (resource, mine, building cells) are bound with `wide = true`, which widens the game's tooltip box and its wrappers to the content. Rules for the mine bars (capacity, overload, ties, per-player donations) are in `docs/architecture/game-mechanics.md`. Mockup: project files, "TNT tooltip format mockup".

## Intelligence Center and ika-map (dev builds after 3.3.0, state at dev.210)
- `src/modules/playerTracker/playerTracker.js` is the one big module: it listens for island and mine observations (`observeIsland`, `observeMine` in `shared/playerTrack.js`), the Info box figures (`ikariam:player.details.seen`, parser `ikariam/cityDetails.js`) and the highscore (`ikariam:highscore.seen`, parser `ikariam/highscoreView.js`, tolerant parser; the reply markup is recorded in game-mechanics.md), keeps `storage.playerTracker = { players, ignored, order, secOrder, fold, sortMode, world, ikaLists, ikaListsTry, hsVersion, ikaAutoOk, ikaAutoTry, ikaAutoErr, hsAutoTry, hsAutoErr, hsAutoLog, ... }` (the older `show` toggles are gone since dev.123) and battles in `storage.battles = { battles: { key: record }, autoAt, autoOkAt, autoLog }` and draws the window. Raising `HS_VERSION` drops old highscore snapshots once.
- Highscore scan: `openHighscoreFor` clicks the game's own menu link (`a[href*="view=highscore"]`, markup unconfirmed, dev report probe "highscore: menu link"), `fillHighscore` puts the name into the search form, `scanCategories` walks the category select (looking it up again after every reply because the game replaces the window) and goes back to the player. At most once an hour per player (`hsScanAt`).
- ika-map (third party): `GM_xmlhttpRequest` from `ikaAuto()` (once a day, `IKA_DAY`; 5 names per call `MULTI_MAX`, `growthMultiUrl` / `citiesMultiUrl`, metrics chosen in the graph also use `growthMultiUrl(list, ctx, type)`), `loadWorldMap()` once a day; there are no buttons any more (dev.105); `@connect api.ika-map.com` and `www.ika-map.com` come from `package.json` > `userscript.connect` (build.mjs). The supported server and world list is parsed from `https://www.ika-map.com/globalFunctions.js` (`parseSiteLists`), cached in `ikaLists` for 7 days (3 hours between failed tries); `DEFAULT_LISTS` is only the fallback. A failed batch sets `ikaAutoErr` and is retried after 10 minutes; only a clean run sets `ikaAutoOk`. Unsupported worlds hide every ika-map control and make no call.
- Windows and side boxes: `tnt.ikariam.do.window.show(id, html)` calls the game's `changeHTML`, so the HTML may contain `<div id="mainview">` plus any number of `<div class="dynamic"><h3 class="header">..</h3><div class="content">..</div><div class="footer"></div></div>`; each `div.dynamic` becomes a real game side box (see game-mechanics.md "Windows and side boxes"). Change a side box by rewriting its `.content`; to add or remove one send the view again. If the game does not build the box, `sideBroken` keeps the panel inside the window.
- `tnt.ikariam.do.island.open(id)` and `do.page.open('highscore' | 'allyPage', ...)` load pages with the current background and window positions kept.
- Dev builds (`__TNT_DEBUG__`) add report probes through `tnt.debug.report/probe`: island raw town entries, last 8 replies, mine table rows, production bonuses (header), highscore reply and menu link, game code of view routing, slow TNT timers. Click "Copy report for Claude" and paste it.
- Background readers (all started from `playerTracker.init` with timers, all idle on a world/session without the data they need): `hsAuto()` (one followed player per `HS_GAP` = 3 min (dev.171), a player is read again after `HS_REREAD` = 6 h (dev.164), every category read is stamped in `rec.hsCat` so a page reload only costs the lists not yet read (dev.165); a failed player is retried once after a minute (dev.166), a search that comes back empty is retried at once with the fresh request token (dev.168), 13 searches via `tnt.ikariam.do.highscore.search`, result emitted as `ikariam:highscore.seen`; log in `hsAutoLog`), `ikaAuto()`, the battle auto reader (`BT_GAP` 15 s between reports, `BT_MAX` 12, `BT_MIN_RUN` 5 min, triggered 4 s after the General turns to alert plus a daily backup; `do.battles` in `src/ikariam/do.js`). Foreign towns: `observer.js` emits `ikariam:foreignCity.seen`, `observeCityView` in `shared/playerTrack.js` stores buildings in `rec.towns[id].buildings`.
- Battles: parsers `src/ikariam/battleView.js` (list, report, detailed round: three separate parsers, the detailed page only adds round totals), merge and loot totals in `src/shared/battles.js`, screens in `playerTracker.js`.
- Dashboard UI: frames are `foldBox`es (title bar click folds, drag moves; `playerTracker.fold`, `secOrder`). Left column: stacked game boxes (first id `tntMapSide`, others `tntSide1..`, built by one `changeHTML` call: Navigation, Graph settings on the Graphs page, Status). Graph data: `rec.ikaMap.donate` (ika-map) or the own highscore history `rec.highscore[category]` (`HS_MAX` 200 changes); metric chips map to ika-map `scoreType`s, the extra chips (Master builders, Building levels, Scientists, Research levels) exist only as own history. Mine table Share column: `modules/viewTweaks/donationBars.js`.
- Dev counter: `package.json` `devCounter` (restarted at 0 by the 3.7.0 release, dev builds are `3.7.0-dev.N`); every build bumps it. `npm run build:dev` writes `dist/`, which is the release channel and stays untouched between releases, so a dev script is built with `OUT_DIR=dev node build.mjs dev` and `dev/tnt.collection.user.js` is renamed to `dev/tnt.collection.dev.user.js` (what Ronny installs from the raw link of the branch). `npm test` needs `npm install` first.
- Spies: `src/ikariam/spyView.js` parses the Hideout (`safehouse`) and the spy mission window (`spyMissions`); `mergeSpies` keeps `storage.spies.homes[hideoutCityId]` (capacity, waiting, home, abroad, missions) as last seen; shown as the Spies frame (`dashSpies`) and a spy tag on foreign towns. Foreign towns' buildings come from `ikariam:foreignCity.seen` (observer.js, only when the game sends the building list of a foreign town: occupied port, blockade, a spy inside).
- Troop deployments: `src/ikariam/troopView.js` (`parseTroopMovements`, `troopsTo`, `unitIconUrl`) reads the General's list (view `militaryAdvisor`, data in the view script params of the changeView tuple), event `ikariam:troops.seen`, stored as `troopMoves` (viewTweaks), `do.troops.refresh/afterOrder` re-read the list 0.8 s and 5 s after an accepted order (armed by the `deployment`, `deploymentFleet`, `defendCity`, `defendPort` views in hook-observe.js); shown in the Transport frame of the town tooltip.
- Options window (dev.190 to dev.202): the tabs moved into a left game side box (General, City, Island, World, Intelligence Center) built with the same `changeHTML` technique; the pictures are copied from the game's own header buttons (three-state strips, see core.global.css). The Intelligence Center area has switches (settings `icAutoFollow`, `icAutoBattles`, `icAutoHighscore`, `icOnlineData`, `icShowStatus`, and `icShow_*` / `icIsl_*` / `icPl_*` for the frames, all default on).
- Highscore and battle readers send the game's own request with the current request token; the token changes with every request, so a miss is tried once more with the fresh token (highscore dev.168, battles dev.169).
- Tests: `npm test` = equivalence check + unit tests. The equivalence baseline (`test/equivalence/baseline-v2.1.3.surface.json`) must be regenerated (`node test/equivalence/check.mjs --update`, review the diff) after intended changes to CSS, handlers or the `tnt.ikariam` API; it was refreshed on 2026-12-22 (dev.210).

## Since 3.5.0 (dev builds 3.5.0-dev.1 to dev.137)
- **Tooltips of the tables are lazy** (dev.137): `tooltip.attach` accepts a function instead of HTML; it is called on hover (`tooltip.js` showHtml path), so a redraw of 588 cells builds nothing. The movement tooltips already worked this way (dev.114). Expensive inputs are cached: `nextCostInfo` / `learnWorldDiscount` keep the building cost pool and world discount until the stored costs change (dev.136, `shared/buildingCosts.js`, `tooltip.js`). Never build tooltip HTML eagerly for every cell; measure first (`docs/profiling.md`).
- **Profiler** `src/core/debug/perf.js` (`tnt.perf`, dev builds only, compiled out of release): wraps the `tnt` functions, timers, observers, handlers, JSON and storage work; the result is the `## profiler (tnt.perf)` section of the report. `tnt.perf.time(name, fn)` times a block, `tnt.perf.quiet(fn)` excludes one (used for the Storage box).
- **Queue levels:** the premium building queue is read from the Construction List box (data store field `build.queue`, `src/ikariam/queueWatch.js`; copied to `buildQueue.items`, each with `position`); `tableBuilder.js` draws "34 ↑37" and `tooltip.js` the "In queue" frame and the cost for queued level + 1.
- **Troops:** `shared/troopLedger.js` books arrivals and departures from the General's list into the Army/Navy counts (a newer read of a town wins); `shared/trainingQueue.js` keeps units in training (Barracks/Shipyard views, Town News `shared/townNews.js` books finished batches); quick send clamps to the deployment form's slider max and reports when the game had fewer units (`viewTweaks`, `ikariam/do.js`). Probes "troops: moves and ledger" (with ledger bookings of the last 6 hours), "troops: town news booked".
- **Town identity helpers:** `shared/townGood.js` (luxury good of a town by coordinates, island id or name; used in lists, the Military window and the Transport tooltip), `shared/spyTarget.js` (`resolveSpyTarget`: owner and coordinates of a spy target by town id; towns we occupy keep their foreign owner).
- **Tooltip node:** BubbleTips is shared by hover tips and the game's confirmation bubbles; `pointer-events: none` is only set while a hover tip shows (dev.128).
- **Players** are keyed `id:<id>` in `shared/playerTrack.js` (`recKey`, `findRecord`); vacation and inactive come from the island view's town status; highscore readings are appended to the online series and win (`rec.highscore` before `rec.ikaMap`).
- **Docs rules:** every feature in CHANGELOG (Unreleased, one entry per dev build) and `docs/features.md`, every game mechanic in `docs/architecture/game-mechanics.md` with proven / seen / assumed.

## In 3.7.0 (dev builds 3.6.0-dev.1 to dev.37)
- **Big Full handles and Build menu:** `shared/fullForce.js` (default sets and counting), `resourceOverview/troopSend.js` (handles, drag, menu, plan window), `shared/buildPlan.js` (which town trains what), `ikariam/training.js` (parses the Barracks / Shipyard form and template data, builds the order request), `do.js` sends it. Facts in game-mechanics.md "Ordering units". Settings `fullArmy`, `fullNavy`.
- **Occupiers:** `occupierOf` (`ikariam/normalize.js`) and `parseOccupationNews` (`shared/townNews.js`) feed `shared/playerTrack.js`.
- **Growth:** `shared/growth.js` (`growthOf`: the newest of Town Hall and Tavern wins).
- **Dead code:** unused exports and `scratch/` removed (dev.6). `tnt.utils.buildingExistsInAnyCity` has no callers but stays until step 9 updates the equivalence baseline.
- **Wine menu (dev.23, dev.32-35):** `resourceOverview/wineMenu.js` (menu and plan window), `shared/wineLevel.js` (which level), `ikariam/wine.js` (Tavern form and request), `do.js`. Facts in game-mechanics.md "Serving wine".
- **Every view updates the town** (dev.35): `shared/townViews.js` (`storeTownHall`) is used for views the game loads and views TNT fetches; the table is redrawn once. `shared/mood.js` `moodForSatisfaction` gives the face for figures TNT computes.
- **Unit counts (dev.29-31):** `ikariam/unitsInTown.js` + `shared/ownedUnits.js` (figures under the units in Barracks / Shipyard); `shared/troopLedger.js` takes finished batches reported by the Town News out of the training queue.
- **World map boxes (dev.36-37):** `shared/mapBox.js` (`quarters`), drawn and tooltipped in `playerTracker.js`.

## In 3.7.0, dev.38 to dev.138
- From 3.7.0-dev.19 `shared/townViews.js` is gone: views TNT fetches write to the data store only, and the town records hold no figures.
- **Data store and API** (dev.47 to dev.72): `ikariam/facts.js` with the readers `*Watch.js` (tavern, academy, Town Hall, queue, training, shrine, Town News, workshop, building views) and `islandStore.js`. Tables and tooltips get their towns from `resourceOverview/towns.js` (`shared/withFacts.js` adds the store's figures to the record). `docs/architecture/api.md` has the rules and what is left.
- **Towns abroad**: `ikariam/abroadView.js` reads the "Occupied Town" window (TNT also reads it itself; it then names the town on screen to the server again, dev.131), `shared/abroad.js` builds the town list, `resourceOverview/abroadList.js` draws the rows inside the four tables, `ikariam/deploy.js` and `do.js` send and withdraw, `resourceOverview/troopSend.js` has the handles, menus and "Send missing".
- **World and island view**: `ikariam/worldView.js` and `islandView.js` find the spots (markup partly assumed), `shared/armyMap.js` groups units and enemies per island, `modules/worldArmies` draws buttons, labels and the drop table.
- **Battle prediction:** `shared/battleGrid.js` (field and slot sizes by Town Hall level) and `shared/battleSim.js`.
