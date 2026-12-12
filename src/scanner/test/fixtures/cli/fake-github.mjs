// A fake GitHub API for the scan and CLI tests. It never touches the network.

import { readFile } from 'node:fs/promises';

/** The v3 lockfile fixture: three package versions with integrity, one without. */
export const V3_LOCKFILE_DIR = new URL('./v3/', import.meta.url);

/** @returns {Promise<string>} */
export function readV3Lockfile() {
  return readFile(new URL('package-lock.json', V3_LOCKFILE_DIR), 'utf8');
}

/**
 * Builds a repo record in the shape that the GitHub API returns.
 * @param {string} fullName
 */
function apiRepo(fullName) {
  const [owner, name] = fullName.split('/');
  return {
    full_name: fullName,
    name,
    owner: { login: owner },
    default_branch: 'main',
    archived: false,
    private: false,
  };
}

/**
 * Returns a fake fetch that serves one page of repos and a lockfile per repo.
 * A null lockfile answers 404. Every call lands in `calls`.
 * @param {Record<string, string | null>} lockfiles Lockfile text by repo full name.
 */
export function fakeGitHub(lockfiles) {
  /** @type {Array<{ url: URL, init: RequestInit | undefined }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push({ url, init });
    if (url.pathname === '/user/repos') {
      return Response.json(Object.keys(lockfiles).map(apiRepo));
    }
    const match = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)\/contents\/package-lock\.json$/);
    const fullName = match ? `${decodeURIComponent(match[1])}/${decodeURIComponent(match[2])}` : '';
    const text = lockfiles[fullName];
    if (typeof text === 'string') return new Response(text, { status: 200 });
    return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
  };
  return { fetch, calls };
}

/**
 * Returns a fake fetch that answers every call with one failure status.
 * @param {number} status
 * @param {Record<string, string>} [headers]
 * @returns {typeof globalThis.fetch}
 */
export function failingFetch(status, headers = {}) {
  return async () => new Response(JSON.stringify({ message: 'failure' }), { status, headers });
}

/**
 * Builds a v3 lockfile text with the given count of package versions.
 * @param {number} count
 * @returns {string}
 */
export function generateLockfile(count) {
  /** @type {Record<string, object>} */
  const packages = { '': { name: 'big-app', version: '1.0.0', dependencies: {} } };
  for (let i = 0; i < count; i += 1) {
    const entry = { version: `1.0.${i}`, resolved: `https://registry.npmjs.org/pkg-${i}/-/pkg-${i}-1.0.${i}.tgz` };
    if (i % 2 === 0) entry.integrity = `sha512-${Buffer.from(`pkg-${i}`).toString('base64')}`;
    packages[`node_modules/pkg-${i}`] = entry;
  }
  return JSON.stringify({ name: 'big-app', version: '1.0.0', lockfileVersion: 3, requires: true, packages });
}

/** A check that blocks every package version, for exit code tests. */
export const alwaysBlock = {
  id: 'always-block',
  run() {
    return [{ checkId: 'always-block', severity: 'block', points: 100, reason: 'test check blocks every package' }];
  },
};
