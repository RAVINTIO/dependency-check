// REQ-150: replays live deps.dev Go reads through the real client, offline (ADR-0084).
// Rerun the recorder to refresh: node src/scanner/test/fixtures/live/record-go.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { createReputationCheck, NO_STARS_REASON } from '../lib/checks/reputation.mjs';
import { GO } from '../lib/ecosystems.mjs';
import { DEPSDEV_URL } from '../lib/depsdev.mjs';
import { createGoStatsClient, registryDataClients } from '../lib/registry-data.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/live/go-depsdev.json', import.meta.url), 'utf8'));
const DAY_MS = 24 * 60 * 60 * 1000;

/** A fetch that answers only the recorded URLs and throws on any other. */
function replay() {
  /** @type {Map<string, unknown>} */
  const bodies = new Map();
  for (const m of fixture.modules) {
    bodies.set(m.packageUrl, m.package);
    bodies.set(m.projectUrl, m.project);
  }
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input) => {
    const url = String(input);
    if (!bodies.has(url)) throw new Error(`no recorded body for ${url}`);
    return new Response(JSON.stringify(bodies.get(url)), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return fetch;
}

const firstPublish = (m) => Math.min(...m.package.versions.map((v) => Date.parse(v.publishedAt)));

describe('REQ-150 live Go fixtures', () => {
  it('AC-1 holds three modules with the record time and source URLs from deps.dev', () => {
    assert.ok(Number.isFinite(Date.parse(fixture.recordedAt)));
    assert.equal(fixture.modules.length, 3);
    for (const m of fixture.modules) {
      assert.equal(m.packageUrl, `${DEPSDEV_URL}/v3/systems/go/packages/${encodeURIComponent(m.name)}`);
      assert.ok(m.package.versions.length > 0);
    }
  });

  it('NFR-183 keeps only the fields the Go client reads', () => {
    for (const m of fixture.modules) {
      assert.deepEqual(Object.keys(m.package), ['versions']);
      for (const v of m.package.versions) assert.deepEqual(Object.keys(v).sort(), ['publishedAt', 'versionKey']);
      assert.deepEqual(Object.keys(m.project).sort(), ['forksCount', 'starsCount']);
    }
  });

  it('AC-2 gives each module its first publish time from the live body', async () => {
    const client = createGoStatsClient({ fetch: replay() });
    const recorded = Date.parse(fixture.recordedAt);
    for (const m of fixture.modules) {
      const stats = await client.stats({ name: m.name }, { youngSince: recorded - 90 * DAY_MS });
      assert.equal(stats.found, true);
      assert.equal(stats.created, firstPublish(m));
      assert.equal(stats.stars, null);
    }
  });

  it('AC-2 reads live stars and forks inside the young window and gives no no-stars finding', async () => {
    for (const m of fixture.modules) {
      const created = firstPublish(m);
      const client = createGoStatsClient({ fetch: replay() });
      const stats = await client.stats({ name: m.name }, { youngSince: created - 1 });
      assert.equal(stats.stars, m.project.starsCount);
      assert.equal(stats.forks, m.project.forksCount);
      assert.ok(stats.stars > 0);

      const check = createReputationCheck({
        registry: { packument: async () => { throw new Error('npm read'); } },
        search: { stats: async () => { throw new Error('npm search'); } },
        now: () => new Date(created + 10 * DAY_MS),
        stats: registryDataClients({ fetch: replay() }),
      });
      const findings = await check.run({ name: m.name, version: 'v1.0.0', ecosystem: GO, resolved: null });
      assert.ok(!findings.some((f) => f.reason === NO_STARS_REASON), m.name);
    }
  });
});
