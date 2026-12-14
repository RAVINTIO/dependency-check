// Covers the Maven tree parser, root pom selection, and the resolver skips (REQ-088, REQ-089).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseMavenTree, rootPoms } from '../lib/maven-tree.mjs';

const TREE = `org.example:parent:pom:1.0
+- org.apache.logging.log4j:log4j-core:jar:2.14.1:compile
|  \\- org.apache.logging.log4j:log4j-api:jar:2.14.1:compile
\\- junit:junit:jar:4.12:test
   \\- org.hamcrest:hamcrest-core:jar:1.3:test
org.example:core:jar:1.0
+- org.example:parent:pom:1.0:compile
+- com.fasterxml.jackson.core:jackson-databind:jar:2.9.8:compile
|  +- com.fasterxml.jackson.core:jackson-annotations:jar:2.9.0:compile
|  \\- com.fasterxml.jackson.core:jackson-core:jar:2.9.8:compile
+- io.netty:netty-transport-native-epoll:jar:linux-x86_64:4.1.100.Final:runtime (optional)
+- org.apache.logging.log4j:log4j-api:jar:2.14.1:test
\\- junit:junit:jar:4.12:test
`;

describe('REQ-088 Maven resolver', () => {
  const { packages, rootDependencies } = parseMavenTree(TREE);
  const by = (/** @type {string} */ name) => /** @type {any} */ (packages.find((p) => p.name === name));

  it('AC-1 gives one record per package, and none for module coordinates', () => {
    assert.deepEqual(packages.map((p) => `${p.name}@${p.version}`), [
      'org.apache.logging.log4j:log4j-core@2.14.1',
      'org.apache.logging.log4j:log4j-api@2.14.1',
      'junit:junit@4.12',
      'org.hamcrest:hamcrest-core@1.3',
      'com.fasterxml.jackson.core:jackson-databind@2.9.8',
      'com.fasterxml.jackson.core:jackson-annotations@2.9.0',
      'com.fasterxml.jackson.core:jackson-core@2.9.8',
      'io.netty:netty-transport-native-epoll@4.1.100.Final',
    ]);
    assert.equal(by('junit:junit').integrity, null);
  });

  it('AC-2 reads depth 1 as direct and scope test as dev, unless a runtime line names it', () => {
    assert.equal(by('org.apache.logging.log4j:log4j-core').direct, true);
    assert.equal(by('org.apache.logging.log4j:log4j-core').depth, 1);
    assert.equal(by('com.fasterxml.jackson.core:jackson-core').direct, false);
    assert.equal(by('com.fasterxml.jackson.core:jackson-core').depth, 2);
    assert.equal(by('junit:junit').dev, true);
    assert.equal(by('org.hamcrest:hamcrest-core').dev, true);
    // log4j-api reads test in core, but compile under log4j-core in parent.
    assert.equal(by('org.apache.logging.log4j:log4j-api').dev, false);
    assert.equal(by('org.apache.logging.log4j:log4j-api').direct, true);
    assert.deepEqual(rootDependencies, ['org.apache.logging.log4j:log4j-core', 'org.apache.logging.log4j:log4j-api', 'com.fasterxml.jackson.core:jackson-databind', 'io.netty:netty-transport-native-epoll']);
  });

  it('AC-3 refuses a tree line it cannot read, names the line, and quotes no input', () => {
    assert.throws(() => parseMavenTree('org.example:p:pom:1.0\n+- secret:token\n'), (e) => e instanceof LockfileError && /line 2/.test(e.message) && !e.message.includes('secret'));
    assert.throws(() => parseMavenTree('+- a:b:jar:1.0:compile\n'), /line 1/);
  });

  it('lists only root pom.xml files and routes them to the maven adapter', () => {
    assert.deepEqual(rootPoms(['pom.xml', 'core/pom.xml', 'core/sub/pom.xml', 'tools/pom.xml', 'web/package-lock.json']), ['pom.xml']);
    assert.deepEqual(rootPoms(['a/pom.xml', 'a/b/pom.xml', 'c/pom.xml']), ['a/pom.xml', 'c/pom.xml']);
    assert.equal(/** @type {any} */ (adapterForFile('pom.xml')).id, 'maven');
    assert.ok(/** @type {any} */ (adapterForFile('pom.xml')).parse(TREE, { name: 'pom.xml' }).packages.every((/** @type {any} */ p) => p.ecosystem === 'maven'));
  });
});

describe('REQ-089 Resolver skips', async () => {
  const { runScan } = await import('../lib/scan.mjs');
  const quiet = [];
  const NOW = () => new Date('2026-12-14T00:00:00Z');
  const dir = await mkdtemp(path.join(tmpdir(), 'maven-'));
  await mkdir(path.join(dir, 'core'));
  await writeFile(path.join(dir, 'pom.xml'), '<project/>');
  await writeFile(path.join(dir, 'core', 'pom.xml'), '<project/>');

  it('AC-1 skips a root pom.xml without --maven and names the flag', async () => {
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    assert.deepEqual(report.repos[0].lockfiles, [{ path: 'pom.xml', ecosystem: 'maven', status: 'skipped', reason: 'pom.xml needs the Maven resolver: pass --maven to run it' }]);
    assert.equal(report.summary.unreadLockfiles, 1);
  });

  it('AC-1 runs the resolver with --maven and scans its tree', async () => {
    /** @type {string[]} */
    const folders = [];
    const resolveMaven = async (/** @type {string} */ folder) => {
      folders.push(folder);
      return { text: TREE };
    };
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW, resolveMaven });
    assert.deepEqual(folders, [dir]);
    assert.equal(report.repos[0].lockfiles[0].status, 'scanned');
    assert.equal(report.repos[0].packages.length, 8);
  });

  it('AC-3 skips with the cause when the resolver fails', async () => {
    const resolveMaven = async () => ({ text: null, reason: 'Maven resolver failed: exit 1' });
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW, resolveMaven });
    assert.equal(report.repos[0].lockfiles[0].reason, 'Maven resolver failed: exit 1');
    await rm(dir, { recursive: true, force: true });
  });

  it('AC-1 the real resolver reports a missing mvn program as a skip', async () => {
    const { createMavenResolver } = await import('../lib/maven-tree.mjs');
    const resolve = createMavenResolver({ command: 'mvn-not-installed-here' });
    assert.deepEqual(await resolve(tmpdir()), { text: null, reason: 'Maven resolver not found: mvn-not-installed-here is not on PATH' });
  });
});
