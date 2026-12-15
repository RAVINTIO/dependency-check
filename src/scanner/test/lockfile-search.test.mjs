// Covers the lockfile search over a GitHub tree and a local folder.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { MAX_LOCKFILES, findLockfiles, walkLockfiles } from '../lib/lockfile-search.mjs';

describe('req-061-lockfile-search: findLockfiles', () => {
  it('AC-1 keeps lockfile names outside node_modules, shallowest first', () => {
    const result = findLockfiles([
      'packages/api/package-lock.json',
      'package-lock.json',
      'node_modules/x/package-lock.json',
      'packages/api/node_modules/y/package-lock.json',
      'docs/readme.md',
      'apps/package-lock.json.bak',
      'apps/web/package-lock.json',
    ]);
    assert.deepEqual(result, {
      lockfiles: ['package-lock.json', 'apps/web/package-lock.json', 'packages/api/package-lock.json'],
      overflow: [],
    });
  });

  it('drops a path with an empty, dot, or dot-dot segment', () => {
    const result = findLockfiles(['/package-lock.json', 'a//package-lock.json', './package-lock.json', 'a/../package-lock.json']);
    assert.deepEqual(result, { lockfiles: [], overflow: [] });
  });

  it('AC-3 keeps the first 100 and returns the rest as overflow', () => {
    const paths = Array.from({ length: MAX_LOCKFILES + 1 }, (_, i) => `p/${String(i).padStart(3, '0')}/package-lock.json`);
    const { lockfiles, overflow } = findLockfiles(paths);
    assert.equal(MAX_LOCKFILES, 100);
    assert.equal(lockfiles.length, 100);
    assert.deepEqual(overflow, ['p/100/package-lock.json']);
  });
});

describe('req-061-lockfile-search: walkLockfiles', () => {
  it('AC-1 finds lockfiles in subfolders, skips node_modules and .git, and follows no link', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'walk-'));
    try {
      for (const folder of ['packages/api', 'node_modules/x', '.git/x', 'outside']) await mkdir(path.join(dir, folder), { recursive: true });
      for (const file of ['package-lock.json', 'packages/api/package-lock.json', 'node_modules/x/package-lock.json', '.git/x/package-lock.json', 'outside/package-lock.json']) {
        await writeFile(path.join(dir, file), '{}');
      }
      await symlink(path.join(dir, 'outside'), path.join(dir, 'packages/link'));
      await symlink(path.join(dir, 'package-lock.json'), path.join(dir, 'packages/package-lock.json'));
      const result = await walkLockfiles(dir);
      assert.deepEqual(result, {
        complete: true,
        lockfiles: ['package-lock.json', 'outside/package-lock.json', 'packages/package-lock.json', 'packages/api/package-lock.json'],
        overflow: [],
        manifests: [],
      });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('stops at the entry limit and reports the walk as incomplete', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'walk-'));
    try {
      for (const name of ['a', 'b', 'c']) await writeFile(path.join(dir, name), '');
      await writeFile(path.join(dir, 'package-lock.json'), '{}');
      const result = await walkLockfiles(dir, { maxEntries: 2 });
      assert.equal(result.complete, false);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe('req-064-shrinkwrap: AC-2 search', () => {
  it('lists package-lock.json, npm-shrinkwrap.json, and yarn.lock in one folder', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'walk-'));
    try {
      for (const file of ['package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml']) await writeFile(path.join(dir, file), '{}');
      const result = await walkLockfiles(dir);
      assert.deepEqual(result.lockfiles, ['npm-shrinkwrap.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock']);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('keeps every npm lockfile name from a GitHub tree', () => {
    const result = findLockfiles(['a/yarn.lock', 'npm-shrinkwrap.json', 'node_modules/x/yarn.lock']);
    assert.deepEqual(result.lockfiles, ['npm-shrinkwrap.json', 'a/yarn.lock']);
  });
});
