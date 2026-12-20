// The allowlist of one run (ADR-0024).

export const ALLOWLIST_ID = 'allowlist';
export const ALLOWLIST_REASON = 'on the allowlist';

/** @typedef {{ matches(pkg: { name: string, version: string }): boolean }} AllowList */

/**
 * Splits an allowlist entry into its name and optional version. A scoped name keeps its first `@`.
 * @param {string} spec
 * @returns {{ name: string, version: string | null }}
 */
export function splitPackageSpec(spec) {
  const at = spec.indexOf('@', 1);
  return at === -1 ? { name: spec, version: null } : { name: spec.slice(0, at), version: spec.slice(at + 1) };
}

/**
 * Builds the allowlist of one run.
 * @param {readonly string[]} specs
 * @returns {AllowList}
 */
export function createAllowList(specs) {
  const names = new Set();
  const versions = new Set();
  for (const spec of specs) {
    const { name, version } = splitPackageSpec(spec);
    if (version === null) names.add(name);
    else versions.add(`${name}@${version}`);
  }
  return { matches: (pkg) => names.has(pkg.name) || versions.has(`${pkg.name}@${pkg.version}`) };
}
