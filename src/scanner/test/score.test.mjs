// REGRESSION-CANDIDATE: covers the score cap and the block-wins decision rule, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_CHECKS,
  DEFAULT_WARN_THRESHOLD,
  decide,
  integrityMissing,
  notAssessed,
  prepareChecks,
  unhashedSource,
  scorePackage,
} from '../lib/score.mjs';

/** @param {Partial<{ name: string, version: string, integrity: string }>} overrides */
function packageVersion(overrides = {}) {
  return { name: 'left-pad', version: '1.3.0', integrity: 'sha512-abc', ...overrides };
}

describe('req-003-decision-and-audit: checks and decision rule', () => {
  it('uses integrity-missing and the not-assessed mark as the default checks and 20 as the warn threshold', () => {
    assert.equal(DEFAULT_WARN_THRESHOLD, 20);
    assert.deepEqual(DEFAULT_CHECKS, [integrityMissing, notAssessed]);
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
  it('starts each defined prepare at once with the package versions and the shared context (ADR-0083)', async () => {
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
        assert.equal(seenPackages, packages);
        assert.equal(ctx, context);
        steps.push('fast');
      },
    };

    await prepareChecks([slow, integrityMissing, fast], packages, context);

    assert.deepEqual(steps, ['fast', 'slow']);
    assert.deepEqual(context, { repo: 'acme/app', slow: 'ready' });
  });
});

/**
 * Builds one finding.
 * @param {unknown} points
 * @param {string} [severity]
 */
function finding(points, severity = 'warn') {
  return /** @type {any} */ ({ checkId: 'x', severity, points, reason: 'r' });
}

describe('req-017-score-rules: round 3 fixes', () => {
  it('S-1 AC-1 clamps points to 0..100 and counts a non-number as 0', () => {
    const findings = [finding(-50), finding(NaN), finding('15'), finding(110), finding(30)];
    assert.deepEqual(decide(findings, 20), { score: 100, decision: 'warn' });
    assert.deepEqual(decide([finding(-50), finding(30)], 20), { score: 30, decision: 'warn' });
    assert.deepEqual(decide([finding(-10)], 20), { score: 0, decision: 'allow' });
    assert.deepEqual(decide([finding('20')], 20), { score: 0, decision: 'allow' });
    assert.deepEqual(decide([finding(NaN), finding(5)], 20), { score: 5, decision: 'allow' });
    assert.deepEqual(decide([finding(Infinity)], 20), { score: 0, decision: 'allow' });
    assert.deepEqual(decide([finding(-Infinity), finding(10)], 20), { score: 10, decision: 'allow' });
    const missing = { checkId: 'x', severity: 'warn', reason: 'r' };
    assert.deepEqual(decide([/** @type {any} */ (missing), finding(10)], 20), { score: 10, decision: 'allow' });
  });

  it('S-1 floors each finding to an integer before the sum', () => {
    assert.deepEqual(decide([finding(19.5)], 20), { score: 19, decision: 'allow' });
    assert.deepEqual(decide([finding(10.3), finding(9.6)], 20), { score: 19, decision: 'allow' });
    assert.deepEqual(decide([finding(0.4)], 20), { score: 0, decision: 'allow' });
  });

  it('S-2 decide uses the default threshold when none is given', () => {
    assert.deepEqual(decide([finding(100)]), { score: 100, decision: 'warn' });
    assert.deepEqual(decide([finding(20)], undefined), { score: 20, decision: 'warn' });
    assert.deepEqual(decide([finding(19)]), { score: 19, decision: 'allow' });
  });

  for (const [label, run] of /** @type {[string, () => unknown][]} */ ([
    ['throws', () => { throw new TypeError('odd <b>text</b>'); }],
    ['rejects', async () => { throw new RangeError('boom'); }],
    ['returns null', () => null],
    ['returns an object', () => ({})],
    ['returns undefined', () => undefined],
  ])) {
    it(`S-3 a check that ${label} gives one warn finding worth 20 points`, async () => {
      const ok = { id: 'ok', run: () => [finding(5, 'info')] };
      const bad = { id: 'flaky', run };
      const result = await scorePackage(packageVersion(), { checks: [bad, ok] });
      assert.equal(result.findings.length, 2);
      const [failure, other] = result.findings;
      assert.equal(failure.checkId, 'flaky');
      assert.equal(failure.severity, 'warn');
      assert.equal(failure.points, 20);
      assert.match(failure.reason, /^check flaky failed: /);
      assert.ok(!failure.reason.includes('<b>'));
      assert.ok(!failure.reason.includes('boom'));
      assert.equal(other.checkId, 'x');
      assert.equal(result.score, 25);
      assert.equal(result.decision, 'warn');
    });
  }

  it('S-3 names the error type in the reason', async () => {
    const bad = { id: 'flaky', run: () => { throw new TypeError('secret detail'); } };
    const result = await scorePackage(packageVersion(), { checks: [bad] });
    assert.equal(result.findings[0].reason, 'check flaky failed: TypeError');
  });

  it('S-3 prepareChecks runs every prepare when one throws', async () => {
    const steps = [];
    const broken = { id: 'broken', run: () => [], prepare() { throw new Error('prep'); } };
    const later = { id: 'later', run: () => [], prepare() { steps.push('later'); } };
    await prepareChecks([broken, later], [], {});
    assert.deepEqual(steps, ['later']);
  });

  it('S-4 gives git, file:, link: and bundled entries an info finding worth 0 points', () => {
    const cases = [
      [{ resolved: 'git+ssh://git@github.com/x/g.git#abc' }, /git/],
      [{ resolved: 'git+https://github.com/x/g.git#abc' }, /git/],
      [{ resolved: 'git://github.com/x/g.git#abc' }, /git/],
      [{ resolved: 'github:x/g#abc' }, /git/],
      [{ resolved: 'file:../f' }, /file/],
      [{ resolved: 'link:../l' }, /link/],
      [{ inBundle: true }, /bundle/],
    ];
    for (const [overrides, source] of cases) {
      const findings = integrityMissing.run(packageVersion({ integrity: undefined, ...overrides }));
      assert.equal(findings.length, 1, JSON.stringify(overrides));
      assert.equal(findings[0].checkId, 'integrity-missing');
      assert.equal(findings[0].severity, 'info');
      assert.equal(findings[0].points, 0);
      assert.match(findings[0].reason, source);
    }
  });

  it('S-4 counts integrity only as a string in SRI form', () => {
    for (const integrity of ['garbage', 'sha1-', 'md5-abc', ' ', 0, 1, {}, ['sha512-abc'], 'sha512-abc!', 'sha512-a===']) {
      const findings = integrityMissing.run(packageVersion({ integrity: /** @type {any} */ (integrity) }));
      assert.equal(findings.length, 1, JSON.stringify(integrity));
      assert.equal(findings[0].severity, 'warn');
      assert.equal(findings[0].points, 20);
    }
    for (const integrity of ['sha1-abc', 'sha256-ab+/cd==', 'sha384-x', 'sha512-abc=', 'garbage sha512-abc', 'sha1-abc sha512-def']) {
      assert.deepEqual(integrityMissing.run(packageVersion({ integrity })), [], integrity);
    }
  });
});

describe('req-017-score-rules: regression', () => {
  it('allows empty findings with score 0', () => {
    assert.deepEqual(decide([], 20), { score: 0, decision: 'allow' });
  });

  it('warns at the threshold and allows one below it', () => {
    assert.deepEqual(decide([finding(20)], 20), { score: 20, decision: 'warn' });
    assert.deepEqual(decide([finding(19)], 20), { score: 19, decision: 'allow' });
    assert.deepEqual(decide([finding(1)], 1), { score: 1, decision: 'warn' });
    assert.deepEqual(decide([finding(100)], 100), { score: 100, decision: 'warn' });
  });

  it('caps the score at 100', () => {
    assert.deepEqual(decide([finding(60), finding(60)], 20), { score: 100, decision: 'warn' });
  });

  it('decides block on any block finding, whatever the score', () => {
    assert.deepEqual(decide([finding(0, 'block')], 20), { score: 0, decision: 'block' });
    assert.deepEqual(decide([finding(5), finding(0, 'block')], 100), { score: 5, decision: 'block' });
  });

  it('adds info points to the score', () => {
    assert.deepEqual(decide([finding(10, 'info'), finding(10, 'info')], 20), { score: 20, decision: 'warn' });
  });

  it('counts duplicate findings each time', async () => {
    const dup = { id: 'dup', run: () => [finding(10), finding(10)] };
    const result = await scorePackage(packageVersion(), { checks: [dup] });
    assert.equal(result.findings.length, 2);
    assert.equal(result.score, 20);
    assert.equal(result.decision, 'warn');
  });

  it('still warns on a registry entry with no integrity hash', () => {
    const findings = integrityMissing.run(packageVersion({ integrity: undefined, resolved: 'https://registry.npmjs.org/a/-/a-1.0.0.tgz' }));
    assert.equal(findings[0].severity, 'warn');
    assert.equal(findings[0].points, 20);
  });
});

describe('req-017-score-rules: improve cycle 1 fixes', () => {
  const pkg = { name: 'a', version: '1.0.0', integrity: 'sha512-AAAA', resolved: null, direct: true, dev: false, depth: 1 };
  const checkReturning = (result) => ({ id: 'odd', run: () => result });

  for (const [label, result] of [
    ['[null]', [null]],
    ['[undefined]', [undefined]],
    ["['x']", ['x']],
    ['a finding without a severity', [{ checkId: 'odd', points: 5, reason: 'r' }]],
  ]) {
    it(`turns a check that returns ${label} into one failure finding`, async () => {
      const { findings, decision } = await scorePackage(pkg, { checks: [checkReturning(result)] });
      assert.equal(findings.length, 1);
      assert.equal(findings[0].checkId, 'odd');
      assert.equal(findings[0].severity, 'warn');
      assert.equal(findings[0].points, 20);
      assert.equal(decision, 'warn');
    });
  }

  it('writes each finding with the points that the score counts', async () => {
    const check = checkReturning([
      { checkId: 'odd', severity: 'info', points: '50', reason: 'r' },
      { checkId: 'odd', severity: 'info', points: 19.6, reason: 'r' },
      { checkId: 'odd', severity: 'info', points: -4, reason: 'r' },
    ]);
    const { findings, score } = await scorePackage(pkg, { checks: [check] });
    assert.deepEqual(findings.map((f) => f.points), [0, 19, 0]);
    assert.equal(score, 19);
  });
});

describe('REQ-071 Yarn 2+ hash', () => {
  const berry = { name: 'a', version: '1.0.0', integrity: null, resolved: 'a@npm:1.0.0' };

  it('AC-1 gives one 0-point info finding with the Yarn 2+ reason', () => {
    assert.deepEqual(integrityMissing.run(/** @type {any} */ (berry)), [
      {
        checkId: 'integrity-missing',
        severity: 'info',
        points: 0,
        reason: 'Yarn 2+ entry: the lockfile holds a Yarn checksum, not an npm integrity hash',
      },
    ]);
    assert.equal(unhashedSource(/** @type {any} */ ({ ...berry, name: '@s/b', resolved: '@s/b@patch:@s/b@npm%3A1.0.0#x' })), 'Yarn 2+');
    assert.equal(unhashedSource(/** @type {any} */ ({ ...berry, resolved: 'a@https://example.test/a.tgz' })), 'Yarn 2+');
  });

  it('AC-3 keeps the 0.15.0 value for a registry URL, a git URL, and a file: value', () => {
    const value = (/** @type {string} */ resolved) => unhashedSource(/** @type {any} */ ({ ...berry, resolved }));
    assert.equal(value('https://registry.npmjs.org/a/-/a-1.0.0.tgz'), null);
    assert.equal(value('git+ssh://git@github.com/a/b.git#abc'), 'git');
    assert.equal(value('github:a/b#abc'), 'git');
    assert.equal(value('git@myhost:org/repo.git#abc'), null);
    assert.equal(value('ssh@host:x'), null);
    assert.equal(value('file:../a'), 'file:');
    assert.equal(value('link:../a'), 'link:');
    assert.equal(integrityMissing.run(/** @type {any} */ ({ ...berry, resolved: 'file:../a' }))[0].reason, 'file: entry: npm records no integrity hash for this source');
  });
});
