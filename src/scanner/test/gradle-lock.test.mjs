// Covers the Gradle lockfile parser and the Maven adapter (REQ-086, REQ-087).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseGradleLock } from '../lib/gradle-lock.mjs';

const LOCK = `# This is a Gradle generated file for dependency locking.
# Manual edits can break the build and are not advised.
# This file is expected to be part of source control.
com.fasterxml.jackson.core:jackson-databind:2.9.8=compileClasspath,runtimeClasspath,testCompileClasspath,testRuntimeClasspath
junit:junit:4.12=testCompileClasspath,testRuntimeClasspath
org.apache.logging.log4j:log4j-core:2.14.1=runtimeClasspath

empty=annotationProcessor,testAnnotationProcessor
`;

describe('REQ-086 Gradle lockfiles', () => {
  const parsed = parseGradleLock(LOCK);
  const by = (/** @type {string} */ name) => /** @type {any} */ (parsed.packages.find((p) => p.name === name));

  it('AC-1 gives one record per dependency line, and none for comment or empty lines', () => {
    assert.deepEqual(parsed.packages.map((p) => `${p.name}@${p.version}`), ['com.fasterxml.jackson.core:jackson-databind@2.9.8', 'junit:junit@4.12', 'org.apache.logging.log4j:log4j-core@2.14.1']);
    assert.equal(by('junit:junit').integrity, null);
  });

  it('AC-2 reads test-only lines as dev, reads none as direct, and notes why', () => {
    assert.equal(by('junit:junit').dev, true);
    assert.equal(by('com.fasterxml.jackson.core:jackson-databind').dev, false);
    assert.equal(by('org.apache.logging.log4j:log4j-core').dev, false);
    assert.equal(parsed.packages.filter((p) => p.direct).length, 0);
    assert.equal(by('junit:junit').depth, 2);
    assert.deepEqual(parsed.rootDependencies, []);
    assert.match(String(parsed.note), /no direct/);
  });

  it('AC-3 refuses a line it cannot read, names the line, and quotes no input', () => {
    assert.throws(() => parseGradleLock('# c\nsecret-token-value\n'), (e) => e instanceof LockfileError && /line 2/.test(e.message) && !e.message.includes('secret'));
    assert.throws(() => parseGradleLock('a:b=runtimeClasspath\n'), /line 1/);
    assert.throws(() => parseGradleLock('a:b:1.0=\n'), /line 1/);
  });

  it('routes gradle.lockfile to the maven adapter', () => {
    const adapter = /** @type {any} */ (adapterForFile('gradle.lockfile'));
    assert.equal(adapter.id, 'maven');
    assert.equal(adapter.manifestFor('gradle.lockfile', ''), 'gradle/verification-metadata.xml');
    const result = adapter.parse(LOCK, { name: 'gradle.lockfile' });
    assert.ok(result.packages.every((/** @type {any} */ p) => p.ecosystem === 'maven'));
    assert.match(String(result.note), /no direct/);
  });
});

describe('REQ-087 Java checks', async () => {
  const { createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-1 to AC-3 query Maven, serve maven, and write pkg:maven/group/artifact URLs', async () => {
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('maven'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'junit:junit', version: '4.12', ecosystem: 'maven' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'Maven');
    assert.equal(bodies[0].queries[0].package.name, 'junit:junit');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'org.apache.logging.log4j:log4j-core', version: '2.14.1', ecosystem: 'maven', integrity: null, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1');
  });
});
