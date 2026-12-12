// Covers the Sigstore bundle verifier: DSSE signature, Fulcio chain, Rekor
// signed entry timestamp, log body hash, and leaf validity (REQ-034).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';

import { verifyBundle, githubRepo, pae } from '../lib/sigstore.mjs';
import { TRUST_ROOT } from '../lib/trust-root.mjs';

const SLSA = 'https://slsa.dev/provenance/v1';

/**
 * Loads the SLSA provenance bundle from an attestations fixture.
 * @param {string} name
 * @returns {any}
 */
function loadBundle(name) {
  const url = new URL(`./fixtures/sigstore/${name}`, import.meta.url);
  const body = JSON.parse(readFileSync(url, 'utf8'));
  return body.attestations.find((/** @type {any} */ a) => a.predicateType === SLSA).bundle;
}

const SIGSTORE = loadBundle('sigstore-3.0.0.json');
const VITE = loadBundle('vite-8.4.2.json');

/**
 * Returns a deep copy, so a test can change it freely.
 * @param {any} value
 * @returns {any}
 */
const clone = (value) => structuredClone(value);

/**
 * Flips the low bit of one byte in a base64 string.
 * @param {string} b64
 * @param {number} index
 */
function flipByte(b64, index) {
  const buf = Buffer.from(b64, 'base64');
  buf[index] ^= 1;
  return buf.toString('base64');
}

// Minimal DER encoder, enough to build a self-signed X.509 certificate.

/**
 * @param {number} tag
 * @param {Buffer} body
 */
function tlv(tag, body) {
  const len = body.length;
  let head;
  if (len < 0x80) head = Buffer.from([tag, len]);
  else if (len < 0x100) head = Buffer.from([tag, 0x81, len]);
  else head = Buffer.from([tag, 0x82, len >> 8, len & 0xff]);
  return Buffer.concat([head, body]);
}
const seq = (/** @type {Buffer[]} */ ...parts) => tlv(0x30, Buffer.concat(parts));
/** @param {string} dotted */
function oid(dotted) {
  const [a, b, ...rest] = dotted.split('.').map(Number);
  const bytes = [a * 40 + b];
  for (const n of rest) {
    const groups = [n & 0x7f];
    for (let v = n >> 7; v > 0; v >>= 7) groups.unshift((v & 0x7f) | 0x80);
    bytes.push(...groups);
  }
  return tlv(0x06, Buffer.from(bytes));
}
/** @param {number} ms */
function utcTime(ms) {
  const iso = new Date(ms).toISOString();
  const text = iso.slice(2, 4) + iso.slice(5, 7) + iso.slice(8, 10) + iso.slice(11, 13) + iso.slice(14, 16) + iso.slice(17, 19) + 'Z';
  return tlv(0x17, Buffer.from(text));
}

/**
 * Builds a self-signed P-256 certificate with a URI SAN.
 * @param {{ notBefore: number, notAfter: number, san: string }} opts
 */
function selfSignedCert({ notBefore, notAfter, san, issuer, sourceRepo }) {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const name = seq(tlv(0x31, seq(oid('2.5.4.3'), tlv(0x0c, Buffer.from('self-made')))));
  const sigAlg = seq(oid('1.2.840.10045.4.3.2'));
  const sanExt = seq(oid('2.5.29.17'), tlv(0x04, seq(tlv(0x86, Buffer.from(san)))));
  const tbs = seq(
    tlv(0xa0, tlv(0x02, Buffer.from([2]))),
    tlv(0x02, Buffer.from([1])),
    sigAlg,
    name,
    seq(utcTime(notBefore), utcTime(notAfter)),
    name,
    publicKey.export({ type: 'spki', format: 'der' }),
    tlv(0xa3, seq(sanExt, ...fulcioExtensions({ issuer, sourceRepo }))),
  );
  const sig = crypto.sign('sha256', tbs, privateKey);
  const der = seq(tbs, sigAlg, tlv(0x03, Buffer.concat([Buffer.from([0]), sig])));
  return { der, privateKey };
}

/**
 * Builds the Fulcio issuer (v2) and source repository extensions that are set.
 * @param {{ issuer?: string, sourceRepo?: string }} values
 */
function fulcioExtensions({ issuer, sourceRepo }) {
  const ext = (dotted, value) => seq(oid(dotted), tlv(0x04, tlv(0x0c, Buffer.from(value))));
  const out = [];
  if (issuer) out.push(ext('1.3.6.1.4.1.57264.1.8', issuer));
  if (sourceRepo) out.push(ext('1.3.6.1.4.1.57264.1.12', sourceRepo));
  return out;
}

/**
 * Re-signs the DSSE envelope with a self-made key and swaps in its certificate.
 * @param {any} bundle
 * @param {Buffer} [payload] Optional replacement payload.
 */
function resignWithSelfMadeCert(bundle, payload, extensions = {}) {
  const out = clone(bundle);
  if (payload) out.dsseEnvelope.payload = payload.toString('base64');
  const time = Number(out.verificationMaterial.tlogEntries[0].integratedTime) * 1000;
  const { der, privateKey } = selfSignedCert({
    notBefore: time - 60_000,
    notAfter: time + 600_000,
    san: 'https://github.com/sigstore/sigstore-js/.github/workflows/release.yml@refs/heads/main',
    ...extensions,
  });
  const env = out.dsseEnvelope;
  const sig = crypto.sign('sha256', pae(env.payloadType, Buffer.from(env.payload, 'base64')), privateKey);
  env.signatures[0].sig = sig.toString('base64');
  delete out.verificationMaterial.x509CertificateChain;
  out.verificationMaterial.certificate = { rawBytes: der.toString('base64') };
  return { bundle: out, der };
}

/**
 * Points an intoto log body at the bundle's own signature and certificate, as Rekor would.
 * @param {any} bundle
 * @param {Buffer} der
 */
function rebindBody(bundle, der) {
  const entry = bundle.verificationMaterial.tlogEntries[0];
  const body = JSON.parse(Buffer.from(entry.canonicalizedBody, 'base64').toString('utf8'));
  const signature = body.spec.content.envelope.signatures[0];
  signature.sig = Buffer.from(bundle.dsseEnvelope.signatures[0].sig).toString('base64');
  signature.publicKey = Buffer.from(new crypto.X509Certificate(der).toString()).toString('base64');
  entry.canonicalizedBody = Buffer.from(JSON.stringify(body)).toString('base64');
}

/**
 * Returns a root that trusts a self-made certificate and a re-signed log key.
 * @param {any} bundle
 * @param {Buffer} der
 */
function selfMadeRoot(bundle, der) {
  rebindBody(bundle, der);
  const root = resignSet(bundle);
  return {
    ...root,
    certificateAuthorities: [{ validFrom: '2020-01-01T00:00:00Z', validTo: null, certificates: [der.toString('base64')] }],
  };
}

/**
 * Re-signs the first tlog entry's SET with a fresh log key and returns a root
 * that trusts that key, so a test can isolate the later trust steps.
 * @param {any} bundle
 * @param {'ec' | 'ed25519'} [type]
 */
function resignSet(bundle, type = 'ec') {
  const { privateKey, publicKey } =
    type === 'ec'
      ? crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' })
      : crypto.generateKeyPairSync('ed25519');
  const spki = publicKey.export({ type: 'spki', format: 'der' });
  const keyId = crypto.createHash('sha256').update(spki).digest();
  const entry = bundle.verificationMaterial.tlogEntries[0];
  entry.logId.keyId = keyId.toString('base64');
  const set = JSON.stringify({
    body: entry.canonicalizedBody,
    integratedTime: Number(entry.integratedTime),
    logID: keyId.toString('hex'),
    logIndex: Number(entry.logIndex),
  });
  const sig = crypto.sign(type === 'ec' ? 'sha256' : null, Buffer.from(set), privateKey);
  entry.inclusionPromise.signedEntryTimestamp = sig.toString('base64');
  const root = {
    ...TRUST_ROOT,
    tlogs: [
      {
        keyId: keyId.toString('base64'),
        validFrom: '2020-01-01T00:00:00Z',
        validTo: null,
        keyType: type === 'ec' ? 'PKIX_ECDSA_P256_SHA_256' : 'PKIX_ED25519',
        publicKey: spki.toString('base64'),
      },
    ],
  };
  return root;
}

describe('REQ-034 Sigstore verify', () => {
  it('AC-1: the real sigstore@3.0.0 bundle verifies with the sigstore-js repo', () => {
    const result = verifyBundle(SIGSTORE);
    assert.equal(result.status, 'ok');
    assert.equal(result.repo, 'https://github.com/sigstore/sigstore-js');
    assert.equal(result.statement._type, 'https://in-toto.io/Statement/v1');
    assert.equal(result.statement.subject[0].name, 'pkg:npm/sigstore@3.0.0');
  });

  it('AC-1: the real vite@8.4.2 bundle (v0.3, dsse log body) verifies', () => {
    const result = verifyBundle(VITE);
    assert.equal(result.status, 'ok');
    assert.equal(result.repo, 'https://github.com/vitejs/vite');
    assert.equal(result.statement.subject[0].name, 'pkg:npm/vite@8.4.2');
  });

  it('AC-1: the default root is the pinned TRUST_ROOT', () => {
    assert.deepEqual(verifyBundle(SIGSTORE, { root: TRUST_ROOT }).status, 'ok');
    assert.equal(TRUST_ROOT.source.commit, '41971fc68506fe5a0aa2dd85d7f7346d518cc742');
    assert.ok(Object.isFrozen(TRUST_ROOT));
    assert.ok(Object.isFrozen(TRUST_ROOT.tlogs[0]));
    assert.equal(TRUST_ROOT.certificateAuthorities.length, 2);
    assert.equal(TRUST_ROOT.tlogs.length, 2);
  });

  it('AC-1: a SET signed by an Ed25519 log key verifies', () => {
    const bundle = clone(SIGSTORE);
    const root = resignSet(bundle, 'ed25519');
    assert.equal(verifyBundle(bundle, { root }).status, 'ok');
  });

  it('AC-1: numeric integratedTime and logIndex are accepted', () => {
    const bundle = clone(SIGSTORE);
    const entry = bundle.verificationMaterial.tlogEntries[0];
    entry.integratedTime = Number(entry.integratedTime);
    entry.logIndex = Number(entry.logIndex);
    assert.equal(verifyBundle(bundle).status, 'ok');
  });

  it('AC-2: one changed payload byte gives signature', () => {
    for (const source of [SIGSTORE, VITE]) {
      const bundle = clone(source);
      // Byte 3 sits inside the "_type" key, so the JSON still parses.
      bundle.dsseEnvelope.payload = flipByte(bundle.dsseEnvelope.payload, 3);
      const result = verifyBundle(bundle);
      assert.equal(result.status, 'signature');
      assert.equal(typeof result.statement, 'object');
      assert.notEqual(result.statement, null);
    }
  });

  it('AC-2: one changed signature byte gives signature', () => {
    for (const source of [SIGSTORE, VITE]) {
      const bundle = clone(source);
      const sig = bundle.dsseEnvelope.signatures[0];
      sig.sig = flipByte(sig.sig, 10);
      assert.equal(verifyBundle(bundle).status, 'signature');
    }
  });

  it('AC-3: a bundle re-signed with a self-made certificate gives trust', () => {
    const { bundle } = resignWithSelfMadeCert(SIGSTORE);
    const result = verifyBundle(bundle);
    assert.equal(result.status, 'trust');
    assert.equal(result.repo, null);
  });

  it('AC-3: the self-made certificate verifies once its own root and log are trusted (control)', () => {
    const { bundle, der } = resignWithSelfMadeCert(SIGSTORE);
    assert.equal(verifyBundle(bundle, { root: selfMadeRoot(bundle, der) }).status, 'ok');
  });

  it('gives trust when the log entry names another certificate than the leaf', () => {
    const { bundle, der } = resignWithSelfMadeCert(SIGSTORE);
    const root = {
      ...resignSet(bundle),
      certificateAuthorities: [{ validFrom: '2020-01-01T00:00:00Z', validTo: null, certificates: [der.toString('base64')] }],
    };
    assert.equal(verifyBundle(bundle, { root }).status, 'trust');
  });

  it('reads the repo from the Fulcio source repository extension, not the SAN', () => {
    const extensions = { issuer: 'https://token.actions.githubusercontent.com', sourceRepo: 'https://github.com/Acme/Widget' };
    const { bundle, der } = resignWithSelfMadeCert(SIGSTORE, undefined, extensions);
    const result = verifyBundle(bundle, { root: selfMadeRoot(bundle, der) });
    assert.equal(result.status, 'ok');
    assert.equal(result.repo, 'https://github.com/acme/widget');
  });

  it('gives a null repo when the certificate issuer is not GitHub Actions', () => {
    const extensions = { issuer: 'https://accounts.google.com', sourceRepo: 'https://github.com/acme/widget' };
    const { bundle, der } = resignWithSelfMadeCert(SIGSTORE, undefined, extensions);
    const result = verifyBundle(bundle, { root: selfMadeRoot(bundle, der) });
    assert.equal(result.status, 'ok');
    assert.equal(result.repo, null);
  });

  it('gives trust, not malformed, for a log entry with no inclusion promise', () => {
    const bundle = clone(SIGSTORE);
    delete bundle.verificationMaterial.tlogEntries[0].inclusionPromise;
    assert.equal(verifyBundle(bundle).status, 'trust');
  });

  it('AC-3: a root whose authorities do not issue the leaf gives trust', () => {
    const root = { ...TRUST_ROOT, certificateAuthorities: [TRUST_ROOT.certificateAuthorities[0]] };
    assert.equal(verifyBundle(SIGSTORE, { root }).status, 'trust');
    const late = {
      ...TRUST_ROOT,
      certificateAuthorities: TRUST_ROOT.certificateAuthorities.map((ca) => ({ ...ca, validFrom: '2099-01-01T00:00:00Z' })),
    };
    assert.equal(verifyBundle(SIGSTORE, { root: late }).status, 'trust');
  });

  it('AC-3: a leaf swapped for the Fulcio intermediate gives signature or trust, never ok', () => {
    const bundle = clone(SIGSTORE);
    const intermediate = TRUST_ROOT.certificateAuthorities[1].certificates[0];
    bundle.verificationMaterial.x509CertificateChain.certificates[0].rawBytes = intermediate;
    assert.notEqual(verifyBundle(bundle).status, 'ok');
  });

  it('AC-3: a changed integratedTime gives trust', () => {
    for (const source of [SIGSTORE, VITE]) {
      const bundle = clone(source);
      const entry = bundle.verificationMaterial.tlogEntries[0];
      entry.integratedTime = String(Number(entry.integratedTime) + 1);
      assert.equal(verifyBundle(bundle).status, 'trust');
    }
  });

  it('AC-3: a re-signed SET with a time outside the leaf validity gives trust', () => {
    const bundle = clone(SIGSTORE);
    const entry = bundle.verificationMaterial.tlogEntries[0];
    entry.integratedTime = String(Number(entry.integratedTime) + 3600);
    const root = resignSet(bundle);
    assert.equal(verifyBundle(bundle, { root }).status, 'trust');
  });

  it('AC-3: a re-signed SET with an unchanged body verifies (control)', () => {
    const bundle = clone(VITE);
    const root = resignSet(bundle);
    assert.equal(verifyBundle(bundle, { root }).status, 'ok');
  });

  it('AC-3: a log key outside its validity window gives trust', () => {
    const bundle = clone(SIGSTORE);
    const root = resignSet(bundle);
    const late = { ...root, tlogs: root.tlogs.map((t) => ({ ...t, validFrom: '2099-01-01T00:00:00Z' })) };
    assert.equal(verifyBundle(bundle, { root: late }).status, 'trust');
  });

  it('AC-3: an unknown tlog key gives trust', () => {
    const bundle = clone(SIGSTORE);
    bundle.verificationMaterial.tlogEntries[0].logId.keyId = Buffer.alloc(32, 7).toString('base64');
    assert.equal(verifyBundle(bundle).status, 'trust');
    assert.equal(verifyBundle(SIGSTORE, { root: { ...TRUST_ROOT, tlogs: [] } }).status, 'trust');
  });

  it('AC-3: a payload hash mismatch in the log body gives trust', () => {
    for (const source of [SIGSTORE, VITE]) {
      const bundle = clone(source);
      const entry = bundle.verificationMaterial.tlogEntries[0];
      const body = JSON.parse(Buffer.from(entry.canonicalizedBody, 'base64').toString('utf8'));
      const hash = body.kind === 'intoto' ? body.spec.content.payloadHash : body.spec.payloadHash;
      hash.value = '0'.repeat(64);
      entry.canonicalizedBody = Buffer.from(JSON.stringify(body)).toString('base64');
      // Plain trust root: the SET no longer matches the body.
      assert.equal(verifyBundle(bundle).status, 'trust');
      // Re-signed SET: only the payload hash step fails.
      const root = resignSet(bundle);
      assert.equal(verifyBundle(bundle, { root }).status, 'trust');
    }
  });

  it('AC-3: a log body of another kind gives trust', () => {
    const bundle = clone(VITE);
    const entry = bundle.verificationMaterial.tlogEntries[0];
    const body = JSON.parse(Buffer.from(entry.canonicalizedBody, 'base64').toString('utf8'));
    body.kind = 'hashedrekord';
    entry.canonicalizedBody = Buffer.from(JSON.stringify(body)).toString('base64');
    const root = resignSet(bundle);
    assert.equal(verifyBundle(bundle, { root }).status, 'trust');
  });

  it('gives malformed, without throwing, for garbage input', () => {
    for (const input of [null, undefined, {}, [], 'bundle', 42, { dsseEnvelope: 'x' }]) {
      const result = verifyBundle(input);
      assert.deepEqual(result, { status: 'malformed', statement: null, repo: null, commit: null });
    }
  });

  it('gives malformed for each missing or wrong-typed field', () => {
    /** @type {Array<[string, (b: any) => void]>} */
    const cases = [
      ['no envelope', (b) => delete b.dsseEnvelope],
      ['no payload', (b) => delete b.dsseEnvelope.payload],
      ['numeric payload', (b) => (b.dsseEnvelope.payload = 5)],
      ['other payloadType', (b) => (b.dsseEnvelope.payloadType = 'application/json')],
      ['no signatures', (b) => (b.dsseEnvelope.signatures = [])],
      ['two signatures', (b) => b.dsseEnvelope.signatures.push(b.dsseEnvelope.signatures[0])],
      ['signature not a string', (b) => (b.dsseEnvelope.signatures[0].sig = null)],
      ['no verification material', (b) => delete b.verificationMaterial],
      ['no certificate', (b) => delete b.verificationMaterial.x509CertificateChain],
      ['garbage certificate', (b) => (b.verificationMaterial.x509CertificateChain.certificates[0].rawBytes = 'AAAA')],
      ['no tlog entries', (b) => (b.verificationMaterial.tlogEntries = [])],
      ['no log id', (b) => delete b.verificationMaterial.tlogEntries[0].logId],
      ['bad integratedTime', (b) => (b.verificationMaterial.tlogEntries[0].integratedTime = 'soon')],
      ['bad logIndex', (b) => (b.verificationMaterial.tlogEntries[0].logIndex = -1)],
      ['no body', (b) => delete b.verificationMaterial.tlogEntries[0].canonicalizedBody],
    ];
    for (const [label, mutate] of cases) {
      const bundle = clone(SIGSTORE);
      mutate(bundle);
      assert.equal(verifyBundle(bundle).status, 'malformed', label);
    }
  });

  it('gives malformed when a validly signed payload is not a JSON object', () => {
    for (const text of ['not json', '[1]', 'null']) {
      const { bundle, der } = resignWithSelfMadeCert(SIGSTORE, Buffer.from(text));
      const root = {
        ...TRUST_ROOT,
        certificateAuthorities: [{ validFrom: '2020-01-01T00:00:00Z', validTo: null, certificates: [der.toString('base64')] }],
      };
      const result = verifyBundle(bundle, { root });
      assert.equal(result.status, 'malformed', text);
      assert.equal(result.statement, null);
    }
  });

  it('gives a null statement when a failed signature covers a non-JSON payload', () => {
    const bundle = clone(SIGSTORE);
    bundle.dsseEnvelope.payload = Buffer.from('not json').toString('base64');
    assert.deepEqual(verifyBundle(bundle), {
      status: 'signature',
      statement: null,
      repo: 'https://github.com/sigstore/sigstore-js',
      commit: '3a57a741bfb9f7c3bca69b63e170fc28e9432e69',
    });
  });

  it('verifies the real bundle 100 times in under 2 s', () => {
    const start = performance.now();
    for (let i = 0; i < 100; i += 1) assert.equal(verifyBundle(SIGSTORE).status, 'ok');
    assert.ok(performance.now() - start < 2000);
  });
});

describe('REQ-040 source diff wiring: verifier commit', () => {
  it('returns the source commit of each real bundle from its Fulcio extension', () => {
    assert.equal(verifyBundle(SIGSTORE).commit, '3a57a741bfb9f7c3bca69b63e170fc28e9432e69');
    assert.equal(verifyBundle(VITE).commit, 'e6dcf986d63006cf31fdaa3dc31fdfa4237f11b6');
  });

  it('gives a null commit for a malformed bundle', () => {
    assert.equal(verifyBundle({}).commit, null);
  });
});

describe('githubRepo', () => {
  it('reads the repo from a GitHub workflow URI, lower-cased', () => {
    assert.equal(
      githubRepo('https://github.com/Sigstore/Sigstore-JS/.github/workflows/release.yml@refs/heads/main'),
      'https://github.com/sigstore/sigstore-js',
    );
  });

  it('returns null for other URIs and non-strings', () => {
    assert.equal(githubRepo('https://gitlab.com/a/b/.github/workflows/x.yml'), null);
    assert.equal(githubRepo('https://github.com/a/b'), null);
    assert.equal(githubRepo(undefined), null);
    assert.equal(githubRepo(7), null);
  });
});

describe('pae', () => {
  it('builds the DSSE pre-authentication encoding', () => {
    assert.equal(pae('t', Buffer.from('ab')).toString(), 'DSSEv1 1 t 2 ab');
    assert.equal(pae('é', Buffer.from('')).toString(), 'DSSEv1 2 é 0 ');
  });
});
