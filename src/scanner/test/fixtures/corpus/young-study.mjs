#!/usr/bin/env node
// Measures the young npm malware rule on new npm packages, live (ADR-0088).
// Run: node src/scanner/test/fixtures/corpus/young-study.mjs
// It reads npm search with weights that favour recent publishes, then each packument and its OSV record.
import { NEW_PACKAGE_DAYS, NEW_VERSION_DAYS } from '../../../lib/checks/registry-identity.mjs';

const DAY_MS = 86_400_000;
const SEARCH = 'https://registry.npmjs.org/-/v1/search';
const REGISTRY = 'https://registry.npmjs.org';
const OSV = 'https://api.osv.dev/v1/query';
const INSTALL_SCRIPTS = ['preinstall', 'install', 'postinstall'];
const TERMS = [
  'react', 'vue', 'cli', 'api', 'util', 'sdk', 'plugin', 'mcp', 'ai', 'agent', 'config', 'vite', 'next', 'node',
  'tool', 'auth', 'ui', 'test', 'server', 'bot', 'chat', 'data', 'http', 'json', 'types', 'svelte', 'claude',
  'openai', 'wallet', 'crypto', 'discord', 'whatsapp', 'telegram', 'solana', 'token', 'hook', 'core', 'lib', 'kit', 'app',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetches a search page with a pause before each call and up to 4 tries, as npm search limits its rate.
 * @param {string} url
 */
async function searchPage(url) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await sleep(attempt === 0 ? 400 : 5000 * attempt);
    const response = await fetch(url).catch(() => null);
    if (response?.ok) return response.json();
    if (response && response.status !== 429) return null;
  }
  return null;
}

/**
 * Reads the names of packages that search shows as published in the last week.
 * @param {number} nowMs
 */
async function recentNames(nowMs) {
  /** @type {Map<string, string>} */
  const names = new Map();
  let failed = 0;
  for (const term of TERMS) {
    for (const from of [0, 250, 500, 750]) {
      const url = `${SEARCH}?text=${term}&size=250&from=${from}&popularity=0.0&quality=0.0&maintenance=1.0`;
      const body = await searchPage(url);
      if (!body) {
        failed += 1;
        continue;
      }
      for (const item of body.objects ?? []) {
        if (nowMs - Date.parse(item.package.date) < NEW_VERSION_DAYS * DAY_MS) names.set(item.package.name, item.package.version);
      }
    }
  }
  if (failed) console.log(`search calls failed: ${failed}`);
  return [...names.keys()];
}

/**
 * Reads the facts of the latest version of one package, or null.
 * @param {string} name
 * @param {number} nowMs
 */
async function facts(name, nowMs) {
  const response = await fetch(`${REGISTRY}/${name.replace('/', '%2F')}`).catch(() => null);
  if (!response?.ok) return null;
  const body = await response.json();
  const version = body['dist-tags']?.latest;
  if (!version || !body.time) return null;
  const scripts = body.versions?.[version]?.scripts ?? {};
  return {
    name,
    version,
    packageDays: (nowMs - Date.parse(body.time.created)) / DAY_MS,
    versionDays: (nowMs - Date.parse(body.time[version])) / DAY_MS,
    maintainers: Array.isArray(body.maintainers) ? body.maintainers.length : null,
    script: INSTALL_SCRIPTS.some((key) => typeof scripts[key] === 'string' && scripts[key].trim() !== ''),
  };
}

/**
 * True when OSV holds a `MAL-` record for the version.
 * @param {{ name: string, version: string }} row
 */
async function malware(row) {
  const response = await fetch(OSV, { method: 'POST', body: JSON.stringify({ package: { name: row.name, ecosystem: 'npm' }, version: row.version }) }).catch(() => null);
  if (!response?.ok) return false;
  const body = await response.json();
  return (body.vulns ?? []).some((/** @type {{ id: string }} */ vuln) => vuln.id.startsWith('MAL-'));
}

const nowMs = Date.now();
const names = await recentNames(nowMs);
const rows = [];
for (let i = 0; i < names.length; i += 16) {
  rows.push(...(await Promise.all(names.slice(i, i + 16).map((name) => facts(name, nowMs).catch(() => null)))).filter(Boolean));
}
const young = rows.filter((row) => row.packageDays < NEW_PACKAGE_DAYS && row.versionDays < NEW_VERSION_DAYS);
const sole = young.filter((row) => row.maintainers === 1);
for (const row of sole) row.malware = await malware(row);
const rule = sole.filter((row) => row.script);
const count = (list) => `${list.length} (${list.filter((row) => row.malware).length} with a MAL- record)`;
console.log(`read ${rows.length}, young ${young.length}`);
console.log(`young, 1 maintainer: ${count(sole)}`);
console.log(`young, 1 maintainer, install script: ${count(rule)}`);
for (const row of rule) console.log(`  ${row.name}@${row.version}${row.malware ? ' MAL' : ''}`);
