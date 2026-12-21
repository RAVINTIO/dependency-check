import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRubyGemsInfoClient, gemLicence, RUBYGEMS_URL, MAX_GEM_BYTES, YANKED_GEM_REASON } from '../lib/rubygems-info.mjs';

const API = 'https://rubygems.org/api/v2/rubygems';

/** @param {(u: string) => Response | Promise<Response>} reply */
function stub(reply) {
  /** @type {{ url: string, init: any }[]} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u, init) => {
    calls.push({ url: String(u), init });
    return reply(String(u));
  };
  return { fetch, calls };
}
const json = (body) => () => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
const gem = (name, version = '1.0.0', resolved) => ({ name, version, resolved });
const found = (over = {}) => ({ found: true, license: null, homepage: null, yanked: false, ...over });

describe('rubygems-info mutation', () => {
  it('exports constants', () => {
    assert.equal(RUBYGEMS_URL, 'https://rubygems.org');
    assert.equal(MAX_GEM_BYTES, 1_000_000);
    assert.equal(YANKED_GEM_REASON, 'version yanked or removed from RubyGems');
    const c = createRubyGemsInfoClient({ fetch: stub(json({})).fetch });
    assert.equal(c.source, 'rubygems');
    assert.equal(c.yankedReason, YANKED_GEM_REASON);
  });

  it('gemLicence joins and wraps', () => {
    assert.equal(gemLicence(undefined), null);
    assert.equal(gemLicence('MIT'), null);
    assert.equal(gemLicence([]), null);
    assert.equal(gemLicence([null, '  ', 5]), null);
    assert.equal(gemLicence(['MIT']), 'MIT');
    assert.equal(gemLicence(['MIT AND BSD']), 'MIT AND BSD');
    assert.equal(gemLicence([' MIT ', null, 'Apache-2.0']), 'MIT OR Apache-2.0');
    assert.equal(gemLicence(['MIT', 'GPL-2.0 WITH x']), 'MIT OR (GPL-2.0 WITH x)');
  });

  it('reads a version with exact URL, options and result', async () => {
    const { fetch, calls } = stub(json({ licenses: ['MIT', 'Ruby'], source_code_uri: 'https://github.com/a/b.GIT', homepage_uri: 'https://github.com/x/y', yanked: true }));
    const c = createRubyGemsInfoClient({ fetch });
    assert.deepStrictEqual(await c.info(gem('rack', '2.0.1')), found({ license: 'MIT OR Ruby', homepage: 'https://github.com/a/b', yanked: true }));
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, `${API}/rack/versions/2.0.1.json`);
    assert.deepStrictEqual(calls[0].init.headers, {});
  });

  it('caches per name and version', async () => {
    const { fetch, calls } = stub(json({}));
    const c = createRubyGemsInfoClient({ fetch });
    await c.info(gem('a', '1'));
    await c.info(gem('a', '1'));
    await c.info(gem('a', '2'));
    await c.info(gem('a.b-c_d', '1.0-rc'));
    assert.deepStrictEqual(calls.map((x) => x.url), [`${API}/a/versions/1.json`, `${API}/a/versions/2.json`, `${API}/a.b-c_d/versions/1.0-rc.json`]);
  });

  it('uses custom url without trailing slash duplication', async () => {
    const { fetch, calls } = stub(json({}));
    await createRubyGemsInfoClient({ fetch, url: 'http://mirror.test/' }).info(gem('a'));
    await createRubyGemsInfoClient({ fetch, url: 'http://m2.test' }).info(gem('a'));
    assert.deepStrictEqual(calls.map((x) => x.url), ['http://mirror.test/api/v2/rubygems/a/versions/1.0.0.json', 'http://m2.test/api/v2/rubygems/a/versions/1.0.0.json']);
  });

  it('defaults to global fetch', async () => {
    const orig = globalThis.fetch;
    const { fetch, calls } = stub(json({}));
    globalThis.fetch = fetch;
    try {
      assert.deepStrictEqual(await createRubyGemsInfoClient().info(gem('g')), found());
    } finally {
      globalThis.fetch = orig;
    }
    assert.equal(calls[0].url, `${API}/g/versions/1.0.0.json`);
  });

  it('404 gives yanked, errors give null', async () => {
    const gone = createRubyGemsInfoClient({ fetch: stub(() => new Response('x', { status: 404 })).fetch });
    assert.deepStrictEqual(await gone.info(gem('a')), { found: false, license: null, homepage: null, yanked: true });
    const bad = createRubyGemsInfoClient({ fetch: stub(() => new Response('x', { status: 500 })).fetch });
    assert.equal(await bad.info(gem('a')), null);
    const thrown = createRubyGemsInfoClient({ fetch: async () => { throw new Error('net'); } });
    assert.equal(await thrown.info(gem('a')), null);
    const big = createRubyGemsInfoClient({ fetch: stub(() => new Response(JSON.stringify({ p: 'x'.repeat(MAX_GEM_BYTES) }), { status: 200 })).fetch });
    assert.equal(await big.info(gem('a')), null);
    const ok = createRubyGemsInfoClient({ fetch: stub(() => new Response(JSON.stringify({ p: 'x'.repeat(MAX_GEM_BYTES - 20) }), { status: 200 })).fetch });
    assert.deepStrictEqual(await ok.info(gem('a')), found());
  });

  it('handles non-object bodies and non-true yanked', async () => {
    for (const body of [null, 'str', 5, [1]]) {
      const c = createRubyGemsInfoClient({ fetch: stub(json(body)).fetch });
      assert.deepStrictEqual(await c.info(gem('a')), found());
    }
    const c = createRubyGemsInfoClient({ fetch: stub(json({ yanked: 'true' })).fetch });
    assert.deepStrictEqual(await c.info(gem('a')), found());
  });

  it('picks the GitHub home', async () => {
    const cases = [
      [{ source_code_uri: 'https://gitlab.com/a/b', homepage_uri: 'https://github.com/c/d/tree/x' }, 'https://github.com/c/d'],
      [{ source_code_uri: 5, homepage_uri: 'HTTPS://GITHUB.COM/c/d.git' }, 'HTTPS://GITHUB.COM/c/d'],
      [{ source_code_uri: 'https://github.com/a/b#readme' }, 'https://github.com/a/b'],
      [{ source_code_uri: 'https://github.com/a/b?x=1' }, 'https://github.com/a/b'],
      [{ source_code_uri: 'https://github.com/a/b c' }, 'https://github.com/a/b'],
      [{ source_code_uri: 'https://github.com/a/b.gitx' }, 'https://github.com/a/b.gitx'],
      [{ source_code_uri: 'x https://github.com/a/b' }, null],
      [{ source_code_uri: 'http://github.com/a/b' }, null],
      [{ source_code_uri: 'https://github.com/a' }, null],
      [{ source_code_uri: 'https://github.com//b' }, null],
      [{ homepage_uri: 'https://github.com/a b/c' }, null],
      [{}, null],
    ];
    for (const [body, homepage] of cases) {
      const c = createRubyGemsInfoClient({ fetch: stub(json(body)).fetch });
      assert.deepStrictEqual(await c.info(gem('a')), found({ homepage }), JSON.stringify(body));
    }
  });

  it('gates on resolved source', async () => {
    const { fetch, calls } = stub(json({}));
    const c = createRubyGemsInfoClient({ fetch });
    const nf = { found: false, license: null, homepage: null, yanked: false };
    for (const r of ['https://gems.example.com/', 'git@github.com:a/b', 'xhttps://rubygems.org/', 'https://rubygems.org/x', 'ftp://rubygems.org', 'https://rubygemsXorg/', 'https://rubygems.org//']) {
      assert.deepStrictEqual(await c.info(gem('a', '1', r)), nf, r);
    }
    assert.equal(calls.length, 0);
    let i = 0;
    for (const r of ['https://rubygems.org/', 'http://rubygems.org', 'HTTPS://RUBYGEMS.ORG/', null, undefined]) {
      assert.deepStrictEqual(await c.info(gem(`n${i++}`, '1', r)), found(), String(r));
    }
    assert.equal(calls.length, 5);
  });

  it('rejects unsafe names and versions', async () => {
    const { fetch, calls } = stub(json({}));
    const c = createRubyGemsInfoClient({ fetch });
    for (const [n, v] of [['', '1'], ['-a', '1'], ['_a', '1'], ['.a', '1'], ['a/b', '1'], ['a b', '1'], ['a@b', '1'], ['a..b', '1'], ['a', ''], ['a', '-1'], ['a', '.1'], ['a', '1_0'], ['a', '1/0'], ['a', '1..0'], ['a', '1 '], [' a', '1'], ['a', ' 1']]) {
      assert.equal(await c.info(gem(n, v)), null, `${n}@${v}`);
    }
    assert.equal(calls.length, 0);
    assert.deepStrictEqual(await c.info(gem('A9.b', '9A.z-1')), found());
  });
});
