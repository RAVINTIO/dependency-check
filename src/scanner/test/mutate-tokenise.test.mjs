import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pairBrackets, tokenise } from '../tools/mutate/tokenise.mjs';

test('literal tokens keep their text and kind', () => {
  const src = "const a = 'x'; const r = /b+/g; const t = `c`; const u = `d${e}f`;";
  const lits = tokenise(src).filter((t) => t.kind === 'literal');
  assert.deepEqual(lits.map((t) => [t.lit, t.text, t.whole ?? false]), [
    ['string', "'x'", false],
    ['regex', '/b+/g', false],
    ['template', '`c`', true],
    ['template', '`d${', false],
    ['template', 'f`', false],
  ]);
  for (const t of lits) assert.equal(src.slice(t.start, t.end), t.text);
});

test('pairBrackets matches nested brackets both ways', () => {
  const tokens = tokenise('f(a[1], { b: [c] });');
  const pairs = pairBrackets(tokens);
  const at = (/** @type {number} */ k) => tokens[/** @type {number} */ (pairs.get(k))].text;
  tokens.forEach((t, k) => {
    if ('([{'.includes(t.text)) assert.equal(at(k), { '(': ')', '[': ']', '{': '}' }[t.text]);
    if (')]}'.includes(t.text)) assert.equal(pairs.get(/** @type {number} */ (pairs.get(k))), k);
  });
  assert.equal(pairs.size, 8);
});

test('pairBrackets skips a mismatched or unclosed bracket', () => {
  const tokens = tokenise('a(b]; c[');
  const pairs = pairBrackets(tokens);
  assert.equal(pairs.size, 0);
});
