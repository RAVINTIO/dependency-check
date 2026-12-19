// Covers PyPI identity and age findings in the registry-identity check (REQ-152, REQ-153).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { pypiIdentityFindings, pypiSkipReason } from '../lib/checks/registry-identity.mjs';

const NOW_MS = Date.parse('2026-12-19T00:00:00Z');
const daysAgo = (days) => new Date(NOW_MS - days * 86400000).toISOString();
const file = (days) => ({ upload_time_iso_8601: daysAgo(days) });
const pkg = (version = '1.0.0', resolved = null) => ({ name: 'demo', version, ecosystem: 'pypi', resolved, integrity: null });
const project = (releases) => ({ found: true, releases });

describe('pypiIdentityFindings (REQ-152)', () => {
  it('blocks a project that PyPI answers 404 for', () => {
    assert.deepEqual(pypiIdentityFindings(pkg(), { found: false }, NOW_MS), [
      { checkId: 'registry-identity', severity: 'block', points: 80, reason: 'package not found on PyPI' },
    ]);
  });

  it('blocks a version missing from releases', () => {
    const [f] = pypiIdentityFindings(pkg('2.0.0'), project({ '1.0.0': [file(400)] }), NOW_MS);
    assert.equal(f.severity, 'block');
    assert.equal(f.points, 80);
    assert.equal(f.reason, 'version 2.0.0 not found on PyPI');
  });

  it('blocks a version listed with no files', () => {
    const [f] = pypiIdentityFindings(pkg(), project({ '1.0.0': [], '0.9.0': [file(400)] }), NOW_MS);
    assert.equal(f.reason, 'version 1.0.0 not found on PyPI');
  });

  it('matches a version by its PEP 440 normal form', () => {
    assert.deepEqual(pypiIdentityFindings(pkg('V1.0.0'), project({ '1.0.0': [file(400)] }), NOW_MS), []);
  });
});

describe('pypiIdentityFindings age (REQ-153)', () => {
  it('warns on a version under 7 days old', () => {
    const findings = pypiIdentityFindings(pkg(), project({ '0.1.0': [file(400)], '1.0.0': [file(6), file(2)] }), NOW_MS);
    assert.deepEqual(findings.map((f) => [f.severity, f.points, f.reason]), [['warn', 20, 'version published 6 days ago, under 7']]);
  });

  it('warns on a project under 30 days old', () => {
    const findings = pypiIdentityFindings(pkg(), project({ '0.1.0': [file(29)], '1.0.0': [file(10)] }), NOW_MS);
    assert.deepEqual(findings.map((f) => f.reason), ['package first published 29 days ago, under 30']);
  });

  it('gives no finding for an old release', () => {
    assert.deepEqual(pypiIdentityFindings(pkg(), project({ '0.1.0': [file(400)], '1.0.0': [file(40)] }), NOW_MS), []);
  });

  it('ignores a file with no valid upload time', () => {
    assert.deepEqual(pypiIdentityFindings(pkg(), project({ '1.0.0': [{ upload_time_iso_8601: 'bad' }, {}] }), NOW_MS), []);
  });
});

describe('pypiSkipReason (REQ-152)', () => {
  it('reads records from PyPI hosts or with no resolved value', () => {
    assert.equal(pypiSkipReason(pkg()), null);
    assert.equal(pypiSkipReason(pkg('1.0.0', 'https://files.pythonhosted.org/packages/a/b/demo-1.0.0.tar.gz')), null);
    assert.equal(pypiSkipReason(pkg('1.0.0', 'https://pypi.org/simple/demo/')), null);
  });

  it('skips git and other hosts', () => {
    assert.match(pypiSkipReason(pkg('1.0.0', 'git+https://github.com/a/b#abc')) ?? '', /not from PyPI/);
    assert.match(pypiSkipReason(pkg('1.0.0', 'https://pypi.internal.test/demo.whl')) ?? '', /not from PyPI/);
    assert.match(pypiSkipReason(pkg('1.0.0', 'http://files.pythonhosted.org/x.whl')) ?? '', /not from PyPI/);
    assert.match(pypiSkipReason(pkg('1.0.0', 'file:///tmp/demo')) ?? '', /not from PyPI/);
  });
});

import { createPypiProjectClient } from '../lib/pypi-info.mjs';
import { createRegistryIdentityCheck } from '../lib/checks/registry-identity.mjs';
import { IDENTITY_ECOSYSTEMS, PYPI } from '../lib/ecosystems.mjs';

const PYPI_TEST = 'https://pypi.test/pypi';
const noNpm = { packument: async () => { throw new Error('npm read for a PyPI record'); } };

/** @param {Record<string, { status?: number, body?: any }>} answers */
function fakeFetch(answers) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u) => {
    urls.push(String(u));
    const answer = answers[String(u)];
    if (!answer) throw new Error('network down');
    return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status ?? 200 });
  };
  return { fetch, urls };
}

describe('createPypiProjectClient (REQ-152)', () => {
  it('reads each normalised name once and maps releases', async () => {
    const { fetch, urls } = fakeFetch({ [`${PYPI_TEST}/demo-pkg/json`]: { body: { releases: { '1.0.0': [file(40)] } } } });
    const client = createPypiProjectClient({ fetch, url: PYPI_TEST });
    const first = await client.project('Demo_Pkg');
    await client.project('demo.pkg');
    assert.equal(first.found, true);
    assert.deepEqual(Object.keys(first.found ? first.releases : {}), ['1.0.0']);
    assert.deepEqual(urls, [`${PYPI_TEST}/demo-pkg/json`]);
  });

  it('gives found false on 404 and rejects on other failures', async () => {
    const { fetch } = fakeFetch({ [`${PYPI_TEST}/gone/json`]: { status: 404 }, [`${PYPI_TEST}/busy/json`]: { status: 503 } });
    const client = createPypiProjectClient({ fetch, url: PYPI_TEST });
    assert.deepEqual(await client.project('gone'), { found: false });
    await assert.rejects(client.project('busy'), /PyPI answered 503/);
    await assert.rejects(client.project('../x'), /not a valid PyPI name/);
  });
});

describe('registry-identity check for PyPI (REQ-152)', () => {
  const now = () => new Date(NOW_MS);

  it('serves PyPI', () => {
    assert.ok(IDENTITY_ECOSYSTEMS.includes(PYPI));
  });

  it('blocks a removed package and sends one read per name', async () => {
    const { fetch, urls } = fakeFetch({ [`${PYPI_TEST}/demo/json`]: { status: 404 } });
    const check = createRegistryIdentityCheck({ client: noNpm, now, pypi: createPypiProjectClient({ fetch, url: PYPI_TEST }) });
    await check.prepare?.([pkg(), pkg('2.0.0')]);
    const findings = [...(await check.run(pkg())), ...(await check.run(pkg('2.0.0')))];
    assert.deepEqual(findings.map((f) => [f.severity, f.points]), [['block', 80], ['block', 80]]);
    assert.equal(urls.length, 1);
  });

  it('gives info and no read for another host, and info on a failed read', async () => {
    const { fetch, urls } = fakeFetch({});
    const check = createRegistryIdentityCheck({ client: noNpm, now, pypi: createPypiProjectClient({ fetch, url: PYPI_TEST }) });
    const [skip] = await check.run(pkg('1.0.0', 'git+https://github.com/a/b#c'));
    assert.deepEqual([skip.severity, skip.reason], ['info', 'not from PyPI: identity not checked']);
    assert.equal(urls.length, 0);
    const [failed] = await check.run(pkg());
    assert.equal(failed.severity, 'info');
    assert.match(failed.reason, /^PyPI lookup failed: network down/);
  });
});

describe('registry-identity check for PyPI with no public lookup (ADR-0087)', () => {
  it('sends no call for a record with no resolved URL', async () => {
    const { fetch, urls } = fakeFetch({});
    const check = createRegistryIdentityCheck({ client: noNpm, now: () => new Date(NOW_MS), publicLookup: false, pypi: createPypiProjectClient({ fetch, url: PYPI_TEST }) });
    await check.prepare?.([pkg()]);
    const [f] = await check.run(pkg());
    assert.deepEqual([f.severity, f.reason], ['info', 'no resolved URL and public lookup off: identity not checked']);
    assert.equal(urls.length, 0);
  });
});
