// Covers the sbt resolver (REQ-131).
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chmod, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { runScan } from '../lib/scan.mjs';
import { findLockfiles } from '../lib/lockfile-search.mjs';
import { createSbtResolver, parseSbtClasspath, SBT_OFF, SBT_RESOLVED_NOTE } from '../lib/sbt-classpath.mjs';

const NOW = () => new Date('2026-12-15T00:00:00Z');
const CACHE = '/home/u/.cache/coursier/v1/https/repo1.maven.org/maven2';
const OUTPUT = [
  '[info] welcome to sbt 1.10.2',
  '[info] loading settings for project app from build.sbt ...',
  `/work/app/target/scala-2.13/classes:${CACHE}/org/scala-lang/scala-library/2.13.14/scala-library-2.13.14.jar:${CACHE}/com/typesafe/config/1.4.3/config-1.4.3.jar`,
  `/work/app/core/target/classes:${CACHE}/com/typesafe/config/1.4.3/config-1.4.3.jar:/home/u/.ivy2/local/acme/x/1.0/jars/x.jar`,
].join('\n');

describe('REQ-131 sbt resolver', () => {
  /** @type {string} */
  let dir;
  before(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'sbt-resolver-'));
    await writeFile(path.join(dir, 'build.sbt'), 'scalaVersion := "2.13.14"\n');
    await mkdir(path.join(dir, 'core'));
    await writeFile(path.join(dir, 'core', 'build.sbt'), '\n');
  });
  after(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('AC-1 reads each Coursier jar on the classpath as a Maven record', async () => {
    const parsed = parseSbtClasspath(OUTPUT);
    assert.deepEqual(parsed.packages.map((p) => `${p.name}@${p.version}`), ['org.scala-lang:scala-library@2.13.14', 'com.typesafe:config@1.4.3']);
    assert.equal(parsed.note, SBT_RESOLVED_NOTE);
    assert.ok(parsed.packages.every((p) => p.direct === false && p.integrity === null && p.dev === false));

    /** @type {string[]} */
    const folders = [];
    const resolveSbt = async (/** @type {string} */ folder) => {
      folders.push(folder);
      return { text: OUTPUT };
    };
    const report = await runScan({ path: dir, checks: [], imports: false, now: NOW, resolveSbt });
    assert.deepEqual(folders, [dir]);
    const [lockfile] = report.repos[0].lockfiles;
    assert.equal(lockfile.path, 'build.sbt');
    assert.equal(lockfile.status, 'scanned');
    assert.equal(report.repos[0].packages.length, 2);
  });

  it('AC-2 skips a root build.sbt without --sbt, and a lock wins over its build.sbt', async () => {
    const report = await runScan({ path: dir, checks: [], imports: false, now: NOW });
    assert.deepEqual(report.repos[0].lockfiles, [{ path: 'build.sbt', ecosystem: 'maven', status: 'skipped', reason: SBT_OFF }]);
    assert.equal(SBT_OFF, 'build.sbt needs the sbt resolver: pass --sbt to run it');
    assert.deepEqual(findLockfiles(['build.sbt', 'build.sbt.lock']).lockfiles, ['build.sbt.lock']);
  });

  it('AC-3 skips a missing or failing sbt, and drops a module build.sbt', async () => {
    assert.deepEqual(findLockfiles(['core/build.sbt', 'build.sbt', 'other/build.sbt']).lockfiles, ['build.sbt']);
    assert.deepEqual(await createSbtResolver({ command: 'sbt-not-installed-here' })(dir), { text: null, reason: 'sbt resolver not found: sbt-not-installed-here is not on PATH' });
    const bin = await mkdtemp(path.join(tmpdir(), 'sbt-bin-'));
    try {
      const failing = path.join(bin, 'sbt-fails');
      await writeFile(failing, '#!/bin/sh\nexit 3\n');
      await chmod(failing, 0o755);
      assert.deepEqual(await createSbtResolver({ command: failing })(dir), { text: null, reason: 'sbt resolver failed: exit 3' });
      const working = path.join(bin, 'sbt-works');
      await writeFile(working, `#!/bin/sh\necho "${CACHE}/com/typesafe/config/1.4.3/config-1.4.3.jar"\n`);
      await chmod(working, 0o755);
      const result = await createSbtResolver({ command: working })(dir);
      assert.equal(parseSbtClasspath(result.text ?? '').packages.length, 1);
    } finally {
      await rm(bin, { recursive: true, force: true });
    }
  });
});
