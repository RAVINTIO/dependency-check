// SPDX licence expressions: a small parser, the approved and review lists, and tiers (REQ-054, ADR-0023).
// The scanner keeps zero dependencies (ADR-0002), so this reads the part of the grammar that npm uses.

/** Licence text longer than this is not kept. */
export const MAX_LICENCE_CHARS = 256;
/** A deeper bracket nest does not parse. */
const MAX_DEPTH = 32;

/** Permissive licences that pass with no finding. */
export const APPROVED_LICENCES = Object.freeze([
  '0BSD',
  'AFL-2.1',
  'AFL-3.0',
  'Apache-2.0',
  'Artistic-2.0',
  'BlueOak-1.0.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'BSD-3-Clause-Clear',
  'BSL-1.0',
  'CC-BY-3.0',
  'CC-BY-4.0',
  'CC0-1.0',
  'ISC',
  'MIT',
  'MIT-0',
  'OFL-1.1',
  'PSF-2.0',
  'Python-2.0',
  'Unicode-3.0',
  'Unicode-DFS-2016',
  'Unlicense',
  'W3C',
  'WTFPL',
  'X11',
  'Zlib',
]);

/** Weak copyleft licences that ask for a review of how the code links. */
export const REVIEW_LICENCES = Object.freeze([
  'CC-BY-SA-3.0',
  'CC-BY-SA-4.0',
  'CDDL-1.0',
  'CDDL-1.1',
  'EPL-1.0',
  'EPL-2.0',
  'LGPL-2.0-only',
  'LGPL-2.0-or-later',
  'LGPL-2.1-only',
  'LGPL-2.1-or-later',
  'LGPL-3.0-only',
  'LGPL-3.0-or-later',
  'MPL-1.1',
  'MPL-2.0',
]);

/** @typedef {'approved' | 'review' | 'other'} Tier */
/** @typedef {{ id: string } | { op: 'AND' | 'OR', left: LicenceTree, right: LicenceTree }} LicenceTree */

const RANK = { approved: 0, review: 1, other: 2 };
const TIERS = /** @type {Tier[]} */ (['approved', 'review', 'other']);
const ID = /^[A-Za-z0-9][A-Za-z0-9.-]*\+?$/;
const PRINTABLE = /^[\x20-\x7e]+$/;

/** The longest licence id that `isLicenceId` accepts. */
export const MAX_LICENCE_ID_CHARS = 64;

/**
 * Tells whether the text is one licence id, such as `MIT` or `GPL-2.0+`.
 * @param {string} text
 * @returns {boolean}
 */
export const isLicenceId = (text) => text.length <= MAX_LICENCE_ID_CHARS && ID.test(text);

/**
 * Returns a licence id without its `+`, `-only`, or `-or-later` suffix, in lower case.
 * @param {string} id
 */
const baseId = (id) => id.replace(/\+$/, '').replace(/-(?:only|or-later)$/i, '').toLowerCase();

const approved = new Set(APPROVED_LICENCES.map(baseId));
const review = new Set(REVIEW_LICENCES.map(baseId));

/**
 * Keeps licence text that is printable and 256 characters at most. A legacy `{ type }` object gives its type.
 * @param {unknown} value
 * @returns {string | null}
 */
export function cleanLicence(value) {
  const raw =
    typeof value === 'string'
      ? value
      : typeof value === 'object' && value !== null && !Array.isArray(value)
        ? /** @type {Record<string, unknown>} */ (value).type
        : undefined;
  if (typeof raw !== 'string') return null;
  const text = raw.replace(/^ +| +$/g, '');
  if (text === '' || text.length > MAX_LICENCE_CHARS || !PRINTABLE.test(text)) return null;
  return text;
}

/**
 * Parses an SPDX expression into a tree. Returns null if the text does not parse.
 * @param {string} text
 * @returns {LicenceTree | null}
 */
export function parseLicence(text) {
  if (typeof text !== 'string') return null;
  const tokens = text.replace(/[()]/g, ' $& ').trim().split(/\s+/).filter(Boolean);
  let at = 0;
  const peek = () => tokens[at];
  const isWord = (/** @type {unknown} */ token, /** @type {string} */ word) => typeof token === 'string' && token.toUpperCase() === word;

  /**
   * @param {number} depth
   * @returns {LicenceTree | null}
   */
  function expression(depth) {
    let left = term(depth);
    while (left !== null && isWord(peek(), 'OR')) {
      at += 1;
      const right = term(depth);
      left = right === null ? null : { op: 'OR', left, right };
    }
    return left;
  }

  /**
   * @param {number} depth
   * @returns {LicenceTree | null}
   */
  function term(depth) {
    let left = factor(depth);
    while (left !== null && isWord(peek(), 'AND')) {
      at += 1;
      const right = factor(depth);
      left = right === null ? null : { op: 'AND', left, right };
    }
    return left;
  }

  /**
   * @param {number} depth
   * @returns {LicenceTree | null}
   */
  function factor(depth) {
    const token = peek();
    if (token === '(') {
      if (depth >= MAX_DEPTH) return null;
      at += 1;
      const inner = expression(depth + 1);
      if (inner === null || peek() !== ')') return null;
      at += 1;
      return inner;
    }
    if (token === undefined || token === ')' || ['AND', 'OR', 'WITH'].some((word) => isWord(token, word))) return null;
    if (!ID.test(token)) return null;
    at += 1;
    if (isWord(peek(), 'WITH')) {
      at += 1;
      const exception = peek();
      if (exception === undefined || !ID.test(exception) || ['AND', 'OR', 'WITH'].some((word) => isWord(exception, word))) {
        return null;
      }
      at += 1;
    }
    return { id: token };
  }

  const tree = expression(0);
  return tree !== null && at === tokens.length ? tree : null;
}

/**
 * Returns the tier of a parsed expression. OR takes the best branch, and AND takes the worst part.
 * @param {LicenceTree} tree
 * @param {readonly string[]} [extra] More approved ids for this run.
 * @returns {Tier}
 */
export function licenceTier(tree, extra = []) {
  const allowed = new Set(extra.map(baseId));
  /** @param {LicenceTree} node @returns {number} */
  const rank = (node) => {
    if ('id' in node) {
      const id = baseId(node.id);
      if (approved.has(id) || allowed.has(id)) return RANK.approved;
      return review.has(id) ? RANK.review : RANK.other;
    }
    const left = rank(node.left);
    const right = rank(node.right);
    return node.op === 'OR' ? Math.min(left, right) : Math.max(left, right);
  };
  return TIERS[rank(tree)];
}
