import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { redirectsPage } from '../lib/capabilities.mjs';
import { summariseTar } from '../lib/tarball.mjs';

/** Builds a ustar archive of plain files. @param {Array<[string, string]>} files */
function tarOf(files) {
  const parts = [];
  for (const [name, text] of files) {
    const body = Buffer.from(text);
    const h = Buffer.alloc(512);
    h.write(name, 0, 100, 'utf8');
    const octal = (at, len, n) => h.write(n.toString(8).padStart(len - 1, '0') + '\0', at, len, 'ascii');
    octal(100, 8, 0o644); octal(108, 8, 0); octal(116, 8, 0); octal(124, 12, body.length); octal(136, 12, 0);
    h.write('0', 156, 1, 'ascii');
    h.write('ustar\0', 257, 6, 'ascii');
    h.write('00', 263, 2, 'ascii');
    h.fill(0x20, 148, 156);
    let sum = 0;
    for (const b of h) sum += b;
    h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
    parts.push(h, body, Buffer.alloc((512 - (body.length % 512)) % 512));
  }
  parts.push(Buffer.alloc(1024));
  return Buffer.concat(parts);
}

describe('redirectsPage', () => {
  const url = "'https://hi.example.com/zo/?utm_campaign=x'";
  for (const nav of [`location.assign(${url})`, `window.location.replace(${url})`, `window.location = ${url}`, `location.href=${url}`, `top.location . assign ( ${url} )`]) {
    it(`finds ${nav}`, () => assert.equal(redirectsPage(`if (innerWidth < 450) ${nav};`), true));
  }
  it('needs an outside http(s) URL', () => {
    assert.equal(redirectsPage("location.assign('/home')"), false);
    assert.equal(redirectsPage('location.href = next'), false);
    // The URL is the target of the call or the assignment, not elsewhere in the file (REQ-180).
    assert.equal(redirectsPage("location.assign(u); const s = 'http://a.io'"), false);
    assert.equal(redirectsPage("location.href = I.url; fetch('https://react.dev')"), false);
    assert.equal(redirectsPage("window.location.assign(`https://a.io/${q}`)"), true);
    assert.equal(redirectsPage('location.href = "https://a.io/" + q'), true);
    assert.equal(redirectsPage("location.replace(\n  'https://a.io')"), true);
    assert.equal(redirectsPage("location.assign('/x'); location.assign('https://a.io')"), true);
    // A plain name declared in the file with a quoted outside URL also counts, as in the earliest siblings.
    assert.equal(redirectsPage("const destination = 'https://a.io/zo';\nwindow.location.replace(destination);"), true);
    assert.equal(redirectsPage("let $d='https://a.io'; location.href = $d\n"), true);
    assert.equal(redirectsPage("const d = '/home'; location.replace(d); fetch('https://a.io')"), false);
    assert.equal(redirectsPage("const dd = 'https://a.io'; location.replace(d)"), false);
    assert.equal(redirectsPage("const url = 'https://a.io'; location.href = I.url"), false);
    // The name lookup reads the first 50 distinct names. The folder then finds the 51st (REQ-183).
    const calls = (n) => Array.from({ length: n }, (_, i) => `location.replace(n${i});`).join('\n');
    assert.equal(redirectsPage(`${calls(50)}\nconst n49 = 'https://a.io';`), true);
    assert.equal(redirectsPage(`${calls(51)}\nconst n50 = 'https://a.io';`), true);
    assert.equal(redirectsPage(`${calls(51)}\nconst n50 = 'https://a.io' + q;`), false);
    assert.equal(redirectsPage(`${calls(50)}\nconst n49 = 'https://a.io' + q;`), true);
  });
  it('needs navigation', () => {
    assert.equal(redirectsPage("if (location.href == 'https://a.io') go()"), false);
    assert.equal(redirectsPage("fetch('https://a.io'); location.hash = 'x'"), false);
    assert.equal(redirectsPage("const relocation = 'https://a.io'; mylocation.assign(x)"), false);
    // A variable or property named location is not navigation (REQ-179).
    const url = "'https://a.io'";
    assert.equal(redirectsPage(`const location = { u: ${url} }`), false);
    assert.equal(redirectsPage(`body.location = location; post(${url})`), false);
    assert.equal(redirectsPage(`let location = ''; location = ${url}`), false);
    assert.equal(redirectsPage(`res.location.replace(/a/, ${url})`), false);
    assert.equal(redirectsPage(`self.location = ${url}`), true);
    assert.equal(redirectsPage(`document.location.href = ${url}`), true);
    // An XML namespace is not an outside URL.
    assert.equal(redirectsPage("window.location.assign(item.href); const ns = 'http://www.w3.org/2000/svg'"), false);
    assert.equal(redirectsPage("window.location.assign('http://www.w3.org/2000/svg')"), false);
    assert.equal(redirectsPage("window.location.assign('https://www.w3.org.evil.io/x')"), true);
  });
});

describe('summariseTar redirectFiles', () => {
  it('lists the code files that redirect, sorted', () => {
    const tar = tarOf([
      ['package/z.js', "location.replace('https://b.io')"],
      ['package/index.js', "window.location = 'https://a.io/x'"],
      ['package/ok.js', 'module.exports = 1'],
      ['package/README.md', "location.assign('https://c.io')"],
    ]);
    assert.deepEqual(summariseTar(tar).redirectFiles, ['index.js', 'z.js']);
  });
  it('gives an empty list for clean code', () => {
    assert.deepEqual(summariseTar(tarOf([['package/index.js', 'module.exports = 1']])).redirectFiles, []);
  });
});

import { createRegistryIdentityCheck, entryCandidates, YOUNG_REDIRECT_REASON } from '../lib/checks/registry-identity.mjs';

const NOW = new Date('2026-12-21T00:00:00Z');
const ago = (days) => new Date(NOW.getTime() - days * 86400000).toISOString();
// sha512 of nothing, as SRI: the stub tarball client ignores the digest value.
const SRI = 'sha512-z4PhNX7vuL3xVChQ1m2AB9Yg5AULVxXcg/SpIdNs6c5H0NE8XYXysP+DGNKHfuwvY7kxvUdBeoGlODJ6+SfaPg==';
const HEX = Buffer.from(SRI.slice(7), 'base64').toString('hex');
const pkg = { name: 'demo', version: '1.0.0', resolved: 'https://registry.npmjs.org/demo/-/demo-1.0.0.tgz', integrity: null };

function packument({ pkgDays = 10, verDays = 2, maintainers = 1, script = null, main = null, exportsEntries = [] } = {}) {
  return {
    found: true,
    versions: { '1.0.0': { dist: { integrity: SRI }, installScripts: script, main, exportsEntries } },
    time: { created: ago(pkgDays), '1.0.0': ago(verDays) },
    maintainers,
  };
}

/** Runs the check with a stub registry and tarball client, and records each tarball call. */
async function runWith(p, summary) {
  const calls = [];
  const tarballs = {
    async summary(name, version, digest) {
      calls.push([name, version, digest]);
      if (summary instanceof Error) throw summary;
      return summary;
    },
  };
  const check = createRegistryIdentityCheck({ client: { packument: async () => p }, now: () => NOW, tarballs });
  const findings = await check.run(pkg);
  return { calls, young: findings.filter((f) => f.reason === YOUNG_REDIRECT_REASON || f.reason.startsWith('tarball read failed')) };
}

const redirecting = (files) => ({ files, capabilities: [], codeBytes: 1, unscanned: 0, redirectFiles: files });
const BLOCK = { checkId: 'registry-identity', severity: 'block', points: 80, reason: YOUNG_REDIRECT_REASON };

describe('entryCandidates', () => {
  it('adds the exports entries as exact paths (REQ-180)', () => {
    assert.deepEqual(entryCandidates(null, ['dist/a.js', 'index.js']), ['index.js', 'dist/a.js']);
    assert.deepEqual(entryCandidates('lib', ['lib.js']), ['lib', 'lib.js', 'lib/index.js']);
    assert.deepEqual(entryCandidates(null, undefined), ['index.js']);
  });
  it('defaults to index.js', () => assert.deepEqual(entryCandidates(null), ['index.js']));
  it('strips ./ and adds the Node lookups', () => {
    assert.deepEqual(entryCandidates('./lib/main'), ['lib/main', 'lib/main.js', 'lib/main/index.js']);
    assert.deepEqual(entryCandidates('dist/x.js'), ['dist/x.js', 'dist/x.js.js', 'dist/x.js/index.js']);
  });
});

describe('young redirect block (REQ-175)', () => {
  it('blocks when the entry file redirects, and reads the tarball by its digest', async () => {
    const { calls, young } = await runWith(packument(), redirecting(['index.js']));
    assert.deepEqual(young, [BLOCK]);
    // The campaign rule asks for the same tarball. The real client reads it once (REQ-188).
    assert.deepEqual(calls, [['demo', '1.0.0', HEX], ['demo', '1.0.0', HEX]]);
  });
  it('follows main to its file', async () => {
    assert.deepEqual((await runWith(packument({ main: './lib/a' }), redirecting(['lib/a.js']))).young, [BLOCK]);
    assert.deepEqual((await runWith(packument({ main: './lib/a' }), redirecting(['index.js']))).young, []);
  });
  it('follows the exports entry to its file (REQ-180)', async () => {
    assert.deepEqual((await runWith(packument({ exportsEntries: ['dist/index.js'] }), redirecting(['dist/index.js']))).young, [BLOCK]);
    assert.deepEqual((await runWith(packument({ exportsEntries: ['dist/index.js'] }), redirecting(['dist/other.js']))).young, []);
  });
  it('gives no block when only another file redirects', async () => {
    assert.deepEqual((await runWith(packument(), redirecting(['other.js']))).young, []);
  });
  it('gives an info finding when the read fails', async () => {
    const { young } = await runWith(packument(), new Error('npm tarball request failed with status 500'));
    assert.deepEqual(young, [{ checkId: 'registry-identity', severity: 'info', points: 0, reason: 'tarball read failed: npm tarball request failed with status 500' }]);
  });
  for (const [label, options, reads] of [
    ['an old package', { pkgDays: 30 }, 0],
    ['2 maintainers', { maintainers: 2 }, 1],
  ]) {
    it(`gives no redirect block for ${label}`, async () => {
      const { calls, young } = await runWith(packument(options), redirecting(['index.js']));
      // Only the campaign rule reads the tarball of a young package with 2 maintainers (REQ-188).
      assert.deepEqual([calls.length, young], [reads, []]);
    });
  }
  it('gives no redirect block with an install script, as the hidden install rule reads that tarball (REQ-184)', async () => {
    const { calls, young } = await runWith(packument({ script: 'abc' }), redirecting(['index.js']));
    assert.deepEqual([calls.length, young], [2, []]);
  });
  it('blocks at any version age while the package is under 30 days old (REQ-179)', async () => {
    for (const verDays of [7, 20, 29]) {
      assert.deepEqual((await runWith(packument({ pkgDays: 29, verDays }), redirecting(['index.js']))).young, [BLOCK]);
    }
    const p = packument();
    delete p.time['1.0.0'];
    assert.deepEqual((await runWith(p, redirecting(['index.js']))).young, [BLOCK]);
  });
  it('names no version age in the reason', () => {
    assert.equal(YOUNG_REDIRECT_REASON, 'package under 30 days old with 1 maintainer sends the browser to an outside URL from its entry file');
  });
  it('reads no tarball with no created time', async () => {
    const p = packument();
    delete p.time.created;
    assert.deepEqual((await runWith(p, redirecting(['index.js']))).calls, []);
  });
  it('reads no tarball with no client or no sha512', async () => {
    const check = createRegistryIdentityCheck({ client: { packument: async () => packument() }, now: () => NOW });
    assert.deepEqual((await check.run(pkg)).filter((f) => f.reason === YOUNG_REDIRECT_REASON || f.reason.startsWith('tarball')), []);
    const p = packument();
    p.versions['1.0.0'].dist = {};
    assert.deepEqual((await runWith(p, redirecting(['index.js']))).calls, []);
  });
});

import { createRegistryClient } from '../lib/registry.mjs';

describe('the slim version keeps main', () => {
  it('keeps a short string and drops the rest', async () => {
    const body = { name: 'demo', time: {}, versions: {
      '1.0.0': { main: './lib/a.js' },
      '2.0.0': { main: 'x'.repeat(257) },
      '3.0.0': { main: 7 },
      '4.0.0': { main: 'y'.repeat(256) },
    } };
    const client = createRegistryClient({ fetch: async () => new Response(JSON.stringify(body), { status: 200 }) });
    const { versions } = await client.packument('demo');
    assert.deepEqual(['1.0.0', '2.0.0', '3.0.0', '4.0.0'].map((v) => versions[v].main), ['./lib/a.js', null, null, 'y'.repeat(256)]);
  });
});

describe('young redirect edge cases', () => {
  it('reads entry paths as Node does', () => {
    assert.deepEqual(entryCandidates(''), ['index.js']);
    assert.deepEqual(entryCandidates('././lib/./a'), ['lib/./a', 'lib/./a.js', 'lib/./a/index.js']);
    assert.deepEqual(entryCandidates('lib//'), ['lib', 'lib.js', 'lib/index.js']);
    assert.deepEqual(entryCandidates('lib/./a'), ['lib/./a', 'lib/./a.js', 'lib/./a/index.js']);
  });
  it('blocks when the entry is one of several redirect files', async () => {
    assert.deepEqual((await runWith(packument(), redirecting(['a.js', 'index.js']))).young, [BLOCK]);
  });
  it('picks the sha512 token from a list, and only a whole token', async () => {
    const p = packument();
    p.versions['1.0.0'].dist.integrity = `sha1-abc ${SRI}`;
    assert.deepEqual((await runWith(p, redirecting(['index.js']))).calls, [['demo', '1.0.0', HEX], ['demo', '1.0.0', HEX]]);
    for (const bad of [`x${SRI}`, `${SRI}x!`, 5]) {
      p.versions['1.0.0'].dist.integrity = bad;
      assert.deepEqual((await runWith(p, redirecting(['index.js']))).calls, [], String(bad));
    }
    delete p.versions['1.0.0'].dist;
    assert.deepEqual((await runWith(p, redirecting(['index.js']))).calls, []);
  });
  it('reads no tarball for a missing package or version', async () => {
    assert.deepEqual((await runWith({ found: false }, redirecting(['index.js']))).calls, []);
    const p = packument();
    p.versions = { '2.0.0': p.versions['1.0.0'] };
    assert.deepEqual((await runWith(p, redirecting(['index.js']))).calls, []);
  });
  it('caps the failure message and copes with a bare rejection', async () => {
    const long = (await runWith(packument(), new Error('e'.repeat(300)))).young[0].reason;
    assert.equal(long, `tarball read failed: ${'e'.repeat(200)}`);
    const calls = [];
    const tarballs = { summary: async () => { calls.push(1); throw undefined; } };
    const check = createRegistryIdentityCheck({ client: { packument: async () => packument() }, now: () => NOW, tarballs });
    const findings = await check.run(pkg);
    assert.equal(findings.at(-1).reason, 'tarball read failed: undefined');
  });
});

describe('redirectsPage folds the target (REQ-183)', () => {
  const b64 = Buffer.from('https://hi.campaign.test/zo').toString('base64');
  it('counts a joined, decoded, or templated outside URL', () => {
    for (const src of [
      "var parts = ['https://', 'hi.', 'campaign', '.test']; var target = parts.join('') + '/zo'; window.location.replace(target);",
      `window.location.assign(atob('${b64}'));`,
      `location.href = Buffer.from('${b64}', 'base64').toString();`,
      "const h = 'hi.campaign.test'; window.location = `https://${h}/zo`;",
      "self.location.href = 'https://' + 'hi.campaign.test';",
      'location.replace(String.fromCharCode(104,116,116,112,115,58,47,47,104,105,46,116,101,115,116));',
    ]) assert.equal(redirectsPage(src), true, src);
  });
  it('ignores a relative path, a namespace URL, a fetched URL, and a comparison', () => {
    for (const src of [
      "location.assign('/' + 'login');",
      "const ns = 'http://' + 'www.w3.org/2000/svg'; location.href = ns;",
      'location.replace(await getTarget());',
      "if (location.href == 'https://' + 'a.test') go();",
      "if (window.location === 'https://' + 'a.test') go();",
      "body.location = 'https://' + 'a.test';",
      "x.location.assign('https://' + 'a.test');",
      "const x = 'https://' + 'a.test';",
      "location.assign('https:' + '//');",
    ]) assert.equal(redirectsPage(src), false, src);
  });
  it('reads each navigation shape in a file that also navigates to a relative path', () => {
    const decoy = "location.assign('/x');\n";
    const url = "'https://' + 'a.test'";
    for (const [src, want] of [
      [`x.location.assign(${url});`, false],
      [`x.window.location = ${url};`, false],
      [`location.foo(${url});`, false],
      [`location.assign ${url};`, false],
      [`location.href(${url});`, false],
      [`location.href == ${url};`, false],
      [`location.hash = ${url};`, false],
      [`location = ${url};`, false],
      [`win.location = ${url};`, false],
      [`window.location == ${url};`, false],
      [`location.replace(${url});`, true],
      [`location.assign(${url});`, true],
      [`location.href = ${url};`, true],
      [`window.location.href = ${url};`, true],
      [`top.location = ${url};`, true],
      [`parent.location = ${url};`, true],
      [`document.location = ${url};`, true],
      [`globalThis.location = ${url};`, true],
      [`mywindow.location = ${url};`, false],
      [`location.assign('ftp://' + 'a.test');`, false],
      [`location.assign('see https://' + 'a.test');`, false],
      [`location.assign('http://' + 'a.test');`, true],
      [`location.assign('http://' + 'www.w3.org');`, false],
      [`location.assign('http://' + 'www.w3.org.evil.test');`, true],
      [`location.assign('https://' + 'localhost');`, false],
      [`location.assign(f() + ${url});`, false],
      [`location.replace('$' + 'a', ${url});`, false],
      [`'location'.replace(${url});`, false],
      ['`location`.replace(' + url + ');', false],
      [`location, assign(${url});`, false],
      [`windows.location = ${url};`, false],
      [`location.assign('https://' + 'a.test/x');`, true],
      [`location.assign('https://' + 'a.b-c.test');`, true],
      [`location.assign('https://' + 'www.w3.org/2000');`, false],
      [`location['href'] = ${url};`, false],
      [`location.replace = ${url};`, false],
      [`window . location . href = ${url};`, true],
    ]) assert.equal(redirectsPage(decoy + src), want, src);
  });
  it('escapes a dollar sign in a named target', () => {
    assert.equal(redirectsPage("location.replace($a);\nconst $a = 'https://a.io' + q;"), true);
    assert.equal(redirectsPage("location.replace(xa);\nconst a = 'https://a.io' + q;"), false);
  });
});
