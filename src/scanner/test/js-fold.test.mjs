// req-182: the folder works out strings without running code (ADR-0103).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, constants, foldAt, callArguments, foldExpression, MAX_TOKENS } from '../lib/js-fold.mjs';

/** Folds the expression in `src` that follows `const x = `, with the file's other constants known. */
const fold = (src) => foldExpression(src);

describe('tokenize', () => {
  it('splits strings, templates, names, numbers, and punctuation, and skips comments', () => {
    const t = tokenize("a.b('x\\'y', `t`, 12) // c\n/* d */ + 0x1F");
    assert.deepEqual(t.map((k) => [k.type, k.value]), [
      ['name', 'a'], ['punct', '.'], ['name', 'b'], ['punct', '('], ['str', "x'y"], ['punct', ','], ['tpl', 't'], ['punct', ','], ['num', '12'], ['punct', ')'], ['punct', '+'], ['num', '0x1F'],
    ]);
  });
  it('reads string escapes', () => {
    assert.equal(tokenize("'\\x41\\u0042\\u{43}\\n\\t\\\\'")[0].value, 'ABC\n\t\\');
  });
  it('keeps a template with expressions as parts', () => {
    const [t] = tokenize('`a${b}c${d}`');
    assert.equal(t.type, 'tpl');
    assert.deepEqual(t.parts, ['a', 'c', '']);
    assert.deepEqual(t.exprs, ['b', 'd']);
  });
  it('reads every short escape', () => {
    assert.equal(tokenize("'\\r\\b\\f\\v\\0\\x41'")[0].value, '\r\b\f\v\0A');
    assert.equal(tokenize("'\\u{10FFFF}'")[0].value, '\u{10FFFF}');
  });
  it('reads a regex after each keyword that can come before one', () => {
    for (const kw of ['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await']) {
      assert.deepEqual(tokenize(`${kw} /'/`).map((k) => k.value), [kw, "/'/"], kw);
    }
    assert.deepEqual(tokenize("x /'/").map((k) => k.value), ['x', '/', "/"]);
  });
  it('skips tabs and carriage returns, and reads comments to their end', () => {
    assert.deepEqual(tokenize("a\t\r\n/* x */b // y\nc").map((k) => k.value), ['a', 'b', 'c']);
    assert.deepEqual(tokenize("a/**/b").map((k) => k.value), ['a', 'b']);
  });
  it('reads odd escapes without failing', () => {
    assert.equal(tokenize("'\\u{110000}\\u{41}'")[0].value, 'A');
    assert.equal(tokenize("'\\xZZ\\uZZZZ!'")[0].value, '\0\0!');
    assert.equal(tokenize("'a\\\nb\\q'")[0].value, 'abq');
    assert.equal(tokenize('`a\\`b${ {a: 1}.a }c`')[0].parts.join('|'), 'a`b|c');
  });
  it('reads a regular expression literal as one token', () => {
    assert.deepEqual(tokenize("x = /'[/]\\//g; y = 'z'").map((k) => k.value), ['x', '=', "/'[/]\\//g", ';', 'y', '=', 'z']);
    assert.deepEqual(tokenize("return /a/i").map((k) => k.value), ['return', '/a/i']);
    assert.deepEqual(tokenize("/a/").map((k) => k.value), ['/a/']);
    assert.deepEqual(tokenize("a / b / c").map((k) => k.value), ['a', '/', 'b', '/', 'c']);
    assert.deepEqual(tokenize("(a) / 2; [1] / 2; {} / 2").filter((k) => k.value === '/').length, 3);
    assert.deepEqual(tokenize("x = /ab\ncd").map((k) => k.value), ['x', '=', '/ab', 'cd']);
  });
  it('skips an unterminated comment and reads numbers with dots', () => {
    assert.deepEqual(tokenize('1.5e3 /* open').map((k) => k.value), ['1.5e3']);
    assert.deepEqual(tokenize('a // end').map((k) => k.value), ['a']);
  });
  it('stops at the token cap', () => {
    assert.equal(tokenize('a '.repeat(MAX_TOKENS + 10)).length, MAX_TOKENS);
  });
  it('treats an unterminated string as the rest of the text', () => {
    assert.deepEqual(tokenize("'abc").map((k) => k.value), ['abc']);
  });
});

describe('foldExpression', () => {
  it('folds literals and joins', () => {
    assert.equal(fold("const x = 'a' + \"b\" + `c`;"), 'abc');
    assert.equal(fold("const x = ['https://', 'hi.', 'c.test'].join('');"), 'https://hi.c.test');
    assert.equal(fold("const x = ['a', 'b'].join('-');"), 'a-b');
    assert.equal(fold("const x = ('a' + 'b');"), 'ab');
    assert.equal(fold("const x = 'a' + 1;"), 'a1');
  });
  it('follows known names and templates', () => {
    assert.equal(fold("const h = 'c.test'; const p = '/zo'; const x = 'https://' + h + p;"), 'https://c.test/zo');
    assert.equal(fold("var h = 'c.test'; let x = `https://${h}/zo`;"), 'https://c.test/zo');
    assert.equal(fold("const parts = ['a', 'b']; const x = parts.join('');"), 'ab');
  });
  it('decodes base64, hex, and char codes', () => {
    const b64 = Buffer.from('https://c.test').toString('base64');
    assert.equal(fold(`const x = atob('${b64}');`), 'https://c.test');
    assert.equal(fold(`const x = Buffer.from('${b64}', 'base64').toString();`), 'https://c.test');
    assert.equal(fold(`const x = Buffer.from("${Buffer.from('hi').toString('hex')}", "hex").toString('utf8');`), 'hi');
    assert.equal(fold('const x = String.fromCharCode(104, 105);'), 'hi');
    assert.equal(fold('const x = String.fromCharCode(0x68, 0x69);'), 'hi');
    assert.equal(fold("const x = 'olleh'.split('').reverse().join('');"), 'hello');
  });
  it('gives no value for calls, properties, and unknown names', () => {
    assert.equal(fold('const x = f();'), null);
    assert.equal(fold('const x = a.b;'), null);
    assert.equal(fold("const x = 'a' + y;"), null);
    assert.equal(fold('const x = `a${y}`;'), null);
    assert.equal(fold("const x = Buffer.from('aGk=', 'ucs2').toString();"), null);
    assert.equal(fold("const x = ['a', b].join('');"), null);
    assert.equal(fold('const x = 1;'), null);
  });
  it('gives no value for broken shapes', () => {
    for (const src of [
      "const x = ('a';", "const x = ['a';", "const x = [['a']].join('');", "const x = `a${['b']}`;", "const x = 'a' + ['b'];",
      "const x = ['a'] + 'b';", "const x = atob('a', 'b');", "const x = atob(1);", 'const x = String.fromCharCode();',
      "const x = String.fromCharCode('a');", "const x = Buffer.from('aGk=', 'base64');", "const x = Buffer.from('aGk=', 'base64').toString('hex');",
      "const x = Buffer.from('aGk=').toString();", "const x = 'ab'.split('b').join('');", "const x = ['a'].reverse(1).join('');",
      "const x = 'a'.toUpperCase();", "const x = 'a'.toString(2);", "const x = ['a'].join(1);", "const x = ['a'].join('', '');",
      "const x = 'a'.length;", "const x = f('a';", "const x = atob('a' 'b');", "const x = 'a' +;", "const x = Buffer.from('aGk=', 'base64').toString;",
      'const x = String.fromCharCode(1e999);', "const x = String.fromCharCode.call(null, 104);",
    ]) assert.equal(fold(src), null, src);
  });
  it('keeps a folded value through toString, an empty array, and utf8 names', () => {
    assert.equal(fold("const x = 'a'.toString();"), 'a');
    assert.equal(fold("const x = [].join('');"), '');
    assert.equal(fold("const x = ['a', 'b'].join();"), 'a,b');
    assert.equal(fold("const x = Buffer.from('aGk=', 'base64').toString('utf-8');"), 'hi');
    assert.equal(fold("const x = Buffer.from('aGk=', 'base64').toString('utf8');"), 'hi');
    assert.equal(fold("const x = 1 + 2 + 'a';"), '3a');
    assert.equal(fold("const x = 1_0 + 'a';"), '10a');
    assert.equal(fold("const x = (1 + 1) + 'a';"), '2a');
  });
  it('stops at the depth and length caps', () => {
    assert.equal(fold(`const x = ${'('.repeat(3)}'a'${')'.repeat(3)};`), 'a');
    assert.equal(fold(`const a = '${'x'.repeat(50000)}'; const x = a + a;`), 'x'.repeat(100000));
    assert.equal(fold(`const a = '${'x'.repeat(50001)}'; const x = [a, a].join('');`), null);
    assert.equal(fold(`const a = '${'x'.repeat(100001)}'; const x = a.split('').join('');`), null);
    assert.equal(fold(`const x = ${'('.repeat(20)}'a'${')'.repeat(20)};`), null);
    assert.equal(fold(`const a = '${'x'.repeat(60000)}'; const x = a + a;`), null);
  });
});

describe('constants and callArguments', () => {
  it('reads each declarator, nested or not', () => {
    const names = constants(tokenize("let a = f(1, [2], {b: 3}), b = 'y'; const c = 'z'\nlet d = ('w'); if (x) { const e = 'v' } var n = 1, m = 'u';"));
    assert.deepEqual([...names], [['b', 'y'], ['c', 'z'], ['d', 'w'], ['e', 'v'], ['m', 'u']]);
    assert.deepEqual([...constants(tokenize("const a = 'x'; const a = f();"))], []);
    assert.deepEqual([...constants(tokenize("for (const k of v) {} const"))], []);
  });
  it('maps foldable declarations, and the latest one wins', () => {
    const names = constants(tokenize("const a = 'x'; let b = a + 'y', c = f(); var a = 'z';"));
    assert.deepEqual([...names], [['a', 'z'], ['b', 'xy']]);
  });
  it('finds each argument start of a call', () => {
    const t = tokenize("go('a', [1, 2], f(x, y), 'b')");
    const open = t.findIndex((k) => k.value === '(');
    const args = callArguments(t, open);
    assert.deepEqual(args.map((i) => t[i].value), ['a', '[', 'f', 'b']);
    assert.equal(foldAt(t, args[3], new Map()), 'b');
  });
  it('stops at the closing bracket of the call', () => {
    const t = tokenize("go({a: 1, b: [2, 3]}, 'x') + more(1, 2)");
    assert.deepEqual(callArguments(t, 1).map((i) => t[i].value), ['{', 'x']);
  });
  it('gives no arguments for an empty call', () => {
    const t = tokenize('go()');
    assert.deepEqual(callArguments(t, 1), []);
  });
});

describe('speed', () => {
  it('folds a 5 MB file in under 1 second', () => {
    const src = "const a = 'x' + 'y';\n".repeat(250000);
    const start = Date.now();
    constants(tokenize(src));
    assert.ok(Date.now() - start < 1000, `${Date.now() - start} ms`);
  });
});
