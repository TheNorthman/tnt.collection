# TNT Collection Developer Notes

End-user documentation is in `README.md`. The architecture and the restructure plan are in `docs/architecture/`.

## Source layout (restructure step 1)

`src/` is split by layer. Everything still shares the global `tnt` object and is concatenated into one userscript by `build.sh`; the files were moved without changing any code.

| Folder | Layer | Contents |
|---|---|---|
| `src/core/` | Core | settings, data, bootstrap (`init`), storage, debug wrapper, options dialog, plugin stub, templates; `core/debug/` is the debug console; `core/start/` holds the final `$(document).ready` call |
| `src/shared/` | Shared helpers | `safeGet` |
| `src/ikariam/` | Ikariam module (transitional) | the ajax hook, `tnt.get/is/has` reads, building scanners, city switching command, game constants |
| `src/modules/*` | Modules | `resourceOverview`, `citySwitcher`, `tooltip`, `uiTweaks`, `islandInfo`, `layoutKeeper` |
| `scratch/` | not built | experiments |
| `test/` | not built | build-equivalence check |

Files with `legacy-` in the name are scheduled to be replaced by the new Ikariam module (see the restructure plan).

## Build

- `npm run build:dev` / `npm run build:prod` (needs `bash` and `jq`).
- The bundle order is the `order` of each entry in `package.json` `modules`; an entry's `js` list fixes the file order, otherwise `*.js` in the folder are used alphabetically. CSS from all folders is added at the end.
- Known issue: `modules.<x>.<mode>.enabled = false` has no effect today (`jq` treats `false // true` as `true`), so `core/debug` is always in the bundle. Not changed yet because it would change behavior.

## Tests

`npm test` builds the prod bundle into a temp folder, loads it in a stubbed sandbox and compares its code surface (every function's source, constants, CSS) with `test/equivalence/baseline-v2.1.3.surface.json`. Use it after pure file moves. After an intentional change run `bash test/equivalence/check.sh --update` and review the baseline diff.

## Versioning and release

Release pipeline: update `CHANGELOG.md`, bump `package.json`, rebuild `dist/`, tag. Greasy Fork is the main release channel and syncs from GitHub; the build's `@downloadURL`/`@updateURL` will be switched to it at release time.
