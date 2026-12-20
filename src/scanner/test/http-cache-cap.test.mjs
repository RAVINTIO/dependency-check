import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createCachedFetch, MAX_ENTRY_BYTES } from '../lib/http-cache.mjs';

const sha = (buf) => createHash('sha256').update(buf).digest('hex');

function streamedResponse(bytes) {
  const chunk = 1024 * 1024;
  let offset = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (offset >= bytes.length) return controller.close();
      controller.enqueue(bytes.subarray(offset, offset + chunk));
      offset += chunk;
    },
  });
  return new Response(stream, { status: 200, statusText: 'OK', headers: { 'x-test': 'yes' } });
}

async function setup(bytes) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'http-cache-cap-'));
  let calls = 0;
  const fetch = async () => {
    calls += 1;
    return streamedResponse(bytes);
  };
  return { dir, fetch: createCachedFetch({ fetch, dir }), calls: () => calls };
}

test('a body over the cap with no content-length streams through whole and is not stored', async () => {
  const bytes = Buffer.alloc(MAX_ENTRY_BYTES + 1);
  for (let i = 0; i < bytes.length; i += 4093) bytes[i] = i % 251;
  const { dir, fetch, calls } = await setup(bytes);
  const url = 'https://registry.example/big';
  const res = await fetch(url);
  assert.equal(res.status, 200);
  assert.equal(res.statusText, 'OK');
  assert.equal(res.headers.get('x-test'), 'yes');
  const got = Buffer.from(await res.arrayBuffer());
  assert.equal(got.length, MAX_ENTRY_BYTES + 1);
  assert.equal(sha(got), sha(bytes));
  assert.equal((await fs.readdir(dir)).length, 0);
  await (await fetch(url)).arrayBuffer();
  assert.equal(calls(), 2);
  assert.equal((await fs.readdir(dir)).length, 0);
  await fs.rm(dir, { recursive: true, force: true });
});

test('the cache wrapper does not buffer the whole body before returning', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'http-cache-cap-'));
  const chunk = Buffer.alloc(1024 * 1024, 7);
  let sent = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (sent >= 3 * MAX_ENTRY_BYTES) return controller.close();
      sent += chunk.length;
      controller.enqueue(chunk);
    },
  });
  const cached = createCachedFetch({ fetch: async () => new Response(stream, { status: 200 }), dir });
  const res = await cached('https://registry.example/endless');
  assert.equal(sent, MAX_ENTRY_BYTES + 2 * chunk.length);
  await res.body.cancel();
  assert.equal((await fs.readdir(dir)).length, 0);
  await fs.rm(dir, { recursive: true, force: true });
});

test('a small body is stored and the second call is served from disk', async () => {
  const bytes = Buffer.from('small body');
  const { dir, fetch, calls } = await setup(bytes);
  const url = 'https://registry.example/small';
  assert.equal(Buffer.from(await (await fetch(url)).arrayBuffer()).toString(), 'small body');
  assert.equal((await fs.readdir(dir)).length, 1);
  assert.equal(Buffer.from(await (await fetch(url)).arrayBuffer()).toString(), 'small body');
  assert.equal(calls(), 1);
  await fs.rm(dir, { recursive: true, force: true });
});
