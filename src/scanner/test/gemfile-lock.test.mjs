// Covers the Bundler lockfile parser and the RubyGems adapter (REQ-080, REQ-081).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseGemfileLock } from '../lib/gemfile-lock.mjs';

const HEX_A = 'a'.repeat(64);
const HEX_B = 'b'.repeat(64);
const sri = (/** @type {string} */ hex) => `sha256-${Buffer.from(hex, 'hex').toString('base64')}`;

const LOCK = `GIT
  remote: https://github.com/o/raindrops
  revision: abc123
  specs:
    raindrops (0.20.1)

PATH
  remote: .
  specs:
    myapp (1.0.0)
      rack (>= 2.0)

GEM
  remote: https://rubygems.org/
  specs:
    nokogiri (1.19.6)
      racc (~> 1.4)
    nokogiri (1.19.6-x86_64-linux-gnu)
      racc (~> 1.4)
    racc (1.8.1)
    rack (3.1.0)
    rails (8.0.0.beta1)
      rack (>= 2)

PLATFORMS
  ruby
  x86_64-linux

DEPENDENCIES
  myapp!
  nokogiri (~> 1.19)
  raindrops!

CHECKSUMS
  nokogiri (1.19.6) sha256=${HEX_A}
  nokogiri (1.19.6-x86_64-linux-gnu) sha256=${HEX_B}
  rack (3.1.0) sha256=${HEX_A}
  myapp (1.0.0)

BUNDLED WITH
   2.6.2
`;

/** @param {any[]} packages */
const flags = (packages) => Object.fromEntries(packages.map((p) => [`${p.name}@${p.version}`, { direct: p.direct, dev: p.dev, depth: p.depth }]));

describe('REQ-080 Gemfile.lock', () => {
  it('AC-1 and AC-2 read gems, merge platforms, and set flags and hashes', () => {
    const { packages, rootDependencies } = parseGemfileLock(LOCK);
    assert.deepEqual(flags(packages), {
      'raindrops@0.20.1': { direct: true, dev: false, depth: 1 },
      'nokogiri@1.19.6': { direct: true, dev: false, depth: 1 },
      'racc@1.8.1': { direct: false, dev: false, depth: 2 },
      'rack@3.1.0': { direct: true, dev: false, depth: 1 },
      'rails@8.0.0.beta1': { direct: false, dev: false, depth: 2 },
    });
    const byName = Object.fromEntries(packages.map((p) => [p.name, p]));
    assert.equal(byName.nokogiri.integrity, `${sri(HEX_A)} ${sri(HEX_B)}`);
    assert.equal(byName.nokogiri.resolved, 'https://rubygems.org/');
    assert.equal(byName.raindrops.resolved, 'git+https://github.com/o/raindrops#abc123');
    assert.equal(byName.raindrops.integrity, null);
    assert.equal(byName.racc.integrity, null);
    assert.deepEqual(rootDependencies.sort(), ['nokogiri', 'rack', 'raindrops']);
  });

  it('AC-3 refuses a spec line with no version, with its line number', () => {
    assert.throws(() => parseGemfileLock('GEM\n  remote: https://rubygems.org/\n  specs:\n    broken\n'), new LockfileError('Gemfile.lock line 4: spec line is not valid'));
  });

  it('wires Gemfile.lock to the RubyGems adapter', () => {
    const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('Gemfile.lock'));
    assert.equal(adapter.id, 'gem');
    assert.equal(adapter.osvEcosystem, 'RubyGems');
    assert.equal(adapter.purlType, 'gem');
    assert.equal(adapter.manifestFor('Gemfile.lock', ''), null);
    assert.ok(adapter.parse(LOCK, { name: 'Gemfile.lock' }).packages.every((p) => p.ecosystem === 'gem'));
  });
});

describe('REQ-081 Ruby checks', async () => {
  const { createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-1 to AC-3 query RubyGems, serve gem, and write pkg:gem URLs', async () => {
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('gem'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'rack', version: '3.1.0', ecosystem: 'gem' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'RubyGems');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'rack', version: '3.1.0', ecosystem: 'gem', integrity: sri(HEX_A), license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:gem/rack@3.1.0');
    assert.deepEqual(c.hashes, [{ alg: 'SHA-256', content: HEX_A }]);
  });
});
