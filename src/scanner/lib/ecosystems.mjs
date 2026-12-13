// The ecosystem adapters (ADR-0026). Each adapter names an ecosystem's lockfiles and parses them.
import { parseLockfile } from './lockfile.mjs';

/**
 * @typedef {object} ParsedLockfile
 * @property {(import('./lockfile.mjs').PackageVersion & { ecosystem: string })[]} packages
 * @property {string[]} rootDependencies The runtime direct names, for the unused rule.
 */

/**
 * @typedef {object} Adapter
 * @property {string} id The ecosystem id that packages and checks carry.
 * @property {string} osvEcosystem The ecosystem name that OSV queries use.
 * @property {string} purlType The package URL type for the SBOM.
 * @property {readonly string[]} lockfileNames The file base names this adapter reads.
 * @property {(text: string) => ParsedLockfile} parse Raises LockfileError on a lockfile it can't read.
 */

/** The ecosystem id of npm packages. */
export const NPM = 'npm';

/** The ecosystems list of a check that judges npm packages only. */
export const NPM_ONLY = Object.freeze([NPM]);

/** @type {Adapter} */
const npmAdapter = Object.freeze({
  id: NPM,
  osvEcosystem: 'npm',
  purlType: 'npm',
  lockfileNames: Object.freeze(['package-lock.json']),
  parse(text) {
    const { packages, rootDependencies } = parseLockfile(text);
    return { packages: packages.map((pkg) => ({ ...pkg, ecosystem: NPM })), rootDependencies };
  },
});

/** Every adapter, in the order the search lists their lockfiles. */
export const ADAPTERS = Object.freeze([npmAdapter]);

/** Every lockfile base name that some adapter reads. */
export const LOCKFILE_NAMES = Object.freeze(ADAPTERS.flatMap((adapter) => adapter.lockfileNames));

/**
 * Finds the adapter that reads a lockfile base name.
 * @param {string} name A base name, never a path.
 * @returns {Adapter | null}
 */
export function adapterForFile(name) {
  return ADAPTERS.find((adapter) => adapter.lockfileNames.includes(name)) ?? null;
}
