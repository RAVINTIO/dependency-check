import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULTS, expandModules, loadConfig, parseConfig } from '../tools/mutate/config.mjs';

test('defaults apply when the config sets only mutate', () => {
  const c = parseConfig('{"mutate": ["src/a.mjs"]}');
  assert.deepEqual(c, { ...DEFAULTS, mutate: ['src/a.mjs'] });
  assert.deepEqual(DEFAULTS.thresholds, { high: 80, low: 60, break: null });
  assert.deepEqual(DEFAULTS.reporters, ['text']);
  assert.equal(DEFAULTS.reportDir, 'reports/mutation');
  assert.equal(DEFAULTS.timeoutMs, 60000);
  assert.equal(DEFAULTS.incremental, false);
  assert.ok(Object.isFrozen(DEFAULTS));
});

test('every option reads through', () => {
  const c = parseConfig(JSON.stringify({
    mutate: ['src/**/*.mjs'], tests: { 'src/a.mjs': ['src/a.test.mjs'] }, mutators: ['Regex'], excludeMutators: ['StringLiteral'],
    thresholds: { high: 90, low: 70, break: 50 }, timeoutMs: 5000, jobs: 2, incremental: true, reporters: ['json', 'html'], reportDir: 'out/m',
  }));
  assert.deepEqual(c, { mutate: ['src/**/*.mjs'], tests: { 'src/a.mjs': ['src/a.test.mjs'] }, mutators: ['Regex'],
    excludeMutators: ['StringLiteral'], thresholds: { high: 90, low: 70, break: 50 }, timeoutMs: 5000, jobs: 2,
    incremental: true, reporters: ['json', 'html'], reportDir: 'out/m' });
});

test('a partial thresholds object keeps the other defaults', () => {
  assert.deepEqual(parseConfig('{"mutate":["src/a.mjs"],"thresholds":{"break":40}}').thresholds, { high: 80, low: 60, break: 40 });
});

/** @param {unknown} obj @param {RegExp} message */
const rejects = (obj, message) => assert.throws(() => parseConfig(typeof obj === 'string' ? obj : JSON.stringify(obj)), message);

test('bad configs name each problem', () => {
  rejects('{', /config is not valid JSON/);
  rejects([], /config must be a JSON object/);
  rejects(null, /config must be a JSON object/);
  rejects({}, /mutate must be a non-empty array of strings/);
  rejects({ mutate: [] }, /mutate must be a non-empty array of strings/);
  rejects({ mutate: [1] }, /mutate must be a non-empty array of strings/);
  rejects({ mutate: 'src/a.mjs' }, /mutate must be a non-empty array of strings/);
  rejects({ mutate: ['src/a.mjs'], extra: 1 }, /unknown key extra/);
  rejects('{"mutate":["src/a.mjs"],"__proto__":{"x":1}}', /unknown key __proto__/);
  rejects({ mutate: ['src/a.mjs'], tests: [] }, /tests must map module paths to arrays of strings/);
  rejects({ mutate: ['src/a.mjs'], tests: { a: 'b' } }, /tests must map module paths to arrays of strings/);
  rejects({ mutate: ['src/a.mjs'], tests: { a: [2] } }, /tests must map module paths to arrays of strings/);
  rejects({ mutate: ['src/a.mjs'], mutators: 'Regex' }, /mutators must be an array of strings/);
  rejects({ mutate: ['src/a.mjs'], excludeMutators: [1] }, /excludeMutators must be an array of strings/);
  rejects({ mutate: ['src/a.mjs'], thresholds: 5 }, /thresholds must be an object/);
  rejects({ mutate: ['src/a.mjs'], thresholds: { high: 101 } }, /thresholds.high must be a number from 0 to 100/);
  rejects({ mutate: ['src/a.mjs'], thresholds: { low: -1 } }, /thresholds.low must be a number from 0 to 100/);
  rejects({ mutate: ['src/a.mjs'], thresholds: { break: '5' } }, /thresholds.break must be a number from 0 to 100, or null/);
  rejects({ mutate: ['src/a.mjs'], thresholds: { high: 50, low: 60 } }, /thresholds.high must not be below thresholds.low/);
  rejects({ mutate: ['src/a.mjs'], thresholds: { other: 1 } }, /unknown key thresholds.other/);
  rejects({ mutate: ['src/a.mjs'], timeoutMs: 0 }, /timeoutMs must be a positive integer/);
  rejects({ mutate: ['src/a.mjs'], jobs: 1.5 }, /jobs must be a positive integer/);
  rejects({ mutate: ['src/a.mjs'], incremental: 'yes' }, /incremental must be true or false/);
  rejects({ mutate: ['src/a.mjs'], reporters: ['pdf'] }, /reporters must hold only text, json, and html/);
  rejects({ mutate: ['src/a.mjs'], reporters: 'json' }, /reporters must hold only text, json, and html/);
  rejects({ mutate: ['src/a.mjs'], reportDir: '' }, /reportDir must be a non-empty string/);
});

test('all problems come in one message', () => {
  assert.throws(() => parseConfig('{"mutate":[],"jobs":0}'), (err) => {
    assert.match(String(err), /mutate must/);
    assert.match(String(err), /jobs must/);
    return true;
  });
});

test('thresholds at the edges are valid', () => {
  assert.deepEqual(parseConfig('{"mutate":["a"],"thresholds":{"high":100,"low":0,"break":0}}').thresholds, { high: 100, low: 0, break: 0 });
  assert.deepEqual(parseConfig('{"mutate":["a"],"thresholds":{"high":60,"low":60,"break":null}}').thresholds, { high: 60, low: 60, break: null });
});

/** @param {(root: string) => Promise<void>} body */
async function withRoot(body) {
  const root = await mkdtemp(join(tmpdir(), 'mutate-config-'));
  try {
    await mkdir(join(root, 'src/lib/deep'), { recursive: true });
    for (const f of ['src/lib/a.mjs', 'src/lib/b.js', 'src/lib/deep/c.mjs', 'src/lib/notes.md', 'src/lib/a.test.mjs']) await writeFile(join(root, f), '');
    await body(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test('expandModules expands globs under src and keeps literal paths', async () => {
  await withRoot(async (root) => {
    assert.deepEqual(await expandModules(root, ['src/lib/*.mjs']), ['src/lib/a.mjs', 'src/lib/a.test.mjs']);
    assert.deepEqual(await expandModules(root, ['src/lib/**/*.mjs', 'src/lib/b.js', 'src/lib/a.mjs']),
      ['src/lib/a.mjs', 'src/lib/a.test.mjs', 'src/lib/b.js', 'src/lib/deep/c.mjs']);
    assert.deepEqual(await expandModules(root, ['src/lib/*.md']), []);
  });
});

test('expandModules refuses paths outside src and missing literal files', async () => {
  await withRoot(async (root) => {
    await assert.rejects(expandModules(root, ['../x/*.mjs']), /\.\.\/x\/\*\.mjs must stay under src\//);
    await assert.rejects(expandModules(root, ['/abs/a.mjs']), /must stay under src\//);
    await assert.rejects(expandModules(root, ['src/lib/missing.mjs']), /src\/lib\/missing\.mjs matches no file/);
    await assert.rejects(expandModules(root, ['src/../package.json']), /must stay under src\//);
  });
});

test('loadConfig reads and checks a file', async () => {
  await withRoot(async (root) => {
    await writeFile(join(root, 'm.json'), '{"mutate":["src/lib/a.mjs"],"jobs":3}');
    assert.equal((await loadConfig(join(root, 'm.json'))).jobs, 3);
    await assert.rejects(loadConfig(join(root, 'none.json')), /cannot read config .*none\.json/);
    await writeFile(join(root, 'bad.json'), '{"mutate":[]}');
    await assert.rejects(loadConfig(join(root, 'bad.json')), /mutate must/);
  });
});

test('expandModules refuses a module reached through a symbolic link', async () => {
  const { mkdtemp, mkdir, writeFile, symlink, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const root = await mkdtemp(`${tmpdir()}/mutate-link-`);
  try {
    await mkdir(`${root}/src/a`, { recursive: true });
    await mkdir(`${root}/out`);
    await writeFile(`${root}/out/v.mjs`, 'export const v = 1;\n');
    await writeFile(`${root}/src/a/ok.mjs`, 'export const v = 1;\n');
    await symlink('../out/v.mjs', `${root}/src/f.mjs`);
    await symlink('../out', `${root}/src/link`);
    assert.deepStrictEqual(await expandModules(root, ['src/a/*.mjs']), ['src/a/ok.mjs']);
    await assert.rejects(expandModules(root, ['src/f.mjs']), /symbolic link/);
    await assert.rejects(expandModules(root, ['src/{link,a}/*.mjs']), /symbolic link/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
