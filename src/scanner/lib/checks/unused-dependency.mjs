// The unused-dependency check: a direct runtime dependency that no source file or root script imports (ADR-0024).
import { NPM_ONLY } from '../ecosystems.mjs';

/**
 * @typedef {import('../score.mjs').Finding} Finding
 * @typedef {import('../score.mjs').PackageVersion} PackageVersion
 * @typedef {{ imports?: import('../imports.mjs').ImportResult, rootDependencies?: Set<string> }} UnusedContext
 */

export const CHECK_ID = 'unused-dependency';
export const UNUSED_POINTS = 10;
export const UNUSED_REASON = 'no source file or root script imports this direct dependency';

/**
 * Creates the unused-dependency check. It reads the import result and the root runtime
 * names that the scan stores in the per-lockfile context.
 */
export function createUnusedDependencyCheck() {
  return {
    ecosystems: NPM_ONLY,
    id: CHECK_ID,

    /**
     * @param {PackageVersion} pkg
     * @param {UnusedContext} [context]
     * @returns {Finding[]}
     */
    run(pkg, context = {}) {
      const { imports, rootDependencies } = context;
      if (imports?.status !== 'read' || !rootDependencies) return [];
      if (!pkg.direct || pkg.dev || pkg.name.startsWith('@types/')) return [];
      if (!rootDependencies.has(pkg.name) || imports.names.has(pkg.name)) return [];
      return [{ checkId: CHECK_ID, severity: 'warn', points: UNUSED_POINTS, reason: UNUSED_REASON }];
    },
  };
}
