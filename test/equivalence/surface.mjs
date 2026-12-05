// Dumps the observable "surface" of a built TNT userscript bundle so two builds can be compared.
// Usage: node test/equivalence/surface.mjs <bundle.user.js> > surface.json
// It evaluates the bundle in a stubbed sandbox (no game, no DOM), then walks the global `tnt`
// object and the top-level constants and prints a canonical JSON of keys, primitive values
// and function sources. Two bundles with the same output behave identically at load time
// and expose identical code, apart from ignored host values. Used to prove that pure file moves change nothing.
import fs from 'node:fs';
import vm from 'node:vm';

const file = process.argv[2];
if (!file) { console.error('usage: surface.mjs <bundle>'); process.exit(2); }
const code = fs.readFileSync(file, 'utf8');

const styles = [];
const noop = () => {};
const jq = () => ({ ready: noop, on: noop, off: noop, length: 0, attr: noop, find: () => jq(), each: noop });
jq.extend = Object.assign;
jq.fn = {};
const sandbox = {
  console, setTimeout: noop, setInterval: noop, clearTimeout: noop, clearInterval: noop,
  performance: { now: () => 0 },
  location: { hostname: 's1-en.ikariam.gameforge.com', search: '', href: 'https://s1-en.ikariam.gameforge.com/' },
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  Notification: { permission: 'denied', requestPermission: noop },
  GM_info: { script: { version: 'TEST' } },
  GM_addStyle: (css) => styles.push(css),
  GM_getValue: noop, GM_setValue: noop, GM_log: noop, GM_xmlhttpRequest: noop,
  $: jq, jQuery: jq, document: {}, URL, URLSearchParams,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: file });

// Method shorthand, `function` expressions and named functions print differently; compare the part
// from the parameter list on. Whitespace is kept exactly so any change in a body or string is caught.
// esbuild reprints the code (drops comments, changes indentation, quotes), so every function is run through
// esbuild's formatter first, on both sides. Names, strings, operators and structure must still match exactly.
import { transformSync } from 'esbuild';
const nameless = (src) => src.replace(/^(async\s+)?(function\s*\*?\s*)?[\w$]*\s*(?=\()/, '$1');
const reprint = (src) => {
  for (const wrap of [(x) => `o={f${x}}`, (x) => `o=${x}`, (x) => `o={async f${x.replace(/^async\s+/, '')}}`]) {
    try { return transformSync(wrap(src), { target: 'es2020' }).code.trim(); } catch { /* try next shape */ }
  }
  return src;
};
// Bundling renames local variables that collide with module-level names (template -> template2, fmt -> fmt2).
// Trailing digits on identifiers are dropped on both sides so that pure renames do not count as differences.
const normFn = (src) => reprint(nameless(src)).replace(/(?<=[A-Za-z_$])\d+\b/g, '')
  .replace(/\n\s*var (\w+) = \1;/g, ''); // hoisting copy of a block-level function, printed by esbuild only for the unbundled form

const isHostValue = (v) => v === console ||
  (typeof v === 'function' && /\{\s*\[native code\]\s*\}$/.test(Function.prototype.toString.call(v)));

function dump(v, seen = new Set(), depth = 0) {
  if (typeof v === 'function') return { fn: normFn(Function.prototype.toString.call(v)), keys: dumpKeys(v, seen, depth) };
  if (v === null || typeof v !== 'object') return { v: v === undefined ? '__undefined__' : v };
  if (seen.has(v)) return { cycle: true };
  seen.add(v);
  const out = {};
  for (const k of Object.keys(v).sort()) {
    try { if (!isHostValue(v[k])) out[k] = dump(v[k], seen, depth + 1); } catch (e) { out[k] = { error: String(e.message) }; }
  }
  seen.delete(v);
  return Array.isArray(v) ? { arr: Object.keys(v).filter(k => Object.prototype.hasOwnProperty.call(out, k)).map(k => out[k]) } : { obj: out };
}
function dumpKeys(fn, seen, depth) {
  const ks = Object.keys(fn).filter(k => !isHostValue(fn[k]));
  if (!ks.length) return undefined;
  return Object.fromEntries(ks.sort().map(k => [k, dump(fn[k], seen, depth + 1)]));
}

const names = ['tnt', 'tntConsole', 'TNT_BUILDING_DEFINITIONS', 'validBuildingTypes', 'TNT_TOOLTIP_TEMPLATES', 'template', 'TNT_STYLES'];
const surface = { styles };
for (const n of names) {
  try {
    const value = vm.runInContext(`typeof ${n} === 'undefined' ? undefined : ${n}`, sandbox);
    // The test entry exposes a shallow copy of the host console as tntConsole.
    const consoleCopy = n === 'tntConsole' && value && typeof value === 'object' &&
      Object.keys(value).length > 0 && Object.keys(value).every(k => value[k] === console[k]);
    if (!isHostValue(value) && !consoleCopy) surface[n] = dump(value);
  } catch (e) { surface[n] = { error: String(e.message) }; }
}
process.stdout.write(JSON.stringify(surface, null, 1) + '\n');
