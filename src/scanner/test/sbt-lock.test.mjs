// Covers the sbt lockfile parser and its Maven adapter route (REQ-098, REQ-099).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseSbtLock } from '../lib/sbt-lock.mjs';

const SHA1 = 'ed7a2f528c7389ea65746c22a01031613d98ab3d';

const LOCK = JSON.stringify({
  lockVersion: 1,
  timestamp: '2026-01-01T00:00:00Z',
  configurations: ['compile', 'runtime', 'test'],
  dependencies: [
    { org: 'org.typelevel', name: 'cats-core_2.13', version: '2.10.0', artifacts: [{ name: 'cats-core_2.13.jar', hash: `sha1:${SHA1}` }], configurations: ['compile', 'runtime', 'test'] },
    { org: 'org.scalatest', name: 'scalatest_2.13', version: '3.2.17', artifacts: [{ name: 'scalatest_2.13.jar', hash: `sha1:${SHA1}` }], configurations: ['test'] },
    { org: 'com.example', name: 'nohash', version: '1.0.0', artifacts: [], configurations: ['compile'] },
  ],
});

describe('REQ-098 sbt lockfiles', () => {
  const parsed = parseSbtLock(LOCK);
  const by = (/** @type {string} */ name) => /** @type {any} */ (parsed.packages.find((p) => p.name === name));

  it('AC-1 gives one org:name record per dependency, and test-only ones read dev', () => {
    assert.deepEqual(parsed.packages.map((p) => `${p.name}@${p.version}`), ['org.typelevel:cats-core_2.13@2.10.0', 'org.scalatest:scalatest_2.13@3.2.17', 'com.example:nohash@1.0.0']);
    assert.equal(by('org.scalatest:scalatest_2.13').dev, true);
    assert.equal(by('org.typelevel:cats-core_2.13').dev, false);
  });

  it('AC-2 reads SHA-1 hashes, reads none as direct, and notes why', () => {
    assert.equal(by('org.typelevel:cats-core_2.13').integrity, `sha1-${Buffer.from(SHA1, 'hex').toString('base64')}`);
    assert.equal(by('com.example:nohash').integrity, null);
    assert.equal(parsed.packages.filter((p) => p.direct).length, 0);
    assert.equal(by('org.typelevel:cats-core_2.13').depth, 2);
    assert.deepEqual(parsed.rootDependencies, []);
    assert.match(String(parsed.note), /no direct/);
  });

  it('AC-3 refuses text that is not version 1 JSON, and quotes no input', () => {
    assert.throws(() => parseSbtLock('{"secret-token'), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseSbtLock(JSON.stringify({ lockVersion: 2, dependencies: [] })), /lockVersion 2 is not supported/);
    assert.throws(() => parseSbtLock(JSON.stringify({ lockVersion: 1, dependencies: [{ org: 'secretorg', name: 'x' }] })), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseSbtLock(JSON.stringify({ lockVersion: 1, dependencies: {} })), LockfileError);
  });
});

describe('REQ-099 Scala checks', async () => {
  const { buildSbom } = await import('../lib/sbom.mjs');
  const { integrityMissing } = await import('../lib/score.mjs');

  it('AC-1 routes build.sbt.lock to the Maven adapter', () => {
    const adapter = /** @type {any} */ (adapterForFile('build.sbt.lock'));
    assert.equal(adapter.id, 'maven');
    assert.equal(adapter.osvEcosystem, 'Maven');
    const result = adapter.parse(LOCK, { name: 'build.sbt.lock' });
    assert.ok(result.packages.every((/** @type {any} */ p) => p.ecosystem === 'maven'));
    assert.match(String(result.note), /no direct/);
  });

  it('AC-2 accepts a sha1 integrity in the hash check', () => {
    assert.deepEqual(integrityMissing.run(/** @type {any} */ ({ name: 'a:b', version: '1', ecosystem: 'maven', integrity: `sha1-${Buffer.from(SHA1, 'hex').toString('base64')}`, resolved: null })), []);
  });

  it('AC-3 writes pkg:maven URLs', () => {
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'org.typelevel:cats-core_2.13', version: '2.10.0', ecosystem: 'maven', integrity: null, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:maven/org.typelevel/cats-core_2.13@2.10.0');
  });
});
