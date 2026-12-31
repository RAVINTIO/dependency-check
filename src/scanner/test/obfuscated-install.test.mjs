// req-184: the scanner decodes what an install script runs and blocks a hidden payload (ADR-0104).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hidesPayload } from '../lib/capabilities.mjs';
import { summariseTar } from '../lib/tarball.mjs';
import { createRegistryIdentityCheck, HIDDEN_INSTALL_REASON } from '../lib/checks/registry-identity.mjs';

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

const b64 = (s) => Buffer.from(s).toString('base64');
const codes = (s) => [...s].map((c) => c.charCodeAt(0)).join(',');
const SHELL = "require('child_process').exec('id')";

describe('hidesPayload', () => {
  it('finds a decoded shell or network load in a run call', () => {
    assert.equal(hidesPayload(`eval(Buffer.from('${b64(SHELL)}', 'base64').toString())`), true);
    assert.equal(hidesPayload(`new Function(String.fromCharCode(${codes(SHELL)}))()`), true);
    assert.equal(hidesPayload(`Function(atob('${b64("require('https').get(u)")}'))()`), true);
    assert.equal(hidesPayload(`const p = atob('${b64(SHELL)}'); eval(p)`), true);
    assert.equal(hidesPayload(`require('vm').runInThisContext(atob('${b64(SHELL)}'))`), true);
    assert.equal(hidesPayload(`vm.runInNewContext(atob('${b64("import('node:net')")}'))`), true);
    assert.equal(hidesPayload(`new Function('a', atob('${b64(SHELL)}'))`), true);
  });
  it('follows nested hidden code to depth 3', () => {
    const inner = `eval(atob('${b64(SHELL)}'))`;
    const twice = `eval(atob('${b64(inner)}'))`;
    assert.equal(hidesPayload(twice), true);
    const deep = `eval(atob('${b64(`eval(atob('${b64(twice)}'))`)}'))`;
    assert.equal(hidesPayload(deep), false);
  });
  it('decodes each code string once and at most 50 per file', () => {
    const big = `const p = '${'x'.repeat(90_000)}';\n${'eval(p);\n'.repeat(5000)}`;
    const started = Date.now();
    assert.equal(hidesPayload(big), false);
    assert.ok(Date.now() - started < 2000);
    const many = Array.from({ length: 50 }, (_, k) => `eval('${k}');`).join('\n');
    assert.equal(hidesPayload(`${many}\neval(atob('${b64(SHELL)}'))`), false);
    assert.equal(hidesPayload(`${many.split('\n').slice(1).join('\n')}\neval(atob('${b64(SHELL)}'))`), true);
  });
  it('gives false for data, plain code, or code it cannot fold', () => {
    assert.equal(hidesPayload(`eval(atob('${b64('1 + 2')}'))`), false);
    assert.equal(hidesPayload(`const logo = atob('${b64(SHELL)}'); show(logo)`), false);
    assert.equal(hidesPayload(`eval(code)`), false);
    assert.equal(hidesPayload(SHELL), false);
    assert.equal(hidesPayload(`obj.eval(atob('${b64(SHELL)}'))`), false);
    assert.equal(hidesPayload(''), false);
  });
});

const pkgJson = (scripts) => JSON.stringify({ name: 'demo', version: '1.0.0', scripts });
const HIDDEN = `eval(atob('${b64(SHELL)}'))`;

describe('summariseTar hiddenInstallFiles', () => {
  it('lists a file that a node install script runs', () => {
    const tar = tarOf([
      ['package/package.json', pkgJson({ postinstall: 'node ./scripts/setup.js && echo ok' })],
      ['package/scripts/setup.js', HIDDEN],
      ['package/other.js', HIDDEN],
    ]);
    assert.deepEqual(summariseTar(tar).hiddenInstallFiles, ['scripts/setup.js']);
  });
  it('adds the .js extension as node does', () => {
    const tar = tarOf([['package/package.json', pkgJson({ preinstall: 'node setup' })], ['package/setup.js', HIDDEN]]);
    assert.deepEqual(summariseTar(tar).hiddenInstallFiles, ['setup.js']);
  });
  it('lists package.json for inline node -e code', () => {
    const tar = tarOf([['package/package.json', pkgJson({ install: `node -e "${HIDDEN}"` })]]);
    assert.deepEqual(summariseTar(tar).hiddenInstallFiles, ['package.json']);
  });
  it('lists nothing for a clean script, a non-install script, or no package.json', () => {
    assert.deepEqual(summariseTar(tarOf([['package/package.json', pkgJson({ postinstall: 'node a.js' })], ['package/a.js', 'console.log(1)']])).hiddenInstallFiles, []);
    assert.deepEqual(summariseTar(tarOf([['package/package.json', pkgJson({ test: 'node a.js' })], ['package/a.js', HIDDEN]])).hiddenInstallFiles, []);
    assert.deepEqual(summariseTar(tarOf([['package/a.js', HIDDEN]])).hiddenInstallFiles, []);
    assert.deepEqual(summariseTar(tarOf([['package/package.json', '{not json']])).hiddenInstallFiles, []);
  });
});

const NOW = new Date('2026-12-21T00:00:00Z');
const SRI = 'sha512-z4PhNX7vuL3xVChQ1m2AB9Yg5AULVxXcg/SpIdNs6c5H0NE8XYXysP+DGNKHfuwvY7kxvUdBeoGlODJ6+SfaPg==';
const pkg = { name: 'demo', version: '1.0.0', resolved: 'https://registry.npmjs.org/demo/-/demo-1.0.0.tgz', integrity: null };
const packument = (script) => ({
  found: true,
  versions: { '1.0.0': { dist: { integrity: SRI }, installScripts: script } },
  time: { created: '2020-01-01T00:00:00Z', '1.0.0': '2020-01-01T00:00:00Z' },
  maintainers: 3,
});

async function runWith(p, summary) {
  let calls = 0;
  const tarballs = { async summary() { calls += 1; if (summary instanceof Error) throw summary; return summary; } };
  const check = createRegistryIdentityCheck({ client: { packument: async () => p }, now: () => NOW, tarballs });
  const findings = (await check.run(pkg)).filter((f) => f.reason === HIDDEN_INSTALL_REASON || f.reason.startsWith('tarball read failed'));
  return { calls, findings };
}
const summaryOf = (hidden) => ({ files: [], capabilities: [], codeBytes: 1, unscanned: 0, redirectFiles: [], hiddenInstallFiles: hidden });

describe('hidden install block', () => {
  it('blocks a version whose install script hides a payload, at any age', async () => {
    const { findings } = await runWith(packument('abc'), summaryOf(['setup.js']));
    assert.deepEqual(findings, [{ checkId: 'registry-identity', severity: 'block', points: 100, reason: HIDDEN_INSTALL_REASON }]);
  });
  it('gives no block for a clean summary', async () => {
    assert.deepEqual((await runWith(packument('abc'), summaryOf([]))).findings, []);
  });
  it('reads no tarball with no install script', async () => {
    assert.deepEqual(await runWith(packument(null), summaryOf(['setup.js'])), { calls: 0, findings: [] });
  });
  it('gives an info finding when the read fails', async () => {
    const { findings } = await runWith(packument('abc'), new Error('boom'));
    assert.deepEqual(findings, [{ checkId: 'registry-identity', severity: 'info', points: 0, reason: 'tarball read failed: boom' }]);
  });
});
