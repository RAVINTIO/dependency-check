import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGN_SEEDS, MIN_SHAPE_TOKENS, campaignOf, codeShape } from '../lib/campaigns.mjs';
import { summariseTar } from '../lib/tarball.mjs';
import { CAMPAIGN_REASON, createRegistryIdentityCheck } from '../lib/checks/registry-identity.mjs';
import { tarOf } from './helpers/tar.mjs';

const SAMPLES = new URL('./fixtures/malware-corpus/samples/', import.meta.url);
const sample = (name) => readFileSync(new URL(name, SAMPLES), 'latin1');
const COPY = sample('m14-campaign-copy.txt');

describe('codeShape (REQ-188)', () => {
  it('ignores literals, comments, and white space', () => {
    const other = COPY.replace('https://hi.copy.test/zo/?utm_campaign=copy_podia', "https://hi.other.test/a\\'b")
      .replace('420', '0x1f').replace('100', '9e3').replace(/\n {2}/g, '\n\t// note\n\t');
    assert.notEqual(other, COPY);
    assert.equal(codeShape(other), codeShape(COPY));
    assert.match(codeShape(COPY) ?? '', /^[0-9a-f]{64}$/);
  });
  it('changes with the code', () => {
    assert.notEqual(codeShape(COPY.replace('replace', 'assign')), codeShape(COPY));
    assert.notEqual(codeShape(sample('b13-viewport-timer.txt')), codeShape(sample('m01-literal-redirect.txt')));
  });
  it(`gives null under ${MIN_SHAPE_TOKENS} tokens`, () => {
    assert.equal(codeShape("module.exports = require('./lib');"), null);
    assert.equal(codeShape(''), null);
  });
  it('names the campaign of a seeded shape only', () => {
    assert.equal(campaignOf(COPY), 'stonebrook-amber');
    assert.equal(campaignOf(sample('b13-viewport-timer.txt')), null);
    assert.equal(campaignOf('x'), null);
  });
  it('seeds only valid shapes with a campaign and a source', () => {
    assert.ok(CAMPAIGN_SEEDS.length >= 4);
    for (const seed of CAMPAIGN_SEEDS) {
      assert.match(seed.shape, /^[0-9a-f]{64}$/);
      assert.ok(seed.campaign && seed.source);
    }
    assert.equal(new Set(CAMPAIGN_SEEDS.map((s) => s.shape)).size, CAMPAIGN_SEEDS.length);
  });
});

describe('summariseTar campaignFiles (REQ-188)', () => {
  it('lists the code files that copy a campaign, sorted', () => {
    const tar = tarOf([
      ['package/z/podia.js', COPY],
      ['package/a.js', COPY],
      ['package/ok.js', sample('b13-viewport-timer.txt')],
      ['package/copy.txt', COPY],
    ]);
    assert.deepEqual(summariseTar(tar).campaignFiles, ['a.js', 'z/podia.js']);
  });
});

const NOW = new Date('2026-12-21T00:00:00Z');
const ago = (days) => new Date(NOW.getTime() - days * 86400000).toISOString();
const SRI = 'sha512-z4PhNX7vuL3xVChQ1m2AB9Yg5AULVxXcg/SpIdNs6c5H0NE8XYXysP+DGNKHfuwvY7kxvUdBeoGlODJ6+SfaPg==';
const pkg = { name: 'demo', version: '1.0.0', resolved: 'https://registry.npmjs.org/demo/-/demo-1.0.0.tgz', integrity: null };

function packument({ pkgDays = 2, maintainers = 2, script = null } = {}) {
  return {
    found: true,
    versions: { '1.0.0': { dist: { integrity: SRI }, installScripts: script, main: null, exportsEntries: [] } },
    time: { created: ago(pkgDays), '1.0.0': ago(pkgDays) },
    maintainers,
  };
}

async function runWith(p, summary) {
  let calls = 0;
  const tarballs = {
    async summary() {
      calls += 1;
      if (summary instanceof Error) throw summary;
      return summary;
    },
  };
  const check = createRegistryIdentityCheck({ client: { packument: async () => p }, now: () => NOW, tarballs });
  const findings = (await check.run(pkg)).filter((f) => f.reason === CAMPAIGN_REASON || f.reason.startsWith('tarball read failed'));
  return { calls, findings };
}

const copying = (campaignFiles) => ({ files: ['lib/a.js'], capabilities: [], codeBytes: 1, unscanned: 0, redirectFiles: [], campaignFiles });
const BLOCK = { checkId: 'registry-identity', severity: 'block', points: 100, reason: CAMPAIGN_REASON };

describe('campaign block (REQ-188)', () => {
  it('blocks a young package with 2 maintainers whose file copies a campaign', async () => {
    assert.deepEqual((await runWith(packument(), copying(['lib/a.js']))).findings, [BLOCK]);
  });
  it('blocks with an install script or 1 maintainer too', async () => {
    assert.deepEqual((await runWith(packument({ script: 'node x' }), copying(['lib/a.js']))).findings, [BLOCK]);
    assert.deepEqual((await runWith(packument({ maintainers: 1 }), copying(['lib/a.js']))).findings, [BLOCK]);
  });
  it('gives no block with no copy', async () => {
    assert.deepEqual((await runWith(packument(), copying([]))).findings, []);
    assert.deepEqual((await runWith(packument(), { redirectFiles: [] })).findings, []);
  });
  it('reads no tarball for a package 30 days old or older', async () => {
    assert.deepEqual(await runWith(packument({ pkgDays: 30 }), copying(['lib/a.js'])), { calls: 0, findings: [] });
  });
  it('gives one info finding when the read fails', async () => {
    for (const options of [{}, { maintainers: 1 }, { script: 'node x' }]) {
      const { findings } = await runWith(packument(options), new Error('npm tarball request failed with status 500'));
      assert.deepEqual(findings, [{ checkId: 'registry-identity', severity: 'info', points: 0, reason: 'tarball read failed: npm tarball request failed with status 500' }]);
    }
  });
  it('names the campaign rule in the reason', () => {
    assert.equal(CAMPAIGN_REASON, 'package under 30 days old copies the code of a known malware campaign');
  });
});
