#!/usr/bin/env bash
# Builds the prod bundle into a temp dir and compares its code surface with the committed baseline.
# Passing means: same functions (byte for byte), same constants, same CSS, same load-time behavior.
# After an intentional behavior change, regenerate the baseline with:  bash test/equivalence/check.sh --update
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
BASE="${ROOT}/test/equivalence/baseline-v2.1.3.surface.json"
TMP="$(mktemp -d)"; trap 'rm -rf "${TMP}"' EXIT
cp "${ROOT}/package.json" "${TMP}/package.json.orig"
OUT_DIR="${TMP}" bash "${ROOT}/build.sh" prod >/dev/null   # the real build must still succeed
cp "${TMP}/package.json.orig" "${ROOT}/package.json"   # build.sh resets devCounter; keep the file untouched
# Inspect the same code through a test entry that exposes the top-level objects as globals
"${ROOT}/node_modules/.bin/esbuild" "${ROOT}/test/equivalence/entry.mjs" --bundle --format=iife --target=es2020 \
  --legal-comments=none --log-level=warning --outfile="${TMP}/inspect.js"
sed -n "/^GM_addStyle(/,\$p" "${TMP}/tnt.collection.user.js" >> "${TMP}/inspect.js"   # the GM_addStyle(...) line
node "${ROOT}/test/equivalence/surface.mjs" "${TMP}/inspect.js" > "${TMP}/surface.json"
if [ "${1:-}" = "--update" ]; then cp "${TMP}/surface.json" "${BASE}"; echo "baseline updated"; exit 0; fi
if cmp -s "${BASE}" "${TMP}/surface.json"; then echo "OK: bundle surface identical to baseline"; else
  echo "DIFFERENT: surface changed vs baseline"; diff "${BASE}" "${TMP}/surface.json" | head -40; exit 1; fi
