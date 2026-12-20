// Resolves `build.sbt` projects with sbt and reads the runtime classpath it prints (ADR-0063).
// The resolver runs only when the person asks for it, as sbt runs build code and plugins from the repo.

import { execFile } from 'node:child_process';

import { hashSbtJars, readHashLines } from './jar-hashes.mjs';
import { LockfileError } from './lockfile.mjs';

/** The reason a root `build.sbt` records when the scan runs without `--sbt`. */
export const SBT_OFF = 'build.sbt needs the sbt resolver: pass --sbt to run it';

/** The note on each resolved `build.sbt`, as the classpath marks no direct dependency. */
export const SBT_RESOLVED_NOTE = 'the sbt classpath marks no direct dependency, so no package reads direct';

/** The longest an sbt run may take. */
export const SBT_TIMEOUT_MS = 600_000;

/** The largest sbt output the resolver keeps, in bytes. */
export const MAX_SBT_OUTPUT = 16 * 1024 * 1024;

/** The sbt task that prints the runtime classpath. */
export const CLASSPATH_TASK = 'export Runtime/fullClasspath';

/** The rest of one jar path after `maven2/` in the Coursier cache layout: `{group path}/{artifact}/{version}/{artifact}-{version}[-classifier].jar`. */
const JAR = /^((?:[A-Za-z0-9_.-]+[\\/])+)([A-Za-z0-9_.-]+)[\\/]([A-Za-z0-9_.+-]+)[\\/]\2-\3(?:-[A-Za-z0-9_.-]+)?\.jar$/;

/** The `maven2` folder that starts the Coursier layout inside one classpath entry. */
const MAVEN2 = /(?:^|[\\/])maven2[\\/]/;

/** Splits classpath entries on `:`, `;`, whitespace, and quotes. A Windows drive letter (`C:\`) splits off as its own entry, which holds no `maven2` folder. */
const SEPARATOR = /[;:\s"']/;

/** ANSI colour codes, which sbt prints unless colour is off. */
const ANSI = /\x1b\[[0-9;]*m/g;

/** The longest classpath entry the parser reads; longer entries are ignored. */
const MAX_ENTRY = 4096;

/** @param {string} relative */
const isBuild = (relative) => relative === 'build.sbt' || relative.endsWith('/build.sbt');

/** @param {string} relative */
const folderOf = (relative) => relative.slice(0, relative.length - 'build.sbt'.length).replace(/\/$/, '');

/**
 * Keeps each path that is not a `build.sbt`, and each root `build.sbt` with no `build.sbt.lock` beside it.
 * @param {readonly string[]} paths
 * @returns {string[]}
 */
export function withoutModuleBuilds(paths) {
  const set = new Set(paths);
  const folders = new Set(paths.filter(isBuild).map(folderOf));
  return paths.filter((relative) => {
    if (!isBuild(relative)) return true;
    const folder = folderOf(relative);
    if (set.has(folder === '' ? 'build.sbt.lock' : `${folder}/build.sbt.lock`)) return false;
    if (folder === '') return true;
    const parts = folder.split('/');
    for (let i = 0; i < parts.length; i += 1) {
      if (folders.has(parts.slice(0, i).join('/'))) return false;
    }
    return true;
  });
}

/**
 * Reads the Maven records from the text that `export Runtime/fullClasspath` prints.
 * @param {string} text
 */
export function parseSbtClasspath(text) {
  /** @type {Map<string, any>} */
  const byKey = new Map();
  let hashes;
  try {
    ({ hashes } = readHashLines(text));
  } catch {
    throw new LockfileError('sbt output holds a hash line that is not valid');
  }
  for (const raw of text.replace(ANSI, '').split(SEPARATOR)) {
    if (raw.length > MAX_ENTRY) continue;
    const entry = raw.trim();
    const root = MAVEN2.exec(entry);
    const match = root && JAR.exec(entry.slice(root.index + root[0].length));
    if (!match) continue;
    const group = match[1].replace(/[\\/]$/, '').split(/[\\/]/).join('.');
    const name = `${group}:${match[2]}`;
    const version = match[3];
    const key = `${name}@${version}`;
    if (byKey.has(key)) continue;
    byKey.set(key, { name, version, path: key, integrity: hashes.get(key) ?? null, license: null, resolved: null, direct: false, dev: false, inBundle: false, depth: 1 });
  }
  return { packages: [...byKey.values()], rootDependencies: [], note: SBT_RESOLVED_NOTE };
}

/**
 * @typedef {(folder: string) => Promise<{ text: string | null, reason?: string }>} SbtResolver
 */

/**
 * Creates a resolver that runs sbt in a project folder through `execFile`, with no shell.
 * @param {{ command?: string, timeoutMs?: number }} [options]
 * @returns {SbtResolver}
 */
export function createSbtResolver({ command = 'sbt', timeoutMs = SBT_TIMEOUT_MS } = {}) {
  return (folder) =>
    new Promise((resolve) => {
      execFile(
        command,
        ['-batch', '-Dsbt.server.forcestart=false', '-Dsbt.log.noformat=true', CLASSPATH_TASK],
        { cwd: folder, timeout: timeoutMs, maxBuffer: MAX_SBT_OUTPUT, windowsHide: true },
        (error, stdout) => {
          // ADR-0065: each cached jar adds a hash line.
          if (!error) return void hashSbtJars(String(stdout)).then((lines) => resolve({ text: `${stdout}\n${lines}` }));
          const { code, killed } = /** @type {NodeJS.ErrnoException & { killed?: boolean }} */ (error);
          if (code === 'ENOENT') return resolve({ text: null, reason: `sbt resolver not found: ${command} is not on PATH` });
          if (killed) return resolve({ text: null, reason: `sbt resolver passed its ${timeoutMs / 1000}-second limit` });
          return resolve({ text: null, reason: `sbt resolver failed: exit ${typeof code === 'number' ? code : 'unknown'}` });
        },
      );
    });
}
