// REGRESSION-CANDIDATE: covers repo discovery and lockfile fetch from the GitHub API, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  TIMEOUT_MS,
  GitHubError,
  AuthError,
  RateLimitError,
  LockfileTooLargeError,
  listRepos,
  fetchLockfile,
  listTree,
} from '../lib/github.mjs';
import { MAX_LOCKFILE_CHARS } from '../lib/lockfile.mjs';

const TOKEN = 'ghp_fake-token-for-tests-0123456789';
const API_BASE = 'https://api.example.test';

/**
 * Builds a repo record in the shape that the GitHub API returns.
 * @param {string} owner
 * @param {string} name
 * @param {{ archived?: boolean, private?: boolean, defaultBranch?: string }} [extra]
 */
function apiRepo(owner, name, extra = {}) {
  return {
    full_name: `${owner}/${name}`,
    name,
    owner: { login: owner },
    default_branch: extra.defaultBranch ?? 'main',
    archived: extra.archived ?? false,
    private: extra.private ?? false,
  };
}

/**
 * Returns a fake fetch that records each call and answers from a list of responders.
 * @param {Array<(url: URL, init: RequestInit) => Response>} responders
 */
function fakeFetch(responders) {
  /** @type {Array<{ url: URL, init: RequestInit }>} */
  const calls = [];
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push({ url, init });
    const responder = responders[calls.length - 1];
    if (!responder) throw new Error(`unexpected call ${calls.length}: ${url}`);
    return responder(url, init);
  };
  return { fetch, calls };
}

/** @param {unknown} body */
const json = (body) => () =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });

/**
 * @param {number} status
 * @param {Record<string, string>} [headers]
 */
const failure = (status, headers = {}) => () =>
  new Response(JSON.stringify({ message: 'failure' }), { status, headers });

/** @param {Headers | Record<string, string> | undefined} headers */
function headerMap(headers) {
  return new Headers(/** @type {HeadersInit} */ (headers));
}

describe('req-001-repo-discovery: listRepos', () => {
  it('AC-1 returns every repo once across pages and keeps the archived flag', async () => {
    const page1 = Array.from({ length: 100 }, (_, i) =>
      apiRepo('acme', `repo-${i}`, { archived: i === 7 }),
    );
    const page2 = [apiRepo('acme', 'repo-3'), apiRepo('other-org', 'tool', { private: true, defaultBranch: 'trunk' })];
    const { fetch, calls } = fakeFetch([json(page1), json(page2)]);

    const repos = await listRepos({ token: TOKEN, fetch, apiBase: API_BASE });

    assert.equal(repos.length, 101);
    assert.equal(new Set(repos.map((r) => r.fullName)).size, 101);
    assert.equal(calls.length, 2);
    assert.deepEqual(repos.find((r) => r.fullName === 'acme/repo-7'), {
      fullName: 'acme/repo-7',
      owner: 'acme',
      name: 'repo-7',
      defaultBranch: 'main',
      archived: true,
      private: false,
    });
    assert.equal(repos.find((r) => r.fullName === 'acme/repo-8')?.archived, false);
    assert.deepEqual(repos.find((r) => r.fullName === 'other-org/tool'), {
      fullName: 'other-org/tool',
      owner: 'other-org',
      name: 'tool',
      defaultBranch: 'trunk',
      archived: false,
      private: true,
    });

    calls.forEach(({ url }, i) => {
      assert.equal(url.origin + url.pathname, `${API_BASE}/user/repos`);
      assert.equal(url.searchParams.get('affiliation'), 'owner,collaborator,organization_member');
      assert.equal(url.searchParams.get('per_page'), '100');
      assert.equal(url.searchParams.get('page'), String(i + 1));
    });
  });

  it('AC-2 returns an empty list after one call when page 1 is empty', async () => {
    const { fetch, calls } = fakeFetch([json([])]);

    const repos = await listRepos({ token: TOKEN, fetch, apiBase: API_BASE });

    assert.deepEqual(repos, []);
    assert.equal(calls.length, 1);
  });

  it('AC-3 raises AuthError on 401 and the message omits the token', async () => {
    const { fetch } = fakeFetch([failure(401)]);

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof AuthError);
      assert.ok(err instanceof GitHubError);
      assert.equal(err.status, 401);
      assert.ok(!err.message.includes(TOKEN));
      assert.ok(!String(err.stack).includes(TOKEN));
      return true;
    });
  });

  it('sends the auth, accept, and API version headers', async () => {
    const { fetch, calls } = fakeFetch([json([])]);

    await listRepos({ token: TOKEN, fetch, apiBase: API_BASE });

    const headers = headerMap(calls[0].init.headers);
    assert.equal(headers.get('authorization'), `Bearer ${TOKEN}`);
    assert.equal(headers.get('accept'), 'application/vnd.github+json');
    assert.equal(headers.get('x-github-api-version'), '2022-11-28');
  });

  it('passes an abort signal for the 30 second timeout', async () => {
    const { fetch, calls } = fakeFetch([json([])]);

    await listRepos({ token: TOKEN, fetch, apiBase: API_BASE });

    assert.equal(TIMEOUT_MS, 30000);
    assert.ok(calls[0].init.signal instanceof AbortSignal);
  });

  it('defaults apiBase to the public GitHub API', async () => {
    const { fetch, calls } = fakeFetch([json([])]);

    await listRepos({ token: TOKEN, fetch });

    assert.equal(calls[0].url.origin + calls[0].url.pathname, 'https://api.github.com/user/repos');
  });

  for (const status of [403, 429]) {
    it(`raises RateLimitError on ${status} with no remaining quota`, async () => {
      const { fetch } = fakeFetch([
        failure(status, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1700000000' }),
      ]);

      await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
        assert.ok(err instanceof RateLimitError);
        assert.ok(err instanceof GitHubError);
        assert.equal(err.status, status);
        assert.equal(err.resetAt, new Date(1700000000 * 1000).toISOString());
        assert.ok(!err.message.includes(TOKEN));
        return true;
      });
    });
  }

  it('sets resetAt to null when the reset header is absent', async () => {
    const { fetch } = fakeFetch([failure(429, { 'x-ratelimit-remaining': '0' })]);

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(err.resetAt, null);
      return true;
    });
  });

  it('raises a plain GitHubError on 403 with quota left', async () => {
    const { fetch } = fakeFetch([failure(403, { 'x-ratelimit-remaining': '42' })]);

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof GitHubError);
      assert.ok(!(err instanceof RateLimitError));
      assert.ok(!(err instanceof AuthError));
      assert.equal(err.status, 403);
      assert.ok(!err.message.includes(TOKEN));
      return true;
    });
  });

  it('raises GitHubError on a server error', async () => {
    const { fetch } = fakeFetch([failure(502)]);

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof GitHubError);
      assert.equal(err.status, 502);
      assert.ok(!err.message.includes(TOKEN));
      return true;
    });
  });
});

describe('req-001-repo-discovery: fetchLockfile', () => {
  const repo = { owner: 'acme', name: 'web app', defaultBranch: 'release/1.0' };

  it('returns the raw lockfile text on 200', async () => {
    const lockfile = '{"lockfileVersion":3,"packages":{}}';
    const { fetch, calls } = fakeFetch([() => new Response(lockfile, { status: 200 })]);

    const text = await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo });

    assert.equal(text, lockfile);
    assert.equal(calls.length, 1);
    assert.equal(
      String(calls[0].url),
      `${API_BASE}/repos/acme/web%20app/contents/package-lock.json?ref=release%2F1.0`,
    );
    const headers = headerMap(calls[0].init.headers);
    assert.equal(headers.get('authorization'), `Bearer ${TOKEN}`);
    assert.equal(headers.get('accept'), 'application/vnd.github.raw+json');
    assert.equal(headers.get('x-github-api-version'), '2022-11-28');
    assert.ok(calls[0].init.signal instanceof AbortSignal);
  });

  it('returns null on 404', async () => {
    const { fetch } = fakeFetch([failure(404)]);

    const text = await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo });

    assert.equal(text, null);
  });

  it('raises AuthError on 401 and the message omits the token', async () => {
    const { fetch } = fakeFetch([failure(401)]);

    await assert.rejects(fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), (err) => {
      assert.ok(err instanceof AuthError);
      assert.ok(!err.message.includes(TOKEN));
      return true;
    });
  });

  it('raises RateLimitError on 403 with no remaining quota', async () => {
    const { fetch } = fakeFetch([failure(403, { 'x-ratelimit-remaining': '0' })]);

    await assert.rejects(fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), RateLimitError);
  });
});

const CHUNK_BYTES = 1024 * 1024;

/**
 * Builds a body stream that yields one shared 1 MiB chunk per pull, up to `total` bytes.
 * It records how many bytes the reader pulled and whether the reader cancelled it.
 * @param {number} total
 */
function countingBody(total) {
  const chunk = new Uint8Array(CHUNK_BYTES).fill(0x20);
  const state = { pulled: 0, cancelled: false };
  const stream = new ReadableStream({
    pull(controller) {
      if (state.pulled >= total) {
        controller.close();
        return;
      }
      const size = Math.min(CHUNK_BYTES, total - state.pulled);
      state.pulled += size;
      controller.enqueue(size === CHUNK_BYTES ? chunk : chunk.subarray(0, size));
    },
    cancel() {
      state.cancelled = true;
    },
  }, { highWaterMark: 0 });
  return { stream, state };
}

describe('req-012-safe-lockfile-reads: AC-2 oversized files', () => {
  const repo = { owner: 'acme', name: 'app', defaultBranch: 'main' };

  it('raises LockfileTooLargeError on a content-length over the cap without reading the body', async () => {
    const { stream, state } = countingBody(MAX_LOCKFILE_CHARS + 1);
    const headers = { 'content-length': String(MAX_LOCKFILE_CHARS + 1) };
    const { fetch } = fakeFetch([() => new Response(stream, { status: 200, headers })]);

    await assert.rejects(fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), (err) => {
      assert.ok(err instanceof LockfileTooLargeError);
      assert.ok(err instanceof GitHubError);
      assert.equal(err.message, `lockfile is larger than ${MAX_LOCKFILE_CHARS} bytes`);
      assert.ok(!err.message.includes(TOKEN));
      return true;
    });
    assert.equal(state.pulled, 0);
  });

  it('returns a streamed body of exactly the cap', async () => {
    const { stream } = countingBody(MAX_LOCKFILE_CHARS);
    const { fetch } = fakeFetch([() => new Response(stream, { status: 200 })]);

    const text = await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo });

    assert.equal(text?.length, MAX_LOCKFILE_CHARS);
  });
});

describe('req-012-safe-lockfile-reads: NFR-015 stops reading at the cap', () => {
  const repo = { owner: 'acme', name: 'app', defaultBranch: 'main' };

  it('cancels a streamed body with no content-length once it passes the cap', async () => {
    const total = MAX_LOCKFILE_CHARS + 20 * CHUNK_BYTES;
    const { stream, state } = countingBody(total);
    const { fetch } = fakeFetch([() => new Response(stream, { status: 200 })]);

    await assert.rejects(fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), LockfileTooLargeError);
    assert.ok(state.cancelled, 'the reader must cancel the body');
    assert.ok(state.pulled <= MAX_LOCKFILE_CHARS + CHUNK_BYTES, `pulled ${state.pulled} bytes`);
  });

  it('keeps null on 404 and GitHubError on a server error', async () => {
    const { fetch } = fakeFetch([failure(404), failure(500)]);

    assert.equal(await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), null);
    await assert.rejects(fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), (err) => {
      assert.ok(err instanceof GitHubError && !(err instanceof LockfileTooLargeError));
      assert.equal(err.status, 500);
      return true;
    });
  });
});

/**
 * Builds a body stream that records whether a reader cancelled it.
 * @param {string} text
 */
function trackedBody(text) {
  const state = { cancelled: false };
  const stream = new ReadableStream({
    pull(controller) {
      controller.enqueue(new TextEncoder().encode(text));
    },
    cancel() {
      state.cancelled = true;
    },
  }, { highWaterMark: 0 });
  return { stream, state };
}

/**
 * Returns a fetch that answers every repo list page from `page`, and counts the calls.
 * @param {(page: number) => unknown} page
 */
function pagedFetch(page) {
  const state = { calls: 0 };
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input) => {
    state.calls += 1;
    if (state.calls > 1001) throw new Error('the repo list must stop by page 1000');
    const url = new URL(String(input));
    return Response.json(page(Number(url.searchParams.get('page'))));
  };
  return { fetch, state };
}

/**
 * Runs `call` and checks that it raises RateLimitError with a reset `seconds` after the call.
 * @param {() => Promise<unknown>} call
 * @param {number} status
 * @param {number} seconds
 */
async function assertRetryAfter(call, status, seconds) {
  const before = Date.now();
  let caught;
  try {
    await call();
  } catch (error) {
    caught = error;
  }
  const after = Date.now();
  assert.ok(caught instanceof RateLimitError, `expected RateLimitError, got ${caught}`);
  assert.equal(caught.status, status);
  assert.equal(typeof caught.resetAt, 'string');
  const reset = Date.parse(/** @type {string} */ (caught.resetAt));
  assert.ok(reset >= Math.floor(before / 1000) * 1000 + seconds * 1000 - 1000, `reset ${caught.resetAt} too early`);
  assert.ok(reset <= after + seconds * 1000, `reset ${caught.resetAt} too late`);
}

describe('req-014-github-failure-paths: round 2 fixes', () => {
  const repo = { owner: 'acme', name: 'app', defaultBranch: 'main' };

  it('G-1 raises RateLimitError on a 429 with retry-after on the repo list', async () => {
    const { fetch } = fakeFetch([failure(429, { 'retry-after': '30' })]);
    await assertRetryAfter(() => listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), 429, 30);
  });

  it('G-1 raises RateLimitError on a 429 with no rate limit headers', async () => {
    const { fetch } = fakeFetch([failure(429)]);
    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(err.resetAt, null);
      assert.ok(!err.message.includes(TOKEN));
      return true;
    });
  });

  it('G-1 raises RateLimitError on a 403 with retry-after and quota left on the repo list', async () => {
    const { fetch } = fakeFetch([failure(403, { 'retry-after': '60', 'x-ratelimit-remaining': '4000' })]);
    await assertRetryAfter(() => listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), 403, 60);
  });

  it('G-1 raises RateLimitError on a 403 with retry-after on a lockfile', async () => {
    const { fetch } = fakeFetch([failure(403, { 'retry-after': '60' })]);
    await assertRetryAfter(() => fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), 403, 60);
  });

  it('G-1 raises RateLimitError on a 429 on a lockfile', async () => {
    const { fetch } = fakeFetch([failure(429, { 'retry-after': '60' })]);
    await assertRetryAfter(() => fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), 429, 60);
  });

  for (const reset of ['', 'soon', '1e20', '-1e20', '99999999999999']) {
    it(`G-2/G-3 gives resetAt null for x-ratelimit-reset ${JSON.stringify(reset)}`, async () => {
      const headers = { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': reset };
      const { fetch } = fakeFetch([failure(403, headers), failure(403, headers)]);

      await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
        assert.ok(err instanceof RateLimitError);
        assert.equal(err.resetAt, null);
        return true;
      });
      await assert.rejects(fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }), (err) => {
        assert.ok(err instanceof RateLimitError);
        assert.equal(err.resetAt, null);
        return true;
      });
    });
  }

  it('G-4 stops when a full page adds no new repo', async () => {
    const records = Array.from({ length: 100 }, (_, i) => apiRepo('acme', `repo-${i}`));
    const { fetch, state } = pagedFetch(() => records);

    const repos = await listRepos({ token: TOKEN, fetch, apiBase: API_BASE });

    assert.equal(repos.length, 100);
    assert.equal(state.calls, 2);
  });

  it('G-4 raises GitHubError after 1,000 full pages', async () => {
    const { fetch, state } = pagedFetch((page) =>
      Array.from({ length: 100 }, (_, i) => apiRepo('acme', `p${page}-${i}`)),
    );

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof GitHubError);
      assert.ok(!(err instanceof RateLimitError));
      assert.match(err.message, /1000 pages/);
      assert.ok(!err.message.includes(TOKEN));
      return true;
    });
    assert.equal(state.calls, 1000);
  });

  for (const [body, shape] of [[{ items: [] }, 'an object'], [null, 'null'], ['repos', 'a string'], [7, 'a number']]) {
    it(`G-5 raises GitHubError that names ${shape} for a non-array list body`, async () => {
      const { fetch } = fakeFetch([json(body)]);

      await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
        assert.ok(err instanceof GitHubError);
        assert.ok(err.message.includes(shape), err.message);
        return true;
      });
    });
  }

  it('G-5/G-6 leaves out bad records and keeps archived a strict boolean', async () => {
    const { fetch } = fakeFetch([
      json([
        null,
        7,
        'acme/text',
        [],
        { ...apiRepo('acme', 'nameless'), full_name: undefined },
        { ...apiRepo('acme', 'numbered'), full_name: 42 },
        { ...apiRepo('acme', 'yes'), archived: 'yes' },
        { ...apiRepo('acme', 'unset'), archived: undefined },
        apiRepo('acme', 'old', { archived: true }),
        { ...apiRepo('acme', 'ownerless'), owner: null, name: undefined, private: 'yes' },
      ]),
    ]);

    const repos = await listRepos({ token: TOKEN, fetch, apiBase: API_BASE });

    assert.deepEqual(repos.map((r) => [r.fullName, r.archived]), [
      ['acme/yes', false],
      ['acme/unset', false],
      ['acme/old', true],
      ['acme/ownerless', false],
    ]);
    const ownerless = repos.find((r) => r.fullName === 'acme/ownerless');
    assert.equal(ownerless?.owner, 'acme');
    assert.equal(ownerless?.name, 'ownerless');
    assert.equal(ownerless?.private, false);
  });

  it('G-6 keeps a non-string default_branch as null and fetches with no ref', async () => {
    const { fetch, calls } = fakeFetch([
      json([{ ...apiRepo('acme', 'app'), default_branch: null }]),
      () => new Response('{}', { status: 200 }),
    ]);

    const [listed] = await listRepos({ token: TOKEN, fetch, apiBase: API_BASE });
    assert.equal(listed.defaultBranch, null);
    await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo: listed });

    assert.equal(String(calls[1].url), `${API_BASE}/repos/acme/app/contents/package-lock.json`);
  });

  it('G-6 fetches with no ref for a numeric default branch', async () => {
    const { fetch, calls } = fakeFetch([() => new Response('{}', { status: 200 })]);
    const odd = /** @type {any} */ ({ owner: 'acme', name: 'app', defaultBranch: 5 });

    await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo: odd });

    assert.equal(calls[0].url.search, '');
  });

  for (const status of [404, 500, 429]) {
    it(`0000029 cancels the lockfile body on ${status}`, async () => {
      const { stream, state } = trackedBody('{"message":"x"}');
      const { fetch } = fakeFetch([() => new Response(stream, { status })]);

      await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo }).catch(() => {});

      assert.ok(state.cancelled, `the ${status} body must be cancelled`);
    });
  }

  for (const status of [401, 403, 500]) {
    it(`0000029 cancels the repo list body on ${status}`, async () => {
      const { stream, state } = trackedBody('{"message":"x"}');
      const { fetch } = fakeFetch([() => new Response(stream, { status })]);

      await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), GitHubError);

      assert.ok(state.cancelled, `the ${status} body must be cancelled`);
    });
  }

  it('raises GitHubError for a repo list body that is not JSON', async () => {
    const { fetch } = fakeFetch([() => new Response('<html>oops', { status: 200 })]);

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof GitHubError);
      assert.ok(!err.message.includes(TOKEN));
      return true;
    });
  });
});

describe('req-014-github-failure-paths: regression', () => {
  it('keeps AuthError on a 401 and a plain GitHubError on a 5xx', async () => {
    const { fetch } = fakeFetch([failure(401), failure(503)]);

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), AuthError);
    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof GitHubError && !(err instanceof RateLimitError));
      assert.equal(err.status, 503);
      return true;
    });
  });

  it('keeps the primary rate limit reset time from x-ratelimit-reset', async () => {
    const { fetch } = fakeFetch([failure(403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1765000000' })]);

    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(err.resetAt, new Date(1765000000 * 1000).toISOString());
      return true;
    });
  });

  it('lets a network error propagate from the repo list', async () => {
    const fetch = async () => {
      throw new TypeError('fetch failed');
    };
    await assert.rejects(listRepos({ token: TOKEN, fetch, apiBase: API_BASE }), TypeError);
  });

  it('encodes odd repo names and branches in the lockfile URL', async () => {
    const { fetch, calls } = fakeFetch([() => new Response('{}', { status: 200 })]);

    await fetchLockfile({
      token: TOKEN,
      fetch,
      apiBase: API_BASE,
      repo: { owner: 'o', name: 'a b#?%', defaultBranch: 'feat/x#1' },
    });

    assert.equal(String(calls[0].url), `${API_BASE}/repos/o/a%20b%23%3F%25/contents/package-lock.json?ref=feat%2Fx%231`);
  });
});

describe('req-061-lockfile-search: listTree and fetchLockfile paths', () => {
  const repo = { owner: 'acme', name: 'web app', defaultBranch: 'release/1.0' };

  it('AC-2 lists blob paths with one recursive tree call on the default branch', async () => {
    const tree = [
      { path: 'package-lock.json', type: 'blob' },
      { path: 'packages', type: 'tree' },
      { path: 'packages/api/package-lock.json', type: 'blob' },
      { path: 'vendor', type: 'commit' },
      { path: 7, type: 'blob' },
      null,
    ];
    const { fetch, calls } = fakeFetch([json({ sha: 'x', tree, truncated: false })]);
    const result = await listTree({ token: TOKEN, fetch, apiBase: API_BASE, repo });
    assert.deepEqual(result, { paths: ['package-lock.json', 'packages/api/package-lock.json'], truncated: false });
    assert.equal(calls.length, 1);
    assert.equal(String(calls[0].url), `${API_BASE}/repos/acme/web%20app/git/trees/release/1.0?recursive=1`);
    assert.equal(headerMap(calls[0].init.headers).get('authorization'), `Bearer ${TOKEN}`);
  });

  it('uses HEAD when the repo record names no default branch', async () => {
    const { fetch, calls } = fakeFetch([json({ tree: [], truncated: true })]);
    const result = await listTree({ token: TOKEN, fetch, apiBase: API_BASE, repo: { ...repo, defaultBranch: null } });
    assert.deepEqual(result, { paths: [], truncated: true });
    assert.match(String(calls[0].url), /\/git\/trees\/HEAD\?recursive=1$/);
  });

  it('gives an empty tree on 409, as GitHub answers for an empty repo', async () => {
    const { fetch } = fakeFetch([failure(409)]);
    assert.deepEqual(await listTree({ token: TOKEN, fetch, apiBase: API_BASE, repo }), { paths: [], truncated: false });
  });

  it('raises GitHubError on a 404, so a missing branch never reads as a repo with no lockfile', async () => {
    const { fetch } = fakeFetch([failure(404)]);
    await assert.rejects(listTree({ token: TOKEN, fetch, apiBase: API_BASE, repo }), GitHubError);
  });

  it('raises GitHubError on a 500 or a body with no tree list', async () => {
    for (const responder of [failure(500), json({ tree: 'x' }), json([])]) {
      const { fetch } = fakeFetch([responder]);
      await assert.rejects(listTree({ token: TOKEN, fetch, apiBase: API_BASE, repo }), GitHubError);
    }
  });

  it('raises RateLimitError on a 429', async () => {
    const { fetch } = fakeFetch([failure(429)]);
    await assert.rejects(listTree({ token: TOKEN, fetch, apiBase: API_BASE, repo }), RateLimitError);
  });

  it('fetches a lockfile at a nested path and encodes each segment', async () => {
    const { fetch, calls } = fakeFetch([() => new Response('{}', { status: 200 })]);
    await fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo, path: 'apps/my app/package-lock.json' });
    assert.equal(String(calls[0].url), `${API_BASE}/repos/acme/web%20app/contents/apps/my%20app/package-lock.json?ref=release%2F1.0`);
  });

  it('refuses an empty, dot, or dot-dot segment before any call', async () => {
    for (const path of ['', 'a//package-lock.json', './package-lock.json', '../package-lock.json', 'a/../package-lock.json']) {
      const { fetch, calls } = fakeFetch([]);
      await assert.rejects(fetchLockfile({ token: TOKEN, fetch, apiBase: API_BASE, repo, path }), TypeError);
      assert.equal(calls.length, 0);
    }
  });
});
