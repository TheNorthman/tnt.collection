# CLAUDE.md

## What this is
TNT Collection: a userscript (Tampermonkey) for the browser game Ikariam. Being rewritten architecture-first into ES modules bundled by esbuild into one `.user.js`. Version 3.0.0 release candidate is built; Ronny is testing it and has not given the go to release. Released later via Greasy Fork from GitHub.

## Hard rules
- **Branch:** make changes and push only to `claude.ai`. Never push or merge to `main`, `dev` or `copilot`. No merge to `main`, tag or release without Ronny's explicit go.
- **Test account only** (server s32-dk, city Bangkok, id 554, single city) for `capture` and `verify`. Never touch Ronny's two main accounts; they run the old script in Chrome.
- Fixtures and the capture profile contain account data. Keep them out of git (`capture/fixtures`, `capture/profile`, `docs/ikariam-files/`, `.github/` are git-ignored on purpose).
- Keep `npm test` green. Regenerate the equivalence baseline (`bash test/equivalence/check.sh --update`) only for intended changes, and review the diff.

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
- `src/modules/*`: features (resourceOverview, citySwitcher, tooltip, uiTweaks, viewTweaks, islandInfo, layoutKeeper).
- `src/shared/`: helpers. `test/`: equivalence, lint ratchet, unit tests (not bundled). `capture/`: Playwright recorder and verifier. `scratch/`: experiments, not built.
- `dist/`: committed build output (the update channel); rebuild only at release steps.
- `docs/architecture/`: `restructure-plan-v1.md` (progress notes at the end), `ikariam-event-vocabulary-v1.md` (event and getter spec), `capture-prompts.md`. Read the plan first when continuing the restructure. `docs/developer-readme.md` has more detail.

## Commands (PowerShell, run in the repo root)
```powershell
npm install                      # once
npm test                         # equivalence check + unit tests
npm run lint:boundaries          # game globals only under src/ikariam (ratchet, never increase)
npm run build:dev                # dist build, bumps the dev counter (needs bash and jq)
npm run build:prod               # release build, resets the dev counter
npm run capture -- "https://s32-dk.ikariam.gameforge.com/"   # record real replies into capture/fixtures
npm run verify  -- "https://s32-dk.ikariam.gameforge.com/"   # run src/ in the real game, Enter prints a state summary
npm run test:capture             # validates the recorder (needs Playwright's Chromium)
```
Capture flow: Play twice, Enter, type a label, act in the game, Enter, `q` to finish. Close the welcome dialog before clicking. Verify bundles `src/` and injects it with the same browser profile; nothing is installed in Tampermonkey.

## Game facts worth knowing
- An AJAX reply is an array of `[method, params]`; `updateGlobalData` carries `headerData` and `backgroundData`.
- At script start `ikariam.model` does not exist yet, so bootstrap retries.
- World, island and city view switches reload the whole page. Island data on first load is in `ikariam.backgroundView.screen.data`.
- Upgrading a building arrives as e.g. "warehouse constructionSite" with a `completed` end time and top-level `underConstruction` = slot index.
- Foreign cities need a spy and cannot be recorded on the test account, so that collector stays legacy.

## Known open items
Foreign-city domain, step 9 (remove legacy getters), plugins.json and plugin UI, step 11 release, military/fleet (parked), stale trade advisor selector. The `jq` `enabled=false` build quirk and old `wineSpending`/`scientistsUpkeep` typos are left unfixed on purpose.
