---
title: "Discovery - 0000006-build-provenance"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000006-build-provenance

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000005-name-traps-2026-12-12` |
| Git pre-flight | `feat/0000006-build-provenance starts at origin/main (PR #10) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.5.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check with EPSS and KEV weight.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004: the npm registry client and the `registry-identity` check.
  - 0000005: the popular names client and the `name-traps` check.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (check plug-ins), ADR-0011 (run-wide feed failure), ADR-0015 (registry identity), ADR-0016 (name traps).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 733 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None touches provenance, so each stays open.
- The full packument marks each version with provenance in `dist.attestations`, with a URL and a predicate type. `sigstore` has it on 34 of 42 versions.
- `GET /-/npm/v1/attestations/{name}@{version}` on `registry.npmjs.org` answers 200 with Sigstore bundles, or 404 for a version without them.
- Each answer holds an npm publish attestation and an SLSA provenance v1 attestation. Each is a DSSE envelope over an in-toto statement.
- The statement subject is a purl, such as `pkg:npm/%40sigstore/core@2.0.0`, with a hex sha512 of the tarball.
- The provenance names the workflow repository, the ref, and the git commit.
- Bundle v0.2 holds `x509CertificateChain`, and bundle v0.3 holds `certificate`. Log entries use kind `intoto` 0.0.2 or `dsse` 0.0.1. All carry a signed entry timestamp.
- A node:crypto prototype on `sigstore@3.0.0` verified these 5 checks:
  - the DSSE signature
  - the leaf to the Fulcio intermediate and root
  - the Rekor signed entry timestamp
  - the leaf validity at the log time
  - the log body payload hash
- The leaf certificate SAN names the workflow, such as `https://github.com/sigstore/sigstore-js/.github/workflows/release.yml@refs/heads/main`.
- `sigstore/root-signing` serves `targets/trusted_root.json` on `raw.githubusercontent.com`, with 2 Fulcio authorities and 2 Rekor keys.
- The tarball-to-source comparison needs a tarball download, a tar reader, and a GitHub tree call per package. It passes the 8-point budget with provenance, so it moves to row 0000033.
