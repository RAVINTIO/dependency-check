// The ecosystem adapters (ADR-0026). Each adapter names an ecosystem's lockfiles and parses them.
import { VERIFICATION_FILE, readVerificationMetadata } from './gradle-verification.mjs';
import { parseLockfile } from './lockfile.mjs';
import { MANIFEST_NAME } from './manifest.mjs';
import { parseYarnLock } from './yarn-lock.mjs';
import { parsePnpmLock } from './pnpm-lock.mjs';
import { parseCargoLock } from './cargo-lock.mjs';
import { parseGemfileLock } from './gemfile-lock.mjs';
import { parseComposerLock, readComposerJson } from './composer-lock.mjs';
import { parseNugetLock } from './nuget-lock.mjs';
import { parseGradleLock } from './gradle-lock.mjs';
import { parseMavenTree } from './maven-tree.mjs';
import { parseSwiftResolved } from './swift-resolved.mjs';
import { parsePubspecLock } from './pubspec-lock.mjs';
import { parseWorkflowActions } from './workflow-actions.mjs';
import { parseMixLock } from './mix-lock.mjs';
import { parseSbtClasspath } from './sbt-classpath.mjs';
import { parseSbtLock } from './sbt-lock.mjs';
import { parseRenvLock } from './renv-lock.mjs';
import { parseCabalFreeze, parseStackLock, stackSnapshot } from './hackage-lock.mjs';
import { readHpackDependencies } from './stackage.mjs';
import { resolveActionPins } from './action-tags.mjs';
import { parseConanLock, parseConanfileTxt, parseVcpkgJson, vcpkgBaseline } from './cpp-manifests.mjs';
import { parseGoMod, readGoSum } from './go-mod.mjs';
import { PYTHON_MANIFESTS, parsePdmLock, parsePipfileLock, parsePoetryLock, parsePylock, parseRequirements, parseUvLock, readPythonManifest } from './python-lock.mjs';

/**
 * @typedef {object} ParsedLockfile
 * @property {(import('./lockfile.mjs').PackageVersion & { ecosystem: string })[]} packages
 * @property {string[]} rootDependencies The runtime direct names, for the unused rule.
 * @property {string} [note] Names the flags the parse could not set, for the lockfile entry.
 */

/**
 * @typedef {object} ParseOptions
 * @property {string} [name] The lockfile base name. Defaults to the adapter's first name.
 * @property {any} [manifest] The companion manifest that the adapter's `readManifest` gave, or null when none was read.
 * @property {{ text: string | null, reason?: string } | null} [remote] The remote file that `remoteFor` named, or null.
 */

/**
 * @typedef {object} Adapter
 * @property {string} id The ecosystem id that packages and checks carry.
 * @property {string | null} osvEcosystem The ecosystem name that OSV queries use, or null when no advisory feed covers it.
 * @property {string} purlType The package URL type for the SBOM.
 * @property {readonly string[]} lockfileNames The file base names this adapter reads.
 * @property {RegExp} [pathPattern] A repo-relative path pattern this adapter reads, for files with no fixed name.
 * @property {string} [searchGlob] The path a failed search names for the pattern.
 * @property {boolean} [osvVersionless] True when OSV queries send the name alone and the check matches ranges itself.
 * @property {(text: string, options?: ParseOptions) => ParsedLockfile} parse Raises LockfileError on a lockfile it can't read.
 * @property {(name: string, text: string) => string | null} manifestFor Names the companion file that a lockfile needs, or null.
 * @property {(name: string, text: string) => any} [readManifest] Reads a companion file. Without it, the scan reads `package.json`.
 * @property {(name: string) => boolean} [optionalManifest] True for a companion whose absence gives no note (ADR-0059).
 * @property {(packages: any[], readTags: (name: string) => Promise<{ tags: Map<string, string[]> | null, reason?: string }>) => Promise<{ packages: any[], note?: string }>} [resolvePins] Sets commit pin versions from tags (ADR-0051).
 * @property {(name: string, text: string) => import('./stackage.mjs').RemoteSpec | null} [remoteFor] Names a pinned remote file that the scan fetches and passes to `parse` as `remote`.
 */

/** The ecosystem id of npm packages. */
export const NPM = 'npm';

/** The ecosystems list of a check that judges npm packages only. */
export const NPM_ONLY = Object.freeze([NPM]);

/** The ecosystem id of Ruby gems. */
export const GEM = 'gem';

/** The ecosystem id of PHP packages from Packagist. */
export const COMPOSER = 'composer';

/** The ecosystem id of .NET packages from NuGet. */
export const NUGET = 'nuget';

/** The ecosystem id of Java packages from Maven Central. */
export const MAVEN = 'maven';

/** The ecosystem id of Swift packages, named by repo URL. */
export const SWIFT = 'swift';
export const PUB = 'pub';

/** The ecosystem id of Elixir packages from Hex. */
export const HEX = 'hex';

/** The ecosystem id of R packages from CRAN. */
export const CRAN = 'cran';

/** The ecosystem id of Haskell packages from Hackage. */
export const HACKAGE = 'hackage';

/** The ecosystem id of R packages from Bioconductor (ADR-0049). */
export const BIOCONDUCTOR = 'bioconductor';

/** The ecosystem id of C++ packages from Conan. */
export const CONAN = 'conan';

/** The ecosystem id of C++ ports from vcpkg. */
export const VCPKG = 'vcpkg';

/** The C++ ecosystems, which no advisory feed covers (ADR-0045). */
export const CPP_ECOSYSTEMS = Object.freeze([CONAN, VCPKG]);


/** The ecosystem id of GitHub Actions, named `owner/repo`. */
export const ACTIONS = 'actions';

/** The ecosystem id of Rust crates. */
export const CARGO = 'cargo';

/** The ecosystem id of Go modules. */
export const GO = 'go';

/** The ecosystem id of PyPI packages. */
export const PYPI = 'pypi';

/** The ecosystems that the licence and maintenance checks serve (ADR-0045, ADR-0053 to ADR-0059). */
/** The ecosystems the registry identity check serves (ADR-0070). */
export const IDENTITY_ECOSYSTEMS = Object.freeze([NPM, CARGO, GEM, COMPOSER, NUGET, PUB, HEX, MAVEN, PYPI]);
/** The ecosystems the reputation check serves (ADR-0070). */
export const REPUTATION_ECOSYSTEMS = Object.freeze([NPM, CARGO, COMPOSER, HEX, PYPI, MAVEN, GO, SWIFT]);
export const LICENCE_ECOSYSTEMS = Object.freeze([NPM, PYPI, GO, CARGO, GEM, COMPOSER, NUGET, MAVEN, SWIFT, PUB, HEX, ACTIONS, CRAN, BIOCONDUCTOR, HACKAGE, CONAN, VCPKG]);

/** The npm lockfile names that hold the `package-lock.json` format. */
const NPM_LOCKFILES = ['package-lock.json', 'npm-shrinkwrap.json'];

/**
 * A cheap read of the first `lockfileVersion` value, so the scan reads the manifest before the parse.
 * No package name is a valid `lockfileVersion` key, so a false match costs one read at most.
 */
const LOCKFILE_VERSION = /"lockfileVersion"\s*:\s*(-?[0-9][0-9.eE+-]*)/;

/**
 * True when the text declares `lockfileVersion` 1, in any JSON number form, such as `1.0` or `1e0`.
 * @param {string} text
 * @returns {boolean}
 */
function isLockfileV1(text) {
  const match = LOCKFILE_VERSION.exec(text);
  return match !== null && Number(match[1]) === 1;
}

/** @type {Adapter} */
const npmAdapter = Object.freeze({
  id: NPM,
  osvEcosystem: 'npm',
  purlType: 'npm',
  lockfileNames: Object.freeze([...NPM_LOCKFILES, 'yarn.lock', 'pnpm-lock.yaml']),
  parse(text, { name = 'package-lock.json', manifest = null } = {}) {
    let parsed;
    if (name === 'yarn.lock') parsed = parseYarnLock(text, manifest);
    else if (name === 'pnpm-lock.yaml') parsed = parsePnpmLock(text);
    else parsed = parseLockfile(text, { manifest });
    const result = { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: NPM })), rootDependencies: parsed.rootDependencies };
    return 'note' in parsed && parsed.note !== undefined ? { ...result, note: /** @type {string} */ (parsed.note) } : result;
  },
  manifestFor(name, text) {
    if (name === 'yarn.lock') return MANIFEST_NAME;
    return NPM_LOCKFILES.includes(name) && isLockfileV1(text) ? MANIFEST_NAME : null;
  },
});

/** @type {Adapter} */
const pypiAdapter = Object.freeze({
  id: PYPI,
  osvEcosystem: 'PyPI',
  purlType: 'pypi',
  lockfileNames: Object.freeze(['uv.lock', 'poetry.lock', 'Pipfile.lock', 'pdm.lock', 'pylock.toml', 'requirements.txt']),
  parse(text, { name = 'uv.lock', manifest = null } = {}) {
    let parsed;
    if (name === 'poetry.lock') parsed = parsePoetryLock(text, manifest);
    else if (name === 'Pipfile.lock') parsed = parsePipfileLock(text, manifest);
    else if (name === 'pdm.lock') parsed = parsePdmLock(text, manifest);
    else if (name === 'pylock.toml') parsed = parsePylock(text, manifest);
    else if (name === 'requirements.txt') parsed = parseRequirements(text);
    else parsed = parseUvLock(text);
    const result = { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: PYPI })), rootDependencies: parsed.rootDependencies };
    return 'note' in parsed && parsed.note !== undefined ? { ...result, note: /** @type {string} */ (parsed.note) } : result;
  },
  manifestFor(name) {
    return PYTHON_MANIFESTS.get(name) ?? null;
  },
  readManifest: readPythonManifest,
});

/** @type {Adapter} */
const goAdapter = Object.freeze({
  id: GO,
  osvEcosystem: 'Go',
  purlType: 'golang',
  lockfileNames: Object.freeze(['go.mod']),
  parse(text, { manifest = null } = {}) {
    const parsed = parseGoMod(text, manifest);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: GO })), rootDependencies: parsed.rootDependencies };
  },
  manifestFor() {
    return 'go.sum';
  },
  readManifest(_name, text) {
    return readGoSum(text);
  },
});

/** @type {Adapter} */
const cargoAdapter = Object.freeze({
  id: CARGO,
  osvEcosystem: 'crates.io',
  purlType: 'cargo',
  lockfileNames: Object.freeze(['Cargo.lock']),
  parse(text) {
    const parsed = parseCargoLock(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: CARGO })), rootDependencies: parsed.rootDependencies };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const gemAdapter = Object.freeze({
  id: GEM,
  osvEcosystem: 'RubyGems',
  purlType: 'gem',
  lockfileNames: Object.freeze(['Gemfile.lock']),
  parse(text) {
    const parsed = parseGemfileLock(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: GEM })), rootDependencies: parsed.rootDependencies };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const composerAdapter = Object.freeze({
  id: COMPOSER,
  osvEcosystem: 'Packagist',
  purlType: 'composer',
  lockfileNames: Object.freeze(['composer.lock']),
  parse(text, { manifest = null } = {}) {
    const parsed = parseComposerLock(text, manifest);
    const result = { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: COMPOSER })), rootDependencies: parsed.rootDependencies };
    return parsed.note === undefined ? result : { ...result, note: parsed.note };
  },
  manifestFor() {
    return 'composer.json';
  },
  readManifest: readComposerJson,
});

/** @type {Adapter} */
const nugetAdapter = Object.freeze({
  id: NUGET,
  osvEcosystem: 'NuGet',
  purlType: 'nuget',
  lockfileNames: Object.freeze(['packages.lock.json']),
  parse(text) {
    const parsed = parseNugetLock(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: NUGET })), rootDependencies: parsed.rootDependencies };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const mavenAdapter = Object.freeze({
  id: MAVEN,
  osvEcosystem: 'Maven',
  purlType: 'maven',
  lockfileNames: Object.freeze(['gradle.lockfile', 'pom.xml', 'build.sbt.lock', 'build.sbt']),
  // A `pom.xml` arrives here as the resolver's tree text, never as the pom itself (ADR-0037).
  parse(text, { name = 'gradle.lockfile', manifest = null } = {}) {
    if (name === 'pom.xml') {
      const tree = parseMavenTree(text);
      return { packages: tree.packages.map((pkg) => ({ ...pkg, ecosystem: MAVEN })), rootDependencies: tree.rootDependencies };
    }
    // A `build.sbt` arrives here as the sbt resolver's classpath text (ADR-0063).
    if (name === 'build.sbt') {
      const sbt = parseSbtClasspath(text);
      return { packages: sbt.packages.map((pkg) => ({ ...pkg, ecosystem: MAVEN })), rootDependencies: sbt.rootDependencies, note: sbt.note };
    }
    // sbt projects commit `build.sbt.lock` through the sbt-dependency-lock plugin (ADR-0042).
    if (name === 'build.sbt.lock') {
      const sbt = parseSbtLock(text);
      return { packages: sbt.packages.map((pkg) => ({ ...pkg, ecosystem: MAVEN })), rootDependencies: sbt.rootDependencies, note: sbt.note };
    }
    const parsed = parseGradleLock(text);
    // `gradle/verification-metadata.xml` gives SHA-256 hashes when the build verifies dependencies (ADR-0059).
    /** @type {Map<string, string> | null} */
    const hashes = manifest instanceof Map ? manifest : null;
    const packages = parsed.packages.map((pkg) => ({ ...pkg, integrity: hashes?.get(`${pkg.name}@${pkg.version}`) ?? pkg.integrity, ecosystem: MAVEN }));
    return { packages, rootDependencies: parsed.rootDependencies, note: parsed.note };
  },
  manifestFor(name) {
    return name === 'gradle.lockfile' ? VERIFICATION_FILE : null;
  },
  optionalManifest(name) {
    return name === VERIFICATION_FILE;
  },
  readManifest(_name, text) {
    return readVerificationMetadata(text);
  },
});

/** @type {Adapter} */
const swiftAdapter = Object.freeze({
  id: SWIFT,
  osvEcosystem: 'SwiftURL',
  purlType: 'swift',
  lockfileNames: Object.freeze(['Package.resolved']),
  parse(text) {
    const parsed = parseSwiftResolved(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: SWIFT })), rootDependencies: parsed.rootDependencies, note: parsed.note };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const pubAdapter = Object.freeze({
  id: PUB,
  osvEcosystem: 'Pub',
  purlType: 'pub',
  lockfileNames: Object.freeze(['pubspec.lock']),
  parse(text) {
    const parsed = parsePubspecLock(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: PUB })), rootDependencies: parsed.rootDependencies };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const hexAdapter = Object.freeze({
  id: HEX,
  osvEcosystem: 'Hex',
  purlType: 'hex',
  lockfileNames: Object.freeze(['mix.lock']),
  parse(text) {
    const parsed = parseMixLock(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: HEX })), rootDependencies: parsed.rootDependencies, note: parsed.note };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const cranAdapter = Object.freeze({
  id: CRAN,
  osvEcosystem: 'CRAN',
  purlType: 'cran',
  lockfileNames: Object.freeze(['renv.lock']),
  parse(text) {
    const parsed = parseRenvLock(text);
    // A Bioconductor record takes its own id, so OSV and the SBOM read it under Bioconductor (ADR-0049).
    const packages = parsed.packages.map(({ bioconductor, ...pkg }) => ({ ...pkg, ecosystem: bioconductor ? BIOCONDUCTOR : CRAN }));
    return { packages, rootDependencies: parsed.rootDependencies, note: parsed.note };
  },
  manifestFor() {
    return null;
  },
});

/**
 * Serves Bioconductor records that the CRAN adapter reads from `renv.lock`. It reads no lockfile name.
 * @type {Adapter}
 */
const bioconductorAdapter = Object.freeze({
  id: BIOCONDUCTOR,
  osvEcosystem: 'Bioconductor',
  purlType: 'bioconductor',
  lockfileNames: Object.freeze([]),
  parse() {
    return { packages: [], rootDependencies: [] };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const hackageAdapter = Object.freeze({
  id: HACKAGE,
  osvEcosystem: 'Hackage',
  purlType: 'hackage',
  lockfileNames: Object.freeze(['cabal.project.freeze', 'stack.yaml.lock']),
  parse(text, { name = 'cabal.project.freeze', manifest = null, remote = null } = {}) {
    const parsed = name === 'stack.yaml.lock' ? parseStackLock(text, { manifest, remote }) : parseCabalFreeze(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: HACKAGE })), rootDependencies: parsed.rootDependencies, note: parsed.note };
  },
  // A Stack lockfile reads its package.yaml and its pinned snapshot (ADR-0047).
  manifestFor(name) {
    return name === 'stack.yaml.lock' ? 'package.yaml' : null;
  },
  readManifest(_name, text) {
    return readHpackDependencies(text);
  },
  remoteFor(name, text) {
    return name === 'stack.yaml.lock' ? stackSnapshot(text) : null;
  },
});

/** @type {Adapter} */
const conanAdapter = Object.freeze({
  id: CONAN,
  osvEcosystem: null,
  purlType: 'conan',
  lockfileNames: Object.freeze(['conan.lock', 'conanfile.txt']),
  parse(text, { name = 'conan.lock' } = {}) {
    const parsed = name === 'conanfile.txt' ? parseConanfileTxt(text) : parseConanLock(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: CONAN })), rootDependencies: parsed.rootDependencies, note: parsed.note };
  },
  manifestFor() {
    return null;
  },
});

/** @type {Adapter} */
const vcpkgAdapter = Object.freeze({
  id: VCPKG,
  osvEcosystem: null,
  purlType: 'generic',
  lockfileNames: Object.freeze(['vcpkg.json']),
  parse(text, { remote = null } = {}) {
    const parsed = parseVcpkgJson(text, { remote });
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: VCPKG })), rootDependencies: parsed.rootDependencies, note: parsed.note };
  },
  manifestFor() {
    return null;
  },
  // A manifest reads its port versions from the baseline file at its builtin-baseline commit (ADR-0050).
  remoteFor(_name, text) {
    return vcpkgBaseline(text);
  },
});

/** @type {Adapter} */
const actionsAdapter = Object.freeze({
  id: ACTIONS,
  osvEcosystem: 'GitHub Actions',
  purlType: 'githubactions',
  lockfileNames: Object.freeze([]),
  pathPattern: /^\.github\/workflows\/[^/]+\.ya?ml$/,
  searchGlob: '.github/workflows/*.yml',
  osvVersionless: true,
  parse(text) {
    const parsed = parseWorkflowActions(text);
    return { packages: parsed.packages.map((pkg) => ({ ...pkg, ecosystem: ACTIONS })), rootDependencies: parsed.rootDependencies };
  },
  manifestFor() {
    return null;
  },
  // A commit pin takes the highest version tag on its commit (ADR-0051).
  resolvePins(packages, readTags) {
    return resolveActionPins(packages, readTags);
  },
});

/** Every adapter, in the order the search lists their lockfiles. */
export const ADAPTERS = Object.freeze([npmAdapter, pypiAdapter, goAdapter, cargoAdapter, gemAdapter, composerAdapter, nugetAdapter, mavenAdapter, swiftAdapter, pubAdapter, hexAdapter, cranAdapter, bioconductorAdapter, hackageAdapter, conanAdapter, vcpkgAdapter, actionsAdapter]);

/**
 * Finds the adapter of an ecosystem id. A missing id counts as npm (ADR-0026).
 * @param {string | undefined} id
 * @returns {Adapter}
 */
export function adapterForEcosystem(id) {
  return ADAPTERS.find((adapter) => adapter.id === (id ?? NPM)) ?? npmAdapter;
}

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

/**
 * Finds the adapter that reads a repo-relative path, by its base name or a path pattern.
 * @param {string} relative
 * @returns {Adapter | null}
 */
export function adapterForPath(relative) {
  return adapterForFile(/** @type {string} */ (relative.split('/').at(-1))) ?? ADAPTERS.find((adapter) => adapter.pathPattern?.test(relative)) ?? null;
}
