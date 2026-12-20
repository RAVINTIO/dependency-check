// Covers linear-time parsing of sbt classpath output.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

import { parseSbtClasspath, SBT_RESOLVED_NOTE } from '../lib/sbt-classpath.mjs';

const CACHE = '/home/u/.cache/coursier/v1/https/repo1.maven.org/maven2';
const rec = (name, version) => ({ name, version, path: `${name}@${version}`, integrity: null, license: null, resolved: null, direct: false, dev: false, inBundle: false, depth: 1 });

describe('sbt classpath parsing stays linear', () => {
  it('parses 400k chars of hostile input in under 200 ms', () => {
    const hostile = '/maven2/a'.repeat(400_000 / 9);
    const start = performance.now();
    const parsed = parseSbtClasspath(hostile);
    const elapsed = performance.now() - start;
    assert.deepStrictEqual(parsed.packages, []);
    assert.ok(elapsed < 200, `took ${elapsed} ms`);
  });

  it('parses hostile entries just under the length cap in under 200 ms', () => {
    const entry = '/maven2/a'.repeat(450);
    const text = Array.from({ length: 100 }, () => entry).join(':');
    const start = performance.now();
    const parsed = parseSbtClasspath(text);
    const elapsed = performance.now() - start;
    assert.deepStrictEqual(parsed.packages, []);
    assert.ok(elapsed < 200, `took ${elapsed} ms`);
  });

  it('reads a valid classpath with several jars exactly', () => {
    const text = [
      '[info] welcome to sbt',
      `/work/app/target/classes:${CACHE}/org/scala-lang/scala-library/2.13.14/scala-library-2.13.14.jar:${CACHE}/com/typesafe/config/1.4.3/config-1.4.3.jar`,
      `${CACHE}/io/netty/netty-all/4.1.0.Final/netty-all-4.1.0.Final-linux.jar;C:\\Users\\u\\coursier\\maven2\\com\\x\\y\\lib\\2.0\\lib-2.0.jar`,
      `${CACHE}/com/typesafe/config/1.4.3/config-1.4.3.jar:${CACHE}/com/a/b/9/c-9.jar:/home/u/.ivy2/local/acme/x/1.0/jars/x.jar`,
    ].join('\r\n');
    assert.deepStrictEqual(parseSbtClasspath(text), {
      packages: [
        rec('org.scala-lang:scala-library', '2.13.14'),
        rec('com.typesafe:config', '1.4.3'),
        rec('io.netty:netty-all', '4.1.0.Final'),
        rec('com.x.y:lib', '2.0'),
      ],
      rootDependencies: [],
      note: SBT_RESOLVED_NOTE,
    });
  });

  it('ignores an entry over 4096 chars', () => {
    const long = `${CACHE}/${'g/'.repeat(2100)}lib/1.0/lib-1.0.jar`;
    assert.ok(long.length > 4096);
    const ok = `${CACHE}/${'g/'.repeat(1900)}lib/1.0/lib-1.0.jar`;
    assert.ok(ok.length <= 4096);
    assert.deepStrictEqual(parseSbtClasspath(`${long}:${ok}`).packages, [rec(`${Array(1900).fill('g').join('.')}:lib`, '1.0')]);
  });
});

it('reads jars wrapped in colour codes, quotes, or spaces', () => {
  const jar = (n) => `/c/maven2/org/a/${n}/1.0/${n}-1.0.jar`;
  const text = `\x1b[0m${jar('b')}\x1b[0m "${jar('c')}" ${jar('d')}`;
  const names = parseSbtClasspath(text).packages.map((p) => `${p.name}@${p.version}`);
  assert.deepStrictEqual(names, ['org.a:b@1.0', 'org.a:c@1.0', 'org.a:d@1.0']);
});
