# Execution Plan - vex-output

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000085-vex-output
**Version:** 0.65.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-147-vex-output.md](requirements/req-147-vex-output.md) | One CycloneDX 1.5 VEX file per scanned repo |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-175 | Reliability | One entry per advisory | An advisory on two packages gives one vulnerability | Test |
| NFR-176 | Reliability | Stability | Every 0.64.0 report keeps its packages and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

## Data Model Summary

No change to the JSON report. A new VEX file per scanned repo.

## Component Interactions

```mermaid
flowchart LR
    R[Scan report] --> V[vex.mjs]
    V -->|write| F[stem-vex-slug.cdx.json]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The CLI prints a `VEX:` line and writes one more file | `cli.test.mjs` and `sarif-output.test.mjs` count files and match stdout | U1 |
| New test file | `vex-output.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/bin/dependency-check.mjs | ae66d2b | U1 |
| src/scanner/lib/sbom.mjs | ae66d2b | U1 |
| src/scanner/lib/vex.mjs | new | U1 |
| src/scanner/test/vex-output.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/vex.mjs, src/scanner/lib/sbom.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/vex-output.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/usage.md, docs/decisions-index.md, docs/architecture-overview.md, docs/component-registry.md, docs/dependency-graph.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-076 | A KEV listing or malware label justifies `exploitable` | A reader ranks the advisory too high |

## Open Questions

None.
