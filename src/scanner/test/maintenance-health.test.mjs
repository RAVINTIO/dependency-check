import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { decide } from '../lib/score.mjs';

import {
  ARCHIVED_REASON,
  CHECK_ID,
  DEPRECATED_REASON,
  IDLE_REASON,
  SOLE_MAINTAINER_REASON,
  createMaintenanceHealthCheck,
} from '../lib/checks/maintenance-health.mjs';

const NOW = new Date('2026-12-13T00:00:00Z');
const daysAgo = (days) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

/** Builds a lockfile entry on the npm registry. */
function entry(name = 'widget', version = '1.0.0') {
  const file = name.split('/').pop();
  return { name, version, integrity: 'sha512-AA==', resolved: `https://registry.npmjs.org/${name}/-/${file}-${version}.tgz` };
}

/**
 * A fake registry with one packument per name.
 * @param {{ deprecated?: boolean, maintainers?: number | null, repository?: string | null, released?: number }} [options]
 */
function fakeRegistry({ deprecated = false, maintainers = 3, repository = 'git+https://github.com/Acme/Widget.git', released = 30 } = {}) {
  return {
    async packument() {
      return {
        found: true,
        versions: { '1.0.0': { dist: {}, provenance: false, repository, directory: null, deprecated } },
        time: { created: daysAgo(3000), modified: daysAgo(1), '1.0.0': daysAgo(released) },
        maintainers,
      };
    },
  };
}

/**
 * A fake deps.dev client.
 * @param {any} answer A project answer, or an Error to reject with.
 */
function fakeDepsDev(answer = { found: true, scorecard: { date: daysAgo(100), overall: 7, maintainedScore: 10, archived: false } }) {
  const calls = [];
  return {
    calls,
    async project(owner, repo) {
      calls.push(`${owner}/${repo}`);
      if (answer instanceof Error) throw answer;
      return answer;
    },
  };
}

const scorecard = (fields) => ({ found: true, scorecard: { date: daysAgo(100), overall: 7, maintainedScore: 10, archived: false, ...fields } });

function check(registry, depsdev) {
  return createMaintenanceHealthCheck({ registry, depsdev, now: () => NOW });
}

const warn = (points, reason) => ({ checkId: CHECK_ID, severity: 'warn', points, reason });

describe('REQ-043 maintenance rules', () => {
  it('exports the check id', () => {
    assert.equal(CHECK_ID, 'maintenance-health');
  });

  it('AC-1 warns on a deprecated version and an archived repo', async () => {
    const depsdev = fakeDepsDev(scorecard({ maintainedScore: 0, archived: true }));
    const findings = await check(fakeRegistry({ deprecated: true }), depsdev).run(entry(), {});
    assert.deepEqual(findings, [warn(30, DEPRECATED_REASON), warn(30, ARCHIVED_REASON)]);
    assert.deepEqual(depsdev.calls, ['acme/widget']);
  });

  it('AC-2 adds small weights for one maintainer, a low Scorecard, and an idle repo with an old release', async () => {
    const depsdev = fakeDepsDev(scorecard({ overall: 2.6, maintainedScore: 0 }));
    const findings = await check(fakeRegistry({ maintainers: 1, released: 800 }), depsdev).run(entry(), {});
    assert.deepEqual(findings, [
      warn(5, IDLE_REASON),
      warn(5, SOLE_MAINTAINER_REASON),
      warn(5, 'OpenSSF Scorecard 2.6 of 10, below 3'),
    ]);
  });

  it('AC-3 ignores an idle repo with a recent release, and a Scorecard over 365 days old', async () => {
    const recent = await check(fakeRegistry({ released: 30 }), fakeDepsDev(scorecard({ maintainedScore: 0 }))).run(entry(), {});
    assert.deepEqual(recent, []);
    const stale = fakeDepsDev(scorecard({ date: daysAgo(400), overall: 1, maintainedScore: 0, archived: true }));
    assert.deepEqual(await check(fakeRegistry({ released: 900 }), stale).run(entry(), {}), []);
  });

  it('counts the newest release of the package, not of this version', async () => {
    const registry = {
      async packument() {
        return {
          found: true,
          versions: { '1.0.0': { dist: {}, repository: 'acme/widget', deprecated: false } },
          time: { created: daysAgo(3000), modified: daysAgo(1), '1.0.0': daysAgo(2000), '2.0.0': daysAgo(100) },
          maintainers: 2,
        };
      },
    };
    const findings = await check(registry, fakeDepsDev(scorecard({ maintainedScore: 0 }))).run(entry(), {});
    assert.deepEqual(findings, []);
  });

  it('gives no Scorecard finding for an unknown repo, a missing Scorecard, or a host other than GitHub', async () => {
    assert.deepEqual(await check(fakeRegistry(), fakeDepsDev({ found: false })).run(entry(), {}), []);
    assert.deepEqual(await check(fakeRegistry(), fakeDepsDev({ found: true, scorecard: null })).run(entry(), {}), []);
    const gitlab = fakeDepsDev();
    const registry = fakeRegistry({ repository: 'https://gitlab.com/acme/widget', maintainers: 1 });
    assert.deepEqual(await check(registry, gitlab).run(entry(), {}), [warn(5, SOLE_MAINTAINER_REASON)]);
    assert.equal(gitlab.calls.length, 0);
  });

  it('ignores a null Scorecard field and a null maintainer count', async () => {
    const depsdev = fakeDepsDev(scorecard({ overall: null, maintainedScore: null, date: null }));
    assert.deepEqual(await check(fakeRegistry({ maintainers: null, released: 900 }), depsdev).run(entry(), {}), []);
  });

  it('gives one info finding with the error kind when deps.dev fails, and keeps the registry findings', async () => {
    const failure = Object.assign(new Error('down'), { kind: 'status' });
    const findings = await check(fakeRegistry({ deprecated: true }), fakeDepsDev(failure)).run(entry(), {});
    assert.deepEqual(findings, [
      warn(30, DEPRECATED_REASON),
      { checkId: CHECK_ID, severity: 'info', points: 0, reason: 'maintenance lookup failed (status)' },
    ]);
  });

  it('skips other-host entries and versions the registry lacks', async () => {
    const depsdev = fakeDepsDev();
    const other = { ...entry(), resolved: 'https://npm.corp.example/widget/-/widget-1.0.0.tgz' };
    assert.deepEqual(await check(fakeRegistry({ deprecated: true }), depsdev).run(other, {}), []);
    assert.deepEqual(await check(fakeRegistry({ deprecated: true }), depsdev).run(entry('widget', '9.9.9'), {}), []);
    assert.equal(depsdev.calls.length, 0);
  });

  it('gives no finding when the registry lookup fails', async () => {
    const registry = { packument: async () => { throw new Error('down'); } };
    assert.deepEqual(await check(registry, fakeDepsDev()).run(entry(), {}), []);
  });

  it('reads each repo once in prepare, with at most 8 calls in flight, and never throws', async () => {
    let inFlight = 0;
    let peak = 0;
    const calls = [];
    const depsdev = {
      async project(owner, repo) {
        calls.push(`${owner}/${repo}`);
        inFlight += 1;
        peak = Math.max(peak, inFlight);
        await new Promise((resolve) => setTimeout(resolve, 2));
        inFlight -= 1;
        if (repo === 'repo-3') throw new Error('boom');
        return scorecard({});
      },
    };
    const registry = {
      async packument(name) {
        return {
          found: true,
          versions: { '1.0.0': { dist: {}, repository: `acme/repo-${name.split('-')[1] % 20}`, deprecated: false } },
          time: { '1.0.0': daysAgo(10) },
          maintainers: 2,
        };
      },
    };
    const maintenance = check(registry, depsdev);
    const packages = Array.from({ length: 40 }, (_, i) => entry(`pkg-${i}`));
    await maintenance.prepare(packages, {});
    for (const pkg of packages) await maintenance.run(pkg, {});
    assert.ok(peak <= 8, `peak ${peak}`);
    assert.equal(new Set(calls).size, 20);
  });

  it('never quotes deprecation text, as the registry cache keeps a boolean', () => {
    assert.ok(!/\$\{|deprecated:/.test(DEPRECATED_REASON));
  });
});

describe('REQ-043 maintenance rules: review and live probe fixes', () => {
  it('keeps the weak signals together under the warn threshold', async () => {
    const depsdev = fakeDepsDev(scorecard({ overall: 1.5, maintainedScore: 0 }));
    const findings = await check(fakeRegistry({ maintainers: 1, released: 2000 }), depsdev).run(entry(), {});
    assert.equal(findings.length, 3);
    assert.equal(decide(findings).decision, 'allow');
  });

  it('compares the rounded Scorecard, so 2.96 adds nothing', async () => {
    const findings = await check(fakeRegistry(), fakeDepsDev(scorecard({ overall: 2.96 }))).run(entry(), {});
    assert.deepEqual(findings, []);
  });

  it('ignores a negative, inconclusive Scorecard', async () => {
    const findings = await check(fakeRegistry(), fakeDepsDev(scorecard({ overall: -1 }))).run(entry(), {});
    assert.deepEqual(findings, []);
  });

  it('ignores a Scorecard dated in the future', async () => {
    const future = new Date(NOW.getTime() + 10 * 86_400_000).toISOString();
    const depsdev = fakeDepsDev(scorecard({ date: future, overall: 1, archived: true, maintainedScore: 0 }));
    assert.deepEqual(await check(fakeRegistry(), depsdev).run(entry(), {}), []);
  });

  it('skips a release date in the future when it finds the newest release', async () => {
    const registry = {
      async packument() {
        return {
          found: true,
          versions: { '1.0.0': { dist: {}, repository: 'acme/widget', deprecated: false } },
          time: { '1.0.0': daysAgo(2000), '9.9.9': '2999-01-01T00:00:00Z' },
          maintainers: 2,
        };
      },
    };
    const findings = await check(registry, fakeDepsDev(scorecard({ maintainedScore: 0 }))).run(entry(), {});
    assert.deepEqual(findings, [warn(5, IDLE_REASON)]);
  });
});
