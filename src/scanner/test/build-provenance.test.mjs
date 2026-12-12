import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  CHECK_ID,
  DROPPED_REASON,
  MISSING_REASON,
  REPO_REASON,
  SIGNATURE_REASON,
  SIGNER_REASON,
  SUBJECT_REASON,
  TRUST_REASON,
  UNKNOWN_SIGNER_REASON,
  VERIFIED_REASON,
  createBuildProvenanceCheck,
  droppedProvenance,
  provenanceRepo,
  repoUrl,
  subjectMatches,
} from '../lib/checks/build-provenance.mjs';

const REAL = JSON.parse(readFileSync(new URL('./fixtures/sigstore/sigstore-3.0.0.json', import.meta.url), 'utf8'));
const REAL_BUNDLE = REAL.attestations.find((entry) => entry.predicateType === 'https://slsa.dev/provenance/v1').bundle;
const REAL_INTEGRITY =
  'sha512-PHMifhh3EN4loMcHCz6l3v/luzgT3za+9f8subGgeMNjbJjzH4Ij/YoX3Gvu+kaouJRIlVdTHHCREADYf+ZteA==';
const SHA512_A = `sha512-${Buffer.alloc(64, 1).toString('base64')}`;
const HEX_A = Buffer.alloc(64, 1).toString('hex');
const HEX_B = Buffer.alloc(64, 2).toString('hex');
const REPO = 'https://github.com/acme/widget';

/** Builds a lockfile entry on the npm registry. */
function entry(name = 'widget', version = '1.0.0', integrity = SHA512_A) {
  const file = name.split('/').pop();
  return { name, version, integrity, resolved: `https://registry.npmjs.org/${name}/-/${file}-${version}.tgz` };
}

/** Builds an in-toto statement with an SLSA v1 predicate. */
function statement({ name = 'pkg:npm/widget@1.0.0', sha512 = HEX_A, repo = REPO } = {}) {
  return {
    subject: [{ name, digest: { sha512 } }],
    predicate: { buildDefinition: { externalParameters: { workflow: { repository: repo } } } },
  };
}

/** Builds a packument with the given versions, each `[version, provenance, iso date]`. */
function packument(rows, repository = 'git+https://github.com/acme/widget.git') {
  const versions = {};
  const time = {};
  for (const [version, provenance, date] of rows) {
    versions[version] = { dist: { integrity: SHA512_A }, provenance, repository };
    time[version] = date;
  }
  return { found: true, versions, time };
}

function fakeRegistry(answer) {
  const fake = {
    calls: [],
    async packument(name) {
      fake.calls.push(name);
      return answer(name);
    },
  };
  return fake;
}

function fakeAttestations(answer = async () => ({ found: true, bundle: {} })) {
  const fake = {
    calls: [],
    inFlight: 0,
    maxInFlight: 0,
    async provenance(name, version) {
      fake.calls.push(`${name}@${version}`);
      fake.inFlight += 1;
      fake.maxInFlight = Math.max(fake.maxInFlight, fake.inFlight);
      try {
        await new Promise((resolve) => setTimeout(resolve, 1));
        return await answer(name, version);
      } finally {
        fake.inFlight -= 1;
      }
    },
  };
  return fake;
}

const verdict = (status, extra = {}) => () => ({
  status,
  statement: extra.statement ?? statement(extra),
  repo: 'san' in extra ? extra.san : REPO,
});

const attested = () => fakeRegistry(async () => packument([['1.0.0', true, '2026-01-01T00:00:00Z']]));

async function runOne({ registry = attested(), attestations = fakeAttestations(), verify, pkg = entry() } = {}) {
  const check = createBuildProvenanceCheck({ registry, attestations, verify });
  return check.run(pkg, {});
}

describe('REQ-035 provenance rules', () => {
  it('exports the check id', () => {
    assert.equal(CHECK_ID, 'build-provenance');
  });

  it('AC-1 blocks a subject hash, a signature, and a signer repo that differ', async () => {
    const subject = await runOne({ verify: verdict('ok', { sha512: HEX_B }) });
    assert.deepEqual(subject, [{ checkId: CHECK_ID, severity: 'block', points: 100, reason: SUBJECT_REASON }]);

    const signature = await runOne({ verify: verdict('signature') });
    assert.deepEqual(signature, [{ checkId: CHECK_ID, severity: 'block', points: 100, reason: SIGNATURE_REASON }]);

    const signer = await runOne({ verify: verdict('ok', { san: 'https://github.com/evil/widget' }) });
    assert.deepEqual(signer, [{ checkId: CHECK_ID, severity: 'block', points: 80, reason: SIGNER_REASON }]);
  });

  it('AC-2 warns on a version that drops provenance after an attested version', async () => {
    const registry = fakeRegistry(async () =>
      packument([
        ['1.0.0', true, '2026-01-01T00:00:00Z'],
        ['1.0.1', false, '2026-02-01T00:00:00Z'],
      ]),
    );
    const attestations = fakeAttestations();
    const findings = await runOne({ registry, attestations, pkg: entry('widget', '1.0.1') });
    assert.deepEqual(findings, [{ checkId: CHECK_ID, severity: 'warn', points: 40, reason: DROPPED_REASON }]);
    assert.equal(attestations.calls.length, 0);
  });

  it('AC-2 gives no finding to a package that never had provenance', async () => {
    const registry = fakeRegistry(async () =>
      packument([
        ['1.0.0', false, '2026-01-01T00:00:00Z'],
        ['1.0.1', false, '2026-02-01T00:00:00Z'],
      ]),
    );
    assert.deepEqual(await runOne({ registry, pkg: entry('widget', '1.0.1') }), []);
  });

  it('AC-3 verifies the real sigstore 3.0.0 bundle', async () => {
    const registry = fakeRegistry(async () => ({
      found: true,
      versions: {
        '3.0.0': {
          dist: { integrity: REAL_INTEGRITY },
          provenance: true,
          repository: 'git+https://github.com/sigstore/sigstore-js.git',
        },
      },
      time: { '3.0.0': '2024-10-14T16:13:50.000Z' },
    }));
    const attestations = fakeAttestations(async () => ({ found: true, bundle: REAL_BUNDLE }));
    const check = createBuildProvenanceCheck({ registry, attestations });
    const findings = await check.run(entry('sigstore', '3.0.0', REAL_INTEGRITY), {});
    assert.deepEqual(findings, [{ checkId: CHECK_ID, severity: 'info', points: 0, reason: VERIFIED_REASON }]);
  });

  it('warns on a trust gap, a missing bundle, and an unreadable bundle', async () => {
    assert.equal((await runOne({ verify: verdict('trust') }))[0].reason, TRUST_REASON);
    assert.equal((await runOne({ verify: verdict('malformed') }))[0].reason, MISSING_REASON);
    const missing = await runOne({ attestations: fakeAttestations(async () => ({ found: false })) });
    assert.deepEqual(missing, [{ checkId: CHECK_ID, severity: 'warn', points: 40, reason: MISSING_REASON }]);
  });

  it('blocks a forged subject even when the trust chain also fails', async () => {
    const findings = await runOne({ verify: verdict('trust', { sha512: HEX_B }) });
    assert.equal(findings[0].reason, SUBJECT_REASON);
  });

  it('warns when the provenance repo differs from the repository field', async () => {
    const registry = fakeRegistry(async () =>
      packument([['1.0.0', true, '2026-01-01T00:00:00Z']], 'https://github.com/other/widget'),
    );
    const findings = await runOne({ registry, verify: verdict('ok') });
    assert.deepEqual(findings, [{ checkId: CHECK_ID, severity: 'warn', points: 40, reason: REPO_REASON }]);
  });

  it('gives an info finding when the lookup fails', async () => {
    const attestations = fakeAttestations(async () => {
      throw new Error('npm attestation lookup failed: status 503');
    });
    const findings = await runOne({ attestations });
    assert.equal(findings.length, 1);
    assert.equal(findings[0].severity, 'info');
    assert.match(findings[0].reason, /^provenance lookup failed: /);
  });

  it('skips other-host, git, and unknown entries, and registry failures', async () => {
    const other = { ...entry(), resolved: 'https://npm.corp.example/widget/-/widget-1.0.0.tgz' };
    assert.deepEqual(await runOne({ pkg: other }), []);
    const git = { name: 'widget', version: '1.0.0', resolved: 'git+ssh://git@github.com/acme/widget.git#abc' };
    assert.deepEqual(await runOne({ pkg: git }), []);
    assert.deepEqual(await runOne({ registry: fakeRegistry(async () => ({ found: false })) }), []);
    const failing = fakeRegistry(async () => {
      throw new Error('down');
    });
    assert.deepEqual(await runOne({ registry: failing }), []);
  });

  it('fetches each attested version once in prepare, with at most 8 in flight', async () => {
    const rows = Array.from({ length: 20 }, (_, i) => [`1.0.${i}`, true, '2026-01-01T00:00:00Z']);
    const registry = fakeRegistry(async (name) =>
      name === 'widget' ? packument(rows) : packument([['1.0.0', false, '2026-01-01T00:00:00Z']]),
    );
    const attestations = fakeAttestations();
    const check = createBuildProvenanceCheck({ registry, attestations, verify: verdict('ok') });
    const packages = rows.map(([version]) => entry('widget', version));
    await check.prepare([...packages, packages[0], entry('unattested-zz9')], {});
    assert.equal(attestations.calls.length, 20);
    assert.ok(attestations.maxInFlight <= 8);
  });

  it('never throws in prepare when the clients fail', async () => {
    const registry = fakeRegistry(async () => {
      throw new Error('down');
    });
    const check = createBuildProvenanceCheck({ registry, attestations: fakeAttestations() });
    await check.prepare([entry()], {});
  });
});

describe('REQ-035 provenance helpers', () => {
  it('normalises GitHub repo references', () => {
    const want = 'https://github.com/acme/widget';
    for (const value of [
      'git+https://github.com/acme/widget.git',
      'https://github.com/Acme/Widget',
      'git://github.com/acme/widget.git',
      'git+ssh://git@github.com/acme/widget.git',
      'git@github.com:acme/widget.git',
      'github:acme/widget',
      'acme/widget',
      'https://github.com/acme/widget/tree/main/packages/x',
      'git+https://github.com/acme/widget@refs/heads/main',
    ]) {
      assert.equal(repoUrl(value), want, value);
    }
    for (const value of [undefined, '', 'https://gitlab.com/acme/widget', 'not a url', 'https://github.com/acme']) {
      assert.equal(repoUrl(value), null, String(value));
    }
  });

  it('reads the provenance repo from v1 and v0.2 predicates', () => {
    assert.equal(provenanceRepo(statement()), REPO);
    const v02 = { predicate: { invocation: { configSource: { uri: 'git+https://github.com/acme/widget@refs/heads/main' } } } };
    assert.equal(provenanceRepo(v02), REPO);
    assert.equal(provenanceRepo(null), null);
  });

  it('matches a scoped purl and falls back to the registry hash', () => {
    const scoped = statement({ name: 'pkg:npm/%40acme/widget@1.0.0' });
    assert.equal(subjectMatches(scoped, entry('@acme/widget'), {}), true);
    const pkg = { ...entry(), integrity: null };
    assert.equal(subjectMatches(statement(), pkg, { dist: { integrity: SHA512_A } }), true);
    assert.equal(subjectMatches(statement(), pkg, { dist: {} }), null);
    assert.equal(subjectMatches(statement({ name: 'pkg:npm/widget@2.0.0' }), entry(), {}), false);
  });

  it('finds a drop only after an earlier attested version', () => {
    const doc = packument([
      ['1.0.0', false, '2026-01-01T00:00:00Z'],
      ['1.1.0', true, '2026-02-01T00:00:00Z'],
      ['1.2.0', false, '2026-03-01T00:00:00Z'],
    ]);
    assert.equal(droppedProvenance(doc, '1.0.0'), false);
    assert.equal(droppedProvenance(doc, '1.2.0'), true);
    assert.equal(droppedProvenance({ versions: doc.versions, time: {} }, '1.2.0'), false);
  });

  it('compares only stable versions in the same major line', () => {
    const doc = packument([
      ['5.7.1', false, '2020-01-01T00:00:00Z'],
      ['7.5.1', true, '2023-05-01T00:00:00Z'],
      ['8.0.0-beta.1', true, '2023-06-01T00:00:00Z'],
      ['0.2.0', true, '2023-06-01T00:00:00Z'],
      ['5.7.2', false, '2023-07-01T00:00:00Z'],
      ['7.6.0-rc.1', false, '2023-07-01T00:00:00Z'],
      ['8.0.0', false, '2023-08-01T00:00:00Z'],
      ['0.3.0', false, '2023-08-01T00:00:00Z'],
      ['0.2.1', false, '2023-08-01T00:00:00Z'],
      ['7.6.0', false, '2023-08-01T00:00:00Z'],
    ]);
    assert.equal(droppedProvenance(doc, '5.7.2'), false, 'backport on an older major');
    assert.equal(droppedProvenance(doc, '7.6.0-rc.1'), false, 'prerelease');
    assert.equal(droppedProvenance(doc, '8.0.0'), false, 'only a prerelease of this major is attested');
    assert.equal(droppedProvenance(doc, '0.3.0'), false, 'another 0.x minor');
    assert.equal(droppedProvenance(doc, '0.2.1'), true);
    assert.equal(droppedProvenance(doc, '7.6.0'), true);
  });

  it('never throws on a repo string with a bad percent code', () => {
    assert.equal(repoUrl('https://github.com/%E0%A4%A/x'), null);
    assert.equal(provenanceRepo(statement({ repo: 'https://github.com/victim/repo%' })), null);
  });

  it('checks the purl when no sha512 hash is on either side', () => {
    const pkg = { ...entry(), integrity: null };
    assert.equal(subjectMatches(statement({ name: 'pkg:npm/other@9.0.0' }), pkg, { dist: {} }), false);
  });
});

describe('REQ-035 provenance rules: signer identity', () => {
  it('warns on a bundle whose signer is not a GitHub Actions workflow', async () => {
    const findings = await runOne({ verify: verdict('ok', { san: null }) });
    assert.deepEqual(findings, [{ checkId: CHECK_ID, severity: 'warn', points: 40, reason: UNKNOWN_SIGNER_REASON }]);
  });

  it('compares the signer repo with the repository field when the statement names no repo', async () => {
    const bare = { subject: [{ name: 'pkg:npm/widget@1.0.0', digest: { sha512: HEX_A } }], predicate: {} };
    const registry = fakeRegistry(async () =>
      packument([['1.0.0', true, '2026-01-01T00:00:00Z']], 'https://github.com/victim/widget'),
    );
    const other = await runOne({ registry, verify: verdict('ok', { statement: bare, san: 'https://github.com/attacker/x' }) });
    assert.deepEqual(other, [{ checkId: CHECK_ID, severity: 'warn', points: 40, reason: REPO_REASON }]);
    const same = await runOne({ verify: verdict('ok', { statement: bare }) });
    assert.equal(same[0].reason, VERIFIED_REASON);
  });
});
