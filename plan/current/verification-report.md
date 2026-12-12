---
title: "Verification Report - 0000006-build-provenance"
summary: "Each acceptance criterion checked by running the CLI and the scan against the live npm registry, and by named tests."
---
# Verification Report - 0000006-build-provenance

## What ran

- The real CLI scanned 2 local lockfile folders, `ok` and `drop`, in the scratchpad. Both used the live registry at `registry.npmjs.org`.
- A probe script ran `runScan` on `ok` and on `forged` with a spying feed fetch. A second run forced a 503 on the attestations path.
- Each run had no GitHub token in the environment, and no repo file changed.
- Tests covered the cases the live registry cannot show, such as a forged signature or an untrusted certificate.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 one call per version, at most 8 at once | Probe and tests | verified | 3 attested versions got 3 calls, with no `Authorization` header. `src/scanner/test/build-provenance.test.mjs` saw 20 calls for 20 versions with a peak of 8 or less. |
| Brief AC-2 subject differs | Probe on `forged` | verified | `sigstore` 3.0.0 with a forged sha512 got block 100, `provenance subject differs`. |
| Brief AC-3 signature fails | Tests | verified | `src/scanner/test/sigstore.test.mjs:242` and `:254` give `signature` for 1 changed byte. The rules test at `src/scanner/test/build-provenance.test.mjs:106` gives block 100. |
| Brief AC-4 trust gap | Tests | verified | `src/scanner/test/sigstore.test.mjs:263` gives `trust` for a self-made certificate. The rules warn with 40. |
| Brief AC-5 drop | CLI on `drop` | verified | `axios` 1.13.3 and `undici` 6.21.3 got warn 40. The `semver` 5.7.2 backport and the `zod` 4.1.6 beta got no finding. |
| Brief AC-6 verified, and never attested | CLI on `ok` | verified | `sigstore` 3.0.0, `@sigstore/core` 2.0.0, and `vite` 8.4.2 got info 0, `npm provenance verified`. `left-pad` and `npm` got no finding. |
| Brief AC-7 lookup failure | Probe with a 503 | verified | Each of the 3 attested versions got 1 info finding, `provenance lookup failed`, and the scan finished. |
| Review fix: signer identity | Tests | verified | A bundle with no GitHub Actions issuer gives a null repo and a 40-point warn. The repo comes from the Fulcio source repository extension. |
| Review fix: log binding | Test | verified | `src/scanner/test/sigstore.test.mjs:275` gives `trust` when the log entry names another certificate. |
| Monorepo repository field | CLI on `ok` | verified | `vite` declares `packages/vite` as a directory and still verified. |
