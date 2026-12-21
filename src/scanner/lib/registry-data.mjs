// Reads registry hashes and download data for non-npm packages, by ecosystem (ADR-0070).
// Each client gives `covers(pkg)`, `hashes(pkg)`, and, where the registry has the data, `stats(pkg)`.

import { createCratesDataClient } from './registry-data/crates.mjs';
import { createRubyGemsDataClient } from './registry-data/rubygems.mjs';
import { createPackagistDataClient } from './registry-data/packagist.mjs';
import { createNuGetDataClient, createPubDataClient, createHexDataClient } from './registry-data/nuget-pub-hex.mjs';
import { createDepsDevStatsClient, createGoStatsClient, createSwiftStatsClient, createPypiStatsClient } from './registry-data/stats.mjs';
import { createMavenCentralDataClient } from './registry-data/maven.mjs';

export {
  CRATES_INDEX_URL, CRATES_API_URL, RUBYGEMS_URL, PACKAGIST_REPO_URL, PACKAGIST_URL, NUGET_URL, NUGET_CATALOG, PUB_URL, HEX_URL,
  DEPSDEV_URL, MAVEN_CENTRAL_URL, USER_AGENT, TIMEOUT_MS, MAX_REGISTRY_BYTES, PYPI_STATS_URL, GITHUB_API_URL,
} from './registry-data/shared.mjs';
export { cratesIndexPath, recentDownloads, createCratesDataClient } from './registry-data/crates.mjs';
export { createRubyGemsDataClient } from './registry-data/rubygems.mjs';
export { expandPackagistVersions, packagistRecent, createPackagistDataClient } from './registry-data/packagist.mjs';
export { createNuGetDataClient, createPubDataClient, createHexDataClient } from './registry-data/nuget-pub-hex.mjs';
export { createDepsDevStatsClient, createGoStatsClient, createSwiftStatsClient, createPypiStatsClient } from './registry-data/stats.mjs';
export { createMavenCentralDataClient } from './registry-data/maven.mjs';

/**
 * Creates the registry-data clients by ecosystem.
 * @param {{ fetch: typeof globalThis.fetch, github?: { fetch?: typeof globalThis.fetch, apiBase?: string, token?: string }, cratesIndexUrl?: string, cratesApiUrl?: string, rubyGemsUrl?: string, packagistRepoUrl?: string, packagistUrl?: string, nugetUrl?: string, pubUrl?: string, hexUrl?: string, depsDevUrl?: string, pypiStatsUrl?: string }} options
 * @returns {Map<string, any>}
 */
export function registryDataClients({ fetch, github, cratesIndexUrl, cratesApiUrl, rubyGemsUrl, packagistRepoUrl, packagistUrl, nugetUrl, pubUrl, hexUrl, depsDevUrl, pypiStatsUrl }) {
  const depsDev = (/** @type {string} */ system) => createDepsDevStatsClient({ fetch, url: depsDevUrl, system });
  return new Map(/** @type {[string, any][]} */ ([
    ['cargo', createCratesDataClient({ fetch, indexUrl: cratesIndexUrl, apiUrl: cratesApiUrl })],
    ['gem', createRubyGemsDataClient({ fetch, url: rubyGemsUrl })],
    ['composer', createPackagistDataClient({ fetch, repoUrl: packagistRepoUrl, url: packagistUrl })],
    ['nuget', createNuGetDataClient({ fetch, url: nugetUrl })],
    ['pypi', createPypiStatsClient({ fetch, depsDevUrl, url: pypiStatsUrl })],
    ['maven', depsDev('maven')],
    ['pub', createPubDataClient({ fetch, url: pubUrl })],
    ['hex', createHexDataClient({ fetch, url: hexUrl })],
    ['go', createGoStatsClient({ fetch, url: depsDevUrl })],
    ['swift', createSwiftStatsClient({ fetch: github?.fetch ?? fetch, apiBase: github?.apiBase, token: github?.token, depsDevUrl })],
  ]));
}

/**
 * Creates the registry-identity clients by ecosystem. Maven reads Maven Central, and the rest share the registry-data clients.
 * @param {Parameters<typeof registryDataClients>[0] & { mavenCentralUrl?: string, data?: Map<string, any> }} options
 * @returns {Map<string, any>}
 */
export function identityDataClients({ data, mavenCentralUrl, ...options }) {
  const clients = new Map(data ?? registryDataClients(options));
  clients.set('maven', createMavenCentralDataClient({ fetch: options.fetch, url: mavenCentralUrl }));
  return clients;
}
