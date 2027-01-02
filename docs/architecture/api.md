# TNT as the API to Ikariam

**This is the direction of the script** (Ronny, 2026-12-31): there is one API to Ikariam, and every module, plugin and add-on gets its data from it. New work follows this file; when another document says something else about how data flows, this one wins.

Why: figures were out of date even while the game was showing the right ones. With one reader and one store, a figure can be trusted and lags as little as possible. The source code is MIT, so the API must also work for people other than Ronny.

## The shape

    Ikariam (replies, page loads, the game's own screen changes, the player's saves)
        -> readers        src/ikariam/   the only code that looks at the game
        -> data store     src/ikariam/facts.js   one value per field, with when and where it was seen
        -> signal         ikariam:data.changed
        -> API            tnt.ikariam.get.*  (read)   tnt.ikariam.do.*  (act)
        -> consumers      tables, tooltips, modules, plugins, add-ons

## Rules for every change

1. **Only `src/ikariam/` touches the game**: its globals, its page elements, its requests. A module that needs something new from the game gets a reader there first.
2. **Every figure from the game goes into the store**, with the time it was seen and its source. The newest sighting wins. Unknown is `null`, never 0, and never overwrites a known value.
3. **Read when it happens**: the reply, the change on screen, or the confirmed save. No fixed waiting times. A preview (a slider not yet confirmed) is not a value.
4. **Saves count as sightings.** A save's reply may bring no view (Academy, Town Hall): take what the player sent once the game confirms it.
5. **Consumers read only the API.** No module reads the game, and no new code reads the town records.
6. **Only what was seen is stamped as seen.** Do not write an old value again with a new time. A figure worked out by TNT (an estimate, a table by level) is marked or added on the way out, never stored as the game's.
7. **A change is announced once**, and tables draw once when the updating is done.
8. **The API stays usable by others**: documented in `docs/plugins.md`, frozen results, no assumption about one account, server or language (read by structure, not by words).

## Where we are (3.6.0-dev.131)

Built and in the store (fields in `data-store.md`): wine, happiness, growth, scientists, the other Town Hall jobs, the premium building queue, the Gods' Shrine worship list (dev.55, the first figure of the player as a whole), the Town News rows (dev.56), the Workshop levels (dev.57), the specialty building figures, research and the upkeep discount (dev.58), the Barracks / Shipyard queues and unit figures (dev.54; an order TNT sends itself reaches the store only at the next look at that window), and since dev.53 the header figures and buildings (resources, storage, population, production). Each was checked against an imitated game; Ronny has confirmed wine, the queue and the Town Hall save in the real one.

Not yet true:

| Gap | What it means |
|---|---|
| Academy, Tavern and garrison getters and the town list are kept in the observer's memory | They are gone after a page reload (every town, island or world switch), until the game sends them again |
| Records from earlier versions are still read as a fallback (`tnt.data.storage.city`) | Nothing writes them since 3.7.0-dev.22; they and `src/shared/withFacts.js` go once the store has proven itself |
| A few modules still read the page themselves (donations on the island, the advisor lists TNT tidies, deployment forms) | Breaks rule 1. `npm run lint:boundaries` counts only the game's globals, not reads of its page elements |
| Other userscripts cannot reach `tnt.registerPlugin` | TNT runs in the userscript sandbox and exposes nothing to the page; plugins only work when built into TNT |
| No API version and no "ready" signal for late starters | An add-on cannot say which API it needs, and can miss the `ready` event |

## The road ahead

One view or figure at a time, each step usable and testable on its own. The order is a proposal.

1. ~~**Header and buildings into the store**~~: done in dev.53, to be confirmed in the game.
2. ~~**The remaining readers**~~ (done in dev.54-58): Shrine, Barracks/Shipyard counts and training queue, Town News, Workshop, specialty views. Each moves from `viewTweaks` to `src/ikariam/`, without waiting times.
3. ~~**Beyond the town**~~ (done in dev.63-64): player, research, movements, islands, other players.
4. **Consumers on the API** (started in dev.65: tables and tooltips get their towns from `resourceOverview/towns.js`; stock, storage and production moved in dev.67, also for the shipping dialog; wine, happiness, growth, scientists, workers and the building queue in dev.69; buildings and Town Hall figures in dev.71, upgrade costs and building view figures in dev.72, troop and ship counts in 3.7.0-dev.9, town name and place, construction, production bonuses and museum treaties in 3.7.0-dev.10; 3.7.0-dev.19: the records hold no figure copies; next: identity and buildings, `legacy-scan.js` went in 3.7.0-dev.20; then the records and `withFacts.js`; 3.7.0-dev.21: modules ask `get.city.own()` / `ownIds()` which towns are ours, only the writers touch the records; 3.7.0-dev.22: nothing writes them any more, `get.city.own()` is built from the store and the old records are a read-only fallback).
5. **Open the door**: a way in for other userscripts, an API version, a ready signal that late starters also get, `plugins.json` and an on/off switch per plugin.

## When a figure counts as moved

- A reader in `src/ikariam/` writes it to the store, without waiting times.
- There is a getter, and it is listed in `docs/plugins.md`.
- Consumers that show it follow `ikariam:data.changed`.
- The old read is removed, and what was stored before is taken over once.
- There is a unit test, and the dev report shows what the reader saw.
- The mechanic is in `game-mechanics.md` as proven, seen or assumed. Ronny has seen it work in the game.
