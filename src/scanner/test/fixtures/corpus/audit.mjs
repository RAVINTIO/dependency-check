#!/usr/bin/env node
// Scans the malicious corpus live and shows which checks catch each package (ADR-0085).
// Run: node src/scanner/test/fixtures/corpus/audit.mjs
// Source and capability diffs stay off, so the audit fetches no corpus tarball.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CHECK_ID as KNOWN } from '../../../lib/checks/known-vulnerability.mjs';

export const KNOWN_ID = KNOWN;
/** Checks that fire on the audit's own lockfile, not on the package. The lockfile carries no hashes. */
export const AUDIT_ARTEFACTS = Object.freeze(['integrity-missing']);

/**
 * @typedef {{ id: string, ecosystem: string, name: string, version: string }} CorpusPackage
 * @typedef {{ name: string, version: string, decision: string, findings: { checkId: string, severity: string }[] }} ReportPackage
 */

/**
 * Pairs each corpus package with its scan entry. A package is caught when a
 * check other than known-vulnerability or an audit artefact warns or blocks it.
 * `severity` gives the strongest of those findings, or `none`.
 * @param {CorpusPackage[]} packages
 * @param {{ repos: { packages?: ReportPackage[] }[] }} report
 */
export function classify(packages, report) {
  const seen = report.repos.flatMap((repo) => repo.packages ?? []);
  return packages.map(({ id, ecosystem, name, version }) => {
    const hit = seen.find((p) => p.name.toLowerCase() === name.toLowerCase() && p.version === version);
    const own = (hit?.findings ?? []).filter(
      (f) => f.checkId !== KNOWN_ID && !AUDIT_ARTEFACTS.includes(f.checkId) && f.severity !== 'info',
    );
    const heuristics = [...new Set(own.map((f) => f.checkId))];
    const severity = own.some((f) => f.severity === 'block') ? 'block' : own.length > 0 ? 'warn' : 'none';
    return { id, ecosystem, name, version, decision: hit ? hit.decision : 'absent', heuristics, severity, caught: heuristics.length > 0 };
  });
}

/**
 * Builds a v3 package-lock.json that names each npm package as a direct dependency.
 * @param {CorpusPackage[]} npm
 */
export function npmLockfile(npm) {
  const packages = { '': { name: 'corpus-audit', version: '0.0.0', dependencies: {} } };
  for (const { name, version } of npm) {
    packages[''].dependencies[name] = version;
    packages[`node_modules/${name}`] = { version, resolved: `https://registry.npmjs.org/${name}/-/${name.split('/').pop()}-${version}.tgz` };
  }
  return { name: 'corpus-audit', version: '0.0.0', lockfileVersion: 3, requires: true, packages };
}

async function main() {
  const { runScan } = await import('../../../lib/scan.mjs');
  const corpus = JSON.parse(await readFile(fileURLToPath(new URL('./malicious-corpus.json', import.meta.url)), 'utf8'));
  const dir = await mkdtemp(join(tmpdir(), 'corpus-audit-'));
  try {
    const npm = corpus.packages.filter((p) => p.ecosystem === 'npm');
    const pypi = corpus.packages.filter((p) => p.ecosystem === 'PyPI');
    await writeFile(join(dir, 'package-lock.json'), JSON.stringify(npmLockfile(npm), null, 2));
    await writeFile(join(dir, 'requirements.txt'), pypi.map((p) => `${p.name}==${p.version}\n`).join(''));
    const report = await runScan({ path: dir, sourceDiff: false, capabilityDiff: false, imports: false });
    const rows = classify(corpus.packages, report);
    for (const r of rows) {
      process.stdout.write(`${r.caught ? 'caught' : 'MISS  '} ${r.ecosystem.padEnd(5)} ${r.id.padEnd(16)} ${r.name}@${r.version} without-advisory=${r.severity} checks=${r.heuristics.join(',') || '-'}\n`);
    }
    const missed = rows.filter((r) => !r.caught).length;
    process.stdout.write(`\n${rows.length - missed} caught, ${missed} missed, corpus recorded ${corpus.recordedAt}\n`);
    if (process.argv.includes('--json')) process.stdout.write(`${JSON.stringify({ rows, report }, null, 2)}\n`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
