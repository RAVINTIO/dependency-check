// Covers Maven resolution in GitHub mode from the repo archive (REQ-117, REQ-118).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { access, mkdtemp, readFile, readdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { createRepoArchiveClient } from '../lib/repo-archive.mjs';
import { MAVEN_OFF, runScan } from '../lib/scan.mjs';
import { fakeGitHub, packTarball } from './fixtures/cli/fake-github.mjs';

const TOKEN = 'ghp_fake-token-for-maven-tests';
const API_BASE = 'https://api.example.test';
const POM = '<project><modelVersion>4.0.0</modelVersion></project>';
const TREE = `org.example:app:jar:1.0
+- org.apache.logging.log4j:log4j-core:jar:2.14.1:compile
\\- junit:junit:jar:4.12:test
`;

/** @param {string} file */
const exists = (file) => access(file).then(() => true, () => false);

describe('REQ-118 Safe extract', () => {
  it('AC-1 writes each file under the target folder', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'extract-'));
    const { fetch } = fakeGitHub({ 'o/r': null }, { archives: { 'o/r': packTarball({ 'pom.xml': POM, 'core/pom.xml': 'x' }) } });
    const result = await createRepoArchiveClient({ fetch, apiBase: API_BASE, token: TOKEN }).extract('o', 'r', dir);
    assert.deepEqual(result, { ok: true });
    assert.equal(await readFile(path.join(dir, 'pom.xml'), 'utf8'), POM);
    assert.equal(await readFile(path.join(dir, 'core/pom.xml'), 'utf8'), 'x');
  });

  it('AC-2 refuses an entry that leaves the folder', async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), 'extract-'));
    const dir = path.join(root, 'inner');
    const { fetch } = fakeGitHub({ 'o/r': null }, { archives: { 'o/r': packTarball({ 'a.txt': 'a', '../evil.txt': 'x' }) } });
    const result = await createRepoArchiveClient({ fetch, apiBase: API_BASE, token: TOKEN }).extract('o', 'r', dir);
    assert.deepEqual(result, { ok: false, reason: 'archive holds a path outside its folder' });
    assert.equal(await exists(path.join(root, 'evil.txt')), false);
  });

  it('AC-3 removes the scratch folder, and a failed fetch skips the pom with its cause', async () => {
    /** @type {string[]} */
    const folders = [];
    const resolveMaven = async (/** @type {string} */ folder) => {
      folders.push(folder);
      return { text: TREE };
    };
    const { fetch } = fakeGitHub({ 'acme/java': { 'pom.xml': POM } }, { archives: { 'acme/java': packTarball({ 'pom.xml': POM }) } });
    await runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: [], imports: false, resolveMaven });
    assert.equal(folders.length, 1);
    assert.equal(await exists(folders[0] ?? ''), false);
    const broken = fakeGitHub({ 'acme/java': { 'pom.xml': POM } });
    const report = await runScan({ token: TOKEN, fetch: broken.fetch, apiBase: API_BASE, checks: [], imports: false, resolveMaven });
    assert.match(String(report.repos[0]?.lockfiles[0]?.reason), /^repo archive not read: /);
  });
});

describe('REQ-117 Archive resolve', () => {
  it('AC-1 resolves a GitHub-mode pom in the extracted folder', async () => {
    /** @type {string[][]} */
    const seen = [];
    const resolveMaven = async (/** @type {string} */ folder) => {
      seen.push(await readdir(folder));
      return { text: TREE };
    };
    const { fetch } = fakeGitHub({ 'acme/java': { 'pom.xml': POM } }, { archives: { 'acme/java': packTarball({ 'pom.xml': POM, 'src/A.java': 'class A {}' }) } });
    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: [], imports: false, resolveMaven });
    assert.deepEqual(seen, [['pom.xml', 'src']]);
    assert.deepEqual(report.repos[0]?.packages.map((p) => `${p.name}@${p.version}`).sort(), ['junit:junit@4.12', 'org.apache.logging.log4j:log4j-core@2.14.1']);
  });

  it('AC-2 fetches the archive once for two root poms', async () => {
    const resolveMaven = async () => ({ text: TREE });
    const files = { 'a/pom.xml': POM, 'b/pom.xml': POM };
    const { fetch, calls } = fakeGitHub({ 'acme/java': files }, { archives: { 'acme/java': packTarball(files) } });
    await runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: [], imports: false, resolveMaven });
    assert.equal(calls.filter((call) => call.url.pathname.endsWith('/tarball')).length, 1);
  });

  it('AC-3 skips a GitHub-mode pom with the --maven reason when the flag is off', async () => {
    const { fetch } = fakeGitHub({ 'acme/java': { 'pom.xml': POM } });
    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: [], imports: false });
    assert.equal(report.repos[0]?.lockfiles[0]?.reason, MAVEN_OFF);
  });
});
