// Covers tag versions for commit-pinned actions (REQ-115, REQ-116).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { createActionTagReader, parseRefAdvertisement, resolveActionPins } from '../lib/action-tags.mjs';

const A = 'b4ffde65f46336ab88eb53be808477a3936bae11';
const B = '1111111111111111111111111111111111111111';
const TAG_OBJECT = '2222222222222222222222222222222222222222';
const C = '3333333333333333333333333333333333333333';

/** @param {string} line */
const pkt = (line) => `${(line.length + 4).toString(16).padStart(4, '0')}${line}`;
const ADVERT = [
  pkt('# service=git-upload-pack\n'),
  '0000',
  pkt(`${A} HEAD\0multi_ack symref=HEAD:refs/heads/main\n`),
  pkt(`${A} refs/heads/main\n`),
  pkt(`${A} refs/tags/v4\n`),
  pkt(`${A} refs/tags/v4.1\n`),
  pkt(`${A} refs/tags/v4.1.1\n`),
  pkt(`${A} refs/tags/latest\n`),
  pkt(`${TAG_OBJECT} refs/tags/v3.6.0\n`),
  pkt(`${B} refs/tags/v3.6.0^{}\n`),
  '0000',
].join('');

/** @param {string} name @param {string} version @param {string} commit */
const pin = (name, version, commit) => ({ name, version, path: `${name}@${version}`, resolved: `git+https://github.com/${name}#${commit}`, ecosystem: 'actions' });
const at = (/** @type {any[]} */ packages) => packages.map((p) => `${p.name}@${p.version}`);

/**
 * @param {string} body
 * @param {any[]} calls
 * @param {number} [status]
 * @returns {typeof globalThis.fetch}
 */
const serve = (body, calls, status = 200) => async (url, init) => {
  calls.push({ url: String(url), headers: init?.headers ?? null });
  return new Response(body, { status });
};

describe('REQ-115 Tag versions', () => {
  it('AC-1 maps each commit to its tags, peeling annotated tags', () => {
    const tags = parseRefAdvertisement(ADVERT);
    assert.deepEqual(tags.get(A), ['v4', 'v4.1', 'v4.1.1', 'latest']);
    assert.deepEqual(tags.get(B), ['v3.6.0']);
    assert.equal(tags.get(TAG_OBJECT), undefined);
  });

  it('AC-2 reads the highest version tag for a pin with no comment', async () => {
    const result = await resolveActionPins([pin('actions/checkout', A, A), pin('actions/cache', C, C)], async () => ({ tags: parseRefAdvertisement(ADVERT) }));
    assert.deepEqual(at(result.packages), ['actions/checkout@v4.1.1', `actions/cache@${C}`]);
    assert.match(String(result.note), /1 commit pin read its version from tags\./);
  });

  it('AC-3 reads each repo once with no token, from the checked URL only', async () => {
    const calls = /** @type {any[]} */ ([]);
    const read = createActionTagReader({ fetch: serve(ADVERT, calls) });
    await read('actions/checkout');
    await read('actions/checkout');
    assert.equal((await read('evil/../x')).tags, null);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://github.com/actions/checkout.git/info/refs?service=git-upload-pack');
    assert.equal(calls[0].headers, null);
  });
});

describe('REQ-116 Comment check', () => {
  it('AC-1 replaces a comment that no tag on the commit carries', async () => {
    const tags = async () => ({ tags: parseRefAdvertisement(ADVERT) });
    const kept = await resolveActionPins([pin('actions/checkout', 'v4.1', A)], tags);
    assert.deepEqual(at(kept.packages), ['actions/checkout@v4.1']);
    assert.equal(kept.note, undefined);
    const wrong = await resolveActionPins([pin('actions/checkout', 'v4.2.0', A)], tags);
    assert.deepEqual(at(wrong.packages), ['actions/checkout@v4.1.1']);
    assert.match(String(wrong.note), /1 tag comment named no tag on its commit, so the tag version replaced it\./);
  });

  it('AC-2 keeps versions and names the cause on a failed read', async () => {
    const read = createActionTagReader({ fetch: serve('', [], 404) });
    const result = await resolveActionPins([pin('actions/checkout', A, A), pin('actions/setup-node', 'v4', A)], read);
    assert.deepEqual(at(result.packages), [`actions/checkout@${A}`, 'actions/setup-node@v4']);
    assert.match(String(result.note), /Tags not read for 2 actions: tag read failed: HTTP 404\./);
  });

  it('AC-3 wires tag versions into a local scan', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'action-tags-'));
    await mkdir(path.join(dir, '.github/workflows'), { recursive: true });
    await writeFile(path.join(dir, '.github/workflows/ci.yml'), `jobs:\n  a:\n    steps:\n      - uses: actions/checkout@${A}\n      - uses: actions/checkout@v4\n`);
    const calls = /** @type {any[]} */ ([]);
    const { runScan } = await import('../lib/scan.mjs');
    const [repo] = (await runScan({ path: dir, checks: [], imports: false, osvFetch: serve(ADVERT, calls) })).repos;
    assert.deepEqual(at(repo.packages), ['actions/checkout@v4.1.1', 'actions/checkout@v4']);
    assert.match(String(repo.lockfiles[0].note), /1 commit pin read its version from tags/);
    assert.equal(calls.length, 1);
  });
});
