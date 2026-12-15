# Execution Plan - hex-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000066-hex-registry-checks
**Version:** 0.49.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-129-dart-checks.md](requirements/req-129-dart-checks.md) | The licence and maintenance checks serve Hex packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-143 | Performance | Reads | At most one hex.pm read per package name per scan | Test counts fetch calls |
| NFR-144 | Reliability | Stability | Every 0.48.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://hex.pm/api/packages/{name} | hex.pm package data (consumed) | Elixir checks |

## Data Model Summary

No schema change. Elixir packages gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| PD[hex.pm package]
    CLI -->|HTTPS GET| DD[deps.dev Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain Hex | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| Scans with a `mix.lock` make hex.pm calls | `src/scanner/test/scan.test.mjs` runs scans with `checks: []` or fake fetches. none found | U1 |
| New test file | `hex-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | 99f1708 | U1 |
| src/scanner/lib/ecosystems.mjs | 99f1708 | U1 |
| src/scanner/lib/hex-info.mjs | new | U1 |
| src/scanner/test/hex-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/hex-info.mjs, src/scanner/test/hex-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/elixir-packages.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-060 | The package licence matches the locked version | A tier may differ |

## Open Questions

None.
