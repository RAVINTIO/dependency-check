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

describe('req-013-advisory-shapes: regression', () => {
  const chain = [
    '1.0.0-0',
    '1.0.0-alpha',
    '1.0.0-alpha.1',
    '1.0.0-alpha.beta',
    '1.0.0-beta',
    '1.0.0-beta.2',
    '1.0.0-beta.11',
    '1.0.0-rc.1',
    '1.0.0',
    '1.0.1-0',
  ];

  it('orders the semver section 11 prerelease chain in every pair', () => {
    for (let i = 0; i < chain.length; i++) {
      for (let j = 0; j < chain.length; j++) {
        assert.equal(compareVersions(chain[i], chain[j]), Math.sign(i - j), `${chain[i]} vs ${chain[j]}`);
      }
    }
  });

  it('treats v1.0.0 as 1.0.0 and ignores build metadata', () => {
    assert.equal(compareVersions('v1.0.0', '1.0.0'), 0);
    assert.equal(compareVersions('1.0.0+abc', '1.0.0+def'), 0);
    assert.equal(compareVersions('1.0.0-rc.1+build-5', '1.0.0-rc.1'), 0);
  });
});

describe('req-018-advisory-rules: round 3 fixes', () => {
  it('A-4 AC-3 reads every core part', () => {
    assert.equal(compareVersions('1.2.3.4', '1.2.3.5'), -1);
    assert.equal(compareVersions('1.2.3.5', '1.2.3.4'), 1);
    assert.equal(compareVersions('1.2.3.0', '1.2.3'), 0);
  });

  it('A-4 AC-3 orders core numbers past 2^53 as digit strings', () => {
    assert.equal(compareVersions('9007199254740993.0.0', '9007199254740992.0.0'), 1);
    assert.equal(compareVersions('1.0.99999999999999999999', '1.0.100000000000000000000'), -1);
    assert.equal(compareVersions('01.2.3', '1.2.3'), 0);
  });

  it('A-4 orders numeric prerelease ids past 2^53 as digit strings', () => {
    assert.equal(compareVersions('1.0.0-rc.9007199254740993', '1.0.0-rc.9007199254740992'), 1);
    assert.equal(compareVersions('1.0.0-rc.9007199254740992', '1.0.0-rc.9007199254740993'), -1);
  });

  it('A-4 strips a leading = like a leading v', () => {
    assert.equal(compareVersions('=1.0.1', '1.0.0'), 1);
    assert.equal(compareVersions('=1.0.0', '1.0.0'), 0);
  });
});

describe('req-018-advisory-rules: regression', () => {
  it('orders a prerelease before its release and by its ids', () => {
    assert.equal(compareVersions('1.0.0-alpha', '1.0.0'), -1);
    assert.equal(compareVersions('1.0.0-alpha.1', '1.0.0-alpha'), 1);
    assert.equal(compareVersions('1.0.0-1', '1.0.0-a'), -1);
  });

  it('ignores build metadata and a leading v', () => {
    assert.equal(compareVersions('1.0.0+b1', '1.0.0+b2'), 0);
    assert.equal(compareVersions('1.0.0-x+y-z', '1.0.0-x'), 0);
    assert.equal(compareVersions('v1.2.3', '1.2.3'), 0);
  });
});
