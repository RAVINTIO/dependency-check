// Covers the Cargo lockfile parser and the crates.io adapter (REQ-078, REQ-079).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseCargoLock } from '../lib/cargo-lock.mjs';

const HEX = 'd'.repeat(64);
const SRI = `sha256-${Buffer.from(HEX, 'hex').toString('base64')}`;
const REG = 'registry+https://github.com/rust-lang/crates.io-index';

const LOCK = `# generated
version = 4

[[package]]
name = "app"
version = "0.1.0"
dependencies = [
 "lib",
 "serde",
 "rand 0.8.5",
]

[[package]]
name = "lib"
version = "0.1.0"
dependencies = [
 "gitdep",
]

[[package]]
name = "serde"
version = "1.0.0"
source = "${REG}"
checksum = "${HEX}"
dependencies = [
 "itoa",
]

[[package]]
name = "itoa"
version = "1.0.1"
source = "${REG}"
checksum = "${HEX}"

[[package]]
name = "rand"
version = "0.8.5"
source = "${REG}"
checksum = "${HEX}"

[[package]]
name = "rand"
version = "0.7.0"
source = "${REG}"
checksum = "${HEX}"

[[package]]
name = "gitdep"
version = "0.2.0"
source = "git+https://github.com/o/gitdep?rev=abc#abc123"
`;

/** @param {any[]} packages */
const flags = (packages) => Object.fromEntries(packages.map((p) => [`${p.name}@${p.version}`, { direct: p.direct, dev: p.dev, depth: p.depth }]));

describe('REQ-078 Cargo.lock', () => {
  it('AC-1 and AC-2 read crates, member flags, and checksums', () => {
    const { packages, rootDependencies } = parseCargoLock(LOCK);
    assert.deepEqual(flags(packages), {
      'serde@1.0.0': { direct: true, dev: false, depth: 1 },
      'itoa@1.0.1': { direct: false, dev: false, depth: 2 },
      'rand@0.8.5': { direct: true, dev: false, depth: 1 },
      'rand@0.7.0': { direct: false, dev: false, depth: 2 },
      'gitdep@0.2.0': { direct: true, dev: false, depth: 1 },
    });
    assert.equal(packages[0].integrity, SRI);
    assert.equal(packages[0].resolved, REG);
    const git = packages.find((p) => p.name === 'gitdep');
    assert.equal(git?.integrity, null);
    assert.equal(git?.resolved, 'git+https://github.com/o/gitdep?rev=abc#abc123');
    assert.deepEqual(rootDependencies.sort(), ['gitdep', 'rand', 'serde']);
  });

  it('AC-2 reads version 1 checksums from metadata', () => {
    const v1 = `[[package]]\nname = "a"\nversion = "1.0.0"\nsource = "${REG}"\n\n[metadata]\n"checksum a 1.0.0 (${REG})" = "${HEX}"\n`;
    assert.equal(parseCargoLock(v1).packages[0].integrity, SRI);
  });

  it('AC-3 refuses an unknown version and a bad entry', () => {
    assert.throws(() => parseCargoLock('version = 5\n'), new LockfileError('Cargo.lock version 5 is not supported'));
    assert.throws(() => parseCargoLock(`[[package]]\nname = "a b"\nversion = "1"\nsource = "${REG}"\n`), new LockfileError('Cargo.lock holds a package with no valid name'));
  });

  it('wires Cargo.lock to the crates.io adapter', () => {
    const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('Cargo.lock'));
    assert.equal(adapter.id, 'cargo');
    assert.equal(adapter.osvEcosystem, 'crates.io');
    assert.equal(adapter.purlType, 'cargo');
    assert.equal(adapter.manifestFor('Cargo.lock', ''), null);
    assert.ok(adapter.parse(LOCK, { name: 'Cargo.lock' }).packages.every((p) => p.ecosystem === 'cargo'));
  });
});

describe('REQ-079 Rust checks', async () => {
  const { ADAPTERS } = await import('../lib/ecosystems.mjs');
  const { createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-2 serves every adapter id with an OSV ecosystem in the vulnerability check', () => {
    // C++ adapters have no OSV ecosystem (ADR-0045).
    assert.deepEqual([...(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems ?? [])], ADAPTERS.filter((a) => a.osvEcosystem !== null).map((a) => a.id));
  });

  it('AC-1 and AC-3 query crates.io and write pkg:cargo URLs with hashes', async () => {
    const { createOsvClient } = await import('../lib/osv.mjs');
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'serde', version: '1.0.0', ecosystem: 'cargo' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'crates.io');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'serde', version: '1.0.0', ecosystem: 'cargo', integrity: SRI, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:cargo/serde@1.0.0');
    assert.deepEqual(c.hashes, [{ alg: 'SHA-256', content: HEX }]);
  });
});
