# Execution Plan - go-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000056-go-registry-checks
**Version:** 0.41.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-121-go-checks.md](requirements/req-121-go-checks.md) | The licence and maintenance checks serve Go modules |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-127 | Performance | Reads | At most one deps.dev read per module version per scan | Test counts fetch calls |
| NFR-128 | Reliability | Stability | Every 0.40.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.deps.dev/v3/systems/go/packages/{name}/versions/{version} | deps.dev version data (consumed) | Go checks |

## Data Model Summary

No schema change. Go modules gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| DD[deps.dev versions and Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The `pypi` option becomes `infos` | `src/scanner/test/pypi-registry.test.mjs` passes `pypi` to both checks | U1 |
| Checks gain Go | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| Go records reach both checks | `src/scanner/test/go-mod.test.mjs` calls neither check. none found | U1 |
| New test file | `go-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/depsdev-versions.mjs | new | U1 |
| src/scanner/lib/checks/licence.mjs | 9b55a3c | U1 |
| src/scanner/lib/checks/maintenance-health.mjs | 9b55a3c | U1 |
| src/scanner/lib/scan.mjs | 9b55a3c | U1 |
| src/scanner/lib/ecosystems.mjs | 9b55a3c | U1 |
| src/scanner/lib/pypi-info.mjs | 9b55a3c | U1 |
| src/scanner/test/pypi-registry.test.mjs | 9b55a3c | U1 |
| src/scanner/test/go-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/depsdev-versions.mjs, src/scanner/lib/checks/licence.mjs, src/scanner/lib/checks/maintenance-health.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/pypi-info.mjs, src/scanner/test/pypi-registry.test.mjs, src/scanner/test/go-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/go-modules.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-052 | deps.dev lists every licence that applies to a version | A tier may differ |

## Open Questions

None.
