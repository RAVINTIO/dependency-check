// Covers the attestation client: one request per version, not found answers,
// and run-wide failures (REQ-033).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import {
  ATTESTATIONS_PATH,
  AttestationError,
  MAX_ATTESTATION_BYTES,
  SLSA_PREDICATE_TYPES,
  TIMEOUT_MS,
  createAttestationClient,
} from '../lib/attestations.mjs';
import { REGISTRY_URL } from '../lib/registry.mjs';

const BASE = 'https://registry.example.test';
const PUBLISH = 'https://github.com/npm/attestation/tree/main/specs/publish/v0.1';
const SLSA = 'https://slsa.dev/provenance/v1';

/**
 * @typedef {object} Call
 * @property {URL} url
 * @property {RequestInit} init
 */

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(call: Call) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {Call[]} */
  const calls = [];
  const fetch = async (/** @type {any} */ input, init = {}) => {
    const call = { url: new URL(String(input)), init };
    calls.push(call);
    return route(call);
  };
  return { fetch, calls };
}

/**
 * @param {unknown} body
 * @param {number} [status]
 */
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** @param {number} status */
const statusOnly = (status) => new Response('nope', { status });

const slsaBundle = { mediaType: 'application/vnd.dev.sigstore.bundle+json;version=0.2', marker: 'slsa' };
const publishBundle = { mediaType: 'application/vnd.dev.sigstore.bundle+json;version=0.2', marker: 'publish' };
const bothBody = {
  attestations: [
    { predicateType: PUBLISH, bundle: publishBundle },
    { predicateType: SLSA, bundle: slsaBundle },
  ],
};

describe('REQ-033 attestation client', () => {
  it('exports the path, timeout, cap and predicate types', () => {
    assert.equal(ATTESTATIONS_PATH, '/-/npm/v1/attestations/');
    assert.equal(TIMEOUT_MS, 30000);
    assert.equal(MAX_ATTESTATION_BYTES, 5_000_000);
    assert.deepEqual(SLSA_PREDICATE_TYPES, ['https://slsa.dev/provenance/v1', 'https://slsa.dev/provenance/v0.2']);
  });

  it('AC-1: sends one request for concurrent and later calls, with no Authorization', async () => {
    const { fetch, calls } = fakeFetch(() => json(bothBody));
    const client = createAttestationClient({ fetch, url: BASE });
    const [first, second] = await Promise.all([client.provenance('a', '1.0.0'), client.provenance('a', '1.0.0')]);
    const later = await client.provenance('a', '1.0.0');
    assert.equal(calls.length, 1);
    assert.equal(new Headers(calls[0].init.headers).has('authorization'), false);
    assert.deepEqual(first, { found: true, bundle: slsaBundle });
    assert.equal(second, first);
    assert.equal(later, first);
  });

  it('AC-2: resolves a 404 to not found and discards the body', async () => {
    const response = statusOnly(404);
    const { fetch } = fakeFetch(() => response);
    const result = await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0');
    assert.deepEqual(result, { found: false });
    await assert.rejects(response.text());
  });

  it('AC-2: resolves an answer with only the npm publish attestation to not found', async () => {
    const { fetch } = fakeFetch(() => json({ attestations: [{ predicateType: PUBLISH, bundle: publishBundle }] }));
    const result = await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0');
    assert.deepEqual(result, { found: false });
  });

  it('AC-3: keeps the answered version and fails the run on a 503', async () => {
    const { fetch, calls } = fakeFetch((call) => (call.url.pathname.endsWith('@1.0.0') ? json(bothBody) : statusOnly(503)));
    const client = createAttestationClient({ fetch, url: BASE });
    const answered = await client.provenance('a', '1.0.0');
    const err = await client.provenance('a', '2.0.0').catch((error) => error);
    const third = await client.provenance('a', '3.0.0').catch((error) => error);
    assert.ok(err instanceof AttestationError);
    assert.equal(err.status, 503);
    assert.equal(err.message, 'npm attestations request failed with status 503');
    assert.equal(third, err);
    assert.deepEqual(await client.provenance('a', '1.0.0'), answered);
    assert.deepEqual(answered, { found: true, bundle: slsaBundle });
    assert.equal(calls.length, 2);
  });

  it('builds the path and encodes a scoped name and the version', async () => {
    const { fetch, calls } = fakeFetch(() => json(bothBody));
    const client = createAttestationClient({ fetch, url: BASE });
    await client.provenance('@scope/pkg', '1.0.0');
    await client.provenance('a', '1.0.0+b/c');
    assert.equal(calls[0].url.href, `${BASE}/-/npm/v1/attestations/@scope%2Fpkg@1.0.0`);
    assert.equal(calls[1].url.pathname, '/-/npm/v1/attestations/a@1.0.0%2Bb%2Fc');
  });

  it('defaults the base to the npm registry', async () => {
    const { fetch, calls } = fakeFetch(() => json(bothBody));
    await createAttestationClient({ fetch }).provenance('a', '1.0.0');
    assert.equal(calls[0].url.origin, REGISTRY_URL);
  });

  it('strips a trailing slash from a custom url', async () => {
    const { fetch, calls } = fakeFetch(() => json(bothBody));
    await createAttestationClient({ fetch, url: `${BASE}/` }).provenance('a', '1.0.0');
    assert.equal(calls[0].url.href, `${BASE}/-/npm/v1/attestations/a@1.0.0`);
  });

  it('sends only an Accept header and a timeout signal', async () => {
    const { fetch, calls } = fakeFetch(() => json(bothBody));
    await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0');
    const { init } = calls[0];
    assert.equal(init.method, 'GET');
    const headers = new Headers(init.headers);
    assert.deepEqual([...headers.keys()], ['accept']);
    assert.equal(headers.get('accept'), 'application/json');
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.signal.aborted, false);
  });

  it('chooses the SLSA bundle from a real registry answer', async () => {
    const fixture = await readFile(new URL('./fixtures/sigstore/sigstore-3.0.0.json', import.meta.url), 'utf8');
    const parsed = JSON.parse(fixture);
    const { fetch } = fakeFetch(() => new Response(fixture, { status: 200 }));
    const result = await createAttestationClient({ fetch, url: BASE }).provenance('sigstore', '3.0.0');
    assert.equal(result.found, true);
    assert.deepEqual(result.bundle, parsed.attestations[1].bundle);
    assert.equal(parsed.attestations[1].predicateType, SLSA);
  });

  it('accepts a SLSA v0.2 predicate and skips one without a plain object bundle', async () => {
    const { fetch } = fakeFetch(() =>
      json({
        attestations: [
          { predicateType: SLSA, bundle: [] },
          { predicateType: SLSA, bundle: null },
          { predicateType: 'https://slsa.dev/provenance/v0.2', bundle: slsaBundle },
        ],
      }),
    );
    const result = await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0');
    assert.deepEqual(result, { found: true, bundle: slsaBundle });
  });

  for (const [label, body] of /** @type {[string, string][]} */ ([
    ['an array', '[]'],
    ['null', 'null'],
    ['a string', '"x"'],
    ['an object without an array', '{"attestations":{}}'],
    ['invalid JSON', '{'],
  ])) {
    it(`resolves a body that is ${label} to not found`, async () => {
      const { fetch } = fakeFetch(() => new Response(body, { status: 200 }));
      const result = await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0');
      assert.deepEqual(result, { found: false });
    });
  }

  it('resolves other 4xx answers to not found without failing the run', async () => {
    const { fetch, calls } = fakeFetch((call) => (call.url.pathname.endsWith('@1.0.0') ? statusOnly(403) : json(bothBody)));
    const client = createAttestationClient({ fetch, url: BASE });
    assert.deepEqual(await client.provenance('a', '1.0.0'), { found: false });
    assert.equal((await client.provenance('a', '2.0.0')).found, true);
    assert.equal(calls.length, 2);
  });

  it('fails the run on a 429', async () => {
    const { fetch, calls } = fakeFetch(() => statusOnly(429));
    const client = createAttestationClient({ fetch, url: BASE });
    const err = await client.provenance('a', '1.0.0').catch((error) => error);
    assert.ok(err instanceof AttestationError);
    assert.equal(err.status, 429);
    assert.equal(await client.provenance('b', '1.0.0').catch((error) => error), err);
    assert.equal(calls.length, 1);
  });

  it('fails the run when fetch throws', async () => {
    const { fetch, calls } = fakeFetch(() => {
      throw new TypeError('fetch failed at https://secret.example');
    });
    const client = createAttestationClient({ fetch, url: BASE });
    const err = await client.provenance('a', '1.0.0').catch((error) => error);
    assert.ok(err instanceof AttestationError);
    assert.equal(err.status, null);
    assert.equal(err.message, 'npm attestations request failed: TypeError');
    assert.equal(await client.provenance('b', '1.0.0').catch((error) => error), err);
    assert.equal(calls.length, 1);
  });

  it('fails the run on a timeout', async () => {
    const { fetch } = fakeFetch(() => {
      throw new DOMException('timed out', 'TimeoutError');
    });
    const err = await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0').catch((error) => error);
    assert.ok(err instanceof AttestationError);
    assert.equal(err.message, 'npm attestations request failed: TimeoutError');
  });

  it('fails the run for a body over the cap', async () => {
    const { fetch, calls } = fakeFetch(
      () => new Response('{}', { status: 200, headers: { 'content-length': String(MAX_ATTESTATION_BYTES + 1) } }),
    );
    const client = createAttestationClient({ fetch, url: BASE });
    const err = await client.provenance('a', '1.0.0').catch((error) => error);
    assert.ok(err instanceof AttestationError);
    assert.equal(err.status, 200);
    assert.match(err.message, /^npm attestations body is larger than 5000000 bytes$/);
    assert.equal(await client.provenance('b', '1.0.0').catch((error) => error), err);
    assert.equal(calls.length, 1);
  });

  it('fails the run for a streamed body over the cap', async () => {
    const chunk = new Uint8Array(1_000_000);
    let sent = 0;
    const stream = new ReadableStream({
      pull(controller) {
        sent += 1;
        if (sent > 6) controller.close();
        else controller.enqueue(chunk);
      },
    });
    const { fetch } = fakeFetch(() => new Response(stream, { status: 200 }));
    const err = await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0').catch((error) => error);
    assert.ok(err instanceof AttestationError);
  });

  it('fails the run when the body read fails', async () => {
    const stream = new ReadableStream({
      pull(controller) {
        controller.error(new Error('reset'));
      },
    });
    const { fetch, calls } = fakeFetch(() => new Response(stream, { status: 200 }));
    const client = createAttestationClient({ fetch, url: BASE });
    const err = await client.provenance('a', '1.0.0').catch((error) => error);
    assert.ok(err instanceof AttestationError);
    assert.equal(err.message, 'npm attestations body read failed: Error');
    assert.equal(await client.provenance('b', '1.0.0').catch((error) => error), err);
    assert.equal(calls.length, 1);
  });

  it('keeps only the chosen bundle in the answer', async () => {
    const { fetch } = fakeFetch(() => json({ ...bothBody, extra: 'x' }));
    const result = await createAttestationClient({ fetch, url: BASE }).provenance('a', '1.0.0');
    assert.deepEqual(Object.keys(result), ['found', 'bundle']);
  });
});
