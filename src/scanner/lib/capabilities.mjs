// Text patterns for the capabilities that a JavaScript file uses. See ADR-0021.
// The scanner parses no JavaScript (ADR-0002), so each pattern reads the text.

/**
 * @typedef {'obfuscation' | 'child-process' | 'dynamic-code' | 'network' | 'filesystem'} Capability
 */

/** The capabilities in rule order. */
export const CAPABILITIES = /** @type {const} */ (['obfuscation', 'child-process', 'dynamic-code', 'network', 'filesystem']);

const CODE_FILE = /\.(?:c|m)?js$/;

/**
 * Builds a pattern for a module load: `require`, `import()`, `import ... from`, or a bare `import`.
 * A `node:` prefix counts the same.
 * @param {string} names Module names as a regex alternation.
 */
const load = (names) => String.raw`(?:\brequire\s*\(\s*|\bimport\s*\(\s*|\bfrom\s+|\bimport\s+)['"](?:node:)?(?:${names})['"]`;

// A lookbehind keeps out member calls such as `cache.fetch(` and names such as `prefetch(`.
const NOT_MEMBER = String.raw`(?<![\w$.])`;

/** @type {Record<Capability, RegExp>} */
const PATTERNS = {
  obfuscation: new RegExp(String.raw`(?<![\w$])_0x[0-9a-fA-F]{4,}\b|(?:\\x[0-9a-fA-F]{2}){20,}`),
  'child-process': new RegExp(load('child_process')),
  'dynamic-code': new RegExp(`${NOT_MEMBER}eval\\s*\\(|\\bnew\\s+Function\\s*\\(|${load('vm')}`),
  network: new RegExp(`${load('https?|http2|net|dgram|tls|dns')}|${NOT_MEMBER}fetch\\s*\\(|\\bXMLHttpRequest\\b|\\bnew\\s+WebSocket\\b`),
  filesystem: new RegExp(load('fs|fs/promises')),
};

/**
 * Tells whether a path names a JavaScript file that the scan reads.
 * @param {string} path
 */
export function isCodeFile(path) {
  return CODE_FILE.test(path);
}

/**
 * Returns the capabilities that a file's text uses.
 * @param {string} text
 * @returns {Set<Capability>}
 */
export function findCapabilities(text) {
  /** @type {Set<Capability>} */
  const found = new Set();
  for (const capability of CAPABILITIES) {
    if (PATTERNS[capability].test(text)) found.add(capability);
  }
  return found;
}
