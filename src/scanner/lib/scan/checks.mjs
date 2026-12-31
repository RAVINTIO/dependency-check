// Check wiring: the default checks and the release-data clients, one client per feed.

import { DEFAULT_CHECKS } from '../score.mjs';
import { createOsvClient } from '../osv.mjs';
import { createEpssClient } from '../epss.mjs';
import { createKevClient } from '../kev.mjs';
import { createKnownVulnerabilityCheck } from '../checks/known-vulnerability.mjs';
import { createRegistryClient } from '../registry.mjs';
import { createRegistryIdentityCheck } from '../checks/registry-identity.mjs';
import { createPopularClient } from '../popular.mjs';
import { createNameTrapsCheck } from '../checks/name-traps.mjs';
import { createAttestationClient } from '../attestations.mjs';
import { createBuildProvenanceCheck } from '../checks/build-provenance.mjs';
import { createSourceDiffCheck } from '../checks/source-diff.mjs';
import { createSourceTreeClient } from '../source-tree.mjs';
import { createTarballClient } from '../tarball.mjs';
import { createPypiArchiveClient } from '../pypi-archive.mjs';
import { createGemArchiveClient } from '../gem-archive.mjs';
import { createDepsDevClient } from '../depsdev.mjs';
import { createSwiftInfoClient } from '../swift-info.mjs';
import { createActionsInfoClient } from '../actions-info.mjs';
import { createCranInfoClient } from '../cran-info.mjs';
import { createHackageInfoClient } from '../hackage-info.mjs';
import { identityDataClients, registryDataClients } from '../registry-data.mjs';
import { createPubInfoClient } from '../pub-info.mjs';
import { createHexInfoClient } from '../hex-info.mjs';
import { createMaintenanceHealthCheck } from '../checks/maintenance-health.mjs';
import { createReleaseBehaviourCheck } from '../checks/release-behaviour.mjs';
import { createCapabilityDiffCheck } from '../checks/capability-diff.mjs';
import { createLicenceCheck } from '../checks/licence.mjs';
import { createCppPortsClient } from '../cpp-ports.mjs';
import { createPypiInfoClient, createPypiProjectClient } from '../pypi-info.mjs';
import { createDepsDevVersionClient } from '../depsdev-versions.mjs';
import { createRubyGemsInfoClient } from '../rubygems-info.mjs';
import { createPackagistInfoClient } from '../packagist-info.mjs';
import { createUnusedDependencyCheck } from '../checks/unused-dependency.mjs';
import { createReputationCheck } from '../checks/reputation.mjs';
import { createNpmSearchClient } from '../npmsearch.mjs';

/** @typedef {import('../score.mjs').Check} Check */

/**
 * @typedef {object} FeedOptions
 * @property {typeof globalThis.fetch} fetch The fetch for OSV, EPSS, and KEV. It never holds the GitHub token.
 * @property {string} osvApiBase
 * @property {string} epssApiBase
 * @property {string} kevUrl
 * @property {string} registryUrl
 * @property {string} popularUrl
 * @property {boolean} publicLookup
 * @property {() => Date} now
 * @property {{ fetch: typeof globalThis.fetch, apiBase?: string, token?: string }} github
 *   The GitHub fetch, API base, and token, used for source commit trees only.
 * @property {boolean} sourceDiff Whether the source-diff check runs.
 * @property {string} depsDevUrl
 * @property {boolean} capabilityDiff Whether the capability-diff check runs.
 * @property {boolean} reputation Whether the reputation check runs.
 * @property {readonly string[]} allowLicences Licence ids the licence check treats as approved.
 */

/**
 * Builds the default checks with one client per feed, so every cache spans the run.
 * Each registry check has its own registry client. Only the source tree client gets the GitHub token.
 * @param {FeedOptions} feeds
 * @returns {Check[]}
 */
export function defaultChecks({ fetch, osvApiBase, epssApiBase, kevUrl, registryUrl, popularUrl, publicLookup, now, github, sourceDiff, depsDevUrl, capabilityDiff, reputation, allowLicences }) {
  const client = createOsvClient({ fetch, apiBase: osvApiBase });
  const epss = createEpssClient({ fetch, apiBase: epssApiBase });
  const kev = createKevClient({ fetch, url: kevUrl });
  const registry = createRegistryClient({ fetch, url: registryUrl });
  const popular = createPopularClient({ fetch, url: popularUrl });
  // Public lookups of private names get their own client, so their failure never stops identity lookups.
  const publicNames = createRegistryClient({ fetch, url: registryUrl });
  const attestations = createAttestationClient({ fetch, url: registryUrl });
  // Source diff and capability diff share one tarball client, so each tarball downloads once per run.
  const tarballs = createTarballClient({ fetch, url: registryUrl });
  // The licence and maintenance checks share one port client, so each recipe or port downloads once per run.
  const ports = createCppPortsClient({ fetch });
  // The same holds for the release-data clients: each version reads once per run.
  const depsdev = createDepsDevClient({ fetch, url: depsDevUrl });
  const infos = releaseInfoClients({ fetch, depsDevUrl, depsdev });
  // The identity and reputation checks share the registry-data clients, so each registry read happens once per run.
  const registryData = registryDataClients({ fetch, github });
  return [
    ...DEFAULT_CHECKS,
    createKnownVulnerabilityCheck({ client, epss, kev }),
    createRegistryIdentityCheck({ client: registry, now, hashes: identityDataClients({ fetch, data: registryData }), pypi: createPypiProjectClient({ fetch }), publicLookup, tarballs, pypiArchives: createPypiArchiveClient({ fetch }), gemArchives: createGemArchiveClient({ fetch, now }) }),
    createNameTrapsCheck({ popular, registry: publicNames, publicLookup }),
    createBuildProvenanceCheck({ registry, attestations }),
    createSourceDiffCheck({
      registry,
      attestations,
      tarballs,
      sourceTrees: createSourceTreeClient(github),
      enabled: sourceDiff,
    }),
    createMaintenanceHealthCheck({ registry, depsdev, ports, infos, now }),
    createReleaseBehaviourCheck({ registry, now }),
    createCapabilityDiffCheck({ registry, tarballs, now, enabled: capabilityDiff }),
    createReputationCheck({ registry, search: createNpmSearchClient({ fetch, url: registryUrl }), now, enabled: reputation, stats: registryData }),
    createLicenceCheck({ registry, allowLicences, ports, infos }),
    createUnusedDependencyCheck(),
  ];
}

/**
 * Creates the release-data clients of the licence and maintenance checks, by ecosystem (ADR-0053 to ADR-0062).
 * @param {{ fetch: typeof globalThis.fetch, depsDevUrl?: string, depsdev?: import('../depsdev.mjs').DepsDevClient }} options
 * @returns {Map<string, any>}
 */
export function releaseInfoClients({ fetch, depsDevUrl, depsdev = createDepsDevClient({ fetch, url: depsDevUrl }) }) {
  return new Map([
    ['pypi', createPypiInfoClient({ fetch })],
    ['go', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'go' })],
    ['cargo', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'cargo' })],
    ['gem', createRubyGemsInfoClient({ fetch })],
    ['composer', createPackagistInfoClient({ fetch })],
    ['nuget', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'nuget' })],
    ['maven', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'maven' })],
    ['swift', createSwiftInfoClient({ depsdev })],
    ['pub', createPubInfoClient({ fetch })],
    ['hex', createHexInfoClient({ fetch })],
    ['actions', createActionsInfoClient({ depsdev })],
    ['cran', createCranInfoClient({ fetch, owner: 'cran' })],
    ['bioconductor', createCranInfoClient({ fetch, owner: 'bioc' })],
    ['hackage', createHackageInfoClient({ fetch })],
  ]);
}
