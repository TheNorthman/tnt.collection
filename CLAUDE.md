# CLAUDE.md

## What this is
TNT Collection: a userscript (Tampermonkey) for the browser game Ikariam, rewritten architecture-first into ES modules bundled by esbuild into one `.user.js`. Latest release: **3.7.0** (2027-01-02, built from 3.6.0-dev.1 to dev.138; releases so far 3.1.0 on 2026-12-16, 3.2.0 on 12-18, 3.3.0 on 12-20, 3.4.0 on 12-22, 3.5.0 on 12-24, 3.6.0 on 12-28). `package.json` version is 3.7.0, the dev counter restarted at the release, so dev builds on `claude.ai` are `3.7.0-dev.N`; the next release will be 3.8.0. The namespace points to main; the update URLs point to Greasy Fork (script 454625), which Ronny syncs after a release. Merge to main, tag and release need Ronny's explicit go (see Release procedure).

## Direction: one API to Ikariam (Ronny, 2026-12-31)
This is how the script moves on from here: **one API to Ikariam that every module, plugin and add-on gets its data from.** Read `docs/architecture/api.md` before any change that reads or shows game data. In short: only `src/ikariam` touches the game; every figure goes into the store with when and where it was seen; read on the reply, screen change or confirmed save, never after a fixed wait; consumers read `tnt.ikariam.get.*`; no new readers in modules and no new reads of the town records. A new feature that needs a figure the API lacks adds it to the API first.

## Hard rules
- **Branch:** make changes and push only to `claude.ai`. Never push or merge to `main`, `dev` or `copilot`. No merge to `main`, tag or release without Ronny's explicit go.
- **Test account only** (server s32-dk, city Bangkok, id 554, single city) for `capture` and `verify`. Never touch Ronny's two main accounts; they run the old script in Chrome.
- Fixtures and the capture profile contain account data. Keep them out of git (`capture/fixtures`, `capture/profile`, `docs/ikariam-files/`, `.github/` are git-ignored on purpose).
- Keep `npm test` green. Regenerate the equivalence baseline (`node test/equivalence/check.mjs --update`) only for intended changes, and review the diff.

## Standing rules (Ronny, collected 2026-12-22)
- **Dev builds:** after every code change build the dev script yourself (bumps the counter; `npm run build:dev` writes `dist/`, which is the release channel and must stay untouched, so build with `OUT_DIR=dev node build.mjs dev` (PowerShell: `$env:OUT_DIR="dev"; node build.mjs dev`) and rename `dev/tnt.collection.user.js` to `dev/tnt.collection.dev.user.js`; a build into `dev/` also writes the library `dev/tnt.collection.core.<version>.js` that the script `@require`s and removes libraries older than the one before, so commit with `git add -A dev`), commit and push to `claude.ai`; never ask Ronny to build. He installs from the raw GitHub link of the branch (pasting big files into Tampermonkey truncates them). Name the dev number in the commit message and the CHANGELOG entry.
- **Docs travel with the code:** every feature goes into `CHANGELOG.md` (Unreleased, one entry per dev build) and `docs/features.md`; every game mechanic we find goes into `docs/architecture/game-mechanics.md` with its status: **proven** (seen in real data), **seen** (screenshot or page text only) or **assumed**. Say "markup not recorded" where a parser is a guess. Verify facts against code and git log, not memory.
- **Diagnostics:** when a bug needs game state, add a probe to the dev report (`tnt.debug.probe`, dev builds only) and ask Ronny to click "Copy report for Claude". Prefer extending `capture/verify.mjs` over asking him to look. Slowness: dev builds profile TNT itself (`src/core/debug/perf.js`, `docs/profiling.md`); ask Ronny to use the game for a few minutes and click "Copy report for Claude", then read the `## profiler (tnt.perf)` section.
- **Ronny decides when it is done:** a feature is accepted when he says "resolved" or confirms it works; until then say what is unverified.
- **Privacy and requests:** TNT only reads replies the game sends anyway; its own requests are the game's own request (current token) or the ika-map reads, which send only public player names and are switchable in Options. No visible text may say "ika-map" (say "online data"); the `@connect` header stays.
- **Never change the game's own look without reason:** TNT adds to the game's markup, keeps the game's town order, and uses the game's own pictures where it can (`docs/icons.md`).
- **Update whatever TNT sees** (Ronny, 2026-12-30): every game view TNT knows updates TNT's values when it loads; the tables are redrawn once, after all updating is done.
- **Tooltips** (Ronny, 2027-01-01): they open above the mouse, so the most important figures go at the bottom; big figures, bars and icons, not plain tables or low-value chips.
- **Players are identified by id, not by name** (Ronny, 2026-12-23: he renamed NordicRuler to TheNorthman and TNT showed two players). Any new feature that stores or looks up a player uses the player id (island town `ownerId`, profile link `avatarId`) and keeps the name only as the label; records with the same id are merged (`reconcileRenames` in `src/shared/playerTrack.js`). See `game-mechanics.md` "Players are identified by id".
- **Sortable tables** (Ronny, 2026-12-23): tables such as the mine donation tables have sortable columns; give a new table one header row of `th` cells and apply the same to similar tables.
- **Own Highscore data before online data** (Ronny, 2026-12-26): figures TNT reads itself from the Highscore win over online (ika-map) data; newer own readings are appended to the online series (`rec.highscore`, dev.87/88).
- **Performance on big empires:** tooltips of the tables are built when hovered, not on every redraw; expensive per-tooltip data (building cost pool, world discount) is cached. Measure with the dev profiler (`docs/profiling.md`) before and after.
- **Real windows and side boxes** are made with one `changeHTML` call (main box plus `div.dynamic` boxes), see `game-mechanics.md` "Windows and side boxes".

## How Ronny wants to work
- One next step at a time, in plain words, then wait. He gets overwhelmed by lists.
- Never stop mid-work with "I'll continue now". Keep going through the next steps and report only when a result needs him or a milestone is pushed.
- Windows with PowerShell: give PowerShell commands (no `head`, `grep`, `&&` chains from bash). One command block per message and say what to paste back.
- He often forgets `git pull origin claude.ai`; ask him to compare `git log --oneline -1` with the expected commit before running tools.
- Prefer extending `capture/verify.mjs` to measure something over asking him to eyeball the game.

## Layout
- `src/main.js`: entry; fixes the module load order.
- `src/core/`: bus, store (namespaced storage and migration), modules lifecycle, plugin host, settings, options dialog, debug console.
- `src/ikariam/`: the only place that may touch game globals (`ikariam`, `ajax.Responder`, `ajaxHandlerCall`, `#js_*`): observer and hook, read-only getters `tnt.ikariam.get.*`, actions `tnt.ikariam.do.*`. The old readers are gone (`tnt.get/is/has` in 3.7.0-dev.17, the page scan `legacy-scan.js` in dev.20).
- `src/ikariam/facts.js`: the data store (value, time seen, source per town and field; `docs/architecture/data-store.md`). Only `src/ikariam` writes it, everything else reads `tnt.ikariam.get.*` and listens to `ikariam:data.changed`. Views are moved onto it one at a time; new readers of game figures write there, without waiting times (`docs/architecture/api.md`).
- `src/modules/*`: features (resourceOverview, citySwitcher, tooltip, uiTweaks, viewTweaks, islandInfo, layoutKeeper, cityOrder, shipping, advisorAlerts, diplomacyInbox, worldArmies = army and navy buttons on the world and island views, playerTracker = Intelligence Center with battles, spies, graphs, highscore and online-data readers).
- `src/shared/`: helpers. `test/`: equivalence, lint ratchet, unit tests (not bundled). `capture/`: Playwright recorder and verifier. 
- `dist/`: committed build output (the update channel); rebuild only at release steps. Dev builds also contain the dev-only report bar (`__TNT_DEBUG__`, compiled out of release builds).
- `docs/architecture/`: `game-mechanics.md` (rules of the game; every mechanic we find goes there, Ronny's standing rule), `restructure-plan-v1.md` (progress notes at the end), `ikariam-event-vocabulary-v1.md` (event and getter spec), `capture-prompts.md`. Read the plan first when continuing the restructure. `docs/developer-readme.md` has more detail.

## Commands (PowerShell, run in the repo root)
`npm test` and the builds need Node, not bash or jq.

```powershell
npm install                      # once
npm test                         # equivalence check + unit tests
npm run lint:boundaries          # game globals only under src/ikariam (ratchet, never increase)
npm run build:dev                # writes dist/ (release channel!) and bumps the dev counter; for a dev script use OUT_DIR=dev node build.mjs dev, then rename to dev/tnt.collection.dev.user.js
$env:BRANCH="main"; npm run build:prod   # release build, resets the dev counter; keep BRANCH=main; release builds point @downloadURL/@updateURL at Greasy Fork, dev builds at the GitHub raw link of the branch
npm run verify:once              # hands-off verify (see below), PASS/FAIL lines, exit code 1 on failure
npm run capture:timed -- --label town-hall --seconds 90      # hands-off capture of one scenario
npm run verify                   # interactive: Enter prints the state summary, q quits
npm run capture                  # interactive: label, Enter after each step, q saves
npm run test:capture             # validates the recorder (needs Playwright's Chromium)
```
### Running capture and verify from Claude Code (no typing in the terminal)
Both tools default to the test account URL (`https://s32-dk.ikariam.gameforge.com/`, override with `--url` or env `TNT_GAME_URL`). The login is kept in `capture/profile`, so after the first login only Ronny's click on Play is needed. Chromium opens on his screen; Claude Code must not try to type into the terminal.
- `npm run verify:once [-- --settle 15 --timeout 240]`: waits up to `--timeout` seconds for the game (Ronny logs in / presses Play / closes the welcome dialog), waits `--settle` seconds, prints the state summary, then PASS/FAIL lines and `VERIFY OK` or `VERIFY FAILED`. Judge the result from the PASS/FAIL lines; the raw log goes to `capture/fixtures/verify-*.json`.
- `npm run verify:once -- --island`: after the normal checks it loads island view and then city view by itself and checks the stored Town Hall of the current city survives (regression for the stray "-"). No clicking needed.
- `npm run verify:once -- --troops`: after the normal checks it switches to each own city, opens that city's "Troops in the town" view by itself and checks the per unit army/navy counts are stored and add up to the garrison totals. No clicking needed.
- `npm run capture:timed -- --label <scenario> --seconds <n>`: waits for the game, snapshots, records for n seconds while Ronny does the scenario in the browser, snapshots again, saves and prints `CAPTURE OK`. One scenario per run; scenario names are in `docs/capture-prompts.md`.
Tell Ronny in one line what to do in the browser (for example "press Play, close the welcome dialog, open the Town Hall within 90 seconds"), then run the command and report the PASS/FAIL result.

Interactive flow (when Ronny runs it himself): Play twice, Enter, type a label, act in the game, Enter, `q` to finish. Close the welcome dialog before clicking. Verify bundles `src/` and injects it with the same browser profile; nothing is installed in Tampermonkey.

## Game facts worth knowing
- An AJAX reply is an array of `[method, params]`; `updateGlobalData` carries `headerData` and `backgroundData`.
- At script start `ikariam.model` does not exist yet, so bootstrap retries.
- World, island and city view switches reload the whole page. Island data on first load is in `ikariam.backgroundView.screen.data`.
- Upgrading a building arrives as e.g. "warehouse constructionSite" with a `completed` end time and top-level `underConstruction` = slot index.
- Foreign cities need a spy and cannot be recorded on the test account, so that collector stays legacy.

## Release procedure
1. Bump `package.json` and lock version, devCounter 0; `$env:BRANCH="main"; npm run build:prod` (writes the script and `dist/tnt.collection.core.x.y.z.js`, which it loads from `main` with a fingerprint: commit with `git add -A dist`, never edit either file by hand, keep older libraries); CHANGELOG Unreleased -> `[x.y.z] date`; version text in README, CLAUDE.md, `docs/features.md`; `npm test`; push `claude.ai`.
2. Open the PR `claude.ai` -> `main` (assignee Ronny). Ronny merges it and presses "Sync now" on Greasy Fork script 454625.
3. **After the merge, create the tag and GitHub release** (needs Ronny's go, it is outward-facing): tag `vX.Y.Z` on the merge commit of the PR on `main`, release title `TNT Collection vX.Y.Z`, notes in the format of v3.2.0 (a short "Highlights", "Other improvements", "Fixes" summary of the CHANGELOG entry, not the whole entry), and attach `dist/tnt.collection.user.js` of that merge commit as an asset. Cloud sessions are refused by GitHub for creating releases (HTTP 403, checked 2026-12-25), so Ronny runs the `gh release create` command on his machine; Claude prepares the notes and the command. Verify with `gh api repos/thenorthman/tnt.collection/releases`. Do not leave a merged version without a release.

## Known open items
Still unconfirmed or open (2027-01-02): most of the towns-abroad work from dev.74 to dev.131 (Abroad rows, garrison comparison, moving units to, from and between towns abroad, the world view and island view buttons, the island wonder and town spot markup; see each CHANGELOG entry); the battle prediction (never checked against a real battle, no sea prediction, no wall, workshop upgrades or allies); a real send of ships and of a navy handle, the one ship order with no confirmation (13th town) and the raw Shipyard request; the troop rows of the Trade Fleet and the war ship css names of deployments (dev report); the Mayor's ship rows in Town News (assumed); the Military window tables (occupied towns land/sea is derived from won battles, markup not recorded); the value of the Cinetheatre bonus in the header after it ends; foreign-city domain (partly done); step 4 of `api.md` (moving the remaining consumers to the API); plugins.json and plugin UI; stale trade advisor selector; the profiler follow-up on big empires (the other suspects in `docs/profiling.md` are not measured yet). The old `wineSpending`/`scientistsUpkeep` typos are left unfixed on purpose.
