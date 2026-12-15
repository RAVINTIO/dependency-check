---
title: "Verification Report - 0000063-swift-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live deps.dev and OSV APIs."
---
# Verification Report - 0000063-swift-registry-checks

## Setup

The agent wrote a scratch repo with a `Package.resolved` of three GitHub pins and one GitLab pin. The scan ran the CLI against the live `api.deps.dev` and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-128 AC-1 licence | CLI scan | verified | `sparkle-project/sparkle` (`non-standard`) warned as outside the lists. `apple/swift-nio` (`Apache-2.0`) gave no licence finding |
| REQ-128 AC-2 Scorecard | CLI scan | verified | `ra1028/former` warned with Scorecard 2.3 of 10. A test covers the archived warn from one read |
| REQ-128 AC-3 failed read | Test | verified | A failed fetch gave no licence finding and one maintenance info finding |
| REQ-128 AC-3 other host | CLI scan | verified | `gitlab.com/acme/lib` got no licence or maintenance finding |
| NFR-139 reads | Test | verified | Both checks made one project read per repo |
| NFR-140 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed deps.dev read, as the agent cannot make `api.deps.dev` fail on demand. The test covers it.
