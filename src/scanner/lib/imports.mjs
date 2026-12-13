// Reads the package names that a repo's source imports (ADR-0024). It keeps names only, never source text.
import { builtinModules } from 'node:module';
import { constants } from 'node:fs';
import { open, opendir } from 'node:fs/promises';
import path from 'node:path';

/** The most source files one repo read takes. */
export const MAX_SOURCE_FILES = 20_000;
/** The largest source file the reader reads, in bytes. */
export const MAX_SOURCE_FILE_BYTES = 1_000_000;
/** The most folder entries one walk visits. */
export const MAX_WALK_ENTRIES = 200_000;

export const TOO_MANY_FILES = 'too many source files';
export const READ_FAILED = 'source read failed';
export const NO_SOURCE = 'no source files';

/**
 * @typedef {{ status: 'read', files: number, names: Set<string> }} ImportsRead
 * @typedef {{ status: 'skipped', reason: string }} ImportsSkipped
 * @typedef {ImportsRead | ImportsSkipped} ImportResult
 */

const SOURCE_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.mts', '.cts', '.tsx', '.vue', '.svelte']);
const BUILTINS = new Set(builtinModules.map((name) => name.replace(/^node:/, '')));
const NAME_PART = '[A-Za-z0-9][A-Za-z0-9._~-]*';
const PACKAGE_NAME = new RegExp(`^(?:@${NAME_PART}/)?${NAME_PART}$`);
const QUOTED = '([\'"`])([^\'"`\\n]{1,214})\\1';
// Each pattern runs in linear time: no pattern holds a lazy gap that a hostile file could stretch.
const PATTERNS = [
  // The `from` clause of an import or export, so a comment inside the import list never hides it.
  new RegExp(`\\bfrom\\s*${QUOTED}`, 'g'),
  // import 'a'
  new RegExp(`\\bimport\\s*${QUOTED}`, 'g'),
  // import('a'), require('a'), require.resolve('a'), with or without a second argument
  new RegExp(`\\b(?:import|require(?:\\.resolve)?)\\s*\\(\\s*${QUOTED}\\s*[,)]`, 'g'),
];
/** A first line that runs node, such as `#!/usr/bin/env node`. */
const NODE_SHEBANG = /^#![^\n]*\bnode\b/;

/** The longest npm package name. */
export const MAX_PACKAGE_NAME_CHARS = 214;

/**
 * Tells whether the text is one npm package name, with or without a scope.
 * @param {string} text
 */
export const isPackageName = (text) => text.length <= MAX_PACKAGE_NAME_CHARS && PACKAGE_NAME.test(text);

/**
 * Returns the package that a specifier loads, or null for a path, a built-in, or a bad name.
 * @param {string} spec
 * @returns {string | null}
 */
export function packageOfSpecifier(spec) {
  const parts = spec.split('/');
  const name = spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
  if (!PACKAGE_NAME.test(name)) return null;
  // A trailing slash asks for the npm package that shares a built-in name, such as `punycode/`.
  if (BUILTINS.has(name) && !(parts.length === 2 && parts[1] === '')) return null;
  return name;
}

/**
 * Returns the package names that one source file loads with a static specifier.
 * @param {string} text
 * @returns {Set<string>}
 */
export function importedPackages(text) {
  /** @type {Set<string>} */
  const names = new Set();
  for (const pattern of PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const name = packageOfSpecifier(match[2]);
      if (name !== null) names.add(name);
    }
  }
  return names;
}

/**
 * Returns each word of the manifest scripts that could name a package, such as a CLI.
 * @param {string} text The package.json text.
 * @returns {Set<string>}
 */
export function scriptPackages(text) {
  /** @type {Set<string>} */
  const names = new Set();
  let manifest;
  try {
    manifest = JSON.parse(text);
  } catch {
    return names;
  }
  const scripts = manifest && typeof manifest === 'object' && !Array.isArray(manifest) ? manifest.scripts : null;
  if (!scripts || typeof scripts !== 'object' || Array.isArray(scripts)) return names;
  for (const script of Object.values(scripts)) {
    if (typeof script !== 'string') continue;
    for (const word of script.split(/[\s;&|()<>"'=,]+/)) {
      if (PACKAGE_NAME.test(word)) names.add(word);
    }
  }
  return names;
}

/**
 * Tells whether a relative path names a source file outside `node_modules` and hidden folders.
 * @param {string} relative A path with `/` separators.
 */
function isSourcePath(relative) {
  const parts = relative.split('/');
  if (parts.some((part) => part === 'node_modules' || part.startsWith('.') || part === '')) return false;
  const extension = path.posix.extname(relative).toLowerCase();
  // A file with no extension may be a bin script. The collector keeps it only if it starts with a node shebang.
  return extension === '' || SOURCE_EXTENSIONS.has(extension);
}

/**
 * Collects the imports of the files a reader hands it.
 * @param {{ maxFiles?: number }} [options]
 */
export function createImportCollector({ maxFiles = MAX_SOURCE_FILES } = {}) {
  /** @type {Set<string>} */
  const names = new Set();
  let files = 0;
  let overflow = false;
  return {
    /** Tells whether the reader should stop. */
    get full() {
      return overflow;
    },
    /**
     * Tells whether the collector wants the file at this path.
     * @param {string} relative
     */
    wants(relative) {
      return !overflow && (relative === 'package.json' || isSourcePath(relative));
    },
    /**
     * Adds one file. It ignores a file it does not want or one over the size cap.
     * @param {string} relative A path with `/` separators, from the repo root.
     * @param {Uint8Array} body
     */
    add(relative, body) {
      if (!this.wants(relative) || body.length > MAX_SOURCE_FILE_BYTES) return;
      const text = Buffer.from(body.buffer, body.byteOffset, body.byteLength).toString('utf8');
      if (relative === 'package.json') {
        for (const name of scriptPackages(text)) names.add(name);
        return;
      }
      if (path.posix.extname(relative) === '' && !NODE_SHEBANG.test(text)) return;
      files += 1;
      if (files > maxFiles) {
        overflow = true;
        return;
      }
      for (const name of importedPackages(text)) names.add(name);
    },
    /** @returns {ImportResult} */
    result() {
      if (overflow) return { status: 'skipped', reason: TOO_MANY_FILES };
      // With no source file read, every runtime dependency would look unused, so the read counts as skipped.
      if (files === 0) return { status: 'skipped', reason: NO_SOURCE };
      return { status: 'read', files, names };
    },
  };
}

/**
 * Reads one regular file of at most MAX_SOURCE_FILE_BYTES without following a link.
 * @param {string} file
 * @returns {Promise<Buffer | null>}
 */
async function readSmallFile(file) {
  let handle;
  try {
    handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  } catch {
    return null;
  }
  try {
    const info = await handle.stat();
    if (!info.isFile() || info.size > MAX_SOURCE_FILE_BYTES) return null;
    const buffer = Buffer.alloc(info.size);
    let length = 0;
    while (length < buffer.length) {
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, length);
      if (bytesRead === 0) break;
      length += bytesRead;
    }
    return buffer.subarray(0, length);
  } catch {
    return null;
  } finally {
    await handle.close();
  }
}

/**
 * Walks a local folder and reads the imports of its source. It never follows a link,
 * and it skips `node_modules` and hidden folders.
 * @param {string} dir
 * @param {{ maxFiles?: number }} [options]
 * @returns {Promise<ImportResult>}
 */
export async function readFolderImports(dir, options = {}) {
  const collector = createImportCollector(options);
  let entries = 0;
  /** @type {string[]} */
  const pending = [''];
  let first = true;
  while (pending.length > 0) {
    const relative = /** @type {string} */ (pending.pop());
    let folder;
    try {
      folder = await opendir(path.join(dir, relative));
    } catch {
      if (first) return { status: 'skipped', reason: READ_FAILED };
      continue;
    }
    first = false;
    for await (const entry of folder) {
      entries += 1;
      if (entries > MAX_WALK_ENTRIES || collector.full) return { status: 'skipped', reason: TOO_MANY_FILES };
      const child = relative === '' ? entry.name : `${relative}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && !entry.name.startsWith('.')) pending.push(child);
      } else if (entry.isFile() && collector.wants(child)) {
        const body = await readSmallFile(path.join(dir, child));
        if (body !== null) collector.add(child, body);
      }
    }
  }
  return collector.result();
}
