---
title: "Verification Report - 0000065-action-commit-lookup"
summary: "Acceptance criteria checked by scanning a workflow with commit pins against live GitHub refs."
---
# Verification Report - 0000065-action-commit-lookup

## Setup

The agent wrote a workflow with three `uses:` lines. `actions/checkout` pins commit `b4ffde6` with a wrong `# v4.2.0` comment. `tj-actions/changed-files` pins commit `6e79d6e` with no comment. `actions/setup-node` pins tag `v4`. The agent ran `dependency-check scan --path {dir} --no-source-diff --no-imports` with no token. The ref reads reached `github.com` live.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-115 AC-1 ref parse | Test and live file | verified | The parser read 60 tagged commits from the live `actions/checkout` refs |
| REQ-115 AC-2 highest tag | CLI run | verified | The bare `tj-actions/changed-files` pin read `v41.0.0`, and OSV advisory GHSA-mrrh-fwg8-r2c3 matched it |
| REQ-115 AC-3 reader | Test | verified | One fetch served two reads, with no headers. A name with `..` sent no request |
| REQ-116 AC-1 mismatch | CLI run | verified | The `# v4.2.0` comment gave way to `v4.1.1`, and the note counts it |
| REQ-116 AC-2 failed read | Test | verified | HTTP 404 kept both versions, and the note names the cause |
| REQ-116 AC-3 scan wiring | CLI run | verified | Exit 1 from the block. Decisions: allow 1, warn 1, block 1 |
| NFR-121 stability | Test | verified | The full suite passed in a clean clone |
| NFR-122 bounded reads | Test | verified | As in REQ-115 AC-3 |
