import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const read = (p) => readFile(root + p, 'utf8');

test('jsconfig.json sets strict checkJs over src outside tests', async () => {
  const cfg = JSON.parse(await read('jsconfig.json'));
  const o = cfg.compilerOptions;
  assert.equal(o.strict, true);
  assert.equal(o.checkJs, true);
  assert.equal(o.noEmit, true);
  assert.deepEqual(cfg.include, ['src/**/*.mjs']);
  assert.ok(cfg.exclude.includes('src/**/*.test.mjs'));
});

test('the typecheck job pins tsc and skips install scripts', async () => {
  const wf = await read('.github/workflows/test.yml');
  const job = wf.slice(wf.indexOf('  typecheck:'));
  assert.match(job, /npm install --no-save --ignore-scripts --no-audit --no-fund typescript@7\.1\.2 @types\/node@22\.20\.8/);
  assert.match(job, /npx --no-install tsc -p jsconfig\.json/);
});

test('package.json keeps no dependency', async () => {
  const pkg = JSON.parse(await read('package.json'));
  for (const k of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    assert.equal(Object.keys(pkg[k] ?? {}).length, 0, k);
  }
});
