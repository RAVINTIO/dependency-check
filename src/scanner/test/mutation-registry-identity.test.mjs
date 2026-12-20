import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  CHECK_ID,
  YOUNG_MALWARE_REASON,
  createRegistryIdentityCheck,
  hashVerdict,
  identityFindings,
  pypiIdentityFindings,
  pypiSkipReason,
} from '../lib/checks/registry-identity.mjs';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW_MS = Date.parse('2026-12-12T12:00:00Z');
const OLD = '2020-01-01T00:00:00Z';
const SHA512_A = `sha512-${Buffer.alloc(64, 1).toString('base64')}`;
const SHA1_X = `sha1-${Buffer.alloc(20, 7).toString('base64')}`;
const daysAgo = (days) => new Date(NOW_MS - days * DAY_MS).toISOString();
const f = (severity, points, reason) => ({ checkId: CHECK_ID, severity, points, reason });

const entry = (o = {}) => ({
  name: 'pkg',
  version: '1.0.0',
  integrity: SHA512_A,
  resolved: 'https://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz',
  ...o,
});
const pack = (o = {}) => ({
  found: true,
  versions: { '1.0.0': { dist: { integrity: SHA512_A } } },
  time: { created: OLD, '1.0.0': OLD },
  ...o,
});

describe('registry-identity mutation guards', () => {
  it('ignores a short hex shasum that is not 40 characters', () => {
    assert.strictEqual(hashVerdict({ integrity: SHA1_X }, { shasum: 'abcd' }), 'none');
  });

  it('gives no URL finding for an entry on another host', () => {
    assert.deepStrictEqual(identityFindings(entry({ resolved: 'https://example.com/x.tgz' }), pack(), NOW_MS), []);
  });

  it('treats a missing time map as no age', () => {
    assert.deepStrictEqual(identityFindings(entry(), pack({ time: undefined }), NOW_MS), []);
  });

  it('ignores a time value that is not an object', () => {
    const time = () => {};
    time['1.0.0'] = daysAgo(1);
    time.created = daysAgo(1);
    assert.deepStrictEqual(identityFindings(entry(), pack({ time }), NOW_MS), []);
  });

  it('warns on version age at 6 days, not at 7 or 8', () => {
    const at = (d) => identityFindings(entry(), pack({ time: { created: OLD, '1.0.0': daysAgo(d) } }), NOW_MS);
    assert.deepStrictEqual(at(6), [f('warn', 20, 'version published 6 days ago, under 7')]);
    assert.deepStrictEqual(at(7), []);
    assert.deepStrictEqual(at(8), []);
  });

  it('warns on package age at 29 days, not at 30 or 31', () => {
    const at = (d) => identityFindings(entry(), pack({ time: { created: daysAgo(d), '1.0.0': OLD } }), NOW_MS);
    assert.deepStrictEqual(at(29), [f('warn', 20, 'package first published 29 days ago, under 30')]);
    assert.deepStrictEqual(at(30), []);
    assert.deepStrictEqual(at(31), []);
  });

  it('gives no young malware block when the version time is missing', () => {
    const p = pack({
      maintainers: 1,
      versions: { '1.0.0': { dist: { integrity: SHA512_A }, installScripts: true } },
      time: { created: daysAgo(2) },
    });
    assert.deepStrictEqual(identityFindings(entry(), p, NOW_MS), [
      f('warn', 20, 'package first published 2 days ago, under 30'),
    ]);
    p.time['1.0.0'] = daysAgo(1);
    assert.strictEqual(identityFindings(entry(), p, NOW_MS).at(-1).reason, YOUNG_MALWARE_REASON);
  });

  it('blocks an empty or null version map', () => {
    const none = [f('block', 80, 'package has no versions in the npm registry')];
    assert.deepStrictEqual(identityFindings(entry(), pack({ versions: {} }), NOW_MS), none);
    assert.deepStrictEqual(identityFindings(entry(), pack({ versions: null }), NOW_MS), none);
  });

  it('blocks a null or string manifest', () => {
    const missing = [f('block', 80, 'version 1.0.0 not found in the npm registry')];
    assert.deepStrictEqual(identityFindings(entry(), pack({ versions: { '1.0.0': null } }), NOW_MS), missing);
    assert.deepStrictEqual(identityFindings(entry(), pack({ versions: { '1.0.0': 'x' } }), NOW_MS), missing);
  });

  it('counts an undefined resolved value as PyPI', () => {
    assert.strictEqual(pypiSkipReason({ name: 'a', version: '1', resolved: undefined }), null);
  });

  it('skips null release files', () => {
    const project = { found: true, releases: { '1.0': [null, { upload_time: daysAgo(3) }] } };
    assert.deepStrictEqual(pypiIdentityFindings({ name: 'a', version: '1.0' }, project, NOW_MS), [
      f('warn', 20, 'version published 3 days ago, under 7'),
      f('warn', 20, 'package first published 3 days ago, under 30'),
    ]);
  });

  it('does not fall back to upload_time when the ISO field is an empty string', () => {
    const project = { found: true, releases: { '1.0': [{ upload_time_iso_8601: '', upload_time: daysAgo(3) }] } };
    assert.deepStrictEqual(pypiIdentityFindings({ name: 'a', version: '1.0' }, project, NOW_MS), []);
  });

  it('blocks a PyPI project with null releases', () => {
    assert.deepStrictEqual(pypiIdentityFindings({ name: 'a', version: '1.0' }, { found: true, releases: null }, NOW_MS), [
      f('block', 80, 'version 1.0 not found on PyPI'),
    ]);
  });

  it('applies PyPI age thresholds at the exact boundary', () => {
    const at = (v, p) =>
      pypiIdentityFindings(
        { name: 'a', version: '1.0' },
        { found: true, releases: { '0.1': [{ upload_time: daysAgo(p) }], '1.0': [{ upload_time: daysAgo(v) }] } },
        NOW_MS,
      );
    assert.deepStrictEqual(at(7, 30), []);
    assert.deepStrictEqual(at(6, 29), [
      f('warn', 20, 'version published 6 days ago, under 7'),
      f('warn', 20, 'package first published 29 days ago, under 30'),
    ]);
  });

  describe('run with a hash client', () => {
    const data = (o = {}) => ({
      source: 'Reg',
      covers: () => true,
      hashes: async () => ({ found: true, integrity: SHA1_X }),
      ...o,
    });
    const run = (d, pkg) =>
      createRegistryIdentityCheck({ client: {}, hashes: new Map([['cargo', d]]) }).run({ ecosystem: 'cargo', ...pkg });

    it('reports an uncovered record', async () => {
      assert.deepStrictEqual(await run(data({ covers: () => false }), entry()), [
        f('info', 0, 'not from Reg: identity not checked'),
      ]);
    });

    it('reports a lookup failure with the whole message, or the error when it is empty', async () => {
      assert.deepStrictEqual(await run(data({ hashes: async () => { throw new Error('abc'); } }), entry()), [
        f('info', 0, 'Reg lookup failed: abc'),
      ]);
      assert.deepStrictEqual(await run(data({ hashes: async () => { throw new Error(''); } }), entry()), [
        f('info', 0, 'Reg lookup failed: '),
      ]);
    });

    it('reports a missing version and an unshared algorithm', async () => {
      assert.deepStrictEqual(await run(data({ hashes: async () => ({ found: false }) }), entry()), [
        f('info', 0, 'version not found on Reg'),
      ]);
      assert.deepStrictEqual(await run(data(), entry()), [f('info', 0, 'no hash algorithm shared with Reg')]);
    });

    it('uses the hash client keyed by an empty ecosystem', async () => {
      const check = createRegistryIdentityCheck({
        client: { packument: async () => { throw new Error('npm'); } },
        hashes: new Map([['', data({ covers: () => false })]]),
      });
      assert.deepStrictEqual(await check.run({ ...entry(), ecosystem: '' }), [
        f('info', 0, 'not from Reg: identity not checked'),
      ]);
    });
  });

  describe('run with PyPI records', () => {
    const py = { name: 'a', version: '1.0', ecosystem: 'pypi', resolved: null };

    it('reports a skip and a missing client', async () => {
      const c1 = createRegistryIdentityCheck({ client: {}, publicLookup: false });
      assert.deepStrictEqual(await c1.run(py), [
        f('info', 0, 'no resolved URL and public lookup off: identity not checked'),
      ]);
      const c2 = createRegistryIdentityCheck({ client: {} });
      assert.deepStrictEqual(await c2.run(py), [f('info', 0, 'no PyPI client: identity not checked')]);
    });

    it('reports a failed read, with the error when the message is empty', async () => {
      const c = (msg) =>
        createRegistryIdentityCheck({ client: {}, pypi: { project: async () => { throw new Error(msg); } } });
      assert.deepStrictEqual(await c('boom').run(py), [f('info', 0, 'PyPI lookup failed: boom')]);
      assert.deepStrictEqual(await c('').run(py), [f('info', 0, 'PyPI lookup failed: ')]);
    });

    it('prepares only PyPI names for the PyPI client', async () => {
      const pyCalls = [];
      const npmCalls = [];
      const check = createRegistryIdentityCheck({
        client: { packument: async (n) => { npmCalls.push(n); return pack(); } },
        pypi: { project: async (n) => { pyCalls.push(n); return { found: false }; } },
      });
      await check.prepare([py, entry()]);
      assert.deepStrictEqual(pyCalls, ['a']);
      assert.deepStrictEqual(npmCalls, ['pkg']);
    });
  });

  it('reports an npm lookup failure with an empty message as empty', async () => {
    const check = createRegistryIdentityCheck({ client: { packument: async () => { throw new Error(''); } } });
    assert.deepStrictEqual(await check.run(entry()), [f('info', 0, 'npm registry lookup failed: ')]);
  });
});
