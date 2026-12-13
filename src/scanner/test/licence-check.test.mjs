// Covers the licence check: the approved and review lists, odd licence text, the release change, and the allow list (REQ-055).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { decide } from '../lib/score.mjs';
import {
  CHANGED_REASON,
  CHECK_ID,
  CUSTOM_REASON,
  NONE_REASON,
  OTHER_REASON,
  REVIEW_REASON,
  UNLICENSED_REASON,
  UNPARSED_REASON,
  createLicenceCheck,
} from '../lib/checks/licence.mjs';

/**
 * A fake registry with a licence per version of `widget`.
 * @param {Record<string, string | null>} licences
 */
function fakeRegistry(licences) {
  const calls = [];
  return {
    calls,
    async packument(name) {
      calls.push(name);
      if (name !== 'widget') return { found: false };
      const versions = Object.fromEntries(Object.entries(licences).map(([version, license]) => [version, { license }]));
      return { found: true, versions, time: {} };
    },
  };
}

const entry = (license, fields = {}) => ({
  name: 'widget',
  version: '2.0.0',
  integrity: 'sha512-AAAA',
  resolved: 'https://registry.npmjs.org/widget/-/widget-2.0.0.tgz',
  license,
  ...fields,
});
const warn = (points, reason) => ({ checkId: CHECK_ID, severity: 'warn', points, reason });
const check = (registry, allowLicences = []) => createLicenceCheck({ registry, allowLicences });

describe('REQ-055 licence rules', () => {
  it('exports the check id', () => {
    assert.equal(CHECK_ID, 'licence');
  });

  it('gives no finding for an approved licence or an approved OR branch', async () => {
    const registry = fakeRegistry({ '1.0.0': 'MIT', '2.0.0': 'MIT' });
    for (const license of ['MIT', '(MIT OR GPL-3.0-only)', 'Apache-2.0 AND ISC']) {
      assert.deepEqual(await check(registry).run(entry(license), {}), [], license);
    }
  });

  it('AC-1 warns with 20 points on a licence outside both lists', async () => {
    const findings = await check(fakeRegistry({ '2.0.0': 'GPL-3.0-only' })).run(entry('GPL-3.0-only'), {});
    assert.deepEqual(findings, [warn(20, OTHER_REASON)]);
    assert.equal(decide(findings).decision, 'warn');
  });

  it('warns with 10 points on weak copyleft, under the threshold alone', async () => {
    const findings = await check(fakeRegistry({ '2.0.0': 'LGPL-3.0-or-later' })).run(entry('Apache-2.0 AND LGPL-3.0-or-later'), {});
    assert.deepEqual(findings, [warn(10, REVIEW_REASON)]);
    assert.equal(decide(findings).decision, 'allow');
  });

  it('weighs a missing, custom, unlicensed, or unparsable licence', async () => {
    const registry = fakeRegistry({});
    const cases = [
      [null, warn(10, NONE_REASON)],
      ['SEE LICENSE IN LICENSE.md', warn(10, CUSTOM_REASON)],
      ['see license in terms.txt', warn(10, CUSTOM_REASON)],
      ['UNLICENSED', warn(20, UNLICENSED_REASON)],
      ['unlicensed', warn(20, UNLICENSED_REASON)],
      ['MIT OR', warn(10, UNPARSED_REASON)],
    ];
    for (const [license, expected] of cases) {
      assert.deepEqual(await check(registry).run(entry(license), {}), [expected], String(license));
    }
  });

  it('falls back to the registry licence when the lockfile has none', async () => {
    const findings = await check(fakeRegistry({ '2.0.0': 'GPL-2.0-only' })).run(entry(null), {});
    assert.deepEqual(findings, [warn(20, OTHER_REASON)]);
  });

  it('AC-2 adds 10 points when the licence leaves the approved list since the previous release', async () => {
    const findings = await check(fakeRegistry({ '1.0.0': 'MIT', '1.5.0': 'MIT', '2.0.0': 'BUSL-1.1' })).run(entry('BUSL-1.1'), {});
    assert.deepEqual(findings, [warn(20, OTHER_REASON), warn(10, CHANGED_REASON)]);
  });

  it('adds no change points when the previous release was not approved or has no licence', async () => {
    for (const before of ['GPL-3.0-only', null]) {
      const findings = await check(fakeRegistry({ '1.0.0': before, '2.0.0': 'GPL-3.0-only' })).run(entry('GPL-3.0-only'), {});
      assert.deepEqual(findings, [warn(20, OTHER_REASON)], String(before));
    }
  });

  it('counts a release that drops its licence as a change', async () => {
    const findings = await check(fakeRegistry({ '1.0.0': 'MIT', '2.0.0': null })).run(entry(null), {});
    assert.deepEqual(findings, [warn(10, NONE_REASON), warn(10, CHANGED_REASON)]);
  });

  it('AC-3 passes an id from the allow list, also across a release change', async () => {
    const registry = fakeRegistry({ '1.0.0': 'MIT', '2.0.0': 'GPL-3.0-only' });
    assert.deepEqual(await check(registry, ['GPL-3.0-only']).run(entry('GPL-3.0-only'), {}), []);
  });

  it('reads no registry for a private-host entry and judges its lockfile licence', async () => {
    const registry = fakeRegistry({ '2.0.0': 'MIT' });
    const privateEntry = entry('GPL-3.0-only', { resolved: 'https://npm.internal.example/widget/-/widget-2.0.0.tgz' });
    assert.deepEqual(await check(registry).run(privateEntry, {}), [warn(20, OTHER_REASON)]);
    assert.deepEqual(registry.calls, []);
  });

  it('judges the lockfile licence when the registry fails', async () => {
    const registry = { packument: async () => { throw new Error('down'); } };
    assert.deepEqual(await check(registry).run(entry('MIT'), {}), []);
    assert.deepEqual(await check(registry).run(entry(null), {}), [warn(10, NONE_REASON)]);
  });

  it('keeps licence text out of every reason', async () => {
    const hostile = 'SEE LICENSE IN <script>evil</script>';
    const findings = await check(fakeRegistry({})).run(entry(hostile), {});
    assert.ok(!JSON.stringify(findings).includes('evil'));
    for (const reason of [NONE_REASON, CUSTOM_REASON, UNLICENSED_REASON, UNPARSED_REASON, OTHER_REASON, REVIEW_REASON, CHANGED_REASON]) {
      assert.match(reason, /^[A-Za-z0-9 ,:]+$/);
    }
  });
});
