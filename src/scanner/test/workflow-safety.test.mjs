import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const WORKFLOWS = join(ROOT, '.github/workflows');

/**
 * Gives each `run:` script in a workflow, with its first line number.
 * A block script (`run: |`) runs until a line indented no deeper than the `run:` key.
 * @param {string} text
 */
function runScripts(text) {
  const lines = text.split('\n');
  const scripts = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^(\s*)(?:- )?run:\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    const indent = m[1].length;
    if (!/^[|>][-+]?\s*$/.test(m[2])) { scripts.push({ line: i + 1, body: m[2] }); continue; }
    const body = [];
    let j = i + 1;
    for (; j < lines.length; j++) {
      const l = lines[j];
      if (l.trim() !== '' && l.length - l.trimStart().length <= indent) break;
      body.push(l);
    }
    scripts.push({ line: i + 1, body: body.join('\n') });
    i = j - 1;
  }
  return scripts;
}

test('runScripts reads inline and block scripts by indent', () => {
  const yml = 'steps:\n  - run: echo ${{ a }}\n  - name: x\n    run: |\n      one\n      two ${{ b }}\n    env:\n      X: 1\n';
  assert.deepStrictEqual(runScripts(yml), [
    { line: 2, body: 'echo ${{ a }}' },
    { line: 4, body: '      one\n      two ${{ b }}' },
  ]);
});

test('no run script in any workflow holds a ${{ }} expression', async () => {
  const offenders = [];
  for (const name of (await readdir(WORKFLOWS)).filter((n) => /\.ya?ml$/.test(n))) {
    for (const s of runScripts(await readFile(join(WORKFLOWS, name), 'utf8'))) {
      if (s.body.includes('${{')) offenders.push(`${name}:${s.line}`);
    }
  }
  assert.deepStrictEqual(offenders, []);
});

test('Dependabot checks GitHub Actions updates each week', async () => {
  const text = await readFile(join(ROOT, '.github/dependabot.yml'), 'utf8');
  assert.match(text, /^version: 2$/m);
  assert.match(text, /package-ecosystem: "github-actions"\n\s+directory: "\/"\n\s+schedule:\n\s+interval: "weekly"/);
});
