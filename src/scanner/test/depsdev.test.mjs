// Covers the deps.dev client: Scorecard reads, not found answers, per-key and
// run-wide failures, and the run cache (REQ-041).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEPSDEV_URL,
  DepsDevError,
  MAX_DEPSDEV_BYTES,
  TIMEOUT_MS,
  createDepsDevClient,
} from '../lib/depsdev.mjs';

const BASE = 'https://depsdev.example.test';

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
const statusOnly = (status) => new Response('secret body text', { status });

/** A trimmed deps.dev v3 answer for an archived repo. */
const archivedBody = {
  projectKey: { id: 'github.com/stevemao/left-pad' },
  openIssuesCount: '0',
  scorecard: {
    date: '2026-08-24T00:00:00Z',
    repository: { name: 'github.com/stevemao/left-pad', commit: 'abc' },
    checks: [
      {
        name: 'Maintained',
        score: 0,
        reason: 'project is archived',
        details: ['Warn: Repository is archived.'],
      },
      { name: 'Code-Review', score: 6, reason: 'Found 6/10 approved changesets', details: [] },
    ],
    overallScore: 3.9,
  },
};

const idleBody = {
  projectKey: { id: 'github.com/a/b' },
  scorecard: {
    date: '2026-08-24T00:00:00Z',
    checks: [
      {
        name: 'Maintained',
        score: 0,
        reason: '0 commit(s) and 0 issue activity found in the last 90 days -- score normalized to 0',
      },
    ],
    overallScore: 5.1,
  },
};

/** @param {Promise<unknown>} promise */
const caught = (promise) => promise.then(
  () => assert.fail('expected a rejection'),
  (error) => error,
);

describe('REQ-041 deps.dev client', () => {
  it('exports the url, timeout and cap', () => {
    assert.equal(DEPSDEV_URL, 'https://api.deps.dev');
    assert.equal(TIMEOUT_MS, 30000);
    assert.equal(MAX_DEPSDEV_BYTES, 2_000_000);
  });

  it('AC-1 Scorecard: reads the date, overall score, Maintained score and archived flag', async () => {
    const { fetch } = fakeFetch(() => json(archivedBody));
    const result = await createDepsDevClient({ fetch, url: BASE }).project('stevemao', 'left-pad');
    assert.deepEqual(result, {
      found: true,
      scorecard: { date: '2026-08-24T00:00:00Z', overall: 3.9, maintainedScore: 0, archived: true },
    });
  });

  it('AC-2 Not found: resolves a 404 twice with one request and discards the body', async () => {
    const response = statusOnly(404);
    const { fetch, calls } = fakeFetch(() => response);
    const client = createDepsDevClient({ fetch, url: BASE });
    assert.deepEqual(await client.project('a', 'b'), { found: false });
    assert.deepEqual(await client.project('a', 'b'), { found: false });
    assert.equal(calls.length, 1);
    await assert.rejects(response.text());
  });

  it('AC-3 Run-wide failure: a 503 rejects two repos with kind status and one request', async () => {
    const { fetch, calls } = fakeFetch(() => statusOnly(503));
    const client = createDepsDevClient({ fetch, url: BASE });
    const first = await caught(client.project('a', 'b'));
    const second = await caught(client.project('c', 'd'));
    assert.ok(first instanceof DepsDevError);
    assert.equal(first.kind, 'status');
    assert.equal(first.status, 503);
    assert.equal(second, first);
    assert.equal(calls.length, 1);
  });

  it('reads an idle repo as not archived', async () => {
    const { fetch } = fakeFetch(() => json(idleBody));
    const result = await createDepsDevClient({ fetch, url: BASE }).project('a', 'b');
    assert.deepEqual(result, {
      found: true,
      scorecard: { date: '2026-08-24T00:00:00Z', overall: 5.1, maintainedScore: 0, archived: false },
    });
  });

  it('matches an archived reason with case and surrounding space', async () => {
    const body = { scorecard: { checks: [{ name: 'Maintained', score: 0, reason: '  Project Is Archived now' }] } };
    const { fetch } = fakeFetch(() => json(body));
    const result = await createDepsDevClient({ fetch, url: BASE }).project('a', 'b');
    assert.equal(result.found && result.scorecard?.archived, true);
  });

  it('builds the encoded path with lower-cased owner and repo', async () => {
    const { fetch, calls } = fakeFetch(() => json(archivedBody));
    await createDepsDevClient({ fetch, url: BASE }).project('SteveMao', 'Left-Pad');
    assert.equal(calls[0].url.href, `${BASE}/v3/projects/github.com%2Fstevemao%2Fleft-pad`);
  });

  it('defaults the base to api.deps.dev', async () => {
    const { fetch, calls } = fakeFetch(() => json(archivedBody));
    await createDepsDevClient({ fetch }).project('a', 'b');
    assert.equal(calls[0].url.origin, DEPSDEV_URL);
  });

  it('strips a trailing slash from a custom url', async () => {
    const { fetch, calls } = fakeFetch(() => json(archivedBody));
    await createDepsDevClient({ fetch, url: `${BASE}/` }).project('a', 'b');
    assert.equal(calls[0].url.href, `${BASE}/v3/projects/github.com%2Fa%2Fb`);
  });

  it('sends only an Accept header and a timeout signal, with no token', async () => {
    const { fetch, calls } = fakeFetch(() => json(archivedBody));
    await createDepsDevClient({ fetch, url: BASE }).project('a', 'b');
    const { init } = calls[0];
    assert.equal(init.method, 'GET');
    const headers = new Headers(init.headers);
    assert.deepEqual([...headers.keys()], ['accept']);
    assert.equal(headers.get('accept'), 'application/json');
    assert.equal(headers.has('authorization'), false);
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.signal.aborted, false);
  });

  for (const [owner, repo] of [
    ['a/b', 'c'],
    ['a', 'b c'],
    ['', 'b'],
    ['a', ''],
    ['.', 'b'],
    ['a', '..'],
    ['a%2F', 'b'],
    ['ä', 'b'],
  ]) {
    it(`rejects owner ${JSON.stringify(owner)} and repo ${JSON.stringify(repo)} with kind format and no request`, async () => {
      const { fetch, calls } = fakeFetch(() => json(archivedBody));
      const err = await caught(createDepsDevClient({ fetch, url: BASE }).project(owner, repo));
      assert.ok(err instanceof DepsDevError);
      assert.equal(err.kind, 'format');
      assert.equal(err.status, null);
      assert.equal(calls.length, 0);
    });
  }

  it('rejects a non-string owner with kind format', async () => {
    const { fetch, calls } = fakeFetch(() => json(archivedBody));
    const err = await caught(createDepsDevClient({ fetch, url: BASE }).project(/** @type {any} */ (null), 'b'));
    assert.ok(err instanceof DepsDevError);
    assert.equal(err.kind, 'format');
    assert.equal(calls.length, 0);
  });

  it('shares one request between concurrent calls, across letter case', async () => {
    const { fetch, calls } = fakeFetch(() => json(archivedBody));
    const client = createDepsDevClient({ fetch, url: BASE });
    const [first, second] = await Promise.all([client.project('a', 'b'), client.project('A', 'B')]);
    assert.equal(calls.length, 1);
    assert.equal(second, first);
  });

  it('resolves a null scorecard when the body holds none or a non-object', async () => {
    const { fetch } = fakeFetch((call) =>
      call.url.pathname.endsWith('%2Fb') ? json({ projectKey: {} }) : json({ scorecard: [1] }),
    );
    const client = createDepsDevClient({ fetch, url: BASE });
    assert.deepEqual(await client.project('a', 'b'), { found: true, scorecard: null });
    assert.deepEqual(await client.project('a', 'c'), { found: true, scorecard: null });
  });

  it('nulls a bad date and score and skips malformed checks', async () => {
    const body = {
      scorecard: {
        date: 'not a date',
        overallScore: 'high',
        checks: [null, 'Maintained', { name: 'Maintained', score: 'x', reason: 7 }, { name: 'Other', score: 9 }],
      },
    };
    const { fetch } = fakeFetch(() => json(body));
    const result = await createDepsDevClient({ fetch, url: BASE }).project('a', 'b');
    assert.deepEqual(result, {
      found: true,
      scorecard: { date: null, overall: null, maintainedScore: null, archived: false },
    });
  });

  it('reads no Maintained check when checks is not an array', async () => {
    const body = { scorecard: { date: 5, overallScore: Infinity, checks: { name: 'Maintained' } } };
    const { fetch } = fakeFetch(() => json(body));
    const result = await createDepsDevClient({ fetch, url: BASE }).project('a', 'b');
    assert.deepEqual(result, {
      found: true,
      scorecard: { date: null, overall: null, maintainedScore: null, archived: false },
    });
  });

  it('rejects a body over the cap with kind size for that repo only', async () => {
    const { fetch, calls } = fakeFetch((call) =>
      call.url.pathname.endsWith('%2Fb')
        ? new Response('{}', { status: 200, headers: { 'content-length': String(MAX_DEPSDEV_BYTES + 1) } })
        : json(archivedBody),
    );
    const client = createDepsDevClient({ fetch, url: BASE });
    const err = await caught(client.project('a', 'b'));
    assert.ok(err instanceof DepsDevError);
    assert.equal(err.kind, 'size');
    assert.equal((await client.project('a', 'c')).found, true);
    assert.equal(calls.length, 2);
  });

  it('rejects a streamed body over the cap with kind size', async () => {
    const chunk = new Uint8Array(1_000_000);
    let sent = 0;
    const stream = new ReadableStream({
      pull(controller) {
        sent += 1;
        if (sent > 3) controller.close();
        else controller.enqueue(chunk);
      },
    });
    const { fetch } = fakeFetch(() => new Response(stream, { status: 200 }));
    const err = await caught(createDepsDevClient({ fetch, url: BASE }).project('a', 'b'));
    assert.ok(err instanceof DepsDevError);
    assert.equal(err.kind, 'size');
  });

  for (const [label, text] of [
    ['invalid JSON', '{'],
    ['an array', '[]'],
    ['null', 'null'],
    ['a string', '"x"'],
  ]) {
    it(`rejects a body that is ${label} with kind format for that repo only`, async () => {
      const { fetch, calls } = fakeFetch((call) =>
        call.url.pathname.endsWith('%2Fb') ? new Response(text, { status: 200 }) : json(archivedBody),
      );
      const client = createDepsDevClient({ fetch, url: BASE });
      const err = await caught(client.project('a', 'b'));
      assert.ok(err instanceof DepsDevError);
      assert.equal(err.kind, 'format');
      assert.equal((await client.project('a', 'c')).found, true);
      assert.equal(calls.length, 2);
    });
  }

  it('rejects a 400 with kind status for that repo only, and caches the rejection', async () => {
    const { fetch, calls } = fakeFetch((call) => (call.url.pathname.endsWith('%2Fb') ? statusOnly(400) : json(archivedBody)));
    const client = createDepsDevClient({ fetch, url: BASE });
    const err = await caught(client.project('a', 'b'));
    assert.ok(err instanceof DepsDevError);
    assert.equal(err.kind, 'status');
    assert.equal(err.status, 400);
    assert.doesNotMatch(err.message, /secret|depsdev\.example|github\.com/);
    assert.equal(await caught(client.project('a', 'b')), err);
    assert.equal((await client.project('a', 'c')).found, true);
    assert.equal(calls.length, 2);
  });

  it('fails the run on a 429', async () => {
    const { fetch, calls } = fakeFetch(() => statusOnly(429));
    const client = createDepsDevClient({ fetch, url: BASE });
    const err = await caught(client.project('a', 'b'));
    assert.equal(err.kind, 'status');
    assert.equal(err.status, 429);
    assert.equal(await caught(client.project('c', 'd')), err);
    assert.equal(calls.length, 1);
  });

  it('fails the run with kind network when fetch throws, without the URL in the message', async () => {
    const { fetch, calls } = fakeFetch(() => {
      throw new TypeError('fetch failed at https://depsdev.example.test/v3/projects/x');
    });
    const client = createDepsDevClient({ fetch, url: BASE });
    const err = await caught(client.project('a', 'b'));
    assert.ok(err instanceof DepsDevError);
    assert.equal(err.kind, 'network');
    assert.equal(err.status, null);
    assert.doesNotMatch(err.message, /depsdev\.example|https?:/);
    assert.equal(await caught(client.project('c', 'd')), err);
    assert.equal(calls.length, 1);
  });

  it('fails the run with kind network on a timeout', async () => {
    const { fetch } = fakeFetch(() => {
      throw new DOMException('timed out', 'TimeoutError');
    });
    const err = await caught(createDepsDevClient({ fetch, url: BASE }).project('a', 'b'));
    assert.equal(err.kind, 'network');
    assert.match(err.message, /TimeoutError/);
  });

  it('fails the run with kind network when the body read fails', async () => {
    const stream = new ReadableStream({
      pull(controller) {
        controller.error(new Error('reset'));
      },
    });
    const { fetch, calls } = fakeFetch(() => new Response(stream, { status: 200 }));
    const client = createDepsDevClient({ fetch, url: BASE });
    const err = await caught(client.project('a', 'b'));
    assert.ok(err instanceof DepsDevError);
    assert.equal(err.kind, 'network');
    assert.equal(await caught(client.project('c', 'd')), err);
    assert.equal(calls.length, 1);
  });

  it('keeps cached answers after a run-wide failure', async () => {
    const { fetch, calls } = fakeFetch((call) => (call.url.pathname.endsWith('%2Fb') ? json(archivedBody) : statusOnly(500)));
    const client = createDepsDevClient({ fetch, url: BASE });
    const answered = await client.project('a', 'b');
    const err = await caught(client.project('a', 'c'));
    assert.equal(err.kind, 'status');
    assert.equal(err.status, 500);
    assert.equal(await client.project('a', 'b'), answered);
    assert.equal(await caught(client.project('a', 'd')), err);
    assert.equal(calls.length, 2);
  });

  it('keeps a cached per-key rejection after a run-wide failure', async () => {
    const { fetch } = fakeFetch((call) => (call.url.pathname.endsWith('%2Fb') ? statusOnly(403) : statusOnly(503)));
    const client = createDepsDevClient({ fetch, url: BASE });
    const perKey = await caught(client.project('a', 'b'));
    const runWide = await caught(client.project('a', 'c'));
    assert.equal(perKey.status, 403);
    assert.equal(runWide.status, 503);
    assert.equal(await caught(client.project('a', 'b')), perKey);
  });
});
