import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../../build.mjs';

// The TNT debug log is a developer tool: it must be in dev builds and absent from release builds.
function built(mode) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tnt-build-'));
  try { return fs.readFileSync(build({ mode, outDir: dir, updateCounter: false, quiet: true }), 'utf8'); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('release build has no debug log panel, styles or options', () => {
  const code = built('prod');
  assert.ok(!/Copy report for Claude|tnt_debug_|tntDebugContainer|tnt\.debug = /.test(code));
  assert.ok(/tnt\.core\.debug = \{/.test(code), 'no-op wrapper stays so logging calls are safe');
});

test('dev build has the debug log', () => {
  const code = built('dev');
  assert.ok(/Copy report for Claude/.test(code) && /tnt_debug_bar/.test(code));
});
