// Covers PyPI identity and age findings in the registry-identity check (REQ-152, REQ-153).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { pypiIdentityFindings, pypiSkipReason } from '../lib/checks/registry-identity.mjs';

const NOW_MS = Date.parse('2026-12-19T00:00:00Z');
const daysAgo = (days) => new Date(NOW_MS - days * 86400000).toISOString();
const file = (days) => ({ upload_time_iso_8601: daysAgo(days) });
const pkg = (version = '1.0.0', resolved = null) => ({ name: 'demo', version, ecosystem: 'pypi', resolved, integrity: null });
const project = (releases) => ({ found: true, releases });

describe('pypiIdentityFindings (REQ-152)', () => {
  it('blocks a project that PyPI answers 404 for', () => {
    assert.deepEqual(pypiIdentityFindings(pkg(), { found: false }, NOW_MS), [
      { checkId: 'registry-identity', severity: 'block', points: 80, reason: 'package not found on PyPI' },
    ]);
  });

  it('blocks a version missing from releases', () => {
    const [f] = pypiIdentityFindings(pkg('2.0.0'), project({ '1.0.0': [file(400)] }), NOW_MS);
    assert.equal(f.severity, 'block');
    assert.equal(f.points, 80);
    assert.equal(f.reason, 'version 2.0.0 not found on PyPI');
  });

  it('blocks a version listed with no files', () => {
    const [f] = pypiIdentityFindings(pkg(), project({ '1.0.0': [], '0.9.0': [file(400)] }), NOW_MS);
    assert.equal(f.reason, 'version 1.0.0 not found on PyPI');
  });

  it('matches a version by its PEP 440 normal form', () => {
    assert.deepEqual(pypiIdentityFindings(pkg('V1.0.0'), project({ '1.0.0': [file(400)] }), NOW_MS), []);
  });
});

describe('pypiIdentityFindings age (REQ-153)', () => {
  it('warns on a version under 7 days old', () => {
    const findings = pypiIdentityFindings(pkg(), project({ '0.1.0': [file(400)], '1.0.0': [file(6), file(2)] }), NOW_MS);
    assert.deepEqual(findings.map((f) => [f.severity, f.points, f.reason]), [['warn', 20, 'version published 6 days ago, under 7']]);
  });

  it('warns on a project under 30 days old', () => {
    const findings = pypiIdentityFindings(pkg(), project({ '0.1.0': [file(29)], '1.0.0': [file(10)] }), NOW_MS);
    assert.deepEqual(findings.map((f) => f.reason), ['package first published 29 days ago, under 30']);
  });

  it('gives no finding for an old release', () => {
    assert.deepEqual(pypiIdentityFindings(pkg(), project({ '0.1.0': [file(400)], '1.0.0': [file(40)] }), NOW_MS), []);
  });

  it('ignores a file with no valid upload time', () => {
    assert.deepEqual(pypiIdentityFindings(pkg(), project({ '1.0.0': [{ upload_time_iso_8601: 'bad' }, {}] }), NOW_MS), []);
  });
});

describe('pypiSkipReason (REQ-152)', () => {
  it('reads records from PyPI hosts or with no resolved value', () => {
    assert.equal(pypiSkipReason(pkg()), null);
    assert.equal(pypiSkipReason(pkg('1.0.0', 'https://files.pythonhosted.org/packages/a/b/demo-1.0.0.tar.gz')), null);
    assert.equal(pypiSkipReason(pkg('1.0.0', 'https://pypi.org/simple/demo/')), null);
  });

  it('skips git and other hosts', () => {
    assert.match(pypiSkipReason(pkg('1.0.0', 'git+https://github.com/a/b#abc')) ?? '', /not from PyPI/);
    assert.match(pypiSkipReason(pkg('1.0.0', 'https://pypi.internal.test/demo.whl')) ?? '', /not from PyPI/);
    assert.match(pypiSkipReason(pkg('1.0.0', 'http://files.pythonhosted.org/x.whl')) ?? '', /not from PyPI/);
    assert.match(pypiSkipReason(pkg('1.0.0', 'file:///tmp/demo')) ?? '', /not from PyPI/);
  });
});
