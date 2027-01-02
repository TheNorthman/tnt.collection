import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { build } from '../../build.mjs';

for (const [mode, folder] of [['dev', 'dev'], ['prod', 'dist']]) test(`a ${mode} build into ${folder}/ is a library plus a script that loads it`, async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tnt-split-'));
  try {
    const dir = path.join(tmp, folder);
    const script = fs.readFileSync(await build({ mode, outDir: dir, updateCounter: false, quiet: true }), 'utf8');
    const version = /@version\s+(\S+)/.exec(script)[1], name = `tnt.collection.core.${version}.js`;
    const lib = fs.readFileSync(path.join(dir, name), 'utf8');
    const hash = createHash('sha256').update(lib).digest('hex');
    assert.ok(script.includes(`/${folder}/${name}#sha256=${hash}\n`), 'the script requires its own version of the library, by name and fingerprint');
    new vm.Script(script); new vm.Script(lib);
    assert.ok(/^GM_addStyle\(`/m.test(lib) && !/^GM_addStyle\(`/m.test(script), 'the style sheet is in the library');
    // nothing is in both: a second copy of a core module would have its own state
    assert.equal(/^\s*\/\/ (core|shared|ikariam)\/(?!debug\/debug|start\/start)/m.test(script.replace(/\/\/ src\//g, '// ')), false);
    assert.ok(Buffer.byteLength(script) < 1e6 && Buffer.byteLength(lib) < 1e6, 'each file stays under 1 MB');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
