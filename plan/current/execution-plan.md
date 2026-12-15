# Execution Plan - dotnet-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000060-dotnet-registry-checks
**Version:** 0.45.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-125-dotnet-checks.md](requirements/req-125-dotnet-checks.md) | The licence and maintenance checks serve NuGet packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-135 | Performance | Reads | At most one deps.dev read per NuGet package version per scan | Test counts fetch calls |
| NFR-136 | Reliability | Stability | Every 0.44.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.deps.dev/v3/systems/nuget/packages/{name}/versions/{version} | deps.dev version data (consumed) | .NET checks |

## Data Model Summary

No schema change. NuGet packages gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| DD[deps.dev versions and Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain NuGet | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| NuGet records reach both checks | `src/scanner/test/nuget-lock.test.mjs:79` builds an SBOM and calls neither check. none found | U1 |
| New test file | `dotnet-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | 0e80609 | U1 |
| src/scanner/lib/ecosystems.mjs | 0e80609 | U1 |
| src/scanner/test/dotnet-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/dotnet-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/dotnet-packages.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-056 | deps.dev lists every licence that applies to a version | A tier may differ |

## Open Questions

None.
