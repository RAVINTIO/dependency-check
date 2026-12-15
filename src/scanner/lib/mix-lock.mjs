// Reads `mix.lock` into Elixir package records (ADR-0041).
// The reader handles the one-line entries that Mix writes. Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The note each Mix lockfile entry carries. */
export const MIX_NOTE = 'mix.lock marks no direct dependency, so no package reads direct';

const ENTRY = /^\s*"([^"]+)":\s*\{:([a-z_]+),\s*(.*)\},?\s*$/;
const HEX = /^:"?([A-Za-z0-9_]+)"?,\s*"([^"]+)",/;
const OUTER_HASH = /,\s*"[^"]*",\s*"([0-9a-f]{64})"\s*$/i;
const REPO = /,\s*"([^"]+)"(?:,\s*"[0-9a-f]{64}")?\s*$/i;
const GIT = /^"([^"]+)",\s*"([0-9a-f]{40})"/i;

/**
 * Parses a `mix.lock` file.
 * @param {string} text
 */
export function parseMixLock(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  const head = (lines[0] ?? '').trim();
  if (!head.startsWith('%{')) throw new LockfileError('mix.lock is not a Mix map');
  /** @type {Map<string, any>} */
  const byKey = new Map();
  const body = head === '%{}' ? [] : lines.slice(1);
  if (head !== '%{}' && head !== '%{') throw new LockfileError('mix.lock holds an entry on its first line');
  for (const [index, line] of body.entries()) {
    if (line.trim() === '}' && index === body.length - 1) break;
    const entry = ENTRY.exec(line);
    if (!entry) throw new LockfileError('mix.lock holds a line that is not a one-line entry');
    const [, key, kind, rest] = entry;
    let record;
    if (kind === 'hex') {
      const hex = HEX.exec(rest);
      if (!hex) throw new LockfileError('mix.lock holds a Hex entry with no name or version');
      const outer = OUTER_HASH.exec(rest);
      // A repo other than `hexpm` is a private registry, so the record names it (ADR-0066).
      const repo = REPO.exec(rest)?.[1] ?? 'hexpm';
      const resolved = repo === 'hexpm' ? null : `hex:${repo}/${hex[1]}@${hex[2]}`;
      record = { name: hex[1], version: hex[2], integrity: outer ? `sha256-${Buffer.from(outer[1], 'hex').toString('base64')}` : null, resolved };
    } else if (kind === 'git') {
      const git = GIT.exec(rest);
      if (!git) throw new LockfileError('mix.lock holds a git entry with no URL or commit');
      record = { name: key, version: git[2].toLowerCase(), integrity: null, resolved: `git+${git[1]}#${git[2].toLowerCase()}` };
    } else {
      throw new LockfileError('mix.lock holds an entry of an unknown kind');
    }
    const id = `${record.name}@${record.version}`;
    if (!byKey.has(id)) byKey.set(id, { ...record, path: id, license: null, direct: false, dev: false, inBundle: false, depth: 2 });
  }
  if (head === '%{' && body.at(-1)?.trim() !== '}') throw new LockfileError('mix.lock has no closing brace');
  return { packages: [...byKey.values()], rootDependencies: [], note: MIX_NOTE };
}
