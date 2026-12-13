// Covers the Go module parser and the Go adapter (REQ-076, REQ-077).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseGoMod, readGoSum } from '../lib/go-mod.mjs';

const MOD = `// a comment
module example.com/app

go 1.22

toolchain go1.22.3

require github.com/a/one v1.2.3

require (
	github.com/b/two v0.4.0 // indirect
	"github.com/c/three" v2.0.0+incompatible
	example.com/local v1.0.0
	golang.org/x/net v0.17.0 // indirect; used by two
)

replace example.com/local => ./local

replace (
	golang.org/x/net v0.17.0 => golang.org/x/net v0.23.0
)

exclude github.com/a/one v1.0.0

retract [v0.1.0, v0.2.0]

godebug default=go1.21

tool example.com/tool
`;

const SUM = `github.com/a/one v1.2.3 h1:AAAA=
github.com/a/one v1.2.3/go.mod h1:BBBB=
golang.org/x/net v0.23.0 h1:CCCC=
`;

/** @param {any[]} packages */
const flags = (packages) => Object.fromEntries(packages.map((p) => [`${p.name}@${p.version}`, { direct: p.direct, dev: p.dev, integrity: p.integrity }]));

describe('REQ-076 go.mod', () => {
  it('AC-1 and AC-2 read modules, flags, replacements, and hashes', () => {
    const { packages, rootDependencies } = parseGoMod(MOD, readGoSum(SUM));
    assert.deepEqual(flags(packages), {
      'stdlib@v1.22.3': { direct: true, dev: false, integrity: null },
      'github.com/a/one@v1.2.3': { direct: true, dev: false, integrity: 'h1:AAAA=' },
      'github.com/b/two@v0.4.0': { direct: false, dev: false, integrity: null },
      'github.com/c/three@v2.0.0+incompatible': { direct: true, dev: false, integrity: null },
      'golang.org/x/net@v0.23.0': { direct: false, dev: false, integrity: 'h1:CCCC=' },
    });
    assert.deepEqual(rootDependencies, ['github.com/a/one', 'github.com/c/three']);
    assert.ok(packages.every((p) => p.depth === (p.direct ? 1 : 2)));
  });

  it('AC-1 takes the go directive for stdlib when no toolchain line exists', () => {
    const { packages } = parseGoMod('module m\n\ngo 1.21.0\n', null);
    assert.deepEqual(packages.map((p) => `${p.name}@${p.version}`), ['stdlib@v1.21.0']);
  });

  it('AC-1 applies a replacement with no version on the left', () => {
    const { packages } = parseGoMod('module m\nrequire a.com/x v1.0.0\nreplace a.com/x => b.com/y v2.0.0\n', null);
    assert.deepEqual(packages.map((p) => `${p.name}@${p.version}`), ['b.com/y@v2.0.0']);
  });

  it('AC-3 refuses an unknown directive or a bad require line with its line number', () => {
    assert.throws(() => parseGoMod('module m\nfrobnicate x\n', null), new LockfileError('go.mod line 2: directive is not supported'));
    assert.throws(() => parseGoMod('module m\nrequire (\n\tbad\n)\n', null), new LockfileError('go.mod line 3: require line is not valid'));
    assert.throws(() => parseGoMod('module m\nrequire (\n', null), new LockfileError('go.mod line 2: unclosed block'));
  });

  it('wires go.mod to the Go adapter with go.sum as its companion', () => {
    const adapter = /** @type {import('../lib/ecosystems.mjs').Adapter} */ (adapterForFile('go.mod'));
    assert.equal(adapter.id, 'go');
    assert.equal(adapter.osvEcosystem, 'Go');
    assert.equal(adapter.purlType, 'golang');
    assert.equal(adapter.manifestFor('go.mod', ''), 'go.sum');
    const manifest = adapter.readManifest?.('go.sum', SUM);
    const { packages } = adapter.parse(MOD, { name: 'go.mod', manifest });
    assert.ok(packages.every((p) => p.ecosystem === 'go'));
    assert.equal(packages.find((p) => p.name === 'github.com/a/one')?.integrity, 'h1:AAAA=');
  });
});

describe('REQ-077 Go checks', async () => {
  const { integrityMissing } = await import('../lib/score.mjs');
  const { lowestFix, createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-2 compares Go fix versions without the v prefix', () => {
    const record = {
      id: 'GO-1',
      affected: [
        { package: { ecosystem: 'Go', name: 'stdlib' }, ranges: [{ type: 'SEMVER', events: [{ introduced: '0' }, { fixed: '1.21.9' }] }] },
        { package: { ecosystem: 'Go', name: 'golang.org/x/net' }, ranges: [{ type: 'SEMVER', events: [{ introduced: '0' }, { fixed: '0.23.0' }] }] },
      ],
    };
    assert.equal(lowestFix(record, /** @type {any} */ ({ name: 'golang.org/x/net', version: 'v0.17.0', ecosystem: 'go' })), '0.23.0');
    assert.equal(lowestFix(record, /** @type {any} */ ({ name: 'golang.org/x/net', version: 'v0.24.0', ecosystem: 'go' })), null);
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('go'));
  });

  it('AC-3 accepts h1 hashes, skips stdlib, and writes pkg:golang URLs', () => {
    const run = (/** @type {any} */ pkg) => integrityMissing.run({ resolved: null, ecosystem: 'go', ...pkg });
    assert.deepEqual(run({ name: 'a.com/x', version: 'v1.0.0', integrity: 'h1:AAAA=' }), []);
    assert.deepEqual(run({ name: 'stdlib', version: 'v1.22.3', integrity: null }), []);
    assert.equal(run({ name: 'a.com/y', version: 'v1.0.0', integrity: null })[0]?.severity, 'warn');
    assert.equal(integrityMissing.run(/** @type {any} */ ({ name: 'n', version: '1', integrity: 'h1:AAAA=', resolved: null }))[0]?.severity, 'warn');
    const repo = /** @type {any} */ ({ fullName: 'acme/go', packages: [{ name: 'github.com/a/one', version: 'v1.2.3', ecosystem: 'go', integrity: 'h1:AAAA=', license: null }] });
    const [component] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(component.purl, 'pkg:golang/github.com/a/one@v1.2.3');
    assert.equal(component.hashes, undefined);
  });
});
