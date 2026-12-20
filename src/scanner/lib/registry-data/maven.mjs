// The Maven Central client for the registry-identity check (ADR-0075).

import { cached } from '../http-get.mjs';
import { MAVEN_CENTRAL_URL, MAVEN_PART, SHA1_TOKEN, get } from './shared.mjs';

/**
 * Creates the Maven Central client for the registry-identity check (ADR-0075).
 * It reads the `.jar.sha1` checksum file of one version and gives it as an SRI `sha1-` token.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createMavenCentralDataClient({ fetch = globalThis.fetch, url = MAVEN_CENTRAL_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((path) => get(fetch, `${base}/${path}`, { json: false }));

  return {
    source: 'Maven Central',
    // Maven Central serves SHA-1 for every jar, so a record with no SHA-1 gets no read.
    algorithms: ['sha1'],
    /** @param {{ resolved?: string | null }} pkg */
    covers: (pkg) => !pkg.resolved,

    /**
     * Gives the SHA-1 of one version's jar from its Maven Central checksum file.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      const [group, artifact, ...rest] = pkg.name.split(':');
      const parts = [...(group ?? '').split('.'), artifact ?? '', pkg.version];
      if (rest.length > 0 || !parts.every((part) => MAVEN_PART.test(part) && part !== '..' && part !== '.')) return { found: false, integrity: null };
      const body = await read(`${group.split('.').join('/')}/${artifact}/${pkg.version}/${artifact}-${pkg.version}.jar.sha1`);
      if (body === null) return { found: false, integrity: null };
      const match = SHA1_TOKEN.exec(String(body).trim());
      return { found: true, integrity: match ? `sha1-${Buffer.from(match[1], 'hex').toString('base64')}` : null };
    },
  };
}
