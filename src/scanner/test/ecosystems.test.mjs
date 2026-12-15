// Covers the ecosystem adapter registry and the check ecosystem filter.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { ADAPTERS, LOCKFILE_NAMES, adapterForFile } from '../lib/ecosystems.mjs';
import { prepareChecks, scorePackage } from '../lib/score.mjs';

describe('req-060-ecosystem-seam: AC-1 adapter lookup', () => {
  it('maps package-lock.json to the npm adapter', () => {
    const adapter = adapterForFile('package-lock.json');
    assert.equal(adapter?.id, 'npm');
    assert.equal(adapter?.osvEcosystem, 'npm');
    assert.equal(adapter?.purlType, 'npm');
  });

  it('gives no adapter for an unknown name or a path', () => {
    assert.equal(adapterForFile('bun.lock'), null);
    assert.equal(adapterForFile('a/package-lock.json'), null);
    assert.equal(adapterForFile('__proto__'), null);
  });

  it('lists every lockfile name once and freezes the registry', () => {
    assert.deepEqual(LOCKFILE_NAMES, ['package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml', 'uv.lock', 'poetry.lock', 'Pipfile.lock', 'pdm.lock', 'pylock.toml', 'requirements.txt', 'go.mod', 'Cargo.lock', 'Gemfile.lock', 'composer.lock', 'packages.lock.json', 'gradle.lockfile', 'pom.xml', 'build.sbt.lock', 'build.sbt', 'Package.resolved', 'pubspec.lock', 'mix.lock', 'renv.lock', 'cabal.project.freeze', 'stack.yaml.lock', 'conan.lock', 'conanfile.txt', 'vcpkg.json']);
    assert.ok(Object.isFrozen(ADAPTERS) && ADAPTERS.every(Object.isFrozen));
  });

  it('tags each parsed package with the adapter id', () => {
    const text = JSON.stringify({ lockfileVersion: 3, packages: { '': { dependencies: { a: '1.0.0' } }, 'node_modules/a': { version: '1.0.0' } } });
    const { packages, rootDependencies } = adapterForFile('package-lock.json')?.parse(text) ?? {};
    assert.deepEqual(packages?.map((p) => [p.name, p.ecosystem]), [['a', 'npm']]);
    assert.deepEqual(rootDependencies, ['a']);
  });
});

describe('req-060-ecosystem-seam: AC-2 check filter', () => {
  const finding = { checkId: 'npm-only', severity: 'warn', points: 30, reason: 'x' };
  const npmOnly = { id: 'npm-only', ecosystems: ['npm'], run: () => [finding] };
  const everyEcosystem = { id: 'any', run: () => [] };

  it('skips a check for a package of another ecosystem', async () => {
    const other = await scorePackage({ name: 'a', version: '1.0.0', ecosystem: 'pypi' }, { checks: [npmOnly, everyEcosystem] });
    assert.deepEqual(other, { score: 0, decision: 'allow', findings: [] });
  });

  it('runs the check for its own ecosystem, and for a package with no ecosystem', async () => {
    for (const pkg of [{ name: 'a', version: '1.0.0', ecosystem: 'npm' }, { name: 'a', version: '1.0.0' }]) {
      const result = await scorePackage(pkg, { checks: [npmOnly] });
      assert.equal(result.decision, 'warn');
    }
  });

  it('prepares a check with only the packages it serves', async () => {
    /** @type {string[][]} */
    const seen = [];
    const check = { id: 'p', ecosystems: ['npm'], prepare: (packages) => { seen.push(packages.map((p) => p.name)); }, run: () => [] };
    await prepareChecks([check], [{ name: 'a', version: '1', ecosystem: 'npm' }, { name: 'b', version: '1', ecosystem: 'go' }], {});
    assert.deepEqual(seen, [['a']]);
  });

  it('gives every shipped check an ecosystems list, npm-only apart from the checks with their own lists', () => {
    const dir = new URL('../lib/checks/', import.meta.url);
    for (const file of readdirSync(dir)) {
      const text = readFileSync(new URL(file, dir), 'utf8');
      const lists = { 'known-vulnerability.mjs': 'SERVED', 'licence.mjs': 'LICENCE_ECOSYSTEMS', 'maintenance-health.mjs': 'LICENCE_ECOSYSTEMS', 'registry-identity.mjs': 'IDENTITY_ECOSYSTEMS', 'reputation.mjs': 'REPUTATION_ECOSYSTEMS' };
      const list = lists[file] ?? 'NPM_ONLY';
      assert.match(text, new RegExp(`^\\s+ecosystems: ${list},$`, 'm'), `${file} names no ecosystems`);
    }
  });
});

describe('req-064-shrinkwrap: AC-1 names and AC-3 same parse', () => {
  it('maps npm-shrinkwrap.json and yarn.lock to the npm adapter', () => {
    assert.equal(adapterForFile('npm-shrinkwrap.json')?.id, 'npm');
    assert.equal(adapterForFile('yarn.lock')?.id, 'npm');
  });

  it('parses a v3 shrinkwrap as it parses the same package-lock.json text', () => {
    const text = JSON.stringify({ lockfileVersion: 3, packages: { '': { dependencies: { a: '1.0.0' } }, 'node_modules/a': { version: '1.0.0', integrity: 'sha512-AA==' } } });
    const adapter = adapterForFile('npm-shrinkwrap.json');
    assert.deepEqual(adapter?.parse(text, { name: 'npm-shrinkwrap.json' }), adapter?.parse(text, { name: 'package-lock.json' }));
  });
});

describe('req-067-manifest-note: companion manifest', () => {
  const npm = adapterForFile('package-lock.json');

  it('names package.json for a yarn.lock and for an npm 6 lockfile', () => {
    assert.equal(npm?.manifestFor('yarn.lock', '# yarn lockfile v1\n'), 'package.json');
    assert.equal(npm?.manifestFor('package-lock.json', '{\n  "name": "x",\n  "lockfileVersion": 1,\n  "requires": true\n}'), 'package.json');
    assert.equal(npm?.manifestFor('npm-shrinkwrap.json', '{"lockfileVersion":1}'), 'package.json');
  });

  it('names no manifest for a v2 or v3 npm lockfile', () => {
    assert.equal(npm?.manifestFor('package-lock.json', '{"lockfileVersion": 3, "packages": {}}'), null);
    assert.equal(npm?.manifestFor('package-lock.json', '{"lockfileVersion": 2}'), null);
    assert.equal(npm?.manifestFor('package-lock.json', '{"lockfileVersion": 10}'), null);
  });
});

describe('req-067-manifest-note: review fixes', () => {
  it('names package.json for any JSON number equal to 1', () => {
    const npm = adapterForFile('package-lock.json');
    assert.equal(npm?.manifestFor('package-lock.json', '{"lockfileVersion":1.0}'), 'package.json');
    assert.equal(npm?.manifestFor('package-lock.json', '{"lockfileVersion": 1e0, "x": 1}'), 'package.json');
    assert.equal(npm?.manifestFor('package-lock.json', '{"lockfileVersion": 1.5}'), null);
  });
});
