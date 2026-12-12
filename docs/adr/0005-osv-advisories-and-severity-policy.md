---
title: "ADR 0005: OSV advisories, the prepare step, and the severity policy"
summary: "The scanner reads advisories from the OSV API in batches through a new optional prepare step on checks, and maps malicious and GitHub severity labels to findings."
status: "proposed"
component: "scanner"
version: "0.1.0"
---
# ADR-0005 - OSV advisories, the prepare step, and the severity policy

**Feature:** 0000002-known-vulnerabilities
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T02:54:33Z

## Context

The north star asks for advisory checks against OSV, the GitHub Advisory Database, NVD, and malicious-package feeds. It also asks the scanner to reuse existing data sources. A per-package call would send thousands of requests for one large repo.

## Decision

- The OSV API is the one advisory source. It merges GitHub advisories, NVD aliases, and the OSV malicious-packages feed.
- The client sends `querybatch` calls of up to 1,000 package versions and fetches each record once per run.
- The client follows at most 10 batch pages per query. A longer chain counts as an OSV failure.
- Each record keeps the id the client asked for. The client drops any alias outside the advisory id pattern.
- A malicious advisory needs a `MAL-` id or alias, or CWE-506. A `MALICIOUS` severity label alone counts as any other label.
- The lowest fix comes from `SEMVER` and `ECOSYSTEM` ranges only. `GIT` ranges hold commit hashes.
- ADR-0004 checks gain an optional async `prepare(packages, context)` step. The scanner awaits it once per repo before `run`.
- Policy: a malicious advisory blocks at 100 points. GitHub severity `CRITICAL` blocks at 60, `HIGH` warns at 40, `MODERATE` warns at 20, `LOW` is info at 5. Any other label warns at 20.
- An OSV failure gives each package version in the repo a `warn` finding worth 20 points. The scan does not fail open in silence.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| GitHub Advisory Database GraphQL API | Same token as discovery | No malicious-package feed, needs GraphQL | Misses the MAL entries the north star names |
| Download the OSV npm bulk archive | No per-run API calls | Hundreds of megabytes per run | Too heavy for a local CLI |
| One OSV call per package version in `run` | No interface change | Thousands of calls per repo | Too slow and noisy |
| Skip packages when OSV fails | Quiet output | Hides a gap in coverage | A safety tool must show what it could not check |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the OSV client, the check, and the prepare step |

## Consequences

**Positive:**
- Later batch-data checks, such as deps.dev and Scorecard, reuse the prepare step.

**Negative:**
- Advisories without a GitHub severity get a flat 20 points until a later row scores CVSS vectors.

**Risks:**
- An OSV outage turns every package version into `warn`. The finding names the cause.

## Related ADRs

- ADR-0004 - extends
