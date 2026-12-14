// Covers the workflow reader, the workflow search, and the GitHub Actions checks (REQ-094, REQ-095).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForPath } from '../lib/ecosystems.mjs';
import { findLockfiles, walkLockfiles } from '../lib/lockfile-search.mjs';
import { parseWorkflowActions } from '../lib/workflow-actions.mjs';

const SHA = '11bd71901bbe5b1630ceea73d27597364c9af683';

const WORKFLOW = `name: CI
on: [push]
jobs:
  call:
    uses: Octo-Org/shared/.github/workflows/build.yml@main
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup
        uses: "actions/setup-node@${SHA}" # v4.1.1
      - uses: github/codeql-action/init@v3 # pinned by tag
      - uses: ./local-action
      - uses: docker://alpine:3.20
      - uses: actions/checkout@v4
      - run: echo "uses: not/an-action@v1"
`;

describe('REQ-094 Workflow actions', () => {
  const parsed = parseWorkflowActions(WORKFLOW);
  const by = (/** @type {string} */ name) => /** @type {any} */ (parsed.packages.find((p) => p.name === name));

  it('AC-1 gives one record per action or reusable workflow, and none for local or Docker lines', () => {
    assert.deepEqual(parsed.packages.map((p) => `${p.name}@${p.version}`), ['octo-org/shared@main', 'actions/checkout@v4', 'actions/setup-node@v4.1.1', 'github/codeql-action@v3']);
    assert.ok(parsed.packages.every((p) => p.direct && !p.dev && p.depth === 1));
    assert.equal(by('actions/setup-node').resolved, `git+https://github.com/actions/setup-node#${SHA}`);
    assert.equal(by('actions/checkout').resolved, null);
    assert.deepEqual(parsed.rootDependencies, ['octo-org/shared', 'actions/checkout', 'actions/setup-node', 'github/codeql-action']);
    assert.equal(parseWorkflowActions(`steps:\n  - uses: a/b@${SHA}\n`).packages[0].version, SHA);
  });

  it('AC-2 finds workflow files in the root workflows folder only', async () => {
    const paths = ['.github/workflows/ci.yml', '.github/workflows/release.yaml', '.github/workflows/notes.md', '.github/dependabot.yml', 'sub/.github/workflows/x.yml', '.github/workflows/nested/y.yml', 'config.yml'];
    assert.deepEqual(findLockfiles(paths).lockfiles, ['.github/workflows/ci.yml', '.github/workflows/release.yaml']);
    assert.equal(adapterForPath('.github/workflows/ci.yml')?.id, 'actions');
    assert.equal(adapterForPath('package-lock.json')?.id, 'npm');
    assert.equal(adapterForPath('config.yml'), null);
    const dir = await mkdtemp(path.join(tmpdir(), 'wf-'));
    try {
      await mkdir(path.join(dir, '.github', 'workflows'), { recursive: true });
      await writeFile(path.join(dir, '.github', 'workflows', 'ci.yml'), WORKFLOW);
      await writeFile(path.join(dir, 'other.yml'), 'x: 1\n');
      assert.deepEqual((await walkLockfiles(dir)).lockfiles, ['.github/workflows/ci.yml']);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('AC-3 refuses a uses line with no ref, and quotes no input', () => {
    assert.throws(() => parseWorkflowActions('steps:\n  - uses: secret-org/action\n'), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseWorkflowActions('steps:\n  - uses: bad name/x@v1\n'), LockfileError);
    assert.deepEqual(parseWorkflowActions('name: empty\n').packages, []);
  });

  it('routes a workflow file to the actions adapter', () => {
    const adapter = /** @type {any} */ (adapterForPath('.github/workflows/ci.yml'));
    assert.equal(adapter.manifestFor('ci.yml', ''), null);
    const result = adapter.parse(WORKFLOW, { name: 'ci.yml' });
    assert.ok(result.packages.every((/** @type {any} */ p) => p.ecosystem === 'actions'));
  });
});

describe('REQ-095 Action checks', async () => {
  const { createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient, keyOf } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');
  const { integrityMissing } = await import('../lib/score.mjs');

  it('AC-1 queries with no version and keeps advisories whose range holds the version', async () => {
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'tj-actions/changed-files', version: 'v44', ecosystem: 'actions' })]);
    assert.deepEqual(bodies[0].queries[0], { package: { name: 'tj-actions/changed-files', ecosystem: 'GitHub Actions' } });

    const pkg = /** @type {any} */ ({ name: 'tj-actions/changed-files', version: 'v44', ecosystem: 'actions' });
    const affected = (/** @type {string} */ fixed) => [{ package: { ecosystem: 'GitHub Actions', name: 'tj-actions/changed-files' }, ranges: [{ type: 'ECOSYSTEM', events: [{ introduced: '0' }, { fixed }] }] }];
    const records = new Map([
      ['GHSA-new', { id: 'GHSA-new', affected: affected('46.0.1') }],
      ['GHSA-old', { id: 'GHSA-old', affected: affected('10.0.0') }],
    ]);
    const client = { lookup: async () => new Map([[keyOf(pkg), ['GHSA-new', 'GHSA-old']]]), getVuln: async (/** @type {string} */ id) => records.get(id) };
    const check = createKnownVulnerabilityCheck({ client: /** @type {any} */ (client), epss: /** @type {any} */ ({ lookup: async () => new Map() }), kev: /** @type {any} */ ({ load: async () => new Set() }) });
    assert.ok(check.ecosystems?.includes('actions'));
    /** @type {any} */
    const context = {};
    await check.prepare([pkg], context);
    const ids = check.run(pkg, context).filter((f) => f.severity !== 'info').map((f) => /** @type {any} */ (f).advisoryId ?? f.reason);
    assert.equal(ids.length, 1);
    assert.match(String(ids[0]), /GHSA-new/);
  });

  it('AC-2 warns on a tag pin and gives a commit pin an info finding', () => {
    const tag = integrityMissing.run(/** @type {any} */ ({ name: 'actions/checkout', version: 'v4', ecosystem: 'actions', integrity: null, resolved: null }));
    assert.equal(tag[0]?.severity, 'warn');
    assert.equal(tag[0]?.points, 20);
    assert.match(String(tag[0]?.reason), /not a commit/);
    const commit = integrityMissing.run(/** @type {any} */ ({ name: 'actions/checkout', version: 'v4.1.1', ecosystem: 'actions', integrity: null, resolved: `git+https://github.com/actions/checkout#${SHA}` }));
    assert.equal(commit[0]?.severity, 'info');
  });

  it('AC-3 writes pkg:githubactions URLs', () => {
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'actions/checkout', version: 'v4', ecosystem: 'actions', integrity: null, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:githubactions/actions/checkout@v4');
  });
});
