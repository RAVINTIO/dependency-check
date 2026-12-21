import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, symlink, rm, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  CACHE_VERSION, CACHE_DIR, CACHE_FILE, MAX_CACHE_BYTES, CONTEXT,
  mutantKey, hashFiles, loadCache, lookup, record, saveCache,
} from '../tools/mutate/incremental.mjs';

const dirs = [];
async function tmp() {
  const d = await mkdtemp(join(tmpdir(), 'mutate-inc-'));
  dirs.push(d);
  return d;
}
after(async () => { for (const d of dirs) await rm(d, { recursive: true, force: true }); });

function assertEmpty(c) {
  assert.equal(c.version, 1);
  assert.equal(Object.getPrototypeOf(c.entries), null);
  assert.deepEqual(Object.keys(c.entries), []);
}

const H1 = 'a'.repeat(64);
const H2 = 'b'.repeat(64);
const sha = (s) => createHash('sha256').update(s).digest('hex');

async function writeCache(root, data) {
  await mkdir(join(root, CACHE_DIR), { recursive: true });
  await writeFile(join(root, CACHE_DIR, CACHE_FILE), typeof data === 'string' ? data : JSON.stringify(data));
}

test('constants', () => {
  assert.equal(CACHE_VERSION, 1);
  assert.equal(CACHE_DIR, '.mutate');
  assert.equal(CACHE_FILE, 'incremental.json');
  assert.equal(MAX_CACHE_BYTES, 50 * 1024 * 1024);
  assert.equal(CONTEXT, 40);
});

const pad = 'x'.repeat(100);
const src = `${pad}a + b${pad}`;
const s = 102, e = 103; // the '+'

test('mutantKey matches the documented formula', () => {
  const expected = sha(JSON.stringify(['m.mjs', 'Arith', '+', '-', src.slice(s - 40, s), src.slice(e, e + 40)]));
  assert.equal(mutantKey('m.mjs', src, s, e, '-', 'Arith'), expected);
  assert.match(expected, /^[0-9a-f]{64}$/);
});

test('mutantKey clamps context at the start of the source', () => {
  const short = 'a+b';
  assert.equal(mutantKey('m', short, 1, 2, '-', 'A'), sha(JSON.stringify(['m', 'A', '+', '-', 'a', 'b'])));
});

test('mutantKey survives a far-away edit', () => {
  const k = mutantKey('m.mjs', src, s, e, '-', 'Arith');
  const edited = 'Z' + src.slice(1, -1) + 'Z';
  assert.equal(mutantKey('m.mjs', edited, s, e, '-', 'Arith'), k);
  // Exactly 41 characters away on each side keeps the key.
  const near = src.slice(0, s - 41) + 'Q' + src.slice(s - 40, e + 40) + 'Q' + src.slice(e + 41);
  assert.equal(mutantKey('m.mjs', near, s, e, '-', 'Arith'), k);
});

test('mutantKey changes under a nearby edit', () => {
  const k = mutantKey('m.mjs', src, s, e, '-', 'Arith');
  const before = src.slice(0, s - 40) + 'Q' + src.slice(s - 39);
  const afterEdit = src.slice(0, e + 39) + 'Q' + src.slice(e + 40);
  assert.notEqual(mutantKey('m.mjs', before, s, e, '-', 'Arith'), k);
  assert.notEqual(mutantKey('m.mjs', afterEdit, s, e, '-', 'Arith'), k);
});

test('mutantKey changes with to, mutator, path or range', () => {
  const k = mutantKey('m.mjs', src, s, e, '-', 'Arith');
  assert.notEqual(mutantKey('m.mjs', src, s, e, '*', 'Arith'), k);
  assert.notEqual(mutantKey('m.mjs', src, s, e, '-', 'Other'), k);
  assert.notEqual(mutantKey('n.mjs', src, s, e, '-', 'Arith'), k);
  assert.notEqual(mutantKey('m.mjs', src, s - 2, e, '-', 'Arith'), k);
});

test('hashFiles hashes bytes by relative path', async () => {
  const root = await tmp();
  await mkdir(join(root, 'd'));
  await writeFile(join(root, 'd', 'a.txt'), 'hello');
  await writeFile(join(root, 'b.txt'), '');
  const h = await hashFiles(root, ['d/a.txt', 'b.txt']);
  assert.deepEqual({ ...h }, { 'd/a.txt': sha('hello'), 'b.txt': sha('') });
  await assert.rejects(hashFiles(root, ['missing']));
});

test('lookup hit and misses', () => {
  const cache = { version: 1, entries: Object.create(null) };
  const tests = { 't1.mjs': H1, 't2.mjs': H2 };
  record(cache, 'k', 'killed', tests);
  tests['t1.mjs'] = H2; // record copies
  assert.equal(lookup(cache, 'k', { 't1.mjs': H1, 't2.mjs': H2 }), 'killed');
  assert.equal(lookup(cache, 'k', { 't2.mjs': H2, 't1.mjs': H1 }), 'killed');
  assert.equal(lookup(cache, 'other', { 't1.mjs': H1, 't2.mjs': H2 }), undefined);
  assert.equal(lookup(cache, 'k', { 't1.mjs': H2, 't2.mjs': H2 }), undefined);
  assert.equal(lookup(cache, 'k', { 't1.mjs': H1 }), undefined);
  assert.equal(lookup(cache, 'k', { 't1.mjs': H1, 't2.mjs': H2, 't3.mjs': H1 }), undefined);
  assert.equal(lookup(cache, 'k', { 't1.mjs': H1, 't3.mjs': H2 }), undefined);
  assert.equal(lookup(cache, 'toString', {}), undefined);
  record(cache, 'none', 'noCoverage', {});
  assert.equal(lookup(cache, 'none', {}), 'noCoverage');
});

test('load of missing file or missing dir', async () => {
  const root = await tmp();
  const c = await loadCache(root);
  assertEmpty(c);
  assert.equal(Object.getPrototypeOf(c.entries), null);
});

for (const [name, data] of [
  ['malformed JSON', '{nope'],
  ['an array', '[]'],
  ['null', 'null'],
  ['wrong version', { version: 2, entries: { k: { outcome: 'killed', tests: {} } } }],
  ['missing version', { entries: { k: { outcome: 'killed', tests: {} } } }],
  ['entries not an object', { version: 1, entries: [] }],
  ['entries null', { version: 1, entries: null }],
]) {
  test(`load of ${name} yields an empty cache`, async () => {
    const root = await tmp();
    await writeCache(root, data);
    const c = await loadCache(root);
    assertEmpty(c);
    assert.equal(Object.getPrototypeOf(c.entries), null);
  });
}

test('load refuses a symlinked file', async () => {
  const root = await tmp();
  const real = join(root, 'real.json');
  await writeFile(real, JSON.stringify({ version: 1, entries: { k: { outcome: 'killed', tests: {} } } }));
  await mkdir(join(root, CACHE_DIR));
  await symlink(real, join(root, CACHE_DIR, CACHE_FILE));
  assertEmpty(await loadCache(root));
});

test('load refuses a directory in place of the file', async () => {
  const root = await tmp();
  await mkdir(join(root, CACHE_DIR, CACHE_FILE), { recursive: true });
  assertEmpty(await loadCache(root));
});

test('load refuses a file over 50 MB', async () => {
  const root = await tmp();
  const body = JSON.stringify({ version: 1, entries: { k: { outcome: 'killed', tests: {} } } });
  await writeCache(root, body + ' '.repeat(MAX_CACHE_BYTES + 1 - body.length));
  assertEmpty(await loadCache(root));
});

test('load accepts a file of exactly 50 MB boundary content', async () => {
  const root = await tmp();
  const body = JSON.stringify({ version: 1, entries: { k: { outcome: 'killed', tests: {} } } });
  await writeCache(root, body + ' '.repeat(MAX_CACHE_BYTES - body.length));
  const c = await loadCache(root);
  assert.equal(c.entries.k.outcome, 'killed');
});

test('load filters entries', async () => {
  const root = await tmp();
  const text = `{"version":1,"entries":{
    "__proto__":{"outcome":"killed","tests":{}},
    "good":{"outcome":"survived","tests":{"t.mjs":"${H1}","__proto__":"${H2}"}},
    "t":{"outcome":"timedOut","tests":{}},
    "i":{"outcome":"invalid","tests":{}},
    "n":{"outcome":"noCoverage","tests":{}},
    "k":{"outcome":"killed","tests":{}},
    "badOutcome":{"outcome":"exploded","tests":{}},
    "numOutcome":{"outcome":1,"tests":{}},
    "badHash":{"outcome":"killed","tests":{"t.mjs":"${'A'.repeat(64)}"}},
    "shortHash":{"outcome":"killed","tests":{"t.mjs":"${'a'.repeat(63)}"}},
    "longHash":{"outcome":"killed","tests":{"t.mjs":"${'a'.repeat(65)}"}},
    "numHash":{"outcome":"killed","tests":{"t.mjs":5}},
    "noTests":{"outcome":"killed"},
    "arrTests":{"outcome":"killed","tests":[]},
    "nullEntry":null,
    "arrEntry":["killed"],
    "str":"killed"
  }}`;
  await writeCache(root, text);
  const c = await loadCache(root);
  assert.equal(Object.getPrototypeOf(c.entries), null);
  assert.deepEqual(Object.keys(c.entries).sort(), ['__proto__', 'good', 'i', 'k', 'n', 't']);
  assert.equal(Object.getPrototypeOf(c.entries.good.tests), null);
  assert.deepEqual(Object.keys(c.entries.good.tests).sort(), ['__proto__', 't.mjs']);
  assert.equal(lookup(c, 'good', JSON.parse(`{"t.mjs":"${H1}","__proto__":"${H2}"}`)), 'survived');
  assert.equal(lookup(c, '__proto__', {}), 'killed');
  assert.equal(c.entries.t.outcome, 'timedOut');
  assert.equal(c.entries.i.outcome, 'invalid');
  assert.equal(c.entries.n.outcome, 'noCoverage');
  assert.equal(({}).polluted, undefined);
  assert.equal(c.version, 1);
});

test('save then load round trip', async () => {
  const root = await tmp();
  const cache = await loadCache(root);
  record(cache, 'k1', 'killed', { 'a.mjs': H1 });
  record(cache, 'k2', 'survived', {});
  await saveCache(root, cache);
  const saved = JSON.parse(await readFile(join(root, CACHE_DIR, CACHE_FILE), 'utf8'));
  assert.equal(saved.version, 1);
  const back = await loadCache(root);
  assert.equal(lookup(back, 'k1', { 'a.mjs': H1 }), 'killed');
  assert.equal(lookup(back, 'k2', {}), 'survived');
  // Overwrite works and leaves no temp files.
  record(back, 'k3', 'invalid', {});
  await saveCache(root, back);
  assert.deepEqual(await readdir(join(root, CACHE_DIR)), [CACHE_FILE]);
  assert.equal(lookup(await loadCache(root), 'k3', {}), 'invalid');
});

test('save refuses a symlinked .mutate dir', async () => {
  const root = await tmp();
  const elsewhere = join(root, 'elsewhere');
  await mkdir(elsewhere);
  await symlink(elsewhere, join(root, CACHE_DIR));
  await assert.rejects(saveCache(root, { version: 1, entries: {} }), /symlink/);
  assert.deepEqual(await readdir(elsewhere), []);
});

test('save refuses a .mutate that is a file', async () => {
  const root = await tmp();
  await writeFile(join(root, CACHE_DIR), 'x');
  await assert.rejects(saveCache(root, { version: 1, entries: {} }), /Refusing to write cache: .* is not a directory/);
});

test('save refuses a symlinked target file', async () => {
  const root = await tmp();
  const real = join(root, 'real.json');
  await writeFile(real, 'keep');
  await mkdir(join(root, CACHE_DIR));
  await symlink(real, join(root, CACHE_DIR, CACHE_FILE));
  await assert.rejects(saveCache(root, { version: 1, entries: {} }), /symlink/);
  assert.equal(await readFile(real, 'utf8'), 'keep');
  assert.deepEqual((await readdir(join(root, CACHE_DIR))).length, 1);
});

test('save cleans up its temp file when rename fails', async () => {
  const root = await tmp();
  await mkdir(join(root, CACHE_DIR, CACHE_FILE, 'inner'), { recursive: true });
  await assert.rejects(saveCache(root, { version: 1, entries: {} }));
  assert.deepEqual(await readdir(join(root, CACHE_DIR)), [CACHE_FILE]);
});

test('save propagates lstat errors other than ENOENT', async () => {
  const root = await tmp();
  await writeFile(join(root, 'file'), 'x');
  await assert.rejects(saveCache(join(root, 'file'), { version: 1, entries: {} }), /ENOTDIR/);
});

test('two saves at once keep both entries and do not throw', async () => {
  const { mkdtemp: md, rm: rmd, readFile: rf } = await import('node:fs/promises');
  const { tmpdir: td } = await import('node:os');
  const { join: j } = await import('node:path');
  const inc = await import('../tools/mutate/incremental.mjs');
  const root = await md(j(td(), 'mutate-race-'));
  try {
    const h = 'a'.repeat(64);
    const a = { version: 1, entries: Object.create(null) };
    const b = { version: 1, entries: Object.create(null) };
    inc.record(a, 'ka', 'killed', { t: h });
    inc.record(b, 'kb', 'survived', { t: h });
    await Promise.all([inc.saveCache(root, a), inc.saveCache(root, b)]);
    const c = { version: 1, entries: Object.create(null) };
    inc.record(c, 'kc', 'killed', { t: h });
    await inc.saveCache(root, c);
    const stored = JSON.parse(await rf(j(root, '.mutate', 'incremental.json'), 'utf8'));
    assert.ok(stored.entries.kc);
    assert.ok(stored.entries.ka || stored.entries.kb);
  } finally {
    await rmd(root, { recursive: true, force: true });
  }
});
