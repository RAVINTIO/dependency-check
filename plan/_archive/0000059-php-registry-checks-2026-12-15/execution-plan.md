# Execution Plan - php-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000059-php-registry-checks
**Version:** 0.44.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-124-php-checks.md](requirements/req-124-php-checks.md) | The licence and maintenance checks serve PHP packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-133 | Performance | Reads | At most one Packagist read per package per scan, and none for a licence | Test counts fetch calls |
| NFR-134 | Reliability | Stability | Every 0.43.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://repo.packagist.org/p2/{vendor}/{name}.json | Packagist package metadata (consumed) | PHP checks |

## Data Model Summary

No schema change. PHP packages gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| PK[Packagist metadata]
    CLI -->|HTTPS GET| DD[deps.dev Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain Composer | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| Licence check reads a record's own licence first | Records of the PyPI, Go, Cargo, and Gem parsers hold `license: null`. `composer-lock.test.mjs:89` calls neither check. none found | U1 |
| New test file | `php-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/packagist-info.mjs | new | U1 |
| src/scanner/lib/checks/licence.mjs | e5a16d6 | U1 |
| src/scanner/lib/scan.mjs | 00b378a | U1 |
| src/scanner/lib/ecosystems.mjs | 00b378a | U1 |
| src/scanner/test/php-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/packagist-info.mjs, src/scanner/lib/checks/licence.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/php-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/php-packages.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/usage.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-055 | The first version entry of a Packagist file holds the current `abandoned` flag | A stale flag |

## Open Questions

None.
