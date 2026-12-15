# Execution Plan - vcpkg-baseline-resolution

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000070-vcpkg-baseline-resolution
**Version:** 0.37.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-113-baseline-versions.md](requirements/req-113-baseline-versions.md) | Each vcpkg port reads its version from the baseline file |
| [req-114-baseline-fallback.md](requirements/req-114-baseline-fallback.md) | A failed baseline read keeps each label and names the cause |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-119 | Reliability | Stability | Every 0.36.0 form keeps its packages, findings, and decisions | The existing suite passes |
| NFR-120 | Performance | Bounded reads | One fetch per baseline commit per scan, at most 5,000,000 bytes | Test counts fetches |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://raw.githubusercontent.com/microsoft/vcpkg/{commit}/versions/baseline.json | The vcpkg baseline file at a commit (consumed) | Baseline versions |

## Data Model Summary

No schema change. vcpkg records gain real versions in place of labels. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| RAW[raw.githubusercontent.com: vcpkg baseline]
    CLI -->|read| SRC[vcpkg.json]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Parse without a remote keeps labels | `src/scanner/test/cpp-inventory.test.mjs:53` expects labels. No edit | U1 |
| Reader rules change | `src/scanner/test/stackage.test.mjs:128` and `:139` read snapshots. No edit | U2 |
| New test file | `vcpkg-baseline.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/cpp-manifests.mjs | 3a17501 | U1 |
| src/scanner/lib/ecosystems.mjs | 83b943f | U1 |
| src/scanner/lib/stackage.mjs | 8cfab1c | U2 |
| src/scanner/test/vcpkg-baseline.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/cpp-manifests.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/vcpkg-baseline.test.mjs | 1 | U2 serves its spec | none |
| U2 | U1 | src/scanner/lib/stackage.mjs, src/scanner/test/vcpkg-baseline.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/cpp-packages.md, docs/architecture-overview.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-048 | A commit path serves the file as the commit holds it | A port reads a wrong version |

## Open Questions

None.
