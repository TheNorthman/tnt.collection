// Layer-boundary check ("ratchet"): game access must live only in src/ikariam/.
// Counts references to the game's globals (ikariam, ajax, ajaxHandlerCall, #js_ game DOM ids) in every
// source file outside src/ikariam/ and compares them with test/lint/boundaries-baseline.json.
// A file may never get MORE references than its baseline; baseline entries only go down as code
// moves into the Ikariam module. New files start at zero.
// Usage: node test/lint/boundaries.mjs            (check)
//        node test/lint/boundaries.mjs --update   (lower the baseline after a cleanup)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const baselineFile = path.join(root, 'test/lint/boundaries-baseline.json');
const patterns = [/(?<!tnt\.)\bikariam\b(?=\s*[.?\[])/g, /\bajax\.Responder\b/g, /\bajaxHandlerCall\b/g, /["'`]#js_[A-Za-z]/g];
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
  const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) files.push(p);
} })(path.join(root, 'src'));
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const counts = {};
for (const f of files) {
  const rel = path.relative(root, f).split(path.sep).join('/');
  if (rel.startsWith('src/ikariam/')) continue;
  const code = stripComments(fs.readFileSync(f, 'utf8'));
  const n = patterns.reduce((sum, re) => sum + (code.match(re) || []).length, 0);
  if (n) counts[rel] = n;
}
if (process.argv[2] === '--update') { fs.writeFileSync(baselineFile, JSON.stringify(counts, null, 2) + '\n'); console.log('baseline updated'); process.exit(0); }
const base = fs.existsSync(baselineFile) ? JSON.parse(fs.readFileSync(baselineFile, 'utf8')) : {};
let bad = 0;
for (const [f, n] of Object.entries(counts)) if (n > (base[f] ?? 0)) { console.error(`FAIL ${f}: ${n} game-access references, allowed ${base[f] ?? 0}`); bad++; }
const total = Object.values(counts).reduce((a, b) => a + b, 0), baseTotal = Object.values(base).reduce((a, b) => a + b, 0);
if (bad) process.exit(1);
console.log(`OK: ${total} game-access references outside src/ikariam (baseline ${baseTotal}); ${Object.keys(counts).length} files`);
