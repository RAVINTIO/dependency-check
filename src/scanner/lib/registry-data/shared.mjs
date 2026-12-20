// Shared constants and helpers of the registry-data clients (ADR-0070).

import { getBody, GONE, TIMEOUT_MS } from '../http-get.mjs';
/** The crates.io sparse index. */
export const CRATES_INDEX_URL = 'https://index.crates.io';
/** The crates.io API. */
export const CRATES_API_URL = 'https://crates.io/api/v1';
/** The RubyGems base URL. */
export const RUBYGEMS_URL = 'https://rubygems.org';
/** Packagist metadata. */
export const PACKAGIST_REPO_URL = 'https://repo.packagist.org';
/** The Packagist site API. */
export const PACKAGIST_URL = 'https://packagist.org';
/** The NuGet v3 API. */
export const NUGET_URL = 'https://api.nuget.org/v3';
/** NuGet catalog entries sit under this prefix. */
export const NUGET_CATALOG = 'https://api.nuget.org/v3/catalog0/';
/** crates.io refuses a request with no user agent, so the client names the tool only. */
/** The pub.dev host. */
export const PUB_URL = 'https://pub.dev';
/** The hex.pm host. */
export const HEX_URL = 'https://hex.pm';
/** The deps.dev host. */
export const DEPSDEV_URL = 'https://api.deps.dev';
/** The Maven Central repository base (ADR-0075). */
export const MAVEN_CENTRAL_URL = 'https://repo1.maven.org/maven2';
export const USER_AGENT = 'dependency-check-scanner';
/** The time limit of one read, in milliseconds. */
export { TIMEOUT_MS };
/** The largest registry body a client reads, in bytes. */
export const MAX_REGISTRY_BYTES = 8 * 1024 * 1024;

export const DAY_MS = 86_400_000;
export const CRATE_NAME = /^[A-Za-z0-9_-]{1,64}$/;
export const GEM_NAME = /^[A-Za-z0-9_.-]{1,100}$/;
export const SHA256 = /^[0-9a-f]{64}$/i;
export const COMPOSER_NAME = /^[a-z0-9]([_.-]?[a-z0-9]+)*\/[a-z0-9](([_.]|-{1,2})?[a-z0-9]+)*$/;
export const NUGET_ID = /^[A-Za-z0-9_.-]{1,100}$/;
export const NUGET_VERSION = /^[0-9A-Za-z.+-]{1,64}$/;
export const PUB_NAME = /^[a-z_][a-z0-9_]{0,63}$/;
export const HEX_NAME = /^[a-z][a-z0-9_]{0,63}$/;
export const SEMVER = /^[0-9A-Za-z.+-]{1,64}$/;
export const CRATES_SOURCES = new Set(['registry+https://github.com/rust-lang/crates.io-index', 'sparse+https://index.crates.io/']);
/** A Maven coordinate part. */
export const MAVEN_PART = /^[A-Za-z0-9_.+-]{1,128}$/;
export const SHA1_TOKEN = /^([0-9a-f]{40})(?:\s|$)/i;
/** The pypistats.org base (ADR-0077). */
export const PYPI_STATS_URL = 'https://pypistats.org';
/** A PyPI project name. */
export const PYPI_NAME = /^[A-Za-z0-9]([A-Za-z0-9._-]{0,98}[A-Za-z0-9])?$/;
/** A GitHub owner or repo name. */
export const GITHUB_PART = /^[A-Za-z0-9_.-]{1,100}$/;
/** The GitHub API base. */
export const GITHUB_API_URL = 'https://api.github.com';
export const RUBYGEMS_HOSTS = new Set(['rubygems.org', 'index.rubygems.org']);

/**
 * @typedef {object} RegistryStats
 * @property {boolean} found
 * @property {number | null} created The creation time in milliseconds.
 * @property {number | null} weekly
 * @property {number | null} monthly
 * @property {number | null} dependents
 * @property {number | null} [stars] The stars of the source repo (ADR-0076).
 * @property {number | null} [forks] The forks of the source repo.
 */

/** @param {string} hex */
export const sriOf = (hex) => `sha256-${Buffer.from(hex, 'hex').toString('base64')}`;

/**
 * Reads one body. Gives null on a 404 and throws on any other failure.
 * @param {typeof globalThis.fetch} fetch
 * @param {string} url
 * @param {{ json: boolean, headers?: Record<string, string>, redirect?: 'same-origin' }} options
 */
export async function get(fetch, url, options) {
  const body = await getBody(fetch, url, { ...options, maxBytes: MAX_REGISTRY_BYTES });
  return body === GONE ? null : body;
}
