// REGRESSION-CANDIDATE: covers the parallel call limit, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { mapLimit } from '../lib/limit.mjs';

describe('req-009-exploit-weighting: mapLimit', () => {
  it('keeps at most the limit in flight and returns results in input order', async () => {
    let inFlight = 0;
    let peak = 0;
    const result = await mapLimit([5, 1, 4, 2, 3, 6, 7, 8, 9, 10], 3, async (n) => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, n));
      inFlight -= 1;
      return n * 10;
    });
    assert.equal(peak, 3);
    assert.deepEqual(result, [50, 10, 40, 20, 30, 60, 70, 80, 90, 100]);
  });

  it('returns an empty list for no items', async () => {
    assert.deepEqual(await mapLimit([], 8, async () => 1), []);
  });

  it('rejects with the first error', async () => {
    await assert.rejects(
      mapLimit([1, 2, 3], 2, async (n) => {
        if (n === 2) throw new Error('boom');
        return n;
      }),
      /boom/,
    );
  });
});

describe('req-009-exploit-weighting: mapLimit improve cycle 1 fixes', () => {
  it('starts no new call after one call rejects', async () => {
    let calls = 0;
    const items = Array.from({ length: 40 }, (_, i) => i);
    await assert.rejects(
      mapLimit(items, 8, async (n) => {
        calls += 1;
        await new Promise((resolve) => setTimeout(resolve, 1));
        if (n === 0) throw new Error('busy');
        return n;
      }),
      /busy/,
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.ok(calls <= 16, `ran ${calls} calls`);
  });
});

describe('req-015-osv-failure-paths: round 2 fixes', () => {
  for (const limit of [0, -1, Number.NaN, undefined, 2.5, Infinity, '2']) {
    it(`O-4 raises RangeError for a limit of ${typeof limit === 'string' ? `"${limit}"` : String(limit)}`, async () => {
      let calls = 0;
      await assert.rejects(
        mapLimit([1, 2, 3], /** @type {any} */ (limit), async (n) => {
          calls += 1;
          return n;
        }),
        RangeError,
      );
      assert.equal(calls, 0);
    });
  }

  it('O-4 raises RangeError for a bad limit on an empty list', async () => {
    await assert.rejects(mapLimit([], 0, async () => 1), RangeError);
  });
});

describe('req-015-osv-failure-paths: regression', () => {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  it('keeps input order when later items finish first', async () => {
    const result = await mapLimit([30, 5, 20, 1, 10], 2, async (ms) => {
      await sleep(ms);
      return ms;
    });
    assert.deepEqual(result, [30, 5, 20, 1, 10]);
  });

  it('takes a function that returns a plain value', async () => {
    assert.deepEqual(await mapLimit([1, 2], 2, (n) => n + 1), [2, 3]);
  });

  it('leaves no unhandled rejection when every call rejects', async () => {
    const unhandled = [];
    const onUnhandled = (reason) => unhandled.push(reason);
    process.on('unhandledRejection', onUnhandled);
    try {
      await assert.rejects(
        mapLimit([1, 2, 3, 4], 4, async (n) => {
          await sleep(n);
          throw new Error(`e${n}`);
        }),
        /e1/,
      );
      await sleep(30);
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }
    assert.deepEqual(unhandled, []);
  });
});
