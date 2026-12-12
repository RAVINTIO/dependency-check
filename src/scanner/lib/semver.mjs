// Compares npm versions by the semver order. The scanner uses it to find the fix version.

/**
 * Splits a version into its numeric core and its prerelease identifiers.
 * Build metadata and a leading `v` do not affect the order.
 * @param {string} version
 * @returns {{ core: number[], prerelease: string[] }}
 */
function parseVersion(version) {
  const [withoutBuild] = String(version).trim().replace(/^v/i, '').split('+');
  const dash = withoutBuild.indexOf('-');
  const coreText = dash === -1 ? withoutBuild : withoutBuild.slice(0, dash);
  const prereleaseText = dash === -1 ? '' : withoutBuild.slice(dash + 1);
  const parts = coreText.split('.').map((part) => Number.parseInt(part, 10) || 0);
  while (parts.length < 3) parts.push(0);
  return { core: parts.slice(0, 3), prerelease: prereleaseText ? prereleaseText.split('.') : [] };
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
  if (aNumeric && bNumeric) return Math.sign(Number(a) - Number(b));
  if (aNumeric !== bNumeric) return aNumeric ? -1 : 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Returns -1, 0, or 1 as `a` sorts before, with, or after `b`.
 * @param {string} a
 * @param {string} b
 * @returns {-1 | 0 | 1}
 */
export function compareVersions(a, b) {
  const left = parseVersion(a);
  const right = parseVersion(b);
  for (let i = 0; i < 3; i++) {
    if (left.core[i] !== right.core[i]) return left.core[i] < right.core[i] ? -1 : 1;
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
