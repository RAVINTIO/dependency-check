import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { decide } from '../lib/score.mjs';
import { TarballError } from '../lib/tarball.mjs';
import {
  CHECK_ID,
  FAILED_REASON,
  CAPABILITY_DIFF_CONCURRENCY,
  createCapabilityDiffCheck,
} from '../lib/checks/capability-diff.mjs';

const NOW = new Date('2026-12-13T00:00:00Z');
const daysAgo = (days) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

/** A sha512 SRI string whose 64 bytes all hold `byte`, and its hex form. */
const sri = (byte) => `sha512-${Buffer.alloc(64, byte).toString('base64')}`;
const hex = (byte) => Buffer.alloc(64, byte).toString('hex');

/**
 * A fake registry. Each version gets its own sha512 integrity, and 1.0.1 came out `age` days ago.
 * @param {{ age?: number, previous?: boolean, versions?: Record<string, object> }} [options]
 */
function fakeRegistry({ age = 10, previous = true, versions } = {}) {
  const slim = (byte) => ({ dist: { integrity: sri(byte) }, provenance: false });
  const all = versions ?? { ...(previous ? { '1.0.0': slim(1) } : {}), '1.0.1': slim(2) };
  return {
    async packument() {
      return { found: true, versions: all, time: { '1.0.0': daysAgo(age + 30), '1.0.1': daysAgo(age), '2.0.0': daysAgo(age) } };
    },
  };
}

/**
 * A fake tarball client with a summary per sha512 hex. A missing hex answers a 404 error.
 * @param {Record<string, object | Error>} summaries
 */
function fakeTarballs(summaries) {
  const calls = [];
  let inFlight = 0;
  let maxInFlight = 0;
  return {
    calls,
    get maxInFlight() {
      return maxInFlight;
    },
    async summary(name, version, digest) {
      calls.push(`${name}@${version}`);
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 1));
      inFlight--;
      const answer = summaries[digest];
      if (answer instanceof Error) throw answer;
      if (!answer) throw new TarballError('status', 'npm tarball request failed with status 404', 404);
      return answer;
    },
  };
}

const summary = (capabilities = [], codeBytes = 1000, unscanned = 0) => ({ files: ['index.js'], capabilities, codeBytes, unscanned });
const entry = (version = '1.0.1', fields = {}) => ({
  name: 'widget',
  version,
  integrity: undefined,
  resolved: `https://registry.npmjs.org/widget/-/widget-${version}.tgz`,
  ...fields,
});
const warn = (points, reason) => ({ checkId: CHECK_ID, severity: 'warn', points, reason });

function check(registry, tarballs, enabled = true) {
  return createCapabilityDiffCheck({ registry, tarballs, now: () => NOW, enabled });
}

describe('REQ-049 capability rules', () => {
  it('exports the check id', () => {
    assert.equal(CHECK_ID, 'capability-diff');
  });

  it('AC-1 warns with 40 points when a release adds obfuscation', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary(), [hex(2)]: summary(['obfuscation']) });
    const findings = await check(fakeRegistry(), tarballs).run(entry(), {});
    assert.deepEqual(findings, [warn(40, 'obfuscated code added since the previous release')]);
    assert.deepEqual(tarballs.calls.sort(), ['widget@1.0.0', 'widget@1.0.1']);
  });

  it('AC-2 weighs each added capability and a big patch, in rule order', async () => {
    const all = ['obfuscation', 'child-process', 'dynamic-code', 'network', 'filesystem'];
    const tarballs = fakeTarballs({ [hex(1)]: summary([], 150_000), [hex(2)]: summary(all, 350_000) });
    const findings = await check(fakeRegistry(), tarballs).run(entry(), {});
    assert.deepEqual(findings, [
      warn(40, 'obfuscated code added since the previous release'),
      warn(20, 'child process use added since the previous release'),
      warn(20, 'dynamic code evaluation added since the previous release'),
      warn(10, 'network use added since the previous release'),
      warn(5, 'filesystem use added since the previous release'),
      warn(10, 'patch release grows its code by over half'),
    ]);
  });

  it('keeps network and filesystem use under the warn threshold together', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary(), [hex(2)]: summary(['network', 'filesystem']) });
    const findings = await check(fakeRegistry(), tarballs).run(entry(), {});
    assert.equal(findings.length, 2);
    assert.equal(decide(findings).decision, 'allow');
  });

  it('gives no finding for a capability that both releases use, or one that the release drops', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary(['network', 'child-process']), [hex(2)]: summary(['network']) });
    assert.deepEqual(await check(fakeRegistry(), tarballs).run(entry(), {}), []);
  });

  it('needs both over half and over 100,000 bytes of growth, in a patch release only', async () => {
    const small = fakeTarballs({ [hex(1)]: summary([], 1000), [hex(2)]: summary([], 90_000) });
    assert.deepEqual(await check(fakeRegistry(), small).run(entry(), {}), []);
    const steady = fakeTarballs({ [hex(1)]: summary([], 1_000_000), [hex(2)]: summary([], 1_400_000) });
    assert.deepEqual(await check(fakeRegistry(), steady).run(entry(), {}), []);
    const minor = fakeTarballs({ [hex(1)]: summary([], 1000), [hex(2)]: summary([], 900_000) });
    const versions = { '1.0.0': { dist: { integrity: sri(1) } }, '1.1.0': { dist: { integrity: sri(2) } } };
    const registry = {
      async packument() {
        return { found: true, versions, time: { '1.0.0': daysAgo(40), '1.1.0': daysAgo(10) } };
      },
    };
    assert.deepEqual(await check(registry, minor).run(entry('1.1.0'), {}), []);
  });

  it('AC-3 sends no download for an old release, a first release, or a version without sha512', async () => {
    const old = fakeTarballs({});
    assert.deepEqual(await check(fakeRegistry({ age: 400 }), old).run(entry(), {}), []);
    assert.equal(old.calls.length, 0);
    const first = fakeTarballs({});
    assert.deepEqual(await check(fakeRegistry({ previous: false }), first).run(entry(), {}), []);
    assert.equal(first.calls.length, 0);
    const sha1 = fakeTarballs({});
    const versions = { '1.0.0': { dist: { integrity: 'sha1-AAAA' } }, '1.0.1': { dist: { integrity: sri(2) } } };
    assert.deepEqual(await check(fakeRegistry({ versions }), sha1).run(entry(), {}), []);
    assert.equal(sha1.calls.length, 0);
  });

  it('uses the lockfile sha512 for the current version', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary(), [hex(9)]: summary(['child-process']) });
    const findings = await check(fakeRegistry(), tarballs).run(entry('1.0.1', { integrity: sri(9) }), {});
    assert.deepEqual(findings, [warn(20, 'child process use added since the previous release')]);
  });

  it('gives 1 info finding with the error kind when a tarball cannot be read', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: new TarballError('size', 'too big'), [hex(2)]: summary(['network']) });
    const findings = await check(fakeRegistry(), tarballs).run(entry(), {});
    assert.deepEqual(findings, [{ checkId: CHECK_ID, severity: 'info', points: 0, reason: `${FAILED_REASON} (size)` }]);
  });

  it('gives no finding for a hash mismatch, which the registry identity check reports', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary(), [hex(2)]: new TarballError('hash', 'no match') });
    assert.deepEqual(await check(fakeRegistry(), tarballs).run(entry(), {}), []);
  });

  it('skips other-host entries, missing versions, and registry failures', async () => {
    const tarballs = fakeTarballs({});
    const c = check(fakeRegistry(), tarballs);
    assert.deepEqual(await c.run(entry('1.0.1', { resolved: 'https://npm.example.test/widget/-/widget-1.0.1.tgz' }), {}), []);
    assert.deepEqual(await c.run(entry('9.9.9'), {}), []);
    const failing = check({ packument: async () => { throw new Error('down'); } }, tarballs);
    assert.deepEqual(await failing.run(entry(), {}), []);
    assert.equal(tarballs.calls.length, 0);
  });

  it('does nothing when the scan turns it off', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary(), [hex(2)]: summary(['obfuscation']) });
    const off = check(fakeRegistry(), tarballs, false);
    await off.prepare([entry()]);
    assert.deepEqual(await off.run(entry(), {}), []);
    assert.equal(tarballs.calls.length, 0);
  });

  it('downloads at most 4 tarballs at once in prepare, asks for each tarball it needs, and never throws', async () => {
    const versions = {};
    const summaries = {};
    for (let i = 0; i < 12; i++) {
      versions[`1.0.${i}`] = { dist: { integrity: sri(i + 1) } };
      summaries[hex(i + 1)] = summary();
    }
    const time = Object.fromEntries(Object.keys(versions).map((v, i) => [v, daysAgo(100 - i)]));
    const registry = { async packument() { return { found: true, versions, time }; } };
    const tarballs = fakeTarballs(summaries);
    const c = check(registry, tarballs);
    const entries = Object.keys(versions).map((v) => entry(v));
    await c.prepare(entries);
    assert.ok(tarballs.maxInFlight <= CAPABILITY_DIFF_CONCURRENCY, String(tarballs.maxInFlight));
    for (const e of entries) await c.run(e, {});
    // 11 entries have a previous release. The real client caches each tarball, so 12 unique tarballs download once.
    assert.equal(new Set(tarballs.calls).size, 12);
    assert.equal(tarballs.calls.length, 22);
    const broken = check({ packument: async () => { throw new Error('x'); } }, tarballs);
    await broken.prepare(entries);
  });
});

describe('REQ-049 capability rules: unscanned files', () => {
  it('adds no capability when the previous release holds a file over the scan cap', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary([], 5_000_180, 1), [hex(2)]: summary(['child-process', 'network'], 4_900_080) });
    assert.deepEqual(await check(fakeRegistry(), tarballs).run(entry(), {}), []);
  });

  it('still weighs a big patch when the previous release holds a file over the scan cap', async () => {
    const tarballs = fakeTarballs({ [hex(1)]: summary([], 150_000, 1), [hex(2)]: summary(['network'], 350_000) });
    assert.deepEqual(await check(fakeRegistry(), tarballs).run(entry(), {}), [warn(10, 'patch release grows its code by over half')]);
  });
});
