// Reads `Gemfile.lock` into gem records (ADR-0033).
// Platform copies of one gem version merge. `PATH` gems give no record, and their dependencies read direct.
// Errors name the line only, and never quote the input text.

import { LockfileError } from './lockfile.mjs';
import { sriOf } from './python-lock.mjs';

/** A spec line: a gem name, then its version with an optional platform. */
const SPEC = /^([A-Za-z0-9][A-Za-z0-9._-]*) \(([0-9][A-Za-z0-9._-]*)\)$/;

/** A dependency line: a gem name, an optional `!`, then an optional constraint. */
const DEPENDENCY = /^([A-Za-z0-9][A-Za-z0-9._-]*)!?(?: \([^)]*\))?$/;

/** A checksum line: a gem name and version, then its digests. */
const CHECKSUM = /^([A-Za-z0-9][A-Za-z0-9._-]*) \(([0-9][A-Za-z0-9._-]*)\)((?: [a-z0-9]+=[0-9a-fA-F]+,?)*)$/;

/**
 * Splits `1.19.6-x86_64-linux` into its version. RubyGems versions hold no `-`.
 * @param {string} text
 */
const versionOf = (text) => text.split('-')[0];

/**
 * Parses a `Gemfile.lock` file.
 * @param {string} text
 */
export function parseGemfileLock(text) {
  /** @type {Map<string, { name: string, version: string, resolved: string | null, deps: Set<string>, hashes: string[] }>} */
  const gems = new Map();
  const direct = new Set();
  /** @type {string | null} */
  let section = null;
  /** @type {string | null} */
  let remote = null;
  /** @type {string | null} */
  let revision = null;
  /** @type {{ deps: Set<string> } | null} */
  let current = null;

  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    if (!raw.trim()) return;
    if (!raw.startsWith(' ')) {
      section = raw.trim();
      remote = null;
      revision = null;
      current = null;
      return;
    }
    const indent = raw.length - raw.trimStart().length;
    const body = raw.trim();
    if (section === 'GEM' || section === 'GIT' || section === 'PATH') {
      if (indent === 2) {
        if (body.startsWith('remote: ')) remote = body.slice(8);
        else if (body.startsWith('revision: ')) revision = body.slice(10);
        return;
      }
      if (indent === 4) {
        const match = SPEC.exec(body);
        if (!match) throw new LockfileError(`Gemfile.lock line ${line}: spec line is not valid`);
        if (section === 'PATH') {
          current = { deps: direct };
          return;
        }
        const version = versionOf(match[2]);
        const key = `${match[1]}@${version}`;
        let gem = gems.get(key);
        if (!gem) {
          const resolved = section === 'GIT' && remote ? `git+${remote}${revision ? `#${revision}` : ''}` : remote;
          gem = { name: match[1], version, resolved, deps: new Set(), hashes: [] };
          gems.set(key, gem);
        }
        current = gem;
        return;
      }
      if (indent === 6 && current) {
        const match = DEPENDENCY.exec(body);
        if (!match) throw new LockfileError(`Gemfile.lock line ${line}: dependency line is not valid`);
        current.deps.add(match[1]);
      }
      return;
    }
    if (section === 'DEPENDENCIES') {
      const match = DEPENDENCY.exec(body);
      if (!match) throw new LockfileError(`Gemfile.lock line ${line}: dependency line is not valid`);
      direct.add(match[1]);
    } else if (section === 'CHECKSUMS') {
      const match = CHECKSUM.exec(body);
      if (!match) throw new LockfileError(`Gemfile.lock line ${line}: checksum line is not valid`);
      const gem = gems.get(`${match[1]}@${versionOf(match[2])}`);
      if (gem) gem.hashes.push(...match[3].trim().split(/[ ,]+/).filter(Boolean).map((d) => d.replace('=', ':')));
    }
  });

  /** @type {Map<string, typeof gems extends Map<string, infer V> ? V[] : never>} */
  const byName = new Map();
  for (const gem of gems.values()) byName.set(gem.name, [...(byName.get(gem.name) ?? []), gem]);
  /** @type {Map<object, number>} */
  const depth = new Map();
  let level = [...direct].flatMap((name) => byName.get(name) ?? []);
  for (let d = 1; level.length; d += 1) {
    const next = [];
    for (const gem of level) {
      if (depth.has(gem)) continue;
      depth.set(gem, d);
      for (const dep of gem.deps) next.push(...(byName.get(dep) ?? []));
    }
    level = next;
  }

  const packages = [...gems.values()].map((gem) => {
    const isDirect = direct.has(gem.name);
    return {
      name: gem.name,
      version: gem.version,
      path: `${gem.name}@${gem.version}`,
      integrity: sriOf(gem.hashes),
      license: null,
      resolved: gem.resolved,
      direct: isDirect,
      dev: false,
      inBundle: false,
      depth: isDirect ? 1 : (depth.get(gem) ?? 2),
    };
  });
  return { packages, rootDependencies: [...new Set(packages.filter((p) => p.direct).map((p) => p.name))] };
}
