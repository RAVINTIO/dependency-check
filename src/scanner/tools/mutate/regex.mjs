/**
 * Regex mutants for a JavaScript regex literal. Modelled on the StrykerJS
 * Regex mutator (weapon-regex level 1). Each mutant makes one change.
 */

/** @typedef {{ description: string, text: string }} RegexMutant */
/** @typedef {{ description: string, start: number, end: number, insert: string }} Edit */

const SHORTHAND = new Set(['d', 'D', 'w', 'W', 's', 'S', 'b', 'B']);
const BRACE_QUANTIFIER = /^\{\d+(?:,\d*)?\}\??/;

/**
 * Split a literal into pattern and flags, or return undefined.
 * @param {string} literal
 * @returns {{ pattern: string, flags: string } | undefined}
 */
function splitLiteral(literal) {
  const last = literal.lastIndexOf('/');
  if (!literal.startsWith('/') || last < 2) return undefined;
  const pattern = literal.slice(1, last);
  const flags = literal.slice(last + 1);
  return compiles(pattern, flags) ? { pattern, flags } : undefined;
}

/**
 * Whether a pattern compiles with the given flags.
 * @param {string} pattern @param {string} flags
 */
function compiles(pattern, flags) {
  try {
    new RegExp(pattern, flags);
    return true;
  } catch {
    return false;
  }
}

/**
 * Swap the case of a shorthand class letter.
 * @param {string} letter
 */
const swapCase = (letter) => (letter === letter.toUpperCase() ? letter.toLowerCase() : letter.toUpperCase());

/**
 * Walk the pattern once and collect every single-change edit.
 * @param {string} p @param {boolean} unicodeSets
 * @returns {Edit[]}
 */
function collectEdits(p, unicodeSets) {
  /** @type {Edit[]} */
  const edits = [];
  let i = 0;
  let inClass = false;
  let classStart = 0;
  let quantifiable = false;
  let anchorOk = true;
  while (i < p.length) {
    const c = p[i];
    const atStart = anchorOk;
    anchorOk = false;
    if (c === '\\') {
      const e = p[i + 1] ?? '';
      const boundary = e === 'b' || e === 'B';
      if (SHORTHAND.has(e) && !(boundary && inClass)) {
        edits.push({ description: `swap \\${e} for \\${swapCase(e)}`, start: i, end: i + 2, insert: `\\${swapCase(e)}` });
      }
      quantifiable = !boundary;
      i += 2;
    } else if (inClass) {
      if (c === ']') {
        inClass = false;
        quantifiable = true;
        if (p[classStart + 1] === '^') {
          edits.push({ description: 'un-negate character class', start: classStart + 1, end: classStart + 2, insert: '' });
        } else if (!unicodeSets) {
          edits.push({ description: 'negate character class', start: classStart + 1, end: classStart + 1, insert: '^' });
        }
      }
      i += 1;
    } else if (c === '[') {
      inClass = true;
      classStart = i;
      i += p[i + 1] === '^' ? 2 : 1;
    } else if (c === '(') {
      quantifiable = false;
      anchorOk = true;
      i += p[i + 1] === '?' ? 2 : 1;
    } else if (c === '|') {
      quantifiable = false;
      anchorOk = true;
      i += 1;
    } else if (c === '^' || c === '$') {
      if (c === '$' || atStart) edits.push({ description: `remove ${c} anchor`, start: i, end: i + 1, insert: '' });
      quantifiable = false;
      i += 1;
    } else {
      const brace = c === '{' ? BRACE_QUANTIFIER.exec(p.slice(i)) : null;
      const simple = c === '*' || c === '+' || c === '?';
      if (quantifiable && (simple || brace)) {
        let end = brace ? i + brace[0].length : i + 1;
        if (simple && p[end] === '?') end += 1;
        edits.push({ description: `remove quantifier ${p.slice(i, end)}`, start: i, end, insert: '' });
        quantifiable = false;
        i = end;
      } else {
        quantifiable = true;
        i += 1;
      }
    }
  }
  return edits;
}

/**
 * Build the mutants of a regex literal such as `/^a\d+$/gi`.
 * @param {string} literal
 * @returns {RegexMutant[]}
 */
export function regexMutants(literal) {
  const parts = splitLiteral(literal);
  if (!parts) return [];
  const { pattern, flags } = parts;
  const seen = new Set([literal]);
  /** @type {RegexMutant[]} */
  const mutants = [];
  for (const edit of collectEdits(pattern, flags.includes('v'))) {
    const mutated = pattern.slice(0, edit.start) + edit.insert + pattern.slice(edit.end);
    const text = `/${mutated}/${flags}`;
    if (seen.has(text) || mutated === '' || !compiles(mutated, flags)) continue;
    seen.add(text);
    mutants.push({ description: edit.description, text });
  }
  return mutants;
}
