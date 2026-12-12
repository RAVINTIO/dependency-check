// Reads response bodies with a size cap, and discards the ones a client does not need.

/** The largest JSON body any client reads, in bytes. It matches the lockfile cap. */
export const MAX_BODY_BYTES = 50_000_000;

/**
 * A body that a client could not use. `kind` says why:
 * `too-large` past the cap, `read` when the stream failed, `json` when the text is not JSON.
 */
export class BodyError extends Error {
  /**
   * @param {'too-large' | 'read' | 'json'} kind
   * @param {string} message
   */
  constructor(kind, message) {
    super(message);
    this.name = 'BodyError';
    this.kind = kind;
  }
}

/**
 * Cancels a body the caller will not read, so the socket goes back to the pool.
 * It never throws.
 * @param {{ body?: ReadableStream | null, bodyUsed?: boolean }} response
 * @returns {Promise<void>}
 */
export async function discardBody(response) {
  try {
    if (response?.body && !response.bodyUsed) await response.body.cancel();
  } catch {
    // A body that is already locked or closed needs nothing more.
  }
}

/**
 * Reads a body as UTF-8 text, up to `maxBytes`.
 * @param {Response} response
 * @param {{ maxBytes?: number }} [options]
 * @returns {Promise<string>}
 */
export async function readText(response, { maxBytes = MAX_BODY_BYTES } = {}) {
  const tooLarge = () => new BodyError('too-large', `body is larger than ${maxBytes} bytes`);
  const declared = Number(response.headers?.get?.('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await discardBody(response);
    throw tooLarge();
  }
  if (!response.body) return '';
  let reader;
  try {
    reader = response.body.getReader();
  } catch (error) {
    const name = error instanceof Error ? error.name : typeof error;
    throw new BodyError('read', `body read failed: ${name}`);
  }
  const decoder = new TextDecoder();
  let text = '';
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw tooLarge();
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch (error) {
    if (error instanceof BodyError) throw error;
    const name = error instanceof Error ? error.name : typeof error;
    throw new BodyError('read', `body read failed: ${name}`);
  }
  return text + decoder.decode();
}

/**
 * Reads a body as JSON, up to `maxBytes`.
 * @param {Response} response
 * @param {{ maxBytes?: number }} [options]
 * @returns {Promise<unknown>}
 */
export async function readJson(response, options) {
  const text = await readText(response, options);
  try {
    return JSON.parse(text);
  } catch {
    throw new BodyError('json', 'body is not valid JSON');
  }
}
