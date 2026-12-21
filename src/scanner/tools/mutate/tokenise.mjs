/**
 * Tokeniser for the mutation runner. It reads JavaScript into code and literal
 * tokens with no parser, and pairs brackets for the mutators that need extents.
 */

/**
 * @typedef {{ start: number, end: number, text: string, kind: 'ident'|'num'|'punct'|'literal',
 *   lit?: 'string'|'template'|'regex', whole?: boolean }} Token
 * `lit` names a literal's kind. `whole` marks a template with no `${`.
 */

export const PUNCTUATORS = ['>>>=', '===', '!==', '**=', '...', '>>>', '<<=', '>>=', '&&=', '||=', '??=',
  '==', '!=', '<=', '>=', '&&', '||', '??', '++', '--', '+=', '-=', '*=', '/=', '%=', '=>', '**',
  '?.', '<<', '>>', '&=', '|=', '^='];
const REGEX_AFTER_WORDS = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new']);
const DIVIDE_AFTER = new Set([')', ']', '}', '++', '--']);

/**
 * Whether a `/` at this point starts a regex literal, judged by the previous significant token.
 * @param {Token | undefined} prev @param {Token | undefined} before the token ahead of prev
 */
function regexAllowed(prev, before) {
  if (!prev) return true;
  // `a.return / 2` names a property, so the keyword rule does not apply after `.` or `?.`.
  if (before && (before.text === '.' || before.text === '?.') && before.kind === 'punct') return false;
  // After `)`, `]`, `}`, `++`, or `--` a `/` divides. A regex there is rare, and the cost is only odd mutants.
  if (prev.kind === 'punct') return !DIVIDE_AFTER.has(prev.text);
  return prev.kind === 'ident' && REGEX_AFTER_WORDS.has(prev.text);
}

/**
 * End index (exclusive) of a quoted string starting at i.
 * @param {string} s @param {number} i
 */
function skipQuoted(s, i) {
  const q = s[i];
  for (i++; i < s.length && s[i] !== q && s[i] !== '\n'; i++) if (s[i] === '\\') i++;
  // An unterminated string stops before the newline or at the end of input.
  return s[i] === q ? i + 1 : Math.min(i, s.length);
}

/**
 * End index (exclusive) of a regex literal, flags included.
 * @param {string} s @param {number} i
 */
function skipRegex(s, i) {
  let inClass = false;
  for (i++; i < s.length && s[i] !== '\n'; i++) {
    if (s[i] === '\\') i++;
    else if (s[i] === '[') inClass = true;
    else if (s[i] === ']') inClass = false;
    else if (s[i] === '/' && !inClass) break;
  }
  // An unterminated regex has no flags, so the next line stays code.
  if (s[i] !== '/') return Math.min(i, s.length);
  for (i++; /[a-z]/i.test(s[i] ?? ''); i++);
  return i;
}

/**
 * Scans template text from i until the closing backtick or a `${`.
 * @param {string} s @param {number} i
 * @returns {{ end: number, opensExpr: boolean }}
 */
function skipTemplateText(s, i) {
  for (; i < s.length; i++) {
    if (s[i] === '\\') i++;
    else if (s[i] === '`') return { end: i + 1, opensExpr: false };
    else if (s[i] === '$' && s[i + 1] === '{') return { end: i + 2, opensExpr: true };
  }
  return { end: i, opensExpr: false };
}

/**
 * End index of a comment at i, or -1 if none starts there.
 * @param {string} s @param {number} i
 */
function commentEnd(s, i) {
  if (s.startsWith('//', i)) { const n = s.indexOf('\n', i); return n < 0 ? s.length : n; }
  if (s.startsWith('/*', i)) { const n = s.indexOf('*/', i + 2); return n < 0 ? s.length : n + 2; }
  return -1;
}

/**
 * Reads one identifier, number or punctuator token at i.
 * @param {string} s @param {number} i @returns {Token}
 */
function readCode(s, i) {
  const word = /^[A-Za-z_$][\w$]*/.exec(s.slice(i, i + 256));
  if (word) return { start: i, end: i + word[0].length, text: word[0], kind: 'ident' };
  const num = /^(?:0[xXoObB][\da-fA-F_]+|\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?n?|\.\d+)/.exec(s.slice(i, i + 64));
  if (num) return { start: i, end: i + num[0].length, text: num[0], kind: 'num' };
  // `?.5` is a conditional and a number, not optional chaining.
  const p = PUNCTUATORS.find((op) => s.startsWith(op, i) && !(op === '?.' && /\d/.test(s[i + 2] ?? ''))) ?? s[i];
  return { start: i, end: i + p.length, text: p, kind: 'punct' };
}

/**
 * Splits source into code tokens, skipping comments. Strings, regex literals,
 * and the literal parts of template strings become `literal` tokens with their text.
 * Comments go to `comments` when given, with their text.
 * @param {string} source @param {Array<{ start: number, end: number, text: string }>} [comments] @returns {Token[]}
 */
export function tokenise(source, comments) {
  /** @type {Token[]} */
  const tokens = [];
  /** @type {number[]} brace depth at which each open `${` resumes its template */
  const templates = [];
  let depth = 0;
  let i = 0;
  /**
   * @param {number} start @param {number} end @param {'string'|'template'|'regex'} lit @param {boolean} [whole]
   */
  const literal = (start, end, lit, whole) => {
    /** @type {Token} */
    const t = { start, end, text: source.slice(start, end), kind: 'literal', lit };
    if (whole) t.whole = true;
    tokens.push(t);
    return end;
  };
  /** @param {number} start @param {boolean} opening */
  const template = (start, opening) => {
    const { end, opensExpr } = skipTemplateText(source, start);
    if (opensExpr) templates.push(depth);
    return literal(opening ? start - 1 : start, end, 'template', opening && !opensExpr);
  };
  while (i < source.length) {
    const c = source[i];
    const cEnd = commentEnd(source, i);
    if (/\s/.test(c)) i++;
    else if (cEnd >= 0) { comments?.push({ start: i, end: cEnd, text: source.slice(i, cEnd) }); i = cEnd; }
    else if (c === '"' || c === "'") i = literal(i, skipQuoted(source, i), 'string');
    else if (c === '`') i = template(i + 1, true);
    else if (c === '/' && regexAllowed(tokens.at(-1), tokens.at(-2))) i = literal(i, skipRegex(source, i), 'regex');
    else if (c === '}' && templates.at(-1) === depth) { templates.pop(); i = template(i + 1, false); }
    else {
      const t = readCode(source, i);
      if (t.text === '{') depth++;
      if (t.text === '}') depth--;
      tokens.push(t);
      i = t.end;
    }
  }
  return tokens;
}

const OPENERS = { '(': ')', '[': ']', '{': '}' };

/**
 * Matches each bracket token with its partner, by token index both ways.
 * An unmatched bracket gets no entry.
 * @param {Token[]} tokens @returns {Map<number, number>}
 */
export function pairBrackets(tokens) {
  /** @type {Map<number, number>} */
  const pairs = new Map();
  /** @type {number[]} */
  const stack = [];
  tokens.forEach((t, k) => {
    if (t.kind !== 'punct') return;
    if (Object.hasOwn(OPENERS, t.text)) stack.push(k);
    else if (t.text === ')' || t.text === ']' || t.text === '}') {
      const open = stack.at(-1);
      if (open === undefined || OPENERS[/** @type {'('} */ (tokens[open].text)] !== t.text) return;
      stack.pop();
      pairs.set(open, k).set(k, open);
    }
  });
  return pairs;
}
