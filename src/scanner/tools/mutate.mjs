#!/usr/bin/env node
/**
 * Mutation-testing runner. Applies one small operator change at a time to a
 * module, runs its tests in a throwaway copy of the repo, and reports which
 * changes the tests failed to notice. Never writes to the real working tree.
 */
import { spawn } from 'node:child_process';
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import { basename, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pairBrackets, tokenise } from './mutate/tokenise.mjs';
import { FAMILIES, edits } from './mutate/mutators.mjs';
import { regexMutants } from './mutate/regex.mjs';

export { tokenise };

const REPO_ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));

/** @typedef {{ line: number, column: number, mutator: string, from: string, to: string, source: string }} Mutant */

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
      source: source.slice(0, e.start) + e.to + source.slice(e.end) });
  }
  return out;
}

/**
 * Runs node with arguments in a directory.
 * @param {string[]} args @param {string} cwd @param {number} timeoutMs
 * @returns {Promise<'ok'|'failed'|'timedOut'>}
 */
function runNode(args, cwd, timeoutMs) {
  return new Promise((done) => {
    // A process group of its own lets a timeout stop the test files that `node --test` starts too.
    const child = spawn(process.execPath, args, { cwd, stdio: 'ignore', detached: process.platform !== 'win32' });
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
  const dir = await mkdtemp(join(tmpdir(), 'mutate-'));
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
 * @returns {Promise<'killed'|'survived'|'timedOut'|'invalid'>}
 */
async function classify(m, dir, o) {
  const file = join(dir, o.modulePath);
  await writeFile(file, m.source);
  try {
    if (await runNode(['--check', file], dir, o.timeoutMs) !== 'ok') return 'invalid';
    const r = await runNode(['--test', ...o.tests], dir, o.timeoutMs);
    return r === 'ok' ? 'survived' : r === 'timedOut' ? 'timedOut' : 'killed';
  } finally {
    await writeFile(file, o.original);
  }
}

/**
 * Builds the report from per-mutant outcomes.
 * @param {Mutant[]} list @param {string[]} outcomes @param {string[]} lines
 */
function report(list, outcomes, lines) {
  const counts = { killed: 0, survived: 0, timedOut: 0, invalid: 0, total: list.length };
  /** @type {Record<string, { killed: number, survived: number, timedOut: number, invalid: number }>} */
  const byMutator = {};
  outcomes.forEach((o, k) => {
    const key = /** @type {'killed'} */ (o);
    counts[key]++;
    byMutator[list[k].mutator] ??= { killed: 0, survived: 0, timedOut: 0, invalid: 0 };
    byMutator[list[k].mutator][key]++;
  });
  const scored = counts.total - counts.invalid;
  const score = scored ? ((100 * (counts.killed + counts.timedOut)) / scored).toFixed(1) : '100.0';
  const survivors = list.filter((_, k) => outcomes[k] === 'survived')
    .map((m) => `${m.line}:${m.column} ${m.mutator} ${m.from} -> ${m.to}  ${lines[m.line - 1].trim()}`);
  return { counts, score, byMutator, survivors };
}

/** The shortest per-mutant time limit, in milliseconds. */
export const MIN_TIMEOUT_MS = 10_000;

/**
 * Mutates a module and runs its tests against every mutant in temp copies.
 * Throws if the tests fail before any mutation.
 * @param {{ modulePath: string, tests: string[], timeoutMs?: number, jobs?: number, root?: string,
 *   mutators?: string[], exclude?: string[] }} opts
 */
export async function runMutants({ modulePath, tests, timeoutMs = 60000, jobs = availableParallelism(), root = REPO_ROOT,
  mutators, exclude }) {
  for (const p of [modulePath, ...tests]) {
    if (!insideSrc(root, p)) throw new Error(`${p} must be a relative path under src/`);
  }
  const original = await readFile(join(root, modulePath), 'utf8');
  const list = mutants(original, { mutators, exclude });
  /** @type {string[]} */
  const trees = [];
  try {
    trees.push(await makeTree(root));
    const started = Date.now();
    if (await runNode(['--test', ...tests], trees[0], timeoutMs) !== 'ok') {
      throw new Error('Tests fail before mutation; fix them first.');
    }
    // A mutant that runs far longer than the clean run is stuck, so cap each run near five times it.
    timeoutMs = Math.min(timeoutMs, Math.max(MIN_TIMEOUT_MS, 5 * (Date.now() - started)));
    while (trees.length < Math.min(jobs, list.length)) trees.push(await makeTree(root));
    /** @type {string[]} */
    const outcomes = [];
    let next = 0;
    const o = { modulePath, tests, timeoutMs, original };
    await Promise.all(trees.map(async (dir) => {
      while (next < list.length) { const k = next++; outcomes[k] = await classify(list[k], dir, o); }
    }));
    return report(list, outcomes, original.split('\n'));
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
  const opts = { positional: /** @type {string[]} */ ([]), timeoutMs: 60000, jobs: availableParallelism(), json: false,
    mutators: /** @type {string[] | undefined} */ (undefined), exclude: /** @type {string[]} */ ([]) };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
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
  console.log(`killed ${c.killed}, survived ${c.survived}, timed out ${c.timedOut}, invalid ${c.invalid}, total ${c.total}`);
  console.log(`score ${r.score}%`);
  for (const [name, m] of Object.entries(r.byMutator).sort()) {
    console.log(`  ${name}: killed ${m.killed}, survived ${m.survived}, timed out ${m.timedOut}, invalid ${m.invalid}`);
  }
  for (const s of r.survivors) console.log(`  ${s}`);
}

/** Command-line entry point. */
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts) {
    console.error('usage: mutate.mjs <module-path> [test-file ...] [--timeout ms] [--jobs n] [--json]'
      + ' [--mutators A,B] [--exclude-mutators A,B]');
    return 2;
  }
  try {
    selectMutators({ mutators: opts.mutators, exclude: opts.exclude });
  } catch (err) {
    console.error(/** @type {Error} */ (err).message);
    return 2;
  }
  const [modulePath, ...given] = opts.positional;
  const tests = given.length ? given : await findTests(modulePath);
  if (!tests.length) { console.error(`no tests import ${basename(modulePath)}`); return 2; }
  try {
    const r = await runMutants({ modulePath, tests, timeoutMs: opts.timeoutMs, jobs: opts.jobs,
      mutators: opts.mutators, exclude: opts.exclude });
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
