#!/usr/bin/env node
// Measures tarball signals on young single-maintainer npm packages, live (ADR-0099).
// Run: node src/scanner/test/fixtures/corpus/young-tarball-study.mjs [maxPackages] [--package-gate]
// --package-gate samples packages under the package age gate at any version age, as the redirect block does.
// It samples like young-study.mjs, reads each latest tarball as bytes in memory, and runs no package code.
import { createHash } from 'node:crypto';
import { NEW_PACKAGE_DAYS, NEW_VERSION_DAYS, entryCandidates } from '../../../lib/checks/registry-identity.mjs';
import { exportsEntries } from '../../../lib/registry.mjs';
import { gunzip, walkTar, readBytes, MAX_TARBALL_BYTES, MAX_UNPACKED_BYTES, MAX_SCANNED_FILE_BYTES } from '../../../lib/tarball.mjs';
import { findCapabilities, isCodeFile, redirectsPage } from '../../../lib/capabilities.mjs';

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
const PACKAGE_GATE = process.argv.includes('--package-gate');
const LIMIT = Number(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 600);
const WINDOW_DAYS = PACKAGE_GATE ? NEW_PACKAGE_DAYS : NEW_VERSION_DAYS;
const PARALLEL = 8;
const KNOWN = [['stonebrook-amber', '1.0.0']];

const NAV = /\b(?:window\.|document\.|top\.)?location\s*\.\s*(?:replace|assign)\s*\(|\b(?:window|document|top)\.location(?:\.href)?\s*=(?!=)/;
const EXTERNAL_URL = /['"`]https?:\/\/(?!localhost|127\.|example\.)[a-z0-9.-]+\.[a-z]{2,}/i;
const VIEWPORT = /\binnerWidth\b|\bscreen\.width\b|\bmatchMedia\s*\(|\bnavigator\.userAgent\b/;
const ENV_HARVEST = /JSON\.stringify\(\s*process\.env\s*\)|Object\.(?:keys|entries|values)\(\s*process\.env\s*\)|\.\.\.process\.env\b/;
const B64_BLOB = /[A-Za-z0-9+/]{400,}={0,2}/;
const HEX_BLOB = /\b[0-9a-fA-F]{400,}\b/;
const hexShare = (text) => ((text.match(/\\x[0-9a-fA-F]{2}/g) ?? []).length * 4) / Math.max(1, text.length);
const longLine = (text) => text.split('\n').some((line) => line.length > 5000);

const SIGNALS = {
  'entry redirectsPage (production rule)': (s) => s.production.some((text) => redirectsPage(text)),
  'entry child-process': (s) => s.entryCaps.has('child-process'),
  'entry network': (s) => s.entryCaps.has('network'),
  'entry dynamic-code': (s) => s.entryCaps.has('dynamic-code'),
  'entry obfuscation (capability rule)': (s) => s.entryCaps.has('obfuscation'),
  'any code obfuscation (capability rule)': (s) => s.allCaps.has('obfuscation'),
  'entry base64 blob >=400': (s) => B64_BLOB.test(s.entry),
  'entry hex blob >=400': (s) => HEX_BLOB.test(s.entry),
  'entry \\x share >5%': (s) => hexShare(s.entry) > 0.05,
  'entry line >5000 chars': (s) => longLine(s.entry),
  'entry env harvest + network': (s) => ENV_HARVEST.test(s.entry) && s.entryCaps.has('network'),
  'entry child-process + network': (s) => s.entryCaps.has('child-process') && s.entryCaps.has('network'),
  'entry location nav': (s) => NAV.test(s.entry),
  'entry location nav + external URL': (s) => NAV.test(s.entry) && EXTERNAL_URL.test(s.entry),
  'entry nav + external URL + viewport/UA': (s) => NAV.test(s.entry) && EXTERNAL_URL.test(s.entry) && VIEWPORT.test(s.entry),
  'nav + external URL, <=3 files, <=2 code files': (s) => NAV.test(s.entry) && EXTERNAL_URL.test(s.entry) && s.fileCount <= 3 && s.codeFiles <= 2,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url, pause = 400) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await sleep(attempt === 0 ? pause : 5000 * attempt);
    const response = await fetch(url).catch(() => null);
    if (response?.ok) return response.json();
    if (response && response.status !== 429) return null;
  }
  return null;
}

async function recentNames(nowMs) {
  const names = new Set();
  for (const term of TERMS) {
    for (const from of [0, 250, 500, 750]) {
      const body = await getJson(`${SEARCH}?text=${term}&size=250&from=${from}&popularity=0.0&quality=0.0&maintenance=1.0`);
      for (const item of body?.objects ?? []) {
        if (nowMs - Date.parse(item.package.date) < WINDOW_DAYS * DAY_MS) names.add(item.package.name);
      }
    }
  }
  return [...names];
}

function entryPath(manifest) {
  let target = manifest.exports;
  for (let depth = 0; depth < 5 && target && typeof target === 'object'; depth += 1) {
    target = target['.'] ?? target.default ?? target.require ?? target.import ?? target.node ?? Object.values(target)[0];
  }
  const raw = typeof target === 'string' ? target : typeof manifest.main === 'string' ? manifest.main : 'index.js';
  return raw.replace(/^\.\//, '');
}

async function sample(manifest) {
  const response = await fetch(manifest.dist.tarball, { signal: AbortSignal.timeout(60000) }).catch(() => null);
  if (!response?.ok) return null;
  const bytes = await readBytes(response, MAX_TARBALL_BYTES);
  if (manifest.dist.integrity?.startsWith('sha512-')) {
    const want = Buffer.from(manifest.dist.integrity.slice(7), 'base64').toString('hex');
    if (createHash('sha512').update(bytes).digest('hex') !== want) return null;
  }
  const files = new Map();
  walkTar(gunzip(bytes, MAX_UNPACKED_BYTES), (path, body) => files.set(path, body));
  const wanted = entryPath(manifest);
  const key = [wanted, `${wanted}.js`, `${wanted}/index.js`].find((path) => files.has(path));
  const text = (body) => Buffer.from(body.buffer, body.byteOffset, Math.min(body.length, MAX_SCANNED_FILE_BYTES)).toString('latin1');
  const entry = key ? text(files.get(key)) : '';
  const allCaps = new Set();
  let codeFiles = 0;
  for (const [path, body] of files) {
    if (!isCodeFile(path)) continue;
    codeFiles += 1;
    for (const cap of findCapabilities(text(body))) allCaps.add(cap);
  }
  // The production rule reads the files the check reads: main, or index.js, plus the root export (REQ-180).
  const main = typeof manifest.main === 'string' && manifest.main.length <= 256 ? manifest.main : null;
  const production = entryCandidates(main, exportsEntries(manifest.exports)).filter((path) => files.has(path)).map((path) => text(files.get(path)));
  return { entry, production, entryCaps: findCapabilities(entry), allCaps, fileCount: files.size, codeFiles };
}

async function malware(name, version) {
  const response = await fetch(OSV, { method: 'POST', body: JSON.stringify({ package: { name, ecosystem: 'npm' }, version }) }).catch(() => null);
  if (!response?.ok) return false;
  const body = await response.json();
  return (body.vulns ?? []).some((vuln) => vuln.id.startsWith('MAL-'));
}

const nowMs = Date.now();
console.log(`run ${new Date(nowMs).toISOString()}`);
for (const [name, version] of KNOWN) {
  const manifest = await getJson(`${REGISTRY}/${name}/${version}`);
  const s = manifest && (await sample(manifest).catch(() => null));
  if (!s) console.log(`${name}@${version}: tarball not served`);
  else console.log(`${name}@${version}: ${Object.entries(SIGNALS).filter(([, test]) => test(s)).map(([label]) => label).join('; ') || 'no signal'}`);
}

const names = await recentNames(nowMs);
console.log(`search names ${names.length}`);
const rows = [];
let unread = 0;
let missed = 0;
/** Reads one name and returns its row, 'unread', or null when it falls outside the gate. */
async function study(name) {
  const body = await getJson(`${REGISTRY}/${name.replace('/', '%2F')}`, 150);
  if (!body) return 'missed';
  const version = body?.['dist-tags']?.latest;
  const manifest = body?.versions?.[version];
  if (!manifest?.dist?.tarball || !body.time?.created) return null;
  const packageYoung = (nowMs - Date.parse(body.time.created)) / DAY_MS < NEW_PACKAGE_DAYS;
  const versionYoung = (nowMs - Date.parse(body.time[version])) / DAY_MS < NEW_VERSION_DAYS;
  if (!packageYoung || !(PACKAGE_GATE || versionYoung)) return null;
  if (!Array.isArray(body.maintainers) || body.maintainers.length !== 1) return null;
  const s = await sample(manifest).catch(() => null);
  if (!s) return 'unread';
  const scripts = manifest.scripts ?? {};
  const script = INSTALL_SCRIPTS.some((k) => typeof scripts[k] === 'string' && scripts[k].trim() !== '');
  const hits = Object.entries(SIGNALS).filter(([, test]) => test(s)).map(([label]) => label);
  return { name, version, script, hits, mal: await malware(name, version) };
}

for (let i = 0; i < names.length && rows.length < LIMIT; i += PARALLEL) {
  for (const row of await Promise.all(names.slice(i, i + PARALLEL).map(study))) {
    if (row === 'unread') unread += 1;
    else if (row === 'missed') missed += 1;
    else if (row && rows.length < LIMIT) rows.push(row);
  }
  if (i % (PARALLEL * 50) === 0) process.stderr.write(`read ${i + PARALLEL} of ${names.length}, rows ${rows.length}, packuments missed ${missed}\n`);
}

console.log(`gate ${PACKAGE_GATE ? 'package' : 'package and version'}, names ${names.length}, packuments missed ${missed}`);
console.log(`young, 1 maintainer, tarball read: ${rows.length} (unreadable ${unread}); with MAL- record: ${rows.filter((r) => r.mal).length}`);
console.log('signal | matches | MAL- matches | matches without install script');
for (const label of Object.keys(SIGNALS)) {
  const hit = rows.filter((r) => r.hits.includes(label));
  console.log(`${label} | ${hit.length} | ${hit.filter((r) => r.mal).length} | ${hit.filter((r) => !r.script).length}`);
}
for (const label of ['entry redirectsPage (production rule)', 'entry location nav + external URL']) {
  for (const r of rows.filter((row) => row.hits.includes(label))) console.log(`  [${label}] ${r.name}@${r.version}${r.mal ? ' MAL' : ''}`);
}
for (const r of rows.filter((row) => row.mal)) console.log(`  MAL ${r.name}@${r.version}: ${r.hits.join('; ') || 'no signal'}`);
