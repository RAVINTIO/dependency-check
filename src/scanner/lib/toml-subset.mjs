// Reads the TOML subset that uv and Poetry lockfiles use, with no library (ADR-0030).
// Tables, arrays of tables, dotted keys, strings, arrays, inline tables, booleans, and numbers read as plain data.
// Every scalar stays a string. Any other form fails with its line number, so a partial read never escapes.
// The reader never logs or quotes the input text.

import { LockfileError } from './lockfile.mjs';

/** The escapes a basic string may hold, with the text each one stands for. */
const ESCAPES = new Map([
  ['"', '"'],
  ['\\', '\\'],
  ['b', '\b'],
  ['t', '\t'],
  ['n', '\n'],
  ['f', '\f'],
  ['r', '\r'],
]);

/** A bare key: letters, digits, `_`, and `-`. */
const BARE_KEY = /[A-Za-z0-9_-]/;

/** A TOML number: an integer or a float, with optional `_` separators. */
const NUMBER = /^[+-]?(?:[0-9][0-9_]*)(?:\.[0-9][0-9_]*)?(?:[eE][+-]?[0-9]+)?$/;

/** The deepest array and inline table nesting the reader accepts. */
const MAX_DEPTH = 32;

/** @typedef {{ [key: string]: TomlValue }} TomlMap */
/** @typedef {string | TomlValue[] | TomlMap} TomlValue */

/** @returns {TomlMap} */
const newMap = () => /** @type {TomlMap} */ (Object.create(null));

/** @param {unknown} value @returns {value is TomlMap} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Reads a TOML document into maps with no prototype.
 * @param {string} text
 * @returns {TomlMap}
 */
export function readToml(text) {
  let pos = 0;
  const root = newMap();
  /** Maps a `[table]` header defined, or that a key or inline table set. They take no new header. */
  const closed = new WeakSet();
  /** Arrays that `[[table]]` headers built. Only they take a new element. */
  const tableArrays = new WeakSet();
  let current = root;

  /** @param {string} message @param {number} [at] */
  const fail = (message, at = pos) => {
    let line = 1;
    for (let i = 0; i < at && i < text.length; i += 1) if (text[i] === '\n') line += 1;
    return new LockfileError(`TOML line ${line}: ${message}`);
  };

  const skipSpace = () => {
    while (text[pos] === ' ' || text[pos] === '\t') pos += 1;
  };
  const skipComment = () => {
    if (text[pos] === '#') while (pos < text.length && text[pos] !== '\n') pos += 1;
  };
  /** Skips spaces, comments, and line ends, inside an array. */
  const skipBlank = () => {
    for (;;) {
      skipSpace();
      skipComment();
      if (text[pos] === '\n' || text[pos] === '\r') pos += 1;
      else return;
    }
  };
  /** Requires the line to end, after an optional comment. */
  const endLine = () => {
    skipSpace();
    skipComment();
    if (text[pos] === '\r') pos += 1;
    if (pos < text.length && text[pos] !== '\n') throw fail('unexpected text after value');
    pos += 1;
  };

  /** @returns {string} */
  function readString() {
    const quote = text[pos];
    const start = pos;
    if (text.startsWith(quote.repeat(3), pos)) throw fail('multi-line strings are not supported');
    pos += 1;
    let out = '';
    for (;;) {
      const ch = text[pos];
      if (ch === undefined || ch === '\n') throw fail('unclosed string', start);
      pos += 1;
      if (ch === quote) return out;
      if (ch === '\\' && quote === '"') {
        const code = text[pos];
        pos += 1;
        if (ESCAPES.has(code)) out += ESCAPES.get(code);
        else if (code === 'u' || code === 'U') {
          const width = code === 'u' ? 4 : 8;
          const hex = text.slice(pos, pos + width);
          if (!/^[0-9A-Fa-f]+$/.test(hex) || hex.length !== width) throw fail('escape is not supported', start);
          const point = parseInt(hex, 16);
          if (point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) throw fail('escape is not supported', start);
          out += String.fromCodePoint(point);
          pos += width;
        } else throw fail('escape is not supported', start);
      } else out += ch;
    }
  }

  /** @returns {string[]} The parts of a dotted key. */
  function readKey() {
    const parts = [];
    for (;;) {
      skipSpace();
      const ch = text[pos];
      if (ch === '"' || ch === "'") parts.push(readString());
      else {
        const start = pos;
        while (pos < text.length && BARE_KEY.test(text[pos])) pos += 1;
        if (pos === start) throw fail('key expected');
        parts.push(text.slice(start, pos));
      }
      skipSpace();
      if (text[pos] !== '.') return parts;
      pos += 1;
    }
  }

  /**
   * Sets a dotted key in a map. Intermediate maps come from earlier dotted keys only.
   * @param {TomlMap} map
   * @param {string[]} parts
   * @param {TomlValue} value
   * @param {number} at
   */
  function assign(map, parts, value, at) {
    let target = map;
    for (const part of parts.slice(0, -1)) {
      if (!Object.hasOwn(target, part)) target[part] = newMap();
      const next = target[part];
      if (!isMap(next) || closed.has(next)) throw fail(`duplicate key ${parts.join('.')}`, at);
      target = next;
    }
    const last = /** @type {string} */ (parts.at(-1));
    if (Object.hasOwn(target, last)) throw fail(`duplicate key ${parts.join('.')}`, at);
    target[last] = value;
  }

  /** @param {number} depth @returns {TomlValue} */
  function readValue(depth) {
    if (depth > MAX_DEPTH) throw fail('nesting is too deep');
    const ch = text[pos];
    if (ch === '"' || ch === "'") return readString();
    if (ch === '[') return readArray(depth);
    if (ch === '{') return readInline(depth);
    const start = pos;
    while (pos < text.length && !/[\s,\]}#]/.test(text[pos])) pos += 1;
    const word = text.slice(start, pos);
    if (word === 'true' || word === 'false' || NUMBER.test(word)) return word;
    throw fail('value is not supported', start);
  }

  /** @param {number} depth @returns {TomlValue[]} */
  function readArray(depth) {
    const start = pos;
    pos += 1;
    /** @type {TomlValue[]} */
    const items = [];
    for (;;) {
      skipBlank();
      if (pos >= text.length) throw fail('unclosed array', start);
      if (text[pos] === ']') {
        pos += 1;
        return items;
      }
      items.push(readValue(depth + 1));
      skipBlank();
      if (text[pos] === ',') pos += 1;
      else if (text[pos] !== ']') throw fail(pos >= text.length ? 'unclosed array' : 'unexpected text after value', pos >= text.length ? start : pos);
    }
  }

  /** @param {number} depth @returns {TomlMap} */
  function readInline(depth) {
    const start = pos;
    pos += 1;
    const map = newMap();
    closed.add(map);
    skipSpace();
    if (text[pos] === '}') {
      pos += 1;
      return map;
    }
    for (;;) {
      const at = pos;
      const parts = readKey();
      if (text[pos] !== '=') throw fail('key expected', at);
      pos += 1;
      skipSpace();
      assign(map, parts, readValue(depth + 1), at);
      skipSpace();
      if (text[pos] === ',') {
        pos += 1;
        continue;
      }
      if (text[pos] === '}') {
        pos += 1;
        return map;
      }
      throw fail(pos >= text.length || text[pos] === '\n' ? 'unclosed inline table' : 'unexpected text after value', pos >= text.length ? start : pos);
    }
  }

  /**
   * Walks a header path from the root. An array on the way leads to its last element.
   * @param {string[]} parts
   * @param {number} at
   * @returns {TomlMap}
   */
  function walk(parts, at) {
    let target = root;
    for (const part of parts) {
      if (!Object.hasOwn(target, part)) target[part] = newMap();
      let next = target[part];
      if (Array.isArray(next) && tableArrays.has(next)) next = /** @type {TomlValue} */ (next.at(-1));
      if (!isMap(next)) throw fail(`table ${parts.join('.')} is defined twice`, at);
      target = next;
    }
    return target;
  }

  /** Reads one `[table]` or `[[table]]` header. */
  function readHeader() {
    const at = pos;
    const many = text[pos + 1] === '[';
    pos += many ? 2 : 1;
    const parts = readKey();
    if (text[pos] !== ']' || (many && text[pos + 1] !== ']')) throw fail('unclosed table header', at);
    pos += many ? 2 : 1;
    endLine();
    const name = parts.join('.');
    const parent = walk(parts.slice(0, -1), at);
    const last = /** @type {string} */ (parts.at(-1));
    const existing = Object.hasOwn(parent, last) ? parent[last] : undefined;
    if (many) {
      if (existing !== undefined && !(Array.isArray(existing) && tableArrays.has(existing))) throw fail(`table ${name} is defined twice`, at);
      const list = existing ?? [];
      if (existing === undefined) {
        tableArrays.add(list);
        parent[last] = list;
      }
      current = newMap();
      /** @type {TomlValue[]} */ (list).push(current);
      return;
    }
    if (existing !== undefined && (!isMap(existing) || closed.has(existing))) throw fail(`table ${name} is defined twice`, at);
    current = existing ?? newMap();
    parent[last] = current;
    closed.add(current);
  }

  while (pos < text.length) {
    skipBlank();
    if (pos >= text.length) break;
    if (text[pos] === '[') {
      readHeader();
      continue;
    }
    const at = pos;
    const parts = readKey();
    if (text[pos] !== '=') throw fail('key expected', at);
    pos += 1;
    skipSpace();
    const value = readValue(0);
    if (isMap(value) || Array.isArray(value)) markClosed(value);
    assign(current, parts, value, at);
    endLine();
  }
  return root;

  /** Closes every map inside a value that a key set, so no header can extend it. @param {TomlValue} value */
  function markClosed(value) {
    if (Array.isArray(value)) value.forEach(markClosed);
    else if (isMap(value)) {
      closed.add(value);
      Object.values(value).forEach(markClosed);
    }
  }
}
