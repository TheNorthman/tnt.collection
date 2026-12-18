// Builds and compares the observable surface without changing package.json.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { build } from '../../build.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const baseline = path.join(root, 'test', 'equivalence', 'baseline-v2.1.3.surface.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tnt-equivalence-'));

try {
  const bundle = build({ mode: 'prod', debugLog: true, outDir: tmp, updateCounter: false, quiet: true });
  const code = fs.readFileSync(bundle, 'utf8');
  const cssStart = code.search(/^GM_addStyle\(/m);
  if (cssStart < 0) throw new Error('Built bundle has no GM_addStyle entry');
  const inspect = path.join(tmp, 'inspect.js');
  const result = buildSync({
    entryPoints: [path.join(root, 'test', 'equivalence', 'entry.mjs')],
    bundle: true, format: 'iife', target: 'es2020', legalComments: 'none', logLevel: 'warning', write: false,
    define: { __TNT_DEBUG__: 'true' },
  });
  fs.writeFileSync(inspect, result.outputFiles[0].text + code.slice(cssStart));
  const surface = execFileSync(process.execPath, [path.join(root, 'test', 'equivalence', 'surface.mjs'), inspect], {
    encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
  });
  if (process.argv[2] === '--update') {
    fs.writeFileSync(baseline, surface);
    console.log('baseline updated');
  } else {
    const expected = fs.readFileSync(baseline, 'utf8');
    if (expected === surface) {
      console.log('OK: bundle surface identical to baseline');
    } else {
      console.error('DIFFERENT: surface changed vs baseline');
      const oldLines = expected.split('\n');
      const newLines = surface.split('\n');
      const first = oldLines.findIndex((line, i) => line !== newLines[i]);
      const start = first < 0 ? oldLines.length : first;
      console.error(`First difference at line ${start + 1}:`);
      for (let i = start; i < Math.min(start + 20, Math.max(oldLines.length, newLines.length)); i++) {
        if (oldLines[i] !== undefined) console.error(`- ${oldLines[i]}`);
        if (newLines[i] !== undefined) console.error(`+ ${newLines[i]}`);
      }
      process.exitCode = 1;
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
