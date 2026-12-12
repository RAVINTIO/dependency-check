---
title: "ADR 0011: Network failure rules from bug hunt round 2"
summary: "Bug hunt round 2 rules for GitHub rate limits, repo list bounds, withdrawn OSV records, feed failures, body sizes, and token checks."
status: "proposed"
component: "scanner"
version: "0.3.2"
---
# ADR-0011 - Network failure rules from bug hunt round 2

**Feature:** 0000025-bug-hunt-round-2
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T09:54:15Z

## Context

Bug hunt round 2 found that a GitHub secondary rate limit exits 2 or 0, not 3. The repo list has no page cap, so an endless list never stops.

One withdrawn OSV advisory drops the advisory data for the whole repo, so a block can fall to warn. A dead EPSS or KEV feed costs a request and up to 30 seconds per repo. ADR-0007 says KEV downloads once per run.

No client caps the size of a JSON body.

## Decision

- A 429, or a 403 with `retry-after`, raises `RateLimitError`, so the scan exits 3.
- The repo list ends when a page adds no new repo. It fails after 1,000 pages of new repos.
- A 404 on one OSV record leaves that record out. Any other record failure keeps the whole-repo warning from ADR-0005.
- If every record for a repo answers 404, the repo keeps the whole-repo warning. That pattern points at a wrong host or path.
- An EPSS or KEV failure holds for the rest of the run. Later calls return the same error and send no request.
- No client reads a JSON body over 50,000,000 bytes. This matches the lockfile cap.
- The CLI refuses a token with whitespace or control characters before any request.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Retry a failed feed per repo | Recovers from a short outage | Each repo waits up to 30 seconds on a dead host | ADR-0007 says once per run |
| Skip a record on any failure | Keeps the most findings | A 5xx would hide a real advisory without notice | Only a 404 means the record is gone |
| Trim the token and go on | Accepts a copied token with a newline | Sends a value the user did not set | A refusal names the fault, so the user fixes the source |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | The GitHub, OSV, EPSS, and KEV clients change. A secondary rate limit now exits 3. |

## Consequences

**Positive:**
- A 429 or a secondary rate limit gives exit 3. A dead EPSS or KEV feed costs one attempt per run.

**Negative:**
- The scanner ignores a feed that recovers mid-run until the next run.

**Risks:**
- A 404 on a live advisory drops a real finding (R-019).

## Related ADRs

- ADR-0005 - narrows the OSV failure rule for 404 records
- ADR-0007 - applies the once-per-run rule to failures
