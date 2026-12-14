// Covers the SwiftPM lockfile parser and the SwiftURL adapter (REQ-090, REQ-091).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseSwiftResolved } from '../lib/swift-resolved.mjs';

const V2 = JSON.stringify({
  version: 2,
  pins: [
    { identity: 'swift-nio', kind: 'remoteSourceControl', location: 'https://github.com/Apple/swift-nio.git', state: { revision: 'aaa111', version: '2.0.0' } },
    { identity: 'sourcekitten', kind: 'remoteSourceControl', location: 'git@github.com:jpsim/SourceKitten.git', state: { branch: 'main', revision: 'bbb222' } },
    { identity: 'local', kind: 'localSourceControl', location: '/Users/me/local', state: { revision: 'ccc333' } },
    { identity: 'shared', kind: 'fileSystem', location: '../shared' },
    { identity: 'mona.linkedlist', kind: 'registry', location: '', state: { version: '1.0.0' } },
  ],
});

const V1 = JSON.stringify({
  object: { pins: [{ package: 'Yams', repositoryURL: 'https://github.com/jpsim/Yams', state: { branch: null, revision: 'ddd444', version: '5.0.6' } }] },
  version: 1,
});

describe('REQ-090 SwiftPM lockfiles', () => {
  const parsed = parseSwiftResolved(V2);
  const by = (/** @type {string} */ name) => /** @type {any} */ (parsed.packages.find((p) => p.name === name));

  it('AC-1 gives one record per remote pin, named by its URL, and none for local pins', () => {
    assert.deepEqual(parsed.packages.map((p) => `${p.name}@${p.version}`), ['github.com/apple/swift-nio@2.0.0', 'github.com/jpsim/sourcekitten@bbb222', 'mona.linkedlist@1.0.0']);
    assert.deepEqual(parseSwiftResolved(V1).packages.map((p) => `${p.name}@${p.version}`), ['github.com/jpsim/yams@5.0.6']);
    assert.equal(by('github.com/apple/swift-nio').resolved, 'git+https://github.com/Apple/swift-nio.git#aaa111');
    assert.equal(by('github.com/apple/swift-nio').integrity, null);
    assert.equal(by('mona.linkedlist').resolved, null);
  });

  it('AC-2 reads a branch pin by revision, reads none as direct, and notes why', () => {
    assert.equal(by('github.com/jpsim/sourcekitten').version, 'bbb222');
    assert.equal(parsed.packages.filter((p) => p.direct || p.dev).length, 0);
    assert.equal(by('github.com/apple/swift-nio').depth, 2);
    assert.deepEqual(parsed.rootDependencies, []);
    assert.match(String(parsed.note), /no direct/);
  });

  it('AC-3 refuses text that is not SwiftPM JSON and quotes no input', () => {
    assert.throws(() => parseSwiftResolved('{"secret-token'), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseSwiftResolved(JSON.stringify({ version: 4, pins: [] })), /version 4 is not supported/);
    assert.throws(() => parseSwiftResolved(JSON.stringify({ version: 2, pins: [{ kind: 'remoteSourceControl', location: 'https://x.test/a', state: {} }] })), LockfileError);
    assert.throws(() => parseSwiftResolved(JSON.stringify({ version: 2, pins: {} })), LockfileError);
  });

  it('routes Package.resolved to the swift adapter', () => {
    const adapter = /** @type {any} */ (adapterForFile('Package.resolved'));
    assert.equal(adapter.id, 'swift');
    assert.equal(adapter.manifestFor('Package.resolved', ''), null);
    const result = adapter.parse(V2, { name: 'Package.resolved' });
    assert.ok(result.packages.every((/** @type {any} */ p) => p.ecosystem === 'swift'));
    assert.match(String(result.note), /no direct/);
  });
});

describe('REQ-091 Swift checks', async () => {
  const { createKnownVulnerabilityCheck, lowestFix } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-1 to AC-3 query SwiftURL, serve swift, and write pkg:swift URLs', async () => {
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('swift'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'github.com/apple/swift-nio', version: '2.0.0', ecosystem: 'swift' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'SwiftURL');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'github.com/apple/swift-nio', version: '2.0.0', ecosystem: 'swift', integrity: null, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:swift/github.com/apple/swift-nio@2.0.0');
  });

  it('matches SwiftURL names without case in the fix check', () => {
    const record = { affected: [{ package: { ecosystem: 'SwiftURL', name: 'github.com/Apple/swift-nio' }, ranges: [{ type: 'SEMVER', events: [{ introduced: '0' }, { fixed: '2.29.1' }] }] }] };
    assert.equal(lowestFix(record, /** @type {any} */ ({ name: 'github.com/apple/swift-nio', version: '2.0.0', ecosystem: 'swift' })), '2.29.1');
  });
});
