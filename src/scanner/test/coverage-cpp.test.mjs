// Drives every branch of the C++ port client and the Conan and vcpkg readers with a fake fetch.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { createCppPortsClient, MAX_PORT_BYTES, RAW_URL, TIMEOUT_MS } from '../lib/cpp-ports.mjs';
import {
  CONAN_NOTE, CPP_NAME, VCPKG_BASELINE_URL, VCPKG_NOTE,
  parseConanLock, parseConanfileTxt, parseVcpkgJson, vcpkgBaseline,
} from '../lib/cpp-manifests.mjs';

const NOT_FOUND = { found: false, license: null, homepage: null };
const CONAN = 'https://raw.githubusercontent.com/conan-io/conan-center-index/master/recipes';
const VCPKG = 'https://raw.githubusercontent.com/microsoft/vcpkg/master/ports';

/** Builds a body stream that records whether it was cancelled. */
function stream(text, state) {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream({
    start(c) { if (bytes.length) c.enqueue(bytes); c.close(); },
    cancel() { state.cancelled = true; },
  });
}

/** A fake fetch serving `routes` (url -> text | {status, text, headers} | Error). */
function fakeFetch(routes) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push(url);
    assert.ok(init.signal instanceof AbortSignal);
    const route = routes[url];
    if (route instanceof Error) throw route;
    if (route === undefined) return new Response('missing', { status: 404 });
    if (typeof route === 'string') return new Response(route, { status: 200 });
    return new Response(route.body ?? route.text ?? '', { status: route.status ?? 200, headers: route.headers });
  };
  return { fetch, calls };
}

describe('cpp-ports constants', () => {
  it('exposes the base URL, timeout, and cap', () => {
    assert.deepStrictEqual([RAW_URL, TIMEOUT_MS, MAX_PORT_BYTES], ['https://raw.githubusercontent.com', 30000, 1_000_000]);
  });
});

describe('cpp-ports hostile names and ecosystems', () => {
  for (const name of ['a/b', '..', '../etc', 'x?y', 'x#y', 'Zlib', '', '.hidden', 'a b', 'a%2f', 42, undefined]) {
    it(`refuses ${JSON.stringify(name)} without a request`, async () => {
      const { fetch, calls } = fakeFetch({});
      const client = createCppPortsClient({ fetch });
      assert.deepStrictEqual(await client.port({ name, version: '1', ecosystem: 'vcpkg' }), NOT_FOUND);
      assert.deepStrictEqual(await client.port({ name, version: '1', ecosystem: 'conan' }), NOT_FOUND);
      assert.deepStrictEqual(calls, []);
    });
  }
  it('returns not found for an unknown or absent ecosystem without a request', async () => {
    const { fetch, calls } = fakeFetch({});
    const client = createCppPortsClient({ fetch });
    assert.deepStrictEqual(await client.port({ name: 'zlib', version: '1', ecosystem: 'npm' }), NOT_FOUND);
    assert.deepStrictEqual(await client.port({ name: 'zlib', version: '1' }), NOT_FOUND);
    assert.deepStrictEqual(calls, []);
  });
  it('encodes a name with a plus sign', async () => {
    const { fetch, calls } = fakeFetch({ [`${VCPKG}/libxml%2B%2B/vcpkg.json`]: '{"license":"MIT"}' });
    const client = createCppPortsClient({ fetch });
    assert.deepStrictEqual(await client.port({ name: 'libxml++', version: '1', ecosystem: 'vcpkg' }), { found: true, license: 'MIT', homepage: null });
    assert.deepStrictEqual(calls, [`${VCPKG}/libxml%2B%2B/vcpkg.json`]);
  });
});

describe('cpp-ports vcpkg', () => {
  const url = `${VCPKG}/zlib/vcpkg.json`;
  const look = async (route, extra = {}) => {
    const { fetch, calls } = fakeFetch({ [url]: route });
    const client = createCppPortsClient({ fetch, ...extra });
    return { result: await client.port({ name: 'zlib', version: '1', ecosystem: 'vcpkg' }), calls };
  };
  it('reads a trimmed licence and the homepage', async () => {
    assert.deepStrictEqual(await look(JSON.stringify({ license: '  Zlib  ', homepage: 'https://zlib.net' })),
      { result: { found: true, license: 'Zlib', homepage: 'https://zlib.net' }, calls: [url] });
  });
  it('gives null for a blank licence and non-string fields', async () => {
    assert.deepStrictEqual((await look(JSON.stringify({ license: '   ', homepage: 7 }))).result, { found: true, license: null, homepage: null });
    assert.deepStrictEqual((await look(JSON.stringify({ license: ['MIT'], homepage: null }))).result, { found: true, license: null, homepage: null });
  });
  it('treats a JSON null document as found with no fields', async () => {
    assert.deepStrictEqual((await look('null')).result, { found: true, license: null, homepage: null });
  });
  it('returns not found for malformed JSON', async () => {
    assert.deepStrictEqual((await look('{"license":')).result, NOT_FOUND);
  });
  it('returns not found on 404 and 5xx and cancels the body', async () => {
    for (const status of [404, 500, 503]) {
      const state = { cancelled: false };
      assert.deepStrictEqual((await look({ status, body: stream('err', state) })).result, NOT_FOUND);
      assert.equal(state.cancelled, true);
    }
  });
  it('returns not found when fetch throws', async () => {
    assert.deepStrictEqual((await look(new TypeError('network down'))).result, NOT_FOUND);
  });
  it('returns not found for a body declared over the cap', async () => {
    const r = await look({ text: '{"license":"MIT"}', headers: { 'content-length': String(MAX_PORT_BYTES + 1) } });
    assert.deepStrictEqual(r.result, NOT_FOUND);
  });
  it('returns not found for a streamed body over the cap', async () => {
    const body = JSON.stringify({ license: 'MIT', pad: 'x'.repeat(MAX_PORT_BYTES) });
    assert.deepStrictEqual((await look({ body: stream(body, {}) })).result, NOT_FOUND);
  });
  it('reads a body exactly at the cap', async () => {
    const head = '{"license":"MIT","pad":"';
    const body = head + 'x'.repeat(MAX_PORT_BYTES - head.length - 2) + '"}';
    assert.equal(body.length, MAX_PORT_BYTES);
    assert.deepStrictEqual((await look({ body: stream(body, {}) })).result, { found: true, license: 'MIT', homepage: null });
  });
  it('strips one trailing slash from a custom base URL', async () => {
    const { fetch, calls } = fakeFetch({ 'https://mirror.test/microsoft/vcpkg/master/ports/zlib/vcpkg.json': '{}' });
    const client = createCppPortsClient({ fetch, url: 'https://mirror.test/' });
    assert.deepStrictEqual(await client.port({ name: 'zlib', version: '1', ecosystem: 'vcpkg' }), { found: true, license: null, homepage: null });
    assert.deepStrictEqual(calls, ['https://mirror.test/microsoft/vcpkg/master/ports/zlib/vcpkg.json']);
  });
  it('caches each path for the run, failures included', async () => {
    const { fetch, calls } = fakeFetch({ [url]: '{"license":"Zlib"}' });
    const client = createCppPortsClient({ fetch });
    const a = await client.port({ name: 'zlib', version: '1', ecosystem: 'vcpkg' });
    const b = await client.port({ name: 'zlib', version: '2', ecosystem: 'vcpkg' });
    await client.port({ name: 'nope', version: '1', ecosystem: 'vcpkg' });
    await client.port({ name: 'nope', version: '1', ecosystem: 'vcpkg' });
    assert.deepStrictEqual([a, b], [{ found: true, license: 'Zlib', homepage: null }, { found: true, license: 'Zlib', homepage: null }]);
    assert.deepStrictEqual(calls, [url, `${VCPKG}/nope/vcpkg.json`]);
  });
  it('uses globalThis.fetch by default', async () => {
    const saved = globalThis.fetch;
    const { fetch, calls } = fakeFetch({ [url]: '{"license":"Zlib"}' });
    globalThis.fetch = fetch;
    try {
      assert.deepStrictEqual(await createCppPortsClient().port({ name: 'zlib', version: '1', ecosystem: 'vcpkg' }), { found: true, license: 'Zlib', homepage: null });
    } finally { globalThis.fetch = saved; }
    assert.deepStrictEqual(calls, [url]);
  });
});

describe('cpp-ports conan', () => {
  const config = `${CONAN}/fmt/config.yml`;
  const CONFIG = 'versions:\r\n  "10.2.1":\r\n    folder: all\r\n  \'9.0.0\':\r\n    folder: "legacy"\r\n    folder: other\r\n  8.0.0:\r\n    folder: old\r\n';
  const RECIPE = 'class Fmt(ConanFile):\n    name = "fmt"\n    license = ("MIT", "Apache 2.0",  \'  \', \'BSD-3-Clause\')\n    homepage = "https://fmt.dev"\n';
  const run = async (routes, version) => {
    const { fetch, calls } = fakeFetch(routes);
    const result = await createCppPortsClient({ fetch }).port({ name: 'fmt', version, ecosystem: 'conan' });
    return { result, calls };
  };
  it('reads the folder for the version and joins a licence tuple', async () => {
    assert.deepStrictEqual(await run({ [config]: CONFIG, [`${CONAN}/fmt/legacy/conanfile.py`]: RECIPE }, '9.0.0'), {
      result: { found: true, license: 'MIT AND (Apache 2.0) AND BSD-3-Clause', homepage: 'https://fmt.dev' },
      calls: [config, `${CONAN}/fmt/legacy/conanfile.py`],
    });
  });
  it('keeps a single licence with a space unbracketed', async () => {
    const r = await run({ [config]: CONFIG, [`${CONAN}/fmt/all/conanfile.py`]: '    license = "Apache 2.0"\n' }, '10.2.1');
    assert.deepStrictEqual(r.result, { found: true, license: 'Apache 2.0', homepage: null });
  });
  it('reads an unquoted version key', async () => {
    const r = await run({ [config]: CONFIG, [`${CONAN}/fmt/old/conanfile.py`]: "    license = 'MIT'\n    homepage = 'https://h'\n" }, '8.0.0');
    assert.deepStrictEqual(r.result, { found: true, license: 'MIT', homepage: 'https://h' });
  });
  it('falls back to the first folder for an unknown version', async () => {
    const r = await run({ [config]: CONFIG, [`${CONAN}/fmt/all/conanfile.py`]: 'class X:\n    license = ""\n' }, '1.0.0');
    assert.deepStrictEqual(r, { result: { found: true, license: null, homepage: null }, calls: [config, `${CONAN}/fmt/all/conanfile.py`] });
  });
  it('gives a null licence when the field is absent or unquoted', async () => {
    const r1 = await run({ [config]: CONFIG, [`${CONAN}/fmt/all/conanfile.py`]: 'class X:\n    pass\n' }, '10.2.1');
    const r2 = await run({ [config]: CONFIG, [`${CONAN}/fmt/all/conanfile.py`]: 'class X:\n    license = MIT\nlicense = "top"\n' }, '10.2.1');
    assert.deepStrictEqual([r1.result, r2.result], [{ found: true, license: null, homepage: null }, { found: true, license: null, homepage: null }]);
  });
  it('ignores a folder line before any version key', async () => {
    const r = await run({ [config]: 'versions:\n    folder: early\n  "1.0":\n    folder: late\n', [`${CONAN}/fmt/late/conanfile.py`]: '' }, 'x');
    assert.deepStrictEqual(r.calls, [config, `${CONAN}/fmt/late/conanfile.py`]);
  });
  for (const folder of ['..', '../etc', 'a/b', 'a?b', 'a#b', '%2e%2e']) {
    it(`refuses the hostile folder ${folder}`, async () => {
      const r = await run({ [config]: `versions:\n  "1.0":\n    folder: ${folder}\n` }, '1.0');
      assert.deepStrictEqual(r, { result: NOT_FOUND, calls: [config] });
    });
  }
  it('returns not found when config.yml holds no folder', async () => {
    assert.deepStrictEqual(await run({ [config]: 'versions:\n  "1.0":\n' }, '1.0'), { result: NOT_FOUND, calls: [config] });
  });
  it('returns not found for a missing, failing, or oversized config.yml', async () => {
    assert.deepStrictEqual(await run({}, '1.0'), { result: NOT_FOUND, calls: [config] });
    assert.deepStrictEqual(await run({ [config]: { status: 502, text: 'bad' } }, '1.0'), { result: NOT_FOUND, calls: [config] });
    assert.deepStrictEqual(await run({ [config]: new Error('reset') }, '1.0'), { result: NOT_FOUND, calls: [config] });
    assert.deepStrictEqual(await run({ [config]: { text: CONFIG, headers: { 'content-length': String(MAX_PORT_BYTES + 1) } } }, '1.0'), { result: NOT_FOUND, calls: [config] });
  });
  it('returns not found when the recipe is missing or oversized', async () => {
    assert.deepStrictEqual(await run({ [config]: CONFIG }, '10.2.1'), { result: NOT_FOUND, calls: [config, `${CONAN}/fmt/all/conanfile.py`] });
    const big = { body: stream('x'.repeat(MAX_PORT_BYTES + 1), {}) };
    assert.deepStrictEqual(await run({ [config]: CONFIG, [`${CONAN}/fmt/all/conanfile.py`]: big }, '10.2.1'), { result: NOT_FOUND, calls: [config, `${CONAN}/fmt/all/conanfile.py`] });
  });
});

const rec = (name, version, dev = false) => ({ name, version, path: `${name}@${version}`, integrity: null, license: null, resolved: null, direct: false, dev, inBundle: false, depth: 2 });
const lockErr = (message) => (e) => e instanceof LockfileError && e.message === message;

describe('cpp-manifests constants', () => {
  it('exposes the notes, the name pattern, and the baseline URL', () => {
    assert.equal(CONAN_NOTE, 'conan.lock marks no direct dependency, so no package reads direct');
    assert.equal(VCPKG_NOTE, 'vcpkg.json marks no direct dependency. A port with no override or minimum reads its baseline label');
    assert.deepStrictEqual(['zlib', '0x', 'a.b_c+d-e', 'Zlib', '-a', '.a', 'a/b', ''].map((n) => CPP_NAME.test(n)), [true, true, true, false, false, false, false, false]);
    assert.equal(VCPKG_BASELINE_URL('abc'), 'https://raw.githubusercontent.com/microsoft/vcpkg/abc/versions/baseline.json');
  });
});

describe('parseConanLock', () => {
  it('reads Conan 2 lists, strips ref suffixes, and dedupes with runtime winning', () => {
    const text = JSON.stringify({
      requires: [' zlib/1.3.1#f52e%17.5 ', 'openssl/3.2.1@acme/stable#abc', 'cmake/3.28@user'],
      build_requires: ['cmake/3.28@user', 'ninja/1.11.1'],
      python_requires: ['zlib/1.3.1'],
    });
    assert.deepStrictEqual(parseConanLock(text), {
      packages: [rec('zlib', '1.3.1'), rec('openssl', '3.2.1'), rec('cmake', '3.28'), rec('ninja', '1.11.1', true)],
      rootDependencies: [], note: CONAN_NOTE,
    });
  });
  it('clears dev when a later copy is runtime', () => {
    const text = JSON.stringify({ requires: ['b/1'], build_requires: ['a/1', 'a/1'], python_requires: ['a/2'] });
    const doc = JSON.parse(text);
    doc.requires = ['b/1'];
    assert.deepStrictEqual(parseConanLock(JSON.stringify({ build_requires: ['a/1'], requires: ['a/1'] })).packages, [rec('a', '1')]);
    assert.deepStrictEqual(parseConanLock(text).packages, [rec('b', '1'), rec('a', '1', true), rec('a', '2', true)]);
  });
  it('reads Conan 1 graph nodes and skips nodes with no ref', () => {
    const text = JSON.stringify({ graph_lock: { nodes: { 0: { options: '' }, 1: { ref: 'fmt/10.1.1#ab12' }, 2: 'junk', 3: null, 4: { ref: 'fmt/10.1.1' } } }, requires: 'ignored' });
    assert.deepStrictEqual(parseConanLock(text), { packages: [rec('fmt', '10.1.1')], rootDependencies: [], note: CONAN_NOTE });
  });
  it('reads a graph lock with no node map as empty', () => {
    assert.deepStrictEqual(parseConanLock('{"graph_lock":{"nodes":[{"ref":"a/1"}]}}').packages, []);
    assert.deepStrictEqual(parseConanLock('{"graph_lock":{}}').packages, []);
    assert.deepStrictEqual(parseConanLock('{"graph_lock":[{"ref":"a/1"}]}').packages, []);
  });
  it('reads an object with no lists as empty', () => {
    assert.deepStrictEqual(parseConanLock('{"version":"0.5"}'), { packages: [], rootDependencies: [], note: CONAN_NOTE });
  });
  it('rejects malformed input without quoting it', () => {
    assert.throws(() => parseConanLock('{secret'), lockErr('conan.lock is not valid JSON'));
    for (const t of ['[]', 'null', '"x"', '3']) assert.throws(() => parseConanLock(t), lockErr('conan.lock holds no lockfile object'));
    for (const k of ['requires', 'build_requires', 'python_requires']) {
      assert.throws(() => parseConanLock(JSON.stringify({ [k]: 'a/1' })), lockErr('conan.lock holds a requires field that is not a list'));
    }
    for (const ref of ['Zlib/1', 'zlib', 'zlib/1#XYZ', 'a/1/2', 'a/../b', 'a/1@u/c/d', 5, 'a/1?x']) {
      assert.throws(() => parseConanLock(JSON.stringify({ requires: [ref] })), lockErr('conan.lock holds a ref in an unreadable form'));
    }
    assert.throws(() => parseConanLock('{"graph_lock":{"nodes":{"1":{"ref":null}}}}'), lockErr('conan.lock holds a ref in an unreadable form'));
  });
});

describe('parseConanfileTxt', () => {
  it('reads requires and tool sections, skips comments, other sections, and ranges', () => {
    const text = [
      'zlib/0.0 # before any section',
      '[requires]',
      'zlib/1.3.1  # comment',
      '# full comment',
      '',
      'boost/[>1.80 <2]',
      '[generators]',
      'CMakeDeps',
      '[tool_requires]',
      'cmake/3.28.1',
      '[build_requires]',
      'ninja/1.11',
      'zlib/1.3.1',
      '[options]',
      'zlib/*:shared=True',
    ].join('\r\n');
    assert.deepStrictEqual(parseConanfileTxt(text), {
      packages: [rec('zlib', '1.3.1'), rec('cmake', '3.28.1', true), rec('ninja', '1.11', true)],
      rootDependencies: [], note: 'conanfile.txt marks no direct dependency. 1 range ref gave no record',
    });
  });
  it('counts plural ranges and gives the plain note with none', () => {
    assert.equal(parseConanfileTxt('[requires]\na/[1]\nb/[*]\n').note, 'conanfile.txt marks no direct dependency. 2 range refs gave no record');
    assert.deepStrictEqual(parseConanfileTxt(''), { packages: [], rootDependencies: [], note: 'conanfile.txt marks no direct dependency, so no package reads direct' });
  });
  it('treats an upper-case section as a requirement line', () => {
    assert.throws(() => parseConanfileTxt('[requires]\n[Options]\n'), lockErr('conanfile.txt holds a ref in an unreadable form'));
  });
  it('rejects a malformed ref', () => {
    for (const line of ['../x/1', 'a/b/c/d', 'A/1', 'zlib']) {
      assert.throws(() => parseConanfileTxt(`[requires]\n${line}`), lockErr('conanfile.txt holds a ref in an unreadable form'));
    }
  });
  it('accepts a non-string input by coercion', () => {
    assert.deepStrictEqual(parseConanfileTxt(undefined).packages, []);
  });
});

describe('vcpkgBaseline', () => {
  const sha = 'a'.repeat(40);
  it('names the baseline file for a 40-hex commit', () => {
    assert.deepStrictEqual(vcpkgBaseline(JSON.stringify({ 'builtin-baseline': sha })), { url: VCPKG_BASELINE_URL(sha), sha256: null, size: null });
  });
  it('gives null for anything else', () => {
    for (const t of ['{bad', 'null', '[]', '{}', JSON.stringify({ 'builtin-baseline': 'A'.repeat(40) }), JSON.stringify({ 'builtin-baseline': 'a'.repeat(39) }),
      JSON.stringify({ 'builtin-baseline': `${sha}0` }), JSON.stringify({ 'builtin-baseline': 5 })]) {
      assert.equal(vcpkgBaseline(t), null);
    }
  });
});

describe('parseVcpkgJson', () => {
  const sha = '0123456789abcdef0123456789abcdef01234567';
  it('reads overrides, minimums, host flags, and the baseline label', () => {
    const text = JSON.stringify({
      'builtin-baseline': sha,
      overrides: [
        { name: 'fmt', version: '10.2.1' },
        { name: 'zlib', 'version-string': '1.3' },
        { name: 'boost', 'version-semver': '1.84.0' },
        { name: 'icu', 'version-date': '2024-01-01' },
        { name: 'bad', version: '-x' }, { version: '1' }, 'junk', { name: 'num', version: 3 },
      ],
      dependencies: ['fmt', { name: 'zlib', host: true }, 'boost', 'icu', { name: 'curl', 'version>=': '8.5.0' }, { name: 'bad' },
        { name: 'num', 'version>=': '..' }, { name: 'tool', host: 'yes' }, { name: 'gtest', host: true }, 'fmt'],
    });
    assert.deepStrictEqual(parseVcpkgJson(text), {
      packages: [rec('fmt', '10.2.1'), rec('zlib', '1.3', true), rec('boost', '1.84.0'), rec('icu', '2024-01-01'), rec('curl', '8.5.0'),
        rec('bad', 'baseline-0123456789ab'), rec('num', 'baseline-0123456789ab'), rec('tool', 'baseline-0123456789ab'), rec('gtest', 'baseline-0123456789ab', true)],
      rootDependencies: [], note: VCPKG_NOTE,
    });
  });
  it('labels an absent or malformed baseline unpinned, and reads no dependencies as empty', () => {
    assert.deepStrictEqual(parseVcpkgJson('{"dependencies":["a"],"overrides":{"name":"a","version":"1"}}').packages, [rec('a', 'unpinned')]);
    assert.deepStrictEqual(parseVcpkgJson(JSON.stringify({ 'builtin-baseline': sha.toUpperCase(), dependencies: ['a'] })).packages, [rec('a', 'unpinned')]);
    assert.deepStrictEqual(parseVcpkgJson('{}'), { packages: [], rootDependencies: [], note: VCPKG_NOTE });
  });
  it('rejects malformed manifests without quoting them', () => {
    assert.throws(() => parseVcpkgJson('{secret'), lockErr('vcpkg.json is not valid JSON'));
    for (const t of ['[]', 'null', '1']) assert.throws(() => parseVcpkgJson(t), lockErr('vcpkg.json holds no manifest object'));
    assert.throws(() => parseVcpkgJson('{"dependencies":{"a":1}}'), lockErr('vcpkg.json holds a dependencies field that is not a list'));
    for (const dep of ['A', '../x', 'a/b', 5, null, {}, { name: 'X' }]) {
      assert.throws(() => parseVcpkgJson(JSON.stringify({ dependencies: [dep] })), lockErr('vcpkg.json holds a dependency in an unreadable form'));
    }
  });
  it('fills unpinned ports from a baseline file and counts missing ports', () => {
    const manifest = JSON.stringify({ 'builtin-baseline': sha, overrides: [{ name: 'fmt', version: '9' }], dependencies: ['fmt', 'zlib', 'curl', 'icu', 'gone', 'bad', 'num', { name: 'min', 'version>=': '2' }] });
    const remote = { text: JSON.stringify({ default: {
      fmt: { baseline: '10' }, zlib: { baseline: '1.3', 'port-version': 2 }, curl: { baseline: '8', 'port-version': 0 },
      icu: { baseline: '74', 'port-version': 1.5 }, bad: { baseline: '-1' }, min: { baseline: '5' }, junk: 'x', num: { baseline: 3 },
    } }) };
    assert.deepStrictEqual(parseVcpkgJson(manifest, { remote }), {
      packages: [rec('fmt', '9'), rec('zlib', '1.3#2'), rec('curl', '8'), rec('icu', '74'), rec('gone', 'baseline-0123456789ab'), rec('bad', 'baseline-0123456789ab'), rec('num', 'baseline-0123456789ab'), rec('min', '2')],
      rootDependencies: [],
      note: 'vcpkg.json marks no direct dependency. A port with no override or minimum reads its baseline version. 3 ports missing from the baseline kept their labels.',
    });
  });
  it('words one missing port and none missing', () => {
    const remote = { text: '{"default":{"a":{"baseline":"1"},"c":{"baseline":"1","port-version":-1}}}' };
    assert.equal(parseVcpkgJson('{"dependencies":["a","b"]}', { remote }).note,
      'vcpkg.json marks no direct dependency. A port with no override or minimum reads its baseline version. 1 port missing from the baseline kept its label.');
    assert.deepStrictEqual(parseVcpkgJson('{"dependencies":["a","c"]}', { remote }), {
      packages: [rec('a', '1'), rec('c', '1')], rootDependencies: [],
      note: 'vcpkg.json marks no direct dependency. A port with no override or minimum reads its baseline version.',
    });
  });
  it('notes why a baseline file gave no versions', () => {
    const cases = [
      [{ text: null, reason: 'HTTP 404' }, 'HTTP 404'],
      [{ text: null }, 'not read'],
      [{ text: null, reason: '' }, ''],
      [{ text: '{bad' }, 'not valid JSON'],
      [{ text: '[]' }, 'no default map'],
      [{ text: '{"default":[]}' }, 'no default map'],
      [{ text: '{"other":{}}' }, 'no default map'],
    ];
    for (const [remote, reason] of cases) {
      assert.deepStrictEqual(parseVcpkgJson('{"dependencies":["a"]}', { remote }), {
        packages: [rec('a', 'unpinned')], rootDependencies: [], note: `${VCPKG_NOTE}. Baseline not read: ${reason}.`,
      });
    }
  });
  it('treats a null remote as no baseline file', () => {
    assert.deepStrictEqual(parseVcpkgJson('{"dependencies":["a"]}', { remote: null }).note, VCPKG_NOTE);
  });
});
