// Hashes the jars that the Maven and sbt resolvers leave in their local caches (ADR-0065).
// Each jar gets SHA-256 and SHA-1, so Maven Central checksum files can confirm it (ADR-0075).
// It reads only `.jar` files inside a `/maven2/` cache folder or the Maven local repo, and makes no network call.

import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

/** The prefix of each hash line a resolver appends to its output. */
export const HASH_PREFIX = 'dependency-check-sha256';

/** The most jars one resolver run hashes. */
export const MAX_JARS = 5000;

/** The default Maven local repo. */
export const MAVEN_REPO = path.join(homedir(), '.m2', 'repository');

/** One hash line: prefix, `{name}@{version}`, 64 hex characters, and an optional 40-hex SHA-1. */
const LINE = /^dependency-check-sha256 ([A-Za-z0-9_.-]+:[A-Za-z0-9_.-]+)@([A-Za-z0-9_.+-]+) ([0-9a-f]{64})(?: ([0-9a-f]{40}))?$/;

/** One jar path in the Coursier layout, with its group path, artifact, and version. */
const JAR = /(?<=^|[:;\s])([^:;\s]*[\\/]maven2[\\/]((?:[A-Za-z0-9_.-]+[\\/])+?)([A-Za-z0-9_.-]+)[\\/]([A-Za-z0-9_.+-]+)[\\/]\3-\4\.jar)(?=$|[:;\s])/gm;

/** A Maven coordinate part. */
const PART = /^[A-Za-z0-9_.+-]+$/;

/**
 * Hashes one file with SHA-256 and SHA-1 in one read, or gives null when it can't be read.
 * @param {string} file
 * @returns {Promise<string | null>} The two hex digests, split by a space.
 */
function digests(file) {
  return new Promise((resolve) => {
    const sha256 = createHash('sha256');
    const sha1 = createHash('sha1');
    createReadStream(file)
      .on('data', (chunk) => {
        sha256.update(chunk);
        sha1.update(chunk);
      })
      .on('error', () => resolve(null))
      .on('end', () => resolve(`${sha256.digest('hex')} ${sha1.digest('hex')}`));
  });
}

/**
 * Turns hashed entries into hash lines.
 * @param {{ key: string, file: string }[]} entries
 */
async function linesFor(entries) {
  const lines = [];
  for (const { key, file } of entries.slice(0, MAX_JARS)) {
    const hex = await digests(file);
    if (hex) lines.push(`${HASH_PREFIX} ${key} ${hex}\n`);
  }
  return lines.join('');
}

/**
 * Hashes each Coursier jar that sbt printed on its classpath.
 * @param {string} text The sbt output.
 * @returns {Promise<string>} One hash line per jar that exists.
 */
export async function hashSbtJars(text) {
  /** @type {Map<string, { key: string, file: string }>} */
  const byKey = new Map();
  for (const match of text.matchAll(JAR)) {
    const group = match[2].replace(/[\\/]$/, '').split(/[\\/]/).join('.');
    const key = `${group}:${match[3]}@${match[4]}`;
    if (!byKey.has(key)) byKey.set(key, { key, file: match[1] });
  }
  return linesFor([...byKey.values()]);
}

/**
 * Hashes the jar of each Maven record that sits in the local repo.
 * @param {{ name: string, version: string }[]} packages
 * @param {{ repo?: string }} [options]
 * @returns {Promise<string>} One hash line per jar that exists.
 */
export async function hashMavenJars(packages, { repo = MAVEN_REPO } = {}) {
  const entries = [];
  for (const { name, version } of packages) {
    const [group, artifact] = name.split(':');
    if (!group || !artifact || ![...group.split('.'), artifact, version].every((part) => PART.test(part) && part !== '..')) continue;
    entries.push({ key: `${name}@${version}`, file: path.join(repo, ...group.split('.'), artifact, version, `${artifact}-${version}.jar`) });
  }
  return linesFor(entries);
}

/**
 * Splits resolver text into its own lines and the SRI hash of each `{name}@{version}`.
 * @param {string} text
 * @returns {{ text: string, hashes: Map<string, string> }}
 * @throws {Error} If a line starts with the hash prefix but is not a valid hash line.
 */
export function readHashLines(text) {
  /** @type {Map<string, string>} */
  const hashes = new Map();
  const kept = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith(HASH_PREFIX)) {
      kept.push(line);
      continue;
    }
    const match = LINE.exec(line);
    if (!match) throw new Error('hash line is not valid');
    const sri = [`sha256-${Buffer.from(match[3], 'hex').toString('base64')}`];
    if (match[4]) sri.push(`sha1-${Buffer.from(match[4], 'hex').toString('base64')}`);
    hashes.set(`${match[1]}@${match[2]}`, sri.join(' '));
  }
  return { text: kept.join('\n'), hashes };
}
