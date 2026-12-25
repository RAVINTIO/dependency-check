// req-178: classify sets the verdict of one sibling record (ADR-0099).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify } from './fixtures/corpus/redirect-sibling-study.mjs';

const NOW = Date.parse('2026-12-25T00:00:00Z');
const base = { main: 'index.js', maintainers: 1, created: '2026-12-20T00:00:00Z', published: '2026-12-20T00:00:00Z', installScripts: [], redirectFiles: ['index.js'], error: null };

test('a young entry redirect blocks now', () => {
  assert.equal(classify(base, NOW), 'blocks-now');
});

test('an old version still matches the signal', () => {
  assert.equal(classify({ ...base, published: '2026-12-18T00:00:00Z' }, NOW), 'match');
  assert.equal(classify({ ...base, published: '2026-12-18T00:00:01Z' }, NOW), 'blocks-now');
  assert.equal(classify({ ...base, created: '2026-11-25T00:00:00Z' }, NOW), 'match');
  assert.equal(classify({ ...base, created: '2026-11-25T00:00:01Z' }, NOW), 'blocks-now');
});

test('a redirect outside the entry file misses', () => {
  assert.equal(classify({ ...base, redirectFiles: ['lib/x.js'] }, NOW), 'miss');
  assert.equal(classify({ ...base, main: 'podia.js' }, NOW), 'miss');
  assert.equal(classify({ ...base, main: 'podia.js', redirectFiles: ['podia.js'] }, NOW), 'blocks-now');
  assert.equal(classify({ ...base, main: null }, NOW), 'blocks-now');
});

test('two maintainers or an install script miss', () => {
  assert.equal(classify({ ...base, maintainers: 2 }, NOW), 'miss');
  assert.equal(classify({ ...base, installScripts: ['postinstall'] }, NOW), 'miss');
});

test('a read failure gives error', () => {
  assert.equal(classify({ ...base, error: 'boom' }, NOW), 'error');
});
