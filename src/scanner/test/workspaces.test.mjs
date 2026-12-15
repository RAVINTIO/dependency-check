// Covers the workspace glob matcher, the member merge, and the scan wiring (REQ-109, REQ-110).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { MAX_WORKSPACE_MEMBERS, matchWorkspaces, mergeWorkspaces } from '../lib/workspaces.mjs';
import { parseManifest } from '../lib/manifest.mjs';
import { parseYarnLock } from '../lib/yarn-lock.mjs';

const LOCK = '# yarn lockfile v1\n\n\na@^1:\n  version "1.0.0"\n  integrity sha512-AA==\n  dependencies:\n    b "^1"\n\nb@^1:\n  version "1.0.0"\n  integrity sha512-BB==\n\nc@^2:\n  version "2.0.0"\n  integrity sha512-CC==\n';

const PATHS = [
  'package.json',
  'packages/web/package.json',
  'packages/api/package.json',
  'packages/.hidden/package.json',
  'packages/skip/package.json',
  'tools/deep/x/package.json',
  'other/package.json',
];

describe('REQ-109 Member manifests', () => {
  it('AC-1 merges members into direct and dev roots', () => {
    const root = parseManifest(JSON.stringify({ name: 'mono', workspaces: ['packages/*'], devDependencies: { c: '^2' } }));
    const web = parseManifest(JSON.stringify({ name: 'web', dependencies: { a: '^1', api: '1.0.0' } }));
    const api = parseManifest(JSON.stringify({ name: 'api', devDependencies: { c: '^2' } }));
    const merged = mergeWorkspaces(root, [web, api], true);
    assert.equal(merged.workspaces, false);
    const { packages } = parseYarnLock(LOCK, merged);
    assert.deepEqual(packages.map((p) => [p.name, p.direct, p.dev]), [['a', true, false], ['b', false, false], ['c', true, true]]);
    assert.ok(!merged.runtime.includes('api'));
  });

  it('AC-2 matches *, **, and ! globs below the lockfile folder', () => {
    assert.deepEqual(matchWorkspaces(['packages/*', '!packages/skip', 'tools/**'], PATHS, '').paths, [
      'packages/web/package.json',
      'packages/api/package.json',
      'tools/deep/x/package.json',
    ]);
    assert.deepEqual(matchWorkspaces({ packages: ['web'] }, ['sub/web/package.json', 'web/package.json'], 'sub/').paths, ['sub/web/package.json']);
    assert.deepEqual(parseManifest('{"workspaces": {"packages": ["a/*"]}, "name": "r"}').workspaceGlobs, ['a/*']);
  });

  it('AC-3 drops member names from the direct set', () => {
    const root = parseManifest(JSON.stringify({ workspaces: ['p/*'], dependencies: { web: '1.0.0' } }));
    const merged = mergeWorkspaces(root, [parseManifest('{"name":"web"}')], true);
    assert.deepEqual(merged.runtime, []);
  });
});

describe('REQ-110 Safe fallback', () => {
  it('AC-1 keeps the flag when a member stays unread', () => {
    const root = parseManifest(JSON.stringify({ workspaces: ['p/*'] }));
    const merged = mergeWorkspaces(root, [parseManifest('{"dependencies":{"a":"^1"}}')], false);
    assert.equal(merged.workspaces, true);
    assert.deepEqual(merged.runtime, ['a']);
  });

  it('AC-2 reads none past the cap', () => {
    const many = Array.from({ length: MAX_WORKSPACE_MEMBERS + 1 }, (_, i) => `p/m${i}/package.json`);
    const result = matchWorkspaces(['p/*'], many, '');
    assert.deepEqual(result, { paths: [], overflow: true });
  });

  it('AC-3 wires members into a local scan', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'workspaces-'));
    await mkdir(path.join(dir, 'packages/web'), { recursive: true });
    await mkdir(path.join(dir, 'packages/api'), { recursive: true });
    await writeFile(path.join(dir, 'yarn.lock'), LOCK);
    await writeFile(path.join(dir, 'package.json'), JSON.stringify({ name: 'mono', workspaces: ['packages/*'] }));
    await writeFile(path.join(dir, 'packages/web/package.json'), JSON.stringify({ name: 'web', dependencies: { a: '^1' } }));
    await writeFile(path.join(dir, 'packages/api/package.json'), JSON.stringify({ name: 'api', devDependencies: { c: '^2' } }));
    const { runScan } = await import('../lib/scan.mjs');
    const report = await runScan({ path: dir, checks: [], imports: false });
    const [repo] = report.repos;
    assert.equal(repo.lockfiles[0].note, '2 workspace manifests read');
    assert.deepEqual(repo.packages.map((p) => [p.name, p.direct, p.dev]), [['a', true, false], ['b', false, false], ['c', true, true]]);
    await writeFile(path.join(dir, 'packages/api/package.json'), '{bad');
    const again = (await runScan({ path: dir, checks: [], imports: false })).repos[0];
    assert.equal(again.lockfiles[0].note, 'workspace manifests not read: dev flags unknown');
  });
});
