# CLAUDE.md

## What this is
TNT Collection: a userscript (Tampermonkey) for the browser game Ikariam. Being rewritten architecture-first into ES modules bundled by esbuild into one `.user.js`. Version 3.5.0 is built as the release build (3.4.0 was released 2026-12-22) (namespace points to main; since 3.0.4 the update URLs point to Greasy Fork, script 454625). Ronny said on 2026-12-07 he feels it is ready; merge to main still needs his explicit go. Released later via Greasy Fork from GitHub.

## Hard rules
- **Branch:** make changes and push only to `claude.ai`. Never push or merge to `main`, `dev` or `copilot`. No merge to `main`, tag or release without Ronny's explicit go.
- **Test account only** (server s32-dk, city Bangkok, id 554, single city) for `capture` and `verify`. Never touch Ronny's two main accounts; they run the old script in Chrome.
- Fixtures and the capture profile contain account data. Keep them out of git (`capture/fixtures`, `capture/profile`, `docs/ikariam-files/`, `.github/` are git-ignored on purpose).
- Keep `npm test` green. Regenerate the equivalence baseline (`node test/equivalence/check.mjs --update`) only for intended changes, and review the diff.

## Standing rules (Ronny, collected 2026-12-22)
- **Dev builds:** after every code change build the dev script yourself (`npm run build:dev`, bumps the counter, writes `dev/tnt.collection.dev.user.js`), commit and push to `claude.ai`; never ask Ronny to build. He installs from the raw GitHub link of the branch (pasting big files into Tampermonkey truncates them). Name the dev number in the commit message and the CHANGELOG entry.
- **Docs travel with the code:** every feature goes into `CHANGELOG.md` (Unreleased, one entry per dev build) and `docs/features.md`; every game mechanic we find goes into `docs/architecture/game-mechanics.md` with its status: **proven** (seen in real data), **seen** (screenshot or page text only) or **assumed**. Say "markup not recorded" where a parser is a guess. Verify facts against code and git log, not memory.
- **Diagnostics:** when a bug needs game state, add a probe to the dev report (`tnt.debug.probe`, dev builds only) and ask Ronny to click "Copy report for Claude". Prefer extending `capture/verify.mjs` over asking him to look. Slowness: dev builds profile TNT itself (`src/core/debug/perf.js`, `docs/profiling.md`); ask Ronny to use the game for a few minutes and click "Copy report for Claude", then read the `## profiler (tnt.perf)` section.
- **Ronny decides when it is done:** a feature is accepted when he says "resolved" or confirms it works; until then say what is unverified.
- **Privacy and requests:** TNT only reads replies the game sends anyway; its own requests are the game's own request (current token) or the ika-map reads, which send only public player names and are switchable in Options. No visible text may say "ika-map" (say "online data"); the `@connect` header stays.
- **Never change the game's own look without reason:** TNT adds to the game's markup, keeps the game's town order, and uses the game's own pictures where it can (`docs/icons.md`).
- **Players are identified by id, not by name** (Ronny, 2026-12-23: he renamed NordicRuler to TheNorthman and TNT showed two players). Any new feature that stores or looks up a player uses the player id (island town `ownerId`, profile link `avatarId`) and keeps the name only as the label; records with the same id are merged (`reconcileRenames` in `src/shared/playerTrack.js`). See `game-mechanics.md` "Players are identified by id".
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
- `src/ikariam/`: the only place that may touch game globals (`ikariam`, `ajax.Responder`, `ajaxHandlerCall`, `#js_*`): observer and hook, read-only getters `tnt.ikariam.get.*`, actions `tnt.ikariam.do.*`. Files named `legacy-*` (and `tnt.get/is/has`) are scheduled for removal.
- `src/modules/*`: features (resourceOverview, citySwitcher, tooltip, uiTweaks, viewTweaks, islandInfo, layoutKeeper, cityOrder, shipping, advisorAlerts, diplomacyInbox, playerTracker = Intelligence Center with battles, spies, graphs, highscore and online-data readers).
- `src/shared/`: helpers. `test/`: equivalence, lint ratchet, unit tests (not bundled). `capture/`: Playwright recorder and verifier. `scratch/`: experiments, not built.
- `dist/`: committed build output (the update channel); rebuild only at release steps. Dev builds also contain the dev-only report bar (`__TNT_DEBUG__`, compiled out of release builds).
- `docs/architecture/`: `game-mechanics.md` (rules of the game; every mechanic we find goes there, Ronny's standing rule), `restructure-plan-v1.md` (progress notes at the end), `ikariam-event-vocabulary-v1.md` (event and getter spec), `capture-prompts.md`. Read the plan first when continuing the restructure. `docs/developer-readme.md` has more detail.

## Commands (PowerShell, run in the repo root)
`npm test` and the builds need Node, not bash or jq.

```powershell
npm install                      # once
npm test                         # equivalence check + unit tests
npm run lint:boundaries          # game globals only under src/ikariam (ratchet, never increase)
npm run build:dev                # dist build, bumps the dev counter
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
1. Bump `package.json` and lock version, devCounter 0; `$env:BRANCH="main"; npm run build:prod`; CHANGELOG Unreleased -> `[x.y.z] date`; version text in README, CLAUDE.md, `docs/features.md`; `npm test`; push `claude.ai`.
2. Open the PR `claude.ai` -> `main` (assignee Ronny). Ronny merges it and presses "Sync now" on Greasy Fork script 454625.
3. **After the merge, create the tag and GitHub release** (needs Ronny's go, it is outward-facing): tag `vX.Y.Z` on the merge commit of the PR on `main`, release title `TNT Collection vX.Y.Z`, notes in the format of v3.2.0 (a short "Highlights", "Other improvements", "Fixes" summary of the CHANGELOG entry, not the whole entry), and attach `dist/tnt.collection.user.js` of that merge commit as an asset. Cloud sessions are refused by GitHub for creating releases (HTTP 403, checked 2026-12-25), so Ronny runs the `gh release create` command on his machine; Claude prepares the notes and the command. Verify with `gh api repos/thenorthman/tnt.collection/releases`. Do not leave a merged version without a release.

## Known open items
Confirm real markup of the Highscore reply, the troop rows of the Trade Fleet and the war ship css names of deployments (dev report), Cinetheatre bonus after it ends, foreign-city domain (partly done: buildings of foreign towns and spies are stored), step 9 (remove legacy getters), plugins.json and plugin UI, step 11 release, military/fleet (parked), stale trade advisor selector. The old `wineSpending`/`scientistsUpkeep` typos are left unfixed on purpose.
