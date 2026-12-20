import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchSameOrigin, CROSS_ORIGIN, MAX_HOPS } from '../lib/same-origin-fetch.mjs';

function scripted(answers) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const [status, location] = answers[calls.length - 1];
    return new Response(status === 200 ? 'ok' : null, { status, headers: location ? { location } : {} });
  };
  return { calls, fetch };
}

const init = { headers: { Authorization: 'Bearer t' } };

test('follows a same-origin redirect with the token, as for a renamed repo', async () => {
  const { calls, fetch } = scripted([[301, '/repositories/42'], [200]]);
  const response = await fetchSameOrigin(fetch, 'https://api.test/repos/o/old', init);
  assert.equal(await response.text(), 'ok');
  assert.deepEqual(calls.map((c) => c.url), ['https://api.test/repos/o/old', 'https://api.test/repositories/42']);
  assert.deepEqual(calls.map((c) => c.init.redirect), ['manual', 'manual']);
  assert.equal(calls[1].init.headers.Authorization, 'Bearer t');
});

test('refuses a cross-origin redirect and never sends the token there', async () => {
  const { calls, fetch } = scripted([[302, 'https://evil.test/x'], [200]]);
  await assert.rejects(fetchSameOrigin(fetch, 'https://api.test/a', init), { name: 'TypeError', message: CROSS_ORIGIN });
  assert.equal(calls.length, 1);
});

test('refuses a scheme downgrade on the same host', async () => {
  const { calls, fetch } = scripted([[307, 'http://api.test/a'], [200]]);
  await assert.rejects(fetchSameOrigin(fetch, 'https://api.test/a', init), { message: CROSS_ORIGIN });
  assert.equal(calls.length, 1);
});

test('stops after the hop limit', async () => {
  const loops = Array.from({ length: MAX_HOPS + 2 }, () => [308, '/a']);
  const { calls, fetch } = scripted(loops);
  await assert.rejects(fetchSameOrigin(fetch, 'https://api.test/a', init), { message: 'redirect not followed' });
  assert.equal(calls.length, MAX_HOPS + 1);
});

test('a redirect with no location fails, and a non-redirect status passes through', async () => {
  await assert.rejects(fetchSameOrigin(scripted([[301]]).fetch, 'https://api.test/a', init), { message: 'redirect not followed' });
  const response = await fetchSameOrigin(scripted([[404]]).fetch, 'https://api.test/a', init);
  assert.equal(response.status, 404);
});
