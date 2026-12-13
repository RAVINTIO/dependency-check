// A fake GitHub API, a fake OSV API, fake EPSS and KEV feeds, and a fake npm registry for the scan and CLI tests.
// They never touch the network.

import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

import { OSV_API_BASE } from '../../../lib/osv.mjs';
import { EPSS_API_BASE } from '../../../lib/epss.mjs';
import { KEV_URL } from '../../../lib/kev.mjs';
import { REGISTRY_URL } from '../../../lib/registry.mjs';
import { POPULAR_URL } from '../../../lib/popular.mjs';
import { DEPSDEV_URL } from '../../../lib/depsdev.mjs';
import { parseLockfile } from '../../../lib/lockfile.mjs';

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
 * @property {Record<string, { score: number, percentile: number }>} [epss] EPSS scores by CVE id. None by default.
 * @property {string} [epssApiBase] The EPSS base URL that the fake answers.
 * @property {string[]} [kev] The CVE ids in the fake KEV catalogue. None by default.
 * @property {string} [kevUrl] The KEV file URL that the fake answers.
 * @property {FakeRegistry} [registry] The packuments the fake npm registry knows, or `'down'` for a 503 on every call.
 * @property {string} [registryUrl] The registry base URL that the fake answers.
 * @property {string[] | 'down'} [popular] The popular names the fake list holds, or `'down'` for a 503.
 * @property {string} [popularUrl] The popular list URL that the fake answers.
 * @property {FakeDepsDev} [depsdev] The deps.dev projects the fake knows. None by default, so each lookup answers 404.
 * @property {string} [depsDevUrl] The deps.dev base URL that the fake answers.
 * @property {FakeSearch} [search] The search numbers by package name. None by default, so each search finds nothing.
 * @property {Record<string, Buffer>} [archives] Repo archive bytes by full name. A repo with none answers 404.
 * @property {Record<string, { paths: string[], truncated: boolean }>} [trees] Tree answers by full name, in place of the lockfile paths.
 */

/**
 * @typedef {Record<string, { weekly: unknown, monthly: unknown, dependents: unknown }>} FakeSearch
 */

/**
 * @typedef {Record<string, object> | 'down'} FakeDepsDev
 *   deps.dev project bodies by lower-case `owner/repo`, or `'down'` for a 503 on every call.
 */

const DEPSDEV_PROJECT = /^\/v3\/projects\/github\.com%2F([^%/]+)%2F([^%/]+)$/;

/**
 * Answers one deps.dev project request, or returns null when the request goes elsewhere.
 * @param {URL} url
 * @param {FakeDepsDev} depsdev
 * @param {string} depsDevUrl
 * @returns {Response | null}
 */
function answerDepsDev(url, depsdev, depsDevUrl) {
  if (url.origin !== new URL(depsDevUrl).origin) return null;
  if (depsdev === 'down') return new Response('unavailable', { status: 503 });
  const match = DEPSDEV_PROJECT.exec(url.pathname);
  const key = match ? `${match[1]}/${match[2]}` : '';
  if (!Object.hasOwn(depsdev, key)) return Response.json({ code: 5, message: 'project not found' }, { status: 404 });
  return Response.json(depsdev[key]);
}

/** The popular names that the fake list holds by default. */
export const POPULAR_NAMES = ['express', 'lodash', 'react', 'cross-env', 'request', 'chalk', 'debug'];

/**
 * Answers the popular list request, or returns null when the request goes elsewhere.
 * The body has the shape of the npm-high-impact file.
 * @param {URL} url
 * @param {string[] | 'down'} popular
 * @param {string} popularUrl
 * @returns {Response | null}
 */
function answerPopular(url, popular, popularUrl) {
  if (url.href !== new URL(popularUrl).href) return null;
  if (popular === 'down') return new Response('unavailable', { status: 503 });
  const lines = popular.map((name) => `  '${name}',`).join('\n');
  return new Response(`export const top = [\n${lines}\n]\n`, { status: 200 });
}

/**
 * @typedef {Record<string, object> | 'down'} FakeRegistry Packuments by package name, or `'down'`.
 */

/** A publish date far enough back that no age rule fires. */
export const OLD_DATE = '2020-01-01T00:00:00.000Z';

/**
 * Builds the packuments that a registry would hold for each lockfile: every
 * package version with its lockfile hash and an old publish date.
 * @param {string[]} lockfiles Lockfile texts. A text that does not parse adds nothing.
 * @returns {Record<string, { versions: Record<string, object>, time: Record<string, string> }>}
 */
export function registryFor(lockfiles) {
  /** @type {Record<string, { versions: Record<string, object>, time: Record<string, string> }>} */
  const registry = {};
  for (const text of lockfiles) {
    let packages;
    try {
      ({ packages } = parseLockfile(text));
    } catch {
      continue;
    }
    for (const pkg of packages) {
      const doc = (registry[pkg.name] ??= { versions: {}, time: { created: OLD_DATE } });
      const dist = typeof pkg.integrity === 'string' ? { integrity: pkg.integrity } : {};
      doc.versions[pkg.version] = { name: pkg.name, version: pkg.version, dist };
      doc.time[pkg.version] = OLD_DATE;
    }
  }
  return registry;
}

/**
 * Answers one npm registry request, or returns null when the request goes elsewhere.
 * A known name gets its packument, an unknown name gets 404, and `'down'` gets 503.
 * A search answers the numbers for its exact name, or no result.
 * @param {URL} url
 * @param {FakeRegistry} registry
 * @param {string} registryUrl
 * @returns {Response | null}
 */
function answerRegistry(url, registry, registryUrl, search = {}) {
  if (url.origin !== new URL(registryUrl).origin) return null;
  if (registry === 'down') return Response.json({ error: 'Service Unavailable' }, { status: 503 });
  if (url.pathname === '/-/v1/search') {
    const text = url.searchParams.get('text') ?? '';
    const hit = Object.hasOwn(search, text) ? search[text] : null;
    const objects = hit ? [{ downloads: { weekly: hit.weekly, monthly: hit.monthly }, dependents: hit.dependents, package: { name: text } }] : [];
    return Response.json({ objects, total: objects.length });
  }
  const name = decodeURIComponent(url.pathname.slice(1));
  const doc = Object.hasOwn(registry, name) ? registry[name] : null;
  if (!doc) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ name, ...doc });
}

const EPSS_PATH = '/data/v1/epss';

/**
 * Answers one EPSS or KEV request, or returns null when the request goes to neither feed.
 * EPSS answers a row for each asked CVE that it knows. KEV answers the whole catalogue.
 * @param {URL} url
 * @param {Required<Pick<FakeOsvOptions, 'epss' | 'epssApiBase' | 'kev' | 'kevUrl'>>} feeds
 * @returns {Response | null}
 */
function answerFeed(url, { epss, epssApiBase, kev, kevUrl }) {
  if (url.origin === new URL(epssApiBase).origin && url.pathname === EPSS_PATH) {
    const asked = (url.searchParams.get('cve') ?? '').split(',');
    const data = asked
      .filter((cve) => cve in epss)
      .map((cve) => ({ cve, epss: String(epss[cve].score), percentile: String(epss[cve].percentile), date: '2026-12-12' }));
    return Response.json({ status: 'OK', total: data.length, data });
  }
  if (url.href === new URL(kevUrl).href) {
    const vulnerabilities = kev.map((cveID) => ({ cveID, knownRansomwareCampaignUse: 'Unknown' }));
    return Response.json({ catalogVersion: '2026.12.12', count: vulnerabilities.length, vulnerabilities });
  }
  return null;
}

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
 * It also answers the OSV API, EPSS, and KEV, with no advisories, no EPSS scores,
 * and an empty KEV catalogue unless the options supply some.
 * Its npm registry holds every package version in the lockfiles unless the options supply a registry.
 * A null lockfile lists no lockfile in the tree. Every call lands in `calls`, the OSV, EPSS, and KEV calls too.
 * A repo value may map lockfile paths to text, for a repo with several lockfiles. A null text then answers 404.
 * @param {Record<string, string | null | Record<string, string | null>>} lockfiles Lockfile text by repo full name.
 * @param {FakeOsvOptions} [options]
 */
export function fakeGitHub(
  lockfiles,
  {
    osv = {},
    osvApiBase = OSV_API_BASE,
    epss = {},
    epssApiBase = EPSS_API_BASE,
    kev = [],
    kevUrl = KEV_URL,
    registry = registryFor(Object.values(lockfiles).flatMap((value) =>
      (value !== null && typeof value === 'object' ? Object.values(value) : [value]).filter((text) => typeof text === 'string'))),
    registryUrl = REGISTRY_URL,
    popular = POPULAR_NAMES,
    popularUrl = POPULAR_URL,
    depsdev = {},
    depsDevUrl = DEPSDEV_URL,
    search = {},
    archives = {},
    trees = {},
  } = {},
) {
  /** @param {string} fullName */
  const filesOf = (fullName) => {
    const value = lockfiles[fullName];
    if (value !== null && typeof value === 'object') return value;
    return typeof value === 'string' ? { 'package-lock.json': value } : {};
  };
  /** @type {Array<{ url: URL, init: RequestInit | undefined }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push({ url, init });
    if (isOsvRequest(url, osvApiBase)) return answerOsv(url, init, osv);
    const feed =
      answerFeed(url, { epss, epssApiBase, kev, kevUrl }) ??
      answerPopular(url, popular, popularUrl) ??
      answerDepsDev(url, depsdev, depsDevUrl) ??
      answerRegistry(url, registry, registryUrl, search);
    if (feed) return feed;
    if (url.pathname === '/user/repos') {
      return Response.json(Object.keys(lockfiles).map(apiRepo));
    }
    const archive = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)\/tarball$/);
    if (archive && archives[`${archive[1]}/${archive[2]}`]) return new Response(archives[`${archive[1]}/${archive[2]}`], { status: 200 });
    const tree = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)\/git\/trees\/[^/]+$/);
    if (tree) {
      const fullName = `${decodeURIComponent(tree[1])}/${decodeURIComponent(tree[2])}`;
      if (!(fullName in lockfiles)) return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
      const listed = trees[fullName] ?? { paths: Object.keys(filesOf(fullName)), truncated: false };
      return Response.json({ sha: 'fake', tree: listed.paths.map((path) => ({ path, type: 'blob' })), truncated: listed.truncated });
    }
    const match = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)\/contents\/(.+)$/);
    const fullName = match ? `${decodeURIComponent(match[1])}/${decodeURIComponent(match[2])}` : '';
    const text = match ? filesOf(fullName)[match[3].split('/').map(decodeURIComponent).join('/')] : undefined;
    if (typeof text === 'string') return new Response(text, { status: 200 });
    return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
  };
  return { fetch, calls };
}

/**
 * Returns a fake fetch that answers the OSV API, EPSS, KEV, the popular list, deps.dev, and the npm registry only. Any other call throws.
 * A local scan uses it, so the test proves that the scan calls no GitHub API.
 * Its registry is `'down'` unless the options supply one, as the fake cannot see the local lockfile.
 * Every OSV, EPSS, KEV, and registry call lands in `calls`.
 * @param {FakeOsvOptions} [options]
 */
export function fakeOsv({
  osv = {},
  osvApiBase = OSV_API_BASE,
  epss = {},
  epssApiBase = EPSS_API_BASE,
  kev = [],
  kevUrl = KEV_URL,
  registry = 'down',
  registryUrl = REGISTRY_URL,
  popular = POPULAR_NAMES,
  popularUrl = POPULAR_URL,
  depsdev = {},
  depsDevUrl = DEPSDEV_URL,
  search = {},
} = {}) {
  /** @type {Array<{ url: URL, init: RequestInit | undefined }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    const response = isOsvRequest(url, osvApiBase)
      ? answerOsv(url, init, osv)
      : (answerFeed(url, { epss, epssApiBase, kev, kevUrl }) ??
        answerPopular(url, popular, popularUrl) ??
        answerDepsDev(url, depsdev, depsDevUrl) ??
        answerRegistry(url, registry, registryUrl, search));
    if (!response) throw new Error('this test must not call any API but OSV, EPSS, KEV, the popular list, deps.dev, or the npm registry');
    calls.push({ url, init });
    return response;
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

const SIGSTORE_TARBALL = new URL('../tarball/sigstore-3.0.0.tgz', import.meta.url);
const SIGSTORE_ATTESTATIONS = new URL('../sigstore/sigstore-3.0.0.json', import.meta.url);
/** The integrity of the real sigstore 3.0.0 tarball. */
export const SIGSTORE_INTEGRITY =
  'sha512-PHMifhh3EN4loMcHCz6l3v/luzgT3za+9f8subGgeMNjbJjzH4Ij/YoX3Gvu+kaouJRIlVdTHHCREADYf+ZteA==';
/** The source commit that the real sigstore 3.0.0 bundle names. */
export const SIGSTORE_COMMIT = '3a57a741bfb9f7c3bca69b63e170fc28e9432e69';

/** A v3 lockfile with the real sigstore 3.0.0 from the npm registry. */
export const SIGSTORE_LOCKFILE = JSON.stringify({
  lockfileVersion: 3,
  packages: {
    '': { name: 'app', dependencies: { sigstore: '3.0.0' } },
    'node_modules/sigstore': {
      version: '3.0.0',
      resolved: 'https://registry.npmjs.org/sigstore/-/sigstore-3.0.0.tgz',
      integrity: SIGSTORE_INTEGRITY,
    },
  },
});

/** The source tree of the sigstore-js commit: the package folder holds `src/`, never `dist/`. */
export const SIGSTORE_TREE = [
  'package.json',
  'packages/client/package.json',
  'packages/client/src/config.ts',
  'packages/client/src/index.ts',
  'packages/client/src/sigstore.ts',
];

/**
 * Wraps a fake fetch so that it also serves the real sigstore 3.0.0 packument, bundle, and tarball,
 * and the tree and package.json name of its source commit. Every call it answers lands in `calls`.
 * @param {typeof globalThis.fetch} inner
 * @param {{ tree?: string[], provenance?: boolean }} [options]
 */
export function withSigstoreSource(inner, { tree = SIGSTORE_TREE, provenance = true } = {}) {
  /** @type {Array<{ url: URL, init: RequestInit | undefined }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    const { pathname } = url;
    if (url.origin === new URL(REGISTRY_URL).origin && pathname === '/sigstore') {
      calls.push({ url, init });
      const dist = { integrity: SIGSTORE_INTEGRITY };
      if (provenance) dist.attestations = { url: 'x', provenance: { predicateType: 'https://slsa.dev/provenance/v1' } };
      const repository = { type: 'git', url: 'git+https://github.com/sigstore/sigstore-js.git', directory: 'packages/client' };
      return Response.json({ name: 'sigstore', versions: { '3.0.0': { dist, repository } }, time: {} });
    }
    if (pathname === '/-/npm/v1/attestations/sigstore@3.0.0') {
      calls.push({ url, init });
      return new Response(await readFile(SIGSTORE_ATTESTATIONS), { status: 200 });
    }
    if (pathname === '/sigstore/-/sigstore-3.0.0.tgz') {
      calls.push({ url, init });
      return new Response(await readFile(SIGSTORE_TARBALL), { status: 200 });
    }
    if (pathname === `/repos/sigstore/sigstore-js/git/trees/${SIGSTORE_COMMIT}`) {
      calls.push({ url, init });
      return Response.json({ sha: SIGSTORE_COMMIT, truncated: false, tree: tree.map((path) => ({ path, type: 'blob' })) });
    }
    if (pathname === '/repos/sigstore/sigstore-js/contents/packages/client/package.json') {
      calls.push({ url, init });
      return Response.json({ name: 'sigstore', version: '3.0.0' });
    }
    return inner(input, init);
  };
  return { fetch, calls };
}

/**
 * Packs files into a gzip tarball under the `package/` folder, as npm does.
 * @param {Record<string, string>} files File text by path.
 * @returns {Buffer}
 */
export function packTarball(files) {
  /** @type {Buffer[]} */
  const parts = [];
  for (const [name, text] of Object.entries(files)) {
    const body = Buffer.from(text);
    const header = Buffer.alloc(512);
    header.write(`package/${name}`, 0, 100, 'utf8');
    const octal = (offset, length, value) => header.write(`${value.toString(8).padStart(length - 1, '0')}\0`, offset, length, 'ascii');
    octal(100, 8, 0o644);
    octal(108, 8, 0);
    octal(116, 8, 0);
    octal(124, 12, body.length);
    octal(136, 12, 0);
    header.write('0', 156, 1, 'ascii');
    header.write('ustar\0', 257, 6, 'ascii');
    header.write('00', 263, 2, 'ascii');
    header.fill(0x20, 148, 156);
    let sum = 0;
    for (const byte of header) sum += byte;
    header.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148, 8, 'ascii');
    parts.push(header, body, Buffer.alloc((512 - (body.length % 512)) % 512));
  }
  parts.push(Buffer.alloc(1024));
  return gzipSync(Buffer.concat(parts));
}

/**
 * Returns the sha512 SRI string of some bytes.
 * @param {Buffer} bytes
 */
export function sriOf(bytes) {
  return `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
}

/**
 * Wraps a fake fetch so that it also serves tarballs by URL path. Every tarball call lands in `calls`.
 * @param {typeof globalThis.fetch} inner
 * @param {Record<string, Buffer>} tarballs Tarball bytes by path, such as `/w/-/w-1.0.1.tgz`.
 */
export function withTarballs(inner, tarballs) {
  /** @type {Array<{ url: URL, init: RequestInit | undefined }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    if (url.origin === new URL(REGISTRY_URL).origin && Object.hasOwn(tarballs, url.pathname)) {
      calls.push({ url, init });
      return new Response(tarballs[url.pathname], { status: 200 });
    }
    return inner(input, init);
  };
  return { fetch, calls };
}
