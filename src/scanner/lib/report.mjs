/**
 * Builds, renders, and writes the scan report.
 * The JSON shape follows src/scanner/docs/data-contract.md.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

/** @typedef {import('./score.mjs').Finding} Finding */
/** @typedef {import('./score.mjs').Decision} Decision */
/**
 * @typedef {object} PackageEntry
 * @property {string} name
 * @property {string} version
 * @property {boolean} direct
 * @property {boolean} dev
 * @property {number} depth
 * @property {number} score
 * @property {Decision} decision
 * @property {Finding[]} findings
 */
/**
 * @typedef {object} RepoEntry
 * @property {string} fullName
 * @property {boolean} archived
 * @property {'scanned' | 'skipped'} status
 * @property {string} [reason]
 * @property {PackageEntry[]} packages
 */
/**
 * @typedef {object} ScanReport
 * @property {1} schemaVersion
 * @property {string} generatedAt
 * @property {{ name: string, version: string }} tool
 * @property {{ warnThreshold: number }} policy
 * @property {{ repos: number, scanned: number, skipped: number, allow: number, warn: number, block: number }} summary
 * @property {RepoEntry[]} repos
 */

/**
 * Assembles the scan report from the repo entries.
 * @param {{ repos: RepoEntry[], warnThreshold: number, generatedAt: string, tool: { name: string, version: string } }} input
 * @returns {ScanReport}
 */
export function buildReport({ repos, warnThreshold, generatedAt, tool }) {
  const entries = repos.map(toRepoEntry);
  const summary = { repos: entries.length, scanned: 0, skipped: 0, allow: 0, warn: 0, block: 0 };
  for (const repo of entries) {
    summary[repo.status] += 1;
    for (const pkg of repo.packages) summary[pkg.decision] += 1;
  }
  return { schemaVersion: 1, generatedAt, tool, policy: { warnThreshold }, summary, repos: entries };
}

/**
 * Keeps the contract fields of a repo entry. Only a skipped repo carries a reason.
 * @param {RepoEntry} repo
 * @returns {RepoEntry}
 */
function toRepoEntry({ fullName, archived, status, reason, packages }) {
  if (status === 'skipped') return { fullName, archived, status, reason, packages };
  return { fullName, archived, status, packages };
}

/** HTML entities for the characters that would start raw HTML in Markdown. */
const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

/**
 * Escapes the characters that break a Markdown table, open a code span, or start raw HTML.
 * A line break becomes a space, so one value stays on one line.
 * @param {unknown} value
 */
function escapeMarkdown(value) {
  return String(value)
    .replace(/\r\n|\r|\n/g, ' ')
    .replace(/[&<>]/g, (char) => HTML_ENTITIES[char])
    .replace(/[\\|`]/g, (char) => `\\${char}`);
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
  if (repo.status === 'skipped') {
    lines.push(`Status: skipped (${escapeMarkdown(repo.reason ?? 'no reason given')})`);
    return lines;
  }
  lines.push('Status: scanned');
  const flagged = repo.packages.filter((pkg) => pkg.decision !== 'allow');
  if (flagged.length === 0) {
    lines.push('', 'No package versions to review.');
    return lines;
  }
  lines.push('', '| Package | Version | Score | Decision | Findings |', '| --- | --- | --- | --- | --- |');
  lines.push(...flagged.map(renderPackageRow));
  return lines;
}

/**
 * Renders one table row with each fired check id and its reason.
 * @param {PackageEntry} pkg
 * @returns {string}
 */
function renderPackageRow(pkg) {
  const findings = pkg.findings
    .map((finding) => `${escapeMarkdown(finding.checkId)}: ${escapeMarkdown(finding.reason)}`)
    .join('<br>');
  return `| ${escapeMarkdown(pkg.name)} | ${escapeMarkdown(pkg.version)} | ${pkg.score} | ${pkg.decision} | ${findings} |`;
}

/**
 * Writes the file through a temporary file and a rename, so a reader never sees a partial file.
 * @param {string} filePath
 * @param {string} content
 */
async function writeAtomic(filePath, content) {
  const tmpPath = `${filePath}.tmp`;
  await fs.writeFile(tmpPath, content, 'utf8');
  await fs.rename(tmpPath, filePath);
}

/**
 * Writes the scan report as JSON and Markdown into the output folder.
 * @param {ScanReport} report
 * @param {string} outDir
 * @returns {Promise<{ jsonPath: string, mdPath: string }>}
 */
export async function writeReport(report, outDir) {
  await fs.mkdir(outDir, { recursive: true });
  const stem = `scan-${report.generatedAt.replace(/[:.]/g, '-')}`;
  const jsonPath = path.join(outDir, `${stem}.json`);
  const mdPath = path.join(outDir, `${stem}.md`);
  await writeAtomic(jsonPath, `${JSON.stringify(report, null, 2)}\n`);
  await writeAtomic(mdPath, renderMarkdown(report));
  return { jsonPath, mdPath };
}
