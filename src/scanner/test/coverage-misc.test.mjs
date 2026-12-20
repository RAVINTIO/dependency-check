// Coverage and mutation tests for limit, actions-info, swift-info, swift-resolved and repo-files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { mapLimit, limitPerHost, HOST_CONCURRENCY, PACKAGE_CONCURRENCY } from '../lib/limit.mjs';
import * as actions from '../lib/actions-info.mjs';
import * as swift from '../lib/swift-info.mjs';
import { parseSwiftResolved, swiftUrlName, SWIFT_NOTE } from '../lib/swift-resolved.mjs';
import { LockfileError } from '../lib/lockfile.mjs';
import { writeRepoFiles } from '../lib/repo-files.mjs';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
const tick = () => new Promise((r) => setImmediate(r));

// ---- limit.mjs ----

test('constants are eight', () => {
  assert.deepStrictEqual([HOST_CONCURRENCY, PACKAGE_CONCURRENCY], [8, 8]);
});

test('mapLimit rejects bad limits with the exact message and makes no call', async () => {
  let calls = 0;
  for (const bad of [0, -1, 1.5, NaN, '2']) {
    await assert.rejects(mapLimit([1], bad, async () => { calls += 1; }), {
      name: 'RangeError',
      message: `mapLimit limit must be a positive integer, got ${String(bad)}`,
    });
  }
  assert.equal(calls, 0);
});

test('mapLimit with limit 1 runs in order one at a time', async () => {
  const log = [];
  const out = await mapLimit(['a', 'b', 'c'], 1, async (item, index) => {
    log.push(`start ${item}${index}`);
    await tick();
    log.push(`end ${item}`);
    return item.toUpperCase();
  });
  assert.deepStrictEqual(out, ['A', 'B', 'C']);
  assert.deepStrictEqual(log, ['start a0', 'end a', 'start b1', 'end b', 'start c2', 'end c']);
});

test('mapLimit on an empty list returns an empty list', async () => {
  assert.deepStrictEqual(await mapLimit([], 3, async () => 1), []);
});

test('mapLimit keeps input order and caps calls in flight', async () => {
  const gates = [deferred(), deferred(), deferred()];
  let live = 0;
  let peak = 0;
  const run = mapLimit([0, 1, 2], 2, async (i) => {
    live += 1;
    peak = Math.max(peak, live);
    await gates[i].promise;
    live -= 1;
    return i * 10;
  });
  await tick();
  assert.equal(live, 2);
  gates[1].resolve();
  await tick();
  gates[2].resolve();
  gates[0].resolve();
  assert.deepStrictEqual(await run, [0, 10, 20]);
  assert.equal(peak, 2);
});

test('mapLimit stops starting calls after the first rejection', async () => {
  const started = [];
  const gate = deferred();
  const run = mapLimit([0, 1, 2, 3], 2, async (i) => {
    started.push(i);
    if (i === 0) throw new Error('boom');
    await gate.promise;
    return i;
  });
  await assert.rejects(run, { message: 'boom' });
  gate.resolve();
  await tick();
  await tick();
  assert.deepStrictEqual(started, [0, 1]);
});

function fakeFetch() {
  const calls = [];
  const fetch = (input, init) => {
    const d = deferred();
    calls.push({ input, init, d });
    return d.promise;
  };
  return { calls, fetch };
}

test('limitPerHost caps each host and hands the slot to waiters in order', async () => {
  const { calls, fetch } = fakeFetch();
  const limited = limitPerHost(fetch, 2);
  const results = [1, 2, 3, 4].map((n) => limited(`https://a.example/${n}`, { n }));
  const other = limited('https://b.example/x');
  await tick();
  assert.deepStrictEqual(calls.map((c) => c.input), ['https://a.example/1', 'https://a.example/2', 'https://b.example/x']);
  assert.deepStrictEqual(calls[0].init, { n: 1 });
  calls[1].d.resolve('r2');
  assert.equal(await results[1], 'r2');
  await tick();
  assert.deepStrictEqual(calls.map((c) => c.input).slice(3), ['https://a.example/3']);
  calls[0].d.reject(new Error('net down'));
  await assert.rejects(results[0], { message: 'net down' });
  await tick();
  assert.deepStrictEqual(calls.map((c) => c.input).slice(4), ['https://a.example/4']);
  calls[3].d.resolve('r3');
  calls[4].d.resolve('r4');
  calls[2].d.resolve('rb');
  assert.deepStrictEqual(await Promise.all([results[2], results[3], other]), ['r3', 'r4', 'rb']);
});

test('limitPerHost frees slots once its queue drains', async () => {
  const { calls, fetch } = fakeFetch();
  const limited = limitPerHost(fetch, 2);
  const first = limited('https://a.example/1');
  await tick();
  calls[0].d.resolve(1);
  await first;
  const second = limited('https://a.example/2');
  await tick();
  calls[1].d.resolve(2);
  await second;
  // Both slots must be free again: two more calls start at once.
  const a = limited('https://a.example/3');
  const b = limited('https://a.example/4');
  await tick();
  assert.equal(calls.length, 4);
  calls[2].d.resolve(3);
  calls[3].d.resolve(4);
  assert.deepStrictEqual(await Promise.all([a, b]), [3, 4]);
});

test('limitPerHost uses the default cap of eight', async () => {
  const { calls, fetch } = fakeFetch();
  const limited = limitPerHost(fetch);
  const all = Array.from({ length: 9 }, (_, n) => limited(`https://a.example/${n}`));
  await tick();
  assert.equal(calls.length, 8);
  calls[0].d.resolve(0);
  await tick();
  assert.equal(calls.length, 9);
  calls.slice(1).forEach((c, i) => c.d.resolve(i + 1));
  assert.deepStrictEqual(await Promise.all(all), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
});

test('limitPerHost reads the host of a Request and a URL, and passes hostless input uncapped', async () => {
  const { calls, fetch } = fakeFetch();
  const limited = limitPerHost(fetch, 1);
  const req = new Request('https://a.example/r');
  const p1 = limited(req);
  const p2 = limited(new URL('https://a.example/u'));
  const p3 = limited('not a url');
  const p4 = limited('file:///etc/passwd');
  const p5 = limited('mailto:x');
  await tick();
  assert.deepStrictEqual(calls.map((c) => String(c.input instanceof Request ? 'REQ' : c.input)), ['REQ', 'not a url', 'file:///etc/passwd', 'mailto:x']);
  calls[0].d.resolve('a');
  await tick();
  assert.equal(String(calls[4].input), 'https://a.example/u');
  calls.slice(1).forEach((c) => c.d.resolve('ok'));
  assert.deepStrictEqual(await Promise.all([p1, p2, p3, p4, p5]), ['a', 'ok', 'ok', 'ok', 'ok']);
});

// ---- actions-info.mjs and swift-info.mjs ----

function fakeDepsdev(reply) {
  const calls = [];
  return {
    calls,
    depsdev: {
      async project(owner, repo) {
        calls.push([owner, repo]);
        return reply(owner, repo);
      },
    },
  };
}
const NF = { found: false, license: null, homepage: null, yanked: false };

for (const [label, mod, create, good, bad] of [
  ['actions', actions, actions.createActionsInfoClient, 'Actions/check-out.v_1', ['actions', 'a/b/c', 'a b/c', 'a/<script>', '', '/a', 'a/', '../x', 'a/..', './b', 'a/.']],
  ['swift', swift, swift.createSwiftInfoClient, 'github.com/Actions/check-out.v_1', ['gitlab.com/a/b', 'github.com/a', 'github.com/a/b/c', 'xgithub.com/a/b', 'github.com/a/b ', 'github.com//b', 'github.com/a/', 'github.com/../x', 'github.com/a/.', 'github.com/a/<x>', 'github.com/a/b?c']],
]) {
  test(`${label}: client exposes source and reason`, () => {
    const client = create({ depsdev: fakeDepsdev(() => ({ found: true })).depsdev });
    assert.deepStrictEqual([client.source, client.yankedReason, mod.SOURCE, mod.UNUSED_REASON], ['deps.dev', 'repo marked deprecated', 'deps.dev', 'repo marked deprecated']);
  });

  test(`${label}: found project gives licence and GitHub home`, async () => {
    const f = fakeDepsdev(() => ({ found: true, license: 'MIT' }));
    const out = await create({ depsdev: f.depsdev }).info({ name: good });
    assert.deepStrictEqual(out, { found: true, license: 'MIT', homepage: 'https://github.com/Actions/check-out.v_1', yanked: false });
    assert.deepStrictEqual(f.calls, [['Actions', 'check-out.v_1']]);
  });

  test(`${label}: found project with no licence gives null`, async () => {
    const out = await create({ depsdev: fakeDepsdev(() => ({ found: true })).depsdev }).info({ name: good });
    assert.deepStrictEqual(out, { found: true, license: null, homepage: 'https://github.com/Actions/check-out.v_1', yanked: false });
  });

  test(`${label}: missing project (404) gives not found`, async () => {
    const out = await create({ depsdev: fakeDepsdev(() => ({ found: false, license: 'MIT' })).depsdev }).info({ name: good });
    assert.deepStrictEqual(out, NF);
  });

  test(`${label}: a failed read (5xx) gives null`, async () => {
    const f = fakeDepsdev(() => { throw new Error('HTTP 503'); });
    assert.equal(await create({ depsdev: f.depsdev }).info({ name: good }), null);
  });

  test(`${label}: hostile names never reach deps.dev`, async () => {
    const f = fakeDepsdev(() => ({ found: true, license: 'MIT' }));
    const client = create({ depsdev: f.depsdev });
    for (const name of [...bad, null, 42, 'x'.repeat(100000)]) {
      assert.deepStrictEqual(await client.info({ name }), NF);
    }
    assert.deepStrictEqual(f.calls, []);
    assert.ok(Object.isFrozen(await client.info({ name: 'bad' })));
  });
}

// ---- swift-resolved.mjs ----

test('swiftUrlName normalises scp, scheme, user, case, .git and slashes', () => {
  const cases = [
    ['git@github.com:O/R.git', 'github.com/o/r'],
    ['  https://github.com/O/r.GIT//  ', 'github.com/o/r'],
    ['ssh://git@host.example:2222/a/b', 'host.example:2222/a/b'],
    ['https://user@github.com/a/b', 'github.com/a/b'],
    ['git+https://github.com/a/b', 'github.com/a/b'],
    ['github.com/a/b', null],
    ['https://github.com', null],
    ['https://github.com/a b/c', null],
    ['https://github.com/a/<x>', null],
    ['1http://github.com/a/b', null],
    ['http://h/a?x', null],
    ['', null],
  ];
  assert.deepStrictEqual(cases.map(([i]) => [i, swiftUrlName(i)]), cases);
});

const pkg = (name, version, resolved) => ({ name, version, path: `${name}@${version}`, integrity: null, license: null, resolved, direct: false, dev: false, inBundle: false, depth: 2 });

test('parseSwiftResolved reads version 1 pins', () => {
  const text = JSON.stringify({ version: 1, object: { pins: [
    { package: 'A', repositoryURL: 'https://github.com/O/A.git', state: { version: '1.0.0', revision: 'abc' } },
    { package: 'B', repositoryURL: 'https://github.com/o/b', state: { version: null, revision: 'def' } },
  ] } });
  assert.deepStrictEqual(parseSwiftResolved(text), {
    packages: [pkg('github.com/o/a', '1.0.0', 'git+https://github.com/O/A.git#abc'), pkg('github.com/o/b', 'def', 'git+https://github.com/o/b#def')],
    rootDependencies: [],
    note: SWIFT_NOTE,
  });
});

test('parseSwiftResolved reads version 2 and 3 pins, skips local kinds, dedupes, reads registry', () => {
  for (const version of [2, 3]) {
    const text = JSON.stringify({ version, pins: [
      { kind: 'remoteSourceControl', location: 'git@github.com:o/a.git', state: { version: '2.0.0', revision: '' } },
      { kind: 'remoteSourceControl', location: 'https://github.com/O/A', state: { version: '2.0.0', revision: 'zz' } },
      { kind: 'localSourceControl', location: '/x' },
      { kind: 'fileSystem', location: '../y' },
      { kind: 'registry', identity: 'Scope.Name', location: 'ignored', state: { version: '3.1.0', revision: 'r' } },
      { kind: 'remoteSourceControl', repositoryURL: 'https://github.com/o/v1style', location: 'https://github.com/o/c', state: { version: '', revision: 'r1' } },
    ] });
    assert.deepStrictEqual(parseSwiftResolved(text).packages, [
      pkg('github.com/o/a', '2.0.0', null),
      pkg('scope.name', '3.1.0', null),
      pkg('github.com/o/c', 'r1', 'git+https://github.com/o/c#r1'),
    ]);
  }
});

test('parseSwiftResolved rejects malformed documents without quoting input', () => {
  const secret = 'SECRET-TOKEN';
  const cases = [
    [`{${secret}`, 'Package.resolved is not valid JSON'],
    ['null', 'Package.resolved is not a JSON object'],
    ['[1]', 'Package.resolved is not a JSON object'],
    ['"x"', 'Package.resolved is not a JSON object'],
    [JSON.stringify({ version: 4, pins: [] }), 'Package.resolved version 4 is not supported'],
    [JSON.stringify({ version: '2', pins: [] }), 'Package.resolved version 2 is not supported'],
    [JSON.stringify({ version: secret, pins: [] }), 'Package.resolved version NaN is not supported'],
    [JSON.stringify({ version: 1, pins: [] }), 'Package.resolved holds no pins list'],
    [JSON.stringify({ version: 1, object: [] }), 'Package.resolved holds no pins list'],
    [JSON.stringify({ version: 1, object: { pins: {} } }), 'Package.resolved holds no pins list'],
    [JSON.stringify({ version: 2, object: { pins: [] } }), 'Package.resolved holds no pins list'],
    [JSON.stringify({ version: 2, pins: [null] }), 'Package.resolved holds a pin that is not an object'],
    [JSON.stringify({ version: 2, pins: [[]] }), 'Package.resolved holds a pin that is not an object'],
  ];
  for (const [text, message] of cases) {
    assert.throws(() => parseSwiftResolved(text), (e) => e instanceof LockfileError && e.message === message && !e.message.includes(secret), text);
  }
});

test('parseSwiftResolved rejects pins with no usable URL or version', () => {
  const message = 'Package.resolved holds a pin with no usable URL or version';
  const pins = [
    { kind: 'remoteSourceControl', location: 'https://github.com/o/a', state: { version: '', revision: '' } },
    { kind: 'remoteSourceControl', location: 'https://github.com/o/a', state: 'x' },
    { kind: 'remoteSourceControl', location: 'https://github.com/o/a' },
    { kind: 'remoteSourceControl', location: 'https://github.com/o/a', state: { version: 1, revision: 2 } },
    { kind: 'remoteSourceControl', location: 'not a url', state: { version: '1.0.0' } },
    { kind: 'remoteSourceControl', location: 42, state: { version: '1.0.0' } },
    { kind: 'registry', identity: '', state: { version: '1.0.0' } },
    { kind: 'registry', identity: 7, state: { version: '1.0.0' } },
    { kind: 'registry', location: 'https://github.com/o/a', state: { version: '1.0.0' } },
  ];
  for (const pin of pins) {
    assert.throws(() => parseSwiftResolved(JSON.stringify({ version: 2, pins: [pin] })), { name: 'LockfileError', message }, JSON.stringify(pin));
  }
  // Version 1 reads repositoryURL, not location.
  assert.throws(() => parseSwiftResolved(JSON.stringify({ version: 1, object: { pins: [{ location: 'https://github.com/o/a', state: { version: '1.0.0' } }] } })), { message });
});

test('parseSwiftResolved handles an oversized pin list and an empty one', () => {
  const pins = Array.from({ length: 5000 }, (_, i) => ({ location: `https://github.com/o/r${i}`, state: { version: '1.0.0' } }));
  const out = parseSwiftResolved(JSON.stringify({ version: 2, pins }));
  assert.equal(out.packages.length, 5000);
  assert.deepStrictEqual(out.packages[4999], pkg('github.com/o/r4999', '1.0.0', null));
  assert.deepStrictEqual(parseSwiftResolved('{"version":3,"pins":[]}'), { packages: [], rootDependencies: [], note: SWIFT_NOTE });
});

// ---- repo-files.mjs ----

const report = {
  repos: [
    { fullName: 'org/one', status: 'scanned' },
    { fullName: 'org/skip', status: 'failed' },
    { fullName: '../../etc/passwd', status: 'scanned' },
  ],
};
const opts = (extra = {}) => ({ kind: 'sbom', ext: '.json', label: 'SBOM', build: (repo, r) => ({ name: repo.fullName, count: r.repos.length }), ...extra });

async function withDir(fn) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-files-'));
  try {
    return await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

test('writeRepoFiles writes scanned repos with safe names and mode 0600', () => withDir(async (dir) => {
  const out = await writeRepoFiles(report, dir, 'scan', opts());
  assert.deepStrictEqual(out, [path.join(dir, 'scan-sbom-org-one.json'), path.join(dir, 'scan-sbom-etc-passwd.json')]);
  assert.deepStrictEqual((await fs.readdir(dir)).sort(), ['scan-sbom-etc-passwd.json', 'scan-sbom-org-one.json']);
  assert.equal(await fs.readFile(out[0], 'utf8'), `${JSON.stringify({ name: 'org/one', count: 3 }, null, 2)}\n`);
  assert.equal((await fs.stat(out[0])).mode & 0o777, 0o600);
}));

test('writeRepoFiles moves to the next suffix when a name exists', () => withDir(async (dir) => {
  await fs.writeFile(path.join(dir, 'scan-sbom-org-one.json'), 'old');
  await fs.writeFile(path.join(dir, 'scan-sbom-org-one-1.json'), 'old');
  const out = await writeRepoFiles({ repos: [report.repos[0]] }, dir, 'scan', opts());
  assert.deepStrictEqual(out, [path.join(dir, 'scan-sbom-org-one-2.json')]);
  assert.equal(await fs.readFile(path.join(dir, 'scan-sbom-org-one.json'), 'utf8'), 'old');
}));

test('writeRepoFiles throws when every suffix up to 99 exists and leaves no temp file', () => withDir(async (dir) => {
  await fs.writeFile(path.join(dir, 'scan-sbom-org-one.json'), 'x');
  for (let n = 1; n <= 99; n += 1) await fs.writeFile(path.join(dir, `scan-sbom-org-one-${n}.json`), 'x');
  await assert.rejects(writeRepoFiles({ repos: [report.repos[0]] }, dir, 'scan', opts()), {
    message: `Every SBOM name from scan-sbom-org-one to scan-sbom-org-one-99 exists in ${dir}.`,
  });
  assert.equal((await fs.readdir(dir)).length, 100);
}));

test('writeRepoFiles rolls back every file it wrote when a later write fails', () => withDir(async (dir) => {
  await fs.writeFile(path.join(dir, 'keep.json'), 'k');
  let builds = 0;
  const build = (repo) => {
    builds += 1;
    if (builds === 2) throw new Error('build failed');
    return { name: repo.fullName };
  };
  await assert.rejects(writeRepoFiles(report, dir, 'scan', opts({ build })), { message: 'build failed' });
  assert.deepStrictEqual(await fs.readdir(dir), ['keep.json']);
}));

test('writeRepoFiles rolls back through an injected fs when a link fails', () => withDir(async (dir) => {
  const removed = [];
  let links = 0;
  const files = {
    ...fs,
    open: fs.open,
    async link(from, to) {
      links += 1;
      if (links === 2) throw Object.assign(new Error('EIO'), { code: 'EIO' });
      return fs.link(from, to);
    },
    async rm(p, o) {
      removed.push(path.basename(p).endsWith('.tmp') ? 'tmp' : path.basename(p));
      if (path.basename(p) === 'scan-sbom-org-one.json') throw new Error('rm failed');
      return fs.rm(p, o);
    },
  };
  await assert.rejects(writeRepoFiles(report, dir, 'scan', opts({ fs: files })), { message: 'EIO' });
  assert.deepStrictEqual(removed, ['tmp', 'tmp', 'scan-sbom-org-one.json']);
  // The rm failure is swallowed, so the first file stays behind.
  assert.deepStrictEqual(await fs.readdir(dir), ['scan-sbom-org-one.json']);
}));

test('writeRepoFiles with no scanned repos writes nothing', () => withDir(async (dir) => {
  assert.deepStrictEqual(await writeRepoFiles({ repos: [report.repos[1]] }, dir, 'scan', opts()), []);
  assert.deepStrictEqual(await fs.readdir(dir), []);
}));

test('writeRepoFiles takes suffix 99 when 0 to 98 exist', () => withDir(async (dir) => {
  await fs.writeFile(path.join(dir, 'scan-sbom-org-one.json'), 'x');
  for (let n = 1; n <= 98; n += 1) await fs.writeFile(path.join(dir, `scan-sbom-org-one-${n}.json`), 'x');
  assert.deepStrictEqual(await writeRepoFiles({ repos: [report.repos[0]] }, dir, 'scan', opts()), [path.join(dir, 'scan-sbom-org-one-99.json')]);
}));

for (const [label, create, name] of [['actions', actions.createActionsInfoClient, 'o/r'], ['swift', swift.createSwiftInfoClient, 'github.com/o/r']]) {
  test(`${label}: an empty licence string stays as given`, async () => {
    const out = await create({ depsdev: fakeDepsdev(() => ({ found: true, license: '' })).depsdev }).info({ name });
    assert.deepStrictEqual(out, { found: true, license: '', homepage: 'https://github.com/o/r', yanked: false });
  });
}
