/**
 * Builds, renders, and writes the scan report.
 * The JSON shape follows src/scanner/docs/data-contract.md.
 */
import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { HIDDEN_CHARS } from './hidden.mjs';

/** @typedef {import('./score.mjs').Finding} Finding */
/** @typedef {import('./score.mjs').Decision} Decision */
/**
 * @typedef {object} PackageEntry
 * @property {string} name
 * @property {string} version
 * @property {string} [ecosystem] The adapter id, such as `npm` (ADR-0026).
 * @property {string} [lockfile] The lockfile path from the repo root.
 * @property {boolean} direct
 * @property {boolean} dev
 * @property {number} depth
 * @property {string | null} [license] The licence field from the lockfile.
 * @property {string | null} [integrity] The lockfile hash.
 * @property {number} score
 * @property {Decision} decision
 * @property {Finding[]} findings
 */
/**
 * @typedef {object} LockfileEntry
 * @property {string} path The path from the repo root, or a `**` pattern for lockfiles a search could not reach.
 * @property {string} ecosystem
 * @property {'scanned' | 'skipped'} status
 * @property {string} [reason] On a skipped lockfile only.
 * @property {string} [note] Names direct or dev flags the scan could not set (ADR-0027).
 */
/**
 * @typedef {object} RepoEntry
 * @property {string} fullName
 * @property {boolean} archived
 * @property {'scanned' | 'skipped'} status
 * @property {string} [reason]
 * @property {{ status: 'read', files: number } | { status: 'skipped', reason: string }} [importScan] On a scanned repo only (ADR-0024).
 * @property {LockfileEntry[]} [lockfiles] Each lockfile the search found, or could not reach (ADR-0026).
 * @property {PackageEntry[]} packages
 */
/**
 * @typedef {object} ScanReport
 * @property {1} schemaVersion
 * @property {string} generatedAt
 * @property {{ name: string, version: string }} tool
 * @property {{ warnThreshold: number }} policy
 * @property {{ repos: number, scanned: number, skipped: number, allow: number, warn: number, block: number, unreadLockfiles: number }} summary
 *   `unreadLockfiles` counts the skipped lockfile entries.
 * @property {RepoEntry[]} repos
 */

/**
 * Assembles the scan report from the repo entries.
 * @param {{ repos: RepoEntry[], warnThreshold: number, generatedAt: string, tool: { name: string, version: string } }} input
 * @returns {ScanReport}
 */
export function buildReport({ repos, warnThreshold, generatedAt, tool }) {
  const entries = repos.map(toRepoEntry);
  const summary = { repos: entries.length, scanned: 0, skipped: 0, allow: 0, warn: 0, block: 0, unreadLockfiles: 0 };
  for (const repo of entries) {
    summary[repo.status] += 1;
    for (const pkg of repo.packages) summary[pkg.decision] += 1;
    summary.unreadLockfiles += (repo.lockfiles ?? []).filter((lockfile) => lockfile.status === 'skipped').length;
  }
  return { schemaVersion: 1, generatedAt, tool, policy: { warnThreshold }, summary, repos: entries };
}

/**
 * Keeps the contract fields of a repo entry. Only a skipped repo carries a reason.
 * @param {RepoEntry} repo
 * @returns {RepoEntry}
 */
function toRepoEntry({ fullName, archived, status, reason, importScan, lockfiles = [], packages }) {
  if (status === 'skipped') return { fullName, archived, status, reason, lockfiles, packages };
  return { fullName, archived, status, ...(importScan ? { importScan } : {}), lockfiles, packages };
}

/** HTML entities for the characters that would start raw HTML in Markdown. */
/** @type {Record<string, string>} */
const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

/** Hidden characters, which a terminal or a renderer may act on or hide. */
const CONTROL_CHARS = HIDDEN_CHARS;

/** The most characters of one value that the Markdown report shows. */
const MAX_CELL_CHARS = 300;

/**
 * Escapes the characters that break a Markdown table, open a code span, start raw HTML,
 * or start a link, an image, or emphasis. A line break becomes a space, so one value
 * stays on one line. Any other control character becomes `?`. A value stops at
 * MAX_CELL_CHARS characters.
 * @param {unknown} value
 */
function escapeMarkdown(value) {
  const chars = Array.from(String(value).replace(/\r\n|[\r\n\u2028\u2029]/g, ' ').replace(CONTROL_CHARS, '?'));
  const text = chars.length > MAX_CELL_CHARS ? `${chars.slice(0, MAX_CELL_CHARS).join('')}...` : chars.join('');
  return text
    .replace(/[&<>]/g, (char) => HTML_ENTITIES[char])
    .replace(/[\\|`[\]*_~]/g, (char) => `\\${char}`);
}

/**
 * Renders the scan report as Markdown for a human reader.
 * The table lists only package versions that the scanner did not allow.
 * @param {ScanReport} report
 * @returns {string}
 */
export function renderMarkdown(report) {
  const { summary } = report;
  const lines = [
    '# Dependency scan report',
    '',
    `Generated: ${escapeMarkdown(report.generatedAt)}`,
    `Warn threshold: ${report.policy.warnThreshold}`,
    '',
    `- Repos: ${summary.repos} (scanned: ${summary.scanned}, skipped: ${summary.skipped})`,
    `- Allow: ${summary.allow}`,
    `- Warn: ${summary.warn}`,
    `- Block: ${summary.block}`,
    `- Unread lockfiles: ${summary.unreadLockfiles}`,
  ];
  for (const repo of report.repos) lines.push('', ...renderRepo(repo));
  return `${lines.join('\n')}\n`;
}

/**
 * @param {RepoEntry} repo
 * @returns {string[]}
 */
function renderRepo(repo) {
  const lines = [`## ${escapeMarkdown(repo.fullName)}`, ''];
  const lockfiles = repo.lockfiles ?? [];
  if (repo.status === 'skipped') {
    lines.push(`Status: skipped (${escapeMarkdown(repo.reason ?? 'no reason given')})`);
    lines.push(...renderLockfiles(lockfiles));
    return lines;
  }
  lines.push('Status: scanned', ...renderLockfiles(lockfiles));
  const flagged = repo.packages.filter((pkg) => pkg.decision !== 'allow');
  if (flagged.length === 0) {
    lines.push('', 'No package versions to review.');
    return lines;
  }
  // A repo with several lockfiles names each package's lockfile, so two copies stay apart.
  const several = lockfiles.length > 1;
  const head = several ? '| Package | Version | Lockfile | Score | Decision | Findings |' : '| Package | Version | Score | Decision | Findings |';
  lines.push('', head, `|${' --- |'.repeat(several ? 6 : 5)}`);
  lines.push(...flagged.map((pkg) => renderPackageRow(pkg, several)));
  return lines;
}

/**
 * Lists the lockfiles of a repo, with the reason for each skip and any note. One scanned root lockfile with no note needs no list.
 * @param {LockfileEntry[]} lockfiles
 * @returns {string[]}
 */
function renderLockfiles(lockfiles) {
  const [only] = lockfiles;
  if (lockfiles.length === 0 || (lockfiles.length === 1 && only.status === 'scanned' && only.path === 'package-lock.json' && !only.note)) return [];
  return ['', ...lockfiles.map((lockfile) => {
    const note = lockfile.note ? `. Note: ${escapeMarkdown(lockfile.note)}` : '';
    const detail = lockfile.status === 'skipped' ? `skipped (${escapeMarkdown(lockfile.reason ?? 'no reason given')})` : `scanned${note}`;
    return `- Lockfile ${escapeMarkdown(lockfile.path)}: ${detail}`;
  })];
}

/**
 * Renders one table row with each fired check id and its reason.
 * @param {PackageEntry} pkg
 * @param {boolean} [withLockfile] Adds the lockfile column.
 * @returns {string}
 */
function renderPackageRow(pkg, withLockfile = false) {
  const findings = pkg.findings
    .map((finding) => `${escapeMarkdown(finding.checkId)}: ${escapeMarkdown(finding.reason)}`)
    .join('<br>');
  const lockfile = withLockfile ? ` ${escapeMarkdown(pkg.lockfile ?? '')} |` : '';
  return `| ${escapeMarkdown(pkg.name)} | ${escapeMarkdown(pkg.version)} |${lockfile} ${pkg.score} | ${pkg.decision} | ${findings} |`;
}

/** The highest suffix that a report stem gets when its names exist. */
const MAX_STEM_SUFFIX = 99;

/**
 * Writes the content to a new file with mode 0600. The open fails if the path
 * exists, so it never follows a link.
 * @param {typeof fs} files
 * @param {string} filePath
 * @param {string} content
 */
export async function writeExclusive(files, filePath, content) {
  const handle = await files.open(filePath, 'wx', 0o600);
  let failure;
  try {
    await handle.writeFile(content, 'utf8');
  } catch (error) {
    failure = error;
  }
  try {
    await handle.close();
  } catch (error) {
    failure ??= error;
  }
  if (failure) throw failure;
}

/**
 * Removes a file this call made. A failed removal never hides the result or the first error.
 * @param {typeof fs} files
 * @param {string} filePath
 */
export async function removeQuietly(files, filePath) {
  try {
    await files.rm(filePath, { force: true });
  } catch {
    // The caller already holds the result or the error that matters.
  }
}

/**
 * Links the finished file to its report name. It returns false if the name exists.
 * @param {typeof fs} files
 * @param {string} from
 * @param {string} to
 * @returns {Promise<boolean>}
 */
export async function linkNew(files, from, to) {
  try {
    await files.link(from, to);
    return true;
  } catch (error) {
    if (/** @type {NodeJS.ErrnoException} */ (error).code === 'EEXIST') return false;
    throw error;
  }
}

/**
 * Writes the scan report as JSON and Markdown into the output folder (ADR-0013).
 * Each file goes to a random temporary file, opened with exclusive create and
 * mode 0600, and then to a hard link at its report name. A link never replaces a
 * file, so a name clash moves the pair to the next stem, `-1` to `-99`. If a
 * write fails, the call removes every file it made.
 * @param {ScanReport} report
 * @param {string} outDir
 * @param {{ fs?: typeof fs }} [options] Replaces the file system calls in tests.
 * @returns {Promise<{ jsonPath: string, mdPath: string }>}
 */
export async function writeReport(report, outDir, { fs: files = fs } = {}) {
  await files.mkdir(outDir, { recursive: true });
  const base = `scan-${report.generatedAt.replace(/[:.]/g, '-')}`;
  const contents = { json: `${JSON.stringify(report, null, 2)}\n`, md: renderMarkdown(report) };
  /** @type {string[]} */
  const temps = [];
  try {
    /** @type {Record<string, string>} */
    const tmp = {};
    for (const ext of /** @type {const} */ (['json', 'md'])) {
      tmp[ext] = path.join(outDir, `.${base}.${randomBytes(8).toString('hex')}.${ext}.tmp`);
      temps.push(tmp[ext]);
      await writeExclusive(files, tmp[ext], contents[ext]);
    }
    for (let n = 0; n <= MAX_STEM_SUFFIX; n += 1) {
      const stem = n === 0 ? base : `${base}-${n}`;
      const jsonPath = path.join(outDir, `${stem}.json`);
      const mdPath = path.join(outDir, `${stem}.md`);
      if (!(await linkNew(files, tmp.json, jsonPath))) continue;
      let mdLinked;
      try {
        mdLinked = await linkNew(files, tmp.md, mdPath);
      } catch (error) {
        await removeQuietly(files, jsonPath);
        throw error;
      }
      if (mdLinked) return { jsonPath, mdPath };
      await removeQuietly(files, jsonPath);
    }
    throw new Error(`Every report name from ${base} to ${base}-${MAX_STEM_SUFFIX} exists in ${outDir}.`);
  } finally {
    for (const temp of temps) await removeQuietly(files, temp);
  }
}
