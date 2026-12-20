import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, writeFile, readFile, readdir, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { insideSrc, mutants, runMutants } from '../tools/mutate.mjs';

/** @param {string} src */
const brief = (src) => mutants(src).map(({ line, column, from, to }) => ({ line, column, from, to }));

test('skips strings, comments, regex and template text', () => {
  const src = 'const a = "x === y"; // a && b\nconst r = /a+b/; if (a === b && c) {}';
  assert.deepStrictEqual(brief(src), [
    { line: 2, column: 24, from: '===', to: '!==' },
    { line: 2, column: 30, from: '&&', to: '||' },
  ]);
  assert.deepStrictEqual(brief('const t = `a < b ${x * y} c > d`; /* 1 + 2 */'), [
    { line: 1, column: 22, from: '*', to: '/' },
  ]);
});

test('mutant source carries exactly one change', () => {
  assert.deepStrictEqual(mutants('a === b').map((m) => m.source), ['a !== b']);
});

test('!= and !== are not unary removal; unary ! is', () => {
  assert.deepStrictEqual(brief('a != b; c !== d; !e; !(f)'), [
    { line: 1, column: 3, from: '!=', to: '==' },
    { line: 1, column: 11, from: '!==', to: '===' },
    { line: 1, column: 18, from: '!', to: '' },
    { line: 1, column: 22, from: '!', to: '' },
  ]);
});

test('increment, decrement and import lines are untouched', () => {
  assert.deepStrictEqual(brief("i++; j--;\nimport { a } from './x.mjs';"), []);
  assert.deepStrictEqual(brief('a += b'), [{ line: 1, column: 3, from: '+=', to: '-=' }]);
});

test('numeric 0 and 1 only as standalone integers', () => {
  assert.deepStrictEqual(brief('f(0, 1, 10, 1.5, x1)'), [
    { line: 1, column: 3, from: '0', to: '1' },
    { line: 1, column: 6, from: '1', to: '0' },
  ]);
});

/** @param {string} dir @returns {Promise<string>} */
async function hashTree(dir) {
  const h = createHash('sha256');
  for (const e of (await readdir(dir, { recursive: true, withFileTypes: true })).sort((a, b) =>
    join(a.parentPath, a.name).localeCompare(join(b.parentPath, b.name)))) {
    if (!e.isFile()) continue;
    const p = join(e.parentPath, e.name);
    h.update(p).update(await readFile(p));
  }
  return h.digest('hex');
}

test('end-to-end run gives exact counts and leaves the repo untouched', async () => {
  const lib = new URL('../lib', import.meta.url).pathname;
  const before = await hashTree(lib);
  const root = await mkdtemp(join(tmpdir(), 'mutate-fixture-'));
  try {
    await mkdir(join(root, 'src'));
    await writeFile(join(root, 'package.json'), '{"type":"module"}');
    await writeFile(join(root, 'src/m.mjs'),
      'export function gt(a, b) {\n  return a > b;\n}\n');
    await writeFile(join(root, 'src/m.test.mjs'),
      "import assert from 'node:assert';\nimport { gt } from './m.mjs';\nassert.strictEqual(gt(2, 1), true);\n");
    const report = await runMutants({ root, modulePath: 'src/m.mjs', tests: ['src/m.test.mjs'], jobs: 2 });
    assert.deepStrictEqual(report.counts, { killed: 0, survived: 1, timedOut: 0, invalid: 0, total: 1 });
    assert.strictEqual(report.score, '0.0');
    assert.deepStrictEqual(report.survivors, ['2:12 > -> >=  return a > b;']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
  assert.strictEqual(await hashTree(lib), before);
});

describe('mutate.mjs: review fixes', () => {
  it('reads `/` after `++` and `}` as division, so it mutates', () => {
    const got = mutants('x = a++ / 2;\nf = () => {} / 3;').filter((m) => m.from === '/').map((m) => [m.line, m.column]);
    assert.deepStrictEqual(got, [[1, 9], [2, 14]]);
  });

  it('reads `?.5` as a conditional and keeps the number', () => {
    const got = mutants('y = a?.5:1;').map((m) => `${m.from}->${m.to}`);
    assert.deepStrictEqual(got, ['1->0']);
  });

  it('accepts only relative paths under src/', () => {
    const root = '/r';
    assert.deepStrictEqual(
      ['src/a.mjs', 'src/x/b.mjs', '../src/a.mjs', 'src/../../e.mjs', '/r/src/a.mjs', 'lib/a.mjs', 'src'].map((p) => insideSrc(root, p)),
      [true, true, false, false, false, false, false],
    );
  });

  it('refuses a module path outside src/ before it writes anything', async () => {
    await assert.rejects(runMutants({ modulePath: '../outside.mjs', tests: ['src/t.test.mjs'] }), { message: '../outside.mjs must be a relative path under src/' });
    await assert.rejects(runMutants({ modulePath: 'src/a.mjs', tests: ['/abs/t.test.mjs'] }), { message: '/abs/t.test.mjs must be a relative path under src/' });
  });
});
