// Reads `gradle/verification-metadata.xml` into SHA-256 hashes for `gradle.lockfile` records (ADR-0059).
// Each component's `.jar` and `.aar` artifacts give its hash. PGP entries and other artifacts give none.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The companion path, from the folder of `gradle.lockfile`. */
export const VERIFICATION_FILE = 'gradle/verification-metadata.xml';
/** The largest verification file the reader takes, in characters. */
export const MAX_VERIFICATION_CHARS = 10_000_000;

const ROOT = /<verification-metadata\b/;
const COMPONENT = /<component\s([^>]*)>([\s\S]*?)<\/component>/g;
const ARTIFACT = /<artifact\s+name="([^"]*)"[^>]*>([\s\S]*?)<\/artifact>/g;
const SHA256 = /<sha256\s+value="([0-9a-fA-F]{64})"/g;
const BINARY = /\.(jar|aar)$/i;

/**
 * Reads one XML attribute from an attribute list, or null.
 * @param {string} attributes
 * @param {string} name
 */
function attribute(attributes, name) {
  const match = new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(attributes);
  return match ? match[1] : null;
}

/**
 * Parses a verification file into a map from `group:artifact@version` to an SRI string.
 * @param {string} text
 * @returns {Map<string, string>}
 */
export function readVerificationMetadata(text) {
  if (text.length > MAX_VERIFICATION_CHARS) throw new LockfileError('file is larger than 10 MB');
  if (!ROOT.test(text)) throw new LockfileError('no verification-metadata element');
  /** @type {Map<string, string>} */
  const hashes = new Map();
  for (const [, attributes, body] of text.matchAll(COMPONENT)) {
    const group = attribute(attributes, 'group');
    const name = attribute(attributes, 'name');
    const version = attribute(attributes, 'version');
    if (!group || !name || !version) continue;
    const tokens = new Set();
    for (const [, file, inner] of body.matchAll(ARTIFACT)) {
      if (!BINARY.test(file)) continue;
      for (const [, hex] of inner.matchAll(SHA256)) tokens.add(`sha256-${Buffer.from(hex, 'hex').toString('base64')}`);
    }
    if (tokens.size) hashes.set(`${group}:${name}@${version}`, [...tokens].join(' '));
  }
  return hashes;
}
