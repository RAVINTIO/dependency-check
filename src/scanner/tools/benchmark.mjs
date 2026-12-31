#!/usr/bin/env node
// Scores each malware rule on the labelled corpus (ADR-0103).
// Usage: node src/scanner/tools/benchmark.mjs [--check] [--json] [--corpus path]
// --check exits 1 when a score falls under its floor in corpus.json. The samples are inert text, read and never run.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { campaignOf } from '../lib/campaigns.mjs';
import { hidesPayload, redirectsPage, sendsSecrets } from '../lib/capabilities.mjs';
import { downloadsAndRuns, pthRunsHiddenCode } from '../lib/content-signals.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

/** The default corpus file. */
export const CORPUS = join(HERE, '..', 'test', 'fixtures', 'malware-corpus', 'corpus.json');

/**
 * Each scored rule: a label name and a function that tells whether a sample shows that behaviour.
 * @type {Record<string, (text: string) => boolean>}
 */
export const RULES = {
  redirect: redirectsPage,
  'obfuscated-install': (text) => hidesPayload(text) || pthRunsHiddenCode(text),
  exfiltration: sendsSecrets,
  'install-download': downloadsAndRuns,
  campaign: (text) => campaignOf(text) !== null,
};

/**
 * @typedef {{ id: string, file: string, ecosystem: string, labels: string[], source: string, text: string }} Sample
 * @typedef {{ tp: number, fp: number, fn: number, tn: number, precision: number, recall: number, missed: string[], false: string[] }} Score
 */

/**
 * Reads the corpus and the text of each sample.
 * @param {string} path
 * @returns {{ floors: Record<string, { precision: number, recall: number }>, samples: Sample[] }}
 */
export function loadCorpus(path) {
  const corpus = JSON.parse(readFileSync(path, 'utf8'));
  const base = dirname(path);
  const samples = corpus.samples.map((/** @type {any} */ s) => ({ ...s, text: readFileSync(join(base, s.file), 'utf8') }));
  return { floors: corpus.floors ?? {}, samples };
}

/** @param {number} n @param {number} d */
const ratio = (n, d) => (d === 0 ? 1 : Math.round((n / d) * 1000) / 1000);

/**
 * Scores each rule against the labels: a hit on a sample with the rule's label is a true positive.
 * @param {{ id: string, labels: string[], text: string }[]} samples
 * @param {Record<string, (text: string) => boolean>} rules
 * @returns {Record<string, Score>}
 */
export function score(samples, rules) {
  /** @type {Record<string, Score>} */
  const out = {};
  for (const [name, test] of Object.entries(rules)) {
    const s = { tp: 0, fp: 0, fn: 0, tn: 0, precision: 0, recall: 0, missed: /** @type {string[]} */ ([]), false: /** @type {string[]} */ ([]) };
    for (const sample of samples) {
      const hit = test(sample.text);
      const want = sample.labels.includes(name);
      if (hit && want) s.tp += 1;
      else if (hit) { s.fp += 1; s.false.push(sample.id); }
      else if (want) { s.fn += 1; s.missed.push(sample.id); }
      else s.tn += 1;
    }
    s.precision = ratio(s.tp, s.tp + s.fp);
    s.recall = ratio(s.tp, s.tp + s.fn);
    out[name] = s;
  }
  return out;
}

/**
 * Lists each score under its floor.
 * @param {Record<string, { precision: number, recall: number }>} scores
 * @param {Record<string, { precision: number, recall: number }>} floors
 * @returns {string[]}
 */
export function checkFloors(scores, floors) {
  const out = [];
  for (const [name, floor] of Object.entries(floors)) {
    const s = scores[name];
    if (!s) { out.push(`${name} has a floor and no rule`); continue; }
    for (const key of /** @type {const} */ (['precision', 'recall'])) {
      if (s[key] < floor[key]) out.push(`${name} ${key} ${s[key]} is under ${floor[key]}`);
    }
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--corpus');
  const corpus = loadCorpus(at >= 0 ? resolve(args[at + 1]) : CORPUS);
  const scores = score(corpus.samples, RULES);
  const labels = [...new Set(corpus.samples.flatMap((s) => s.labels))].sort();
  if (args.includes('--json')) console.log(JSON.stringify({ scores, unscored: labels.filter((l) => !RULES[l]) }, null, 1));
  else {
    console.log('rule | tp | fp | fn | precision | recall | missed | false');
    for (const [name, s] of Object.entries(scores)) {
      console.log(`${name} | ${s.tp} | ${s.fp} | ${s.fn} | ${s.precision} | ${s.recall} | ${s.missed.join(' ') || '-'} | ${s.false.join(' ') || '-'}`);
    }
    for (const label of labels.filter((l) => !RULES[l])) console.log(`${label} | no rule yet`);
  }
  if (args.includes('--check')) {
    const fails = checkFloors(scores, corpus.floors);
    for (const f of fails) console.error(`benchmark: ${f}`);
    process.exit(fails.length ? 1 : 0);
  }
}
