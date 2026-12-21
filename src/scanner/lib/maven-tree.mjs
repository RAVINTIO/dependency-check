// Resolves `pom.xml` projects with the Maven resolver and reads its tree (ADR-0037).
// The resolver runs only when the person asks for it, as Maven can run build extensions from the repo.
// Errors name the line only, and never quote the input text.

import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { hashMavenJars, MAVEN_REPO, readHashLines } from './jar-hashes.mjs';
import { LockfileError } from './lockfile.mjs';

/** The dependency plugin goal, pinned so a scan never takes a newer plugin unasked. */
export const TREE_GOAL = 'org.apache.maven.plugins:maven-dependency-plugin:3.8.1:tree';

/** The longest a resolver run may take. */
export const RESOLVER_TIMEOUT_MS = 600_000;

/** One coordinate part: a Maven group, artifact, type, classifier, version, or scope. */
const PART = /^[A-Za-z0-9_.+-]+$/;

/** The tree prefix of a line: pipes, branches, and spaces, three characters a level. */
const PREFIX = /^[| +\\-]*/;

/** @param {string} relative */
const isPom = (relative) => relative === 'pom.xml' || relative.endsWith('/pom.xml');

/** @param {string} relative */
const folderOf = (relative) => (relative === 'pom.xml' ? '' : relative.slice(0, -'/pom.xml'.length));

/**
 * Keeps the `pom.xml` paths with no `pom.xml` in a parent folder. The root project resolves the rest.
 * @param {readonly string[]} paths
 * @returns {string[]}
 */
export function rootPoms(paths) {
  const folders = new Set(paths.filter(isPom).map(folderOf));
  return paths.filter((relative) => {
    if (!isPom(relative)) return false;
    const folder = folderOf(relative);
    if (folder === '') return true;
    const parts = folder.split('/');
    // Each parent folder, from the scan root down: '', 'a', 'a/b', ...
    for (let i = 0; i < parts.length; i += 1) {
      if (folders.has(parts.slice(0, i).join('/'))) return false;
    }
    return true;
  });
}

/**
 * Keeps each path that is not a `pom.xml`, and each root `pom.xml`.
 * @param {readonly string[]} paths
 * @returns {string[]}
 */
export function withoutModulePoms(paths) {
  const roots = new Set(rootPoms(paths));
  return paths.filter((relative) => !isPom(relative) || roots.has(relative));
}

/**
 * Splits `group:artifact:type[:classifier]:version[:scope]` into its parts, or null.
 * @param {string} text
 * @param {boolean} withScope
 */
function coordinatesOf(text, withScope) {
  const parts = text.replace(/ \([^)]*\)$/, '').split(':');
  const lengths = withScope ? [5, 6] : [4, 5];
  if (!lengths.includes(parts.length) || !parts.every((part) => PART.test(part))) return null;
  const scope = withScope ? /** @type {string} */ (parts.pop()) : null;
  return { name: `${parts[0]}:${parts[1]}`, version: /** @type {string} */ (parts.at(-1)), scope };
}

/**
 * Parses the text the dependency plugin `tree` goal writes, one tree per module.
 * @param {string} input The tree text, with any hash lines (ADR-0065).
 */
export function parseMavenTree(input) {
  let text;
  /** @type {Map<string, string>} */
  let hashes;
  try {
    ({ text, hashes } = readHashLines(input));
  } catch {
    throw new LockfileError('Maven tree holds a hash line that is not valid');
  }
  /** @type {{ name: string, version: string, depth: number, dev: boolean }[]} */
  const lines = [];
  /** @type {Set<string>} */
  const modules = new Set();
  let inTree = false;
  text.split(/\r?\n/).forEach((raw, index) => {
    if (!raw.trim()) return;
    const prefix = /** @type {RegExpExecArray} */ (PREFIX.exec(raw))[0];
    const fail = () => new LockfileError(`Maven tree line ${index + 1}: tree line is not valid`);
    if (prefix === '') {
      const root = coordinatesOf(raw.trim(), false);
      if (!root) throw fail();
      modules.add(root.name);
      inTree = true;
      return;
    }
    const child = coordinatesOf(raw.slice(prefix.length).trim(), true);
    if (!inTree || !child || prefix.length % 3 !== 0) throw fail();
    lines.push({ name: child.name, version: child.version, depth: prefix.length / 3, dev: child.scope === 'test' });
  });

  /** @type {Map<string, { name: string, version: string, depth: number, dev: boolean }>} */
  const byKey = new Map();
  for (const line of lines) {
    if (modules.has(line.name)) continue;
    const key = `${line.name}@${line.version}`;
    const known = byKey.get(key);
    if (!known) byKey.set(key, { ...line });
    else {
      known.depth = Math.min(known.depth, line.depth);
      known.dev = known.dev && line.dev;
    }
  }
  const packages = [...byKey.values()].map((pkg) => ({
    name: pkg.name,
    version: pkg.version,
    path: `${pkg.name}@${pkg.version}`,
    integrity: hashes.get(`${pkg.name}@${pkg.version}`) ?? null,
    license: null,
    resolved: null,
    direct: pkg.depth === 1,
    dev: pkg.dev,
    inBundle: false,
    depth: pkg.depth,
  }));
  return { packages, rootDependencies: [...new Set(packages.filter((p) => p.direct && !p.dev).map((p) => p.name))] };
}

/**
 * @typedef {(folder: string) => Promise<{ text: string | null, reason?: string }>} MavenResolver
 */

/**
 * Creates a resolver that runs the `tree` goal in a project folder through `execFile`, with no shell.
 * @param {{ command?: string, timeoutMs?: number, repo?: string }} [options] `repo` names the Maven local repo whose jars the resolver hashes.
 * @returns {MavenResolver}
 */
export function createMavenResolver({ command = 'mvn', timeoutMs = RESOLVER_TIMEOUT_MS, repo = MAVEN_REPO } = {}) {
  return async (folder) => {
    const scratch = await mkdtemp(path.join(tmpdir(), 'dependency-check-maven-'));
    const output = path.join(scratch, 'tree.txt');
    try {
      const failure = await new Promise((resolve) => {
        execFile(
          command,
          ['-B', '-q', TREE_GOAL, `-DoutputFile=${output}`, '-DappendOutput=true'],
          { cwd: folder, timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, windowsHide: true },
          (error) => resolve(error),
        );
      });
      if (failure) {
        const { code, killed } = /** @type {NodeJS.ErrnoException & { killed?: boolean }} */ (failure);
        if (code === 'ENOENT') return { text: null, reason: `Maven resolver not found: ${command} is not on PATH` };
        if (killed) return { text: null, reason: `Maven resolver passed its ${timeoutMs / 1000}-second limit` };
        return { text: null, reason: `Maven resolver failed: exit ${typeof code === 'number' ? code : 'unknown'}` };
      }
      try {
        const text = await readFile(output, 'utf8');
        // ADR-0065: each jar in the local repo adds a hash line. A tree that does not parse gets none.
        /** @type {ReturnType<typeof parseMavenTree>['packages']} */
        let packages = [];
        try {
          packages = parseMavenTree(text).packages;
        } catch {
          packages = [];
        }
        return { text: `${text}${text.endsWith('\n') ? '' : '\n'}${await hashMavenJars(packages, { repo })}` };
      } catch {
        return { text: null, reason: 'Maven resolver wrote no tree' };
      }
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  };
}
