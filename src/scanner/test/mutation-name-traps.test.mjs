import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createNameTrapsCheck, nearMiss, oneEdit } from '../lib/checks/name-traps.mjs';

const SHA512_A = `sha512-${Buffer.alloc(64, 1).toString('base64')}`;
const CONFUSION_WARN = {
  checkId: 'name-traps',
  severity: 'warn',
  points: 40,
  reason: 'name also exists on the public npm registry with other content: dependency confusion risk',
};

function popularOf(top, extra = []) {
  return { all: new Set([...top, ...extra]), top };
}

function privateEntry(name) {
  return {
    name,
    version: '1.0.0',
    integrity: SHA512_A,
    resolved: `https://npm.corp.example/${name}/-/${name}-1.0.0.tgz`,
  };
}

function checkWith(top, answer) {
  return createNameTrapsCheck({
    popular: { load: async () => popularOf(top) },
    registry: { packument: answer },
  });
}

describe('mutation: oneEdit boundaries', () => {
  it('accepts a length gap of exactly one and rejects a gap of two', () => {
    assert.strictEqual(oneEdit('abcd', 'abcde'), true);
    assert.strictEqual(oneEdit('abcde', 'abcd'), true);
    assert.strictEqual(oneEdit('abcd', 'abcdef'), false);
  });

  it('compares from the first character', () => {
    assert.strictEqual(oneEdit('abcd', 'xbcy'), false);
    assert.strictEqual(oneEdit('abcd', 'xbcd'), true);
  });
});

describe('mutation: nearMiss guards', () => {
  it('matches a name of exactly the minimum length and not one shorter', () => {
    assert.strictEqual(nearMiss('abce', popularOf(['abcd'])), 'abcd');
    assert.strictEqual(nearMiss('abd', popularOf(['abcd'])), null);
  });

  it('returns null for a name on the full list even when it is one edit from a top name', () => {
    assert.strictEqual(nearMiss('reactt', popularOf(['react'], ['reactt'])), null);
  });

  it('returns null for a scoped name one edit from a top name', () => {
    assert.strictEqual(nearMiss('@react', popularOf(['react'])), null);
  });

  it('uses the stripped match when the stripped name has exactly the minimum length', () => {
    assert.strictEqual(nearMiss('ab-cd', popularOf(['a_b_c_d'])), 'a_b_c_d');
  });

  it('finds a target one character longer than the name', () => {
    assert.strictEqual(nearMiss('expres', popularOf(['express'])), 'express');
  });
});

describe('mutation: error messages', () => {
  it('keeps an empty error message rather than the error text', async () => {
    const check = createNameTrapsCheck({
      popular: { load: async () => { throw new Error(''); } },
      registry: { packument: async () => ({ found: false }) },
      publicLookup: false,
    });
    assert.deepStrictEqual(await check.run({ name: 'zzzz', version: '1.0.0', integrity: SHA512_A,
      resolved: 'https://registry.npmjs.org/zzzz/-/zzzz-1.0.0.tgz' }), [
      { checkId: 'name-traps', severity: 'info', points: 0, reason: 'popular package list unavailable: ' },
    ]);
  });
});

describe('mutation: confusion with odd versions', () => {
  it('warns when the public packument has no versions field', async () => {
    const check = checkWith(['express'], async () => ({ found: true, time: {} }));
    assert.deepStrictEqual(await check.run(privateEntry('corp-thing')), [CONFUSION_WARN]);
  });

  it('warns when the public packument has null versions', async () => {
    const check = checkWith(['express'], async () => ({ found: true, versions: null, time: {} }));
    assert.deepStrictEqual(await check.run(privateEntry('corp-thing')), [CONFUSION_WARN]);
  });

  it('warns when versions is a string', async () => {
    const check = checkWith(['express'], async () => ({ found: true, versions: '1.0.0', time: {} }));
    assert.deepStrictEqual(await check.run(privateEntry('corp-thing')), [CONFUSION_WARN]);
  });
});
