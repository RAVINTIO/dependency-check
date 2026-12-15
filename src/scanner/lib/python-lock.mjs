// Reads Python lockfiles into PyPI package records (ADR-0030).
// `uv.lock` and `poetry.lock` go through the TOML subset reader. `Pipfile.lock` is JSON.
// `pdm.lock` and `pylock.toml` (PEP 751) also read through it (ADR-0053).
// `requirements.txt` gives one record per pinned line. Names take the PEP 503 normal form.

import { LockfileError } from './lockfile.mjs';
import { readToml } from './toml-subset.mjs';

/** The companion manifest of each lockfile that needs one. */
export const PYTHON_MANIFESTS = Object.freeze(new Map([
  ['poetry.lock', 'pyproject.toml'],
  ['Pipfile.lock', 'Pipfile'],
  ['pdm.lock', 'pyproject.toml'],
  ['pylock.toml', 'pyproject.toml'],
]));

/** The uv lockfile versions this parser reads. */
const UV_VERSIONS = new Set(['1']);

/** The hash algorithms a Python lockfile may name, with their digest length in bytes. */
const HASH_BYTES = new Map([
  ['sha256', 32],
  ['sha384', 48],
  ['sha512', 64],
]);

/** The leading name of a PEP 508 requirement. */
const REQUIREMENT_NAME = /^\s*([A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?)/;

/** A pinned requirement: a name, optional extras, then `==` or `===` and one version. */
const PINNED = /^([A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?)\s*(?:\[[^\]]*\])?\s*===?\s*([A-Za-z0-9][A-Za-z0-9.+!_-]*)$/;

/**
 * @typedef {object} PythonManifest
 * @property {Set<string>} runtime The normal names the manifest declares for runtime.
 * @property {Set<string>} dev The normal names the manifest declares for development only.
 */

/**
 * @typedef {object} Node
 * @property {string} name
 * @property {string} version
 * @property {string | null} integrity
 * @property {string | null} resolved
 * @property {string[]} edges The normal names, or `name@version` keys, this node depends on.
 * @property {boolean} [devHint] A dev flag the lockfile states for this node.
 */

/**
 * Turns a PyPI name into its PEP 503 normal form.
 * @param {string} name
 * @returns {string}
 */
export function normalName(name) {
  return name.toLowerCase().replace(/[-_.]+/g, '-');
}

/** @param {unknown} value @returns {value is Record<string, any>} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** @param {unknown} value @returns {any[]} */
const listOf = (value) => (Array.isArray(value) ? value : []);

/** @param {unknown} value @returns {Record<string, any>} */
const mapOf = (value) => (isMap(value) ? value : Object.create(null));

/**
 * Turns `alg:hex` hashes into one SRI string, or null when none reads.
 * @param {unknown[]} hashes
 * @returns {string | null}
 */
export function sriOf(hashes) {
  const tokens = new Set();
  for (const hash of hashes) {
    if (typeof hash !== 'string') continue;
    const match = /^(sha256|sha384|sha512)[:=]([0-9a-fA-F]+)$/.exec(hash.trim());
    if (!match || match[2].length !== 2 * /** @type {number} */ (HASH_BYTES.get(match[1]))) continue;
    tokens.add(`${match[1]}-${Buffer.from(match[2], 'hex').toString('base64')}`);
  }
  return tokens.size ? [...tokens].join(' ') : null;
}

/**
 * Reads a name with the requirement grammar, or null.
 * @param {unknown} text
 * @returns {string | null}
 */
function requirementName(text) {
  if (typeof text !== 'string') return null;
  const match = REQUIREMENT_NAME.exec(text);
  return match ? normalName(match[1]) : null;
}

/**
 * Checks a name and version before they become a record.
 * @param {unknown} name
 * @param {unknown} version
 * @param {string} file
 */
function checkEntry(name, version, file) {
  if (typeof name !== 'string' || !REQUIREMENT_NAME.test(name)) throw new LockfileError(`${file} holds a package with no valid name`);
  if (typeof version !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9.+!_-]*$/.test(version)) {
    throw new LockfileError(`${file} holds a package with no valid version`);
  }
}

/**
 * Reads `pyproject.toml` into its direct names.
 * @param {string} text
 * @returns {PythonManifest}
 */
function readPyproject(text) {
  const doc = readToml(text);
  const runtime = new Set();
  const dev = new Set();
  const project = mapOf(doc.project);
  for (const item of listOf(project.dependencies)) addName(runtime, requirementName(item));
  for (const list of Object.values(mapOf(project['optional-dependencies']))) {
    for (const item of listOf(list)) addName(runtime, requirementName(item));
  }
  for (const list of Object.values(mapOf(doc['dependency-groups']))) {
    for (const item of listOf(list)) addName(dev, requirementName(item));
  }
  const poetry = mapOf(mapOf(doc.tool).poetry);
  for (const key of Object.keys(mapOf(poetry.dependencies))) if (key !== 'python') addName(runtime, normalName(key));
  for (const key of Object.keys(mapOf(poetry['dev-dependencies']))) addName(dev, normalName(key));
  for (const group of Object.values(mapOf(poetry.group))) {
    for (const key of Object.keys(mapOf(mapOf(group).dependencies))) addName(dev, normalName(key));
  }
  return { runtime, dev };
}

/**
 * Reads a `Pipfile` into its direct names.
 * @param {string} text
 * @returns {PythonManifest}
 */
function readPipfile(text) {
  const doc = readToml(text);
  return {
    runtime: new Set(Object.keys(mapOf(doc.packages)).map(normalName)),
    dev: new Set(Object.keys(mapOf(doc['dev-packages'])).map(normalName)),
  };
}

/** @param {Set<string>} set @param {string | null} name */
function addName(set, name) {
  if (name) set.add(name);
}

/**
 * Reads the companion manifest of a Python lockfile.
 * @param {string} name The manifest base name.
 * @param {string} text
 * @returns {PythonManifest}
 */
export function readPythonManifest(name, text) {
  return name === 'Pipfile' ? readPipfile(text) : readPyproject(text);
}

/**
 * Builds the records from nodes and roots. Direct names read direct at depth 1.
 * Depth counts from the direct names. A node no direct name reaches sits at depth 2.
 * Reach from runtime roots clears dev. A node no root reaches keeps its lockfile dev hint.
 * @param {Node[]} nodes
 * @param {{ runtime: string[], dev: string[] }} roots Normal names or `name@version` keys.
 * @param {Set<string>} directNames
 */
function buildRecords(nodes, roots, directNames) {
  /** @type {Map<string, Node[]>} */
  const byName = new Map();
  /** @type {Map<string, Node>} */
  const byKey = new Map();
  for (const node of nodes) {
    const key = `${node.name}@${node.version}`;
    if (byKey.has(key)) continue;
    byKey.set(key, node);
    byName.set(node.name, [...(byName.get(node.name) ?? []), node]);
  }
  /** @param {string} ref @returns {Node[]} */
  const resolve = (ref) => (byKey.has(ref) ? [/** @type {Node} */ (byKey.get(ref))] : (byName.get(ref) ?? []));

  /**
   * Walks breadth first from the roots and gives each reached key its depth.
   * @param {string[]} starts
   */
  const reach = (starts) => {
    /** @type {Map<string, number>} */
    const depth = new Map();
    let level = starts.flatMap(resolve);
    for (let d = 1; level.length; d += 1) {
      /** @type {Node[]} */
      const next = [];
      for (const node of level) {
        const key = `${node.name}@${node.version}`;
        if (depth.has(key)) continue;
        depth.set(key, d);
        next.push(...node.edges.flatMap(resolve));
      }
      level = next;
    }
    return depth;
  };

  const runtimeDepth = reach(roots.runtime);
  const devDepth = reach(roots.dev);
  const directDepth = reach([...directNames]);
  const records = [...byKey].map(([key, node]) => {
    let dev;
    if (runtimeDepth.has(key)) dev = false;
    else if (devDepth.has(key)) dev = true;
    else dev = node.devHint === true;
    const direct = directNames.has(node.name);
    return {
      name: node.name,
      version: node.version,
      path: key,
      integrity: node.integrity,
      license: null,
      resolved: node.resolved,
      direct,
      dev,
      inBundle: false,
      depth: direct ? 1 : (directDepth.get(key) ?? 2),
    };
  });
  const rootDependencies = [...new Set(records.filter((r) => r.direct && !r.dev).map((r) => r.name))];
  return { packages: records, rootDependencies };
}

/**
 * Names a `uv.lock` dependency reference as a key or a normal name.
 * @param {unknown} ref
 * @returns {string | null}
 */
function uvRef(ref) {
  if (!isMap(ref) || typeof ref.name !== 'string') return null;
  const name = normalName(ref.name);
  return typeof ref.version === 'string' ? `${name}@${ref.version}` : name;
}

/**
 * Parses a `uv.lock` file.
 * @param {string} text
 */
export function parseUvLock(text) {
  const doc = readToml(text);
  if (!UV_VERSIONS.has(String(doc.version))) throw new LockfileError(`uv.lock version ${String(doc.version)} is not supported`);
  /** @type {Node[]} */
  const nodes = [];
  const runtime = [];
  const dev = [];
  const directNames = new Set();
  for (const pkg of listOf(doc.package)) {
    if (!isMap(pkg)) throw new LockfileError('uv.lock holds a package that is not a table');
    const source = mapOf(pkg.source);
    const refs = listOf(pkg.dependencies).map(uvRef).filter((r) => r !== null);
    if ('editable' in source || 'virtual' in source) {
      const optional = Object.values(mapOf(pkg['optional-dependencies'])).flatMap((list) => listOf(list).map(uvRef));
      const devRefs = Object.values(mapOf(pkg['dev-dependencies'])).flatMap((list) => listOf(list).map(uvRef));
      for (const ref of [...refs, ...optional]) if (ref) runtime.push(ref);
      for (const ref of devRefs) if (ref) dev.push(ref);
      for (const ref of [...refs, ...optional, ...devRefs]) if (ref) directNames.add(ref.split('@')[0]);
      continue;
    }
    if ('path' in source || 'directory' in source) continue;
    checkEntry(pkg.name, pkg.version, 'uv.lock');
    const sdist = mapOf(pkg.sdist);
    const wheels = listOf(pkg.wheels).filter(isMap);
    let resolved = null;
    if (typeof source.git === 'string') resolved = `git+${source.git}`;
    else if (typeof source.url === 'string') resolved = source.url;
    else if (typeof sdist.url === 'string') resolved = sdist.url;
    else if (typeof wheels[0]?.url === 'string') resolved = wheels[0].url;
    const optionalEdges = Object.values(mapOf(pkg['optional-dependencies'])).flatMap((list) => listOf(list).map(uvRef));
    nodes.push({
      name: normalName(pkg.name),
      version: pkg.version,
      integrity: sriOf([sdist.hash, ...wheels.map((w) => w.hash)]),
      resolved,
      edges: [...refs, ...optionalEdges.filter((r) => r !== null)],
    });
  }
  return buildRecords(nodes, { runtime, dev }, directNames);
}

/**
 * Parses a `poetry.lock` file, with direct names from `pyproject.toml`.
 * @param {string} text
 * @param {PythonManifest | null} manifest
 */
export function parsePoetryLock(text, manifest) {
  const doc = readToml(text);
  const lockVersion = String(mapOf(doc.metadata)['lock-version'] ?? '1.0');
  if (!/^[12]\./.test(lockVersion)) throw new LockfileError(`poetry.lock version ${lockVersion} is not supported`);
  const oldFiles = mapOf(mapOf(doc.metadata).files);
  /** @type {Node[]} */
  const nodes = [];
  for (const pkg of listOf(doc.package)) {
    if (!isMap(pkg)) throw new LockfileError('poetry.lock holds a package that is not a table');
    const source = mapOf(pkg.source);
    if (source.type === 'directory' || source.type === 'file') continue;
    checkEntry(pkg.name, pkg.version, 'poetry.lock');
    const name = normalName(pkg.name);
    const files = Array.isArray(pkg.files) ? pkg.files : listOf(oldFiles[pkg.name] ?? oldFiles[name]);
    let resolved = null;
    if (source.type === 'git' && typeof source.url === 'string') {
      const ref = source.resolved_reference ?? source.reference;
      resolved = `git+${source.url}${typeof ref === 'string' ? `#${ref}` : ''}`;
    } else if (typeof source.url === 'string') resolved = source.url;
    const groups = listOf(pkg.groups);
    const devHint = groups.length ? !groups.includes('main') : pkg.category === 'dev';
    nodes.push({
      name,
      version: pkg.version,
      integrity: sriOf(files.map((f) => mapOf(f).hash)),
      resolved,
      edges: Object.keys(mapOf(pkg.dependencies)).map(normalName),
      devHint,
    });
  }
  return finishWithManifest(nodes, manifest, false);
}

/**
 * Parses a `pdm.lock` file, with direct names from `pyproject.toml`.
 * A package outside the `default` group reads dev.
 * @param {string} text
 * @param {PythonManifest | null} manifest
 */
export function parsePdmLock(text, manifest) {
  const doc = readToml(text);
  const lockVersion = String(mapOf(doc.metadata).lock_version ?? '4');
  if (!/^4\./.test(lockVersion) && lockVersion !== '4') throw new LockfileError(`pdm.lock version ${lockVersion} is not supported`);
  /** @type {Node[]} */
  const nodes = [];
  for (const pkg of listOf(doc.package)) {
    if (!isMap(pkg)) throw new LockfileError('pdm.lock holds a package that is not a table');
    if (typeof pkg.path === 'string' || pkg.editable === true) continue;
    checkEntry(pkg.name, pkg.version, 'pdm.lock');
    const groups = listOf(pkg.groups);
    let resolved = null;
    if (typeof pkg.git === 'string') resolved = `git+${pkg.git}${typeof pkg.revision === 'string' ? `#${pkg.revision}` : ''}`;
    else if (typeof pkg.url === 'string') resolved = pkg.url;
    nodes.push({
      name: normalName(pkg.name),
      version: pkg.version,
      integrity: sriOf(listOf(pkg.files).map((f) => mapOf(f).hash)),
      resolved,
      edges: listOf(pkg.dependencies).map(requirementName).filter((n) => n !== null).map(normalName),
      devHint: groups.length > 0 && !groups.includes('default'),
    });
  }
  return finishWithManifest(nodes, manifest, false);
}

/**
 * Parses a `pylock.toml` file (PEP 751), with direct names from `pyproject.toml`.
 * The file states no dev flag, so reach from the manifest roots sets it.
 * @param {string} text
 * @param {PythonManifest | null} manifest
 */
export function parsePylock(text, manifest) {
  const doc = readToml(text);
  const lockVersion = String(doc['lock-version'] ?? '');
  if (!/^1(\.|$)/.test(lockVersion)) throw new LockfileError(`pylock.toml version ${lockVersion || 'missing'} is not supported`);
  /** @type {Node[]} */
  const nodes = [];
  for (const pkg of listOf(doc.packages)) {
    if (!isMap(pkg)) throw new LockfileError('pylock.toml holds a package that is not a table');
    if (isMap(pkg.directory)) continue;
    checkEntry(pkg.name, pkg.version, 'pylock.toml');
    const sdist = mapOf(pkg.sdist);
    const wheels = listOf(pkg.wheels).filter(isMap);
    const vcs = mapOf(pkg.vcs);
    const archive = mapOf(pkg.archive);
    /** @param {unknown} hashes */
    const hashList = (hashes) => Object.entries(mapOf(hashes)).map(([alg, hex]) => `${alg}:${hex}`);
    let resolved = null;
    if (typeof vcs.url === 'string') resolved = `git+${vcs.url}${typeof vcs['commit-id'] === 'string' ? `#${vcs['commit-id']}` : ''}`;
    else if (typeof archive.url === 'string') resolved = archive.url;
    else if (typeof sdist.url === 'string') resolved = sdist.url;
    else if (typeof wheels[0]?.url === 'string') resolved = wheels[0].url;
    nodes.push({
      name: normalName(pkg.name),
      version: pkg.version,
      integrity: sriOf([...hashList(sdist.hashes), ...hashList(archive.hashes), ...wheels.flatMap((w) => hashList(w.hashes))]),
      resolved,
      edges: listOf(pkg.dependencies).map((d) => mapOf(d).name).filter((n) => typeof n === 'string').map(normalName),
    });
  }
  return finishWithManifest(nodes, manifest, true);
}

/**
 * Builds records whose direct names and roots come from the manifest. With no manifest,
 * no package reads direct, and each dev flag comes from the lockfile alone.
 * @param {Node[]} nodes
 * @param {PythonManifest | null} manifest
 * @param {boolean} useRoots True when the lockfile states no dev flag, so reach from the roots sets it.
 */
function finishWithManifest(nodes, manifest, useRoots) {
  const directNames = new Set([...(manifest?.runtime ?? []), ...(manifest?.dev ?? [])]);
  const roots = useRoots && manifest ? { runtime: [...manifest.runtime], dev: [...manifest.dev] } : { runtime: [], dev: [] };
  return buildRecords(nodes, roots, directNames);
}

/**
 * Parses a `Pipfile.lock` file, with direct names from `Pipfile`.
 * @param {string} text
 * @param {PythonManifest | null} manifest
 */
export function parsePipfileLock(text, manifest) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError('Pipfile.lock is not valid JSON');
  }
  if (!isMap(doc)) throw new LockfileError('Pipfile.lock is not a JSON object');
  /** @type {Map<string, Node>} */
  const byKey = new Map();
  for (const section of ['default', 'develop']) {
    for (const [rawName, entry] of Object.entries(mapOf(doc[section]))) {
      if (!isMap(entry) || typeof entry.version !== 'string') continue;
      const version = entry.version.replace(/^===?/, '');
      checkEntry(rawName, version, 'Pipfile.lock');
      const name = normalName(rawName);
      const key = `${name}@${version}`;
      if (byKey.has(key)) continue;
      byKey.set(key, { name, version, integrity: sriOf(listOf(entry.hashes)), resolved: null, edges: [], devHint: section === 'develop' });
    }
  }
  return finishWithManifest([...byKey.values()], manifest, false);
}

/**
 * Parses a `requirements.txt` file. Each pinned line gives one direct runtime record.
 * @param {string} text
 * @returns {{ packages: ReturnType<typeof buildRecords>['packages'], rootDependencies: string[], note?: string }}
 */
export function parseRequirements(text) {
  const lines = text.replace(/\\\r?\n/g, ' ').split(/\r?\n/);
  /** @type {Node[]} */
  const nodes = [];
  let unpinned = 0;
  for (const raw of lines) {
    const line = raw.replace(/(^|\s)#.*$/, '').trim();
    if (!line || line.startsWith('-')) continue;
    const cut = line.search(/\s--/);
    const spec = (cut === -1 ? line : line.slice(0, cut)).split(';')[0].trim();
    const options = cut === -1 ? '' : line.slice(cut);
    const match = PINNED.exec(spec);
    if (!match) {
      unpinned += 1;
      continue;
    }
    const hashes = [...options.matchAll(/--hash[=\s]+(\S+)/g)].map((m) => m[1]);
    nodes.push({ name: normalName(match[1]), version: match[2], integrity: sriOf(hashes), resolved: null, edges: [] });
  }
  const result = buildRecords(nodes, { runtime: [], dev: [] }, new Set(nodes.map((n) => n.name)));
  if (!unpinned) return result;
  return { ...result, note: `${unpinned} requirement ${unpinned === 1 ? 'line names' : 'lines name'} no pinned version` };
}
