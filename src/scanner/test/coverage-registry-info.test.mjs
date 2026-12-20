// Branch and mutation coverage for the hex.pm, pub.dev, Packagist, and Hackage release-data clients.
// Every test injects a fake fetch. No test touches the network.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { createHexInfoClient, hexLicence, HEX_URL, MAX_HEX_BYTES, RETIRED_REASON, TIMEOUT_MS as HEX_TIMEOUT } from '../lib/hex-info.mjs';
import { createPubInfoClient, pubLicence, PUB_URL, MAX_PUB_BYTES, RETRACTED_REASON, TIMEOUT_MS as PUB_TIMEOUT } from '../lib/pub-info.mjs';
import { createPackagistInfoClient, PACKAGIST_URL, MAX_PACKAGIST_BYTES, ABANDONED_REASON, TIMEOUT_MS as PACKAGIST_TIMEOUT } from '../lib/packagist-info.mjs';
import {
  createHackageInfoClient,
  cabalLicence,
  parseCabal,
  HACKAGE_URL,
  MAX_HACKAGE_BYTES,
  DEPRECATED_REASON,
  TIMEOUT_MS as HACKAGE_TIMEOUT,
} from '../lib/hackage-info.mjs';

const NOT_FOUND = { found: false, license: null, homepage: null, yanked: false };

/** A response whose body records a cancel, to prove an unread body is released. */
function spyResponse(status) {
  const spy = { cancelled: 0 };
  const response = {
    status,
    ok: status >= 200 && status < 300,
    bodyUsed: false,
    headers: new Headers(),
    body: { cancel: async () => { spy.cancelled += 1; } },
  };
  return { response, spy };
}

/**
 * A fake fetch. `routes` maps a URL to a body (object as JSON, string as text), a number (status),
 * a function returning a Response, or an Error to throw.
 */
function fakeFetch(routes) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    const route = routes[url];
    if (route === undefined) return new Response('', { status: 404 });
    if (route instanceof Error) throw route;
    if (typeof route === 'function') return route();
    if (typeof route === 'number') return new Response('', { status: route });
    const text = typeof route === 'string' ? route : JSON.stringify(route);
    return new Response(text, { status: 200 });
  };
  return { fetch, calls, urls: () => calls.map((c) => c.url) };
}

/** Valid JSON text of exactly `bytes` bytes. */
function jsonOfSize(value, bytes) {
  const text = JSON.stringify(value);
  assert.ok(text.length <= bytes);
  return text + ' '.repeat(bytes - text.length);
}

/** A 200 response that declares a content-length over the cap. */
const declaredHuge = (cap) => () => new Response('{}', { status: 200, headers: { 'content-length': String(cap + 1) } });

// ---------------------------------------------------------------- hex.pm

describe('hex-info', () => {
  const U = (n) => `${HEX_URL}/${n}`;
  const doc = (over = {}) => ({
    releases: [{ version: '1.0.0' }],
    meta: { licenses: ['MIT'], links: { GitHub: 'https://github.com/o/r' } },
    retirements: {},
    ...over,
  });

  test('constants and identity', () => {
    assert.equal(HEX_URL, 'https://hex.pm/api/packages');
    assert.equal(HEX_TIMEOUT, 30000);
    assert.equal(MAX_HEX_BYTES, 5_000_000);
    assert.equal(RETIRED_REASON, 'version retired on Hex');
    const client = createHexInfoClient({ fetch: async () => new Response('', { status: 404 }) });
    assert.equal(client.source, 'hex.pm');
    assert.equal(client.yankedReason, RETIRED_REASON);
  });

  test('a found version gives licence, GitHub home, and no retirement; one request with a signal', async () => {
    const f = fakeFetch({ [U('plug')]: doc() });
    const client = createHexInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'plug', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.deepEqual(f.urls(), [U('plug')]);
    assert.ok(f.calls[0].init.signal instanceof AbortSignal);
    assert.equal(f.calls[0].init.signal.aborted, false);
  });

  test('a custom url drops one trailing slash', async () => {
    const f = fakeFetch({ 'http://mirror/api/plug': doc() });
    const client = createHexInfoClient({ fetch: f.fetch, url: 'http://mirror/api/' });
    assert.deepEqual(await client.info({ name: 'plug', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.deepEqual(f.urls(), ['http://mirror/api/plug']);
  });

  test('hostile names and versions give null and send no request', async () => {
    const f = fakeFetch({});
    const client = createHexInfoClient({ fetch: f.fetch });
    for (const name of ['a/b', 'a?b', 'a#b', '..', '../etc', 'Plug', '1plug', '_plug', 'plug-x', '', 'plug/', '/plug', 'plug\n']) {
      assert.equal(await client.info({ name, version: '1.0.0' }), null, name);
    }
    for (const version of ['1.0/../x', '1.0?x', '1#2', '', '1 0', '1.0\n']) {
      assert.equal(await client.info({ name: 'plug', version }), null, version);
    }
    assert.deepEqual(f.urls(), []);
  });

  test('a resolved package is not looked up', async () => {
    const f = fakeFetch({});
    const client = createHexInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'plug', version: '1.0.0', resolved: 'git@x' }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'a/b', version: '1', resolved: 'x' }), NOT_FOUND);
    assert.deepEqual(f.urls(), []);
  });

  test('a 404 gives not found and releases the body', async () => {
    const { response, spy } = spyResponse(404);
    const client = createHexInfoClient({ fetch: async () => response });
    assert.deepEqual(await client.info({ name: 'gone', version: '1.0.0' }), NOT_FOUND);
    assert.equal(spy.cancelled, 1);
  });

  test('a 5xx gives null and releases the body', async () => {
    const { response, spy } = spyResponse(503);
    const client = createHexInfoClient({ fetch: async () => response });
    assert.equal(await client.info({ name: 'down', version: '1.0.0' }), null);
    assert.equal(spy.cancelled, 1);
  });

  test('a 3xx without ok gives null', async () => {
    const client = createHexInfoClient({ fetch: fakeFetch({ [U('x')]: 304 }).fetch });
    assert.equal(await client.info({ name: 'x', version: '1.0.0' }), null);
  });

  test('malformed JSON, non-map bodies, and a thrown fetch give null', async () => {
    const f = fakeFetch({ [U('bad')]: '{nope', [U('arr')]: '[]', [U('nul')]: 'null', [U('num')]: '3', [U('boom')]: new Error('net') });
    const client = createHexInfoClient({ fetch: f.fetch });
    for (const name of ['bad', 'arr', 'nul', 'num', 'boom']) assert.equal(await client.info({ name, version: '1.0.0' }), null, name);
  });

  test('a body at the cap is read and one byte over gives null', async () => {
    const body = jsonOfSize(doc(), MAX_HEX_BYTES);
    const f = fakeFetch({ [U('big')]: () => new Response(body), [U('over')]: () => new Response(`${body} `), [U('decl')]: declaredHuge(MAX_HEX_BYTES) });
    const client = createHexInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'big', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.equal(await client.info({ name: 'over', version: '1.0.0' }), null);
    assert.equal(await client.info({ name: 'decl', version: '1.0.0' }), null);
  });

  test('a missing version or a bad releases field gives not found', async () => {
    const f = fakeFetch({
      [U('a')]: doc({ releases: [{ version: '2.0.0' }, null] }),
      [U('b')]: doc({ releases: { version: '1.0.0' } }),
      [U('c')]: doc({ releases: undefined }),
    });
    const client = createHexInfoClient({ fetch: f.fetch });
    for (const name of ['a', 'b', 'c']) assert.deepEqual(await client.info({ name, version: '1.0.0' }), NOT_FOUND, name);
  });

  test('retirement uses own keys only and ignores a non-map', async () => {
    const f = fakeFetch({
      [U('ret')]: doc({ retirements: { '1.0.0': { reason: 'security' } } }),
      [U('proto')]: doc({ releases: [{ version: 'constructor' }], retirements: {} }),
      [U('arr')]: doc({ retirements: ['1.0.0'] }),
    });
    const client = createHexInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'ret', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: true });
    assert.deepEqual(await client.info({ name: 'proto', version: 'constructor' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.deepEqual(await client.info({ name: 'arr', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
  });

  test('meta shapes: missing, array, links not a map, and the first GitHub link wins', async () => {
    const f = fakeFetch({
      [U('nometa')]: doc({ meta: null }),
      [U('arrmeta')]: doc({ meta: [{ licenses: ['MIT'] }] }),
      [U('arrlinks')]: doc({ meta: { licenses: ['MIT'], links: ['https://github.com/o/r'] } }),
      [U('many')]: doc({
        meta: {
          licenses: ['Apache-2.0', 'MIT', 'Apache-2.0'],
          links: { Docs: 'https://hexdocs.pm/x', N: 7, Src: 'https://GitHub.com/a/b.GIT', Other: 'https://github.com/c/d' },
        },
      }),
      [U('frag')]: doc({ meta: { links: { Src: 'https://github.com/a/b#readme' } } }),
      [U('sub')]: doc({ meta: { links: { Src: 'https://github.com/a/b/tree/main', X: 'http://github.com/x/y' } } }),
      [U('notstart')]: doc({ meta: { links: { Src: 'see https://github.com/a/b' } } }),
    });
    const client = createHexInfoClient({ fetch: f.fetch });
    const get = (name) => client.info({ name, version: '1.0.0' });
    assert.deepEqual(await get('nometa'), { found: true, license: null, homepage: null, yanked: false });
    assert.deepEqual(await get('arrmeta'), { found: true, license: null, homepage: null, yanked: false });
    assert.deepEqual(await get('arrlinks'), { found: true, license: 'MIT', homepage: null, yanked: false });
    assert.deepEqual(await get('many'), { found: true, license: 'Apache-2.0 AND MIT', homepage: 'https://GitHub.com/a/b', yanked: false });
    assert.deepEqual(await get('frag'), { found: true, license: null, homepage: 'https://github.com/a/b', yanked: false });
    assert.deepEqual(await get('sub'), { found: true, license: null, homepage: 'https://github.com/a/b', yanked: false });
    assert.deepEqual(await get('notstart'), { found: true, license: null, homepage: null, yanked: false });
  });

  test('hexLicence joins distinct cleaned ids and gives null for none', () => {
    assert.equal(hexLicence(['MIT', 'MIT', 'Apache-2.0']), 'MIT AND Apache-2.0');
    assert.equal(hexLicence([]), null);
    assert.equal(hexLicence('MIT'), null);
    assert.equal(hexLicence(undefined), null);
    assert.equal(hexLicence([null, '', 5]), null);
  });

  test('the cache sends one request per name, failures included', async () => {
    const f = fakeFetch({ [U('plug')]: doc({ releases: [{ version: '1.0.0' }, { version: '2.0.0' }] }), [U('down')]: 500 });
    const client = createHexInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'plug', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.deepEqual(await client.info({ name: 'plug', version: '2.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.equal(await client.info({ name: 'down', version: '1.0.0' }), null);
    assert.equal(await client.info({ name: 'down', version: '1.0.0' }), null);
    assert.deepEqual(await client.info({ name: 'gone', version: '1.0.0' }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'gone', version: '1.0.0' }), NOT_FOUND);
    assert.deepEqual(f.urls(), [U('plug'), U('down'), U('gone')]);
  });
});

// ---------------------------------------------------------------- pub.dev

describe('pub-info', () => {
  const U = (n) => `${PUB_URL}/${n}`;
  const S = (n) => `${PUB_URL}/${n}/score`;
  const doc = (over = {}) => ({
    versions: [{ version: '1.0.0', pubspec: { repository: 'https://github.com/o/r.git' } }],
    ...over,
  });
  const score = { tags: ['license:MIT', 'license:osi-approved'] };

  test('constants and identity', () => {
    assert.equal(PUB_URL, 'https://pub.dev/api/packages');
    assert.equal(PUB_TIMEOUT, 30000);
    assert.equal(MAX_PUB_BYTES, 10_000_000);
    assert.equal(RETRACTED_REASON, 'package discontinued or version retracted on pub.dev');
    const client = createPubInfoClient({ fetch: async () => new Response('', { status: 404 }) });
    assert.equal(client.source, 'pub.dev');
    assert.equal(client.yankedReason, RETRACTED_REASON);
  });

  test('a found version reads the package then the score, each with a signal', async () => {
    const f = fakeFetch({ [U('http')]: doc(), [S('http')]: score });
    const client = createPubInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'http', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.deepEqual(f.urls(), [U('http'), S('http')]);
    for (const c of f.calls) {
      assert.ok(c.init.signal instanceof AbortSignal);
      assert.equal(c.init.signal.aborted, false);
    }
  });

  test('a custom url drops one trailing slash', async () => {
    const f = fakeFetch({ 'http://m/p/http': doc(), 'http://m/p/http/score': score });
    const client = createPubInfoClient({ fetch: f.fetch, url: 'http://m/p/' });
    assert.deepEqual(await client.info({ name: 'http', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.deepEqual(f.urls(), ['http://m/p/http', 'http://m/p/http/score']);
  });

  test('hostile names and versions give null and send no request', async () => {
    const f = fakeFetch({});
    const client = createPubInfoClient({ fetch: f.fetch });
    for (const name of ['a/b', 'a?b', 'a#b', '..', '../x', 'Http', 'a-b', '', 'http/', '/http', 'a.b']) {
      assert.equal(await client.info({ name, version: '1.0.0' }), null, name);
    }
    for (const version of ['1.0/../x', '1?2', '1#2', '', '1 0']) {
      assert.equal(await client.info({ name: 'http', version }), null, version);
    }
    assert.deepEqual(f.urls(), []);
  });

  test('a resolved package is not looked up', async () => {
    const f = fakeFetch({});
    const client = createPubInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'http', version: '1.0.0', resolved: 'path' }), NOT_FOUND);
    assert.deepEqual(f.urls(), []);
  });

  test('a package 404 gives not found without a score read and releases the body', async () => {
    const { response, spy } = spyResponse(404);
    const urls = [];
    const client = createPubInfoClient({ fetch: async (u) => { urls.push(u); return response; } });
    assert.deepEqual(await client.info({ name: 'gone', version: '1.0.0' }), NOT_FOUND);
    assert.equal(spy.cancelled, 1);
    assert.deepEqual(urls, [U('gone')]);
  });

  test('a 5xx on the package or the score gives null and releases the body', async () => {
    const { response, spy } = spyResponse(500);
    const client = createPubInfoClient({ fetch: async () => response });
    assert.equal(await client.info({ name: 'down', version: '1.0.0' }), null);
    assert.equal(spy.cancelled, 1);
    const f = fakeFetch({ [U('half')]: doc(), [S('half')]: 502 });
    assert.equal(await createPubInfoClient({ fetch: f.fetch }).info({ name: 'half', version: '1.0.0' }), null);
    assert.deepEqual(f.urls(), [U('half'), S('half')]);
  });

  test('a score 404 gives no licence; odd score shapes give no licence', async () => {
    const f = fakeFetch({ [U('a')]: doc(), [U('b')]: doc(), [S('b')]: 'null', [U('c')]: doc(), [S('c')]: { tags: 'license:mit' } });
    const client = createPubInfoClient({ fetch: f.fetch });
    for (const name of ['a', 'b', 'c']) {
      assert.deepEqual(await client.info({ name, version: '1.0.0' }), { found: true, license: null, homepage: 'https://github.com/o/r', yanked: false }, name);
    }
  });

  test('malformed JSON and a thrown fetch give null', async () => {
    const f = fakeFetch({ [U('bad')]: '{x', [U('sbad')]: doc(), [S('sbad')]: 'nope', [U('boom')]: new Error('net') });
    const client = createPubInfoClient({ fetch: f.fetch });
    for (const name of ['bad', 'sbad', 'boom']) assert.equal(await client.info({ name, version: '1.0.0' }), null, name);
  });

  test('a body at the cap is read and one byte over gives null', async () => {
    const body = jsonOfSize(doc(), MAX_PUB_BYTES);
    const f = fakeFetch({
      [U('big')]: () => new Response(body),
      [S('big')]: score,
      [U('over')]: () => new Response(`${body} `),
      [U('decl')]: declaredHuge(MAX_PUB_BYTES),
    });
    const client = createPubInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'big', version: '1.0.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: false });
    assert.equal(await client.info({ name: 'over', version: '1.0.0' }), null);
    assert.equal(await client.info({ name: 'decl', version: '1.0.0' }), null);
  });

  test('a bad versions field or a missing version gives not found', async () => {
    const f = fakeFetch({
      [U('a')]: doc({ versions: { version: '1.0.0' } }),
      [U('b')]: 'null',
      [U('c')]: doc({ versions: [null, { version: '2.0.0' }] }),
    });
    const client = createPubInfoClient({ fetch: f.fetch });
    for (const name of ['a', 'b', 'c']) assert.deepEqual(await client.info({ name, version: '1.0.0' }), NOT_FOUND, name);
  });

  test('discontinued and retracted flags count only when exactly true', async () => {
    const v = (extra) => [{ version: '1.0.0', pubspec: {}, ...extra }];
    const f = fakeFetch({
      [U('disc')]: doc({ isDiscontinued: true, versions: v() }),
      [U('discy')]: doc({ isDiscontinued: 'yes', versions: v({ retracted: 1 }) }),
      [U('ret')]: doc({ versions: v({ retracted: true }) }),
    });
    const client = createPubInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'disc', version: '1.0.0' }), { found: true, license: null, homepage: null, yanked: true });
    assert.deepEqual(await client.info({ name: 'discy', version: '1.0.0' }), { found: true, license: null, homepage: null, yanked: false });
    assert.deepEqual(await client.info({ name: 'ret', version: '1.0.0' }), { found: true, license: null, homepage: null, yanked: true });
  });

  test('homepage prefers the repository, falls back to homepage, and ignores non-GitHub', async () => {
    const v = (pubspec) => doc({ versions: [{ version: '1.0.0', pubspec }] });
    const f = fakeFetch({
      [U('both')]: v({ repository: 'https://github.com/a/b', homepage: 'https://github.com/c/d' }),
      [U('home')]: v({ repository: 'https://gitlab.com/a/b', homepage: 'https://GITHUB.com/c/d.Git' }),
      [U('num')]: v({ repository: 5, homepage: 'https://github.com/c/d?x=1' }),
      [U('none')]: v({ homepage: 'https://example.com' }),
      [U('nospec')]: doc({ versions: [{ version: '1.0.0' }] }),
      [U('mid')]: v({ homepage: 'x https://github.com/c/d' }),
    });
    const client = createPubInfoClient({ fetch: f.fetch });
    const home = async (name) => (await client.info({ name, version: '1.0.0' })).homepage;
    assert.equal(await home('both'), 'https://github.com/a/b');
    assert.equal(await home('home'), 'https://GITHUB.com/c/d');
    assert.equal(await home('num'), 'https://github.com/c/d');
    assert.equal(await home('none'), null);
    assert.equal(await home('nospec'), null);
    assert.equal(await home('mid'), null);
  });

  test('pubLicence keeps distinct named licences only', () => {
    assert.equal(pubLicence(['license:MIT', 'license:BSD-3-Clause', 'license:MIT', 'license:fsf-libre', 'license:osi-approved', 'license:unknown', 'sdk:dart', 7, 'mit']), 'MIT AND BSD-3-Clause');
    assert.equal(pubLicence(['license:osi-approved']), null);
    assert.equal(pubLicence(['license:']), null);
    assert.equal(pubLicence(undefined), null);
    assert.equal(pubLicence('license:mit'), null);
  });

  test('the cache sends one pair of requests per name, failures included', async () => {
    const f = fakeFetch({ [U('http')]: doc({ versions: [{ version: '1.0.0' }, { version: '2.0.0' }] }), [S('http')]: score, [U('down')]: 500 });
    const client = createPubInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'http', version: '1.0.0' }), { found: true, license: 'MIT', homepage: null, yanked: false });
    assert.deepEqual(await client.info({ name: 'http', version: '2.0.0' }), { found: true, license: 'MIT', homepage: null, yanked: false });
    assert.equal(await client.info({ name: 'down', version: '1.0.0' }), null);
    assert.equal(await client.info({ name: 'down', version: '1.0.0' }), null);
    assert.deepEqual(await client.info({ name: 'gone', version: '1.0.0' }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'gone', version: '1.0.0' }), NOT_FOUND);
    assert.deepEqual(f.urls(), [U('http'), S('http'), U('down'), U('gone')]);
  });
});

// ---------------------------------------------------------------- Packagist

describe('packagist-info', () => {
  const U = (n) => `${PACKAGIST_URL}/p2/${n}.json`;
  const body = (name, latest) => ({ packages: { [name]: [latest, { version: '0.9' }] } });

  test('constants and identity', () => {
    assert.equal(PACKAGIST_URL, 'https://repo.packagist.org');
    assert.equal(PACKAGIST_TIMEOUT, 30000);
    assert.equal(MAX_PACKAGIST_BYTES, 5_000_000);
    assert.equal(ABANDONED_REASON, 'package abandoned on Packagist');
    const client = createPackagistInfoClient({ fetch: async () => new Response('', { status: 404 }) });
    assert.equal(client.source, 'packagist');
    assert.equal(client.yankedReason, ABANDONED_REASON);
  });

  test('a found package gives the GitHub source and abandoned state; one request with a signal', async () => {
    const f = fakeFetch({ [U('monolog/monolog')]: body('monolog/monolog', { source: { url: 'https://github.com/Seldaek/monolog.git' } }) });
    const client = createPackagistInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'monolog/monolog' }), { found: true, license: null, homepage: 'https://github.com/Seldaek/monolog', yanked: false });
    assert.deepEqual(f.urls(), [U('monolog/monolog')]);
    assert.ok(f.calls[0].init.signal instanceof AbortSignal);
    assert.equal(f.calls[0].init.signal.aborted, false);
  });

  test('a custom url drops one trailing slash', async () => {
    const f = fakeFetch({ 'http://m/p2/a/b.json': body('a/b', {}) });
    const client = createPackagistInfoClient({ fetch: f.fetch, url: 'http://m/' });
    assert.deepEqual(await client.info({ name: 'a/b' }), { found: true, license: null, homepage: null, yanked: false });
    assert.deepEqual(f.urls(), ['http://m/p2/a/b.json']);
  });

  test('hostile names give null and send no request', async () => {
    const f = fakeFetch({});
    const client = createPackagistInfoClient({ fetch: f.fetch });
    for (const name of ['a/b/c', 'a/b?x', 'a/b#c', '../x', 'a/..', '..', 'a', 'A/b', 'a/b c', '', '/b', 'a/', 'a/b\n', '-a/b', 'a/b-', 'a/b---c', 'a__b/c']) {
      assert.equal(await client.info({ name }), null, name);
    }
    assert.deepEqual(f.urls(), []);
  });

  test('valid separators in names are accepted', async () => {
    const f = fakeFetch({});
    const client = createPackagistInfoClient({ fetch: f.fetch });
    for (const name of ['a.b/c_d', 'a-b/c--d', 'a/c.d']) assert.deepEqual(await client.info({ name }), NOT_FOUND, name);
    assert.deepEqual(f.urls(), [U('a.b/c_d'), U('a-b/c--d'), U('a/c.d')]);
  });

  test('a private or unparsable resolved host stays local; public hosts are read', async () => {
    const f = fakeFetch({});
    const client = createPackagistInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'a/b', resolved: 'https://git.corp.example/a/b.git' }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'a/b', resolved: 'not a url' }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'a/../b', resolved: 'https://evil.example' }), NOT_FOUND);
    assert.deepEqual(f.urls(), []);
    assert.equal(await client.info({ name: 'a/../b', resolved: 'https://github.com/x' }), null);
    assert.deepEqual(await client.info({ name: 'c/d', resolved: 'git+https://GitHub.com/c/d.git' }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'e/f', resolved: '' }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'g/h', resolved: null }), NOT_FOUND);
    assert.deepEqual(await client.info({ name: 'i/j', resolved: 'https://repo.packagist.org/x' }), NOT_FOUND);
    assert.deepEqual(f.urls(), [U('c/d'), U('e/f'), U('g/h'), U('i/j')]);
  });

  test('a 404 gives not found and releases the body; a 5xx gives null and releases the body', async () => {
    const a = spyResponse(404);
    assert.deepEqual(await createPackagistInfoClient({ fetch: async () => a.response }).info({ name: 'a/b' }), NOT_FOUND);
    assert.equal(a.spy.cancelled, 1);
    const b = spyResponse(500);
    assert.equal(await createPackagistInfoClient({ fetch: async () => b.response }).info({ name: 'a/b' }), null);
    assert.equal(b.spy.cancelled, 1);
  });

  test('malformed JSON and a thrown fetch give null', async () => {
    const f = fakeFetch({ [U('a/bad')]: '{x', [U('a/boom')]: new Error('net') });
    const client = createPackagistInfoClient({ fetch: f.fetch });
    assert.equal(await client.info({ name: 'a/bad' }), null);
    assert.equal(await client.info({ name: 'a/boom' }), null);
  });

  test('a body at the cap is read and one byte over gives null', async () => {
    const text = jsonOfSize(body('a/big', { abandoned: true }), MAX_PACKAGIST_BYTES);
    const f = fakeFetch({ [U('a/big')]: () => new Response(text), [U('a/over')]: () => new Response(`${text} `), [U('a/decl')]: declaredHuge(MAX_PACKAGIST_BYTES) });
    const client = createPackagistInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'a/big' }), { found: true, license: null, homepage: null, yanked: true });
    assert.equal(await client.info({ name: 'a/over' }), null);
    assert.equal(await client.info({ name: 'a/decl' }), null);
  });

  test('odd shapes give a found package with no data', async () => {
    const f = fakeFetch({
      [U('a/nul')]: 'null',
      [U('a/nopk')]: {},
      [U('a/obj')]: { packages: { 'a/obj': { abandoned: true } } },
      [U('a/first')]: { packages: { 'a/first': [null, { abandoned: true }] } },
      [U('a/str')]: { packages: { 'a/str': ['x'] } },
      [U('a/other')]: { packages: { 'a/else': [{ abandoned: true }] } },
      [U('a/src')]: body('a/src', { source: { url: 7 } }),
      [U('a/nosrc')]: body('a/nosrc', { source: null }),
      [U('a/gl')]: body('a/gl', { source: { url: 'https://gitlab.com/a/b.git' } }),
    });
    const client = createPackagistInfoClient({ fetch: f.fetch });
    for (const name of ['a/nul', 'a/nopk', 'a/obj', 'a/first', 'a/str', 'a/other', 'a/src', 'a/nosrc', 'a/gl']) {
      assert.deepEqual(await client.info({ name }), { found: true, license: null, homepage: null, yanked: false }, name);
    }
  });

  test('abandoned is true for true or a replacement name, false otherwise', async () => {
    const f = fakeFetch({
      [U('a/t')]: body('a/t', { abandoned: true }),
      [U('a/s')]: body('a/s', { abandoned: 'b/new' }),
      [U('a/e')]: body('a/e', { abandoned: '' }),
      [U('a/f')]: body('a/f', { abandoned: false }),
      [U('a/n')]: body('a/n', { abandoned: 1 }),
      [U('a/g')]: body('a/g', { source: { url: 'https://GITHUB.com/x/y.GIT' } }),
    });
    const client = createPackagistInfoClient({ fetch: f.fetch });
    const yanked = async (name) => (await client.info({ name })).yanked;
    assert.equal(await yanked('a/t'), true);
    assert.equal(await yanked('a/s'), true);
    assert.equal(await yanked('a/e'), false);
    assert.equal(await yanked('a/f'), false);
    assert.equal(await yanked('a/n'), false);
    assert.deepEqual(await client.info({ name: 'a/g' }), { found: true, license: null, homepage: 'https://GITHUB.com/x/y', yanked: false });
  });

  test('the cache sends one request per name, failures included', async () => {
    const f = fakeFetch({ [U('a/b')]: body('a/b', {}), [U('a/down')]: 500 });
    const client = createPackagistInfoClient({ fetch: f.fetch });
    const first = await client.info({ name: 'a/b' });
    assert.deepEqual(first, { found: true, license: null, homepage: null, yanked: false });
    assert.equal(await client.info({ name: 'a/b' }), first);
    assert.equal(await client.info({ name: 'a/down' }), null);
    assert.equal(await client.info({ name: 'a/down' }), null);
    assert.deepEqual(f.urls(), [U('a/b'), U('a/down')]);
  });
});

// ---------------------------------------------------------------- Hackage

describe('hackage-info', () => {
  const C = (n, v) => `${HACKAGE_URL}/package/${n}-${v}/${n}.cabal`;
  const P = (n) => `${HACKAGE_URL}/package/${n}/preferred`;
  const cabal = 'name: aeson\nversion: 2.0\nlicense: BSD3\nhomepage: https://github.com/haskell/aeson\n';

  test('constants and identity', () => {
    assert.equal(HACKAGE_URL, 'https://hackage.haskell.org');
    assert.equal(HACKAGE_TIMEOUT, 30000);
    assert.equal(MAX_HACKAGE_BYTES, 524288);
    assert.equal(DEPRECATED_REASON, 'version deprecated on Hackage');
    const client = createHackageInfoClient({ fetch: async () => new Response('', { status: 404 }) });
    assert.equal(client.source, 'Hackage');
    assert.equal(client.yankedReason, DEPRECATED_REASON);
    assert.equal(client.mapLicence, cabalLicence);
  });

  test('a found version reads the cabal file as text and the preferred list as JSON', async () => {
    const f = fakeFetch({ [C('aeson', '2.0')]: cabal, [P('aeson')]: { 'deprecated-version': ['1.0'] } });
    const client = createHackageInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'aeson', version: '2.0' }), { found: true, license: 'BSD-3-Clause', homepage: 'https://github.com/haskell/aeson', yanked: false });
    assert.deepEqual(f.urls(), [C('aeson', '2.0'), P('aeson')]);
    assert.deepEqual(f.calls[0].init.headers, {});
    assert.deepEqual(f.calls[1].init.headers, { accept: 'application/json' });
    for (const c of f.calls) {
      assert.ok(c.init.signal instanceof AbortSignal);
      assert.equal(c.init.signal.aborted, false);
    }
  });

  test('a custom url drops one trailing slash', async () => {
    const f = fakeFetch({ 'http://m/package/a-1/a.cabal': 'license: MIT' });
    const client = createHackageInfoClient({ fetch: f.fetch, url: 'http://m/' });
    assert.deepEqual(await client.info({ name: 'a', version: '1' }), { found: true, license: 'MIT', homepage: null, yanked: false });
    assert.deepEqual(f.urls(), ['http://m/package/a-1/a.cabal', 'http://m/package/a/preferred']);
  });

  test('hostile names and versions give not found and send no request', async () => {
    const f = fakeFetch({});
    const client = createHackageInfoClient({ fetch: f.fetch });
    for (const name of ['a/b', 'a?b', 'a#b', '..', '../x', 'a--b', '-a', 'a-', '', 'a b', 'a\n', 'a.b']) {
      assert.deepEqual(await client.info({ name, version: '1.0' }), NOT_FOUND, name);
    }
    for (const version of ['1.0/../x', '1?2', '1#2', '', 'a', '1.', '.1', '1..2', '1.0\n']) {
      assert.deepEqual(await client.info({ name: 'aeson', version }), NOT_FOUND, version);
    }
    assert.deepEqual(f.urls(), []);
  });

  test('a resolved package is not looked up', async () => {
    const f = fakeFetch({});
    assert.deepEqual(await createHackageInfoClient({ fetch: f.fetch }).info({ name: 'aeson', version: '1', resolved: 'x' }), NOT_FOUND);
    assert.deepEqual(f.urls(), []);
  });

  test('a cabal 404 gives not found and a 5xx gives null, each releasing the body', async () => {
    const a = spyResponse(404);
    const urls = [];
    assert.deepEqual(await createHackageInfoClient({ fetch: async (u) => { urls.push(u); return a.response; } }).info({ name: 'a', version: '1' }), NOT_FOUND);
    assert.equal(a.spy.cancelled, 1);
    assert.deepEqual(urls, [C('a', '1')]);
    const b = spyResponse(503);
    assert.equal(await createHackageInfoClient({ fetch: async () => b.response }).info({ name: 'a', version: '1' }), null);
    assert.equal(b.spy.cancelled, 1);
  });

  test('a failed or malformed preferred list leaves the version not deprecated', async () => {
    const f = fakeFetch({
      [C('a', '1')]: 'license: MIT', [P('a')]: 500,
      [C('b', '1')]: 'license: MIT', [P('b')]: '{bad',
      [C('c', '1')]: 'license: MIT', [P('c')]: { 'deprecated-version': '1' },
      [C('d', '1')]: 'license: MIT', [P('d')]: '"1"',
      [C('e', '1')]: 'license: MIT',
      [C('g', '1')]: 'license: MIT', [P('g')]: 'null',
    });
    const client = createHackageInfoClient({ fetch: f.fetch });
    for (const name of ['a', 'b', 'c', 'd', 'e', 'g']) {
      assert.deepEqual(await client.info({ name, version: '1' }), { found: true, license: 'MIT', homepage: null, yanked: false }, name);
    }
  });

  test('a deprecated version is yanked', async () => {
    const f = fakeFetch({ [C('a', '1.2')]: '', [P('a')]: { 'deprecated-version': ['1.1', '1.2'], 'normal-version': ['1.3'] } });
    assert.deepEqual(await createHackageInfoClient({ fetch: f.fetch }).info({ name: 'a', version: '1.2' }), { found: true, license: null, homepage: null, yanked: true });
  });

  test('a thrown fetch gives null', async () => {
    assert.equal(await createHackageInfoClient({ fetch: async () => { throw new Error('net'); } }).info({ name: 'a', version: '1' }), null);
  });

  test('a cabal body at the cap is read and one byte over gives null', async () => {
    const head = 'license: MIT\n';
    const text = head + '-'.repeat(MAX_HACKAGE_BYTES - head.length);
    const f = fakeFetch({
      [C('big', '1')]: () => new Response(text),
      [C('over', '1')]: () => new Response(`${text}-`),
      [C('decl', '1')]: declaredHuge(MAX_HACKAGE_BYTES),
      [C('pj', '1')]: 'license: MIT',
      [P('pj')]: () => new Response(jsonOfSize({ 'deprecated-version': ['1'] }, MAX_HACKAGE_BYTES + 1)),
    });
    const client = createHackageInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'big', version: '1' }), { found: true, license: 'MIT', homepage: null, yanked: false });
    assert.equal(await client.info({ name: 'over', version: '1' }), null);
    assert.equal(await client.info({ name: 'decl', version: '1' }), null);
    assert.deepEqual(await client.info({ name: 'pj', version: '1' }), { found: true, license: 'MIT', homepage: null, yanked: false });
  });

  test('homepage: http upgraded, .git dropped, bug-reports used when homepage is not GitHub', async () => {
    const f = fakeFetch({
      [C('a', '1')]: 'homepage: http://github.com/o/r.git',
      [C('b', '1')]: 'homepage: https://example.com\nbug-reports: https://github.com/o/b/issues',
      [C('c', '1')]: 'homepage: https://gitlab.com/o/r',
      [C('d', '1')]: 'bug-reports: see https://github.com/o/d.github',
      [C('e', '1')]: 'homepage: https://github.com/o/r\nbug-reports: https://github.com/x/y',
    });
    const client = createHackageInfoClient({ fetch: f.fetch });
    const home = async (name) => (await client.info({ name, version: '1' })).homepage;
    assert.equal(await home('a'), 'https://github.com/o/r');
    assert.equal(await home('b'), 'https://github.com/o/b');
    assert.equal(await home('c'), null);
    assert.equal(await home('d'), 'https://github.com/o/d.github');
    assert.equal(await home('e'), 'https://github.com/o/r');
  });

  test('the cache keys by path: two versions share one preferred read', async () => {
    const f = fakeFetch({ [C('a', '1')]: 'license: MIT', [C('a', '2')]: 'license: ISC', [P('a')]: { 'deprecated-version': ['1'] } });
    const client = createHackageInfoClient({ fetch: f.fetch });
    assert.deepEqual(await client.info({ name: 'a', version: '1' }), { found: true, license: 'MIT', homepage: null, yanked: true });
    assert.deepEqual(await client.info({ name: 'a', version: '2' }), { found: true, license: 'ISC', homepage: null, yanked: false });
    assert.deepEqual(await client.info({ name: 'a', version: '1' }), { found: true, license: 'MIT', homepage: null, yanked: true });
    assert.deepEqual(f.urls(), [C('a', '1'), P('a'), C('a', '2')]);
  });

  test('cabalLicence maps Cabal names, trims, and keeps other text', () => {
    const map = {
      BSD2: 'BSD-2-Clause', BSD3: 'BSD-3-Clause', BSD4: 'BSD-4-Clause', GPL: 'GPL-2.0-or-later', 'GPL-2': 'GPL-2.0-only',
      'GPL-3': 'GPL-3.0-only', LGPL: 'LGPL-2.0-or-later', 'LGPL-2': 'LGPL-2.0-only', 'LGPL-2.1': 'LGPL-2.1-only',
      'LGPL-3': 'LGPL-3.0-only', 'AGPL-3': 'AGPL-3.0-only', 'MPL-2.0': 'MPL-2.0', 'Apache-2.0': 'Apache-2.0', ISC: 'ISC', MIT: 'MIT',
    };
    for (const [k, v] of Object.entries(map)) assert.equal(cabalLicence(k), v, k);
    assert.equal(cabalLicence('  BSD3  '), 'BSD-3-Clause');
    assert.equal(cabalLicence(' MIT OR Apache-2.0 '), 'MIT OR Apache-2.0');
    assert.equal(cabalLicence('   '), null);
    assert.equal(cabalLicence(''), null);
    assert.equal(cabalLicence(3), null);
    assert.equal(cabalLicence(undefined), null);
  });

  test('parseCabal reads fields, continuations, case, CRLF, and keeps the first duplicate', () => {
    const text = [
      'Name:   pkg',
      'Description: first',
      '  second line',
      '\tthird',
      '',
      'not a field',
      '  orphan continuation',
      'license :MIT',
      'LICENSE: GPL',
      '  ignored continuation',
      'x-field:',
      '  value',
      '1bad: no',
      'library',
      '  build-depends: base',
    ].join('\r\n');
    assert.deepEqual([...parseCabal(text)], [
      ['name', 'pkg'],
      ['description', 'first second line third'],
      ['license', 'MIT'],
      ['x-field', 'value'],
    ]);
    assert.deepEqual([...parseCabal('')], []);
    assert.deepEqual([...parseCabal('a: 1\n   \nb: 2')], [['a', '1'], ['b', '2']]);
  });
});
