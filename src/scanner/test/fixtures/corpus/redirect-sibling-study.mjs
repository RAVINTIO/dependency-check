#!/usr/bin/env node
// Measures the young redirect rule on every package of one npm account, live (ADR-0099).
// Run: node src/scanner/test/fixtures/corpus/redirect-sibling-study.mjs <account>
// It reads each latest tarball as bytes in memory, checks its sha512 digest, and runs no package code.
import { pathToFileURL } from 'node:url';
import { NEW_PACKAGE_DAYS, NEW_VERSION_DAYS, entryCandidates } from '../../../lib/checks/registry-identity.mjs';
import { createTarballClient } from '../../../lib/tarball.mjs';

const DAY_MS = 86_400_000;
const REGISTRY = 'https://registry.npmjs.org';
const INSTALL_SCRIPTS = ['preinstall', 'install', 'postinstall'];

/**
 * @typedef {object} SiblingRecord
 * @property {string | null} main
 * @property {number} maintainers
 * @property {string | null} created
 * @property {string | null} published
 * @property {string[]} installScripts
 * @property {string[]} redirectFiles
 * @property {string | null} error
 */

/** @param {string | null} iso @param {number} nowMs */
const days = (iso, nowMs) => (iso ? Math.floor(Math.max(0, nowMs - Date.parse(iso)) / DAY_MS) : Infinity);

/**
 * Returns the verdict of one record: error, miss, match (the signal), or blocks-now (signal and age gate).
 * @param {SiblingRecord} record
 * @param {number} nowMs
 * @returns {'error' | 'miss' | 'match' | 'blocks-now'}
 */
export function classify(record, nowMs) {
  if (record.error) return 'error';
  const entry = entryCandidates(record.main);
  const signal = record.maintainers === 1 && record.installScripts.length === 0 && record.redirectFiles.some((f) => entry.includes(f));
  if (!signal) return 'miss';
  const young = days(record.published, nowMs) < NEW_VERSION_DAYS && days(record.created, nowMs) < NEW_PACKAGE_DAYS;
  return young ? 'blocks-now' : 'match';
}

/** @param {string} url */
async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

/** @param {string} account */
async function main(account) {
  const search = await json(`${REGISTRY}/-/v1/search?text=maintainer:${encodeURIComponent(account)}&size=250`);
  const names = search.objects.map((/** @type {any} */ o) => String(o.package.name)).sort();
  const tarballs = createTarballClient();
  const nowMs = Date.now();
  const rows = [];
  for (const name of names) {
    const packument = await json(`${REGISTRY}/${encodeURIComponent(name).replace('%40', '@')}`);
    const version = packument['dist-tags']?.latest;
    const manifest = packument.versions?.[version] ?? {};
    /** @type {SiblingRecord} */
    const record = {
      main: typeof manifest.main === 'string' ? manifest.main : null,
      maintainers: Array.isArray(packument.maintainers) ? packument.maintainers.length : 0,
      created: packument.time?.created ?? null,
      published: packument.time?.[version] ?? null,
      installScripts: Object.keys(manifest.scripts ?? {}).filter((s) => INSTALL_SCRIPTS.includes(s)),
      redirectFiles: [],
      error: null,
    };
    try {
      const digest = Buffer.from(String(manifest.dist?.integrity ?? '').replace(/^sha512-/, ''), 'base64').toString('hex');
      record.redirectFiles = (await tarballs.summary(name, version, digest)).redirectFiles;
    } catch (error) {
      record.error = String(/** @type {any} */ (error)?.message ?? error).slice(0, 200);
    }
    rows.push({ name, version, ...record, verdict: classify(record, nowMs) });
  }
  const counts = Object.groupBy(rows, (r) => r.verdict);
  console.log(JSON.stringify({ account, studied: new Date(nowMs).toISOString(), total: rows.length, verdicts: Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v?.length])), rows }, null, 1));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (!process.argv[2]) {
    console.error('Usage: redirect-sibling-study.mjs <account>');
    process.exit(2);
  }
  await main(process.argv[2]);
}
