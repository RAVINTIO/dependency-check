// REGRESSION-CANDIDATE: covers the score cap and the block-wins decision rule, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_CHECKS,
  DEFAULT_WARN_THRESHOLD,
  decide,
  integrityMissing,
  prepareChecks,
  scorePackage,
} from '../lib/score.mjs';

/** @param {Partial<{ name: string, version: string, integrity: string }>} overrides */
function packageVersion(overrides = {}) {
  return { name: 'left-pad', version: '1.3.0', integrity: 'sha512-abc', ...overrides };
}

describe('req-003-decision-and-audit: checks and decision rule', () => {
  it('uses integrity-missing as the only default check and 20 as the warn threshold', () => {
    assert.equal(DEFAULT_WARN_THRESHOLD, 20);
    assert.deepEqual(DEFAULT_CHECKS, [integrityMissing]);
    assert.equal(integrityMissing.id, 'integrity-missing');
  });

  it('integrity-missing returns no finding when the lockfile entry has an integrity hash', () => {
    assert.deepEqual(integrityMissing.run(packageVersion()), []);
  });

  it('integrity-missing returns one warn finding worth 20 points when integrity is empty', () => {
    const expected = [
      {
        checkId: 'integrity-missing',
        severity: 'warn',
        points: 20,
        reason: 'lockfile entry has no integrity hash',
      },
    ];
    assert.deepEqual(integrityMissing.run(packageVersion({ integrity: '' })), expected);
    assert.deepEqual(integrityMissing.run(packageVersion({ integrity: undefined })), expected);
  });

  it('AC-1: allows a package version with integrity and warns on one without', async () => {
    const allowed = await scorePackage(packageVersion());
    assert.deepEqual(allowed, { score: 0, decision: 'allow', findings: [] });

    const warned = await scorePackage(packageVersion({ integrity: '' }));
    assert.equal(warned.score, 20);
    assert.equal(warned.decision, 'warn');
    assert.equal(warned.findings.length, 1);
    assert.equal(warned.findings[0].checkId, 'integrity-missing');
  });

  it('AC-2: a block finding worth 0 points decides block', async () => {
    const blocker = {
      id: 'known-malicious',
      run: () => [{ checkId: 'known-malicious', severity: 'block', points: 0, reason: 'listed as malicious' }],
    };
    const result = await scorePackage(packageVersion(), { checks: [blocker] });
    assert.equal(result.score, 0);
    assert.equal(result.decision, 'block');
  });

  it('caps the score at 100', () => {
    const findings = [
      { checkId: 'a', severity: 'warn', points: 70, reason: 'a' },
      { checkId: 'b', severity: 'warn', points: 60, reason: 'b' },
    ];
    assert.deepEqual(decide(findings, 20), { score: 100, decision: 'warn' });
  });

  it('decides warn at the threshold and allow below it', () => {
    const finding = { checkId: 'a', severity: 'info', points: 30, reason: 'a' };
    assert.deepEqual(decide([finding], 30), { score: 30, decision: 'warn' });
    assert.deepEqual(decide([finding], 31), { score: 30, decision: 'allow' });
    assert.deepEqual(decide([], 20), { score: 0, decision: 'allow' });
  });

  it('awaits each check in order with the context and concatenates the findings', async () => {
    /** @type {unknown[]} */
    const seen = [];
    const context = { registryUrl: 'https://registry.npmjs.org' };
    const first = {
      id: 'first',
      run: async (/** @type {unknown} */ pkg, /** @type {unknown} */ ctx) => {
        seen.push(['first', pkg, ctx]);
        return [{ checkId: 'first', severity: 'info', points: 5, reason: 'one' }];
      },
    };
    const second = {
      id: 'second',
      run: (/** @type {unknown} */ pkg, /** @type {unknown} */ ctx) => {
        seen.push(['second', pkg, ctx]);
        return [{ checkId: 'second', severity: 'info', points: 5, reason: 'two' }];
      },
    };
    const pkg = packageVersion();
    const result = await scorePackage(pkg, { checks: [first, second], warnThreshold: 10, context });
    assert.deepEqual(seen, [['first', pkg, context], ['second', pkg, context]]);
    assert.deepEqual(result.findings.map((f) => f.checkId), ['first', 'second']);
    assert.equal(result.score, 10);
    assert.equal(result.decision, 'warn');
  });
});

describe('req-007-advisory-reporting: prepareChecks', () => {
  it('awaits each defined prepare in order with the package versions and the context', async () => {
    /** @type {string[]} */
    const steps = [];
    const packages = [packageVersion(), packageVersion({ name: 'is-odd', version: '3.0.1' })];
    const context = { repo: 'acme/app' };
    const slow = {
      id: 'slow',
      run: () => [],
      async prepare(/** @type {unknown} */ seenPackages, /** @type {Record<string, unknown>} */ ctx) {
        assert.equal(seenPackages, packages);
        await new Promise((resolve) => setTimeout(resolve, 5));
        ctx.slow = 'ready';
        steps.push('slow');
      },
    };
    const fast = {
      id: 'fast',
      run: () => [],
      prepare(/** @type {unknown} */ seenPackages, /** @type {Record<string, unknown>} */ ctx) {
        steps.push(`fast saw ${ctx.slow}`);
      },
    };

    await prepareChecks([slow, integrityMissing, fast], packages, context);

    assert.deepEqual(steps, ['slow', 'fast saw ready']);
    assert.deepEqual(context, { repo: 'acme/app', slow: 'ready' });
  });
});
