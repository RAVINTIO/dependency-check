// Source iteration: a local folder or each GitHub repo, with its lockfiles read on demand.

import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  listRepos,
  listTree,
  fetchLockfile,
  GitHubError,
  AuthError,
  RateLimitError,
  LockfileTooLargeError,
} from '../github.mjs';
import { findLockfiles, walkLockfiles } from '../lockfile-search.mjs';
import { SBT_OFF } from '../sbt-classpath.mjs';
import { readFolderImports } from '../imports.mjs';
import { createRepoArchiveClient } from '../repo-archive.mjs';
import {
  MAVEN_OFF,
  TOO_LARGE,
  TREE_TRUNCATED,
  WALK_INCOMPLETE,
  adapterOf,
  isPomPath,
  isSbtPath,
  overflowSkips,
  readLocalLockfile,
  searchSkips,
  siblingPath,
} from './local.mjs';

/** @typedef {import('./local.mjs').LockfileRead} LockfileRead */
/** @typedef {import('./local.mjs').LockfileSource} LockfileSource */

/**
 * Yields a local folder as one source, with each lockfile the walk finds.
 * @param {string} dir
 * @param {import('../maven-tree.mjs').MavenResolver | undefined} resolveMaven
 * @param {import('../sbt-classpath.mjs').SbtResolver | undefined} resolveSbt
 * @returns {AsyncGenerator<LockfileSource>}
 */
export async function* localSources(dir, resolveMaven, resolveSbt) {
  const walk = await walkLockfiles(dir);
  const lockfiles = walk.lockfiles.map((relative) => ({
    path: relative,
    adapter: adapterOf(relative),
    read: () => {
      const file = path.join(dir, ...relative.split('/'));
      if (isSbtPath(relative)) return resolveSbt ? resolveSbt(path.dirname(file)) : Promise.resolve({ text: null, reason: SBT_OFF });
      if (!isPomPath(relative)) return readLocalLockfile(file, relative);
      // A root pom gives the resolver's tree, and only when the person asked for it (ADR-0037).
      return resolveMaven ? resolveMaven(path.dirname(file)) : Promise.resolve({ text: null, reason: MAVEN_OFF });
    },
    readSibling: (/** @type {string} */ name) => {
      const sibling = siblingPath(relative, name);
      return readLocalLockfile(path.join(dir, ...sibling.split('/')), sibling);
    },
    listPaths: () => walk.manifests,
  }));
  const unread = [...overflowSkips(walk.overflow), ...(walk.complete ? [] : searchSkips(WALK_INCOMPLETE))];
  yield { fullName: `local:${dir}`, archived: false, lockfiles, unread, readImports: () => readFolderImports(dir) };
}

/**
 * Yields each repo the token can reach, with the lockfiles its default branch tree lists.
 * Each lockfile is fetched only when the scan reads it.
 * @param {import('../github.mjs').ClientOptions} client
 * @param {import('../maven-tree.mjs').MavenResolver | undefined} resolveMaven
 * @param {import('../sbt-classpath.mjs').SbtResolver | undefined} resolveSbt
 * @returns {AsyncGenerator<LockfileSource>}
 */
export async function* githubSources(client, resolveMaven, resolveSbt) {
  const archives = createRepoArchiveClient(client);
  for (const repo of await listRepos(client)) {
    const { fullName, archived } = repo;
    const [owner, name] = fullName.split('/');
    const readImports = () => archives.imports(owner ?? '', name ?? '');
    // With --maven, the first root pom.xml extracts the repo archive into a scratch folder (ADR-0052).
    /** @type {Promise<{ dir: string, reason?: string }> | null} */
    let checkout = null;
    const scratch = () =>
      (checkout ??= (async () => {
        const dir = await mkdtemp(path.join(tmpdir(), 'dependency-check-repo-'));
        const extracted = await archives.extract(owner ?? '', name ?? '', dir);
        return extracted.ok ? { dir } : { dir, reason: `repo archive not read: ${extracted.reason}` };
      })());
    /** @param {string} relative */
    const resolvePom = async (relative) => {
      if (!resolveMaven) return { text: null, reason: MAVEN_OFF };
      const { dir, reason } = await scratch();
      if (reason) return { text: null, reason };
      return resolveMaven(path.join(dir, ...path.posix.dirname(relative).split('/')));
    };
    /** @param {string} relative */
    const resolveBuild = async (relative) => {
      if (!resolveSbt) return { text: null, reason: SBT_OFF };
      const { dir, reason } = await scratch();
      if (reason) return { text: null, reason };
      return resolveSbt(path.join(dir, ...path.posix.dirname(relative).split('/')));
    };
    const cleanup = async () => {
      if (checkout) await rm((await checkout).dir, { recursive: true, force: true });
    };
    let tree;
    try {
      tree = await listTree({ ...client, repo });
    } catch (error) {
      // One failing repo must not stop the scan. Auth and rate limit errors stop it for every repo.
      if (error instanceof AuthError || error instanceof RateLimitError) throw error;
      yield { fullName, archived, lockfiles: [], unread: searchSkips(fetchFailure(error)) };
      continue;
    }
    const found = findLockfiles(tree.paths);
    const lockfiles = found.lockfiles.map((relative) => ({
      path: relative,
      adapter: adapterOf(relative),
      read: () => (isPomPath(relative) ? resolvePom(relative) : isSbtPath(relative) ? resolveBuild(relative) : fetchRepoLockfile(client, repo, relative)),
      readSibling: (/** @type {string} */ name) => fetchRepoLockfile(client, repo, siblingPath(relative, name)),
      listPaths: () => tree.paths.filter((file) => file === 'package.json' || file.endsWith('/package.json')),
    }));
    const unread = [...overflowSkips(found.overflow), ...(tree.truncated ? searchSkips(TREE_TRUNCATED) : [])];
    yield { fullName, archived, lockfiles, unread, readImports, cleanup };
  }
}

/**
 * Fetches one lockfile of a repo. A failure other than auth or a rate limit becomes a skip reason.
 * @param {import('../github.mjs').ClientOptions} client
 * @param {import('../github.mjs').Repo} repo
 * @param {string} relative
 * @returns {Promise<LockfileRead>}
 */
async function fetchRepoLockfile(client, repo, relative) {
  try {
    const text = await fetchLockfile({ ...client, repo, path: relative });
    return text === null ? { text: null, reason: `${relative} not found on the default branch`, missing: true } : { text };
  } catch (error) {
    if (error instanceof AuthError || error instanceof RateLimitError) throw error;
    return { text: null, reason: fetchFailure(error) };
  }
}

/**
 * Names a failed lockfile fetch without its message, which may hold request detail.
 * @param {unknown} error
 * @returns {string}
 */
function fetchFailure(error) {
  if (error instanceof LockfileTooLargeError) return TOO_LARGE;
  if (error instanceof GitHubError) return `GitHub error ${error.status}`;
  const name = error instanceof Error ? error.name : 'unknown error';
  return `lockfile fetch failed: ${name}`;
}
