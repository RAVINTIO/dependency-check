// Text patterns for the capabilities that a JavaScript file uses. See ADR-0021.
// The scanner parses no JavaScript (ADR-0002), so each pattern reads the text.
import { tokenize, constants, foldAt } from './js-fold.mjs';

/**
 * @typedef {'obfuscation' | 'child-process' | 'dynamic-code' | 'network' | 'filesystem'} Capability
 */

/** The capabilities in rule order. */
export const CAPABILITIES = /** @type {const} */ (['obfuscation', 'child-process', 'dynamic-code', 'network', 'filesystem']);

const CODE_FILE = /\.(?:c|m)?js$/;

/**
 * Builds a pattern for a module load: `require`, `import()`, `import ... from`, or a bare `import`.
 * A `node:` prefix counts the same. Minified code may drop the space before the quote,
 * and a template literal may hold the name.
 * @param {string} names Module names as a regex alternation.
 */
const load = (names) => String.raw`(?:\brequire\s*\(\s*|\bimport\s*\(\s*|\bfrom\s*|\bimport\s*)['"\x60](?:node:)?(?:${names})['"\x60]`;

// A lookbehind keeps out member calls such as `cache.fetch(` and names such as `prefetch(`.
// A call through the global object, such as `globalThis.fetch(`, still counts.
const NOT_MEMBER = String.raw`(?:(?<![\w$.])|(?<=(?<![\w$.])(?:globalThis|window|self|global)\.))`;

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

/** A browser global that owns `location`. */
const GLOBAL = '(?:window|self|top|parent|document|globalThis)';

/**
 * A call that sends the page elsewhere (ADR-0099): `location.assign(`, `location.replace(`, an assignment to
 * `location.href`, or an assignment to `location` on a browser global. A variable or another object's property
 * named `location` does not count, so `const location =` and `body.location =` are not navigation.
 */
const NAVIGATION = new RegExp(
  `(?<![\\w$.])(?:${GLOBAL}\\s*\\.\\s*)?location\\s*\\.\\s*(?:(?:assign|replace)\\s*\\(|href\\s*=(?!=))` +
    `|(?<![\\w$.])${GLOBAL}\\s*\\.\\s*location\\s*=(?!=)`,
);

/** A quoted http(s) URL with a host. The `www.w3.org` XML namespaces, such as the SVG one, do not count. */
const QUOTED_URL = `['"\`]https?:\\/\\/(?!www\\.w3\\.org[/'"\`])[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)+`;

/** Navigation whose target starts with a quoted outside URL (REQ-180). */
const REDIRECT = new RegExp(`(?:${NAVIGATION.source})\\s*${QUOTED_URL}`);

/** The most distinct names one file's check looks up, which bounds the work on a large bundle. */
const MAX_NAMED_TARGETS = 50;

/** Navigation to a plain name, such as `location.replace(destination)`. Group 1 holds the name. */
const NAMED_TARGET = new RegExp(`(?:${NAVIGATION.source})\\s*([A-Za-z_$][\\w$]*)\\s*(?=[),;}\\n]|$)`, 'g');

/**
 * Tells whether a file's text sends the browser to a hard-coded outside URL (ADR-0099). The URL is the target
 * itself, or a name that the file declares with that URL. A URL elsewhere in the file does not count (REQ-180).
 * @param {string} text
 * @returns {boolean}
 */
export function redirectsPage(text) {
  if (REDIRECT.test(text)) return true;
  // A name counts when the file declares it with a quoted outside URL, as the earliest siblings do.
  const names = new Set([...text.matchAll(NAMED_TARGET)].map((m) => m[1]));
  for (const name of [...names].slice(0, MAX_NAMED_TARGETS)) {
    const escaped = name.replace(/\$/g, '\\$');
    if (new RegExp(`(?<![\\w$])(?:const|let|var)\\s+${escaped}\\s*=\\s*${QUOTED_URL}`).test(text)) return true;
  }
  // A target that the file builds or decodes counts when it folds to an outside URL (REQ-183).
  return NAVIGATION.test(text) && foldsToOutsideUrl(text);
}

/** An http(s) URL with a host, at the start of a folded string. The `www.w3.org` namespaces do not count. */
const OUTSIDE_URL = /^https?:\/\/(?!www\.w3\.org(?:\/|$))[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/;

/** @param {import('./js-fold.mjs').Token | undefined} t @param {string} v */
const isToken = (t, v) => t !== undefined && t.type !== 'str' && t.type !== 'tpl' && t.value === v;

/** @param {import('./js-fold.mjs').Token | undefined} t */
const isGlobal = (t) => t !== undefined && t.type === 'name' && /^(?:window|self|top|parent|document|globalThis)$/.test(t.value);

/**
 * Returns the token index where the target of the navigation at `tokens[i]` starts, or null. A `location` that
 * belongs to another object does not count. A comparison such as `location.href ==` folds to no value.
 * @param {import('./js-fold.mjs').Token[]} tokens
 * @param {number} i
 * @returns {number | null}
 */
function targetStart(tokens, i) {
  if (!isToken(tokens[i], 'location')) return null;
  const onGlobal = isToken(tokens[i - 1], '.') && isGlobal(tokens[i - 2]);
  if (isToken(tokens[onGlobal ? i - 3 : i - 1], '.')) return null;
  if (onGlobal && isToken(tokens[i + 1], '=')) return i + 2;
  if (!isToken(tokens[i + 1], '.')) return null;
  if ((isToken(tokens[i + 2], 'assign') || isToken(tokens[i + 2], 'replace')) && isToken(tokens[i + 3], '(')) return i + 4;
  return isToken(tokens[i + 2], 'href') && isToken(tokens[i + 3], '=') ? i + 4 : null;
}

/**
 * Tells whether any navigation target in a file folds to an outside URL (REQ-183).
 * @param {string} text
 */
function foldsToOutsideUrl(text) {
  const tokens = tokenize(text);
  const names = constants(tokens);
  for (let i = 0; i < tokens.length; i += 1) {
    const start = targetStart(tokens, i);
    if (start !== null && OUTSIDE_URL.test(foldAt(tokens, start, names) ?? '')) return true;
  }
  return false;
}
