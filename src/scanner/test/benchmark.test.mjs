// req-181: the malware benchmark scores each rule on the labelled corpus (ADR-0103).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { score, loadCorpus, checkFloors, RULES, CORPUS } from '../tools/benchmark.mjs';

describe('score', () => {
  const samples = [
    { id: 'a', labels: ['x'], text: 'HIT' },
    { id: 'b', labels: ['x'], text: 'miss' },
    { id: 'c', labels: [], text: 'HIT' },
    { id: 'd', labels: [], text: 'miss' },
  ];
  it('counts hits against the labels', () => {
    assert.deepEqual(score(samples, { x: (t) => t === 'HIT' }), {
      x: { tp: 1, fp: 1, fn: 1, tn: 1, precision: 0.5, recall: 0.5, missed: ['b'], false: ['c'] },
    });
  });
  it('gives a precision and a recall of 1 with nothing to count', () => {
    assert.deepEqual(score([{ id: 'd', labels: [], text: '' }], { x: () => false }).x, { tp: 0, fp: 0, fn: 0, tn: 1, precision: 1, recall: 1, missed: [], false: [] });
  });
});

describe('checkFloors', () => {
  it('names each rule under its floor', () => {
    const scores = { x: { precision: 0.9, recall: 1 }, y: { precision: 1, recall: 0.4 } };
    assert.deepEqual(checkFloors(scores, { x: { precision: 1, recall: 0 }, y: { precision: 0, recall: 0.4 } }), ['x precision 0.9 is under 1']);
    assert.deepEqual(checkFloors(scores, { z: { precision: 1, recall: 1 } }), ['z has a floor and no rule']);
  });
});

describe('corpus', () => {
  const corpus = loadCorpus(CORPUS);
  it('loads every sample as text, with a source and the .txt extension', () => {
    assert.ok(corpus.samples.length >= 20);
    for (const s of corpus.samples) {
      assert.ok(s.file.endsWith('.txt'), s.id);
      assert.ok(s.source.length > 0, s.id);
      assert.equal(typeof s.text, 'string');
    }
  });
  it('holds benign and malicious samples for each scored rule', () => {
    for (const rule of Object.keys(RULES)) {
      assert.ok(corpus.samples.some((s) => s.labels.includes(rule)), rule);
    }
    assert.ok(corpus.samples.filter((s) => s.labels.length === 0).length >= 5);
  });
  it('meets every floor', () => {
    assert.deepEqual(checkFloors(score(corpus.samples, RULES), corpus.floors), []);
  });
  it('uses reserved .test hosts only', () => {
    for (const s of corpus.samples) {
      for (const [host] of s.text.matchAll(/https?:\/\/[a-z0-9.-]+/gi)) {
        assert.match(host, /\.test$|www\.w3\.org$|react\.dev$/, `${s.id}: ${host}`);
      }
    }
  });
});

describe('cli', () => {
  it('documents the floors it checks', () => {
    assert.match(readFileSync(new URL('../tools/benchmark.mjs', import.meta.url), 'utf8'), /--check/);
  });
});
