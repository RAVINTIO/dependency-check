// The NuGet, pub, and Hex registry-data clients (ADR-0070).

import { cached } from '../http-get.mjs';
import { NUGET_URL, NUGET_CATALOG, PUB_URL, HEX_URL, SHA256, NUGET_ID, NUGET_VERSION, PUB_NAME, HEX_NAME, SEMVER, sriOf, get } from './shared.mjs';

/** @typedef {import('./shared.mjs').RegistryStats} RegistryStats */

/**
 * Creates the NuGet client. NuGet serves no download time series, so it gives no `stats`.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createNuGetDataClient({ fetch = globalThis.fetch, url = NUGET_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((target) => get(fetch, target, { json: true }));

  return {
    source: 'NuGet',
    covers: () => true,

    /**
     * Gives the catalog hash of one package version.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      if (!NUGET_ID.test(pkg.name) || !NUGET_VERSION.test(pkg.version)) return { found: false, integrity: null };
      const leaf = await read(`${base}/registration5-semver1/${encodeURIComponent(pkg.name.toLowerCase())}/${pkg.version.toLowerCase()}.json`);
      const link = leaf?.catalogEntry;
      if (typeof link !== 'string' || !link.startsWith(NUGET_CATALOG)) return { found: false, integrity: null };
      const entry = await read(link);
      const hash = entry?.packageHash;
      const ok = typeof hash === 'string' && /^[A-Za-z0-9+/]{86}==$/.test(hash) && String(entry.packageHashAlgorithm).toUpperCase() === 'SHA512';
      return { found: entry !== null, integrity: ok ? `sha512-${hash}` : null };
    },
  };
}

/**
 * Creates the pub client. It covers only records with no `resolved` value, as ADR-0066 marks private hosts.
 * pub.dev serves a 30-day download count only, so it gives no `stats` (ADR-0072).
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createPubDataClient({ fetch = globalThis.fetch, url = PUB_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((name) => get(fetch, `${base}/api/packages/${name}`, { json: true }));

  return {
    source: 'pub.dev',
    /** @param {{ resolved?: string | null }} pkg */
    covers: (pkg) => !pkg.resolved,

    /**
     * Gives the archive hash of one package version.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      if (!PUB_NAME.test(pkg.name)) return { found: false, integrity: null };
      const body = await read(pkg.name);
      const entry = Array.isArray(body?.versions) ? body.versions.find((/** @type {any} */ v) => v?.version === pkg.version) : undefined;
      if (!entry) return { found: false, integrity: null };
      const hash = entry.archive_sha256;
      return { found: true, integrity: typeof hash === 'string' && SHA256.test(hash) ? sriOf(hash) : null };
    },
  };
}

/**
 * Creates the Hex client. It covers only records with no `resolved` value, as ADR-0066 marks private repos.
 * hex.pm serves weekly downloads but no monthly count, so the spike rule stays off (ADR-0072).
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createHexDataClient({ fetch = globalThis.fetch, url = HEX_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((path) => get(fetch, `${base}/api/${path}`, { json: true }));

  return {
    source: 'hex.pm',
    /** @param {{ resolved?: string | null }} pkg */
    covers: (pkg) => !pkg.resolved,

    /**
     * Gives the release checksum of one package version.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      if (!HEX_NAME.test(pkg.name) || !SEMVER.test(pkg.version)) return { found: false, integrity: null };
      const body = await read(`packages/${encodeURIComponent(pkg.name)}/releases/${encodeURIComponent(pkg.version)}`);
      if (body === null) return { found: false, integrity: null };
      const hash = body.checksum;
      return { found: true, integrity: typeof hash === 'string' && SHA256.test(hash) ? sriOf(hash) : null };
    },

    /**
     * Gives the age, weekly downloads, and dependents of one package. A package older than `youngSince` gets no further reads.
     * The dependents count reads one search page, as the rule tests only for zero.
     * @param {{ name: string }} pkg
     * @param {{ youngSince: number }} options
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg, { youngSince }) {
      const none = { found: false, created: null, weekly: null, monthly: null, dependents: null };
      if (!HEX_NAME.test(pkg.name)) return none;
      const body = await read(`packages/${encodeURIComponent(pkg.name)}`);
      const created = Date.parse(body?.inserted_at ?? '');
      if (body === null || !Number.isFinite(created)) return none;
      if (created < youngSince) return { found: true, created, weekly: null, monthly: null, dependents: null };
      const week = body.downloads?.week;
      const users = await read(`packages?search=depends:hexpm:${encodeURIComponent(pkg.name)}`);
      return { found: true, created, weekly: Number.isInteger(week) ? week : null, monthly: null, dependents: Array.isArray(users) ? users.length : null };
    },
  };
}
