// Exact-value tests of pypi-info.mjs that kill its mutants.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  createPypiInfoClient, createPypiProjectClient, pypiLicence, normaliseName,
  PYPI_URL, MAX_INFO_BYTES, MAX_PROJECT_BYTES, YANKED_REASON,
} from '../lib/pypi-info.mjs';
import { BodyError } from '../lib/body.mjs';

/** Stub fetch: maps URL to a body, a status number, or an Error to throw. */
function stub(map) {
  const urls = [];
  const inits = [];
  const fetch = async (u, init) => {
    urls.push(String(u));
    inits.push(init);
    const v = map[String(u)];
    if (v === undefined) return new Response('{}', { status: 404 });
    if (v instanceof Error || (v && v.throwIt)) throw v.throwIt ?? v;
    if (typeof v === 'number') return new Response('x', { status: v });
    if (v && v.raw !== undefined) return new Response(v.raw, { status: 200 });
    return new Response(JSON.stringify(v), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls, inits };
}
const NF = { found: false, license: null, homepage: null, yanked: false };

describe('pypi-info constants', () => {
  it('exports exact values', () => {
    assert.equal(PYPI_URL, 'https://pypi.org/pypi');
    assert.equal(MAX_INFO_BYTES, 5000000);
    assert.equal(MAX_PROJECT_BYTES, 32000000);
    assert.equal(YANKED_REASON, 'version yanked on PyPI');
  });
  it('normaliseName folds runs and case', () => {
    assert.equal(normaliseName('Foo__Bar.-.Baz-q'), 'foo-bar-baz-q');
    assert.equal(normaliseName('a.b'), 'a-b');
  });
});

describe('pypiLicence', () => {
  it('prefers a clean expression', () => {
    assert.equal(pypiLicence({ license_expression: 'MIT', license: 'Apache-2.0' }), 'MIT');
    assert.equal(pypiLicence({ license_expression: '', license: 'Apache-2.0' }), 'Apache-2.0');
  });
  it('trims a raw licence and returns a parsable id', () => {
    assert.equal(pypiLicence({ license: '  Apache-2.0  \n' }), 'Apache-2.0');
  });
  it('ignores a non-string licence', () => {
    assert.equal(pypiLicence({ license: 5 }), null);
    assert.equal(pypiLicence({ license: { type: 'MIT' } }), null);
    assert.equal(pypiLicence({}), null);
    assert.equal(pypiLicence({ license: '   ' }), null);
  });
  it('maps every classifier, dedupes, skips non-licence items', () => {
    const all = [
      'MIT License', 'Apache Software License', 'BSD License', 'ISC License (ISCL)',
      'Mozilla Public License 2.0 (MPL 2.0)', 'Python Software Foundation License',
      'GNU General Public License v2 (GPLv2)', 'GNU General Public License v3 (GPLv3)',
      'GNU Lesser General Public License v3 (LGPLv3)', 'GNU Affero General Public License v3',
      'The Unlicense (Unlicense)', 'Eclipse Public License 2.0 (EPL-2.0)',
    ].map((s) => `License :: OSI Approved :: ${s}`);
    assert.equal(
      pypiLicence({ classifiers: [...all, all[0], 42, 'Topic :: MIT License', 'License :: Other'] }),
      'MIT OR Apache-2.0 OR BSD-3-Clause OR ISC OR MPL-2.0 OR PSF-2.0 OR GPL-2.0 OR GPL-3.0 OR LGPL-3.0 OR AGPL-3.0 OR Unlicense OR EPL-2.0',
    );
    assert.equal(pypiLicence({ classifiers: ['License :: MIT License'] }), 'MIT');
    assert.equal(pypiLicence({ classifiers: ['xLicense :: MIT License'] }), null);
    assert.equal(pypiLicence({ classifiers: 'License :: MIT License' }), null);
    assert.equal(pypiLicence({ license: 'Custom words', classifiers: ['License :: OSI Approved :: MIT License'] }), 'MIT');
  });
  it('keeps a parsable id over classifiers and trims newlines', () => {
    assert.equal(pypiLicence({ license: 'Apache-2.0', classifiers: ['License :: OSI Approved :: MIT License'] }), 'Apache-2.0');
    assert.equal(pypiLicence({ license: '\nFoo words\n' }), 'Foo words');
  });
  it('falls back to raw text, then its first line capped at 256', () => {
    assert.equal(pypiLicence({ license: 'Custom words' }), 'Custom words');
    const long = 'a'.repeat(300);
    assert.equal(pypiLicence({ license: `${long}\nnext` }), 'a'.repeat(256));
    assert.equal(pypiLicence({ license: 'Line one\r\nLine two' }), 'Line one');
    assert.equal(pypiLicence({ license: 'Line one\nLine two' }), 'Line one');
  });
});

describe('createPypiInfoClient', () => {
  const base = 'https://x.test/p';
  const u = (n, v) => `${base}/${n}/${v}/json`;
  it('reads a release exactly, with trailing slash on url', async () => {
    const s = stub({ [u('req', '1.0')]: { info: {
      license_expression: 'MIT', yanked: true,
      project_urls: { Docs: 'https://docs.x', Source: 'https://github.com/o/r.git#frag' },
      home_page: 'https://github.com/h/h',
    } } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: `${base}/` });
    assert.equal(c.source, 'pypi');
    assert.equal(c.yankedReason, 'version yanked on PyPI');
    assert.deepStrictEqual(await c.info({ name: 'req', version: '1.0' }), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: true });
    assert.deepStrictEqual(s.urls, [u('req', '1.0')]);
    assert.deepStrictEqual(s.inits[0].headers, {});
  });
  it('uses home_page, strips .GIT, yanked only when true', async () => {
    const s = stub({ [u('a', '1')]: { info: { project_urls: null, home_page: 'HTTPS://GitHub.com/o/r.GIT', yanked: 'true' } } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    assert.deepStrictEqual(await c.info({ name: 'a', version: '1' }), { found: true, license: null, homepage: 'HTTPS://GitHub.com/o/r', yanked: false });
  });
  it('strips .git only at the end', async () => {
    const s = stub({ [u('a', '1')]: { info: { home_page: 'https://github.com/o/r.github' } } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    assert.equal((await c.info({ name: 'a', version: '1' })).homepage, 'https://github.com/o/r.github');
  });
  it('rejects non-github and non-string urls', async () => {
    const s = stub({ [u('a', '1')]: { info: { project_urls: { a: 5, b: 'https://gitlab.com/o/r', c: 'https://github.com/o' }, home_page: ' https://github.com/o/r' } } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    assert.deepStrictEqual(await c.info({ name: 'a', version: '1' }), { found: true, license: null, homepage: null, yanked: false });
  });
  it('project_urls string is ignored', async () => {
    const s = stub({ [u('a', '1')]: { info: { project_urls: 'https://github.com/o/r' } } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    assert.deepStrictEqual(await c.info({ name: 'a', version: '1' }), { found: true, license: null, homepage: null, yanked: false });
  });
  it('handles missing or null info', async () => {
    const s = stub({ [u('a', '1')]: { info: null }, [u('b', '1')]: null, [u('c', '1')]: { info: 'x' } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    const empty = { found: true, license: null, homepage: null, yanked: false };
    assert.deepStrictEqual(await c.info({ name: 'a', version: '1' }), empty);
    assert.deepStrictEqual(await c.info({ name: 'b', version: '1' }), empty);
    assert.deepStrictEqual(await c.info({ name: 'c', version: '1' }), empty);
  });
  it('gives NOT_FOUND on 404 and null on failure', async () => {
    const s = stub({ [u('e', '1')]: 500, [u('t', '1')]: new Error('net'), [u('j', '1')]: { raw: 'not json' } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    const nf = await c.info({ name: 'm', version: '1' });
    assert.deepStrictEqual(nf, NF);
    assert.ok(Object.isFrozen(nf));
    assert.equal(await c.info({ name: 'e', version: '1' }), null);
    assert.equal(await c.info({ name: 't', version: '1' }), null);
    assert.equal(await c.info({ name: 'j', version: '1' }), null);
  });
  it('rejects bad names and versions without fetching', async () => {
    const s = stub({});
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    for (const [name, version] of [['-a', '1'], ['a-', '1'], ['a b', '1'], ['', '1'], ['a', ''], ['a', '1 2'], ['a', '1..2'], ['a', '/1'], ['xa\n', '1'], ['a', '1\n']]) {
      assert.equal(await c.info({ name, version }), null, `${name}@${version}`);
    }
    assert.deepStrictEqual(s.urls, []);
    await c.info({ name: 'A', version: '1.0!+_-' });
    await c.info({ name: 'a.B_c-9', version: '1' });
    await c.info({ name: 'b', version: '1' });
    assert.deepStrictEqual(s.urls, [u('A', '1.0!%2B_-'), u('a.B_c-9', '1'), u('b', '1')]);
  });
  it('caches by lowercase name and keeps the first spelling', async () => {
    const s = stub({ [u('Foo', '1')]: { info: {} } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    const a = await c.info({ name: 'Foo', version: '1' });
    const b = await c.info({ name: 'foo', version: '1' });
    assert.equal(a, b);
    await c.info({ name: 'foo', version: '2' });
    assert.deepStrictEqual(s.urls, [u('Foo', '1'), u('foo', '2')]);
  });
  it('defaults to the PyPI url', async () => {
    const s = stub({});
    const orig = globalThis.fetch;
    globalThis.fetch = s.fetch;
    try {
      await createPypiInfoClient().info({ name: 'a', version: '1' });
      await createPypiProjectClient().project('a');
    } finally { globalThis.fetch = orig; }
    assert.deepStrictEqual(s.urls, ['https://pypi.org/pypi/a/1/json', 'https://pypi.org/pypi/a/json']);
  });
  it('caps the body at MAX_INFO_BYTES', async () => {
    const s = stub({ [u('a', '1')]: { raw: `{"info":{},"p":"${'x'.repeat(MAX_INFO_BYTES)}"}` } });
    const c = createPypiInfoClient({ fetch: s.fetch, url: base });
    assert.equal(await c.info({ name: 'a', version: '1' }), null);
  });
});

describe('createPypiProjectClient', () => {
  const base = 'https://x.test/p';
  it('reads releases and normalises the name', async () => {
    const s = stub({ [`${base}/foo-bar/json`]: { releases: { '1.0': [] } } });
    const c = createPypiProjectClient({ fetch: s.fetch, url: `${base}/` });
    assert.deepStrictEqual(await c.project('Foo_Bar'), { found: true, releases: { '1.0': [] } });
    await c.project('foo.bar');
    assert.deepStrictEqual(s.urls, [`${base}/foo-bar/json`]);
  });
  it('gives empty releases for bad shapes', async () => {
    const s = stub({ [`${base}/a/json`]: { releases: [] }, [`${base}/b/json`]: { releases: null }, [`${base}/c/json`]: null, [`${base}/d/json`]: { releases: 'x' } });
    const c = createPypiProjectClient({ fetch: s.fetch, url: base });
    for (const n of ['a', 'b', 'c', 'd']) assert.deepStrictEqual(await c.project(n), { found: true, releases: {} });
  });
  it('gives found false on 404', async () => {
    const c = createPypiProjectClient({ fetch: stub({}).fetch, url: base });
    assert.deepStrictEqual(await c.project('z'), { found: false });
  });
  it('rejects a bad name', async () => {
    const s = stub({});
    const c = createPypiProjectClient({ fetch: s.fetch, url: base });
    await assert.rejects(c.project('-x'), { message: 'not a valid PyPI name' });
    assert.deepStrictEqual(s.urls, []);
  });
  it('maps errors without the URL', async () => {
    const s = stub({
      [`${base}/s/json`]: 503,
      [`${base}/n/json`]: new Error('boom'),
      [`${base}/o/json`]: { throwIt: 'plain' },
      [`${base}/u/json`]: { throwIt: { message: undefined, toString: () => 'obj' } },
      [`${base}/k/json`]: { throwIt: Object.assign(new Error('status 1'), { kind: 'other' }) },
      [`${base}/j/json`]: { raw: 'nope' },
    });
    const c = createPypiProjectClient({ fetch: s.fetch, url: base });
    await assert.rejects(c.project('s'), (e) => e.constructor === Error && e.message === 'PyPI answered 503');
    await assert.rejects(c.project('n'), (e) => e.constructor === Error && e.message === 'boom');
    await assert.rejects(c.project('o'), (e) => e.message === 'plain');
    await assert.rejects(c.project('u'), (e) => e.message === 'obj');
    await assert.rejects(c.project('k'), (e) => e.message === 'status 1');
    await assert.rejects(c.project('j'), (e) => e instanceof BodyError && e.name === 'BodyError');
  });
  it('rethrows a null rejection as a string', async () => {
    const c = createPypiProjectClient({ fetch: async () => { throw null; }, url: base });
    await assert.rejects(c.project('a'), (e) => e.message === 'null');
  });
  it('caps the body at MAX_PROJECT_BYTES', async () => {
    const big = `{"releases":{},"p":"${'x'.repeat(MAX_INFO_BYTES * 2)}"}`;
    const s = stub({ [`${base}/a/json`]: { raw: big } });
    const c = createPypiProjectClient({ fetch: s.fetch, url: base });
    assert.deepStrictEqual(await c.project('a'), { found: true, releases: {} });
  });
});
