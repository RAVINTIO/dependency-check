/**
 * Loads and checks the mutation runner config, and expands its module globs under `src/`.
 * The config is untrusted JSON, so only known keys pass.
 */
import { glob, readFile, realpath, stat } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { isAbsolute, sep } from 'node:path';

/**
 * @typedef {{ mutate: string[], tests: Record<string, string[]>, mutators: string[] | undefined,
 *   excludeMutators: string[], thresholds: { high: number, low: number, break: number | null },
 *   timeoutMs: number, jobs: number, incremental: boolean, reporters: string[], reportDir: string }} Config
 */

/** @type {Readonly<Config>} */
export const DEFAULTS = Object.freeze({
  mutate: [], tests: {}, mutators: undefined, excludeMutators: [], thresholds: { high: 80, low: 60, break: null },
  timeoutMs: 60000, jobs: availableParallelism(), incremental: false, reporters: ['text'], reportDir: 'reports/mutation',
});

const REPORTERS = ['text', 'json', 'html'];

const isObject = (/** @type {unknown} */ v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const strings = (/** @type {unknown} */ v) => Array.isArray(v) && v.every((x) => typeof x === 'string');
const positiveInt = (/** @type {unknown} */ v) => Number.isInteger(v) && /** @type {number} */ (v) > 0;
const percent = (/** @type {unknown} */ v) => typeof v === 'number' && v >= 0 && v <= 100;

/**
 * Checks the thresholds object and returns it merged with the defaults.
 * @param {unknown} t @param {string[]} problems
 */
function thresholds(t, problems) {
  const out = { ...DEFAULTS.thresholds };
  if (!isObject(t)) { problems.push('thresholds must be an object'); return out; }
  const o = /** @type {Record<string, unknown>} */ (t);
  for (const k of Object.keys(o)) if (!Object.hasOwn(out, k)) problems.push(`unknown key thresholds.${k}`);
  for (const k of /** @type {const} */ (['high', 'low'])) {
    if (!Object.hasOwn(o, k)) continue;
    if (percent(o[k])) out[k] = /** @type {number} */ (o[k]); else problems.push(`thresholds.${k} must be a number from 0 to 100`);
  }
  if (Object.hasOwn(o, 'break')) {
    if (o.break === null || percent(o.break)) out.break = /** @type {number | null} */ (o.break);
    else problems.push('thresholds.break must be a number from 0 to 100, or null');
  }
  if (out.high < out.low) problems.push('thresholds.high must not be below thresholds.low');
  return out;
}

/** @type {Record<string, [(v: unknown) => boolean, string]>} */
const CHECKS = {
  mutate: [(v) => strings(v) && /** @type {string[]} */ (v).length > 0, 'mutate must be a non-empty array of strings'],
  tests: [(v) => isObject(v) && Object.values(/** @type {object} */ (v)).every(strings), 'tests must map module paths to arrays of strings'],
  mutators: [strings, 'mutators must be an array of strings'],
  excludeMutators: [strings, 'excludeMutators must be an array of strings'],
  timeoutMs: [positiveInt, 'timeoutMs must be a positive integer'],
  jobs: [positiveInt, 'jobs must be a positive integer'],
  incremental: [(v) => typeof v === 'boolean', 'incremental must be true or false'],
  reporters: [(v) => strings(v) && /** @type {string[]} */ (v).every((r) => REPORTERS.includes(r)), 'reporters must hold only text, json, and html'],
  reportDir: [(v) => typeof v === 'string' && v.length > 0, 'reportDir must be a non-empty string'],
};

/**
 * Parses config text. Throws one Error that lists every problem.
 * @param {string} text @returns {Config}
 */
export function parseConfig(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('config is not valid JSON'); }
  if (!isObject(data)) throw new Error('config must be a JSON object');
  /** @type {string[]} */
  const problems = [];
  /** @type {Config} */
  const out = { ...DEFAULTS, thresholds: { ...DEFAULTS.thresholds } };
  if (!Object.hasOwn(data, 'mutate')) problems.push(CHECKS.mutate[1]);
  for (const [k, v] of Object.entries(data)) {
    if (k === 'thresholds') out.thresholds = thresholds(v, problems);
    else if (!Object.hasOwn(CHECKS, k)) problems.push(`unknown key ${k}`);
    else if (!CHECKS[k][0](v)) problems.push(CHECKS[k][1]);
    else /** @type {Record<string, unknown>} */ (out)[k] = v;
  }
  if (problems.length) throw new Error(problems.join('; '));
  return out;
}

/**
 * Reads and parses a config file.
 * @param {string} file @returns {Promise<Config>}
 */
export async function loadConfig(file) {
  let text;
  try { text = await readFile(file, 'utf8'); } catch { throw new Error(`cannot read config ${file}`); }
  return parseConfig(text);
}

/**
 * Whether a pattern stays under `src/`: relative, inside it, and with no `..` part.
 * @param {string} p
 */
const underSrc = (p) => !isAbsolute(p) && p.startsWith('src/') && !p.split('/').includes('..');

/**
 * Expands module paths and globs, relative to root, into sorted unique files under `src/`.
 * A literal path must name a file. A glob may match nothing.
 * @param {string} root @param {string[]} patterns @returns {Promise<string[]>}
 */
export async function expandModules(root, patterns) {
  /** @type {Set<string>} */
  const out = new Set();
  for (const p of patterns) {
    if (!underSrc(p)) throw new Error(`${p} must stay under src/`);
    if (!/[*?[{]/.test(p)) {
      const st = await stat(`${root}/${p}`).catch(() => undefined);
      if (!st?.isFile()) throw new Error(`${p} matches no file`);
      out.add(p);
      continue;
    }
    for await (const m of glob(p, { cwd: root })) {
      const rel = m.split('\\').join('/');
      if (/\.(m?js)$/.test(rel) && underSrc(rel)) out.add(rel);
    }
  }
  const files = [...out].sort();
  const real = await realpath(`${root}/src`);
  for (const f of files) {
    const at = await realpath(`${root}/${f}`);
    if (at !== `${real}${sep}${f.slice(4).split('/').join(sep)}`) throw new Error(`${f} goes through a symbolic link`);
  }
  return files;
}
