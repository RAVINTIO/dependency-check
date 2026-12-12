// REGRESSION-CANDIDATE: covers npm version ordering for the fix version, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { compareVersions } from '../lib/semver.mjs';

describe('req-006-vulnerability-findings: compareVersions', () => {
  it('orders by major, minor, and patch as numbers', () => {
    assert.equal(compareVersions('4.17.21', '4.17.20'), 1);
    assert.equal(compareVersions('4.9.0', '4.10.0'), -1);
    assert.equal(compareVersions('10.0.0', '9.99.99'), 1);
    assert.equal(compareVersions('1.2.3', '1.2.3'), 0);
  });

  it('puts a prerelease before its release', () => {
    assert.equal(compareVersions('2.0.0-beta.1', '2.0.0'), -1);
    assert.equal(compareVersions('2.0.0', '2.0.0-rc.1'), 1);
  });

  it('orders prerelease parts numerically and by text', () => {
    assert.equal(compareVersions('1.0.0-beta.2', '1.0.0-beta.11'), -1);
    assert.equal(compareVersions('1.0.0-alpha', '1.0.0-beta'), -1);
    assert.equal(compareVersions('1.0.0-alpha.1', '1.0.0-alpha'), 1);
    assert.equal(compareVersions('1.0.0-1', '1.0.0-alpha'), -1);
  });

  it('ignores build metadata and a leading v', () => {
    assert.equal(compareVersions('1.0.0+build.5', '1.0.0'), 0);
    assert.equal(compareVersions('v1.2.0', '1.1.9'), 1);
  });

  it('treats a missing minor or patch as zero', () => {
    assert.equal(compareVersions('1', '1.0.0'), 0);
    assert.equal(compareVersions('1.2', '1.1.5'), 1);
  });
});
