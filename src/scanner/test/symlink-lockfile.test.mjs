import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import * as scan from '../lib/scan.mjs';
import { walkLockfiles } from '../lib/lockfile-search.mjs';

const OUTSIDE = '{"secret":"outside-the-root-7f3a"}';
const LOCK = '{"name":"inside","lockfileVersion":3,"packages":{}}';

async function fixture(t) {
  const base = await mkdtemp(path.join(os.tmpdir(), 'symlink-lockfile-'));
  t.after(() => rm(base, { recursive: true, force: true }));
  const outside = path.join(base, 'outside.json');
  await writeFile(outside, OUTSIDE);
  const linked = path.join(base, 'linked');
  await mkdir(linked);
  await symlink(outside, path.join(linked, 'package-lock.json'));
  const plain = path.join(base, 'plain');
  await mkdir(plain);
  await writeFile(path.join(plain, 'package-lock.json'), LOCK);
  return { linked, plain };
}

test('the walk lists a linked lockfile so the scan reports it unread', async (t) => {
  const { linked } = await fixture(t);
  const result = await walkLockfiles(linked);
  assert.deepStrictEqual(result, { lockfiles: ['package-lock.json'], overflow: [], manifests: [], complete: true });
});

test('the local read skips a symbolic link with its reason and never returns the target', async (t) => {
  const { linked } = await fixture(t);
  assert.strictEqual(scan.SYMLINK, 'is a symbolic link');
  const read = await scan.readLocalLockfile(path.join(linked, 'package-lock.json'), 'package-lock.json');
  assert.deepStrictEqual(read, { text: null, reason: 'package-lock.json is a symbolic link' });
});

test('a regular lockfile is still found and read', async (t) => {
  const { plain } = await fixture(t);
  const result = await walkLockfiles(plain);
  assert.deepStrictEqual(result, { lockfiles: ['package-lock.json'], overflow: [], manifests: [], complete: true });
  const read = await scan.readLocalLockfile(path.join(plain, 'package-lock.json'), 'package-lock.json');
  assert.deepStrictEqual(read, { text: LOCK });
});
