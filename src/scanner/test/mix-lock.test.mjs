// Covers the Mix lockfile parser and the Hex adapter (REQ-096, REQ-097).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseMixLock } from '../lib/mix-lock.mjs';

const INNER = '5611dca5d4b2c3dd497dec8f68751f1f1a54755e8ed2a966c2633cf885973ad6';
const OUTER = '53cfe5f497ed0e7771ae1a475575603d77425099ba5faef9394932b35020ffcc';
const COMMIT = '79885b6cd1ca072824149389b6ab8899f8b970d1';

const LOCK = `%{
  "decimal": {:hex, :decimal, "2.1.1", "${INNER}", [:mix], [], "hexpm", "${OUTER}"},
  "eini": {:hex, :eini_beam, "2.2.5", "${INNER}", [:rebar3], [], "hexpm", "${OUTER}"},
  "finch": {:git, "https://github.com/sneako/finch.git", "${COMMIT}", [ref: "${COMMIT}", depth: 1]},
  "plug": {:hex, :plug, "1.3.0", "${INNER}", [:mix], [{:mime, "~> 1.0", [hex: :mime, repo: "hexpm", optional: false]}], "hexpm"},
}
`;

describe('REQ-096 Mix lockfiles', () => {
  const parsed = parseMixLock(LOCK);
  const by = (/** @type {string} */ name) => /** @type {any} */ (parsed.packages.find((p) => p.name === name));

  it('AC-1 gives one record per entry, named by the Hex package', () => {
    assert.deepEqual(parsed.packages.map((p) => `${p.name}@${p.version}`), ['decimal@2.1.1', 'eini_beam@2.2.5', `finch@${COMMIT}`, 'plug@1.3.0']);
  });

  it('AC-2 reads hashes and commits, reads none as direct, and notes why', () => {
    assert.equal(by('decimal').integrity, `sha256-${Buffer.from(OUTER, 'hex').toString('base64')}`);
    assert.equal(by('plug').integrity, null);
    assert.equal(by('decimal').resolved, null);
    assert.equal(by('finch').resolved, `git+https://github.com/sneako/finch.git#${COMMIT}`);
    assert.equal(parsed.packages.filter((p) => p.direct || p.dev).length, 0);
    assert.equal(by('decimal').depth, 2);
    assert.deepEqual(parsed.rootDependencies, []);
    assert.match(String(parsed.note), /no direct/);
  });

  it('AC-3 refuses text that is not a Mix map or holds an unknown entry, and quotes no input', () => {
    assert.throws(() => parseMixLock('secret-token'), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseMixLock('%{\n  "secretpkg": {:path, "../secret"},\n}\n'), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseMixLock('%{\n  "a": {:hex, :a,\n    "1.0.0"},\n}\n'), LockfileError);
    assert.deepEqual(parseMixLock('%{}\n').packages, []);
  });

  it('routes mix.lock to the hex adapter', () => {
    const adapter = /** @type {any} */ (adapterForFile('mix.lock'));
    assert.equal(adapter.id, 'hex');
    assert.equal(adapter.manifestFor('mix.lock', ''), null);
    const result = adapter.parse(LOCK, { name: 'mix.lock' });
    assert.ok(result.packages.every((/** @type {any} */ p) => p.ecosystem === 'hex'));
    assert.match(String(result.note), /no direct/);
  });
});

describe('REQ-097 Elixir checks', async () => {
  const { createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-1 to AC-3 query Hex, serve hex, and write pkg:hex URLs', async () => {
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('hex'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'plug', version: '1.3.0', ecosystem: 'hex' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'Hex');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'plug', version: '1.3.0', ecosystem: 'hex', integrity: null, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:hex/plug@1.3.0');
  });
});
