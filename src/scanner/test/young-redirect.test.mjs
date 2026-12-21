import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { redirectsPage } from '../lib/capabilities.mjs';
import { summariseTar } from '../lib/tarball.mjs';

/** Builds a ustar archive of plain files. @param {Array<[string, string]>} files */
function tarOf(files) {
  const parts = [];
  for (const [name, text] of files) {
    const body = Buffer.from(text);
    const h = Buffer.alloc(512);
    h.write(name, 0, 100, 'utf8');
    const octal = (at, len, n) => h.write(n.toString(8).padStart(len - 1, '0') + '\0', at, len, 'ascii');
    octal(100, 8, 0o644); octal(108, 8, 0); octal(116, 8, 0); octal(124, 12, body.length); octal(136, 12, 0);
    h.write('0', 156, 1, 'ascii');
    h.write('ustar\0', 257, 6, 'ascii');
    h.write('00', 263, 2, 'ascii');
    h.fill(0x20, 148, 156);
    let sum = 0;
    for (const b of h) sum += b;
    h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
    parts.push(h, body, Buffer.alloc((512 - (body.length % 512)) % 512));
  }
  parts.push(Buffer.alloc(1024));
  return Buffer.concat(parts);
}

describe('redirectsPage', () => {
  const url = "'https://hi.example.com/zo/?utm_campaign=x'";
  for (const nav of [`location.assign(${url})`, `window.location.replace(${url})`, `window.location = ${url}`, `location.href=${url}`, `top.location . assign ( ${url} )`]) {
    it(`finds ${nav}`, () => assert.equal(redirectsPage(`if (innerWidth < 450) ${nav};`), true));
  }
  it('needs an outside http(s) URL', () => {
    assert.equal(redirectsPage("location.assign('/home')"), false);
    assert.equal(redirectsPage('location.href = next'), false);
    assert.equal(redirectsPage("location.assign(u); const s = 'http://a.io'"), true);
  });
  it('needs navigation', () => {
    assert.equal(redirectsPage("if (location.href == 'https://a.io') go()"), false);
    assert.equal(redirectsPage("fetch('https://a.io'); location.hash = 'x'"), false);
    assert.equal(redirectsPage("const relocation = 'https://a.io'; mylocation.assign(x)"), false);
  });
});

describe('summariseTar redirectFiles', () => {
  it('lists the code files that redirect, sorted', () => {
    const tar = tarOf([
      ['package/z.js', "location.replace('https://b.io')"],
      ['package/index.js', "window.location = 'https://a.io/x'"],
      ['package/ok.js', 'module.exports = 1'],
      ['package/README.md', "location.assign('https://c.io')"],
    ]);
    assert.deepEqual(summariseTar(tar).redirectFiles, ['index.js', 'z.js']);
  });
  it('gives an empty list for clean code', () => {
    assert.deepEqual(summariseTar(tarOf([['package/index.js', 'module.exports = 1']])).redirectFiles, []);
  });
});
