import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuildAsync, buildSync } from 'esbuild';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, 'src');
const packageFile = path.join(root, 'package.json');

function cssFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(file);
    return entry.isFile() && entry.name.endsWith('.css') ? [file] : [];
  });
}

// Split build (dev builds into dev/, release builds into dist/): everything under core/, shared/ and ikariam/ goes into a library file the script
// loads with @require, so each file stays small. The script reaches the library's modules through `tntCoreLib.files`.
// debug.js and start.js stay in the script: they run after the modules.
const STAYS = ['core/debug/debug.js', 'core/start/start.js'];
async function bundleSplit({ mainSource, options, version, styles, tell }) {
  const rel = (file) => path.relative(src, file).split(path.sep).join('/');
  const isCore = (r) => /^(core|shared|ikariam)\//.test(r) && !STAYS.includes(r);
  // which files are library files: every core, shared or ikariam file the whole script uses, and whatever those import
  const all = buildSync({ ...options, stdin: { contents: mainSource, resolveDir: src, sourcefile: 'main.js' }, metafile: true, absWorkingDir: src }).metafile.inputs;
  const lib = new Set();
  const add = (r) => { if (lib.has(r) || STAYS.includes(r) || !all[r]) return; lib.add(r); for (const i of all[r].imports) add(i.path); };
  Object.keys(all).filter(isCore).forEach(add);
  // load order as in main.js, then the rest
  const ordered = [...mainSource.matchAll(/^import '\.\/([^']+)';/gm)].map(m => m[1]).filter(r => lib.has(r));
  const files = [...lib].sort();
  const entry = [
    ...ordered.map(r => `import './${r}';`),
    ...files.map((r, i) => `import * as m${i} from './${r}';`),
    `export const version = ${JSON.stringify(version)};`,
    `export const files = { ${files.map((r, i) => `${JSON.stringify(r)}: m${i}`).join(', ')} };`
  ].join('\n');
  const core = buildSync({ ...options, stdin: { contents: entry, resolveDir: src, sourcefile: 'library.js' }, globalName: 'tntCoreLib' });
  const fromLibrary = {
    name: 'from-library',
    setup(b) {
      b.onResolve({ filter: /^\.\.?\// }, (a) => { const r = rel(path.resolve(a.resolveDir, a.path)); return lib.has(r) ? { path: r, namespace: 'tnt-lib' } : undefined; });
      b.onLoad({ filter: /.*/, namespace: 'tnt-lib' }, (a) => ({ contents: `module.exports = tntCoreLib.files[${JSON.stringify(a.path)}];`, loader: 'js' }));
    }
  };
  const main = await esbuildAsync({ ...options, stdin: { contents: mainSource, resolveDir: src, sourcefile: 'main.js' }, plugins: [fromLibrary] });
  // a library of another version (a stale download) would break in odd ways: say so and do nothing
  const guarded = `if (typeof tntCoreLib !== 'undefined' && tntCoreLib.version === ${JSON.stringify(version)}) {\n${main.outputFiles[0].text}} else {\n`
    + `  const note = document.createElement('div');\n  note.textContent = 'TNT Collection ${version}: library ' + (typeof tntCoreLib === 'undefined' ? 'not loaded' : 'is ' + tntCoreLib.version) + '. ${tell}';\n`
    + `  note.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:999999;background:#fdf7dd;border:2px solid #542c0f;padding:6px 10px;font:12px Arial;color:#000';\n  document.body.appendChild(note);\n}\n`;
  return { core: core.outputFiles[0].text + styles, main: guarded };   // the style sheet travels with the library
}

function gitBranch() {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || 'dev';
  } catch {
    return 'dev';
  }
}

export function build({ mode = 'dev', outDir = process.env.OUT_DIR || path.join(root, 'dist'), updateCounter = true, quiet = false, debugLog = mode === 'dev' } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const pkg = JSON.parse(fs.readFileSync(packageFile, 'utf8'));
  const versionFile = path.join(root, 'VERSION');
  const baseVersion = fs.existsSync(versionFile) ? fs.readFileSync(versionFile, 'utf8').replace(/[ \t\n\r]/g, '') : String(pkg.version);
  const counter = pkg.devCounter == null || pkg.devCounter === false ? 0 : Number(pkg.devCounter);
  if (mode === 'dev' && !Number.isSafeInteger(counter)) throw new Error('Invalid devCounter in package.json');
  pkg.devCounter = mode === 'dev' ? counter + 1 : 0;
  if (updateCounter) {
    const tmp = `${packageFile}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(pkg, null, 2) + '\n');
    fs.renameSync(tmp, packageFile);
  }

  const version = mode === 'dev' ? `${baseVersion}-dev.${pkg.devCounter}` : baseVersion;
  const name = mode === 'dev' ? 'TNT Collection (dev)' : 'TNT Collection';
  const branch = process.env.BRANCH || gitBranch();
  // a build made into dev/ updates from the dev script itself, so Tampermonkey's update check finds the next dev build
  const rawFile = path.basename(path.resolve(outDir)) === 'dev' ? 'dev/tnt.collection.dev.user.js' : 'dist/tnt.collection.user.js';
  const rawUrl = `https://raw.githubusercontent.com/TheNorthman/tnt.collection/${branch}/${rawFile}`;
  // Release builds update through Greasy Fork (it tracks installs and downloads and syncs from GitHub); dev builds keep the GitHub raw link of the branch they were built on.
  const greasyBase = 'https://update.greasyfork.org/scripts/454625/TNT%20Collection';
  const downloadUrl = process.env.DOWNLOAD_URL || (mode === 'prod' ? `${greasyBase}.user.js` : rawUrl);
  const updateUrl = process.env.UPDATE_URL || (mode === 'prod' ? `${greasyBase}.meta.js` : rawUrl);
  const value = v => v == null ? 'null' : String(v);
  const entries = (key, values) => {
    if (values == null) return [];
    if (!Array.isArray(values)) throw new TypeError(`Expected userscript.${key} to be an array`);
    return values.flatMap(item => String(item).split(/\s+/).filter(Boolean).map(part => `// @${key.padEnd(13)}${part}`));
  };
  const folder = path.basename(path.resolve(outDir));
  const split = (mode === 'dev' && folder === 'dev') || (mode === 'prod' && folder === 'dist');
  // GitHub raw ignores a ?query when it caches, so each build's library gets a name of its own
  const coreName = `tnt.collection.core.${version}.js`;
  const coreUrl = `https://raw.githubusercontent.com/TheNorthman/tnt.collection/${branch}/${folder}/${coreName}`;
  const header = (libraryHash) => [
    '// ==UserScript==',
    `// @name         ${name}`,
    `// @version      ${version}`,
    `// @namespace    ${value(pkg.userscript?.namespace)}${mode === 'dev' ? '/claude' : ''}`,   // dev builds get their own namespace so they install next to the release script
    '// @author       Ronny',
    `// @description  ${value(pkg.description)}`,
    '// @license      MIT',
    ...entries('include', pkg.userscript?.include),
    ...entries('exclude', pkg.userscript?.exclude),
    ...entries('require', pkg.userscript?.require),
    // the fingerprint is what lets Greasy Fork accept a library from GitHub; Tampermonkey refuses a file that does not match
    ...(split ? entries('require', [`${coreUrl}#sha256=${libraryHash}`]) : []),
    ...entries('grant', pkg.userscript?.grant),
    ...entries('connect', pkg.userscript?.connect),
    `// @downloadURL  ${downloadUrl}`,
    `// @updateURL    ${updateUrl}`,
    `// @homepageURL  ${value(pkg.homepage)}`,
    `// @supportURL   ${value(pkg.bugs?.url)}`,
    '// ==/UserScript==',
    '',
    '',
  ].join('\n');

  let mainSource = fs.readFileSync(path.join(src, 'main.js'), 'utf8');
  if (!debugLog) mainSource = mainSource.replace(/^import '\.\/core\/debug\/debug\.js';\r?\n/m, '');
  const options = {
    // esbuild keeps `if (false)` bodies when not minifying, so release builds leave the debug log import out of the entry itself
    bundle: true, format: 'iife', target: 'es2020',
    legalComments: 'none', logLevel: 'warning', write: false,
    // The TNT debug log (panel, bar, options) is a developer tool: compiled in for dev builds only, dropped from release builds
    define: { __TNT_DEBUG__: String(debugLog) },
  };
  const css = cssFiles(src).filter(file => debugLog || !file.includes(`${path.sep}debug${path.sep}`)).sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
    .map(file => '\n' + fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n').replace(/\n+$/, ''))
    .join('').replace(/\n+$/, '').replace(/\\/g, '\\\\').replace(/`/g, '\\`');
  const outFile = path.join(outDir, 'tnt.collection.user.js');
  const styles = `GM_addStyle(\`${css}\`);\n`;
  const write = (code, libraryHash) => {
    fs.writeFileSync(outFile, header(libraryHash) + '\n' + code);
    if (!quiet) console.log(`Built ${outFile} (${mode}) version ${version}`);
    return outFile;
  };
  if (!split) return write(buildSync({ ...options, stdin: { contents: mainSource, resolveDir: src, sourcefile: 'main.js' } }).outputFiles[0].text + styles);
  const tell = mode === 'dev' ? 'Please tell Claude this line.' : 'Please reinstall the script.';
  return bundleSplit({ mainSource, options, version, styles, tell }).then(({ core, main }) => {
    const coreFile = path.join(outDir, coreName);
    // dev: keep the library of the build before (a script page may still be cached), drop older ones.
    // dist: keep every release's library, so an older release can still be installed.
    const number = (f) => Number(/-dev\.(\d+)\.js$/.exec(f)?.[1] ?? -1);
    if (mode === 'dev') for (const f of fs.readdirSync(outDir).filter(f => /^tnt\.collection\.core\..*\.js$/.test(f) && f !== coreName).sort((a, b) => number(b) - number(a)).slice(1)) fs.unlinkSync(path.join(outDir, f));
    const library = `// TNT Collection core library ${version} (MIT, https://github.com/TheNorthman/tnt.collection). Loaded by the script with @require.\n${core}`.replace(/\r\n?/g, '\n');
    fs.writeFileSync(coreFile, library);
    if (!quiet) console.log(`Built ${coreFile}`);
    return write(main, createHash('sha256').update(library).digest('hex'));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  build({ mode: process.argv[2] || 'dev' });
}
