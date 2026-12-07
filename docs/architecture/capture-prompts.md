# Copilot prompts for capturing Ikariam data (step 0)

Status: Prompt 1 is implemented as `capture/record.mjs` (`npm run capture`; flow: type a scenario label, Enter after each manual step, `q` to save). Prompts 3 (hook timing) and 4 (responder methods) are not implemented yet.

Purpose: record real game traffic and model state so the Ikariam module's parsers can be built and tested against facts, not guesses. These prompts are meant for GitHub Copilot in VS Code with Playwright, on the **test account** only. They do not use or modify the TNT script.

Rules that apply to all prompts:
- Work only in a new folder `capture/` in the workspace. Do not edit anything under `src/`, `dist/` or `docs/`.
- Do not commit anything. Ronny reviews the output first.
- Never spend gold/ambrosia, never delete or abandon anything, never send messages or trade. Look and open dialogs only. Starting a building upgrade is allowed on the test account only if a scenario below says so.
- Remove secrets before saving: the `actionRequest` token, cookies, session ids, e-mail addresses and the account password. Replace them with `"REDACTED"`.

---

## Prompt 1: record AJAX replies and model snapshots

```
Create a Playwright script `capture/record.mjs` (Node, ESM) that:

1. Launches Chromium with a persistent context in `capture/profile/` (headed), so I can log in once and the session is kept. If not logged in, pause and wait until I press Enter in the terminal.
2. Opens the Ikariam game page I navigate to (take the URL from argv, default: ask).
3. Listens to all responses to `index.php` that are AJAX (request header `X-Requested-With: XMLHttpRequest` or POST). For each one, save to `capture/fixtures/NNN-<label>.json`: { url, method, requestPostData (redacted), status, timeMs, body } where `body` is the parsed JSON if it parses, else the raw text. NNN is a running counter and <label> is the current scenario name (see below).
4. After the page has loaded and after every scenario step, run `page.evaluate` and save a snapshot `capture/fixtures/NNN-<label>.model.json` containing JSON-safe copies of:
   - `ikariam.model` without functions, DOM nodes and counters (keys like woodCounter, tradegoodCounter, wineCounter, titleCounter),
   - `ikariam.backgroundView.id`,
   - `ikariam.backgroundView.screen.data` (without functions),
   - `ikariam.templateView && ikariam.templateView.id`,
   - `document.body.id`.
   Use a replacer that drops functions, DOM nodes and circular references.
5. Provides a tiny interactive prompt: type a scenario label, Enter, and the script tags all following captures with that label. `q` saves an index file `capture/fixtures/index.json` (counter, label, file, ts, kind) and exits.
6. Redacts `actionRequest`, any key containing `token`, `password`, `email`, and cookie headers, in everything it saves.

Do not inject any userscript. Keep it plain Playwright.
```

## Prompt 2: scenarios to walk through (manual, with the recorder running)

Ask Copilot to print this as a checklist in the terminal, and tick each with the label to type:

```
first-load-city        Reload the game on a city view. Wait until fully loaded.
switch-city            Switch to a second city using the city dropdown.
switch-city-again      Switch to a third city (if there is one).
town-hall              Open the Town Hall.
building-dialog        Open any building dialog, then close it.
construction-list      Open the construction list if the city has one.
island-view            Go to the island view of the current city.
foreign-city           Click a foreign city on the island (do not attack).
world-map              Open the world map.
advisor-trade          Open the trade advisor, then close it.
advisor-military       Open the military advisor, then close it.
city-units-ships       Military advisor: open the tab with the units in the city, then the tab with the ships (do this in each of the 2 cities).
advisor-research       Open the research advisor, then close it.
advisor-diplomacy      Open the diplomacy advisor, then close it.
merchant-navy          Open the merchant navy.
transport-dialog       Open the transport dialog to another own city (do not send).
deploy-dialog          Open the army deployment dialog (do not send).
wait-tick              Stay in a city for 2 minutes without clicking, to catch background refreshes.
start-upgrade          (Test account only) Start one cheap building upgrade, then wait for the reply.
finish-or-cancel       (Test account only) If possible, cancel that upgrade or wait for it to finish.
```

## Prompt 3: when does the first AJAX reply happen? (hook timing)

```
Create `capture/timing.mjs` using Playwright (same persistent profile as record.mjs). Before any page script runs, use `page.addInitScript` to install a watcher that records, with performance.now() timestamps:

- when `window.ajax` and `ajax.Responder` first exist,
- when `ikariam` first exists, and when `ikariam.model` is first initialised (gameName not empty),
- when `ikariam.controller.ajaxResponder` first becomes non-null (poll every 5 ms, or define a property setter on `ikariam.controller` if possible),
- the timestamps of DOMContentLoaded, `document.readyState === 'interactive'` and `complete`,
- the timestamp of the first AJAX response to index.php.

Reload the game 10 times (cache enabled, then 5 more with cache disabled), print a table of min/median/max for each event, and print whether a script running at `document-end` (= DOMContentLoaded) would have been able to wrap `ajax.Responder` before the first AJAX reply on every run. Save the raw numbers to `capture/timing.json`.
```

## Prompt 4: which hooks the game itself calls

```
Create `capture/methods.mjs`. After login, use `page.evaluate` to wrap, on BOTH `ajax.Responder` and `ikariam.controller.ajaxResponder` (once the latter exists), the methods: parseResponse, updateGlobalData, updateBackgroundData, updateTemplateData, updateViewScriptData, changeView, addWindow, closeView, changeHTML, createView, popupData, questData, provideFeedback. Each wrapper only logs `{t: performance.now(), method, argsSummary}` into `window.__calls` (argsSummary = first-level keys and types, no big strings) and then calls the original.

Perform a city switch, opening a dialog, and the 2-minute idle from the scenario list. Then dump `window.__calls` to `capture/calls.json` and print, per method, how many times it was called, and for `updateGlobalData` which top-level keys appeared in how many calls, and for its `headerData` which keys appeared in how many calls. Also print whether wrapping only `ajax.Responder` AFTER the first reply still saw later calls (this answers whether the responder instance is a copy).
```

## What to send back

Ronny copies or uploads from `capture/`: `fixtures/index.json`, the `*.model.json` and reply files for the scenarios above, `timing.json`, and `calls.json`. Reviewing them for personal data before sharing is Ronny's call; the prompts already redact tokens and credentials.
