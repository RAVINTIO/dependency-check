# Execution Plan - dart-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000064-dart-registry-checks
**Version:** 0.48.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-129-dart-checks.md](requirements/req-129-dart-checks.md) | The licence and maintenance checks serve hosted Dart packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-141 | Performance | Reads | At most two pub.dev reads per package name per scan | Test counts fetch calls |
| NFR-142 | Reliability | Stability | Every 0.47.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://pub.dev/api/packages/{name} | pub.dev package data (consumed) | Dart checks |
| GET | https://pub.dev/api/packages/{name}/score | pub.dev score tags (consumed) | Dart checks |

## Data Model Summary

No schema change. Dart packages gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| PD[pub.dev package and score]
    CLI -->|HTTPS GET| DD[deps.dev Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain Pub | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| Scans with a `pubspec.lock` make pub.dev calls | `src/scanner/test/scan.test.mjs` runs scans with `checks: []` or fake fetches. none found | U1 |
| New test file | `dart-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | 9007ade | U1 |
| src/scanner/lib/ecosystems.mjs | 9007ade | U1 |
| src/scanner/lib/pub-info.mjs | new | U1 |
| src/scanner/test/dart-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/pub-info.mjs, src/scanner/test/dart-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/dart-packages.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-059 | The latest version licence matches the locked version | A tier may differ |

## Open Questions

None.
