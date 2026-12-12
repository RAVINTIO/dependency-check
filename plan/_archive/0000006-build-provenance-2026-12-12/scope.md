---
title: "Scope - build-provenance"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.6.0"
---
# Scope - build-provenance

**Feature:** 0000006-build-provenance
**Version:** 0.6.0

## In Scope
- An attestation client that fetches each attested version's bundles once per run.
- A Sigstore verifier for the SLSA provenance bundle, with node:crypto and an embedded trust root.
- Rules for the subject, the signature, the trust chain, the source repo, and a dropped attestation.
- Provenance marks and the repository URL in the registry client's slim cache.

## Out of Scope
- The npm publish attestation, which npm signs with its own key.
- Merkle inclusion proofs and RFC 3161 timestamps. The signed entry timestamp covers the log.
- Trust root refresh through TUF.
- Provenance from builders other than GitHub Actions.
- An availability target for a local CLI.

## Deferred
- The tarball-to-source file diff, in row 0000033-source-diff.
