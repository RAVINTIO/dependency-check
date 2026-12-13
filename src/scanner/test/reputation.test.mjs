// Covers the reputation check: the spike and unused popularity rules, the age window, privacy, and failures (REQ-052).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { decide } from '../lib/score.mjs';
import { NpmSearchError } from '../lib/npmsearch.mjs';
import {
  CHECK_ID,
  FAILED_REASON,
  SEARCH_CONCURRENCY,
  SPIKE_REASON,
  UNUSED_REASON,
  createReputationCheck,
} from '../lib/checks/reputation.mjs';

const NOW = new Date('2026-12-13T00:00:00Z');
const daysAgo = (days) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

/**
 * A fake registry whose packages were created `age` days ago, keyed by name.
 * @param {Record<string, number | string | undefined>} ages
 */
function fakeRegistry(ages) {
  const calls = [];
  return {
    calls,
    async packument(name) {
      calls.push(name);
      if (!Object.hasOwn(ages, name)) return { found: false };
      const age = ages[name];
      const created = typeof age === 'number' ? daysAgo(age) : age;
      const standalone = name.startsWith('cli');
      return { found: true, versions: { '1.0.0': { standalone } }, time: created === undefined ? {} : { created, '1.0.0': created } };
    },
  };
}

/**
 * A fake search client with stats per name. A missing name answers not found.
 * @param {Record<string, object | Error>} answers
 */
function fakeSearch(answers) {
  const calls = [];
  let inFlight = 0;
  let maxInFlight = 0;
  return {
    calls,
    get maxInFlight() {
      return maxInFlight;
    },
    async stats(name) {
      calls.push(name);
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 1));
      inFlight--;
      const answer = answers[name];
      if (answer instanceof Error) throw answer;
      return answer ?? { found: false };
    },
  };
}

const stats = (weekly, monthly, dependents = 5) => ({ found: true, weekly, monthly, dependents });
const entry = (name = 'widget', fields = {}) => ({
  name,
  version: '1.0.0',
  integrity: 'sha512-AAAA',
  resolved: `https://registry.npmjs.org/${name}/-/${name}-1.0.0.tgz`,
  ...fields,
});
const warn = (points, reason) => ({ checkId: CHECK_ID, severity: 'warn', points, reason });

function check(registry, search, enabled = true) {
  return createReputationCheck({ registry, search, now: () => NOW, enabled });
}

describe('REQ-052 reputation rules', () => {
  it('exports the check id', () => {
    assert.equal(CHECK_ID, 'reputation');
  });

  it('AC-1 warns with 10 points on a download spike', async () => {
    const search = fakeSearch({ widget: stats(1500, 2000) });
    const findings = await check(fakeRegistry({ widget: 60 }), search).run(entry(), {});
    assert.deepEqual(findings, [warn(10, SPIKE_REASON)]);
    assert.deepEqual(search.calls, ['widget']);
  });

  it('AC-2 gives 2 warns of 10 that reach the warn threshold together', async () => {
    const search = fakeSearch({ widget: stats(30_000, 40_000, 0) });
    const findings = await check(fakeRegistry({ widget: 60 }), search).run(entry(), {});
    assert.deepEqual(findings, [warn(10, SPIKE_REASON), warn(10, UNUSED_REASON)]);
    assert.equal(decide(findings).decision, 'warn');
  });

  it('keeps each sign under the warn threshold alone', async () => {
    const spike = await check(fakeRegistry({ widget: 60 }), fakeSearch({ widget: stats(1500, 2000) })).run(entry(), {});
    const unused = await check(fakeRegistry({ widget: 60 }), fakeSearch({ widget: stats(10_000, 43_000, 0) })).run(entry(), {});
    assert.deepEqual(unused, [warn(10, UNUSED_REASON)]);
    assert.equal(decide(spike).decision, 'allow');
    assert.equal(decide(unused).decision, 'allow');
  });

  it('needs over half, 1,000 monthly downloads, and an age of 30 days for a spike', async () => {
    const cases = [
      [60, stats(1000, 2000), []],
      [60, stats(600, 999), []],
      [60, stats(501, 1000), [warn(10, SPIKE_REASON)]],
      [29, stats(1500, 2000), []],
      [30, stats(1500, 2000), [warn(10, SPIKE_REASON)]],
    ];
    for (const [age, answer, expected] of cases) {
      const findings = await check(fakeRegistry({ widget: age }), fakeSearch({ widget: answer })).run(entry(), {});
      assert.deepEqual(findings, expected, JSON.stringify({ age, answer }));
    }
  });

  it('needs 10,000 weekly downloads and exactly 0 dependents for unused popularity', async () => {
    const cases = [
      [stats(9_999, 43_000, 0), []],
      [stats(10_000, 43_000, 1), []],
      [stats(10_000, 43_000, null), []],
      [stats(10_000, 43_000, 0), [warn(10, UNUSED_REASON)]],
    ];
    for (const [answer, expected] of cases) {
      const findings = await check(fakeRegistry({ widget: 10 }), fakeSearch({ widget: answer })).run(entry(), {});
      assert.deepEqual(findings, expected, JSON.stringify(answer));
    }
  });

  it('skips a rule whose numbers are null', async () => {
    const answer = { found: true, weekly: null, monthly: 2000, dependents: 0 };
    assert.deepEqual(await check(fakeRegistry({ widget: 60 }), fakeSearch({ widget: answer })).run(entry(), {}), []);
  });

  it('AC-3 sends no call for an old package or a private-host entry', async () => {
    const search = fakeSearch({ widget: stats(30_000, 40_000, 0), old: stats(30_000, 40_000, 0) });
    const registry = fakeRegistry({ widget: 60, old: 400 });
    const reputation = check(registry, search);
    assert.deepEqual(await reputation.run(entry('old'), {}), []);
    const privateEntry = entry('widget', { resolved: 'https://npm.internal.example/widget/-/widget-1.0.0.tgz' });
    assert.deepEqual(await reputation.run(privateEntry, {}), []);
    assert.deepEqual(search.calls, []);
    assert.deepEqual(registry.calls, ['old']);
  });

  it('sends no call for a missing, future, or unparsable creation date, or a missing package', async () => {
    const search = fakeSearch({ a: stats(30_000, 40_000, 0) });
    const registry = fakeRegistry({ a: undefined, b: daysAgo(-5), c: 'not a date' });
    for (const name of ['a', 'b', 'c', 'gone']) {
      assert.deepEqual(await check(registry, search).run(entry(name), {}), []);
    }
    assert.deepEqual(search.calls, []);
  });

  it('gives no finding when search does not return the exact name', async () => {
    assert.deepEqual(await check(fakeRegistry({ widget: 60 }), fakeSearch({})).run(entry(), {}), []);
  });

  it('gives 1 info finding with the error kind when the search fails', async () => {
    const search = fakeSearch({ widget: new NpmSearchError('status', 'npm search request failed with status 429', 429) });
    assert.deepEqual(await check(fakeRegistry({ widget: 60 }), search).run(entry(), {}), [
      { checkId: CHECK_ID, severity: 'info', points: 0, reason: `${FAILED_REASON} (status)` },
    ]);
  });

  it('keeps an odd error kind out of the reason', async () => {
    const error = Object.assign(new Error('x'), { kind: 'Evil <b>' });
    const findings = await check(fakeRegistry({ widget: 60 }), fakeSearch({ widget: error })).run(entry(), {});
    assert.equal(findings[0].reason, `${FAILED_REASON} (error)`);
  });

  it('gives no finding when the registry fails', async () => {
    const registry = { packument: async () => { throw new Error('down'); } };
    assert.deepEqual(await check(registry, fakeSearch({})).run(entry(), {}), []);
  });

  it('does nothing when the scan turns it off', async () => {
    const search = fakeSearch({ widget: stats(30_000, 40_000, 0) });
    const registry = fakeRegistry({ widget: 60 });
    const reputation = check(registry, search, false);
    await reputation.prepare([entry()]);
    assert.deepEqual(await reputation.run(entry(), {}), []);
    assert.deepEqual(search.calls, []);
    assert.deepEqual(registry.calls, []);
  });

  it('sends at most 4 calls at once in prepare, once per young name, and never throws', async () => {
    const ages = {};
    const answers = {};
    for (let i = 0; i < 12; i++) {
      ages[`p${i}`] = 60;
      answers[`p${i}`] = stats(1, 4);
    }
    ages.old = 900;
    const search = fakeSearch(answers);
    const entries = [...Object.keys(ages).map((name) => entry(name)), entry('p0')];
    await check(fakeRegistry(ages), search).prepare(entries);
    assert.equal(SEARCH_CONCURRENCY, 4);
    assert.ok(search.maxInFlight <= SEARCH_CONCURRENCY);
    assert.deepEqual([...search.calls].sort(), Object.keys(answers).sort());
    const broken = check({ packument: async () => { throw new Error('x'); } }, search);
    await broken.prepare(entries);
  });

  it('keeps reasons free of numbers and text from the answer', () => {
    for (const reason of [SPIKE_REASON, UNUSED_REASON, FAILED_REASON]) assert.match(reason, /^[a-z0-9 ,:]+$/);
  });
});

describe('REQ-052 reputation rules: review and live fixes', () => {
  it('skips the unused popularity rule for a standalone version, a CLI or platform binary', async () => {
    const search = fakeSearch({ 'cli-tool': stats(30_000, 40_000, 0) });
    const findings = await check(fakeRegistry({ 'cli-tool': 60 }), search).run(entry('cli-tool'), {});
    assert.deepEqual(findings, [warn(10, SPIKE_REASON)]);
  });

  it('sends no call for a name the search cannot take, over 64 characters', async () => {
    const long = `a${'b'.repeat(64)}`;
    const search = fakeSearch({ [long]: stats(30_000, 40_000, 0) });
    assert.deepEqual(await check(fakeRegistry({ [long]: 60 }), search).run(entry(long), {}), []);
    assert.deepEqual(search.calls, []);
  });

  it('prepares a name whose first entry comes from a private host', async () => {
    const search = fakeSearch({ widget: stats(1, 4) });
    const privateEntry = entry('widget', { resolved: 'https://npm.internal.example/widget/-/widget-1.0.0.tgz' });
    await check(fakeRegistry({ widget: 60 }), search).prepare([privateEntry, entry('widget')]);
    assert.deepEqual(search.calls, ['widget']);
  });
});
