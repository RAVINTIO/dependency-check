// Writes one output file per scanned repo, as the SBOM writer does (ADR-0080, ADR-0081).
import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { linkNew, removeQuietly, writeExclusive } from './report.mjs';
import { sbomSlug } from './sbom.mjs';

/** @typedef {import('./report.mjs').RepoEntry} RepoEntry */
/** @typedef {import('./report.mjs').ScanReport} ScanReport */

/** The highest suffix a file name gets when its name exists. */
const MAX_NAME_SUFFIX = 99;

/**
 * Writes `{stem}-{kind}-{slug}{ext}` for each scanned repo. Each file goes to a
 * temporary file with mode 0600, then to a hard link at the first free name.
 * If a write fails, the call removes every file it made and throws.
 * @param {ScanReport} report
 * @param {string} outDir
 * @param {string} stem The report file name without its extension.
 * @param {{ kind: string, ext: string, label: string, build: (repo: RepoEntry, report: ScanReport) => unknown, fs?: typeof fs }} options
 * @returns {Promise<string[]>} The path of each file, in repo order.
 */
export async function writeRepoFiles(report, outDir, stem, { kind, ext, label, build, fs: files = fs }) {
  /** @type {string[]} */
  const written = [];
  try {
    for (const repo of report.repos) {
      if (repo.status !== 'scanned') continue;
      const base = `${stem}-${kind}-${sbomSlug(repo.fullName)}`;
      const temp = path.join(outDir, `.${base}.${randomBytes(8).toString('hex')}.tmp`);
      try {
        await writeExclusive(files, temp, `${JSON.stringify(build(repo, report), null, 2)}\n`);
        written.push(await linkFree(files, temp, outDir, base, ext, label));
      } finally {
        await removeQuietly(files, temp);
      }
    }
  } catch (error) {
    for (const file of written) await removeQuietly(files, file);
    throw error;
  }
  return written;
}

/**
 * Links the temporary file to the first free name.
 * @param {typeof fs} files
 * @param {string} temp
 * @param {string} outDir
 * @param {string} base
 * @param {string} ext
 * @param {string} label
 */
async function linkFree(files, temp, outDir, base, ext, label) {
  for (let n = 0; n <= MAX_NAME_SUFFIX; n += 1) {
    const target = path.join(outDir, `${n === 0 ? base : `${base}-${n}`}${ext}`);
    if (await linkNew(files, temp, target)) return target;
  }
  throw new Error(`Every ${label} name from ${base} to ${base}-${MAX_NAME_SUFFIX} exists in ${outDir}.`);
}
