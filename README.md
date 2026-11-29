# TNT Collection

TNT Collection is a user-friendly toolkit for Ikariam players who want better city management, faster planning, and fewer manual clicks.

## 🖼️ Screenshots

<a href="docs/screenshots/ResourceOverview.png" target="_blank">
  <img src="docs/screenshots/ResourceOverview.png" width="25%" alt="Resource overview screenshot">
</a>
<a href="docs/screenshots/BuildingOverview.png" target="_blank">
  <img src="docs/screenshots/BuildingOverview.png" width="25%" alt="Building overview screenshot">
</a>

*Click an image to view full size.*

## 🎯 What it does for you

- Global city snapshot (resources, populations, income, and active buildings)
- Smart city switching with one-click navigation
- Production and consumption forecasts for all resource types
- Construction alerts and color-coded city status (building or idle)
- Optional premium-menu cleanup and UI improvements

## 🚀 Quick start (end-user)

1. Install a userscript manager: Tampermonkey / Violentmonkey / Greasemonkey
2. Add this script to the manager: `tnt.collection.user.js` (or latest from repo release)
3. Open Ikariam and login. An update bar appears with the TNT icon in the top navigation.
4. Click **TNT Options** to enable/disable features and personalize display settings.

## 🧰 Main features (in-game)

- **Resource Dashboard**: see per-city wood, wine, marble, crystal, sulphur, and population at a glance
- **Building Tracker**: track current building levels and a quick view of where construction is ongoing
- **Auto Switch**: switch through all your cities to update the resource and building overviews
- **Alerts**: show low resources, full warehouses warning signs

## Recording game fixtures (developers)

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

## 💬 Support

Need help? Open an issue at [github.com/TheNorthman/tnt.collection/issues](https://github.com/TheNorthman/tnt.collection/issues)

## 📄 License

MIT License

---

> Built for Ikariam players who want faster resources and building overview, clearer building status, and simpler city workflows.
