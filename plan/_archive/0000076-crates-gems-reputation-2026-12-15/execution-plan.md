# Execution Plan - crates-gems-reputation

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000076-crates-gems-reputation
**Version:** 0.56.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-137-crates-gems-reputation.md](requirements/req-137-crates-gems-reputation.md) | Crates and gems take registry identity checks, and crates take reputation checks |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-157 | Performance | Young only | Crate download and dependent reads only for crates created in the last 365 days | Test that counts requests |
| NFR-158 | Reliability | Stability | Every 0.55.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://index.crates.io/{prefix}/{name}` | Crate version hashes (consumed) | Rust and Ruby reputation |
| GET | `https://crates.io/api/v1/crates/{name}` | Crate age (consumed) | Rust and Ruby reputation |
| GET | `https://crates.io/api/v1/crates/{name}/downloads` | Daily downloads (consumed) | Rust and Ruby reputation |
| GET | `https://crates.io/api/v1/crates/{name}/reverse_dependencies?per_page=1` | Dependent count (consumed) | Rust and Ruby reputation |
| GET | `https://rubygems.org/api/v1/versions/{name}.json` | Gem version hashes (consumed) | Rust and Ruby reputation |

## Data Model Summary

No schema change. Crate and gem records gain registry identity findings, and crates gain reputation findings. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    L[Cargo.lock and Gemfile.lock records] --> I[registry identity check]
    L --> R[reputation check]
    I -->|hashes| D[registry-data clients]
    R -->|stats| D
    D -->|GET| X[crates.io and rubygems.org]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The identity and reputation checks name new ecosystem lists | `src/scanner/test/ecosystems.test.mjs:65` expects `NPM_ONLY` for both files, so the test changes to the new list names | U1 |
| The identity check serves crates and gems | Scan tests with `Cargo.lock` or `Gemfile.lock` fixtures may gain registry reads | U1 |
| New test file | `crates-gems-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | 6176ec5 | U1 |
| src/scanner/lib/scan.mjs | 6176ec5 | U1 |
| src/scanner/lib/checks/registry-identity.mjs | 07484fc | U1 |
| src/scanner/lib/checks/reputation.mjs | 07484fc | U1 |
| src/scanner/test/ecosystems.test.mjs | 28fe106 | U1 |
| src/scanner/lib/registry-data.mjs | new | U1 |
| src/scanner/test/crates-gems-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry-data.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/checks/registry-identity.mjs, src/scanner/lib/checks/reputation.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/crates-gems-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/rust-crates.md, docs/ruby-gems.md, docs/checks.md, docs/reputation-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-067 | crates.io keeps 90 days of daily downloads in `/downloads` | The spike rule gets no input |

## Open Questions

None.
