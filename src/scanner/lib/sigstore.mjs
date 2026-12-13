// Sigstore bundle verifier on node:crypto alone (REQ-034, ADR-0017).
// It checks the DSSE signature, the Fulcio chain, the Rekor signed entry
// timestamp, the log body's payload hash, and the leaf validity.

import crypto from 'node:crypto';

import { TRUST_ROOT } from './trust-root.mjs';

/** @typedef {import('./trust-root.mjs').TrustRoot} TrustRoot */

/**
 * @typedef {'ok' | 'signature' | 'trust' | 'malformed'} VerifyStatus
 */

/**
 * @typedef {object} VerifyResult
 * @property {VerifyStatus} status
 * @property {any} statement The parsed in-toto statement, or null when the payload does not parse.
 * @property {string | null} repo The GitHub repo URL from the leaf's source repo extension, or null.
 * @property {string | null} commit The 40-character source commit from the leaf's Fulcio extension, or null.
 */

const IN_TOTO = 'application/vnd.in-toto+json';
const WORKFLOW_URI = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/\.github\/workflows\//;
const INTEGER = /^\d+$/;

/**
 * Builds the DSSE pre-authentication encoding.
 * @param {string} type Payload type.
 * @param {Buffer} payload Payload bytes.
 * @returns {Buffer}
 */
export function pae(type, payload) {
  const head = `DSSEv1 ${Buffer.byteLength(type)} ${type} ${payload.length} `;
  return Buffer.concat([Buffer.from(head), payload]);
}

/**
 * Reads the repo URL from a GitHub workflow URI.
 * @param {unknown} uri For example a Fulcio SAN URI.
 * @returns {string | null} `https://github.com/{owner}/{repo}` in lower case, or null.
 */
export function githubRepo(uri) {
  if (typeof uri !== 'string') return null;
  const match = WORKFLOW_URI.exec(uri);
  return match ? `https://github.com/${match[1]}/${match[2]}`.toLowerCase() : null;
}

/**
 * Verifies a Sigstore bundle that carries a DSSE in-toto envelope.
 * It never throws: any thrown error maps to `malformed`.
 * @param {unknown} bundle The bundle from the npm attestations response.
 * @param {{ root?: TrustRoot }} [options]
 * @returns {VerifyResult}
 */
export function verifyBundle(bundle, { root = TRUST_ROOT } = {}) {
  /** @type {VerifyResult} */
  const result = { status: 'malformed', statement: null, repo: null, commit: null };
  try {
    const parts = parseBundle(bundle);
    if (!parts) return result;
    result.statement = parseStatement(parts.payload);
    ({ repo: result.repo, commit: result.commit } = source(parts.leaf));
    if (!crypto.verify('sha256', pae(parts.payloadType, parts.payload), parts.leaf.publicKey, parts.sig)) {
      result.status = 'signature';
      return result;
    }
    if (result.statement === null) return result;
    result.status = trusted(parts, root) ? 'ok' : 'trust';
    return result;
  } catch {
    return { status: 'malformed', statement: null, repo: null, commit: null };
  }
}

/**
 * @typedef {object} BundleParts
 * @property {string} payloadType
 * @property {Buffer} payload
 * @property {Buffer} sig
 * @property {crypto.X509Certificate} leaf
 * @property {number} integratedTime Seconds since the epoch.
 * @property {number} logIndex
 * @property {Buffer} logId
 * @property {string} canonicalizedBody Base64 log body, as signed.
 * @property {any} body The decoded log body.
 * @property {Buffer | null} set Signed entry timestamp, or null when the entry has none.
 */

/**
 * Extracts and type-checks the fields the verifier needs.
 * @param {any} bundle
 * @returns {BundleParts | null}
 */
function parseBundle(bundle) {
  if (!isObject(bundle) || !isObject(bundle.dsseEnvelope) || !isObject(bundle.verificationMaterial)) return null;
  const env = bundle.dsseEnvelope;
  if (typeof env.payload !== 'string' || env.payloadType !== IN_TOTO) return null;
  if (!Array.isArray(env.signatures) || env.signatures.length !== 1) return null;
  const sig = env.signatures[0];
  if (!isObject(sig) || typeof sig.sig !== 'string' || sig.sig === '') return null;

  const material = bundle.verificationMaterial;
  const rawLeaf = material.certificate?.rawBytes ?? material.x509CertificateChain?.certificates?.[0]?.rawBytes;
  if (typeof rawLeaf !== 'string') return null;

  if (!Array.isArray(material.tlogEntries) || material.tlogEntries.length === 0) return null;
  const entry = material.tlogEntries[0];
  if (!isObject(entry) || !isObject(entry.logId) || typeof entry.logId.keyId !== 'string') return null;
  if (typeof entry.canonicalizedBody !== 'string') return null;
  // A log entry with no signed entry timestamp, such as one from Rekor v2, cannot pass the trust steps.
  const promise = entry.inclusionPromise;
  const setText = isObject(promise) && typeof promise.signedEntryTimestamp === 'string' ? promise.signedEntryTimestamp : null;
  const integratedTime = setText === null ? 0 : toInteger(entry.integratedTime);
  const logIndex = setText === null ? 0 : toInteger(entry.logIndex);
  if (integratedTime === null || logIndex === null) return null;
  const body = JSON.parse(Buffer.from(entry.canonicalizedBody, 'base64').toString('utf8'));
  if (!isObject(body)) return null;

  return {
    payloadType: env.payloadType,
    payload: Buffer.from(env.payload, 'base64'),
    sig: Buffer.from(sig.sig, 'base64'),
    leaf: new crypto.X509Certificate(Buffer.from(rawLeaf, 'base64')),
    integratedTime,
    logIndex,
    logId: Buffer.from(entry.logId.keyId, 'base64'),
    canonicalizedBody: entry.canonicalizedBody,
    body,
    set: setText === null ? null : Buffer.from(setText, 'base64'),
  };
}

/**
 * Runs every trust step; true only when all pass.
 * @param {BundleParts} parts
 * @param {TrustRoot} root
 */
function trusted(parts, root) {
  if (parts.set === null) return false;
  const ms = parts.integratedTime * 1000;
  return leafValidAt(parts.leaf, ms) && chainsToAuthority(parts.leaf, root, ms) && setVerifies(parts, root, ms) && bodyMatches(parts);
}

/**
 * Checks the leaf validity window contains the log time.
 * @param {crypto.X509Certificate} leaf
 * @param {number} ms
 */
function leafValidAt(leaf, ms) {
  return Date.parse(leaf.validFrom) <= ms && ms <= Date.parse(leaf.validTo);
}

/**
 * Checks the leaf chains to the last certificate of a Fulcio authority valid at the log time.
 * @param {crypto.X509Certificate} leaf
 * @param {TrustRoot} root
 * @param {number} ms
 */
function chainsToAuthority(leaf, root, ms) {
  for (const ca of root.certificateAuthorities) {
    if (!inWindow(ms, ca.validFrom, ca.validTo) || ca.certificates.length === 0) continue;
    const chain = [leaf, ...authorityCerts(ca)];
    let ok = true;
    for (let i = 0; ok && i < chain.length - 1; i += 1) {
      ok = chain[i].checkIssued(chain[i + 1]) && chain[i].verify(chain[i + 1].publicKey);
    }
    const top = chain[chain.length - 1];
    if (ok && top.checkIssued(top) && top.verify(top.publicKey)) return true;
  }
  return false;
}

/** @type {WeakMap<object, crypto.X509Certificate[]>} */
const certCache = new WeakMap();

/**
 * Parses an authority's certificates once per authority object.
 * @param {import('./trust-root.mjs').CertificateAuthority} ca
 */
function authorityCerts(ca) {
  let certs = certCache.get(ca);
  if (!certs) {
    certs = ca.certificates.map((b64) => new crypto.X509Certificate(Buffer.from(b64, 'base64')));
    certCache.set(ca, certs);
  }
  return certs;
}

/**
 * Checks the Rekor signed entry timestamp with the matching log key.
 * @param {BundleParts} parts
 * @param {TrustRoot} root
 * @param {number} ms
 */
function setVerifies(parts, root, ms) {
  const tlog = root.tlogs.find((t) => Buffer.from(t.keyId, 'base64').equals(parts.logId));
  if (!tlog || !inWindow(ms, tlog.validFrom, tlog.validTo)) return false;
  let algorithm;
  if (tlog.keyType === 'PKIX_ECDSA_P256_SHA_256') algorithm = 'sha256';
  else if (tlog.keyType === 'PKIX_ED25519') algorithm = null;
  else return false;
  const key = crypto.createPublicKey({ key: Buffer.from(tlog.publicKey, 'base64'), format: 'der', type: 'spki' });
  // Keys stay in sorted order: this is Rekor's canonical JSON.
  const signed = JSON.stringify({
    body: parts.canonicalizedBody,
    integratedTime: parts.integratedTime,
    logID: parts.logId.toString('hex'),
    logIndex: parts.logIndex,
  });
  return crypto.verify(algorithm, Buffer.from(signed), key, /** @type {Buffer} */ (parts.set));
}

/**
 * Checks the log body is an intoto or dsse entry for this payload, this signature, and this leaf.
 * @param {BundleParts} parts
 */
function bodyMatches(parts) {
  const { body } = parts;
  let hash;
  let signatures;
  if (body.kind === 'intoto') {
    hash = body.spec?.content?.payloadHash;
    signatures = body.spec?.content?.envelope?.signatures;
  } else if (body.kind === 'dsse') {
    hash = body.spec?.payloadHash;
    signatures = body.spec?.signatures;
  } else return false;
  if (!isObject(hash) || typeof hash.value !== 'string') return false;
  if (hash.algorithm !== undefined && hash.algorithm !== 'sha256') return false;
  if (hash.value !== crypto.createHash('sha256').update(parts.payload).digest('hex')) return false;
  if (!Array.isArray(signatures) || signatures.length !== 1 || !isObject(signatures[0])) return false;
  const logged = signatures[0];
  // An intoto entry stores the signature as base64 of the base64 text.
  const sigText = body.kind === 'intoto' ? logged.sig : logged.signature;
  const certText = body.kind === 'intoto' ? logged.publicKey : logged.verifier;
  if (typeof sigText !== 'string' || typeof certText !== 'string') return false;
  const sig = body.kind === 'intoto' ? Buffer.from(Buffer.from(sigText, 'base64').toString('utf8'), 'base64') : Buffer.from(sigText, 'base64');
  if (!sig.equals(parts.sig)) return false;
  const cert = new crypto.X509Certificate(Buffer.from(certText, 'base64').toString('utf8'));
  return cert.raw.equals(parts.leaf.raw);
}

/**
 * Parses the payload as a JSON object.
 * @param {Buffer} payload
 * @returns {any}
 */
function parseStatement(payload) {
  try {
    const value = JSON.parse(payload.toString('utf8'));
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}

const GITHUB_ISSUER = 'https://token.actions.githubusercontent.com';
const OID_ISSUER_V1 = '1.3.6.1.4.1.57264.1.1';
const OID_ISSUER_V2 = '1.3.6.1.4.1.57264.1.8';
const OID_SOURCE_REPO = '1.3.6.1.4.1.57264.1.12';
const OID_SOURCE_COMMIT = '1.3.6.1.4.1.57264.1.13';
const COMMIT = /^[0-9a-f]{40}$/;

/**
 * Reads the repo and commit that a GitHub Actions run built from, out of the leaf's Fulcio extensions.
 * The SAN names the workflow file, which a reusable workflow keeps in another repo.
 * @param {crypto.X509Certificate} leaf
 * @returns {{ repo: string | null, commit: string | null }} Both null when the issuer is not GitHub Actions.
 */
function source(leaf) {
  const extensions = fulcioExtensions(leaf.raw);
  const issuer = extensions.get(OID_ISSUER_V2) ?? extensions.get(OID_ISSUER_V1);
  if (issuer !== GITHUB_ISSUER) return { repo: null, commit: null };
  const repo = extensions.get(OID_SOURCE_REPO);
  const commit = extensions.get(OID_SOURCE_COMMIT);
  return {
    repo: typeof repo === 'string' && /^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(repo) ? repo.toLowerCase() : null,
    commit: typeof commit === 'string' && COMMIT.test(commit.toLowerCase()) ? commit.toLowerCase() : null,
  };
}

/**
 * Reads one DER tag, length, and value.
 * @param {Buffer} der
 * @param {number} at
 * @returns {{ tag: number, start: number, end: number }}
 */
function readTlv(der, at) {
  if (at + 2 > der.length) throw new RangeError('DER ends early');
  let length = der[at + 1];
  let start = at + 2;
  if (length & 0x80) {
    const bytes = length & 0x7f;
    if (bytes === 0 || bytes > 4) throw new RangeError('DER length unsupported');
    length = 0;
    for (let i = 0; i < bytes; i += 1) length = length * 256 + der[start + i];
    start += bytes;
  }
  const end = start + length;
  if (end > der.length) throw new RangeError('DER value ends early');
  return { tag: der[at], start, end };
}

/**
 * Returns the children of a constructed DER value.
 * @param {Buffer} der
 * @param {{ start: number, end: number }} parent
 */
function children(der, parent) {
  const out = [];
  for (let at = parent.start; at < parent.end; ) {
    const node = readTlv(der, at);
    out.push(node);
    at = node.end;
  }
  return out;
}

/**
 * Decodes a DER object identifier to dotted form.
 * @param {Buffer} bytes
 */
function dottedOid(bytes) {
  const parts = [Math.floor(bytes[0] / 40), bytes[0] % 40];
  let value = 0;
  for (const byte of bytes.subarray(1)) {
    value = value * 128 + (byte & 0x7f);
    if (!(byte & 0x80)) {
      parts.push(value);
      value = 0;
    }
  }
  return parts.join('.');
}

/**
 * Maps each Fulcio extension OID of a certificate to its text value.
 * It walks the TBSCertificate extensions, so text inside other fields never matches.
 * @param {Buffer} der
 * @returns {Map<string, string>}
 */
function fulcioExtensions(der) {
  const values = new Map();
  const cert = readTlv(der, 0);
  const tbs = children(der, cert)[0];
  const wrapper = children(der, tbs).find((node) => node.tag === 0xa3);
  if (!wrapper) return values;
  const list = children(der, wrapper)[0];
  for (const extension of children(der, list)) {
    const [id, ...rest] = children(der, extension);
    const octets = rest[rest.length - 1];
    if (!id || id.tag !== 0x06 || !octets || octets.tag !== 0x04) continue;
    const oid = dottedOid(der.subarray(id.start, id.end));
    if (!oid.startsWith('1.3.6.1.4.1.57264.1.')) continue;
    const inner = der.subarray(octets.start, octets.end);
    // Extensions from .1.8 on hold a DER UTF8String. Older ones hold the raw text.
    if (inner[0] === 0x0c) {
      const text = readTlv(inner, 0);
      values.set(oid, inner.subarray(text.start, text.end).toString('utf8'));
    } else {
      values.set(oid, inner.toString('utf8'));
    }
  }
  return values;
}

/**
 * @param {number} ms
 * @param {string} from
 * @param {string | null} to
 */
function inWindow(ms, from, to) {
  return Date.parse(from) <= ms && (to === null || to === undefined || ms <= Date.parse(to));
}

/**
 * Accepts a non-negative safe integer or a decimal string of one.
 * @param {unknown} value
 * @returns {number | null}
 */
function toInteger(value) {
  const n = typeof value === 'string' && INTEGER.test(value) ? Number(value) : value;
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n : null;
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, any>}
 */
function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
