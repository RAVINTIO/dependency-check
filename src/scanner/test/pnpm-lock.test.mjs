// Covers pnpm-lock.yaml files in versions 5.x, 6.x, and 9.x (REQ-069).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { adapterForFile } from '../lib/ecosystems.mjs';
import { LockfileError } from '../lib/lockfile.mjs';
import { parsePnpmLock } from '../lib/pnpm-lock.mjs';
import { runScan } from '../lib/scan.mjs';

const lines = (/** @type {string[]} */ ...items) => `${items.join('\n')}\n`;

// One graph in three forms. Importer `.` needs a, dev b (with peer c), and dev-links packages/x.
// packages/x needs d and dev e. a needs c. b needs c and f.
const V5 = lines(
  'lockfileVersion: 5.4',
  '',
  'importers:',
  '',
  '  .:',
  '    specifiers:',
  '      a: ^1.0.0',
  '      b: ^2.0.0',
  '      x: workspace:*',
  '    dependencies:',
  '      a: 1.0.0',
  '    devDependencies:',
  '      b: 2.0.0_c@3.0.0',
  '      x: link:packages/x',
  '',
  '  packages/x:',
  '    specifiers:',
  '      d: ^4.0.0',
  '      e: ^5.0.0',
  '    dependencies:',
  '      d: 4.0.0',
  '    devDependencies:',
  '      e: 5.0.0',
  '',
  'packages:',
  '',
  '  /a/1.0.0:',
  '    resolution: {integrity: sha512-AA==}',
  '    dependencies:',
  '      c: 3.0.0',
  '    dev: false',
  '',
  '  /b/2.0.0_c@3.0.0:',
  '    resolution: {integrity: sha512-BB==}',
  '    peerDependencies:',
  '      c: ^3.0.0',
  '    dependencies:',
  '      c: 3.0.0',
  '      f: 6.0.0',
  '    dev: true',
  '',
  '  /c/3.0.0:',
  '    resolution: {integrity: sha512-CC==}',
  '',
  '  /d/4.0.0:',
  '    resolution: {integrity: sha512-DD==}',
  '    dev: false',
  '',
  '  /e/5.0.0:',
  '    resolution: {integrity: sha512-EE==}',
  '    dev: true',
  '',
  '  /f/6.0.0:',
  '    resolution: {integrity: sha512-FF==}',
  '    dev: true',
);

const importers6 = [
  'importers:',
  '',
  '  .:',
  '    dependencies:',
  '      a:',
  '        specifier: ^1.0.0',
  '        version: 1.0.0',
  '    devDependencies:',
  '      b:',
  '        specifier: ^2.0.0',
  '        version: 2.0.0(c@3.0.0)',
  '      x:',
  '        specifier: workspace:*',
  '        version: link:packages/x',
  '',
  '  packages/x:',
  '    dependencies:',
  '      d:',
  '        specifier: ^4.0.0',
  '        version: 4.0.0',
  '    devDependencies:',
  '      e:',
  '        specifier: ^5.0.0',
  '        version: 5.0.0',
  '',
];

const V6 = lines(
  "lockfileVersion: '6.0'",
  '',
  ...importers6,
  'packages:',
  '',
  '  /a@1.0.0:',
  '    resolution: {integrity: sha512-AA==}',
  '    dependencies:',
  '      c: 3.0.0',
  '    dev: false',
  '',
  '  /b@2.0.0(c@3.0.0):',
  '    resolution: {integrity: sha512-BB==}',
  '    peerDependencies:',
  '      c: ^3.0.0',
  '    dependencies:',
  '      c: 3.0.0',
  '      f: 6.0.0',
  '    dev: true',
  '',
  '  /c@3.0.0:',
  '    resolution: {integrity: sha512-CC==}',
  '',
  '  /d@4.0.0:',
  '    resolution: {integrity: sha512-DD==}',
  '',
  '  /e@5.0.0:',
  '    resolution: {integrity: sha512-EE==}',
  '',
  '  /f@6.0.0:',
  '    resolution: {integrity: sha512-FF==}',
);

const V9 = lines(
  "lockfileVersion: '9.0'",
  '',
  'settings:',
  '  autoInstallPeers: true',
  '',
  ...importers6,
  'packages:',
  '',
  '  a@1.0.0:',
  '    resolution: {integrity: sha512-AA==}',
  '',
  '  b@2.0.0:',
  '    resolution: {integrity: sha512-BB==}',
  '    peerDependencies:',
  '      c: ^3.0.0',
  '',
  '  c@3.0.0:',
  '    resolution: {integrity: sha512-CC==}',
  '',
  '  d@4.0.0:',
  '    resolution: {integrity: sha512-DD==}',
  '',
  '  e@5.0.0:',
  '    resolution: {integrity: sha512-EE==}',
  '',
  '  f@6.0.0:',
  '    resolution: {integrity: sha512-FF==}',
  '',
  'snapshots:',
  '',
  '  a@1.0.0:',
  '    dependencies:',
  '      c: 3.0.0',
  '',
  '  b@2.0.0(c@3.0.0):',
  '    dependencies:',
  '      c: 3.0.0',
  '      f: 6.0.0',
  '',
  '  c@3.0.0: {}',
  '',
  '  d@4.0.0: {}',
  '',
  '  e@5.0.0: {}',
  '',
  '  f@6.0.0: {}',
);

/** [name, version, integrity, direct, dev, depth] for each package, by name. */
const EXPECTED = [
  ['a', '1.0.0', 'sha512-AA==', true, false, 1],
  ['b', '2.0.0', 'sha512-BB==', true, true, 1],
  ['c', '3.0.0', 'sha512-CC==', false, false, 2],
  ['d', '4.0.0', 'sha512-DD==', true, false, 1],
  ['e', '5.0.0', 'sha512-EE==', true, true, 1],
  ['f', '6.0.0', 'sha512-FF==', false, true, 2],
];

const summary = (/** @type {import('../lib/lockfile.mjs').PackageVersion[]} */ packages) =>
  packages
    .map((p) => [p.name, p.version, p.integrity, p.direct, p.dev, p.depth])
    .sort((x, y) => String(x[0]).localeCompare(String(y[0])));

/**
 * Asserts that the text fails to parse with the exact message.
 * @param {string} text
 * @param {string} message
 */
function refuses(text, message) {
  assert.throws(() => parsePnpmLock(text), (error) => error instanceof LockfileError && error.message === message);
}

describe('REQ-069 pnpm lockfiles', () => {
  it('AC-1 reads versions 5.4, 6.0, and 9.0 of one graph into the same packages and flags', () => {
    for (const text of [V5, V6, V9]) {
      const { packages, rootDependencies } = parsePnpmLock(text);
      assert.deepEqual(summary(packages), EXPECTED);
      assert.deepEqual(rootDependencies, ['a']);
      assert.ok(packages.every((p) => p.resolved === null && p.license === null && p.inBundle === false));
    }
  });

  it('AC-1 reads a 5.x file with no importers from its top-level maps', () => {
    const text = lines(
      'lockfileVersion: 5.3',
      'specifiers:',
      '  a: ^1.0.0',
      '  e: ^5.0.0',
      'dependencies:',
      '  a: 1.0.0',
      'devDependencies:',
      '  e: 5.0.0',
      'packages:',
      '  /a/1.0.0:',
      '    resolution: {integrity: sha512-AA==}',
      '  /e/5.0.0:',
      '    resolution: {integrity: sha512-EE==}',
    );
    assert.deepEqual(summary(parsePnpmLock(text).packages), [EXPECTED[0], EXPECTED[4]]);
  });

  it('AC-1 reads aliases, scoped names, tarballs, git sources, and name fields', () => {
    const text = lines(
      "lockfileVersion: '9.0'",
      'importers:',
      '  .:',
      '    dependencies:',
      "      '@s/p':",
      '        specifier: ^1.0.0',
      '        version: 1.0.0(@types/node@20.0.0)',
      '      sw-cjs:',
      '        specifier: npm:string-width@^4.2.0',
      '        version: string-width@4.2.3',
      '      t:',
      '        specifier: ^1.0.0',
      '        version: 1.0.0',
      '      g:',
      '        specifier: github:o/g',
      '        version: https://codeload.github.com/o/g/tar.gz/abc',
      '      local:',
      '        specifier: file:local',
      '        version: file:local',
      'packages:',
      "  '@s/p@1.0.0':",
      '    resolution: {integrity: sha512-SP==}',
      '  string-width@4.2.3:',
      '    resolution: {integrity: sha512-SW==}',
      '  t@1.0.0:',
      '    resolution: {integrity: sha512-TT==, tarball: https://npm.example.test/t/-/t-1.0.0.tgz}',
      "  g@https://codeload.github.com/o/g/tar.gz/abc:",
      '    resolution: {repo: https://github.com/o/g.git, commit: abc, type: git}',
      '    version: 2.0.0',
      "  local@file:local:",
      '    resolution: {directory: local, type: directory}',
      '    name: local',
      '    version: 0.0.0',
      'snapshots:',
      "  '@s/p@1.0.0(@types/node@20.0.0)': {}",
      '  string-width@4.2.3: {}',
      '  t@1.0.0: {}',
      '  g@https://codeload.github.com/o/g/tar.gz/abc: {}',
      '  local@file:local: {}',
    );
    const { packages } = parsePnpmLock(text);
    assert.deepEqual(
      packages.map((p) => [p.name, p.version, p.integrity, p.resolved, p.direct]).sort((x, y) => String(x[0]).localeCompare(String(y[0]))),
      [
        ['@s/p', '1.0.0', 'sha512-SP==', null, true],
        ['g', '2.0.0', null, 'git+https://github.com/o/g.git#abc', true],
        ['string-width', '4.2.3', 'sha512-SW==', null, true],
        ['t', '1.0.0', 'sha512-TT==', 'https://npm.example.test/t/-/t-1.0.0.tgz', true],
      ],
    );
  });

  it('AC-2 marks a linked workspace dev dependency direct and dev, and gives the link no record', () => {
    const { packages } = parsePnpmLock(V9);
    const e = packages.find((p) => p.name === 'e');
    assert.equal(e?.direct, true);
    assert.equal(e?.dev, true);
    assert.equal(packages.some((p) => p.name === 'x'), false);
  });

  it('AC-2 reads a pnpm 9 env document, with its packages marked dev', () => {
    const env = lines(
      '---',
      "lockfileVersion: '9.0'",
      'importers:',
      '  .:',
      '    configDependencies: {}',
      '    packageManagerDependencies:',
      '      pnpm:',
      '        specifier: 9.0.0',
      '        version: 9.0.0',
      'packages:',
      '  pnpm@9.0.0:',
      '    resolution: {integrity: sha512-PN==}',
      'snapshots:',
      '  pnpm@9.0.0: {}',
      '',
      '---',
    );
    const { packages } = parsePnpmLock(env + V9);
    assert.deepEqual(summary(packages), [...EXPECTED, ['pnpm', '9.0.0', 'sha512-PN==', true, true, 1]].sort((x, y) => String(x[0]).localeCompare(String(y[0]))));
  });

  it('AC-2 refuses an unknown version, a bad name, and YAML outside the subset', () => {
    refuses("lockfileVersion: '14.0'\nprojects: {}\n", 'pnpm lockfile version 14.0 is not supported');
    refuses('lockfileVersion: 4.0\n', 'pnpm lockfile version 4.0 is not supported');
    refuses('importers: {}\n', 'pnpm lockfile version unknown is not supported');
    refuses('', 'pnpm-lock.yaml holds no document');
    refuses("lockfileVersion: '9.0'\npackages:\n  '..@1.0.0':\n    resolution: {integrity: sha512-AA==}\n", 'pnpm-lock.yaml has a package with a name that is not an npm package name');
    refuses("lockfileVersion: '9.0'\npackages:\n  a@1 0:\n    resolution: {integrity: sha512-AA==}\n", 'pnpm-lock.yaml has a package with a version that is not a plain version');
    refuses("lockfileVersion: '9.0'\npackages: &p {}\n", 'YAML line 2: anchor is not supported');
  });

  it('AC-3 finds pnpm-lock.yaml in a subfolder and reads no package.json', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'pnpm-'));
    try {
      await mkdir(path.join(dir, 'app'));
      await writeFile(path.join(dir, 'app', 'pnpm-lock.yaml'), V9);
      const report = await runScan({ path: dir, checks: [], imports: false, now: () => new Date('2026-12-13T00:00:00Z') });
      const [repo] = report.repos;
      assert.deepEqual(repo.lockfiles, [{ path: 'app/pnpm-lock.yaml', ecosystem: 'npm', status: 'scanned' }]);
      assert.equal(repo.packages.length, 6);
      assert.equal(adapterForFile('pnpm-lock.yaml')?.manifestFor?.('pnpm-lock.yaml', V9), null);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('NFR-074 parses a 5000-package lockfile in under 1 second', () => {
    const items = ["lockfileVersion: '9.0'", 'importers:', '  .:', '    dependencies:'];
    for (let i = 0; i < 5000; i += 1) items.push(`      p${i}:`, `        specifier: ^1.0.0`, `        version: 1.0.${i}`);
    items.push('packages:');
    for (let i = 0; i < 5000; i += 1) items.push(`  p${i}@1.0.${i}:`, `    resolution: {integrity: sha512-${i}==}`, `    engines: {node: '>=18'}`);
    items.push('snapshots:');
    for (let i = 0; i < 5000; i += 1) items.push(`  p${i}@1.0.${i}:`, '    dependencies:', `      p${(i + 1) % 5000}: 1.0.${(i + 1) % 5000}`);
    const text = lines(...items);
    const start = performance.now();
    assert.equal(parsePnpmLock(text).packages.length, 5000);
    assert.ok(performance.now() - start < 1000);
  });
});

describe('REQ-072 pnpm 11 lockfiles', () => {
  // pnpm 11 writes its project document as one flow node over many lines.
  const V13 = `---
lockfileVersion: '9.0'
importers:
  .:
    packageManagerDependencies:
      pnpm:
        specifier: 11.0.0
        version: 11.0.0
packages:
  pnpm@11.0.0:
    resolution: {integrity: sha512-PN==}
snapshots:
  pnpm@11.0.0: {}
---
{
	"lockfileVersion": "13.0",
	"settings": {
		"catalogs": {
			"default": {"a": "1.0.0", "b": {"specifier": "^2.0.0", "version": "2.0.0"}},
			"tools": {"e": "5.0.0"},
		},
	},
	"projects": {
		".": {
			"dependencies": {"a": "catalog:", "sw": "npm:string-width@4.2.3", "x": "workspace:~", "node": "runtime:26.15.0", "gone": "catalog:missing"},
			"devDependencies": {"b": "catalog:", "y": {"specifier": "workspace:*", "version": "link:"}},
		},
		"packages/x": {
			"dependencies": {"d": "4.0.0"},
			"devDependencies": {"e": "catalog:tools"},
		},
	},
	"packages": {
		"a@1.0.0": {"integrity": "sha512-AA==", "dependencies": {"c": "3.0.0"}},
		"b@2.0.0": {"integrity": "sha512-BB==", "dependencies": {"c": "3.0.0", "f": "6.0.0"}},
		"c@3.0.0": {"integrity": "sha512-CC=="},
		"d@4.0.0": {"integrity": "sha512-DD=="},
		"e@5.0.0": {"integrity": "sha512-EE=="},
		"f@6.0.0": {"integrity": "sha512-FF=="},
		"string-width@4.2.3": {"integrity": "sha512-SW=="},
		"gone@9.0.0": {"integrity": "sha512-GG=="},
		"node@runtime:26.15.0": {"resolution": {"type": "variations", "variants": []}},
	},
}
`;

  it('AC-1 reads one package per name and version, with the top-level integrity', () => {
    const { packages } = parsePnpmLock(V13);
    const hashes = Object.fromEntries(packages.map((p) => [p.name, p.integrity]));
    assert.equal(hashes.a, 'sha512-AA==');
    assert.equal(hashes['string-width'], 'sha512-SW==');
    assert.equal(packages.length, 9);
  });

  it('AC-2 sets direct and dev flags through catalogs and aliases, as the 9.0 rules do', () => {
    const { packages, rootDependencies } = parsePnpmLock(V13);
    assert.deepEqual(summary(packages.filter((p) => p.name !== 'pnpm' && p.name !== 'string-width' && p.name !== 'gone')), EXPECTED);
    const flags = Object.fromEntries(packages.map((p) => [p.name, [p.direct, p.dev]]));
    assert.deepEqual(flags['string-width'], [true, false]);
    assert.deepEqual(flags.pnpm, [true, true]);
    assert.deepEqual(rootDependencies, ['a', 'sw']);
  });

  it('AC-3 gives no record for a runtime package, and no root for a workspace value or a catalog miss', () => {
    const { packages } = parsePnpmLock(V13);
    assert.equal(packages.some((p) => p.name === 'node' || p.name === 'x' || p.name === 'y'), false);
    const gone = packages.find((p) => p.name === 'gone');
    assert.deepEqual([gone?.direct, gone?.dev], [false, false]);
  });
});
