import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listTree } from '../lib/github.mjs';
import { createSourceTreeClient } from '../lib/source-tree.mjs';
import { createSwiftStatsClient, createHexDataClient, createNuGetDataClient } from '../lib/registry-data.mjs';
import { scanLog } from '../bin/dependency-check.mjs';

const TOKEN = 'ghp_secretTOKEN123';

function recorder(body = {}, status = () => 200) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    return new Response(JSON.stringify(body), { status: status(String(url)), headers: { 'content-type': 'application/json' } });
  };
  return { calls, fetch };
}

const auth = (init) => new Headers(init.headers).get('authorization');

test('github.mjs keeps redirects on the token origin', async () => {
  const { calls, fetch } = recorder({ tree: [], truncated: false });
  await listTree({ token: TOKEN, fetch, apiBase: 'https://api.test', repo: 'o/r' }).catch(() => {});
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.redirect, 'manual');
  assert.equal(auth(calls[0].init), `Bearer ${TOKEN}`);
});

test('source-tree.mjs keeps redirects on the token origin', async () => {
  const { calls, fetch } = recorder({ tree: [], truncated: false });
  const client = createSourceTreeClient({ fetch, apiBase: 'https://api.test', token: TOKEN });
  await client.paths('https://github.com/o/r', 'a'.repeat(40)).catch(() => {});
  assert.ok(calls.length >= 1);
  for (const { init } of calls) {
    assert.equal(init.redirect, 'manual');
    assert.equal(auth(init), `Bearer ${TOKEN}`);
  }
});

test('Swift stats GitHub read keeps redirects on the token origin; deps.dev reads carry no token', async () => {
  const { calls, fetch } = recorder({}, (url) => (url.startsWith('https://api.test/') ? 500 : 200));
  const client = createSwiftStatsClient({ fetch, apiBase: 'https://api.test', token: TOKEN, depsDevUrl: 'https://deps.test' });
  await client.stats({ name: 'github.com/o/r', version: '1.0.0' }, { youngSince: 0 }).catch(() => {});
  const gh = calls.filter((c) => c.url.startsWith('https://api.test/'));
  const dd = calls.filter((c) => c.url.startsWith('https://deps.test/'));
  assert.equal(gh.length, 1);
  assert.equal(gh[0].init.redirect, 'manual');
  assert.equal(auth(gh[0].init), `Bearer ${TOKEN}`);
  assert.ok(dd.length >= 1);
  for (const { init } of dd) {
    assert.equal(auth(init), null);
    assert.equal(init.redirect, undefined);
  }
});

test('Hex and NuGet URLs for a valid name stay exact', async () => {
  const hex = recorder({ inserted_at: '2026-01-01T00:00:00Z', downloads: { week: 1 } });
  const h = createHexDataClient({ fetch: hex.fetch, url: 'https://hex.test' });
  await h.hashes({ name: 'phoenix_live', version: '1.2.3' }).catch(() => {});
  await h.stats({ name: 'phoenix_live', version: '1.2.3' }, { youngSince: 0 }).catch(() => {});
  assert.deepEqual(hex.calls.map((c) => c.url), [
    'https://hex.test/api/packages/phoenix_live/releases/1.2.3',
    'https://hex.test/api/packages/phoenix_live',
    'https://hex.test/api/packages?search=depends:hexpm:phoenix_live',
  ]);
  const nu = recorder({});
  const n = createNuGetDataClient({ fetch: nu.fetch, url: 'https://nuget.test' });
  await n.hashes({ name: 'Newtonsoft.Json', version: '13.0.1' });
  assert.equal(nu.calls[0].url, 'https://nuget.test/registration5-semver1/newtonsoft.json/13.0.1.json');
});

test('CLI log line passes through redact', () => {
  let out = '';
  const log = scanLog({ write: (s) => { out += s; } }, `${TOKEN}\n`);
  log(`fetch failed for ${TOKEN} at x`);
  assert.equal(out, 'fetch failed for [redacted] at x\n');
});
