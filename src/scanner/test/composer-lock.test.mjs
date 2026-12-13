// Covers the Composer lockfile parser and the Packagist adapter (REQ-082, REQ-083).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseComposerLock, readComposerJson } from '../lib/composer-lock.mjs';

const LOCK = JSON.stringify({
  packages: [
    {
      name: 'symfony/http-kernel',
      version: 'v7.1.0',
      source: { type: 'git', url: 'https://github.com/symfony/http-kernel.git', reference: 'aaa' },
      dist: { type: 'zip', url: 'https://api.github.com/repos/symfony/http-kernel/zipball/aaa', reference: 'aaa', shasum: '' },
      require: { php: '>=8.2', 'psr/log': '^3' },
      license: ['MIT'],
    },
    { name: 'psr/log', version: '3.0.0', require: {}, license: ['MIT', 'Apache-2.0'], dist: { type: 'zip', url: 'https://example.test/log.zip' } },
    { name: 'acme/forked', version: 'dev-main', source: { type: 'git', url: 'https://github.com/acme/forked.git', reference: 'bbb' }, license: [] },
  ],
  'packages-dev': [{ name: 'phpunit/phpunit', version: '11.0.0', require: { 'sebastian/diff': '^6' }, license: ['BSD-3-Clause'] }, { name: 'sebastian/diff', version: '6.0.0', license: 'BSD-3-Clause' }],
});

const MANIFEST = readComposerJson('composer.json', JSON.stringify({ require: { php: '>=8.2', 'ext-ctype': '*', 'symfony/http-kernel': '^7.1', 'acme/forked': 'dev-main' }, 'require-dev': { 'phpunit/phpunit': '^11' } }));

describe('REQ-082 Composer lockfiles', () => {
  const { packages, rootDependencies } = parseComposerLock(LOCK, MANIFEST);
  const by = (/** @type {string} */ name) => /** @type {any} */ (packages.find((p) => p.name === name));

  it('AC-1 gives one record per entry, and packages-dev entries read dev', () => {
    assert.deepEqual(packages.map((p) => `${p.name}@${p.version}`), ['symfony/http-kernel@v7.1.0', 'psr/log@3.0.0', 'acme/forked@dev-main', 'phpunit/phpunit@11.0.0', 'sebastian/diff@6.0.0']);
    assert.equal(by('symfony/http-kernel').dev, false);
    assert.equal(by('phpunit/phpunit').dev, true);
    assert.equal(by('sebastian/diff').dev, true);
    assert.equal(by('psr/log').integrity, null);
    assert.equal(by('acme/forked').resolved, 'git+https://github.com/acme/forked.git#bbb');
    assert.equal(by('psr/log').resolved, 'https://example.test/log.zip');
  });

  it('AC-2 reads direct names from composer.json and licences from the lockfile', () => {
    assert.deepEqual(packages.filter((p) => p.direct).map((p) => p.name), ['symfony/http-kernel', 'acme/forked', 'phpunit/phpunit']);
    assert.deepEqual(rootDependencies, ['symfony/http-kernel', 'acme/forked']);
    assert.equal(by('psr/log').depth, 2);
    assert.equal(by('symfony/http-kernel').depth, 1);
    assert.equal(by('psr/log').license, 'MIT OR Apache-2.0');
    assert.equal(by('sebastian/diff').license, 'BSD-3-Clause');
    assert.equal(by('acme/forked').license, null);
  });

  it('AC-2 reads no direct name and notes it when composer.json is missing', () => {
    const parsed = parseComposerLock(LOCK, null);
    assert.equal(parsed.packages.filter((p) => p.direct).length, 0);
    assert.match(String(parsed.note), /composer\.json/);
  });

  it('AC-3 refuses text that is not Composer JSON and quotes no input', () => {
    assert.throws(() => parseComposerLock('{"secret-token', null), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseComposerLock('[]', null), LockfileError);
    assert.throws(() => parseComposerLock(JSON.stringify({ packages: [{ name: 'a/b' }] }), null), LockfileError);
    assert.throws(() => readComposerJson('composer.json', 'nope'), LockfileError);
  });

  it('routes composer.lock to the composer adapter with the composer.json companion', () => {
    const adapter = /** @type {any} */ (adapterForFile('composer.lock'));
    assert.equal(adapter.id, 'composer');
    assert.equal(adapter.manifestFor('composer.lock', ''), 'composer.json');
    const parsed = adapter.parse(LOCK, { name: 'composer.lock', manifest: MANIFEST });
    assert.ok(parsed.packages.every((/** @type {any} */ p) => p.ecosystem === 'composer'));
  });
});

describe('REQ-083 PHP checks', async () => {
  const { createKnownVulnerabilityCheck, lowestFix } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-1 to AC-3 query Packagist, serve composer, and write pkg:composer URLs', async () => {
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('composer'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'psr/log', version: '3.0.0', ecosystem: 'composer' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'Packagist');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'psr/log', version: '3.0.0', ecosystem: 'composer', integrity: null, license: 'MIT' }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:composer/psr/log@3.0.0');
  });

  it('reads a v-prefixed version without the v in the fix check', () => {
    const record = { affected: [{ package: { ecosystem: 'Packagist', name: 'symfony/http-kernel' }, ranges: [{ type: 'ECOSYSTEM', events: [{ introduced: '0' }, { fixed: '7.1.8' }] }] }] };
    assert.equal(lowestFix(record, /** @type {any} */ ({ name: 'symfony/http-kernel', version: 'v7.1.0', ecosystem: 'composer' })), '7.1.8');
  });
});
