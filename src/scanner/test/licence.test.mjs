// Covers the SPDX licence parser and tiers (REQ-054).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { APPROVED_LICENCES, REVIEW_LICENCES, cleanLicence, licenceTier, parseLicence } from '../lib/licence.mjs';

const tier = (text, extra) => {
  const tree = parseLicence(text);
  return tree === null ? null : licenceTier(tree, extra);
};

describe('REQ-054 licence data: parser and tiers', () => {
  it('AC-1 takes the best OR branch and the worst AND part', () => {
    assert.equal(tier('(MIT OR GPL-3.0-only)'), 'approved');
    assert.equal(tier('Apache-2.0 AND LGPL-3.0-or-later'), 'review');
    assert.equal(tier('GPL-2.0+ WITH Classpath-exception-2.0'), 'other');
    assert.equal(tier('MIT AND (ISC OR GPL-3.0-only)'), 'approved');
    assert.equal(tier('(MIT AND GPL-3.0-only) OR LGPL-2.1-only'), 'review');
  });

  it('reads single ids without regard to case, suffix, or a trailing plus', () => {
    assert.equal(tier('mit'), 'approved');
    assert.equal(tier('Apache-2.0'), 'approved');
    assert.equal(tier('LGPL-2.1+'), 'review');
    assert.equal(tier('lgpl-3.0-only'), 'review');
    assert.equal(tier('LGPL-3.0'), 'review');
    assert.equal(tier('MPL-2.0'), 'review');
    assert.equal(tier('AGPL-3.0-or-later'), 'other');
    assert.equal(tier('BUSL-1.1'), 'other');
    assert.equal(tier('CC-BY-4.0'), 'approved');
  });

  it('accepts lower-case operators', () => {
    assert.equal(tier('MIT or GPL-3.0-only'), 'approved');
    assert.equal(tier('MIT and GPL-3.0-only'), 'other');
  });

  it('AC-2 returns null for text that does not parse', () => {
    for (const text of ['MIT OR', '(MIT', 'MIT)', 'MIT AND AND ISC', '', '  ', 'OR MIT', 'MIT ISC', 'MIT WITH', '()', 'MI$T']) {
      assert.equal(parseLicence(text), null, JSON.stringify(text));
    }
  });

  it('adds extra approved ids without regard to case', () => {
    assert.equal(tier('GPL-3.0-only', ['gpl-3.0-only']), 'approved');
    assert.equal(tier('GPL-3.0-only', []), 'other');
  });

  it('keeps the review list apart from the approved list', () => {
    for (const id of REVIEW_LICENCES) assert.ok(!APPROVED_LICENCES.includes(id), id);
    assert.ok(APPROVED_LICENCES.includes('MIT'));
    assert.ok(REVIEW_LICENCES.includes('LGPL-3.0-or-later'));
  });

  it('parses a deep but bounded expression and refuses an overlong one', () => {
    assert.equal(tier(`${'('.repeat(20)}MIT${')'.repeat(20)}`), 'approved');
    assert.equal(parseLicence(`${'('.repeat(200)}MIT${')'.repeat(200)}`), null);
  });

  it('cleans licence text: printable, trimmed, and 256 characters at most', () => {
    assert.equal(cleanLicence(' MIT '), 'MIT');
    assert.equal(cleanLicence({ type: 'ISC' }), 'ISC');
    assert.equal(cleanLicence('a'.repeat(257)), null);
    assert.equal(cleanLicence('MIT\u0007'), null);
    assert.equal(cleanLicence(''), null);
    assert.equal(cleanLicence(5), null);
    assert.equal(cleanLicence([{ type: 'MIT' }]), null);
  });
});
