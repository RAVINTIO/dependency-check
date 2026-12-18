#!/usr/bin/env node
// Records recent OSV malware records as the corpus for audit.mjs (ADR-0085).
// Run: node src/scanner/test/fixtures/corpus/record-corpus.mjs
// It reads public data only. A failed read exits 1 and leaves the old corpus in place.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const BUCKET = 'https://osv-vulnerabilities.storage.googleapis.com';
/** How many records the corpus keeps for each ecosystem. */
export const WANT = { npm: 10, PyPI: 5 };
/** How many ids the recorder reads per ecosystem before it gives up. */
const MAX_READS = 200;

const OUT = fileURLToPath(new URL('./malicious-corpus.json', import.meta.url));

/** @param {string} url */
async function get(url) {
  const response = await fetch(url);
  if (response.status !== 200) throw new Error(`${url} answered ${response.status}`);
  return response;
}

/**
 * Picks the package and its last listed version from one OSV record, or null.
 * @param {{ id: string, affected?: { package?: { ecosystem?: string, name?: string }, versions?: string[] }[] }} record
 * @param {string} ecosystem
 */
export function pick(record, ecosystem) {
  for (const a of record.affected ?? []) {
    if (a.package?.ecosystem !== ecosystem || !a.package.name) continue;
    const versions = (a.versions ?? []).filter((v) => typeof v === 'string' && v.length > 0);
    if (versions.length > 0) return { id: record.id, ecosystem, name: a.package.name, version: versions.at(-1) };
  }
  return null;
}

/** @param {string} ecosystem @param {number} want */
async function recordEcosystem(ecosystem, want) {
  process.stdout.write(`GET ${BUCKET}/${ecosystem}/modified_id.csv\n`);
  const csv = await (await get(`${BUCKET}/${ecosystem}/modified_id.csv`)).text();
  const ids = csv.split('\n').map((line) => line.split(',')[1]).filter((id) => id?.startsWith('MAL-'));
  const out = [];
  const names = new Set();
  for (const id of ids.slice(0, MAX_READS)) {
    const record = await (await get(`${BUCKET}/${ecosystem}/${id}.json`)).json();
    const p = pick(record, ecosystem);
    if (p && !names.has(p.name)) {
      names.add(p.name);
      out.push(p);
    }
    if (out.length === want) return out;
  }
  throw new Error(`${ecosystem}: found ${out.length} of ${want} records with a version`);
}

async function main() {
  const packages = [];
  for (const [ecosystem, want] of Object.entries(WANT)) packages.push(...(await recordEcosystem(ecosystem, want)));
  const corpus = { recordedAt: new Date().toISOString(), source: BUCKET, packages };
  await writeFile(OUT, `${JSON.stringify(corpus, null, 2)}\n`);
  process.stdout.write(`wrote ${OUT}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
