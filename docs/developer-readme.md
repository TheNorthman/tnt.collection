# TNT Collection Developer Notes

End-user documentation is in `README.md`. The architecture and the restructure plan are in `docs/architecture/`.

## Source layout

`src/` is split by layer. Features are Modules that react to `ikariam:*` events and read game data through `tnt.ikariam.get.*`; some older code still shares the global `tnt` object. The sources are ES modules: `src/main.js` lists them in load order and `build.mjs` bundles it with esbuild into one userscript (header and CSS are added by the script). Run `npm install` once first.

| Folder | Layer | Contents |
|---|---|---|
| `src/core/` | Core | event bus, namespaced store, module lifecycle, plugin host (`plugins.js`), settings, data, bootstrap (`init`), storage, debug wrapper, options dialog, templates; `core/debug/` is the debug console; `core/start/` holds the final `$(document).ready` call |
| `src/shared/` | Shared helpers | `safeGet` |
| `src/ikariam/` | Ikariam module | observer and hook (the only place that wraps the game's ajax), normalizers, `get` (read-only getters), `do` (commands such as `city.switchTo`), game constants; `legacy-*` files hold the old `tnt.get/is/has` reads still used as fallback |
| `src/modules/*` | Modules | `resourceOverview`, `citySwitcher`, `tooltip`, `uiTweaks`, `viewTweaks`, `islandInfo`, `layoutKeeper` |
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

Release pipeline: update `CHANGELOG.md`, bump `package.json`, rebuild `dist/` with `BRANCH=main npm run build:prod` (the header's `@downloadURL`/`@updateURL` follow the branch name), merge to `main`, tag. Greasy Fork is the main release channel and syncs from GitHub. The userscript namespace in `package.json` must stay constant between releases so that userscript managers treat a new build as an update.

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
