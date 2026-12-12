// A fake GitHub API and a fake OSV API for the scan and CLI tests. They never touch the network.

import { readFile } from 'node:fs/promises';

import { OSV_API_BASE } from '../../../lib/osv.mjs';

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
 * @typedef {Record<string, object[]>} OsvAdvisories OSV records by `name@version`.
 */

/**
 * @typedef {object} FakeOsvOptions
 * @property {OsvAdvisories} [osv] The advisories the fake OSV knows. None by default.
 * @property {string} [osvApiBase] The OSV base URL that the fake answers.
 */

/**
 * Answers one OSV request from the advisories.
 * The batch query answers one result per query. A package version with no advisory gets an empty result.
 * @param {URL} url
 * @param {RequestInit | undefined} init
 * @param {OsvAdvisories} advisories
 * @returns {Response}
 */
function answerOsv(url, init, advisories) {
  if (init?.method === 'POST' && url.pathname === '/v1/querybatch') {
    const { queries } = JSON.parse(String(init.body));
    const results = queries.map((/** @type {any} */ query) => {
      const records = advisories[`${query.package.name}@${query.version}`] ?? [];
      if (records.length === 0) return {};
      return { vulns: records.map((/** @type {any} */ record) => ({ id: record.id, modified: record.modified })) };
    });
    return Response.json({ results });
  }
  const match = url.pathname.match(/^\/v1\/vulns\/([^/]+)$/);
  const id = match ? decodeURIComponent(match[1]) : '';
  const record = Object.values(advisories)
    .flat()
    .find((/** @type {any} */ entry) => entry.id === id);
  if (record) return Response.json(record);
  return new Response(JSON.stringify({ code: 5, message: 'Bug not found' }), { status: 404 });
}

/**
 * Tells whether a request goes to the fake OSV.
 * @param {URL} url
 * @param {string} osvApiBase
 */
function isOsvRequest(url, osvApiBase) {
  return url.origin === new URL(osvApiBase).origin;
}

/**
 * Returns a fake fetch that serves one page of repos and a lockfile per repo.
 * It also answers the OSV API, with no advisories unless the options supply some.
 * A null lockfile answers 404. Every call lands in `calls`, the OSV calls too.
 * @param {Record<string, string | null>} lockfiles Lockfile text by repo full name.
 * @param {FakeOsvOptions} [options]
 */
export function fakeGitHub(lockfiles, { osv = {}, osvApiBase = OSV_API_BASE } = {}) {
  /** @type {Array<{ url: URL, init: RequestInit | undefined }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push({ url, init });
    if (isOsvRequest(url, osvApiBase)) return answerOsv(url, init, osv);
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
 * Returns a fake fetch that answers the OSV API only. Any other call throws.
 * A local scan uses it, so the test proves that the scan calls no GitHub API.
 * @param {FakeOsvOptions} [options]
 */
export function fakeOsv({ osv = {}, osvApiBase = OSV_API_BASE } = {}) {
  /** @type {Array<{ url: URL, init: RequestInit | undefined }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    if (!isOsvRequest(url, osvApiBase)) throw new Error('this test must not call any API but OSV');
    calls.push({ url, init });
    return answerOsv(url, init, osv);
  };
  return { fetch, calls };
}

/** A HIGH advisory for `a@1.4.0` in the v3 fixture. Version 1.4.2 fixes it. */
export const HIGH_ADVISORY = {
  id: 'GHSA-aaaa-bbbb-cccc',
  modified: '2026-11-01T00:00:00Z',
  aliases: ['CVE-2026-1234'],
  summary: 'Prototype pollution in a',
  database_specific: { severity: 'HIGH' },
  affected: [
    {
      package: { ecosystem: 'npm', name: 'a' },
      ranges: [{ type: 'SEMVER', events: [{ introduced: '0' }, { fixed: '1.4.2' }] }],
    },
  ],
};

/** A malicious package advisory for `b@2.0.1` in the v3 fixture. */
export const MALICIOUS_ADVISORY = {
  id: 'MAL-2026-0001',
  modified: '2026-11-02T00:00:00Z',
  aliases: [],
  summary: 'Malicious code in b',
  affected: [{ package: { ecosystem: 'npm', name: 'b' }, versions: ['2.0.1'] }],
};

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
