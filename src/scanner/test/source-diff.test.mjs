import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  CHECK_ID,
  FOLDER_REASON,
  TARBALL_REASON,
  TREE_REASON,
  createSourceDiffCheck,
  injectedFiles,
  packageFolder,
} from '../lib/checks/source-diff.mjs';

const SHA512_A = `sha512-${Buffer.alloc(64, 1).toString('base64')}`;
const HEX_A = Buffer.alloc(64, 1).toString('hex');
const REPO = 'https://github.com/acme/widget';
const COMMIT = 'a'.repeat(40);

const tree = (...paths) => new Set(paths);

/** Builds a lockfile entry on the npm registry. */
function entry(name = 'widget', version = '1.0.0', integrity = SHA512_A) {
  const file = name.split('/').pop();
  return { name, version, integrity, resolved: `https://registry.npmjs.org/${name}/-/${file}-${version}.tgz` };
}

function fakeRegistry({ provenance = true, directory = null } = {}) {
  return {
    async packument() {
      return {
        found: true,
        versions: { '1.0.0': { dist: { integrity: SHA512_A }, provenance, repository: REPO, directory } },
        time: { '1.0.0': '2026-01-01T00:00:00Z' },
      };
    },
  };
}

const okVerify = () => ({
  status: 'ok',
  statement: { subject: [{ name: 'pkg:npm/widget@1.0.0', digest: { sha512: HEX_A } }] },
  repo: REPO,
  commit: COMMIT,
});

function fakeClients({ files = ['lib/index.js'], paths = tree('package.json', 'lib/index.js'), names = {} } = {}) {
  const calls = { tarball: [], tree: [], name: [] };
  return {
    calls,
    attestations: { provenance: async () => ({ found: true, bundle: {} }) },
    tarballs: {
      async files(name, version, sha) {
        calls.tarball.push([name, version, sha]);
        if (files instanceof Error) throw files;
        return files;
      },
    },
    sourceTrees: {
      async paths(repo, sha) {
        calls.tree.push([repo, sha]);
        if (paths instanceof Error) throw paths;
        return paths;
      },
      async packageName(repo, sha, folder) {
        calls.name.push(folder);
        return names[folder] ?? null;
      },
    },
  };
}

function check(clients, options = {}) {
  return createSourceDiffCheck({
    registry: options.registry ?? fakeRegistry(),
    attestations: clients.attestations,
    tarballs: clients.tarballs,
    sourceTrees: clients.sourceTrees,
    verify: options.verify ?? okVerify,
    enabled: options.enabled,
  });
}

const warn = (count) => ({
  checkId: CHECK_ID,
  severity: 'warn',
  points: 40,
  reason: `${count} tarball file${count === 1 ? '' : 's'} absent from the source commit, beside its source files`,
});

describe('REQ-039 source diff rules', () => {
  it('exports the check id', () => {
    assert.equal(CHECK_ID, 'source-diff');
  });

  it('AC-1 warns on a file beside source files that the commit lacks', async () => {
    const clients = fakeClients({ files: ['lib/index.js', 'lib/extra.js', 'package.json'] });
    assert.deepEqual(await check(clients).run(entry(), {}), [warn(1)]);
    assert.deepEqual(clients.calls.tarball, [['widget', '1.0.0', HEX_A]]);
    assert.deepEqual(clients.calls.tree, [[REPO, COMMIT]]);
  });

  it('AC-2 gives no finding for build output, declarations, maps, and npm files', async () => {
    const clients = fakeClients({
      files: ['dist/index.js', 'dist/index.d.ts', 'index.js.map', 'LICENSE', 'README.md', 'package.json', 'lib/index.js'],
    });
    assert.deepEqual(await check(clients).run(entry(), {}), []);
  });

  it('AC-3 picks the monorepo folder whose package.json name matches', async () => {
    const paths = tree('package.json', 'packages/a/package.json', 'packages/b/package.json', 'packages/b/src/x.ts');
    const folder = await packageFolder(['dist/index.js', 'package.json'], paths, {
      name: 'widget',
      nameOf: async (path) => ({ '': 'root', 'packages/a': 'other', 'packages/b': 'widget' })[path] ?? null,
    });
    assert.equal(folder, 'packages/b');
  });

  it('warns on a root-level script that the commit lacks, beside a root script it holds', async () => {
    const clients = fakeClients({
      files: ['cli.js', 'install.js', 'index.d.ts', 'notes.txt', 'lib/index.js'],
      paths: tree('package.json', 'cli.js', 'lib/index.js'),
    });
    assert.deepEqual(await check(clients).run(entry(), {}), [warn(1)]);
  });

  it('counts every flagged file in one finding', async () => {
    const clients = fakeClients({
      files: ['lib/index.js', 'lib/a.js', 'lib/b.js', 'build.sh', 'postinstall.sh'],
      paths: tree('package.json', 'build.sh', 'lib/index.js'),
      names: { '': 'widget' },
    });
    assert.deepEqual(await check(clients).run(entry(), {}), [warn(3)]);
  });

  it('sends no call without verified provenance, a repo, or a commit', async () => {
    for (const verify of [
      () => ({ ...okVerify(), status: 'trust' }),
      () => ({ ...okVerify(), repo: null }),
      () => ({ ...okVerify(), commit: null }),
      () => ({ ...okVerify(), statement: { subject: [{ name: 'pkg:npm/widget@1.0.0', digest: { sha512: 'b'.repeat(128) } }] } }),
    ]) {
      const clients = fakeClients();
      assert.deepEqual(await check(clients, { verify }).run(entry(), {}), []);
      assert.equal(clients.calls.tarball.length + clients.calls.tree.length, 0);
    }
    const unmarked = fakeClients();
    assert.deepEqual(await check(unmarked, { registry: fakeRegistry({ provenance: false }) }).run(entry(), {}), []);
    assert.equal(unmarked.calls.tarball.length, 0);
  });

  it('sends no call when the check is off', async () => {
    const clients = fakeClients();
    assert.deepEqual(await check(clients, { enabled: false }).run(entry(), {}), []);
    assert.equal(clients.calls.tarball.length, 0);
  });

  it('skips other-host and git entries', async () => {
    const clients = fakeClients();
    const other = { ...entry(), resolved: 'https://npm.corp.example/widget/-/widget-1.0.0.tgz' };
    assert.deepEqual(await check(clients).run(other, {}), []);
    assert.equal(clients.calls.tarball.length, 0);
  });

  it('gives info findings when the tarball, the tree, or the folder fails', async () => {
    const tarballError = Object.assign(new Error('x'), { kind: 'status' });
    const treeError = Object.assign(new Error('x'), { kind: 'truncated' });
    const failedTarball = await check(fakeClients({ files: tarballError })).run(entry(), {});
    assert.deepEqual(failedTarball, [{ checkId: CHECK_ID, severity: 'info', points: 0, reason: `${TARBALL_REASON} (status)` }]);
    const failedTree = await check(fakeClients({ paths: treeError })).run(entry(), {});
    assert.deepEqual(failedTree, [{ checkId: CHECK_ID, severity: 'info', points: 0, reason: `${TREE_REASON} (truncated)` }]);
    const noFolder = await check(fakeClients({ paths: tree('src/a.ts') })).run(entry(), {});
    assert.deepEqual(noFolder, [{ checkId: CHECK_ID, severity: 'info', points: 0, reason: FOLDER_REASON }]);
  });

  it('gives no finding on a tarball hash mismatch, as registry identity blocks it', async () => {
    const hashError = Object.assign(new Error('x'), { kind: 'hash' });
    assert.deepEqual(await check(fakeClients({ files: hashError })).run(entry(), {}), []);
  });

  it('reads each version once across prepare and run, with at most 4 tarballs in flight', async () => {
    let inFlight = 0;
    let peak = 0;
    const clients = fakeClients();
    const files = clients.tarballs.files;
    clients.tarballs.files = async (...args) => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 2));
      inFlight -= 1;
      return files(...args);
    };
    const registry = {
      async packument(name) {
        return {
          found: true,
          versions: { '1.0.0': { dist: { integrity: SHA512_A }, provenance: true, repository: REPO, directory: null } },
          time: {},
          name,
        };
      },
    };
    const verify = (bundle) => okVerify(bundle);
    const subject = (name) => ({ subject: [{ name: `pkg:npm/${name}@1.0.0`, digest: { sha512: HEX_A } }] });
    clients.attestations.provenance = async (name) => ({ found: true, bundle: { name } });
    const sourceDiff = createSourceDiffCheck({
      registry,
      attestations: clients.attestations,
      tarballs: clients.tarballs,
      sourceTrees: clients.sourceTrees,
      verify: (bundle) => ({ ...verify(bundle), statement: subject(bundle.name) }),
    });
    const packages = Array.from({ length: 10 }, (_, i) => entry(`pkg-${i}`));
    await sourceDiff.prepare(packages, {});
    for (const pkg of packages) await sourceDiff.run(pkg, {});
    assert.equal(clients.calls.tarball.length, 10);
    assert.ok(peak <= 4, `peak ${peak}`);
  });
});

describe('REQ-039 source diff helpers', () => {
  it('uses the repository directory when its package.json name matches', async () => {
    const paths = tree('package.json', 'packages/vite/package.json', 'packages/vite/src/a.ts');
    const nameOf = async (/** @type {string} */ folder) => (folder === 'packages/vite' ? 'vite' : null);
    assert.equal(await packageFolder(['dist/a.js'], paths, { directory: './packages/vite/', name: 'vite', nameOf }), 'packages/vite');
  });

  it('picks the folder whose files match best', async () => {
    const paths = tree('package.json', 'index.js', 'packages/x/package.json', 'packages/x/lib/a.js', 'packages/x/lib/b.js');
    assert.equal(await packageFolder(['lib/a.js', 'lib/b.js', 'package.json'], paths, { name: 'x' }), 'packages/x');
  });

  it('gives null when no candidate name matches', async () => {
    const paths = tree('packages/a/package.json', 'packages/b/package.json');
    assert.equal(await packageFolder(['dist/a.js'], paths, { name: 'widget', nameOf: async () => 'other' }), null);
  });

  it('flags only absent files whose source folder holds the same extension', () => {
    const paths = tree('packages/x/package.json', 'packages/x/setup.cjs', 'packages/x/lib/a.js', 'packages/x/lib/deep/b.js');
    const files = [
      'lib/a.js', 'lib/evil.js', 'lib/deep/evil.js', 'lib/data.json', 'dist/x.js',
      'setup.cjs', 'evil.cjs', 'index.js', 'types.d.ts', 'lib/a.js.map', 'lib/README.md',
    ];
    assert.deepEqual(injectedFiles(files, paths, 'packages/x'), ['lib/evil.js', 'lib/deep/evil.js', 'evil.cjs']);
  });
});

describe('REQ-039 source diff review fixes', () => {
  const paths = tree('package.json', 'lib/index.js', 'lib/util.ts', 'src/main.ts');

  it('never treats a script named like an npm doc as a doc, and ignores only the root package.json', () => {
    const scripts = tree('package.json', 'index.js', 'lib/index.js', 'lib/x.mjs', 'lib/y.json');
    const files = ['lib/license.js', 'lib/history.mjs', 'changelog.js', 'lib/package.json', 'LICENSE', 'README.md', 'CHANGELOG.txt'];
    assert.deepEqual(injectedFiles(files, scripts, ''), ['lib/license.js', 'lib/history.mjs', 'changelog.js', 'lib/package.json']);
  });

  it('flags an extensionless or gyp root file when the source root holds one of its kind', () => {
    const root = tree('package.json', 'Makefile', 'other.gyp', 'lib/index.js');
    assert.deepEqual(injectedFiles(['cli', 'binding.gyp', 'hook.ts', 'notes.txt'], root, ''), ['cli', 'binding.gyp']);
  });

  it('passes root build output beside config files, as zod ships it', () => {
    const zod = tree('packages/zod/package.json', 'packages/zod/vitest.config.ts', 'packages/zod/jsr.json', 'packages/zod/src/index.ts');
    const files = ['index.js', 'index.cjs', 'index.d.ts', 'package.json', 'README.md', 'src/index.ts'];
    assert.deepEqual(injectedFiles(files, zod, 'packages/zod'), []);
  });

  it('passes a built script beside a lone package.json, as svelte ships compiler/index.js', () => {
    const svelte = tree('packages/svelte/package.json', 'packages/svelte/compiler/package.json', 'packages/svelte/src/a.js');
    assert.deepEqual(injectedFiles(['compiler/index.js', 'compiler/package.json'], svelte, 'packages/svelte'), []);
  });

  it('passes a script built from TypeScript under src/, as lucide-react ships dynamic.mjs', () => {
    const lucide = tree('package.json', 'dynamicIconImports.mjs', 'src/dynamic.ts', 'src/icons/a.ts', 'esm/keep.js');
    assert.deepEqual(injectedFiles(['dynamic.mjs', 'esm/icons/a.js', 'evil.mjs', 'esm/evil.js'], lucide, ''), ['evil.mjs', 'esm/evil.js']);
  });

  it('needs a name match for a folder that holds few tarball files, as esbuild ships bin/esbuild', async () => {
    const esbuild = tree(
      'package.json', 'npm/esbuild/package.json', 'npm/esbuild/README.md',
      'npm/esbuild-wasm/package.json', 'npm/esbuild-wasm/bin/esbuild',
    );
    const nameOf = async (/** @type {string} */ folder) =>
      ({ '': 'esbuild-internal', 'npm/esbuild': 'esbuild', 'npm/esbuild-wasm': 'esbuild-wasm' })[folder] ?? null;
    const files = ['bin/esbuild', 'install.js', 'lib/main.js', 'lib/main.d.ts', 'package.json', 'README.md'];
    assert.equal(await packageFolder(files, esbuild, { name: 'esbuild', nameOf }), 'npm/esbuild');
  });

  it('does not flag a script compiled in place beside its TypeScript source', () => {
    assert.deepEqual(injectedFiles(['lib/util.js', 'lib/util.cjs', 'lib/evil.js'], paths, ''), ['lib/evil.js']);
  });

  it('rejects a declared directory whose files and name both differ', async () => {
    const monorepo = tree(
      'packages/a/package.json',
      'packages/a/lib/index.js',
      'packages/b/package.json',
      'packages/b/src/x.ts',
    );
    const nameOf = async (/** @type {string} */ folder) => ({ 'packages/a': 'a', 'packages/b': 'b' })[folder] ?? null;
    const folder = await packageFolder(['lib/index.js', 'lib/evil.js'], monorepo, { directory: 'packages/b', name: 'a', nameOf });
    assert.equal(folder, 'packages/a');
    assert.equal(
      await packageFolder(['dist/x.js'], monorepo, { directory: 'packages/b', name: 'b', nameOf }),
      'packages/b',
    );
  });

  it('asks at most 20 package.json names', async () => {
    const many = tree(...Array.from({ length: 300 }, (_, i) => `fixtures/f${i}/package.json`));
    let asked = 0;
    const nameOf = async () => {
      asked += 1;
      return 'other';
    };
    assert.equal(await packageFolder(['dist/a.js'], many, { name: 'widget', nameOf }), null);
    assert.equal(asked, 20);
  });

  it('never runs more than 4 tarball reads at once, even as callers race for a freed slot', async () => {
    let inFlight = 0;
    let peak = 0;
    const clients = fakeClients();
    clients.attestations.provenance = async (name) => ({ found: true, bundle: { name } });
    clients.tarballs.files = async () => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 1));
      inFlight -= 1;
      return ['lib/index.js'];
    };
    const registry = {
      async packument() {
        return { found: true, versions: { '1.0.0': { dist: { integrity: SHA512_A }, provenance: true, directory: null } } };
      },
    };
    const sourceDiff = createSourceDiffCheck({
      registry,
      attestations: clients.attestations,
      tarballs: clients.tarballs,
      sourceTrees: clients.sourceTrees,
      verify: (/** @type {any} */ bundle) => ({
        ...okVerify(),
        statement: { subject: [{ name: `pkg:npm/${bundle.name}@1.0.0`, digest: { sha512: HEX_A } }] },
      }),
    });
    const packages = Array.from({ length: 40 }, (_, i) => entry(`pkg-${i}`));
    const first = packages.slice(0, 20).map((pkg) => sourceDiff.run(pkg, {}));
    await new Promise((resolve) => setTimeout(resolve, 1));
    const second = packages.slice(20).map((pkg) => sourceDiff.run(pkg, {}));
    await Promise.all([...first, ...second]);
    assert.ok(peak <= 4, `peak ${peak}`);
  });
});
