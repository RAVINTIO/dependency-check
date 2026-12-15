# Execution Plan - rust-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000057-rust-registry-checks
**Version:** 0.42.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-122-rust-checks.md](requirements/req-122-rust-checks.md) | The licence and maintenance checks serve crates |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-129 | Performance | Reads | At most one deps.dev read per crate version per scan | Test counts fetch calls |
| NFR-130 | Reliability | Stability | Every 0.41.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.deps.dev/v3/systems/cargo/packages/{name}/versions/{version} | deps.dev version data (consumed) | Rust checks |

## Data Model Summary

No schema change. crates gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| DD[deps.dev versions and Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain Cargo | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| Cargo records reach both checks | `src/scanner/test/cargo-lock.test.mjs:127` builds an SBOM and calls neither check. none found | U1 |
| New test file | `rust-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | e5a16d6 | U1 |
| src/scanner/lib/ecosystems.mjs | e5a16d6 | U1 |
| src/scanner/test/rust-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/rust-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/rust-crates.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-053 | deps.dev lists every licence that applies to a version | A tier may differ |

## Open Questions

None.
