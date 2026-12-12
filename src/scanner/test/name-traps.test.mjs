import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  CHECK_ID,
  CONFUSION_POINTS,
  MIN_NAME_LENGTH,
  TYPOSQUAT_POINTS,
  createNameTrapsCheck,
  nearMiss,
  oneEdit,
  stripSeparators,
} from '../lib/checks/name-traps.mjs';
import { hashVerdict } from '../lib/checks/registry-identity.mjs';

const SHA512_A = `sha512-${Buffer.alloc(64, 1).toString('base64')}`;
const SHA512_B = `sha512-${Buffer.alloc(64, 2).toString('base64')}`;
const SHA256_A = `sha256-${Buffer.alloc(32, 1).toString('base64')}`;

const TOP = ['express', 'request', 'lodash', 'cross-env', 'react', 'preact', 'ms', 'node-pre-gyp'];

/** Builds a popular list from top names, with extra names only on the full list. */
function popularOf(top = TOP, extra = []) {
  return { all: new Set([...top, ...extra]), top };
}

/** Builds a fake popular client that records each load. */
function fakePopular(answer = async () => popularOf()) {
  const fake = {
    loads: 0,
    load() {
      fake.loads += 1;
      return answer();
    },
  };
  return fake;
}

/** Builds a fake registry client that records each call and tracks calls in flight. */
function fakeRegistry(answer = async () => ({ found: false })) {
  const fake = {
    calls: [],
    inFlight: 0,
    maxInFlight: 0,
    async packument(name) {
      fake.calls.push(name);
      fake.inFlight += 1;
      fake.maxInFlight = Math.max(fake.maxInFlight, fake.inFlight);
      try {
        await new Promise((resolve) => setTimeout(resolve, 1));
        return await answer(name);
      } finally {
        fake.inFlight -= 1;
      }
    },
  };
  return fake;
}

/** Builds a lockfile entry on the npm registry. */
function entry(name, overrides = {}) {
  return {
    name,
    version: '1.0.0',
    integrity: SHA512_A,
    resolved: `https://registry.npmjs.org/${name}/-/${name}-1.0.0.tgz`,
    ...overrides,
  };
}

/** Builds a lockfile entry on a private registry host. */
function privateEntry(name, overrides = {}) {
  return entry(name, { resolved: `https://npm.corp.example/${name}/-/${name}-1.0.0.tgz`, ...overrides });
}

/** Builds a found packument listing one version with the given dist. */
function twin(version = '1.0.0', dist = { integrity: SHA512_A }) {
  return { found: true, versions: { [version]: { dist } }, time: {} };
}

const warn = (points, reason) => ({ checkId: CHECK_ID, severity: 'warn', points, reason });
const info = (reason) => ({ checkId: CHECK_ID, severity: 'info', points: 0, reason });

const CONFUSION_WARN = warn(40, 'name also exists on the public npm registry with other content: dependency confusion risk');
const NOT_PUBLIC_INFO = info(
  'name is not on the public npm registry: use a scope you own or publish a placeholder, to block dependency confusion',
);

describe('REQ-030 typosquat rules', () => {
  it('exports the constants', () => {
    assert.equal(CHECK_ID, 'name-traps');
    assert.equal(MIN_NAME_LENGTH, 4);
    assert.equal(TYPOSQUAT_POINTS, 40);
    assert.equal(CONFUSION_POINTS, 40);
  });

  it('finds one insert, delete, substitution, or adjacent swap', () => {
    assert.equal(oneEdit('expresss', 'express'), true);
    assert.equal(oneEdit('expres', 'express'), true);
    assert.equal(oneEdit('exprezs', 'express'), true);
    assert.equal(oneEdit('reqeust', 'request'), true);
  });

  it('rejects equal strings and distance 2', () => {
    assert.equal(oneEdit('express', 'express'), false);
    assert.equal(oneEdit('exprezz', 'express'), false);
    assert.equal(oneEdit('expressss', 'express'), false);
    assert.equal(oneEdit('erqeust', 'request'), false);
  });

  it('drops every separator', () => {
    assert.equal(stripSeparators('a-b_c.d'), 'abcd');
  });

  it('matches one-edit names to their popular package', () => {
    const popular = popularOf();
    assert.equal(nearMiss('expresss', popular), 'express');
    assert.equal(nearMiss('reqeust', popular), 'request');
    assert.equal(nearMiss('lodahs', popular), 'lodash');
  });

  it('matches a name without separators', () => {
    assert.equal(nearMiss('crossenv', popularOf()), 'cross-env');
    assert.equal(nearMiss('nodepregyp', popularOf()), 'node-pre-gyp');
    assert.equal(nearMiss('node_pre.gyp', popularOf()), 'node-pre-gyp');
  });

  it('gives no false match', () => {
    const popular = popularOf();
    assert.equal(nearMiss('preact', popular), null);
    assert.equal(nearMiss('@scope/expresss', popular), null);
    assert.equal(nearMiss('@expresss', popular), null);
    assert.equal(nearMiss('exp', popular), null);
    assert.equal(nearMiss('mx', popularOf(['ms'])), null);
    assert.equal(nearMiss('mss', popularOf(['ms'])), null);
  });

  it('skips a name on the full list but not in top', () => {
    assert.equal(nearMiss('expresss', popularOf(['express'], ['expresss'])), null);
  });

  it('returns the first matching target in top order', () => {
    assert.equal(nearMiss('abcd', popularOf(['abce', 'abcf'])), 'abce');
  });

  it('warns with the exact reasons in a run', async () => {
    const check = createNameTrapsCheck({ popular: fakePopular(), registry: fakeRegistry() });
    await check.prepare([], {});
    assert.deepEqual(await check.run(entry('expresss'), {}), [
      warn(40, 'name is one edit from popular package express'),
    ]);
    assert.deepEqual(await check.run(entry('crossenv'), {}), [
      warn(40, 'name is one edit from popular package cross-env'),
    ]);
    assert.deepEqual(await check.run(entry('nodepregyp'), {}), [
      warn(40, 'name matches popular package node-pre-gyp without separators'),
    ]);
    assert.deepEqual(await check.run(entry('express'), {}), []);
  });

  it('skips typosquat for file: and link: entries', async () => {
    const check = createNameTrapsCheck({ popular: fakePopular(), registry: fakeRegistry() });
    assert.deepEqual(await check.run(entry('expresss', { resolved: 'file:../expresss' }), {}), []);
    assert.deepEqual(await check.run(entry('expresss', { resolved: 'link:../expresss' }), {}), []);
  });

  it('gives an info finding when the popular list fails', async () => {
    const popular = fakePopular(async () => {
      throw new Error('list fetch failed: HTTP 503');
    });
    const check = createNameTrapsCheck({ popular, registry: fakeRegistry() });
    await check.prepare([entry('expresss')], {});
    assert.deepEqual(await check.run(entry('expresss'), {}), [
      info('popular package list unavailable: list fetch failed: HTTP 503'),
    ]);
  });

  it('cuts a long failure message to 200 characters', async () => {
    const popular = fakePopular(async () => {
      throw new Error('x'.repeat(300));
    });
    const check = createNameTrapsCheck({ popular, registry: fakeRegistry() });
    const [finding] = await check.run(entry('expresss'), {});
    assert.equal(finding.reason, `popular package list unavailable: ${'x'.repeat(200)}`);
  });

  it('runs 1,000 names against 5,000 targets in under 2 s', () => {
    let seed = 42;
    const random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const letters = 'abcdefghijklmnopqrstuvwxyz-';
    const word = (length) => Array.from({ length }, () => letters[Math.floor(random() * 26)]).join('');
    const top = Array.from({ length: 5000 }, () => word(4 + Math.floor(random() * 10)));
    const popular = popularOf(top);
    const names = Array.from({ length: 1000 }, () => word(8));
    const start = performance.now();
    for (const name of names) nearMiss(name, popular);
    assert.ok(performance.now() - start < 2000);
  });
});

describe('REQ-031 confusion rules', () => {
  it('warns on a public twin with other versions', async () => {
    const registry = fakeRegistry(async () => twin('9.9.9'));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    assert.deepEqual(await check.run(privateEntry('internal-utils'), {}), [CONFUSION_WARN]);
    assert.deepEqual(registry.calls, ['internal-utils']);
  });

  it('gives nothing for a mirror with the matching sha512', async () => {
    const registry = fakeRegistry(async () => twin('4.17.21', { integrity: SHA512_A }));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    assert.deepEqual(await check.run(privateEntry('lodash', { version: '4.17.21' }), {}), []);
  });

  it('warns on a twin with the same version and another hash', async () => {
    const registry = fakeRegistry(async () => twin('1.0.0', { integrity: SHA512_B }));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    assert.deepEqual(await check.run(privateEntry('internal-utils'), {}), [CONFUSION_WARN]);
  });

  it('warns on a twin with no shared hash algorithm', async () => {
    const registry = fakeRegistry(async () => twin('1.0.0', { integrity: SHA256_A }));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    assert.deepEqual(await check.run(privateEntry('internal-utils'), {}), [CONFUSION_WARN]);
  });

  it('ignores an inherited version key', async () => {
    const registry = fakeRegistry(async () => ({ found: true, versions: {}, time: {} }));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    assert.deepEqual(await check.run(privateEntry('internal-utils', { version: 'constructor' }), {}), [CONFUSION_WARN]);
  });

  it('gives an info finding for a name the public registry lacks', async () => {
    const check = createNameTrapsCheck({ popular: fakePopular(), registry: fakeRegistry() });
    assert.deepEqual(await check.run(privateEntry('internal-utils'), {}), [NOT_PUBLIC_INFO]);
  });

  it('gives an info finding when the lookup fails', async () => {
    const registry = fakeRegistry(async () => {
      throw new Error('npm registry answered HTTP 500');
    });
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    assert.deepEqual(await check.run(privateEntry('internal-utils'), {}), [
      info('npm registry lookup failed: npm registry answered HTTP 500'),
    ]);
  });

  it('sends no call with public lookup off', async () => {
    const registry = fakeRegistry(async () => twin('9.9.9'));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry, publicLookup: false });
    await check.prepare([privateEntry('internal-utils')], {});
    assert.deepEqual(await check.run(privateEntry('internal-utils'), {}), []);
    assert.deepEqual(registry.calls, []);
  });

  it('never looks up a registry-host entry', async () => {
    const registry = fakeRegistry(async () => twin('9.9.9'));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    await check.prepare([entry('internal-utils')], {});
    assert.deepEqual(await check.run(entry('internal-utils'), {}), []);
    assert.deepEqual(registry.calls, []);
  });

  it('gives both findings in order for a private typosquat', async () => {
    const registry = fakeRegistry(async () => twin('9.9.9'));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });
    assert.deepEqual(await check.run(privateEntry('expresss'), {}), [
      warn(40, 'name is one edit from popular package express'),
      CONFUSION_WARN,
    ]);
  });
});

describe('name-traps prepare', () => {
  it('loads the list once and caps registry calls at 8', async () => {
    const popular = fakePopular();
    const registry = fakeRegistry();
    const check = createNameTrapsCheck({ popular, registry });
    const packages = Array.from({ length: 20 }, (_, i) => privateEntry(`internal-${i}`));
    packages.push(privateEntry('internal-0'), entry('public-pkg'));
    await check.prepare(packages, {});
    assert.equal(popular.loads, 1);
    assert.equal(registry.calls.length, 20);
    assert.ok(registry.maxInFlight <= 8);
    assert.ok(!registry.calls.includes('public-pkg'));
  });

  it('never throws when the clients fail', async () => {
    const popular = fakePopular(async () => {
      throw new Error('down');
    });
    const registry = fakeRegistry(async () => {
      throw new Error('down');
    });
    const check = createNameTrapsCheck({ popular, registry });
    await check.prepare([privateEntry('internal-utils')], {});
  });

  it('sends no registry call in prepare with public lookup off', async () => {
    const registry = fakeRegistry();
    const check = createNameTrapsCheck({ popular: fakePopular(), registry, publicLookup: false });
    await check.prepare([privateEntry('internal-utils')], {});
    assert.deepEqual(registry.calls, []);
  });
});

describe('hashVerdict', () => {
  it('gives match when a shared algorithm shares a digest', () => {
    assert.equal(hashVerdict({ integrity: SHA512_A }, { integrity: SHA512_A }), 'match');
  });

  it('gives differ when a shared algorithm shares no digest', () => {
    assert.equal(hashVerdict({ integrity: SHA512_A }, { integrity: SHA512_B }), 'differ');
  });

  it('gives none with no lockfile hash or no shared algorithm', () => {
    assert.equal(hashVerdict({ integrity: null }, { integrity: SHA512_A }), 'none');
    assert.equal(hashVerdict({ integrity: SHA512_A }, { integrity: SHA256_A }), 'none');
    assert.equal(hashVerdict({ integrity: SHA512_A }, undefined), 'none');
  });
});

describe('name-traps review fixes', () => {
  it('gives no typosquat finding to git and bundled entries, as npm fetches them by URL', async () => {
    const check = createNameTrapsCheck({ popular: fakePopular(), registry: fakeRegistry() });

    const git = await check.run(entry('lodahs', { resolved: 'git+ssh://git@github.com/a/b.git', integrity: null }), {});
    const bundled = await check.run(entry('lodahs', { inBundle: true }), {});

    assert.deepEqual(git, []);
    assert.deepEqual(bundled, []);
  });

  it('warns on a mirror entry whose lockfile adds a hash the public registry lacks', async () => {
    const registry = fakeRegistry(async () => twin('1.0.0', { integrity: SHA512_A }));
    const check = createNameTrapsCheck({ popular: fakePopular(), registry });

    const findings = await check.run(privateEntry('lodash', { integrity: `${SHA512_A} ${SHA512_B}` }), {});

    assert.deepEqual(findings, [CONFUSION_WARN]);
  });

  it('advises a placeholder, not a scope, for a scoped private name', async () => {
    const check = createNameTrapsCheck({ popular: fakePopular(), registry: fakeRegistry() });

    const [finding] = await check.run(privateEntry('@acme/x'), {});

    assert.equal(finding?.severity, 'info');
    assert.match(finding?.reason ?? '', /claim the scope on the public npm registry/);
  });
});

describe('hashVerdict review fixes', () => {
  it('gives differ when the lockfile holds a digest the registry lacks for a shared algorithm', () => {
    assert.equal(hashVerdict({ integrity: `${SHA512_A} ${SHA512_B}` }, { integrity: SHA512_A }), 'differ');
  });
});
