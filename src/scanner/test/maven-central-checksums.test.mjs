// Covers Maven Central checksum reads in the registry-identity check (REQ-142).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { identityDataClients } from '../lib/registry-data.mjs';
import { createRegistryIdentityCheck } from '../lib/checks/registry-identity.mjs';
import { IDENTITY_ECOSYSTEMS, MAVEN } from '../lib/ecosystems.mjs';

const CENTRAL = 'https://central.test/maven2';
const NOW = () => new Date('2026-12-16T00:00:00Z');
const noNpm = { packument: async () => { throw new Error('npm read for a non-npm record'); } };
const A = 'a'.repeat(40);
const B = 'b'.repeat(40);
const S = 'c'.repeat(64);
const sri = (algorithm, hex) => `${algorithm}-${Buffer.from(hex, 'hex').toString('base64')}`;
const URL_OF = `${CENTRAL}/com/acme/lib/1.0.0/lib-1.0.0.jar.sha1`;

/** @param {Record<string, string>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u) => {
    urls.push(String(u));
    const body = bodies[String(u)];
    if (body === undefined) return new Response('', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(body, { status: 200 });
  };
  return { fetch, urls };
}

const checkWith = (fetch) => createRegistryIdentityCheck({ client: noNpm, now: NOW, hashes: identityDataClients({ fetch, mavenCentralUrl: CENTRAL }) });
const pkg = (integrity) => ({ name: 'com.acme:lib', version: '1.0.0', ecosystem: MAVEN, resolved: null, integrity });

describe('REQ-142 Maven Central checksums', () => {
  it('AC-1 blocks a Maven SHA-1 that differs from Maven Central', async () => {
    assert.ok(IDENTITY_ECOSYSTEMS.includes(MAVEN));
    const { fetch } = fakeFetch({ [URL_OF]: `${A}  lib-1.0.0.jar\n` });
    const [finding] = await checkWith(fetch).run(pkg(`${sri('sha256', S)} ${sri('sha1', B)}`));
    assert.equal(finding.severity, 'block');
    assert.equal(finding.points, 100);
    assert.match(finding.reason, /Maven Central/);
  });

  it('AC-2 gives no finding on a match and sends no read for an unhashed record', async () => {
    const { fetch, urls } = fakeFetch({ [URL_OF]: A });
    const check = checkWith(fetch);
    assert.deepEqual(await check.run(pkg(`${sri('sha256', S)} ${sri('sha1', A)}`)), []);
    assert.equal(urls.length, 1);
    assert.deepEqual(await check.run({ ...pkg(null), name: 'com.acme:other' }), []);
    assert.deepEqual(await check.run({ ...pkg(sri('sha256', S)), name: 'com.acme:gradle' }), []);
    assert.equal(urls.length, 1);
  });

  it('AC-3 gives an info finding on a failed read or a missing checksum file', async () => {
    const failed = await checkWith(fakeFetch({ [URL_OF]: 'fail' }).fetch).run(pkg(sri('sha1', A)));
    assert.equal(failed[0].severity, 'info');
    assert.match(failed[0].reason, /Maven Central lookup failed/);
    const missing = await checkWith(fakeFetch({}).fetch).run(pkg(sri('sha1', A)));
    assert.equal(missing[0].severity, 'info');
    assert.match(missing[0].reason, /not found on Maven Central/);
    const bad = await checkWith(fakeFetch({ [URL_OF]: 'not a hash' }).fetch).run(pkg(sri('sha1', A)));
    assert.deepEqual(bad, []);
  });
});
