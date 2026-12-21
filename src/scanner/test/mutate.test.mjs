import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, writeFile, readFile, readdir, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { MUTATOR_NAMES, findTests, insideSrc, mutants, runConfig, runMutants, selectMutators } from '../tools/mutate.mjs';
import { parseConfig } from '../tools/mutate/config.mjs';

/** The families the runner had before 0000103, so these cases keep their focus. */
const CLASSIC = ['EqualityOperator', 'ArithmeticOperator', 'LogicalOperator', 'BooleanLiteral', 'NumberLiteral', 'AssignmentOperator'];

/** @param {string} src */
const brief = (src) => mutants(src, { mutators: CLASSIC }).map(({ line, column, from, to }) => ({ line, column, from, to }));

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
  assert.deepStrictEqual(mutants('a === b', { mutators: CLASSIC }).map((m) => m.source), ['a !== b']);
});

test('!= and !== are not unary removal; unary ! is', () => {
  assert.deepStrictEqual(brief('a != b; c !== d; !e; !(f)'), [
    { line: 1, column: 3, from: '!=', to: '==' },
    { line: 1, column: 11, from: '!==', to: '===' },
    { line: 1, column: 18, from: '!', to: '' },
    { line: 1, column: 22, from: '!', to: '' },
  ]);
});

test('classic families leave increments alone, and import lines stay untouched', () => {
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
    const report = await runMutants({ root, modulePath: 'src/m.mjs', tests: ['src/m.test.mjs'], jobs: 2, mutators: ['EqualityOperator'] });
    assert.deepStrictEqual(report.counts, { killed: 0, survived: 1, timedOut: 0, invalid: 0, noCoverage: 0, ignored: 0, total: 1, reused: 0 });
    assert.strictEqual(report.score, '0.0');
    assert.deepStrictEqual(report.survivors, ['2:12 EqualityOperator > -> >=  return a > b;']);
    assert.deepStrictEqual(report.byMutator, { EqualityOperator: { killed: 0, survived: 1, timedOut: 0, invalid: 0, noCoverage: 0, ignored: 0 } });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
  assert.strictEqual(await hashTree(lib), before);
});

describe('mutate.mjs: review fixes', () => {
  it('reads `/` after `++` and `}` as division, so it mutates', () => {
    const got = mutants('x = a++ / 2;\nf = () => {} / 3;', { mutators: CLASSIC }).filter((m) => m.from === '/').map((m) => [m.line, m.column]);
    assert.deepStrictEqual(got, [[1, 9], [2, 14]]);
  });

  it('reads `?.5` as a conditional and keeps the number', () => {
    const got = mutants('y = a?.5:1;', { mutators: CLASSIC }).map((m) => `${m.from}->${m.to}`);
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

describe('mutate.mjs: mutator names and filters', () => {
  it('names every mutant and covers every family by default', () => {
    const src = "if (a?.b === 'x') { f([1], { c }, -d, i++, s.trim(), /^e$/); x += 1; }";
    const names = new Set(mutants(src).map((m) => m.mutator));
    assert.deepStrictEqual([...names].sort(), ['ArrayDeclaration', 'AssignmentOperator', 'BlockStatement',
      'ConditionalExpression', 'EqualityOperator', 'MethodExpression', 'NumberLiteral', 'ObjectLiteral',
      'OptionalChaining', 'Regex', 'StringLiteral', 'UnaryOperator', 'UpdateOperator']);
  });

  it('lists the known names, Regex included', () => {
    assert.strictEqual(MUTATOR_NAMES.length, 16);
    assert.ok(MUTATOR_NAMES.includes('Regex'));
    assert.ok(Object.isFrozen(MUTATOR_NAMES));
  });

  it('keeps chosen families and drops excluded ones', () => {
    assert.deepStrictEqual([...selectMutators({ mutators: ['Regex', 'StringLiteral'] })], ['Regex', 'StringLiteral']);
    const without = selectMutators({ exclude: ['Regex'] });
    assert.strictEqual(without.size, 15);
    assert.ok(!without.has('Regex'));
    assert.deepStrictEqual([...selectMutators({ mutators: ['Regex', 'StringLiteral'], exclude: ['Regex'] })], ['StringLiteral']);
    assert.strictEqual(selectMutators().size, 16);
    assert.strictEqual(selectMutators({ mutators: [] }).size, 16);
  });

  it('refuses an unknown name and lists the known ones', () => {
    assert.throws(() => selectMutators({ mutators: ['Nope'] }), /^Error: unknown mutator Nope\. Known: EqualityOperator, /);
    assert.throws(() => selectMutators({ exclude: ['Nope'] }), /unknown mutator Nope/);
  });

  it('filters the mutants of a source', () => {
    const got = mutants("x = 'a' === b;", { mutators: ['StringLiteral'] }).map((m) => `${m.mutator} ${m.from}->${m.to}`);
    assert.deepStrictEqual(got, ["StringLiteral 'a'->''"]);
  });

  it('shortens long spans in from and to', () => {
    const body = 'a; '.repeat(20);
    const [m] = mutants(`function f() {\n${body}\n}`, { mutators: ['BlockStatement'] });
    assert.strictEqual(m.from.length, 40);
    assert.ok(m.from.endsWith('...'));
    assert.ok(!m.from.includes('\n'));
    assert.strictEqual(m.to, '{}');
  });

  it('exits 2 with the known names on an unknown mutator flag', () => {
    const cli = new URL('../tools/mutate.mjs', import.meta.url).pathname;
    const r = spawnSync(process.execPath, [cli, 'src/scanner/lib/limit.mjs', '--mutators', 'Nope'], { encoding: 'utf8' });
    assert.strictEqual(r.status, 2);
    assert.match(r.stderr, /unknown mutator Nope\. Known: /);
    const empty = spawnSync(process.execPath, [cli, 'src/scanner/lib/limit.mjs', '--exclude-mutators'], { encoding: 'utf8' });
    assert.strictEqual(empty.status, 2);
    assert.match(empty.stderr, /--exclude-mutators A,B/);
  });
});

describe('mutate.mjs: P3 review fixes', () => {
  /** @param {string} src @param {string[]} [pick] */
  const list = (src, pick) => mutants(src, pick && { mutators: pick }).map((m) => `${m.mutator} ${m.from}->${m.to}`);

  it('does not crash when the source ends in a member access', () => {
    assert.deepStrictEqual(list('x = a.b'), []);
    assert.deepStrictEqual(list('module.exports = a.length'), []);
  });

  it('labels labelled and case blocks as blocks, not objects', () => {
    assert.deepStrictEqual(list('lbl: { x(); }', ['ObjectLiteral', 'BlockStatement']), ['BlockStatement { x(); }->{}']);
    assert.deepStrictEqual(list('switch (v) { case 1: { x(); } }', ['ObjectLiteral', 'BlockStatement']), ['BlockStatement { x(); }->{}']);
    assert.deepStrictEqual(list('o = { a: { b: 1 } };', ['ObjectLiteral', 'BlockStatement']), ['ObjectLiteral { a: { b: 1 } }->{}', 'ObjectLiteral { b: 1 }->{}']);
  });

  it('skips multi-line imports and export-from specifiers, but not code after them', () => {
    assert.deepStrictEqual(list('import {\n  a,\n} from "./x.mjs";\nexport * from "./y.mjs";\nexport { b } from \'./z.mjs\'; f(1 + 2);'),
      ['NumberLiteral 1->0', 'ArithmeticOperator +->-']);
    assert.deepStrictEqual(list("import x from 'y'; z = 'w';"), ["StringLiteral 'w'->''"]);
    assert.deepStrictEqual(list("import 'side';"), []);
  });

  it('mutates dynamic imports, import.meta, and exported values', () => {
    assert.deepStrictEqual(list('import("./a.mjs").then((m) => m.f(1 + 2));', ['ArithmeticOperator']), ['ArithmeticOperator +->-']);
    assert.deepStrictEqual(list("u = import.meta.url + 'x';", ['StringLiteral']), ["StringLiteral 'x'->''"]);
    assert.deepStrictEqual(list("export const c = 'v';\nexport default 'd';\nexport { e };", ['StringLiteral']),
      ["StringLiteral 'v'->''", "StringLiteral 'd'->''"]);
  });

  it('reads `/` after a keyword-named property as division', () => {
    assert.deepStrictEqual(list('y = a.return / 2 / 3;', ['ArithmeticOperator']), ['ArithmeticOperator /->*', 'ArithmeticOperator /->*']);
    assert.deepStrictEqual(list('y = a?.typeof / 2;', ['ArithmeticOperator']), ['ArithmeticOperator /->*']);
    assert.deepStrictEqual(list('return /a+/.test(y);', ['Regex']), ['Regex /a+/->/a/']);
  });

  it('empties an object literal inside a template expression', () => {
    assert.deepStrictEqual(list('x = `${ {a: 1}.a }`;', ['ObjectLiteral']), ['ObjectLiteral {a: 1}->{}']);
  });

  it('skips Regex mutants for a literal over the length cap', () => {
    const long = `/${'\\d'.repeat(1100)}/`;
    assert.ok(long.length > 2048);
    assert.deepStrictEqual(list(`r = ${long};`, ['Regex']), []);
    const atCap = `/${'a'.repeat(2045)}+/`;
    assert.strictEqual(atCap.length, 2048);
    assert.strictEqual(list(`r = ${atCap};`, ['Regex']).length, 1);
  });
});

describe('mutate.mjs: coverage test selection and incremental runs', () => {
  const MODULE = 'export function gt(a, b) {\n  return a > b;\n}\nexport function neg(x) {\n  return -x;\n}\nexport function unused(y) {\n  return y + 1;\n}\n';
  /** @param {string} name @param {string} body */
  const testFile = (name, body) => "import assert from 'node:assert';\nimport { appendFileSync } from 'node:fs';\n"
    + `import * as m from './m.mjs';\nif (process.env.MUTATE_LOG) appendFileSync(process.env.MUTATE_LOG, '${name}\\n');\n${body}\n`;

  /** @param {(root: string, log: string) => Promise<void>} body */
  async function withFixture(body) {
    const root = await mkdtemp(join(tmpdir(), 'mutate-cov-fixture-'));
    const log = join(root, 'runs.log');
    const before = process.env.MUTATE_LOG;
    process.env.MUTATE_LOG = log;
    try {
      await mkdir(join(root, 'src'));
      await writeFile(join(root, 'package.json'), '{"type":"module"}');
      await writeFile(join(root, 'src/m.mjs'), MODULE);
      await writeFile(join(root, 'src/t1.test.mjs'), testFile('t1', 'assert.strictEqual(m.gt(2, 1), true);\nassert.strictEqual(m.gt(1, 1), false);'));
      await writeFile(join(root, 'src/t2.test.mjs'), testFile('t2', 'assert.strictEqual(m.neg(2), -2);'));
      await writeFile(join(root, 'src/t3.test.mjs'), testFile('t3', 'assert.ok(m);'));
      await writeFile(log, '');
      await body(root, log);
    } finally {
      if (before === undefined) delete process.env.MUTATE_LOG; else process.env.MUTATE_LOG = before;
      await rm(root, { recursive: true, force: true });
    }
  }

  /** @param {string} log */
  const runs = async (log) => {
    const tally = /** @type {Record<string, number>} */ ({});
    for (const n of (await readFile(log, 'utf8')).split('\n').filter(Boolean)) tally[n] = (tally[n] ?? 0) + 1;
    await writeFile(log, '');
    return tally;
  };

  const opts = (/** @type {string} */ root, incremental = false) => ({ root, modulePath: 'src/m.mjs', jobs: 2, incremental,
    tests: ['src/t1.test.mjs', 'src/t2.test.mjs', 'src/t3.test.mjs'], mutators: ['EqualityOperator', 'UnaryOperator', 'ArithmeticOperator'] });

  it('runs only covering test files and marks uncovered mutants', async () => {
    await withFixture(async (root, log) => {
      const r = await runMutants(opts(root));
      assert.deepStrictEqual(r.counts, { killed: 2, survived: 0, timedOut: 0, invalid: 0, noCoverage: 1, ignored: 0, total: 3, reused: 0 });
      assert.strictEqual(r.score, '66.7');
      assert.strictEqual(r.coveredScore, '100.0');
      assert.deepStrictEqual(r.uncovered, ['8:12 ArithmeticOperator + -> -  return y + 1;']);
      assert.deepStrictEqual(r.byMutator.ArithmeticOperator, { killed: 0, survived: 0, timedOut: 0, invalid: 0, noCoverage: 1, ignored: 0 });
      // One clean run per file, then t1 for the gt mutant and t2 for the neg mutant. t3 covers neither.
      assert.deepStrictEqual(await runs(log), { t1: 2, t2: 2, t3: 1 });
      await assert.rejects(readFile(join(root, '.mutate/incremental.json')), { code: 'ENOENT' });
    });
  });

  it('reuses unchanged results and reruns mutants whose tests changed', async () => {
    await withFixture(async (root, log) => {
      const first = await runMutants(opts(root, true));
      assert.strictEqual(first.counts.reused, 0);
      await runs(log);
      const second = await runMutants(opts(root, true));
      assert.deepStrictEqual(second.counts, first.counts.reused === 0 ? { ...first.counts, reused: 2 } : first.counts);
      assert.deepStrictEqual(await runs(log), { t1: 1, t2: 1, t3: 1 });
      await writeFile(join(root, 'src/t1.test.mjs'), `${await readFile(join(root, 'src/t1.test.mjs'), 'utf8')}// changed\n`);
      const third = await runMutants(opts(root, true));
      assert.strictEqual(third.counts.reused, 1);
      assert.strictEqual(third.counts.killed, 2);
      assert.deepStrictEqual(await runs(log), { t1: 2, t2: 1, t3: 1 });
      const stored = JSON.parse(await readFile(join(root, '.mutate/incremental.json'), 'utf8'));
      assert.strictEqual(stored.version, 1);
      assert.strictEqual(Object.keys(stored.entries).length, 2);
    });
  });

  it('reruns every mutant after an edit far away in the module', async () => {
    await withFixture(async (root) => {
      await runMutants(opts(root, true));
      await writeFile(join(root, 'src/m.mjs'), `${MODULE}${'// padding\n'.repeat(20)}export const later = 1;\n`);
      const again = await runMutants(opts(root, true));
      assert.strictEqual(again.counts.reused, 0);
      assert.strictEqual(again.counts.killed, 2);
    });
  });

  it('finds coverage when the temp folder is a symlink', async () => {
    await withFixture(async (root) => {
      const real = await mkdtemp(join(tmpdir(), 'mutate-real-tmp-'));
      const link = `${real}-link`;
      const { symlink } = await import('node:fs/promises');
      await symlink(real, link);
      const before = process.env.TMPDIR;
      process.env.TMPDIR = link;
      try {
        const r = await runMutants(opts(root));
        assert.strictEqual(r.counts.killed, 2);
        assert.strictEqual(r.counts.noCoverage, 1);
      } finally {
        if (before === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = before;
        await rm(link, { force: true });
        await rm(real, { recursive: true, force: true });
      }
    });
  });

  it('refuses a symlinked cache folder before any mutant runs', async () => {
    await withFixture(async (root, log) => {
      const { symlink } = await import('node:fs/promises');
      await symlink(tmpdir(), join(root, '.mutate'));
      await assert.rejects(runMutants(opts(root, true)), /is a symlink/);
      assert.deepStrictEqual(await runs(log), {});
    });
  });

  it('stops a mutant at its first failing test file', async () => {
    await withFixture(async (root, log) => {
      await writeFile(join(root, 'src/t3.test.mjs'), testFile('t3', 'assert.ok(m.gt(3, 1));'));
      const r = await runMutants(opts(root));
      assert.strictEqual(r.counts.killed, 2);
      // t1 kills the gt mutant first, so t3 runs only in the clean run.
      assert.deepStrictEqual(await runs(log), { t1: 2, t2: 2, t3: 1 });
    });
  });

  it('names a failing test file before mutation', async () => {
    await withFixture(async (root) => {
      await writeFile(join(root, 'src/t2.test.mjs'), "import assert from 'node:assert';\nassert.fail('no');\n");
      await assert.rejects(runMutants(opts(root)), { message: 'Tests fail before mutation; fix src/t2.test.mjs first.' });
    });
  });

  it('git ignores the cache folder', async () => {
    const ignore = await readFile(new URL('../../../.gitignore', import.meta.url), 'utf8');
    assert.match(ignore, /^\.mutate\/$/m);
  });
});

describe('mutate.mjs: config runs, reports, and disable comments', () => {
  /** @param {(root: string) => Promise<void>} body */
  async function withProject(body) {
    const root = await mkdtemp(join(tmpdir(), 'mutate-config-run-'));
    try {
      await mkdir(join(root, 'src/test'), { recursive: true });
      await writeFile(join(root, 'package.json'), '{"type":"module"}');
      await writeFile(join(root, 'src/a.mjs'),
        'export function gt(a, b) {\n  return a > b;\n}\n// Stryker disable next-line EqualityOperator: same as gt\nexport const ge = (a, b) => a >= b;\n');
      await writeFile(join(root, 'src/b.mjs'), 'export const neg = (x) => -x;\n');
      await writeFile(join(root, 'src/c.mjs'), 'export const lonely = 1 + 1;\n');
      await writeFile(join(root, 'src/test/a.test.mjs'),
        "import assert from 'node:assert';\nimport { gt, ge } from '../a.mjs';\nassert.strictEqual(gt(2, 1), true);\nassert.strictEqual(ge(1, 1), true);\n");
      await writeFile(join(root, 'src/test/b.test.mjs'), "import assert from 'node:assert';\nimport { neg } from '../b.mjs';\nassert.ok(neg(2) < 0);\n");
      await body(root);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }

  it('runs every module from a config, skips untested ones, and totals the score', async () => {
    await withProject(async (root) => {
      const config = parseConfig(JSON.stringify({ mutate: ['src/*.mjs'], mutators: ['EqualityOperator', 'UnaryOperator', 'ArithmeticOperator'],
        tests: { 'src/b.mjs': ['src/test/b.test.mjs'] }, jobs: 2, thresholds: { break: 50 } }));
      /** @type {string[]} */
      const warnings = [];
      const run = await runConfig(config, root, (w) => warnings.push(w));
      assert.deepStrictEqual(warnings, ['skipped src/c.mjs: no test file imports it']);
      assert.deepStrictEqual(run.files.map((f) => f.path), ['src/a.mjs', 'src/b.mjs']);
      assert.deepStrictEqual(run.total, { killed: 1, survived: 1, timedOut: 0, invalid: 0, noCoverage: 0, ignored: 1, total: 3 });
      assert.strictEqual(run.score, '50.0');
      assert.strictEqual(run.broken, false);
      const [gt, ge] = run.files[0].mutants;
      assert.deepStrictEqual(gt, { id: '1', mutator: 'EqualityOperator', replacement: '>=', start: { line: 2, column: 12 },
        end: { line: 2, column: 13 }, outcome: 'survived', coveredBy: ['src/test/a.test.mjs'], killedBy: [] });
      assert.deepStrictEqual(ge, { id: '2', mutator: 'EqualityOperator', replacement: '>', start: { line: 5, column: 31 },
        end: { line: 5, column: 33 }, outcome: 'ignored', coveredBy: [], killedBy: [], reason: 'same as gt' });
      assert.deepStrictEqual(run.files[1].mutants[0].killedBy, ['src/test/b.test.mjs']);
      assert.strictEqual(run.files[0].source.includes('Stryker disable'), true);
    });
  });

  it('marks a run broken when the score falls below break', async () => {
    await withProject(async (root) => {
      const config = parseConfig(JSON.stringify({ mutate: ['src/a.mjs'], mutators: ['EqualityOperator'], jobs: 1, thresholds: { break: 50 } }));
      const run = await runConfig(config, root, () => {});
      assert.strictEqual(run.score, '0.0');
      assert.strictEqual(run.broken, true);
      const none = await runConfig(parseConfig('{"mutate":["src/a.mjs"],"mutators":["EqualityOperator"],"jobs":1}'), root, () => {});
      assert.strictEqual(none.broken, false);
    });
  });

  it('refuses an unknown mutator name in a config', async () => {
    await withProject(async (root) => {
      await assert.rejects(runConfig(parseConfig('{"mutate":["src/a.mjs"],"mutators":["Nope"]}'), root), /unknown mutator Nope/);
    });
  });

  it('exits 2 on a bad config file and lists the problem', async () => {
    const cli = new URL('../tools/mutate.mjs', import.meta.url).pathname;
    const dir = await mkdtemp(join(tmpdir(), 'mutate-cli-config-'));
    try {
      await writeFile(join(dir, 'c.json'), '{"mutate":["src/x.mjs"],"colour":1}');
      const r = spawnSync(process.execPath, [cli, '--config', join(dir, 'c.json')], { encoding: 'utf8' });
      assert.strictEqual(r.status, 2);
      assert.match(r.stderr, /unknown key colour/);
      const missing = spawnSync(process.execPath, [cli, '--config'], { encoding: 'utf8' });
      assert.strictEqual(missing.status, 2);
      assert.match(missing.stderr, /--config <file>/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

test('git ignores the mutation report folder', async () => {
  const ignore = await readFile(new URL('../../../.gitignore', import.meta.url), 'utf8');
  assert.match(ignore, /^reports\/mutation\/$/m);
});

test('findTests counts imports, not a module name in a string', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mutate-find-'));
  try {
    await mkdir(join(root, 'src/t/deep'), { recursive: true });
    await writeFile(join(root, 'src/t/a.test.mjs'), "import { x } from '../m.mjs';\n");
    await writeFile(join(root, 'src/t/deep/b.test.mjs'), 'const m = await import("../../m.mjs");\n');
    await writeFile(join(root, 'src/t/c.test.mjs'), "run('src/m.mjs');\n");
    await writeFile(join(root, 'src/t/d.test.mjs'), "export { y } from './xm.mjs';\nimport z from './m.mjsx';\n");
    await writeFile(join(root, 'src/t/e.mjs'), "import { x } from '../m.mjs';\n");
    assert.deepStrictEqual(await findTests('src/m.mjs', root), ['src/t/a.test.mjs', 'src/t/deep/b.test.mjs']);
    assert.deepStrictEqual(await findTests('src/x(1).mjs', root), []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
