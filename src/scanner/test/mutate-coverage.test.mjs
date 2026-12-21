import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { coveredAt, coveredByAny, loadedFiles, readCoverage } from '../tools/mutate/coverage.mjs';

const MODULE = '/repo/src/m.mjs';
const URL_OF = pathToFileURL(MODULE).href;

/** @param {Array<Array<[number, number, number]>>} functions */
const script = (functions, url = URL_OF) => ({
  url, functions: functions.map((ranges) => ({ ranges: ranges.map(([startOffset, endOffset, count]) => ({ startOffset, endOffset, count })) })),
});

/** @param {(dir: string) => Promise<void>} fill */
async function withDir(fill) {
  const dir = await mkdtemp(join(tmpdir(), 'mutate-cov-'));
  try {
    await fill(dir);
    return await readCoverage(dir, MODULE);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('the innermost range decides coverage', () => {
  const ranges = [{ start: 0, end: 100, count: 1 }, { start: 10, end: 50, count: 0 }, { start: 20, end: 30, count: 2 }];
  assert.equal(coveredAt(ranges, 5), true);
  assert.equal(coveredAt(ranges, 10), false);
  assert.equal(coveredAt(ranges, 19), false);
  assert.equal(coveredAt(ranges, 20), true);
  assert.equal(coveredAt(ranges, 29), true);
  assert.equal(coveredAt(ranges, 30), false);
  assert.equal(coveredAt(ranges, 50), true);
  assert.equal(coveredAt(ranges, 99), true);
  assert.equal(coveredAt(ranges, 100), false);
  assert.equal(coveredAt([], 0), false);
});

test('a later range of equal size wins, as V8 lists nested blocks after their parent', () => {
  assert.equal(coveredAt([{ start: 0, end: 10, count: 1 }, { start: 0, end: 10, count: 0 }], 3), false);
  assert.equal(coveredAt([{ start: 0, end: 10, count: 0 }, { start: 0, end: 10, count: 1 }], 3), true);
});

test('readCoverage keeps only the module script, from every file', async () => {
  const ranges = await withDir(async (dir) => {
    await writeFile(join(dir, 'coverage-1.json'), JSON.stringify({ result: [script([[[0, 40, 1], [5, 9, 0]]]), script([[[0, 99, 7]]], 'file:///other.mjs')] }));
    await writeFile(join(dir, 'coverage-2.json'), JSON.stringify({ result: [script([[[12, 20, 3]]])] }));
  });
  assert.deepEqual(ranges.map((g) => g.map((r) => [r.start, r.end, r.count])).sort((a, b) => a.length - b.length),
    [[[12, 20, 3]], [[0, 40, 1], [5, 9, 0]]]);
});

test('a position covered by any process counts as covered', async () => {
  const ranges = await withDir(async (dir) => {
    await writeFile(join(dir, 'coverage-1.json'), JSON.stringify({ result: [script([[[0, 40, 1], [5, 9, 0]]])] }));
    await writeFile(join(dir, 'coverage-2.json'), JSON.stringify({ result: [script([[[0, 40, 1], [5, 9, 2]]])] }));
  });
  assert.equal(coveredByAny(ranges, 6), true);
  assert.equal(coveredByAny(ranges, 41), false);
  assert.equal(coveredByAny([], 0), false);
});

test('readCoverage skips non-JSON files, malformed files, and subfolders', async () => {
  const ranges = await withDir(async (dir) => {
    await writeFile(join(dir, 'notes.txt'), 'x');
    await writeFile(join(dir, 'coverage-bad.json'), '{');
    await writeFile(join(dir, 'coverage-odd.json'), JSON.stringify({ result: 'no' }));
    await writeFile(join(dir, 'coverage-null.json'), 'null');
    await writeFile(join(dir, 'coverage-fn.json'), JSON.stringify({ result: [{ url: URL_OF }, { url: URL_OF, functions: [{}] }] }));
    await mkdir(join(dir, 'sub.json'));
    await writeFile(join(dir, 'coverage-ok.json'), JSON.stringify({ result: [script([[[1, 2, 1]]])] }));
  });
  assert.deepEqual([...ranges].sort((x, y) => x.length - y.length), [[], [{ start: 1, end: 2, count: 1 }]]);
});

test('a larger range listed later never overrides a smaller one', () => {
  assert.equal(coveredAt([{ start: 50, end: 60, count: 0 }, { start: 0, end: 100, count: 1 }], 55), false);
  assert.equal(coveredAt([{ start: 50, end: 60, count: 1 }, { start: 0, end: 100, count: 0 }], 55), true);
});

test('readCoverage reads only .json files and skips null scripts and functions', async () => {
  const ranges = await withDir(async (dir) => {
    await writeFile(join(dir, 'coverage.txt'), JSON.stringify({ result: [script([[[0, 9, 1]]])] }));
    await writeFile(join(dir, 'coverage-n.json'), JSON.stringify({ result: [null, { url: URL_OF, functions: [null, { ranges: [{ startOffset: 3, endOffset: 4, count: 1 }] }] }] }));
  });
  assert.deepEqual(ranges, [[{ start: 3, end: 4, count: 1 }]]);
});

test('readCoverage of an empty or missing folder covers nothing', async () => {
  assert.deepEqual(await withDir(async () => {}), []);
  assert.deepEqual(await readCoverage(join(tmpdir(), 'mutate-cov-missing-xyz'), MODULE), []);
});

test('real V8 coverage marks an unused branch uncovered', async () => {
  const { spawnSync } = await import('node:child_process');
  const dir = await mkdtemp(join(tmpdir(), 'mutate-cov-real-'));
  try {
    const mod = join(dir, 'm.mjs');
    const src = 'export function f(x) {\n  if (x) return 1;\n  return 2;\n}\nf(true);\n';
    await writeFile(mod, src);
    const cov = join(dir, 'cov');
    spawnSync(process.execPath, [mod], { env: { ...process.env, NODE_V8_COVERAGE: cov } });
    const ranges = await readCoverage(cov, mod);
    assert.equal(coveredByAny(ranges, src.indexOf('return 1')), true);
    assert.equal(coveredByAny(ranges, src.indexOf('return 2')), false);
    assert.equal(coveredByAny(ranges, src.indexOf('f(true)')), true);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('loadedFiles lists source files under the tree, decoded and sorted', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'mutate-loaded-'));
  try {
    const tree = '/t/r';
    const u = (/** @type {string} */ p) => pathToFileURL(p).href;
    await writeFile(join(dir, 'c1.json'), JSON.stringify({ result: [{ url: u('/t/r/src/b.mjs') }, { url: u('/t/r/src/a b.mjs') }, { url: 'node:fs' }, null] }));
    await writeFile(join(dir, 'c2.json'), JSON.stringify({ result: [{ url: u('/t/r/src/b.mjs') }, { url: u('/t/r/srcx/c.mjs') }, { url: u('/t/r/package.json') }] }));
    await writeFile(join(dir, 'c3.txt'), JSON.stringify({ result: [{ url: u('/t/r/src/z.mjs') }] }));
    await writeFile(join(dir, 'c4.json'), '{');
    await writeFile(join(dir, 'c5.json'), '{"result":1}');
    assert.deepEqual(await loadedFiles(dir, tree), ['src/a b.mjs', 'src/b.mjs']);
    assert.deepEqual(await loadedFiles(join(dir, 'missing'), tree), []);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
