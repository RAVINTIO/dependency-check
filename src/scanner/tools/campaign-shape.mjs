#!/usr/bin/env node
// Prints the code shape of each file it gets, for a new seed in lib/campaigns.json (ADR-0108).
import { readFileSync } from 'node:fs';
import { campaignOf, codeShape } from '../lib/campaigns.mjs';

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('usage: campaign-shape.mjs <file>...');
  process.exit(2);
}
for (const file of files) {
  const text = readFileSync(file, 'latin1');
  console.log(`${file} ${codeShape(text) ?? 'too-short'} ${campaignOf(text) ?? '-'}`);
}
