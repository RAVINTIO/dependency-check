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
 * @property {string | null} repo The GitHub repo URL from the leaf SAN, or null.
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
  const result = { status: 'malformed', statement: null, repo: null };
  try {
    const parts = parseBundle(bundle);
    if (!parts) return result;
    result.statement = parseStatement(parts.payload);
    result.repo = sanRepo(parts.leaf);
    if (!crypto.verify('sha256', pae(parts.payloadType, parts.payload), parts.leaf.publicKey, parts.sig)) {
      result.status = 'signature';
      return result;
    }
    if (result.statement === null) return result;
    result.status = trusted(parts, root) ? 'ok' : 'trust';
    return result;
  } catch {
    return { status: 'malformed', statement: null, repo: null };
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
 * @property {Buffer} set Signed entry timestamp.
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
  if (!isObject(entry.inclusionPromise) || typeof entry.inclusionPromise.signedEntryTimestamp !== 'string') return null;
  if (typeof entry.canonicalizedBody !== 'string') return null;
  const integratedTime = toInteger(entry.integratedTime);
  const logIndex = toInteger(entry.logIndex);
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
    set: Buffer.from(entry.inclusionPromise.signedEntryTimestamp, 'base64'),
  };
}

/**
 * Runs every trust step; true only when all pass.
 * @param {BundleParts} parts
 * @param {TrustRoot} root
 */
function trusted(parts, root) {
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
  return crypto.verify(algorithm, Buffer.from(signed), key, parts.set);
}

/**
 * Checks the log body is an intoto or dsse entry whose payload hash matches.
 * @param {BundleParts} parts
 */
function bodyMatches(parts) {
  const { body } = parts;
  let hash;
  if (body.kind === 'intoto') hash = body.spec?.content?.payloadHash;
  else if (body.kind === 'dsse') hash = body.spec?.payloadHash;
  else return false;
  if (!isObject(hash) || typeof hash.value !== 'string') return false;
  if (hash.algorithm !== undefined && hash.algorithm !== 'sha256') return false;
  return hash.value === crypto.createHash('sha256').update(parts.payload).digest('hex');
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

/**
 * Reads the first GitHub workflow repo from the leaf's URI SANs.
 * @param {crypto.X509Certificate} leaf
 * @returns {string | null}
 */
function sanRepo(leaf) {
  const san = leaf.subjectAltName ?? '';
  for (const part of san.split(/,\s*/)) {
    if (!part.startsWith('URI:')) continue;
    const repo = githubRepo(part.slice(4).replace(/^"|"$/g, ''));
    if (repo) return repo;
  }
  return null;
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
