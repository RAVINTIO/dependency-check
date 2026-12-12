---
title: "Verification Report - 0000004-registry-identity"
summary: "Each acceptance criterion checked by running the CLI against the live npm registry and by named tests."
---
# Verification Report - 0000004-registry-identity

## What ran

- The real CLI scanned 3 local lockfile folders against the live npm registry at `registry.npmjs.org`.
- Each run had no GitHub token in the environment, and no repo file changed.
- The lockfiles sit in the scratchpad: `ok`, `forged`, and `edge`.
- Tests with an injected fetch covered the cases the live registry cannot show, such as a 503.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 one call per name, at most 8 in flight | Tests | verified | `src/scanner/test/registry.test.mjs:62` sends 2 requests for 4 calls. `src/scanner/test/scan.test.mjs` REQ-028 AC-2 saw a peak of 8 with 20 names. |
| Brief AC-2 missing name or version | CLI on `forged` | verified | `no-such-pkg-zz9-x1` got block 80, `package not found`. `flatmap-stream` 0.1.1 got block 80, `version 0.1.1 not found`. Exit 1. |
| Brief AC-3 hash mismatch | CLI on `forged` | verified | `is-number` 7.0.0 with a changed sha512 got block 100, `lockfile sha512 hash differs`. |
| Brief AC-4 tarball URL mismatch | CLI on `forged` | verified | `is-number` with an `evil` tarball URL got block 80. |
| Brief AC-5 brand-new version | CLI on `edge` | verified | `@types/node` 26.6.12, published 2026-12-10, got warn 20, `version published 2 days ago, under 7`. |
| Brief AC-5 brand-new package | Test | verified | `src/scanner/test/registry-identity.test.mjs:268` warns at 10 days. No live package of a known age under 30 days was at hand. |
| Brief AC-6 registry failure | Tests | verified | `src/scanner/test/registry.test.mjs:120` stops the run on a 503. A down registry gave each package an info finding in the REQ-028 scan test. |
| Brief AC-7 skipped entries | CLI on `forged` and `edge` | verified | `priv` on a private host and `norl` with no URL each got info 0. Neither name appears in a registry request. |
| Review fix: differing copies | CLI on `edge` | verified | A nested `is-number` copy with an `evil` URL made `is-number` block 100, `copies of this version in the lockfile carry different hashes or URLs`. |
| Review fix: scoped 404 | CLI on `edge` | verified | `@corp-zz9-private/thing` got info 0, `scoped package not public`. |
| Review fix: plain HTTP | CLI on `edge` | verified | The `http:` tarball URL got warn 20, `resolved URL uses plain HTTP`. |
| Clean lockfile | CLI on `ok` | verified | `is-number` 7.0.0 with its real hash got allow and no registry finding. Exit 0. |
| NFR-028 token isolation | Test | verified | REQ-028 AC-1 in `src/scanner/test/scan.test.mjs` found no `Authorization` header on any registry call, and 0 registry calls on the GitHub fetch. |
