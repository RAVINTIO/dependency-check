// Exact-value tests that pin the behaviour of cran-info.mjs for mutation testing.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  createCranInfoClient, rLicence, parseDescription, RAW_URL, CRAN_URL, TIMEOUT_MS,
  MAX_DESCRIPTION_BYTES, UNUSED_REASON, ARCHIVED_REASON,
} from '../lib/cran-info.mjs';

const NF = { found: false, license: null, homepage: null, yanked: false };

/** @param {Record<string, string>} bodies */
function fake(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {any[]} */
  const inits = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u, init) => {
    urls.push(String(u));
    inits.push(init);
    const body = bodies[String(u)];
    if (body === undefined) return new Response('', { status: 404 });
    if (body === 'fail') throw new Error('network');
    if (body === '500') return new Response('', { status: 500 });
    return new Response(body, { status: 200 });
  };
  return { fetch, urls, inits };
}

const desc = (version, extra = '') => `Package: p\nVersion: ${version}\nLicense: MIT\n${extra}`;
const pkg = (name, version, resolved = null) => ({ name, version, resolved });

describe('cran-info constants', () => {
  it('exports exact values', () => {
    assert.equal(RAW_URL, 'https://raw.githubusercontent.com');
    assert.equal(CRAN_URL, 'https://cran.r-project.org');
    assert.equal(TIMEOUT_MS, 30000);
    assert.equal(MAX_DESCRIPTION_BYTES, 262144);
    assert.equal(UNUSED_REASON, 'package withdrawn');
    assert.equal(ARCHIVED_REASON, 'package archived on CRAN');
  });
});

describe('rLicence', () => {
  it('maps every known licence', () => {
    const table = {
      'GPL-2': 'GPL-2.0-only', 'GPL-3': 'GPL-3.0-only', 'GPL (>= 2)': 'GPL-2.0-or-later',
      'GPL (>= 2.0)': 'GPL-2.0-or-later', 'GPL (>= 3)': 'GPL-3.0-or-later', 'GPL': 'GPL-2.0-or-later',
      'LGPL-2': 'LGPL-2.0-only', 'LGPL-2.1': 'LGPL-2.1-only', 'LGPL-3': 'LGPL-3.0-only',
      'LGPL (>= 2)': 'LGPL-2.0-or-later', 'LGPL (>= 2.1)': 'LGPL-2.1-or-later', 'LGPL (>= 3)': 'LGPL-3.0-or-later',
      'AGPL-3': 'AGPL-3.0-only', 'AGPL (>= 3)': 'AGPL-3.0-or-later', 'MIT': 'MIT',
      'BSD_2_clause': 'BSD-2-Clause', 'BSD_3_clause': 'BSD-3-Clause', 'Apache License 2.0': 'Apache-2.0',
      'Apache License (== 2.0)': 'Apache-2.0', 'Apache License (>= 2)': 'Apache-2.0',
      'Apache License (>= 2.0)': 'Apache-2.0', 'Artistic-2.0': 'Artistic-2.0', 'MPL-2.0': 'MPL-2.0',
      'CC0': 'CC0-1.0', 'CC BY 4.0': 'CC-BY-4.0',
    };
    for (const [k, v] of Object.entries(table)) assert.equal(rLicence(k), v, k);
  });
  it('gives null for non-strings and blank text', () => {
    assert.equal(rLicence(undefined), null);
    assert.equal(rLicence(5), null);
    assert.equal(rLicence(''), null);
    assert.equal(rLicence('   '), null);
  });
  it('strips the file part in its variants', () => {
    assert.equal(rLicence('MIT + file LICENSE'), 'MIT');
    assert.equal(rLicence('MIT+file LICENCE'), 'MIT');
    assert.equal(rLicence('MIT  +  FILE   license  '), 'MIT');
    assert.equal(rLicence('MIT + file LICENSE x'), 'MIT + file LICENSE x');
    assert.equal(rLicence('MIT + fileLICENSE'), 'MIT + fileLICENSE');
    assert.equal(rLicence('GPL-2 + file LICENSE-3'), 'GPL-2 + file LICENSE-3');
  });
  it('joins alternatives, dedups, and collapses spaces', () => {
    assert.equal(rLicence('GPL-2 | GPL-3'), 'GPL-2.0-only OR GPL-3.0-only');
    assert.equal(rLicence('GPL | GPL (>= 2)'), 'GPL-2.0-or-later');
    assert.equal(rLicence('GPL  (>=   2)'), 'GPL-2.0-or-later');
    assert.equal(rLicence('\tGPL\t(>=\t2)'), 'GPL-2.0-or-later');
  });
  it('keeps hyphenated SPDX-like ids and returns text for unknown parts', () => {
    assert.equal(rLicence('EUPL-1.2'), 'EUPL-1.2');
    assert.equal(rLicence('artistic-2.0'), 'Artistic-2.0');
    assert.equal(rLicence('mpl-2.0'), 'MPL-2.0');
    assert.equal(rLicence('Foo-1.0 | MIT'), 'Foo-1.0 OR MIT');
    assert.equal(rLicence('Unlimited'), 'Unlimited');
    assert.equal(rLicence(' Foo bar-1 | MIT '), 'Foo bar-1 | MIT');
    assert.equal(rLicence('x-1!'), 'x-1!');
    assert.equal(rLicence('!x-1'), '!x-1');
    assert.equal(rLicence('MIT | Weird'), 'MIT | Weird');
  });
});

describe('parseDescription', () => {
  it('reads fields, continuations, CRLF, and skips bad lines', () => {
    const m = parseDescription(' orphan\r\nPackage:  p \r\n:bad\r\nnocolon\r\nDescription: one\r\n   two  \n\tthree\nURL : a:b\n');
    assert.deepEqual([...m], [['Package', 'p'], ['Description', 'one two three'], ['URL', 'a:b']]);
  });
  it('trims an empty field joined with an empty continuation', () => {
    assert.deepEqual([...parseDescription('A:\n   \nB: x')], [['A', ''], ['B', 'x']]);
    assert.deepEqual([...parseDescription('A:\n  y')], [['A', 'y']]);
  });
});

describe('createCranInfoClient', () => {
  it('describes each owner', () => {
    const c = createCranInfoClient({ fetch: fake({}).fetch, owner: 'cran' });
    assert.equal(c.source, 'CRAN');
    assert.equal(c.yankedReason, ARCHIVED_REASON);
    assert.equal(c.mapLicence, rLicence);
    const b = createCranInfoClient({ fetch: fake({}).fetch, owner: 'bioc' });
    assert.equal(b.source, 'the Bioconductor mirror');
    assert.equal(b.yankedReason, UNUSED_REASON);
  });

  it('uses default URLs and the global fetch', async () => {
    const f = fake({ [`${CRAN_URL}/web/packages/p/DESCRIPTION`]: desc('1.0') });
    const saved = globalThis.fetch;
    globalThis.fetch = f.fetch;
    try {
      const c = createCranInfoClient({ owner: 'cran' });
      assert.deepEqual(await c.info(pkg('p', '2.0')), { found: false, license: null, homepage: null, yanked: false });
      assert.deepEqual(f.urls, [`${CRAN_URL}/web/packages/p/DESCRIPTION`, `${RAW_URL}/cran/p/2.0/DESCRIPTION`]);
    } finally {
      globalThis.fetch = saved;
    }
  });

  it('strips trailing slashes and reads the CRAN current version', async () => {
    const f = fake({ 'https://c.test/web/packages/p/DESCRIPTION': desc('1.0', 'URL: https://github.com/a_b/c.d-e.git\n') });
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test/', cranUrl: 'https://c.test/', owner: 'cran' });
    assert.deepEqual(await c.info(pkg('p', '1.0')), { found: true, license: 'MIT', homepage: 'https://github.com/a_b/c.d-e', yanked: false });
    assert.deepEqual(f.urls, ['https://c.test/web/packages/p/DESCRIPTION']);
    assert.deepEqual(f.inits[0].headers, {});
  });

  it('falls back to the mirror and marks a CRAN 404 as yanked', async () => {
    const f = fake({ 'https://r.test/cran/p/1.0/DESCRIPTION': desc('1.0', 'BugReports: https://github.com/o/r/issues\n') });
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test', cranUrl: 'https://c.test', owner: 'cran' });
    assert.deepEqual(await c.info(pkg('p', '1.0')), { found: true, license: 'MIT', homepage: 'https://github.com/o/r', yanked: true });
  });

  it('reads the mirror on a CRAN failure without yanking', async () => {
    const f = fake({ 'https://c.test/web/packages/p/DESCRIPTION': 'fail', 'https://r.test/cran/p/1.0/DESCRIPTION': 'Version: 1.0\n' });
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test', cranUrl: 'https://c.test', owner: 'cran' });
    assert.deepEqual(await c.info(pkg('p', '1.0')), { found: true, license: null, homepage: null, yanked: false });
  });

  it('reads the mirror when CRAN has another version', async () => {
    const f = fake({
      'https://c.test/web/packages/p/DESCRIPTION': desc('2.0'),
      'https://r.test/cran/p/1.0/DESCRIPTION': 'License: GPL-3\nURL: http://github.com/x/y, https://githubXcom/a/b https://github.com/o/r.gitx\n',
    });
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test', cranUrl: 'https://c.test', owner: 'cran' });
    assert.deepEqual(await c.info(pkg('p', '1.0')), { found: true, license: 'GPL-3.0-only', homepage: 'https://github.com/o/r.gitx', yanked: false });
  });

  it('gives null when every read fails and NOT_FOUND when the mirror 404s', async () => {
    const f = fake({ 'https://c.test/web/packages/p/DESCRIPTION': '500', 'https://r.test/cran/p/1.0/DESCRIPTION': 'fail' });
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test', cranUrl: 'https://c.test', owner: 'cran' });
    assert.equal(await c.info(pkg('p', '1.0')), null);
    assert.deepEqual(await c.info(pkg('q', '1.0')), NF);
  });

  it('reads the Bioconductor devel branch only', async () => {
    const f = fake({ 'https://r.test/bioc/p/devel/DESCRIPTION': 'License: Artistic-2.0\n' });
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test/', cranUrl: 'https://c.test', owner: 'bioc' });
    assert.deepEqual(await c.info(pkg('p', '9')), { found: true, license: 'Artistic-2.0', homepage: null, yanked: false });
    assert.deepEqual(f.urls, ['https://r.test/bioc/p/devel/DESCRIPTION']);
  });

  it('caps the body size', async () => {
    const big = 'A: ' + 'x'.repeat(MAX_DESCRIPTION_BYTES - 3);
    const f = fake({ 'https://r.test/bioc/a/devel/DESCRIPTION': big, 'https://r.test/bioc/b/devel/DESCRIPTION': big + 'x' });
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test', owner: 'bioc' });
    assert.deepEqual(await c.info(pkg('a', '1')), { found: true, license: null, homepage: null, yanked: false });
    assert.equal(await c.info(pkg('b', '1')), null);
  });

  it('rejects resolved packages and bad names or versions without reading', async () => {
    const f = fake({});
    const c = createCranInfoClient({ fetch: f.fetch, url: 'https://r.test', owner: 'bioc' });
    const bad = [
      pkg('p', '1', 'git+x'), pkg('1p', '1'), pkg('_p', '1'), pkg('p_', '1'), pkg('p-q', '1'), pkg('!p', '1'),
      pkg('a' + 'b'.repeat(100), '1'), pkg('p', 'a1'), pkg('p', '1a'), pkg('p', '1' + '0'.repeat(50)), pkg('p', '!1'),
      pkg('', '1'), pkg('p', ''),
    ];
    for (const b of bad) assert.deepEqual(await c.info(b), NF);
    assert.deepEqual(f.urls, []);
    const ok = [pkg('aZ9.', '1.0-2'), pkg('a' + 'b'.repeat(99), '1' + '0'.repeat(49)), pkg('A', '0')];
    for (const o of ok) assert.deepEqual(await c.info(o), NF);
    assert.equal(f.urls.length, 3);
    assert.equal(Object.isFrozen(await c.info(bad[0])), true);
  });
});
