/**
 * Mutator families for the mutation runner, named as StrykerJS names them.
 * Each family reads the token list and returns text edits, one edit per mutant.
 */

/** @typedef {import('./tokenise.mjs').Token} Token */
/** @typedef {{ start: number, end: number, to: string, mutator: string }} Edit */
/** @typedef {{ tokens: Token[], pairs: Map<number, number> }} Context */

/** Keywords after which an expression starts, so they do not end an operand. */
const OPERAND_KEYWORDS = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new',
  'yield', 'await', 'else', 'do', 'instanceof', 'default', 'extends']);
const DECLARE = new Set(['const', 'let', 'var']);

/**
 * Whether a token ends an operand, so the next `+`, `-`, or `[` is binary or an index.
 * @param {Token | undefined} t
 */
export function endsOperand(t) {
  if (!t) return false;
  if (t.kind === 'ident') return !OPERAND_KEYWORDS.has(t.text) && !DECLARE.has(t.text);
  if (t.kind === 'punct') return t.text === ')' || t.text === ']' || t.text === '}';
  return true;
}

/**
 * Builds a family that swaps whole tokens by a table.
 * @param {string} mutator @param {Record<string, string>} table @param {(c: Context, k: number) => boolean} [when]
 * @returns {(c: Context, k: number) => Edit[]}
 */
function swapFamily(mutator, table, when = () => true) {
  return (c, k) => {
    const t = c.tokens[k];
    if (t.kind === 'literal' || !Object.hasOwn(table, t.text) || !when(c, k)) return [];
    return [{ start: t.start, end: t.end, to: table[t.text], mutator }];
  };
}

/** `*`, `/`, and `%` are always binary in code. A `+` or `-` is binary only after an operand. */
const binary = (/** @type {Context} */ c, /** @type {number} */ k) =>
  !['+', '-'].includes(c.tokens[k].text) || endsOperand(c.tokens[k - 1]);

const EqualityOperator = swapFamily('EqualityOperator',
  { '===': '!==', '!==': '===', '==': '!=', '!=': '==', '<': '<=', '<=': '<', '>': '>=', '>=': '>' });
const ArithmeticOperator = swapFamily('ArithmeticOperator',
  { '+': '-', '-': '+', '*': '/', '/': '*', '%': '*' }, binary);
const LogicalOperator = swapFamily('LogicalOperator', { '&&': '||', '||': '&&', '??': '&&' });
const UpdateOperator = swapFamily('UpdateOperator', { '++': '--', '--': '++' });
const AssignmentOperator = swapFamily('AssignmentOperator', {
  '+=': '-=', '-=': '+=', '*=': '/=', '/=': '*=', '%=': '*=', '<<=': '>>=', '>>=': '<<=',
  '&=': '|=', '|=': '&=', '&&=': '||=', '||=': '&&=', '??=': '&&=',
});
const NumberLiteral = swapFamily('NumberLiteral', { 0: '1', 1: '0' });

/** @param {Context} c @param {number} k @returns {Edit[]} */
function BooleanLiteral(c, k) {
  const t = c.tokens[k];
  if (t.kind === 'ident' && (t.text === 'true' || t.text === 'false')) {
    return [{ start: t.start, end: t.end, to: t.text === 'true' ? 'false' : 'true', mutator: 'BooleanLiteral' }];
  }
  const next = c.tokens[k + 1];
  if (t.text !== '!' || t.kind !== 'punct' || !next) return [];
  return next.kind === 'ident' || next.text === '(' ? [{ start: t.start, end: t.end, to: '', mutator: 'BooleanLiteral' }] : [];
}

/** @param {Context} c @param {number} k @returns {Edit[]} */
function UnaryOperator(c, k) {
  const t = c.tokens[k];
  if (t.kind !== 'punct' || endsOperand(c.tokens[k - 1])) return [];
  /** @type {Record<string, string>} */
  const table = { '-': '+', '+': '-', '~': '' };
  return Object.hasOwn(table, t.text) ? [{ start: t.start, end: t.end, to: table[t.text], mutator: 'UnaryOperator' }] : [];
}

/** @param {Context} c @param {number} k @returns {Edit[]} */
function OptionalChaining(c, k) {
  const t = c.tokens[k];
  if (t.kind !== 'punct' || t.text !== '?.') return [];
  const next = c.tokens[k + 1];
  const to = next && (next.text === '(' || next.text === '[') ? '' : '.';
  return [{ start: t.start, end: t.end, to, mutator: 'OptionalChaining' }];
}

/**
 * Whether a string token is a key, a directive, or a dynamic import specifier.
 * @param {Context} c @param {number} k
 */
function fixedString(c, k) {
  const prev = c.tokens[k - 1];
  const next = c.tokens[k + 1];
  if (next?.text === ':' && (prev?.text === '{' || prev?.text === ',')) return true;
  if (prev?.text === '(' && c.tokens[k - 2]?.text === 'import') return true;
  return /^['"]use strict['"]$/.test(c.tokens[k].text);
}

/** @param {Context} c @param {number} k @returns {Edit[]} */
function StringLiteral(c, k) {
  const t = c.tokens[k];
  if (t.kind !== 'literal' || fixedString(c, k)) return [];
  if (t.lit === 'string') {
    const q = t.text[0];
    return [{ start: t.start, end: t.end, to: t.text.length > 2 ? q + q : `${q}mutated${q}`, mutator: 'StringLiteral' }];
  }
  if (t.lit === 'template' && t.whole) {
    return [{ start: t.start, end: t.end, to: t.text.length > 2 ? '``' : '`mutated`', mutator: 'StringLiteral' }];
  }
  return [];
}

/**
 * The close index of an opening bracket at k, or -1.
 * @param {Context} c @param {number} k @param {string} open
 */
function closeOf(c, k, open) {
  const t = c.tokens[k];
  return t?.kind === 'punct' && t.text === open ? c.pairs.get(k) ?? -1 : -1;
}

/**
 * Whether the bracket pair is a destructuring pattern: a declaration, an assignment target, or a parameter.
 * @param {Context} c @param {number} k @param {number} close
 */
function pattern(c, k, close) {
  const prev = c.tokens[k - 1];
  const after = c.tokens[close + 1];
  if (prev && DECLARE.has(prev.text)) return true;
  if (after?.text === '=') return true;
  return after?.text === ')' && (c.tokens[close + 2]?.text === '=>' || c.tokens[close + 2]?.text === '{');
}

/** @param {Context} c @param {number} k @returns {Edit[]} */
function ArrayDeclaration(c, k) {
  const close = closeOf(c, k, '[');
  if (close < 0 || endsOperand(c.tokens[k - 1]) || pattern(c, k, close)) return [];
  const t = c.tokens[k];
  const end = c.tokens[close].end;
  return [{ start: t.start, end, to: close === k + 1 ? '["mutated"]' : '[]', mutator: 'ArrayDeclaration' }];
}

const OBJECT_AFTER = new Set(['(', ',', '=', ':', '?', '[', '||', '&&', '??', 'return', '=>']);

/**
 * Whether braces from k to close hold a top-level `;`, which marks a block and not an object.
 * @param {Context} c @param {number} k @param {number} close
 */
function holdsStatement(c, k, close) {
  for (let j = k + 1; j < close; j++) {
    const p = c.pairs.get(j);
    if (p !== undefined && p > j) j = p;
    else if (c.tokens[j].text === ';') return true;
  }
  return false;
}

/**
 * Whether a token opens an object position: an operator, or the `${` at the end of template text.
 * @param {Token} prev
 */
const objectPosition = (prev) => (prev.kind === 'literal' ? prev.lit === 'template' && prev.text.endsWith('${') : OBJECT_AFTER.has(prev.text));

/** @param {Context} c @param {number} k @returns {Edit[]} */
function ObjectLiteral(c, k) {
  const close = closeOf(c, k, '{');
  const prev = c.tokens[k - 1];
  if (close < 0 || close === k + 1 || !prev || !objectPosition(prev) || pattern(c, k, close)) return [];
  // A labelled or `case` block after `:` holds statements.
  if (prev.text === ':' && holdsStatement(c, k, close)) return [];
  // `=> {` opens a block. Only `=> ({` returns an object, and its `(` comes first.
  if (prev.text === '=>') return [];
  return [{ start: c.tokens[k].start, end: c.tokens[close].end, to: '{}', mutator: 'ObjectLiteral' }];
}

const BLOCK_AFTER = new Set(['=>', 'else', 'try', 'finally', 'do']);

/** @param {Context} c @param {number} k @returns {Edit[]} */
function BlockStatement(c, k) {
  const close = closeOf(c, k, '{');
  const prev = c.tokens[k - 1];
  if (close < 0 || close === k + 1 || !prev) return [];
  if (prev.text === ')') {
    const open = c.pairs.get(k - 1);
    if (open === undefined || c.tokens[open - 1]?.text === 'switch') return [];
  } else if (!BLOCK_AFTER.has(prev.text) && !(prev.text === ':' && holdsStatement(c, k, close))) return [];
  return [{ start: c.tokens[k].start, end: c.tokens[close].end, to: '{}', mutator: 'BlockStatement' }];
}

/**
 * Splits a `for (...)` header into its three parts by top-level semicolons.
 * @param {Context} c @param {number} open @param {number} close @returns {number[]} indexes of the two semicolons
 */
function forSemicolons(c, open, close) {
  const out = [];
  for (let j = open + 1; j < close; j++) {
    const p = c.pairs.get(j);
    if (p !== undefined && p > j) j = p;
    else if (c.tokens[j].text === ';') out.push(j);
  }
  return out;
}

/** @param {Context} c @param {number} k @returns {Edit[]} */
function ConditionalExpression(c, k) {
  const t = c.tokens[k];
  if (t.kind !== 'ident' || !['if', 'while', 'for'].includes(t.text)) return [];
  const open = k + 1;
  const close = closeOf(c, open, '(');
  if (close < 0) return [];
  /** @type {[number, number]} token range, exclusive */
  let range = [open + 1, close];
  if (t.text === 'for') {
    const semis = forSemicolons(c, open, close);
    if (semis.length !== 2) return [];
    range = [semis[0] + 1, semis[1]];
  }
  if (range[0] >= range[1]) return [];
  const start = c.tokens[range[0]].start;
  const end = c.tokens[range[1] - 1].end;
  // A loop forced true never ends, so loops only get `false`.
  const values = t.text === 'if' ? ['true', 'false'] : ['false'];
  return values.map((to) => ({ start, end, to, mutator: 'ConditionalExpression' }));
}

/** @type {Record<string, string>} */
const METHOD_SWAPS = {
  startsWith: 'endsWith', endsWith: 'startsWith', toUpperCase: 'toLowerCase', toLowerCase: 'toUpperCase',
  toLocaleUpperCase: 'toLocaleLowerCase', toLocaleLowerCase: 'toLocaleUpperCase', some: 'every', every: 'some',
  trimStart: 'trimEnd', trimEnd: 'trimStart', min: 'max', max: 'min',
};
const METHOD_REMOVALS = new Set(['filter', 'reverse', 'slice', 'sort', 'substring', 'substr', 'trim', 'charAt']);

/** @param {Context} c @param {number} k @returns {Edit[]} */
function MethodExpression(c, k) {
  const dot = c.tokens[k];
  const name = c.tokens[k + 1];
  if (dot.kind !== 'punct' || (dot.text !== '.' && dot.text !== '?.') || name?.kind !== 'ident') return [];
  const close = closeOf(c, k + 2, '(');
  if (close < 0) return [];
  if (Object.hasOwn(METHOD_SWAPS, name.text)) {
    return [{ start: name.start, end: name.end, to: METHOD_SWAPS[name.text], mutator: 'MethodExpression' }];
  }
  if (!METHOD_REMOVALS.has(name.text)) return [];
  return [{ start: dot.start, end: c.tokens[close].end, to: '', mutator: 'MethodExpression' }];
}

/** Every family with the token-level mutators, keyed by name. */
export const FAMILIES = {
  EqualityOperator, ArithmeticOperator, LogicalOperator, BooleanLiteral, UnaryOperator, UpdateOperator,
  AssignmentOperator, StringLiteral, ArrayDeclaration, ObjectLiteral, BlockStatement, ConditionalExpression,
  MethodExpression, OptionalChaining, NumberLiteral,
};

/**
 * Every edit from every family over a token list, in source order.
 * @param {Context} c @returns {Edit[]}
 */
export function edits(c) {
  /** @type {Edit[]} */
  const out = [];
  c.tokens.forEach((_, k) => {
    for (const family of Object.values(FAMILIES)) out.push(...family(c, k));
  });
  return out.sort((a, b) => a.start - b.start);
}
