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
