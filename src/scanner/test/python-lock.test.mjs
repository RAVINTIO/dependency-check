// Covers the Python lockfile parsers and the PyPI adapter (REQ-073, REQ-074).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { normalName, parseUvLock, readPythonManifest, sriOf } from '../lib/python-lock.mjs';

const HEX_A = 'a'.repeat(64);
const HEX_B = 'b'.repeat(64);
const SRI_A = `sha256-${Buffer.from(HEX_A, 'hex').toString('base64')}`;
const SRI_B = `sha256-${Buffer.from(HEX_B, 'hex').toString('base64')}`;

/** Picks the fields a test compares. @param {any[]} packages */
const flags = (packages) =>
  Object.fromEntries(packages.map((p) => [`${p.name}@${p.version}`, { direct: p.direct, dev: p.dev, depth: p.depth }]));

const UV = `version = 1
revision = 3
requires-python = ">=3.9"

[[package]]
name = "app"
version = "0.1.0"
source = { editable = "." }
dependencies = [
    { name = "Requests" },
]

[package.optional-dependencies]
socks = [
    { name = "pysocks" },
]

[package.dev-dependencies]
dev = [
    { name = "pytest" },
    { name = "requests" },
]

[[package]]
name = "requests"
version = "2.31.0"
source = { registry = "https://pypi.org/simple" }
dependencies = [
    { name = "idna" },
]
sdist = { url = "https://files.pythonhosted.org/requests-2.31.0.tar.gz", hash = "sha256:${HEX_A}", size = 10 }
wheels = [
    { url = "https://files.pythonhosted.org/requests-2.31.0-py3-none-any.whl", hash = "sha256:${HEX_B}", size = 9 },
]

[[package]]
name = "idna"
version = "3.7"
source = { registry = "https://pypi.org/simple" }

[[package]]
name = "pysocks"
version = "1.7.1"
source = { registry = "https://pypi.org/simple" }

[[package]]
name = "pytest"
version = "8.0.0"
source = { registry = "https://pypi.org/simple" }
dependencies = [
    { name = "pluggy", version = "1.5.0" },
]

[[package]]
name = "pluggy"
version = "1.5.0"
source = { registry = "https://pypi.org/simple" }

[[package]]
name = "pluggy"
version = "0.9.0"
source = { registry = "https://pypi.org/simple" }

[[package]]
name = "local-lib"
version = "0.0.1"
source = { directory = "libs/local" }

[[package]]
name = "gitdep"
version = "1.0.0"
source = { git = "https://github.com/o/r?rev=abc#abc" }
`;

const POETRY = `[[package]]
name = "Flask"
version = "3.0.0"
description = "x"
optional = false
python-versions = ">=3.8"
groups = ["main"]
files = [
    {file = "flask-3.0.0.tar.gz", hash = "sha256:${HEX_A}"},
]

[package.dependencies]
Werkzeug = ">=3.0"

[[package]]
name = "werkzeug"
version = "3.0.1"
groups = ["main"]
files = []

[[package]]
name = "pytest"
version = "8.0.0"
groups = ["dev"]
files = []

[[package]]
name = "mylib"
version = "0.1.0"
groups = ["main"]
files = []

[package.source]
type = "directory"
url = "libs/mylib"

[metadata]
lock-version = "2.1"
python-versions = ">=3.9"
content-hash = "x"
`;

const PYPROJECT = `[project]
name = "app"
dependencies = [
    "flask (>=3.0,<4)",  # web
]

[tool.poetry.group.dev.dependencies]
pytest = "^8"
`;

describe('python helpers', () => {
  it('normalises names and turns hex hashes into SRI', () => {
    assert.equal(normalName('Foo__Bar.baz'), 'foo-bar-baz');
    assert.equal(sriOf([`sha256:${HEX_A}`, `sha256:${HEX_A}`, 'md5:00', `sha256:${HEX_A.slice(2)}`, 7]), SRI_A);
    assert.equal(sriOf([]), null);
  });

  it('names a companion manifest for Poetry and Pipenv only', () => {
    const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('uv.lock'));
    assert.equal(adapter.id, 'pypi');
    assert.equal(adapter.osvEcosystem, 'PyPI');
    assert.equal(adapter.manifestFor('poetry.lock', ''), 'pyproject.toml');
    assert.equal(adapter.manifestFor('Pipfile.lock', ''), 'Pipfile');
    assert.equal(adapter.manifestFor('uv.lock', ''), null);
    assert.equal(adapter.manifestFor('requirements.txt', ''), null);
  });
});

describe('uv.lock', () => {
  it('reads records, flags, hashes, and depth from workspace members', () => {
    const { packages, rootDependencies } = parseUvLock(UV);
    assert.deepEqual(flags(packages), {
      'requests@2.31.0': { direct: true, dev: false, depth: 1 },
      'idna@3.7': { direct: false, dev: false, depth: 2 },
      'pysocks@1.7.1': { direct: true, dev: false, depth: 1 },
      'pytest@8.0.0': { direct: true, dev: true, depth: 1 },
      'pluggy@1.5.0': { direct: false, dev: true, depth: 2 },
      'pluggy@0.9.0': { direct: false, dev: false, depth: 2 },
      'gitdep@1.0.0': { direct: false, dev: false, depth: 2 },
    });
    const requests = packages.find((p) => p.name === 'requests');
    assert.equal(requests?.integrity, `${SRI_A} ${SRI_B}`);
    assert.equal(requests?.resolved, 'https://files.pythonhosted.org/requests-2.31.0.tar.gz');
    assert.equal(packages.find((p) => p.name === 'gitdep')?.resolved, 'git+https://github.com/o/r?rev=abc#abc');
    assert.equal(packages.find((p) => p.name === 'idna')?.integrity, null);
    assert.deepEqual(rootDependencies.sort(), ['pysocks', 'requests']);
  });

  it('tags records with the pypi ecosystem through the adapter', () => {
    const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('uv.lock'));
    const { packages } = adapter.parse(UV, { name: 'uv.lock' });
    assert.ok(packages.every((p) => p.ecosystem === 'pypi'));
  });

  it('refuses an unknown version and a bad entry', () => {
    assert.throws(() => parseUvLock('version = 2\n'), new LockfileError('uv.lock version 2 is not supported'));
    assert.throws(
      () => parseUvLock('version = 1\n[[package]]\nname = "a"\nversion = "1 0"\nsource = { registry = "x" }\n'),
      new LockfileError('uv.lock holds a package with no valid version'),
    );
    assert.throws(() => parseUvLock('version = 1\npackage = ["x"]\n'), new LockfileError('uv.lock holds a package that is not a table'));
  });
});

describe('poetry.lock', () => {
  const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('poetry.lock'));

  it('reads dev from groups and direct from pyproject.toml', () => {
    const manifest = adapter.readManifest?.('pyproject.toml', PYPROJECT);
    const { packages, rootDependencies } = adapter.parse(POETRY, { name: 'poetry.lock', manifest });
    assert.deepEqual(flags(packages), {
      'flask@3.0.0': { direct: true, dev: false, depth: 1 },
      'werkzeug@3.0.1': { direct: false, dev: false, depth: 2 },
      'pytest@8.0.0': { direct: true, dev: true, depth: 1 },
    });
    assert.equal(packages[0].integrity, SRI_A);
    assert.deepEqual(rootDependencies, ['flask']);
  });

  it('reads the 1.x category field and metadata files with no manifest', () => {
    const old = `[[package]]\nname = "six"\nversion = "1.16.0"\ncategory = "dev"\n\n[metadata]\nlock-version = "1.1"\n\n[metadata.files]\nsix = [\n    {file = "six.whl", hash = "sha256:${HEX_B}"},\n]\n`;
    const { packages } = adapter.parse(old, { name: 'poetry.lock', manifest: null });
    assert.deepEqual(flags(packages), { 'six@1.16.0': { direct: false, dev: true, depth: 2 } });
    assert.equal(packages[0].integrity, SRI_B);
  });

  it('reads a git source and refuses lock-version 3', () => {
    const git = '[[package]]\nname = "g"\nversion = "1.0"\n\n[package.source]\ntype = "git"\nurl = "https://github.com/o/g.git"\nresolved_reference = "abc"\n';
    assert.equal(adapter.parse(git, { name: 'poetry.lock' }).packages[0].resolved, 'git+https://github.com/o/g.git#abc');
    assert.throws(() => adapter.parse('[metadata]\nlock-version = "3.0"\n', { name: 'poetry.lock' }), new LockfileError('poetry.lock version 3.0 is not supported'));
  });

  it('reads PEP 621 extras, PEP 735 groups, and Poetry dev tables in pyproject.toml', () => {
    const text = `[project]\ndependencies = ["a>=1"]\n\n[project.optional-dependencies]\nx = ["B_C[extra]; python_version<'3'"]\n\n[dependency-groups]\ntest = ["d", { include-group = "x" }]\n\n[tool.poetry.dependencies]\npython = "^3.9"\ne = "1"\n\n[tool.poetry.dev-dependencies]\nf = "1"\n`;
    const manifest = readPythonManifest('pyproject.toml', text);
    assert.deepEqual([...manifest.runtime].sort(), ['a', 'b-c', 'e']);
    assert.deepEqual([...manifest.dev].sort(), ['d', 'f']);
  });
});

describe('Pipfile.lock', () => {
  const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('Pipfile.lock'));
  const LOCK = JSON.stringify({
    _meta: { 'pipfile-spec': 6 },
    default: {
      Requests: { hashes: [`sha256:${HEX_A}`], version: '==2.31.0' },
      idna: { version: '==3.7' },
      both: { version: '==1.0' },
      local: { path: '.', editable: true },
    },
    develop: { pytest: { version: '==8.0.0', hashes: [`sha256:${HEX_B}`] }, both: { version: '==1.0' } },
  });

  it('reads dev from the sections and direct from Pipfile', () => {
    const manifest = adapter.readManifest?.('Pipfile', '[packages]\nrequests = "*"\n\n[dev-packages]\nPyTest = "*"\n');
    const { packages, rootDependencies } = adapter.parse(LOCK, { name: 'Pipfile.lock', manifest });
    assert.deepEqual(flags(packages), {
      'requests@2.31.0': { direct: true, dev: false, depth: 1 },
      'idna@3.7': { direct: false, dev: false, depth: 2 },
      'both@1.0': { direct: false, dev: false, depth: 2 },
      'pytest@8.0.0': { direct: true, dev: true, depth: 1 },
    });
    assert.equal(packages[0].integrity, SRI_A);
    assert.deepEqual(rootDependencies, ['requests']);
  });

  it('refuses text that is not a JSON object', () => {
    assert.throws(() => adapter.parse('{', { name: 'Pipfile.lock' }), new LockfileError('Pipfile.lock is not valid JSON'));
    assert.throws(() => adapter.parse('[]', { name: 'Pipfile.lock' }), new LockfileError('Pipfile.lock is not a JSON object'));
  });
});

describe('requirements.txt', () => {
  const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('requirements.txt'));

  it('reads pinned lines with hashes and notes unpinned lines', () => {
    const text = [
      '# comment',
      '-r other.txt',
      '--index-url https://example.test/simple',
      'Django[argon2]==4.2.1 ; python_version >= "3.8" \\',
      `    --hash=sha256:${HEX_A} \\`,
      `    --hash=sha256:${HEX_B}`,
      'six===1.16.0  # pinned',
      'flask>=2',
      'pkg @ https://example.test/pkg.whl',
      '-e .',
      'wild==1.*',
    ].join('\n');
    const result = adapter.parse(text, { name: 'requirements.txt' });
    assert.deepEqual(flags(result.packages), {
      'django@4.2.1': { direct: true, dev: false, depth: 1 },
      'six@1.16.0': { direct: true, dev: false, depth: 1 },
    });
    assert.equal(result.packages[0].integrity, `${SRI_A} ${SRI_B}`);
    assert.equal(result.note, '3 requirement lines name no pinned version');
    assert.deepEqual(result.rootDependencies, ['django', 'six']);
  });

  it('gives no note when every line pins a version', () => {
    const result = adapter.parse('a==1\n', { name: 'requirements.txt' });
    assert.equal(result.note, undefined);
    assert.equal(adapter.parse('b\n', { name: 'requirements.txt' }).note, '1 requirement line names no pinned version');
  });
});
