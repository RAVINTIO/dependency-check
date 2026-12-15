// Covers private pub hosts and Hex repos (REQ-133).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { parsePubspecLock } from '../lib/pubspec-lock.mjs';
import { parseMixLock } from '../lib/mix-lock.mjs';
import { createPubInfoClient } from '../lib/pub-info.mjs';
import { createHexInfoClient } from '../lib/hex-info.mjs';

const SHA = 'a'.repeat(64);

/** @param {string} url */
const pubEntry = (name, url) => `  ${name}:
    dependency: "direct main"
    description:
      name: ${name}
      sha256: "${SHA}"
      url: "${url}"
    source: hosted
    version: "1.2.0"
`;

const PUB = `packages:
${pubEntry('acme_core', 'https://pub.acme.example/')}${pubEntry('http', 'https://pub.dev')}${pubEntry('path', 'https://pub.dartlang.org')}sdks:
  dart: ">=3.0.0 <4.0.0"
`;

const MIX = `%{
  "acme": {:hex, :acme, "1.0.0", "${SHA}", [:mix], [], "hexpm:acme", "${SHA}"},
  "decimal": {:hex, :decimal, "2.1.1", "${SHA}", [:mix], [], "hexpm", "${SHA}"},
  "plug": {:hex, :plug, "1.3.0", "${SHA}", [:mix], [{:mime, "~> 1.0", [hex: :mime, repo: "hexpm", optional: false]}], "hexpm"},
}
`;

/** A fetch that fails the test if any request goes out. */
const noFetch = async () => {
  throw new Error('a private entry sent a request');
};

describe('REQ-133 private registry hosts', () => {
  const pub = parsePubspecLock(PUB).packages;
  const mix = parseMixLock(MIX).packages;
  const by = (/** @type {any[]} */ list, /** @type {string} */ name) => list.find((p) => p.name === name);

  it('AC-1 marks a private pub host and sends no pub.dev request', async () => {
    const pkg = by(pub, 'acme_core');
    assert.equal(pkg.resolved, 'https://pub.acme.example/packages/acme_core/versions/1.2.0.tar.gz');
    const info = await createPubInfoClient({ fetch: noFetch }).info(pkg);
    assert.equal(info?.found, false);
  });

  it('AC-2 marks a private Hex repo and sends no hex.pm request', async () => {
    const pkg = by(mix, 'acme');
    assert.equal(pkg.resolved, 'hex:hexpm:acme/acme@1.0.0');
    const info = await createHexInfoClient({ fetch: noFetch }).info(pkg);
    assert.equal(info?.found, false);
  });

  it('AC-3 keeps public entries unmarked', () => {
    assert.equal(by(pub, 'http').resolved, null);
    assert.equal(by(pub, 'path').resolved, null);
    assert.equal(by(mix, 'decimal').resolved, null);
    assert.equal(by(mix, 'plug').resolved, null);
  });
});
