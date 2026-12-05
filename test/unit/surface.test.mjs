import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('surface excludes host console and native functions but keeps script functions', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'tnt-surface-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bundle = join(dir, 'bundle.js');
  writeFileSync(bundle, `
    const own = () => '[native code]';
    own.native = Math.max;
    own.custom = () => 1;
    window.tnt = { own, native: Math.max, host: console, nested: [Math.min, own] };
    window.tntConsole = Object.assign({}, console);
  `);
  const script = fileURLToPath(new URL('../equivalence/surface.mjs', import.meta.url));
  const surface = JSON.parse(execFileSync(process.execPath, [script, bundle], { encoding: 'utf8' }));
  assert.equal('tntConsole' in surface, false);
  assert.deepEqual(Object.keys(surface.tnt.obj), ['nested', 'own']);
  assert.match(surface.tnt.obj.own.fn, /\[native code\]/);
  assert.deepEqual(Object.keys(surface.tnt.obj.own.keys), ['custom']);
  assert.equal(surface.tnt.obj.nested.arr.length, 1);
});
