// Covers SHA-256 and SHA-1 hashes (REQ-141) and SHA-256 hashes for Maven and sbt resolved records (REQ-132).
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chmod, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { HASH_PREFIX, hashMavenJars, hashSbtJars } from '../lib/jar-hashes.mjs';
import { createSbtResolver, parseSbtClasspath } from '../lib/sbt-classpath.mjs';
import { createMavenResolver, parseMavenTree } from '../lib/maven-tree.mjs';

const sri = (/** @type {string} */ text) => `sha256-${createHash('sha256').update(text).digest('base64')} sha1-${createHash('sha1').update(text).digest('base64')}`;
const TREE = 'com.acme:app:jar:1.0.0\n+- com.acme:lib:jar:1.0.0:compile\n\\- com.acme:gone:jar:2.0.0:compile\n';

describe('REQ-132 resolved hashes', () => {
  /** @type {string} */
  let root;
  /** @type {string} */
  let cache;
  /** @type {string} */
  let m2;
  before(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'jar-hashes-'));
    cache = path.join(root, 'coursier', 'maven2');
    m2 = path.join(root, 'm2');
    for (const base of [cache, m2]) {
      await mkdir(path.join(base, 'com', 'acme', 'lib', '1.0.0'), { recursive: true });
      await writeFile(path.join(base, 'com', 'acme', 'lib', '1.0.0', 'lib-1.0.0.jar'), 'lib jar');
    }
    await writeFile(path.join(root, 'outside.jar'), 'outside');
  });
  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('AC-1 gives an sbt record the SHA-256 of its classpath jar', async () => {
    const jar = path.join(cache, 'com', 'acme', 'lib', '1.0.0', 'lib-1.0.0.jar');
    const text = `${jar}:${path.join(root, 'outside.jar')}`;
    const lines = await hashSbtJars(text);
    assert.equal(lines, `${HASH_PREFIX} com.acme:lib@1.0.0 ${createHash('sha256').update('lib jar').digest('hex')} ${createHash('sha1').update('lib jar').digest('hex')}\n`);
    const [pkg] = parseSbtClasspath(`${text}\n${lines}`).packages;
    assert.equal(pkg.integrity, sri('lib jar'));

    const bin = path.join(root, 'sbt-works');
    await writeFile(bin, `#!/bin/sh\necho "${jar}"\n`);
    await chmod(bin, 0o755);
    const resolved = await createSbtResolver({ command: bin })(root);
    assert.equal(parseSbtClasspath(resolved.text ?? '').packages[0].integrity, sri('lib jar'));
  });

  it('AC-2 gives a Maven record the SHA-256 of its jar in the local repo', async () => {
    const lines = await hashMavenJars(parseMavenTree(TREE).packages, { repo: m2 });
    const parsed = parseMavenTree(`${TREE}${lines}`);
    const byName = Object.fromEntries(parsed.packages.map((p) => [p.name, p.integrity]));
    assert.deepEqual(byName, { 'com.acme:lib': sri('lib jar'), 'com.acme:gone': null });

    const bin = path.join(root, 'mvn-works');
    await writeFile(bin, `#!/bin/sh\nfor a in "$@"; do case "$a" in -DoutputFile=*) printf '${TREE.replace(/\\/g, '\\\\').replace(/\n/g, '\\n')}' > "\${a#-DoutputFile=}";; esac; done\n`);
    await chmod(bin, 0o755);
    const resolved = await createMavenResolver({ command: bin, repo: m2 })(root);
    assert.equal(parseMavenTree(resolved.text ?? '').packages.find((p) => p.name === 'com.acme:lib')?.integrity, sri('lib jar'));
  });

  it('REQ-141 AC-2 reads a hash line with no SHA-1 field', () => {
    const hex = createHash('sha256').update('old').digest('hex');
    const [pkg] = parseMavenTree(`${TREE}${HASH_PREFIX} com.acme:lib@1.0.0 ${hex}\n`).packages.filter((p) => p.name === 'com.acme:lib');
    assert.equal(pkg.integrity, `sha256-${Buffer.from(hex, 'hex').toString('base64')}`);
  });

  it('AC-3 keeps no hash for a missing jar and reads text with no hash lines', async () => {
    assert.equal(await hashSbtJars(`${cache}/com/acme/none/1.0.0/none-1.0.0.jar`), '');
    assert.ok(parseSbtClasspath(`${cache}/com/acme/none/1.0.0/none-1.0.0.jar`).packages.every((p) => p.integrity === null));
    assert.ok(parseMavenTree(TREE).packages.every((p) => p.integrity === null));
    assert.throws(() => parseMavenTree(`${TREE}${HASH_PREFIX} bad\n`));
  });
});
