// Reads the YAML subset that pnpm and Yarn 2+ lockfiles use, with no library (ADR-0028).
// Block maps, block lists, one-line flow nodes, and quoted or plain scalars read as plain data.
// Every scalar stays a string. Any other form fails with its line number, so a partial read never escapes.
// The reader never logs or quotes the input text.

import { LockfileError } from './lockfile.mjs';

/** The deepest flow nesting the reader accepts on one line. */
export const MAX_FLOW_DEPTH = 32;

/** The escapes a double-quoted scalar may hold, with the text each one stands for. */
const SIMPLE_ESCAPES = new Map([
  ['"', '"'],
  ['\\', '\\'],
  ['/', '/'],
  [' ', ' '],
  ['0', '\0'],
  ['b', '\b'],
  ['t', '\t'],
  ['n', '\n'],
  ['r', '\r'],
]);

/** The hex digit count after `\x`, `\u`, and `\U`. */
const HEX_ESCAPES = new Map([
  ['x', 2],
  ['u', 4],
  ['U', 8],
]);

/** One run of hex digits. */
const HEX = /^[0-9A-Fa-f]+$/;

/**
 * Builds the error for one line.
 * @param {number} line
 * @param {string} problem
 * @returns {LockfileError}
 */
function fail(line, problem) {
  return new LockfileError(`YAML line ${line}: ${problem}`);
}

/**
 * Builds the error for a YAML form outside the subset.
 * @param {number} line
 * @param {string} form
 * @returns {LockfileError}
 */
function unsupported(line, form) {
  return fail(line, `${form} is not supported`);
}

/** @returns {Record<string, unknown>} A map with no prototype, so a `__proto__` key stays a plain key. */
function newMap() {
  return Object.create(null);
}

/**
 * Sets one key, and refuses a key the map already holds.
 * @param {Record<string, unknown>} map
 * @param {string} key
 * @param {unknown} value
 * @param {number} line
 */
function setKey(map, key, value, line) {
  if (Object.hasOwn(map, key)) throw fail(line, 'duplicate key');
  map[key] = value;
}

/**
 * Refuses a scalar that starts with a YAML indicator outside the subset.
 * @param {string | undefined} char The first character of the scalar.
 * @param {number} line
 */
function checkIndicator(char, line) {
  if (char === '&') throw unsupported(line, 'anchor');
  if (char === '*') throw unsupported(line, 'alias');
  if (char === '!') throw unsupported(line, 'tag');
  if (char === '|' || char === '>') throw unsupported(line, 'block scalar');
  if (char === '@' || char === '`') throw fail(line, 'a plain value starts with a reserved character');
}

/**
 * True when the text from `pos` holds only spaces or a comment.
 * @param {string} text
 * @param {number} pos
 * @returns {boolean}
 */
function isBlankTail(text, pos) {
  const tail = text.slice(pos).trimStart();
  return tail === '' || tail.startsWith('#');
}

/**
 * Reads a single- or double-quoted scalar that starts at `pos`.
 * @param {string} text
 * @param {number} pos
 * @param {number} line
 * @returns {{ value: string, end: number }} `end` is the index after the closing quote.
 */
function readQuoted(text, pos, line) {
  const quote = text[pos];
  let value = '';
  let index = pos + 1;
  while (index < text.length) {
    const char = text[index];
    if (quote === "'" && char === "'") {
      if (text[index + 1] !== "'") return { value, end: index + 1 };
      value += "'";
      index += 2;
    } else if (quote === '"' && char === '"') {
      return { value, end: index + 1 };
    } else if (quote === '"' && char === '\\') {
      const code = text[index + 1];
      const simple = SIMPLE_ESCAPES.get(code);
      const digits = HEX_ESCAPES.get(code);
      if (simple !== undefined) {
        value += simple;
        index += 2;
      } else if (digits !== undefined && HEX.test(text.slice(index + 2, index + 2 + digits)) && index + 2 + digits <= text.length) {
        const point = Number.parseInt(text.slice(index + 2, index + 2 + digits), 16);
        if (point > 0x10ffff) throw fail(line, 'unknown escape');
        value += String.fromCodePoint(point);
        index += 2 + digits;
      } else {
        throw fail(line, 'unknown escape');
      }
    } else {
      value += char;
      index += 1;
    }
  }
  throw fail(line, 'unclosed quote');
}

/**
 * Reads a plain scalar inside a flow node. It ends at a flow mark, a `: ` separator, or a comment.
 * @param {string} text
 * @param {number} pos
 * @param {number} line
 * @returns {{ value: string, end: number }}
 */
function readFlowPlain(text, pos, line) {
  checkIndicator(text[pos], line);
  let index = pos;
  while (index < text.length) {
    const char = text[index];
    if (char === ',' || char === '[' || char === ']' || char === '{' || char === '}') break;
    if (char === ':' && (index + 1 === text.length || ' ,[]{}'.includes(text[index + 1]))) break;
    if (char === '#' && text[index - 1] === ' ') break;
    index += 1;
  }
  const value = text.slice(pos, index).trimEnd();
  if (value === '') throw fail(line, 'bad flow node');
  return { value, end: index };
}

/**
 * @typedef {object} FlowFrame
 * @property {Record<string, unknown> | unknown[]} value
 * @property {boolean} isMap
 * @property {string | null} key The key that waits for its value, in a map.
 * @property {boolean} wantsNode True when the next token must be a node, false when it must be a comma or a close.
 */

/**
 * Reads one flow node that starts at `pos` and ends on the same line. It uses a frame stack, not recursion.
 * @param {string} text
 * @param {number} pos
 * @param {number} line
 * @returns {{ value: unknown, end: number }}
 */
function readFlow(text, pos, line) {
  /** @type {FlowFrame[]} */
  const stack = [];
  let index = pos;
  /** @type {{ value: unknown } | null} */
  let result = null;

  const skipSpaces = () => {
    while (text[index] === ' ') index += 1;
  };

  /**
   * Hands a finished node to the frame on top, or ends the read.
   * @param {unknown} node
   * @param {boolean} isScalar
   */
  const deliver = (node, isScalar) => {
    const top = stack.at(-1);
    if (!top) {
      result = { value: node };
      return;
    }
    if (Array.isArray(top.value)) {
      top.value.push(node);
      top.wantsNode = false;
      return;
    }
    if (top.key !== null) {
      setKey(top.value, top.key, node, line);
      top.key = null;
      top.wantsNode = false;
      return;
    }
    if (!isScalar) throw unsupported(line, 'complex key');
    skipSpaces();
    if (text[index] === ':') {
      index += 1;
      top.key = /** @type {string} */ (node);
      return;
    }
    if (text[index] === ',' || text[index] === '}') {
      setKey(top.value, /** @type {string} */ (node), '', line);
      top.wantsNode = false;
      return;
    }
    throw fail(line, 'bad flow node');
  };

  while (result === null) {
    skipSpaces();
    const char = text[index];
    if (char === undefined || (char === '#' && text[index - 1] === ' ')) {
      throw unsupported(line, 'flow node over more than one line');
    }
    const top = stack.at(-1);
    const close = top?.isMap ? '}' : ']';
    if (top && char === close && (top.wantsNode || top.key === null)) {
      if (top.isMap && top.key !== null) setKey(/** @type {Record<string, unknown>} */ (top.value), top.key, '', line);
      index += 1;
      stack.pop();
      deliver(top.value, false);
      continue;
    }
    if (top && !top.wantsNode) {
      if (char !== ',') throw fail(line, 'bad flow node');
      index += 1;
      top.wantsNode = true;
      continue;
    }
    if (char === '{' || char === '[') {
      if (stack.length >= MAX_FLOW_DEPTH) throw fail(line, `flow nesting deeper than ${MAX_FLOW_DEPTH}`);
      stack.push({ value: char === '{' ? newMap() : [], isMap: char === '{', key: null, wantsNode: true });
      index += 1;
      continue;
    }
    const scalar = char === "'" || char === '"' ? readQuoted(text, index, line) : readFlowPlain(text, index, line);
    index = scalar.end;
    deliver(scalar.value, true);
  }
  return { value: /** @type {{ value: unknown }} */ (result).value, end: index };
}

/**
 * Reads the value after a `key:` or a `- ` mark.
 * @param {string} rest The text after the mark.
 * @param {number} line
 * @returns {{ empty: true } | { empty: false, value: unknown }} Empty when a nested block may follow.
 */
function readValue(rest, line) {
  const text = rest.trimStart();
  if (isBlankTail(text, 0)) return { empty: true };
  const char = text[0];
  if (char === '{' || char === '[') {
    const { value, end } = readFlow(text, 0, line);
    if (!isBlankTail(text, end)) throw fail(line, 'text after a flow node');
    return { empty: false, value };
  }
  if (char === "'" || char === '"') {
    const { value, end } = readQuoted(text, 0, line);
    if (!isBlankTail(text, end)) throw fail(line, 'text after a quoted value');
    return { empty: false, value };
  }
  checkIndicator(char, line);
  if (text === '-' || text.startsWith('- ')) throw fail(line, 'a list item after a key');
  const comment = text.indexOf(' #');
  const value = (comment === -1 ? text : text.slice(0, comment)).trimEnd();
  if (value.includes(': ') || value.endsWith(':')) throw fail(line, 'a plain value holds ": "');
  return { empty: false, value };
}

/**
 * Splits a `key: value` line into its key and the text after the colon.
 * @param {string} content The line with its indent removed.
 * @param {number} line
 * @returns {{ key: string, rest: string } | null} Null when the line holds no key.
 */
function readKey(content, line) {
  const char = content[0];
  if (char === '?' && (content.length === 1 || content[1] === ' ')) throw unsupported(line, 'complex key');
  if (char === '{' || char === '[') throw unsupported(line, 'complex key');
  if (char === "'" || char === '"') {
    const { value, end } = readQuoted(content, 0, line);
    let index = end;
    while (content[index] === ' ') index += 1;
    if (content[index] !== ':' || (index + 1 < content.length && content[index + 1] !== ' ')) return null;
    return { key: value, rest: content.slice(index + 1) };
  }
  checkIndicator(char, line);
  for (let index = 0; index < content.length; index += 1) {
    if (content[index] === '#' && content[index - 1] === ' ') return null;
    if (content[index] === ':' && (index + 1 === content.length || content[index + 1] === ' ')) {
      return { key: content.slice(0, index).trimEnd(), rest: content.slice(index + 1) };
    }
  }
  return null;
}

/**
 * @typedef {object} BlockFrame
 * @property {number} indent The column of the frame's keys or list marks.
 * @property {Record<string, unknown> | unknown[]} value
 * @property {boolean} isMap
 */

/**
 * @typedef {object} Pending A `key:` or `-` with no value yet, which a deeper block may fill.
 * @property {Record<string, unknown> | unknown[]} target
 * @property {string | number} slot The key or list index that holds the empty placeholder.
 * @property {number} indent
 * @property {boolean} inMap
 */

/**
 * Reads a document that is one flow node over many lines, such as the JSON-like form pnpm 11 writes.
 * Line breaks and tab indents count as spaces, as YAML flow nodes allow. Errors name the first line.
 * @param {string[]} lines
 * @param {number} line The first line of the document.
 * @returns {Record<string, unknown> | unknown[]}
 */
function readFlowDocument(lines, line) {
  const text = lines.map((item) => item.replace(/\t/g, ' ')).join(' ');
  const { value, end } = readFlow(text, text.search(/\S/), line);
  if (!isBlankTail(text, end)) throw fail(line, 'text after a flow node');
  return /** @type {Record<string, unknown> | unknown[]} */ (value);
}

/** True when the line text is a document start mark, alone or with a comment. */
const DOCUMENT_START = /^---(?:\s*$|\s+#)/;

/** True when the line text is a document end mark. */
const DOCUMENT_END = /^\.\.\.(?:\s*$|\s+#)/;

/**
 * Reads every document of a YAML text in the subset.
 * @param {string} text
 * @returns {unknown[]} One map or list per document that holds content.
 * @throws {LockfileError} If a line uses a form outside the subset or fits no rule. The message names the line.
 */
export function readYaml(text) {
  const lines = (text.startsWith('﻿') ? text.slice(1) : text).split(/\r?\n/);
  /** @type {unknown[]} */
  const documents = [];
  /** @type {BlockFrame[]} */
  let stack = [];
  /** @type {Record<string, unknown> | unknown[] | null} */
  let root = null;
  /** @type {Pending | null} */
  let pending = null;

  const endDocument = () => {
    if (root !== null) documents.push(root);
    root = null;
    stack = [];
    pending = null;
  };

  /**
   * Handles a `key: value` line in a map frame.
   * @param {Record<string, unknown>} map
   * @param {number} indent
   * @param {{ key: string, rest: string }} entry
   * @param {number} line
   */
  const addKey = (map, indent, entry, line) => {
    const read = readValue(entry.rest, line);
    setKey(map, entry.key, read.empty ? '' : read.value, line);
    if (read.empty) pending = { target: map, slot: entry.key, indent, inMap: true };
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = index + 1;
    const raw = lines[index];
    let indent = 0;
    while (raw[indent] === ' ') indent += 1;
    const content = raw.slice(indent);
    if (content.trim() === '') continue;
    if (content[0] === '\t') throw unsupported(line, 'tab indent');
    if (content[0] === '#') continue;
    if (indent === 0 && DOCUMENT_START.test(content)) {
      endDocument();
      continue;
    }
    if (indent === 0 && DOCUMENT_END.test(content)) {
      endDocument();
      continue;
    }
    if (indent === 0 && content[0] === '%') throw unsupported(line, 'directive');
    // pnpm 11 writes a later document as one flow node over many lines, much like JSON.
    if (root === null && indent === 0 && (content[0] === '{' || content[0] === '[') && !isBlankTail(raw, 0)) {
      let last = index + 1;
      while (last < lines.length && !DOCUMENT_START.test(lines[last])) last += 1;
      root = readFlowDocument(lines.slice(index, last), line);
      index = last - 1;
      continue;
    }

    const isItem = content === '-' || content.startsWith('- ');
    if (pending) {
      const opens = indent > pending.indent || (isItem && pending.inMap && indent === pending.indent);
      if (opens) {
        const container = isItem ? [] : newMap();
        /** @type {any} */ (pending.target)[pending.slot] = container;
        stack.push({ indent, value: container, isMap: !isItem });
      }
      pending = null;
    }
    if (root === null) {
      root = isItem ? [] : newMap();
      stack = [{ indent, value: root, isMap: !isItem }];
    }
    while (stack.length > 0 && indent < /** @type {BlockFrame} */ (stack.at(-1)).indent) stack.pop();
    let top = stack.at(-1);
    if (!top || indent > top.indent) throw fail(line, 'unexpected indent');
    // A list may sit at the indent of its parent key. A key line at that indent closes the list.
    if (!top.isMap && !isItem) {
      const parent = stack.at(-2);
      if (!parent || !parent.isMap || parent.indent !== indent) throw fail(line, 'a map key in a list');
      stack.pop();
      top = parent;
    }
    if (top.isMap && isItem) throw fail(line, 'a list item in a map');

    if (isItem) {
      const list = /** @type {unknown[]} */ (top.value);
      let start = 1;
      while (content[start] === ' ') start += 1;
      const itemText = content.slice(start);
      if (itemText === '-' || itemText.startsWith('- ')) throw unsupported(line, 'a list item in a list on one line');
      const entry = isBlankTail(itemText, 0) ? null : readKey(itemText, line);
      if (entry) {
        const map = newMap();
        list.push(map);
        stack.push({ indent: indent + start, value: map, isMap: true });
        addKey(map, indent + start, entry, line);
        continue;
      }
      const read = readValue(itemText, line);
      list.push(read.empty ? '' : read.value);
      if (read.empty) pending = { target: list, slot: list.length - 1, indent, inMap: false };
      continue;
    }
    const entry = readKey(content, line);
    if (!entry) throw fail(line, 'a line with no key');
    addKey(/** @type {Record<string, unknown>} */ (top.value), indent, entry, line);
  }
  endDocument();
  return documents;
}
