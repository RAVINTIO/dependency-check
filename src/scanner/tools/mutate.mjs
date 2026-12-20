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

const REPO_ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));

/** @typedef {{ start: number, end: number, text: string, kind: 'ident'|'num'|'punct'|'literal' }} Token */
/** @typedef {{ line: number, column: number, from: string, to: string, source: string }} Mutant */

const PUNCTUATORS = ['>>>=', '===', '!==', '**=', '...', '>>>', '<<=', '>>=', '&&=', '||=', '??=',
  '==', '!=', '<=', '>=', '&&', '||', '??', '++', '--', '+=', '-=', '*=', '/=', '%=', '=>', '**',
  '?.', '<<', '>>', '&=', '|=', '^='];
const REGEX_AFTER_WORDS = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new']);
/** @type {Record<string, string>} */
const SWAPS = {
  '===': '!==', '!==': '===', '==': '!=', '!=': '==', '<': '<=', '<=': '<', '>': '>=', '>=': '>',
  '&&': '||', '||': '&&', '??': '||', '+': '-', '-': '+', '*': '/', '/': '*', '+=': '-=', '-=': '+=',
  true: 'false', false: 'true', 0: '1', 1: '0',
};
const BINARY_ONLY = new Set(['+', '-']);
const DIVIDE_AFTER = new Set([')', ']', '}', '++', '--']);

/**
 * Whether a `/` at this point starts a regex literal, judged by the previous significant token.
 * @param {Token | undefined} prev
 */
function regexAllowed(prev) {
  if (!prev) return true;
  // After `)`, `]`, `}`, `++`, or `--` a `/` divides. A regex there is rare, and the cost is only odd mutants.
  if (prev.kind === 'punct') return !DIVIDE_AFTER.has(prev.text);
  return prev.kind === 'ident' && REGEX_AFTER_WORDS.has(prev.text);
}

/**
 * End index (exclusive) of a quoted string starting at i.
 * @param {string} s @param {number} i
 */
function skipQuoted(s, i) {
  const q = s[i];
  for (i++; i < s.length && s[i] !== q && s[i] !== '\n'; i++) if (s[i] === '\\') i++;
  return i + 1;
}

/**
 * End index (exclusive) of a regex literal, flags included.
 * @param {string} s @param {number} i
 */
function skipRegex(s, i) {
  let inClass = false;
  for (i++; i < s.length && s[i] !== '\n'; i++) {
    if (s[i] === '\\') i++;
    else if (s[i] === '[') inClass = true;
    else if (s[i] === ']') inClass = false;
    else if (s[i] === '/' && !inClass) break;
  }
  for (i++; /[a-z]/i.test(s[i] ?? ''); i++);
  return i;
}

/**
 * Scans template text from i until the closing backtick or a `${`.
 * @param {string} s @param {number} i
 * @returns {{ end: number, opensExpr: boolean }}
 */
function skipTemplateText(s, i) {
  for (; i < s.length; i++) {
    if (s[i] === '\\') i++;
    else if (s[i] === '`') return { end: i + 1, opensExpr: false };
    else if (s[i] === '$' && s[i + 1] === '{') return { end: i + 2, opensExpr: true };
  }
  return { end: i, opensExpr: false };
}

/**
 * End index of a comment at i, or -1 if none starts there.
 * @param {string} s @param {number} i
 */
function commentEnd(s, i) {
  if (s.startsWith('//', i)) { const n = s.indexOf('\n', i); return n < 0 ? s.length : n; }
  if (s.startsWith('/*', i)) { const n = s.indexOf('*/', i + 2); return n < 0 ? s.length : n + 2; }
  return -1;
}

/**
 * Reads one identifier, number or punctuator token at i.
 * @param {string} s @param {number} i @returns {Token}
 */
function readCode(s, i) {
  const word = /^[A-Za-z_$][\w$]*/.exec(s.slice(i, i + 256));
  if (word) return { start: i, end: i + word[0].length, text: word[0], kind: 'ident' };
  const num = /^(?:0[xXoObB][\da-fA-F_]+|\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?n?|\.\d+)/.exec(s.slice(i, i + 64));
  if (num) return { start: i, end: i + num[0].length, text: num[0], kind: 'num' };
  // `?.5` is a conditional and a number, not optional chaining.
  const p = PUNCTUATORS.find((op) => s.startsWith(op, i) && !(op === '?.' && /\d/.test(s[i + 2] ?? ''))) ?? s[i];
  return { start: i, end: i + p.length, text: p, kind: 'punct' };
}

/**
 * Splits source into code tokens, skipping strings, comments, regex literals
 * and the literal parts of template strings. String-like literals are kept as
 * opaque `literal` tokens so later context checks can see them.
 * @param {string} source @returns {Token[]}
 */
export function tokenise(source) {
  /** @type {Token[]} */
  const tokens = [];
  /** @type {number[]} brace depth at which each open `${` resumes its template */
  const templates = [];
  let depth = 0;
  let i = 0;
  /** @param {number} start @param {number} end */
  const literal = (start, end) => { tokens.push({ start, end, text: '', kind: 'literal' }); return end; };
  /** @param {number} start */
  const template = (start) => {
    const { end, opensExpr } = skipTemplateText(source, start);
    if (opensExpr) templates.push(depth);
    return literal(start, end);
  };
  while (i < source.length) {
    const c = source[i];
    const cEnd = commentEnd(source, i);
    if (/\s/.test(c)) i++;
    else if (cEnd >= 0) i = cEnd;
    else if (c === '"' || c === "'") i = literal(i, skipQuoted(source, i));
    else if (c === '`') i = template(i + 1);
    else if (c === '/' && regexAllowed(tokens.at(-1))) i = literal(i, skipRegex(source, i));
    else if (c === '}' && templates.at(-1) === depth) { templates.pop(); i = template(i + 1); }
    else {
      const t = readCode(source, i);
      if (t.text === '{') depth++;
      if (t.text === '}') depth--;
      tokens.push(t);
      i = t.end;
    }
  }
  return tokens;
}

/**
 * Whether a token ends an operand, so a following `+`/`-` is binary.
 * @param {Token | undefined} t
 */
const endsOperand = (t) => !!t && (t.kind !== 'punct' || t.text === ')' || t.text === ']' || t.text === '}');

/**
 * The replacement text for a token, or undefined if it is not mutated.
 * @param {Token[]} tokens @param {number} k
 */
function replacementFor(tokens, k) {
  const t = tokens[k];
  if (t.kind === 'literal') return undefined;
  if (t.text === '!') {
    const next = tokens[k + 1];
    return next && (next.kind === 'ident' || next.text === '(') ? '' : undefined;
  }
  if (!Object.hasOwn(SWAPS, t.text)) return undefined;
  if (BINARY_ONLY.has(t.text) && !endsOperand(tokens[k - 1])) return undefined;
  return SWAPS[t.text];
}

/**
 * Line numbers (1-based) whose text is an import or export-from specifier.
 * @param {string[]} lines
 */
function specifierLines(lines) {
  const skip = new Set();
  lines.forEach((l, n) => { if (/^\s*(import\s|export\s*\{)/.test(l)) skip.add(n + 1); });
  return skip;
}

/**
 * Every single-change mutant of a source text.
 * @param {string} source @returns {Mutant[]}
 */
export function mutants(source) {
  const lineStarts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === '\n') lineStarts.push(i + 1);
  const skip = specifierLines(source.split('\n'));
  const tokens = tokenise(source);
  /** @type {Mutant[]} */
  const out = [];
  tokens.forEach((t, k) => {
    const to = replacementFor(tokens, k);
    if (to === undefined) return;
    const line = lineStarts.findLastIndex((s) => s <= t.start) + 1;
    if (skip.has(line)) return;
    const column = t.start - lineStarts[line - 1] + 1;
    out.push({ line, column, from: t.text, to, source: source.slice(0, t.start) + to + source.slice(t.end) });
  });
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
  for (const o of outcomes) counts[/** @type {'killed'} */ (o)]++;
  const scored = counts.total - counts.invalid;
  const score = scored ? ((100 * (counts.killed + counts.timedOut)) / scored).toFixed(1) : '100.0';
  const survivors = list.filter((_, k) => outcomes[k] === 'survived')
    .map((m) => `${m.line}:${m.column} ${m.from} -> ${m.to}  ${lines[m.line - 1].trim()}`);
  return { counts, score, survivors };
}

/** The shortest per-mutant time limit, in milliseconds. */
export const MIN_TIMEOUT_MS = 10_000;

/**
 * Mutates a module and runs its tests against every mutant in temp copies.
 * Throws if the tests fail before any mutation.
 * @param {{ modulePath: string, tests: string[], timeoutMs?: number, jobs?: number, root?: string }} opts
 */
export async function runMutants({ modulePath, tests, timeoutMs = 60000, jobs = availableParallelism(), root = REPO_ROOT }) {
  for (const p of [modulePath, ...tests]) {
    if (!insideSrc(root, p)) throw new Error(`${p} must be a relative path under src/`);
  }
  const original = await readFile(join(root, modulePath), 'utf8');
  const list = mutants(original);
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
  const opts = { positional: /** @type {string[]} */ ([]), timeoutMs: 60000, jobs: availableParallelism(), json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--timeout' || a === '--jobs') {
      const n = Number(argv[++i]);
      if (!Number.isInteger(n) || n < 1) return undefined;
      if (a === '--timeout') opts.timeoutMs = n; else opts.jobs = n;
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
  for (const s of r.survivors) console.log(`  ${s}`);
}

/** Command-line entry point. */
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts) {
    console.error('usage: mutate.mjs <module-path> [test-file ...] [--timeout ms] [--jobs n] [--json]');
    return 2;
  }
  const [modulePath, ...given] = opts.positional;
  const tests = given.length ? given : await findTests(modulePath);
  if (!tests.length) { console.error(`no tests import ${basename(modulePath)}`); return 2; }
  try {
    const r = await runMutants({ modulePath, tests, timeoutMs: opts.timeoutMs, jobs: opts.jobs });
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
