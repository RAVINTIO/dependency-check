// Offline tests for the malicious corpus audit (ADR-0085, REQ-151).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { AUDIT_ARTEFACTS, classify, KNOWN_ID } from './fixtures/corpus/audit.mjs';

const corpus = JSON.parse(readFileSync(new URL('./fixtures/corpus/malicious-corpus.json', import.meta.url), 'utf8'));

test('AC-1: the corpus holds 10 npm and 5 PyPI MAL records, each with one version', () => {
  assert.match(corpus.recordedAt, /^\d{4}-\d{2}-\d{2}T/);
  const count = (eco) => corpus.packages.filter((p) => p.ecosystem === eco).length;
  assert.equal(count('npm'), 10);
  assert.equal(count('PyPI'), 5);
  for (const p of corpus.packages) {
    assert.match(p.id, /^MAL-/);
    assert.equal(typeof p.name, 'string');
    assert.equal(typeof p.version, 'string');
    assert.ok(p.version.length > 0);
  }
});

/** @param {string} name @param {string} version @param {object[]} findings @param {string} decision */
const entry = (name, version, findings, decision = 'allow') => ({ name, version, decision, findings });
const report = (packages) => ({ repos: [{ packages }] });

test('AC-2: classify lists each warn or block check apart from known-vulnerability and audit artefacts', () => {
  const rows = classify(
    [{ id: 'MAL-1', ecosystem: 'npm', name: 'a', version: '1.0.0' }],
    report([
      entry('a', '1.0.0', [
        { checkId: KNOWN_ID, severity: 'block' },
        { checkId: AUDIT_ARTEFACTS[0], severity: 'warn' },
        { checkId: 'install-scripts', severity: 'warn' },
        { checkId: 'young-package', severity: 'info' },
      ], 'block'),
    ]),
  );
  assert.deepEqual(rows, [
    { id: 'MAL-1', ecosystem: 'npm', name: 'a', version: '1.0.0', decision: 'block', heuristics: ['install-scripts'], severity: 'warn', caught: true },
  ]);
});

test('AC-3: a package flagged only by known-vulnerability, or absent, counts as a miss', () => {
  const rows = classify(
    [
      { id: 'MAL-1', ecosystem: 'npm', name: 'a', version: '1.0.0' },
      { id: 'MAL-2', ecosystem: 'PyPI', name: 'b', version: '2.0' },
    ],
    report([entry('a', '1.0.0', [{ checkId: KNOWN_ID, severity: 'block' }], 'block')]),
  );
  assert.deepEqual(rows.map((r) => [r.caught, r.decision, r.severity, r.heuristics]), [
    [false, 'block', 'none', []],
    [false, 'absent', 'none', []],
  ]);
});
