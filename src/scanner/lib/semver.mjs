// Compares npm versions by the semver order. The scanner uses it to find the fix version.

/**
 * Splits a version into its core parts and its prerelease identifiers, as text.
 * Build metadata and a leading `=` or `v` do not affect the order.
 * @param {string} version
 * @returns {{ core: string[], prerelease: string[] }}
 */
function parseVersion(version) {
  const [withoutBuild] = String(version).trim().replace(/^=?v?/i, '').split('+');
  const dash = withoutBuild.indexOf('-');
  const coreText = dash === -1 ? withoutBuild : withoutBuild.slice(0, dash);
  const prereleaseText = dash === -1 ? '' : withoutBuild.slice(dash + 1);
  // A part reads as its leading digits, and a part with none reads as 0.
  const core = coreText.split('.').map((part) => /^\d*/.exec(part)?.[0] || '0');
  return { core, prerelease: prereleaseText ? prereleaseText.split('.') : [] };
}

/**
 * Compares two digit strings by value, with no limit on their length.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function compareDigits(a, b) {
  const left = a.replace(/^0+/, '');
  const right = b.replace(/^0+/, '');
  if (left.length !== right.length) return left.length < right.length ? -1 : 1;
  return left < right ? -1 : left > right ? 1 : 0;
}

/**
 * Compares two prerelease identifiers. Numbers sort before text.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function compareIdentifiers(a, b) {
  const aNumeric = /^\d+$/.test(a);
  const bNumeric = /^\d+$/.test(b);
  if (aNumeric && bNumeric) return compareDigits(a, b);
  if (aNumeric !== bNumeric) return aNumeric ? -1 : 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Returns -1, 0, or 1 as `a` sorts before, with, or after `b`.
 * Every core part counts, and a missing part reads as 0.
 * @param {string} a
 * @param {string} b
 * @returns {-1 | 0 | 1}
 */
export function compareVersions(a, b) {
  const left = parseVersion(a);
  const right = parseVersion(b);
  const coreLength = Math.max(left.core.length, right.core.length, 3);
  for (let i = 0; i < coreLength; i++) {
    const order = compareDigits(left.core[i] ?? '0', right.core[i] ?? '0');
    if (order !== 0) return /** @type {-1 | 1} */ (order);
  }
  // A release sorts after any prerelease of the same core.
  if (!left.prerelease.length) return right.prerelease.length ? 1 : 0;
  if (!right.prerelease.length) return -1;
  const length = Math.max(left.prerelease.length, right.prerelease.length);
  for (let i = 0; i < length; i++) {
    if (left.prerelease[i] === undefined) return -1;
    if (right.prerelease[i] === undefined) return 1;
    const order = compareIdentifiers(left.prerelease[i], right.prerelease[i]);
    if (order !== 0) return /** @type {-1 | 1} */ (order);
  }
  return 0;
}
