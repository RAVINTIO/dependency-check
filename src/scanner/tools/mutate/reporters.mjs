// Report writers for the mutation runner: mutation-testing-report-schema v2 JSON and a static HTML page.
import { lstat, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

/** @typedef {{ line: number, column: number }} Pos */
/** @typedef {{ id: string, mutator: string, replacement: string, start: Pos, end: Pos, outcome: 'killed'|'survived'|'timedOut'|'invalid'|'noCoverage'|'ignored', coveredBy: string[], killedBy: string[], reason?: string }} Mutant */
/** @typedef {{ thresholds: { high: number, low: number, break?: number | null }, files: Array<{ path: string, source: string, mutants: Mutant[] }> }} Result */

const STATUS = Object.freeze({
  killed: 'Killed', survived: 'Survived', timedOut: 'Timeout',
  invalid: 'CompileError', noCoverage: 'NoCoverage', ignored: 'Ignored',
});

/**
 * Convert a runner result to schema version 2.
 * @param {Result} result
 */
export function toSchema(result) {
  const files = Object.create(null);
  for (const f of result.files) {
    files[f.path] = {
      language: 'javascript',
      source: f.source,
      mutants: f.mutants.map((m) => {
        /** @type {Record<string, unknown>} */
        const out = {
          id: m.id,
          mutatorName: m.mutator,
          replacement: m.replacement,
          location: {
            start: { line: m.start.line, column: m.start.column },
            end: { line: m.end.line, column: m.end.column },
          },
          status: STATUS[m.outcome],
        };
        if (m.outcome === 'ignored' && m.reason) out.statusReason = m.reason;
        if (m.coveredBy.length) out.coveredBy = [...m.coveredBy];
        if (m.killedBy.length) out.killedBy = [...m.killedBy];
        return out;
      }),
    };
  }
  return {
    schemaVersion: '2',
    thresholds: { high: result.thresholds.high, low: result.thresholds.low },
    files,
  };
}

/**
 * Count statuses over schema files.
 * @param {Record<string, { mutants: Array<{ status: string }> }>} files
 */
function countAll(files) {
  /** @type {Record<string, number>} */
  const c = { Killed: 0, Survived: 0, Timeout: 0, NoCoverage: 0, Ignored: 0, CompileError: 0, total: 0 };
  for (const f of Object.values(files)) {
    for (const m of f.mutants) { c[m.status]++; c.total++; }
  }
  return c;
}

/**
 * Stryker mutation score with one decimal.
 * @param {Record<string, { mutants: Array<{ status: string }> }>} files
 */
export function scoreOf(files) {
  const c = countAll(files);
  const valid = c.total - c.CompileError - c.Ignored;
  if (valid === 0) return 100;
  return Math.round(((c.Killed + c.Timeout) / valid) * 1000) / 10;
}

/**
 * Escape text for HTML content and attributes.
 * @param {unknown} value
 */
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

/**
 * Pick a colour class for a score.
 * @param {number} score
 * @param {{ high: number, low: number }} t
 */
export function levelOf(score, t) {
  if (score >= t.high) return 'good';
  if (score >= t.low) return 'warning';
  return 'danger';
}

const CSS = 'body{font-family:sans-serif;margin:1em}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:2px 6px}'
  + '.good{background:#cfc}.warning{background:#ffc}.danger{background:#fcc}pre{margin:0}.hl{background:#fdd}ul{margin:0}';

/**
 * Render a self-contained HTML report.
 * @param {Result} result
 */
export function toHtml(result) {
  const schema = toSchema(result);
  const e = escapeHtml;
  const rows = [];
  const sections = [];
  for (const [path, file] of Object.entries(schema.files)) {
    const one = { [path]: file };
    const c = countAll(one);
    const score = scoreOf(one);
    rows.push(`<tr class="${e(levelOf(score, schema.thresholds))}"><td>${e(path)}</td><td>${e(score)}</td>`
      + [c.Killed, c.Survived, c.Timeout, c.NoCoverage, c.Ignored, c.CompileError, c.total].map((n) => `<td>${e(n)}</td>`).join('')
      + '</tr>');
    /** @type {Map<number, Array<Record<string, any>>>} */
    const byLine = new Map();
    for (const m of file.mutants) {
      if (m.status !== 'Survived' && m.status !== 'NoCoverage') continue;
      const line = /** @type {any} */ (m.location).start.line;
      const list = byLine.get(line) ?? [];
      list.push(m);
      byLine.set(line, list);
    }
    const lines = file.source.split('\n').map((/** @type {string} */ text, /** @type {number} */ i) => {
      const hits = byLine.get(i + 1);
      const code = `<pre>${e(i + 1)}: ${e(text)}</pre>`;
      if (!hits) return `<div>${code}</div>`;
      const items = hits.map((m) => `<li>${e(m.mutatorName)}: original -&gt; ${e(m.replacement)} (${e(m.status)})</li>`).join('');
      return `<div class="hl">${code}<ul>${items}</ul></div>`;
    });
    sections.push(`<section><h2>${e(path)}</h2>${lines.join('')}</section>`);
  }
  return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">'
    + `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">`
    + `<title>Mutation report</title><style>${CSS}</style></head><body><h1>Mutation report</h1>`
    + '<table><thead><tr><th>File</th><th>Score</th><th>Killed</th><th>Survived</th><th>Timeout</th>'
    + '<th>No coverage</th><th>Ignored</th><th>Compile errors</th><th>Total</th></tr></thead><tbody>'
    + rows.join('') + '</tbody></table>' + sections.join('') + '</body></html>\n';
}

/**
 * Throw when a path exists and is a symlink.
 * @param {string} p
 */
async function refuseSymlink(p) {
  let st;
  try { st = await lstat(p); } catch (err) {
    if (/** @type {NodeJS.ErrnoException} */ (err).code === 'ENOENT') return;
    throw err;
  }
  if (st.isSymbolicLink()) throw new Error(`refusing to write through symlink: ${p}`);
}

/**
 * Write the requested reports under root.
 * @param {string} root
 * @param {string} reportDir
 * @param {Result} result
 * @param {string[]} reporters
 * @returns {Promise<string[]>}
 */
export async function writeReports(root, reportDir, result, reporters) {
  if (isAbsolute(reportDir)) throw new Error(`report dir must be relative: ${reportDir}`);
  const base = resolve(root);
  const dir = resolve(base, reportDir);
  const rel = relative(base, dir);
  if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) {
    throw new Error(`report dir resolves outside root: ${reportDir}`);
  }
  let cur = base;
  for (const part of rel.split(sep).filter(Boolean)) {
    cur = join(cur, part);
    await refuseSymlink(cur);
  }
  /** @type {Array<[string, () => string]>} */
  const jobs = [];
  if (reporters.includes('json')) jobs.push(['mutation.json', () => JSON.stringify(toSchema(result), null, 2) + '\n']);
  if (reporters.includes('html')) jobs.push(['mutation.html', () => toHtml(result)]);
  for (const [name] of jobs) await refuseSymlink(join(dir, name));
  await mkdir(dir, { recursive: true });
  const written = [];
  for (const [name, render] of jobs) {
    const target = join(dir, name);
    const tmp = join(dir, `.${name}.${process.pid}.tmp`);
    try {
      await writeFile(tmp, render(), { flag: 'wx' });
      await rename(tmp, target);
    } catch (err) {
      await rm(tmp, { force: true });
      throw err;
    }
    written.push(relative(base, target));
  }
  return written;
}
