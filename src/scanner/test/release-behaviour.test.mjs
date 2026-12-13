import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { decide } from '../lib/score.mjs';
import {
  CHECK_ID,
  NEW_PUBLISHER_REASON,
  SCRIPT_ADDED_REASON,
  SCRIPT_CHANGED_REASON,
  SIZE_JUMP_REASON,
  createReleaseBehaviourCheck,
  previousRelease,
} from '../lib/checks/release-behaviour.mjs';

const NOW = new Date('2026-12-13T00:00:00Z');
const DIGEST_A = 'a'.repeat(64);
const DIGEST_B = 'b'.repeat(64);

/** A slim version with no install script, publisher alice, 1,000 bytes, and no dependencies. */
const slim = (fields = {}) => ({
  dist: {},
  provenance: false,
  repository: null,
  directory: null,
  deprecated: false,
  installScripts: null,
  publisher: 'alice',
  unpackedSize: 1000,
  dependencies: [],
  ...fields,
});

/**
 * A fake registry with one packument. Versions publish a day apart, in key order.
 * @param {Record<string, object>} versions
 * @param {Record<string, string>} [time]
 */
function fakeRegistry(versions, time) {
  const calls = [];
  const dates = time ?? Object.fromEntries(Object.keys(versions).map((v, i) => [v, new Date(Date.UTC(2026, 0, 1 + i)).toISOString()]));
  return {
    calls,
    async packument(name) {
      calls.push(name);
      return { found: true, versions, time: { created: '2025-12-31T00:00:00Z', modified: '2026-12-01T00:00:00Z', ...dates }, maintainers: 2 };
    },
  };
}

const entry = (version, name = 'widget') => ({
  name,
  version,
  integrity: 'sha512-AA==',
  resolved: `https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`,
});

const warn = (points, reason) => ({ checkId: CHECK_ID, severity: 'warn', points, reason });
const run = (versions, version, time) =>
  createReleaseBehaviourCheck({ registry: fakeRegistry(versions, time), now: () => NOW }).run(entry(version), {});

describe('REQ-046 release rules', () => {
  it('exports the check id', () => {
    assert.equal(CHECK_ID, 'release-behaviour');
  });

  it('AC-1 warns with 40 points when a release adds an install script', async () => {
    const findings = await run({ '1.0.0': slim(), '1.0.1': slim({ installScripts: DIGEST_A }) }, '1.0.1');
    assert.deepEqual(findings, [warn(40, SCRIPT_ADDED_REASON)]);
    assert.equal(decide(findings).decision, 'warn');
  });

  it('AC-2 adds 10 points for each weak sign, in rule order', async () => {
    const versions = {
      '1.0.0': slim({ installScripts: DIGEST_A, dependencies: ['a'] }),
      '1.0.1': slim({ installScripts: DIGEST_B, publisher: 'mallory', unpackedSize: 2_000_000, dependencies: ['a', 'b'] }),
    };
    assert.deepEqual(await run(versions, '1.0.1'), [
      warn(10, SCRIPT_CHANGED_REASON),
      warn(10, NEW_PUBLISHER_REASON),
      warn(10, 'patch release adds 1 dependency: b'),
      warn(10, SIZE_JUMP_REASON),
    ]);
  });

  it('keeps each weak sign alone under the warn threshold', async () => {
    const cases = [
      { installScripts: DIGEST_B },
      { publisher: 'mallory' },
      { dependencies: ['b'] },
      { unpackedSize: 2_000_000 },
    ];
    for (const fields of cases) {
      const findings = await run({ '1.0.0': slim({ installScripts: fields.installScripts ? DIGEST_A : null }), '1.0.1': slim(fields) }, '1.0.1');
      assert.equal(findings.length, 1, JSON.stringify(fields));
      assert.equal(decide(findings).decision, 'allow', JSON.stringify(fields));
    }
  });

  it('warns on a first-time publisher who adds a patch dependency, as in event-stream', async () => {
    const versions = { '3.3.5': slim(), '3.3.6': slim({ publisher: 'right9ctrl', dependencies: ['flatmap-stream'] }) };
    const findings = await run(versions, '3.3.6');
    assert.equal(decide(findings).decision, 'warn');
  });

  it('AC-3 gives no finding for a first release', async () => {
    assert.deepEqual(await run({ '1.0.0': slim({ installScripts: DIGEST_A, publisher: 'x' }) }, '1.0.0'), []);
  });

  it('AC-3 skips prereleases when it finds the previous release of a stable version', async () => {
    const versions = { '1.0.0-beta.1': slim(), '1.0.0': slim({ installScripts: DIGEST_A, publisher: 'bob' }) };
    assert.deepEqual(await run(versions, '1.0.0'), []);
  });

  it('compares a prerelease with the highest lower version, prereleases included', () => {
    const versions = { '1.0.0': slim(), '2.0.0-alpha.1': slim(), '2.0.0-alpha.2': slim() };
    assert.equal(previousRelease(versions, '2.0.0-alpha.2'), '2.0.0-alpha.1');
    assert.equal(previousRelease(versions, '2.0.0-alpha.1'), '1.0.0');
  });

  it('picks the previous release by semver order, not by key or date order', () => {
    const versions = { '2.0.0': slim(), '1.9.0': slim(), '1.10.0': slim(), '1.10.1': slim(), 'junk': slim(), '1.10.2+build.5': slim() };
    assert.equal(previousRelease(versions, '1.10.1'), '1.10.0');
    assert.equal(previousRelease(versions, '2.0.0'), '1.10.2+build.5');
    assert.equal(previousRelease(versions, '1.9.0'), null);
    assert.equal(previousRelease(versions, 'junk'), null);
  });

  it('counts only a dependency added within the same major and minor', async () => {
    const minor = await run({ '1.0.0': slim(), '1.1.0': slim({ dependencies: ['b'] }) }, '1.1.0');
    assert.deepEqual(minor, []);
  });

  it('names up to 3 checked dependency names and counts the rest', async () => {
    const added = ['a', 'b', '@scope/c', 'd', 'Bad Name', '[x](http://e)'];
    const findings = await run({ '1.0.0': slim(), '1.0.1': slim({ dependencies: added }) }, '1.0.1');
    assert.deepEqual(findings, [warn(10, 'patch release adds 6 dependencies: a, b, @scope/c, and 3 more')]);
  });

  it('counts dependencies without names when no new name passes the npm pattern', async () => {
    const findings = await run({ '1.0.0': slim(), '1.0.1': slim({ dependencies: ['<b>', 'a b'] }) }, '1.0.1');
    assert.deepEqual(findings, [warn(10, 'patch release adds 2 dependencies')]);
  });

  it('treats a publisher of an earlier release on another line as known', async () => {
    const versions = { '1.0.0': slim({ publisher: 'bob' }), '2.0.0': slim({ publisher: 'alice' }), '2.0.1': slim({ publisher: 'bob' }) };
    assert.deepEqual(await run(versions, '2.0.1'), []);
  });

  it('counts only publishers with an earlier publish date', async () => {
    const versions = { '1.0.0': slim(), '1.0.1': slim({ publisher: 'bob' }), '1.0.2': slim({ publisher: 'bob' }) };
    const time = { '1.0.0': '2026-01-01T00:00:00Z', '1.0.1': '2026-03-01T00:00:00Z', '1.0.2': '2026-02-01T00:00:00Z' };
    // 1.0.2 came out before 1.0.1, so bob had no earlier release.
    assert.deepEqual(await run(versions, '1.0.2', time), [warn(10, NEW_PUBLISHER_REASON)]);
  });

  it('treats GitHub Actions with provenance as a known publisher', async () => {
    const trusted = await run({ '1.0.0': slim(), '1.0.1': slim({ publisher: 'GitHub Actions', provenance: true }) }, '1.0.1');
    assert.deepEqual(trusted, []);
    const bare = await run({ '1.0.0': slim(), '1.0.1': slim({ publisher: 'GitHub Actions' }) }, '1.0.1');
    assert.deepEqual(bare, [warn(10, NEW_PUBLISHER_REASON)]);
  });

  it('gives no finding for a rule whose data is missing on either side', async () => {
    const versions = {
      '1.0.0': slim({ publisher: null, unpackedSize: null }),
      '1.0.1': slim({ publisher: 'bob', unpackedSize: 9_000_000 }),
    };
    assert.deepEqual(await run(versions, '1.0.1'), []);
    const noTime = await run({ '1.0.0': slim(), '1.0.1': slim({ publisher: 'bob' }) }, '1.0.1', { '1.0.0': '2026-01-01T00:00:00Z' });
    assert.deepEqual(noTime, []);
  });

  it('needs both a 5-times jump and over 1,000,000 bytes of growth', async () => {
    const small = await run({ '1.0.0': slim({ unpackedSize: 1000 }), '1.0.1': slim({ unpackedSize: 900_000 }) }, '1.0.1');
    assert.deepEqual(small, []);
    const steady = await run({ '1.0.0': slim({ unpackedSize: 4_000_000 }), '1.0.1': slim({ unpackedSize: 6_000_000 }) }, '1.0.1');
    assert.deepEqual(steady, []);
    const zero = await run({ '1.0.0': slim({ unpackedSize: 0 }), '1.0.1': slim({ unpackedSize: 2_000_000 }) }, '1.0.1');
    assert.deepEqual(zero, [warn(10, SIZE_JUMP_REASON)]);
  });

  it('gives no finding for a removed install script', async () => {
    assert.deepEqual(await run({ '1.0.0': slim({ installScripts: DIGEST_A }), '1.0.1': slim() }, '1.0.1'), []);
  });

  it('skips other-host entries, missing versions, and registry failures', async () => {
    const registry = fakeRegistry({ '1.0.0': slim(), '1.0.1': slim({ installScripts: DIGEST_A }) });
    const check = createReleaseBehaviourCheck({ registry, now: () => NOW });
    assert.deepEqual(await check.run({ ...entry('1.0.1'), resolved: 'https://npm.example.test/widget/-/widget-1.0.1.tgz' }, {}), []);
    assert.deepEqual(await check.run(entry('9.9.9'), {}), []);
    const failing = createReleaseBehaviourCheck({ registry: { packument: async () => { throw new Error('down'); } } });
    assert.deepEqual(await failing.run(entry('1.0.1'), {}), []);
    const missing = createReleaseBehaviourCheck({ registry: { packument: async () => ({ found: false }) } });
    assert.deepEqual(await missing.run(entry('1.0.1'), {}), []);
  });

  it('ignores prototype keys in the versions map', async () => {
    const versions = JSON.parse('{"__proto__": {"installScripts": null}, "1.0.0": {}, "1.0.1": {}}');
    versions['1.0.0'] = slim();
    versions['1.0.1'] = slim({ installScripts: DIGEST_A });
    assert.deepEqual(await run(versions, '1.0.1'), [warn(40, SCRIPT_ADDED_REASON)]);
  });

  it('counts the weak signs only for a version published in the last 365 days', async () => {
    const versions = {
      '1.0.0': slim({ installScripts: DIGEST_A }),
      '1.0.1': slim({ installScripts: DIGEST_B, publisher: 'mallory', dependencies: ['b'], unpackedSize: 9_000_000 }),
    };
    const old = { '1.0.0': '2020-01-01T00:00:00Z', '1.0.1': '2025-12-01T00:00:00Z' };
    assert.deepEqual(await run(versions, '1.0.1', old), []);
    const fresh = { '1.0.0': '2020-01-01T00:00:00Z', '1.0.1': '2026-12-01T00:00:00Z' };
    assert.equal((await run(versions, '1.0.1', fresh)).length, 4);
  });

  it('counts an added install script at any age', async () => {
    const versions = { '1.0.0': slim(), '1.0.1': slim({ installScripts: DIGEST_A }) };
    const old = { '1.0.0': '2015-01-01T00:00:00Z', '1.0.1': '2016-01-01T00:00:00Z' };
    assert.deepEqual(await run(versions, '1.0.1', old), [warn(40, SCRIPT_ADDED_REASON)]);
  });

  it('gives no weak sign for a version with no publish date, or one dated in the future', async () => {
    const versions = { '1.0.0': slim(), '1.0.1': slim({ dependencies: ['b'] }) };
    assert.deepEqual(await run(versions, '1.0.1', { '1.0.0': '2026-01-01T00:00:00Z' }), []);
    assert.deepEqual(await run(versions, '1.0.1', { '1.0.0': '2026-01-01T00:00:00Z', '1.0.1': '2027-06-01T00:00:00Z' }), []);
  });
});

describe('REQ-046 release rules: review fixes', () => {
  it('counts a release with the same publish time as earlier for the publisher rule', async () => {
    const versions = { '1.0.0': slim({ publisher: 'a' }), '1.0.1': slim({ publisher: 'b' }), '1.0.2': slim({ publisher: 'b' }) };
    const time = { '1.0.0': '2026-06-01T00:00:00Z', '1.0.1': '2026-07-01T00:00:00Z', '1.0.2': '2026-07-01T00:00:00Z' };
    const findings = await run(versions, '1.0.2', time);
    assert.ok(!findings.some((f) => f.reason === NEW_PUBLISHER_REASON));
  });

  it('compares the patch line by number, so leading zeros match', async () => {
    const findings = await run({ '1.02.0': slim(), '1.2.1': slim({ dependencies: ['evil'] }) }, '1.2.1');
    assert.deepEqual(findings, [warn(10, 'patch release adds 1 dependency: evil')]);
  });
});
