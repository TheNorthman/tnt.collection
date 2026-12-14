import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function fixture(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'tnt build test '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(path.join(dir, 'src'), { recursive: true });
  mkdirSync(path.join(dir, 'test', 'equivalence'), { recursive: true });
  for (const file of ['build.mjs', 'test/equivalence/check.mjs', 'test/equivalence/surface.mjs']) {
    cpSync(path.join(root, file), path.join(dir, file));
  }
  symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    version: '1.2.3', description: 'fixture', homepage: 'https://example.test',
    bugs: { url: 'https://example.test/issues' },
    userscript: {
      namespace: 'fixture', include: ['*://example.test/*'], exclude: ['*://example.test/private/*'],
      require: ['https://example.test/script.js'], grant: ['GM_addStyle'],
    },
  }, null, 2) + '\n');
  writeFileSync(path.join(dir, 'src', 'main.js'), 'globalThis.example = 42;\n');
  writeFileSync(path.join(dir, 'test', 'equivalence', 'entry.mjs'), 'window.tnt = { example: () => 42 };\n');
  return dir;
}

function run(dir, args, extraEnv = {}) {
  const result = spawnSync(process.execPath, args, {
    cwd: dir, encoding: 'utf8',
    env: { ...process.env, BRANCH: 'fixture/branch', OUT_DIR: path.join(dir, 'output'), DOWNLOAD_URL: '', UPDATE_URL: '', ...extraEnv },
  });
  if (result.error) throw result.error;
  return result;
}

test('build preserves metadata and counters while normalizing and escaping CSS', (t) => {
  const dir = fixture(t);
  const css = 'div::after { content: "`\\\\path"; }\r\nbody {}\r\r\n';
  writeFileSync(path.join(dir, 'src', 'style.css'), css);
  writeFileSync(path.join(dir, 'VERSION'), '  4.5.6 \r\n');
  const env = { DOWNLOAD_URL: 'https://example.test/download', UPDATE_URL: 'https://example.test/update' };
  const dev = run(dir, ['build.mjs', 'dev'], env);
  assert.equal(dev.status, 0, dev.stderr);
  const output = readFileSync(path.join(dir, 'output', 'tnt.collection.user.js'), 'utf8');
  assert.equal(output.includes('\r'), false);
  assert.match(output, /\/\/ @version      4\.5\.6-dev\.1\n/);
  assert.match(output, /\/\/ @include      \*:\/\/example\.test\/\*\n/);
  assert.match(output, /\/\/ @exclude      \*:\/\/example\.test\/private\/\*\n/);
  assert.match(output, /\/\/ @require      https:\/\/example\.test\/script\.js\n/);
  assert.match(output, /\/\/ @grant        GM_addStyle\n/);
  assert.match(output, /\/\/ @downloadURL  https:\/\/example\.test\/download\n/);
  assert.match(output, /\/\/ @updateURL    https:\/\/example\.test\/update\n/);
  const escapedCss = css.replace(/\r\n?/g, '\n').replace(/\n+$/, '').replace(/\\/g, '\\\\').replace(/`/g, '\\`');
  assert.ok(output.includes('GM_addStyle(`\n' + escapedCss + '`);\n'));
  assert.equal(JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')).devCounter, 1);

  rmSync(path.join(dir, 'VERSION'));
  const prod = run(dir, ['build.mjs', 'prod']);
  assert.equal(prod.status, 0, prod.stderr);
  const prodOutput = readFileSync(path.join(dir, 'output', 'tnt.collection.user.js'), 'utf8');
  assert.match(prodOutput, /\/\/ @version      1\.2\.3\n/);
  assert.match(prodOutput, /\/\/ @downloadURL  https:\/\/update\.greasyfork\.org\/scripts\/454625\/TNT%20Collection\.user\.js\n/);
  assert.match(prodOutput, /\/\/ @updateURL    https:\/\/update\.greasyfork\.org\/scripts\/454625\/TNT%20Collection\.meta\.js\n/);
  assert.doesNotMatch(prodOutput, /raw\.githubusercontent/);
  const packageText = readFileSync(path.join(dir, 'package.json'), 'utf8');
  assert.equal(JSON.parse(packageText).devCounter, 0);
  assert.ok(packageText.endsWith('\n'));
  assert.match(packageText, /  "devCounter": 0\n/);
});

test('equivalence checks and failures never modify package.json', (t) => {
  const dir = fixture(t);
  const packageFile = path.join(dir, 'package.json');
  const original = readFileSync(packageFile);
  const update = run(dir, ['test/equivalence/check.mjs', '--update']);
  assert.equal(update.status, 0, update.stderr);
  assert.match(update.stdout, /baseline updated/);
  assert.deepEqual(readFileSync(packageFile), original);

  const check = run(dir, ['test/equivalence/check.mjs']);
  assert.equal(check.status, 0, check.stderr);
  assert.deepEqual(readFileSync(packageFile), original);

  writeFileSync(path.join(dir, 'test', 'equivalence', 'entry.mjs'), 'const = invalid;\n');
  const inspectFailure = run(dir, ['test/equivalence/check.mjs']);
  assert.notEqual(inspectFailure.status, 0);
  assert.deepEqual(readFileSync(packageFile), original);

  writeFileSync(path.join(dir, 'src', 'main.js'), 'const = invalid;\n');
  const buildFailure = run(dir, ['test/equivalence/check.mjs']);
  assert.notEqual(buildFailure.status, 0);
  assert.deepEqual(readFileSync(packageFile), original);
});
