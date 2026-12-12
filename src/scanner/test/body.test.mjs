// Tests for the shared response body reader.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { BodyError, MAX_BODY_BYTES, discardBody, readJson } from '../lib/body.mjs';

/** Builds a stream that records whether a reader cancelled it. */
function trackedStream(chunks, { fail } = {}) {
  const state = { cancelled: false, pulled: 0 };
  let i = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (i < chunks.length) {
        state.pulled += 1;
        controller.enqueue(chunks[i]);
        i += 1;
      } else if (fail) {
        controller.error(fail);
      } else {
        controller.close();
      }
    },
    cancel() {
      state.cancelled = true;
    },
  });
  return { stream, state };
}

const bytes = (text) => new TextEncoder().encode(text);

describe('req-015-osv-failure-paths: shared body reader', () => {
  it('parses a JSON body', async () => {
    assert.deepEqual(await readJson(new Response('{"a":[1,2]}')), { a: [1, 2] });
  });

  it('decodes a UTF-8 character split across chunks', async () => {
    const euro = bytes('"€"');
    const { stream } = trackedStream([euro.slice(0, 2), euro.slice(2)]);
    assert.equal(await readJson(new Response(stream)), '€');
  });

  it('raises a json BodyError for a body that is not JSON', async () => {
    await assert.rejects(readJson(new Response('<html>')), (error) => {
      assert.ok(error instanceof BodyError);
      assert.equal(error.kind, 'json');
      return true;
    });
  });

  it('refuses a content-length over the cap without pulling the body', async () => {
    const { stream, state } = trackedStream([bytes('{}')]);
    const response = new Response(stream, { headers: { 'content-length': String(MAX_BODY_BYTES + 1) } });
    await assert.rejects(readJson(response), (error) => error instanceof BodyError && error.kind === 'too-large');
    assert.equal(state.pulled, 0);
    assert.equal(state.cancelled, true);
  });

  it('stops a streamed body once it passes the cap and cancels it', async () => {
    const chunk = new Uint8Array(4);
    const { stream, state } = trackedStream([chunk, chunk, chunk, chunk]);
    await assert.rejects(readJson(new Response(stream), { maxBytes: 10 }), (error) => error.kind === 'too-large');
    assert.equal(state.pulled, 3);
    assert.equal(state.cancelled, true);
  });

  it('accepts a body of exactly the cap', async () => {
    assert.equal(await readJson(new Response('12345'), { maxBytes: 5 }), 12345);
  });

  it('names a stream failure as a read error, not invalid JSON (O-3, F-3)', async () => {
    const timeout = new DOMException('The operation timed out.', 'TimeoutError');
    const { stream } = trackedStream([bytes('{"a"')], { fail: timeout });
    await assert.rejects(readJson(new Response(stream)), (error) => {
      assert.ok(error instanceof BodyError);
      assert.equal(error.kind, 'read');
      assert.match(error.message, /TimeoutError/);
      return true;
    });
  });

  it('reads an empty body as a json error', async () => {
    await assert.rejects(readJson(new Response(null)), (error) => error.kind === 'json');
  });
});

describe('req-014-github-failure-paths: discard a failure body', () => {
  it('cancels an unread body (backlog 0000029)', async () => {
    const { stream, state } = trackedStream([bytes('busy')]);
    await discardBody(new Response(stream, { status: 503 }));
    assert.equal(state.cancelled, true);
  });

  it('accepts a response with no body or a used body', async () => {
    await discardBody(new Response(null, { status: 404 }));
    const used = new Response('x', { status: 500 });
    await used.text();
    await discardBody(used);
    await discardBody({});
  });
});

describe('req-015-osv-failure-paths: improve cycle 1 fixes', () => {
  it('raises a read BodyError for a body that a caller already locked', async () => {
    const response = new Response('{}');
    response.body.getReader();
    await assert.rejects(readJson(response), (error) => error instanceof BodyError && error.kind === 'read');
  });
});
