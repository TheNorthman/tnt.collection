#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-dev}"   # dev or prod

# Resolve paths relative to this script
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
SRC_DIR="${ROOT_DIR}/src"
OUT_DIR="${OUT_DIR:-${ROOT_DIR}/dist}"
OUT_FILE="${OUT_DIR}/tnt.collection.user.js"
PKG="${ROOT_DIR}/package.json"
VERSION_FILE="${ROOT_DIR}/VERSION"

mkdir -p "${OUT_DIR}"

# Escape CSS for safe GM_addStyle injection
escape_css() {
  sed 's/\\/\\\\/g; s/`/\\`/g'
}

# Read base version
if [ -f "${VERSION_FILE}" ]; then
  BASE_VERSION="$(tr -d ' \t\n\r' < "${VERSION_FILE}")"
else
  BASE_VERSION="$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).version)' "${PKG}")"
fi

# Dev counter helpers
get_dev_counter() {
  node -e 'const value = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).devCounter; console.log(value == null || value === false ? 0 : value)' "${PKG}"
}

set_dev_counter() {
  node -e 'const fs = require("fs"); const pkg = JSON.parse(fs.readFileSync(process.argv[1], "utf8")); pkg.devCounter = Number(process.argv[2]); console.log(JSON.stringify(pkg, null, 2))' "${PKG}" "$1" > "${PKG}.tmp" && mv "${PKG}.tmp" "${PKG}"
}

# Mode-specific version and name
if [ "${MODE}" = "dev" ]; then
  DEV_COUNTER=$(get_dev_counter)
  DEV_COUNTER=$((DEV_COUNTER + 1))
  set_dev_counter "${DEV_COUNTER}"
  VERSION="${BASE_VERSION}-dev.${DEV_COUNTER}"
  SCRIPT_NAME="TNT Collection (dev)"
else
  VERSION="${BASE_VERSION}"
  SCRIPT_NAME="TNT Collection"
  set_dev_counter 0
fi

# Build URLs
DEFAULT_USER="TheNorthman"
DEFAULT_REPO="tnt.collection"

BRANCH="${BRANCH:-$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo dev)}"
RAW_URL="https://raw.githubusercontent.com/${DEFAULT_USER}/${DEFAULT_REPO}/${BRANCH}/dist/tnt.collection.user.js"

DOWNLOAD_URL="${DOWNLOAD_URL:-${RAW_URL}}"
UPDATE_URL="${UPDATE_URL:-${RAW_URL}}"

# Userscript metadata from package.json
pkg_value() {
  node -e 'const pkg = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); const value = process.argv[2].split(".").reduce((v, key) => v == null ? undefined : v[key], pkg); if (process.argv[3] === "array") { if (value != null) { if (!Array.isArray(value)) throw new TypeError("Expected an array"); for (const item of value) console.log(item); } } else console.log(value == null ? "null" : value)' "${PKG}" "$1" "${2:-}"
}

US_NAMESPACE=$(pkg_value userscript.namespace)
US_DESCRIPTION=$(pkg_value description)
US_HOMEPAGE=$(pkg_value homepage)
US_SUPPORT=$(pkg_value bugs.url)

US_INCLUDE=$(pkg_value userscript.include array)
US_EXCLUDE=$(pkg_value userscript.exclude array)
US_REQUIRE=$(pkg_value userscript.require array)
US_GRANT=$(pkg_value userscript.grant array)

# Write metadata header
{
  printf "// ==UserScript==\n"
  printf "// @name         %s\n" "${SCRIPT_NAME}"
  printf "// @version      %s\n" "${VERSION}"
  printf "// @namespace    %s\n" "${US_NAMESPACE}"
  printf "// @author       Ronny\n"
  printf "// @description  %s\n" "${US_DESCRIPTION}"
  printf "// @license      MIT\n"

  for inc in ${US_INCLUDE}; do
    printf "// @include      %s\n" "${inc}"
  done

  for exc in ${US_EXCLUDE}; do
    printf "// @exclude      %s\n" "${exc}"
  done

  for req in ${US_REQUIRE}; do
    printf "// @require      %s\n" "${req}"
  done

  for gr in ${US_GRANT}; do
    printf "// @grant        %s\n" "${gr}"
  done

  printf "// @downloadURL  %s\n" "${DOWNLOAD_URL}"
  printf "// @updateURL    %s\n" "${UPDATE_URL}"
  printf "// @homepageURL  %s\n" "${US_HOMEPAGE}"
  printf "// @supportURL   %s\n" "${US_SUPPORT}"
  printf "// ==/UserScript==\n\n"
} > "${OUT_FILE}"

###############################################
#  JS COLLECTION
###############################################

ESBUILD="${ROOT_DIR}/node_modules/.bin/esbuild"
[ -x "${ESBUILD}" ] || { echo "esbuild missing: run npm install" >&2; exit 1; }
BUNDLE_TMP="$(mktemp)"
"${ESBUILD}" "${SRC_DIR}/main.js" --bundle --format=iife --target=es2020 \
  --legal-comments=none --log-level=warning --outfile="${BUNDLE_TMP}"
{ printf "\n"; cat "${BUNDLE_TMP}"; } >> "${OUT_FILE}"
rm -f "${BUNDLE_TMP}"

###############################################
#  CSS COLLECTION (bulletproof, null-safe)
###############################################

# Reuse CSS_OUTPUT from earlier logic but now at end for final write-out
CSS_OUTPUT=""

# Null-delimited find to avoid whitespace issues
while IFS= read -r -d '' FILE; do
  CSS_OUTPUT+=$'\n'
  CSS_OUTPUT+="$(cat "$FILE")"
done < <(find "$SRC_DIR" -type f -name '*.css' -print0 | sort -z)

ESCAPED_CSS="$(printf '%s' "$CSS_OUTPUT" | escape_css)"

# IMPORTANT: single quotes so backticks are literal
printf 'GM_addStyle(`%s`);\n' "$ESCAPED_CSS" >> "$OUT_FILE"

echo "Built ${OUT_FILE} (${MODE}) version ${VERSION}"
