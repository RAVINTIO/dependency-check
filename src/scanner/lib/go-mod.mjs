// Reads `go.mod` and `go.sum` into Go module records (ADR-0031).
// Each `require` line gives one module. `replace` applies. The toolchain gives a `stdlib` record.
// Errors name the line only, and never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The name OSV gives the Go standard library. */
export const STDLIB = 'stdlib';

/** The directives that give no module record. */
const OTHER_DIRECTIVES = new Set(['module', 'go', 'toolchain', 'exclude', 'retract', 'godebug', 'tool', 'ignore']);

/** A module path, bare or quoted, then a version. */
const MODULE_VERSION = /^("[^"\s]+"|[^\s"]+)\s+(v[0-9][^\s]*)$/;

/** A replace line: the old path with an optional version, then the new path with an optional version. */
const REPLACE = /^("[^"\s]+"|[^\s"]+)(?:\s+(v[0-9][^\s]*))?\s+=>\s+("[^"\s]+"|[^\s"]+)(?:\s+(v[0-9][^\s]*))?$/;

/** A Go version in a `go` or `toolchain` directive. */
const GO_VERSION = /^(?:go)?([0-9]+\.[0-9]+(?:\.[0-9]+)?(?:[a-z]+[0-9]*)?)$/;

/** @param {string} text */
const unquote = (text) => (text.startsWith('"') ? text.slice(1, -1) : text);

/**
 * Reads the module hashes of a `go.sum` file. The `/go.mod` lines are left out.
 * @param {string} text
 * @returns {Map<string, string>} Maps `path@version` to its `h1:` hash.
 */
export function readGoSum(text) {
  /** @type {Map<string, string>} */
  const hashes = new Map();
  for (const line of text.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length !== 3 || parts[1].endsWith('/go.mod') || !parts[2].startsWith('h1:')) continue;
    hashes.set(`${parts[0]}@${parts[1]}`, parts[2]);
  }
  return hashes;
}

/**
 * Splits `go.mod` into directive lines. A block expands into one line per entry.
 * @param {string} text
 * @returns {{ verb: string, rest: string, line: number }[]}
 */
function directives(text) {
  const lines = text.split(/\r?\n/);
  /** @type {{ verb: string, rest: string, line: number }[]} */
  const out = [];
  /** @type {{ verb: string, line: number } | null} */
  let block = null;
  lines.forEach((raw, index) => {
    const line = index + 1;
    const code = raw.replace(/\/\/.*$/, '').trim();
    const comment = /\/\/(.*)$/.exec(raw)?.[1] ?? '';
    if (!code) return;
    if (block) {
      if (code === ')') block = null;
      else out.push({ verb: block.verb, rest: code + (/^\s*indirect\b/.test(comment) ? ' //indirect' : ''), line });
      return;
    }
    const match = /^([a-z]+)\s*(.*)$/.exec(code);
    if (!match) throw new LockfileError(`go.mod line ${line}: directive is not supported`);
    if (match[2] === '(') {
      block = { verb: match[1], line };
      return;
    }
    out.push({ verb: match[1], rest: match[2] + (/^\s*indirect\b/.test(comment) ? ' //indirect' : ''), line });
  });
  const open = /** @type {{ verb: string, line: number } | null} */ (block);
  if (open) throw new LockfileError(`go.mod line ${open.line}: unclosed block`);
  return out;
}

/**
 * Parses a `go.mod` file, with hashes from its `go.sum`.
 * @param {string} text
 * @param {Map<string, string> | null} sums
 */
export function parseGoMod(text, sums) {
  /** @type {{ path: string, version: string, direct: boolean }[]} */
  const requires = [];
  /** @type {Map<string, { path: string | null, version: string | null }>} */
  const replaces = new Map();
  let goVersion = null;
  let toolchain = null;
  for (const { verb, rest, line } of directives(text)) {
    const indirect = rest.endsWith(' //indirect');
    const body = indirect ? rest.slice(0, -' //indirect'.length).trim() : rest;
    if (verb === 'require') {
      const match = MODULE_VERSION.exec(body);
      if (!match) throw new LockfileError(`go.mod line ${line}: require line is not valid`);
      requires.push({ path: unquote(match[1]), version: match[2], direct: !indirect });
    } else if (verb === 'replace') {
      const match = REPLACE.exec(body);
      if (!match) throw new LockfileError(`go.mod line ${line}: replace line is not valid`);
      const target = unquote(match[3]);
      const local = target.startsWith('./') || target.startsWith('../') || target.startsWith('/');
      const value = local ? { path: null, version: null } : { path: target, version: match[4] ?? null };
      if (!local && !value.version) throw new LockfileError(`go.mod line ${line}: replace line is not valid`);
      replaces.set(match[2] ? `${unquote(match[1])}@${match[2]}` : unquote(match[1]), value);
    } else if (verb === 'go' || verb === 'toolchain') {
      const match = GO_VERSION.exec(body);
      if (!match) throw new LockfileError(`go.mod line ${line}: ${verb} line is not valid`);
      if (verb === 'go') goVersion = match[1];
      else toolchain = match[1];
    } else if (!OTHER_DIRECTIVES.has(verb)) {
      throw new LockfileError(`go.mod line ${line}: directive is not supported`);
    }
  }

  /** @type {Map<string, any>} */
  const records = new Map();
  const stdlib = toolchain ?? goVersion;
  if (stdlib) records.set(STDLIB, record(STDLIB, `v${stdlib}`, true, null));
  for (const req of requires) {
    const swap = replaces.get(`${req.path}@${req.version}`) ?? replaces.get(req.path);
    if (swap && swap.path === null) continue;
    const path = swap?.path ?? req.path;
    const version = swap?.version ?? req.version;
    const key = `${path}@${version}`;
    const existing = records.get(key);
    if (existing) {
      existing.direct ||= req.direct;
      existing.depth = existing.direct ? 1 : 2;
      continue;
    }
    records.set(key, record(path, version, req.direct, sums?.get(key) ?? null));
  }
  const packages = [...records.values()];
  return { packages, rootDependencies: packages.filter((p) => p.direct && p.name !== STDLIB).map((p) => p.name) };
}

/**
 * Builds one Go record.
 * @param {string} name
 * @param {string} version
 * @param {boolean} direct
 * @param {string | null} integrity
 */
function record(name, version, direct, integrity) {
  return {
    name,
    version,
    path: `${name}@${version}`,
    integrity,
    license: null,
    resolved: null,
    direct,
    dev: false,
    inBundle: false,
    depth: direct ? 1 : 2,
  };
}
