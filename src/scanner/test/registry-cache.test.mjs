// REQ-148: one-hour disk cache for tokenless registry GET reads (ADR-0082).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chmod, mkdir, mkdtemp, readdir, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { main } from '../bin/dependency-check.mjs';
import { CACHE_TTL_MS, cacheDirFor, createCachedFetch } from '../lib/http-cache.mjs';
import { fakeOsv } from './fixtures/cli/fake-github.mjs';

/** A fetch that counts calls and answers each URL from a map. */
function counting(answers = {}) {
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init = {}) => {
    const url = String(input);
    calls.push({ url, method: init.method ?? 'GET' });
    const [status, body] = answers[url] ?? [200, `body of ${url}`];
    return new Response(body, { status, headers: { 'content-type': 'text/plain', 'x-hint': 'kept' } });
  };
  return { fetch, calls };
}

const tempDir = () => mkdtemp(path.join(os.tmpdir(), 'dc-cache-'));

describe('REQ-148 registry read cache', () => {
  it('AC-1 answers a repeat GET within the hour from the cache', async () => {
    const dir = path.join(await tempDir(), 'cache');
    const net = counting();
    let clock = 1_000_000;
    const fetch = createCachedFetch({ fetch: net.fetch, dir, now: () => clock });
    const first = await fetch('https://registry.example/a');
    assert.equal(await first.text(), 'body of https://registry.example/a');
    clock += CACHE_TTL_MS - 1;
    const second = await fetch('https://registry.example/a');
    assert.equal(second.status, 200);
    assert.equal(await second.text(), 'body of https://registry.example/a');
    assert.equal(second.headers.get('x-hint'), 'kept');
    assert.equal(net.calls.length, 1);
    assert.equal(CACHE_TTL_MS, 3_600_000);
  });

  it('NFR-178 makes the folder with mode 0700 and each entry with mode 0600', async () => {
    const dir = path.join(await tempDir(), 'cache');
    const fetch = createCachedFetch({ fetch: counting().fetch, dir });
    await (await fetch('https://registry.example/b')).text();
    assert.equal((await stat(dir)).mode & 0o777, 0o700);
    const entries = await readdir(dir);
    assert.equal(entries.length, 1);
    assert.equal((await stat(path.join(dir, entries[0]))).mode & 0o777, 0o600);
  });

  it('AC-2 reads the network after the hour', async () => {
    const dir = path.join(await tempDir(), 'cache');
    const net = counting();
    let clock = 0;
    const fetch = createCachedFetch({ fetch: net.fetch, dir, now: () => clock });
    await (await fetch('https://registry.example/c')).text();
    clock += CACHE_TTL_MS;
    await (await fetch('https://registry.example/c')).text();
    assert.equal(net.calls.length, 2);
  });

  it('AC-2 never caches a POST, a token read, or a non-200 answer', async () => {
    const dir = path.join(await tempDir(), 'cache');
    const net = counting({ 'https://cran.example/gone': [404, 'not found'] });
    const fetch = createCachedFetch({ fetch: net.fetch, dir });
    for (let i = 0; i < 2; i += 1) {
      await (await fetch('https://osv.example/query', { method: 'POST', body: '{}' })).text();
      await (await fetch('https://api.example/repo', { headers: { Authorization: 'Bearer x' } })).text();
      await (await fetch(new Request('https://api.example/req', { headers: { cookie: 'a=b' } }))).text();
      const gone = await fetch('https://cran.example/gone');
      assert.equal(gone.status, 404);
    }
    assert.equal(net.calls.length, 8);
    assert.deepEqual(await readdir(dir).catch(() => []), []);
  });

  it('AC-3 reads the network on a corrupt entry and on a folder it cannot write', async () => {
    const dir = path.join(await tempDir(), 'cache');
    const net = counting();
    const fetch = createCachedFetch({ fetch: net.fetch, dir });
    await (await fetch('https://registry.example/d')).text();
    const [entry] = await readdir(dir);
    await writeFile(path.join(dir, entry), '{not json');
    assert.equal(await (await fetch('https://registry.example/d')).text(), 'body of https://registry.example/d');
    assert.equal(net.calls.length, 2);

    const blocked = path.join(await tempDir(), 'file-not-folder');
    await writeFile(blocked, 'x');
    const broken = createCachedFetch({ fetch: net.fetch, dir: blocked });
    assert.equal(await (await broken('https://registry.example/e')).text(), 'body of https://registry.example/e');
  });

  it('AC-3 turns off for a folder that others can write', async () => {
    const dir = path.join(await tempDir(), 'open');
    await mkdir(dir);
    await chmod(dir, 0o777);
    const net = counting();
    const fetch = createCachedFetch({ fetch: net.fetch, dir });
    await (await fetch('https://registry.example/f')).text();
    await (await fetch('https://registry.example/f')).text();
    assert.equal(net.calls.length, 2);
    assert.deepEqual(await readdir(dir), []);
  });

  it('picks the default folder from the environment', () => {
    assert.equal(cacheDirFor({ XDG_CACHE_HOME: '/x' }), path.join('/x', 'dependency-check'));
    assert.equal(cacheDirFor({ LOCALAPPDATA: '/l' }), path.join('/l', 'dependency-check'));
    assert.equal(cacheDirFor({ HOME: '/h' }), path.join('/h', '.cache', 'dependency-check'));
    assert.equal(cacheDirFor({}), undefined);
  });
});

describe('REQ-148 cache CLI', () => {
  const LOCKFILE = JSON.stringify({
    name: 'app',
    lockfileVersion: 3,
    packages: { '': { name: 'app', version: '1.0.0' }, 'node_modules/x': { version: '1.0.0', integrity: 'sha512-AAAA' } },
  });

  /** Runs two scans with a fetch that counts GET reads. */
  async function twice(flags, env) {
    const dir = await tempDir();
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
    const base = fakeOsv().fetch;
    const gets = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init = {}) => {
      if ((init.method ?? 'GET') === 'GET') gets.push(String(input));
      return base(input, init);
    };
    const counts = [];
    for (let i = 0; i < 2; i += 1) {
      const before = gets.length;
      const out = await tempDir();
      const sink = { write: () => true };
      const code = await main(['scan', '--path', dir, '--out', out, '--no-sbom', '--no-sarif', '--no-vex', '--no-imports', ...flags], env, { stdout: sink, stderr: sink, fetch });
      assert.equal(code, 0);
      counts.push(gets.length - before);
    }
    return counts;
  }

  it('AC-1 a second scan with --cache-dir sends fewer GET reads', async () => {
    const cache = path.join(await tempDir(), 'c');
    const [first, second] = await twice(['--cache-dir', cache], {});
    assert.ok(first > 0);
    assert.ok(second < first, `second ${second} first ${first}`);
    assert.ok((await readdir(cache)).length > 0);
  });

  it('AC-3 --no-cache sends the same reads twice', async () => {
    const cache = path.join(await tempDir(), 'c');
    const [first, second] = await twice(['--no-cache', '--cache-dir', cache], {});
    assert.equal(second, first);
  });

  it('AC-3 uses the default folder under XDG_CACHE_HOME', async () => {
    const xdg = await tempDir();
    const [first, second] = await twice([], { XDG_CACHE_HOME: xdg });
    assert.ok(second < first);
    assert.ok((await readdir(path.join(xdg, 'dependency-check'))).length > 0);
  });
});
