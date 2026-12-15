// Covers the PyPI licence and maintenance checks (REQ-119) and the PDM and pylock lockfiles (REQ-120).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createPypiInfoClient, pypiLicence } from '../lib/pypi-info.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { readPythonManifest } from '../lib/python-lock.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, YANKED_REASON, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

/** @param {Record<string, any>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (url, init) => {
    urls.push(String(url));
    assert.equal(new Headers(init?.headers).get('authorization'), null);
    const body = bodies[String(url)];
    if (body === undefined) return new Response('{}', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

const url = (name, version) => `https://pypi.org/pypi/${name}/${version}/json`;
const pkg = (name, version = '1.0.0') => ({ name, version, ecosystem: 'pypi' });
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };

describe('REQ-119 PyPI checks', () => {
  it('AC-1 reads the licence expression, then an id, then classifiers, then raw text', () => {
    assert.equal(pypiLicence({ license_expression: 'MIT', license: 'BSD' }), 'MIT');
    assert.equal(pypiLicence({ license: 'Apache-2.0' }), 'Apache-2.0');
    assert.equal(
      pypiLicence({ license: 'MIT License text', classifiers: ['License :: OSI Approved :: MIT License', 'License :: OSI Approved :: Apache Software License'] }),
      'MIT OR Apache-2.0',
    );
    assert.equal(pypiLicence({ license: 'Some licence words' }), 'Some licence words');
    assert.equal(pypiLicence({ license: '', classifiers: [] }), null);
  });

  it('AC-1 judges a PyPI licence and reads each version once', async () => {
    const { fetch, urls } = fakeFetch({
      [url('good', '1.0.0')]: { info: { license_expression: 'MIT' }, urls: [] },
      [url('copyleft', '2.0.0')]: { info: { classifiers: ['License :: OSI Approved :: GNU General Public License v3 (GPLv3)'] }, urls: [] },
    });
    const pypi = createPypiInfoClient({ fetch });
    const check = createLicenceCheck({ registry: noRegistry, infos: new Map([['pypi', pypi]]) });
    assert.ok(check.ecosystems.includes('pypi'));
    assert.deepEqual(await check.run(pkg('good')), []);
    assert.deepEqual(await check.run(pkg('good')), []);
    const found = await check.run(pkg('copyleft', '2.0.0'));
    assert.equal(found.length, 1);
    assert.equal(found[0].checkId, 'licence');
    assert.equal(urls.filter((u) => u === url('good', '1.0.0')).length, 1);
  });

  it('AC-2 warns on a yanked version and reads the GitHub Scorecard', async () => {
    const { fetch } = fakeFetch({
      [url('old', '1.0.0')]: { info: { yanked: true, project_urls: { Source: 'https://github.com/Acme/Old' } }, urls: [] },
    });
    /** @type {string[]} */
    const projects = [];
    const depsdev = {
      project: async (owner, repo) => {
        projects.push(`${owner}/${repo}`);
        return { found: true, scorecard: { date: '2026-12-01', overall: 5, maintainedScore: 5, archived: true } };
      },
    };
    const check = createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos: new Map([['pypi', createPypiInfoClient({ fetch })]]), now: NOW });
    assert.ok(check.ecosystems.includes('pypi'));
    const found = await check.run(pkg('old'));
    assert.deepEqual(found.map((f) => [f.severity, f.reason]), [['warn', YANKED_REASON], ['warn', 'source repo archived on GitHub']]);
    assert.deepEqual(projects, ['acme/old']);
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [url('down', '1.0.0')]: 'fail' });
    const pypi = createPypiInfoClient({ fetch });
    const licence = createLicenceCheck({ registry: noRegistry, infos: new Map([['pypi', pypi]]) });
    assert.deepEqual(await licence.run(pkg('down')), []);
    const depsdev = { project: async () => ({ found: false }) };
    const health = createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos: new Map([['pypi', pypi]]), now: NOW });
    const found = await health.run(pkg('down'));
    assert.equal(found.length, 1);
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });

  it('rejects a name that could shape the request path', async () => {
    const { fetch, urls } = fakeFetch({});
    const pypi = createPypiInfoClient({ fetch });
    assert.equal(await pypi.info(pkg('../x')), null);
    assert.equal(await pypi.info(pkg('ok', '1.0/../2')), null);
    assert.deepEqual(urls, []);
  });
});

const H1 = 'a'.repeat(64);
const H2 = 'b'.repeat(64);
const sri = (hex) => `sha256-${Buffer.from(hex, 'hex').toString('base64')}`;
const PYPROJECT = readPythonManifest('pyproject.toml', '[project]\ndependencies = ["requests>=2"]\n[dependency-groups]\ndev = ["pytest"]\n');

const PDM = `[metadata]
groups = ["default", "dev"]
lock_version = "4.5.0"

[[package]]
name = "requests"
version = "2.32.3"
groups = ["default"]
dependencies = ["urllib3<3,>=1.21.1"]
files = [{file = "requests-2.32.3.tar.gz", hash = "sha256:${H1}"}]

[[package]]
name = "urllib3"
version = "2.2.3"
groups = ["default", "dev"]
files = [{file = "urllib3-2.2.3.whl", hash = "sha256:${H2}"}]

[[package]]
name = "pytest"
version = "8.3.3"
groups = ["dev"]
files = []
`;

const PYLOCK = `lock-version = "1.0"
created-by = "uv"

[[packages]]
name = "Requests"
version = "2.32.3"
dependencies = [{name = "urllib3"}]

[packages.sdist]
name = "requests-2.32.3.tar.gz"
hashes = {sha256 = "${H1}"}

[[packages.wheels]]
name = "requests-2.32.3-py3-none-any.whl"
hashes = {sha256 = "${H2}"}

[[packages]]
name = "urllib3"
version = "2.2.3"

[[packages.wheels]]
name = "urllib3-2.2.3-py3-none-any.whl"
hashes = {sha256 = "${H2}"}
`;

/** @param {string} name @param {string} text */
function parse(name, text, manifest = PYPROJECT) {
  const adapter = adapterForFile(name);
  assert.equal(adapter?.id, 'pypi');
  assert.equal(adapter.manifestFor(name), 'pyproject.toml');
  const byName = Object.fromEntries(adapter.parse(text, { name, manifest }).packages.map((p) => [p.name, p]));
  return byName;
}

describe('REQ-120 PDM and pylock lockfiles', () => {
  it('AC-1 reads pdm.lock records with integrity and dev flags', () => {
    const byName = parse('pdm.lock', PDM);
    assert.deepEqual(Object.keys(byName).sort(), ['pytest', 'requests', 'urllib3']);
    assert.equal(byName.requests.version, '2.32.3');
    assert.equal(byName.requests.integrity, sri(H1));
    assert.equal(byName.requests.ecosystem, 'pypi');
    assert.equal(byName.requests.dev, false);
    assert.equal(byName.urllib3.dev, false);
    assert.equal(byName.pytest.dev, true);
  });

  it('AC-2 reads pylock.toml records with wheel and sdist hashes', () => {
    const byName = parse('pylock.toml', PYLOCK);
    assert.deepEqual(Object.keys(byName).sort(), ['requests', 'urllib3']);
    assert.equal(byName.requests.integrity, `${sri(H1)} ${sri(H2)}`);
    assert.equal(byName.urllib3.integrity, sri(H2));
  });

  it('AC-3 marks the manifest names direct in both lockfiles', () => {
    for (const [name, text] of [['pdm.lock', PDM], ['pylock.toml', PYLOCK]]) {
      const byName = parse(name, text);
      assert.equal(byName.requests.direct, true, name);
      assert.equal(byName.urllib3.direct, false, name);
    }
  });
});
