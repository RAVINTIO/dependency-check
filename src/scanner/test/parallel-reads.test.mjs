// REQ-149: parallel check reads with a per-host cap (ADR-0083).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { HOST_CONCURRENCY, PACKAGE_CONCURRENCY, limitPerHost } from '../lib/limit.mjs';
import { runScan } from '../lib/scan.mjs';
import { prepareChecks } from '../lib/score.mjs';

const tick = (ms = 5) => new Promise((resolve) => setTimeout(resolve, ms));

describe('REQ-149 parallel registry reads', () => {
  it('AC-1 keeps at most 8 requests in flight per host', async () => {
    const live = new Map();
    const peak = new Map();
    const order = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input) => {
      const host = new URL(String(input)).host;
      live.set(host, (live.get(host) ?? 0) + 1);
      peak.set(host, Math.max(peak.get(host) ?? 0, live.get(host)));
      order.push(String(input));
      await tick(host === 'a.example' ? 10 : 1);
      live.set(host, live.get(host) - 1);
      if (String(input).endsWith('/fail')) throw new TypeError('fetch failed');
      return new Response('ok');
    };
    const limited = limitPerHost(fetch);
    const urls = [...Array.from({ length: 19 }, (_, i) => `https://a.example/${i}`), 'https://a.example/fail'];
    const started = urls.map((url) => limited(url).then((r) => r.text(), (e) => e.message));
    const other = await limited('https://b.example/x').then((r) => r.text());
    assert.equal(other, 'ok');
    // The b.example read ended while a.example reads still queued.
    assert.equal(order.indexOf('https://b.example/x'), HOST_CONCURRENCY);
    assert.equal(order.includes('https://a.example/fail'), false);
    const results = await Promise.all(started);
    assert.equal(results.at(-1), 'fetch failed');
    assert.equal(peak.get('a.example'), HOST_CONCURRENCY);
    assert.equal(HOST_CONCURRENCY, 8);
    // Waiting requests start in arrival order.
    assert.deepEqual(order.filter((u) => u.startsWith('https://a.example/')), urls);
  });

  it('AC-2 starts every prepare step before any ends', async () => {
    const events = [];
    const check = (id, fail) => ({
      id,
      run: async () => [],
      prepare: async () => {
        events.push(`start ${id}`);
        await tick();
        events.push(`end ${id}`);
        if (fail) throw new Error('boom');
      },
    });
    const failed = await prepareChecks([check('one'), check('two', true), check('three')], [], {});
    assert.deepEqual(events.slice(0, 3), ['start one', 'start two', 'start three']);
    assert.deepEqual([...failed.keys()].map((c) => c.id), ['two']);
    assert.match([...failed.values()][0].reason, /check two failed/);
  });

  it('AC-3 scores up to 8 packages at once and keeps the report order', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dc-parallel-'));
    const names = Array.from({ length: 20 }, (_, i) => `p${String(i).padStart(2, '0')}`);
    const packages = { '': { name: 'app', version: '1.0.0' } };
    for (const name of names) packages[`node_modules/${name}`] = { version: '1.0.0', integrity: 'sha512-AAAA' };
    await writeFile(path.join(dir, 'package-lock.json'), JSON.stringify({ name: 'app', lockfileVersion: 3, packages }));
    let live = 0;
    let peak = 0;
    const slow = {
      id: 'slow',
      run: async (pkg) => {
        live += 1;
        peak = Math.max(peak, live);
        // Later packages finish first.
        await tick(40 - Number(pkg.name.slice(1)));
        live -= 1;
        return [{ checkId: 'slow', severity: 'info', points: 0, reason: `first ${pkg.name}` }];
      },
    };
    const second = { id: 'second', run: async (pkg) => [{ checkId: 'second', severity: 'info', points: 0, reason: `second ${pkg.name}` }] };
    const report = await runScan({ path: dir, checks: [slow, second], imports: false, fetch: async () => { throw new Error('no network'); } });
    const listed = report.repos[0].packages;
    assert.deepEqual(listed.map((p) => p.name), names);
    assert.deepEqual(listed[5].findings.map((f) => f.checkId), ['slow', 'second']);
    assert.equal(peak, PACKAGE_CONCURRENCY);
    assert.equal(PACKAGE_CONCURRENCY, 8);
  });
});
