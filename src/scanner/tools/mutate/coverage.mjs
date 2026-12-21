/**
 * Reads V8 coverage files, as `NODE_V8_COVERAGE` writes them, into block ranges for one module.
 * The runner uses them to pick the test files that reach each mutant.
 */
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** @typedef {{ start: number, end: number, count: number }} Range */

/**
 * The block ranges for one module, one list per process that loaded it.
 * A missing folder or a malformed file adds nothing.
 * @param {string} dir @param {string} modulePath absolute path of the module
 * @returns {Promise<Range[][]>}
 */
export async function readCoverage(dir, modulePath) {
  const url = pathToFileURL(modulePath).href;
  /** @type {import('node:fs').Dirent[]} */
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return []; }
  /** @type {Range[][]} */
  const out = [];
  for (const e of entries) {
    if (!e.isFile() || !e.name.endsWith('.json')) continue;
    let data;
    try { data = JSON.parse(await readFile(join(dir, e.name), 'utf8')); } catch { continue; }
    if (!Array.isArray(data?.result)) continue;
    for (const script of data.result) {
      if (script?.url !== url || !Array.isArray(script.functions)) continue;
      out.push(script.functions.flatMap((/** @type {any} */ fn) => (Array.isArray(fn?.ranges) ? fn.ranges : []))
        .map((/** @type {any} */ r) => ({ start: r.startOffset, end: r.endOffset, count: r.count })));
    }
  }
  return out;
}

/**
 * Files under a tree's `src/` that any process loaded, relative to the tree, as V8 coverage lists them.
 * @param {string} dir coverage folder @param {string} tree real path of the temp tree
 * @returns {Promise<string[]>}
 */
export async function loadedFiles(dir, tree) {
  const prefix = pathToFileURL(join(tree, 'src')).href + '/';
  /** @type {Set<string>} */
  const out = new Set();
  /** @type {import('node:fs').Dirent[]} */
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return []; }
  for (const e of entries) {
    if (!e.isFile() || !e.name.endsWith('.json')) continue;
    let data;
    try { data = JSON.parse(await readFile(join(dir, e.name), 'utf8')); } catch { continue; }
    if (!Array.isArray(data?.result)) continue;
    for (const script of data.result) {
      const url = script?.url;
      if (typeof url === 'string' && url.startsWith(prefix)) out.add(`src/${decodeURIComponent(url.slice(prefix.length))}`);
    }
  }
  return [...out].sort();
}

/**
 * Whether an offset runs in one process, judged by the innermost range that holds it.
 * V8 lists a nested block after its parent, so a later range of equal size wins.
 * @param {Range[]} ranges @param {number} offset
 */
export function coveredAt(ranges, offset) {
  let best = Infinity;
  let covered = false;
  for (const r of ranges) {
    if (offset < r.start || offset >= r.end || r.end - r.start > best) continue;
    best = r.end - r.start;
    covered = r.count > 0;
  }
  return covered;
}

/**
 * Whether any process ran the offset.
 * @param {Range[][]} groups @param {number} offset
 */
export const coveredByAny = (groups, offset) => groups.some((g) => coveredAt(g, offset));
