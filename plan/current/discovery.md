---
title: "Discovery - 0000037-go"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000037-go

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000036-python-2026-12-13` |
| Git pre-flight | `feat/0000037-go starts at origin/main (PR #24) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.18.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0030 (Python adapter).
- Baseline: clean-clone `npm test`, 1332 passed, 0 failed.
- Backlog: open entries 0000053, 0000055. Decide each one.

### Go modules

- Samples: `go.mod` and `go.sum` from `gin-gonic/gin`, and `go.mod` from `spf13/cobra` and `hashicorp/vault`.
- `go.mod` lists every module in the build graph from Go 1.17 on. `// indirect` marks a module the main module does not import.
- `require`, `replace`, and `exclude` take one line or a parenthesised block. `hashicorp/vault` replaces 9 modules with local folders.
- The `go` directive names the minimum toolchain. A `toolchain` directive may name a newer one.
- `go.sum` holds an `h1:` hash per module version, and a second one for its `go.mod`. An `h1:` hash covers a file tree, not one archive.
- OSV answers `Go` queries with or without the `v` prefix. Fix versions come without it. The `stdlib` name covers the standard library.

### Check coverage

- The known-vulnerability check, `integrity-missing`, and the SBOM serve every adapter that ADR-0030 wired.
- The other checks read the npm registry. They stay npm-only.
