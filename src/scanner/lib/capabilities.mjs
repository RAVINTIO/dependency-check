// Text patterns for the capabilities that a JavaScript file uses. See ADR-0021.
// The scanner parses no JavaScript (ADR-0002), so each pattern reads the text.
import { tokenize, constants, foldAt, callArguments } from './js-fold.mjs';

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

/** The deepest chain of hidden code that `hidesPayload` decodes (ADR-0104). */
export const MAX_PAYLOAD_DEPTH = 3;

/** The most distinct code strings one file's check decodes, which bounds the work on a crafted file. */
export const MAX_RUN_CODES = 50;

/** A cheap test for a run call, so a file with none is never tokenized. */
const RUN_CALL = /(?:\beval|\bFunction|\brunIn(?:This|New)?Context)\s*\(/;

/** The `vm` methods that run a code string as their first argument. */
const VM_RUNS = new Set(['runInThisContext', 'runInNewContext', 'runInContext']);

/**
 * Returns the token index of the code argument of the run call at `tokens[i]`, or null. A run call is `eval`,
 * `Function` with or without `new`, or a `vm` run method. A member such as `obj.eval(` is not a run call.
 * @param {import('./js-fold.mjs').Token[]} tokens
 * @param {number} i
 * @returns {number | null}
 */
function codeArgument(tokens, i) {
  const tok = tokens[i];
  if (tok.type !== 'name' || !isToken(tokens[i + 1], '(')) return null;
  const member = isToken(tokens[i - 1], '.');
  if (tok.value === 'eval' && !member) return callArguments(tokens, i + 1)[0] ?? null;
  // The body of `Function` is its last argument.
  if (tok.value === 'Function' && !member) return callArguments(tokens, i + 1).at(-1) ?? null;
  if (VM_RUNS.has(tok.value) && member) return callArguments(tokens, i + 1)[0] ?? null;
  return null;
}

/**
 * Tells whether a file runs hidden code that loads `child_process` or a network module (REQ-184). The code is the
 * folded argument of a run call. Decoded code that itself hides such a load counts, up to MAX_PAYLOAD_DEPTH.
 * @param {string} text
 * @param {number} [depth]
 * @returns {boolean}
 */
export function hidesPayload(text, depth = 1) {
  if (!RUN_CALL.test(text)) return false;
  const tokens = tokenize(text);
  const names = constants(tokens);
  /** @type {Set<string>} */
  const seen = new Set();
  for (let i = 0; i < tokens.length && seen.size < MAX_RUN_CODES; i += 1) {
    const start = codeArgument(tokens, i);
    if (start === null) continue;
    const code = foldAt(tokens, start, names);
    if (code === null || seen.has(code)) continue;
    seen.add(code);
    const found = findCapabilities(code);
    if (found.has('child-process') || found.has('network')) return true;
    if (depth < MAX_PAYLOAD_DEPTH && hidesPayload(code, depth + 1)) return true;
  }
  return false;
}

/** The whole environment passed to a serialiser, such as `JSON.stringify(process.env)` (ADR-0105). */
const SERIAL_ENV = /(?:\bJSON\s*\.\s*stringify|\bObject\s*\.\s*(?:entries|keys|values)|\bnew\s+URLSearchParams|\bquerystring\s*\.\s*stringify)\s*\(\s*process\s*\.\s*env\s*[),]/;

/** The `child_process` calls whose first argument names a command or a program. */
const CHILD_CALLS = new Set(['exec', 'execSync', 'execFile', 'execFileSync', 'spawn', 'spawnSync']);

/** A recon command at the start of a shell segment, or a read of a credential file. */
const RECON = /(?:^|[;&|]\s*)(?:whoami|hostname|printenv|env|id|uname|ifconfig|ipconfig)(?![\w.-])|\b(?:cat|type|more)\s+\S*(?:\.npmrc|\.ssh[/\\]|\.aws[/\\]|\.git-credentials)/;

/** A string that names a credential file or folder, alone or at the end of a path. */
const CREDENTIAL_PATH = /(?:^|[/\\~])(?:\.npmrc|\.ssh|id_rsa|id_ed25519|\.git-credentials|\.aws[/\\]credentials|\.docker[/\\]config\.json)$/;

/**
 * Tells whether a file sends secrets to the network (REQ-185). The file needs the network capability and a secret
 * source: the whole `process.env` in serial form, a recon command in a `child_process` call, or a credential path.
 * The rule folds string literals, so a joined or decoded command or path counts. It tracks no data flow (ADR-0105).
 * @param {string} text
 * @returns {boolean}
 */
export function sendsSecrets(text) {
  const found = findCapabilities(text);
  if (!found.has('network')) return false;
  if (SERIAL_ENV.test(text)) return true;
  const tokens = tokenize(text);
  const names = constants(tokens);
  const shell = found.has('child-process');
  let calls = 0;
  for (let i = 0; i < tokens.length && calls < MAX_RUN_CODES; i += 1) {
    const tok = tokens[i];
    if (tok.type === 'str' && CREDENTIAL_PATH.test(tok.value)) return true;
    if (!shell || tok.type !== 'name' || !CHILD_CALLS.has(tok.value) || !isToken(tokens[i + 1], '(')) continue;
    calls += 1;
    const start = callArguments(tokens, i + 1)[0];
    const command = start === undefined ? null : foldAt(tokens, start, names);
    if (command !== null && (RECON.test(command) || CREDENTIAL_PATH.test(command))) return true;
  }
  // A credential path that the file builds, such as `'/.' + 'npmrc'`, counts once folded.
  for (const value of names.values()) {
    if (typeof value === 'string' && CREDENTIAL_PATH.test(value)) return true;
  }
  return false;
}
