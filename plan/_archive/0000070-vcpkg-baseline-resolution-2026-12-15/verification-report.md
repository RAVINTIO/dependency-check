---
title: "Verification Report - 0000070-vcpkg-baseline-resolution"
summary: "Acceptance criteria checked by scanning vcpkg manifests against the live baseline file."
---
# Verification Report - 0000070-vcpkg-baseline-resolution

## Setup

The agent wrote two `vcpkg.json` files. The first pins vcpkg tag 2024.01.12 (commit `53bef89`) and lists five ports, one with a minimum and one unknown. The second pins a commit of zeros. The agent ran `dependency-check scan --path {dir} --no-source-diff` on each with no token. The baseline fetch reached `raw.githubusercontent.com` live.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-113 AC-1 versions | CLI run | verified | `fmt@10.2.1`, `zlib@1.3`, and `3fd@2.6.3#4` came from the live file. `curl` kept its minimum |
| REQ-113 AC-2 spec | Test | verified | The adapter names the commit path, and none for a branch name |
| REQ-113 AC-3 local scan | CLI run | verified | Exit 0. The SBOM holds `pkg:generic/3fd@2.6.3%234` |
| REQ-114 AC-1 failed read | CLI run | verified | The zero commit gave HTTP 404. `fmt` kept its label, and the note names the cause |
| REQ-114 AC-2 host rule | Test | verified | Three foreign or branch URLs sent no request. One fetch served two reads |
| REQ-114 AC-3 missing port | CLI run | verified | `no-such-port` kept its label, and the note counts 1 port |
| NFR-119 stability | Test | verified | The full suite passed in a clean clone |
| NFR-120 bounded reads | Test | verified | As in REQ-114 AC-2 |
