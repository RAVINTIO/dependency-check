// StrykerJS disable comments: next-line, disable and restore directives.

const DIRECTIVE = /^\s*Stryker (disable|restore)(?: (next-line))?\s+([^:\n]+?)\s*(?::([^\n]*))?$/m;

/**
 * Strips the comment delimiters and returns the inner text.
 * @param {string} text
 * @returns {string}
 */
function inner(text) {
  return text.startsWith('//') ? text.slice(2) : text.slice(2, -2);
}

/**
 * Returns the 1-based line of a source offset.
 * @param {string} source
 * @param {number} offset
 * @returns {number}
 */
function lineAt(source, offset) {
  let line = 1;
  for (let i = 0; i < offset; i++) if (source[i] === '\n') line++;
  return line;
}

/**
 * Reports whether a directive's name list covers a mutator.
 * @param {Set<string> | 'all'} names
 * @param {string} mutator
 * @returns {boolean}
 */
function covers(names, mutator) {
  return names === 'all' || names.has(mutator);
}

/**
 * Builds a lookup of mutators disabled by Stryker comments.
 * @param {string} source
 * @param {Array<{ start: number, end: number, text: string }>} comments
 * @param {readonly string[]} knownNames
 * @returns {{ ignored: (line: number, mutator: string) => string | undefined, warnings: string[] }}
 */
export function ignoreMatcher(source, comments, knownNames) {
  /** @type {Array<{ kind: string, line: number, names: Set<string> | 'all', reason: string }>} */
  const ranges = [];
  /** @type {Array<{ line: number, names: Set<string> | 'all', reason: string }>} */
  const nextLines = [];
  /** @type {string[]} */
  const warnings = [];
  for (const comment of comments) {
    const match = DIRECTIVE.exec(inner(comment.text));
    if (!match) continue;
    const [, kind, nextLine, list, reason] = match;
    const line = lineAt(source, comment.start);
    /** @type {Set<string> | 'all'} */
    let names = 'all';
    if (list.trim() !== 'all') {
      names = new Set(list.split(',').map((name) => name.trim()).filter(Boolean));
      for (const name of names) {
        if (!knownNames.includes(name)) warnings.push(`line ${line}: unknown mutator ${name}`);
      }
    }
    const entry = { line, names, reason: (reason ?? '').trim() };
    if (nextLine) {
      if (kind === 'disable') nextLines.push({ ...entry, line: lineAt(source, comment.end - 1) + 1 });
    } else {
      ranges.push({ kind, ...entry });
    }
  }

  /**
   * Returns the reason a mutator is disabled on a line, or undefined.
   * @param {number} line
   * @param {string} mutator
   * @returns {string | undefined}
   */
  function ignored(line, mutator) {
    /** @type {string | undefined} */
    let state;
    for (const range of ranges) {
      if (range.line > line || !covers(range.names, mutator)) continue;
      state = range.kind === 'disable' ? range.reason : undefined;
    }
    for (const entry of nextLines) {
      if (entry.line === line && covers(entry.names, mutator)) state = entry.reason;
    }
    return state;
  }

  return { ignored, warnings };
}
