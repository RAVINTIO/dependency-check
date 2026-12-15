# Execution Plan - actions-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000073-actions-registry-checks
**Version:** 0.53.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-134-actions-registry-checks.md](requirements/req-134-actions-registry-checks.md) | Actions take licence and maintenance data from deps.dev |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-151 | Performance | Shared reads | One deps.dev project read per action repo per scan | Test that counts requests |
| NFR-152 | Reliability | Stability | Every 0.52.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://api.deps.dev/v3/projects/github.com%2F{owner}%2F{repo}` | Project licence and Scorecard (consumed) | Actions registry checks |

## Data Model Summary

No schema change. Action records gain licence and maintenance findings. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    W[workflow actions] -->|records| C[actions client]
    C -->|project read| D[deps.dev]
    C -->|licence and homepage| K[licence and maintenance checks]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `ACTIONS` joins `LICENCE_ECOSYSTEMS` | `src/scanner/test/ecosystems.test.mjs:65` reads the list by name, so it holds. Scan tests with workflow fixtures may gain deps.dev reads | U1 |
| New test file | `actions-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | 28fe106 | U1 |
| src/scanner/lib/scan.mjs | 28fe106 | U1 |
| src/scanner/lib/actions-info.mjs | new | U1 |
| src/scanner/test/actions-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/actions-info.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/test/actions-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/github-actions.md, docs/licence-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-064 | deps.dev holds a project record for most public action repos | Those actions get no finding |

## Open Questions

None.
