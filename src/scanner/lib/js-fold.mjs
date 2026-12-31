// Works out the string a JavaScript expression yields, without running it (ADR-0103).
// The folder reads tokens only. It knows literals, `+`, templates, array `join`, `split('')`, `reverse()`,
// `atob`, `Buffer.from(.., 'base64' | 'hex').toString()`, `String.fromCharCode`, and names that a
// `const`, `let`, or `var` in the same file gives a foldable value. Anything else yields no value.
// Caps on tokens, depth, and string length bound the work on a crafted file.

/** The most tokens one file yields. */
export const MAX_TOKENS = 200_000;

/** The deepest nesting the folder follows. */
export const MAX_DEPTH = 8;

/** The longest string the folder builds. */
export const MAX_LENGTH = 100_000;

/**
 * @typedef {{ type: 'str' | 'tpl' | 'name' | 'num' | 'punct', value: string, parts?: string[], exprs?: string[] }} Token
 * @typedef {string | number | Value[]} Value
 * @typedef {Map<string, Value>} Names
 */

const NAME_START = /[A-Za-z_$]/;
const NAME_PART = /[\w$]/;
const SIMPLE_ESCAPES = /** @type {Record<string, string>} */ ({ n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' });
const REGEX_AFTER = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await']);

/**
 * Reads the escape at `text[i]` (just after a backslash) and returns the character and the next index.
 * @param {string} text
 * @param {number} i
 * @returns {[string, number]}
 */
function readEscape(text, i) {
  const c = text[i];
  if (c === 'x') return [String.fromCharCode(parseInt(text.slice(i + 1, i + 3), 16) || 0), i + 3];
  if (c === 'u' && text[i + 1] === '{') {
    const end = text.indexOf('}', i);
    const code = parseInt(text.slice(i + 2, end), 16);
    return [Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : '', end + 1];
  }
  if (c === 'u') return [String.fromCharCode(parseInt(text.slice(i + 1, i + 5), 16) || 0), i + 5];
  if (c === '\n') return ['', i + 1];
  return [SIMPLE_ESCAPES[c] ?? c ?? '', i + 1];
}

/**
 * Splits JavaScript text into tokens and skips comments. A regular expression literal becomes one punctuation token,
 * and each other punctuation character becomes its own token.
 * @param {string} text
 * @returns {Token[]}
 */
export function tokenize(text) {
  /** @type {Token[]} */
  const out = [];
  let i = 0;
  const n = text.length;
  while (i < n && out.length < MAX_TOKENS) {
    const c = text[i];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i += 1; continue; }
    if (c === '/' && text[i + 1] === '/') { const e = text.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && text[i + 1] === '*') { const e = text.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (c === "'" || c === '"') {
      let s = '';
      i += 1;
      while (i < n && text[i] !== c) {
        if (text[i] === '\\') { const [ch, next] = readEscape(text, i + 1); s += ch; i = next; } else { s += text[i]; i += 1; }
      }
      out.push({ type: 'str', value: s });
      i += 1;
      continue;
    }
    if (c === '`') {
      const parts = [''];
      /** @type {string[]} */
      const exprs = [];
      i += 1;
      while (i < n && text[i] !== '`') {
        if (text[i] === '\\') { const [ch, next] = readEscape(text, i + 1); parts[parts.length - 1] += ch; i = next; continue; }
        if (text[i] === '$' && text[i + 1] === '{') {
          let depth = 1;
          const start = i + 2;
          i = start;
          while (i < n && depth > 0) {
            if (text[i] === '{') depth += 1;
            else if (text[i] === '}') depth -= 1;
            i += 1;
          }
          exprs.push(text.slice(start, i - 1));
          parts.push('');
          continue;
        }
        parts[parts.length - 1] += text[i];
        i += 1;
      }
      i += 1;
      out.push({ type: 'tpl', value: parts.join(''), parts, exprs });
      continue;
    }
    if (NAME_START.test(c)) {
      let e = i + 1;
      while (e < n && NAME_PART.test(text[e])) e += 1;
      out.push({ type: 'name', value: text.slice(i, e) });
      i = e;
      continue;
    }
    if (c >= '0' && c <= '9') {
      let e = i + 1;
      while (e < n && /[\w.]/.test(text[e])) e += 1;
      out.push({ type: 'num', value: text.slice(i, e) });
      i = e;
      continue;
    }
    if (c === '/') {
      const prev = out[out.length - 1];
      const regexHere = !prev || (prev.type === 'punct' && prev.value !== ')' && prev.value !== ']' && prev.value !== '}') || (prev.type === 'name' && REGEX_AFTER.has(prev.value));
      if (regexHere) {
        let e = i + 1;
        let inClass = false;
        while (e < n && text[e] !== '\n') {
          if (text[e] === '\\') { e += 2; continue; }
          if (text[e] === '[') inClass = true;
          else if (text[e] === ']') inClass = false;
          else if (text[e] === '/' && !inClass) break;
          e += 1;
        }
        // A closing slash takes its flags. A line end leaves the rest for the next token.
        if (text[e] === '/') {
          e += 1;
          while (e < n && NAME_PART.test(text[e])) e += 1;
        }
        out.push({ type: 'punct', value: text.slice(i, e) });
        i = e;
        continue;
      }
    }
    // Each other character is one punctuation token. The folder needs no multi-character operator.
    out.push({ type: 'punct', value: c });
    i += 1;
  }
  return out;
}

/** A failed fold. */
const FAIL = Symbol('fail');

/** @param {Token | undefined} t @param {string} v */
const isPunct = (t, v) => t?.type === 'punct' && t.value === v;

/** @param {Value | typeof FAIL} v */
const tooLong = (v) => (typeof v === 'string' && v.length > MAX_LENGTH) || (Array.isArray(v) && v.length > MAX_LENGTH);

/**
 * Parses a number token, or returns null.
 * @param {string} raw
 */
function numberOf(raw) {
  const v = Number(raw.replace(/_/g, ''));
  return Number.isFinite(v) ? v : null;
}

/**
 * Folds the additive expression at token `i`.
 * @param {Token[]} t
 * @param {number} i
 * @param {Names} names
 * @param {number} depth
 * @returns {{ v: Value | typeof FAIL, end: number }}
 */
function parseExpr(t, i, names, depth) {
  if (depth > MAX_DEPTH) return { v: FAIL, end: i };
  let { v, end } = parseUnit(t, i, names, depth + 1);
  while (v !== FAIL && isPunct(t[end], '+')) {
    const right = parseUnit(t, end + 1, names, depth + 1);
    end = right.end;
    if (right.v === FAIL || Array.isArray(v) || Array.isArray(right.v)) return { v: FAIL, end };
    v = typeof v === 'number' && typeof right.v === 'number' ? v + right.v : String(v) + String(right.v);
    if (tooLong(v)) return { v: FAIL, end };
  }
  return { v, end };
}

/**
 * Folds the arguments of the call whose `(` sits at `open`, and returns them with the index after `)`.
 * @param {Token[]} t
 * @param {number} open
 * @param {Names} names
 * @param {number} depth
 * @returns {{ args: (Value | typeof FAIL)[], end: number }}
 */
function parseArgs(t, open, names, depth) {
  /** @type {(Value | typeof FAIL)[]} */
  const args = [];
  let i = open + 1;
  if (isPunct(t[i], ')')) return { args, end: i + 1 };
  while (i < t.length) {
    const r = parseExpr(t, i, names, depth);
    args.push(r.v);
    if (r.v === FAIL) return { args, end: r.end };
    if (isPunct(t[r.end], ',')) { i = r.end + 1; continue; }
    if (isPunct(t[r.end], ')')) return { args, end: r.end + 1 };
    args.push(FAIL);
    return { args, end: r.end };
  }
  return { args: [FAIL], end: i };
}

/**
 * Folds one operand with its postfix calls: a literal, a group, an array, a template, a known name, or a decode.
 * @param {Token[]} t
 * @param {number} i
 * @param {Names} names
 * @param {number} depth
 * @returns {{ v: Value | typeof FAIL, end: number }}
 */
function parseUnit(t, i, names, depth) {
  if (depth > MAX_DEPTH) return { v: FAIL, end: i };
  const tok = t[i];
  /** @type {Value | typeof FAIL} */
  let v = FAIL;
  let end = i + 1;
  if (!tok) return { v: FAIL, end: i };
  if (tok.type === 'str') v = tok.value;
  else if (tok.type === 'num') v = numberOf(tok.value) ?? FAIL;
  else if (tok.type === 'tpl') {
    let s = /** @type {string[]} */ (tok.parts)[0];
    for (const [k, expr] of /** @type {string[]} */ (tok.exprs).entries()) {
      const r = parseExpr(tokenize(expr), 0, names, depth + 1);
      if (r.v === FAIL || Array.isArray(r.v)) return { v: FAIL, end };
      s += String(r.v) + /** @type {string[]} */ (tok.parts)[k + 1];
    }
    v = s;
  } else if (isPunct(tok, '(')) {
    const r = parseExpr(t, i + 1, names, depth + 1);
    if (!isPunct(t[r.end], ')')) return { v: FAIL, end: r.end };
    v = r.v;
    end = r.end + 1;
  } else if (isPunct(tok, '[')) {
    /** @type {Value[]} */
    const items = [];
    let k = i + 1;
    if (isPunct(t[k], ']')) end = k + 1;
    else {
      for (;;) {
        const r = parseExpr(t, k, names, depth + 1);
        if (r.v === FAIL) return { v: FAIL, end: r.end };
        items.push(r.v);
        if (isPunct(t[r.end], ',')) { k = r.end + 1; continue; }
        if (!isPunct(t[r.end], ']')) return { v: FAIL, end: r.end };
        end = r.end + 1;
        break;
      }
    }
    v = items;
  } else if (tok.type === 'name') {
    if (tok.value === 'atob' && isPunct(t[i + 1], '(')) {
      const { args, end: e } = parseArgs(t, i + 1, names, depth + 1);
      end = e;
      v = args.length === 1 && typeof args[0] === 'string' ? Buffer.from(args[0], 'base64').toString('latin1') : FAIL;
    } else if (tok.value === 'String' && isPunct(t[i + 1], '.') && t[i + 2]?.value === 'fromCharCode' && isPunct(t[i + 3], '(')) {
      const { args, end: e } = parseArgs(t, i + 3, names, depth + 1);
      end = e;
      v = args.length > 0 && args.every((a) => typeof a === 'number') ? String.fromCharCode(.../** @type {number[]} */ (args)) : FAIL;
    } else if (tok.value === 'Buffer' && isPunct(t[i + 1], '.') && t[i + 2]?.value === 'from' && isPunct(t[i + 3], '(')) {
      const { args, end: e } = parseArgs(t, i + 3, names, depth + 1);
      const ok = args.length === 2 && typeof args[0] === 'string' && (args[1] === 'base64' || args[1] === 'hex');
      if (!ok || !isPunct(t[e], '.') || t[e + 1]?.value !== 'toString' || !isPunct(t[e + 2], '(')) return { v: FAIL, end: e };
      const call = parseArgs(t, e + 2, names, depth + 1);
      end = call.end;
      const enc = call.args.length === 0 || call.args[0] === 'utf8' || call.args[0] === 'utf-8';
      v = enc ? Buffer.from(/** @type {string} */ (args[0]), /** @type {BufferEncoding} */ (args[1])).toString('utf8') : FAIL;
    } else if (names.has(tok.value)) {
      v = /** @type {Value} */ (names.get(tok.value));
    }
  }
  // Postfix calls on a folded value.
  while (v !== FAIL && isPunct(t[end], '.') && t[end + 1]?.type === 'name' && isPunct(t[end + 2], '(')) {
    const method = t[end + 1].value;
    const { args, end: e } = parseArgs(t, end + 2, names, depth + 1);
    end = e;
    if (method === 'join' && Array.isArray(v) && args.length <= 1) {
      const sep = args.length === 0 ? ',' : args[0];
      v = typeof sep === 'string' && v.every((x) => !Array.isArray(x)) ? v.join(sep) : FAIL;
    } else if (method === 'split' && typeof v === 'string' && args.length === 1 && args[0] === '') v = [...v];
    else if (method === 'reverse' && Array.isArray(v) && args.length === 0) v = [...v].reverse();
    else if (method === 'toString' && typeof v === 'string' && args.length === 0) v = String(v);
    else v = FAIL;
    if (tooLong(v)) v = FAIL;
  }
  if (v !== FAIL && isPunct(t[end], '.') && !isPunct(t[end + 2], '(')) return { v: FAIL, end };
  return { v, end };
}

/**
 * Folds the expression at token `i` to a string, or returns null.
 * @param {Token[]} tokens
 * @param {number} i
 * @param {Names} names
 * @returns {string | null}
 */
export function foldAt(tokens, i, names) {
  const { v } = parseExpr(tokens, i, names, 0);
  return typeof v === 'string' ? v : null;
}

/**
 * Maps each name that a `const`, `let`, or `var` gives a foldable string or array. A later declaration wins,
 * and a later declaration that does not fold removes the name.
 * @param {Token[]} tokens
 * @returns {Names}
 */
export function constants(tokens) {
  /** @type {Names} */
  const names = new Map();
  for (let i = 0; i < tokens.length; i += 1) {
    const kw = tokens[i];
    if (kw.type !== 'name' || (kw.value !== 'const' && kw.value !== 'let' && kw.value !== 'var')) continue;
    let k = i + 1;
    while (tokens[k]?.type === 'name' && isPunct(tokens[k + 1], '=')) {
      const name = tokens[k].value;
      const { v, end } = parseExpr(tokens, k + 2, names, 0);
      if (v === FAIL || typeof v === 'number') names.delete(name);
      else names.set(name, v);
      // After a value that does not fold, skip to the next top-level comma or the end of the statement.
      let e = end;
      let depth = 0;
      while (v === FAIL && e < tokens.length) {
        const p = tokens[e];
        if (p.type === 'punct' && (p.value === '(' || p.value === '[' || p.value === '{')) depth += 1;
        else if (p.type === 'punct' && (p.value === ')' || p.value === ']' || p.value === '}')) { if (depth === 0) break; depth -= 1; }
        else if (depth === 0 && p.type === 'punct' && (p.value === ',' || p.value === ';')) break;
        e += 1;
      }
      if (!isPunct(tokens[e], ',')) { i = e - 1; break; }
      k = e + 1;
    }
  }
  return names;
}

/**
 * Returns the token index where each argument starts, for the call whose `(` sits at `open`.
 * @param {Token[]} tokens
 * @param {number} open
 * @returns {number[]}
 */
export function callArguments(tokens, open) {
  if (isPunct(tokens[open + 1], ')')) return [];
  const starts = [open + 1];
  let depth = 0;
  for (let i = open + 1; i < tokens.length; i += 1) {
    const p = tokens[i];
    if (p.type !== 'punct') continue;
    if (p.value === '(' || p.value === '[' || p.value === '{') depth += 1;
    else if (p.value === ')' || p.value === ']' || p.value === '}') { if (depth === 0) break; depth -= 1; }
    else if (p.value === ',' && depth === 0) starts.push(i + 1);
  }
  return starts;
}

/**
 * Folds the value of the last `x` declaration in `src`. A test helper for the folder.
 * @param {string} src
 * @returns {string | null}
 */
export function foldExpression(src) {
  const v = constants(tokenize(src)).get('x');
  return typeof v === 'string' ? v : null;
}
