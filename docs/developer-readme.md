# TNT Collection Developer Notes

End-user documentation is in `README.md`. The architecture and the restructure plan are in `docs/architecture/`.

## Source layout

`src/` is split by layer. Features are Modules that react to `ikariam:*` events and read game data through `tnt.ikariam.get.*`; some older code still shares the global `tnt` object. The sources are ES modules: `src/main.js` lists them in load order and `build.mjs` bundles it with esbuild into one userscript (header and CSS are added by the script). Run `npm install` once first.

| Folder | Layer | Contents |
|---|---|---|
| `src/core/` | Core | event bus, namespaced store, module lifecycle, plugin host (`plugins.js`), settings, data, bootstrap (`init`), storage, debug wrapper, options dialog, templates; `core/debug/` is the dev report bar that copies a diagnostic report for Claude (`tnt.debug.report/probe/trail`; dev builds only: `build.mjs` defines `__TNT_DEBUG__`, true for `build:dev`, false for `build:prod`; any other esbuild bundle of `src/` must define it too; release builds leave the file out and `tnt.core.debug.*` calls do nothing); `core/start/` holds the final `$(document).ready` call |
| `src/shared/` | Shared helpers | pure helpers, mostly unit-tested: tip layout (`tipFormat`, `tipPosition`), game icons (`icons`), `shipMath`, `cityOrder`, `damage`, `buildingCosts`, `researchPlan`, `unitAvailability`, `advisorAlerts`, `safeGet` |
| `src/ikariam/` | Ikariam module | observer and hook (the only place that wraps the game's ajax), normalizers, `get` (read-only getters), `do` (commands such as `city.switchTo`), game constants; `legacy-*` files hold the old `tnt.get/is/has` reads still used as fallback |
| `src/modules/*` | Modules | `resourceOverview`, `citySwitcher`, `tooltip`, `uiTweaks`, `viewTweaks`, `islandInfo`, `layoutKeeper`, `cityOrder` (reorders the game's town lists, always on), `shipping` (drag-and-drop transport dialog), `advisorAlerts` (toast / notification / beep) |
| `scratch/` | not built | experiments |
| `test/` | not built | build-equivalence check |

Files with `legacy-` in the name are scheduled for removal once every reader uses the getters (restructure step 9, see the plan). Features and the public plugin API are described in `docs/features.md` and `docs/plugins.md`.

## Build

- `npm run build:dev` / `npm run build:prod` need Node, not bash or jq.
- `src/main.js` fixes the module load order. CSS from all folders is added at the end in path order.

## Tests

`npm test` builds the prod bundle into a temp folder without modifying `package.json`, loads it in a stubbed sandbox and compares its code surface (function sources, constants, CSS) with `test/equivalence/baseline-v2.1.3.surface.json`, then runs the unit tests. Use it after pure file moves. After an intentional change run `node test/equivalence/check.mjs --update` and review the baseline diff.

`npm run lint:boundaries` counts references to game globals (`ikariam`, `ajax.Responder`, `ajaxHandlerCall`, `#js_*` ids) outside `src/ikariam/` and compares them with `test/lint/boundaries-baseline.json`. It is a ratchet: a file may never have more references than its baseline, new files start at zero, and the baseline only goes down as code moves into the Ikariam module (`--update` after a cleanup). Current debt: 53 references in 5 files, mostly `layoutKeeper` and `tableBuilder`.

## Versioning and release

Release pipeline: update `CHANGELOG.md`, bump `package.json`, rebuild `dist/` with `BRANCH=main npm run build:prod`, merge to `main` (PR from `claude.ai`, only with Ronny's go; no tag has been made so far). `npm test` includes `test/unit/release-build.test.mjs`, which checks that the prod build has no debug UI and the dev build has. Greasy Fork is the main release channel and syncs from GitHub (see "Update links" below). The userscript namespace in `package.json` must stay constant between releases so that userscript managers treat a new build as an update.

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
