import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readEntries } from '../lib/yarn-lock.mjs';
import { parsePubspecLock } from '../lib/pubspec-lock.mjs';
import { createCppPortsClient } from '../lib/cpp-ports.mjs';
import { createRepoArchiveClient, REQUEST_FAILED } from '../lib/repo-archive.mjs';

/**
 * A fake fetch that records each URL and answers 404.
 * @returns {{ fetch: typeof globalThis.fetch, urls: string[] }}
 */
function recorder() {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input) => {
    urls.push(String(input));
    return new Response('', { status: 404 });
  };
  return { fetch, urls };
}

/**
 * Builds a pubspec.lock with one private hosted package.
 * @param {string} name
 * @param {string} version
 */
function pubspec(name, version) {
  return `packages:\n  "${name}":\n    dependency: "direct main"\n    description:\n      name: "${name}"\n      sha256: "${'a'.repeat(64)}"\n      url: "https://pub.example.com"\n    source: hosted\n    version: "${version}"\nsdks:\n  dart: ">=3.0.0 <4.0.0"\n`;
}

describe('yarn.lock fields', () => {
  it('holds fields in a prototype-free object', () => {
    const [entry] = readEntries('left-pad@^1.0.0:\n  version "1.3.0"\n');
    assert.strictEqual(Object.getPrototypeOf(entry.fields), null);
    assert.strictEqual(entry.fields.constructor, undefined);
    assert.strictEqual(entry.fields.version, '1.3.0');
  });
});

describe('pubspec.lock hosted archive URL', () => {
  for (const [name, version, want] of [
    ['a/b', '1.0.0', 'https://pub.example.com/packages/a%2Fb/versions/1.0.0.tar.gz'],
    ['q?x', '1.0.0#f', 'https://pub.example.com/packages/q%3Fx/versions/1.0.0%23f.tar.gz'],
    ['x', '../2', 'https://pub.example.com/packages/x/versions/..%2F2.tar.gz'],
    ['..', '1.0.0', null],
    ['x', '..', null],
  ]) {
    it(`encodes ${name} ${version}`, () => {
      const [pkg] = parsePubspecLock(pubspec(name, version)).packages;
      assert.strictEqual(pkg.resolved, want);
    });
  }
});

describe('C++ port URLs', () => {
  it('requests the exact vcpkg port path', async () => {
    const { fetch, urls } = recorder();
    await createCppPortsClient({ fetch, url: 'https://raw.test' }).port({ name: 'zlib', version: '1', ecosystem: 'vcpkg' });
    assert.strictEqual(urls.length, 1);
    assert.strictEqual(urls[0], 'https://raw.test/microsoft/vcpkg/master/ports/zlib/vcpkg.json');
  });
  for (const name of ['a/b', 'q?x', 'h#x', '..']) {
    it(`requests nothing for ${name}`, async () => {
      const { fetch, urls } = recorder();
      await createCppPortsClient({ fetch, url: 'https://raw.test' }).port({ name, version: '1', ecosystem: 'vcpkg' });
      assert.strictEqual(urls.length, 0);
    });
  }
});

describe('repo archive URL', () => {
  it('requests the exact tarball path', async () => {
    const { fetch, urls } = recorder();
    await createRepoArchiveClient({ fetch, apiBase: 'https://api.test' }).extract('octo', 'my.repo', '/nonexistent-dir');
    assert.strictEqual(urls[0], 'https://api.test/repos/octo/my.repo/tarball');
    assert.strictEqual(urls.length, 1);
  });
  for (const [owner, repo] of [['a/b', 'r'], ['o', 'r?x'], ['o', 'r#x'], ['..', 'r'], ['o', '.']]) {
    it(`refuses ${owner}/${repo} without a request`, async () => {
      const { fetch, urls } = recorder();
      const result = await createRepoArchiveClient({ fetch, apiBase: 'https://api.test' }).extract(owner, repo, '/nonexistent-dir');
      assert.strictEqual(urls.length, 0);
      assert.deepStrictEqual(result, { ok: false, reason: REQUEST_FAILED });
    });
  }
});
