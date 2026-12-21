import { test } from 'node:test';
import assert from 'node:assert/strict';
import { regexMutants } from '../tools/mutate/regex.mjs';

/** @param {string} literal */
const texts = (literal) => regexMutants(literal).map((m) => m.text).sort();
/** @param {string[]} list */
const sorted = (list) => [...list].sort();

test('removes ^ and $ anchors', () => {
  assert.deepEqual(texts('/^a$/'), sorted(['/a$/', '/^a/']));
});

test('removes ^ after a group or alternation only', () => {
  assert.deepEqual(texts('/(^a)|^b/'), sorted(['/(a)|^b/', '/(^a)|b/']));
  assert.deepEqual(texts('/a\\^/'), []);
  assert.deepEqual(texts('/a^b/'), []);
});

test('negates and un-negates character classes', () => {
  assert.deepEqual(texts('/[ab]/'), ['/[^ab]/']);
  assert.deepEqual(texts('/[^ab]/'), ['/[ab]/']);
  assert.deepEqual(texts('/[a+]/'), ['/[^a+]/']);
});

test('swaps each shorthand class', () => {
  assert.deepEqual(texts('/\\d\\D/'), sorted(['/\\D\\D/', '/\\d\\d/']));
  assert.deepEqual(texts('/\\w\\W/'), sorted(['/\\W\\W/', '/\\w\\w/']));
  assert.deepEqual(texts('/\\s\\S/'), sorted(['/\\S\\S/', '/\\s\\s/']));
  assert.deepEqual(texts('/a\\bc\\B/'), sorted(['/a\\Bc\\B/', '/a\\bc\\b/']));
});

test('swaps shorthand inside a class but not \\b', () => {
  assert.deepEqual(texts('/[\\d\\b]/'), sorted(['/[^\\d\\b]/', '/[\\D\\b]/']));
  assert.deepEqual(texts('/[\\B]/'), ['/[^\\B]/']);
});

test('removes each quantifier form', () => {
  assert.deepEqual(texts('/a*/'), ['/a/']);
  assert.deepEqual(texts('/a+b/'), ['/ab/']);
  assert.deepEqual(texts('/ab?/'), ['/ab/']);
  assert.deepEqual(texts('/ab+?/'), ['/ab/']);
  assert.deepEqual(texts('/ab*?c/'), ['/abc/']);
  assert.deepEqual(texts('/ab{2}/'), ['/ab/']);
  assert.deepEqual(texts('/ab{2,}/'), ['/ab/']);
  assert.deepEqual(texts('/ab{2,3}c/'), ['/abc/']);
  assert.deepEqual(texts('/a{12}/'), ['/a/']);
  assert.deepEqual(texts('/a{x{2}/'), ['/a{x/']);
  assert.deepEqual(texts('/ab{2,3}?c/'), ['/abc/']);
  assert.deepEqual(texts('/[a]+/'), sorted(['/[^a]+/', '/[a]/']));
  assert.deepEqual(texts('/(a)+/'), ['/(a)/']);
});

test('leaves escaped characters alone', () => {
  assert.deepEqual(texts('/a\\+b\\[c\\]/'), []);
  assert.deepEqual(texts('/a\\/\\\\d/'), []);
  assert.deepEqual(texts('/a\\$/'), []);
});

test('keeps a group modifier ?', () => {
  assert.deepEqual(texts('/(?:x)/'), []);
  assert.deepEqual(texts('/(?:x)?y/'), ['/(?:x)y/']);
});

test('preserves flags', () => {
  assert.deepEqual(texts('/^a/gi'), ['/a/gi']);
});

test('skips class negation under the v flag', () => {
  assert.deepEqual(texts('/[a]/v'), []);
  assert.deepEqual(texts('/[^a]/v'), ['/[a]/v']);
});

test('skips invalid and empty results', () => {
  assert.deepEqual(texts('/^/'), []);
  assert.deepEqual(texts('/(?<n>a)\\k<n>/u'), []);
});

test('returns [] for unparsable input', () => {
  assert.deepEqual(regexMutants('abc'), []);
  assert.deepEqual(regexMutants('/(/'), []);
  assert.deepEqual(regexMutants('//'), []);
  assert.deepEqual(regexMutants('/a/q'), []);
  assert.deepEqual(regexMutants('/a+(/'), []);
  assert.deepEqual(regexMutants('xa+/'), []);
});

test('describes each mutant', () => {
  assert.deepEqual(regexMutants('/^\\d+[a]$/').map((m) => m.description), [
    'remove ^ anchor', 'swap \\d for \\D', 'remove quantifier +', 'negate character class', 'remove $ anchor',
  ]);
  assert.deepEqual(regexMutants('/[^a]/').map((m) => m.description), ['un-negate character class']);
});

test('every mutant compiles', () => {
  for (const lit of ['/^a[bc]\\d+$/gi', '/(?:x|y)*?\\b[^\\s]{1,2}$/u', '/a{2}|^b/']) {
    const list = regexMutants(lit);
    assert.ok(list.length > 0);
    for (const { text } of list) {
      const last = text.lastIndexOf('/');
      assert.doesNotThrow(() => new RegExp(text.slice(1, last), text.slice(last + 1)));
    }
  }
});
