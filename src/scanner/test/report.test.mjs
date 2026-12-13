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
    { fullName: 'acme/old', archived: true, status: 'skipped', reason: 'no lockfile', lockfiles: [], packages: [] },
  ];
}

describe('req-003-decision-and-audit: buildReport', () => {
  it('AC-3: lists both repos, the skip reason, and every finding with its check id and reason', () => {
    const report = buildReport({ repos: sampleRepos(), warnThreshold: 20, generatedAt, tool });

    assert.equal(report.schemaVersion, 1);
    assert.equal(report.generatedAt, generatedAt);
    assert.deepEqual(report.tool, tool);
    assert.deepEqual(report.policy, { warnThreshold: 20 });
    assert.deepEqual(report.summary, { repos: 2, scanned: 1, skipped: 1, allow: 1, warn: 1, block: 1, unreadLockfiles: 0 });
    assert.deepEqual(Object.keys(report), ['schemaVersion', 'generatedAt', 'tool', 'policy', 'summary', 'repos']);

    assert.deepEqual(report.repos.map((r) => r.fullName), ['acme/web', 'acme/old']);
    const [scanned, skipped] = report.repos;
    assert.equal(skipped.status, 'skipped');
    assert.equal(skipped.reason, 'no lockfile');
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
    assert.match(markdown, /no lockfile/);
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

describe('req-019-report-writer: round 4 fixes', () => {
  const tempRoot = () => fs.mkdtemp(path.join(os.tmpdir(), 'req-019-report-'));
  const sampleReport = (at = generatedAt) => buildReport({ repos: sampleRepos(), warnThreshold: 20, generatedAt: at, tool });

  it('R-1 never follows a link planted at the old temporary names', async () => {
    const root = await tempRoot();
    try {
      const outDir = path.join(root, 'out');
      await fs.mkdir(outDir);
      const victim = path.join(root, 'victim.txt');
      await fs.writeFile(victim, 'keep');
      for (const ext of ['json', 'md']) {
        await fs.symlink(victim, path.join(outDir, `scan-2026-12-12T02-30-00-123Z.${ext}.tmp`));
      }
      const { jsonPath, mdPath } = await writeReport(sampleReport(), outDir);
      assert.equal(await fs.readFile(victim, 'utf8'), 'keep');
      assert.ok(!(await fs.lstat(jsonPath)).isSymbolicLink());
      assert.ok(!(await fs.lstat(mdPath)).isSymbolicLink());
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('R-5 writes both files with mode 0600', async () => {
    const root = await tempRoot();
    try {
      const { jsonPath, mdPath } = await writeReport(sampleReport(), root);
      assert.equal((await fs.stat(jsonPath)).mode & 0o777, 0o600);
      assert.equal((await fs.stat(mdPath)).mode & 0o777, 0o600);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('R-3 gives a second report with the same time the -1 stem', async () => {
    const root = await tempRoot();
    try {
      const first = await writeReport(sampleReport(), root);
      const second = await writeReport(sampleReport(), root);
      assert.equal(path.basename(second.jsonPath), 'scan-2026-12-12T02-30-00-123Z-1.json');
      assert.equal(path.basename(second.mdPath), 'scan-2026-12-12T02-30-00-123Z-1.md');
      assert.ok(await fs.stat(first.jsonPath));
      assert.equal((await fs.readdir(root)).length, 4);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('R-3 keeps one stem for a pair when only the Markdown name exists', async () => {
    const root = await tempRoot();
    try {
      await fs.writeFile(path.join(root, 'scan-2026-12-12T02-30-00-123Z.md'), 'old');
      const { jsonPath, mdPath } = await writeReport(sampleReport(), root);
      assert.equal(path.basename(jsonPath), 'scan-2026-12-12T02-30-00-123Z-1.json');
      assert.equal(path.basename(mdPath), 'scan-2026-12-12T02-30-00-123Z-1.md');
      assert.equal(await fs.readFile(path.join(root, 'scan-2026-12-12T02-30-00-123Z.md'), 'utf8'), 'old');
      assert.deepEqual((await fs.readdir(root)).sort(), [
        'scan-2026-12-12T02-30-00-123Z-1.json',
        'scan-2026-12-12T02-30-00-123Z-1.md',
        'scan-2026-12-12T02-30-00-123Z.md',
      ]);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('R-3 writes every pair when 6 writes share one time', async () => {
    const root = await tempRoot();
    try {
      const results = await Promise.all(Array.from({ length: 6 }, () => writeReport(sampleReport(), root)));
      const stems = new Set(results.map((r) => path.basename(r.jsonPath, '.json')));
      assert.equal(stems.size, 6);
      for (const r of results) assert.equal(path.basename(r.mdPath, '.md'), path.basename(r.jsonPath, '.json'));
      assert.equal((await fs.readdir(root)).length, 12);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('R-4 leaves no new file when the Markdown write fails', async () => {
    const root = await tempRoot();
    try {
      const failingFs = {
        ...fs,
        link: async (from, to) => {
          if (to.endsWith('.md')) throw Object.assign(new Error('disk full'), { code: 'ENOSPC' });
          return fs.link(from, to);
        },
      };
      await assert.rejects(writeReport(sampleReport(), root, { fs: failingFs }), /disk full/);
      assert.deepEqual(await fs.readdir(root), []);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('R-2 escapes link syntax and control characters, and cuts long values', () => {
    const esc = String.fromCharCode(27);
    const nul = String.fromCharCode(0);
    const repos = sampleRepos();
    const pkg = repos[0].packages[0];
    pkg.name = '![x](http://evil.example/p.png) *b* _i_ ~s~';
    pkg.version = `1.0.0${esc}[31m${nul}${'9'.repeat(400)}`;
    pkg.decision = 'warn';
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));
    const row = markdown.split('\n').find((line) => line.includes('evil.example'));
    assert.ok(row, markdown);
    assert.ok(!/(^|[^\\])!\[/.test(row), row);
    assert.ok(!/(^|[^\\])\]\(/.test(row), row);
    assert.ok(row.includes('\\*b\\* \\_i\\_ \\~s\\~'), row);
    assert.ok(!/[\u0000-\u001f\u007f-\u009f]/.test(row), JSON.stringify(row));
    assert.ok(row.includes('1.0.0?\\[31m?'), row);
    assert.ok(row.includes('9'.repeat(280)) && !row.includes('9'.repeat(300)), row.length);
    assert.ok(row.includes('...'), row);
  });
});

describe('req-019-report-writer: regression', () => {
  it('keeps a repo name with CR and LF on one heading line', () => {
    const repos = [{ fullName: 'acme/a\r\n# injected\rx', archived: false, status: 'scanned', packages: [] }];
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));
    assert.ok(!markdown.split('\n').includes('# injected'), markdown);
    assert.ok(markdown.includes('## acme/a # injected x'), markdown);
  });

  it('gives zero counts for an empty scan', () => {
    const report = buildReport({ repos: [], warnThreshold: 20, generatedAt, tool });
    assert.deepEqual(report.summary, { repos: 0, scanned: 0, skipped: 0, allow: 0, warn: 0, block: 0, unreadLockfiles: 0 });
    assert.ok(renderMarkdown(report).length > 0);
  });

  it('counts skipped repos with no decisions, and drops extra fields', () => {
    const repos = sampleRepos();
    repos[1].extra = 'TOKEN';
    const report = buildReport({ repos, warnThreshold: 20, generatedAt, tool });
    assert.equal(report.summary.repos, report.summary.scanned + report.summary.skipped);
    assert.equal(report.summary.allow + report.summary.warn + report.summary.block, 3);
    assert.ok(!JSON.stringify(report).includes('TOKEN'));
  });

  it('fails when the output path is a file', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'req-019-report-'));
    try {
      const file = path.join(root, 'file');
      await fs.writeFile(file, 'x');
      await assert.rejects(
        writeReport(buildReport({ repos: [], warnThreshold: 20, generatedAt, tool }), file),
        { code: 'EEXIST' },
      );
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });
});

describe('req-019-report-writer: improve cycle 1 fixes', () => {
  const tempRoot = () => fs.mkdtemp(path.join(os.tmpdir(), 'req-019-report-'));
  const sampleReport = () => buildReport({ repos: sampleRepos(), warnThreshold: 20, generatedAt, tool });

  it('opens each temporary file with exclusive create and mode 0600', async () => {
    const root = await tempRoot();
    try {
      const opens = [];
      const spyFs = { ...fs, open: (file, flags, mode) => { opens.push([flags, mode]); return fs.open(file, flags, mode); } };
      await writeReport(sampleReport(), root, { fs: spyFs });
      assert.deepEqual(opens, [['wx', 0o600], ['wx', 0o600]]);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('keeps the first error and tries to remove every temporary file', async () => {
    const root = await tempRoot();
    try {
      const removed = [];
      const failingFs = {
        ...fs,
        link: async () => { throw Object.assign(new Error('no links'), { code: 'EPERM' }); },
        rm: async (file, options) => { removed.push(file); await fs.rm(file, options); throw Object.assign(new Error('busy'), { code: 'EBUSY' }); },
      };
      await assert.rejects(writeReport(sampleReport(), root, { fs: failingFs }), { code: 'EPERM' });
      assert.equal(removed.length, 2);
      assert.deepEqual(await fs.readdir(root), []);
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('returns both paths when a temporary file cleanup fails after the links', async () => {
    const root = await tempRoot();
    try {
      const failingFs = { ...fs, rm: async () => { throw Object.assign(new Error('denied'), { code: 'EACCES' }); } };
      const { jsonPath, mdPath } = await writeReport(sampleReport(), root, { fs: failingFs });
      assert.ok(await fs.stat(jsonPath));
      assert.ok(await fs.stat(mdPath));
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('shows bidi and zero-width characters as ?', () => {
    const repos = sampleRepos();
    repos[0].packages[1].name = `a${String.fromCharCode(0x202e)}b${String.fromCharCode(0x200b)}c${String.fromCharCode(0x2028)}d${String.fromCharCode(0xfeff)}e`;
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));
    assert.ok(markdown.includes('| a?b?c d?e |'), markdown);
  });
});

describe('req-024-hidden-characters: round 5 fixes', () => {
  const ch = (code) => String.fromCodePoint(code);
  const rowFor = (name) => {
    const repos = sampleRepos();
    repos[0].packages[1].name = name;
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));
    return markdown.split('\n').find((line) => line.startsWith('| a'));
  };

  it('AC-1 shows bidi, invisible, soft hyphen, and tag characters as ?', () => {
    const row = rowFor(`a${ch(0x061c)}b${ch(0x00ad)}c${ch(0x2060)}d${ch(0xe0041)}e${ch(0xfeff)}f${ch(0x180e)}g${ch(0xfff9)}h`);
    assert.ok(row.includes('| a?b?c?d?e?f?g?h |'), JSON.stringify(row));
  });

  it('AC-2 turns U+2028 and U+2029 into spaces', () => {
    const row = rowFor(`a${ch(0x2028)}b${ch(0x2029)}c`);
    assert.ok(row.includes('| a b c |'), JSON.stringify(row));
  });
});

describe('req-024-hidden-characters: improve cycle 1 fixes', () => {
  it('shows every format, filler, and selector character as ?', () => {
    const codes = [0x0600, 0x06dd, 0x110bd, 0x13430, 0x1bca0, 0x1d173, 0x034f, 0x115f, 0x3164, 0x180b, 0xfe0f, 0xe0100, 0x2800];
    const repos = sampleRepos();
    repos[0].packages[1].name = `a${codes.map((c) => String.fromCodePoint(c)).join('')}b`;
    const markdown = renderMarkdown(buildReport({ repos, warnThreshold: 20, generatedAt, tool }));
    assert.ok(markdown.includes(`| a${'?'.repeat(codes.length)}b |`), markdown);
  });
});
