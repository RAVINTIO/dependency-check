#!/usr/bin/env node
/**
 * Mutation-testing runner. Applies one small operator change at a time to a
 * module, runs its tests in a throwaway copy of the repo, and reports which
 * changes the tests failed to notice. Never writes to the real working tree.
 */
import { spawn } from 'node:child_process';
import { cp, mkdtemp, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import { basename, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pairBrackets, tokenise } from './mutate/tokenise.mjs';
import { FAMILIES, edits } from './mutate/mutators.mjs';
import { regexMutants } from './mutate/regex.mjs';
import { coveredByAny, loadedFiles, readCoverage } from './mutate/coverage.mjs';
import { createHash } from 'node:crypto';
import { hashFiles, loadCache, lookup, mutantKey, record, saveCache } from './mutate/incremental.mjs';

export { tokenise };

const REPO_ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));

/**
 * @typedef {{ line: number, column: number, mutator: string, from: string, to: string, source: string,
 *   start: number, end: number, replacement: string }} Mutant
 * `start` and `end` give the replaced span in the original source, and `replacement` its full new text.
 */

/** Every mutator name the runner knows, Regex included. */
export const MUTATOR_NAMES = Object.freeze([...Object.keys(FAMILIES), 'Regex']);

/**
 * The mutator names a run keeps. Throws on an unknown name.
 * @param {{ mutators?: string[], exclude?: string[] }} [pick]
 * @returns {Set<string>}
 */
export function selectMutators({ mutators, exclude = [] } = {}) {
  for (const name of [...(mutators ?? []), ...exclude]) {
    if (!MUTATOR_NAMES.includes(name)) throw new Error(`unknown mutator ${name}. Known: ${MUTATOR_NAMES.join(', ')}`);
  }
  const keep = new Set(mutators?.length ? mutators : MUTATOR_NAMES);
  for (const name of exclude) keep.delete(name);
  return keep;
}

/**
 * The edits for every regex literal in a token list.
 * @param {import('./mutate/tokenise.mjs').Token[]} tokens
 * @returns {import('./mutate/mutators.mjs').Edit[]}
 */
function regexEdits(tokens) {
  return tokens.filter((t) => t.lit === 'regex' && t.text.length <= MAX_REGEX_LENGTH)
    .flatMap((t) => regexMutants(t.text).map((r) => ({ start: t.start, end: t.end, to: r.text, mutator: 'Regex' })));
}

/** Short one-line form of a replaced span, for reports. @param {string} text */
const shorten = (text) => { const one = text.replace(/\s+/g, ' '); return one.length > 40 ? `${one.slice(0, 37)}...` : one; };

/**
 * Source ranges of static import and export-from statements, up to and including the specifier.
 * Mutating these breaks module loading and tests nothing.
 * @param {import('./mutate/tokenise.mjs').Token[]} tokens @returns {Array<[number, number]>}
 */
export function moduleSpans(tokens) {
  /** @type {Array<[number, number]>} */
  const spans = [];
  tokens.forEach((t, k) => {
    if (t.kind !== 'ident' || (t.text !== 'import' && t.text !== 'export')) return;
    const prev = tokens[k - 1];
    if (prev && prev.text !== ';' && prev.text !== '}') return;
    if (tokens[k + 1]?.text === '(' || tokens[k + 1]?.text === '.') return;
    for (let j = k + 1; j < tokens.length && tokens[j].text !== ';'; j++) {
      const spec = tokens[j].lit === 'string' && (t.text === 'import' || tokens[j - 1]?.text === 'from');
      if (spec) { spans.push([t.start, tokens[j].end]); return; }
      if (t.text === 'export' && !['{', '*'].includes(tokens[k + 1]?.text ?? '')) return;
    }
  });
  return spans;
}

/** Regex literals longer than this get no Regex mutants, so a hostile file cannot stall the runner. */
export const MAX_REGEX_LENGTH = 2048;

/**
 * Every single-change mutant of a source text, from the chosen mutators.
 * @param {string} source @param {{ mutators?: string[], exclude?: string[] }} [pick] @returns {Mutant[]}
 */
export function mutants(source, pick) {
  const keep = selectMutators(pick);
  const lineStarts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === '\n') lineStarts.push(i + 1);
  const tokens = tokenise(source);
  const spans = moduleSpans(tokens);
  const all = [...edits({ tokens, pairs: pairBrackets(tokens) }), ...regexEdits(tokens)]
    .filter((e) => keep.has(e.mutator) && !spans.some(([a, b]) => e.start >= a && e.start < b))
    .sort((x, y) => x.start - y.start);
  /** @type {Mutant[]} */
  const out = [];
  for (const e of all) {
    const line = lineStarts.findLastIndex((st) => st <= e.start) + 1;
    const column = e.start - lineStarts[line - 1] + 1;
    const from = source.slice(e.start, e.end);
    out.push({ line, column, mutator: e.mutator, from: shorten(from), to: shorten(e.to),
      source: source.slice(0, e.start) + e.to + source.slice(e.end), start: e.start, end: e.end, replacement: e.to });
  }
  return out;
}

/**
 * Runs node with arguments in a directory.
 * @param {string[]} args @param {string} cwd @param {number} timeoutMs @param {NodeJS.ProcessEnv} [env]
 * @returns {Promise<'ok'|'failed'|'timedOut'>}
 */
function runNode(args, cwd, timeoutMs, env = process.env) {
  // A parent `node --test` sets NODE_TEST_CONTEXT, which turns a nested run into a reporter child.
  const { NODE_TEST_CONTEXT: _, ...clean } = env;
  return new Promise((done) => {
    // A process group of its own lets a timeout stop the test files that `node --test` starts too.
    const child = spawn(process.execPath, args, { cwd, env: clean, stdio: 'ignore', detached: process.platform !== 'win32' });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try { process.platform === 'win32' ? child.kill('SIGKILL') : process.kill(-child.pid, 'SIGKILL'); } catch { /* already gone */ }
    }, timeoutMs);
    child.on('error', () => { clearTimeout(timer); done('failed'); });
    child.on('exit', (code) => { clearTimeout(timer); done(timedOut ? 'timedOut' : code === 0 ? 'ok' : 'failed'); });
  });
}

/**
 * Copies `src/` and `package.json` from root into a fresh temp tree.
 * @param {string} root @returns {Promise<string>}
 */
async function makeTree(root) {
  // V8 records script URLs by real path, so a symlinked temp folder would match no coverage.
  const dir = await realpath(await mkdtemp(join(tmpdir(), 'mutate-')));
  try {
    await cp(join(root, 'src'), join(dir, 'src'), { recursive: true });
    await cp(join(root, 'package.json'), join(dir, 'package.json'));
  } catch (err) {
    await rm(dir, { recursive: true, force: true });
    throw err;
  }
  return dir;
}

/**
 * Whether a path names a file under `src/` of root, given relative to root.
 * A path outside it would let a mutant land in the real tree, or tests run against the real module.
 * @param {string} root @param {string} path
 */
export function insideSrc(root, path) {
  if (isAbsolute(path)) return false;
  const rel = relative(join(root, 'src'), resolve(root, path));
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel);
}

/**
 * Classifies one mutant inside a tree, restoring the original afterwards.
 * @param {Mutant} m @param {string} dir @param {{ modulePath: string, tests: string[], timeoutMs: number, original: string }} o
 * @returns {Promise<Outcome>}
 */
async function classify(m, dir, o) {
  const file = join(dir, o.modulePath);
  await writeFile(file, m.source);
  try {
    if (await runNode(['--check', file], dir, o.timeoutMs) !== 'ok') return 'invalid';
    // Each test file runs alone, with no `--test` runner process between, and the first failure ends the mutant.
    for (const t of o.tests) {
      const r = await runNode([t], dir, o.timeoutMs);
      if (r !== 'ok') return r === 'timedOut' ? 'timedOut' : 'killed';
    }
    return 'survived';
  } finally {
    await writeFile(file, o.original);
  }
}

/** @typedef {'killed'|'survived'|'timedOut'|'invalid'|'noCoverage'} Outcome */

/** @returns {{ killed: number, survived: number, timedOut: number, invalid: number, noCoverage: number }} */
const zero = () => ({ killed: 0, survived: 0, timedOut: 0, invalid: 0, noCoverage: 0 });

/** @param {number} part @param {number} whole */
const percent = (part, whole) => (whole ? ((100 * part) / whole).toFixed(1) : '100.0');

/**
 * Builds the report from per-mutant outcomes.
 * The score counts uncovered mutants as missed. The covered score leaves them out, as Stryker does.
 * @param {Mutant[]} list @param {Outcome[]} outcomes @param {string[]} lines @param {number} reused
 */
function report(list, outcomes, lines, reused = 0) {
  const counts = { ...zero(), total: list.length, reused };
  /** @type {Record<string, ReturnType<typeof zero>>} */
  const byMutator = {};
  outcomes.forEach((o, k) => {
    counts[o]++;
    (byMutator[list[k].mutator] ??= zero())[o]++;
  });
  const detected = counts.killed + counts.timedOut;
  const valid = counts.total - counts.invalid;
  /** @param {Outcome} kind */
  const linesOf = (kind) => list.filter((_, k) => outcomes[k] === kind)
    .map((m) => `${m.line}:${m.column} ${m.mutator} ${m.from} -> ${m.to}  ${lines[m.line - 1].trim()}`);
  return { counts, score: percent(detected, valid), coveredScore: percent(detected, valid - counts.noCoverage),
    byMutator, survivors: linesOf('survived'), uncovered: linesOf('noCoverage') };
}

/** The shortest per-mutant time limit, in milliseconds. */
export const MIN_TIMEOUT_MS = 10_000;

/**
 * Runs each test file alone in the tree with V8 coverage on, and reads its coverage of the module.
 * Throws if any file fails before mutation.
 * @param {string} dir @param {string} modulePath @param {string[]} tests @param {number} timeoutMs @param {number} jobs
 * @returns {Promise<Map<string, { ms: number, ranges: import('./mutate/coverage.mjs').Range[][], loaded: string[] }>>}
 */
async function cleanRun(dir, modulePath, tests, timeoutMs, jobs) {
  /** @type {Map<string, { ms: number, ranges: import('./mutate/coverage.mjs').Range[][], loaded: string[] }>} */
  const out = new Map();
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, tests.length) }, async () => {
    while (next < tests.length) {
      const k = next++;
      const covDir = join(dir, '.coverage', String(k));
      const started = Date.now();
      const r = await runNode(['--test', tests[k]], dir, timeoutMs, { ...process.env, NODE_V8_COVERAGE: covDir });
      if (r !== 'ok') throw new Error(`Tests fail before mutation; fix ${tests[k]} first.`);
      out.set(tests[k], { ms: Date.now() - started, ranges: await readCoverage(covDir, join(dir, modulePath)),
        loaded: await loadedFiles(covDir, dir) });
    }
  }));
  return out;
}

/**
 * Mutates a module and runs the covering tests against each mutant in temp copies.
 * Throws if the tests fail before any mutation.
 * @param {{ modulePath: string, tests: string[], timeoutMs?: number, jobs?: number, root?: string,
 *   mutators?: string[], exclude?: string[], incremental?: boolean }} opts
 */
export async function runMutants({ modulePath, tests, timeoutMs = 60000, jobs = availableParallelism(), root = REPO_ROOT,
  mutators, exclude, incremental = false }) {
  for (const p of [modulePath, ...tests]) {
    if (!insideSrc(root, p)) throw new Error(`${p} must be a relative path under src/`);
  }
  const original = await readFile(join(root, modulePath), 'utf8');
  const list = mutants(original, { mutators, exclude });
  const cache = incremental ? await loadCache(root) : undefined;
  // An unsafe cache folder fails here, before any mutant runs.
  if (cache) await saveCache(root, cache);
  /** @type {Record<string, string>} */
  let hashes = {};
  /** @type {string[]} */
  const trees = [];
  try {
    trees.push(await makeTree(root));
    const clean = await cleanRun(trees[0], modulePath, tests, timeoutMs, jobs);
    // A stored result holds while every source file its tests loaded, the module included, and Node stay the same.
    if (cache) hashes = await hashFiles(root, [...new Set([...tests, ...[...clean.values()].flatMap((c) => c.loaded)])]);
    const node = createHash('sha256').update(process.version).digest('hex');
    while (trees.length < Math.min(jobs, list.length)) trees.push(await makeTree(root));
    /** @type {Outcome[]} */
    const outcomes = [];
    let reused = 0;
    let next = 0;
    await Promise.all(trees.map(async (dir) => {
      while (next < list.length) {
        const k = next++;
        const m = list[k];
        const covering = tests.filter((t) => coveredByAny(clean.get(t)?.ranges ?? [], m.start));
        if (!covering.length) { outcomes[k] = 'noCoverage'; continue; }
        const files = [...new Set(covering.flatMap((t) => [t, ...(clean.get(t)?.loaded ?? [])]))];
        const testHashes = { node, ...Object.fromEntries(files.map((f) => [f, hashes[f]])) };
        const key = mutantKey(modulePath, original, m.start, m.end, m.replacement, m.mutator);
        const hit = cache && lookup(cache, key, testHashes);
        if (hit) { outcomes[k] = /** @type {Outcome} */ (hit); reused++; continue; }
        // A mutant that runs far longer than its clean tests is stuck, so cap each run near five times them.
        const cleanMs = covering.reduce((sum, t) => sum + (clean.get(t)?.ms ?? 0), 0);
        const limit = Math.min(timeoutMs, Math.max(MIN_TIMEOUT_MS, 5 * cleanMs));
        outcomes[k] = await classify(m, dir, { modulePath, tests: covering, timeoutMs: limit, original });
        if (cache) record(cache, key, outcomes[k], testHashes);
      }
    }));
    if (cache) await saveCache(root, cache);
    return report(list, outcomes, original.split('\n'), reused);
  } finally {
    await Promise.all(trees.map((d) => rm(d, { recursive: true, force: true })));
  }
}

/**
 * Test files in src/scanner/test whose text imports the module's basename.
 * @param {string} modulePath
 */
async function findTests(modulePath) {
  const dir = 'src/scanner/test';
  const needles = ["'", '"'].map((q) => `/${basename(modulePath)}${q}`);
  const names = (await readdir(join(REPO_ROOT, dir))).filter((n) => n.endsWith('.mjs'));
  const hits = [];
  for (const n of names) {
    const text = await readFile(join(REPO_ROOT, dir, n), 'utf8');
    if (needles.some((needle) => text.includes(needle))) hits.push(`${dir}/${n}`);
  }
  return hits;
}

/**
 * Parses CLI arguments, or returns undefined on a usage error.
 * @param {string[]} argv
 */
function parseArgs(argv) {
  const opts = { positional: /** @type {string[]} */ ([]), timeoutMs: 60000, jobs: availableParallelism(), json: false, incremental: false,
    mutators: /** @type {string[] | undefined} */ (undefined), exclude: /** @type {string[]} */ ([]) };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--incremental') opts.incremental = true;
    else if (a === '--timeout' || a === '--jobs') {
      const n = Number(argv[++i]);
      if (!Number.isInteger(n) || n < 1) return undefined;
      if (a === '--timeout') opts.timeoutMs = n; else opts.jobs = n;
    } else if (a === '--mutators' || a === '--exclude-mutators') {
      const names = (argv[++i] ?? '').split(',').filter(Boolean);
      if (!names.length) return undefined;
      if (a === '--mutators') opts.mutators = names; else opts.exclude = names;
    } else if (a.startsWith('--')) return undefined;
    else opts.positional.push(a);
  }
  return opts.positional.length ? opts : undefined;
}

/** @param {ReturnType<typeof report>} r */
function printText(r) {
  const c = r.counts;
  console.log(`killed ${c.killed}, survived ${c.survived}, timed out ${c.timedOut}, no coverage ${c.noCoverage}, `
    + `invalid ${c.invalid}, total ${c.total}, reused ${c.reused}`);
  console.log(`score ${r.score}%, covered score ${r.coveredScore}%`);
  for (const [name, m] of Object.entries(r.byMutator).sort()) {
    console.log(`  ${name}: killed ${m.killed}, survived ${m.survived}, timed out ${m.timedOut}, no coverage ${m.noCoverage}, invalid ${m.invalid}`);
  }
  for (const s of r.survivors) console.log(`  survived ${s}`);
  for (const s of r.uncovered) console.log(`  no coverage ${s}`);
}

/** Command-line entry point. */
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts) {
    console.error('usage: mutate.mjs <module-path> [test-file ...] [--timeout ms] [--jobs n] [--json]'
      + ' [--mutators A,B] [--exclude-mutators A,B] [--incremental]');
    return 2;
  }
  try {
    selectMutators({ mutators: opts.mutators, exclude: opts.exclude, incremental: opts.incremental });
  } catch (err) {
    console.error(/** @type {Error} */ (err).message);
    return 2;
  }
  const [modulePath, ...given] = opts.positional;
  const tests = given.length ? given : await findTests(modulePath);
  if (!tests.length) { console.error(`no tests import ${basename(modulePath)}`); return 2; }
  try {
    const r = await runMutants({ modulePath, tests, timeoutMs: opts.timeoutMs, jobs: opts.jobs,
      mutators: opts.mutators, exclude: opts.exclude, incremental: opts.incremental });
    if (opts.json) console.log(JSON.stringify(r, null, 2)); else printText(r);
    return 0;
  } catch (err) {
    console.error(/** @type {Error} */ (err).message);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main();
}
