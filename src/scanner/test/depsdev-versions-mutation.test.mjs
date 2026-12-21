import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDepsDevVersionClient, depsDevLicence, DEPRECATED_VERSION_REASON } from '../lib/depsdev-versions.mjs';

const NOT_FOUND = { found: false, license: null, homepage: null, yanked: false };
const EMPTY = { found: true, license: null, homepage: null, yanked: false };

/** One stub fetch that answers every URL with the same body. */
function stub(body, status = 200) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u) => {
    urls.push(String(u));
    return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

const infoOf = async (body, pkg = { name: 'a', version: '1' }) =>
  createDepsDevVersionClient({ fetch: stub(body).fetch, system: 'go' }).info(pkg);

const repo = (links) => infoOf({ links });

test('client exposes its source and yanked reason', () => {
  const c = createDepsDevVersionClient({ fetch: stub({}).fetch, system: 'go' });
  assert.equal(c.source, 'deps.dev');
  assert.equal(c.yankedReason, DEPRECATED_VERSION_REASON);
});

test('skipped names give the frozen not-found result without a request', async () => {
  const { fetch, urls } = stub({});
  const c = createDepsDevVersionClient({ fetch, system: 'go' });
  assert.deepStrictEqual(await c.info({ name: 'stdlib', version: '1' }), NOT_FOUND);
  assert.deepStrictEqual(await c.info({ name: 'toolchain', version: '1' }), NOT_FOUND);
  assert.deepStrictEqual(urls, []);
});

test('invalid names and versions give null without a request', async () => {
  const { fetch, urls } = stub({});
  const c = createDepsDevVersionClient({ fetch, system: 'go' });
  for (const pkg of [
    { name: '-a', version: '1' },
    { name: 'a!', version: '1' },
    { name: 'a', version: '-1' },
    { name: 'a', version: '1!' },
    { name: 'a/./b', version: '1' },
    { name: 'a/../b', version: '1' },
    { name: 'a', version: '1..2' },
  ]) {
    assert.equal(await c.info(pkg), null, JSON.stringify(pkg));
  }
  assert.deepStrictEqual(urls, []);
});

test('builds the URL and strips one trailing slash of the base', async () => {
  const { fetch, urls } = stub({});
  const c = createDepsDevVersionClient({ fetch, url: 'http://x/', system: 'n p' });
  assert.deepStrictEqual(await c.info({ name: 'a/b', version: '1.0' }), EMPTY);
  assert.deepStrictEqual(urls, ['http://x/v3/systems/n%20p/packages/a%2Fb/versions/1.0']);
});

test('404 gives not found, other status gives null', async () => {
  const gone = createDepsDevVersionClient({ fetch: stub({}, 404).fetch, system: 'go' });
  assert.deepStrictEqual(await gone.info({ name: 'a', version: '1' }), NOT_FOUND);
  const bad = createDepsDevVersionClient({ fetch: stub({}, 500).fetch, system: 'go' });
  assert.equal(await bad.info({ name: 'a', version: '1' }), null);
});

test('a null or missing-field body gives an empty found result', async () => {
  assert.deepStrictEqual(await infoOf(null), EMPTY);
  assert.deepStrictEqual(await infoOf({}), EMPTY);
  assert.deepStrictEqual(await infoOf({ isDeprecated: true, licenses: ['MIT'] }), { ...EMPTY, license: 'MIT', yanked: true });
});

test('licences: filters invalid, keeps a single expression unwrapped, wraps compound ones when joined', () => {
  assert.equal(depsDevLicence(undefined), null);
  assert.equal(depsDevLicence([123, 'MIT']), 'MIT');
  assert.equal(depsDevLicence(['MIT OR Apache-2.0']), 'MIT OR Apache-2.0');
  assert.equal(depsDevLicence(['MIT OR X', 'BSD']), '(MIT OR X) AND BSD');
});

test('source repo: only a GitHub SOURCE_REPO link counts', async () => {
  assert.equal((await repo([{ label: 'HOMEPAGE', url: 'https://github.com/a/b' }])).homepage, null);
  assert.equal((await repo([null, { label: 'SOURCE_REPO', url: 'https://github.com/a/b' }])).homepage, 'https://github.com/a/b');
  assert.equal((await repo([{ label: 'SOURCE_REPO', url: 'https://gitlab.com/a/b' }])).homepage, null);
  assert.equal((await repo([{ label: 'SOURCE_REPO', url: 'xhttps://github.com/a/b' }])).homepage, null);
  assert.equal((await repo([{ label: 'SOURCE_REPO', url: 'https://github.com/ab/cd' }])).homepage, 'https://github.com/ab/cd');
  assert.equal((await repo([{ label: 'SOURCE_REPO', url: 'https://github.com/a/b.git' }])).homepage, 'https://github.com/a/b');
  assert.equal((await repo([{ label: 'SOURCE_REPO', url: 'https://github.com/a/b.gitx' }])).homepage, 'https://github.com/a/b.gitx');
  assert.equal((await repo([{ label: 'SOURCE_REPO', url: 5 }])).homepage, null);
});
