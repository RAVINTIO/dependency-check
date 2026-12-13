import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  CHECK_ID,
  NEW_PACKAGE_DAYS,
  NEW_VERSION_DAYS,
  REGISTRY_CONCURRENCY,
  REGISTRY_HOSTS,
  createRegistryIdentityCheck,
  identityFindings,
  skipReason,
} from '../lib/checks/registry-identity.mjs';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW_MS = Date.parse('2026-12-12T12:00:00Z');
const OLD = '2020-01-01T00:00:00Z';

const SHA512_A = `sha512-${Buffer.alloc(64, 1).toString('base64')}`;
const SHA512_B = `sha512-${Buffer.alloc(64, 2).toString('base64')}`;
const SHASUM_HEX = 'ab'.repeat(20);
const SHA1_SRI = `sha1-${Buffer.from(SHASUM_HEX, 'hex').toString('base64')}`;

/** Returns an ISO date the given number of days before the scan time. */
function daysAgo(days) {
  return new Date(NOW_MS - days * DAY_MS).toISOString();
}

/** Builds a lockfile entry for `pkg@1.0.0` on the npm registry. */
function entry(overrides = {}) {
  return {
    name: 'pkg',
    version: '1.0.0',
    integrity: SHA512_A,
    resolved: 'https://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz',
    ...overrides,
  };
}

/** Builds a packument that lists one version with the given dist fields. */
function packument({ version = '1.0.0', dist = { integrity: SHA512_A }, time } = {}) {
  return {
    found: true,
    versions: { [version]: { dist } },
    time: time ?? { created: OLD, [version]: OLD },
  };
}

/** Builds a fake client that records each call. */
function fakeClient(answer = async () => packument()) {
  const calls = [];
  return {
    calls,
    async packument(name) {
      calls.push(name);
      return answer(name);
    },
  };
}

const reasons = (findings) => findings.map((f) => f.reason);

describe('REQ-026 identity rules', () => {
  it('exports the constants', () => {
    assert.equal(CHECK_ID, 'registry-identity');
    assert.equal(NEW_VERSION_DAYS, 7);
    assert.equal(NEW_PACKAGE_DAYS, 30);
    assert.deepEqual(REGISTRY_HOSTS, ['registry.npmjs.org', 'registry.yarnpkg.com']);
    assert.equal(REGISTRY_CONCURRENCY, 8);
  });

  it('gives nothing for a matching entry', () => {
    assert.deepEqual(identityFindings(entry(), packument(), NOW_MS), []);
  });

  it('blocks a package the registry lacks', () => {
    assert.deepEqual(identityFindings(entry(), { found: false }, NOW_MS), [
      { checkId: CHECK_ID, severity: 'block', points: 80, reason: 'package not found in the npm registry' },
    ]);
  });

  it('blocks a packument with no versions', () => {
    const findings = identityFindings(entry(), { found: true, versions: {}, time: {} }, NOW_MS);
    assert.deepEqual(findings, [
      { checkId: CHECK_ID, severity: 'block', points: 80, reason: 'package has no versions in the npm registry' },
    ]);
  });

  it('blocks a version the packument does not list', () => {
    const findings = identityFindings(entry(), packument({ version: '2.0.0' }), NOW_MS);
    assert.deepEqual(findings, [
      { checkId: CHECK_ID, severity: 'block', points: 80, reason: 'version 1.0.0 not found in the npm registry' },
    ]);
  });

  it('blocks a version named constructor that the packument lacks', () => {
    const pkg = entry({ version: 'constructor', resolved: null });
    const findings = identityFindings(pkg, packument(), NOW_MS);
    assert.deepEqual(reasons(findings), ['version constructor not found in the npm registry']);
    assert.equal(findings[0].severity, 'block');
  });

  it('blocks a sha512 digest that differs from the registry with 100 points', () => {
    const findings = identityFindings(entry({ integrity: SHA512_B }), packument(), NOW_MS);
    assert.deepEqual(findings, [
      { checkId: CHECK_ID, severity: 'block', points: 100, reason: 'lockfile sha512 hash differs from the npm registry' },
    ]);
  });

  it('accepts a lockfile sha1 that matches the registry shasum', () => {
    const doc = packument({ dist: { shasum: SHASUM_HEX } });
    assert.deepEqual(identityFindings(entry({ integrity: SHA1_SRI }), doc, NOW_MS), []);
  });

  it('blocks a lockfile sha1 that differs from the registry shasum', () => {
    const doc = packument({ dist: { shasum: 'cd'.repeat(20) } });
    const findings = identityFindings(entry({ integrity: SHA1_SRI }), doc, NOW_MS);
    assert.deepEqual(reasons(findings), ['lockfile sha1 hash differs from the npm registry']);
    assert.equal(findings[0].points, 100);
  });

  it('gives an info finding when no hash algorithm is shared', () => {
    const doc = packument({ dist: { shasum: SHASUM_HEX } });
    assert.deepEqual(identityFindings(entry(), doc, NOW_MS), [
      { checkId: CHECK_ID, severity: 'info', points: 0, reason: 'no hash algorithm shared with the npm registry' },
    ]);
  });

  it('gives no hash finding when the lockfile has no integrity', () => {
    assert.deepEqual(identityFindings(entry({ integrity: null }), packument(), NOW_MS), []);
  });

  it('blocks a resolved URL that names another package', () => {
    const pkg = entry({ resolved: 'https://registry.npmjs.org/evil/-/evil-1.0.0.tgz' });
    const findings = identityFindings(pkg, packument(), NOW_MS);
    assert.deepEqual(findings, [
      {
        checkId: CHECK_ID,
        severity: 'block',
        points: 80,
        reason: 'resolved URL names another package or version than the lockfile entry',
      },
    ]);
  });

  it('accepts a scoped tarball URL in both slash forms', () => {
    for (const resolved of [
      'https://registry.npmjs.org/@s/b/-/b-1.0.0.tgz',
      'https://registry.npmjs.org/@s%2fb/-/b-1.0.0.tgz',
      'https://registry.yarnpkg.com/@s%2Fb/-/b-1.0.0.tgz',
    ]) {
      const pkg = entry({ name: '@s/b', resolved });
      assert.deepEqual(identityFindings(pkg, packument(), NOW_MS), [], resolved);
    }
  });

  it('blocks a resolved URL with a query', () => {
    const pkg = entry({ resolved: 'https://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz?x=1' });
    assert.deepEqual(reasons(identityFindings(pkg, packument(), NOW_MS)), [
      'resolved URL names another package or version than the lockfile entry',
    ]);
  });

  it('warns on a plain HTTP resolved URL', () => {
    const pkg = entry({ resolved: 'http://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz' });
    assert.deepEqual(identityFindings(pkg, packument(), NOW_MS), [
      { checkId: CHECK_ID, severity: 'warn', points: 20, reason: 'resolved URL uses plain HTTP' },
    ]);
  });

  it('skips git, file:, bundled, and Yarn 2+ entries with no client call (REQ-071 AC-2)', async () => {
    const client = fakeClient();
    const check = createRegistryIdentityCheck({ client, now: () => new Date(NOW_MS) });
    const cases = [
      [entry({ resolved: 'git+ssh://git@github.com/a/b.git#abc' }), 'git'],
      [entry({ resolved: 'file:../local' }), 'file:'],
      [entry({ inBundle: true }), 'bundled'],
      [entry({ resolved: 'left-pad@npm:1.3.0', integrity: null }), 'Yarn 2+'],
    ];
    for (const [pkg, source] of cases) {
      assert.deepEqual(await check.run(pkg, {}), [
        {
          checkId: CHECK_ID,
          severity: 'info',
          points: 0,
          reason: `${source} entry: identity not checked against the npm registry`,
        },
      ]);
    }
    await check.prepare(cases.map(([pkg]) => pkg), {});
    assert.deepEqual(client.calls, []);
  });

  it('skips an entry on another host with no client call', async () => {
    const client = fakeClient();
    const check = createRegistryIdentityCheck({ client });
    const pkg = entry({ resolved: 'https://npm.example.com/pkg/-/pkg-1.0.0.tgz' });
    await check.prepare([pkg], {});
    assert.deepEqual(await check.run(pkg, {}), [
      { checkId: CHECK_ID, severity: 'info', points: 0, reason: 'resolved from another registry host: identity not checked' },
    ]);
    assert.deepEqual(client.calls, []);
  });

  it('skips an unparseable resolved value or a registry host with a port', () => {
    for (const resolved of ['not a url', 'ftp://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz', 'https://registry.npmjs.org:8443/pkg/-/pkg-1.0.0.tgz']) {
      assert.equal(skipReason(entry({ resolved })), 'resolved from another registry host: identity not checked', resolved);
    }
  });


  it('gives an info finding with the message when the client rejects', async () => {
    const client = fakeClient(async () => {
      throw new Error('registry answered 503');
    });
    const check = createRegistryIdentityCheck({ client });
    assert.deepEqual(await check.run(entry(), {}), [
      { checkId: CHECK_ID, severity: 'info', points: 0, reason: 'npm registry lookup failed: registry answered 503' },
    ]);
  });

  it('caps prepare calls in flight at 8 and dedupes names', async () => {
    let inFlight = 0;
    let peak = 0;
    const client = fakeClient(async () => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight -= 1;
      return packument();
    });
    const check = createRegistryIdentityCheck({ client });
    const names = Array.from({ length: 20 }, (_, i) => `p${i}`);
    const tarball = (/** @type {string} */ name, /** @type {string} */ version) =>
      `https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`;
    const packages = names.flatMap((name) => [
      entry({ name, resolved: tarball(name, '1.0.0') }),
      entry({ name, version: '2.0.0', resolved: tarball(name, '2.0.0') }),
    ]);
    await check.prepare(packages, {});
    assert.equal(peak, 8);
    assert.deepEqual([...client.calls].sort(), [...names].sort());
  });

  it('never throws from prepare when the client rejects', async () => {
    const client = fakeClient(async () => {
      throw new Error('down');
    });
    const check = createRegistryIdentityCheck({ client });
    await assert.doesNotReject(check.prepare([entry()], {}));
  });
});

describe('REQ-027 age rules', () => {
  const aged = ({ version = OLD, created = OLD }) => packument({ time: { created, '1.0.0': version } });

  it('warns on a version published 2 days ago', () => {
    assert.deepEqual(identityFindings(entry(), aged({ version: daysAgo(2) }), NOW_MS), [
      { checkId: CHECK_ID, severity: 'warn', points: 20, reason: 'version published 2 days ago, under 7' },
    ]);
  });

  it('uses the singular day for 1 day', () => {
    assert.deepEqual(reasons(identityFindings(entry(), aged({ version: daysAgo(1.5) }), NOW_MS)), [
      'version published 1 day ago, under 7',
    ]);
  });

  it('warns on a package created 10 days ago', () => {
    assert.deepEqual(identityFindings(entry(), aged({ created: daysAgo(10) }), NOW_MS), [
      { checkId: CHECK_ID, severity: 'warn', points: 20, reason: 'package first published 10 days ago, under 30' },
    ]);
  });

  it('counts a future date as 0 days', () => {
    const future = new Date(NOW_MS + 3 * DAY_MS).toISOString();
    assert.deepEqual(reasons(identityFindings(entry(), aged({ version: future }), NOW_MS)), [
      'version published 0 days ago, under 7',
    ]);
  });

  it('gives no finding for a bad date', () => {
    assert.deepEqual(identityFindings(entry(), aged({ version: 'not a date', created: 'nope' }), NOW_MS), []);
  });

  it('uses the injected clock in run', async () => {
    const client = fakeClient(async () => aged({ version: daysAgo(3) }));
    const check = createRegistryIdentityCheck({ client, now: () => new Date(NOW_MS) });
    assert.deepEqual(reasons(await check.run(entry(), {})), ['version published 3 days ago, under 7']);
  });
});

describe('REQ-026 identity rules review fixes', () => {
  it('blocks when copies of one version carry different hashes or URLs, even with no registry call', async () => {
    const client = fakeClient();
    const check = createRegistryIdentityCheck({ client, now: () => new Date(NOW_MS) });

    const findings = await check.run(entry({ copiesDiffer: true }), {});

    assert.ok(findings.some((f) => f.severity === 'block' && f.points === 100 && /copies/.test(f.reason)));
    const skipped = await check.run(entry({ copiesDiffer: true, resolved: 'https://npm.example.com/pkg/-/pkg-1.0.0.tgz' }), {});
    assert.ok(skipped.some((f) => f.severity === 'block' && /copies/.test(f.reason)));
  });

  it('skips an entry with no resolved URL, so a private name never reaches the public registry', async () => {
    const client = fakeClient();
    const check = createRegistryIdentityCheck({ client, now: () => new Date(NOW_MS) });
    const pkg = entry({ name: 'priv', resolved: null });

    await check.prepare([pkg], {});
    const findings = await check.run(pkg, {});

    assert.equal(client.calls.length, 0);
    assert.deepEqual(findings.map((f) => [f.severity, f.points]), [['info', 0]]);
    assert.match(findings[0].reason, /no resolved URL/);
  });

  it('treats a trailing dot on the registry host as the registry host', () => {
    assert.equal(skipReason(entry({ resolved: 'https://registry.npmjs.org./pkg/-/pkg-1.0.0.tgz' })), null);
  });

  it('gives a scoped name that the registry does not know an info finding, as it may be private', () => {
    const findings = identityFindings(entry({ name: '@corp/x', resolved: 'https://registry.npmjs.org/@corp/x/-/x-1.0.0.tgz' }), { found: false }, NOW_MS);

    assert.deepEqual(findings.map((f) => [f.severity, f.points]), [['info', 0]]);
    assert.match(findings[0].reason, /private or missing/);
  });

  it('decodes percent codes in the tarball path before it compares', () => {
    const pkg = entry({ name: 'a~b', resolved: 'https://registry.npmjs.org/a%7Eb/-/a%7Eb-1.0.0.tgz' });

    assert.deepEqual(reasons(identityFindings(pkg, packument(), NOW_MS)), []);
  });
});

describe('REQ-026 identity rules: extra lockfile digest', () => {
  it('blocks a lockfile that adds a sha512 digest the registry lacks', () => {
    const pkg = entry({ integrity: `${SHA512_A} ${SHA512_B}` });

    assert.deepEqual(reasons(identityFindings(pkg, packument(), NOW_MS)), ['lockfile sha512 hash differs from the npm registry']);
  });
});
