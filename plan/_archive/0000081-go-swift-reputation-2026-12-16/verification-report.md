---
title: "Verification Report - 0000081-go-swift-reputation"
summary: "Acceptance criteria checked by a live Go and Swift scan, live deps.dev reads, and tests."
---
# Verification Report - 0000081-go-swift-reputation

## Setup

The agent scanned a scratch project with a `go.mod` on `github.com/gorilla/mux@v1.8.1` and a `Package.resolved` pin on `apple/swift-nio`, against live services with no token. It also called the Go stats client directly against live deps.dev.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-143 AC-1 new and unstarred | Test | verified | A Go module first published 20 days before the scan with 0 stars and 0 forks warned at 5 points. A Swift repo created 20 days before with 0 stars and 0 forks warned the same way. No live package fits the case on demand |
| REQ-143 AC-2 older or starred | CLI scan and live read | verified | The `gorilla/mux` scan gave no reputation finding. A live read with the real cut-off stopped after the package call and gave null stars. With every module counted as young, the same read gave 21832 stars and 1895 forks |
| REQ-143 AC-3 failed read | CLI scan | verified | The session proxy refused the GitHub repo read for `apple/swift-nio`, and the pin got `info` `reputation lookup failed (status)` |
| NFR-167 young only | Test and live read | verified | The old module sent no project read |
| NFR-168 stability | Clean-clone suite | verified | 1543 passed, 0 failed |

Not verifiable: a live Swift warn, as this session cannot reach `api.github.com` repos outside the attached repository. The test covers the Swift parse.
