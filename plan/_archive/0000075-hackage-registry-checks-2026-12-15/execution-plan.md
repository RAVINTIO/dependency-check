# Execution Plan - hackage-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000075-hackage-registry-checks
**Version:** 0.55.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-136-hackage-registry-checks.md](requirements/req-136-hackage-registry-checks.md) | Hackage packages take licence and maintenance data from Hackage |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-155 | Performance | Two reads | At most two Hackage reads per package per scan | Test that counts requests |
| NFR-156 | Reliability | Stability | Every 0.54.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://hackage.haskell.org/package/{name}-{version}/{name}.cabal` | Package metadata (consumed) | Hackage checks |
| GET | `https://hackage.haskell.org/package/{name}/preferred` | Deprecated versions (consumed) | Hackage checks |

## Data Model Summary

No schema change. Hackage records gain licence and maintenance findings. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    H[Hackage records] -->|name and version| C[Hackage client]
    C -->|GET| A[hackage.haskell.org]
    C -->|licence, homepage, deprecation| K[licence and maintenance checks]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `HACKAGE` joins `LICENCE_ECOSYSTEMS` | `src/scanner/test/ecosystems.test.mjs:65` reads the list by name. Haskell scan tests may gain Hackage reads | U1 |
| New test file | `hackage-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | 4f05a3c | U1 |
| src/scanner/lib/scan.mjs | 4f05a3c | U1 |
| src/scanner/lib/hackage-info.mjs | new | U1 |
| src/scanner/test/hackage-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/hackage-info.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/test/hackage-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/haskell-packages.md, docs/licence-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-066 | Hackage keeps the `preferred` JSON form | Deprecated versions give no warn |

## Open Questions

None.
