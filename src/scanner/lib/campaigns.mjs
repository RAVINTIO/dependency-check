// Finds code files that copy a known malware campaign (ADR-0108).
// A campaign changes names, hosts, and literals between copies. Its token sequence stays the same.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { tokenize } from './js-fold.mjs';

/** The fewest tokens a file needs for a shape, so a trivial file never matches. */
export const MIN_SHAPE_TOKENS = 30;

/** The marker that replaces each string, template, and number token. */
const LITERAL = '\u0000';

/**
 * Returns the sha256 hex of the file's token sequence with literals masked, or null under MIN_SHAPE_TOKENS.
 * Comments and white space drop out in the tokenizer.
 * @param {string} text
 * @returns {string | null}
 */
export function codeShape(text) {
  const tokens = tokenize(text);
  if (tokens.length < MIN_SHAPE_TOKENS) return null;
  const parts = tokens.map((t) => (t.type === 'str' || t.type === 'tpl' || t.type === 'num' ? LITERAL : t.value));
  return createHash('sha256').update(parts.join('\n')).digest('hex');
}

/**
 * @typedef {{ shape: string, campaign: string, source: string }} CampaignSeed
 */

/** @type {CampaignSeed[]} */
export const CAMPAIGN_SEEDS = JSON.parse(readFileSync(new URL('./campaigns.json', import.meta.url), 'utf8')).seeds;

const BY_SHAPE = new Map(CAMPAIGN_SEEDS.map((seed) => [seed.shape, seed.campaign]));

/**
 * Returns the campaign name whose seeded shape the file copies, or null.
 * @param {string} text
 * @returns {string | null}
 */
export function campaignOf(text) {
  const shape = codeShape(text);
  return shape === null ? null : BY_SHAPE.get(shape) ?? null;
}
