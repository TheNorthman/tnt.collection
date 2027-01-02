# TNT Collection plugins

A plugin is a small script that reads Ikariam data through TNT Collection. It gets a limited, read-only API and cannot touch the script's internals. Where the API is going is in `docs/architecture/api.md`.

**Today a plugin only works when it is built into TNT**: another userscript cannot reach `tnt.registerPlugin` yet.

```js
tnt.registerPlugin({
  id: 'my-plugin',
  init(api) {
    api.on('ikariam:city.updated', (e) => {
      const r = api.get.city.resources(e.payload.cityId);
      api.log(`wood in city ${e.payload.cityId}: ${r && r.wood}`);
    });
  },
  destroy() { /* optional */ }
});
```

## The api object

| Member | What it is |
|---|---|
| `api.get` | read-only getters: `get.city.resources(id)`, `get.city.production(id)`, `get.city.buildings(id)`, `get.city.core(id)`, `get.city.wine(id)`, `get.city.happiness(id)`, `get.city.training(id)`, `get.player.shrine()`, `get.player.townNews()`, `get.player.workshop()`, `get.player.research()`, `get.player.upkeepDiscount()`, `get.player.finances()`, `get.military.counts(id)`, `get.military.fleets()`, `get.military.troops()`, `get.military.abroad()`, `get.military.foreignTowns()`, `get.island.get(id)`, `get.island.list()`, `get.players.get(id)`, `get.players.list()`, `get.city.culture(id)`, `get.player.culture()`, `get.city.viewFigures(id)`, `get.city.townHall(id)`, `get.city.upgradeCosts(id)`, `get.city.unitCounts(id)`, `get.city.buildQueue(id)`, `get.city.scientists(id)`, `get.city.workers(id)`, `get.city.list()`, `get.city.current()`, `get.island.current()`, `get.military.city(id)`, `get.military.transporters()`, `get.view.current()` |
| `api.is.ready()` | true when the first complete picture of the game has been read |
| `api.on(name, fn)` | subscribe to `ikariam:*` events only; removed automatically when the plugin stops |
| `api.log(msg)` | records a problem in the dev report (dev builds only; does nothing in a release build) |

Getter results are frozen copies. Leaving out the city id means the current city. Values the game has not shown yet are `null` (never 0), and results carry `observedAt` and `stale`. Resources, production, buildings and core data are kept across page reloads; an answer from before this page has `saved: true` and `stale: true`.

## Events (`ikariam:*`)

Events say *when* something happened; getters say *what*. Payloads contain ids only. The main events: `data.changed` (a stored value changed: `{ cityId, fields }`, `cityId` is null for a figure of the player as a whole), `ready`, `view.changed`, `view.refreshed`, `city.changed`, `city.updated`, `city.refreshed`, `city.list.changed`, `resources.updated`, `production.updated`, `buildings.updated`, `island.refreshed`, `player.updated`, `military.transporters.updated`, `parse.failed`. The full list and the guarantees are in `docs/architecture/ikariam-event-vocabulary-v1.md`.

## Isolation

A plugin that throws in `init` or in an event handler is reported on the bus as `core:plugin.failed` and the other plugins keep running. Plugins started after the script has loaded are started immediately.

## Not available yet

A `plugins.json` list and an enable/disable switch for plugins in the options dialog.
