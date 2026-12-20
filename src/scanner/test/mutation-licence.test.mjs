// Pins exact findings of the licence check for mutation testing (REQ-055).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  CHANGED_REASON,
  CHECK_ID,
  NONE_REASON,
  OTHER_REASON,
  createLicenceCheck,
  judgeLicence,
} from '../lib/checks/licence.mjs';

const pkg = (license) => ({
  name: 'widget',
  version: '2.0.0',
  integrity: 'sha512-AAAA',
  resolved: 'https://registry.npmjs.org/widget/-/widget-2.0.0.tgz',
  license,
});
const registryOf = (versions) => ({ async packument() { return { found: true, versions }; } });
const warn = (points, reason) => ({ checkId: CHECK_ID, severity: 'warn', points, reason });

describe('licence check exact findings', () => {
  it('judges null text as no licence with ten points', () => {
    assert.deepStrictEqual(judgeLicence(null, []), { tier: null, finding: warn(10, NONE_REASON) });
  });

  it('judges MIT as approved with no finding', () => {
    assert.deepStrictEqual(judgeLicence('MIT', []), { tier: 'approved', finding: null });
  });

  it('treats a non-object versions value as no versions', async () => {
    const check = createLicenceCheck({ registry: registryOf('2.0.0') });
    assert.deepStrictEqual(await check.run(pkg(undefined)), [warn(10, NONE_REASON)]);
  });

  it('adds the change finding when the previous release was approved', async () => {
    const check = createLicenceCheck({
      registry: registryOf({ '1.0.0': { license: 'MIT' }, '2.0.0': { license: 'Foo-Licence' } }),
    });
    assert.deepStrictEqual(await check.run(pkg(undefined)), [warn(20, OTHER_REASON), warn(10, CHANGED_REASON)]);
  });

  it('falls back to the registry licence when the own licence is blank', async () => {
    const check = createLicenceCheck({ registry: registryOf({ '2.0.0': { license: 'MIT' } }) });
    assert.deepStrictEqual(await check.run(pkg('   ')), []);
  });
});
