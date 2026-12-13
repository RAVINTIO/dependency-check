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
    assert.equal(adapterForFile('yarn.lock'), null);
    assert.equal(adapterForFile('a/package-lock.json'), null);
    assert.equal(adapterForFile('__proto__'), null);
  });

  it('lists every lockfile name once and freezes the registry', () => {
    assert.deepEqual(LOCKFILE_NAMES, ['package-lock.json']);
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

  it('gives every shipped check an npm-only ecosystems list', () => {
    const dir = new URL('../lib/checks/', import.meta.url);
    for (const file of readdirSync(dir)) {
      const text = readFileSync(new URL(file, dir), 'utf8');
      assert.match(text, /^\s+ecosystems: NPM_ONLY,$/m, `${file} names no ecosystems`);
    }
  });
});
