// REGRESSION-CANDIDATE: covers the scan report shape, Markdown escaping, and the atomic write, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { buildReport, renderMarkdown, writeReport } from '../lib/report.mjs';

const generatedAt = '2026-12-12T02:30:00.123Z';
const tool = { name: 'dependency-check', version: '0.1.0' };

const integrityFinding = {
  checkId: 'integrity-missing',
  severity: 'warn',
  points: 20,
  reason: 'lockfile entry has no integrity hash',
};

function sampleRepos() {
  return [
    {
      fullName: 'acme/web',
      archived: false,
      status: 'scanned',
      packages: [
        { name: 'left-pad', version: '1.3.0', direct: true, dev: false, depth: 1, score: 0, decision: 'allow', findings: [] },
        { name: 'is-odd', version: '3.0.1', direct: false, dev: true, depth: 2, score: 20, decision: 'warn', findings: [integrityFinding] },
        {
          name: 'evil-pkg',
          version: '0.0.1',
          direct: true,
          dev: false,
          depth: 1,
          score: 0,
          decision: 'block',
          findings: [{ checkId: 'known-malicious', severity: 'block', points: 0, reason: 'listed as malicious' }],
        },
      ],
    },
    { fullName: 'acme/old', archived: true, status: 'skipped', reason: 'no package-lock.json', packages: [] },
  ];
}

describe('req-003-decision-and-audit: buildReport', () => {
  it('AC-3: lists both repos, the skip reason, and every finding with its check id and reason', () => {
    const report = buildReport({ repos: sampleRepos(), warnThreshold: 20, generatedAt, tool });

    assert.equal(report.schemaVersion, 1);
    assert.equal(report.generatedAt, generatedAt);
    assert.deepEqual(report.tool, tool);
    assert.deepEqual(report.policy, { warnThreshold: 20 });
    assert.deepEqual(report.summary, { repos: 2, scanned: 1, skipped: 1, allow: 1, warn: 1, block: 1 });
    assert.deepEqual(Object.keys(report), ['schemaVersion', 'generatedAt', 'tool', 'policy', 'summary', 'repos']);

    assert.deepEqual(report.repos.map((r) => r.fullName), ['acme/web', 'acme/old']);
    const [scanned, skipped] = report.repos;
    assert.equal(skipped.status, 'skipped');
    assert.equal(skipped.reason, 'no package-lock.json');
    assert.equal(Object.hasOwn(scanned, 'reason'), false);

    const findings = scanned.packages.flatMap((p) => p.findings);
    assert.deepEqual(
      findings.map((f) => [f.checkId, f.reason]),
      [
        ['integrity-missing', 'lockfile entry has no integrity hash'],
        ['known-malicious', 'listed as malicious'],
      ],
    );
    assert.deepEqual(scanned.packages[1], sampleRepos()[0].packages[1]);
  });

  it('omits reason on a scanned repo even when the input carries one', () => {
    const repos = [{ fullName: 'acme/api', archived: false, status: 'scanned', reason: 'stray', packages: [] }];
    const report = buildReport({ repos, warnThreshold: 20, generatedAt, tool });
    assert.equal(Object.hasOwn(report.repos[0], 'reason'), false);
  });
});

describe('req-003-decision-and-audit: renderMarkdown', () => {
  it('shows the summary, each repo status, the skip reason, and only non-allow package entries', () => {
    const markdown = renderMarkdown(buildReport({ repos: sampleRepos(), warnThreshold: 20, generatedAt, tool }));

    assert.match(markdown, /^# /);
    assert.match(markdown, /Allow: 1/);
    assert.match(markdown, /Warn: 1/);
    assert.match(markdown, /Block: 1/);
    assert.match(markdown, /## acme\/web/);
    assert.match(markdown, /## acme\/old/);
    assert.match(markdown, /skipped/);
    assert.match(markdown, /no package-lock\.json/);
    assert.match(markdown, /\| is-odd \| 3\.0\.1 \| 20 \| warn \|.*integrity-missing.*lockfile entry has no integrity hash/);
    assert.match(markdown, /\| evil-pkg \| 0\.0\.1 \| 0 \| block \|.*known-malicious.*listed as malicious/);
    assert.doesNotMatch(markdown, /left-pad/);
  });

  it('escapes pipe and backtick characters in untrusted values', () => {
    const repos = [
      {
        fullName: 'acme/we|rd`repo',
        archived: false,
        status: 'scanned',
        packages: [
          {
            name: 'bad|name`',
            version: '1.0.0|`x',
            direct: true,
            dev: false,
            depth: 1,
            score: 20,
            decision: 'warn',
            findings: [{ checkId: 'odd|check', severity: 'warn', points: 20, reason: 'has | and ` inside' }],
          },
        ],
      },
      { fullName: 'acme/skip|me', archived: false, status: 'skipped', reason: 'bad `lockfile` | here', packages: [] },
    ];
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));

    assert.match(markdown, /acme\/we\\\|rd\\`repo/);
    assert.match(markdown, /bad\\\|name\\`/);
    assert.match(markdown, /1\.0\.0\\\|\\`x/);
    assert.match(markdown, /odd\\\|check/);
    assert.match(markdown, /has \\\| and \\` inside/);
    assert.match(markdown, /acme\/skip\\\|me/);
    assert.match(markdown, /bad \\`lockfile\\` \\\| here/);
    // No backtick in the text stays unescaped.
    assert.doesNotMatch(markdown, /(^|[^\\])`/m);
  });
});

describe('req-003-decision-and-audit: writeReport', () => {
  it('writes the JSON and Markdown files through a temporary file and a rename', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'req-003-report-'));
    try {
      const outDir = path.join(root, 'nested', 'reports');
      const report = buildReport({ repos: sampleRepos(), warnThreshold: 20, generatedAt, tool });
      const { jsonPath, mdPath } = await writeReport(report, outDir);

      assert.equal(jsonPath, path.join(outDir, 'scan-2026-12-12T02-30-00-123Z.json'));
      assert.equal(mdPath, path.join(outDir, 'scan-2026-12-12T02-30-00-123Z.md'));
      assert.equal(await fs.readFile(jsonPath, 'utf8'), `${JSON.stringify(report, null, 2)}\n`);
      assert.equal(await fs.readFile(mdPath, 'utf8'), renderMarkdown(report));
      assert.deepEqual((await fs.readdir(outDir)).sort(), [
        'scan-2026-12-12T02-30-00-123Z.json',
        'scan-2026-12-12T02-30-00-123Z.md',
      ]);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });
});

describe('req-003-decision-and-audit: Markdown backslash and newline', () => {
  it('keeps a value with a backslash and a newline inside one line', () => {
    const repos = [{ fullName: 'acme/a', archived: false, status: 'skipped', reason: 'x\\|y\nz', packages: [] }];
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));
    assert.ok(markdown.includes('x\\\\\\|y z'), markdown);
  });
});

describe('req-003-decision-and-audit: Markdown HTML', () => {
  it('escapes angle brackets and ampersands in untrusted values', () => {
    const repos = [{ fullName: 'acme/a', archived: false, status: 'skipped', reason: 'entry <img src=x onerror=alert(1)> & more', packages: [] }];
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));
    assert.ok(!markdown.includes('<img'), markdown);
    assert.ok(markdown.includes('&lt;img src=x onerror=alert(1)&gt; &amp; more'), markdown);
  });
});
