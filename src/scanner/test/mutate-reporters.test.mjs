import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { escapeHtml, levelOf, scoreOf, toHtml, toSchema, writeReports } from '../tools/mutate/reporters.mjs';

/** @param {string} outcome @param {object} [extra] */
const mut = (outcome, extra = {}) => ({
  id: outcome, mutator: 'Arith', replacement: '-', start: { line: 1, column: 1 }, end: { line: 1, column: 2 },
  outcome, coveredBy: [], killedBy: [], ...extra,
});
const OUTCOMES = ['killed', 'survived', 'timedOut', 'invalid', 'noCoverage', 'ignored'];
/** @param {any[]} mutants @param {string} [path] @param {string} [source] */
const res = (mutants, path = 'a.mjs', source = 'a+b') => ({
  thresholds: { high: 80, low: 60, break: 50 }, files: [{ path, source, mutants }],
});
/** @param {string[]} statuses */
const files = (statuses) => ({ x: { mutants: statuses.map((status) => ({ status })) } });

test('maps all six outcomes to statuses', () => {
  const s = toSchema(res(OUTCOMES.map((o) => mut(o))));
  assert.deepEqual(s.files['a.mjs'].mutants.map((m) => m.status),
    ['Killed', 'Survived', 'Timeout', 'CompileError', 'NoCoverage', 'Ignored']);
});

test('builds the full mutant shape and omits empty arrays', () => {
  const s = toSchema(res([mut('killed', { start: { line: 2, column: 3 }, end: { line: 4, column: 5 } })]));
  assert.equal(s.schemaVersion, '2');
  assert.equal(Object.getPrototypeOf(s.files), null);
  assert.deepEqual(s.files['a.mjs'], {
    language: 'javascript', source: 'a+b',
    mutants: [{ id: 'killed', mutatorName: 'Arith', replacement: '-',
      location: { start: { line: 2, column: 3 }, end: { line: 4, column: 5 } }, status: 'Killed' }],
  });
});

test('keeps non-empty coveredBy and killedBy', () => {
  const m = toSchema(res([mut('killed', { coveredBy: ['t1'], killedBy: ['t2'] })])).files['a.mjs'].mutants[0];
  assert.deepEqual(m.coveredBy, ['t1']);
  assert.deepEqual(m.killedBy, ['t2']);
});

test('adds statusReason only for ignored mutants with a reason', () => {
  const ms = toSchema(res([mut('ignored', { reason: 'r' }), mut('ignored'), mut('survived', { reason: 'r' })]))
    .files['a.mjs'].mutants;
  assert.equal(ms[0].statusReason, 'r');
  assert.equal('statusReason' in ms[1], false);
  assert.equal('statusReason' in ms[2], false);
});

test('copies thresholds without break', () => {
  assert.deepEqual(toSchema(res([])).thresholds, { high: 80, low: 60 });
});

test('scoreOf computes mixtures and zero denominators', () => {
  assert.equal(scoreOf(files(['Killed', 'Timeout', 'Survived', 'NoCoverage', 'CompileError', 'Ignored'])), 50);
  assert.equal(scoreOf(files(['Killed', 'Survived', 'Survived'])), 33.3);
  assert.equal(scoreOf(files(['Killed', 'Killed', 'Survived'])), 66.7);
  assert.equal(scoreOf(files(['Timeout'])), 100);
  assert.equal(scoreOf(files(['Survived'])), 0);
  assert.equal(scoreOf(files(['CompileError', 'Ignored'])), 100);
  assert.equal(scoreOf(files([])), 100);
});

test('__proto__ as a file path stays data', () => {
  const s = toSchema(res([mut('killed')], '__proto__'));
  assert.deepEqual(Object.keys(s.files), ['__proto__']);
  assert.equal(s.files.__proto__.language, 'javascript');
  assert.equal(({}).language, undefined);
});

test('escapeHtml covers all five characters', () => {
  assert.equal(escapeHtml(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;');
});

test('levelOf uses inclusive thresholds', () => {
  const t = { high: 80, low: 60 };
  assert.equal(levelOf(80, t), 'good');
  assert.equal(levelOf(79.9, t), 'warning');
  assert.equal(levelOf(60, t), 'warning');
  assert.equal(levelOf(59.9, t), 'danger');
});

test('HTML escapes every interpolated value', () => {
  const evil = `<script>&"'`;
  const html = toHtml(res([
    mut('survived', { mutator: evil, replacement: evil }),
    mut('ignored', { reason: evil }),
  ], evil, `${evil}\nx`));
  assert.equal(html.includes('<script'), false);
  assert.ok(html.includes('&lt;script&gt;&amp;&quot;&#39;'));
});

test('HTML is self-contained with the CSP', () => {
  const html = toHtml(res(OUTCOMES.map((o) => mut(o))));
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">`));
  assert.equal(/http(?!-equiv)/.test(html), false);
  assert.equal(html.includes('src='), false);
  assert.equal(html.includes('<script'), false);
});

test('HTML summary row holds counts and score', () => {
  const html = toHtml(res(OUTCOMES.map((o) => mut(o))));
  assert.ok(html.includes('<tr class="danger"><td>a.mjs</td><td>50</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>6</td></tr>'));
});

test('HTML colours rows by thresholds', () => {
  assert.ok(toHtml(res([mut('killed')])).includes('<tr class="good">'));
  assert.ok(toHtml(res([mut('killed'), mut('killed'), mut('survived')])).includes('<tr class="warning">'));
  assert.ok(toHtml(res([mut('survived')])).includes('<tr class="danger">'));
});

test('HTML highlights survived and no-coverage lines only', () => {
  const src = 'one\ntwo\nthree\nfour';
  const at = (line) => ({ start: { line, column: 1 }, end: { line, column: 2 } });
  const html = toHtml(res([
    mut('survived', { ...at(2), mutator: 'M1', replacement: 'R1' }),
    mut('survived', { ...at(2), mutator: 'M3', replacement: 'R3' }),
    mut('noCoverage', { ...at(3), mutator: 'M2', replacement: 'R2' }),
    mut('killed', { ...at(4) }),
  ], 'a.mjs', src));
  assert.ok(html.includes('<div><pre>1: one</pre></div>'));
  assert.ok(html.includes('<div class="hl"><pre>2: two</pre><ul><li>M1: original -&gt; R1 (Survived)</li><li>M3: original -&gt; R3 (Survived)</li></ul></div>'));
  assert.ok(html.includes('<div class="hl"><pre>3: three</pre><ul><li>M2: original -&gt; R2 (NoCoverage)</li></ul></div>'));
  assert.ok(html.includes('<div><pre>4: four</pre></div>'));
});

/** @param {(dir: string) => Promise<void>} fn */
async function withTmp(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'mutrep-'));
  try { await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

test('writeReports writes both files without temp files', () => withTmp(async (root) => {
  const r = res([mut('survived')]);
  const out = await writeReports(root, 'reports/mutation', r, ['json', 'html', 'text']);
  assert.deepEqual(out, [join('reports', 'mutation', 'mutation.json'), join('reports', 'mutation', 'mutation.html')]);
  const json = await readFile(join(root, out[0]), 'utf8');
  assert.ok(json.endsWith('}\n'));
  assert.ok(json.includes('\n  "schemaVersion"'));
  assert.deepEqual(JSON.parse(json), JSON.parse(JSON.stringify(toSchema(r))));
  assert.equal(await readFile(join(root, out[1]), 'utf8'), toHtml(r));
  assert.deepEqual((await readdir(join(root, 'reports', 'mutation'))).sort(), ['mutation.html', 'mutation.json']);
}));

test('writeReports overwrites existing reports', () => withTmp(async (root) => {
  await writeReports(root, 'r', res([]), ['json']);
  await writeReports(root, 'r', res([mut('killed')]), ['json']);
  assert.equal(JSON.parse(await readFile(join(root, 'r', 'mutation.json'), 'utf8')).files['a.mjs'].mutants.length, 1);
  assert.deepEqual(await readdir(join(root, 'r')), ['mutation.json']);
}));

test('writeReports writes only requested reporters', () => withTmp(async (root) => {
  assert.deepEqual(await writeReports(root, 'r', res([]), ['html']), [join('r', 'mutation.html')]);
  assert.deepEqual(await readdir(join(root, 'r')), ['mutation.html']);
  assert.deepEqual(await writeReports(root, 's', res([]), ['text']), []);
}));

test('writeReports refuses absolute and escaping dirs', () => withTmp(async (root) => {
  await assert.rejects(writeReports(root, join(root, 'x'), res([]), ['json']), /must be relative/);
  await assert.rejects(writeReports(root, '../x', res([]), ['json']), /outside root/);
  await assert.rejects(writeReports(root, '..', res([]), ['json']), /outside root/);
  await assert.rejects(writeReports(root, 'a/../../x', res([]), ['json']), /outside root/);
}));

test('writeReports allows names starting with dots', () => withTmp(async (root) => {
  assert.deepEqual(await writeReports(root, '..r', res([]), ['json']), [join('..r', 'mutation.json')]);
}));

test('writeReports refuses a symlinked component', () => withTmp(async (root) => {
  const other = await mkdtemp(join(tmpdir(), 'mutrep-o-'));
  try {
    await mkdir(join(root, 'a'));
    await symlink(other, join(root, 'a', 'link'));
    await assert.rejects(writeReports(root, 'a/link/out', res([]), ['json']), /symlink/);
    await assert.rejects(writeReports(root, 'a/link', res([]), ['json']), /symlink/);
    assert.deepEqual(await readdir(other), []);
  } finally { await rm(other, { recursive: true, force: true }); }
}));

test('writeReports refuses a symlinked target file', () => withTmp(async (root) => {
  await mkdir(join(root, 'r'));
  await writeFile(join(root, 'victim'), 'keep');
  await symlink(join(root, 'victim'), join(root, 'r', 'mutation.html'));
  await assert.rejects(writeReports(root, 'r', res([]), ['json', 'html']), /symlink/);
  assert.equal(await readFile(join(root, 'victim'), 'utf8'), 'keep');
  assert.deepEqual((await readdir(join(root, 'r'))), ['mutation.html']);
}));

test('HTML lists every file with headers and closing tags', () => {
  const r = { thresholds: { high: 80, low: 60 }, files: [
    { path: 'a.mjs', source: 'x', mutants: [mut('killed')] },
    { path: 'b.mjs', source: 'y\nz', mutants: [mut('survived')] },
  ] };
  const html = toHtml(r);
  assert.ok(html.includes('<th>Timeout</th><th>No coverage</th><th>Ignored</th><th>Compile errors</th><th>Total</th></tr></thead><tbody><tr class="good"><td>a.mjs</td>'));
  assert.ok(html.includes('<td>1</td></tr><tr class="danger"><td>b.mjs</td>'));
  assert.ok(html.includes('</tr></tbody></table><section><h2>a.mjs</h2><div><pre>1: x</pre></div></section><section><h2>b.mjs</h2><div class="hl">'));
  assert.ok(html.includes('</ul></div><div><pre>2: z</pre></div></section></body></html>\n'));
  assert.ok(html.endsWith('</section></body></html>\n'));
});

test('writeReports refuses a stale temp file and removes it', () => withTmp(async (root) => {
  await mkdir(join(root, 'r'));
  const tmp = join(root, 'r', `.mutation.json.${process.pid}.tmp`);
  await writeFile(tmp, 'stale');
  await assert.rejects(writeReports(root, 'r', res([]), ['json']), /EEXIST/);
  assert.deepEqual(await readdir(join(root, 'r')), []);
}));
